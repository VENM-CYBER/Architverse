import {
  lazy,
  Suspense,
  useCallback,
  useState,
} from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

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

// =========================================
// LAZY LOADED COMPONENTS
// =========================================

const StarField = lazy(
  () => import("./components/three/StarField")
);

const About = lazy(
  () => import("./components/sections/About")
);

const Skills = lazy(
  () => import("./components/sections/Skills")
);

const Experience = lazy(
  () => import("./components/sections/Experience")
);

const Projects = lazy(
  () => import("./components/sections/Projects")
);

const Contact = lazy(
  () => import("./components/sections/Contact")
);

const ArchitAI = lazy(
  () => import("./components/chatbot/ArchitAI")
);

const Admin = lazy(
  () => import("./pages/Admin")
);

const AdminLogin = lazy(
  () => import("./pages/AdminLogin")
);

// Preloader remains eagerly loaded.
import Preloader from "./components/preloader/Preloader";

import "./App.css";

// =========================================
// LOADING FALLBACK
// =========================================

const LoadingFallback = () => (
  <div
    className="app-loading-fallback"
    aria-hidden="true"
  />
);

// =========================================
// RESUME
// =========================================

const Resume = () => {
  const resumeUrl =
    "https://szfznlpublsjnehymrir.supabase.co/storage/v1/object/public/certificates/resume/current-resume.pdf";

  return (
    <main
      aria-label="Resume"
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "#050510",
      }}
    >
      <iframe
        title="Archit Deep Resume"
        src={`${resumeUrl}?v=${Date.now()}`}
        style={{
          width: "100%",
          height: "100vh",
          border: 0,
        }}
      />
    </main>
  );
};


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

// =========================================
// APP
// =========================================

