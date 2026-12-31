import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Resource, ResourceType } from '@marmicode/resource/core';
import {
  provideResourceRepositoryFake,
  ResourceRepositoryFake,
} from '@marmicode/resource/infra/testing';
import { provideSiteConfig } from '@marmicode/shared/core';
import { Subject } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { LibraryPage } from './library-page.ng';

describe(LibraryPage.name, () => {
  it('lists resources newest first, one per row', async () => {
    const { getRows } = await mountLibraryPage({
      resources: [APR_2023_ARTICLE, OCT_2022_VIDEO, NOV_2024_ARTICLE],
    });

    expect(getRows().map(({ title }) => title)).toEqual([
      NOV_2024_ARTICLE.title,
      APR_2023_ARTICLE.title,
      OCT_2022_VIDEO.title,
    ]);
    expect(
      getRows().find(({ title }) => title === OCT_2022_VIDEO.title),
    ).toMatchObject({
      playBadge: '40 min',
      action: 'Watch',
    });
  });

  it('rows show topic tags in alphabetical order', async () => {
    const { getRows, getText } = await mountLibraryPage({
      resources: [NOV_2024_ARTICLE],
    });

    expect(getRows()[0]?.topicTags).toEqual(['Angular', 'Testing']);
    expect(getText()).not.toMatch(/you will learn/i);
  });

  it('lists topics in alphabetical order', async () => {
    const { getTopicFilters } = await mountLibraryPage();

    const [allTopics, ...topics] = getTopicFilters();

    expect(allTopics).toBe('All topics');
    expect(topics.length).toBeGreaterThan(1);
    expect(topics).toEqual(
      [...topics].sort((a, b) => (a ?? '').localeCompare(b ?? '')),
    );
  });

  it('filters by kind, topic and search', async () => {
    const { click, getHeading, getRowTitles, search } =
      await mountLibraryPage();

    await click('Videos');
    expect(getRowTitles()).toEqual([
      OCT_2022_VIDEO.title,
      JUL_2020_VIDEO.title,
    ]);
    await click('All');

    await click('Talks');
    expect(getRowTitles()).toEqual([
      MAR_2026_TALK.title,
      OCT_2023_FRENCH_TALK.title,
    ]);
    await click('All');

    await click('Music');
    expect(getRowTitles()).toEqual([MAY_2025_SONG.title]);
    await click('All');

    await click('Podcasts & shows');
    expect(getRowTitles()).toEqual([JUL_2025_SHOW.title]);
    await click('All');

    await click('Reactivity');
    expect(getRowTitles()).toEqual([
      APR_2023_ARTICLE.title,
      JUL_2020_VIDEO.title,
    ]);
    expect(getHeading()).toBe('2 results');
    await click('All topics');

    await search('signals');
    expect(getRowTitles()).toEqual([APR_2023_ARTICLE.title]);
  });

  it('combines the kind and topic filters', async () => {
    const { click, getRowTitles } = await mountLibraryPage();

    await click('Testing');
    expect(getRowTitles()).toEqual([
      MAR_2026_TALK.title,
      JUL_2025_SHOW.title,
      NOV_2024_ARTICLE.title,
      OCT_2022_VIDEO.title,
    ]);

    await click('Podcasts & shows');
    expect(getRowTitles()).toEqual([JUL_2025_SHOW.title]);

    await click('Reactivity');
    expect(getRowTitles()).toEqual([]);
  });

  it('filters by topic when clicking the tag of a row', async () => {
    const { clickTopicTag, getHeading, getPressedFilters, getRowTitles } =
      await mountLibraryPage();

    await clickTopicTag({ row: APR_2023_ARTICLE.title, topic: 'Reactivity' });

    expect(getRowTitles()).toEqual([
      APR_2023_ARTICLE.title,
      JUL_2020_VIDEO.title,
    ]);
    expect(getHeading()).toBe('2 results');
    expect(getPressedFilters()).toEqual(['All', 'Reactivity', 'All languages']);
  });

  it('keeps the other filters when clicking the tag of a row', async () => {
    const { clickTopicTag, getPressedFilters, getUrl } = await mountLibraryPage(
      { url: '/library?type=article&language=en&q=signals' },
    );

    await clickTopicTag({ row: APR_2023_ARTICLE.title, topic: 'Reactivity' });

    expect(getPressedFilters()).toEqual(['Articles', 'Reactivity', 'English']);
    expect(getUrl()).toBe(
      '/library?type=article&language=en&q=signals&topic=reactivity#resources',
    );
  });

  it.each([
    { url: '/library?type=music', titles: () => [MAY_2025_SONG.title] },
    { url: '/library?topic=ai', titles: () => [JUL_2025_SHOW.title] },
    {
      url: '/library?language=fr',
      titles: () => [OCT_2023_FRENCH_TALK.title],
    },
    { url: '/library?q=suspensify', titles: () => [APR_2023_ARTICLE.title] },
    {
      url: '/library?type=talk&topic=testing&language=en&q=specs',
      titles: () => [MAR_2026_TALK.title],
    },
  ])('filters by the query params of $url', async ({ url, titles }) => {
    const { getRowTitles } = await mountLibraryPage({ url });

    expect(getRowTitles()).toEqual(titles());
  });

  it('shows the filters of the URL', async () => {
    const { getPressedFilters, getSearch } = await mountLibraryPage({
      url: '/library?type=talk&topic=testing&language=en&q=specs',
    });

    expect(getPressedFilters()).toEqual(['Talks', 'Testing', 'English']);
    expect(getSearch()).toBe('specs');
  });

  it('writes the filters to the URL', async () => {
    const { click, getUrl, search } = await mountLibraryPage();

    await click('Talks');
    await click('Testing');
    await click('English');
    expect(getUrl()).toBe('/library?type=talk&topic=testing&language=en');

    await search('specs');
    await expect
      .poll(getUrl)
      .toBe('/library?type=talk&topic=testing&language=en&q=specs');

    await click('All');
    await click('All topics');
    await click('All languages');
    expect(getUrl()).toBe('/library?q=specs');
  });

  it('keeps what was just typed when clicking a filter', async () => {
    const { click, getSearch, getUrl, search } = await mountLibraryPage();

    await search('specs');
    await click('Talks');

    expect(getSearch()).toBe('specs');
    expect(getUrl()).toBe('/library?type=talk&q=specs');
  });

  it('keeps every filter when clicking several ones in a row', async () => {
    const { clickAtOnce, getPressedFilters, getUrl } = await mountLibraryPage();

    await clickAtOnce(['Talks', 'Testing', 'English']);

    expect(getUrl()).toBe('/library?type=talk&topic=testing&language=en');
    expect(getPressedFilters()).toEqual(['Talks', 'Testing', 'English']);
  });

  it('keeps what was just typed when leaving the search for the tag of a row', async () => {
    const { clickTopicTag, getSearch, getUrl, leaveSearch, search } =
      await mountLibraryPage();

    await search('signals');
    await leaveSearch();
    await clickTopicTag({ row: APR_2023_ARTICLE.title, topic: 'Reactivity' });

    expect(getSearch()).toBe('signals');
    expect(getUrl()).toBe('/library?q=signals&topic=reactivity#resources');
  });

  it('forgets what was just typed when the URL changes', async () => {
    const { getSearch, getUrl, navigate, search, waitForSearchDebounce } =
      await mountLibraryPage({ url: '/library?q=signals' });

    await search('specs');
    await navigate('/library?topic=reactivity');
    expect(getSearch()).toBe('');

    await waitForSearchDebounce();
    expect(getSearch()).toBe('');
    expect(getUrl()).toBe('/library?topic=reactivity');
  });

  it('writes the search to the URL once a canceled navigation is over', async () => {
    const {
      cancelForbiddenNavigation,
      getPendingUrl,
      getSearch,
      getUrl,
      navigate,
      search,
    } = await mountLibraryPage();

    /* Both only settle once the navigation is over. */
    const navigation = navigate(FORBIDDEN_URL);
    const typing = search('specs');

    await wait(LONGER_THAN_SEARCH_DEBOUNCE);
    expect(getPendingUrl()).toBe(FORBIDDEN_URL);

    cancelForbiddenNavigation();
    await Promise.all([navigation, typing]);

    await expect.poll(getUrl).toBe('/library?q=specs');
    expect(getSearch()).toBe('specs');
  });

  it('follows the URL after searching', async () => {
    const { getRowTitles, getSearch, getUrl, navigate, search } =
      await mountLibraryPage();

    await search('signals');
    await expect.poll(getUrl).toBe('/library?q=signals');
    await navigate('/library');

    expect(getSearch()).toBe('');
    expect(getRowTitles()).toEqual(RESOURCES.map(({ title }) => title));
  });

  it('ignores unknown filters in the URL', async () => {
    const { getPressedFilters, getRowTitles } = await mountLibraryPage({
      url: '/library?type=unknown&topic=unknown&language=unknown',
    });

    expect(getRowTitles()).toEqual(RESOURCES.map(({ title }) => title));
    expect(getPressedFilters()).toEqual(['All', 'All topics', 'All languages']);
  });

  it('filters by language', async () => {
    const { click, getHeading, getRowTitles } = await mountLibraryPage();

    await click('French');
    expect(getRowTitles()).toEqual([OCT_2023_FRENCH_TALK.title]);
    expect(getHeading()).toBe('1 result');

    await click('English');
    expect(getRowTitles()).toEqual(
      RESOURCES.filter((resource) => resource !== OCT_2023_FRENCH_TALK).map(
        ({ title }) => title,
      ),
    );

    await click('All languages');
    expect(getRowTitles()).toEqual(RESOURCES.map(({ title }) => title));
  });

  it('empty search shows the empty state', async () => {
    const {
      click,
      getPressedFilters,
      getRowTitles,
      getSearch,
      getText,
      getUrl,
      search,
    } = await mountLibraryPage();

    await click('Videos');
    await search('xyz');

    expect(getRowTitles()).toEqual([]);
    expect(getText()).toContain("That one hasn't been cooked yet.");

    await click('Show everything');

    expect(getRowTitles()).toEqual(RESOURCES.map(({ title }) => title));
    expect(getSearch()).toBe('');
    expect(getPressedFilters()).toEqual(['All', 'All topics', 'All languages']);
    expect(getUrl()).toBe('/library');
  });

  it('cookbook banner links to the cookbook', async () => {
    const { getLink, isAboveTheList } = await mountLibraryPage();

    const link = getLink('https://cookbook.marmicode.io');

    expect(link?.getAttribute('target')).toBe('_blank');
    expect(isAboveTheList(link)).toBe(true);
  });

  it('skills banner links to the agent skills', async () => {
    const { getLink, isAboveTheList } = await mountLibraryPage();

    const link = getLink('https://github.com/marmicode/skills');

    expect(link?.textContent).toContain('Agent Skills');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(isAboveTheList(link)).toBe(true);
  });
});

