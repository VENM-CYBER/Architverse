import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Network,
  Menu,
  X,
  Sparkles,
  Mail,
  FileText,
} from "lucide-react";

import StarField from "./components/three/StarField";
import Preloader from "./components/preloader/Preloader";

import About from "./components/sections/About";
import Skills from "./components/sections/Skills";
import Experience from "./components/sections/Experience";
import Projects from "./components/sections/Projects";
import Contact from "./components/sections/Contact";

import ArchitAI from "./components/chatbot/ArchitAI";

import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";

import "./App.css";

const Resume = () => (
  <main aria-label="Resume">
    <iframe
      title="Resume"
      src="/resume.pdf"
      style={{ width: "100%", height: "100vh", border: 0 }}
    />
  </main>
);

// =========================================
// NAVIGATION
// =========================================

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  {
    label: "Resume",
    href: "/resume",
    icon: FileText,
  },
  { label: "Contact", href: "#contact" },
];

export default function App() {
  const currentPath =
    window.location.pathname.replace(/\/+$/, "") || "/";

  // =========================================
  // ADMIN ROUTING
  // =========================================

  if (currentPath === "/admin/login") {
    return <AdminLogin />;
  }

  if (currentPath === "/admin") {
    return <Admin />;
  }

  // =========================================
  // PUBLIC RESUME ROUTING
  // =========================================

  if (currentPath === "/resume") {
    return <Resume />;
  }

  // =========================================
  // PORTFOLIO STATE
  // =========================================

  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setLoading(false);
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      {/* ================= PRELOADER ================= */}

      <AnimatePresence>
        {loading && (
          <Preloader onComplete={handlePreloaderComplete} />
        )}
      </AnimatePresence>

      {/* ================= BACKGROUND ================= */}

      <div className="background">
        <div className="background-gradient" />
        <div className="background-glow" />

        <StarField />

        <div className="noise-overlay" />
      </div>

      <div className="app-content">

        {/* ================= NAVBAR ================= */}

        <motion.header
          className="navbar"
          initial={{ opacity: 0, y: -25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="navbar-container">

            {/* LOGO */}

            <a
              href="#home"
              className="navbar-logo"
              onClick={closeMenu}
            >
              <span className="logo-bracket">&lt;</span>
              ARCHIT
              <span className="logo-highlight">VERSE</span>
              <span className="logo-bracket">/&gt;</span>
            </a>

            {/* DESKTOP NAVIGATION */}

            <nav className="desktop-nav">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className="nav-link"
                  >
                    {item.label}

                    {item.label === "Resume" && Icon && (
                      <Icon
                        size={13}
                        style={{ marginLeft: 5 }}
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* CONTACT BUTTON */}

            <a
              href="#contact"
              className="navbar-contact"
            >
              Let's Talk
              <ArrowUpRight size={16} />
            </a>

            {/* MOBILE MENU BUTTON */}

            <button
              className="mobile-menu-button"
              onClick={() =>
                setMenuOpen((previous) => !previous)
              }
              aria-label={
                menuOpen ? "Close menu" : "Open menu"
              }
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X size={24} />
              ) : (
                <Menu size={24} />
              )}
            </button>

          </div>

          {/* MOBILE NAVIGATION */}

          <AnimatePresence>
            {menuOpen && (
              <motion.nav
                className="mobile-nav"
                initial={{
                  opacity: 0,
                  height: 0,
                }}
                animate={{
                  opacity: 1,
                  height: "auto",
                }}
                exit={{
                  opacity: 0,
                  height: 0,
                }}
                transition={{ duration: 0.3 }}
              >
                {navigation.map((item, index) => (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    className="mobile-nav-link"
                    initial={{
                      opacity: 0,
                      x: -15,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      delay: index * 0.05,
                    }}
                    onClick={closeMenu}
                  >
                    <span>
                      {item.label}
                    </span>

                    <ArrowUpRight size={16} />
                  </motion.a>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.header>

        {/* ================= HERO ================= */}

        <main>

          <section
            id="home"
            className="hero-section"
          >

            <div className="hero-container">

              <motion.div
                className="hero-content"
                initial={{
                  opacity: 0,
                  y: 35,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.9,
                  delay: 0.4,
                }}
              >

                <div className="hero-status">
                  <span className="status-indicator" />
                  <span>
                    AVAILABLE FOR OPPORTUNITIES
                  </span>
                </div>

                <p className="hero-eyebrow">
                  HELLO, I'M
                </p>

                <h1 className="hero-title">
                  Archit
                  <span className="hero-title-highlight">
                    {" "}Deep.
                  </span>
                </h1>

                <h2 className="hero-subtitle">
                  Aspiring AI Engineer
                  <span className="hero-subtitle-divider">
                    {" / "}
                  </span>
                  ML Engineer
                </h2>

                <p className="hero-description">
                  Exploring the intersection of Artificial Intelligence,
                  Machine Learning, Software Engineering and Cybersecurity.
                  Building intelligent solutions that connect technology
                  with real-world problems.
                </p>

                <div className="hero-tags">
                  <span>Generative AI</span>
                  <span>LLMs</span>
                  <span>RAG</span>
                  <span>Machine Learning</span>
                  <span>Cybersecurity</span>
                </div>

                <div className="hero-actions">

                  <a
                    href="#projects"
                    className="hero-primary-button"
                  >
                    Explore My Work
                    <ArrowUpRight size={18} />
                  </a>

                  <a
                    href="#contact"
                    className="hero-secondary-button"
                  >
                    <Mail size={17} />
                    Get In Touch
                  </a>

                </div>

                {/* RESUME QUICK LINK */}

                <a
                  href="/resume"
                  className="hero-resume-link"
                >
                  <FileText size={16} />
                  View My Resume
                  <ArrowUpRight size={15} />
                </a>

                <div className="hero-scroll">
                  <ArrowDown size={15} />
                  <span>SCROLL TO EXPLORE</span>
                </div>

              </motion.div>

              {/* HERO ORBIT */}

              <motion.div
                className="hero-visual"
                initial={{
                  opacity: 0,
                  scale: 0.8,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 1.2,
                  delay: 0.5,
                }}
              >

                <div className="hero-orbit orbit-one" />
                <div className="hero-orbit orbit-two" />
                <div className="hero-orbit orbit-three" />

                <div className="hero-core">
                  <div className="hero-core-inner">
                    <span className="hero-core-symbol">
                      A<span>.</span>
                    </span>

                    <span className="hero-core-label">
                      ARCHITVERSE
                    </span>
                  </div>
                </div>

                <motion.div
                  className="orbit-icon orbit-icon-one"
                  animate={{
                    y: [0, -12, 0],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Code2 size={22} />
                </motion.div>

                <motion.div
                  className="orbit-icon orbit-icon-two"
                  animate={{
                    y: [0, 12, 0],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Network size={22} />
                </motion.div>

                <motion.div
                  className="orbit-icon orbit-icon-three"
                  animate={{
                    y: [0, -10, 0],
                  }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Sparkles size={22} />
                </motion.div>

              </motion.div>

            </div>

            <div className="hero-bottom-line">
              <span>
                AI • TECHNOLOGY • INNOVATION
              </span>

              <span>01 / 06</span>
            </div>

          </section>

          {/* ================= ABOUT ================= */}

          <About />

          {/* ================= SKILLS ================= */}

          <Skills />

          {/* ================= EXPERIENCE ================= */}

          <Experience />

          {/* ================= PROJECTS ================= */}

          <Projects />

          {/* ================= CONTACT ================= */}

          <Contact />

        </main>

        {/* ================= FOOTER ================= */}

        <footer className="site-footer">

          <div className="footer-container">

            <a
              href="#home"
              className="footer-logo"
            >
              &lt;ARCHIT<span>VERSE</span>/&gt;
            </a>

            <p className="footer-description">
              Building ideas. Exploring intelligence.
              Creating what's next.
            </p>

            <div className="footer-bottom">

              <span>
                © {new Date().getFullYear()} Archit Deep.
                All rights reserved.
              </span>

              <div className="footer-links">
                <a href="/resume">
                  Resume
                </a>

                <a href="#home">
                  Back to top ↑
                </a>
              </div>

            </div>

          </div>

        </footer>

      </div>

      {/* ================= ARCHIT AI ================= */}

      <ArchitAI />

    </>
  );
}