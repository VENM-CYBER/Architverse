import { motion } from "framer-motion";

interface VoiceVisualizerProps {
  active?: boolean;
}

const VoiceVisualizer = ({
  active = false,
}: VoiceVisualizerProps) => {
  const heights = [8, 15, 22, 13, 25, 16, 9];

  return (
    <div
      className={`archit-ai-voice-visualizer ${
        active ? "active" : ""
      }`}
      role="img"
      aria-label={
        active
          ? "Voice activity detected. Listening."
          : "Voice visualizer inactive"
      }
    >
      {heights.map((height, index) => (
        <motion.span
          key={index}
          initial={{ height: 4 }}
          animate={
            active
              ? {
                  height: [
                    height * 0.4,
                    height,
                    height * 0.6,
                    height * 1.2,
                    height * 0.4,
                  ],
                }
              : {
                  height: 4,
                }
          }
          transition={{
            duration: 0.65,
            repeat: active ? Infinity : 0,
            repeatType: "loop",
            delay: index * 0.07,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default VoiceVisualizer;