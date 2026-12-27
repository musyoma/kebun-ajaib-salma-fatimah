import type { VoiceSlotId } from '../types';

const DB_NAME = 'kebun_ajaib_voices_db';
const DB_VERSION = 1;
const STORE_NAME = 'voices';

export interface StoredVoice {
  slot: VoiceSlotId;
  blob: Blob;
  mimeType: string;
  updatedAt: number;
  durationMs: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia di browser ini.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'slot' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB.'));
  });
}

export async function loadAllRecordedVoices(): Promise<Map<VoiceSlotId, StoredVoice>> {
  const result = new Map<VoiceSlotId, StoredVoice>();
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result ?? []) as StoredVoice[];
        for (const item of items) {
          if (item && item.slot && item.blob) {
            result.set(item.slot, item);
          }
        }
        resolve();
      };
      req.onerror = () => resolve();
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Gracefully return empty map if IndexedDB is blocked
  }
  return result;
}

export async function saveRecordedVoice(
  slot: VoiceSlotId,
  blob: Blob,
  durationMs: number
): Promise<StoredVoice> {
  const record: StoredVoice = {
    slot,
    blob,
    mimeType: blob.type || 'audio/webm',
    updatedAt: Date.now(),
    durationMs,
  };
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Gagal menyimpan rekaman suara.'));
    };
  });
  return record;
}

export async function deleteRecordedVoice(slot: VoiceSlotId): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(slot);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Gagal menghapus rekaman suara.'));
      };
    });
  } catch {
    // Ignore delete failure gracefully
  }
}
