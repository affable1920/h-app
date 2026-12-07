import { useState, type ReactElement } from "react";
import { motion } from "motion/react";
import { FlipVertical } from "lucide-react";
import { cn } from "@/utils/utils";

interface CardProps<T> {
  entity: T;
  CardBack?: ReactElement;
  CardFront: ReactElement;
  className?: string;
}

const CardFlippable = <T,>({
  CardFront,
  CardBack,
  className,
}: CardProps<T>) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.article
      className={cn(
        `rounded-xl p-4 pb-3 font-semibold shadow-md bg-layout/60 shadow-black/50 border 
          border-border-strong h-full relative [perspective:1000px]`,
        className,
      )}
      animate={{
        rotateY: isFlipped ? 180 : 0,
        transition: { duration: 0.25 },
      }}
      style={{
        transformStyle: "preserve-3d",
      }}
    >
      {/* Card front */}
      <motion.article
        inert={isFlipped}
        style={{ backfaceVisibility: "hidden" }}
        animate={{
          scale: isFlipped ? 0 : 1,
          x: isFlipped ? "100px" : 0,
          y: isFlipped ? "-100px" : 0,
          opacity: isFlipped ? 0 : 1,
        }}
        transition={{ duration: 0.25 }}
      >
        {CardFront}
      </motion.article>

      {/* Card back */}
      <motion.article
        style={{ backfaceVisibility: "hidden" }}
        initial={false}
        inert={!isFlipped}
        className="rotate-y-180 absolute inset-0 p-4"
      >
        {CardBack}
      </motion.article>

      <motion.button
        onClick={function () {
          setIsFlipped((p) => !p);
        }}
        aria-label="button-flip"
        style={{
          scale: 0.8,
          opacity: 0.8,
        }}
        whileHover={{ scale: 0.9, opacity: 1 }}
        whileTap={{
          scale: 0.7,
        }}
        className={`cursor-pointer absolute top-3/5 ${
          isFlipped
            ? "left-full -translate-x-1/2"
            : "right-full translate-x-1/2"
        } `}
      >
        <FlipVertical size={14} />
      </motion.button>
    </motion.article>
  );
};

export default CardFlippable;
