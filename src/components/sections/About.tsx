import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  MoveUpRight,
  Cpu,
  Database,
  Bot,
} from "lucide-react";

import type { MouseEvent, ElementType } from "react";

/* =========================================
   TYPES
========================================= */

interface ExpertiseProps {
  number: string;
  title: string;
  description: string;
  technologies: string[];
  icon: ElementType;
  index: number;
}

/* =========================================
   EXPERTISE ITEM — INTERACTIVE 3D PANEL
========================================= */

function ExpertiseItem({
  number,
  title,
  description,
  technologies,
  icon: Icon,
  index,
}: ExpertiseProps) {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const smoothX = useSpring(rotateX, {
    stiffness: 180,
    damping: 22,
  });

  const smoothY = useSpring(rotateY, {
    stiffness: 180,
    damping: 22,
  });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rotateX.set(((y - centerY) / centerY) * -5);
    rotateY.set(((x - centerX) / centerX) * 6);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      className="about-expertise-item"
      initial={{ opacity: 0, y: 65 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.8,
        delay: index * 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        rotateX: reduceMotion ? 0 : smoothX,
        rotateY: reduceMotion ? 0 : smoothY,
        transformPerspective: 1000,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="about-item-inner">
        <div className="about-item-top">
          <span className="about-item-number">{number}</span>

          <div className="about-item-icon">
            <Icon size={22} strokeWidth={1.6} />
          </div>

          <ArrowUpRight className="about-item-arrow" size={20} />
        </div>

        <div className="about-item-content">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>

        <div className="about-item-tags">
          {technologies.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>

        <div className="about-item-glow" />
      </div>
    </motion.div>
  );
}

/* =========================================
   3D SPINNING TECHNOLOGY CAROUSEL
========================================= */

const carouselItems = [
  {
    number: "01",
    title: "COMPUTER SCIENCE",
    subtitle: "Algorithms · DSA · Systems",
    icon: Cpu,
    color: "blue",
  },
  {
    number: "02",
    title: "ARTIFICIAL INTELLIGENCE",
    subtitle: "Intelligent Systems",
    icon: BrainCircuit,
    color: "purple",
  },
  {
    number: "03",
    title: "MACHINE LEARNING",
    subtitle: "Learning from Data",
    icon: Database,
    color: "cyan",
  },
  {
    number: "04",
    title: "GENERATIVE AI",
    subtitle: "LLMs · RAG · GenAI",
    icon: Bot,
    color: "violet",
  },
  {
    number: "05",
    title: "SOFTWARE ENGINEERING",
    subtitle: "Building Applications",
    icon: Code2,
    color: "blue",
  },
  {
    number: "06",
    title: "CYBERSECURITY",
    subtitle: "Security · Networking",
    icon: ShieldCheck,
    color: "purple",
  },
];

function SpinningExpertiseCarousel() {
  return (
    <section className="about-spin-section">
      <motion.div
        className="about-spin-heading"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <span className="about-overline">MY TECH UNIVERSE</span>

        <h2>
          Exploring the
          <span className="about-gradient-text"> Future.</span>
        </h2>

        <p>
          The technologies, disciplines and ideas shaping
          the way I think, learn and build.
        </p>
      </motion.div>

      <div className="about-spin-stage">
        <div className="about-spin-background-glow" />

        <div className="about-spin-orbit orbit-one" />
        <div className="about-spin-orbit orbit-two" />

        {/* MINIMAL CENTRAL HUB — KEEPS THE ROTATING CARDS CLEAR */}

        <div className="about-spin-core" aria-hidden="true">
          <div className="about-spin-core-inner">
            <div className="about-core-icon">
              <Sparkles size={25} />
            </div>
          </div>
        </div>

        {/* CSS CONTROLLED ROTATING RING */}

        <div className="about-spin-ring">
          {carouselItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                className={`about-spin-card about-card-${item.color}`}
                key={item.number}
                style={{
                  transform: `
                    translate(-50%, -50%)
                    rotateY(${index * 60}deg)
                    translateZ(var(--carousel-radius))
                  `,
                }}
              >
                <span className="about-spin-number">
                  {item.number}
                </span>

                <div className="about-spin-icon">
                  <Icon size={25} strokeWidth={1.6} />
                </div>

                <h3>{item.title}</h3>

                <p>{item.subtitle}</p>

                <span className="about-spin-card-line" />
              </div>
            );
          })}
        </div>

        <div className="about-spin-caption">
          <span className="about-spin-live-dot" />
          CONTINUOUSLY LEARNING · ALWAYS BUILDING
        </div>
      </div>
    </section>
  );
}

