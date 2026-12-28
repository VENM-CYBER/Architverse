import { motion, useReducedMotion } from "framer-motion";

interface AIAvatarProps {
  size?: "small" | "medium" | "large";
  isThinking?: boolean;
}

const AIAvatar = ({
  size = "medium",
  isThinking = false,
}: AIAvatarProps) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={`archit-ai-avatar archit-ai-avatar-${size} ${
        isThinking ? "is-thinking" : ""
      }`}
      animate={
        shouldReduceMotion
          ? { scale: 1 }
          : {
              scale: isThinking
                ? [1, 1.055, 1]
                : [1, 1.02, 1],
            }
      }
      transition={{
        duration: isThinking ? 1.4 : 3.5,
        repeat: shouldReduceMotion ? 0 : Infinity,
        ease: "easeInOut",
      }}
      role="img"
      aria-label={
        isThinking
          ? "AERIX is thinking"
          : "AERIX AI assistant"
    }
    aria-live="polite"
  >
      {/* ROTATING OUTER RING */}

      <motion.div
        className="archit-ai-avatar-ring"
        animate={
          shouldReduceMotion
            ? { rotate: 0 }
            : { rotate: 360 }
        }
        transition={{
          duration: 14,
          repeat: shouldReduceMotion ? 0 : Infinity,
          ease: "linear",
        }}
      />

      {/* AMBIENT GLOW */}

      <motion.div
        className="archit-ai-avatar-glow"
        animate={
          shouldReduceMotion
            ? { opacity: isThinking ? 0.85 : 0.55 }
            : {
                opacity: isThinking
                  ? [0.55, 1, 0.55]
                  : [0.35, 0.65, 0.35],
              }
        }
        transition={{
          duration: 2.4,
          repeat: shouldReduceMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
      />

      {/* AERIX CUSTOM LOGO */}

      <div className="archit-ai-avatar-core">

        <motion.img
          src="/aerix-avatar.webp"
          alt=""
          className="archit-ai-avatar-logo"
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : {
                  filter: isThinking
                    ? [
                        "brightness(1)",
                        "brightness(1.18)",
                        "brightness(1)",
                      ]
                    : "brightness(1)",
                }
          }
          transition={{
            duration: 1.8,
            repeat: shouldReduceMotion ? 0 : Infinity,
            ease: "easeInOut",
          }}
          draggable={false}
          loading="eager"
          decoding="async"
        />

      </div>

      {/* ONLINE STATUS */}

      <span
        className="archit-ai-avatar-status"
        aria-hidden="true"
      />

    </motion.div>
  );
};

export default AIAvatar;