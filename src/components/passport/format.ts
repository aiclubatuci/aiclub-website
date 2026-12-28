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
    months = `${first.month} ${first.year} — ${last.month} ${last.year}`;
  } else if (first.month !== last.month) {
    months = `${first.month} — ${last.month} ${last.year}`;
  }

  const from = pad(startIndex + 1);
  const to = pad(startIndex + stamps.length);
  return `${months}  /  ${from === to ? from : `${from}–${to}`}`;
}
