import { test as base, expect, Page } from '@playwright/test';

const test = base.extend<{ glove: RemovedPagesGlove }>({
  glove: async ({ page }, use) => {
    await use(new RemovedPagesGlove(page));
  },
});

test.describe('removed pages', () => {
  for (const { from, to } of [
    { from: '/services', to: '/coaching' },
    { from: '/recipe/anything/step', to: '/library' },
    { from: '/tutorial/anything', to: '/library' },
    { from: '/learn/everything', to: '/library' },
    { from: '/learn/angular-signals', to: '/library' },
    { from: '/workshops', to: '/trainings' },
    {
      from: '/trainings/pragmatic-angular-testing',
      to: '/workshops/pragmatic-angular-testing',
    },
  ]) {
    test(`${from} redirects to ${to}`, async ({ glove }) => {
      await glove.goto(from);
      await expect.poll(() => glove.pathname()).toBe(to);
    });
  }

  test('/trainings/pragmatic-angular-testing#upcoming-sessions preserves fragment', async ({
    glove,
  }) => {
    await glove.goto('/trainings/pragmatic-angular-testing#upcoming-sessions');
    await expect
      .poll(() => glove.pathnameAndHash())
      .toBe('/workshops/pragmatic-angular-testing#upcoming-sessions');
  });
});

class RemovedPagesGlove {
  constructor(private _page: Page) {}

  /**
   * This does not wait for the `load` event:
   * it depends on third parties (e.g. chat widget).
   */
  async goto(url: string) {
    await this._page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  pathname() {
    return new URL(this._page.url()).pathname;
  }

  pathnameAndHash() {
    const url = new URL(this._page.url());
    return `${url.pathname}${url.hash}`;
  }
}
