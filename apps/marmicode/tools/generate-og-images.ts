#!/usr/bin/env node
/**
 * Generates the 1200×630 JPG share cards used as `og:image` / `twitter:image`.
 *
 * Each card is a plain HTML template (inline CSS, Geist from Google Fonts, the page's
 * picture inlined as a data URI) that Playwright screenshots.
 *
 * The cards are written next to their source data (e.g. `pragmatic-angular-testing.en.og.jpg`)
 * and committed, so the static build doesn't need a browser.
 *
 * Re-run it whenever a title or a picture changes:
 *   pnpm nx run marmicode:og-images
 *   pnpm nx run marmicode:og-images --only=pragmatic-angular-testing.en --only=default
 */

import { chromium } from '@playwright/test';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import { glob, readFile, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { runnerImport } from 'vite';

const WORKSPACE_ROOT = join(import.meta.dirname, '../../..');
const LOGO_PATH = join(
  WORKSPACE_ROOT,
  'apps/marmicode/src/assets/logo-white.svg',
);
const DEFAULT_CARD_PATH = join(
  WORKSPACE_ROOT,
  'libs/shared/ui/lib/default-share-image.og.jpg',
);

const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 300 * 1024;
const JPEG_QUALITIES = [85, 80, 75, 70];

type Language = 'en' | 'fr';

interface PictureCard {
  kind: 'picture';
  id: string;
  outPath: string;
  language: Language;
  eyebrow: string;
  title: string;
  /**
   * The first candidate that fits on one line is used, the card has no subtitle otherwise.
   */
  subtitleCandidates: string[];
  picturePath: string;
}

interface DefaultCard {
  kind: 'default';
  id: string;
  outPath: string;
}

type Card = PictureCard | DefaultCard;

const LABELS = {
  en: {
    workshop: 'Workshop',
    days: (n: number) => (n === 1 ? '1 day' : `${n} days`),
    cohort: 'Cohort',
    weeks: (n: number) => (n === 1 ? '1 week' : `${n} weeks`),
    coaching: 'Coaching',
    byline: 'with Younes Jaaidi · Angular GDE · Nx Champion',
  },
  fr: {
    workshop: 'Formation',
    days: (n: number) => (n === 1 ? '1 jour' : `${n} jours`),
    cohort: 'Cohorte',
    weeks: (n: number) => (n === 1 ? '1 semaine' : `${n} semaines`),
    coaching: 'Coaching',
    byline: 'avec Younes Jaaidi · Angular GDE · Nx Champion',
  },
} satisfies Record<Language, unknown>;

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

async function main() {
  const { values } = parseArgs({
    options: { only: { type: 'string', multiple: true } },
  });

  const allCards = await loadCards();
  const cards = values.only
    ? allCards.filter((card) => values.only?.includes(card.id))
    : allCards;

  if (cards.length === 0) {
    throw new Error(
      `No card matches --only. Available ids: ${allCards.map((c) => c.id).join(', ')}`,
    );
  }

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
    });

    for (const card of cards) {
      await page.setContent(await renderHtml(card), { waitUntil: 'load' });
      await page.waitForFunction(() =>
        Boolean((window as { __ready?: boolean }).__ready),
      );
      const error = await page.evaluate(
        () => (window as { __error?: string }).__error,
      );
      if (error) {
        throw new Error(`${card.id}: ${error}`);
      }

      const { bytes, quality } = await screenshot(page);
      await writeFile(card.outPath, bytes);
      console.info(
        `✅ ${relative(WORKSPACE_ROOT, card.outPath)} (${Math.round(bytes.length / 1024)} KB, q${quality})`,
      );
    }
  } finally {
    await browser.close();
  }
}

async function screenshot(page: import('@playwright/test').Page) {
  for (const quality of JPEG_QUALITIES) {
    const bytes = await page.screenshot({ type: 'jpeg', quality });
    if (bytes.length <= MAX_BYTES) {
      return { bytes, quality };
    }
  }
  throw new Error(`Share card is larger than ${MAX_BYTES} bytes.`);
}

