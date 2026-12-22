import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { ResourceRow, ResourceRowData } from './resource-row.ng';

describe(ResourceRow.name, () => {
  it('row falls back to a placeholder thumbnail', async () => {
    const { getThumbnail } = await mountResourceRow({
      ...ARTICLE,
      pictureUri: undefined,
    });

    expect(getThumbnail()?.querySelector('img')).toBeNull();
    expect(
      getThumbnail()?.querySelector(':scope > [aria-hidden="true"]'),
    ).not.toBeNull();
  });

  it.each([
    { duration: 43, playTime: '43 min' },
    { duration: 60, playTime: '1h' },
    { duration: 65, playTime: '1h05' },
    { duration: 105, playTime: '1h45' },
  ])(
    'shows $duration minutes as "$playTime"',
    async ({ duration, playTime }) => {
      const { getPlayTime } = await mountResourceRow({
        ...ARTICLE,
        kind: 'talk',
        duration,
      });

      expect(getPlayTime()).toBe(playTime);
    },
  );

  it('topic tags link to the library filtered by topic', async () => {
    const { getTopicLinks } = await mountResourceRow(ARTICLE);

    expect(getTopicLinks()).toEqual([
      { text: 'Angular', href: '/library?topic=angular#resources' },
      { text: 'Architecture', href: '/library?topic=architecture#resources' },
    ]);
  });
});

const ARTICLE: ResourceRowData = {
  title: 'Your Angular Module is a SCAM!',
  summary:
    'Choosing the right modules architecture is tricky… but wait, do we really need modules?',
  kind: 'article',
  releasedAt: new Date('2019-03-11'),
  duration: 4,
  pictureUri: 'https://marmicode.io/media/scam.png',
  topics: [
    { value: 'angular', label: 'Angular' },
    { value: 'architecture', label: 'Architecture' },
  ],
  link: { route: ['/', 'blog', 'your-angular-module-is-a-scam'] },
};

async function mountResourceRow(resource: ResourceRowData) {
  @Component({
    imports: [ResourceRow],
    template: `<mc-resource-row [resource]="resource()" />`,
  })
  class TestHost {
    resource = signal(resource);
  }

  TestBed.configureTestingModule({ providers: [provideRouter([])] });

  const fixture = TestBed.createComponent(TestHost);
  await fixture.whenStable();

  const host: HTMLElement = fixture.nativeElement;

  return {
    getPlayTime: () => host.querySelector('.play')?.textContent?.trim(),
    getThumbnail: () => host.querySelector('.thumb'),
    getTopicLinks: () =>
      Array.from(host.querySelectorAll('.topic-tags a')).map((link) => ({
        text: link.textContent?.trim(),
        href: link.getAttribute('href'),
      })),
  };
}
