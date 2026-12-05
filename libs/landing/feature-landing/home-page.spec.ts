import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSiteConfig } from '@marmicode/shared/core';
import { TODAY } from '@marmicode/shared/utils';
import { Workshop } from '@marmicode/workshop/core';
import {
  createFakeSession,
  createFakeWorkshop,
  provideWorkshopRepositoryFake,
  WorkshopRepositoryFake,
} from '@marmicode/workshop/infra/testing';
import { describe, expect, it } from 'vitest';
import { HomePage } from './home-page.ng';

describe(HomePage.name, () => {
  it('home tiles link to the three sections', async () => {
    const { getTiles } = await mountHomePage();

    expect(getTiles()).toEqual([
      { heading: 'The Library', href: '/library' },
      { heading: 'Training', href: '/trainings' },
      { heading: 'Coaching', href: '/coaching' },
    ]);
  });

  it('has five sections: hero, what I believe, tiles, upcoming events and closing block', async () => {
    const { getSectionLabels } = await mountHomePage();

    expect(getSectionLabels()).toEqual([
      'Trust, baked in.',
      '// what I believe',
      "Pick what you're hungry for.",
      'Upcoming events',
      '// the cook',
    ]);
  });

  it('hero has one button to the cohort and one text link to the library', async () => {
    const { getHeroLinks } = await mountHomePage();

    expect(getHeroLinks()).toEqual([
      {
        text: 'Join the cohort',
        href: '/cohorts/from-drift-to-trust-for-angular',
        isButton: true,
      },
      { text: 'Browse the library →', href: '/library', isButton: false },
    ]);
  });

  it('shows the cook picture once and names him twice at most', async () => {
    const { getCookNameCount, getPictureCount } = await mountHomePage();

    /* The hero holds the picture and its small avatar crop: CSS shows one or the other. */
    expect(getPictureCount()).toEqual({ hero: 2, rest: 0 });
    expect(getCookNameCount()).toBe(2);
  });

  it('upcoming events group the sessions of the same workshop in one row', async () => {
    const { getEventRows } = await mountHomePage({
      today: '2026-11-27',
      workshops: [
        createFakeWorkshop({
          id: 'cooking',
          groupId: 'cooking',
          shortTitle: 'Cooking',
          language: 'en',
          sessions: [
            createFakeSession({
              startDate: '2026-12-08',
              endDate: '2026-12-09',
            }),
            createFakeSession({ startDate: '2026-11-20' }),
          ],
        }),
        createFakeWorkshop({
          id: 'cuisine',
          groupId: 'cooking',
          shortTitle: 'Cuisine',
          language: 'fr',
          sessions: [
            createFakeSession({
              startDate: '2026-12-01',
              endDate: '2026-12-02',
            }),
          ],
        }),
        createFakeWorkshop({
          id: 'baking',
          groupId: 'baking',
          shortTitle: 'Baking',
          language: 'en',
          sessions: [createFakeSession({ startDate: '2026-12-03' })],
        }),
      ],
    });

    expect(getEventRows()).toEqual([
      {
        title: 'Cooking',
        sessions: [
          {
            dates: 'Dec 1 – 2',
            language: 'FR',
            href: '/trainings/cuisine',
          },
          {
            dates: 'Dec 8 – 9',
            language: 'EN',
            href: '/trainings/cooking',
          },
        ],
      },
      {
        title: 'Baking',
        sessions: [
          { dates: 'Dec 3', language: 'EN', href: '/trainings/baking' },
        ],
      },
    ]);
  });

  it('upcoming events keep workshops without a group in their own row', async () => {
    const { getEventRows } = await mountHomePage({
      today: '2026-11-27',
      workshops: [
        createFakeWorkshop({
          id: 'cooking',
          shortTitle: 'Cooking',
          sessions: [createFakeSession({ startDate: '2026-12-08' })],
        }),
        createFakeWorkshop({
          id: 'cuisine',
          shortTitle: 'Cuisine',
          language: 'fr',
          sessions: [createFakeSession({ startDate: '2026-12-01' })],
        }),
      ],
    });

    expect(getEventRows().map(({ title }) => title)).toEqual([
      'Cuisine',
      'Cooking',
    ]);
  });

  it('no upcoming events', async () => {
    const { getEventRows, getEventsText, getEventsLinks } = await mountHomePage(
      {
        workshops: [
          createFakeWorkshop({
            id: 'cooking-en',
            sessions: [createFakeSession({ startDate: '2026-11-20' })],
          }),
        ],
      },
    );

    expect(getEventRows()).toEqual([]);
    expect(getEventsText()).toContain('No public session scheduled right now.');
    expect(getEventsLinks()).toEqual(['/trainings']);
  });

  it('closing block has the bio, the newsletter form and a contact link', async () => {
    const { getClosing } = await mountHomePage();

    expect(getClosing()).toEqual({
      text: expect.stringContaining('Software Cook'),
      chips: ['Angular GDE', 'Nx Champion', 'XP coach', 'Mediocre sailor ⛵'],
      newsletterFormAction: expect.stringContaining('list-manage.com'),
      links: [
        { text: 'Contact me →', href: 'https://forms.gle/EAUNbXtXQFCapQCd8' },
      ],
    });
    expect(getClosing().text).not.toContain('favorite spice');
  });
});

