import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

type Props = {
  onComplete: () => void;
};

const STATUS_MESSAGES = [
  "INITIALIZING DIGITAL CORE",
  "ESTABLISHING CONNECTION",
  "LOADING VISUAL EXPERIENCE",
  "SYNCHRONIZING COMPONENTS",
  "PREPARING YOUR UNIVERSE",
];

export default function Preloader({ onComplete }: Props) {
  const [progress, setProgress] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);

  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const duration = 2800;
    const startTime = performance.now();

    let animationFrame = 0;
    let completionTimer: ReturnType<typeof setTimeout>;

    const updateProgress = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const linearProgress = Math.min(elapsed / duration, 1);

      // Smooth ease-out progress.
      const easedProgress =
        1 - Math.pow(1 - linearProgress, 2.5);

      const percentage = Math.min(
        100,
        Math.floor(easedProgress * 100)
      );

      setProgress(percentage);

      const nextStatus = Math.min(
        STATUS_MESSAGES.length - 1,
        Math.floor(
          (percentage / 100) * STATUS_MESSAGES.length
        )
      );

      setStatusIndex(nextStatus);

      if (linearProgress < 1) {
        animationFrame = requestAnimationFrame(updateProgress);
      } else {
        setProgress(100);
        completionTimer = setTimeout(onComplete, 650);
      }
    };

    animationFrame = requestAnimationFrame(updateProgress);

    return () => {
      cancelAnimationFrame(animationFrame);
      clearTimeout(completionTimer);
    };
  }, [onComplete]);

  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.8, ease: "easeOut" as const };

  return (
    <AnimatePresence>
      <motion.div
        className="preloader"
        role="status"
        aria-label={`Loading ARCHITVERSE, ${progress}% complete`}
        initial={{ opacity: 1 }}
        exit={{
          opacity: 0,
          scale: shouldReduceMotion ? 1 : 1.04,
          filter: "blur(12px)",
          transition: {
            duration: shouldReduceMotion ? 0 : 0.75,
            ease: "easeInOut",
          },
        }}
      >
        {/* Background elements */}
        <div className="preloader-grid" />

        <div className="preloader-ambient preloader-ambient-one" />
        <div className="preloader-ambient preloader-ambient-two" />

        <div className="preloader-noise" />

        {/* Decorative particles */}
        <div className="preloader-particles" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, index) => (
            <motion.span
              key={index}
              className="preloader-particle"
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: [0, -25, 0],
                      opacity: [0.15, 0.8, 0.15],
                      scale: [0.7, 1.2, 0.7],
                    }
              }
              transition={{
                duration: 3 + (index % 4),
                repeat: Infinity,
                delay: index * 0.25,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        <motion.div
          className="preloader-content"
          initial={{ opacity: 0, y: 35, filter: "blur(10px)" }}
          animate={{
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
          }}
          transition={transition}
        >
          {/* Brand emblem */}
          <div className="preloader-emblem-wrapper">
            <motion.div
              className="preloader-orbit preloader-orbit-one"
              animate={
                shouldReduceMotion
                  ? undefined
                  : { rotate: 360 }
              }
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span className="preloader-orbit-dot" />
            </motion.div>

            <motion.div
              className="preloader-orbit preloader-orbit-two"
              animate={
                shouldReduceMotion
                  ? undefined
                  : { rotate: -360 }
              }
              transition={{
                duration: 18,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span className="preloader-orbit-dot secondary" />
            </motion.div>

            <motion.div
              className="preloader-symbol"
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      rotateY: [0, 180, 360],
                      scale: [1, 1.06, 1],
                    }
              }
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <span>AD</span>
            </motion.div>
          </div>

          {/* Brand name */}
          <motion.div
            className="preloader-brand"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.9 }}
          >
            <motion.h1
              initial={{ letterSpacing: "15px", opacity: 0 }}
              animate={{
                letterSpacing: "5px",
                opacity: 1,
              }}
              transition={{
                delay: 0.45,
                duration: 1.1,
                ease: "easeOut",
              }}
            >
              ARCHIT<span>VERSE</span>
            </motion.h1>

            <motion.div
              className="preloader-brand-line"
              initial={{ width: 0 }}
              animate={{ width: "65%" }}
              transition={{
                delay: 1,
                duration: 1,
                ease: "easeInOut",
              }}
            />
          </motion.div>

          <motion.p
            className="preloader-subtitle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            ENTERING MY DIGITAL UNIVERSE
          </motion.p>

          {/* Loading progress */}
          <div className="preloader-progress-wrapper">
            <div className="preloader-progress">
              <motion.div
                className="preloader-progress-fill"
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{
                  duration: 0.15,
                  ease: "easeOut",
                }}
              />

              <motion.div
                className="preloader-progress-glow"
                animate={{ left: `${progress}%` }}
                transition={{ duration: 0.15 }}
              />
            </div>

            <div className="preloader-status">
              <AnimatePresence mode="wait">
                <motion.span
                  key={statusIndex}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  {STATUS_MESSAGES[statusIndex]}
                </motion.span>
              </AnimatePresence>

              <motion.span
                key={progress}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
              >
                {progress.toString().padStart(2, "0")}%
              </motion.span>
            </div>
          </div>

          {/* Loading indicator */}
          <div className="preloader-loading-dots">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        opacity: [0.25, 1, 0.25],
                        scale: [0.8, 1.2, 0.8],
                      }
                }
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: dot * 0.2,
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          className="preloader-bottom"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          <span>CREATED BY ARCHIT DEEP</span>

          <span className="preloader-footer-center">
            DESIGNED TO EXPLORE
          </span>

          <span>EST. 2026</span>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}