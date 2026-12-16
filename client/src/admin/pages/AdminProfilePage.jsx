import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import PrimaryButton from '../../components/common/PrimaryButton';
import {
  AdminAlert,
  AdminField,
  AdminTagInput,
  AdminTextarea,
  AdminTextInput,
} from '../components/AdminFormFields';
import { useUnsavedWarning } from '../hooks/useAdminUi';
import { adminApi } from '../services/adminApiClient';

export default function AdminProfilePage() {
  const [form, setForm] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useUnsavedWarning(dirty);

  useEffect(() => {
    adminApi
      .getProfile()
      .then((data) => {
        if (data) setForm(data);
      })
      .catch((err) => setError(err?.message || 'Unable to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form || saving) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const updated = await adminApi.updateProfile({
        name: form.name,
        firstName: form.firstName,
        lastName: form.lastName,
        title: form.title,
        eyebrow: form.eyebrow || null,
        shortIntro: form.shortIntro,
        aboutSummary: form.aboutSummary,
        technicalInterests: form.technicalInterests || [],
        careerGoals: form.careerGoals || [],
        email: form.email,
        githubUrl: form.githubUrl,
        linkedinUrl: form.linkedinUrl,
      });
      setForm(updated);
      setDirty(false);
      setSuccess('Profile saved successfully.');
    } catch (err) {
      setError(err?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <GlassCard hoverable={false} className="flex justify-center py-10">
        <LoadingIndicator label="Loading profile" />
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs tracking-[0.16em] text-[var(--color-accent)] uppercase">
          Identity
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
          Profile &amp; Contact Links
        </h1>
      </div>

      <AdminAlert type="error" message={error} onDismiss={() => setError('')} />
      <AdminAlert type="success" message={success} onDismiss={() => setSuccess('')} />

      {form ? (
        <GlassCard hoverable={false}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <AdminField id="p-name" label="Full Name" required maxLength={120} valueLength={form.name?.length || 0}>
                <AdminTextInput id="p-name" value={form.name} onChange={(v) => updateField('name', v)} maxLength={120} required />
              </AdminField>
              <AdminField id="p-first" label="First Name" required maxLength={60} valueLength={form.firstName?.length || 0}>
                <AdminTextInput id="p-first" value={form.firstName} onChange={(v) => updateField('firstName', v)} maxLength={60} required />
              </AdminField>
              <AdminField id="p-last" label="Last Name" required maxLength={60} valueLength={form.lastName?.length || 0}>
                <AdminTextInput id="p-last" value={form.lastName} onChange={(v) => updateField('lastName', v)} maxLength={60} required />
              </AdminField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField id="p-title" label="Professional Title" required maxLength={140} valueLength={form.title?.length || 0}>
                <AdminTextInput id="p-title" value={form.title} onChange={(v) => updateField('title', v)} maxLength={140} required />
              </AdminField>
              <AdminField id="p-eyebrow" label="Hero Eyebrow" maxLength={120} valueLength={form.eyebrow?.length || 0}>
                <AdminTextInput id="p-eyebrow" value={form.eyebrow} onChange={(v) => updateField('eyebrow', v)} maxLength={120} />
              </AdminField>
            </div>

            <AdminField id="p-short" label="Short Intro (Hero)" required maxLength={500} valueLength={form.shortIntro?.length || 0}>
              <AdminTextarea id="p-short" rows={2} value={form.shortIntro} onChange={(v) => updateField('shortIntro', v)} maxLength={500} required />
            </AdminField>

            <AdminField id="p-about" label="About Summary" required maxLength={2000} valueLength={form.aboutSummary?.length || 0}>
              <AdminTextarea id="p-about" rows={4} value={form.aboutSummary} onChange={(v) => updateField('aboutSummary', v)} maxLength={2000} required />
            </AdminField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <AdminField id="p-email" label="Public Email" required>
                <AdminTextInput id="p-email" type="email" value={form.email} onChange={(v) => updateField('email', v)} required />
              </AdminField>
              <AdminField id="p-gh" label="GitHub URL" required helper="Must start with https://">
                <AdminTextInput id="p-gh" type="url" value={form.githubUrl} onChange={(v) => updateField('githubUrl', v)} required />
              </AdminField>
              <AdminField id="p-li" label="LinkedIn URL" required helper="Must start with https://">
                <AdminTextInput id="p-li" type="url" value={form.linkedinUrl} onChange={(v) => updateField('linkedinUrl', v)} required />
              </AdminField>
            </div>

            <AdminTagInput
              id="p-interests"
              label="Technical Interests"
              items={form.technicalInterests || []}
              onChange={(v) => updateField('technicalInterests', v)}
              placeholder="e.g. Machine Learning"
            />

            <AdminTagInput
              id="p-goals"
              label="Career Goals"
              items={form.careerGoals || []}
              onChange={(v) => updateField('careerGoals', v)}
              placeholder="e.g. AI/ML Engineer internships"
            />

            <div className="flex justify-end border-t border-[var(--color-border-subtle)] pt-4">
              <PrimaryButton type="submit" disabled={saving} icon={Save} iconPosition="left">
                {saving ? 'Saving...' : 'Save Profile'}
              </PrimaryButton>
            </div>
          </form>
        </GlassCard>
      ) : null}
    </div>
  );
}
