import { Workshop } from '@marmicode/workshop/core';
import { WORKSHOP_DETAIL_LABELS } from './workshop-detail.i18n';

/**
 * The workshop page's main call to action, shared by the hero, the at-a-glance card,
 * the closing section and the booking bar:
 * - waitlist set: **Join waitlist** → waitlist form (new tab),
 * - sessions to book (this workshop's or the other language's): **Book a seat** → #sessions,
 * - nothing to book: **Request a custom session** → custom session request form (new tab).
 */
export type WorkshopCallToAction =
  | { type: 'book'; label: string }
  | { type: 'waitlist' | 'custom-session'; label: string; href: string };

export function getWorkshopCallToAction({
  workshop,
  hasSessions,
}: {
  workshop: Workshop;
  hasSessions: boolean;
}): WorkshopCallToAction {
  const labels = WORKSHOP_DETAIL_LABELS[workshop.language];

  if (workshop.waitlist) {
    return {
      type: 'waitlist',
      label: labels.joinWaitlist,
      href: workshop.waitlist.url,
    };
  }

  if (hasSessions) {
    return { type: 'book', label: labels.bookASession };
  }

  return {
    type: 'custom-session',
    label: labels.requestACustomSession,
    href: workshop.customSessionRequestUrl,
  };
}