/*
 * Data.
 */

async function loadCards(): Promise<Card[]> {
  const cards: Card[] = [];

  /* Workshops. */
  const workshopPaths = await Array.fromAsync(
    glob('libs/workshop/infra/workshops/*/*.{en,fr}.ts', {
      cwd: WORKSPACE_ROOT,
    }),
  );
  for (const path of workshopPaths.sort()) {
    const module = await importTs<Record<string, WorkshopData>>(path);
    const workshop = Object.values(module)[0];
    const language = workshop.language;
    const labels = LABELS[language];
    const { title, subtitle } = splitTitle(workshop.shortTitle);
    cards.push({
      kind: 'picture',
      id: basename(path, '.ts'),
      outPath: join(WORKSPACE_ROOT, path.replace(/\.ts$/, '.og.jpg')),
      language,
      eyebrow: `${labels.workshop} · ${labels.days(workshop.duration)}`,
      title,
      subtitleCandidates: compact([
        subtitle,
        firstSentence(workshop.subheading),
        labels.byline,
      ]),
      picturePath: workshop.pictureUri,
    });
  }

  /* Cohort. */
  const cohortPath = 'libs/cohort/core/from-drift-to-trust-for-angular.ts';
  const { FROM_DRIFT_TO_TRUST_FOR_ANGULAR: cohort } = await importTs<{
    FROM_DRIFT_TO_TRUST_FOR_ANGULAR: CohortData;
  }>(cohortPath);
  {
    const labels = LABELS[cohort.language];
    const { title, subtitle } = splitTitle(cohort.title);
    cards.push({
      kind: 'picture',
      id: basename(cohortPath, '.ts'),
      outPath: join(WORKSPACE_ROOT, cohortPath.replace(/\.ts$/, '.og.jpg')),
      language: cohort.language,
      eyebrow: `${labels.cohort} · ${labels.weeks(cohort.schedule.weeks.length)}`,
      title,
      subtitleCandidates: compact([subtitle, labels.byline]),
      picturePath: cohort.pictureUri,
    });
  }

  /* Coaching. */
  const coachingPath = 'libs/coaching/core/coaching.ts';
  const { COACHING: coaching } = await importTs<{ COACHING: CoachingData }>(
    coachingPath,
  );
  cards.push({
    kind: 'picture',
    id: 'coaching',
    outPath: join(WORKSPACE_ROOT, coachingPath.replace(/\.ts$/, '.og.jpg')),
    language: 'en',
    eyebrow: LABELS.en.coaching,
    title: coaching.title,
    subtitleCandidates: compact([
      firstSentence(coaching.description),
      LABELS.en.byline,
    ]),
    picturePath: coaching.heroPictureUri,
  });

  /* Default card for pages without a picture. */
  cards.push({ kind: 'default', id: 'default', outPath: DEFAULT_CARD_PATH });

  return cards;
}

interface WorkshopData {
  language: Language;
  shortTitle: string;
  subheading: string;
  duration: number;
  pictureUri: string;
}

interface CohortData {
  language: Language;
  title: string;
  pictureUri: string;
  schedule: { weeks: unknown[] };
}

interface CoachingData {
  title: string;
  description: string;
  heroPictureUri: string;
}

/**
 * Imports a TypeScript data file from the workspace, with tsconfig path aliases resolved
 * and image imports resolved to their absolute file path (instead of a bundler URL).
 */
async function importTs<T>(path: string): Promise<T> {
  const { module } = await runnerImport<T>(join(WORKSPACE_ROOT, path), {
    configFile: false,
    root: WORKSPACE_ROOT,
    logLevel: 'error',
    plugins: [
      nxViteTsPaths(),
      {
        name: 'image-file-path',
        enforce: 'pre',
        load(id) {
          if (/\.(webp|jpe?g|png)$/.test(id)) {
            return `export default ${JSON.stringify(id)};`;
          }
          return undefined;
        },
      },
    ],
  });
  return module;
}

