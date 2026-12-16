import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import PrimaryButton from '../../components/common/PrimaryButton';
import SecondaryButton from '../../components/common/SecondaryButton';
import {
  AdminAlert,
  AdminField,
  AdminTextarea,
  AdminTextInput,
  ConfirmDeleteModal,
  StatusBadgePill,
} from '../components/AdminFormFields';
import { useUnsavedWarning } from '../hooks/useAdminUi';
import { adminApi } from '../services/adminApiClient';
import { slugify } from '../utils/slugify';

const TABS = [
  { id: 'currently_learning', label: 'Currently Learning', resource: 'learning-records', kind: 'currently_learning' },
  { id: 'milestones', label: 'Milestones', resource: 'milestones', kind: null },
  { id: 'completed_course', label: 'Completed Courses', resource: 'learning-records', kind: 'completed_course' },
  { id: 'record', label: 'Learning Records', resource: 'learning-records', kind: 'record' },
  { id: 'goal', label: 'Technical Goals', resource: 'learning-records', kind: 'goal' },
];

export default function AdminLearningPage() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [milestones, setMilestones] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: '',
    provider: '',
    topic: '',
    area: '',
    focus: '',
    summary: '',
    description: '',
    startedAt: '',
    date: '',
    credentialUrl: '',
    referenceUrl: '',
    sortOrder: 1,
    published: true,
  });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useUnsavedWarning(showForm && dirty);

  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0];

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ms, lr] = await Promise.all([
        adminApi.listResource('milestones'),
        adminApi.listResource('learning-records'),
      ]);
      setMilestones(Array.isArray(ms) ? ms : []);
      setRecords(Array.isArray(lr) ? lr : []);
    } catch (err) {
      setError(err?.message || 'Unable to load learning items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const visibleItems =
    currentTab.id === 'milestones'
      ? milestones
      : records.filter((item) => item.kind === currentTab.kind);

  const startCreate = () => {
    setEditingId(null);
    setSlugTouched(false);
    setForm({
      title: '',
      slug: '',
      category: '',
      provider: '',
      topic: '',
      area: '',
      focus: '',
      summary: '',
      description: '',
      startedAt: '',
      date: '',
      credentialUrl: '',
      referenceUrl: '',
      sortOrder: visibleItems.length + 1,
      published: true,
    });
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setSlugTouched(true);
    setForm({
      title: item.title || '',
      slug: item.slug || '',
      category: item.category || '',
      provider: item.provider || '',
      topic: item.topic || '',
      area: item.area || '',
      focus: item.focus || '',
      summary: item.summary || '',
      description: item.description || '',
      startedAt: item.startedAt || '',
      date: item.date || '',
      credentialUrl: item.credentialUrl || '',
      referenceUrl: item.referenceUrl || '',
      sortOrder: item.sortOrder ?? 0,
      published: Boolean(item.published),
    });
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
  };

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !slugTouched && !editingId) {
        next.slug = slugify(value);
      }
      return next;
    });
    setDirty(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload =
        currentTab.id === 'milestones'
          ? {
              slug: form.slug.trim(),
              title: form.title.trim(),
              date: form.date.trim() || null,
              category: form.category.trim() || null,
              description: form.description.trim() || null,
              sortOrder: Number(form.sortOrder) || 0,
              published: Boolean(form.published),
            }
          : {
              slug: form.slug.trim(),
              kind: currentTab.kind,
              title: form.title.trim(),
              category: form.category.trim() || null,
              provider: form.provider.trim() || null,
              topic: form.topic.trim() || null,
              area: form.area.trim() || null,
              focus: form.focus.trim() || null,
              summary: form.summary.trim() || null,
              description: form.description.trim() || null,
              startedAt: form.startedAt.trim() || null,
              date: form.date.trim() || null,
              credentialUrl: form.credentialUrl.trim() || null,
              referenceUrl: form.referenceUrl.trim() || null,
              sortOrder: Number(form.sortOrder) || 0,
              published: Boolean(form.published),
            };

      if (editingId) {
        await adminApi.updateResource(currentTab.resource, editingId, payload);
        setSuccess('Updated learning item.');
      } else {
        await adminApi.createResource(currentTab.resource, payload);
        setSuccess('Added learning item.');
      }
      setShowForm(false);
      setDirty(false);
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Unable to save item.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    setError('');
    try {
      await adminApi.togglePublish(currentTab.resource, item.id, !item.published);
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Unable to change visibility.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setError('');
    try {
      await adminApi.deleteResource(currentTab.resource, deleteTarget.id);
      setSuccess(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Unable to delete item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
            Learning Journey & Progress
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
            Manage Learning & Milestones
          </h1>
        </div>
        <PrimaryButton size="sm" icon={Plus} iconPosition="left" onClick={startCreate}>
          Add {currentTab.label}
        </PrimaryButton>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Learning sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeTab}
            onClick={() => {
              setActiveTab(tab.id);
              setShowForm(false);
              setEditingId(null);
            }}
            className={`rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab.id === activeTab
                ? 'border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <AdminAlert type="error" message={error} onDismiss={() => setError('')} />
      <AdminAlert type="success" message={success} onDismiss={() => setSuccess('')} />

      {showForm ? (
        <GlassCard hoverable={false} className="space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-3">
            <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--color-text-primary)]">
              {editingId ? `Edit ${currentTab.label}` : `Add ${currentTab.label}`}
            </h2>
            <SecondaryButton size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </SecondaryButton>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField id="lr-title" label="Title" required maxLength={160}>
                <AdminTextInput
                  id="lr-title"
                  required
                  maxLength={160}
                  value={form.title}
                  onChange={(val) => updateField('title', val)}
                />
              </AdminField>
              <AdminField id="lr-slug" label="Slug" required maxLength={80}>
                <AdminTextInput
                  id="lr-slug"
                  required
                  maxLength={80}
                  value={form.slug}
                  onChange={(val) => {
                    setSlugTouched(true);
                    updateField('slug', slugify(val));
                  }}
                />
              </AdminField>
              <AdminField id="lr-category" label="Category" maxLength={80}>
                <AdminTextInput
                  id="lr-category"
                  maxLength={80}
                  value={form.category}
                  onChange={(val) => updateField('category', val)}
                />
              </AdminField>
              <AdminField id="lr-date" label="Date">
                <AdminTextInput
                  id="lr-date"
                  type="date"
                  value={form.date}
                  onChange={(val) => updateField('date', val)}
                />
              </AdminField>
            </div>

            {currentTab.id !== 'milestones' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField id="lr-provider" label="Provider / Platform" maxLength={140}>
                  <AdminTextInput
                    id="lr-provider"
                    maxLength={140}
                    value={form.provider}
                    onChange={(val) => updateField('provider', val)}
                  />
                </AdminField>
                <AdminField id="lr-topic" label="Topic / Area" maxLength={100}>
                  <AdminTextInput
                    id="lr-topic"
                    maxLength={100}
                    value={form.topic || form.area}
                    onChange={(val) => {
                      updateField('topic', val);
                      updateField('area', val);
                    }}
                  />
                </AdminField>
                <AdminField id="lr-focus" label="Focus" maxLength={400}>
                  <AdminTextInput
                    id="lr-focus"
                    maxLength={400}
                    value={form.focus}
                    onChange={(val) => updateField('focus', val)}
                  />
                </AdminField>
                <AdminField id="lr-ref" label="Reference / Credential URL" maxLength={500}>
                  <AdminTextInput
                    id="lr-ref"
                    type="url"
                    maxLength={500}
                    value={form.referenceUrl || form.credentialUrl}
                    onChange={(val) => {
                      updateField('referenceUrl', val);
                      updateField('credentialUrl', val);
                    }}
                  />
                </AdminField>
              </div>
            ) : null}

            <AdminField id="lr-desc" label="Description / Summary" maxLength={1000}>
              <AdminTextarea
                id="lr-desc"
                rows={3}
                maxLength={1000}
                value={form.description || form.summary}
                onChange={(val) => {
                  updateField('description', val);
                  updateField('summary', val);
                }}
              />
            </AdminField>

            <label className="flex items-center gap-2.5 text-sm text-[var(--color-text-primary)]">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => updateField('published', e.target.checked)}
                className="size-4 accent-[var(--color-accent)]"
              />
              Published
            </label>

            <PrimaryButton type="submit" size="sm" icon={Save} iconPosition="left" disabled={saving}>
              {saving ? 'Saving...' : 'Save Item'}
            </PrimaryButton>
          </form>
        </GlassCard>
      ) : null}

      {loading ? (
        <LoadingIndicator label="Loading learning entries..." />
      ) : visibleItems.length === 0 ? (
        <GlassCard hoverable={false}>
          <p className="text-sm text-[var(--color-text-secondary)]">
            No {currentTab.label.toLowerCase()} added yet.
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((item) => (
            <GlassCard key={item.id} hoverable={false} className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                    {item.title}
                  </h2>
                  <StatusBadgePill published={item.published} />
                </div>
                {item.date || item.category || item.provider ? (
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    {[item.category, item.provider, item.date].filter(Boolean).join(' · ')}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SecondaryButton size="sm" onClick={() => handleTogglePublish(item)}>
                  {item.published ? 'Unpublish' : 'Publish'}
                </SecondaryButton>
                <SecondaryButton size="sm" icon={Pencil} iconPosition="left" onClick={() => startEdit(item)}>
                  Edit
                </SecondaryButton>
                <SecondaryButton
                  size="sm"
                  icon={Trash2}
                  iconPosition="left"
                  onClick={() => setDeleteTarget(item)}
                >
                  Delete
                </SecondaryButton>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        itemTitle={deleteTarget?.title}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
