import { TestBed } from '@angular/core/testing';
import { ResourceType } from '@marmicode/resource/core';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ResourceRepository } from './resource-repository';

describe(ResourceRepository.name, () => {
  it('lists resources newest first', async () => {
    const resources = await getResources();

    const releaseTimes = resources.map(({ releasedAt }) =>
      releasedAt.getTime(),
    );
    expect(releaseTimes).toEqual([...releaseTimes].sort((a, b) => b - a));
  });

  it('reads the frontmatter', async () => {
    const resources = await getResources();

    expect(
      resources.find(
        ({ slug }) => slug === 'what-happens-when-you-cancel-an-http-request',
      ),
    ).toEqual({
      slug: 'what-happens-when-you-cancel-an-http-request',
      type: ResourceType.ExternalVideo,
      title: 'What happens when you cancel an HTTP Request?',
      releasedAt: new Date('2020-07-07T00:00+02:00'),
      duration: 25,
      pictureUri:
        '/resource/infra/resources/what-happens-when-you-cancel-an-http-request/what-happens-when-you-cancel-an-http-request.webp',
      shareImageUri:
        '/resource/infra/resources/what-happens-when-you-cancel-an-http-request/what-happens-when-you-cancel-an-http-request.og.jpg',
      url: 'https://youtu.be/EpOdHEvZQ4w?t=180',
      topics: ['rxjs'],
    });
  });

  it('points article media to their published files', async () => {
    const article = await getArticle('managing-rxjs-traffic-with-signals');

    expect(article?.text).toContain(
      '](/resource/infra/resources/managing-rxjs-traffic-with-signals/rxjs-signal-error.mp4)',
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

function getResources() {
  return firstValueFrom(TestBed.inject(ResourceRepository).getResources());
}

function getArticle(slug: string) {
  return firstValueFrom(TestBed.inject(ResourceRepository).getArticle(slug));
}
