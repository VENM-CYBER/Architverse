import { motion } from "framer-motion";

import AIAvatar from "./AIAvatar";

const TypingIndicator = () => {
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

        <div className="archit-ai-typing-dots">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              animate={{
                y: [0, -5, 0],
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: dot * 0.15,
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