export default function App() {
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  const currentPath =
    window.location.pathname.replace(/\/+$/, "") || "/";

  // =========================================
  // CALLBACKS
  // =========================================

  const handlePreloaderComplete = useCallback(() => {
    setLoading(false);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setMenuOpen((previous) => !previous);
  }, []);

  // =========================================
  // ADMIN ROUTING
  // =========================================

  if (currentPath === "/admin/login") {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <AdminLogin />
      </Suspense>
    );
  }

  if (currentPath === "/admin") {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Admin />
      </Suspense>
    );
  }

  // =========================================
  // RESUME ROUTING
  // =========================================

  if (currentPath === "/resume") {
    return <Resume />;
  }

  // =========================================
  // ANIMATION SETTINGS
  // =========================================

  const entranceTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        duration: 0.45,
        ease: "easeOut" as const,
      };

  const orbitAnimation = shouldReduceMotion
    ? { y: 0 }
    : {
        y: [0, -9, 0],
      };

  const orbitTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        duration: 5,
        repeat: Infinity,
        ease: "easeInOut" as const,
      };

  return (
    <>
      {/* =========================================
          PRELOADER
      ========================================= */}

      <AnimatePresence>
        {loading && (
          <Preloader
            onComplete={handlePreloaderComplete}
          />
        )}
      </AnimatePresence>

      {/* =========================================
          BACKGROUND
      ========================================= */}

      <div className="background">
        <div className="background-gradient" />

        <div className="background-glow" />

        <Suspense fallback={null}>
          <StarField />
        </Suspense>

        <div className="noise-overlay" />
      </div>

      <div className="app-content">

        {/* =========================================
            NAVBAR
        ========================================= */}

        <motion.header
          className="navbar"
          initial={
            shouldReduceMotion
              ? false
              : {
                  opacity: 0,
                  y: -15,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={entranceTransition}
        >
          <div className="navbar-container">

            {/* LOGO */}

            <a
              href="#home"
              className="navbar-logo"
              onClick={closeMenu}
            >
              <span className="logo-bracket">
                &lt;
              </span>

              ARCHIT

              <span className="logo-highlight">
                VERSE
              </span>

              <span className="logo-bracket">
                /&gt;
              </span>
            </a>

            {/* DESKTOP NAVIGATION */}

            <nav
              className="desktop-nav"
              aria-label="Main navigation"
            >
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
                        aria-hidden="true"
                        style={{
                          marginLeft: 5,
                        }}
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

              <ArrowUpRight
                size={16}
                aria-hidden="true"
              />
            </a>

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              className="mobile-menu-button"
              onClick={toggleMenu}
              aria-label={
                menuOpen
                  ? "Close menu"
                  : "Open menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? (
                <X size={24} />
              ) : (
                <Menu size={24} />
              )}
            </button>

          </div>

          {/* =========================================
              MOBILE NAVIGATION
          ========================================= */}

          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.nav
                id="mobile-navigation"
                className="mobile-nav"
                aria-label="Mobile navigation"
                initial={
                  shouldReduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: -6,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: -6,
                }}
                transition={{
                  duration: shouldReduceMotion
                    ? 0
                    : 0.16,
                  ease: "easeOut",
                }}
              >
                {navigation.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="mobile-nav-link"
                    onClick={closeMenu}
                  >
                    <span>
                      {item.label}
                    </span>

                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.header>

        {/* =========================================
            HERO SECTION
        ========================================= */}

        <main>

          <section
            id="home"
            className="hero-section"
          >
            <div className="hero-container">

              {/* HERO CONTENT */}

              <motion.div
                className="hero-content"
                initial={
                  shouldReduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 20,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: shouldReduceMotion
                    ? 0
                    : 0.55,
                  ease: "easeOut",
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

                {/* HERO ACTIONS */}

                <div className="hero-actions">

                  <a
                    href="#projects"
                    className="hero-primary-button"
                  >
                    Explore My Work

                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href="#contact"
                    className="hero-secondary-button"
                  >
                    <Mail
                      size={17}
                      aria-hidden="true"
                    />

                    Get In Touch
                  </a>

                </div>

                {/* RESUME QUICK LINK */}

                <a
                  href="/resume"
                  className="hero-resume-link"
                >
                  <FileText
                    size={16}
                    aria-hidden="true"
                  />

                  View My Resume

                  <ArrowUpRight
                    size={15}
                    aria-hidden="true"
                  />
                </a>

                {/* SCROLL INDICATOR */}

                <div className="hero-scroll">
                  <ArrowDown
                    size={15}
                    aria-hidden="true"
                  />

                  <span>
                    SCROLL TO EXPLORE
                  </span>
                </div>

              </motion.div>

              {/* =========================================
                  HERO VISUAL
              ========================================= */}

              <motion.div
                className="hero-visual"
                initial={
                  shouldReduceMotion
                    ? false
                    : {
                        opacity: 0,
                        scale: 0.94,
                      }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: shouldReduceMotion
                    ? 0
                    : 0.65,
                  ease: "easeOut",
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

                {/* ORBIT ICON 1 */}

                <motion.div
                  className="orbit-icon orbit-icon-one"
                  animate={orbitAnimation}
                  transition={orbitTransition}
                >
                  <Code2 size={22} />
                </motion.div>

                {/* ORBIT ICON 2 */}

                <motion.div
                  className="orbit-icon orbit-icon-two"
                  animate={
                    shouldReduceMotion
                      ? { y: 0 }
                      : { y: [0, 9, 0] }
                  }
                  transition={{
                    ...orbitTransition,
                    duration: 5.5,
                  }}
                >
                  <Network size={22} />
                </motion.div>

                {/* ORBIT ICON 3 */}

                <motion.div
                  className="orbit-icon orbit-icon-three"
                  animate={orbitAnimation}
                  transition={{
                    ...orbitTransition,
                    duration: 4.5,
                  }}
                >
                  <Sparkles size={22} />
                </motion.div>

              </motion.div>

            </div>

            {/* HERO BOTTOM LINE */}

            <div className="hero-bottom-line">

              <span>
                AI • TECHNOLOGY • INNOVATION
              </span>

              <span>
                01 / 06
              </span>

            </div>

          </section>

          {/* =========================================
              PORTFOLIO SECTIONS
          ========================================= */}

          <Suspense fallback={<LoadingFallback />}>
            <About />
          </Suspense>

          <Suspense fallback={<LoadingFallback />}>
            <Skills />
          </Suspense>

          <Suspense fallback={<LoadingFallback />}>
            <Experience />
          </Suspense>

          <Suspense fallback={<LoadingFallback />}>
            <Projects />
          </Suspense>

          <Suspense fallback={<LoadingFallback />}>
            <Contact />
          </Suspense>

        </main>

        {/* =========================================
            FOOTER
        ========================================= */}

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

      {/* =========================================
          AERIX AI
      ========================================= */}

      <Suspense fallback={null}>
        <ArchitAI />
      </Suspense>

    </>
  );
}
