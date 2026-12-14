import {
  useState,
  useRef,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

import {
  Mail,
  Send,
  ArrowUpRight,
  MapPin,
  Sparkles,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Terminal,
  ExternalLink,
  Zap,
  ShieldCheck,
} from "lucide-react";

import emailjs from "@emailjs/browser";

/* =========================================
   EMAILJS CONFIGURATION
========================================= */

const EMAILJS_SERVICE_ID = "service_e3h1bh8";
const EMAILJS_TEMPLATE_ID = "template_ctu2q2d";
const EMAILJS_PUBLIC_KEY = "V3wmVDxTOOsvz4NJ4";

/* =========================================
   TYPES
========================================= */

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const initialForm: ContactForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

/* =========================================
   CUSTOM SOCIAL ICONS
   No lucide-react dependency
========================================= */

function GithubIcon() {
  return (
    <svg
      className="contact-custom-social-icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.31-3.76-1.31-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.62 5.23-5.11 5.51.4.35.75 1.03.75 2.08v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      className="contact-custom-social-icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.5H4.96V9h2.97v9.5ZM6.45 7.7a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12.05 10.8h-2.97v-4.62c0-1.1-.02-2.51-1.53-2.51-1.54 0-1.78 1.2-1.78 2.43v4.7H9.25V9h2.85v1.3h.04c.4-.75 1.37-1.54 2.82-1.54 3.02 0 3.58 1.99 3.58 4.57v5.17Z" />
    </svg>
  );
}

/* =========================================
   INTERACTIVE GLASS PANEL
========================================= */

function GlassPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const smoothX = useSpring(rotateX, {
    stiffness: 150,
    damping: 20,
  });

  const smoothY = useSpring(rotateY, {
    stiffness: 150,
    damping: 20,
  });

  const handleMouseMove = (
    event: MouseEvent<HTMLDivElement>
  ) => {
    if (reduceMotion) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    rotateX.set(
      ((y - rect.height / 2) / (rect.height / 2)) * -2.5
    );

    rotateY.set(
      ((x - rect.width / 2) / (rect.width / 2)) * 3
    );
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      className={`contact-glass-panel ${className}`}
      style={{
        rotateX: reduceMotion ? 0 : smoothX,
        rotateY: reduceMotion ? 0 : smoothY,
        transformPerspective: 1200,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="contact-panel-highlight" />
      {children}
    </motion.div>
  );
}

/* =========================================
   CONTACT COMPONENT
========================================= */

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);

  const [form, setForm] = useState<ContactForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const reduceMotion = useReducedMotion();

  /* =====================================
     FORM HANDLING
  ===================================== */

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess(false);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: form.name.trim(),
          from_email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          reply_to: form.email.trim(),
        },
        EMAILJS_PUBLIC_KEY
      );

      setSuccess(true);
      setForm(initialForm);
    } catch (err) {
      console.error("EmailJS Error:", err);

      setError(
        "Message could not be sent. Please try again or contact me directly via email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="contact-premium"
    >
      {/* BACKGROUND */}

      <div className="contact-background">
        <motion.div
          className="contact-orb contact-orb-one"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, 45, -20, 0],
                  y: [0, -35, 25, 0],
                  scale: [1, 1.15, 0.95, 1],
                }
          }
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="contact-orb contact-orb-two"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, -35, 25, 0],
                  y: [0, 30, -35, 0],
                  scale: [1, 0.9, 1.12, 1],
                }
          }
          transition={{
            duration: 19,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="contact-grid-overlay" />
      </div>

      <div className="contact-container">

        {/* SECTION LABEL */}

        <motion.div
          className="contact-section-label"
          initial={reduceMotion ? false : { opacity: 0, x: -25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.5 }}
          transition={{ duration: 0.7 }}
        >
          <span className="contact-label-line" />

          <span>04 / CONTACT</span>

          <span className="contact-label-muted">
            LET'S CREATE SOMETHING MEANINGFUL
          </span>
        </motion.div>

        {/* EDITORIAL HEADING */}

        <motion.div
          className="contact-heading"
          initial={reduceMotion ? false : { opacity: 0, y: 55 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 0.9,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="contact-heading-main">
            <span className="contact-overline">
              <Sparkles size={15} />
              OPEN TO CONNECTIONS
            </span>

            <h2>
              Let's turn
              <br />

              <span className="contact-gradient-text">
                ideas into reality.
              </span>
            </h2>
          </div>

          <div className="contact-heading-description">
            <p>
              Have an interesting idea, an opportunity,
              or something worth building together?
            </p>

            <p>
              I'm always open to meaningful conversations
              around technology, AI and innovation.
            </p>

            <div className="contact-availability">
              <span className="contact-availability-dot" />
              AVAILABLE FOR OPPORTUNITIES
            </div>
          </div>
        </motion.div>

        {/* MAIN GRID */}

        <div className="contact-main-grid">

          {/* LEFT PANEL */}

          <motion.div
            className="contact-info-column"
            initial={reduceMotion ? false : { opacity: 0, x: -45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{
              duration: 0.85,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <GlassPanel className="contact-info-panel">

              <div className="contact-panel-top">
                <span className="contact-panel-label">
                  <Terminal size={15} />
                  CONNECTION_DETAILS
                </span>

                <span className="contact-panel-index">
                  01
                </span>
              </div>

              <div className="contact-info-intro">
                <h3>
                  Let's start a
                  <span> conversation.</span>
                </h3>

                <p>
                  Great things often begin with a simple
                  conversation. Reach out and let's explore
                  what we can create.
                </p>
              </div>

              <a
                href="mailto:architdeep@gmail.com"
                className="contact-detail"
              >
                <div className="contact-detail-icon">
                  <Mail size={19} />
                </div>

                <div className="contact-detail-content">
                  <span>EMAIL ADDRESS</span>
                  <strong>architdeep@gmail.com</strong>
                </div>

                <ArrowUpRight
                  className="contact-detail-arrow"
                  size={18}
                />
              </a>

              <div className="contact-detail">
                <div className="contact-detail-icon">
                  <MapPin size={19} />
                </div>

                <div className="contact-detail-content">
                  <span>LOCATION</span>
                  <strong>Kolkata, India</strong>
                </div>
              </div>

              <div className="contact-detail">
                <div className="contact-detail-icon">
                  <MessageCircle size={19} />
                </div>

                <div className="contact-detail-content">
                  <span>AVAILABILITY</span>
                  <strong>Open to opportunities</strong>
                </div>
              </div>

              {/* SOCIAL LINKS */}

              <div className="contact-social-area">
                <span className="contact-social-heading">
                  FIND ME ELSEWHERE
                </span>

                <div className="contact-social-links">

                  <a
                    href="https://github.com/VENM-CYBER"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="contact-social-link"
                  >
                    <GithubIcon />
                    <span>GitHub</span>
                    <ArrowUpRight size={14} />
                  </a>

                  <a
                    href="https://www.linkedin.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="contact-social-link"
                  >
                    <LinkedInIcon />
                    <span>LinkedIn</span>
                    <ArrowUpRight size={14} />
                  </a>

                </div>
              </div>

              <div className="contact-panel-glow" />

            </GlassPanel>

            <motion.div
              className="contact-side-note"
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -6, 0] }
              }
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles size={16} />

              <span>
                Good ideas deserve great execution.
              </span>
            </motion.div>
          </motion.div>

          {/* RIGHT FORM PANEL */}

          <motion.div
            className="contact-form-column"
            initial={reduceMotion ? false : { opacity: 0, x: 45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{
              duration: 0.85,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <GlassPanel className="contact-form-panel">

              <div className="contact-form-heading">
                <div>
                  <span className="contact-panel-label">
                    SEND A MESSAGE
                  </span>

                  <h3>
                    Tell me about
                    <span> your idea.</span>
                  </h3>

                  <p>
                    Fill in the details below and I'll
                    get back to you.
                  </p>
                </div>

                <div className="contact-form-icon">
                  <Send size={22} />
                </div>
              </div>

              <form
                className="contact-form"
                onSubmit={handleSubmit}
              >

                <div className="contact-form-row">

                  <div className="contact-field">
                    <label htmlFor="contact-name">
                      YOUR NAME
                    </label>

                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="John Doe"
                      value={form.name}
                      onChange={handleChange}
                      autoComplete="name"
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="contact-email">
                      EMAIL ADDRESS
                    </label>

                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      placeholder="john@example.com"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </div>

                </div>

                <div className="contact-field">
                  <label htmlFor="contact-subject">
                    SUBJECT
                  </label>

                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    placeholder="What would you like to discuss?"
                    value={form.subject}
                    onChange={handleChange}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-message">
                    YOUR MESSAGE
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    placeholder="Tell me more about your idea, project or opportunity..."
                    value={form.message}
                    onChange={handleChange}
                    maxLength={3000}
                    required
                  />

                  <span className="contact-character-count">
                    {form.message.length} / 3000
                  </span>
                </div>

                {success && (
                  <motion.div
                    className="contact-feedback contact-success"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                  >
                    <CheckCircle2 size={18} />
                    <span>
                      Your message has been sent successfully!
                    </span>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    className="contact-feedback contact-error"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                  >
                    <span>{error}</span>
                  </motion.div>
                )}

                <motion.button
                  type="submit"
                  className="contact-submit"
                  disabled={loading}
                  whileHover={
                    reduceMotion || loading
                      ? undefined
                      : { scale: 1.015 }
                  }
                  whileTap={
                    reduceMotion || loading
                      ? undefined
                      : { scale: 0.98 }
                  }
                >
                  <span>
                    {loading
                      ? "SENDING MESSAGE..."
                      : "SEND MESSAGE"}
                  </span>

                  {loading ? (
                    <Loader2
                      size={18}
                      className="contact-spinner"
                    />
                  ) : (
                    <Send size={18} />
                  )}
                </motion.button>

                <div className="contact-form-footer">
                  <span>
                    <span className="contact-footer-dot" />
                    DIRECT & SECURE COMMUNICATION
                  </span>

                  <span>POWERED BY EMAILJS</span>
                </div>

              </form>

              <div className="contact-panel-glow" />

            </GlassPanel>
          </motion.div>

        </div>

        {/* BOTTOM STATEMENT */}

        <motion.div
          className="contact-bottom"
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.8 }}
        >
          <div className="contact-bottom-line" />

          <div className="contact-bottom-content">
            <span>THE NEXT GREAT IDEA STARTS HERE</span>

            <h3>
              Let's build something
              <span className="contact-gradient-text">
                {" "}extraordinary.
              </span>
            </h3>
          </div>

          <a
            href="mailto:architdeep@gmail.com"
            aria-label="Send an email"
          >
            <ArrowUpRight size={23} />
          </a>
        </motion.div>

      </div>

      {/* =====================================
          ADVANCED COMPONENT CSS
      ===================================== */}

      <style>{`

        .contact-premium {
          --contact-blue: #38bdf8;
          --contact-purple: #a855f7;

          position: relative;
          isolation: isolate;
          width: 100%;
          padding: 125px 0 95px;
          overflow: hidden;
          color: #fff;
        }

        .contact-premium * {
          box-sizing: border-box;
        }

        /* BACKGROUND */

        .contact-background {
          position: absolute;
          inset: 0;
          z-index: -1;
          overflow: hidden;
          pointer-events: none;
        }

        .contact-orb {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(125px);
          opacity: 0.12;
          will-change: transform;
        }

        .contact-orb-one {
          top: 5%;
          right: -180px;
          background: #2563eb;
        }

        .contact-orb-two {
          bottom: 5%;
          left: -200px;
          background: #9333ea;
        }

        .contact-grid-overlay {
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
            black 85%,
            transparent
          );
        }

        .contact-container {
          position: relative;
          width: min(1160px, calc(100% - 64px));
          margin: 0 auto;
        }

        /* SECTION LABEL */

        .contact-section-label {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 75px;
          color: #e2e8f0;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .contact-label-line {
          width: 35px;
          height: 1px;
          background: var(--contact-blue);
        }

        .contact-label-muted {
          margin-left: auto;
          color: #64748b;
          font-size: 9px;
        }

        /* HEADING */

        .contact-heading {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          align-items: end;
          gap: 75px;
          margin-bottom: 75px;
        }

        .contact-overline {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 25px;
          color: var(--contact-blue);
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .contact-heading h2 {
          margin: 0;
          color: #f8fafc;
          font-size: clamp(48px, 6.5vw, 78px);
          line-height: 1.1;
          font-weight: 800;
          letter-spacing: -4px;
        }

        .contact-gradient-text {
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

        .contact-heading-description {
          padding-bottom: 8px;
        }

        .contact-heading-description p {
          margin: 0 0 15px;
          color: #94a3b8;
          font-size: 13px;
          line-height: 1.9;
        }

        .contact-heading-description p:first-child {
          color: #e2e8f0;
          font-size: 15px;
        }

        .contact-availability {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 25px;
          color: #94a3b8;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .contact-availability-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 12px rgba(52, 211, 153, 0.7);
          animation: contact-pulse 2s infinite;
        }

        @keyframes contact-pulse {
          0%, 100% {
            opacity: 1;
            box-shadow: 0 0 12px rgba(52, 211, 153, 0.7);
          }
          50% {
            opacity: 0.45;
            box-shadow: 0 0 3px rgba(52, 211, 153, 0.3);
          }
        }

        /* MAIN GRID */

        .contact-main-grid {
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          gap: 25px;
          align-items: stretch;
        }

        .contact-info-column,
        .contact-form-column {
          min-width: 0;
        }

        /* GLASS PANELS */

        .contact-glass-panel {
          position: relative;
          height: 100%;
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 20px;
          background: linear-gradient(
            145deg,
            rgba(15, 23, 42, 0.83),
            rgba(15, 23, 42, 0.43)
          );
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 20px 65px rgba(0, 0, 0, 0.13);
          transition:
            border-color 0.4s ease,
            box-shadow 0.4s ease;
          transform-style: preserve-3d;
          will-change: transform;
        }

        .contact-glass-panel:hover {
          border-color: rgba(56, 189, 248, 0.35);
          box-shadow:
            0 25px 75px rgba(0, 0, 0, 0.2),
            0 0 35px rgba(56, 189, 248, 0.045);
        }

        .contact-panel-highlight {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          opacity: 0;
          background: radial-gradient(
            circle at 50% 0%,
            rgba(56, 189, 248, 0.11),
            transparent 65%
          );
          transition: opacity 0.4s ease;
        }

        .contact-glass-panel:hover .contact-panel-highlight {
          opacity: 1;
        }

        .contact-info-panel,
        .contact-form-panel {
          padding: 32px;
        }

        .contact-panel-glow {
          position: absolute;
          right: -120px;
          bottom: -170px;
          width: 270px;
          height: 270px;
          border-radius: 50%;
          background: rgba(56, 189, 248, 0.12);
          filter: blur(90px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.5s ease;
        }

        .contact-glass-panel:hover .contact-panel-glow {
          opacity: 1;
        }

        .contact-panel-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 55px;
        }

        .contact-panel-label {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--contact-blue);
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .contact-panel-index {
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
        }

        /* INFO */

        .contact-info-intro {
          margin-bottom: 35px;
        }

        .contact-info-intro h3 {
          margin: 0 0 15px;
          color: #f8fafc;
          font-size: 28px;
          line-height: 1.3;
          letter-spacing: -1px;
        }

        .contact-info-intro h3 span,
        .contact-form-heading h3 span {
          color: var(--contact-blue);
        }

        .contact-info-intro p {
          max-width: 380px;
          margin: 0;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.9;
        }

        .contact-detail {
          position: relative;
          display: flex;
          align-items: center;
          gap: 15px;
          min-width: 0;
          padding: 18px 0;
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          text-decoration: none;
          color: inherit;
        }

        .contact-detail-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          color: var(--contact-blue);
          border: 1px solid rgba(56, 189, 248, 0.2);
          border-radius: 11px;
          background: rgba(56, 189, 248, 0.07);
          transition: 0.3s ease;
        }

        .contact-detail:hover .contact-detail-icon {
          color: #fff;
          background: rgba(56, 189, 248, 0.18);
          transform: translateY(-3px);
        }

        .contact-detail-content {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
          flex: 1;
        }

        .contact-detail-content span {
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.2px;
        }

        .contact-detail-content strong {
          overflow-wrap: anywhere;
          color: #e2e8f0;
          font-size: 12px;
          font-weight: 600;
        }

        .contact-detail-arrow {
          color: #64748b;
          transition: 0.3s ease;
        }

        .contact-detail:hover .contact-detail-arrow {
          color: var(--contact-blue);
          transform: translate(3px, -3px);
        }

        /* SOCIALS */

        .contact-social-area {
          padding-top: 27px;
          margin-top: 12px;
          border-top: 1px solid rgba(148, 163, 184, 0.12);
        }

        .contact-social-heading {
          display: block;
          margin-bottom: 17px;
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.4px;
        }

        .contact-social-links {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .contact-social-link {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 11px 13px;
          color: #cbd5e1;
          border: 1px solid rgba(148, 163, 184, 0.15);
          border-radius: 9px;
          background: rgba(148, 163, 184, 0.04);
          text-decoration: none;
          font-size: 11px;
          transition: 0.3s ease;
        }

        .contact-custom-social-icon {
          width: 19px;
          height: 19px;
          flex-shrink: 0;
          color: var(--contact-blue);
          transition: transform 0.3s ease;
        }

        .contact-social-link:hover .contact-custom-social-icon {
          transform: scale(1.12);
        }

        .contact-social-link:hover {
          color: #fff;
          border-color: rgba(56, 189, 248, 0.4);
          background: rgba(56, 189, 248, 0.09);
          transform: translateY(-3px);
        }

        .contact-social-link > svg:last-child {
          color: #64748b;
        }

        .contact-side-note {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 20px 5px 0;
          color: #64748b;
          font-size: 11px;
        }

        .contact-side-note svg {
          color: var(--contact-purple);
        }

        /* FORM */

        .contact-form-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 35px;
        }

        .contact-form-heading h3 {
          margin: 16px 0 9px;
          color: #f8fafc;
          font-size: 25px;
          letter-spacing: -0.8px;
        }

        .contact-form-heading p {
          margin: 0;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.8;
        }

        .contact-form-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          color: var(--contact-blue);
          border: 1px solid rgba(56, 189, 248, 0.2);
          border-radius: 13px;
          background: rgba(56, 189, 248, 0.08);
        }

        .contact-form {
          position: relative;
          z-index: 2;
        }

        .contact-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 17px;
        }

        .contact-field {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 11px;
          min-width: 0;
          margin-bottom: 23px;
        }

        .contact-field label {
          color: #cbd5e1;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.2px;
        }

        .contact-field input,
        .contact-field textarea {
          width: 100%;
          padding: 15px 16px;
          outline: none;
          border: 1px solid rgba(148, 163, 184, 0.17);
          border-radius: 9px;
          background: rgba(2, 6, 23, 0.35);
          color: #f8fafc;
          font-family: inherit;
          font-size: 12px;
          transition:
            border-color 0.3s ease,
            background 0.3s ease,
            box-shadow 0.3s ease;
        }

        .contact-field input {
          height: 49px;
        }

        .contact-field textarea {
          min-height: 135px;
          resize: vertical;
          line-height: 1.8;
        }

        .contact-field input::placeholder,
        .contact-field textarea::placeholder {
          color: #64748b;
        }

        .contact-field input:focus,
        .contact-field textarea:focus {
          border-color: rgba(56, 189, 248, 0.65);
          background: rgba(2, 6, 23, 0.55);
          box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.08);
        }

        .contact-character-count {
          align-self: flex-end;
          margin-top: -5px;
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
        }

        /* FEEDBACK */

        .contact-feedback {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 13px 15px;
          margin-bottom: 18px;
          border-radius: 9px;
          font-size: 11px;
          line-height: 1.7;
        }

        .contact-success {
          color: #6ee7b7;
          border: 1px solid rgba(52, 211, 153, 0.2);
          background: rgba(52, 211, 153, 0.07);
        }

        .contact-success svg {
          flex-shrink: 0;
        }

        .contact-error {
          color: #fca5a5;
          border: 1px solid rgba(248, 113, 113, 0.2);
          background: rgba(248, 113, 113, 0.07);
        }

        /* SUBMIT */

        .contact-submit {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          width: 100%;
          min-height: 53px;
          padding: 0 20px;
          border: 1px solid rgba(56, 189, 248, 0.5);
          border-radius: 9px;
          background: linear-gradient(
            110deg,
            rgba(14, 165, 233, 0.95),
            rgba(99, 102, 241, 0.95)
          );
          color: white;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 1.4px;
          cursor: pointer;
          transition:
            box-shadow 0.3s ease,
            filter 0.3s ease;
        }

        .contact-submit:hover:not(:disabled) {
          box-shadow: 0 0 30px rgba(56, 189, 248, 0.23);
          filter: brightness(1.1);
        }

        .contact-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .contact-spinner {
          animation: contact-spin 1s linear infinite;
        }

        @keyframes contact-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .contact-form-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-top: 19px;
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 8px;
          letter-spacing: 0.6px;
        }

        .contact-form-footer > span:first-child {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .contact-footer-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #34d399;
        }

        /* BOTTOM */

        .contact-bottom {
          position: relative;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
          padding-top: 40px;
          margin-top: 105px;
          border-top: 1px solid rgba(148, 163, 184, 0.16);
        }

        .contact-bottom-line {
          position: absolute;
          top: -1px;
          left: 0;
          width: 90px;
          height: 1px;
          background: linear-gradient(
            90deg,
            var(--contact-blue),
            var(--contact-purple)
          );
        }

        .contact-bottom-content > span {
          display: block;
          margin-bottom: 16px;
          color: #64748b;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.7px;
        }

        .contact-bottom-content h3 {
          margin: 0;
          color: #e2e8f0;
          font-size: clamp(22px, 3vw, 34px);
          line-height: 1.4;
          letter-spacing: -1px;
        }

        .contact-bottom > a {
          display: grid;
          place-items: center;
          width: 55px;
          height: 55px;
          flex-shrink: 0;
          color: white;
          border: 1px solid rgba(56, 189, 248, 0.35);
          border-radius: 50%;
          background: rgba(56, 189, 248, 0.08);
          transition: 0.4s ease;
        }

        .contact-bottom > a:hover {
          color: #050510;
          background: var(--contact-blue);
          transform: rotate(45deg);
          box-shadow: 0 0 30px rgba(56, 189, 248, 0.25);
        }

        /* RESPONSIVE */

        @media (max-width: 950px) {
          .contact-heading {
            gap: 40px;
          }

          .contact-main-grid {
            grid-template-columns: 1fr;
            gap: 22px;
          }

          .contact-info-panel,
          .contact-form-panel {
            padding: 30px;
          }

          .contact-info-intro p {
            max-width: 600px;
          }

          .contact-side-note {
            padding-bottom: 5px;
          }
        }

        @media (max-width: 700px) {
          .contact-premium {
            padding: 95px 0 75px;
          }

          .contact-container {
            width: calc(100% - 38px);
          }

          .contact-section-label {
            margin-bottom: 55px;
            font-size: 9px;
          }

          .contact-label-muted {
            font-size: 8px;
          }

          .contact-heading {
            grid-template-columns: 1fr;
            gap: 25px;
            margin-bottom: 45px;
          }

          .contact-heading h2 {
            font-size: clamp(43px, 10vw, 63px);
            letter-spacing: -3px;
          }

          .contact-heading-description p {
            font-size: 12px;
          }

          .contact-info-panel,
          .contact-form-panel {
            padding: 24px 20px;
          }

          .contact-panel-top {
            margin-bottom: 38px;
          }

          .contact-info-intro h3 {
            font-size: 25px;
          }

          .contact-form-heading h3 {
            font-size: 22px;
          }

          .contact-form-row {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .contact-field {
            margin-bottom: 20px;
          }

          .contact-form-footer {
            flex-wrap: wrap;
            font-size: 7px;
          }

          .contact-bottom {
            margin-top: 80px;
            padding-top: 30px;
          }

          .contact-bottom-content h3 {
            font-size: 24px;
          }

          .contact-bottom > a {
            width: 45px;
            height: 45px;
          }

          .contact-orb {
            width: 260px;
            height: 260px;
            filter: blur(90px);
          }
        }

        @media (max-width: 380px) {
          .contact-container {
            width: calc(100% - 30px);
          }

          .contact-heading h2 {
            font-size: 40px;
          }

          .contact-info-panel,
          .contact-form-panel {
            padding: 22px 17px;
          }

          .contact-detail-content strong {
            font-size: 11px;
          }

          .contact-bottom-content h3 {
            font-size: 21px;
          }
        }

        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {
          .contact-premium *,
          .contact-premium *::before,
          .contact-premium *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }

      `}</style>
    </section>
  );
}