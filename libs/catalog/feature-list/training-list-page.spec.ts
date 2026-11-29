import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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
    const { getGroups, getLanguageButtons } = await mountTrainingListPage();

    const titles = getGroups().flatMap(({ cards }) =>
      cards.map(({ title }) => title),
    );
    expect(getLanguageButtons()).toEqual([
      { name: 'English', pressed: 'true' },
      { name: 'Français', pressed: 'false' },
    ]);
    expect(titles).toContain('Pragmatic Angular Testing');
    expect(titles).not.toContain('Test Angular Pragmatique');
  });

  it('French shows French copy only', async () => {
    const { click, getGroups } = await mountTrainingListPage();

    await click('Français');

    const groups = getGroups();
    const titles = groups.flatMap(({ cards }) =>
      cards.map(({ title }) => title),
    );
    /* Only the workshops are offered in French. */
    expect(groups).toEqual([
      expect.objectContaining({
        heading: 'Formations',
        description: expect.stringContaining('un à trois jours'),
      }),
    ]);
    expect(new Set(groups[0]?.cards.map(({ lang }) => lang))).toEqual(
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

  it('hides the section tabs when there is a single format', async () => {
    const { click, getSectionTabs } = await mountTrainingListPage();

    await click('Français');

    expect(getSectionTabs()).toEqual([]);
  });

  it('explains what a cohort is in a bubble', async () => {
    const { click, getDialogText } = await mountTrainingListPage();

    await click("What's a cohort?");

    await expect.poll(() => getDialogText()).toContain('start on the same day');
  });

  it('cards keep their links', async () => {
    const { click, getGroup } = await mountTrainingListPage();

    expect(getGroup('Cohort')?.cards[0]?.link).toEqual({
      href: '/cohorts/from-drift-to-trust-for-angular',
      target: null,
    });
    expect(getGroup('Video course')?.cards[0]?.link).toEqual({
      href: 'https://courses.marmicode.io/courses/pragmatic-angular-testing',
      target: '_blank',
      rel: 'noopener',
    });

    await click('Français');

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
    const { click, getGroup } = await mountTrainingListPage();

    await click('Français');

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
}: { today?: string } = {}) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideSiteConfig({ origin: 'https://marmicode.io' }),
      { provide: TODAY, useValue: () => new Date(today) },
    ],
  });

  const fixture = TestBed.createComponent(TrainingListPage);
  await fixture.whenStable();

  const host: HTMLElement = fixture.nativeElement;

  /* One section per format, with a heading and its training tiles. */
  const getGroups = () =>
    Array.from(host.querySelectorAll('section'))
      .filter((section) => section.querySelector('h2'))
      .map((section) => ({
        id: section.id,
        heading: getAccessibleText(section.querySelector('h2')),
        description: getTextContent(section.querySelector(':scope > header p')),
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
    /* Clicks a button by its accessible name. */
    async click(name: string) {
      Array.from(host.querySelectorAll('button'))
        .find(
          (button) =>
            (button.getAttribute('aria-label') ?? getAccessibleText(button)) ===
            name,
        )
        ?.click();
      await fixture.whenStable();
    },
    /* The bubble renders in an overlay, outside the page. */
    getDialogText: () =>
      getTextContent(document.querySelector('[role="dialog"]')),
    getGroups,
    getLanguageButtons: () =>
      Array.from(host.querySelectorAll('[aria-label="Language"] button')).map(
        (button) => ({
          name: getAccessibleText(button),
          pressed: button.getAttribute('aria-pressed'),
        }),
      ),
    getSectionTabs: () =>
      Array.from(host.querySelectorAll('nav[aria-label="Formats"] a')).map(
        (link) => ({
          label: getTextContent(link),
          fragment: link.getAttribute('href')?.split('#')[1],
        }),
      ),
    getText: () => getTextContent(host),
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
