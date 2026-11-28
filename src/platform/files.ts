// Save a file via the share sheet when possible, otherwise as a download (design D9).

export type SaveOutcome = 'shared' | 'downloaded' | 'cancelled';

export async function saveTextFile(name: string, text: string, mime = 'application/json'): Promise<SaveOutcome> {
  const file = new File([text], name, { type: mime });
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
      console.warn('[liftbook] share failed, falling back to download', error);
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}

export function readTextFile(file: File): Promise<string> {
  return file.text();
}

export type ShareTextOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

type ShareNavigator = {
  share?: (data: { text: string }) => Promise<void>;
  clipboard?: { writeText: (text: string) => Promise<void> };
};

/** Share sheet with the text, or the clipboard when sharing is unavailable or fails (spec: workout-export, design E2). */
export async function shareText(
  text: string,
  nav: ShareNavigator | undefined = typeof navigator === 'undefined' ? undefined : navigator,
): Promise<ShareTextOutcome> {
  if (typeof nav?.share === 'function') {
    try {
      await nav.share({ text });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
      console.warn('[liftbook] text share failed, copying instead', error);
    }
  }
  try {
    if (!nav?.clipboard) return 'failed';
    await nav.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