async function mountHomePage({
  today = '2026-11-27',
  workshops = [],
}: { today?: string; workshops?: Workshop[] } = {}) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideSiteConfig({ origin: 'https://marmicode.io' }),
      provideWorkshopRepositoryFake(),
      { provide: TODAY, useValue: () => new Date(today) },
    ],
  });

  TestBed.inject(WorkshopRepositoryFake).configure({ workshops });

  const fixture = TestBed.createComponent(HomePage);
  await fixture.whenStable();

  const host: HTMLElement = fixture.nativeElement;

  return {
    getClosing() {
      const closing = host.querySelector('.closing-section');
      return {
        text: getTextContent(closing),
        chips: Array.from(
          closing?.querySelectorAll('mc-cook-bio li') ?? [],
        ).map(getTextContent),
        newsletterFormAction: closing
          ?.querySelector('mc-newsletter-form form')
          ?.getAttribute('action'),
        links: Array.from(closing?.querySelectorAll('a') ?? []).map(
          (anchor) => ({
            text: getTextContent(anchor),
            href: anchor.getAttribute('href'),
          }),
        ),
      };
    },
    getCookNameCount() {
      return (getTextContent(host) ?? '').split('Younes Jaaidi').length - 1;
    },
    /* Each row is a workshop title followed by one link per session. */
    getEventRows() {
      return Array.from(
        host.querySelectorAll('mc-upcoming-session-list li'),
      ).map((row) => ({
        title: getTextContent(row.querySelector('h3')),
        sessions: Array.from(row.querySelectorAll('a')).map((anchor) => ({
          dates: getTextContent(anchor.querySelector('time')),
          language: getTextContent(anchor.querySelector('mc-badge')),
          href: anchor.getAttribute('href'),
        })),
      }));
    },
    getEventsLinks() {
      return Array.from(
        host.querySelectorAll<HTMLAnchorElement>('mc-upcoming-session-list a'),
      ).map((anchor) => anchor.getAttribute('href'));
    },
    getEventsText() {
      return getTextContent(host.querySelector('mc-upcoming-session-list'));
    },
    getHeroLinks() {
      return Array.from(
        host.querySelectorAll<HTMLAnchorElement>('mc-home-hero a'),
      ).map((anchor) => ({
        text: getTextContent(anchor),
        href: anchor.getAttribute('href'),
        isButton: anchor.hasAttribute('mcButton'),
      }));
    },
    getPictureCount() {
      const images = Array.from(host.querySelectorAll('img'));
      const heroImages = images.filter((image) =>
        image.closest('mc-home-hero'),
      );
      return {
        hero: heroImages.length,
        rest: images.length - heroImages.length,
      };
    },
    /* The hero and each section, labelled by its heading or else its eyebrow. */
    getSectionLabels() {
      return Array.from(host.querySelectorAll('mc-home-hero, section')).map(
        (section) =>
          getTextContent(
            section.querySelector('h1, :scope > h2') ??
              section.querySelector('.mc-eyebrow'),
          ),
      );
    },
    /* Each tile is a link with a heading. */
    getTiles() {
      return Array.from(
        host.querySelectorAll<HTMLAnchorElement>('mc-home-tiles a'),
      ).map((anchor) => ({
        heading: getTextContent(anchor.querySelector('h3')),
        href: anchor.getAttribute('href'),
      }));
    },
  };
}

function getTextContent(element: Element | null) {
  return element?.textContent?.replace(/\s+/g, ' ').trim();
}
