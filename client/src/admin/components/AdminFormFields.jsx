import { useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import PrimaryButton from '../../components/common/PrimaryButton';
import SecondaryButton from '../../components/common/SecondaryButton';

const INPUT_CLASS =
  'w-full rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:border-[var(--color-border-accent)] focus:outline-none';

export function AdminAlert({ type = 'error', message, onDismiss }) {
  if (!message) return null;
  const isSuccess = type === 'success';
  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`flex items-start justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-sm ${
        isSuccess
          ? 'border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
          : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        ) : (
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        )}
        <span>{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="text-current opacity-80 hover:opacity-100"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

export function AdminField({
  id,
  label,
  helper,
  error,
  required = false,
  maxLength,
  valueLength,
  children,
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block font-mono text-xs tracking-wider text-[var(--color-text-secondary)] uppercase"
        >
          {label}
          {required ? <span className="ml-1 text-[var(--color-accent)]">*</span> : null}
        </label>
        {typeof maxLength === 'number' && typeof valueLength === 'number' ? (
          <span className="font-mono text-[11px] text-[var(--color-text-secondary)]">
            {valueLength}/{maxLength}
          </span>
        ) : null}
      </div>
      {children}
      {helper ? <p className="text-xs text-[var(--color-text-secondary)]">{helper}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-rose-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function AdminTextInput({ id, value, onChange, maxLength, ...props }) {
  return (
    <input
      id={id}
      value={value ?? ''}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      className={INPUT_CLASS}
      {...props}
    />
  );
}

export function AdminTextarea({ id, value, onChange, rows = 3, maxLength, ...props }) {
  return (
    <textarea
      id={id}
      rows={rows}
      value={value ?? ''}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      className={INPUT_CLASS}
      {...props}
    />
  );
}

export function AdminTagInput({ id, label, helper, items = [], onChange, placeholder = 'Add item...' }) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!items.includes(trimmed)) {
      onChange([...items, trimmed]);
    }
    setDraft('');
  };

  return (
    <AdminField id={id} label={label} helper={helper}>
      <div className="space-y-2.5">
        <div className="flex gap-2">
          <input
            id={id}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addItem();
              }
            }}
            placeholder={placeholder}
            className={INPUT_CLASS}
          />
          <SecondaryButton type="button" size="sm" onClick={addItem} icon={Plus}>
            Add
          </SecondaryButton>
        </div>

        {items.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {items.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] px-3 py-1 text-xs text-[var(--color-text-primary)]"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((_, i) => i !== idx))}
                  aria-label={`Remove ${item}`}
                  className="text-[var(--color-text-secondary)] hover:text-rose-300"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </AdminField>
  );
}

export function StatusBadgePill({ published }) {
  return (
    <span
      className={`inline-flex rounded-[var(--radius-pill)] border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
        published
          ? 'border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
          : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)]'
      }`}
    >
      {published ? 'Published' : 'Draft'}
    </span>
  );
}

export function ConfirmDeleteModal({ itemTitle, busy, onCancel, onConfirm }) {
  if (!itemTitle) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-bg-backdrop)] p-4 backdrop-blur-xs"
    >
      <GlassCard hoverable={false} className="w-full max-w-md space-y-5">
        <div className="space-y-2">
          <h3
            id="delete-confirm-heading"
            className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--color-text-primary)]"
          >
            Confirm Delete
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Are you sure you want to permanently delete{' '}
            <strong className="text-[var(--color-text-primary)]">{itemTitle}</strong>? This action
            cannot be undone.
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <SecondaryButton size="sm" onClick={onCancel} disabled={busy}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            onClick={onConfirm}
            disabled={busy}
            icon={Trash2}
            iconPosition="left"
            className="border-rose-500 bg-rose-500 text-white hover:bg-rose-600"
          >
            {busy ? 'Deleting...' : 'Delete'}
          </PrimaryButton>
        </div>
      </GlassCard>
    </div>
  );
}
