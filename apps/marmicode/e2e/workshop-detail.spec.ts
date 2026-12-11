import { test as base, expect, Page } from '@playwright/test';

const test = base.extend<{ glove: WorkshopDetailGlove }>({
  glove: ({ page }, use) => use(new WorkshopDetailGlove(page)),
});

test.describe('workshop detail', () => {
  test('shows workshop info', async ({ browserName, glove, page }) => {
    /* Skip WebKit for now because it's flaky on CI: "Failed to take two consecutive stable screenshots." */
    // eslint-disable-next-line playwright/no-skipped-test
    test.skip(!!process.env.CI && browserName === 'webkit', 'Skip on WebKit');

    test.slow();

    await glove.goto('pragmatic-angular-testing', { waitUntil: 'load' });

    await glove.sessionList().waitFor();
    /* Nested markdown tokens are lazy-loaded, so the description can render after the rest of the page. */
    await expect(glove.overviewDescription()).toHaveText(/\S/);

    await expect(page).toHaveScreenshot({
      fullPage: true,
      maxDiffPixelRatio: 0.02,
    });
  });

  test('sets the page language to the workshop language', async ({
    glove,
    page,
  }) => {
    await glove.goto('test-angular-pragmatique');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });

  test('sets the right canonical and alternate link tags in head', async ({
    baseURL,
    glove,
    page,
  }) => {
    await glove.goto('test-angular-pragmatique');

    // Assert that a canonical link tag exists in the document head
    const canonicalLink = page.locator('head link[rel="canonical"]');
    const alternateLinks = page.locator('head link[rel="alternate"]');
    await expect
      .soft(canonicalLink)
      .toHaveAttribute('href', `${baseURL}/workshops/test-angular-pragmatique`);
    await expect.soft(alternateLinks).toHaveCount(3);
    await expect.soft(alternateLinks.nth(0)).toHaveAttribute('hreflang', 'fr');
    await expect
      .soft(alternateLinks.nth(0))
      .toHaveAttribute('href', `${baseURL}/workshops/test-angular-pragmatique`);
    await expect.soft(alternateLinks.nth(1)).toHaveAttribute('hreflang', 'en');
    await expect
      .soft(alternateLinks.nth(1))
      .toHaveAttribute(
        'href',
        `${baseURL}/workshops/pragmatic-angular-testing`,
      );
    await expect
      .soft(alternateLinks.nth(2))
      .toHaveAttribute('hreflang', 'x-default');
    await expect
      .soft(alternateLinks.nth(2))
      .toHaveAttribute(
        'href',
        `${baseURL}/workshops/pragmatic-angular-testing`,
      );
  });
});

class WorkshopDetailGlove {
  constructor(private _page: Page) {}

  /**
   * By default, this does not wait for the `load` event:
   * it depends on third parties (e.g. chat widget),
   * and it can take most of the test timeout on slow browsers.
   */
  goto(
    workshopId: string,
    {
      waitUntil = 'domcontentloaded',
    }: { waitUntil?: 'domcontentloaded' | 'load' } = {},
  ) {
    return this._page.goto(`/workshops/${workshopId}`, { waitUntil });
  }

  overviewDescription() {
    return this._page.locator('#overview mc-markdown-block');
  }

  sessionList() {
    return this._page.locator('mc-workshop-session-list');
  }
}