const MAR_2026_TALK = aResource({
  title: 'Ashes to Ashes, Specs to Specs',
  summary: 'A farewell to old testing tools.',
  type: ResourceType.Talk,
  slug: 'ashes-to-ashes-specs-to-specs',
  url: 'https://www.youtube.com/watch?v=ashes-to-ashes',
  releasedAt: new Date('2026-03-23'),
  duration: 43,
  topics: ['testing'],
});

const JUL_2025_SHOW = aResource({
  title: 'The Thinking Loop: TDD in the Age of Agents',
  summary: 'AngularAir episode introducing Charted Coding.',
  type: ResourceType.Show,
  slug: 'the-thinking-loop',
  url: 'https://www.youtube.com/watch?v=the-thinking-loop',
  releasedAt: new Date('2025-07-31'),
  duration: 69,
  topics: ['ai', 'testing'],
});

const MAY_2025_SONG = aResource({
  title: 'Ahead of Her Time',
  summary: 'A song for a framework that gets younger as it ages.',
  type: ResourceType.Music,
  slug: 'ahead-of-her-time',
  url: 'https://www.youtube.com/watch?v=ahead-of-her-time',
  releasedAt: new Date('2025-05-20'),
  duration: 2,
  topics: ['angular'],
});

const NOV_2024_ARTICLE = aResource({
  title:
    'The Missing Ingredient for Angular Template Code Coverage and Future-Proof Testing',
  summary:
    'How turning on Ahead-Of-Time compilation for your Angular tests enables accurate template code coverage.',
  type: ResourceType.BlogPost,
  slug: 'angular-template-code-coverage-and-future-proof-testing',
  releasedAt: new Date('2024-11-12'),
  duration: 6,
  topics: ['testing', 'angular'],
});

