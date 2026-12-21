import { useEffect, useRef, useState } from "react";
import {
  Upload,
  FileText,
  Download,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import "./ResumeManager.css";

const BUCKET = "certificates";
const FILE_PATH = "resume/current-resume.pdf";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function ResumeManager() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [resumeUrl, setResumeUrl] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchResume = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: listError } = await supabase.storage
        .from(BUCKET)
        .list("resume", {
          search: "current-resume.pdf",
        });

      if (listError) throw listError;

      const resume = data?.find(
        (file) => file.name === "current-resume.pdf"
      );

      if (resume) {
        const { data: publicData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(FILE_PATH);

        setResumeUrl(publicData.publicUrl);
        setLastUpdated(resume.updated_at || resume.created_at || "");
      } else {
        setResumeUrl("");
        setLastUpdated("");
      }
    } catch (err) {
      console.error("Resume loading failed:", err);
      setError("Unable to load your resume. Please check Storage permissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchResume();
  }, []);

  const handleUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    if (file.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Resume must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(FILE_PATH, file, {
          cacheControl: "3600",
          contentType: "application/pdf",
          upsert: true,
        });

      if (uploadError) throw uploadError;

      await fetchResume();

      setMessage("Your resume has been uploaded successfully.");
    } catch (err) {
      console.error("Resume upload failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Resume upload failed. Please try again."
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDownload = () => {
    if (!resumeUrl) return;

    window.open(resumeUrl, "_blank", "noopener,noreferrer");
  };

  if (loading) {
    return (
      <div className="resume-manager-loading">
        <Loader2 className="resume-spinner" size={28} />
        <span>Loading resume...</span>
      </div>
    );
  }

  return (
    <section className="resume-manager">
      <div className="resume-manager-heading">
        <div>
          <span className="resume-eyebrow">DOCUMENT MANAGEMENT</span>
          <h2>Resume Manager</h2>
          <p>
            Manage the resume displayed on your public ARCHITVERSE website.
          </p>
        </div>

        <div className="resume-status-badge">
          <span />
          {resumeUrl ? "Resume Published" : "No Resume Uploaded"}
        </div>
      </div>

      {message && (
        <div className="resume-notice success">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {error && (
        <div className="resume-notice error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="resume-manager-grid">
        <div className="resume-upload-panel">
          <div className="resume-panel-icon">
            <Upload size={25} />
          </div>

          <h3>{resumeUrl ? "Replace your resume" : "Upload your resume"}</h3>

          <p>
            Upload your latest professional resume. Your existing public
            resume will be replaced automatically.
          </p>

          <div className="resume-upload-area">
            <FileText size={36} />

            <strong>PDF document</strong>
            <span>Maximum file size: 10 MB</span>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleUpload}
              hidden
              disabled={uploading}
            />

            <button
              type="button"
              className="resume-upload-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <Loader2 size={17} className="resume-spinner" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={17} />
                  {resumeUrl ? "Replace Resume" : "Choose PDF"}
                </>
              )}
            </button>
          </div>

          <div className="resume-upload-info">
            <CheckCircle2 size={16} />
            Only your administrator account can upload or replace this file.
          </div>
        </div>

        <div className="resume-details-panel">
          <div className="resume-details-header">
            <div>
              <span className="resume-eyebrow">CURRENT DOCUMENT</span>
              <h3>Published Resume</h3>
            </div>

            <FileText size={24} />
          </div>

          {resumeUrl ? (
            <>
              <div className="resume-file-card">
                <div className="resume-file-icon">
                  <FileText size={27} />
                </div>

                <div className="resume-file-information">
                  <strong>Archit_Deep_Resume.pdf</strong>
                  <span>PDF Document</span>
                </div>

                <CheckCircle2 size={20} className="resume-file-check" />
              </div>

              <div className="resume-date">
                <span>Last updated</span>
                <strong>
                  {lastUpdated
                    ? new Date(lastUpdated).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "Recently uploaded"}
                </strong>
              </div>

              <div className="resume-document-actions">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="resume-action-button primary"
                >
                  <Download size={17} />
                  View / Download
                </button>

                <button
                  type="button"
                  onClick={() => window.open("/resume", "_blank")}
                  className="resume-action-button secondary"
                >
                  <ExternalLink size={17} />
                  Public Page
                </button>
              </div>
            </>
          ) : (
            <div className="resume-empty-state">
              <FileText size={40} />
              <h4>No resume uploaded yet</h4>
              <p>Upload your PDF to publish your dedicated resume page.</p>
            </div>
          )}

          <button
            type="button"
            className="resume-refresh-button"
            onClick={fetchResume}
            disabled={uploading}
          >
            <RefreshCw size={15} />
            Refresh status
          </button>
        </div>
      </div>
    </section>
  );
}