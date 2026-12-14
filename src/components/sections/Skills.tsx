import { useRef } from "react";
import type { MouseEvent } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

import {
  Code2,
  BrainCircuit,
  Layers3,
  Database,
  Cpu,
  Sparkles,
  ShieldCheck,
  Terminal,
  GitBranch,
  Globe,
  ArrowUpRight,
  Workflow,
  Network,
  Braces,
} from "lucide-react";

/* =========================================
   TYPES
========================================= */

interface SkillCategory {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof Code2;
  skills: string[];
  color: string;
  glow: string;
  gradient: string;
}

/* =========================================
   SKILL CATEGORY DATA
========================================= */

const skillCategories: SkillCategory[] = [
  {
    number: "01",
    title: "Programming Languages",
    subtitle: "THE FOUNDATION",
    description:
      "Building strong programming fundamentals and developing efficient, scalable solutions through structured code and logical thinking.",
    icon: Code2,
    skills: [
      "Python",
      "C",
      "Java",
      "JavaScript",
      "TypeScript",
      "SQL",
    ],
    color: "#55d9ff",
    glow: "rgba(34,211,238,0.15)",
    gradient: "from-cyan-400 to-blue-500",
  },

  {
    number: "02",
    title: "AI & Machine Learning",
    subtitle: "INTELLIGENT SYSTEMS",
    description:
      "Exploring machine learning, generative models and intelligent applications that transform data into useful insights.",
    icon: BrainCircuit,
    skills: [
      "Machine Learning",
      "Generative AI",
      "LLMs",
      "RAG",
      "Prompt Engineering",
      "Scikit-Learn",
      "Pandas",
      "NumPy",
    ],
    color: "#c19aff",
    glow: "rgba(168,85,247,0.17)",
    gradient: "from-purple-400 to-pink-500",
  },

  {
    number: "03",
    title: "Web Development",
    subtitle: "DIGITAL EXPERIENCES",
    description:
      "Creating responsive, interactive and scalable web applications using modern frontend and backend technologies.",
    icon: Layers3,
    skills: [
      "React.js",
      "Node.js",
      "Express.js",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Vite",
      "REST APIs",
    ],
    color: "#82aaff",
    glow: "rgba(59,130,246,0.16)",
    gradient: "from-blue-400 to-indigo-500",
  },

  {
    number: "04",
    title: "Databases & Backend",
    subtitle: "DATA ARCHITECTURE",
    description:
      "Working with structured data, database systems, authentication and backend application architecture.",
    icon: Database,
    skills: [
      "MongoDB",
      "MySQL",
      "Supabase",
      "Firebase",
      "Database Design",
      "Authentication",
    ],
    color: "#6ee7b7",
    glow: "rgba(16,185,129,0.15)",
    gradient: "from-green-400 to-teal-500",
  },

  {
    number: "05",
    title: "Cybersecurity",
    subtitle: "SECURITY & DEFENSE",
    description:
      "Exploring ethical hacking methodologies, network analysis, Linux environments and fundamental security practices.",
    icon: ShieldCheck,
    skills: [
      "Kali Linux",
      "Nmap",
      "Wireshark",
      "Metasploit",
      "Linux",
      "Network Security",
    ],
    color: "#fb927f",
    glow: "rgba(239,68,68,0.15)",
    gradient: "from-red-400 to-orange-500",
  },

  {
    number: "06",
    title: "Developer Tools",
    subtitle: "ENGINEERING WORKFLOW",
    description:
      "Using modern development tools and collaborative workflows to build, manage, test and deploy applications.",
    icon: Terminal,
    skills: [
      "Git",
      "GitHub",
      "VS Code",
      "Postman",
      "Vercel",
      "Netlify",
      "npm",
    ],
    color: "#facc72",
    glow: "rgba(234,179,8,0.14)",
    gradient: "from-yellow-400 to-orange-500",
  },

  {
    number: "07",
    title: "Computer Science",
    subtitle: "CORE FUNDAMENTALS",
    description:
      "Strengthening problem-solving abilities through computer science fundamentals, algorithms and computational thinking.",
    icon: Cpu,
    skills: [
      "Data Structures",
      "Algorithms",
      "OOP",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Problem Solving",
    ],
    color: "#a5a5ff",
    glow: "rgba(99,102,241,0.16)",
    gradient: "from-indigo-400 to-purple-500",
  },

  {
    number: "08",
    title: "Emerging Technologies",
    subtitle: "BEYOND THE PRESENT",
    description:
      "Experimenting with emerging technologies and connecting intelligent systems to solve practical engineering problems.",
    icon: Sparkles,
    skills: [
      "Blockchain",
      "AI Automation",
      "IoT",
      "Computer Vision",
      "API Integration",
      "Agentic AI",
    ],
    color: "#e5a4ff",
    glow: "rgba(217,70,239,0.15)",
    gradient: "from-pink-400 to-purple-500",
  },
];

