import { TestBed } from '@angular/core/testing';
import { ContentRepository } from '@marmicode/content/infra';
import { ResourceType } from '@marmicode/resource/core';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ResourceRepository } from './resource-repository';

describe(ResourceRepository.name, () => {
  it('lists every entry, newest first', async () => {
    const resources = await getResources();

    const releaseTimes = resources.map(({ releasedAt }) =>
      releasedAt.getTime(),
    );
    expect(resources).toHaveLength(
      TestBed.inject(ContentRepository).getEntries().length,
    );
    expect(releaseTimes).toEqual([...releaseTimes].sort((a, b) => b - a));
  });

  it('lists metadata only', async () => {
    const resources = await getResources();

    expect(
      resources.find(
        ({ slug }) => slug === 'managing-rxjs-traffic-with-signals',
      ),
    ).toEqual({
      slug: 'managing-rxjs-traffic-with-signals',
      type: ResourceType.BlogPost,
      title: 'Managing RxJS Traffic with Signals and Suspensify',
      summary: expect.stringMatching(/^Angular provides useful tools/),
      releasedAt: new Date('2023-04-28T12:00+02:00'),
      duration: 9,
      pictureUri:
        '/content/infra/articles/managing-rxjs-traffic-with-signals/managing-rxjs-traffic-with-signals.jpg',
      url: undefined,
      topics: ['angular', 'signals', 'rxjs'],
    });
  });

  it('knows every topic of the content', async () => {
    const resources = await getResources();
    const entries = TestBed.inject(ContentRepository).getEntries();

    expect(resources.map(({ topics }) => topics)).toEqual(
      [...entries]
        .sort((a, b) => b.releasedAt.getTime() - a.releasedAt.getTime())
        .map(({ topics }) => topics),
    );
  });
});

function getResources() {
  return firstValueFrom(TestBed.inject(ResourceRepository).getResources());
}
