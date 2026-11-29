import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FROM_DRIFT_TO_TRUST_FOR_ANGULAR } from '@marmicode/cohort/core';
import { provideSiteConfig } from '@marmicode/shared/core';
import { describe, expect, it } from 'vitest';
import { CohortLandingPage } from './cohort-landing-page.ng';

describe(CohortLandingPage.name, () => {
  it('banner shows the early-bird offer', async () => {
    const { getCrossedOutPrices, getHeroText } = await mountCohortLandingPage();

    expect(getHeroText()).toContain('Early bird');
    expect(getHeroText()).toContain('€1,570');
    expect(getCrossedOutPrices()).toEqual(['€1,870']);
    expect(getHeroText()).toContain('Early 2027');
  });

  it('route lists every week with its outcome', async () => {
    const { getRouteWeeks } = await mountCohortLandingPage();

    expect(getRouteWeeks()).toEqual(
      FROM_DRIFT_TO_TRUST_FOR_ANGULAR.schedule.weeks.map(
        ({ title, outcome }) => ({ title, outcome }),
      ),
    );
  });

  it('waitlist links at the top and the bottom', async () => {
    const { getLinks } = await mountCohortLandingPage();

    const waitlistLink = {
      href: 'https://docs.google.com/forms/d/1rQfN5CjQnxDJs6yoSKVMahPOVeYEX9DjDC7vEeRB-eU/viewform',
      target: '_blank',
    };
    expect(getLinks('Join the waitlist')).toEqual([waitlistLink, waitlistLink]);
  });

  it('sets the page title', async () => {
    await mountCohortLandingPage();

    expect(document.title).toBe(
      'From Drift to Trust: Test-First Agentic Engineering for Angular | Marmicode',
    );
  });

  it('banner mentions the French cohort and OPCO funding', async () => {
    const { getHeroText } = await mountCohortLandingPage();

    expect(getHeroText()).toContain(
      'Also available in French, fundable up to 100% via OPCO.',
    );
  });

  it('format shows the video course before week 1, a live session every week, and the community', async () => {
    const { getFormatCells } = await mountCohortLandingPage();

    expect(getFormatCells()).toEqual([
      'Before week 1 Video course Pragmatic Angular Testing, at your own pace',
      "Week 1 3 h live session Tests Agents Can't Cheat",
      'Week 2 3 h live session Runtime Truth',
      'Week 3 3 h live session The Charted Coding Cycle',
      'Week 4 3 h live session The Harness',
      'Week 5 3 h live session Learn From the Drift',
      'Week 6 3 h live session The Charted Loop',
      'Discord Private community, open all week Between sessions',
    ]);
  });

  it('format weeks link to their program', async () => {
    const { getFormatWeekLinks } = await mountCohortLandingPage();

    expect(getFormatWeekLinks()).toEqual([
      '/#week-1',
      '/#week-2',
      '/#week-3',
      '/#week-4',
      '/#week-5',
      '/#week-6',
    ]);
  });

  it('keeps the canonical URL', async () => {
    const { getCanonicalUrls } = await mountCohortLandingPage();

    expect(getCanonicalUrls()).toEqual([
      'https://marmicode.io/cohorts/from-drift-to-trust-for-angular',
    ]);
  });
});

async function mountCohortLandingPage() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideSiteConfig({ origin: 'https://marmicode.io' }),
    ],
  });

  const fixture = TestBed.createComponent(CohortLandingPage);
  await fixture.whenStable();

  const host: HTMLElement = fixture.nativeElement;

  return {
    getCanonicalUrls() {
      return Array.from(
        document.head.querySelectorAll<HTMLLinkElement>(
          'link[rel="canonical"]',
        ),
        (link) => link.href,
      );
    },
    getHeroText() {
      return getTextContent(host.querySelector('mc-training-page-hero'));
    },
    /* The weeks of the route, in order: the week items are nested lists. */
    getRouteWeeks() {
      return Array.from(
        host.querySelectorAll('mc-cohort-route ol > li'),
        (week) => ({
          title: getTextContent(week.querySelector('h3')),
          outcome: getTextContent(week.querySelector('.outcome')),
        }),
      );
    },
    /* The text of each format cell, in reading order. */
    getFormatCells() {
      return Array.from(host.querySelectorAll('mc-cohort-format li'), (cell) =>
        Array.from(
          cell.querySelectorAll('.when, .title, .description, .live-label'),
          getTextContent,
        ).join(' '),
      );
    },
    getFormatWeekLinks() {
      return Array.from(
        host.querySelectorAll<HTMLAnchorElement>('mc-cohort-format a'),
        (anchor) => anchor.getAttribute('href'),
      );
    },
    getLinks(text: string) {
      return Array.from(host.querySelectorAll<HTMLAnchorElement>('a'))
        .filter((anchor) => getTextContent(anchor).includes(text))
        .map((anchor) => ({
          href: anchor.getAttribute('href'),
          target: anchor.getAttribute('target'),
        }));
    },
    getCrossedOutPrices() {
      return Array.from(
        host.querySelectorAll('mc-training-page-hero s'),
        getTextContent,
      );
    },
  };
}

function getTextContent(element: Element | null) {
  return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}
