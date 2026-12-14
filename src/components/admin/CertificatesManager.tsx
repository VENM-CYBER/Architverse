import { useEffect, useRef, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  Award,
  ExternalLink,
  Upload,
  FileText,
  Eye,
  Link,
  CheckCircle2,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

type Certificate = {
  id: string;
  name: string;
  issuer: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  description: string | null;
  certificate_url: string | null;
  created_at?: string;
};

const initialForm = {
  name: "",
  issuer: "",
  issue_date: "",
  expiry_date: "",
  description: "",
  certificate_url: "",
};

const STORAGE_BUCKET = "project-pdfs";

export default function CertificatesManager() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // FETCH CERTIFICATES
  const fetchCertificates = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setCertificates(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  // SELECT PDF
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      e.target.value = "";
      return;
    }

    // Maximum file size: 10 MB
    if (file.size > 10 * 1024 * 1024) {
      setError("PDF size must be less than 10 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);

    // A newly selected PDF takes priority over an existing URL.
    setForm((previous) => ({
      ...previous,
      certificate_url: "",
    }));
  };

  // UPLOAD PDF TO SUPABASE STORAGE
  const uploadCertificate = async (
    file: File
  ): Promise<string | null> => {
    setUploading(true);

    try {
      const safeFileName = file.name
        .replace(/[^a-zA-Z0-9.-]/g, "-")
        .replace(/-+/g, "-");

      const filePath = `${Date.now()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
          cacheControl: "3600",
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (err) {
      console.error("PDF upload error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload certificate PDF."
      );

      return null;
    } finally {
      setUploading(false);
    }
  };

  // ADD / UPDATE CERTIFICATE
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      let certificateUrl = form.certificate_url.trim();

      // Upload selected PDF first.
      if (selectedFile) {
        const uploadedUrl = await uploadCertificate(selectedFile);

        if (!uploadedUrl) {
          setSaving(false);
          return;
        }

        certificateUrl = uploadedUrl;
      }

      const certificateData = {
        name: form.name.trim(),
        issuer: form.issuer.trim() || null,
        issue_date: form.issue_date || null,
        expiry_date: form.expiry_date || null,
        description: form.description.trim() || null,
        certificate_url: certificateUrl || null,
      };

      const result = editingId
        ? await supabase
            .from("certificates")
            .update(certificateData)
            .eq("id", editingId)
        : await supabase
            .from("certificates")
            .insert([certificateData]);

      if (result.error) {
        throw result.error;
      }

      setSuccess(
        editingId
          ? "Certificate updated successfully!"
          : "Certificate added successfully!"
      );

      setForm(initialForm);
      setSelectedFile(null);
      setEditingId(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchCertificates();
    } catch (err) {
      console.error("Certificate save error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save certificate."
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT CERTIFICATE
  const handleEdit = (certificate: Certificate) => {
    setForm({
      name: certificate.name || "",
      issuer: certificate.issuer || "",
      issue_date: certificate.issue_date || "",
      expiry_date: certificate.expiry_date || "",
      description: certificate.description || "",
      certificate_url: certificate.certificate_url || "",
    });

    setSelectedFile(null);
    setEditingId(certificate.id);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE CERTIFICATE
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this certificate?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("certificates")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Certificate deleted successfully!");
      await fetchCertificates();
    }
  };

  // CANCEL EDITING
  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setError("");
    setSuccess("");
  };

  // FORMAT DATE
  const formatDate = (date: string | null) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="skills-manager">

      {/* PAGE HEADER */}

      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            PORTFOLIO MANAGEMENT
          </span>

          <h1>Certificates Manager</h1>

          <p>
            Manage your professional certifications,
            achievements and credentials.
          </p>
        </div>

        <div className="skills-total">
          <Award size={20} />

          <span>
            {certificates.length} Certificates
          </span>
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="admin-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-alert success">
          {success}
        </div>
      )}

      <div className="skills-manager-grid">

        {/* ADD / EDIT FORM */}

        <section className="admin-panel skills-form-panel">

          <div className="admin-panel-heading">
            <h2>
              {editingId
                ? "Edit Certificate"
                : "Add New Certificate"}
            </h2>

            {editingId && (
              <button
                type="button"
                className="icon-button"
                onClick={cancelEdit}
                title="Cancel editing"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="skills-form"
          >

            {/* CERTIFICATE NAME */}

            <label>
              Certificate Name

              <input
                type="text"
                placeholder="e.g. Generative AI Powered Data Analytics"
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
                required
              />
            </label>

            {/* ISSUER */}

            <label>
              Issuing Organization

              <input
                type="text"
                placeholder="e.g. Infosys, Forage, Google"
                value={form.issuer}
                onChange={(e) =>
                  setForm({
                    ...form,
                    issuer: e.target.value,
                  })
                }
              />
            </label>

            {/* ISSUE DATE */}

            <label>
              Issue Date

              <input
                type="date"
                value={form.issue_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    issue_date: e.target.value,
                  })
                }
              />
            </label>

            {/* EXPIRY DATE */}

            <label>
              Expiry Date (Optional)

              <input
                type="date"
                value={form.expiry_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expiry_date: e.target.value,
                  })
                }
              />
            </label>

            {/* DESCRIPTION */}

            <label>
              Certificate Description

              <textarea
                placeholder="Describe the certification, skills acquired, or achievements..."
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />
            </label>

            {/* PDF UPLOAD */}

            <div className="certificate-upload-section">

              <div className="certificate-upload-heading">
                <FileText size={18} />

                <div>
                  <strong>Certificate PDF</strong>

                  <span>
                    Upload your certificate or provide a PDF URL.
                  </span>
                </div>
              </div>

              <div className="certificate-upload-box">

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  id="certificate-pdf-upload"
                  className="certificate-file-input"
                />

                <label
                  htmlFor="certificate-pdf-upload"
                  className="certificate-upload-button"
                >
                  <Upload size={19} />

                  <span>
                    Choose PDF File
                  </span>
                </label>

                <span className="certificate-upload-hint">
                  PDF only · Maximum 10 MB
                </span>

              </div>

              {/* SELECTED PDF */}

              {selectedFile && (
                <div className="certificate-selected-file">
                  <div>
                    <FileText size={19} />

                    <div>
                      <strong>{selectedFile.name}</strong>

                      <span>
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);

                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    title="Remove selected PDF"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {/* EXISTING PDF */}

              {!selectedFile && form.certificate_url && (
                <div className="certificate-existing-file">
                  <CheckCircle2 size={17} />

                  <span>
                    Certificate PDF attached
                  </span>

                  <a
                    href={form.certificate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Preview <ExternalLink size={13} />
                  </a>
                </div>
              )}

              {/* SEPARATOR */}

              <div className="certificate-upload-divider">
                <span>OR USE PDF URL</span>
              </div>

              {/* PDF URL */}

              <label className="certificate-url-label">
                <span>
                  <Link size={15} />
                  Certificate PDF URL
                </span>

                <input
                  type="url"
                  placeholder="https://example.com/certificate.pdf"
                  value={form.certificate_url}
                  onChange={(e) => {
                    setForm({
                      ...form,
                      certificate_url: e.target.value,
                    });

                    if (selectedFile) {
                      setSelectedFile(null);

                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }
                  }}
                />
              </label>

              <p className="certificate-upload-note">
                Upload a PDF directly or paste a publicly accessible
                PDF link. If both are provided, the uploaded PDF
                takes priority.
              </p>

            </div>

            {/* PREVIEW */}

            {(selectedFile || form.certificate_url) && (
              <div className="certificate-form-preview">

                <div>
                  <FileText size={19} />

                  <span>
                    {selectedFile
                      ? selectedFile.name
                      : "Current certificate PDF"}
                  </span>
                </div>

                {form.certificate_url && !selectedFile && (
                  <a
                    href={form.certificate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Eye size={15} />
                    View PDF
                  </a>
                )}

              </div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving || uploading}
            >
              {saving || uploading ? (
                <Loader2 className="spin" size={18} />
              ) : editingId ? (
                <Save size={18} />
              ) : (
                <Plus size={18} />
              )}

              {uploading
                ? "Uploading PDF..."
                : saving
                  ? "Saving..."
                  : editingId
                    ? "Update Certificate"
                    : "Add Certificate"}
            </button>

          </form>
        </section>

        {/* CERTIFICATE LIST */}

        <section className="admin-panel skills-list-panel">

          <div className="admin-panel-heading">
            <h2>Your Certificates</h2>

            <span>
              {certificates.length} Total
            </span>
          </div>

          {loading ? (
            <div className="admin-loading">
              <Loader2 className="spin" size={24} />

              Loading certificates...
            </div>
          ) : certificates.length === 0 ? (
            <div className="admin-empty">
              <Award size={35} />

              <p>No certificates added yet.</p>

              <span>
                Add your first certificate using the form.
              </span>
            </div>
          ) : (
            <div className="skills-list">

              {certificates.map((certificate) => (
                <div
                  className="skill-admin-card"
                  key={certificate.id}
                >

                  <div className="skill-admin-info">

                    <div className="skill-admin-icon">
                      <Award size={20} />
                    </div>

                    <div>
                      <h3>{certificate.name}</h3>

                      <span>
                        {certificate.issuer ||
                          "Independent Certification"}
                      </span>

                      <div className="certificate-admin-details">

                        <span>
                          Issued: {formatDate(certificate.issue_date)}
                        </span>

                        {certificate.expiry_date && (
                          <span>
                            Expires: {formatDate(certificate.expiry_date)}
                          </span>
                        )}

                        {certificate.certificate_url && (
                          <a
                            href={certificate.certificate_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Eye size={14} />
                            View PDF
                            <ExternalLink size={12} />
                          </a>
                        )}

                      </div>
                    </div>

                  </div>

                  <div className="skill-admin-actions">

                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => handleEdit(certificate)}
                      title="Edit certificate"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="icon-button delete-button"
                      onClick={() => handleDelete(certificate.id)}
                      title="Delete certificate"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>

      {/* PDF UPLOAD STYLES */}

      <style>{`

        .certificate-upload-section {
          display: flex;
          flex-direction: column;
          gap: 15px;
          padding: 20px;
          border: 1px solid rgba(129,140,248,0.2);
          border-radius: 15px;
          background: rgba(99,102,241,0.035);
        }

        .certificate-upload-heading {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .certificate-upload-heading > svg {
          color: #818cf8;
        }

        .certificate-upload-heading strong,
        .certificate-upload-heading span {
          display: block;
        }

        .certificate-upload-heading strong {
          font-size: 14px;
        }

        .certificate-upload-heading span {
          margin-top: 4px;
          color: var(--text-secondary, #999);
          font-size: 11px;
        }

        .certificate-upload-box {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 9px;
        }

        .certificate-file-input {
          display: none;
        }

        .certificate-upload-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 12px 17px;
          border: 1px dashed rgba(129,140,248,0.55);
          border-radius: 10px;
          color: #c7d2fe;
          background: rgba(99,102,241,0.1);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.25s ease;
        }

        .certificate-upload-button:hover {
          border-color: #818cf8;
          background: rgba(99,102,241,0.2);
          transform: translateY(-2px);
        }

        .certificate-upload-hint {
          color: var(--text-secondary, #999);
          font-size: 10px;
        }

        .certificate-selected-file,
        .certificate-existing-file {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px;
          border: 1px solid rgba(34,197,94,0.2);
          border-radius: 10px;
          background: rgba(34,197,94,0.055);
        }

        .certificate-selected-file > div,
        .certificate-existing-file {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .certificate-selected-file > div > svg,
        .certificate-existing-file > svg {
          flex-shrink: 0;
          color: #4ade80;
        }

        .certificate-selected-file strong,
        .certificate-selected-file span {
          display: block;
          overflow-wrap: anywhere;
        }

        .certificate-selected-file strong {
          font-size: 11px;
        }

        .certificate-selected-file span {
          margin-top: 4px;
          color: var(--text-secondary, #999);
          font-size: 10px;
        }

        .certificate-selected-file button {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 30px;
          height: 30px;
          border: 0;
          border-radius: 8px;
          color: #f87171;
          background: rgba(239,68,68,0.1);
          cursor: pointer;
        }

        .certificate-existing-file {
          justify-content: flex-start;
          color: #86efac;
          font-size: 11px;
        }

        .certificate-existing-file a {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-left: auto;
          color: #a5b4fc;
          text-decoration: none;
        }

        .certificate-upload-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--text-secondary, #888);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .certificate-upload-divider::before,
        .certificate-upload-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.1);
        }

        .certificate-url-label > span {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .certificate-url-label > span svg {
          color: #a5b4fc;
        }

        .certificate-upload-note {
          margin: -5px 0 0;
          color: var(--text-secondary, #999);
          font-size: 10px;
          line-height: 1.7;
        }

        .certificate-form-preview {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px;
          border: 1px solid rgba(129,140,248,0.2);
          border-radius: 10px;
          background: rgba(99,102,241,0.06);
        }

        .certificate-form-preview > div,
        .certificate-form-preview > a {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
          font-size: 11px;
        }

        .certificate-form-preview > div svg {
          flex-shrink: 0;
          color: #a5b4fc;
        }

        .certificate-form-preview > div span {
          overflow-wrap: anywhere;
        }

        .certificate-form-preview > a {
          flex-shrink: 0;
          color: #a5b4fc;
          text-decoration: none;
        }

        .certificate-admin-details {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 9px 14px;
          margin-top: 10px;
        }

        .certificate-admin-details a {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #a5b4fc;
          font-size: 11px;
          font-weight: 650;
          text-decoration: none;
        }

        .certificate-admin-details a:hover {
          color: #c4b5fd;
        }

        @media (max-width: 500px) {
          .certificate-upload-section {
            padding: 14px;
          }

          .certificate-form-preview {
            align-items: flex-start;
            flex-direction: column;
          }
        }

      `}</style>
    </div>
  );
}
