import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
  liftPx?: number;
}

/**
 * Refined luxury hover container: replaces dizzy card tilting/glare with a
 * calm architectural lift, smooth easing, and crisp shadow elevation.
 */
export function Tilt3DCard({
  children,
  className = '',
  liftPx = 4,
}: Tilt3DCardProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced || liftPx <= 0) {
    return <div className={`relative h-full ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      whileHover={{ y: -liftPx }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={`relative h-full will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
