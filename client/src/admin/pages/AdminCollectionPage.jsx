import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import PrimaryButton from '../../components/common/PrimaryButton';
import SecondaryButton from '../../components/common/SecondaryButton';
import {
  AdminAlert,
  AdminField,
  AdminTagInput,
  AdminTextarea,
  AdminTextInput,
  ConfirmDeleteModal,
  StatusBadgePill,
} from '../components/AdminFormFields';
import StorageUploadField from '../components/StorageUploadField';
import { useUnsavedWarning } from '../hooks/useAdminUi';
import { adminApi } from '../services/adminApiClient';
import { slugify } from '../utils/slugify';

const COLLECTION_CONFIGS = {
  education: {
    resource: 'education',
    eyebrow: 'Academic Background',
    heading: 'Manage Education',
    addLabel: 'Add Education',
    hasSlug: true,
    getTitle: (item) => item.degree,
    getSubtitle: (item) => [item.field, item.institution, item.currentYearLabel].filter(Boolean).join(' · '),
    emptyForm: (count) => ({
      degree: '',
      slug: '',
      field: '',
      institution: '',
      currentYearLabel: '',
      status: 'In Progress',
      sortOrder: count + 1,
      published: true,
    }),
    fromItem: (item) => ({
      degree: item.degree || '',
      slug: item.slug || '',
      field: item.field || '',
      institution: item.institution || '',
      currentYearLabel: item.currentYearLabel || '',
      status: item.status || '',
      sortOrder: item.sortOrder ?? 0,
      published: Boolean(item.published),
    }),
    toPayload: (form) => ({
      slug: form.slug.trim(),
      degree: form.degree.trim(),
      field: form.field.trim(),
      institution: form.institution.trim(),
      currentYearLabel: form.currentYearLabel.trim(),
      status: form.status.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
      published: Boolean(form.published),
    }),
  },
  certifications: {
    resource: 'certifications',
    eyebrow: 'Credentials',
    heading: 'Manage Certifications & Courses',
    addLabel: 'Add Certification',
    hasSlug: true,
    hasCertificateUpload: true,
    typeOptions: ['certification', 'course'],
    getTitle: (item) => item.title,
    getSubtitle: (item) => [item.type, item.issuer, item.date].filter(Boolean).join(' · '),
    emptyForm: () => ({
      title: '',
      slug: '',
      type: 'certification',
      issuer: '',
      date: '',
      description: '',
      credentialUrl: '',
      storagePath: '',
      published: false,
    }),
    fromItem: (item) => ({
      title: item.title || '',
      slug: item.slug || '',
      type: item.type || 'certification',
      issuer: item.issuer || '',
      date: item.date || '',
      description: item.description || '',
      credentialUrl: item.credentialUrl || '',
      storagePath: item.storagePath || '',
      published: Boolean(item.published),
    }),
    toPayload: (form) => ({
      slug: form.slug.trim(),
      title: form.title.trim(),
      type: form.type,
      issuer: form.issuer.trim() || null,
      date: form.date.trim() || null,
      description: form.description.trim() || null,
      credentialUrl: form.credentialUrl.trim() || null,
      storagePath: form.storagePath.trim() || null,
      published: Boolean(form.published),
    }),
  },
  achievements: {
    resource: 'achievements',
    eyebrow: 'Milestones & Recognition',
    heading: 'Manage Achievements',
    addLabel: 'Add Achievement',
    hasSlug: true,
    hasCertificateUpload: true,
    typeOptions: ['achievement', 'competition', 'hackathon'],
    getTitle: (item) => item.title,
    getSubtitle: (item) => [item.type, item.issuer, item.date].filter(Boolean).join(' · '),
    emptyForm: () => ({
      title: '',
      slug: '',
      type: 'achievement',
      issuer: '',
      date: '',
      description: '',
      credentialUrl: '',
      storagePath: '',
      published: false,
    }),
    fromItem: (item) => ({
      title: item.title || '',
      slug: item.slug || '',
      type: item.type || 'achievement',
      issuer: item.issuer || '',
      date: item.date || '',
      description: item.description || '',
      credentialUrl: item.credentialUrl || '',
      storagePath: item.storagePath || '',
      published: Boolean(item.published),
    }),
    toPayload: (form) => ({
      slug: form.slug.trim(),
      title: form.title.trim(),
      type: form.type,
      issuer: form.issuer.trim() || null,
      date: form.date.trim() || null,
      description: form.description.trim() || null,
      credentialUrl: form.credentialUrl.trim() || null,
      storagePath: form.storagePath.trim() || null,
      published: Boolean(form.published),
    }),
  },
  experience: {
    resource: 'experience',
    eyebrow: 'Resume Experience',
    heading: 'Manage Experience',
    addLabel: 'Add Experience',
    hasSlug: false,
    getTitle: (item) => item.role,
    getSubtitle: (item) => [item.organization, item.duration, item.location].filter(Boolean).join(' · '),
    emptyForm: (count) => ({
      role: '',
      organization: '',
      duration: '',
      location: '',
      highlights: [],
      sortOrder: count + 1,
      published: false,
    }),
    fromItem: (item) => ({
      role: item.role || '',
      organization: item.organization || '',
      duration: item.duration || '',
      location: item.location || '',
      highlights: Array.isArray(item.highlights) ? item.highlights : [],
      sortOrder: item.sortOrder ?? 0,
      published: Boolean(item.published),
    }),
    toPayload: (form) => ({
      role: form.role.trim(),
      organization: form.organization.trim(),
      duration: form.duration.trim() || null,
      location: form.location.trim() || null,
      highlights: form.highlights || [],
      sortOrder: Number(form.sortOrder) || 0,
      published: Boolean(form.published),
    }),
  },
};

