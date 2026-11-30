const pad = (n: number) => String(n).padStart(2, '0');
const local = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

/** iCalendar text for a reminder at `at`, in the device's local (floating) time. */
export function buildIcs(at: Date, title: string): string {
  const end = new Date(at.getTime() + 30 * 60000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Encendamos la esperanza//ES',
    'BEGIN:VEVENT',
    `UID:carta-${local(at)}@encendamos-la-esperanza`,
    `DTSTAMP:${local(new Date())}`,
    `DTSTART:${local(at)}`,
    `DTEND:${local(end)}`,
    `SUMMARY:${title}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
