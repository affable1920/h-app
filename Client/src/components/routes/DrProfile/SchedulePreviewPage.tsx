import { Link, useParams } from "react-router-dom";
import { useSuspenseQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Globe,
  Hospital,
  Repeat,
  Timer,
  Video,
  CalendarSync,
  type LucideIcon,
} from "lucide-react";
import { PageLayout } from "@routes/PageLayout";
import Badge from "@components/ui/Badge";
import { cn } from "@/utils/utils";
import { fromISO } from "@/domain/scheduling/utils";
import {
  describeRecurrence,
  formatMinutes,
  getUpcomingDates,
  ordinal,
  resolveZone,
  shortWeekday,
} from "@/features/doctor-scheduling/api/occurrences";
import { doctorScheduleOptions } from "@/features/doctor-scheduling/api/queries";
import type { Schedule } from "@/types/schedules";
import { statusPresentation } from "@/utils/constants";

const sectionStyle = "rounded-2xl border border-border-strong bg-layout/60";
const patternOn = "border-brand/50 bg-brand/20 text-text";
const patternOff = "border-border text-text-teritiary";

export function SchedulePreviewPage() {
  const { scheduleId } = useParams<{ scheduleId: string }>();

  const { data: schedule } = useSuspenseQuery(
    doctorScheduleOptions(scheduleId as string),
  );

  return (
    <PageLayout className="max-w-7xl pb-16">
      <nav aria-label="Schedule navigation" className="mb-6">
        <Link
          to="/app/workspace/doctor/schedules"
          className="inline-flex items-center gap-2 text-base text-text-secondary transition-colors hover:text-text focus-visible:outline-none focus-visible:text-text-normal"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          Back to schedules
        </Link>
      </nav>

      <ScheduleOverview schedule={schedule} />
    </PageLayout>
  );
}

