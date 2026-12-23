"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useCalm } from "@/lib/hooks";

/** For everything around the bubbles: cards and suggestions slide up a little. */
export function Rise({ as = "div", order = 0, className, children }: { as?: "div" | "li"; order?: number; className?: string; children: ReactNode }) {
  const calm = useCalm();
  const Box = as === "li" ? motion.li : motion.div;
  return (
    <Box className={className} initial={{ opacity: 0, y: calm ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: calm ? 0.15 : 0.34, delay: calm ? 0 : order * 0.06, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </Box>
  );
}
