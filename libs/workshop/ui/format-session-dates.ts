import {
  IsoDate,
  Session,
  SESSION_IANA_TIMEZONES,
  WorkshopLanguage,
} from '@marmicode/workshop/core';

/**
 * en: "Jan 12–14, 2027" (or "Dec 30, 2026 – Jan 1, 2027"); fr: "12–14 janv. 2027".
 * `short: true` drops the year: "Jan 12–14" / "5–7 janv.".
 * `month: 'long'` spells the month out: "January 12–14, 2027" / "12–14 janvier 2027".
 * Uses `Intl.DateTimeFormat#formatRange` on UTC dates with `timeZone: 'UTC'`, so the day never shifts.
 */
export function formatSessionDates({
  session,
  language,
  short = false,
  month = 'short',
}: {
  session: Session;
  language: WorkshopLanguage;
  short?: boolean;
  month?: 'short' | 'long';
}): string {
  const format = new Intl.DateTimeFormat(LOCALES[language], {
    day: 'numeric',
    month,
    year: short ? undefined : 'numeric',
    timeZone: 'UTC',
  });
  return format.formatRange(
    toUtcDate(session.startDate),
    toUtcDate(session.endDate ?? session.startDate),
  );
}

const LOCALES: Record<WorkshopLanguage, string> = {
  en: 'en-US',
  fr: 'fr-FR',
};

function toUtcDate(isoDate: IsoDate): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

/**
 * "9:30–18:00 CET", or "9:30–18:00 CEST" when the session starts during daylight saving time
 * (PT sessions: PST / PDT).
 * Word joiners around the en dash and a non-breaking space before the timezone keep
 * the whole thing on one line.
 */
export function formatSessionTimes(session: Session): string {
  return `${formatTime(session.startTime)}${UNBREAKABLE_EN_DASH}${formatTime(session.endTime)}\u00a0${getTimezoneAbbreviation(session)}`;
}

const UNBREAKABLE_EN_DASH = '⁠–⁠';

const TIMEZONE_ABBREVIATIONS: Record<
  Session['timezone'],
  { standard: string; daylightSaving: string }
> = {
  CET: { standard: 'CET', daylightSaving: 'CEST' },
  PT: { standard: 'PST', daylightSaving: 'PDT' },
};

/**
 * Both timezones are in the northern hemisphere:
 * daylight saving time is on when the UTC offset is ahead of January's.
 */
function getTimezoneAbbreviation(session: Session): string {
  const timeZone = SESSION_IANA_TIMEZONES[session.timezone];
  const { standard, daylightSaving } = TIMEZONE_ABBREVIATIONS[session.timezone];
  /* Noon UTC is the same calendar day in both timezones and far from the 1–3 am switch. */
  const sessionDay = new Date(`${session.startDate}T12:00:00Z`);
  const january = new Date(`${session.startDate.slice(0, 4)}-01-15T12:00:00Z`);
  return getUtcOffsetInMinutes({ date: sessionDay, timeZone }) >
    getUtcOffsetInMinutes({ date: january, timeZone })
    ? daylightSaving
    : standard;
}

/**
 * e.g. 120 for Paris in summer, -480 for Los Angeles in winter.
 */
function getUtcOffsetInMinutes({
  date,
  timeZone,
}: {
  date: Date;
  timeZone: string;
}): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  const localTimeAsUtc = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
  );
  return Math.round((localTimeAsUtc - date.getTime()) / 60_000);
}

/**
 * '09:30' → '9:30'
 */
function formatTime(time: string): string {
  return time.replace(/^0(\d)/, '$1');
}
