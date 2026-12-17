// On-device store for imported demonstration media, keyed by catalog id (spec: exercise-guide, design G6).
// Media never enters profile documents, backups, git or the build (decision 0004).

export interface MediaRecord {
  catalog_id: string;
  type: string;
  blob: Blob;
  file_name: string;
  imported_at: string;
}

export interface MediaStore {
  get(catalogId: string): Promise<MediaRecord | null>;
  /** Rejects with a QuotaExceededError-like error when the device refuses to store it. */
  put(record: MediaRecord): Promise<void>;
  delete(catalogId: string): Promise<void>;
  ids(): Promise<string[]>;
  clear(): Promise<void>;
}

const TYPES: Record<string, string> = {
  gif: 'image/gif',
  webp: 'image/webp',
  png: 'image/png',
  apng: 'image/png',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
};
const ACCEPTED = new Set(Object.values(TYPES));

function mediaType(file: File): string | null {
  if (file.type) return ACCEPTED.has(file.type) ? file.type : null;
  const ext = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase();
  return (ext && TYPES[ext]) || null;
}

export const isAcceptedMedia = (file: File): boolean => mediaType(file) !== null;
export const isVideo = (type: string): boolean => type.startsWith('video/');

/** File types for the picker's accept attribute. */
export const MEDIA_ACCEPT = [...ACCEPTED, '.gif', '.mp4', '.mov', '.webp', '.png'].join(',');

export type ImportResult = 'ok' | 'unsupported' | 'storage_full' | 'failed';

// IndexedDB reports a full disk as a DOMException (or a transaction error) with this name.
const isQuotaError = (e: unknown): boolean => {
  const name = typeof e === 'object' && e !== null && 'name' in e ? (e as { name: unknown }).name : null;
  return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED';
};

/** Stores `file` for a catalog entry, replacing an earlier one; earlier media stays when storing fails. */
export async function importMedia(store: MediaStore, catalogId: string, file: File, now: number): Promise<ImportResult> {
  const type = mediaType(file);
  if (!type) return 'unsupported';
  try {
    await store.put({ catalog_id: catalogId, type, blob: file, file_name: file.name, imported_at: new Date(now).toISOString() });
    return 'ok';
  } catch (e) {
    return isQuotaError(e) ? 'storage_full' : 'failed';
  }
}

export const removeAllMedia = (store: MediaStore): Promise<void> => store.clear();

/** In-memory store for tests and as a fallback where IndexedDB is unavailable. */
export function memoryMediaStore(options: { quotaBytes?: number } = {}): MediaStore {
  const records = new Map<string, MediaRecord>();
  const used = () => [...records.values()].reduce((sum, r) => sum + r.blob.size, 0);
  return {
    get: async (id) => records.get(id) ?? null,
    put: async (record) => {
      const replaced = records.get(record.catalog_id)?.blob.size ?? 0;
      if (options.quotaBytes !== undefined && used() - replaced + record.blob.size > options.quotaBytes) {
        const error = new Error('quota');
        error.name = 'QuotaExceededError';
        throw error;
      }
      records.set(record.catalog_id, record);
    },
    delete: async (id) => {
      records.delete(id);
    },
    ids: async () => [...records.keys()],
    clear: async () => records.clear(),
  };
}
