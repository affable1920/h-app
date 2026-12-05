import type { DraftedSummary } from "@/lib/summarizing";
import { cn } from "@/utils/utils";
import { AnimatePresence, motion, stagger } from "motion/react";

export function ViewSummary({
  showSummary,
  summaries,
}: {
  showSummary: boolean;
  summaries: Array<DraftedSummary>;
}) {
  return (
    <AnimatePresence mode="wait">
      {showSummary && (
        <motion.section
          initial={{ height: 0, marginBlock: 0 }}
          animate={{
            height: "auto",
            marginBlock: "28px",
            transition: {
              ease: "easeOut",
              duration: 0.2,
              when: "beforeChildren",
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
            layout
            className="italic flex flex-wrap gap-4 gap-y-3 justify-end"
            initial={{ y: "20px" }}
            animate={{
              y: 0,
              transition: {
                delayChildren: stagger(0.1, { startDelay: 0.05, from: "last" }),
              },
            }}
            exit={{
              y: "13px",
              transition: {
                duration: 0.1,
                ease: "easeIn",
              },
            }}
            transition={{
              ease: "easeOut",
              duration: 0.2,
            }}
          >
            {summaries.map(function (summary) {
              return (
                <motion.div
                  initial={{ x: "15px" }}
                  animate={{
                    x: 0,
                    transition: {
                      ease: "easeIn",
                      duration: 0.1,
                    },
                  }}
                  exit={{
                    x: 0,
                    transition: {
                      duration: 0.075,
                    },
                  }}
                  key={summary.key}
                  className={cn("flex gap-2 items-center whitespace-nowrap")}
                >
                  <span className={"inline-flex capitalize"}>
                    {summary.key}:{" "}
                  </span>
                  <span
                    className={cn(
                      `px-2 py-[0.25] rounded-md text-sm ring-1 inline-flex ring-current/40 mx-1 
                  gap-1 items-center min-w-0 shrink-0`,
                    )}
                  >
                    {summary.value as string}
                    {summary.unit}
                  </span>
                </motion.div>
              );
            })}
          </motion.article>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
