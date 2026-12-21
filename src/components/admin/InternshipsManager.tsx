import { useEffect, useRef, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  BriefcaseBusiness,
  ExternalLink,
  Upload,
  FileText,
  File,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

type Internship = {
  id: string;
  role: string;
  company: string;
  employment_type: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  certificate_url: string | null;
};

const initialForm = {
  role: "",
  company: "",
  employment_type: "Internship",
  start_date: "",
  end_date: "",
  description: "",
  certificate_url: "",
};

const MAX_CERTIFICATE_SIZE = 10 * 1024 * 1024;
const CERTIFICATE_BUCKET = "certificates";

const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx"];

const getFileExtension = (fileName: string) =>
  fileName.split(".").pop()?.toLowerCase() ?? "";

const validateCertificateFile = (file: File) => {
  const extension = getFileExtension(file.name);

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    throw new Error(
      "Only PDF, DOC and DOCX certificate files are allowed."
    );
  }

  if (file.size > MAX_CERTIFICATE_SIZE) {
    throw new Error(
      "Certificate file must be 10 MB or smaller."
    );
  }
};

export default function InternshipsManager() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [certificateFile, setCertificateFile] =
    useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // FETCH INTERNSHIPS

  const fetchInternships = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("internships")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setInternships(data || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load internships."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchInternships();
  }, []);

  // RESET FORM

  const resetForm = () => {
    setForm(initialForm);
    setCertificateFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // UPLOAD CERTIFICATE TO SUPABASE

  const uploadCertificate = async (
    file: File
  ): Promise<string> => {
    validateCertificateFile(file);

    const extension = getFileExtension(file.name);

    const safeFileName = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .slice(0, 70);

    const filePath =
      `internships/${crypto.randomUUID()}-${safeFileName}.${extension}`;

    const contentTypes: Record<string, string> = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };

    const { error: uploadError } = await supabase.storage
      .from(CERTIFICATE_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: contentTypes[extension],
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from(CERTIFICATE_BUCKET)
      .getPublicUrl(filePath);

    if (!data.publicUrl) {
      throw new Error(
        "Certificate uploaded, but public URL could not be created."
      );
    }

    return data.publicUrl;
  };

  // ADD / UPDATE INTERNSHIP

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      let certificateUrl =
        form.certificate_url.trim() || null;

      if (certificateFile) {
        certificateUrl =
          await uploadCertificate(certificateFile);
      }

      const internshipData = {
        role: form.role.trim(),
        company: form.company.trim(),

        employment_type:
          form.employment_type.trim() || null,

        start_date: form.start_date || null,
        end_date: form.end_date || null,

        description:
          form.description.trim() || null,

        certificate_url: certificateUrl,
      };

      const result = editingId
        ? await supabase
            .from("internships")
            .update(internshipData)
            .eq("id", editingId)
        : await supabase
            .from("internships")
            .insert([internshipData]);

      if (result.error) throw result.error;

      setSuccess(
        editingId
          ? "Internship updated successfully!"
          : "Internship added successfully!"
      );

      setEditingId(null);

      resetForm();

      await fetchInternships();

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT INTERNSHIP

  const handleEdit = (internship: Internship) => {
    setForm({
      role: internship.role,
      company: internship.company,

      employment_type:
        internship.employment_type || "Internship",

      start_date: internship.start_date || "",
      end_date: internship.end_date || "",

      description: internship.description || "",

      certificate_url:
        internship.certificate_url || "",
    });

    setCertificateFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setEditingId(internship.id);

    setError("");
    setSuccess("");
  };

  // DELETE INTERNSHIP

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this internship?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("internships")
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      setSuccess(
        "Internship deleted successfully!"
      );

      await fetchInternships();

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete internship."
      );
    }
  };

  // CANCEL EDIT

  const cancelEdit = () => {
    setEditingId(null);

    resetForm();

    setError("");
    setSuccess("");
  };

  // FORMAT DATE

  const formatDate = (date: string | null) => {
    if (!date) return "Present";

    return new Date(
      `${date}T00:00:00`
    ).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  };

  // FILE SELECTION

  const handleFileChange = (file: File | null) => {
    setError("");
    setCertificateFile(null);

    if (!file) return;

    try {
      validateCertificateFile(file);
      setCertificateFile(file);

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid certificate file."
      );

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="skills-manager">

      {/* HEADER */}

      <div className="admin-page-heading">

        <div>
          <span className="admin-eyebrow">
            PORTFOLIO MANAGEMENT
          </span>

          <h1>Internships Manager</h1>

          <p>
            Add, update, and manage your internship experiences.
          </p>
        </div>

        <div className="skills-total">
          <BriefcaseBusiness size={20} />

          <span>
            {internships.length} Internships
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

        {/* INTERNSHIP FORM */}

        <section className="admin-panel skills-form-panel">

          <div className="admin-panel-heading">

            <h2>
              {editingId
                ? "Edit Internship"
                : "Add New Internship"}
            </h2>

            {editingId && (
              <button
                type="button"
                className="icon-button"
                onClick={cancelEdit}
              >
                <X size={18} />
              </button>
            )}

          </div>

          <form
            onSubmit={handleSubmit}
            className="skills-form"
          >

            {/* ROLE */}

            <label>
              Job Role / Position

              <input
                type="text"
                placeholder="e.g. Machine Learning Intern"
                value={form.role}
                onChange={(e) =>
                  setForm({
                    ...form,
                    role: e.target.value,
                  })
                }
                required
              />
            </label>

            {/* COMPANY */}

            <label>
              Company Name

              <input
                type="text"
                placeholder="e.g. CodSoft"
                value={form.company}
                onChange={(e) =>
                  setForm({
                    ...form,
                    company: e.target.value,
                  })
                }
                required
              />
            </label>

            {/* EMPLOYMENT TYPE */}

            <label>
              Employment Type

              <select
                value={form.employment_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    employment_type: e.target.value,
                  })
                }
              >
                <option value="Internship">
                  Internship
                </option>

                <option value="Remote Internship">
                  Remote Internship
                </option>

                <option value="On-site Internship">
                  On-site Internship
                </option>

                <option value="Hybrid Internship">
                  Hybrid Internship
                </option>

                <option value="Full-time">
                  Full-time
                </option>

                <option value="Part-time">
                  Part-time
                </option>

              </select>
            </label>

            {/* START DATE */}

            <label>
              Start Date

              <input
                type="date"
                value={form.start_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    start_date: e.target.value,
                  })
                }
              />
            </label>

            {/* END DATE */}

            <label>
              End Date

              <input
                type="date"
                value={form.end_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    end_date: e.target.value,
                  })
                }
              />
            </label>

            {/* DESCRIPTION */}

            <label>
              Internship Description

              <textarea
                placeholder="Describe your responsibilities, projects, and achievements..."
                rows={5}
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />
            </label>

            {/* CERTIFICATE URL */}

            <label>
              Certificate / Verification URL (Optional)

              <input
                type="url"
                placeholder="https://example.com/certificate"
                value={form.certificate_url}
                onChange={(e) =>
                  setForm({
                    ...form,
                    certificate_url: e.target.value,
                  })
                }
              />
            </label>

            {/* CERTIFICATE FILE UPLOAD */}

            <div className="certificate-upload-field">

              <label htmlFor="internship-certificate-file">
                Upload Certificate File (Optional)
              </label>

              <div className="certificate-upload-box">

                <Upload size={21} />

                <input
                  ref={fileInputRef}
                  id="internship-certificate-file"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) =>
                    handleFileChange(
                      e.target.files?.[0] ?? null
                    )
                  }
                />

                <small>
                  PDF, DOC or DOCX · Maximum 10 MB
                </small>

              </div>

              {/* SELECTED FILE */}

              {certificateFile && (
                <div className="certificate-selected-file">

                  {certificateFile.name
                    .toLowerCase()
                    .endsWith(".pdf") ? (
                    <FileText size={17} />
                  ) : (
                    <File size={17} />
                  )}

                  <span>
                    {certificateFile.name}
                  </span>

                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Remove selected certificate"
                    onClick={() => {
                      setCertificateFile(null);

                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                  >
                    <X size={15} />
                  </button>

                </div>
              )}

              {editingId &&
                form.certificate_url &&
                !certificateFile && (
                  <p className="certificate-current-file">
                    An existing certificate is saved.
                    Select a new file to replace it.
                  </p>
                )}

            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving}
            >

              {saving ? (
                <Loader2
                  className="spin"
                  size={18}
                />
              ) : editingId ? (
                <Save size={18} />
              ) : (
                <Plus size={18} />
              )}

              {saving
                ? "Saving..."
                : editingId
                  ? "Update Internship"
                  : "Add Internship"}

            </button>

          </form>

        </section>

        {/* INTERNSHIP LIST */}

        <section className="admin-panel skills-list-panel">

          <div className="admin-panel-heading">

            <h2>Your Internships</h2>

            <span>
              {internships.length} Total
            </span>

          </div>

          {loading ? (

            <div className="admin-loading">

              <Loader2
                className="spin"
                size={24}
              />

              Loading internships...

            </div>

          ) : internships.length === 0 ? (

            <div className="admin-empty">

              <BriefcaseBusiness size={35} />

              <p>No internships added yet.</p>

              <span>
                Add your first internship using the form.
              </span>

            </div>

          ) : (

            <div className="skills-list">

              {internships.map((internship) => (

                <div
                  className="skill-admin-card"
                  key={internship.id}
                >

                  <div className="skill-admin-info">

                    <div className="skill-admin-icon">
                      <BriefcaseBusiness size={20} />
                    </div>

                    <div>

                      <h3>
                        {internship.role}
                      </h3>

                      <span>
                        {internship.company}
                      </span>

                      <div className="certificate-admin-details">

                        <span>
                          {internship.employment_type || "Internship"}
                        </span>

                        <span>
                          {formatDate(internship.start_date)}
                          {" - "}
                          {formatDate(internship.end_date)}
                        </span>

                        {internship.certificate_url && (

                          <a
                            href={internship.certificate_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >

                            <ExternalLink size={13} />

                            View Certificate

                          </a>

                        )}

                      </div>

                    </div>

                  </div>

                  <div className="skill-admin-actions">

                    <button
                      type="button"
                      className="icon-button"
                      onClick={() =>
                        handleEdit(internship)
                      }
                      title="Edit internship"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="icon-button delete-button"
                      onClick={() =>
                        handleDelete(internship.id)
                      }
                      title="Delete internship"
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

    </div>
  );
}