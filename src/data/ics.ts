// Builds a one-event, all-day calendar file (RFC 5545) in the browser. date is YYYYMMDD.
export function buildIcs(e: { uid: string; date: string; title: string; description: string; now: Date }): string {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  // Lines longer than 75 characters continue on the next line after a space. All our text is ASCII.
  const fold = (line: string) => line.match(/.{1,74}/g)!.join('\r\n ');
  const d = new Date(`${e.date.slice(0, 4)}-${e.date.slice(4, 6)}-${e.date.slice(6)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  const day = (x: Date) => x.toISOString().slice(0, 10).replaceAll('-', '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Your LLC Partner//Delaware tax calculator//EN',
    'BEGIN:VEVENT', `UID:${e.uid}`, `DTSTAMP:${e.now.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${e.date}`, `DTEND;VALUE=DATE:${day(d)}`,
    `SUMMARY:${esc(e.title)}`, `DESCRIPTION:${esc(e.description)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'TRIGGER:-P14D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n';
}
