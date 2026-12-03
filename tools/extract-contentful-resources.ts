#!/usr/bin/env node

/**
 * One-off extraction of the resources (blog posts and external videos)
 * from Contentful to `libs/resource/infra/resources/<slug>/`.
 *
 * Usage: node tools/extract-contentful-resources.ts
 *
 * Requires `gif2webp` (`brew install webp`).
 *
 * It replaces the whole `resources` folder on each run, so any change made
 * to the extracted files is lost when it runs again.
 */

import {
  mkdtemp,
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import yaml from 'js-yaml';
import { $, chalk } from 'zx';
import { getResourceTopics } from '../libs/resource/core/lib/resource-topic.ts';

const CONFIG = {
  SPACE_ID: 'gowvxq3b4aid',
  /* Delivery token, already public in `.graphqlrc.yml`. */
  DELIVERY_TOKEN: '_d7Vb4r2lborp1uLTvsv0ne7fB0OMez2FscTnHQux5A',
  OUTPUT_DIR: resolve(import.meta.dirname, '../libs/resource/infra/resources'),
  /* Same crop as `toContentfulShareImageUri` in `blog-post-to-page-info.ts`. */
  SHARE_IMAGE_PARAMS: 'fm=jpg&w=1200&h=630&fit=fill&f=faces',
  SHARE_IMAGE_CONVERTIBLE: /\.(jpe?g|png|webp|gif)$/i,
  /* GIFs hotlinked from dev.to are committed as lossless animated WebP. */
  GIF_TO_WEBP: /^https:\/\/dev-to-uploads\.s3\.amazonaws\.com\/.*\.gif$/,
  FORBIDDEN_HOSTS: ['ctfassets.net', 'dev-to-uploads'],
} as const;

/* `![alt](url)`, as matched by `marked`'s image tokens in the bodies. */
const MEDIA_REGEX = /(!\[[^\]]*\]\()([^)\s]+)(\))/g;

main().catch((error: unknown) => {
  console.error(chalk.red(error instanceof Error ? error.stack : error));
  process.exit(1);
});

async function main() {
  await $`command -v gif2webp`.quiet();

  const { items, entries, assets } = await fetchResources();

  const tmpDir = await mkdtemp(join(tmpdir(), 'contentful-resources-'));
  await rm(CONFIG.OUTPUT_DIR, { recursive: true, force: true });
  await mkdir(CONFIG.OUTPUT_DIR, { recursive: true });

  try {
    await Promise.all(
      items.map((item) => extractResource({ item, entries, assets, tmpDir })),
    );
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }

  console.info(
    chalk.green(`Extracted ${items.length} resources to ${CONFIG.OUTPUT_DIR}`),
  );
}

async function extractResource({
  item,
  entries,
  assets,
  tmpDir,
}: {
  item: ContentfulEntry;
  entries: Map<string, ContentfulEntry>;
  assets: Map<string, ContentfulAsset>;
  tmpDir: string;
}) {
  const fields = item.fields;
  const slug = fields.slug as string;
  const type = fields.resourceType as string;
  const dir = join(CONFIG.OUTPUT_DIR, slug);
  await mkdir(dir);

  if (fields.isWip === true) {
    throw new Error(`${slug}: is WIP, and the extraction drops that flag.`);
  }

  /* Tracks every file name written in this folder, to detect collisions. */
  const fileNames = new Map<string, string>();
  const claimFileName = (fileName: string, sourceUrl: string) => {
    const previousUrl = fileNames.get(fileName);
    if (previousUrl != null && previousUrl !== sourceUrl) {
      throw new Error(
        `${slug}: both ${previousUrl} and ${sourceUrl} would be saved as ${fileName}.`,
      );
    }
    const isNew = previousUrl == null;
    fileNames.set(fileName, sourceUrl);
    return isNew;
  };

  /* Cover picture. */
  const pictureFile = resolveLink(assets, fields.picture).fields.file;
  const pictureUrl = toAbsoluteUrl(pictureFile.url);
  const pictureFileName = `${slug}${extname(pictureFile.fileName).toLowerCase()}`;
  claimFileName(pictureFileName, pictureUrl);
  await download(pictureUrl, join(dir, pictureFileName));

  /* Share image, as the Contentful Images API crops it today. */
  if (CONFIG.SHARE_IMAGE_CONVERTIBLE.test(pictureFile.fileName)) {
    const shareImageUrl = `${pictureUrl}?${CONFIG.SHARE_IMAGE_PARAMS}`;
    const shareImageFileName = `${slug}.og.jpg`;
    claimFileName(shareImageFileName, shareImageUrl);
    await download(shareImageUrl, join(dir, shareImageFileName));
  }

  /* Body and its media. */
  let body = '';
  if (fields.content != null) {
    const text = resolveLink(entries, fields.content).fields.text as string;
    body = await extractBody({
      slug,
      text,
      dir,
      tmpDir,
      claimFileName,
    });
  }

  const skillSlugs = [
    ...((fields.skill as ContentfulLink[] | undefined) ?? []),
    ...((fields.requiredSkill as ContentfulLink[] | undefined) ?? []),
  ].map((link) => resolveLink(entries, link).fields.slug as string);

  const frontmatter = {
    type,
    title: fields.title,
    ...(fields.summary != null ? { summary: fields.summary } : {}),
    releasedAt: fields.releasedAt,
    duration: fields.duration,
    picture: `./${pictureFileName}`,
    ...(fields.url != null ? { url: fields.url } : {}),
    topics: getResourceTopics({ skillSlugs }),
  };

  /* `flowLevel` would also force quotes on multi-line summaries,
   * so the topics are written as a flow sequence by hand. */
  const { topics, ...rest } = frontmatter;
  const frontmatterYaml = `${yaml.dump(rest, { lineWidth: -1 })}topics: [${topics.join(', ')}]\n`;
  if (
    JSON.stringify(yaml.load(frontmatterYaml)) !== JSON.stringify(frontmatter)
  ) {
    throw new Error(`${slug}: the frontmatter does not parse back.`);
  }

  await writeFile(
    join(dir, `${slug}.md`),
    `---\n${frontmatterYaml}---\n${body}`,
  );

  await assertEveryFileIsReferenced({ slug, dir, frontmatter, body });

  console.info(chalk.blue(`✓ ${slug}`));
}

