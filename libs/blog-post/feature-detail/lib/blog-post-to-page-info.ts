import { BlogPost } from '@marmicode/blog-post/ui';
import { blogPostDetailRouterHelper } from '@marmicode/shared/router-helpers';
import { createArticlePageInfo } from '@marmicode/shared/ui';

export function blogPostToPageInfo({
  blogPost,
  slug,
}: {
  blogPost: BlogPost;
  slug: string;
}) {
  /* Contentful can't convert some formats (e.g. AVIF) to JPG,
   * so we fall back to the default share card for these. */
  const pictureUri =
    blogPost.pictureUri &&
    CONTENTFUL_CONVERTIBLE_PICTURE.test(blogPost.pictureUri)
      ? blogPost.pictureUri
      : undefined;

  return createArticlePageInfo({
    author: blogPost.author,
    description: blogPost.summary,
    path: blogPostDetailRouterHelper.blogPostDetailUrl(slug),
    pictureUri,
    shareImageUri: pictureUri
      ? toContentfulShareImageUri(pictureUri)
      : undefined,
    title: blogPost.title,
  });
}

const CONTENTFUL_CONVERTIBLE_PICTURE = /\.(jpe?g|png|webp|gif)$/i;

/**
 * Crops the Contentful picture to a 1200×630 JPG (centred on faces),
 * as some apps (e.g. LinkedIn) don't render WebP or odd-sized previews.
 *
 * Cf. https://www.contentful.com/developers/docs/references/images-api/
 */
function toContentfulShareImageUri(pictureUri: string) {
  const url = new URL(pictureUri, 'https://images.ctfassets.net');
  url.search = new URLSearchParams({
    fm: 'jpg',
    w: '1200',
    h: '630',
    fit: 'fill',
    f: 'faces',
  }).toString();
  return url.href;
}
