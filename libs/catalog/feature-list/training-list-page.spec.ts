import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideSiteConfig } from '@marmicode/shared/core';
import { TODAY } from '@marmicode/shared/utils';
import { describe, expect, it } from 'vitest';
import { TrainingListPage } from './training-list-page.ng';

describe(TrainingListPage.name, () => {
  it('lists each workshop once with its languages', async () => {
    const { getGroup } = await mountTrainingListPage();

    const cards = getGroup('Workshops')?.cards.filter(
      (card) => card.title === 'Pragmatic Angular Testing',
    );

    expect(cards).toEqual([
      expect.objectContaining({ languages: ['🇬🇧 EN', '🇫🇷 FR'] }),
    ]);
  });

  it('groups trainings by format with a description', async () => {
    const { getGroups } = await mountTrainingListPage();

    expect(
      getGroups().map(({ heading, description }) => ({
        heading,
        description,
      })),
    ).toEqual([
      { heading: 'Cohort', description: expect.stringContaining('multi-week') },
      {
        heading: 'Workshops',
        description: expect.stringContaining('one to three days'),
      },
      {
        heading: 'Video course',
        description: expect.stringContaining('Self-paced'),
      },
    ]);
  });

  it('shows English trainings by default', async () => {
    const { getGroups, getLanguageSwitch } = await mountTrainingListPage();

    const titles = getGroups().flatMap(({ cards }) =>
      cards.map(({ title }) => title),
    );
    expect(getLanguageSwitch()).toEqual({
      label: 'Voir les formations en français',
      href: '/trainings?lang=fr',
    });
    expect(titles).toContain('Pragmatic Angular Testing');
    expect(titles).not.toContain('Test Angular Pragmatique');
  });

  it('the French link switches to the French version', async () => {
    const { clickLink, getLanguageSwitch, getText, router } =
      await mountTrainingListPage();

    await clickLink('Voir les formations en français');

    expect(router.url).toBe('/trainings?lang=fr');
    expect(getText()).toContain('Des formations pratiques');
    expect(getLanguageSwitch()).toEqual({
      label: 'See trainings in English',
      href: '/trainings',
    });
  });

  it('French shows French copy, and the cohort', async () => {
    const { getGroups } = await mountTrainingListPage({
      url: '/trainings?lang=fr',
    });

    const groups = getGroups();
    const titles = groups.flatMap(({ cards }) =>
      cards.map(({ title }) => title),
    );
    expect(groups).toEqual([
      expect.objectContaining({ heading: 'Hybride' }),
      expect.objectContaining({
        heading: 'Formations',
        description: expect.stringContaining('un à trois jours'),
      }),
    ]);
    /* The cohort is only offered in English. */
    expect(groups[0]?.cards.map(({ lang }) => lang)).toEqual(['en']);
    expect(new Set(groups[1]?.cards.map(({ lang }) => lang))).toEqual(
      new Set(['fr']),
    );
    expect(titles).toContain('Test Angular Pragmatique');
    expect(titles).not.toContain('Pragmatic Angular Testing');
  });

  it('section tabs jump to each format', async () => {
    const { getGroups, getSectionTabs } = await mountTrainingListPage();

    expect(getSectionTabs()).toEqual([
      { label: 'Cohort', fragment: 'cohort' },
      { label: 'Workshops', fragment: 'workshops' },
      { label: 'Video course', fragment: 'video-course' },
    ]);
    expect(getGroups().map(({ id }) => id)).toEqual([
      'cohort',
      'workshops',
      'video-course',
    ]);
  });

  it('French section tabs skip formats not offered in French', async () => {
    const { getSectionTabs } = await mountTrainingListPage({
      url: '/trainings?lang=fr',
    });

    expect(getSectionTabs()).toEqual([
      { label: 'Hybride', fragment: 'cohort' },
      { label: 'Formations', fragment: 'workshops' },
    ]);
  });

  it('French section tabs keep the language', async () => {
    const { getSectionTabLinks } = await mountTrainingListPage({
      url: '/trainings?lang=fr',
    });

    expect(getSectionTabLinks()).toEqual([
      '/trainings?lang=fr#cohort',
      '/trainings?lang=fr#workshops',
    ]);
  });

  it('explains what a cohort is in a bubble', async () => {
    const { getInfoBubble } = await mountTrainingListPage();

    expect(getInfoBubble("What's a cohort?")).toEqual({
      popover: 'auto',
      text: expect.stringContaining('start on the same day'),
    });
  });

  it('cards keep their links', async () => {
    const { clickLink, getGroup } = await mountTrainingListPage();

    expect(getGroup('Cohort')?.cards[0]?.link).toEqual({
      href: '/cohorts/from-drift-to-trust-for-angular',
      target: null,
    });
    expect(getGroup('Video course')?.cards[0]?.link).toEqual({
      href: 'https://courses.marmicode.io/courses/pragmatic-angular-testing',
      target: '_blank',
      rel: 'noopener',
    });

    await clickLink('Voir les formations en français');

    expect(
      getGroup('Formations')?.cards.find(
        ({ title }) => title === 'Test Angular Pragmatique',
      )?.link,
    ).toEqual({ href: '/trainings/test-angular-pragmatique', target: null });
  });

  it('cards show the next session', async () => {
    const { getGroup } = await mountTrainingListPage({ today: '2026-11-27' });

    const getNextSession = (title: string) =>
      getGroup('Workshops')?.cards.find((card) => card.title === title)
        ?.nextSession;

    expect(getNextSession('Pragmatic Angular Testing')).toMatch(
      /^Next · Jan 12\s?–\s?14$/,
    );
    expect(getNextSession('Pragmatic React Testing')).toBeUndefined();
  });

  it('cards are announced in their language', async () => {
    const { clickLink, getGroup } = await mountTrainingListPage();

    await clickLink('Voir les formations en français');

    expect(
      getGroup('Formations')?.cards.find(
        ({ title }) => title === 'Test Angular Pragmatique',
      ),
    ).toMatchObject({
      lang: 'fr',
      hiddenText: 'Langues : anglais, français',
    });
  });
});

