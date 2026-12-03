import { inject } from '@angular/core';
import { RenderMode, ServerRoute } from '@angular/ssr';
import {
  blogPostDetailRouterHelper,
  coachingRouterHelper,
  cohortRouterHelper,
  resourceSearchRouterHelper,
  workshopRouterHelper,
} from '@marmicode/shared/router-helpers';
import { ResourceType } from '@marmicode/resource/core';
import { ResourceRepository } from '@marmicode/resource/infra';
import { WorkshopRepository } from '@marmicode/workshop/infra';
import { firstValueFrom } from 'rxjs';

export const serverRoutes: ServerRoute[] = [
  /* Landing */
  {
    path: '',
    renderMode: RenderMode.Prerender,
  },
  /* Coaching */
  {
    path: coachingRouterHelper.COACHING_PATH,
    renderMode: RenderMode.Prerender,
  },
  /* Cohorts list: redirects to the single cohort for now */
  {
    path: cohortRouterHelper.COHORT_LIST_PATH,
    renderMode: RenderMode.Prerender,
  },
  /* Cohort: From Drift to Trust for Angular */
  {
    path: cohortRouterHelper.FROM_DRIFT_TO_TRUST_FOR_ANGULAR_PATH,
    renderMode: RenderMode.Prerender,
  },
  /* Workshops list */
  {
    path: workshopRouterHelper.WORKSHOP_LIST_PATH,
    renderMode: RenderMode.Prerender,
  },
  /* Workshop detail */
  {
    path: workshopRouterHelper.WORKSHOP_DETAIL_PATH,
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const workshopRepo = inject(WorkshopRepository);
      return workshopRepo.getWorkshops().map((w) => ({ workshopId: w.id }));
    },
  },
  /* Library */
  {
    path: resourceSearchRouterHelper.LIBRARY_PATH,
    renderMode: RenderMode.Prerender,
  },
  /* Blog post detail */
  {
    path: `${blogPostDetailRouterHelper.BLOG_POST_DETAIL_PATH}/:${blogPostDetailRouterHelper.BLOG_POST_SLUG_PARAM}`,
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const resources = await firstValueFrom(
        inject(ResourceRepository).getResources(),
      );
      return resources
        .filter(({ type }) => type === ResourceType.BlogPost)
        .map(({ slug }) => ({
          [blogPostDetailRouterHelper.BLOG_POST_SLUG_PARAM]: slug,
        }));
    },
  },
  /* Catch-all: fallback to CSR */
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