const OCT_2023_FRENCH_TALK = aResource({
  title: 'Finies les apps, pensez libs avec Nx !',
  summary: 'DevFest Nantes 2023, in French.',
  type: ResourceType.Talk,
  slug: 'finies-les-apps-pensez-libs-avec-nx',
  url: 'https://www.youtube.com/watch?v=finies-les-apps',
  releasedAt: new Date('2023-10-20'),
  duration: 51,
  language: 'fr',
  topics: ['nx', 'architecture'],
});

const APR_2023_ARTICLE = aResource({
  title: 'Managing RxJS Traffic with Signals and Suspensify',
  summary:
    'Handling pending status and errors across RxJS & Signals can quickly get tricky.',
  type: ResourceType.BlogPost,
  slug: 'managing-rxjs-traffic-with-signals-and-suspensify',
  releasedAt: new Date('2023-04-20'),
  duration: 9,
  topics: ['angular', 'reactivity'],
});

const OCT_2022_VIDEO = aResource({
  title: 'Cypress Component Testing — The Disappearance of Mr. Button',
  summary: 'Talk at NG-DE 2022 on testing Angular components with Cypress.',
  type: ResourceType.ExternalVideo,
  slug: 'cypress-component-testing-the-disappearance-of-mr-button',
  url: 'https://www.youtube.com/watch?v=mr-button',
  releasedAt: new Date('2022-10-06'),
  duration: 40,
  topics: ['testing', 'angular'],
});

