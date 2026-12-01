import APIClient from "@/core/ApiClient";
import { createMutationHook } from "./use-http";
import type { components } from "@/types/api";

const api = new APIClient("/reviews");

export type CreateReview = components["schemas"]["CreateReview"];
export type ReviewResponse = components["schemas"]["ReviewResponse"];

export const useCreateReview = createMutationHook(
  (vars: CreateReview) =>
    api
      .post<ReviewResponse, CreateReview>("", {
        ...vars,
      })
      .then((res) => res.data),
  (vars) => [["auth", "me", "appointments", vars.appointmentId]],
);
