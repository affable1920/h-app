import type { components, operations, paths } from "@/types/api";

export type GetSchedulesResponse =
  operations["get_schedules"]["responses"]["200"]["content"]["application/json"];

export type Schedule = components["schemas"]["Schedule"];

export type GetSchedulesParams =
  paths["/schedules"]["get"]["parameters"]["query"];

export type Recurrence = Schedule["recurrence"];
export type RecurrenceKind = Recurrence["kind"];
