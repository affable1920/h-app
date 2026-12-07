import { ChevronRight, MousePointer, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  forwardRef,
  useRef,
  useState,
  type ForwardedRef,
  type KeyboardEvent,
} from "react";
import Button from "../lib/button/Button";
import { Stack } from "./Stack";
import Badge from "./Badge";

type Option<T extends string | number> = {
  value: T;
  label: string;
  disabled?: boolean;
};

interface MultiSelectProps<T extends string | number> {
  label: string;
  options: Array<Option<T>>;
  selected: Array<T>; // only the values
  onValueChange: (next: Array<T>) => void;
  showSelectAll?: boolean;
  clearable?: boolean;
}

function MultiSelectInner<T extends string | number>(
  {
    label,
    clearable = true,
    options = [],
    onValueChange,
    selected = [],
    showSelectAll = false,
  }: MultiSelectProps<T>,
  ref: ForwardedRef<HTMLUListElement>,
) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function getDisplayLabel(option: T) {
    return options.find((o) => o.value === option)?.label;
  }

  function escape(ev: KeyboardEvent) {
    if (!isOpen) {
      return;
    }

    if (ev.key.toLowerCase() === "escape") {
      ev.preventDefault();
      ev.stopPropagation();

      setIsOpen(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <div onKeyDown={escape}>
      {selected.length > 0 && (
        <Stack className="px-1" justify="between" align="start">
          <Stack
            align="center"
            className="min-w-0 grow"
            style={{ flexWrap: "wrap" }}
          >
            {selected.map(function (sel) {
              const displayLabel = getDisplayLabel(sel);

              return (
                <Badge
                  onClick={function () {
                    onValueChange(selected.filter((s) => s !== sel));
                  }}
                  selected={true}
                  as="button"
                  key={sel}
                  aria-label={`Remove ${displayLabel} from ${label}`}
                >
                  {displayLabel}
                </Badge>
              );
            })}
          </Stack>

          {clearable && (
            <Button
              className="shrink-0"
              onClick={function () {
                onValueChange([]);
              }}
              data-tooltip="unselect all"
              aria-label={`clear all ${label}`}
              variant="icon"
              color="secondary"
              size="xs"
              bg={true}
            >
              <X />
            </Button>
          )}
        </Stack>
      )}
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            layout="position"
            initial={{
              height: 0,
            }}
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
                duration: 0.2,
                ease: "easeIn",
              },
            }}
            key="dropdown"
            className="overflow-hidden origin-top"
          >
            <ul
              ref={ref}
              className="appearance-none max-h-50 overflow-y-scroll rounded-lg divide-y-2 
              divide-border-strong overflow-x-hidden my-2"
              style={{
                scrollbarWidth: "none",
                border: "2px solid var(--color-border-strong)",
              }}
            >
              {options.map(function (opt) {
                return (
                  <li aria-disabled={opt.disabled} key={opt.value}>
                    <button
                      disabled={opt.disabled}
                      type="button"
                      onClick={function () {
                        onValueChange(
                          selected.includes(opt.value)
                            ? selected.filter((s) => s !== opt.value)
                            : [...selected, opt.value],
                        );
                      }}
                      className={`appearance-none hover:bg-layout-raised p-3 py-2.5
                                   transition-colors capitalize cursor-pointer font-semibold italic
                                   tracking-wide text-base w-full text-left`}
                    >
                      {opt.label}
                    </button>
                  </li>
                );
              })}
            </ul>

            {showSelectAll && (
              <div className="flex justify-end">
                <Button
                  onClick={function () {
                    onValueChange([...options.map((o) => o.value)]);
                  }}
                  color="indicator"
                  size="xs"
                  endIcon={<MousePointer strokeWidth={3} size={10} />}
                  className="bg-indicator"
                >
                  All
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        ref={triggerRef}
        color="brand"
        className="w-full"
        border={false}
        aria-expanded={isOpen}
        onClick={function () {
          setIsOpen((p) => !p);
        }}
      >
        {label}
        <motion.i animate={{ rotate: isOpen ? -90 : 0 }}>
          <ChevronRight size={10} strokeWidth={5} />
        </motion.i>
      </Button>
    </div>
  );
}

export const MultiSelect = forwardRef(MultiSelectInner) as <
  T extends string | number,
>(
  props: MultiSelectProps<T> & { ref?: ForwardedRef<HTMLUListElement> },
) => ReturnType<typeof MultiSelectInner>;
