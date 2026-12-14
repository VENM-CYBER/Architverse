import { useEffect, useState, type ReactNode, type MouseEvent } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

import {
  BriefcaseBusiness,
  Award,
  Trophy,
  ExternalLink,
  Sparkles,
  Code2,
  ArrowUpRight,
  FileBadge,
  Loader2,
  CalendarDays,
  Brain,
  Download,
  Eye,
  Zap,
  Rocket,
  Target,
  Building2,
  MapPin,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

/* =====================================================
   TYPES
===================================================== */

interface Internship {
  id: string;
  title?: string;
  role?: string;
  company?: string;
  organization?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  location?: string;
  certificate_url?: string;
  certificate?: string;
  linkedin_url?: string;
  linkedin?: string;
  credential_url?: string;
  skills?: string[];
  technologies?: string[];
  link?: string;
  created_at?: string;
}

interface Certificate {
  id: string;
  name?: string;
  title?: string;
  issuer?: string;
  organization?: string;
  issue_date?: string;
  expiry_date?: string;
  description?: string;
  certificate_url?: string;
  file_url?: string;
  credential_url?: string;
  created_at?: string;
}

interface Achievement {
  id: string;
  title: string;
  organization: string;
  description: string;
  icon: ReactNode;
  date?: string;
}

/* =====================================================
   STATIC FALLBACK DATA
===================================================== */

const staticInternships: Internship[] = [
  {
    id: "codsoft-ml-internship",
    title: "Machine Learning Intern",
    company: "CodSoft",
    description:
      "Worked on practical machine learning tasks involving data preprocessing, model development, evaluation, and predictive analytics. Gained hands-on experience with Python and common machine learning workflows.",
    start_date: "2026-01-01",
    end_date: "2026-02-01",
    location: "Remote",
    certificate_url: "/certificates/codsoft-ml-internship.pdf",
    skills: [
      "Python",
      "Machine Learning",
      "Scikit-learn",
      "Pandas",
      "Data Analysis",
    ],
  },
];

const staticCertificates: Certificate[] = [
  {
    id: "forage-genai",
    name: "GenAI Powered Data Analytics",
    issuer: "Forage",
    description:
      "Practical experience with Generative AI concepts and data analytics workflows.",
    certificate_url: "/certificates/forage-genai-analytics.pdf",
  },
  {
    id: "cuhk-information-theory",
    name: "Information Theory",
    issuer: "The Chinese University of Hong Kong",
    description:
      "Explored foundational concepts in information theory and information systems.",
    certificate_url: "/certificates/cuhk-information-theory.pdf",
  },
  {
    id: "infosys-blockchain",
    name: "Blockchain in Depth",
    issuer: "Infosys",
    description:
      "Learned blockchain fundamentals, distributed ledgers, and related technologies.",
    certificate_url: "/certificates/infosys-blockchain.pdf",
  },
  {
    id: "pandas-python",
    name: "Pandas with Python",
    issuer: "Training Certification",
    description:
      "Developed practical knowledge of data manipulation and analysis using Pandas.",
    certificate_url: "/certificates/pandas-python.pdf",
  },
];

const staticAchievements: Achievement[] = [
  {
    id: "tech-kurukshetra",
    title: "Tech Kurukshetra",
    organization: "Technical Event",
    description:
      "Participated in a technical event focused on innovation, problem-solving, and technology.",
    icon: <Trophy size={21} />,
    date: "2026",
  },
  {
    id: "iit-kharagpur",
    title: "AI Hackathon",
    organization: "IIT Kharagpur",
    description:
      "Participated in an AI-focused hackathon and explored practical applications of artificial intelligence.",
    icon: <Brain size={21} />,
    date: "2026",
  },
  {
    id: "uem-codexify",
    title: "Codexify",
    organization: "UEM Kolkata",
    description:
      "Participated in a university-level technical event focused on coding and innovation.",
    icon: <Code2 size={21} />,
    date: "2026",
  },
];

/* =====================================================
   HELPER FUNCTIONS
===================================================== */

function formatDate(date?: string): string {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function getInternshipTitle(item: Internship): string {
  return item.title || item.role || "Professional Experience";
}

function getInternshipCompany(item: Internship): string {
  return item.company || item.organization || "Organization";
}

function getCertificateTitle(item: Certificate): string {
  return item.name || item.title || "Professional Certification";
}

function getCertificateIssuer(item: Certificate): string {
  return item.issuer || item.organization || "Certification Provider";
}

function getInternshipCertificateUrl(item: Internship): string {
  return (
    item.certificate_url?.trim() ||
    item.certificate?.trim() ||
    item.credential_url?.trim() ||
    ""
  );
}

function getInternshipLinkedInUrl(item: Internship): string {
  return item.linkedin_url?.trim() || item.linkedin?.trim() || "";
}

/* =====================================================
   CERTIFICATE URL MAPPING
===================================================== */

function getCertificateUrl(certificate: Certificate): string {
  const databaseUrl =
    certificate.certificate_url?.trim() ||
    certificate.file_url?.trim() ||
    certificate.credential_url?.trim();

  if (databaseUrl && databaseUrl !== "#") {
    return databaseUrl;
  }

  const title = getCertificateTitle(certificate).toLowerCase();
  const issuer = getCertificateIssuer(certificate).toLowerCase();

  const combined = `${title} ${issuer}`;

  if (
    combined.includes("forage") ||
    combined.includes("generative ai") ||
    combined.includes("data analytics")
  ) {
    return "/certificates/forage-genai-analytics.pdf";
  }

  if (
    combined.includes("information theory") ||
    combined.includes("cuhk") ||
    combined.includes("chinese university")
  ) {
    return "/certificates/cuhk-information-theory.pdf";
  }

  if (
    combined.includes("blockchain") ||
    combined.includes("infosys")
  ) {
    return "/certificates/infosys-blockchain.pdf";
  }

  if (combined.includes("pandas")) {
    return "/certificates/pandas-python.pdf";
  }

  if (
    combined.includes("codsoft") ||
    combined.includes("machine learning internship")
  ) {
    return "/certificates/codsoft-ml-internship.pdf";
  }

  return "";
}

/* =====================================================
   MERGE STATIC + SUPABASE CERTIFICATES
===================================================== */

function mergeCertificates(
  databaseCertificates: Certificate[]
): Certificate[] {
  const merged: Certificate[] = [...staticCertificates];

  databaseCertificates.forEach((databaseCertificate) => {
    const databaseTitle = getCertificateTitle(
      databaseCertificate
    ).trim().toLowerCase();

    const databaseIssuer = getCertificateIssuer(
      databaseCertificate
    ).trim().toLowerCase();

    const existingIndex = merged.findIndex((certificate) => {
      const existingTitle = getCertificateTitle(
        certificate
      ).trim().toLowerCase();

      const existingIssuer = getCertificateIssuer(
        certificate
      ).trim().toLowerCase();

      return (
        existingTitle === databaseTitle &&
        existingIssuer === databaseIssuer
      );
    });

    if (existingIndex !== -1) {
      // Supabase record updates the matching static certificate.
      merged[existingIndex] = {
        ...merged[existingIndex],
        ...databaseCertificate,
      };
    } else {
      // New admin certificate is added without removing existing ones.
      merged.push(databaseCertificate);
    }
  });

  return merged;
}

/* =====================================================
   ANIMATION VARIANTS
===================================================== */

const revealVariants = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

/* =====================================================
   3D TILT CARD
===================================================== */

function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 180,
    damping: 18,
  });

  const springY = useSpring(rotateY, {
    stiffness: 180,
    damping: 18,
  });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rotateX.set(((y - centerY) / centerY) * -5);
    rotateY.set(((x - centerX) / centerX) * 5);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      className={className}
      style={{
        rotateX: springX,
        rotateY: springY,
        transformPerspective: 1000,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={
        shouldReduceMotion
          ? undefined
          : { scale: 1.015 }
      }
    >
      {children}
    </motion.div>
  );
}