const JUL_2020_VIDEO = aResource({
  title: 'What happens when you cancel an HTTP Request?',
  summary:
    'Following a cancelled request all the way from the browser to the backend.',
  type: ResourceType.ExternalVideo,
  slug: 'what-happens-when-you-cancel-an-http-request',
  url: 'https://www.youtube.com/watch?v=cancel-http-request',
  releasedAt: new Date('2020-07-02'),
  duration: 25,
  topics: ['reactivity'],
});

const RESOURCES = [
  MAR_2026_TALK,
  JUL_2025_SHOW,
  MAY_2025_SONG,
  NOV_2024_ARTICLE,
  OCT_2023_FRENCH_TALK,
  APR_2023_ARTICLE,
  OCT_2022_VIDEO,
  JUL_2020_VIDEO,
];

/* Longer than the pause in typing that the page waits for. */
const LONGER_THAN_SEARCH_DEBOUNCE = 400;

/* Navigating there is pending until `cancelForbiddenNavigation()`. */
const FORBIDDEN_URL = '/forbidden';

async function mountLibraryPage({
  url = '/library',
  resources = RESOURCES,
}: { url?: string; resources?: Resource[] } = {}) {
  const forbiddenGuardResult$ = new Subject<boolean>();

  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          { path: 'library', component: LibraryPage },
          {
            path: FORBIDDEN_URL.slice(1),
            canActivate: [() => forbiddenGuardResult$],
            children: [],
          },
        ],
        withComponentInputBinding(),
      ),
      provideSiteConfig({ origin: 'https://marmicode.io' }),
      provideResourceRepositoryFake(),
    ],
  });

  TestBed.inject(ResourceRepositoryFake).configure({ resources });

  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  /* Resources load in an effect, after the navigation settles. */
  await harness.fixture.whenStable();

  const host: HTMLElement = harness.routeNativeElement!;

  /* One row per resource, in display order. */
  const getRows = () =>
    Array.from(host.querySelectorAll('mc-resource-row')).map((row) => ({
      title: getTextContent(row.querySelector('h3')),
      playBadge: getTextContent(row.querySelector('.play')),
      action: getTextContent(row.querySelector('.read')),
      topicTags: Array.from(row.querySelectorAll('.topic-tag')).map((tag) =>
        getTextContent(tag),
      ),
    }));

  const clickButton = (name: string) =>
    Array.from(host.querySelectorAll('button'))
      .find((button) => getAccessibleText(button) === name)
      ?.click();

  return {
    cancelForbiddenNavigation: () => forbiddenGuardResult$.next(false),
    /* Clicks a filter or a button by its accessible text. */
    async click(name: string) {
      clickButton(name);
      await harness.fixture.whenStable();
    },
    /* Clicks without waiting in between, e.g. clicks replayed after hydration. */
    async clickAtOnce(names: string[]) {
      names.forEach(clickButton);
      await harness.fixture.whenStable();
    },
    async clickTopicTag({ row, topic }: { row: string; topic: string }) {
      Array.from(host.querySelectorAll('mc-resource-row'))
        .filter((el) => getTextContent(el.querySelector('h3')) === row)
        .flatMap((el) =>
          Array.from(el.querySelectorAll<HTMLElement>('.topic-tag')),
        )
        .find((tag) => getTextContent(tag) === topic)
        ?.click();
      await harness.fixture.whenStable();
    },
    getLink: (href: string) => host.querySelector(`a[href="${href}"]`),
    /* Whether the element comes before the first resource row. */
    isAboveTheList: (element: Element | null) => {
      const firstRow = host.querySelector('mc-resource-row');
      return (
        element != null &&
        firstRow != null &&
        (element.compareDocumentPosition(firstRow) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
          0
      );
    },
    /* The list heading: "Everything", or the live result count. */
    getHeading: () => getTextContent(host.querySelector('[role="status"]')),
    /* The pressed kind, topic and language filters. */
    getPressedFilters: () =>
      Array.from(host.querySelectorAll('button[aria-pressed="true"]')).map(
        (button) => getAccessibleText(button),
      ),
    getRows,
    getRowTitles: () => getRows().map(({ title }) => title),
    getSearch: () =>
      host.querySelector<HTMLInputElement>('input[type="search"]')?.value,
    getText: () => getTextContent(host),
    getTopicFilters: () =>
      Array.from(host.querySelectorAll('mc-topic-filter button')).map(
        (button) => getAccessibleText(button),
      ),
    /* Where the navigation in progress is heading to. */
    getPendingUrl: () =>
      TestBed.inject(Router).currentNavigation()?.extractedUrl.toString(),
    getUrl: () => TestBed.inject(Router).url,
    /* Browsers dispatch `change` when the edited field loses the focus. */
    async leaveSearch() {
      host
        .querySelector('input[type="search"]')
        ?.dispatchEvent(new Event('change'));
      await harness.fixture.whenStable();
    },
    async navigate(url: string) {
      await harness.navigateByUrl(url);
      await harness.fixture.whenStable();
    },
    async search(text: string) {
      const input = host.querySelector<HTMLInputElement>(
        'input[type="search"]',
      );
      if (!input) {
        throw new Error('Search input not found');
      }
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
    },
    async waitForSearchDebounce() {
      await wait(LONGER_THAN_SEARCH_DEBOUNCE);
      await harness.fixture.whenStable();
    },
  };
}

function wait(duration: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, duration));
}

function aResource(
  resource: Pick<
    Resource,
    'title' | 'summary' | 'type' | 'slug' | 'releasedAt' | 'duration' | 'topics'
  > &
    Partial<Resource>,
): Resource {
  return {
    pictureUri: `/${resource.slug}.webp`,
    ...resource,
  };
}

function getTextContent(element: Element | null) {
  return element?.textContent?.replace(/\s+/g, ' ').trim();
}

/* Good enough for buttons: the text without the parts hidden from screen readers. */
function getAccessibleText(element: Element | null) {
  const clone = element?.cloneNode(true) as Element | undefined;
  clone
    ?.querySelectorAll('[aria-hidden="true"]')
    .forEach((hidden) => hidden.remove());
  return getTextContent(clone ?? null);
}
