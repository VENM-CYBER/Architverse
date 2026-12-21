import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "./Resume.css";

const BUCKET_NAME = "certificates";
const FILE_PATH = "resume/current-resume.pdf";

export default function Resume() {
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchResume = async () => {
      setLoading(true);
      setError("");

      try {
        const { data, error: storageError } = await supabase.storage
          .from(BUCKET_NAME)
          .list("resume", {
            search: "current-resume.pdf",
          });

        if (storageError) {
          throw storageError;
        }

        const resumeFile = data?.find(
          (file) => file.name === "current-resume.pdf"
        );

        if (!resumeFile) {
          if (mounted) {
            setError("Resume is currently unavailable. Please check back later.");
            setResumeUrl(null);
          }

          return;
        }

        const { data: publicData } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(FILE_PATH);

        if (mounted) {
          const version =
            resumeFile.updated_at ??
            resumeFile.created_at ??
            Date.now().toString();

          setResumeUrl(`${publicData.publicUrl}?v=${encodeURIComponent(version)}`);

          setUpdatedAt(
            resumeFile.updated_at ?? resumeFile.created_at ?? null
          );
        }
      } catch (err) {
        console.error("Resume loading error:", err);

        if (mounted) {
          setError("Unable to load the resume. Please try again.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void fetchResume();

    return () => {
      mounted = false;
    };
  }, []);

  const formattedDate = updatedAt
    ? new Date(updatedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Recently updated";

  return (
    <main className="resume-page">
      <div className="resume-background">
        <div className="resume-glow resume-glow-one" />
        <div className="resume-glow resume-glow-two" />
        <div className="resume-grid" />
      </div>

      <div className="resume-container">
        <motion.header
          className="resume-header"
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <a href="/#home" className="resume-back-link">
            <ArrowLeft size={17} />
            <span>Back to Portfolio</span>
          </a>

          <div className="resume-brand">
            ARCHITVERSE<span>.</span>
          </div>
        </motion.header>

        <motion.section
          className="resume-hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="resume-eyebrow">
            <span className="resume-eyebrow-dot" />
            PROFESSIONAL PROFILE
          </div>

          <h1>
            My <span>Resume.</span>
          </h1>

          <p>
            Explore my professional background, technical expertise,
            projects, certifications and experience.
          </p>

          <div className="resume-hero-meta">
            <span>
              <FileText size={15} />
              Professional Resume
            </span>

            <span className="resume-meta-divider" />

            <span>PDF DOCUMENT</span>
          </div>
        </motion.section>

        <motion.section
          className="resume-document-section"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="resume-document-top">
            <div className="resume-document-title">
              <div className="resume-document-icon">
                <FileText size={22} />
              </div>

              <div>
                <h2>Curriculum Vitae</h2>
                <p>
                  {updatedAt
                    ? `Last updated ${formattedDate}`
                    : "Professional profile"}
                </p>
              </div>
            </div>

            {resumeUrl && (
              <div className="resume-document-actions">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resume-action-secondary"
                >
                  <ExternalLink size={16} />
                  <span>Open</span>
                </a>

                <a
                  href={resumeUrl}
                  download="Archit_Deep_Resume.pdf"
                  className="resume-action-primary"
                >
                  <Download size={16} />
                  <span>Download Resume</span>
                </a>
              </div>
            )}
          </div>

          <div className="resume-preview">
            {loading ? (
              <div className="resume-state">
                <Loader2 size={34} className="resume-spinner" />
                <h3>Loading Resume</h3>
                <p>Preparing your professional document...</p>
              </div>
            ) : error ? (
              <div className="resume-state">
                <div className="resume-state-icon">
                  <FileText size={30} />
                </div>

                <h3>Resume Unavailable</h3>
                <p>{error}</p>

                <button
                  className="resume-retry-button"
                  onClick={() => window.location.reload()}
                  type="button"
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              </div>
            ) : resumeUrl ? (
              <iframe
                key={resumeUrl}
                src={`${resumeUrl}#toolbar=1&navpanes=0`}
                title="Archit Deep Resume"
                className="resume-pdf-frame"
              />
            ) : null}
          </div>

          {resumeUrl && (
            <div className="resume-document-footer">
              <span>
                <span className="resume-footer-dot" />
                Latest version available
              </span>

              <span>PDF · Official Resume</span>
            </div>
          )}
        </motion.section>

        <footer className="resume-footer">
          <p>
            © {new Date().getFullYear()} Archit Deep. All rights reserved.
          </p>

          <a href="/#contact">
            Get in touch <ExternalLink size={14} />
          </a>
        </footer>
      </div>
    </main>
  );
}