/* =========================================
   MAIN ABOUT SECTION
========================================= */

export default function About() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const headingY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [65, 0, -65]
  );

  const backgroundY = useTransform(
    scrollYProgress,
    [0, 1],
    [100, -100]
  );

  const backgroundRotate = useTransform(
    scrollYProgress,
    [0, 1],
    [0, 35]
  );

  const technologies = [
    "PYTHON",
    "MACHINE LEARNING",
    "GENERATIVE AI",
    "LLMs",
    "RAG",
    "REACT",
    "NODE.JS",
    "JAVA",
    "CYBERSECURITY",
    "DSA",
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      className="about-premium"
    >
      {/* BACKGROUND */}

      <div className="about-background">
        <motion.div
          className="about-orb about-orb-one"
          style={{
            y: reduceMotion ? 0 : backgroundY,
            rotate: reduceMotion ? 0 : backgroundRotate,
          }}
        />

        <motion.div
          className="about-orb about-orb-two"
          style={{
            y: reduceMotion ? 0 : backgroundY,
          }}
        />

        <div className="about-grid-overlay" />
      </div>

      <div className="about-container">

        {/* SECTION LABEL */}

        <motion.div
          className="about-section-label"
          initial={{ opacity: 0, x: -25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="about-label-line" />

          <span>01 / ABOUT ME</span>

          <span className="about-label-muted">
            THE PERSON BEHIND THE CODE
          </span>
        </motion.div>

        {/* INTRODUCTION */}

        <motion.div
          className="about-intro"
          style={{
            y: reduceMotion ? 0 : headingY,
          }}
        >
          <motion.div
            className="about-intro-left"
            initial={{ opacity: 0, y: 55 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <span className="about-overline">
              THINK. ENGINEER. INNOVATE.
            </span>

            <h1>
              Engineering
              <br />

              <span className="about-gradient-text">
                Intelligence.
              </span>

              <br />

              Building
              <br className="about-mobile-break" />

              <span className="about-outline-text">
                What Comes Next.
              </span>
            </h1>
          </motion.div>

          <motion.div
            className="about-intro-right"
            initial={{ opacity: 0, y: 45 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.9,
              delay: 0.2,
            }}
          >
            <div className="about-intro-marker">
              <Sparkles size={17} />
              <span>A LITTLE ABOUT ME</span>
            </div>

            <p>
              I'm a Computer Science undergraduate passionate
              about building intelligent systems and meaningful
              digital experiences.
            </p>

            <p>
              My interests span Artificial Intelligence,
              Machine Learning, Generative AI, software
              engineering and cybersecurity. I enjoy exploring
              complex problems and turning ideas into practical
              technology.
            </p>

            <a
              href="#about-expertise"
              className="about-discover-link"
            >
              EXPLORE MY WORLD
              <ArrowDownRight size={18} />
            </a>
          </motion.div>
        </motion.div>

        {/* 3D SPINNING CAROUSEL */}

        <SpinningExpertiseCarousel />

        {/* QUICK INFORMATION */}

        <motion.div
          className="about-meta-strip"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="about-meta-item">
            <span className="about-meta-label">CURRENTLY</span>
            <span className="about-meta-value">
              Computer Science Student
            </span>
          </div>

          <div className="about-meta-item">
            <span className="about-meta-label">FOCUS</span>
            <span className="about-meta-value">
              AI / ML Engineering
            </span>
          </div>

          <div className="about-meta-item">
            <span className="about-meta-label">EDUCATION</span>
            <span className="about-meta-value">
              B.Tech · 2024–2028
            </span>
          </div>

          <div className="about-meta-item">
            <span className="about-meta-label">MINDSET</span>
            <span className="about-meta-value">
              Always Building
            </span>
          </div>
        </motion.div>

        {/* EXPERTISE */}

        <div
          className="about-expertise-section"
          id="about-expertise"
        >
          <motion.div
            className="about-heading-row"
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div>
              <span className="about-overline">
                WHAT DRIVES ME
              </span>

              <h2>
                Areas of
                <span className="about-gradient-text">
                  {" "}Exploration.
                </span>
              </h2>
            </div>

            <p>
              Three directions. One goal:
              <br />
              building technology that matters.
            </p>
          </motion.div>

          <div className="about-expertise-list">
            <ExpertiseItem
              number="01"
              title="Artificial Intelligence"
              description="Exploring intelligent systems through machine learning, generative AI and large language models. Interested in building practical AI-powered solutions."
              technologies={[
                "Machine Learning",
                "Generative AI",
                "LLMs",
                "RAG",
              ]}
              icon={BrainCircuit}
              index={0}
            />

            <ExpertiseItem
              number="02"
              title="Software Engineering"
              description="Developing modern applications with a focus on clean architecture, problem-solving, scalable systems and intuitive user experiences."
              technologies={[
                "React",
                "TypeScript",
                "Node.js",
                "DSA",
              ]}
              icon={Code2}
              index={1}
            />

            <ExpertiseItem
              number="03"
              title="Cybersecurity & Innovation"
              description="Understanding digital security, exploring emerging technologies and developing a security-conscious approach to modern software."
              technologies={[
                "Cybersecurity",
                "Networking",
                "Linux",
                "Blockchain",
              ]}
              icon={ShieldCheck}
              index={2}
            />
          </div>
        </div>

        {/* EDUCATION */}

        <motion.div
          className="about-education"
          initial={{ opacity: 0, y: 55 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
        >
          <div className="about-education-heading">
            <span className="about-overline">
              THE FOUNDATION
            </span>

            <h2>
              Education
              <span className="about-gradient-text">.</span>
            </h2>
          </div>

          <div className="about-education-content">
            <div className="about-education-icon">
              <GraduationCap size={28} />
            </div>

            <div className="about-education-details">
              <span className="about-education-date">
                2024 — 2028
              </span>

              <h3>Bachelor of Technology</h3>

              <p>Computer Science & Engineering</p>

              <span className="about-education-institute">
                University of Engineering & Management, Kolkata
              </span>
            </div>

            <div className="about-education-status">
              <span />
              CURRENTLY PURSUING
            </div>
          </div>
        </motion.div>

        {/* TECHNOLOGY MARQUEE */}

        <motion.div
          className="about-tech-section"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="about-tech-heading">
            <span className="about-overline">
              MY TECHNOLOGY LANDSCAPE
            </span>

            <span className="about-tech-caption">
              TOOLS & CONCEPTS I EXPLORE
            </span>
          </div>

          <div className="about-tech-track">
            <div className="about-tech-content">
              {[...technologies, ...technologies].map(
                (tech, index) => (
                  <span
                    className="about-tech-tag"
                    key={`${tech}-${index}`}
                  >
                    <span className="about-tech-dot" />
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>
        </motion.div>

        {/* CLOSING STATEMENT */}

        <motion.div
          className="about-closing"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
        >
          <div className="about-closing-line" />

          <div className="about-closing-content">
            <span>THE JOURNEY IS JUST BEGINNING</span>

            <h2>
              Curious by nature.
              <br />

              <span className="about-gradient-text">
                Driven by possibility.
              </span>
            </h2>
          </div>

          <a
            href="#contact"
            className="about-contact-link"
            aria-label="Go to contact section"
          >
            <MoveUpRight size={25} />
          </a>
        </motion.div>

      </div>

      {/* =========================================
          COMPLETE COMPONENT STYLES
      ========================================= */}

      <style>{`

        /* BASE */

        .about-premium {
          --about-blue: #38bdf8;
          --about-purple: #a855f7;
          --about-muted: #94a3b8;

          position: relative;
          width: 100%;
          min-height: 100vh;
          padding: 130px 0 100px;
          overflow: hidden;
          isolation: isolate;
          background: transparent;
          color: #fff;
        }

        .about-premium * {
          box-sizing: border-box;
        }

        .about-background {
          position: absolute;
          inset: 0;
          z-index: -1;
          overflow: hidden;
          pointer-events: none;
        }

        .about-orb {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.13;
          will-change: transform;
        }

        .about-orb-one {
          top: 5%;
          right: -200px;
          background: #2563eb;
        }

        .about-orb-two {
          top: 48%;
          left: -220px;
          background: #9333ea;
          opacity: 0.11;
        }

        .about-grid-overlay {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(
              rgba(148, 163, 184, 0.035) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(148, 163, 184, 0.035) 1px,
              transparent 1px
            );
          background-size: 75px 75px;
          mask-image: linear-gradient(
            to bottom,
            transparent,
            black 15%,
            black 80%,
            transparent
          );
        }

        .about-container {
          position: relative;
          width: min(1160px, calc(100% - 64px));
          margin: 0 auto;
        }

        .about-section-label {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 75px;
          color: #e2e8f0;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .about-label-line {
          width: 35px;
          height: 1px;
          background: var(--about-blue);
        }

        .about-label-muted {
          margin-left: auto;
          color: #64748b;
          font-size: 10px;
        }

        /* INTRO */

        .about-intro {
          display: grid;
          grid-template-columns: 1.25fr 0.75fr;
          gap: 85px;
          align-items: center;
          margin-bottom: 55px;
        }

        .about-overline {
          display: inline-block;
          margin-bottom: 24px;
          color: var(--about-blue);
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 2.5px;
        }

        .about-intro-left h1 {
          margin: 0;
          font-size: clamp(48px, 6.5vw, 83px);
          line-height: 1.08;
          font-weight: 800;
          letter-spacing: -5px;
        }

        .about-gradient-text {
          background: linear-gradient(
            110deg,
            #38bdf8 5%,
            #818cf8 50%,
            #c084fc 95%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
        }

        .about-outline-text {
          color: transparent;
          -webkit-text-stroke: 1px rgba(203, 213, 225, 0.75);
        }

        .about-mobile-break {
          display: none;
        }

        .about-intro-right {
          padding-top: 35px;
        }

        .about-intro-marker {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 24px;
          color: var(--about-blue);
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 1.5px;
        }

        .about-intro-right p {
          margin: 0 0 19px;
          color: #94a3b8;
          font-size: 14px;
          line-height: 2;
        }

        .about-intro-right p:first-of-type {
          color: #e2e8f0;
          font-size: 16px;
          line-height: 1.9;
        }

        .about-discover-link {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          margin-top: 20px;
          color: #e2e8f0;
          text-decoration: none;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 1.5px;
          transition: color 0.3s ease;
        }

        .about-discover-link svg {
          color: var(--about-blue);
          transition: transform 0.3s ease;
        }

        .about-discover-link:hover {
          color: var(--about-blue);
        }

        .about-discover-link:hover svg {
          transform: translateY(5px);
        }

        /* =========================================
           3D SPINNING TECHNOLOGY CAROUSEL
        ========================================= */

        .about-spin-section {
          position: relative;
          margin: 20px 0 115px;
          padding: 45px 0 25px;
          overflow: hidden;
        }

        .about-spin-heading {
          position: relative;
          z-index: 2;
          text-align: center;
          margin-bottom: 10px;
        }

        .about-spin-heading .about-overline {
          margin-bottom: 15px;
        }

        .about-spin-heading h2 {
          margin: 0;
          color: #f8fafc;
          font-size: clamp(30px, 4vw, 45px);
          font-weight: 750;
          letter-spacing: -2px;
        }

        .about-spin-heading p {
          margin: 13px auto 0;
          max-width: 470px;
          color: #94a3b8;
          font-size: 13px;
          line-height: 1.8;
        }

        .about-spin-stage {
          --carousel-radius: 265px;

          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 470px;
          perspective: 1200px;
          perspective-origin: center center;
          isolation: isolate;
        }

        .about-spin-background-glow {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background: rgba(56, 189, 248, 0.12);
          filter: blur(95px);
          pointer-events: none;
        }

        .about-spin-core {
          position: absolute;
          z-index: 1;
          display: grid;
          place-items: center;
          width: 88px;
          height: 88px;
          border: 1px solid rgba(56, 189, 248, 0.35);
          border-radius: 50%;
          background:
            radial-gradient(
              circle at 35% 25%,
              rgba(56, 189, 248, 0.19),
              transparent 60%
            ),
            rgba(5, 10, 25, 0.95);
          box-shadow:
            0 0 35px rgba(56, 189, 248, 0.12),
            inset 0 0 35px rgba(56, 189, 248, 0.08);
          animation: about-core-pulse 4s ease-in-out infinite;
        }

        .about-spin-core-inner {
          display: grid;
          place-items: center;
        }

        .about-core-icon {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          color: #67e8f9;
          filter: drop-shadow(0 0 14px rgba(56, 189, 248, 0.72));
        }

        .about-spin-core-inner strong {
          color: #f8fafc;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .about-spin-core-inner small {
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 7px;
          letter-spacing: 1px;
        }

        @keyframes about-core-pulse {
          0%, 100% {
            box-shadow:
              0 0 35px rgba(56, 189, 248, 0.12),
              inset 0 0 35px rgba(56, 189, 248, 0.08);
          }

          50% {
            box-shadow:
              0 0 55px rgba(56, 189, 248, 0.24),
              inset 0 0 45px rgba(56, 189, 248, 0.14);
          }
        }

        .about-spin-orbit {
          position: absolute;
          width: 210px;
          height: 210px;
          border: 1px solid rgba(56, 189, 248, 0.13);
          border-radius: 50%;
          pointer-events: none;
        }

        .orbit-one {
          transform: rotateX(70deg) rotateZ(-20deg);
        }

        .orbit-two {
          width: 260px;
          height: 260px;
          border-color: rgba(168, 85, 247, 0.12);
          transform: rotateY(70deg) rotateZ(25deg);
        }

        /* CSS-DRIVEN 3D CAROUSEL ROTATION */

        .about-spin-ring {
          position: absolute;
          inset: 0;
          z-index: 2;
          transform-style: preserve-3d;
          transform-origin: center center;
          animation: architverse-ring-rotation 28s linear infinite;
          will-change: transform;
          pointer-events: none;
        }

        @keyframes architverse-ring-rotation {
          from {
            transform: rotateY(0deg);
          }

          to {
            transform: rotateY(360deg);
          }
        }

        /* Pause the carousel while the user is interacting with it. */
        .about-spin-stage:hover .about-spin-ring {
          animation-play-state: paused;
        }

        .about-spin-card {
          position: absolute;
          top: 50%;
          left: 50%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          width: 205px;
          min-height: 145px;
          padding: 19px;
          overflow: hidden;
          border: 1px solid rgba(56, 189, 248, 0.25);
          border-radius: 15px;
          background: linear-gradient(
            145deg,
            rgba(15, 23, 42, 0.97),
            rgba(8, 15, 32, 0.95)
          );
          box-shadow:
            0 15px 45px rgba(0, 0, 0, 0.35),
            inset 0 0 25px rgba(56, 189, 248, 0.035);
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform-style: preserve-3d;
          pointer-events: auto;
          transition:
            border-color 0.3s ease,
            box-shadow 0.3s ease;
        }

        .about-spin-card:hover {
          border-color: rgba(56, 189, 248, 0.7);
          box-shadow:
            0 0 35px rgba(56, 189, 248, 0.15),
            0 15px 45px rgba(0, 0, 0, 0.4);
        }

        .about-spin-number {
          position: absolute;
          top: 13px;
          right: 15px;
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
        }

        .about-spin-icon {
          display: grid;
          place-items: center;
          margin-bottom: 12px;
          color: #38bdf8;
          filter: drop-shadow(0 0 10px rgba(56, 189, 248, 0.4));
        }

        .about-card-purple .about-spin-icon,
        .about-card-violet .about-spin-icon {
          color: #c084fc;
          filter: drop-shadow(0 0 10px rgba(192, 132, 252, 0.4));
        }

        .about-card-cyan .about-spin-icon {
          color: #67e8f9;
          filter: drop-shadow(0 0 10px rgba(103, 232, 249, 0.4));
        }

        .about-spin-card h3 {
          margin: 0 0 7px;
          color: #f1f5f9;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.6px;
        }

        .about-spin-card p {
          margin: 0;
          color: #94a3b8;
          font-size: 10px;
        }

        .about-spin-card-line {
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          height: 2px;
          background: linear-gradient(90deg, #38bdf8, #a855f7);
          opacity: 0.8;
        }

        .about-spin-caption {
          position: absolute;
          bottom: 5px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.5px;
          white-space: nowrap;
        }

        .about-spin-live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 10px rgba(52, 211, 153, 0.8);
          animation: about-live-pulse 1.8s ease-in-out infinite;
        }

        @keyframes about-live-pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }

          50% {
            opacity: 0.45;
            transform: scale(1.5);
          }
        }

        /* META STRIP */

        .about-meta-strip {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-top: 1px solid rgba(148, 163, 184, 0.16);
          border-bottom: 1px solid rgba(148, 163, 184, 0.16);
          padding: 27px 0;
          margin-bottom: 145px;
        }

        .about-meta-item {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 0 22px;
          border-right: 1px solid rgba(148, 163, 184, 0.13);
        }

        .about-meta-item:first-child {
          padding-left: 0;
        }

        .about-meta-item:last-child {
          border-right: none;
        }

        .about-meta-label {
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .about-meta-value {
          color: #e2e8f0;
          font-size: 12px;
          font-weight: 600;
        }

        /* EXPERTISE */

        .about-expertise-section {
          margin-bottom: 145px;
          scroll-margin-top: 100px;
        }

        .about-heading-row {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 30px;
          margin-bottom: 45px;
        }

        .about-heading-row .about-overline,
        .about-education-heading .about-overline {
          margin-bottom: 14px;
        }

        .about-heading-row h2,
        .about-education-heading h2 {
          margin: 0;
          font-size: clamp(34px, 4.5vw, 54px);
          line-height: 1.15;
          letter-spacing: -2px;
          font-weight: 750;
        }

        .about-heading-row > p {
          margin: 0 0 5px;
          color: #64748b;
          font-size: 12px;
          line-height: 1.9;
        }

        .about-expertise-list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          perspective: 1200px;
        }

        .about-expertise-item {
          position: relative;
          min-width: 0;
          min-height: 325px;
          border: 1px solid rgba(148, 163, 184, 0.15);
          border-radius: 18px;
          background: linear-gradient(
            145deg,
            rgba(15, 23, 42, 0.76),
            rgba(15, 23, 42, 0.36)
          );
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          overflow: hidden;
          transform-style: preserve-3d;
          transition:
            border-color 0.4s ease,
            background 0.4s ease,
            box-shadow 0.4s ease;
          will-change: transform;
        }

        .about-expertise-item:hover {
          border-color: rgba(56, 189, 248, 0.4);
          background: linear-gradient(
            145deg,
            rgba(15, 23, 42, 0.94),
            rgba(30, 41, 59, 0.5)
          );
          box-shadow:
            0 25px 70px rgba(0, 0, 0, 0.22),
            0 0 35px rgba(56, 189, 248, 0.06);
        }

        .about-item-inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          min-height: 325px;
          padding: 28px 25px;
          overflow: hidden;
        }

        .about-item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 43px;
        }

        .about-item-number {
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 1px;
        }

        .about-item-icon {
          position: absolute;
          top: 23px;
          left: 50%;
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          color: var(--about-blue);
          border: 1px solid rgba(56, 189, 248, 0.2);
          border-radius: 12px;
          background: rgba(56, 189, 248, 0.07);
          transform: translateX(-50%);
          transition: 0.4s ease;
        }

        .about-expertise-item:hover .about-item-icon {
          color: white;
          background: rgba(56, 189, 248, 0.2);
          transform: translateX(-50%) translateY(-4px);
        }

        .about-item-arrow {
          color: #64748b;
          transition: 0.3s ease;
        }

        .about-expertise-item:hover .about-item-arrow {
          color: var(--about-blue);
          transform: translate(3px, -3px);
        }

        .about-item-content {
          position: relative;
          z-index: 2;
          flex: 1;
        }

        .about-item-content h3 {
          margin: 0 0 15px;
          color: #f8fafc;
          font-size: 19px;
          font-weight: 700;
          letter-spacing: -0.6px;
        }

        .about-item-content p {
          margin: 0;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.9;
        }

        .about-item-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 27px;
        }

        .about-item-tags span {
          padding: 7px 9px;
          color: #94a3b8;
          border: 1px solid rgba(148, 163, 184, 0.13);
          border-radius: 5px;
          background: rgba(148, 163, 184, 0.04);
          font-family: 'DM Mono', monospace;
          font-size: 8px;
          letter-spacing: 0.5px;
          transition: 0.3s ease;
        }

        .about-expertise-item:hover .about-item-tags span {
          border-color: rgba(56, 189, 248, 0.2);
        }

        .about-item-glow {
          position: absolute;
          right: -90px;
          bottom: -140px;
          width: 210px;
          height: 210px;
          border-radius: 50%;
          background: rgba(56, 189, 248, 0.12);
          filter: blur(75px);
          opacity: 0;
          transition: opacity 0.5s ease;
          pointer-events: none;
        }

        .about-expertise-item:hover .about-item-glow {
          opacity: 1;
        }

        /* EDUCATION */

        .about-education {
          margin-bottom: 125px;
        }

        .about-education-heading {
          margin-bottom: 38px;
        }

        .about-education-content {
          position: relative;
          display: flex;
          align-items: center;
          gap: 28px;
          padding: 32px 35px;
          border-top: 1px solid rgba(148, 163, 184, 0.2);
          border-bottom: 1px solid rgba(148, 163, 184, 0.2);
          background: linear-gradient(
            90deg,
            rgba(56, 189, 248, 0.045),
            transparent 70%
          );
          transition: background 0.4s ease;
        }

        .about-education-content:hover {
          background: linear-gradient(
            90deg,
            rgba(56, 189, 248, 0.09),
            transparent 80%
          );
        }

        .about-education-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 58px;
          height: 58px;
          color: var(--about-blue);
          border: 1px solid rgba(56, 189, 248, 0.25);
          border-radius: 14px;
          background: rgba(56, 189, 248, 0.07);
        }

        .about-education-details {
          flex: 1;
        }

        .about-education-date {
          color: var(--about-blue);
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 1.5px;
        }

        .about-education-details h3 {
          margin: 9px 0 5px;
          color: #f8fafc;
          font-size: 20px;
          font-weight: 700;
        }

        .about-education-details p {
          margin: 0 0 7px;
          color: #cbd5e1;
          font-size: 13px;
        }

        .about-education-institute {
          color: #64748b;
          font-size: 11px;
        }

        .about-education-status {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #94a3b8;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .about-education-status span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 12px rgba(52, 211, 153, 0.7);
          animation: about-status-pulse 2s infinite;
        }

        @keyframes about-status-pulse {
          0%, 100% {
            opacity: 1;
            box-shadow: 0 0 12px rgba(52, 211, 153, 0.7);
          }

          50% {
            opacity: 0.5;
            box-shadow: 0 0 4px rgba(52, 211, 153, 0.3);
          }
        }

        /* TECHNOLOGY MARQUEE */

        .about-tech-section {
          margin-bottom: 130px;
          overflow: hidden;
        }

        .about-tech-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
        }

        .about-tech-heading .about-overline {
          margin: 0;
        }

        .about-tech-caption {
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .about-tech-track {
          position: relative;
          width: 100%;
          overflow: hidden;
          padding: 20px 0;
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          border-bottom: 1px solid rgba(148, 163, 184, 0.12);
          mask-image: linear-gradient(
            to right,
            transparent,
            black 7%,
            black 93%,
            transparent
          );
        }

        .about-tech-content {
          display: flex;
          align-items: center;
          gap: 35px;
          width: max-content;
          animation: about-marquee 35s linear infinite;
        }

        .about-tech-track:hover .about-tech-content {
          animation-play-state: paused;
        }

        .about-tech-tag {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #cbd5e1;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 1.2px;
          white-space: nowrap;
          transition: color 0.3s ease;
        }

        .about-tech-tag:hover {
          color: var(--about-blue);
        }

        .about-tech-dot {
          width: 5px;
          height: 5px;
          flex-shrink: 0;
          border-radius: 50%;
          background: var(--about-purple);
          box-shadow: 0 0 10px rgba(168, 85, 247, 0.5);
        }

        @keyframes about-marquee {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        /* CLOSING */

        .about-closing {
          position: relative;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
          padding-top: 35px;
          border-top: 1px solid rgba(148, 163, 184, 0.18);
        }

        .about-closing-line {
          position: absolute;
          top: -1px;
          left: 0;
          width: 90px;
          height: 1px;
          background: linear-gradient(
            90deg,
            var(--about-blue),
            var(--about-purple)
          );
        }

        .about-closing-content > span {
          display: inline-block;
          margin-bottom: 20px;
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .about-closing-content h2 {
          margin: 0;
          color: #e2e8f0;
          font-size: clamp(26px, 4vw, 43px);
          line-height: 1.35;
          letter-spacing: -1.5px;
        }

        .about-contact-link {
          display: grid;
          place-items: center;
          width: 58px;
          height: 58px;
          flex-shrink: 0;
          color: #fff;
          border: 1px solid rgba(56, 189, 248, 0.35);
          border-radius: 50%;
          background: rgba(56, 189, 248, 0.08);
          transition: 0.4s ease;
        }

        .about-contact-link:hover {
          color: #050510;
          background: var(--about-blue);
          border-color: var(--about-blue);
          transform: rotate(45deg);
          box-shadow: 0 0 30px rgba(56, 189, 248, 0.25);
        }

        /* =========================================
           RESPONSIVE
        ========================================= */

        @media (max-width: 950px) {
          .about-intro {
            grid-template-columns: 1fr 0.8fr;
            gap: 45px;
          }

          .about-intro-left h1 {
            font-size: clamp(45px, 6vw, 65px);
            letter-spacing: -3px;
          }

          .about-expertise-list {
            grid-template-columns: 1fr 1fr;
          }

          .about-expertise-item:last-child {
            grid-column: 1 / -1;
            min-height: 270px;
          }

          .about-expertise-item:last-child .about-item-inner {
            min-height: 270px;
          }

          .about-spin-stage {
            --carousel-radius: 220px;
          }

          .about-spin-card {
            width: 180px;
          }
        }

        @media (max-width: 700px) {
          .about-premium {
            padding: 95px 0 75px;
          }

          .about-container {
            width: calc(100% - 38px);
          }

          .about-section-label {
            margin-bottom: 55px;
            font-size: 9px;
          }

          .about-label-muted {
            font-size: 8px;
          }

          .about-intro {
            grid-template-columns: 1fr;
            gap: 28px;
            margin-bottom: 35px;
          }

          .about-intro-left h1 {
            font-size: clamp(43px, 11vw, 66px);
            line-height: 1.12;
            letter-spacing: -3px;
          }

          .about-mobile-break {
            display: block;
          }

          .about-intro-right {
            max-width: 520px;
            padding-top: 0;
          }

          .about-intro-right p {
            font-size: 13px;
          }

          .about-intro-right p:first-of-type {
            font-size: 14px;
          }

          /* MOBILE CAROUSEL */

          .about-spin-section {
            margin: 0 0 75px;
            padding: 35px 0 15px;
          }

          .about-spin-heading h2 {
            font-size: 33px;
          }

          .about-spin-heading p {
            padding: 0 12px;
            font-size: 12px;
          }

          .about-spin-stage {
            --carousel-radius: 175px;
            height: 370px;
            perspective: 900px;
          }

          .about-spin-card {
            width: 145px;
            min-height: 125px;
            padding: 13px;
          }

          .about-spin-card h3 {
            font-size: 9px;
          }

          .about-spin-card p {
            font-size: 9px;
          }

          .about-spin-core {
            width: 68px;
            height: 68px;
          }

          .about-core-icon {
            width: 30px;
            height: 30px;
          }

          .about-spin-orbit {
            width: 160px;
            height: 160px;
          }

          .orbit-two {
            width: 200px;
            height: 200px;
          }

          .about-spin-caption {
            font-size: 7px;
            letter-spacing: 1px;
          }

          /* META */

          .about-meta-strip {
            grid-template-columns: 1fr 1fr;
            row-gap: 25px;
            padding: 24px 0;
            margin-bottom: 95px;
          }

          .about-meta-item {
            padding: 0 12px;
          }

          .about-meta-item:nth-child(odd) {
            padding-left: 0;
          }

          .about-meta-item:nth-child(even) {
            border-right: none;
          }

          .about-meta-value {
            font-size: 11px;
          }

          /* EXPERTISE */

          .about-expertise-section {
            margin-bottom: 95px;
          }

          .about-heading-row {
            align-items: start;
            flex-direction: column;
            gap: 15px;
            margin-bottom: 30px;
          }

          .about-heading-row h2,
          .about-education-heading h2 {
            font-size: 38px;
          }

          .about-expertise-list {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .about-expertise-item,
          .about-expertise-item:last-child {
            min-height: 285px;
            grid-column: auto;
          }

          .about-item-inner,
          .about-expertise-item:last-child .about-item-inner {
            min-height: 285px;
            padding: 25px 23px;
          }

          .about-item-top {
            margin-bottom: 35px;
          }

          .about-item-content h3 {
            font-size: 18px;
          }

          .about-item-content p {
            font-size: 12px;
          }

          /* EDUCATION */

          .about-education {
            margin-bottom: 90px;
          }

          .about-education-content {
            align-items: flex-start;
            flex-wrap: wrap;
            gap: 18px;
            padding: 25px 17px;
          }

          .about-education-icon {
            width: 48px;
            height: 48px;
          }

          .about-education-details {
            min-width: 0;
          }

          .about-education-details h3 {
            font-size: 17px;
          }

          .about-education-details p {
            font-size: 12px;
          }

          .about-education-institute {
            line-height: 1.8;
          }

          .about-education-status {
            margin-left: 66px;
            font-size: 8px;
          }

          /* TECHNOLOGY */

          .about-tech-section {
            margin-bottom: 90px;
          }

          .about-tech-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 10px;
          }

          .about-tech-content {
            gap: 25px;
          }

          .about-tech-tag {
            font-size: 9px;
          }

          /* CLOSING */

          .about-closing-content h2 {
            font-size: 27px;
          }

          .about-contact-link {
            width: 48px;
            height: 48px;
          }

          .about-orb {
            width: 260px;
            height: 260px;
            filter: blur(90px);
          }
        }

        @media (max-width: 380px) {
          .about-container {
            width: calc(100% - 30px);
          }

          .about-intro-left h1 {
            font-size: 40px;
          }

          .about-meta-value {
            font-size: 10px;
          }

          .about-education-content {
            gap: 13px;
          }

          .about-education-status {
            margin-left: 61px;
          }

          .about-spin-stage {
            --carousel-radius: 150px;
            height: 340px;
          }

          .about-spin-card {
            width: 130px;
          }
        }

        /* ACCESSIBILITY */

        @media (prefers-reduced-motion: reduce) {
          .about-premium *:not(.about-spin-ring),
          .about-premium *:not(.about-spin-ring)::before,
          .about-premium *:not(.about-spin-ring)::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }

          /* Keep the main carousel animation active. */
          .about-premium .about-spin-stage .about-spin-ring {
            animation: architverse-ring-rotation 28s linear infinite !important;
          }
        }

      `}</style>
    </section>
  );
}