/**
 * Downloads every `![alt](url)` of the body next to it and rewrites the URL
 * to `./<file name>`. Leaves every other character untouched.
 */
async function extractBody({
  slug,
  text,
  dir,
  tmpDir,
  claimFileName,
}: {
  slug: string;
  text: string;
  dir: string;
  tmpDir: string;
  claimFileName: (fileName: string, sourceUrl: string) => boolean;
}) {
  /* Original URL of each rewritten file name, to check the round trip. */
  const originalUrls = new Map<string, string>();
  const downloads: Array<() => Promise<void>> = [];

  const body = text.replace(MEDIA_REGEX, (_, open, url: string, close) => {
    const absoluteUrl = toAbsoluteUrl(url);
    const originalFileName = decodeURIComponent(
      new URL(absoluteUrl).pathname.split('/').at(-1) ?? '',
    );
    if (originalFileName === '') {
      throw new Error(`${slug}: no file name in ${url}.`);
    }

    const convertToWebp = CONFIG.GIF_TO_WEBP.test(absoluteUrl);
    const fileName = convertToWebp
      ? originalFileName.replace(/\.gif$/, '.webp')
      : originalFileName;

    if (claimFileName(fileName, absoluteUrl)) {
      downloads.push(async () => {
        if (convertToWebp) {
          await downloadGifAsWebp({
            url: absoluteUrl,
            gifPath: join(tmpDir, `${slug}-${originalFileName}`),
            webpPath: join(dir, fileName),
          });
        } else {
          await download(absoluteUrl, join(dir, fileName));
        }
      });
    }
    originalUrls.set(fileName, url);

    return `${open}./${fileName}${close}`;
  });

  for (const host of CONFIG.FORBIDDEN_HOSTS) {
    if (body.includes(host)) {
      throw new Error(`${slug}: the body still references ${host}.`);
    }
  }

  /* Mapping the file names back must give the original text byte for byte. */
  const roundTrip = body.replace(
    MEDIA_REGEX,
    (_, open, url: string, close) =>
      `${open}${originalUrls.get(url.replace(/^\.\//, '')) ?? url}${close}`,
  );
  if (roundTrip !== text) {
    throw new Error(`${slug}: the extracted body differs from Contentful's.`);
  }

  await Promise.all(downloads.map((fn) => fn()));

  return body;
}

/**
 * Converts the GIF to lossless animated WebP, and checks the animation
 * lasts as long. The GIF stays in the temporary folder.
 */
async function downloadGifAsWebp({
  url,
  gifPath,
  webpPath,
}: {
  url: string;
  gifPath: string;
  webpPath: string;
}) {
  await download(url, gifPath);
  await $`gif2webp -quiet -m 6 ${gifPath} -o ${webpPath}`;

  const gifDuration = getGifDurationMs(await readFile(gifPath));
  const webpDuration = getWebpDurationMs(await readFile(webpPath));
  if (gifDuration !== webpDuration) {
    throw new Error(
      `${url}: the WebP lasts ${webpDuration} ms but the GIF ${gifDuration} ms.`,
    );
  }
}

