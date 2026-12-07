import { useGetClinics } from "@/hooks/use-clinics";
import CardFlippable from "./lib/CardFlippable";
import Spinner from "./ui/Spinner";
import Ratings from "./Ratings";
import { Link, useOutletContext } from "react-router-dom";
import { useEffect } from "react";
import { Stack } from "./ui/Stack";
import Button from "./lib/button/Button";
import { clinicFilterDefinitions } from "@/domain/querying/clinic-filters";
import { ShieldCheck } from "lucide-react";
import { useFilters } from "@/hooks/use-filters";
import type { IncludeDefaults } from "@/domain/querying/shared";

const DEFAULTS = {
  searchQuery: true,
  page: true,
  sortColumn: true,
  sortOrder: true,
} satisfies IncludeDefaults;

export function ClinicsDirectory() {
  const setHasNext = useOutletContext<(hasNext: boolean) => void>();

  const { getFilters } = useFilters(clinicFilterDefinitions, DEFAULTS);
  const filters = getFilters();

  const {
    data: { entities: clinics = [], hasNext = false } = {},
    isLoading,
    isError,
  } = useGetClinics(filters);

  useEffect(
    function () {
      setHasNext(hasNext ?? false);
    },
    [hasNext, setHasNext],
  );

  if (isLoading) {
    return <Spinner />;
  }

  if (isError) {
    return null;
  }

  return clinics.map(function (clinic) {
    return (
      <CardFlippable
        key={clinic.id}
        entity={clinic}
        CardFront={
          <Stack orientation="V" gap="sm">
            <Stack orientation="V">
              <Stack orientation="V" gap={2}>
                <Stack gap={4} align="center">
                  <Link to={`/app/index/clinics/${clinic.id}`}>
                    <h2 className="line-clamp-1 truncate capitalize text-text-normal">
                      {clinic.name}
                    </h2>
                  </Link>
                  <ShieldCheck size={10} color={"red"} />
                </Stack>
                <Stack className="text-[10px]">
                  <h2 className="line-clamp-1 text-text-secondary">
                    {clinic.location}
                  </h2>
                </Stack>
              </Stack>
              {clinic.reviewCount > 0 && (
                <Stack
                  data-tooltip={`Rated ${clinic.rating} across ${clinic.reviewCount} reviews`}
                  gap="xs"
                  align="center"
                >
                  <Ratings value={clinic.rating} />
                </Stack>
              )}
            </Stack>

            <Stack justify="end" align="stretch" gap={10}>
              <Button color="secondary" size="xs">
                Check facilities
              </Button>
              <Button size="xs" color="white">
                View doctors
              </Button>
            </Stack>
          </Stack>
        }
      />
    );
  });
}
