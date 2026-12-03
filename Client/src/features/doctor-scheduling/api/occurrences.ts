import { DateTime } from "luxon";
import { WEEKDAYS } from "@/utils/constants";
import type { Schedule } from "@/types/schedules";

type Recurrence = Schedule["recurrence"];

const HORIZON_DAYS = 800;

const list = new Intl.ListFormat("en", { style: "long", type: "conjunction" });

/** Falls back to the browser zone if the schedule's timezone string is invalid. */
export function resolveZone(zone: string) {
  return DateTime.now().setZone(zone).isValid ? zone : "local";
}

export function shortWeekday(weekday: number) {
  const name = WEEKDAYS[weekday - 1] ?? "";
  return name.charAt(0).toUpperCase() + name.slice(1, 3);
}

export function ordinal(n: number) {
  const lastTwoDigits = n % 100;

  // 11th, 12th, and 13th are exceptions to the last-digit rule.
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
    return `${n}th`;
  }

  const lastDigit = n % 10;

  switch (lastDigit) {
    case 1:
      return `${n}st`;

    case 2:
      return `${n}nd`;

    case 3:
      return `${n}rd`;

    default:
      return `${n}th`;
  }
}

export function formatMinutes(total: number) {
  if (total < 60) {
    return `${total} min`;
  }

  const h = Math.floor(total / 60);
  const m = total % 60;

  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Next `limit` dates (in the schedule's timezone) on which the schedule runs. */
export function getUpcomingDates(
  recurrence: Recurrence,
  zone: string,
  limit = 5,
): DateTime[] {
  const z = resolveZone(zone);
  const today = DateTime.now().setZone(z).startOf("day");

  if (recurrence.kind === "one-off") {
    const date = DateTime.fromISO(recurrence.date, { zone: z });
    return date >= today ? [date] : [];
  }

  const startsOn = DateTime.fromISO(recurrence.startsOn, { zone: z }).startOf(
    "day",
  );

  const endsOn = recurrence.endsOn
    ? DateTime.fromISO(recurrence.endsOn, { zone: z }).endOf("day")
    : null;

  const first = today > startsOn ? today : startsOn;
  const anchorWeek = startsOn.startOf("week");
  const dates: DateTime[] = [];

  for (let i = 0; i < HORIZON_DAYS && dates.length < limit; i++) {
    const day = first.plus({ days: i });

    if (endsOn && day > endsOn) {
      break;
    }

    if (recurrence.kind === "weekly") {
      const weeks = Math.round(
        day.startOf("week").diff(anchorWeek, "weeks").weeks,
      );

      if (
        weeks % recurrence.interval === 0 &&
        recurrence.weekdays.includes(day.weekday)
      ) {
        dates.push(day);
      }
    } else {
      const months =
        (day.year - startsOn.year) * 12 + (day.month - startsOn.month);
      if (
        months % recurrence.interval === 0 &&
        recurrence.monthDays.includes(day.day)
      ) {
        dates.push(day);
      }
    }
  }

  return dates;
}

export function describeRecurrence(recurrence: Recurrence): string {
  if (recurrence.kind === "one-off") return "Happens once";

  if (recurrence.kind === "weekly") {
    if (recurrence.interval === 1 && recurrence.weekdays.length === 7) {
      return "Every day";
    }

    const every =
      recurrence.interval === 1
        ? "Every week"
        : `Every ${recurrence.interval} weeks`;

    const days = [...recurrence.weekdays].sort((a, b) => a - b);
    return `${every} on ${list.format(days.map(shortWeekday))}`;
  }

  const every =
    recurrence.interval === 1
      ? "Every month"
      : `Every ${recurrence.interval} months`;

  const days = [...recurrence.monthDays].sort((a, b) => a - b);
  return `${every} on the ${list.format(days.map(ordinal))}`;
}
