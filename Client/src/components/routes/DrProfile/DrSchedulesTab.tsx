import { type RecurrenceKind } from "@features/doctor-scheduling/contract/types";
import { DrScheduleCard } from "@/features/doctor-scheduling/components/DrScheduleCard";
import { useGetDoctorSchedules } from "@/features/doctor-scheduling/api/queries";

import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { useFilters } from "@/hooks/use-filters";
import useModalStore from "@/stores/modal-store";
import type { DoctorProfile } from "@/types/doctors";

import { Calendar, Plus, SlidersHorizontal, X } from "lucide-react";

import Badge from "@components/ui/Badge";
import DirectoryLayout from "@components/lib/DirectoryLayout";
import Pagination from "@components/Pagination";
import Button from "@components/lib/button/Button";
import SearchBar from "@components/ui/SearchBar";
import Spinner from "@components/ui/Spinner";
import { Stack } from "@components/ui/Stack";

import { cn } from "@/utils/utils";
import { statusPresentation } from "@/utils/constants";
import { Popover } from "@/components/lib/button/Popover";
import { SortPopover } from "@/components/lib/button/SortPopover";
import { STAGGERED_CHILDREN, STAGGERED_PARENT } from "@/utils/motion-variants";

const recurrences = ["weekly", "monthly", "one-off"];

export function DrSchedulesTab() {
  const doctor = useOutletContext<DoctorProfile>();
  const openModal = useModalStore((s) => s.openModal);

  const {
    setFilter,
    page,
    activeFiltersCount,
    searchQuery,
    handlePageChange,
    resetFilter,
    sortColumn,
    sortOrder,
    recurrenceKind,
  } = useFilters(
    {
      recurrenceKind: {
        key: "recurrenceKind",
        resetsPageOnChange: true,
        countsAsActive: true,
        parse(raw): RecurrenceKind | null {
          return raw !== null && recurrences.includes(raw)
            ? (raw as RecurrenceKind)
            : null;
        },
      },
    },
    {
      page: true,
      searchQuery: true,
      sortColumn: true,
      sortOrder: true,
    },
  );

  const [showOptions, setShowOptions] = useState(false);

  const { data: { entities: schedules = [], hasNext } = {}, isPending } =
    useGetDoctorSchedules({ pageSize: 4, page, searchQuery });

  return (
    <DirectoryLayout className="space-y-8">
      <DirectoryLayout.Header className="justify-between relative">
        <Stack align="center">
          <Button
            onClick={function () {
              setShowOptions((p) => !p);
            }}
            disabled={schedules.length === 0}
            variant="icon"
            bg={true}
          >
            <SlidersHorizontal />
          </Button>

          <Popover>
            <SortPopover
              columns={[{ label: "Most active", icon: <Calendar size={10} /> }]}
              sortColumn={sortColumn}
              sortOrder={sortOrder}
              reset={function () {
                resetFilter({
                  sortColumn: true,
                  sortOrder: true,
                });
              }}
              setSortColumn={function (col) {
                setFilter("sortColumn", col);
              }}
              setSortOrder={function (order) {
                setFilter("sortOrder", order);
              }}
            />
          </Popover>

          {activeFiltersCount > 0 && (
            <Button
              data-tooltip="clear all"
              aria-label="clear appointment search, filters, and sorting"
              variant="icon"
              bg={true}
              type="reset"
              onClick={function () {
                resetFilter();
                setShowOptions(false);
              }}
            >
              <X />
            </Button>
          )}
        </Stack>

        <Stack>
          <SearchBar
            id="schedules-search"
            aria-label="search for schedules"
            size="xs"
            value={searchQuery ?? ""}
            onChange={function (val) {
              setFilter("searchQuery", val);
            }}
            clearable={true}
            onClear={function () {
              setFilter("searchQuery", null);
            }}
            placeholder="Search for schedules ..."
          />
          <Button
            onClick={function () {
              openModal("schedule-creater-modal", {
                doctor: doctor,
              });
            }}
            aria-label="schedule-creater-opener"
            variant="icon"
            bg={true}
            data-tooltip="Create new"
          >
            <Plus />
          </Button>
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
                  {(
                    ["weekly", "monthly", "one-off"] as Array<RecurrenceKind>
                  ).map(function (kind) {
                    return (
                      <motion.span key={kind} variants={STAGGERED_CHILDREN}>
                        <Badge
                          as="button"
                          size="xs"
                          onClick={function () {
                            setFilter("recurrenceKind", kind);
                          }}
                          className={cn(
                            "px-3 font-semibold",
                            kind === recurrenceKind &&
                              `${statusPresentation["active"].classes} ring-1 ring-current/50`,
                          )}
                        >
                          {kind}
                        </Badge>
                      </motion.span>
                    );
                  })}
                </Stack>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {isPending ? (
          <Spinner />
        ) : (
          <motion.div layout="position">
            <Stack
              gap={20}
              orientation="V"
              md={{ orientation: "H", gap: "md" }}
            >
              {schedules.length === 0 ? (
                <p className="text-center text-md leading-[1.4] text-text-normal">
                  {activeFiltersCount > 0
                    ? "No schedules match your query."
                    : "You currently have no schedules. Create one by clicking the plus button above."}
                </p>
              ) : (
                schedules.map(function (s) {
                  return (
                    <DrScheduleCard key={s.id} doctor={doctor} schedule={s} />
                  );
                })
              )}
            </Stack>
          </motion.div>
        )}
      </DirectoryLayout.Content>

      <DirectoryLayout.Footer>
        <Pagination
          hasNext={hasNext ?? false}
          currentPage={page}
          onPageChange={handlePageChange}
        />
      </DirectoryLayout.Footer>
    </DirectoryLayout>
  );
}
