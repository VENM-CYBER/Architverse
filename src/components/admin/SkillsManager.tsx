import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  Code2,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

type Skill = {
  id: string;
  name: string;
  category: string;
  proficiency: number;
  icon: string | null;
};

const initialForm = {
  name: "",
  category: "",
  proficiency: 80,
  icon: "",
};

export default function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSkills = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("skills")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setSkills(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const skillData = {
      name: form.name.trim(),
      category: form.category.trim(),
      proficiency: Number(form.proficiency),
      icon: form.icon.trim() || null,
    };

    const result = editingId
      ? await supabase
          .from("skills")
          .update(skillData)
          .eq("id", editingId)
      : await supabase.from("skills").insert([skillData]);

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(
        editingId
          ? "Skill updated successfully!"
          : "Skill added successfully!"
      );

      setForm(initialForm);
      setEditingId(null);

      await fetchSkills();
    }

    setSaving(false);
  };

  const handleEdit = (skill: Skill) => {
    setForm({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      icon: skill.icon || "",
    });

    setEditingId(skill.id);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("skills")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Skill deleted successfully!");
      await fetchSkills();
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  return (
    <div className="skills-manager">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">PORTFOLIO MANAGEMENT</span>
          <h1>Skills Manager</h1>
          <p>Add, update, and manage your technical skills.</p>
        </div>

        <div className="skills-total">
          <Code2 size={20} />
          <span>{skills.length} Skills</span>
        </div>
      </div>

      {error && <div className="admin-alert error">{error}</div>}
      {success && <div className="admin-alert success">{success}</div>}

      <div className="skills-manager-grid">
        <section className="admin-panel skills-form-panel">
          <div className="admin-panel-heading">
            <h2>{editingId ? "Edit Skill" : "Add New Skill"}</h2>
            {editingId && (
              <button className="icon-button" onClick={cancelEdit}>
                <X size={18} />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="skills-form">
            <label>
              Skill Name
              <input
                type="text"
                placeholder="e.g. Python"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
              />
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                required
              >
                <option value="">Select Category</option>
                <option value="Programming">Programming</option>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="AI / ML">AI / ML</option>
                <option value="Database">Database</option>
                <option value="Tools">Tools</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label>
              Proficiency ({form.proficiency}%)
              <input
                type="range"
                min="0"
                max="100"
                value={form.proficiency}
                onChange={(e) =>
                  setForm({
                    ...form,
                    proficiency: Number(e.target.value),
                  })
                }
              />
            </label>

            <label>
              Icon Name (Optional)
              <input
                type="text"
                placeholder="e.g. python, react, java"
                value={form.icon}
                onChange={(e) =>
                  setForm({ ...form, icon: e.target.value })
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
                  ? "Update Skill"
                  : "Add Skill"}
            </button>
          </form>
        </section>

        <section className="admin-panel skills-list-panel">
          <div className="admin-panel-heading">
            <h2>Your Skills</h2>
            <span>{skills.length} Total</span>
          </div>

          {loading ? (
            <div className="admin-loading">
              <Loader2 className="spin" size={24} />
              Loading skills...
            </div>
          ) : skills.length === 0 ? (
            <div className="admin-empty">
              <Code2 size={35} />
              <p>No skills added yet.</p>
              <span>Add your first skill using the form.</span>
            </div>
          ) : (
            <div className="skills-list">
              {skills.map((skill) => (
                <div className="skill-admin-card" key={skill.id}>
                  <div className="skill-admin-info">
                    <div className="skill-admin-icon">
                      <Code2 size={20} />
                    </div>

                    <div>
                      <h3>{skill.name}</h3>
                      <span>{skill.category}</span>
                    </div>
                  </div>

                  <div className="skill-admin-progress">
                    <div className="skill-progress-track">
                      <div
                        className="skill-progress-fill"
                        style={{ width: `${skill.proficiency}%` }}
                      />
                    </div>
                    <span>{skill.proficiency}%</span>
                  </div>

                  <div className="skill-admin-actions">
                    <button
                      className="icon-button"
                      onClick={() => handleEdit(skill)}
                      title="Edit skill"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="icon-button delete-button"
                      onClick={() => handleDelete(skill.id)}
                      title="Delete skill"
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