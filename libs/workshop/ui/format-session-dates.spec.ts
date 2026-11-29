import { IsoDate, Session } from '@marmicode/workshop/core';
import { describe, expect, it } from 'vitest';
import { formatSessionDates, formatSessionTimes } from './format-session-dates';

describe(formatSessionDates.name, () => {
  it('formats dates in both languages', () => {
    const session = createSession({
      startDate: '2027-01-12',
      endDate: '2027-01-14',
    });

    expect(formatSessionDates({ session, language: 'en' })).toMatch(
      /Jan 12\s?–\s?14, 2027/,
    );
    expect(formatSessionDates({ session, language: 'fr' })).toMatch(
      /12\s?–\s?14 janv\. 2027/,
    );

    const shortDates = formatSessionDates({
      session,
      language: 'en',
      short: true,
    });
    expect(shortDates).toMatch(/Jan 12\s?–\s?14/);
    expect(shortDates).not.toMatch(/2027/);
  });

  it('formats a range across months and a single day', () => {
    expect(
      formatSessionDates({
        session: createSession({
          startDate: '2026-12-30',
          endDate: '2027-01-01',
        }),
        language: 'en',
      }),
    ).toMatch(/Dec 30, 2026\s?–\s?Jan 1, 2027/);

    expect(
      formatSessionDates({
        session: createSession({ startDate: '2027-01-12' }),
        language: 'en',
      }),
    ).toBe('Jan 12, 2027');
  });
});

describe(formatSessionTimes.name, () => {
  it('labels Paris time CET in winter and CEST in summer', () => {
    expect(formatSessionTimes(createSession({ startDate: '2027-01-12' }))).toBe(
      '9:30\u2060–\u206018:00\u00a0CET',
    );
    expect(formatSessionTimes(createSession({ startDate: '2027-06-15' }))).toBe(
      '9:30\u2060–\u206018:00\u00a0CEST',
    );
  });

  it('switches on the European daylight saving date, not the US one', () => {
    /* In 2027, the US switches on March 14 and Europe on March 28. */
    expect(formatSessionTimes(createSession({ startDate: '2027-03-16' }))).toBe(
      '9:30\u2060–\u206018:00\u00a0CET',
    );
    expect(formatSessionTimes(createSession({ startDate: '2027-03-29' }))).toBe(
      '9:30\u2060–\u206018:00\u00a0CEST',
    );
  });

  it('labels Pacific time PST in winter and PDT in summer', () => {
    expect(
      formatSessionTimes(
        createSession({ startDate: '2027-01-12', timezone: 'PT' }),
      ),
    ).toBe('9:30\u2060–\u206018:00\u00a0PST');
    expect(
      formatSessionTimes(
        createSession({ startDate: '2027-03-16', timezone: 'PT' }),
      ),
    ).toBe('9:30\u2060–\u206018:00\u00a0PDT');
  });
});

function createSession({
  startDate,
  endDate,
  timezone = 'CET',
}: {
  startDate: IsoDate;
  endDate?: IsoDate;
  timezone?: Session['timezone'];
}): Session {
  return {
    startDate,
    endDate,
    startTime: '09:30',
    endTime: '18:00',
    timezone,
    url: `https://luma.com/${startDate}`,
  };
}
