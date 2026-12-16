import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import PrimaryButton from '../../components/common/PrimaryButton';
import {
  AdminAlert,
  AdminField,
  AdminTextarea,
  AdminTextInput,
} from '../components/AdminFormFields';
import { useUnsavedWarning } from '../hooks/useAdminUi';
import { adminApi } from '../services/adminApiClient';

function stringifySettingValue(value) {
  if (typeof value === 'string') return value;
  return JSON.stringify(value, null, 2);
}

function parseSettingValue(raw, originalValue) {
  if (typeof originalValue === 'string') {
    return raw;
  }
  return JSON.parse(raw);
}

/**
 * Handles both /admin/resume and /admin/settings routes depending on `mode`.
 */
export default function AdminResumeSettingsPage({ mode = 'resume' }) {
  const [resume, setResume] = useState(null);
  const [settings, setSettings] = useState([]);
  const [draftValues, setDraftValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useUnsavedWarning(dirty);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSuccess('');
    setDirty(false);

    if (mode === 'resume') {
      adminApi
        .getResume()
        .then((data) => {
          if (active && data) {
            setResume({
              headline: data.headline || '',
              summaryOverride: data.summaryOverride || '',
              fileName: data.fileName || 'Uttkarsh_Bhandari_Resume.pdf',
              lastUpdatedLabel: data.lastUpdatedLabel || '',
              published: Boolean(data.published),
            });
          }
        })
        .catch((err) => {
          if (active) setError(err?.message || 'Unable to load resume settings.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      adminApi
        .listSiteSettings()
        .then((rows) => {
          if (!active) return;
          const list = Array.isArray(rows) ? rows : [];
          setSettings(list);
          const drafts = {};
          for (const row of list) {
            drafts[row.key] = {
              rawValue: stringifySettingValue(row.value),
              description: row.description || '',
              originalValue: row.value,
            };
          }
          setDraftValues(drafts);
        })
        .catch((err) => {
          if (active) setError(err?.message || 'Unable to load site settings.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [mode]);

  const handleSaveResume = async (event) => {
    event.preventDefault();
    if (!resume || saving) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await adminApi.updateResume({
        headline: resume.headline.trim() || null,
        summaryOverride: resume.summaryOverride.trim() || null,
        fileName: resume.fileName.trim(),
        lastUpdatedLabel: resume.lastUpdatedLabel.trim() || null,
        published: Boolean(resume.published),
      });
      setDirty(false);
      setSuccess('Resume configuration updated.');
    } catch (err) {
      setError(err?.message || 'Unable to save resume settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSetting = async (settingKey) => {
    const draft = draftValues[settingKey];
    if (!draft || saving) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const parsedValue = parseSettingValue(draft.rawValue, draft.originalValue);
      await adminApi.updateSiteSetting(settingKey, {
        value: parsedValue,
        description: draft.description.trim() || null,
      });
      setDirty(false);
      setSuccess(`Updated setting "${settingKey}".`);
    } catch (err) {
      setError(err?.message || `Invalid value for "${settingKey}".`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingIndicator label={mode === 'resume' ? 'Loading resume metadata...' : 'Loading site settings...'} />;
  }

  if (mode === 'resume') {
    return (
      <div className="space-y-6">
        <div>
          <p className="font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
            Digital Resume
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
            Resume Metadata
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            The public PDF and web resume automatically read your published Profile, Education, Skills, Experience, Projects, and Certifications.
          </p>
        </div>

        <AdminAlert type="error" message={error} onDismiss={() => setError('')} />
        <AdminAlert type="success" message={success} onDismiss={() => setSuccess('')} />

        {resume ? (
          <GlassCard hoverable={false}>
            <form onSubmit={handleSaveResume} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField id="res-file" label="Downloaded PDF File Name" required maxLength={120}>
                  <AdminTextInput
                    id="res-file"
                    required
                    maxLength={120}
                    value={resume.fileName}
                    onChange={(val) => {
                      setResume((prev) => ({ ...prev, fileName: val }));
                      setDirty(true);
                    }}
                  />
                </AdminField>
                <AdminField id="res-updated" label="Last Updated Label" maxLength={80}>
                  <AdminTextInput
                    id="res-updated"
                    maxLength={80}
                    value={resume.lastUpdatedLabel}
                    onChange={(val) => {
                      setResume((prev) => ({ ...prev, lastUpdatedLabel: val }));
                      setDirty(true);
                    }}
                    placeholder="Optional label"
                  />
                </AdminField>
              </div>

              <AdminField id="res-headline" label="Optional Headline Override" maxLength={160}>
                <AdminTextInput
                  id="res-headline"
                  maxLength={160}
                  value={resume.headline}
                  onChange={(val) => {
                    setResume((prev) => ({ ...prev, headline: val }));
                    setDirty(true);
                  }}
                />
              </AdminField>

              <AdminField id="res-summary" label="Optional Summary Override" maxLength={1000}>
                <AdminTextarea
                  id="res-summary"
                  rows={3}
                  maxLength={1000}
                  value={resume.summaryOverride}
                  onChange={(val) => {
                    setResume((prev) => ({ ...prev, summaryOverride: val }));
                    setDirty(true);
                  }}
                />
              </AdminField>

              <label className="flex items-center gap-2.5 text-sm text-[var(--color-text-primary)]">
                <input
                  type="checkbox"
                  checked={resume.published}
                  onChange={(e) => {
                    setResume((prev) => ({ ...prev, published: e.target.checked }));
                    setDirty(true);
                  }}
                  className="size-4 accent-[var(--color-accent)]"
                />
                Publish Resume Section
              </label>

              <PrimaryButton type="submit" size="sm" icon={Save} iconPosition="left" disabled={saving}>
                {saving ? 'Saving...' : 'Save Resume Settings'}
              </PrimaryButton>
            </form>
          </GlassCard>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
          Configuration
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
          Site Settings
        </h1>
      </div>

      <AdminAlert type="error" message={error} onDismiss={() => setError('')} />
      <AdminAlert type="success" message={success} onDismiss={() => setSuccess('')} />

      {settings.length === 0 ? (
        <GlassCard hoverable={false}>
          <p className="text-sm text-[var(--color-text-secondary)]">No site settings rows found.</p>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {settings.map((setting) => {
            const draft = draftValues[setting.key] || { rawValue: '', description: '' };
            return (
              <GlassCard key={setting.key} hoverable={false} className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-mono text-sm font-semibold text-[var(--color-accent)]">
                    {setting.key}
                  </h2>
                </div>
                <AdminField id={`set-val-${setting.key}`} label="Value">
                  <AdminTextarea
                    id={`set-val-${setting.key}`}
                    rows={typeof setting.value === 'string' ? 2 : 4}
                    value={draft.rawValue}
                    onChange={(val) => {
                      setDraftValues((prev) => ({
                        ...prev,
                        [setting.key]: { ...prev[setting.key], rawValue: val },
                      }));
                      setDirty(true);
                    }}
                  />
                </AdminField>
                <AdminField id={`set-desc-${setting.key}`} label="Description">
                  <AdminTextInput
                    id={`set-desc-${setting.key}`}
                    value={draft.description}
                    onChange={(val) => {
                      setDraftValues((prev) => ({
                        ...prev,
                        [setting.key]: { ...prev[setting.key], description: val },
                      }));
                      setDirty(true);
                    }}
                  />
                </AdminField>
                <PrimaryButton
                  size="sm"
                  icon={Save}
                  iconPosition="left"
                  disabled={saving}
                  onClick={() => handleSaveSetting(setting.key)}
                >
                  Save {setting.key}
                </PrimaryButton>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
