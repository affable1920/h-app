import DirectoryLayout from "@/components/lib/DirectoryLayout";
import Pagination from "@/components/Pagination";
import { DrScheduleCard } from "@/features/doctor-scheduling/components/DrScheduleCard";
import Button from "@/components/lib/button/Button";
import SearchBar from "@/components/ui/SearchBar";
import Spinner from "@/components/ui/Spinner";
import { Stack } from "@/components/ui/Stack";
import { useGetDoctorSchedules } from "@/features/doctor-scheduling/api/queries";
import useModalStore from "@/stores/modal-store";
import { ArrowUpAZ, Plus, SlidersHorizontal } from "lucide-react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import type { DoctorProfile } from "@/types/doctors";
import {
  countActive,
  readDefaults,
  writeFilter,
} from "@/domain/querying/filtering";

export function DrSchedulesTab() {
  const doctor = useOutletContext<DoctorProfile>();
  const openModal = useModalStore((s) => s.openModal);

  const [searchParams, setSearchParams] = useSearchParams();

  const filters = readDefaults(searchParams, {
    page: true,
    searchQuery: true,
  });

  const activeFilterCount = countActive(searchParams, {});

  const { data: { entities: schedules = [], hasNext } = {}, isPending } =
    useGetDoctorSchedules({ ...filters, pageSize: 4 });

  function handleSearch(sq: string) {
    setSearchParams(writeFilter(searchParams, "searchQuery", sq));
  }

  function handleClearSearch() {
    setSearchParams(writeFilter(searchParams, "searchQuery", null));
  }

  return (
    <DirectoryLayout>
      <DirectoryLayout.Header className="justify-between">
        <Stack align="center">
          <Button disabled={schedules.length === 0} variant="icon" bg={true}>
            <SlidersHorizontal />
          </Button>
          <Button disabled={schedules.length === 0} variant="icon" bg={true}>
            <ArrowUpAZ />
          </Button>
        </Stack>

        <Stack>
          <SearchBar
            id="schedules-search"
            aria-label="search for schedules"
            size="xs"
            value={filters.searchQuery ?? ""}
            onChange={handleSearch}
            clearable={true}
            onClear={handleClearSearch}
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
        {isPending ? (
          <Spinner />
        ) : (
          <Stack gap="sm" orientation="V" md={{ orientation: "H", gap: "md" }}>
            {schedules.length === 0 ? (
              <p className="text-center text-md leading-[1.4] text-text-normal">
                {activeFilterCount > 0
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
          currentPage={filters.page}
          onPageChange={function () {}}
        />
      </DirectoryLayout.Footer>
    </DirectoryLayout>
  );
}
