import { useOutletContext } from "react-router-dom";
import { useEffect } from "react";
import CardFlippable from "@/components/lib/CardFlippable";
import Spinner from "@/components/ui/Spinner";
import DrCardFront from "./DrCardFront";
import { useGetDoctors } from "@/hooks/use-doctors";
import { doctorFilterDefinitions } from "@/domain/querying/doctor-filters";
import { useFilters } from "@/hooks/use-filters";
import type { IncludeDefaults } from "@/domain/querying/shared";
import Button from "./lib/button/Button";

const DEFAULTS = {
  searchQuery: true,
  page: true,
  sortColumn: true,
  sortOrder: true,
} satisfies IncludeDefaults;

export function DoctorsDirectory() {
  const setHasNext = useOutletContext<(hasNext: boolean) => void>();

  const { getFilters, activeFiltersCount, resetFilter } = useFilters(
    doctorFilterDefinitions,
    DEFAULTS,
  );
  const filters = getFilters();

  const {
    data: { entities: doctors = [], hasNext = false } = {},
    isError,
    isLoading,
  } = useGetDoctors({ ...filters, sortOrder: filters.sortOrder ?? undefined });

  useEffect(
    function () {
      setHasNext(hasNext ?? false);
    },
    [hasNext, setHasNext],
  );

  return isLoading ? (
    <Spinner />
  ) : isError ? (
    <div className="text-center font-semibold">
      An error occurred and we could not load any doctors for you. <br /> Please
      try again ..
    </div>
  ) : doctors.length === 0 && activeFiltersCount > 0 ? (
    <div className="text-center font-semibold">
      We found no doctors matching you query. <br />
      <Button
        onClick={function () {
          resetFilter();
        }}
        className="mt-2"
        size="xs"
      >
        Reset filters
      </Button>
    </div>
  ) : (
    doctors.map(function (dr) {
      return (
        <CardFlippable
          key={dr.id}
          entity={dr}
          CardFront={<DrCardFront doctor={dr} />}
        />
      );
    })
  );
}