/* =====================================================
   SECTION HEADING
===================================================== */

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      className="experience-heading"
      variants={revealVariants}
    >
      <div className="experience-eyebrow">
        <Sparkles size={15} />
        <span>{eyebrow}</span>
      </div>

      <h2>
        {title}
        <span className="experience-heading-dot">.</span>
      </h2>

      <p>{description}</p>
    </motion.div>
  );
}

/* =====================================================
   CERTIFICATE ACTION BUTTONS
===================================================== */

function DocumentActions({ url }: { url: string }) {
  if (!url || url === "#") return null;

  return (
    <div className="experience-document-actions">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="experience-document-button experience-view-button"
      >
        <Eye size={15} />
        <span>View Certificate</span>
        <ExternalLink size={12} />
      </a>

      <a
        href={url}
        download
        className="experience-document-button experience-download-button"
      >
        <Download size={15} />
        <span>Download</span>
      </a>
    </div>
  );
}

/* =====================================================
   MAIN EXPERIENCE COMPONENT
===================================================== */

export default function Experience() {
  const [internships, setInternships] =
    useState<Internship[]>(staticInternships);

  const [certificates, setCertificates] =
    useState<Certificate[]>(staticCertificates);

  const [loading, setLoading] = useState(true);

  /* ===================================================
     FETCH SUPABASE DATA
  =================================================== */

  useEffect(() => {
    let isMounted = true;

    async function fetchExperienceData() {
      try {
        const [internshipResult, certificateResult] =
          await Promise.all([
            supabase
              .from("internships")
              .select("*")
              .order("start_date", { ascending: false }),

            supabase
              .from("certificates")
              .select("*")
              .order("created_at", { ascending: false }),
          ]);

        if (!isMounted) return;

        /* -----------------------------------------------
           INTERNSHIPS
        ----------------------------------------------- */

        if (
          !internshipResult.error &&
          internshipResult.data
        ) {
          const databaseInternships =
            internshipResult.data as Internship[];

          const codsoftExists = databaseInternships.some(
            (item) =>
              getInternshipCompany(item)
                .toLowerCase()
                .includes("codsoft")
          );

          const mergedInternships = [
            ...databaseInternships,
          ];

          if (!codsoftExists) {
            mergedInternships.push(...staticInternships);
          }

          mergedInternships.sort(
            (a, b) =>
              new Date(b.start_date || 0).getTime() -
              new Date(a.start_date || 0).getTime()
          );

          setInternships(mergedInternships);
        } else if (internshipResult.error) {
          console.error(
            "Internship fetch error:",
            internshipResult.error
          );
        }

        /* -----------------------------------------------
           CERTIFICATES - FIXED MERGING LOGIC
        ----------------------------------------------- */

        if (
          !certificateResult.error &&
          certificateResult.data
        ) {
          const databaseCertificates =
            certificateResult.data as Certificate[];

          // Keep static certificates and merge admin records.
          const mergedCertificates =
            mergeCertificates(databaseCertificates);

          setCertificates(mergedCertificates);
        } else if (certificateResult.error) {
          console.error(
            "Certificate fetch error:",
            certificateResult.error
          );

          // Keep static certificates if Supabase fails.
          setCertificates(staticCertificates);
        }
      } catch (error) {
        console.error(
          "Error fetching experience data:",
          error
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchExperienceData();

    return () => {
      isMounted = false;
    };
  }, []);

  /* ===================================================
     MAIN RENDER
  =================================================== */

  return (
    <section
      id="experience"
      className="experience-section"
    >
      {/* BACKGROUND */}

      <div className="experience-background">
        <div className="experience-orb experience-orb-one" />
        <div className="experience-orb experience-orb-two" />
        <div className="experience-grid" />
      </div>

      <div className="experience-container">

        {/* =================================================
            INTRO
        ================================================= */}

        <motion.div
          className="experience-intro"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerContainer}
        >
          <motion.div
            variants={revealVariants}
            className="experience-intro-badge"
          >
            <Zap size={15} />
            <span>MY PROFESSIONAL JOURNEY</span>
          </motion.div>

          <motion.h1 variants={revealVariants}>
            Experience & <span>Achievements</span>
          </motion.h1>

          <motion.p variants={revealVariants}>
            A collection of professional experiences,
            certifications, technical learning, and milestones
            that represent my continuous journey in technology.
          </motion.p>

          <motion.div
            className="experience-intro-stats"
            variants={revealVariants}
          >
            <div className="experience-stat">
              <BriefcaseBusiness size={19} />
              <div>
                <strong>{internships.length}+</strong>
                <span>Experiences</span>
              </div>
            </div>

            <div className="experience-stat">
              <Award size={19} />
              <div>
                <strong>{certificates.length}+</strong>
                <span>Certifications</span>
              </div>
            </div>

            <div className="experience-stat">
              <Trophy size={19} />
              <div>
                <strong>{staticAchievements.length}+</strong>
                <span>Milestones</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* =================================================
            INTERNSHIPS
        ================================================= */}

        <div className="experience-content-section">
          <SectionHeading
            eyebrow="WORK EXPERIENCE"
            title="Where I've Worked"
            description="Practical experience, professional exposure, and real-world technical learning."
          />

          {loading ? (
            <div className="experience-loading">
              <Loader2 className="experience-loader-icon" />
              <span>Loading professional experience...</span>
            </div>
          ) : internships.length === 0 ? (
            <div className="experience-empty">
              <BriefcaseBusiness size={30} />
              <p>No experience records available yet.</p>
            </div>
          ) : (
            <motion.div
              className="experience-internship-grid"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={staggerContainer}
            >
              {internships.map((internship, index) => {
                const certificateUrl =
                  getInternshipCertificateUrl(internship);

                const linkedInUrl =
                  getInternshipLinkedInUrl(internship);

                const skills =
                  internship.skills ||
                  internship.technologies ||
                  [];

                return (
                  <motion.div
                    key={internship.id}
                    variants={revealVariants}
                    className="experience-internship-wrapper"
                  >
                    <TiltCard className="experience-glass-card experience-internship-card">

                      <div className="experience-card-top">
                        <div className="experience-card-icon">
                          <Building2 size={23} />
                        </div>

                        <span className="experience-card-index">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="experience-card-content">
                        <span className="experience-card-category">
                          PROFESSIONAL EXPERIENCE
                        </span>

                        <h3>
                          {getInternshipTitle(internship)}
                        </h3>

                        <h4>
                          {getInternshipCompany(internship)}
                        </h4>

                        <p className="experience-card-description">
                          {internship.description ||
                            "Professional experience involving practical technical learning and project-based work."}
                        </p>

                        <div className="experience-meta">
                          {(internship.start_date ||
                            internship.end_date) && (
                            <div className="experience-meta-item">
                              <CalendarDays size={14} />

                              <span>
                                {formatDate(internship.start_date)}
                                {internship.end_date
                                  ? ` — ${formatDate(internship.end_date)}`
                                  : " — Present"}
                              </span>
                            </div>
                          )}

                          {internship.location && (
                            <div className="experience-meta-item">
                              <MapPin size={14} />
                              <span>{internship.location}</span>
                            </div>
                          )}
                        </div>

                        {skills.length > 0 && (
                          <div className="experience-skills">
                            {skills.map((skill, skillIndex) => (
                              <span
                                key={`${skill}-${skillIndex}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* INTERNSHIP LINKS */}

                      {(certificateUrl ||
                        linkedInUrl ||
                        internship.link) && (
                        <div className="experience-card-footer">
                          <div className="experience-document-actions">

                            {certificateUrl && (
                              <a
                                href={certificateUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="experience-document-button experience-view-button"
                              >
                                <FileBadge size={15} />
                                <span>View Certificate</span>
                                <ArrowUpRight size={13} />
                              </a>
                            )}

                            {linkedInUrl && (
                              <a
                                href={linkedInUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="experience-document-button experience-linkedin-button"
                              >
                                <ExternalLink size={15} />
                                <span>LinkedIn Post</span>
                                <ArrowUpRight size={13} />
                              </a>
                            )}

                            {internship.link && (
                              <a
                                href={internship.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="experience-document-button experience-details-button"
                              >
                                <ArrowUpRight size={15} />
                                <span>View Details</span>
                              </a>
                            )}

                          </div>
                        </div>
                      )}

                    </TiltCard>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* =================================================
            CERTIFICATIONS
        ================================================= */}

        <div className="experience-content-section">
          <SectionHeading
            eyebrow="LEARNING & DEVELOPMENT"
            title="Certifications"
            description="Professional certifications and learning milestones that strengthen my technical foundation."
          />

          {loading ? (
            <div className="experience-loading">
              <Loader2 className="experience-loader-icon" />
              <span>Loading certifications...</span>
            </div>
          ) : certificates.length === 0 ? (
            <div className="experience-empty">
              <Award size={30} />
              <p>No certifications available yet.</p>
            </div>
          ) : (
            <motion.div
              className="experience-certificate-grid"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={staggerContainer}
            >
              {certificates.map((certificate, index) => {
                const certificateUrl =
                  getCertificateUrl(certificate);

                return (
                  <motion.div
                    key={certificate.id}
                    variants={revealVariants}
                    className="experience-certificate-wrapper"
                  >
                    <TiltCard className="experience-glass-card experience-certificate-card">

                      <div className="experience-certificate-top">
                        <div className="experience-certificate-icon">
                          <Award size={21} />
                        </div>

                        <span className="experience-certificate-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="experience-certificate-content">
                        <span className="experience-card-category">
                          CERTIFICATION
                        </span>

                        <h3>
                          {getCertificateTitle(certificate)}
                        </h3>

                        <h4>
                          {getCertificateIssuer(certificate)}
                        </h4>

                        <p>
                          {certificate.description ||
                            "Successfully completed this learning program and gained additional knowledge in the subject area."}
                        </p>

                        {certificate.issue_date && (
                          <div className="experience-meta-item">
                            <CalendarDays size={13} />
                            <span>
                              Issued {formatDate(certificate.issue_date)}
                            </span>
                          </div>
                        )}
                      </div>

                      <DocumentActions url={certificateUrl} />

                    </TiltCard>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* =================================================
            ACHIEVEMENTS
        ================================================= */}

        <div className="experience-content-section">
          <SectionHeading
            eyebrow="MILESTONES"
            title="Achievements & Activities"
            description="Technical events, competitions, and experiences that contribute to my growth as an engineer."
          />

          <motion.div
            className="experience-achievement-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={staggerContainer}
          >
            {staticAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                variants={revealVariants}
              >
                <TiltCard className="experience-glass-card experience-achievement-card">

                  <div className="experience-achievement-icon">
                    {achievement.icon}
                  </div>

                  <div className="experience-achievement-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="experience-achievement-content">
                    <span className="experience-card-category">
                      {achievement.organization}
                    </span>

                    <h3>{achievement.title}</h3>

                    <p>{achievement.description}</p>

                    {achievement.date && (
                      <span className="experience-achievement-date">
                        {achievement.date}
                      </span>
                    )}
                  </div>

                  <div className="experience-achievement-glow" />

                </TiltCard>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* =================================================
            BOTTOM CTA
        ================================================= */}

        <motion.div
          className="experience-bottom-cta"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={revealVariants}
        >
          <div className="experience-cta-icon">
            <Rocket size={25} />
          </div>

          <div className="experience-cta-content">
            <span>WHAT'S NEXT?</span>

            <h3>Always learning. Always building.</h3>

            <p>
              Exploring AI, machine learning, software engineering,
              and innovative technologies through continuous learning
              and hands-on projects.
            </p>
          </div>

          <div className="experience-cta-decoration">
            <Target size={42} />
          </div>
        </motion.div>

      </div>

      {/* =====================================================
          COMPONENT STYLES
      ===================================================== */}

      <style>{`

        .experience-section {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          padding: 120px 0;
          color: var(--text-primary, #f5f5f5);
        }

        .experience-container {
          position: relative;
          z-index: 2;
          width: min(1180px, calc(100% - 48px));
          margin: 0 auto;
        }

        /* BACKGROUND */

        .experience-background {
          position: absolute;
          inset: 0;
          z-index: -1;
          overflow: hidden;
          pointer-events: none;
        }

        .experience-grid {
          position: absolute;
          inset: 0;
          opacity: 0.13;
          background-image:
            linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px);
          background-size: 65px 65px;
          mask-image: linear-gradient(
            to bottom,
            transparent,
            black 15%,
            black 85%,
            transparent
          );
        }

        .experience-orb {
          position: absolute;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: 0.13;
          animation: experienceOrbFloat 12s ease-in-out infinite alternate;
        }

        .experience-orb-one {
          top: 5%;
          left: -180px;
          background: #6366f1;
        }

        .experience-orb-two {
          right: -170px;
          top: 48%;
          background: #06b6d4;
          animation-delay: -5s;
        }

        @keyframes experienceOrbFloat {
          from {
            transform: translate3d(0, 0, 0);
          }

          to {
            transform: translate3d(50px, -40px, 0);
          }
        }

        /* INTRO */

        .experience-intro {
          max-width: 850px;
          margin: 0 auto 115px;
          text-align: center;
        }

        .experience-intro-badge,
        .experience-eyebrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          color: #a5b4fc;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .experience-intro-badge {
          padding: 11px 17px;
          margin-bottom: 25px;
          border: 1px solid rgba(129,140,248,0.23);
          border-radius: 100px;
          background: rgba(99,102,241,0.08);
          box-shadow: 0 0 30px rgba(99,102,241,0.08);
        }

        .experience-intro h1 {
          margin: 0;
          font-size: clamp(38px, 6vw, 72px);
          line-height: 1.08;
          font-weight: 850;
          letter-spacing: -3px;
        }

        .experience-intro h1 span {
          background: linear-gradient(110deg, #818cf8, #c084fc, #22d3ee);
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
        }

        .experience-intro > p {
          max-width: 650px;
          margin: 25px auto 0;
          color: var(--text-secondary, #a1a1aa);
          font-size: 15px;
          line-height: 1.9;
        }

        .experience-intro-stats {
          display: flex;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          gap: 18px;
          margin-top: 45px;
        }

        .experience-stat {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 155px;
          padding: 15px 19px;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 15px;
          background: rgba(255,255,255,0.035);
          backdrop-filter: blur(15px);
          text-align: left;
          transition: 0.3s ease;
        }

        .experience-stat:hover {
          border-color: rgba(129,140,248,0.4);
          transform: translateY(-4px);
        }

        .experience-stat > svg {
          color: #a5b4fc;
        }

        .experience-stat strong,
        .experience-stat span {
          display: block;
        }

        .experience-stat strong {
          font-size: 20px;
          font-weight: 800;
        }

        .experience-stat span {
          margin-top: 3px;
          color: var(--text-secondary, #a1a1aa);
          font-size: 11px;
        }

        /* SECTION HEADINGS */

        .experience-content-section {
          margin-bottom: 115px;
        }

        .experience-heading {
          margin-bottom: 42px;
          text-align: center;
        }

        .experience-heading h2 {
          margin: 15px 0 12px;
          font-size: clamp(30px, 4vw, 43px);
          font-weight: 800;
          letter-spacing: -1.7px;
        }

        .experience-heading-dot {
          color: #818cf8;
        }

        .experience-heading > p {
          max-width: 590px;
          margin: 0 auto;
          color: var(--text-secondary, #a1a1aa);
          font-size: 14px;
          line-height: 1.8;
        }

        /* GRIDS */

        .experience-internship-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 25px;
        }

        .experience-certificate-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          align-items: stretch;
        }

        .experience-achievement-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .experience-internship-wrapper,
        .experience-certificate-wrapper {
          min-width: 0;
        }

        /* SHARED GLASS CARD */

        .experience-glass-card {
          position: relative;
          height: 100%;
          min-width: 0;
          overflow: hidden;
          padding: 27px;
          border: 1px solid rgba(255,255,255,0.095);
          border-radius: 23px;
          background: linear-gradient(
            145deg,
            rgba(255,255,255,0.075),
            rgba(255,255,255,0.025)
          );
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          box-shadow:
            0 15px 45px rgba(0,0,0,0.12),
            inset 0 1px 0 rgba(255,255,255,0.045);
          transition:
            border-color 0.35s ease,
            box-shadow 0.35s ease,
            background 0.35s ease;
          transform-style: preserve-3d;
        }

        .experience-glass-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 15%;
          width: 70%;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(165,180,252,0.6),
            transparent
          );
          opacity: 0.6;
        }

        .experience-glass-card:hover {
          border-color: rgba(129,140,248,0.42);
          background: linear-gradient(
            145deg,
            rgba(99,102,241,0.09),
            rgba(255,255,255,0.035)
          );
          box-shadow:
            0 25px 65px rgba(0,0,0,0.2),
            0 0 35px rgba(99,102,241,0.075);
        }

        /* INTERNSHIP CARDS */

        .experience-card-top,
        .experience-certificate-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 26px;
        }

        .experience-card-icon {
          display: grid;
          place-items: center;
          width: 49px;
          height: 49px;
          border: 1px solid rgba(129,140,248,0.23);
          border-radius: 15px;
          color: #a5b4fc;
          background: rgba(99,102,241,0.11);
        }

        .experience-card-index {
          color: rgba(255,255,255,0.23);
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .experience-card-category {
          display: block;
          margin-bottom: 11px;
          color: #a5b4fc;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.8px;
        }

        .experience-card-content h3 {
          margin: 0 0 8px;
          font-size: 21px;
          line-height: 1.35;
          font-weight: 800;
          letter-spacing: -0.5px;
          overflow-wrap: anywhere;
        }

        .experience-card-content h4 {
          margin: 0 0 17px;
          color: #a5b4fc;
          font-size: 13px;
          font-weight: 650;
        }

        .experience-card-description {
          margin: 0;
          color: var(--text-secondary, #a1a1aa);
          font-size: 13px;
          line-height: 1.85;
        }

        /* META */

        .experience-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 20px;
          margin-top: 22px;
        }

        .experience-meta-item {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--text-secondary, #a1a1aa);
          font-size: 11px;
        }

        .experience-meta-item svg {
          flex-shrink: 0;
          color: #a5b4fc;
        }

        /* SKILLS */

        .experience-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 23px;
        }

        .experience-skills span {
          padding: 7px 11px;
          border: 1px solid rgba(129,140,248,0.17);
          border-radius: 8px;
          color: #c7d2fe;
          background: rgba(99,102,241,0.075);
          font-size: 10px;
          font-weight: 600;
          transition: 0.25s ease;
        }

        .experience-skills span:hover {
          border-color: rgba(129,140,248,0.45);
          background: rgba(99,102,241,0.17);
        }

        /* DOCUMENT BUTTONS */

        .experience-card-footer {
          margin-top: 25px;
          padding-top: 19px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }

        .experience-document-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 23px;
        }

        .experience-card-footer .experience-document-actions {
          margin-top: 0;
        }

        .experience-document-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 39px;
          padding: 9px 13px;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          color: #e4e4e7;
          background: rgba(255,255,255,0.045);
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.25s ease;
          cursor: pointer;
        }

        .experience-document-button:hover {
          transform: translateY(-3px);
        }

        .experience-view-button:hover {
          border-color: rgba(129,140,248,0.55);
          color: #c7d2fe;
          background: rgba(99,102,241,0.14);
        }

        .experience-download-button:hover {
          border-color: rgba(34,211,238,0.45);
          color: #67e8f9;
          background: rgba(6,182,212,0.1);
        }

        .experience-linkedin-button:hover {
          border-color: rgba(96,165,250,0.5);
          color: #93c5fd;
          background: rgba(59,130,246,0.12);
        }

        .experience-details-button:hover {
          border-color: rgba(192,132,252,0.5);
          color: #d8b4fe;
          background: rgba(168,85,247,0.12);
        }

        /* COMPACT CERTIFICATE CARDS */

        .experience-certificate-card {
          display: flex;
          flex-direction: column;
          min-height: 260px;
          padding: 21px;
          border-radius: 19px;
        }

        .experience-certificate-top {
          margin-bottom: 19px;
        }

        .experience-certificate-icon {
          display: grid;
          place-items: center;
          width: 41px;
          height: 41px;
          border: 1px solid rgba(129,140,248,0.2);
          border-radius: 12px;
          color: #a5b4fc;
          background: rgba(99,102,241,0.1);
        }

        .experience-certificate-number {
          color: rgba(255,255,255,0.24);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .experience-certificate-content {
          flex: 1;
        }

        .experience-certificate-content .experience-card-category {
          margin-bottom: 8px;
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .experience-certificate-content h3 {
          margin: 0 0 7px;
          font-size: 16px;
          line-height: 1.45;
          font-weight: 750;
          letter-spacing: -0.35px;
          overflow-wrap: anywhere;
        }

        .experience-certificate-content h4 {
          margin: 0 0 11px;
          color: #a5b4fc;
          font-size: 11px;
          font-weight: 650;
        }

        .experience-certificate-content > p {
          margin: 0 0 13px;
          color: var(--text-secondary, #a1a1aa);
          font-size: 11px;
          line-height: 1.7;
        }

        .experience-certificate-content .experience-meta-item {
          font-size: 10px;
        }

        .experience-certificate-card .experience-document-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 19px;
          padding-top: 15px;
          border-top: 1px solid rgba(255,255,255,0.075);
        }

        .experience-certificate-card .experience-document-button {
          min-height: 34px;
          padding: 7px 10px;
          border-radius: 8px;
          font-size: 10px;
          gap: 7px;
        }

        /* ACHIEVEMENTS */

        .experience-achievement-card {
          min-height: 245px;
          padding: 25px;
        }

        .experience-achievement-icon {
          display: grid;
          place-items: center;
          width: 47px;
          height: 47px;
          margin-bottom: 25px;
          border: 1px solid rgba(129,140,248,0.24);
          border-radius: 14px;
          color: #a5b4fc;
          background: rgba(99,102,241,0.1);
        }

        .experience-achievement-number {
          position: absolute;
          top: 27px;
          right: 26px;
          color: rgba(255,255,255,0.2);
          font-size: 12px;
          font-weight: 800;
        }

        .experience-achievement-content h3 {
          margin: 0 0 12px;
          font-size: 21px;
          font-weight: 800;
        }

        .experience-achievement-content > p {
          margin: 0;
          color: var(--text-secondary, #a1a1aa);
          font-size: 13px;
          line-height: 1.85;
        }

        .experience-achievement-date {
          display: inline-block;
          margin-top: 19px;
          color: #a5b4fc;
          font-size: 11px;
          font-weight: 700;
        }

        .experience-achievement-glow {
          position: absolute;
          right: -55px;
          bottom: -70px;
          width: 150px;
          height: 150px;
          border-radius: 50%;
          background: rgba(99,102,241,0.12);
          filter: blur(55px);
          pointer-events: none;
        }

        /* BOTTOM CTA */

        .experience-bottom-cta {
          position: relative;
          display: flex;
          align-items: center;
          gap: 25px;
          overflow: hidden;
          padding: 32px;
          border: 1px solid rgba(129,140,248,0.22);
          border-radius: 22px;
          background: linear-gradient(
            110deg,
            rgba(99,102,241,0.12),
            rgba(168,85,247,0.07),
            rgba(6,182,212,0.07)
          );
        }

        .experience-cta-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 57px;
          height: 57px;
          border: 1px solid rgba(165,180,252,0.25);
          border-radius: 17px;
          color: #c4b5fd;
          background: rgba(99,102,241,0.14);
        }

        .experience-cta-content {
          position: relative;
          z-index: 1;
        }

        .experience-cta-content > span {
          color: #a5b4fc;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .experience-cta-content h3 {
          margin: 8px 0;
          font-size: 21px;
          font-weight: 800;
        }

        .experience-cta-content p {
          max-width: 650px;
          margin: 0;
          color: var(--text-secondary, #a1a1aa);
          font-size: 12px;
          line-height: 1.8;
        }

        .experience-cta-decoration {
          position: absolute;
          right: 35px;
          color: rgba(165,180,252,0.14);
          transform: rotate(-15deg);
        }

        /* LOADING AND EMPTY STATES */

        .experience-loading,
        .experience-empty {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          min-height: 180px;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          color: var(--text-secondary, #a1a1aa);
          background: rgba(255,255,255,0.025);
          font-size: 13px;
        }

        .experience-loader-icon {
          width: 20px;
          height: 20px;
          color: #a5b4fc;
          animation: experienceSpin 1s linear infinite;
        }

        @keyframes experienceSpin {
          to {
            transform: rotate(360deg);
          }
        }

        /* TABLET */

        @media (max-width: 950px) {
          .experience-achievement-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .experience-certificate-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 15px;
          }

          .experience-section {
            padding: 95px 0;
          }

          .experience-content-section {
            margin-bottom: 90px;
          }
        }

        /* MOBILE */

        @media (max-width: 650px) {
          .experience-section {
            padding: 75px 0;
          }

          .experience-container {
            width: calc(100% - 32px);
          }

          .experience-intro {
            margin-bottom: 80px;
          }

          .experience-intro h1 {
            font-size: clamp(35px, 10vw, 49px);
            letter-spacing: -1.8px;
          }

          .experience-intro > p {
            font-size: 13px;
          }

          .experience-intro-stats {
            display: grid;
            grid-template-columns: 1fr;
            gap: 10px;
            max-width: 300px;
            margin: 30px auto 0;
          }

          .experience-stat {
            min-width: 0;
            padding: 13px 16px;
          }

          .experience-content-section {
            margin-bottom: 75px;
          }

          .experience-heading {
            margin-bottom: 30px;
          }

          .experience-heading h2 {
            font-size: 31px;
          }

          .experience-heading > p {
            font-size: 12px;
          }

          .experience-internship-grid {
            grid-template-columns: 1fr;
            gap: 17px;
          }

          .experience-achievement-grid {
            grid-template-columns: 1fr;
            gap: 17px;
          }

          /* Two compact certificate cards per mobile row */

          .experience-certificate-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .experience-glass-card {
            padding: 22px;
            border-radius: 19px;
          }

          .experience-card-content h3 {
            font-size: 19px;
          }

          .experience-document-actions {
            gap: 8px;
          }

          .experience-document-button {
            min-height: 38px;
            padding: 9px 10px;
            font-size: 10px;
          }

          /* Certificate-specific mobile sizing */

          .experience-certificate-card {
            min-height: 255px;
            padding: 15px;
            border-radius: 15px;
          }

          .experience-certificate-top {
            margin-bottom: 15px;
          }

          .experience-certificate-icon {
            width: 36px;
            height: 36px;
          }

          .experience-certificate-content h3 {
            font-size: 13px;
          }

          .experience-certificate-content h4 {
            font-size: 10px;
          }

          .experience-certificate-content > p {
            font-size: 10px;
          }

          .experience-certificate-card .experience-document-actions {
            gap: 6px;
          }

          .experience-certificate-card .experience-document-button {
            padding: 7px 8px;
            font-size: 9px;
          }

          .experience-bottom-cta {
            align-items: flex-start;
            gap: 16px;
            padding: 22px;
          }

          .experience-cta-icon {
            width: 45px;
            height: 45px;
          }

          .experience-cta-content h3 {
            font-size: 17px;
          }

          .experience-cta-content p {
            font-size: 11px;
          }

          .experience-cta-decoration {
            right: 15px;
            bottom: 10px;
            opacity: 0.45;
          }
        }

        @media (max-width: 370px) {
          .experience-container {
            width: calc(100% - 24px);
          }

          .experience-glass-card {
            padding: 18px;
          }

          .experience-document-button {
            gap: 6px;
            padding: 8px;
            font-size: 9px;
          }

          .experience-certificate-grid {
            grid-template-columns: 1fr;
          }

          .experience-certificate-card {
            min-height: auto;
          }
        }

        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {
          .experience-orb,
          .experience-loader-icon {
            animation: none;
          }

          .experience-glass-card,
          .experience-document-button,
          .experience-stat {
            transition: none;
          }
        }

      `}</style>
    </section>
  );
}
