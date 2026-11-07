"use client";

import { MotionConfig } from "framer-motion";

/**
 * Makes every Framer Motion animation in the app honour the OS
 * "reduce motion" setting.
 *
 * `reducedMotion="user"` disables transform and layout animations while
 * keeping opacity ones, so content still appears rather than vanishing. The
 * CSS block in globals.css only reaches CSS animations and transitions —
 * Framer drives its animations from JavaScript, so it needs this.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