async function assertEveryFileIsReferenced({
  slug,
  dir,
  frontmatter,
  body,
}: {
  slug: string;
  dir: string;
  frontmatter: { picture: string };
  body: string;
}) {
  const referenced = new Set([
    `${slug}.md`,
    `${slug}.og.jpg`,
    frontmatter.picture.replace(/^\.\//, ''),
    ...[...body.matchAll(MEDIA_REGEX)].map(([, , url]) =>
      url.replace(/^\.\//, ''),
    ),
  ]);
  const files = new Set(await readdir(dir));

  for (const file of files) {
    if (!referenced.has(file)) {
      throw new Error(`${slug}: ${file} is not referenced.`);
    }
  }
  for (const file of referenced) {
    if (file !== `${slug}.og.jpg` && !files.has(file)) {
      throw new Error(`${slug}: ${file} is referenced but missing.`);
    }
  }
}

async function fetchResources() {
  const url = new URL(
    `https://cdn.contentful.com/spaces/${CONFIG.SPACE_ID}/environments/master/entries`,
  );
  url.search = new URLSearchParams({
    content_type: 'resource',
    include: '2',
    limit: '1000',
  }).toString();

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${CONFIG.DELIVERY_TOKEN}` },
  });
  if (response.status !== 200) {
    throw new Error(`${url}: HTTP ${response.status}`);
  }
  const data = (await response.json()) as {
    total: number;
    items: ContentfulEntry[];
    includes: { Entry?: ContentfulEntry[]; Asset?: ContentfulAsset[] };
    errors?: unknown[];
  };

  if (data.errors != null) {
    throw new Error(`Unresolved links: ${JSON.stringify(data.errors)}`);
  }
  if (data.items.length !== data.total) {
    throw new Error(`Got ${data.items.length} of ${data.total} resources.`);
  }

  return {
    items: data.items,
    entries: new Map((data.includes.Entry ?? []).map((e) => [e.sys.id, e])),
    assets: new Map((data.includes.Asset ?? []).map((a) => [a.sys.id, a])),
  };
}

function resolveLink<T extends { sys: { id: string } }>(
  map: Map<string, T>,
  link: unknown,
): T {
  const id = (link as ContentfulLink).sys.id;
  const target = map.get(id);
  if (target == null) {
    throw new Error(`Unresolved link ${id}.`);
  }
  return target;
}

async function download(url: string, path: string) {
  const response = await fetch(url);
  if (response.status !== 200) {
    throw new Error(`${url}: HTTP ${response.status}`);
  }
  await writeFile(path, Buffer.from(await response.arrayBuffer()));
}

function toAbsoluteUrl(url: string) {
  return url.startsWith('//') ? `https:${url}` : url;
}

/**
 * Sums the delays of the Graphic Control Extensions (in centiseconds).
 */
function getGifDurationMs(buffer: Buffer) {
  let offset = 6;
  const packed = buffer[offset + 4];
  offset += 7;
  if (packed & 0x80) {
    offset += 3 * 2 ** ((packed & 0x07) + 1);
  }

  let duration = 0;
  while (offset < buffer.length) {
    const block = buffer[offset];
    if (block === 0x3b) {
      return duration;
    }
    if (block === 0x21) {
      const label = buffer[offset + 1];
      if (label === 0xf9) {
        duration += buffer.readUInt16LE(offset + 4) * 10;
      }
      offset = skipSubBlocks(buffer, offset + 2);
    } else if (block === 0x2c) {
      const imagePacked = buffer[offset + 9];
      offset += 10;
      if (imagePacked & 0x80) {
        offset += 3 * 2 ** ((imagePacked & 0x07) + 1);
      }
      offset = skipSubBlocks(buffer, offset + 1);
    } else {
      throw new Error(`Unexpected GIF block 0x${block.toString(16)}.`);
    }
  }
  throw new Error('GIF has no trailer.');
}

function skipSubBlocks(buffer: Buffer, offset: number) {
  while (buffer[offset] !== 0) {
    offset += buffer[offset] + 1;
  }
  return offset + 1;
}

/**
 * Sums the durations of the ANMF chunks (in milliseconds).
 */
function getWebpDurationMs(buffer: Buffer) {
  let duration = 0;
  let offset = 12;
  while (offset < buffer.length) {
    const fourCC = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (fourCC === 'ANMF') {
      duration += buffer.readUIntLE(offset + 8 + 12, 3);
    }
    offset += 8 + size + (size % 2);
  }
  return duration;
}

interface ContentfulLink {
  sys: { id: string };
}

interface ContentfulEntry {
  sys: { id: string };
  fields: Record<string, unknown>;
}

interface ContentfulAsset {
  sys: { id: string };
  fields: { file: { url: string; fileName: string } };
}
