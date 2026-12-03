import { createQueryHook, createQueryOptions } from "@/hooks/use-http";
import { doctorScheduleKeys } from "./keys";
import type { PaginationParams } from "@/types/pagination";
import type { GetDoctorSchedules } from "../contract/types";
import APIClient from "@/core/ApiClient";
import type { components } from "@/types/api";

const api = new APIClient("schedules");

type Schedule = components["schemas"]["Schedule"];

export const useGetDoctorSchedules = createQueryHook(
  (params?: PaginationParams) => doctorScheduleKeys.list(params),
  (params) =>
    api
      .get<GetDoctorSchedules>(``, {
        params: {
          ...params,
        },
      })
      .then((res) => res.data),
);

export const doctorScheduleOptions = createQueryOptions(
  (scheduleId: string) => doctorScheduleKeys.one(scheduleId),
  (scheduleId) => api.get<Schedule>(scheduleId).then((res) => res.data),
);
