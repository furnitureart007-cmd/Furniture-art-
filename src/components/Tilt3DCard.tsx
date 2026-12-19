import React, { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
  liftPx?: number;
}

/**
 * Interactive 3D perspective card with spring-smoothed tilt and warm studio glare.
 * Automatically degrades gracefully on touch devices and prefers-reduced-motion.
 */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 8,
  glareOpacity = 0.22,
  liftPx = 6,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24, mass: 0.6 });

  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(255, 245, 224, ${glareOpacity}), transparent 62%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rotateYRaw.set((px - 0.5) * maxTilt * 2);
    rotateXRaw.set((0.5 - py) * maxTilt * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseEnter = () => {
    if (prefersReduced) return;
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  return (
    <div className="perspective-1200 h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        animate={
          prefersReduced
            ? undefined
            : {
                y: hovered ? -liftPx : 0,
              }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className={`relative h-full will-change-transform ${className}`}
      >
        {children}

        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            style={{
              background: glareBg,
              opacity: hovered ? 1 : 0,
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
