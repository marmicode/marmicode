import { test as base, expect, Page } from '@playwright/test';

const test = base.extend<{ glove: WorkshopListGlove }>({
  glove: async ({ page }, use) => {
    await use(new WorkshopListGlove(page));
  },
});

test.describe('workshop list', () => {
  test('shows one card per workshop', async ({ glove }) => {
    await glove.goto();

    /* English is selected by default. */
    await expect(
      glove.workshopCardTitle('Pragmatic Angular Testing'),
    ).toHaveCount(1);
    await expect(
      glove.workshopCardTitle('Test Angular Pragmatique'),
    ).toHaveCount(0);
  });

  test('go to workshop when clicking on title', async ({ glove, page }) => {
    /* This test renders two pages: the list, then the workshop.
     * On the dev server, that does not fit in the default timeout on slow browsers. */
    test.slow();

    await glove.goto();

    await glove.workshopCardTitle('Pragmatic Angular Testing').click();

    await expect
      .poll(() => page.title())
      .toContain('Pragmatic Angular Testing');
  });

  test('switches workshops to French', async ({ glove, page }) => {
    await glove.goto();

    /* A click that happens before the app is interactive can be lost. */
    await expect(async () => {
      await glove.frenchLink().click();
      await expect(page).toHaveURL(/[?&]lang=fr\b/, { timeout: 500 });
      await expect(
        glove.workshopCardTitle('Test Angular Pragmatique'),
      ).toHaveCount(1, { timeout: 500 });
    }).toPass();
    await expect(
      glove.workshopCardTitle('Pragmatic Angular Testing'),
    ).toHaveCount(0);
  });
});

class WorkshopListGlove {
  constructor(private _page: Page) {}

  /**
   * This does not wait for the `load` event:
   * it depends on third parties (e.g. chat widget),
   * and it can take most of the test timeout on slow browsers.
   */
  goto() {
    return this._page.goto('/trainings', { waitUntil: 'domcontentloaded' });
  }

  /**
   * The link to the French version of the page.
   */
  frenchLink() {
    return this._page.getByRole('link', {
      name: 'Voir les formations en français',
    });
  }

  /**
   * The video course has the same title as the workshop,
   * so this only looks at titles linking to a workshop page.
   */
  workshopCardTitle(title: string) {
    return this._page
      .getByRole('heading', { level: 3, name: title, exact: true })
      .filter({ has: this._page.locator('a[href^="/workshops/"]') });
  }
}
