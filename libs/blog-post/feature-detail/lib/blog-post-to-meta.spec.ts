import { describe, expect, it } from 'vitest';
import { createBlogPost } from '@marmicode/blog-post/ui';
import { blogPostToPageInfo } from './blog-post-to-page-info';

describe(blogPostToPageInfo, () => {
  it('converts blog post to page info', () => {
    const blogPost = createBlogPostWithPicture(
      'https://images.ctfassets.net/space/burger.png',
    );

    expect(blogPostToPageInfo({ blogPost, slug: 'burger' })).toEqual({
      type: 'article',
      author: {
        name: 'Younes Jaaidi',
        pictureUri: null,
        twitter: 'yjaaidi',
      },
      description: 'Life is too short...',
      path: '/blog/burger',
      pictureUri: 'https://images.ctfassets.net/space/burger.png',
      shareImageUri:
        'https://images.ctfassets.net/space/burger.png?fm=jpg&w=1200&h=630&fit=fill&f=faces',
      title: 'Title',
    });
  });

  it('falls back to default share card when picture cannot be converted to JPG', () => {
    const blogPost = createBlogPostWithPicture(
      'https://images.ctfassets.net/space/octopus.avif',
    );

    expect(blogPostToPageInfo({ blogPost, slug: 'octopus' })).toMatchObject({
      pictureUri: undefined,
      shareImageUri: undefined,
    });
  });

  it('uses no share image when blog post has no picture', () => {
    const blogPost = createBlogPostWithPicture(undefined);

    expect(blogPostToPageInfo({ blogPost, slug: 'burger' })).toMatchObject({
      pictureUri: undefined,
      shareImageUri: undefined,
    });
  });
});

function createBlogPostWithPicture(pictureUri: string | undefined) {
  return createBlogPost({
    id: 'blog-post-id',
    author: {
      name: 'Younes Jaaidi',
      pictureUri: null,
      twitter: 'yjaaidi',
    },
    duration: 6,
    pictureUri,
    releasedAt: null,
    summary: 'Life is too short...',
    title: 'Title',
    text: 'content',
  });
}