/**
 * "Charted Coding: Agentic Engineering Without the Drift" → title + subtitle.
 * Also handles the French typography: "Agentic Angular : mijoter des agents…".
 */
function splitTitle(text: string): { title: string; subtitle?: string } {
  const match = text.match(/^(.+?)\s?:\s(.+)$/);
  if (match == null) {
    return { title: text };
  }
  const [, title, subtitle] = match;
  return {
    title,
    subtitle: subtitle.charAt(0).toUpperCase() + subtitle.slice(1),
  };
}

function firstSentence(text: string): string | undefined {
  return text
    .trim()
    .split('\n')[0]
    .match(/^.+?[.!?](?=\s|$)/)?.[0];
}

function compact<T>(items: Array<T | undefined>): T[] {
  return items.filter((item): item is T => item != null);
}

/*
 * Templates.
 */

async function renderHtml(card: Card): Promise<string> {
  const logoUri = await toDataUri(LOGO_PATH);
  const body =
    card.kind === 'default'
      ? renderDefaultBody({ logoUri })
      : renderPictureBody({
          card,
          logoUri,
          pictureUri: await toDataUri(card.picturePath),
        });
  const language = card.kind === 'default' ? 'en' : card.language;

  return `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8" />
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=block" rel="stylesheet" />
<style>${BASE_CSS}</style>
</head>
<body>
<div class="glow" aria-hidden="true"></div>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>`;
}

function renderPictureBody({
  card,
  logoUri,
  pictureUri,
}: {
  card: PictureCard;
  logoUri: string;
  pictureUri: string;
}) {
  return `
<main class="picture-card">
  <section class="text">
    <div class="copy">
      <p class="eyebrow">${escapeHtml(card.eyebrow)}</p>
      <h1 class="title" data-fit-title>${escapeHtml(card.title)}</h1>
      ${card.subtitleCandidates
        .map(
          (subtitle) =>
            `<p class="subtitle" data-subtitle-candidate>${escapeHtml(subtitle)}</p>`,
        )
        .join('')}
    </div>
    ${renderBrand(logoUri)}
  </section>
  <figure class="picture">
    <img src="${pictureUri}" alt="" />
  </figure>
</main>`;
}

function renderDefaultBody({ logoUri }: { logoUri: string }) {
  return `
<main class="default-card">
  <img class="big-logo" src="${logoUri}" alt="" />
  <div class="tagline">
    <h1>Trust, <span class="baked">baked in.</span></h1>
    <p class="pitch">I help teams ship with confidence while agents write the code. Through training, coaching and free recipes.</p>
  </div>
  <p class="domain">marmicode.io</p>
</main>`;
}

function renderBrand(logoUri: string) {
  return `
<footer class="brand">
  <img class="logo" src="${logoUri}" alt="" />
  <span class="domain">marmicode.io</span>
</footer>`;
}

