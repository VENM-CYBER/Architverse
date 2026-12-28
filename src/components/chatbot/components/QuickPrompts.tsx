import type { ComponentType } from "react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  BrainCircuit,
  Code2,
  GraduationCap,
  Mail,
  ArrowUpRight,
} from "lucide-react";

interface QuickPrompt {
  title: string;
  description: string;
  prompt: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

interface QuickPromptsProps {
  onSelect: (prompt: string) => void;
}

const prompts: QuickPrompt[] = [
  {
    title: "AI & ML Projects",
    description: "Explore my AI projects",
    prompt:
      "Tell me about Archit's AI and machine learning projects.",
    icon: BrainCircuit,
  },
  {
    title: "Technical Skills",
    description: "Discover my tech stack",
    prompt:
      "What are Archit's technical skills and technologies?",
    icon: Code2,
  },
  {
    title: "About Archit",
    description: "Education and career goals",
    prompt:
      "Tell me about Archit, his education and career goals.",
    icon: GraduationCap,
  },
  {
    title: "Contact",
    description: "Let's connect professionally",
    prompt:
      "How can someone contact Archit?",
    icon: Mail,
  },
];

export default function QuickPrompts({
  onSelect,
}: QuickPromptsProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      className="archit-ai-quick"
      aria-label="Explore Architverse"
    >
      {/* SECTION HEADING */}

      <div className="archit-ai-quick-heading">
        <span>EXPLORE ARCHITVERSE</span>
        <div className="archit-ai-quick-line" />
      </div>

      {/* PROMPT CARDS */}

      <div className="archit-ai-quick-list">
        {prompts.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.button
              key={item.title}
              type="button"
              className="archit-ai-quick-card"
              onClick={() => onSelect(item.prompt)}
              aria-label={`${item.title}: ${item.description}`}
              initial={
                shouldReduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 10,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.3,
                delay: shouldReduceMotion
                  ? 0
                  : index * 0.06,
                ease: "easeOut",
              }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: -3,
                    }
              }
              whileTap={
                shouldReduceMotion
                  ? undefined
                  : {
                      scale: 0.98,
                    }
              }
            >
              {/* ICON */}

              <div className="archit-ai-quick-icon">
                <Icon
                  size={19}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>

              {/* CONTENT */}

              <div className="archit-ai-quick-content">
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </div>

              {/* ARROW */}

              <ArrowUpRight
                size={16}
                className="archit-ai-quick-arrow"
                aria-hidden="true"
              />
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}