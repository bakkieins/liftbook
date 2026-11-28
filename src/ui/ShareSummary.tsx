// "Share summary" button (spec: workout-export): share sheet with the Notes-ready text, clipboard as fallback.
import { useState } from 'preact/hooks';
import { workoutSummaryText } from '../domain/export';
import type { Session, WeightUnit } from '../domain/types';
import { shareText } from '../platform/files';
import { formatDate, formatDuration, formatTime } from './format';
import { strings } from './strings';

const S = strings.summary;
const FORMATTERS = { date: formatDate, time: formatTime, duration: formatDuration, sets: strings.history.sets };

export function ShareSummary({ session, unit, class: className = '' }: { session: Session; unit: WeightUnit; class?: string }) {
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const share = async () => {
    const outcome = await shareText(workoutSummaryText(session, unit, FORMATTERS));
    setMessage(outcome === 'copied' ? { kind: 'ok', text: S.copied } : outcome === 'failed' ? { kind: 'error', text: S.shareFailed } : null);
  };
  return (
    <>
      <button class={`btn ${className}`} onClick={() => void share()}>
        {S.share}
      </button>
      {message && <p class={message.kind === 'error' ? 'error-text' : 'ok-text'}>{message.text}</p>}
    </>
  );
}
