import { motion, useReducedMotion } from "framer-motion";

import AIAvatar from "./AIAvatar";

const TypingIndicator = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="archit-ai-typing"
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -5,
      }}
      transition={{
        duration: 0.25,
        ease: "easeOut",
      }}
      role="status"
      aria-live="polite"
      aria-label="AERIX is generating a response"
    >
      {/* AERIX AVATAR */}

      <AIAvatar
        size="small"
        isThinking
      />

      {/* TYPING CONTENT */}

      <div className="archit-ai-typing-content">
        <div className="archit-ai-typing-label">
          AERIX is thinking
        </div>

        {/* ANIMATED DOTS */}

        <div
          className="archit-ai-typing-dots"
          aria-hidden="true"
        >
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              animate={
                shouldReduceMotion
                  ? {
                      opacity: 0.7,
                    }
                  : {
                      y: [0, -5, 0],
                      opacity: [0.35, 1, 0.35],
                    }
              }
              transition={{
                duration: 0.85,
                repeat: shouldReduceMotion ? 0 : Infinity,
                delay: dot * 0.16,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default TypingIndicator;