/**
 * Reusable Admin CRUD screen parameterized by resourceKey:
 * education | certifications | achievements | experience
 */
export default function AdminCollectionPage({ resourceKey }) {
  const cfg = COLLECTION_CONFIGS[resourceKey];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(() => cfg.emptyForm(0));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useUnsavedWarning(showForm && dirty);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.listResource(cfg.resource);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || `Unable to load ${cfg.resource}.`);
    } finally {
      setLoading(false);
    }
  }, [cfg.resource]);

  useEffect(() => {
    setShowForm(false);
    setEditingId(null);
    setDirty(false);
    setError('');
    setSuccess('');
    loadItems();
  }, [loadItems]);

  const startCreate = () => {
    setEditingId(null);
    setForm(cfg.emptyForm(items.length));
    setSlugTouched(false);
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm(cfg.fromItem(item));
    setSlugTouched(true);
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
  };

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (cfg.hasSlug && !slugTouched && !editingId && (key === 'title' || key === 'degree')) {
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
      const payload = cfg.toPayload(form);
      if (editingId) {
        await adminApi.updateResource(cfg.resource, editingId, payload);
        setSuccess('Changes saved.');
      } else {
        await adminApi.createResource(cfg.resource, payload);
        setSuccess('Item created.');
      }
      setShowForm(false);
      setDirty(false);
      await loadItems();
    } catch (err) {
      setError(err?.message || 'Unable to save record.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    setError('');
    setSuccess('');
    try {
      await adminApi.togglePublish(cfg.resource, item.id, !item.published);
      setSuccess(`Updated visibility for "${cfg.getTitle(item)}".`);
      await loadItems();
    } catch (err) {
      setError(err?.message || 'Unable to change publish state.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setError('');
    try {
      await adminApi.deleteResource(cfg.resource, deleteTarget.id);
      setSuccess(`Deleted "${cfg.getTitle(deleteTarget)}".`);
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) {
        setShowForm(false);
        setEditingId(null);
      }
      await loadItems();
    } catch (err) {
      setError(err?.message || 'Unable to delete record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
            {cfg.eyebrow}
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
            {cfg.heading}
          </h1>
        </div>
        <PrimaryButton size="sm" icon={Plus} iconPosition="left" onClick={startCreate}>
          {cfg.addLabel}
        </PrimaryButton>
      </div>

      <AdminAlert type="error" message={error} onDismiss={() => setError('')} />
      <AdminAlert type="success" message={success} onDismiss={() => setSuccess('')} />

      {showForm ? (
        <GlassCard hoverable={false} className="space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-4">
            <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--color-text-primary)]">
              {editingId ? 'Edit Record' : cfg.addLabel}
            </h2>
            <SecondaryButton
              size="sm"
              onClick={() => {
                setShowForm(false);
                setDirty(false);
              }}
            >
              Cancel
            </SecondaryButton>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {resourceKey === 'education' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField id="edu-degree" label="Degree" required maxLength={120}>
                  <AdminTextInput
                    id="edu-degree"
                    required
                    maxLength={120}
                    value={form.degree}
                    onChange={(val) => updateField('degree', val)}
                  />
                </AdminField>
                <AdminField id="edu-slug" label="Slug" required maxLength={80}>
                  <AdminTextInput
                    id="edu-slug"
                    required
                    maxLength={80}
                    value={form.slug}
                    onChange={(val) => {
                      setSlugTouched(true);
                      updateField('slug', slugify(val));
                    }}
                  />
                </AdminField>
                <AdminField id="edu-field" label="Field of Study" maxLength={160}>
                  <AdminTextInput
                    id="edu-field"
                    maxLength={160}
                    value={form.field}
                    onChange={(val) => updateField('field', val)}
                  />
                </AdminField>
                <AdminField id="edu-inst" label="Institution" required maxLength={180}>
                  <AdminTextInput
                    id="edu-inst"
                    required
                    maxLength={180}
                    value={form.institution}
                    onChange={(val) => updateField('institution', val)}
                  />
                </AdminField>
                <AdminField id="edu-year" label="Current Year / Period" required maxLength={100}>
                  <AdminTextInput
                    id="edu-year"
                    required
                    maxLength={100}
                    value={form.currentYearLabel}
                    onChange={(val) => updateField('currentYearLabel', val)}
                  />
                </AdminField>
                <AdminField id="edu-status" label="Status" maxLength={60}>
                  <AdminTextInput
                    id="edu-status"
                    maxLength={60}
                    value={form.status}
                    onChange={(val) => updateField('status', val)}
                  />
                </AdminField>
              </div>
            ) : null}

            {(resourceKey === 'certifications' || resourceKey === 'achievements') ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <AdminField id="cred-title" label="Title" required maxLength={160}>
                    <AdminTextInput
                      id="cred-title"
                      required
                      maxLength={160}
                      value={form.title}
                      onChange={(val) => updateField('title', val)}
                    />
                  </AdminField>
                  <AdminField id="cred-slug" label="Slug" required maxLength={80}>
                    <AdminTextInput
                      id="cred-slug"
                      required
                      maxLength={80}
                      value={form.slug}
                      onChange={(val) => {
                        setSlugTouched(true);
                        updateField('slug', slugify(val));
                      }}
                    />
                  </AdminField>
                  <AdminField id="cred-type" label="Type" required>
                    <select
                      id="cred-type"
                      value={form.type}
                      onChange={(e) => updateField('type', e.target.value)}
                      className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-border-accent)] focus:outline-none"
                    >
                      {cfg.typeOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </AdminField>
                  <AdminField id="cred-issuer" label="Issuer / Organization" maxLength={160}>
                    <AdminTextInput
                      id="cred-issuer"
                      maxLength={160}
                      value={form.issuer}
                      onChange={(val) => updateField('issuer', val)}
                    />
                  </AdminField>
                  <AdminField id="cred-date" label="Date" helper="YYYY-MM-DD or valid calendar date">
                    <AdminTextInput
                      id="cred-date"
                      type="date"
                      value={form.date}
                      onChange={(val) => updateField('date', val)}
                    />
                  </AdminField>
                  <AdminField id="cred-url" label="External Verification URL" maxLength={500}>
                    <AdminTextInput
                      id="cred-url"
                      type="url"
                      maxLength={500}
                      value={form.credentialUrl}
                      onChange={(val) => updateField('credentialUrl', val)}
                      placeholder="https://..."
                    />
                  </AdminField>
                </div>

                <AdminField id="cred-desc" label="Description" maxLength={1000}>
                  <AdminTextarea
                    id="cred-desc"
                    rows={3}
                    maxLength={1000}
                    value={form.description}
                    onChange={(val) => updateField('description', val)}
                  />
                </AdminField>

                <StorageUploadField
                  id="cred-file"
                  label="Certificate File (Private certificates bucket)"
                  helper="JPEG, PNG, WEBP, or PDF up to 10 MB. Stored privately; published records receive a short-lived signed URL."
                  bucket="certificates"
                  folder={resourceKey}
                  value={form.storagePath}
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={({ storagePath }) => updateField('storagePath', storagePath)}
                />
              </div>
            ) : null}

            {resourceKey === 'experience' ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <AdminField id="exp-role" label="Role" required maxLength={140}>
                    <AdminTextInput
                      id="exp-role"
                      required
                      maxLength={140}
                      value={form.role}
                      onChange={(val) => updateField('role', val)}
                    />
                  </AdminField>
                  <AdminField id="exp-org" label="Organization" required maxLength={160}>
                    <AdminTextInput
                      id="exp-org"
                      required
                      maxLength={160}
                      value={form.organization}
                      onChange={(val) => updateField('organization', val)}
                    />
                  </AdminField>
                  <AdminField id="exp-duration" label="Duration" maxLength={100}>
                    <AdminTextInput
                      id="exp-duration"
                      maxLength={100}
                      value={form.duration}
                      onChange={(val) => updateField('duration', val)}
                      placeholder="e.g. May 2026 - Jul 2026"
                    />
                  </AdminField>
                  <AdminField id="exp-location" label="Location" maxLength={120}>
                    <AdminTextInput
                      id="exp-location"
                      maxLength={120}
                      value={form.location}
                      onChange={(val) => updateField('location', val)}
                    />
                  </AdminField>
                </div>
                <AdminTagInput
                  id="exp-highlights"
                  label="Highlights"
                  items={form.highlights}
                  onChange={(next) => updateField('highlights', next)}
                  placeholder="Add concise bullet point..."
                />
              </div>
            ) : null}

            <label className="flex items-center gap-2.5 text-sm text-[var(--color-text-primary)]">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => updateField('published', e.target.checked)}
                className="size-4 accent-[var(--color-accent)]"
              />
              Published (visible on public portfolio)
            </label>

            <PrimaryButton type="submit" size="sm" icon={Save} iconPosition="left" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Record'}
            </PrimaryButton>
          </form>
        </GlassCard>
      ) : null}

      {loading ? (
        <LoadingIndicator label={`Loading ${cfg.resource}...`} />
      ) : items.length === 0 ? (
        <GlassCard hoverable={false}>
          <p className="text-sm text-[var(--color-text-secondary)]">
            No {cfg.resource} records yet. Click &ldquo;{cfg.addLabel}&rdquo; when ready to add one.
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <GlassCard key={item.id} hoverable={false} className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                    {cfg.getTitle(item)}
                  </h2>
                  <StatusBadgePill published={item.published} />
                </div>
                {cfg.getSubtitle(item) ? (
                  <p className="text-xs text-[var(--color-text-secondary)]">{cfg.getSubtitle(item)}</p>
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
                  className="hover:border-rose-400/50 hover:text-rose-300"
                >
                  Delete
                </SecondaryButton>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        itemTitle={deleteTarget ? cfg.getTitle(deleteTarget) : ''}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
