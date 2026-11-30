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

  it('hero chip points to the cohort', async () => {
    const { getHeroLink } = await mountHomePage();

    const chip = getHeroLink('From Drift to Trust');

    expect(chip?.text).toContain('6-week');
    expect(chip?.href).toBe('/cohorts/from-drift-to-trust-for-angular');
  });

  it('upcoming events list the workshop sessions', async () => {
    const { getEventRows } = await mountHomePage({
      today: '2026-11-27',
      workshops: [
        createFakeWorkshop({
          id: 'cooking-en',
          shortTitle: 'Cooking',
          language: 'en',
          sessions: [
            createFakeSession({ startDate: '2026-12-08' }),
            createFakeSession({ startDate: '2026-11-20' }),
          ],
        }),
        createFakeWorkshop({
          id: 'cuisine-fr',
          shortTitle: 'Cuisine',
          language: 'fr',
          sessions: [createFakeSession({ startDate: '2026-12-01' })],
        }),
      ],
    });

    expect(getEventRows()).toEqual([
      {
        date: 'DEC 01',
        title: 'Cuisine',
        href: '/trainings/cuisine-fr',
        lang: 'fr',
      },
      {
        date: 'DEC 08',
        title: 'Cooking',
        href: '/trainings/cooking-en',
        lang: 'en',
      },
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
    /* Each upcoming session is a link with a date tile and a heading. */
    getEventRows() {
      return Array.from(
        host.querySelectorAll<HTMLAnchorElement>('mc-upcoming-session-list a'),
      )
        .filter((anchor) => anchor.querySelector('h3'))
        .map((anchor) => ({
          date: getTextContent(anchor.querySelector('time')),
          title: getTextContent(anchor.querySelector('h3')),
          href: anchor.getAttribute('href'),
          lang: anchor.getAttribute('lang'),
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
    /* First link of the hero that contains `text`. */
    getHeroLink(text: string) {
      const anchor = Array.from(
        host.querySelectorAll<HTMLAnchorElement>('mc-home-hero a'),
      ).find((anchor) => getTextContent(anchor)?.includes(text));

      return anchor
        ? { text: getTextContent(anchor), href: anchor.getAttribute('href') }
        : undefined;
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
