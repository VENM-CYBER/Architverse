import {
  motion,
  useReducedMotion,
} from "framer-motion";

interface VoiceVisualizerProps {
  active?: boolean;
}

const bars = [
  { height: 9, delay: 0 },
  { height: 16, delay: 0.08 },
  { height: 23, delay: 0.16 },
  { height: 14, delay: 0.24 },
  { height: 26, delay: 0.32 },
  { height: 18, delay: 0.40 },
  { height: 10, delay: 0.48 },
];

const VoiceVisualizer = ({
  active = false,
}: VoiceVisualizerProps) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`archit-ai-voice-visualizer ${
        active ? "active" : ""
      }`}
      role="img"
      aria-label={
        active
          ? "Voice input is active"
          : "Voice visualizer inactive"
      }
    >
      {bars.map((bar, index) => (
        <motion.span
          key={index}
          initial={false}
          animate={
            active
              ? shouldReduceMotion
                ? {
                    height: bar.height * 0.65,
                    opacity: 0.85,
                  }
                : {
                    height: [
                      4,
                      bar.height,
                      Math.max(5, bar.height * 0.45),
                      bar.height * 1.15,
                      4,
                    ],
                    opacity: [
                      0.5,
                      1,
                      0.7,
                      1,
                      0.5,
                    ],
                  }
              : {
                  height: 4,
                  opacity: 0.4,
                }
          }
          transition={{
            height: {
              duration: 0.8,
              repeat:
                active && !shouldReduceMotion
                  ? Infinity
                  : 0,
              repeatType: "loop",
              delay: bar.delay,
              ease: "easeInOut",
            },
            opacity: {
              duration: 0.8,
              repeat:
                active && !shouldReduceMotion
                  ? Infinity
                  : 0,
              repeatType: "loop",
              delay: bar.delay,
              ease: "easeInOut",
            },
          }}
          style={{
            minWidth: 3,
            borderRadius: 10,
            transformOrigin: "center",
          }}
        />
      ))}
    </div>
  );
};

export default VoiceVisualizer;