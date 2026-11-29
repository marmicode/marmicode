import { describe, expect, it } from 'vitest';
import { getCurrentOffer } from './get-current-offer';
import { EarlyBirdOffer } from './training';

describe(getCurrentOffer.name, () => {
  it('keeps the early bird until the end of its last day, Paris time', () => {
    /* 23:30 on Jan 4 in Paris. */
    expect(
      getCurrentOffer({
        offer: EARLY_BIRD,
        today: new Date('2027-01-04T22:30:00Z'),
      }),
    ).toEqual(EARLY_BIRD);
  });

  it('switches to the original price the day after', () => {
    /* 00:30 on Jan 5 in Paris, still Jan 4 in UTC. */
    expect(
      getCurrentOffer({
        offer: EARLY_BIRD,
        today: new Date('2027-01-04T23:30:00Z'),
      }),
    ).toEqual({ type: 'regular', price: 1470 });
  });

  it('keeps an early bird without an end date', () => {
    const { endDate: _, ...openEndedEarlyBird } = EARLY_BIRD;
    expect(
      getCurrentOffer({
        offer: openEndedEarlyBird,
        today: new Date('2030-01-01'),
      }),
    ).toEqual(openEndedEarlyBird);
  });
});

const EARLY_BIRD: EarlyBirdOffer = {
  type: 'early-bird',
  price: 1270,
  originalPrice: 1470,
  endDate: '2027-01-04',
};