async function toDataUri(path: string) {
  const mimeTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
  };
  const mimeType = mimeTypes[extname(path)];
  if (mimeType == null) {
    throw new Error(`Unsupported picture type: ${path}`);
  }
  await stat(path);
  const content = await readFile(path);
  return `data:${mimeType};base64,${content.toString('base64')}`;
}

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* Same tokens as `apps/marmicode/src/styles.scss` and the `mc-page` glow. */
const BASE_CSS = `
:root {
  --bg: #110a13;
  --text: #f4eef5;
  --muted: #a397a8;
  --line-strong: rgba(255, 255, 255, 0.14);
  --accent: rgb(33, 162, 147);
  --accent-rgb: 33, 162, 147;
  --violet-rgb: 139, 92, 196;
  --warm: #f6b26b;
  --font-sans: Geist, Inter, system-ui, sans-serif;
  --font-mono: 'Geist Mono', ui-monospace, monospace;
}

* { box-sizing: border-box; margin: 0; }

html, body {
  width: ${WIDTH}px;
  height: ${HEIGHT}px;
  overflow: hidden;
}

body {
  position: relative;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

.glow {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.glow::before,
.glow::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
}

.glow::before {
  width: 620px;
  height: 620px;
  top: -340px;
  left: -260px;
  background: rgba(var(--violet-rgb), 0.38);
}

.glow::after {
  width: 520px;
  height: 520px;
  top: -300px;
  left: 120px;
  background: rgba(var(--accent-rgb), 0.26);
}

/* Safe zone: centred 1080×560. */
main {
  position: absolute;
  left: 60px;
  top: 35px;
  width: 1080px;
  height: 560px;
}

/* Picture card. */

.picture-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 56px;
}

.text {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  padding: 24px 0 8px;
}

.copy {
  display: flex;
  flex-direction: column;
  gap: 22px;
  margin-top: auto;
  margin-bottom: auto;
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent);
}

.title {
  font-size: 68px;
  font-weight: 600;
  line-height: 1.04;
  letter-spacing: -0.035em;
  text-wrap: balance;
  overflow-wrap: normal;
  hyphens: manual;
}

.subtitle {
  font-size: 26px;
  line-height: 1.3;
  color: var(--muted);
  white-space: nowrap;
}

.brand {
  display: flex;
  /* The image's baseline is its bottom edge, which is the bottom of the pot,
   * and "marmicode.io" has no descenders: their bottoms line up. */
  align-items: baseline;
  gap: 16px;
}

.brand .logo {
  height: 52px;
}

.domain {
  font-family: var(--font-mono);
  font-size: 20px;
  color: var(--muted);
  letter-spacing: 0.02em;
}

.picture {
  margin: 0;
  height: 100%;
  border-radius: 28px;
  border: 1px solid var(--line-strong);
  overflow: hidden;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.picture img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

/* Default card. */

.default-card {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  align-items: center;
  column-gap: 64px;
}

.big-logo {
  width: 340px;
}

.tagline h1 {
  font-size: 96px;
  font-weight: 700;
  line-height: 0.98;
  letter-spacing: -0.045em;
}

/* Same gradient as the landing page hero. */
.baked {
  background: linear-gradient(100deg, rgb(var(--violet-rgb)) 0%, #d98bb0 45%, var(--warm) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.pitch {
  margin-top: 28px;
  text-wrap: pretty;
  font-size: 28px;
  line-height: 1.4;
  color: var(--muted);
}

.default-card .domain {
  grid-column: 1 / -1;
  padding-bottom: 8px;
}
`;

/**
 * Runs in the page:
 * - shrinks the title from 68px to 60px until it fits in 3 lines (fails otherwise, as we never truncate),
 * - keeps the first subtitle candidate that fits on one line.
 */
const FIT_SCRIPT = `
(async () => {
  try {
    await Promise.all([
      document.fonts.load('600 68px Geist'),
      document.fonts.load('700 96px Geist'),
      document.fonts.load('400 26px Geist'),
      document.fonts.load('500 22px "Geist Mono"'),
    ]);
    await document.fonts.ready;
    if (![...document.fonts].some((font) => font.family.includes('Geist') && font.status === 'loaded')) {
      throw new Error('Geist font did not load.');
    }

    const title = document.querySelector('[data-fit-title]');
    if (title) {
      let fits = false;
      for (let size = 68; size >= 60; size -= 2) {
        title.style.fontSize = size + 'px';
        const lineHeight = parseFloat(getComputedStyle(title).lineHeight);
        const lines = Math.round(title.getBoundingClientRect().height / lineHeight);
        const overflows = title.scrollWidth > title.clientWidth;
        if (lines <= 3 && !overflows) {
          fits = true;
          break;
        }
      }
      if (!fits) {
        throw new Error('Title does not fit in 3 lines: ' + title.textContent);
      }
    }

    let subtitleFound = false;
    for (const subtitle of document.querySelectorAll('[data-subtitle-candidate]')) {
      if (!subtitleFound && subtitle.scrollWidth <= subtitle.clientWidth) {
        subtitleFound = true;
      } else {
        subtitle.remove();
      }
    }
  } catch (error) {
    window.__error = String(error);
  }
  window.__ready = true;
})();
`;
