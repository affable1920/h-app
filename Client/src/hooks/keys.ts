import type { operations } from "@/types/api";
import type { PaginationParams } from "@/types/pagination";

export type DoctorFilters = operations["get_doctors"]["parameters"]["query"];
export type ClinicFilters = operations["get_clinics"]["parameters"]["query"];

type DoctorRelation = "clinics" | "appointments" | "schedules";

export const doctorKeys = {
  all: ["doctors"] as const, // all entities - no pagination, filtering or sorting
  list: (filters: DoctorFilters) => [...doctorKeys.all, filters] as const,
  details: (id: string) => [...doctorKeys.all, id] as const,
  auth: ["auth", "me"], // doctor profile
  relations: (
    relationName: DoctorRelation,
    filters?: PaginationParams, // doctor's relationships with basic pagination
  ) =>
    filters
      ? ([...doctorKeys.auth, relationName, filters] as const)
      : ([...doctorKeys.auth, relationName] as const),
  relation: (relationName: DoctorRelation, relationId: string) =>
    // a single doctor relationship record
    [...doctorKeys.relations(relationName), relationId],
};

export const clinicKeys = {
  all: ["clinics"] as const,
  list: (filters: ClinicFilters) => [...clinicKeys.all, filters] as const,
  details: (id: string) => [...clinicKeys.all, id] as const,
};
