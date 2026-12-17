// Demonstration media view and loading from the on-device store (design G6).
import { useEffect, useState } from 'preact/hooks';
import { mediaStore } from '../platform/media-idb';
import { isVideo, type MediaRecord } from '../platform/media-store';

/** Loads the media of a catalog entry; `version` reloads after an import. Object URLs are revoked on change and close. */
export function useMedia(catalogId: string | null, version: number): { record: MediaRecord | null; url: string | null } {
  const [loaded, setLoaded] = useState<{ record: MediaRecord | null; url: string | null }>({ record: null, url: null });
  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    setLoaded({ record: null, url: null });
    if (!catalogId) return;
    mediaStore()
      .get(catalogId)
      .then((record) => {
        if (cancelled || !record) return;
        url = URL.createObjectURL(record.blob);
        setLoaded({ record, url });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [catalogId, version]);
  return loaded;
}

export function MediaView({ record, url, label }: { record: MediaRecord; url: string; label: string }) {
  return isVideo(record.type) ? (
    <video class="guide-media" src={url} autoPlay muted loop playsInline aria-label={label} />
  ) : (
    <img class="guide-media" src={url} alt={label} />
  );
}
