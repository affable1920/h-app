import {
  doctorOptions,
  getDoctorsOptions,
  parseDoctorParams,
} from "@/hooks/use-doctors";
import useAuthStore from "@/stores/auth-store";
import { appointmentDetailOptions } from "@/features/appointments/api/queries";
import { createLoader } from "@/core/create-loader";
import { doctorScheduleOptions } from "@/features/doctor-scheduling/api/queries";

export const loaderDoctor = createLoader(async function (
  { params },
  queryClient,
) {
  await queryClient.ensureQueryData(doctorOptions(params.id!));
  return null;
});

export const loaderDoctors = createLoader(async function (
  { request },
  queryClient,
) {
  const { searchParams } = new URL(request.url);
  return await queryClient.ensureQueryData(
    getDoctorsOptions(parseDoctorParams(searchParams)),
  );
});

export const loaderAppointment = createLoader(async function (
  { params },
  queryClient,
) {
  const { role } = useAuthStore.getState();

  if (!role) {
    throw new Error("You need to be authorized to access this route ..");
  }

  if (!params.appointmentId) {
    throw new Error("No appointment ID found in route params ..!");
  }

  await queryClient.ensureQueryData(
    appointmentDetailOptions({
      role,
      appointmentId: params.appointmentId,
    }),
  );

  return null;
});

export const loaderSchedule = createLoader(async function (
  { params },
  queryClient,
) {
  if (!params.scheduleId) {
    throw new Error("No schedule ID in route params");
  }

  await queryClient.ensureQueryData(doctorScheduleOptions(params.scheduleId));
  return null;
});
