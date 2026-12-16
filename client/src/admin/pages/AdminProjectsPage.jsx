import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, ImagePlus, Pencil, Plus, Save, Trash2 } from 'lucide-react';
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
import { deleteAdminStorageFile } from '../services/adminStorageService';
import { slugify } from '../utils/slugify';

function createEmptyProject(sortOrder = 1) {
  return {
    title: '',
    slug: '',
    sortOrder,
    status: 'On GitHub',
    shortDescription: '',
    previewImageUrl: '',
    previewStoragePath: '',
    technologies: [],
    githubUrl: '',
    liveUrl: '',
    published: true,
    caseStudyOverview: '',
    caseStudyProblem: '',
    caseStudyApproach: '',
    caseStudyChallenges: '',
    caseStudyOutcome: '',
    caseStudyFeatures: [],
  };
}

function projectToForm(item) {
  const cs = item.caseStudy && typeof item.caseStudy === 'object' ? item.caseStudy : null;
  const legacyText = typeof item.caseStudy === 'string' ? item.caseStudy : '';
  return {
    title: item.title || '',
    slug: item.slug || '',
    sortOrder: item.sortOrder ?? 0,
    status: item.status || 'On GitHub',
    shortDescription: item.shortDescription || '',
    previewImageUrl: item.previewImageUrl || '',
    previewStoragePath: '',
    technologies: Array.isArray(item.technologies) ? item.technologies : [],
    githubUrl: item.githubUrl || '',
    liveUrl: item.liveUrl || '',
    published: Boolean(item.published),
    caseStudyOverview: cs?.overview || legacyText || '',
    caseStudyProblem: cs?.problem || '',
    caseStudyApproach: cs?.approach || '',
    caseStudyChallenges: cs?.challenges || '',
    caseStudyOutcome: cs?.outcome || '',
    caseStudyFeatures: Array.isArray(cs?.features) ? cs.features : [],
  };
}

