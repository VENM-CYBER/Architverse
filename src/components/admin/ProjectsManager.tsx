import { useEffect, useState, type FormEvent } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  FolderKanban,
  ExternalLink,
  Star,
  Image as ImageIcon,
  FileText,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

type Project = {
  id: string;
  project_number: string | null;
  category: string;
  title: string;
  subtitle: string | null;
  description: string;
  technologies: string[] | null;
  theme: string | null;
  github_url: string | null;
  demo_url: string | null;
  image_url: string | null;
  featured: boolean | null;
  sort_order: number | null;
  pdf_url: string | null;
  created_at?: string;
  updated_at?: string;
};

const initialForm = {
  project_number: "",
  category: "AI / ML",
  title: "",
  subtitle: "",
  description: "",
  technologies: "",
  theme: "purple",
  github_url: "",
  demo_url: "",
  image_url: "",
  pdf_url: "",
  featured: false,
  sort_order: 0,
};

export default function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH PROJECTS
  const fetchProjects = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setProjects((data || []) as Project[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // UPDATE FORM
  const updateForm = (
    field: keyof typeof initialForm,
    value: string | number | boolean
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ADD / UPDATE PROJECT
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const technologies = form.technologies
      .split(",")
      .map((technology) => technology.trim())
      .filter(Boolean);

    const projectData = {
      project_number: form.project_number.trim() || null,
      category: form.category.trim(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || null,
      description: form.description.trim(),
      technologies,
      theme: form.theme,
      github_url: form.github_url.trim() || null,
      demo_url: form.demo_url.trim() || null,
      image_url: form.image_url.trim() || null,
      pdf_url: form.pdf_url.trim() || null,
      featured: form.featured,
      sort_order: Number(form.sort_order),
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("projects")
          .update(projectData)
          .eq("id", editingId)
      : await supabase
          .from("projects")
          .insert([projectData]);

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(
        editingId
          ? "Project updated successfully!"
          : "Project added successfully!"
      );

      setForm(initialForm);
      setEditingId(null);

      await fetchProjects();
    }

    setSaving(false);
  };

  // EDIT PROJECT
  const handleEdit = (project: Project) => {
    setForm({
      project_number: project.project_number || "",
      category: project.category || "AI / ML",
      title: project.title || "",
      subtitle: project.subtitle || "",
      description: project.description || "",
      technologies: (project.technologies || []).join(", "),
      theme: project.theme || "purple",
      github_url: project.github_url || "",
      demo_url: project.demo_url || "",
      image_url: project.image_url || "",
      pdf_url: project.pdf_url || "",
      featured: Boolean(project.featured),
      sort_order: project.sort_order ?? 0,
    });

    setEditingId(project.id);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE PROJECT
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this project?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Project deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      await fetchProjects();
    }
  };

  // CANCEL EDITING
  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
  };

  // FORMAT DATE
  const formatDate = (date?: string) => {
    if (!date) return "Recently added";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently added";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="skills-manager projects-manager">

      {/* PAGE HEADER */}

      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            PORTFOLIO MANAGEMENT
          </span>

          <h1>Projects Manager</h1>

          <p>
            Create, edit and organize your portfolio projects.
          </p>
        </div>

        <div className="skills-total">
          <FolderKanban size={20} />

          <span>{projects.length} Projects</span>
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
              {editingId ? "Edit Project" : "Add New Project"}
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

            <label>
              Project Number

              <input
                type="text"
                placeholder="e.g. 01"
                value={form.project_number}
                onChange={(e) =>
                  updateForm("project_number", e.target.value)
                }
              />
            </label>

            <label>
              Project Category

              <select
                value={form.category}
                onChange={(e) =>
                  updateForm("category", e.target.value)
                }
                required
              >
                <option value="AI / ML">AI / ML</option>
                <option value="Web Development">Web Development</option>
                <option value="Full Stack">Full Stack</option>
                <option value="Blockchain">Blockchain</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Data Science">Data Science</option>
                <option value="Automation">Automation</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label>
              Project Title

              <input
                type="text"
                placeholder="e.g. DAY-TRACKER"
                value={form.title}
                onChange={(e) =>
                  updateForm("title", e.target.value)
                }
                required
              />
            </label>

            <label>
              Project Subtitle

              <input
                type="text"
                placeholder="e.g. AI-Powered Productivity Platform"
                value={form.subtitle}
                onChange={(e) =>
                  updateForm("subtitle", e.target.value)
                }
              />
            </label>

            <label>
              Project Description

              <textarea
                rows={6}
                placeholder="Describe the project, its purpose, features and technologies..."
                value={form.description}
                onChange={(e) =>
                  updateForm("description", e.target.value)
                }
                required
              />
            </label>

            <label>
              Technologies

              <input
                type="text"
                placeholder="React, TypeScript, Node.js, MongoDB"
                value={form.technologies}
                onChange={(e) =>
                  updateForm("technologies", e.target.value)
                }
              />

              <small>
                Separate technologies using commas.
              </small>
            </label>

            <label>
              Project Theme

              <select
                value={form.theme}
                onChange={(e) =>
                  updateForm("theme", e.target.value)
                }
              >
                <option value="purple">Purple</option>
                <option value="blue">Blue</option>
                <option value="cyan">Cyan</option>
                <option value="green">Green</option>
                <option value="orange">Orange</option>
                <option value="pink">Pink</option>
              </select>
            </label>

            <label>
              GitHub Repository URL

              <input
                type="url"
                placeholder="https://github.com/username/project"
                value={form.github_url}
                onChange={(e) =>
                  updateForm("github_url", e.target.value)
                }
              />
            </label>

            <label>
              Live Demo URL

              <input
                type="url"
                placeholder="https://your-project.vercel.app"
                value={form.demo_url}
                onChange={(e) =>
                  updateForm("demo_url", e.target.value)
                }
              />
            </label>

            <label>
              Project Image URL

              <input
                type="url"
                placeholder="https://example.com/project-image.png"
                value={form.image_url}
                onChange={(e) =>
                  updateForm("image_url", e.target.value)
                }
              />
            </label>

            {form.image_url && (
              <div className="project-image-preview">
                <img
                  src={form.image_url}
                  alt="Project preview"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            <label>
              Project PDF URL

              <input
                type="url"
                placeholder="https://example.com/project-report.pdf"
                value={form.pdf_url}
                onChange={(e) =>
                  updateForm("pdf_url", e.target.value)
                }
              />
            </label>

            <label>
              Display Order

              <input
                type="number"
                min="0"
                value={form.sort_order}
                onChange={(e) =>
                  updateForm("sort_order", Number(e.target.value))
                }
              />

              <small>
                Lower numbers appear first.
              </small>
            </label>

            <label className="project-featured-toggle">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  updateForm("featured", e.target.checked)
                }
              />

              <Star size={17} />

              Feature this project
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
                  ? "Update Project"
                  : "Add Project"}
            </button>

          </form>
        </section>

        {/* PROJECT LIST */}

        <section className="admin-panel skills-list-panel">

          <div className="admin-panel-heading">
            <h2>Your Projects</h2>

            <button
              type="button"
              className="icon-button"
              onClick={fetchProjects}
              title="Refresh projects"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          {loading ? (
            <div className="admin-loading">
              <Loader2 className="spin" size={24} />

              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="admin-empty">
              <FolderKanban size={35} />

              <p>No projects added yet.</p>

              <span>
                Add your first project using the form.
              </span>
            </div>
          ) : (
            <div className="skills-list">

              {projects.map((project) => (
                <article
                  className="skill-admin-card project-admin-card"
                  key={project.id}
                >

                  <div className="project-admin-image">
                    {project.image_url ? (
                      <img
                        src={project.image_url}
                        alt={project.title}
                      />
                    ) : (
                      <ImageIcon size={25} />
                    )}
                  </div>

                  <div className="skill-admin-info">

                    <div>
                      <div className="project-admin-badges">
                        <span>{project.category}</span>

                        {project.featured && (
                          <span className="featured-badge">
                            <Star size={12} />
                            Featured
                          </span>
                        )}
                      </div>

                      <h3>{project.title}</h3>

                      {project.subtitle && (
                        <p>{project.subtitle}</p>
                      )}

                      <div className="project-admin-technologies">
                        {(project.technologies || []).map(
                          (technology, index) => (
                            <span key={`${technology}-${index}`}>
                              {technology}
                            </span>
                          )
                        )}
                      </div>

                      <div className="certificate-admin-details">

                        <span>
                          Order: {project.sort_order ?? 0}
                        </span>

                        <span>
                          {formatDate(project.created_at)}
                        </span>

                        {project.github_url && (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span className="github-text-icon">
                              GH
                            </span>

                            GitHub
                          </a>
                        )}

                        {project.demo_url && (
                          <a
                            href={project.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink size={13} />
                            Live Demo
                          </a>
                        )}

                        {project.pdf_url && (
                          <a
                            href={project.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <FileText size={13} />
                            Project PDF
                          </a>
                        )}

                      </div>
                    </div>

                  </div>

                  <div className="skill-admin-actions">

                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => handleEdit(project)}
                      title="Edit project"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="icon-button delete-button"
                      onClick={() => handleDelete(project.id)}
                      title="Delete project"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

      </div>
    </div>
  );
}