/* =========================================
   ANIMATIONS
========================================= */

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut" as const,
    },
  },
};

/* =========================================
   INTERACTIVE SKILL CARD
========================================= */

function SkillCard({
  category,
}: {
  category: SkillCategory;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, {
    stiffness: 170,
    damping: 22,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 170,
    damping: 22,
  });

  const rotateX = useTransform(
    smoothY,
    [-0.5, 0.5],
    [5, -5]
  );

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-5, 5]
  );

  const Icon = category.icon;

  const handleMouseMove = (
    event: MouseEvent<HTMLDivElement>
  ) => {
    if (!cardRef.current) return;

    if (window.matchMedia("(pointer: coarse)").matches) return;

    const rect = cardRef.current.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x / rect.width - 0.5);
    mouseY.set(y / rect.height - 0.5);

    cardRef.current.style.setProperty(
      "--mouse-x",
      `${(x / rect.width) * 100}%`
    );

    cardRef.current.style.setProperty(
      "--mouse-y",
      `${(y / rect.height) * 100}%`
    );
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      variants={itemVariants}
      className="skill-card-wrapper"
      style={{ perspective: 1200 }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          "--skill-glow": category.glow,
          "--skill-color": category.color,
        } as React.CSSProperties}
        className="skill-card group"
      >
        {/* MOUSE GLOW */}

        <div className="skill-card-mouse-glow" />

        {/* TOP LIGHT */}

        <div
          className="skill-card-top-light"
          style={{
            background: `linear-gradient(90deg, transparent, ${category.color}, transparent)`,
          }}
        />

        <div
          className="skill-card-content"
          style={{
            transform: "translateZ(22px)",
          }}
        >
          {/* HEADER */}

          <div className="skill-card-header">
            <div
              className={`skill-icon-box bg-gradient-to-br ${category.gradient}`}
              style={{
                boxShadow: `0 8px 30px ${category.glow}`,
              }}
            >
              <Icon size={22} strokeWidth={1.8} />
            </div>

            <span className="skill-number">
              {category.number}
            </span>
          </div>

          {/* CATEGORY */}

          <div className="skill-category-label">
            <span
              className="skill-category-dot"
              style={{
                background: category.color,
                boxShadow: `0 0 12px ${category.color}`,
              }}
            />

            {category.subtitle}
          </div>

          {/* TITLE */}

          <h3 className="skill-card-title">
            {category.title}
          </h3>

          {/* DESCRIPTION */}

          <p className="skill-card-description">
            {category.description}
          </p>

          {/* DIVIDER */}

          <div className="skill-divider" />

          {/* SKILL HEADING */}

          <div className="skill-stack-heading">
            <Code2 size={13} />

            <span>TECHNICAL EXPERTISE</span>
          </div>

          {/* SKILL TAGS */}

          <div className="skill-tags">
            {category.skills.map((skill, index) => (
              <motion.span
                key={skill}
                initial={{
                  opacity: 0,
                  y: 8,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: false,
                  amount: 0.3,
                }}
                transition={{
                  delay: index * 0.035,
                  duration: 0.35,
                }}
                className="skill-tag"
                style={{
                  "--tag-color": category.color,
                } as React.CSSProperties}
              >
                {skill}
              </motion.span>
            ))}
          </div>

          {/* FOOTER */}

          <div className="skill-card-footer">
            <span
              className="skill-footer-line"
              style={{
                background: `linear-gradient(90deg, ${category.color}, transparent)`,
              }}
            />

            <GitBranch
              size={15}
              className="skill-footer-icon"
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* =========================================
   SKILLS COMPONENT
