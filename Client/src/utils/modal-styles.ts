import type { Variant } from "motion/react";

export type Position = "top" | "bottom" | "center" | "left" | "search";

const modalProperties: Record<Position, string> = {
  top: `fixed inset-0 w-full h-full max-h-52 border-2 border-border-strong rounded-md`,
  bottom: `fixed bottom-0 min-h-48 left-0 w-full rounded-t-md`,
  center: `fixed left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-full max-w-[400px] 
  lg:max-w-lg border-2 border-border rounded-xl`,
  left: `absolute inset-y-0 left-0 w-72 max-w-[85vw] will-change-transform`,
  search: `fixed inset-x-0 top-[15vh] h-[52vh] max-h-[70vh] w-[calc(100%-2em)] mx-auto rounded-xl 
  max-w-md overflow-hidden origin-top border border-border`,
};

function YModalVariants(pstn: "top" | "bottom"): Record<string, Variant> {
  if (pstn === "bottom") {
    return {
      initial: {
        y: "50%",
        opacity: 0,
      },
      animate: {
        y: 0,
        opacity: 1,
        transition: {
          duration: 0.24,
          ease: "easeOut",
          opacity: { duration: 0.2 },
        },
      },
      exit: {
        y: "25%",
        opacity: 0,
        transition: {
          ease: "easeIn",
          duration: 0.1,
        },
      },
    };
  }

  return {
    initial: {
      y: "-50%",
    },
    animate: {
      y: 0,
      transition: { duration: 0.22, ease: "easeOut" },
    },
    exit: {
      y: "-25%",
      transition: { duration: 0.1, ease: "easeIn" },
    },
  };
}

const modalVariants: Record<Position, Record<string, Variant>> = {
  top: YModalVariants("top"),
  bottom: YModalVariants("bottom"),
  center: {
    initial: {
      opacity: 0,
      scale: 0.98,
      y: -8,
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        duration: 0.25,
        bounce: 0,
        opacity: {
          duration: 0.12,
        },
      },
    },
    exit: {
      y: -4,
      scale: 0.98,
      opacity: 0,
      transition: { duration: 0.1, ease: "easeIn" },
    },
  },
  left: {
    initial: {
      transform: "translateX(-100%)",
    },
    animate: {
      transform: "translateX(0%)",
      transition: {
        duration: 0.25,
        ease: [0.32, 0.72, 0, 1],
      },
    },
    exit: {
      transform: "translateX(-100%)",
      transition: {
        duration: 0.15,
        ease: "easeIn",
      },
    },
  },
  search: {
    initial: {
      opacity: 0,
      scale: 0.98,
      y: -8,
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        duration: 0.25,
        bounce: 0,
        opacity: {
          duration: 0.12,
        },
      },
    },
    exit: {
      opacity: 0,
      scale: 0.98,
      y: -4,
      transition: {
        duration: 0.1,
        ease: "easeIn",
      },
    },
  },
};

export default function getModalConfig(pstn: Position = "center") {
  const baseModal = `bg-layout shadow-xl shadow-black/50 scrollbar-hidden z-1000`;
  const variants = modalVariants[pstn];

  const stylesConfig = [baseModal, modalProperties[pstn]]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    variants,
    stylesConfig,
  };
}
