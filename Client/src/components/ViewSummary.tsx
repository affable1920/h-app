import type { DraftedSummary, SummaryColor } from "@/lib/summarizing";
import { cn } from "@/utils/utils";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

const summaryPresentation: Record<SummaryColor, string> = {
  blue: "ring-current/50 bg-indicator/10 text-indicator",
  green: "ring-current/50 bg-emerald-300/10 text-emerald-300",
  dark: "ring-current/50 bg-layout-raised",
  secondary: "ring-current/50 bg-amber-300/10 text-amber-300",
};

// Springs for movement/size, short tweens for opacity
const smooth = { type: "spring", duration: 0.35, bounce: 0 } as const;
const snappy = { type: "spring", duration: 0.3, bounce: 0.2 } as const;
const fade = { duration: 0.15, ease: "easeOut" } as const;

export function ViewSummary({
  showSummary,
  summaries,
}: {
  showSummary: boolean;
  summaries: Array<DraftedSummary>;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showSummary && (
          <motion.section
            key="view-summary"
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0, marginBlock: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              marginBlock: 28,
              transition: {
                height: smooth,
                marginBlock: smooth,
                opacity: fade,
              },
            }}
            exit={{
              height: 0,
              opacity: 0,
              marginBlock: 0,
              transition: {
                height: smooth,
                marginBlock: smooth,
                opacity: { duration: 0.1 },
              },
            }}
          >
            <article
              aria-live="polite"
              aria-atomic="true"
              className="relative p-1 italic flex flex-wrap gap-4 gap-y-3 justify-end"
              // popLayout positions the exiting element absolutely, so its parent must
              // be positioned. That is why the article has relative.
            >
              <AnimatePresence mode="popLayout">
                {summaries.map((summary, i) => (
                  <motion.div
                    key={summary.key}
                    layout="position"
                    className="flex gap-2 items-center whitespace-nowrap"
                    initial={{ opacity: 0, scale: 0.92, y: 6 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: { ...snappy, opacity: fade, delay: i * 0.04 },
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.92,
                      transition: { duration: 0.12 },
                    }}
                    transition={{ layout: smooth }}
                  >
                    <span className="inline-flex capitalize">
                      {summary.key}:{" "}
                    </span>

                    {/* pill resizes smoothly when the value changes */}
                    <motion.span
                      layout
                      style={{ borderRadius: 6 }}
                      transition={{ layout: smooth }}
                      className={cn(
                        "relative overflow-hidden px-2 py-0.5 text-sm ring-1 inline-flex mx-1 items-center min-w-0 shrink-0 font-semibold",
                        summaryPresentation[summary.color],
                      )}
                    >
                      {/* value rolls up/out when it changes */}
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={String(summary.value)}
                          className="inline-flex items-center gap-1"
                          initial={{ y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -10, opacity: 0 }}
                          transition={snappy}
                        >
                          {summary.value as string}
                          {summary.unit}
                        </motion.span>
                      </AnimatePresence>
                    </motion.span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </article>
          </motion.section>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
