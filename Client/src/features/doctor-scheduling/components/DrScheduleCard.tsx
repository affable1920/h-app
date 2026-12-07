import { Link } from "react-router-dom";
import { ArrowUpRight, SquareChevronRight, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useDeleteSchedule,
  useSetScheduleActivation,
} from "@/features/doctor-scheduling/api/mutations";
import type { APIError } from "@/types/http";
import { type DoctorHttpMinimal } from "@/types/doctors";
import useModalStore from "@/stores/modal-store";
import type { DoctorScheduleResponse } from "@/types/schedules";
import { fromISO } from "@/domain/scheduling/utils";

import { Stack } from "@components/ui/Stack";
import Button from "@/components/lib/button/Button";
import { Switch } from "@components/ui/Switch";
import Badge from "@components/ui/Badge";
import Card from "@components/ui/Card";
import { cn, createSequences } from "@/utils/utils";
import { statusPresentation } from "@/utils/constants";
import { shortWeekday } from "../api/occurrences";

export function DrScheduleCard({
  doctor,
  schedule,
}: {
  doctor: DoctorHttpMinimal;
  schedule: DoctorScheduleResponse;
}) {
  const openModal = useModalStore((s) => s.openModal);

  const [showOptions, setShowOptions] = useState(false);

  const { mutateAsync: removeSchedule } = useDeleteSchedule();
  const { mutateAsync: updateSchedule } = useSetScheduleActivation();

  const st = fromISO(schedule.startTime).toFormat("HH:mm");
  const et = fromISO(schedule.endTime).toFormat("HH:mm");

  const recurrence = schedule.recurrence;

  async function handleDelete() {
    try {
      await new Promise<void>(function (resolve, reject) {
        openModal("confirmation-modal", {
          tagline: (
            <>
              Are you sure you want to delete your schedule ? <br />
              <span className="inline-flex m-0 text-red-800 mt-1">
                This step cannot be undone
              </span>
            </>
          ),
          onResolve: function () {
            resolve();
          },
          onReject() {
            reject();
          },
        });
      });
    } catch {
      return;
    }

    try {
      await removeSchedule({ id: schedule.id, doctorId: doctor.id });
      toast.info("You schedule was sucessfully deleted.");
    } catch (ex) {
      const error = ex as APIError;
      if (error.code.toLowerCase() === "schedule_has_appointments") {
        if (!schedule.isActive) {
          toast.info(error.message, {
            description() {
              return "Your schedule is already deactivated !";
            },
          });

          return;
        }

        openModal("confirmation-modal", {
          tagline: (
            <>
              <header className="space-y-2 mb-2">
                <h1 className="capitalize bg-red-500 p-2 py-1 rounded-sm text-white font-semibold">
                  {error.code.split("_").join(" ")}!
                </h1>

                <h2>{error.message}</h2>
              </header>
              <p>
                Would you rather like to <em>deactivate</em> your schedule ?
              </p>
            </>
          ),
          onResolve: async function () {
            await updateSchedule({
              doctorId: doctor.id,
              id: schedule.id,
              isActive: false,
            });
          },
          onReject() {
            return;
          },
        });

        return;
      }

      toast.error(error.code, {
        description() {
          return error.message;
        },
      });
    }
  }

  async function handleActivate() {
    const next = schedule.isActive === true ? false : true;

    if (!next) {
      try {
        await new Promise<void>(function (res, rej) {
          openModal("confirmation-modal", {
            tagline: "Are you sure you want to deactivate your schedule ?",
            onResolve() {
              res();
            },
            onReject() {
              rej();
            },
            autoClose: true,
            timeout: 4000,
          });
        });
      } catch {
        return;
      }
    }

    await updateSchedule(
      {
        doctorId: doctor.id,
        id: schedule.id,
        isActive: next,
      },
      {
        onError(error) {
          toast.error(error.code, {
            description() {
              return error.message;
            },
          });
        },
      },
    );
  }

  return (
    <motion.div
      animate={{
        transition: {
          ease: "easeIn",
        },
      }}
      className="flex items-stretch"
    >
      <Card
        className="relative group/schedule self-stretch grow border-border pt-5 
      overflow-visible"
      >
        <div
          className="absolute -top-1.5 left-2 z-10 flex items-start transition-transform 
        duration-200 hover:scale-110 hover:-translate-y-[2px]"
        >
          {/* Folded Corner Triangle (creates the 3D wrap over the top border) */}
          <div
            className="w-0 h-0 border-b-[6px] border-b-indigo-950 border-l-[6px] 
            border-l-transparent"
            aria-hidden="true"
          />
          <Badge
            size="xs"
            as="span"
            className="rounded-tl-none rounded-tr-md rounded-b-md bg-brand-drk text-white 
            px-2 py-0.5 uppercase tracking-widest font-semibold shadow-sm select-none 
            pointer-events-none"
          >
            {recurrence.kind}
          </Badge>
        </div>
        <div>
          <Card.Header>
            <Stack justify="between" align="start">
              <Stack orientation="V" gap={2}>
                <Link to={`/`}>
                  <Card.Title>{schedule.clinic?.name}</Card.Title>
                </Link>

                <Card.Description className="text-sm">
                  {schedule.clinic?.location}
                </Card.Description>
              </Stack>

              <Stack>
                <Badge
                  as="span"
                  size="xs"
                  className={cn(
                    "font-semibold tracking-wide cursor-default",
                    statusPresentation[schedule.isActive ? "active" : "missed"]
                      .classes,
                  )}
                  color={schedule.isActive ? "indicator" : "secondary"}
                >
                  {schedule.isActive ? "Active" : "Paused"}
                </Badge>
              </Stack>
            </Stack>
          </Card.Header>

          <Button
            className="absolute opacity-0 z-999 right-0 top-1/2 group-hover/schedule:opacity-100
          -translate-y-1/2 transition-opacity duration-200 hover:text-text"
            variant="icon"
            size="sm"
            data-tooltip="options"
            aria-label="schedule-options"
            onClick={function () {
              setShowOptions((p) => !p);
            }}
          >
            <SquareChevronRight />
          </Button>
        </div>

        <div className="flex justify-between items-end gap-2">
          <Stack className="[&_span]:text-sm" align="center">
            <span>{st}</span> - <span>{et}</span>
          </Stack>
          <Stack>
            {recurrence.kind === "one-off" ? (
              <Badge as="span" className="font-semibold">
                {recurrence.date}
              </Badge>
            ) : recurrence.kind === "weekly" ? (
              recurrence.weekdays.length === 7 ? (
                <Badge className="font-semibold" as="span">
                  Mon - Sun
                </Badge>
              ) : (
                recurrence.weekdays.map(function (weekday) {
                  return (
                    <Badge as="span" key={weekday} className="font-semibold">
                      {shortWeekday(weekday)}
                    </Badge>
                  );
                })
              )
            ) : (
              createSequences(recurrence.monthDays ?? []).map(
                function (sequence, idx) {
                  return sequence.length >= 4 ? (
                    <Badge
                      className="font-semibold"
                      size="xs"
                      data-tooltip="consecutive"
                      key={idx}
                    >{`${sequence.at(0)} .. ${sequence.at(-1)}`}</Badge>
                  ) : (
                    sequence.map(function (seq) {
                      return (
                        <Badge className="font-semibold" key={seq} size="xs">
                          {seq}
                        </Badge>
                      );
                    })
                  );
                },
              )
            )}
          </Stack>
        </div>
      </Card>

      <AnimatePresence mode="wait">
        {showOptions && (
          <motion.div
            className="flex flex-col bg-layout/20 border border-border-strong rounded-xl p-4 md:p-6
            shadow-md shadow-black/40 justify-between items-center overflow-hidden"
            key="options"
            initial={{ width: 0, x: 20, marginLeft: 0 }}
            animate={{
              width: "auto",
              x: 0,
              marginLeft: 12,
              transition: {
                type: "spring",
                bounce: 0,
                duration: 0.3,
              },
            }}
            exit={{
              width: 0,
              x: 10,
              marginLeft: 0,
              transition: { duration: 0.15, ease: "linear" },
            }}
          >
            <Link to={`${schedule.id}`} state={{ schedule }}>
              <Button
                data-tooltip="Preview"
                aria-label="preview-schedule"
                variant="icon"
              >
                <ArrowUpRight />
              </Button>
            </Link>

            <Button
              onClick={handleDelete}
              data-tooltip="delete"
              aria-label="delete-schedule"
              variant="icon"
            >
              <Trash2 />
            </Button>

            <div data-tooltip={schedule.isActive ? "Pause" : "Resume"}>
              <Switch
                aria-label={`Active status for ${schedule.clinic.name}`}
                id={`schedule-active-${schedule.id}`}
                value={schedule.isActive}
                onToggle={handleActivate}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
