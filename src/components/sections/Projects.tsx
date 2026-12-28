import { useEffect, useRef, useState } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  Activity,
  Blocks,
  Building2,
  FileText,
  Loader2,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { CSSProperties, MouseEvent } from "react";

import { supabase } from "../../lib/supabase";

/* =========================================
   TYPES
========================================= */

interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  github_url?: string;
  demo_url?: string;
  pdf_url?: string;
  image_url?: string;
  category?: string;
  sort_order?: number;
  created_at?: string;
}

interface Theme {
  icon: LucideIcon;
  color: string;
  glow: string;
  gradient: string;
}

/* =========================================
   FALLBACK PROJECTS
========================================= */

const fallbackProjects: Project[] = [
  {
    id: "day-tracker",
    title: "DAY-TRACKER",
    category: "AI PRODUCTIVITY PLATFORM",
    description:
      "An intelligent productivity ecosystem combining academic planning, fitness tracking, lifestyle management and AI-powered recommendations into one unified platform.",
    technologies: [
      "React",
      "TypeScript",
      "Node.js",
      "MongoDB",
      "Gemini API",
      "Tailwind CSS",
    ],
    github_url: "https://github.com/VENM-CYBER/DAY-TRACKER",
    demo_url: "https://day-tracker-zwh8.vercel.app",
  },
  {
    id: "agritrace",
    title: "AGRITRACE",
    category: "BLOCKCHAIN × EXPLAINABLE AI",
    description:
      "A transparent agricultural supply-chain intelligence platform combining blockchain traceability and explainable AI to identify anomalies and improve trust across agricultural ecosystems.",
    technologies: [
      "Next.js",
      "TypeScript",
      "Blockchain",
      "Explainable AI",
      "MySQL",
      "Tailwind CSS",
    ],
    github_url:
      "https://github.com/AgriTrace-Intelligence-SIH/agritrace-intelligence",
  },
  {
    id: "campusmind",
    title: "CAMPUSMIND AI",
    category: "AUTONOMOUS MULTIMODAL AI",
    description:
      "An autonomous campus facility-management agent that transforms text, image and voice reports into structured maintenance tickets using multimodal AI, computer vision and IoT intelligence.",
    technologies: [
      "Python",
      "FastAPI",
      "React",
      "Gemini API",
      "YOLO11",
      "OpenCV",
      "IoT",
    ],
  },
];

/* =========================================
   THEMES
========================================= */

const themes: Theme[] = [
  {
    icon: Activity,
    color: "#b58aff",
    glow: "rgba(168,85,247,0.18)",
    gradient: "from-purple-500/20",
  },
  {
    icon: Blocks,
    color: "#65e6a6",
    glow: "rgba(34,197,94,0.15)",
    gradient: "from-green-500/20",
  },
  {
    icon: Building2,
    color: "#55d9ff",
    glow: "rgba(6,182,212,0.17)",
    gradient: "from-cyan-500/20",
  },
];

/* =========================================
   ANIMATIONS
========================================= */

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.16,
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
      duration: 0.75,
      ease: "easeOut" as const,
    },
  },
};

/* =========================================
   PROJECT CARD
========================================= */