========================================= */

export default function Skills() {
  return (
    <section
      id="skills"
      className="skills-premium relative overflow-hidden"
    >
      {/* AMBIENT BACKGROUND */}

      <div className="skills-ambient skills-ambient-one" />

      <div className="skills-ambient skills-ambient-two" />

      <div className="skills-grid-background" />

      <div className="skills-inner relative z-10 mx-auto max-w-7xl">

        {/* SECTION HEADER */}

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{
            once: false,
            amount: 0.15,
          }}
          variants={containerVariants}
          className="skills-heading"
        >
          <motion.div
            variants={itemVariants}
            className="skills-eyebrow"
          >
            <span className="skills-eyebrow-line" />

            <span>TECHNICAL ARSENAL / 02</span>

            <span className="skills-eyebrow-line" />
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="skills-heading-layout"
          >
            <div>
              <p className="skills-overline">
                KNOWLEDGE INTO CAPABILITY
              </p>

              <h2 className="skills-title">
                Skills &{" "}
                <span>Technologies.</span>
              </h2>

              <p className="skills-description">
                A continuously evolving technical foundation
                across artificial intelligence, software
                engineering, computer science and emerging
                technologies.
              </p>
            </div>

            <div className="skills-count">
              <span className="skills-count-number">
                08
              </span>

              <div>
                <span>CORE</span>
                <span>DOMAINS</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* SKILL GRID */}

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{
            once: false,
            amount: 0.04,
          }}
          variants={containerVariants}
          className="skills-grid"
        >
          {skillCategories.map((category) => (
            <SkillCard
              key={category.number}
              category={category}
            />
          ))}
        </motion.div>

        {/* TECHNICAL MINDSET */}

        <motion.div
          initial={{
            opacity: 0,
            y: 35,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: false,
            amount: 0.2,
          }}
          transition={{
            duration: 0.8,
          }}
          className="skills-bottom-panel"
        >
          <div className="skills-bottom-content">
            <div className="skills-bottom-icon">
              <Globe size={23} />
            </div>

            <div>
              <p className="skills-bottom-overline">
                THE ENGINEERING MINDSET
              </p>

              <h3>
                Always Learning. Always Building.
              </h3>

              <p>
                Exploring new technologies, strengthening
                fundamentals and turning ideas into working
                solutions.
              </p>
            </div>
          </div>

          <div className="skills-bottom-status">
            <span className="skills-status-dot" />

            <span>GROWTH IN PROGRESS</span>

            <ArrowUpRight size={17} />
          </div>
        </motion.div>

        {/* TECHNICAL FOOTER */}

        <div className="skills-footer">
          <span>
            ARCHITVERSE / TECHNICAL CAPABILITIES
          </span>

          <span>
            <Braces size={13} />
            ENGINEERING & INNOVATION
          </span>
        </div>
      </div>

      {/* COMPONENT STYLES */}

      <style>{`
        .skills-premium {
          isolation: isolate;
          padding: 125px 6%;
        }

        .skills-inner {
          width: 100%;
        }

        /* BACKGROUND */

        .skills-ambient {
          position: absolute;
          z-index: -1;
          width: 440px;
          height: 440px;
          border-radius: 50%;
          filter: blur(145px);
          pointer-events: none;
        }

        .skills-ambient-one {
          top: 8%;
          left: -250px;
          background: rgba(6,182,212,.09);
        }

        .skills-ambient-two {
          bottom: 4%;
          right: -250px;
          background: rgba(168,85,247,.09);
        }

        .skills-grid-background {
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: .025;
          pointer-events: none;
          background-image:
            linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px);
          background-size: 75px 75px;
        }

        /* HEADER */

        .skills-heading {
          margin-bottom: 72px;
        }

        .skills-eyebrow {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 38px;
          color: #67e8f9;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: .28em;
        }

        .skills-eyebrow-line {
          width: 34px;
          height: 1px;
          background: #38bdf8;
          opacity: .7;
        }

        .skills-heading-layout {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 35px;
        }

        .skills-overline {
          margin-bottom: 15px;
          color: #777b91;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: .23em;
        }

        .skills-title {
          color: #fff;
          font-size: clamp(40px, 6vw, 70px);
          font-weight: 800;
          line-height: 1.08;
          letter-spacing: -.065em;
        }

        .skills-title span {
          background: linear-gradient(
            110deg,
            #67e8f9,
            #60a5fa,
            #a78bfa
          );
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
        }

        .skills-description {
          max-width: 590px;
          margin-top: 22px;
          color: #9294a5;
          font-size: 14px;
          line-height: 2;
        }

        .skills-count {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
          padding: 17px 22px;
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 16px;
          background: rgba(255,255,255,.025);
          backdrop-filter: blur(15px);
        }

        .skills-count-number {
          color: white;
          font-size: 40px;
          font-weight: 700;
          letter-spacing: -.06em;
        }

        .skills-count div {
          display: flex;
          flex-direction: column;
          gap: 4px;
          color: #777b91;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .15em;
        }

        /* GRID */

        .skills-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
          align-items: stretch;
        }

        .skill-card-wrapper {
          min-width: 0;
          height: 100%;
        }

        /* CARD */

        .skill-card {
          --mouse-x: 50%;
          --mouse-y: 50%;

          position: relative;
          height: 100%;
          min-height: 420px;
          overflow: hidden;
          padding: 27px;
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 22px;
          background: rgba(12,13,24,.76);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          box-shadow:
            0 15px 45px rgba(0,0,0,.13),
            inset 0 1px rgba(255,255,255,.035);
          transition:
            border-color .4s ease,
            background .4s ease,
            box-shadow .4s ease;
        }

        .skill-card:hover {
          border-color: color-mix(
            in srgb,
            var(--skill-color),
            transparent 65%
          );
          background: rgba(17,19,33,.93);
          box-shadow:
            0 25px 65px rgba(0,0,0,.28),
            inset 0 1px rgba(255,255,255,.07);
        }

        .skill-card-mouse-glow {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          background: radial-gradient(
            300px circle at var(--mouse-x) var(--mouse-y),
            var(--skill-glow),
            transparent 75%
          );
          transition: opacity .4s ease;
        }

        .skill-card:hover .skill-card-mouse-glow {
          opacity: 1;
        }

        .skill-card-top-light {
          position: absolute;
          top: 0;
          left: 8%;
          right: 8%;
          height: 1px;
          opacity: .5;
        }

        .skill-card-content {
          position: relative;
          z-index: 2;
          display: flex;
          height: 100%;
          min-height: 364px;
          flex-direction: column;
        }

        /* CARD HEADER */

        .skill-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .skill-icon-box {
          display: grid;
          width: 46px;
          height: 46px;
          place-items: center;
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 14px;
          color: #fff;
          background-size: 100% 100%;
          transition: transform .4s ease;
        }

        .skill-card:hover .skill-icon-box {
          transform: translateY(-3px) rotate(-5deg);
        }

        .skill-number {
          color: #555a70;
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          letter-spacing: .12em;
        }

        /* CATEGORY */

        .skill-category-label {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 12px;
          color: var(--skill-color);
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .16em;
        }

        .skill-category-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }

        .skill-card-title {
          color: #f8fafc;
          font-size: clamp(19px, 1.6vw, 23px);
          font-weight: 750;
          line-height: 1.3;
          letter-spacing: -.04em;
        }

        .skill-card-description {
          min-height: 76px;
          margin-top: 14px;
          color: #9294a5;
          font-size: 12px;
          line-height: 1.9;
        }

        /* DIVIDER */

        .skill-divider {
          width: 100%;
          height: 1px;
          margin: 22px 0;
          background: linear-gradient(
            90deg,
            rgba(255,255,255,.12),
            rgba(255,255,255,.025)
          );
        }

        /* STACK */

        .skill-stack-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 14px;
          color: #777b91;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .15em;
        }

        .skill-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .skill-tag {
          display: inline-flex;
          align-items: center;
          padding: 7px 10px;
          border: 1px solid rgba(255,255,255,.085);
          border-radius: 7px;
          background: rgba(255,255,255,.035);
          color: #b8bac7;
          font-size: 10px;
          transition: all .25s ease;
        }

        .skill-tag:hover {
          border-color: color-mix(
            in srgb,
            var(--tag-color),
            transparent 55%
          );
          background: color-mix(
            in srgb,
            var(--tag-color),
            transparent 93%
          );
          color: var(--tag-color);
          transform: translateY(-2px);
        }

        /* FOOTER */

        .skill-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
          padding-top: 24px;
        }

        .skill-footer-line {
          width: 40px;
          height: 1px;
          opacity: .7;
          transition: width .4s ease;
        }

        .skill-card:hover .skill-footer-line {
          width: 85px;
        }

        .skill-footer-icon {
          color: #555a70;
          transition: color .3s ease;
        }

        .skill-card:hover .skill-footer-icon {
          color: var(--skill-color);
        }

        /* BOTTOM PANEL */

        .skills-bottom-panel {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
          margin-top: 65px;
          padding: 27px 30px;
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 20px;
          background: rgba(255,255,255,.025);
          backdrop-filter: blur(20px);
        }

        .skills-bottom-content {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .skills-bottom-icon {
          display: grid;
          width: 49px;
          height: 49px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid rgba(34,211,238,.2);
          border-radius: 14px;
          background: rgba(34,211,238,.07);
          color: #67e8f9;
        }

        .skills-bottom-overline {
          margin-bottom: 6px;
          color: #67e8f9;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .17em;
        }

        .skills-bottom-content h3 {
          color: white;
          font-size: 17px;
          font-weight: 700;
        }

        .skills-bottom-content p:last-child {
          margin-top: 6px;
          color: #85899b;
          font-size: 12px;
          line-height: 1.7;
        }

        .skills-bottom-status {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          color: #8d91a2;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .13em;
        }

        .skills-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #6ee7a5;
          box-shadow: 0 0 12px rgba(110,231,165,.65);
          animation: skills-pulse 2s ease-in-out infinite;
        }

        @keyframes skills-pulse {
          0%, 100% {
            opacity: 1;
            box-shadow: 0 0 12px rgba(110,231,165,.65);
          }
          50% {
            opacity: .45;
            box-shadow: 0 0 4px rgba(110,231,165,.3);
          }
        }

        /* FOOTER */

        .skills-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-top: 45px;
          padding-top: 22px;
          border-top: 1px solid rgba(255,255,255,.08);
          color: #656a7d;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .15em;
        }

        .skills-footer span:last-child {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        /* TABLET */

        @media (max-width: 1050px) {
          .skills-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .skill-card {
            min-height: 410px;
          }
        }

        /* MOBILE */

        @media (max-width: 650px) {
          .skills-premium {
            padding: 85px 20px;
          }

          .skills-heading {
            margin-bottom: 45px;
          }

          .skills-eyebrow {
            margin-bottom: 27px;
            font-size: 9px;
          }

          .skills-heading-layout {
            align-items: flex-start;
          }

          .skills-title {
            font-size: clamp(38px, 10vw, 53px);
          }

          .skills-description {
            font-size: 12px;
            line-height: 1.9;
          }

          .skills-count {
            display: none;
          }

          .skills-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .skill-card {
            min-height: 0;
            padding: 24px 22px;
            border-radius: 19px;
          }

          .skill-card-content {
            min-height: 350px;
          }

          .skill-card-description {
            min-height: auto;
          }

          .skills-bottom-panel {
            align-items: flex-start;
            flex-direction: column;
            margin-top: 40px;
            padding: 22px;
          }

          .skills-bottom-content {
            align-items: flex-start;
          }

          .skills-bottom-content h3 {
            font-size: 15px;
          }

          .skills-bottom-status {
            margin-left: 2px;
          }

          .skills-footer {
            align-items: flex-start;
            flex-direction: column;
            font-size: 8px;
          }
        }

        @media (max-width: 380px) {
          .skills-premium {
            padding-right: 15px;
            padding-left: 15px;
          }

          .skill-card {
            padding: 20px 18px;
          }

          .skill-card-title {
            font-size: 19px;
          }

          .skill-tag {
            padding: 6px 8px;
            font-size: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .skill-card,
          .skill-icon-box,
          .skill-tag,
          .skill-footer-line {
            transition: none !important;
          }

          .skills-status-dot {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
