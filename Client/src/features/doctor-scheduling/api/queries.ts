import { createQueryHook, createQueryOptions } from "@/hooks/use-http";
import { doctorScheduleKeys } from "./keys";
import type {
  GetSchedulesParams,
  GetSchedulesResponse,
  Schedule,
} from "../contract/types";
import APIClient from "@/core/ApiClient";

const api = new APIClient("schedules");

export const useGetDoctorSchedules = createQueryHook(
  (params?: GetSchedulesParams) => doctorScheduleKeys.list(params),
  (params) =>
    api
      .get<GetSchedulesResponse>(``, {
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
