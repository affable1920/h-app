import { forwardRef, useRef, useState, type KeyboardEvent } from "react";
import { ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Button from "../lib/button/Button";
import { cn } from "@/utils/utils";

type OptionValue = string | number;

type Option<T extends OptionValue> = {
  value: T;
  label: string;
  disabled?: boolean;
};

export interface SingleSelectProps<T extends OptionValue> {
  label: string;
  options: Array<Option<T>>;
  selected: T | null;
  onValueChange: (next: T | null) => void;
  clearable?: boolean;
}

export const Select = forwardRef<
  HTMLUListElement,
  SingleSelectProps<OptionValue>
>(function ({ label, options = [], onValueChange, selected }, ref) {
  const selectedOption = options.find((o) => o.value === selected);

  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  function escape(ev: KeyboardEvent) {
    if (ev.key.toLowerCase() == "escape") {
      if (!open) {
        return;
      }

      ev.preventDefault();
      ev.stopPropagation();

      triggerRef.current?.focus();
      setOpen(false);
    }
  }

  return (
    <div onKeyDown={escape}>
      <motion.div
        initial={false}
        animate={{ height: selectedOption ? "auto" : 0 }}
        className="relative overflow-hidden"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {!!selectedOption && (
            <motion.span
              className="inline-flex pb-2"
              key={String(selectedOption.value)}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
            >
              <button
                aria-label={`remove ${selectedOption?.label} from the ${label}.`}
                onClick={function () {
                  onValueChange(null);
                  triggerRef.current?.focus();
                }}
                className={cn(
                  "appearance-none cursor-pointer",
                  `bg-white px-2.5 py-1.5 rounded-md text-xs text-black font-semibold`,
                )}
              >
                {selectedOption?.label}
              </button>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              height: 0,
            }}
            animate={{
              height: "auto",
              transition: {
                type: "spring",
                bounce: 0,
                duration: 0.3,
              },
            }}
            exit={{
              height: 0,
              transition: {
                duration: 0.2,
                ease: "easeIn",
              },
            }}
            key="select-dropdown"
            className="overflow-hidden origin-top"
          >
            <ul
              ref={ref}
              className="appearance-none max-h-50 overflow-y-scroll rounded-lg divide-y-2 
              divide-border-strong my-2 overflow-x-hidden"
              style={{
                scrollbarWidth: "none",
                border: "2px solid var(--color-border-strong)",
              }}
            >
              {options.map(function (opt) {
                return (
                  <li
                    key={opt.value}
                    aria-disabled={opt.disabled}
                    className="appearance-none"
                  >
                    <button
                      disabled={opt.disabled}
                      type="button"
                      onClick={function () {
                        onValueChange(opt.value);
                        triggerRef.current?.focus();
                      }}
                      className={`appearance-none hover:bg-layout-raised p-3 py-2.5
                                   transition-colors capitalize cursor-pointer font-semibold 
                                   italic tracking-wide text-base w-full text-left`}
                    >
                      {opt.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        ref={triggerRef}
        onClick={function () {
          setOpen((p) => !p);
        }}
        className="w-full"
        type="button"
        border={false}
        color="brand"
        aria-expanded={open}
        endIcon={
          <motion.i animate={{ rotate: open ? -90 : 0 }}>
            <ChevronRight size={10} strokeWidth={5} />
          </motion.i>
        }
      >
        {label}
      </Button>
    </div>
  );
});
