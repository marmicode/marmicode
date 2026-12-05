import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ContentEntry, ContentType } from '@marmicode/content/infra';
import {
  ContentRepositoryFake,
  provideContentRepositoryFake,
} from '@marmicode/content/infra/testing';
import { provideSiteConfig } from '@marmicode/shared/core';
import { describe, expect, it } from 'vitest';
import { BlogPostDetailPageComponent } from './blog-post-detail-page.component';
import { routes } from './blog-post-feature-detail.routing.module';

describe(BlogPostDetailPageComponent.name, () => {
  it('shares the post with its own url and title', async () => {
    const { getMetaContent } = await mountBlogPostDetailPage({
      slug: CURRENT_POST.slug,
      entries: [NOV_2024_ARTICLE, CURRENT_POST],
    });

    expect({
      url: getMetaContent('og:url'),
      title: getMetaContent('og:title'),
    }).toEqual({
      url: 'https://marmicode.io/blog/managing-rxjs-traffic-with-signals-and-suspensify',
      title: 'Managing RxJS Traffic with Signals and Suspensify | Marmicode',
    });
  });

  it('keep cooking excludes the current post', async () => {
    const { getKeepCookingTitles } = await mountBlogPostDetailPage({
      slug: CURRENT_POST.slug,
      entries: [
        NOV_2024_ARTICLE,
        CURRENT_POST,
        OCT_2022_VIDEO,
        MAR_2019_ARTICLE,
      ],
    });

    expect(getKeepCookingTitles()).toHaveLength(3);
    expect(getKeepCookingTitles()).not.toContain(CURRENT_POST.title);
  });
});

const NOV_2024_ARTICLE = anEntry({
  title:
    'The Missing Ingredient for Angular Template Code Coverage and Future-Proof Testing',
  slug: 'angular-template-code-coverage-and-future-proof-testing',
  releasedAt: '2024-11-12T00:00:00.000Z',
  type: 'blog-post',
});

const CURRENT_POST = anEntry({
  title: 'Managing RxJS Traffic with Signals and Suspensify',
  slug: 'managing-rxjs-traffic-with-signals-and-suspensify',
  releasedAt: '2023-04-20T00:00:00.000Z',
  type: 'blog-post',
});

const OCT_2022_VIDEO = anEntry({
  title: 'Cypress Component Testing — The Disappearance of Mr. Button',
  slug: 'cypress-component-testing-the-disappearance-of-mr-button',
  releasedAt: '2022-10-06T00:00:00.000Z',
  type: 'external-video',
  url: 'https://www.youtube.com/watch?v=mr-button',
});

const MAR_2019_ARTICLE = anEntry({
  title: 'Your Angular Module is a SCAM!',
  slug: 'your-angular-module-is-a-scam',
  releasedAt: '2019-03-11T00:00:00.000Z',
  type: 'blog-post',
});

function anEntry({
  title,
  slug,
  releasedAt,
  type,
  url,
}: {
  title: string;
  slug: string;
  releasedAt: string;
  type: ContentType;
  url?: string;
}): ContentEntry & { text?: string } {
  return {
    slug,
    type,
    title,
    summary: `${title}, in a few words.`,
    releasedAt: new Date(releasedAt),
    duration: 6,
    pictureUri: `/${slug}.webp`,
    url,
    topics: [],
    text: type === 'blog-post' ? 'Life is too short.' : undefined,
  };
}

async function mountBlogPostDetailPage({
  slug,
  entries,
}: {
  slug: string;
  entries: Array<ContentEntry & { text?: string }>;
}) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [{ path: 'blog', children: routes }],
        withComponentInputBinding(),
      ),
      provideSiteConfig({ origin: 'https://marmicode.io' }),
      provideContentRepositoryFake(),
    ],
  });

  TestBed.inject(ContentRepositoryFake).configure({ entries });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(`/blog/${slug}`);
  await harness.fixture.whenStable();

  const element: HTMLElement = harness.routeNativeElement!;

  return {
    getMetaContent(property: string) {
      return document.head
        .querySelector(`meta[property="${property}"]`)
        ?.getAttribute('content');
    },
    getKeepCookingTitles() {
      return Array.from(element.querySelectorAll('mc-resource-row h3')).map(
        (title) => title.textContent?.trim(),
      );
    },
  };
}