async function mountTrainingListPage({
  today = '2026-11-27',
  url = '/trainings',
}: { today?: string; url?: string } = {}) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [{ path: 'trainings', component: TrainingListPage }],
        withComponentInputBinding(),
      ),
      provideSiteConfig({ origin: 'https://marmicode.io' }),
      { provide: TODAY, useValue: () => new Date(today) },
    ],
  });

  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  const fixture = harness.fixture;
  await fixture.whenStable();

  /* Re-read on each call: a navigation can render a new page. */
  const getHost = (): HTMLElement => harness.routeNativeElement!;

  /* One section per format, with a heading and its training tiles. */
  const getGroups = () =>
    Array.from(getHost().querySelectorAll('section'))
      .filter((section) => section.querySelector('h2'))
      .map((section) => ({
        id: section.id,
        heading: getAccessibleText(section.querySelector('h2')),
        description: getTextContent(
          section.querySelector(':scope > header > p'),
        ),
        cards: Array.from(section.querySelectorAll('mc-training-tile')).map(
          (card) => ({
            title: getTextContent(card.querySelector('h3')),
            lang: card.querySelector('[lang]')?.getAttribute('lang'),
            link: getLink(card.querySelector('h3 a')),
            nextSession: getTextContent(card.querySelector('.next-session')),
            /* Only announced to screen readers. */
            hiddenText: getTextContent(card.querySelector('.visually-hidden')),
            languages: Array.from(card.querySelectorAll('.language-chip')).map(
              (chip) => getTextContent(chip),
            ),
          }),
        ),
      }));

  return {
    router: TestBed.inject(Router),
    /* Clicks a link by its accessible name, and waits for the navigation. */
    async clickLink(name: string) {
      Array.from(getHost().querySelectorAll('a'))
        .find((link) => getAccessibleText(link) === name)
        ?.click();
      await fixture.whenStable();
    },
    /* The popover the button toggles. jsdom doesn't open popovers, so this only checks the wiring. */
    getInfoBubble(name: string) {
      const button = getHost().querySelector(`button[aria-label="${name}"]`);
      const bubble = document.getElementById(
        button?.getAttribute('popovertarget') ?? '',
      );
      return {
        popover: bubble?.getAttribute('popover') === '' ? 'auto' : null,
        text: getTextContent(bubble),
      };
    },
    getGroups,
    getLanguageSwitch: () => {
      const link = getHost().querySelector('a.language-switch');
      return {
        label: getAccessibleText(link),
        href: link?.getAttribute('href'),
      };
    },
    getSectionTabs: () =>
      Array.from(getHost().querySelectorAll('nav[aria-label="Formats"] a')).map(
        (link) => ({
          label: getTextContent(link),
          fragment: link.getAttribute('href')?.split('#')[1],
        }),
      ),
    getSectionTabLinks: () =>
      Array.from(getHost().querySelectorAll('nav[aria-label="Formats"] a')).map(
        (link) => link.getAttribute('href'),
      ),
    getText: () => getTextContent(getHost()),
    getGroup: (heading: string) =>
      getGroups().find((group) => group.heading === heading),
  };
}

/* The link's destination, and whether it opens in a new tab. */
function getLink(anchor: Element | null) {
  if (!anchor) {
    return undefined;
  }
  const target = anchor.getAttribute('target');
  return {
    href: anchor.getAttribute('href'),
    target,
    ...(target === '_blank' ? { rel: anchor.getAttribute('rel') } : {}),
  };
}

function getTextContent(element: Element | null) {
  return element?.textContent?.replace(/\s+/g, ' ').trim();
}

/* Good enough for headings and buttons: the text without the parts hidden from screen readers. */
function getAccessibleText(element: Element | null) {
  const clone = element?.cloneNode(true) as Element | undefined;
  clone
    ?.querySelectorAll('[aria-hidden="true"]')
    .forEach((hidden) => hidden.remove());
  return getTextContent(clone ?? null);
}