function buildCaseStudyPayload(form) {
  const overview = form.caseStudyOverview.trim();
  const problem = form.caseStudyProblem.trim();
  const approach = form.caseStudyApproach.trim();
  const challenges = form.caseStudyChallenges.trim();
  const outcome = form.caseStudyOutcome.trim();
  const features = (form.caseStudyFeatures || []).map((f) => f.trim()).filter(Boolean);

  if (!overview && !problem && !approach && !challenges && !outcome && features.length === 0) {
    return null;
  }

  return {
    ...(overview ? { overview } : {}),
    ...(problem ? { problem } : {}),
    ...(approach ? { approach } : {}),
    ...(challenges ? { challenges } : {}),
    ...(outcome ? { outcome } : {}),
    ...(features.length > 0 ? { features } : {}),
  };
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(() => createEmptyProject(1));
  const [gallery, setGallery] = useState([]);
  const [galleryUpload, setGalleryUpload] = useState({ storagePath: '', publicUrl: '', altText: '' });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useUnsavedWarning(showForm && dirty);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.listResource('projects');
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const loadGallery = useCallback(async (projectId) => {
    if (!projectId) {
      setGallery([]);
      return;
    }
    try {
      const imgs = await adminApi.listProjectImages(projectId);
      setGallery(Array.isArray(imgs) ? imgs : []);
    } catch {
      setGallery([]);
    }
  }, []);

  const startCreate = () => {
    setEditingId(null);
    setForm(createEmptyProject(projects.length + 1));
    setSlugTouched(false);
    setGallery([]);
    setGalleryUpload({ storagePath: '', publicUrl: '', altText: '' });
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
  };

  const startEdit = async (item) => {
    setEditingId(item.id);
    setForm(projectToForm(item));
    setSlugTouched(true);
    setGalleryUpload({ storagePath: '', publicUrl: '', altText: '' });
    setShowForm(true);
    setDirty(false);
    setError('');
    setSuccess('');
    await loadGallery(item.id);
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
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        sortOrder: Number(form.sortOrder) || 0,
        status: form.status.trim() || 'On GitHub',
        shortDescription: form.shortDescription.trim() || null,
        previewImageUrl: form.previewImageUrl.trim() || null,
        technologies: form.technologies,
        githubUrl: form.githubUrl.trim() || null,
        liveUrl: form.liveUrl.trim() || null,
        published: Boolean(form.published),
        caseStudy: buildCaseStudyPayload(form),
      };

      if (editingId) {
        await adminApi.updateResource('projects', editingId, payload);
        setSuccess(`Updated project "${payload.title}".`);
      } else {
        const created = await adminApi.createResource('projects', payload);
        setEditingId(created.id);
        setSuccess(`Added project "${payload.title}". You can now attach gallery images below.`);
      }
      setDirty(false);
      await loadProjects();
    } catch (err) {
      setError(err?.message || 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    setError('');
    setSuccess('');
    try {
      await adminApi.togglePublish('projects', item.id, !item.published);
      setSuccess(
        `"${item.title}" is now ${!item.published ? 'published' : 'hidden (draft)'}.`
      );
      await loadProjects();
    } catch (err) {
      setError(err?.message || 'Unable to toggle publish status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setError('');
    try {
      await adminApi.deleteResource('projects', deleteTarget.id);
      setSuccess(`Deleted "${deleteTarget.title}".`);
      if (editingId === deleteTarget.id) {
        setShowForm(false);
        setEditingId(null);
      }
      setDeleteTarget(null);
      await loadProjects();
    } catch (err) {
      setError(err?.message || 'Unable to delete project.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddGalleryImage = async () => {
    if (!editingId || !galleryUpload.publicUrl || !galleryUpload.storagePath) return;
    setError('');
    setSaving(true);
    try {
      await adminApi.addProjectImage(editingId, {
        storagePath: galleryUpload.storagePath,
        imageUrl: galleryUpload.publicUrl,
        altText: galleryUpload.altText.trim() || `${form.title || 'Project'} preview`,
        sortOrder: gallery.length + 1,
        published: true,
      });
      setGalleryUpload({ storagePath: '', publicUrl: '', altText: '' });
      setSuccess('Gallery image attached.');
      await loadGallery(editingId);
    } catch (err) {
      setError(err?.message || 'Unable to attach gallery image.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGalleryImage = async (img) => {
    if (!editingId) return;
    setError('');
    try {
      await adminApi.deleteProjectImage(editingId, img.id);
      if (img.storagePath) {
        await deleteAdminStorageFile({ bucket: 'project-images', storagePath: img.storagePath }).catch(
          () => null
        );
      }
      setGallery((prev) => prev.filter((item) => item.id !== img.id));
    } catch (err) {
      setError(err?.message || 'Unable to remove gallery image.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
            Projects Laboratory
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
            Manage Projects
          </h1>
        </div>
        <PrimaryButton size="sm" icon={Plus} iconPosition="left" onClick={startCreate}>
          Add Project
        </PrimaryButton>
      </div>

      <AdminAlert type="error" message={error} onDismiss={() => setError('')} />
      <AdminAlert type="success" message={success} onDismiss={() => setSuccess('')} />

      {showForm ? (
        <GlassCard hoverable={false} className="space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-4">
            <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--color-text-primary)]">
              {editingId ? `Edit Project: ${form.title || 'Untitled'}` : 'Add New Project'}
            </h2>
            <SecondaryButton
              size="sm"
              onClick={() => {
                setShowForm(false);
                setDirty(false);
              }}
            >
              Close
            </SecondaryButton>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField id="proj-title" label="Project Title" required maxLength={140} valueLength={form.title.length}>
                <AdminTextInput
                  id="proj-title"
                  required
                  maxLength={140}
                  value={form.title}
                  onChange={(val) => updateField('title', val)}
                />
              </AdminField>

              <AdminField
                id="proj-slug"
                label="URL Slug"
                required
                maxLength={80}
                valueLength={form.slug.length}
                helper="Lowercase letters, numbers, and single hyphens (e.g. agentic-rag)."
              >
                <AdminTextInput
                  id="proj-slug"
                  required
                  maxLength={80}
                  value={form.slug}
                  onChange={(val) => {
                    setSlugTouched(true);
                    updateField('slug', slugify(val));
                  }}
                />
              </AdminField>

              <AdminField id="proj-status" label="Status Label" required maxLength={60}>
                <AdminTextInput
                  id="proj-status"
                  required
                  maxLength={60}
                  value={form.status}
                  onChange={(val) => updateField('status', val)}
                  placeholder="On GitHub"
                />
              </AdminField>

              <AdminField id="proj-order" label="Sort Order">
                <AdminTextInput
                  id="proj-order"
                  type="number"
                  min={0}
                  max={10000}
                  value={String(form.sortOrder)}
                  onChange={(val) => updateField('sortOrder', Number(val) || 0)}
                />
              </AdminField>
            </div>

            <AdminField
              id="proj-desc"
              label="Short Description"
              maxLength={600}
              valueLength={form.shortDescription.length}
              helper="Leave blank if you are not ready to publish a summary yet."
            >
              <AdminTextarea
                id="proj-desc"
                rows={3}
                maxLength={600}
                value={form.shortDescription}
                onChange={(val) => updateField('shortDescription', val)}
              />
            </AdminField>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField id="proj-github" label="GitHub URL" maxLength={500}>
                <AdminTextInput
                  id="proj-github"
                  type="url"
                  maxLength={500}
                  value={form.githubUrl}
                  onChange={(val) => updateField('githubUrl', val)}
                  placeholder="https://github.com/..."
                />
              </AdminField>

              <AdminField id="proj-live" label="Live Demo URL" maxLength={500}>
                <AdminTextInput
                  id="proj-live"
                  type="url"
                  maxLength={500}
                  value={form.liveUrl}
                  onChange={(val) => updateField('liveUrl', val)}
                  placeholder="https://..."
                />
              </AdminField>
            </div>

            <StorageUploadField
              id="proj-preview-upload"
              label="Preview Cover Image (project-images bucket)"
              helper="Public bucket image up to 5 MB (JPEG, PNG, WEBP, GIF, SVG). Uploads directly from your browser."
              bucket="project-images"
              folder={form.slug || 'covers'}
              value={form.previewStoragePath}
              previewUrl={form.previewImageUrl}
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              onChange={({ storagePath, publicUrl }) => {
                setForm((prev) => ({
                  ...prev,
                  previewStoragePath: storagePath,
                  previewImageUrl: publicUrl,
                }));
                setDirty(true);
              }}
            />

            <AdminTagInput
              id="proj-tech"
              label="Technologies"
              items={form.technologies}
              onChange={(next) => updateField('technologies', next)}
              placeholder="e.g. Python"
            />

            <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-4">
              <p className="font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
                Optional Case Study Details
              </p>
              <AdminField id="cs-overview" label="Overview" maxLength={4000}>
                <AdminTextarea
                  id="cs-overview"
                  rows={2}
                  maxLength={4000}
                  value={form.caseStudyOverview}
                  onChange={(val) => updateField('caseStudyOverview', val)}
                />
              </AdminField>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField id="cs-problem" label="Problem" maxLength={4000}>
                  <AdminTextarea
                    id="cs-problem"
                    rows={2}
                    maxLength={4000}
                    value={form.caseStudyProblem}
                    onChange={(val) => updateField('caseStudyProblem', val)}
                  />
                </AdminField>
                <AdminField id="cs-approach" label="Approach" maxLength={4000}>
                  <AdminTextarea
                    id="cs-approach"
                    rows={2}
                    maxLength={4000}
                    value={form.caseStudyApproach}
                    onChange={(val) => updateField('caseStudyApproach', val)}
                  />
                </AdminField>
                <AdminField id="cs-challenges" label="Challenges" maxLength={4000}>
                  <AdminTextarea
                    id="cs-challenges"
                    rows={2}
                    maxLength={4000}
                    value={form.caseStudyChallenges}
                    onChange={(val) => updateField('caseStudyChallenges', val)}
                  />
                </AdminField>
                <AdminField id="cs-outcome" label="Outcome" maxLength={4000}>
                  <AdminTextarea
                    id="cs-outcome"
                    rows={2}
                    maxLength={4000}
                    value={form.caseStudyOutcome}
                    onChange={(val) => updateField('caseStudyOutcome', val)}
                  />
                </AdminField>
              </div>
              <AdminTagInput
                id="cs-features"
                label="Key Features"
                items={form.caseStudyFeatures}
                onChange={(next) => updateField('caseStudyFeatures', next)}
                placeholder="Add feature highlight..."
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[var(--color-text-primary)]">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => updateField('published', e.target.checked)}
                className="size-4 accent-[var(--color-accent)]"
              />
              Published (visible on public portfolio)
            </label>

            <div className="flex flex-wrap gap-3">
              <PrimaryButton type="submit" size="sm" icon={Save} iconPosition="left" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Save Project' : 'Create Project'}
              </PrimaryButton>
            </div>
          </form>

          {editingId ? (
            <div className="space-y-4 border-t border-[var(--color-border-subtle)] pt-5">
              <div className="flex items-center gap-2">
                <ImagePlus className="size-4 text-[var(--color-accent)]" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                  Project Gallery Images
                </h3>
              </div>

              {gallery.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {gallery.map((img) => (
                    <div
                      key={img.id}
                      className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-2.5 space-y-2"
                    >
                      <img
                        src={img.imageUrl}
                        alt={img.altText}
                        className="h-28 w-full rounded object-cover"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs text-[var(--color-text-secondary)]">
                          {img.altText}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteGalleryImage(img)}
                          aria-label={`Remove gallery image ${img.altText}`}
                          className="text-rose-300 hover:text-rose-200"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--color-text-secondary)]">No gallery images attached yet.</p>
              )}

              <div className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] p-3 sm:grid-cols-2">
                <StorageUploadField
                  id="proj-gallery-upload"
                  label="Upload Gallery Image"
                  bucket="project-images"
                  folder={`${form.slug || 'gallery'}/gallery`}
                  value={galleryUpload.storagePath}
                  previewUrl={galleryUpload.publicUrl}
                  accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                  onChange={({ storagePath, publicUrl }) =>
                    setGalleryUpload((prev) => ({ ...prev, storagePath, publicUrl }))
                  }
                />
                <div className="flex flex-col justify-between gap-3">
                  <AdminField id="proj-gallery-alt" label="Image Alt Text" maxLength={200}>
                    <AdminTextInput
                      id="proj-gallery-alt"
                      maxLength={200}
                      value={galleryUpload.altText}
                      onChange={(val) => setGalleryUpload((prev) => ({ ...prev, altText: val }))}
                      placeholder="Describe the screenshot for screen readers"
                    />
                  </AdminField>
                  <SecondaryButton
                    size="sm"
                    onClick={handleAddGalleryImage}
                    disabled={!galleryUpload.publicUrl || saving}
                    icon={Plus}
                    iconPosition="left"
                  >
                    Attach to Gallery
                  </SecondaryButton>
                </div>
              </div>
            </div>
          ) : null}
        </GlassCard>
      ) : null}

      {loading ? (
        <LoadingIndicator label="Loading projects..." />
      ) : projects.length === 0 ? (
        <GlassCard hoverable={false}>
          <p className="text-sm text-[var(--color-text-secondary)]">No projects found.</p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {projects.map((item) => (
            <GlassCard key={item.id} hoverable={false} className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                    {item.title}
                  </h2>
                  <StatusBadgePill published={item.published} />
                  <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                    /{item.slug} · {item.status}
                  </span>
                </div>
                {item.githubUrl ? (
                  <a
                    href={item.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]"
                  >
                    {item.githubUrl}
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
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
        itemTitle={deleteTarget?.title}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
