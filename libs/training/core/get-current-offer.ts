import { IsoDate, Offer } from './training';

/**
 * The offer as of `today`: an early bird past its `endDate` (Paris time)
 * becomes a regular offer at its original price.
 */
export function getCurrentOffer({
  offer,
  today,
}: {
  offer: Offer;
  today: Date;
}): Offer {
  if (
    offer.type === 'early-bird' &&
    offer.endDate != null &&
    offer.endDate < toParisIsoDate(today)
  ) {
    return { type: 'regular', price: offer.originalPrice };
  }
  return offer;
}

function toParisIsoDate(date: Date): IsoDate {
  /* The Swedish locale formats dates as "2027-01-12". */
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date) as IsoDate;
}
