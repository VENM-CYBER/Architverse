import { useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  BriefcaseBusiness,
  ExternalLink,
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

export default function InternshipsManager() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchInternships = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("internships")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setInternships(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchInternships();
  }, []);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const internshipData = {
      role: form.role.trim(),
      company: form.company.trim(),
      employment_type: form.employment_type.trim() || null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      description: form.description.trim() || null,
      certificate_url: form.certificate_url.trim() || null,
    };

    const result = editingId
      ? await supabase
          .from("internships")
          .update(internshipData)
          .eq("id", editingId)
      : await supabase
          .from("internships")
          .insert([internshipData]);

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(
        editingId
          ? "Internship updated successfully!"
          : "Internship added successfully!"
      );

      setForm(initialForm);
      setEditingId(null);

      await fetchInternships();
    }

    setSaving(false);
  };

  const handleEdit = (internship: Internship) => {
    setForm({
      role: internship.role,
      company: internship.company,
      employment_type: internship.employment_type || "Internship",
      start_date: internship.start_date || "",
      end_date: internship.end_date || "",
      description: internship.description || "",
      certificate_url: internship.certificate_url || "",
    });

    setEditingId(internship.id);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this internship?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("internships")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Internship deleted successfully!");
      await fetchInternships();
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Present";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="skills-manager">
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
          <span>{internships.length} Internships</span>
        </div>
      </div>

      {error && (
        <div className="admin-alert error">{error}</div>
      )}

      {success && (
        <div className="admin-alert success">{success}</div>
      )}

      <div className="skills-manager-grid">
        {/* ADD / EDIT FORM */}

        <section className="admin-panel skills-form-panel">
          <div className="admin-panel-heading">
            <h2>
              {editingId ? "Edit Internship" : "Add New Internship"}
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

          <form onSubmit={handleSubmit} className="skills-form">
            <label>
              Job Role / Position

              <input
                type="text"
                placeholder="e.g. Machine Learning Intern"
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value })
                }
                required
              />
            </label>

            <label>
              Company Name

              <input
                type="text"
                placeholder="e.g. CodSoft"
                value={form.company}
                onChange={(e) =>
                  setForm({ ...form, company: e.target.value })
                }
                required
              />
            </label>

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
                <option value="Internship">Internship</option>
                <option value="Remote Internship">
                  Remote Internship
                </option>
                <option value="On-site Internship">
                  On-site Internship
                </option>
                <option value="Hybrid Internship">
                  Hybrid Internship
                </option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
              </select>
            </label>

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

            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="spin" size={18} />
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
            <span>{internships.length} Total</span>
          </div>

          {loading ? (
            <div className="admin-loading">
              <Loader2 className="spin" size={24} />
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
                      <h3>{internship.role}</h3>

                      <span>{internship.company}</span>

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
                      className="icon-button"
                      onClick={() => handleEdit(internship)}
                      title="Edit internship"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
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