import { inject } from '@angular/core';
import { RenderMode, ServerRoute } from '@angular/ssr';
import {
  blogPostDetailRouterHelper,
  coachingRouterHelper,
  cohortRouterHelper,
  resourceSearchRouterHelper,
  trainingRouterHelper,
  workshopRouterHelper,
} from '@marmicode/shared/router-helpers';
import { ContentRepository } from '@marmicode/content/infra';
import { WorkshopRepository } from '@marmicode/workshop/infra';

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
  /* Trainings list */
  {
    path: trainingRouterHelper.TRAINING_LIST_PATH,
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
      return inject(ContentRepository)
        .getEntries()
        .filter(({ type }) => type === 'blog-post')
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
