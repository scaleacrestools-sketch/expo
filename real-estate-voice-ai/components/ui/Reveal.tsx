"use client";
import { motion, useReducedMotion } from "motion/react";
import * as React from "react";

export function Reveal({ children, delay = 0, className = "", y = 16, as = "div" }: { children: React.ReactNode; delay?: number; className?: string; y?: number; as?: "div" | "li" }) {
  const reduce = useReducedMotion();
  const M = as === "li" ? motion.li : motion.div;
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px -8% 0px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}
