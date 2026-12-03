import { BlogPost, createBlogPost } from '@marmicode/blog-post/ui';
import { Article } from '@marmicode/content/infra';
import { cookPicture } from '@marmicode/shared/ui';

/**
 * Every article is Younes's: same photo as the rest of the site, and his networks.
 */
const AUTHOR: BlogPost['author'] = {
  name: 'Younes Jaaidi',
  pictureUri: cookPicture.avatarUri,
  twitter: 'yjaaidi',
  bluesky: 'younesjd.dev',
  linkedin: 'yjaaidi',
};

export function articleToBlogPost(article: Article): BlogPost {
  return createBlogPost({
    slug: article.slug,
    author: AUTHOR,
    duration: article.duration,
    pictureUri: article.pictureUri,
    shareImageUri: article.shareImageUri,
    /* Dates become strings when they go through transfer state. */
    releasedAt: new Date(article.releasedAt),
    summary: article.summary,
    title: article.title,
    text: article.text,
  });
}
