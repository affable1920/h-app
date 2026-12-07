import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { DateTime } from "luxon";
import { ArrowRight, ChevronRight, MapPinCheckInside } from "lucide-react";

import Badge from "@components/ui/Badge";
import Button from "@/components/lib/button/Button";

import useModalStore from "@/stores/modal-store";
import {
  ClinicViewVariants,
  STAGGERED_CHILDREN,
  STAGGERED_PARENT,
} from "@/utils/motion-variants";

import type { Schedule, Slot } from "@/types/schedules";
import type { DoctorHttpMinimal } from "@/types/doctors";

import { areEqual, fromISO } from "@/domain/scheduling/utils";

type ScheduleProps = {
  schedule: Schedule;
  doctor: DoctorHttpMinimal;
  selectedDate: DateTime | null;
};

export function AvailabilityScheduleGroup({
  schedule,
  doctor,
  selectedDate,
}: ScheduleProps) {
  const openModal = useModalStore((s) => s.openModal);
  const { recurrence, slots = [], clinic } = schedule;

  const [isExpanded, setIsExpanded] = useState(false);
  const [scheduleState, setScheduleState] = useState<{ slot: Slot | null }>({
    slot: null,
  });

  const slotsForSelectedDate = useMemo(
    function () {
      if (selectedDate === null) {
        return [];
      }

      return slots.filter(function (slot) {
        return areEqual(fromISO(slot.slotDatetime), selectedDate);
      });
    },
    [selectedDate, slots],
  );

  const dateKey = selectedDate?.toISO() ?? null;
  const [prevDateKey, setPrevDateKey] = useState(dateKey);

  if (prevDateKey !== dateKey) {
    setPrevDateKey(dateKey);
    setScheduleState({ slot: null });
    setIsExpanded(selectedDate !== null && slotsForSelectedDate.length > 0);
  }

  const panelId = `schedule-slots-${schedule.id}`;

  return (
    <motion.article
      key={schedule.id}
      className="bg-layout"
      variants={ClinicViewVariants.articleVariants}
    >
      <header className="space-y-0.5 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-text-normal capitalize ">
            <h2 className="min-w-0 flex-1">{clinic?.name}</h2>
            <Badge
              as="span"
              size="xs"
              className="shadow-sm px-2 font-semibold text-text-secondary"
            >
              {recurrence.kind}
            </Badge>
          </div>

          <motion.button
            className="shrink-0 cursor-pointer"
            initial={false}
            animate={{
              rotate: isExpanded ? 90 : 0,
            }}
            type="button"
            onClick={function () {
              setIsExpanded((p) => !p);
            }}
            aria-controls={panelId}
            aria-label={
              clinic.name
                ? `Available slots at ${clinic.name}`
                : `Available slots`
            }
            aria-expanded={isExpanded}
          >
            <ArrowRight size={12} />
          </motion.button>
        </div>

        <div className="flex items-center gap-1 text-text-secondary">
          <p className="text-sm">{clinic?.location}</p>
          <MapPinCheckInside size={8} strokeWidth={3} />
        </div>
      </header>
      <AnimatePresence mode="wait">
        {isExpanded && (
          <motion.div
            key={clinic.id}
            id={panelId}
            className="flex flex-col"
            initial={{ height: 0 }}
            animate={{
              height: "auto",
              transition: {
                bounce: 0,
                type: "spring",
                duration: 0.3,
              },
            }}
            exit={{
              height: 0,
              transition: {
                duration: 0.24,
                ease: "easeIn",
              },
            }}
          >
            {/* keep all 3 branches of out ternary operator below at the same position.
            This was they are all treated as the same child/component instance, with only
            props and children swapped between them 
            */}
            {!selectedDate ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center font-semibold"
              >
                Select an available date to view slots open for booking ..
              </motion.div>
            ) : slotsForSelectedDate.length === 0 ? (
              <motion.div
                className="text-center font-semibold"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                The schedule has no available slots on the selected date ..
              </motion.div>
            ) : (
              <motion.div
                variants={STAGGERED_PARENT}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-wrap gap-3 my-4 items-center justify-center"
              >
                {[...slotsForSelectedDate]
                  .sort(function (first, second) {
                    return Number(first.isBooked) - Number(second.isBooked);
                  })
                  .map(function (slot) {
                    const slotTime = fromISO(slot.slotDatetime).toFormat(
                      "HH:mm",
                    );
                    const isSelected = slot.id === scheduleState.slot?.id;

                    return (
                      <motion.span
                        className="flex-1"
                        key={slot.id}
                        variants={STAGGERED_CHILDREN}
                      >
                        <Badge
                          onClick={function () {
                            setScheduleState({ slot });
                          }}
                          as="button"
                          disabled={slot.isBooked}
                          className="p-2 px-3 w-full"
                          selected={isSelected}
                          aria-pressed={isSelected}
                          aria-label={`${slotTime} appointment slot ${slot.isBooked ? "booked" : ""}`}
                        >
                          {slotTime}
                        </Badge>
                      </motion.span>
                    );
                  })}
              </motion.div>
            )}
            <AnimatePresence>
              {scheduleState.slot &&
                new Set(slotsForSelectedDate.map((slot) => slot.id)).has(
                  scheduleState.slot.id,
                ) && (
                  <motion.div
                    key="button-confirm"
                    initial={{ height: 0 }}
                    animate={{
                      height: "auto",
                    }}
                    className="flex self-end justify-end overflow-hidden"
                    exit={{ height: 0, transition: { when: "afterChildren" } }}
                  >
                    <motion.span
                      style={{ zIndex: 0 }}
                      initial={{ opacity: 0, x: "30px" }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        transition: { ease: "easeOut", duration: 0.2 },
                      }}
                      exit={{
                        opacity: 0,
                        x: "20px",
                        transition: { ease: "linear", duration: 0.1 },
                      }}
                    >
                      <Button
                        color="white"
                        size="xs"
                        onClick={function () {
                          openModal("booking-gate", {
                            doctor: doctor,
                            clinic: clinic!,
                            slot: scheduleState.slot!,
                            onSuccess() {
                              setScheduleState({ slot: null });
                            },
                          });
                        }}
                        endIcon={<ChevronRight strokeWidth={4} />}
                      >
                        book slot
                      </Button>
                    </motion.span>
                  </motion.div>
                )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
