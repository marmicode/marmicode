import { BlogPost } from '@marmicode/blog-post/ui';
import { blogPostDetailRouterHelper } from '@marmicode/shared/router-helpers';
import { createArticlePageInfo } from '@marmicode/shared/ui';

export function blogPostToPageInfo(blogPost: BlogPost) {
  return createArticlePageInfo({
    author: blogPost.author,
    description: blogPost.summary,
    path: blogPostDetailRouterHelper.blogPostDetailUrl(blogPost.slug),
    /* Without a share image, the picture might be in a format that apps can't
     * preview (e.g. AVIF), so we fall back to the default share card. */
    pictureUri: blogPost.shareImageUri ? blogPost.pictureUri : undefined,
    shareImageUri: blogPost.shareImageUri,
    title: blogPost.title,
  });
}