function ScheduleOverview({ schedule }: { schedule: Schedule }) {
  const { recurrence, clinic, timezone } = schedule;
  const zone = resolveZone(timezone);

  const start = fromISO(schedule.startTime);
  const end = fromISO(schedule.endTime);
  const timeRange = `${start.toFormat("HH:mm")} – ${end.toFormat("HH:mm")}`;

  const slotsPerDay = schedule.maxSlots;

  const upcoming = getUpcomingDates(recurrence, timezone, 5);
  const counts = countSlotsByDate(schedule.slots, zone);

  const rangeText =
    recurrence.kind === "one-off"
      ? null
      : recurrence.endsOn
        ? `From ${fmtDate(recurrence.startsOn)} until ${fmtDate(recurrence.endsOn)}`
        : `From ${fmtDate(recurrence.startsOn)}, no end date`;

  return (
    <article aria-labelledby="schedule-title" className="space-y-6">
      <header className="flex items-baseline justify-between gap-4">
        <div className="grow">
          <h1
            id="schedule-title"
            className="text-[26px] outline-none tracking-normal"
          >
            Schedule preview
          </h1>
          <p className="mt-1.5 text-base text-text-secondary leading-tight">
            When and where you&apos;re available at {clinic.name}.
          </p>
        </div>

        <span
          className={cn(
            `inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold 
            min-w-0 shrink-0`,
            statusPresentation[schedule.isActive ? "active" : "cancelled"]
              .classes,
          )}
        >
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-current"
          />
          {schedule.isActive ? "Active" : "Paused"}
        </span>
      </header>

      <section
        aria-labelledby="schedule-hours-title"
        className="relative overflow-hidden rounded-2xl border border-brand/30 bg-gradient-to-br 
        from-brand/15 via-layout to-layout"
      >
        <div className="space-y-2 px-8 py-6 sm:px-8">
          <h2
            id="schedule-hours-title"
            className="flex items-center gap-2 text-[13px] text-text-secondary"
          >
            <Clock3 size={13} aria-hidden="true" />
            Working hours
          </h2>
          <p className="text-[28px] font-bold leading-none text-text">
            {timeRange}
          </p>
          <p className="text-base text-text-secondary">
            {describeRecurrence(recurrence)}.
          </p>
        </div>

        <dl
          className="grid grid-cols-3 divide-x divide-border-strong rounded-xl border 
          border-border-strong bg-background/30"
        >
          <Fact
            icon={Timer}
            label="Slot length"
            value={formatMinutes(schedule.baseSlotDuration)}
          />
          <Fact
            icon={CalendarDays}
            label="Slots a day"
            value={String(slotsPerDay)}
          />
          <Fact
            icon={Video}
            label="Visits"
            value={
              schedule.allowOnlineConsultations
                ? "In person or online"
                : "In person"
            }
          />
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {recurrence.kind !== "one-off" && (
            <section
              aria-labelledby="schedule-pattern-title"
              className={cn(sectionStyle, "px-8 py-6 sm:p-7")}
            >
              <h2
                id="schedule-pattern-title"
                className="mb-5 flex items-center gap-2 text-[13px]"
              >
                <Repeat
                  size={13}
                  className="text-violet-300"
                  aria-hidden="true"
                />
                Days it runs
              </h2>

              {recurrence.kind === "weekly" && (
                <WeeklyPattern weekdays={recurrence.weekdays} />
              )}
              {recurrence.kind === "monthly" && (
                <MonthlyPattern monthDays={recurrence.monthDays} />
              )}

              <p className="mt-5 text-sm text-text-secondary font-semibold">
                {describeRecurrence(recurrence)}
                {rangeText ? `. ${rangeText}.` : "."}
              </p>
            </section>
          )}

          <section
            aria-labelledby="schedule-upcoming-title"
            className={cn(sectionStyle, "px-8 py-6")}
          >
            <h2
              id="schedule-upcoming-title"
              className="mb-2 flex items-center gap-2 text-[13px]"
            >
              <CalendarDays
                size={13}
                className="text-violet-300"
                aria-hidden="true"
              />
              Coming up
            </h2>

            {!schedule.isActive && (
              <p className="mb-2 text-base text-amber-300">
                This schedule is paused. Resume it from your schedules list to
                open these dates.
              </p>
            )}

            {upcoming.length === 0 ? (
              <p className="py-3 text-base text-text-secondary">
                No upcoming dates. This schedule has ended.
              </p>
            ) : (
              <ol className="divide-y divide-border-strong">
                {upcoming.map(function (day) {
                  const key = day.toISODate() ?? day.toISO()!;
                  const count = counts.get(key);

                  return (
                    <li
                      key={key}
                      className="flex flex-wrap items-baseline justify-between gap-3 py-3.5"
                    >
                      <div>
                        <p className="text-base font-semibold text-text-normal">
                          {day.toFormat("ccc, d LLL")}
                        </p>
                        <p className="text-sm capitalize text-text-secondary">
                          {day.toRelativeCalendar()}
                        </p>
                      </div>

                      {count ? (
                        <BookedMeter
                          booked={count.booked}
                          total={count.total}
                        />
                      ) : (
                        <p className="text-sm text-text-normal">{timeRange}</p>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        <aside aria-label="Schedule information" className="space-y-6">
          <section
            aria-labelledby="schedule-clinic-title"
            className={cn(sectionStyle, "px-8 py-6")}
          >
            <h2
              id="schedule-clinic-title"
              className="mb-5 flex items-center gap-2 text-[13px]"
            >
              <Hospital
                size={13}
                className="text-violet-300"
                aria-hidden="true"
              />
              Clinic &amp; location
            </h2>
            <div className="space-y-1">
              <h3 className="break-words text-[17px]">{clinic.name}</h3>
              <p className="break-words text-base text-text-secondary">
                {clinic.location}
              </p>
            </div>

            {!!clinic.facilities?.length && (
              <ul className="mt-4 flex flex-wrap gap-2 border-t border-border-strong pt-4">
                {clinic.facilities.slice(0, 4).map(function (facility) {
                  return (
                    <li key={facility}>
                      <Badge as="span">{facility}</Badge>
                    </li>
                  );
                })}
                {clinic.facilities.length > 4 && (
                  <li>
                    <Badge as="span">+{clinic.facilities.length - 4}</Badge>
                  </li>
                )}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="schedule-details-title"
            className="rounded-2xl border border-violet-300/15 bg-violet-300/5 px-8 py-6"
          >
            <h2
              id="schedule-details-title"
              className="mb-5 text-[13px] flex items-center gap-2"
            >
              <CalendarSync
                size={13}
                aria-hidden={true}
                className="text-violet-300"
              />
              Booking details
            </h2>
            <dl className="space-y-3 text-base">
              <DetailRow
                icon={Globe}
                term="Time zone"
                detail={timezone.replace("_", " ")}
              />
              <DetailRow
                icon={Video}
                term="Online visits"
                detail={schedule.allowOnlineConsultations ? "Allowed" : "Off"}
              />
              {schedule.maxSlots != null && (
                <DetailRow
                  icon={CalendarDays}
                  term="Slot limit"
                  detail={String(schedule.maxSlots)}
                />
              )}
            </dl>
          </section>
        </aside>
      </div>
    </article>
  );
}

function WeeklyPattern({ weekdays }: { weekdays: number[] }) {
  return (
    <ul aria-hidden="true" className="grid grid-cols-7 gap-2">
      {Array.from({ length: 7 }, (_, i) => i + 1).map(function (weekday) {
        const on = weekdays.includes(weekday);
        return (
          <li
            key={weekday}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border py-3.5 text-sm font-semibold",
              on ? patternOn : patternOff,
              on &&
                "hover:bg-brand/30 hover:cursor-pointer transition-colors duration-200",
            )}
          >
            {shortWeekday(weekday)}
            <span
              className={cn(
                "size-1.5 rounded-full",
                on ? "bg-indicator animate-pulse" : "bg-border-vivid",
              )}
            />
          </li>
        );
      })}
    </ul>
  );
}

function MonthlyPattern({ monthDays }: { monthDays: number[] }) {
  return (
    <ul
      aria-hidden="true"
      className="grid max-w-md grid-cols-7 gap-2 gap-y-3 text-sm font-semibold"
    >
      {Array.from({ length: 31 }, (_, i) => i + 1).map(function (day) {
        const on = monthDays.includes(day);
        return (
          <li
            key={day}
            title={on ? ordinal(day) : undefined}
            className={cn(
              "flex size-10 items-center justify-center rounded-lg border",
              on ? patternOn : patternOff,
              on &&
                "hover:bg-brand/30 hover:cursor-pointer transition-colors duration-200",
            )}
          >
            {day}
          </li>
        );
      })}
    </ul>
  );
}

function BookedMeter({ booked, total }: { booked: number; total: number }) {
  const pct = total ? Math.round((booked / total) * 100) : 0;

  return (
    <div className="flex flex-col items-end gap-2 text-sm text-text-secondary">
      <span>
        {booked} / {total} booked
      </span>
      <div
        role="img"
        aria-label={`${pct}% booked`}
        className="h-1.5 w-24 p-0.5 overflow-hidden rounded-full bg-layout-raised"
      >
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 px-5 py-4 sm:px-7">
      <div className="flex items-center gap-1.5">
        <Icon
          size={10}
          className="shrink-0 text-text-secondary"
          aria-hidden="true"
        />
        <dt className="text-sm font-semibold text-text-normal">{label}</dt>
      </div>
      <dd className="text-center text-base font-semibold leading-tight text-text-normal">
        {value}
      </dd>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  term,
  detail,
}: {
  icon: LucideIcon;
  term: string;
  detail: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="flex items-center gap-2 text-text-secondary">
        <Icon size={12} aria-hidden="true" />
        {term}
      </dt>
      <dd className="font-semibold text-text-normal">{detail}</dd>
    </div>
  );
}

function fmtDate(iso: string) {
  return fromISO(iso).toFormat("d LLL yyyy");
}

function countSlotsByDate(slots: Schedule["slots"], zone: string) {
  const byDate = new Map<string, { total: number; booked: number }>();

  for (const slot of slots ?? []) {
    const key = DateTime.fromISO(slot.slotDatetime, { zone }).toISODate();

    if (!key) {
      continue;
    }

    const entry = byDate.get(key) ?? { total: 0, booked: 0 };
    entry.total += 1;

    if (slot.isBooked) {
      entry.booked += 1;
    }

    byDate.set(key, entry);
  }

  return byDate;
}
