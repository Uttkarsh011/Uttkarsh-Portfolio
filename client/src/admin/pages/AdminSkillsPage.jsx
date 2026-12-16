import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import PrimaryButton from '../../components/common/PrimaryButton';
import SecondaryButton from '../../components/common/SecondaryButton';
import {
  AdminAlert,
  AdminField,
  AdminTextInput,
  ConfirmDeleteModal,
  StatusBadgePill,
} from '../components/AdminFormFields';
import { useUnsavedWarning } from '../hooks/useAdminUi';
import { adminApi } from '../services/adminApiClient';

const SKILL_CATEGORIES = [
  'Programming',
  'Frontend',
  'Data Science',
  'AI/ML',
  'Database and Tools',
];

const EMPTY_SKILL = {
  name: '',
  category: 'Programming',
  sortOrder: 0,
  published: true,
};

/**
 * Admin Skills CRUD (Name and Category ONLY — levels are intentionally excluded).
 */
export default function AdminSkillsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [showForm, setShowForm] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useUnsavedWarning(showForm && dirty);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.listResource('skills');
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Unable to load skills.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SKILL, sortOrder: items.length + 1 });
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      sortOrder: item.sortOrder ?? 0,
      published: Boolean(item.published),
    });
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        sortOrder: Number(form.sortOrder) || 0,
        published: Boolean(form.published),
      };
      if (editingId) {
        await adminApi.updateResource('skills', editingId, payload);
        setSuccess(`Updated skill "${form.name}".`);
      } else {
        await adminApi.createResource('skills', payload);
        setSuccess(`Added skill "${form.name}".`);
      }
      setShowForm(false);
      setDirty(false);
      await loadSkills();
    } catch (err) {
      setError(err?.message || 'Unable to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    try {
      await adminApi.togglePublish('skills', item.id, !item.published);
      setSuccess(`"${item.name}" is now ${!item.published ? 'Published' : 'Draft'}.`);
      await loadSkills();
    } catch (err) {
      setError(err?.message || 'Unable to change publish state.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteResource('skills', deleteTarget.id);
      setSuccess(`Deleted skill "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadSkills();
    } catch (err) {
      setError(err?.message || 'Unable to delete skill.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-[var(--color-accent)] uppercase">
            Names Only
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
            Skills
          </h1>
        </div>
        <PrimaryButton size="sm" onClick={startCreate} icon={Plus} iconPosition="left">
          Add Skill
        </PrimaryButton>
      </div>

      <AdminAlert type="error" message={error} onDismiss={() => setError('')} />
      <AdminAlert type="success" message={success} onDismiss={() => setSuccess('')} />

      {showForm ? (
        <GlassCard hoverable={false}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <AdminField id="sk-name" label="Skill Name" required maxLength={80} valueLength={form.name.length}>
                <AdminTextInput
                  id="sk-name"
                  value={form.name}
                  onChange={(v) => {
                    setForm((p) => ({ ...p, name: v }));
                    setDirty(true);
                  }}
                  maxLength={80}
                  required
                />
              </AdminField>

              <AdminField id="sk-cat" label="Category" required>
                <select
                  id="sk-cat"
                  value={form.category}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, category: e.target.value }));
                    setDirty(true);
                  }}
                  className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-border-accent)] focus:outline-none"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField id="sk-order" label="Sort Order">
                <AdminTextInput
                  id="sk-order"
                  type="number"
                  min={0}
                  value={String(form.sortOrder)}
                  onChange={(v) => {
                    setForm((p) => ({ ...p, sortOrder: Number(v) || 0 }));
                    setDirty(true);
                  }}
                />
              </AdminField>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => {
                  setForm((p) => ({ ...p, published: e.target.checked }));
                  setDirty(true);
                }}
              />
              <span>Published on public portfolio</span>
            </label>

            <div className="flex justify-end gap-3 border-t border-[var(--color-border-subtle)] pt-4">
              <SecondaryButton size="sm" onClick={() => setShowForm(false)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" size="sm" disabled={saving} icon={Save} iconPosition="left">
                {saving ? 'Saving...' : 'Save Skill'}
              </PrimaryButton>
            </div>
          </form>
        </GlassCard>
      ) : null}

      {loading ? (
        <GlassCard hoverable={false} className="flex justify-center py-10">
          <LoadingIndicator label="Loading skills" />
        </GlassCard>
      ) : items.length === 0 ? (
        <GlassCard hoverable={false}>
          <p className="text-sm text-[var(--color-text-secondary)]">No skills added yet.</p>
        </GlassCard>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <GlassCard hoverable={false} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-[var(--color-text-primary)]">{item.name}</span>
                    <StatusBadgePill published={item.published} />
                  </div>
                  <p className="font-mono text-xs text-[var(--color-text-secondary)]">
                    {item.category} &bull; Order: {item.sortOrder} &bull; Updated:{' '}
                    {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '—'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <SecondaryButton size="sm" onClick={() => handleTogglePublish(item)}>
                    {item.published ? 'Unpublish' : 'Publish'}
                  </SecondaryButton>
                  <SecondaryButton size="sm" onClick={() => startEdit(item)} icon={Pencil}>
                    Edit
                  </SecondaryButton>
                  <SecondaryButton
                    size="sm"
                    onClick={() => setDeleteTarget(item)}
                    icon={Trash2}
                  >
                    Delete
                  </SecondaryButton>
                </div>
              </GlassCard>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDeleteModal
        itemTitle={deleteTarget?.name}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
