import { useState, useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Pagination from "@components/Pagination";
import Button from "@/components/lib/button/Button";
import useModalStore from "@/stores/modal-store";
import { ArrowLeftRight, SlidersHorizontal, Star } from "lucide-react";
import SearchBar from "../ui/SearchBar";
import { Stack } from "../ui/Stack";
import DirectoryLayout from "../lib/DirectoryLayout";
import { PageLayout } from "./PageLayout";
import { doctorFilterDefinitions } from "@/domain/querying/doctor-filters";
import { clinicFilterDefinitions } from "@/domain/querying/clinic-filters";
import { AnimatePresence } from "motion/react";
import { ViewSummary } from "../ViewSummary";
import { createSummary, type SummaryDefinitionMap } from "@/lib/summarizing";
import { useFilters } from "@/hooks/use-filters";
import { match, parseNonEmptyString, safeParseNumber } from "@/utils/utils";

const directoryViews = {
  doctors: {
    filters: doctorFilterDefinitions,
    modal: "doctor-filter-modal",
  },
  clinics: {
    filters: clinicFilterDefinitions,
    modal: "clinic-filter-modal",
  },
} as const;

const definitions = {
  sortcolumn: {
    key: "sortcolumn",
    label: "Sorting by",
    parse: parseNonEmptyString,
  },
  viewing: {
    key: "viewing",
    label: "Viewing",
    parse(raw) {
      return match(raw, ["doctors", "clinics"]);
    },
    priority: -1,
    color: "blue",
  },
  specialization: {
    key: "specialization",
    label: "Specialization",
    parse: parseNonEmptyString,
    color: "green",
    priority: 0,
  },
  minrating: {
    key: "minrating",
    label: "Min Rating",
    parse: safeParseNumber,
    priority: 1,
    color: "green",
    unit: <Star className="fill-current" size={8} strokeWidth={3} />,
  },
  gender: {
    key: "gender",
    label: "Gender",
    parse: function (raw) {
      return match(raw, ["male", "female"]);
    },
  },
  experience: {
    key: "experience",
    parse: safeParseNumber,
    unit: " Y",
  },
  sortorder: {
    key: "sortorder",
    parse(raw) {
      return match(raw, ["asc", "desc"]);
    },
    label: "Sort Order",
  },
} satisfies SummaryDefinitionMap;

function Directory() {
  const location = useLocation().pathname.split("/").at(-1) ?? "doctors";
  const viewOnSwitch = location === "doctors" ? "clinics" : "doctors";

  const currentView = directoryViews[location as keyof typeof directoryViews];

  const navigate = useNavigate();
  const openModal = useModalStore((s) => s.openModal);

  const [hasNext, setHasNext] = useState(false);

  const {
    searchQuery,
    setFilter,
    page,
    handlePageChange,
    activeFiltersCount,
    ...filters
  } = useFilters(currentView.filters, {
    searchQuery: true,
    page: true,
    sortColumn: true,
    sortOrder: true,
  });

  function switchDirectory() {
    navigate(`../${viewOnSwitch}`, {
      replace: true,
    });
  }

  const summaries = useMemo(
    function () {
      return createSummary(
        { ...filters, viewing: location },
        definitions,
        "secondary",
      );
    },
    [filters, location],
  );

  return (
    <PageLayout>
      <DirectoryLayout className="space-y-8">
        <DirectoryLayout.Header className="flex-col items-stretch">
          <Stack justify="between" align="center">
            <Button
              variant="icon"
              bg={true}
              data-tooltip={
                activeFiltersCount
                  ? activeFiltersCount + " selected"
                  : "filters"
              }
              aria-label="filter-opener"
              className="relative"
              onClick={function () {
                openModal(currentView.modal, {
                  position: "left",
                });
              }}
            >
              <SlidersHorizontal />
              {activeFiltersCount > 0 && (
                <span
                  className="absolute -top-2 -right-2 text-white rounded-md w-4 h-4 flex 
                  items-center justify-center text-xs"
                >
                  {activeFiltersCount}
                </span>
              )}
            </Button>

            <Stack align="center">
              <SearchBar
                value={searchQuery}
                id="directory-search"
                aria-label={`search ${currentView}`}
                clearable={true}
                onClear={function () {
                  setFilter("searchQuery", null);
                }}
                onChange={function (sq) {
                  setFilter("searchQuery", sq);
                }}
                size="xs"
              />

              <Button
                variant="icon"
                bg={true}
                aria-label={`switch view to ${viewOnSwitch}`}
                data-tooltip={`switch to ${viewOnSwitch}`}
                onClick={switchDirectory}
              >
                <ArrowLeftRight />
              </Button>
            </Stack>
          </Stack>

          <AnimatePresence mode="wait">
            {activeFiltersCount > 0 && <ViewSummary summaries={summaries} />}
          </AnimatePresence>
        </DirectoryLayout.Header>

        <DirectoryLayout.Content className="grid gap-6 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
          <Outlet context={setHasNext} />
        </DirectoryLayout.Content>

        <DirectoryLayout.Footer>
          <Pagination
            currentPage={page}
            onPageChange={handlePageChange}
            hasNext={hasNext}
          />
        </DirectoryLayout.Footer>
      </DirectoryLayout>
    </PageLayout>
  );
}

export default Directory;
