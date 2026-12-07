import { motion } from "motion/react";

function Overlay({
  viewOverlay,
  children,
}: {
  viewOverlay: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{
        backgroundColor: "rgba(0, 0, 0, 0)",
      }}
      animate={{
        backgroundColor: viewOverlay
          ? "rgba(0, 0, 0, 0.4)"
          : "rgba(0, 0, 0, 0)",
      }}
      exit={{
        backgroundColor: "rgba(0, 0, 0, 0)",
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        transition: "none",
      }}
    >
      {children}
    </motion.div>
  );
}

export default Overlay;
