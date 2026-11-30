import { Cohort } from './cohort';

/** Shared by the training tile and the cohort page hero so the picture morphs between the two pages. */
export function cohortViewTransitionName(cohort: Cohort) {
  return `cohort-${cohort.id}`;
}
