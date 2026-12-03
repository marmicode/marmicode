import { describe, expect, it } from 'vitest';
import { createBlogPost } from '@marmicode/blog-post/ui';
import { blogPostToPageInfo } from './blog-post-to-page-info';

describe(blogPostToPageInfo, () => {
  it('converts blog post to page info', () => {
    const blogPost = createBlogPostWithPictures({
      pictureUri: '/media/burger.png',
      shareImageUri: '/media/burger.og.jpg',
    });

    expect(blogPostToPageInfo(blogPost)).toEqual({
      type: 'article',
      author: {
        name: 'Younes Jaaidi',
        twitter: 'yjaaidi',
      },
      description: 'Life is too short...',
      path: '/blog/burger',
      pictureUri: '/media/burger.png',
      shareImageUri: '/media/burger.og.jpg',
      title: 'Title',
    });
  });

  it('falls back to default share card when there is no share image', () => {
    const blogPost = createBlogPostWithPictures({
      pictureUri: '/media/octopus.avif',
      shareImageUri: undefined,
    });

    expect(blogPostToPageInfo(blogPost)).toMatchObject({
      pictureUri: undefined,
      shareImageUri: undefined,
    });
  });
});

function createBlogPostWithPictures({
  pictureUri,
  shareImageUri,
}: {
  pictureUri: string;
  shareImageUri: string | undefined;
}) {
  return createBlogPost({
    slug: 'burger',
    author: {
      name: 'Younes Jaaidi',
      twitter: 'yjaaidi',
    },
    duration: 6,
    pictureUri,
    shareImageUri,
    releasedAt: new Date('2024-11-18'),
    summary: 'Life is too short...',
    title: 'Title',
    text: 'content',
  });
}
