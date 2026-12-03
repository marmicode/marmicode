import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ContentRepository } from './content-repository';

describe(ContentRepository.name, () => {
  it('reads the frontmatter and publishes the pictures', () => {
    const entry = TestBed.inject(ContentRepository)
      .getEntries()
      .find(
        ({ slug }) => slug === 'what-happens-when-you-cancel-an-http-request',
      );

    expect(entry).toEqual({
      slug: 'what-happens-when-you-cancel-an-http-request',
      type: 'external-video',
      title: 'What happens when you cancel an HTTP Request?',
      releasedAt: new Date('2020-07-07T00:00+02:00'),
      duration: 25,
      pictureUri:
        '/content/infra/videos/what-happens-when-you-cancel-an-http-request/what-happens-when-you-cancel-an-http-request.webp',
      shareImageUri:
        '/content/infra/videos/what-happens-when-you-cancel-an-http-request/what-happens-when-you-cancel-an-http-request.og.jpg',
      url: 'https://youtu.be/EpOdHEvZQ4w?t=180',
      topics: ['rxjs'],
    });
  });

  it('points article media to their published files', async () => {
    const article = await getArticle('managing-rxjs-traffic-with-signals');

    expect(article?.text).toContain(
      '](/content/infra/articles/managing-rxjs-traffic-with-signals/rxjs-signal-error.mp4)',
    );
    expect(article?.text).not.toContain('](./');
  });

  it('has no article for a video', async () => {
    expect(
      await getArticle('what-happens-when-you-cancel-an-http-request'),
    ).toBeUndefined();
  });

  it('has no article for an unknown slug', async () => {
    expect(await getArticle('unknown')).toBeUndefined();
  });
});

function getArticle(slug: string) {
  return firstValueFrom(TestBed.inject(ContentRepository).getArticle(slug));
}
