import { type RecurrenceKind } from "@features/doctor-scheduling/contract/types";
import { DrScheduleCard } from "@/features/doctor-scheduling/components/DrScheduleCard";
import { useGetDoctorSchedules } from "@/features/doctor-scheduling/api/queries";

import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AnimatePresence, motion, stagger } from "motion/react";
import { useFilters } from "@/hooks/use-filters";
import useModalStore from "@/stores/modal-store";
import type { DoctorProfile } from "@/types/doctors";

import {
  ArrowDownAZ,
  ArrowUpAZ,
  Calendar,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { getClassConfig } from "@components/lib/button/styles";
import Badge from "@components/ui/Badge";
import DirectoryLayout from "@components/lib/DirectoryLayout";
import Pagination from "@components/Pagination";
import Button from "@components/lib/button/Button";
import SearchBar from "@components/ui/SearchBar";
import Spinner from "@components/ui/Spinner";
import { Stack } from "@components/ui/Stack";

import { createStagger } from "@/utils/motion-variants";
import { cn } from "@/utils/utils";
import { statusPresentation } from "@/utils/constants";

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

  const viewSummary = Boolean(sortColumn || recurrenceKind);

  const [showOptions, setShowOptions] = useState<"filter" | "sort" | null>(
    null,
  );

  const sortRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: { entities: schedules = [], hasNext } = {}, isPending } =
    useGetDoctorSchedules({ pageSize: 4, page, searchQuery });

  return (
    <DirectoryLayout>
      <DirectoryLayout.Header className="justify-between relative">
        <Stack align="center">
          <Button
            onClick={function () {
              setShowOptions((p) => (p === "filter" ? null : "filter"));
            }}
            disabled={schedules.length === 0}
            variant="icon"
            bg={true}
          >
            <SlidersHorizontal />
          </Button>
          <Button
            onClick={function () {
              setShowOptions((p) => (p === "sort" ? null : "sort"));
            }}
            disabled={schedules.length === 0}
            variant="icon"
            bg={true}
          >
            <ArrowUpAZ />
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

        <AnimatePresence mode="sync">
          {showOptions === "sort" && (
            <motion.div
              ref={sortRef}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onMouseEnter={function () {
                if (timerRef.current) {
                  clearTimeout(timerRef.current);
                }
              }}
              onMouseLeave={function () {
                timerRef.current = setTimeout(function () {
                  setShowOptions((p) => (p === "sort" ? null : p));
                }, 300);
              }}
              className="absolute top-0 z-10 left-22"
            >
              <div
                className="p-2 bg-layout rounded-lg shadow-lg shadow-black/30 border 
                      border-border-vivid text-sm space-y-3"
              >
                <motion.div
                  layout
                  animate={{
                    justifyContent: sortColumn ? "space-between" : "center",
                  }}
                  className="flex items-center border-b border-b-border-vivid p-2 mb-4"
                >
                  {sortOrder === "asc" ? (
                    <motion.button
                      className={cn(
                        getClassConfig({ variant: "icon", size: "xs" }),
                      )}
                      data-tooltip="sort descending"
                      disabled={!sortColumn}
                      onClick={function () {
                        setFilter("sortOrder", "desc");
                      }}
                    >
                      DESC <ArrowUpAZ />
                    </motion.button>
                  ) : (
                    <motion.button
                      className={cn(
                        getClassConfig({ variant: "icon", size: "xs" }),
                      )}
                      disabled={!sortColumn}
                      onClick={function () {
                        setFilter("sortOrder", "asc");
                      }}
                      data-tooltip="sort ascending"
                    >
                      ASC <ArrowDownAZ />
                    </motion.button>
                  )}
                  {sortColumn && (
                    <motion.div
                      initial={{ y: 4 }}
                      animate={{ y: 0 }}
                      exit={{ y: 2 }}
                      className="flex justify-center"
                    >
                      <Button
                        variant="icon"
                        size="xs"
                        color="secondary"
                        data-tooltip="clear sort"
                        aria-label="clear sort filters"
                        onClick={function () {
                          resetFilter({
                            sortColumn: true,
                            sortOrder: true,
                          });
                        }}
                      >
                        <X />
                      </Button>
                    </motion.div>
                  )}
                </motion.div>
                <motion.div
                  variants={createStagger({ exitDelay: true }).parent}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="space-y-2"
                >
                  {[{ label: "Most active", icon: Calendar }].map(function ({
                    label,
                    icon: Icon,
                  }) {
                    return (
                      <motion.article
                        variants={createStagger().children}
                        className="flex items-center justify-between"
                        key={label}
                      >
                        <button
                          className="appearance-none leading-tight capitalize whitespace-nowrap
                                      flex items-center gap-2 w-full p-2 justify-between cursor-pointer
                                      hover:bg-layout-raised rounded-lg transition-colors duration-200 flex-1 min-w-0"
                          onClick={function () {
                            setFilter("sortColumn", label);
                          }}
                        >
                          <span className="inline-flex items-center gap-2 shrink-0">
                            <Icon size={10} />
                            {label}
                          </span>
                        </button>
                      </motion.article>
                    );
                  })}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DirectoryLayout.Header>

      <DirectoryLayout.Content>
        <AnimatePresence>
          {showOptions === "filter" && (
            <motion.div
              variants={createStagger({ exitDelay: true }).parent}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{
                delayChildren: stagger(0.75, {
                  startDelay: 0.25,
                }),
              }}
            >
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto", marginBottom: "20px" }}
                exit={{ height: 0, marginBottom: 0 }}
                className="flex gap-5 items-center"
              >
                <Stack align="center" gap={10}>
                  {(
                    ["weekly", "monthly", "one-off"] as Array<RecurrenceKind>
                  ).map(function (kind) {
                    return (
                      <motion.span
                        key={kind}
                        variants={createStagger().children}
                      >
                        <Badge
                          as="button"
                          onClick={function () {
                            setFilter("recurrenceKind", kind);
                          }}
                          className={cn(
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

        <AnimatePresence mode="wait">
          {viewSummary && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto", marginBottom: "20px" }}
              exit={{
                height: 0,
                marginBottom: 0,
                transition: {
                  when: "beforeChildren",
                  duration: 0.1,
                },
              }}
              className="flex justify-end"
            >
              <motion.article
                role="status"
                aria-live="polite"
                aria-atomic="true"
                initial={{ y: "30px" }}
                animate={{ y: 0 }}
                exit={{
                  y: "20px",
                  transition: {
                    y: {
                      duration: 0.1,
                      ease: "easeIn",
                    },
                    marginBottom: {
                      duration: 0.2,
                      ease: "easeOut",
                    },
                  },
                }}
                transition={{
                  ease: "easeOut",
                  duration: 0.2,
                }}
                className="italic space-y-1.5 text-right"
              >
                Viewing{" "}
                {recurrenceKind && (
                  <span>
                    Type:{" "}
                    <span
                      className={cn(
                        "px-2 py-[0.25] rounded-md text-sm ring-1 inline-flex ring-current/30 mx-1",
                      )}
                    >
                      {recurrenceKind}
                    </span>
                  </span>
                )}
                <br />
                {sortColumn && (
                  <span>
                    Sorted by:{" "}
                    <span
                      className={cn(
                        "inline-flex px-2 py-[0.25] rounded-md text-sm ring-1 ring-current/30 mx-1",
                      )}
                    >
                      {sortColumn}
                    </span>{" "}
                    from:{" "}
                    <span
                      className={cn(
                        "inline-flex px-2 py-[0.25] rounded-md text-sm ring-1 ring-current/30 mx-1",
                      )}
                    >
                      {sortOrder === "desc"
                        ? "recents first"
                        : "earliest first"}
                    </span>
                  </span>
                )}
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>
        {isPending ? (
          <Spinner />
        ) : (
          <Stack gap={20} orientation="V" md={{ orientation: "H", gap: "md" }}>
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
