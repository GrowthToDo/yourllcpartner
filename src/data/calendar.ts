// Federal dates are for calendar tax year 2026. The dates below all fall on weekdays.
export interface Deadline { id: string; name: string; date: string; note: string; extended?: string }

export const DEADLINES: Deadline[] = [
  { id: '5472', name: 'Form 5472 with pro forma 1120', date: '2027-04-15', extended: '2027-10-15', note: 'Extension: Form 7004 by fax or mail, sent by 15 April.' },
  { id: '1065', name: 'Form 1065 (multi-member LLC)', date: '2027-03-15', extended: '2027-09-15', note: 'Extension: Form 7004, sent by 15 March.' },
  { id: '1040nr-a', name: 'Form 1040-NR (wages with US withholding; safe date if you have a US office)', date: '2027-04-15', note: 'Extension form: 4868.' },
  { id: '1040nr-b', name: 'Form 1040-NR (all other cases)', date: '2027-06-15', note: 'Extension form: 4868.' },
  { id: 'de-corp', name: 'Delaware corporation annual report and franchise tax', date: '2027-03-01', note: 'For corporations formed in Delaware. Paid to the Delaware Division of Corporations.' },
  { id: 'de', name: 'Delaware LLC annual tax ($400)', date: '2027-06-01', note: 'Paid to the Delaware Division of Corporations.' },
];

export const wyoming = (month: number): Deadline => ({
  id: 'wy', name: 'Wyoming LLC annual report', date: `2027-${String(month).padStart(2, '0')}-01`,
  note: 'Due the first day of the anniversary month of formation.',
});

const day = (d: string) => d.replace(/-/g, '');
const next = (d: string) => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10);
const esc = (s: string) => s.replace(/([\;,])/g, '\\$1');
// RFC 5545 asks for lines of at most 75 octets; all text here is ASCII.
const fold = (line: string) => line.replace(/(.{74})(?=.)/g, '$1\r\n ');

const NOTE_END = 'Check the official source before you rely on this date.';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2027-04-15" as "15 April 2027". */
export const longDate = (d: string) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;

/** A Google Calendar "add event" link for one all-day date. Same title and note as the calendar file. */
export const googleLink = (d: Deadline) =>
  'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: `Due: ${d.name}`, dates: `${day(d.date)}/${day(next(d.date))}`, details: `${d.note} ${NOTE_END}`,
  }).toString();

/** All-day events with a reminder 14 days ahead. */
export function toIcs(items: Deadline[], withExtended = false): string {
  const events = items.flatMap((d) => [
    { uid: d.id, date: d.date, title: `Due: ${d.name}`, note: d.note },
    ...(withExtended && d.extended
      ? [{ uid: `${d.id}-ext`, date: d.extended, title: `Extended due date: ${d.name}`, note: 'Applies only if Form 7004 was sent by the original due date. More time to file is not more time to pay.' }]
      : []),
  ]);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//yourllcpartner.com//Deadlines//EN',
    ...events.flatMap((e) => [
      'BEGIN:VEVENT', `UID:${e.uid}-2027@yourllcpartner.com`, 'DTSTAMP:20261212T000000Z',
      `DTSTART;VALUE=DATE:${day(e.date)}`, `DTEND;VALUE=DATE:${day(next(e.date))}`,
      `SUMMARY:${esc(e.title)}`, `DESCRIPTION:${esc(`${e.note} ${NOTE_END}`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'TRIGGER:-P14D', 'END:VALARM',
      'END:VEVENT',
    ]),
    'END:VCALENDAR', '',
  ].map(fold).join('\r\n');
}
