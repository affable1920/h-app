import { motion } from "motion/react";
import Button from "./Button";
import { cn } from "@/utils/utils";
import { ArrowUpAZ, ArrowDownAZ, X } from "lucide-react";
import { getClassConfig } from "./styles";
import type { ReactNode } from "react";

type SortOrder = "asc" | "desc";

export function SortPopover({
  columns,
  sortColumn,
  sortOrder,
  setSortColumn,
  setSortOrder,
  reset,
}: {
  columns: Array<{ label: string; icon?: ReactNode }>;
  sortColumn: string | null;
  sortOrder: SortOrder | null;
  setSortColumn: (col: string) => void;
  setSortOrder: (order: SortOrder) => void;
  reset: () => void;
}) {
  return (
    <motion.div
      initial={{ scale: 0.96, opacity: 0, x: -6 }}
      animate={{
        scale: 1,
        opacity: 1,
        x: 0,
        transition: {
          type: "spring",
          duration: 0.23,
          bounce: 0,
          opacity: {
            duration: 0.1,
            ease: "easeOut",
          },
        },
      }}
      exit={{
        scale: 0.98,
        opacity: 0,
        transition: { duration: 0.1, ease: "easeIn" },
      }}
      className="absolute left-10 top-0 z-10 mt-2 origin-top-left"
    >
      <div
        className="p-2 bg-layout rounded-lg shadow-lg shadow-black/30 border 
        border-border-vivid text-sm space-y-3"
      >
        <motion.div
          className={cn(
            "flex items-center border-b border-b-border-vivid p-2 mb-4",
            sortColumn ? "justify-between" : "justify-center",
          )}
        >
          {sortOrder === "asc" ? (
            <motion.button
              className={cn(getClassConfig({ variant: "icon", size: "xs" }))}
              data-tooltip="sort descending"
              disabled={!sortColumn}
              onClick={function () {
                setSortOrder("desc");
              }}
            >
              DESC <ArrowUpAZ />
            </motion.button>
          ) : (
            <motion.button
              className={cn(getClassConfig({ variant: "icon", size: "xs" }))}
              disabled={!sortColumn}
              onClick={function () {
                setSortOrder("asc");
              }}
              data-tooltip="sort ascending"
            >
              ASC <ArrowDownAZ />
            </motion.button>
          )}
          {sortColumn && (
            <div className="flex justify-center">
              <Button
                variant="icon"
                size="xs"
                color="secondary"
                data-tooltip="clear sort"
                aria-label="clear sort filters"
                onClick={reset}
              >
                <X />
              </Button>
            </div>
          )}
        </motion.div>
        <div className="space-y-2">
          {columns.map(function ({ label, icon: Icon }) {
            return (
              <article
                key={label}
                className="flex items-center justify-between"
              >
                <button
                  className="appearance-none leading-tight capitalize whitespace-nowrap flex 
                  items-center gap-2 w-full p-2 justify-between cursor-pointer 
                  hover:bg-layout-raised rounded-lg transition-colors duration-200 
                  flex-1 min-w-0"
                  onClick={function () {
                    setSortColumn(label);
                  }}
                >
                  <span className="inline-flex items-center gap-2 shrink-0">
                    {Icon}
                    {label}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
