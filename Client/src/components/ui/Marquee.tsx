import { cn } from "@/utils/utils";

const items = [
  "🫀 Cardiology",
  "🧠 Neurology",
  "🦴 Orthopedics",
  "👁️ Ophthalmology",
  "🧒 Pediatrics",
  "🦷 Dentistry",
  "🫁 Pulmonology",
  "🩻 Radiology",
  "💊 Psychiatry",
];

interface MarqueeProps {
  direction?: "rtl" | "ltr";
  speed?: number;
}

export function Marquee({ direction = "rtl", speed = 25 }: MarqueeProps) {
  const doubled = [...items, ...items];

  return (
    <div className="group overflow-hidden relative w-full select-none">
      {/* Fade edges */}
      <div
        className="absolute left-0 top-0 h-full w-8 z-10"
        style={{
          background:
            "linear-gradient(to right, var(--color-background), transparent)",
        }}
      />
      <div
        className="absolute right-0 top-0 h-full w-8 z-10"
        style={{
          background:
            "linear-gradient(to left, var(--color-background), transparent)",
        }}
      />

      <div
        className={cn(
          "flex w-max animate-marquee group-hover:[animation-play-state:paused]",
          "motion-reduce:animation-none",
          direction === "ltr" && ["animation-direction:reverse"],
        )}
        style={{ animationDuration: `${speed}s` }}
      >
        {doubled.map((item, i) => (
          <div
            key={i}
            className="mr-4 px-5 py-2 rounded-full bg-layout-50 text-text text-sm font-medium 
            whitespace-nowrap shadow-sm"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