function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothX = useSpring(mouseX, {
    stiffness: 160,
    damping: 22,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 160,
    damping: 22,
  });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);

  const theme = themes[index % themes.length];
  const Icon = theme.icon;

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

    glowX.set((x / rect.width) * 100);
    glowY.set((y / rect.height) * 100);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);

    glowX.set(50);
    glowY.set(50);
  };

  const mouseGlow = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(350px circle at ${x}% ${y}%, ${theme.glow}, transparent 75%)`
  );

  return (
    <motion.article
      variants={itemVariants}
      className="project-card-wrapper group relative"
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
          "--project-glow": theme.glow,
          "--glow-x": glowX,
          "--glow-y": glowY,
        } as CSSProperties}
        className="project-card relative flex h-full flex-col overflow-hidden"
      >
        {/* CARD BACKGROUND */}

        <div className="project-card-background absolute inset-0" />

        {/* MOUSE FOLLOWING GLOW */}

        <motion.div
          className="project-mouse-glow pointer-events-none absolute inset-0"
          style={{
            background: mouseGlow,
          }}
        />

        {/* TOP DECORATIVE LINE */}

        <div
          className="project-top-line absolute left-8 right-8 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${theme.color}, transparent)`,
          }}
        />

        {/* CONTENT */}

        <div
          className="project-card-content relative z-10 flex h-full flex-col"
          style={{ transform: "translateZ(25px)" }}
        >
          {/* HEADER */}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="project-icon-box"
                style={{
                  color: theme.color,
                  borderColor: `${theme.color}35`,
                }}
              >
                <Icon size={21} strokeWidth={1.7} />
              </div>

              <span className="project-index">
                SELECTED PROJECT
              </span>
            </div>

            <span
              className="project-number"
              style={{ color: `${theme.color}70` }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          {/* PROJECT INFORMATION */}

          <div className="project-main-info">
            <span
              className="project-category"
              style={{ color: theme.color }}
            >
              <span
                className="project-category-dot"
                style={{ background: theme.color }}
              />

              {project.category || "ENGINEERING PROJECT"}
            </span>

            <h3 className="project-title">
              {project.title}
            </h3>

            <p className="project-description">
              {project.description}
            </p>
          </div>

          {/* TECHNOLOGIES */}

          <div className="project-stack">
            <div className="project-stack-heading">
              <Code2 size={14} />

              <span>TECH STACK</span>
            </div>

            <div className="project-tags">
              {(Array.isArray(project.technologies)
                ? project.technologies
                : []
              ).map((technology) => (
                <span
                  key={technology}
                  className="project-tag"
                >
                  {technology}
                </span>
              ))}
            </div>
          </div>

          {/* FOOTER */}

          <div className="project-card-footer">
            <div className="project-links">
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link"
                  aria-label={`View ${project.title} source code on GitHub`}
                >
                  GitHub
                  <ExternalLink size={13} />
                </a>
              )}

              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link project-link-primary"
                  style={{ color: theme.color }}
                  aria-label={`View ${project.title} live preview`}
                >
                  Live Preview
                  <ArrowUpRight size={15} />
                </a>
              )}

              {project.pdf_url && (
                <a
                  href={project.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link"
                  aria-label={`View ${project.title} report`}
                >
                  Report
                  <FileText size={13} />
                </a>
              )}
            </div>

            <div
              className="project-arrow"
              style={{
                color: theme.color,
                borderColor: `${theme.color}35`,
              }}
            >
              <ArrowUpRight size={19} />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

/* =========================================
   PROJECTS SECTION
========================================= */

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchProjects = async () => {
      try {
        setLoading(true);

        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true });

        if (error) throw error;

        if (!active) return;

        if (data && data.length > 0) {
          setProjects(
            data.map((project) => ({
              ...project,
              technologies: Array.isArray(project.technologies)
                ? project.technologies
                : [],
            }))
          );

          setUsingFallback(false);
        } else {
          setProjects(fallbackProjects);
          setUsingFallback(true);
        }
      } catch (error) {
        console.warn(
          "Supabase unavailable. Using local projects.",
          error
        );

        if (!active) return;

        setProjects(fallbackProjects);
        setUsingFallback(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProjects();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="projects"
      className="projects-premium relative overflow-hidden"
    >
      {/* BACKGROUND */}

      <div className="projects-ambient projects-ambient-one" />
      <div className="projects-ambient projects-ambient-two" />
      <div className="projects-grid-bg" />

      <div className="projects-inner relative z-10 mx-auto max-w-7xl">
        {/* SECTION HEADER */}

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
          variants={containerVariants}
          className="projects-heading"
        >
          <motion.div
            variants={itemVariants}
            className="projects-eyebrow"
          >
            <span className="projects-eyebrow-line" />
            <span>PORTFOLIO / 03</span>
            <span className="projects-eyebrow-line" />
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="projects-heading-layout"
          >
            <div>
              <p className="projects-overline">
                IDEAS INTO ENGINEERING
              </p>

              <h2 className="projects-title">
                Selected{" "}
                <span>Works.</span>
              </h2>

              <p className="projects-subtitle">
                Building intelligent experiences through
                artificial intelligence, software engineering
                and emerging technologies.
              </p>
            </div>

            <div className="projects-total">
              <span className="projects-total-number">
                {String(projects.length).padStart(2, "0")}
              </span>

              <div>
                <span>FEATURED</span>
                <span>PROJECTS</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* LOADING */}

        {loading && (
          <div className="projects-loading">
            <Loader2 className="animate-spin text-cyan-400" size={25} />
            <span>Loading selected works...</span>
          </div>
        )}

        {/* PROJECT GRID */}

        {!loading && projects.length > 0 && (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: false,
              amount: 0.05,
            }}
            variants={containerVariants}
            className="projects-grid"
          >
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
              />
            ))}
          </motion.div>
        )}

        {/* EMPTY */}

        {!loading && projects.length === 0 && (
          <div className="projects-empty">
            <Code2 size={35} />
            <h3>More work is coming.</h3>
            <p>New projects are currently being developed.</p>
          </div>
        )}

        {/* FOOTER */}

        {!loading && projects.length > 0 && (
          <div className="projects-bottom">
            <div className="projects-bottom-left">
              <span className="projects-bottom-dot" />
              <span>ARCHITVERSE / PROJECT ARCHIVE</span>
            </div>

            <span className="projects-bottom-right">
              {usingFallback
                ? "LOCAL PROJECT DATA"
                : "LIVE PROJECT DATA"}
            </span>
          </div>
        )}
      </div>

      {/* COMPONENT CSS */}

      <style>{`
        .projects-premium {
          isolation: isolate;
          padding: 125px 6%;
          background: transparent;
        }

        .projects-inner {
          width: 100%;
        }

        .projects-ambient {
          position: absolute;
          z-index: -1;
          width: 440px;
          height: 440px;
          border-radius: 50%;
          filter: blur(140px);
          pointer-events: none;
        }

        .projects-ambient-one {
          top: 12%;
          left: -250px;
          background: rgba(139, 92, 246, .10);
        }

        .projects-ambient-two {
          bottom: 4%;
          right: -250px;
          background: rgba(6, 182, 212, .09);
        }

        .projects-grid-bg {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: .025;
          background-image:
            linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px);
          background-size: 75px 75px;
        }

        /* HEADER */

        .projects-heading {
          margin-bottom: 76px;
        }

        .projects-eyebrow {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 38px;
          color: #7dd3fc;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: .3em;
        }

        .projects-eyebrow-line {
          width: 34px;
          height: 1px;
          background: #38bdf8;
          opacity: .7;
        }

        .projects-heading-layout {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 35px;
        }

        .projects-overline {
          margin-bottom: 15px;
          color: #777b91;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: .25em;
        }

        .projects-title {
          color: #fff;
          font-size: clamp(42px, 6vw, 72px);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -.065em;
        }

        .projects-title span {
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

        .projects-subtitle {
          max-width: 570px;
          margin-top: 22px;
          color: #9294a5;
          font-size: 14px;
          line-height: 2;
        }

        .projects-total {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 17px 22px;
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 16px;
          background: rgba(255,255,255,.025);
          backdrop-filter: blur(15px);
          flex-shrink: 0;
        }

        .projects-total-number {
          color: white;
          font-size: 40px;
          font-weight: 700;
          letter-spacing: -.06em;
        }

        .projects-total div {
          display: flex;
          flex-direction: column;
          gap: 4px;
          color: #777b91;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .15em;
        }

        /* GRID */

        .projects-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 27px;
          align-items: stretch;
        }

        .project-card-wrapper {
          min-width: 0;
          height: 100%;
        }

        /* CARD */

        .project-card {
          min-height: 480px;
          height: 100%;
          padding: 31px;
          border: 1px solid rgba(255,255,255,.095);
          border-radius: 23px;
          background: rgba(12,13,24,.76);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          box-shadow:
            0 15px 50px rgba(0,0,0,.15),
            inset 0 1px rgba(255,255,255,.035);
          transition:
            border-color .4s ease,
            box-shadow .4s ease,
            background .4s ease;
        }

        .project-card:hover {
          border-color: rgba(148,163,184,.24);
          background: rgba(16,18,32,.92);
          box-shadow:
            0 25px 70px rgba(0,0,0,.3),
            inset 0 1px rgba(255,255,255,.08);
        }

        .project-card-background {
          background:
            radial-gradient(
              circle at 90% 0%,
              rgba(255,255,255,.035),
              transparent 45%
            ),
            linear-gradient(
              145deg,
              rgba(255,255,255,.018),
              transparent 65%
            );
        }

        .project-mouse-glow {
          opacity: .8;
          transition: opacity .3s ease;
        }

        .project-card:hover .project-mouse-glow {
          opacity: 1;
        }

        .project-card-content {
          min-height: 416px;
        }

        .project-icon-box {
          display: grid;
          width: 43px;
          height: 43px;
          place-items: center;
          border: 1px solid;
          border-radius: 13px;
          background: rgba(255,255,255,.035);
        }

        .project-index {
          color: #777b91;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .18em;
        }

        .project-number {
          font-family: 'DM Mono', monospace;
          font-size: 27px;
          font-weight: 500;
          letter-spacing: -.06em;
        }

        .project-main-info {
          margin-top: 42px;
        }

        .project-category {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 15px;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .15em;
        }

        .project-category-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          box-shadow: 0 0 12px currentColor;
        }

        .project-title {
          color: #f8fafc;
          font-size: clamp(23px, 2.4vw, 31px);
          font-weight: 750;
          line-height: 1.2;
          letter-spacing: -.045em;
          overflow-wrap: anywhere;
          transition: transform .35s ease;
        }

        .project-card:hover .project-title {
          transform: translateX(4px);
        }

        .project-description {
          max-width: 490px;
          margin-top: 17px;
          color: #9294a5;
          font-size: 12px;
          line-height: 1.95;
        }

        /* TECH STACK */

        .project-stack {
          margin-top: 30px;
        }

        .project-stack-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 13px;
          color: #74788c;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .18em;
        }

        .project-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .project-tag {
          padding: 7px 10px;
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 7px;
          background: rgba(255,255,255,.035);
          color: #b5b7c5;
          font-size: 10px;
          transition: all .25s ease;
        }

        .project-tag:hover {
          border-color: rgba(255,255,255,.22);
          background: rgba(255,255,255,.08);
          color: white;
          transform: translateY(-2px);
        }

        /* FOOTER */

        .project-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-top: auto;
          padding-top: 22px;
          border-top: 1px solid rgba(255,255,255,.08);
        }

        .project-links {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
        }

        .project-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #a0a2b0;
          font-size: 11px;
          transition: color .25s ease;
        }

        .project-link:hover {
          color: white;
        }

        .project-link-primary {
          font-weight: 700;
        }

        .project-arrow {
          display: grid;
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid;
          border-radius: 50%;
          background: rgba(255,255,255,.025);
          transition: all .35s ease;
        }

        .project-card:hover .project-arrow {
          background: rgba(255,255,255,.08);
          transform: translate(3px,-3px);
        }

        /* LOADING / EMPTY */

        .projects-loading {
          display: flex;
          min-height: 280px;
          align-items: center;
          justify-content: center;
          gap: 13px;
          color: #9294a5;
          font-size: 13px;
        }

        .projects-empty {
          padding: 75px 25px;
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 20px;
          text-align: center;
          color: #9294a5;
        }

        .projects-empty h3 {
          margin-top: 18px;
          color: white;
          font-size: 20px;
        }

        .projects-empty p {
          margin-top: 8px;
          font-size: 13px;
        }

        /* BOTTOM */

        .projects-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-top: 65px;
          padding-top: 24px;
          border-top: 1px solid rgba(255,255,255,.08);
        }

        .projects-bottom-left {
          display: flex;
          align-items: center;
          gap: 11px;
          color: #696d80;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .18em;
        }

        .projects-bottom-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #67e8a5;
          box-shadow: 0 0 12px rgba(103,232,165,.6);
        }

        .projects-bottom-right {
          color: #64697d;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: .15em;
        }

        /* TABLET */

        @media (max-width: 900px) {
          .projects-premium {
            padding: 100px 5%;
          }

          .projects-grid {
            gap: 19px;
          }

          .project-card {
            padding: 25px;
          }

          .project-card-content {
            min-height: 440px;
          }

          .project-main-info {
            margin-top: 32px;
          }
        }

        /* MOBILE */

        @media (max-width: 650px) {
          .projects-premium {
            padding: 85px 20px;
          }

          .projects-heading {
            margin-bottom: 48px;
          }

          .projects-eyebrow {
            margin-bottom: 27px;
            font-size: 9px;
          }

          .projects-heading-layout {
            align-items: flex-start;
          }

          .projects-title {
            font-size: clamp(39px, 11vw, 55px);
          }

          .projects-subtitle {
            font-size: 12px;
            line-height: 1.9;
          }

          .projects-total {
            display: none;
          }

          .projects-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .project-card {
            min-height: 0;
            padding: 24px 21px;
            border-radius: 19px;
          }

          .project-card-content {
            min-height: 410px;
          }

          .project-main-info {
            margin-top: 32px;
          }

          .project-title {
            font-size: 26px;
          }

          .project-description {
            font-size: 12px;
            line-height: 1.9;
          }

          .project-stack {
            margin-top: 25px;
          }

          .project-card-footer {
            padding-top: 19px;
          }

          .project-links {
            gap: 13px;
          }

          .project-link {
            font-size: 10px;
          }

          .projects-bottom {
            align-items: flex-start;
            flex-direction: column;
            margin-top: 42px;
          }
        }

        /* SMALL MOBILE */

        @media (max-width: 380px) {
          .projects-premium {
            padding-right: 15px;
            padding-left: 15px;
          }

          .project-card {
            padding: 20px 17px;
          }

          .project-index {
            font-size: 8px;
          }

          .project-title {
            font-size: 23px;
          }

          .project-links {
            gap: 10px;
          }

          .project-tag {
            padding: 6px 8px;
            font-size: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .project-card,
          .project-title,
          .project-arrow,
          .project-tag {
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}