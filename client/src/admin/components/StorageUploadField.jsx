import { useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import SecondaryButton from '../../components/common/SecondaryButton';
import {
  deleteAdminStorageFile,
  getAdminCertificatePreviewUrl,
  uploadAdminStorageFile,
} from '../services/adminStorageService';
import { AdminAlert, AdminField } from './AdminFormFields';

function extractStoragePathFromPublicUrl(url, bucket) {
  if (!url || typeof url !== 'string') return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return url.slice(idx + marker.length).split('?')[0] || null;
}

/**
 * Direct browser-to-Supabase-Storage upload field enforcing client MIME/signature/size checks,
 * preview, progress, and old-object cleanup on replace or remove.
 */
export default function StorageUploadField({
  id,
  label,
  helper,
  bucket,
  folder = '',
  value,
  previewUrl,
  onChange,
  accept,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [signedPreview, setSignedPreview] = useState('');

  useEffect(() => {
    let active = true;
    if (bucket === 'certificates' && value) {
      getAdminCertificatePreviewUrl(value)
        .then((url) => {
          if (active && url) setSignedPreview(url);
        })
        .catch(() => {
          if (active) setSignedPreview('');
        });
    } else {
      setSignedPreview('');
    }
    return () => {
      active = false;
    };
  }, [bucket, value]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    setUploading(true);
    setProgress(5);

    const previousPath =
      value || (bucket === 'project-images' ? extractStoragePathFromPublicUrl(previewUrl, bucket) : null);

    try {
      const result = await uploadAdminStorageFile({
        file,
        bucket,
        folder,
        onProgress: setProgress,
      });

      if (previousPath && previousPath !== result.storagePath) {
        await deleteAdminStorageFile({ bucket, storagePath: previousPath }).catch(() => null);
      }

      onChange({
        storagePath: result.storagePath,
        publicUrl: result.publicUrl,
      });
    } catch (err) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleRemove = async () => {
    const targetPath =
      value || (bucket === 'project-images' ? extractStoragePathFromPublicUrl(previewUrl, bucket) : null);
    if (!targetPath && !previewUrl) return;
    setError('');
    setUploading(true);
    try {
      if (targetPath) {
        await deleteAdminStorageFile({ bucket, storagePath: targetPath });
      }
      onChange({ storagePath: null, publicUrl: null });
      setSignedPreview('');
    } catch (err) {
      setError(err?.message || 'Unable to remove file.');
    } finally {
      setUploading(false);
    }
  };

  const resolvedPreview = bucket === 'project-images' ? previewUrl || value : signedPreview;

  return (
    <AdminField id={id} label={label} helper={helper}>
      <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]/60 p-4">
        <AdminAlert type="error" message={error} onDismiss={() => setError('')} />

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />

          <SecondaryButton
            type="button"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            icon={uploading ? Loader2 : Upload}
            iconPosition="left"
          >
            {uploading
              ? `Uploading (${progress}%)`
              : value || previewUrl
                ? 'Replace File'
                : 'Upload File'}
          </SecondaryButton>

          {value || previewUrl ? (
            <SecondaryButton
              type="button"
              size="sm"
              disabled={uploading}
              onClick={handleRemove}
              icon={Trash2}
              iconPosition="left"
            >
              Remove
            </SecondaryButton>
          ) : null}
        </div>

        {uploading ? (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-bg-card)]">
            <div
              className="h-full bg-[var(--color-accent)] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        ) : null}

        {bucket === 'project-images' && resolvedPreview ? (
          <div className="max-w-xs overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)]">
            <img
              src={resolvedPreview}
              alt="Uploaded preview"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        ) : null}

        {bucket === 'certificates' && value ? (
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <FileText className="size-4 text-[var(--color-accent)]" aria-hidden="true" />
              <span>{value}</span>
            </span>
            {signedPreview ? (
              <a
                href={signedPreview}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--color-accent)] hover:underline"
              >
                <span>Preview</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </AdminField>
  );
}
