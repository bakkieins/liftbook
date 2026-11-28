// Small shared components: confirm dialog, field inputs that commit on blur.
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { strings } from './strings';

export interface ConfirmRequest {
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export function ConfirmDialog({ request, onClose }: { request: ConfirmRequest | null; onClose: () => void }) {
  if (!request) return null;
  return (
    <div class="modal-backdrop" onClick={onClose}>
      <div class="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>{request.title}</h2>
        <p>{request.text}</p>
        <div class="modal-actions">
          <button class="btn" onClick={onClose}>
            {strings.confirm.cancel}
          </button>
          <button
            class="btn btn-danger"
            onClick={() => {
              request.onConfirm();
              onClose();
            }}
          >
            {request.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  value: string;
  /** Return false to reject; the field then reverts to `value` and flashes invalid. */
  onCommit: (text: string) => boolean;
  inputMode?: 'decimal' | 'numeric' | 'text';
  placeholder?: string;
  class?: string;
  ariaLabel?: string;
}

export function Field({ value, onCommit, inputMode = 'text', placeholder, class: className, ariaLabel }: FieldProps) {
  const [draft, setDraft] = useState(value);
  const [invalid, setInvalid] = useState(false);
  useEffect(() => setDraft(value), [value]);

  // Reads the input's own value: state may not be rendered yet when blur follows input immediately.
  const commit = (text: string) => {
    if (text === value) return;
    if (onCommit(text)) return;
    setDraft(value);
    setInvalid(true);
    setTimeout(() => setInvalid(false), 1200);
  };

  return (
    <input
      class={`field ${className ?? ''} ${invalid ? 'invalid' : ''}`}
      type="text"
      inputMode={inputMode}
      pattern={inputMode === 'numeric' ? '[0-9]*' : undefined}
      autoComplete="off"
      placeholder={placeholder}
      aria-label={ariaLabel}
      value={draft}
      onFocus={(e) => {
        // Select the value so typing replaces it; deferred because iOS resets the selection after focus.
        const input = e.target as HTMLInputElement;
        setTimeout(() => input.select(), 0);
      }}
      onInput={(e) => setDraft((e.target as HTMLInputElement).value)}
      onBlur={(e) => commit((e.target as HTMLInputElement).value)}
      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
    />
  );
}

export function Banner({ kind, children }: { kind: 'error' | 'warning'; children: ComponentChildren }) {
  return <div class={`banner banner-${kind}`}>{children}</div>;
}
