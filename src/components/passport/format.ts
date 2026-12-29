import type { PassportStamp } from "@/types";

const TIME_ZONE = "America/Los_Angeles";

const dayFormat = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  timeZone: TIME_ZONE,
});
const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: TIME_ZONE,
});
const yearFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: TIME_ZONE,
});

function parts(iso: string) {
  const date = new Date(iso);
  return {
    day: dayFormat.format(date),
    month: monthFormat.format(date).toUpperCase(),
    year: yearFormat.format(date),
  };
}

export function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function stampDate(iso: string): string {
  const { day, month, year } = parts(iso);
  return `${day} ${month} ${year}`;
}

export function stampRange(stamps: PassportStamp[], startIndex: number): string {
  const first = parts(stamps[0].startsAt);
  const last = parts(stamps[stamps.length - 1].startsAt);

  let months = `${first.month} ${first.year}`;
  if (first.year !== last.year) {
    months = `${first.month} ${first.year} – ${last.month} ${last.year}`;
  } else if (first.month !== last.month) {
    months = `${first.month} — ${last.month} ${last.year}`;
  }

  const from = pad(startIndex + 1);
  const to = pad(startIndex + stamps.length);
  return `${months}  /  ${from === to ? from : `${from}–${to}`}`;
}

const detailFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

function detailDate(iso: string, withWeekday: boolean): string {
  const values = Object.fromEntries(
    detailFormat.formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
  );
  const date = `${values.day} ${values.month} ${values.year}`;
  return withWeekday ? `${values.weekday}, ${date}` : date;
}

function time(iso: string): string {
  // Newer ICU builds use a narrow no-break space before AM/PM.
  return timeFormat.format(new Date(iso)).replace(/\s/g, " ");
}

export function meetingSchedule(startsAt: string, endsAt: string): string {
  const start = detailDate(startsAt, true);
  const end = detailDate(endsAt, true);
  const until = start === end ? time(endsAt) : `${end}, ${time(endsAt)}`;
  return `${start}  ·  ${time(startsAt)} – ${until}`;
}

export function checkInTime(iso: string): string {
  return `${detailDate(iso, false)} at ${time(iso)}`;
}
