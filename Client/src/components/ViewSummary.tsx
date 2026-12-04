import type { DraftedSummary } from "@/lib/summarizing";
import { cn } from "@/utils/utils";
import { motion } from "motion/react";

type SummaryColor = "dark" | "secondary" | "green" | "blue";

const statusPresentation: Record<
  SummaryColor,
  { label: string; classes: string }
> = {
  blue: {
    label: "Active",
    classes: "border-indicator/25 bg-indicator/10 text-indicator",
  },
  green: {
    label: "Completed",
    classes: "border-emerald-300/25 bg-emerald-300/10 text-emerald-300",
  },
  dark: {
    label: "Cancelled",
    classes: "bg-layout-raised",
  },
  secondary: {
    label: "Missed",
    classes: "border-amber-300/25 bg-amber-300/10 text-amber-300",
  },
};

export function ViewSummary({
  summaries,
}: {
  summaries: Array<DraftedSummary>;
}) {
  return (
    <motion.section
      initial={{ height: 0, marginBlock: 0 }}
      animate={{
        height: "auto",
        marginBlock: "calc(var(--spacing) * 8)",
        transition: {
          ease: "easeOut",
          duration: 0.24,
        },
      }}
      exit={{ height: 0, marginBlock: 0 }}
      transition={{
        ease: "backIn",
      }}
    >
      <motion.article
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="italic flex flex-wrap gap-4 gap-y-3"
      >
        {summaries.map(function (summary) {
          return (
            <div
              key={summary.key}
              className={cn(
                "flex gap-2 items-end flex-1 not-first:justify-end",
              )}
            >
              <span className={"inline-flex capitalize whitespace-nowrap"}>
                {summary.key}:{" "}
              </span>
              <span
                className={cn(
                  `px-2 py-[0.25] rounded-md text-sm ring-1 inline-flex ring-current/30 mx-1 
                  gap-1 items-center min-w-0 shrink-0`,
                  statusPresentation[summary.color].classes,
                )}
              >
                {summary.value as string}
                {summary.unit}
              </span>
            </div>
          );
        })}
      </motion.article>
    </motion.section>
  );
}
