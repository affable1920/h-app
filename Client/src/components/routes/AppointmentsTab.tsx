import { useEffect, useRef, useState, type ReactNode } from "react";
import DirectoryLayout from "@/components/lib/DirectoryLayout";
import Pagination from "@/components/Pagination";
import Button from "@/components/lib/button/Button";
import SearchBar from "@/components/ui/SearchBar";
import { Stack } from "@/components/ui/Stack";
import Badge from "@/components/ui/Badge";
import { Calendar, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/utils/utils";
import { AnimatePresence, motion } from "motion/react";
import { STAGGERED_CHILDREN, STAGGERED_PARENT } from "@/utils/motion-variants";
import { APPOINTMENT_STATUSES, statusPresentation } from "@/utils/constants";
import { appointmentFilterDefinitions } from "@/domain/querying/appointment-filters";
import { useFilters } from "@/hooks/use-filters";
import { Popover } from "../lib/button/Popover";
import { SortPopover } from "../lib/button/SortPopover";

export function AppointmentsTab({
  children,
  hasNext = false,
}: {
  children: ReactNode;
  hasNext?: boolean;
}) {
  const {
    page,
    appointmentStatus,
    activeFiltersCount,
    searchQuery,
    setFilter,
    sortColumn,
    sortOrder,
    resetFilter,
    handlePageChange,
  } = useFilters(appointmentFilterDefinitions, {
    page: true,
    searchQuery: true,
    sortColumn: true,
    sortOrder: true,
  });

  const [showOptions, setShowOptions] = useState(false);

  const sortRef = useRef<HTMLDivElement | null>(null);

  useEffect(function () {
    function handleMouseDown(ev: MouseEvent) {
      const el = sortRef.current;

      if (!el) {
        return;
      }

      if (!el.contains(ev.target as Node)) {
        setShowOptions((p) => !p);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);

    return function () {
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, []);

  return (
    <DirectoryLayout className="space-y-8">
      <DirectoryLayout.Header className="justify-between">
        <Stack align="center" className="relative">
          <Button
            data-tooltip="filter"
            aria-label={"filter appointments"}
            variant="icon"
            bg={true}
            onClick={function () {
              setShowOptions((p) => !p);
            }}
          >
            <SlidersHorizontal />
          </Button>

          {activeFiltersCount > 0 && (
            <Button
              data-tooltip="clear all"
              aria-label="clear appointment search, filters, and sorting"
              variant="icon"
              bg={true}
              type="reset"
              onClick={function () {
                resetFilter();
              }}
            >
              <X />
            </Button>
          )}

          <Popover>
            <SortPopover
              columns={[
                { label: "date booked", icon: <Calendar /> },
                { label: "date scheduled", icon: <Calendar /> },
              ]}
              sortColumn={sortColumn}
              sortOrder={sortOrder}
              setSortColumn={function (col) {
                setFilter("sortColumn", col);
              }}
              setSortOrder={function (order) {
                setFilter("sortOrder", order);
              }}
              reset={function () {
                resetFilter({
                  sortColumn: true,
                  sortOrder: true,
                });
              }}
            />
          </Popover>
        </Stack>
        <Stack>
          <SearchBar
            id="appointments-search"
            aria-label="search appointments"
            size="xs"
            value={searchQuery ?? ""}
            onChange={function (ev) {
              setFilter("searchQuery", ev);
            }}
            clearable={true}
            onClear={function () {
              resetFilter({ searchQuery: true });
            }}
            placeholder="Search for appointments ..."
          />
        </Stack>
      </DirectoryLayout.Header>

      <DirectoryLayout.Content>
        <AnimatePresence>
          {showOptions && (
            <motion.div
              variants={STAGGERED_PARENT}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto", marginBottom: "20px" }}
                exit={{ height: 0, marginBottom: 0 }}
                className="flex items-center"
              >
                <Stack align="center" gap={10}>
                  {APPOINTMENT_STATUSES.map(function (status) {
                    return (
                      <motion.span key={status} variants={STAGGERED_CHILDREN}>
                        <Badge
                          size="xs"
                          as="button"
                          onClick={function () {
                            setFilter("appointmentStatus", status);
                          }}
                          className={cn(
                            "text-center",
                            statusPresentation[status].classes,
                            "px-3 font-semibold",
                            status === appointmentStatus &&
                              "ring-2 ring-current/25",
                          )}
                        >
                          {status}
                        </Badge>
                      </motion.span>
                    );
                  })}
                </Stack>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.section layout="position">{children}</motion.section>
      </DirectoryLayout.Content>

      <DirectoryLayout.Footer>
        <Pagination
          currentPage={page}
          hasNext={hasNext}
          onPageChange={handlePageChange}
        />
      </DirectoryLayout.Footer>
    </DirectoryLayout>
  );
}
