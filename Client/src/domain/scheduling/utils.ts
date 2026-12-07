import { WEEKDAYS } from "@/utils/constants";
import { DateTime } from "luxon";

function getPreviousMonthDays(dt: DateTime<true>): DateTime[] {
  const currMonthStartDay = dt.startOf("month").weekday;
  if (currMonthStartDay === 1) {
    // return empty array if start day is monday
    return [];
  }

  const fillPreviousMonth = currMonthStartDay - 1;
  const previousMonth = dt.minus({ months: 1 }).startOf("month");
  const previousMonthStart = previousMonth.daysInMonth - fillPreviousMonth + 1;

  return Array.from({ length: fillPreviousMonth }, (_, i) =>
    previousMonth.set({
      day: previousMonthStart + i,
    }),
  );
}

function getNextMonthDays(
  cellsSoFar: number,
  currDt: DateTime<true>,
): DateTime[] {
  const MAX_CELLS = 42;
  const start = currDt.plus({ months: 1 }).startOf("month");

  return Array.from({ length: MAX_CELLS - cellsSoFar }, (_, i) =>
    start.plus({ days: i }),
  );
}

export function createCalendar(dt: DateTime<true>): DateTime[] {
  const previousMonthDays = getPreviousMonthDays(dt);
  const startThisMonth = dt.startOf("month");

  const calendar = [
    ...previousMonthDays,
    ...Array.from({ length: startThisMonth.daysInMonth }, (_, i) => i).map(
      (day) => startThisMonth.plus({ days: day }),
    ),
  ];

  const nextMonthDays = getNextMonthDays(calendar.length, dt);
  return [calendar, nextMonthDays].flat();
}

export function getWeekday(index: number): (typeof WEEKDAYS)[number] {
  return WEEKDAYS[index - 1] as (typeof WEEKDAYS)[number];
}

export function fromISO(iso: string): DateTime {
  return DateTime.fromISO(iso);
}

export function isDateInPast(dt: DateTime) {
  const today = DateTime.local().startOf("day");
  return dt.startOf("day") < today;
}

export function isDateToday(dt: DateTime) {
  const now = DateTime.local();
  return now.startOf("day").equals(dt.startOf("day"));
}

export function areEqual(a: DateTime, b: DateTime) {
  return a.startOf("day").equals(b.startOf("day"));
}
