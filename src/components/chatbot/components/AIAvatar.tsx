import { motion } from "framer-motion";

interface AIAvatarProps {
  size?: "small" | "medium" | "large";
  isThinking?: boolean;
}

const AIAvatar = ({
  size = "medium",
  isThinking = false,
}: AIAvatarProps) => {
  return (
    <motion.div
      className={`archit-ai-avatar archit-ai-avatar-${size} ${
        isThinking ? "is-thinking" : ""
      }`}
      animate={{
        scale: isThinking
          ? [1, 1.06, 1]
          : [1, 1.025, 1],
      }}
      transition={{
        duration: isThinking ? 1.2 : 3,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      role="img"
      aria-label={
        isThinking
          ? "AERIX is thinking"
          : "AERIX AI assistant"
      }
    >
      {/* ROTATING OUTER RING */}

      <motion.div
        className="archit-ai-avatar-ring"
        animate={{ rotate: 360 }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* AMBIENT GLOW */}

      <motion.div
        className="archit-ai-avatar-glow"
        animate={{
          opacity: isThinking
            ? [0.5, 1, 0.5]
            : [0.35, 0.7, 0.35],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* AERIX CUSTOM LOGO */}

      <div className="archit-ai-avatar-core">
        <motion.img
          src="./aerix-avatar.webp"
          alt=""
          className="archit-ai-avatar-logo"
          animate={{
            filter: isThinking
              ? [
                  "brightness(1)",
                  "brightness(1.2)",
                  "brightness(1)",
                ]
              : "brightness(1)",
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          draggable={false}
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