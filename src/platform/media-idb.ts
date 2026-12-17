// IndexedDB adapter for the media store: database liftbook_media_v1, store "media" keyed by catalog_id (design G6).
import { type MediaRecord, type MediaStore, memoryMediaStore } from './media-store';

const DB_NAME = 'liftbook_media_v1';
const STORE = 'media';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'catalog_id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Runs one request in a transaction and resolves when the transaction is done (writes are durable then). */
function run<T>(db: IDBDatabase, mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error ?? request.error);
    tx.onerror = () => reject(tx.error ?? request.error);
  });
}

export function indexedDbMediaStore(): MediaStore {
  if (typeof indexedDB === 'undefined') return memoryMediaStore();
  let db: Promise<IDBDatabase> | null = null;
  const conn = () => (db ??= open().catch((e) => {
    db = null;
    throw e;
  }));
  return {
    get: async (id) => ((await run(await conn(), 'readonly', (s) => s.get(id))) as MediaRecord | undefined) ?? null,
    put: async (record) => {
      await run(await conn(), 'readwrite', (s) => s.put(record));
    },
    delete: async (id) => {
      await run(await conn(), 'readwrite', (s) => s.delete(id));
    },
    ids: async () => ((await run(await conn(), 'readonly', (s) => s.getAllKeys())) as string[]).map(String),
    clear: async () => {
      await run(await conn(), 'readwrite', (s) => s.clear());
    },
  };
}

let shared: MediaStore | null = null;
/** One store for the whole app; media is shared by all profiles. */
export const mediaStore = (): MediaStore => (shared ??= indexedDbMediaStore());
