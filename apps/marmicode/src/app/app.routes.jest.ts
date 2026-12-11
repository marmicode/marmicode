import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { describe, expect, it } from '@jest/globals';
import { routes } from './app.routes';

describe('app routes', () => {
  it('preserves fragment and query params when redirecting /trainings/:workshopId to /workshops/:workshopId', async () => {
    const router = createRouter();

    await router.navigateByUrl(
      '/trainings/pragmatic-angular-testing?utm_source=newsletter#upcoming-sessions',
    );

    expect(router.url).toBe(
      '/workshops/pragmatic-angular-testing?utm_source=newsletter#upcoming-sessions',
    );
  });

  it('redirects /trainings/:workshopId without a fragment', async () => {
    const router = createRouter();

    await router.navigateByUrl('/trainings/pragmatic-angular-testing');

    expect(router.url).toBe('/workshops/pragmatic-angular-testing');
  });

  it('preserves query params and fragment when redirecting /workshops to /trainings', async () => {
    const router = createRouter();

    await router.navigateByUrl('/workshops?lang=fr#workshops');

    expect(router.url).toBe('/trainings?lang=fr#workshops');
  });
});

function createRouter() {
  @Component({ template: '' })
  class StubPage {}

  /* Replace lazy components/children with stubs so the test only exercises route matching and redirects. */
  const stubRoutes = (routeList: Routes): Routes =>
    routeList.map((route) => {
      if (route.redirectTo !== undefined) {
        return route;
      }
      if (route.children) {
        return {
          path: route.path,
          pathMatch: route.pathMatch,
          children: stubRoutes(route.children),
        };
      }
      return {
        path: route.path,
        pathMatch: route.pathMatch,
        component: StubPage,
      };
    });

  TestBed.configureTestingModule({
    providers: [provideLocationMocks(), provideRouter(stubRoutes(routes))],
  });

  return TestBed.inject(Router);
}
