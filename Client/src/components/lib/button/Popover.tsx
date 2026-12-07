import { useState, useRef, useId, useEffect, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import { ArrowUpAZ } from "lucide-react";
import Button from "./Button";

export function Popover({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const timerId = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    },
    [],
  );

  useEffect(
    function () {
      if (!open) {
        return;
      }

      function onPointerDown(ev: PointerEvent) {
        const el = wrapRef.current;

        if (!el?.contains(ev.target as Node)) {
          setOpen(false);
        }
      }

      document.addEventListener("pointerdown", onPointerDown);
      return function () {
        document.removeEventListener("pointerdown", onPointerDown);
      };
    },
    [open],
  );

  return (
    <div
      ref={wrapRef}
      onPointerEnter={function (ev) {
        if (ev.pointerType !== "mouse") {
          return;
        }

        if (timerId.current) {
          clearTimeout(timerId.current);
        }
      }}
      onPointerLeave={function (ev) {
        if (ev.pointerType !== "mouse") {
          return;
        }

        timerId.current = setTimeout(function () {
          setOpen(false);
        }, 250);
      }}
      onKeyDown={function (ev) {
        if (ev.key === "Escape" && open) {
          setOpen(false);
        }
        triggerRef.current?.focus();
      }}
      onBlur={function (ev) {
        if (ev.relatedTarget && !ev.currentTarget.contains(ev.relatedTarget)) {
          setOpen(false);
        }
      }}
      className="relative"
    >
      <Button
        variant="icon"
        bg={true}
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <ArrowUpAZ />
      </Button>
      <AnimatePresence>{open && children}</AnimatePresence>
    </div>
  );
}
