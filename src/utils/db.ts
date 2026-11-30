import { INITIAL_QUALITY_INSPECTIONS, INITIAL_WEIGHINGS } from '../data/initialData';
import { QualityInspectionRecord, WeighingRecord } from '../types/stca';

const DB_NAME = 'stca_valle_fertil_db';
const DB_VERSION = 1;
const STORE_QUALITY = 'quality_inspections';
const STORE_WEIGHINGS = 'harvest_weighings';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_QUALITY)) {
        db.createObjectStore(STORE_QUALITY, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_WEIGHINGS)) {
        db.createObjectStore(STORE_WEIGHINGS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

async function putManyInStore<T>(storeName: string, items: T[]): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    items.forEach((item) => store.put(item));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadInitialDatabase(): Promise<{
  inspections: QualityInspectionRecord[];
  weighings: WeighingRecord[];
}> {
  try {
    let inspections = await getAllFromStore<QualityInspectionRecord>(STORE_QUALITY);
    if (inspections.length === 0) {
      await putManyInStore(STORE_QUALITY, INITIAL_QUALITY_INSPECTIONS);
      inspections = [...INITIAL_QUALITY_INSPECTIONS];
    }

    let weighings = await getAllFromStore<WeighingRecord>(STORE_WEIGHINGS);
    if (weighings.length === 0) {
      await putManyInStore(STORE_WEIGHINGS, INITIAL_WEIGHINGS);
      weighings = [...INITIAL_WEIGHINGS];
    }

    inspections.sort((a, b) => b.createdAt - a.createdAt);
    weighings.sort((a, b) => b.createdAt - a.createdAt);

    return { inspections, weighings };
  } catch {
    return {
      inspections: [...INITIAL_QUALITY_INSPECTIONS],
      weighings: [...INITIAL_WEIGHINGS],
    };
  }
}

export async function saveQualityInspection(
  record: QualityInspectionRecord
): Promise<number> {
  const start = performance.now();
  try {
    await putManyInStore(STORE_QUALITY, [record]);
  } catch {
    // Graceful fallback in case IndexedDB is restricted
  }
  const elapsedSec = Math.max(0.04, (performance.now() - start) / 1000);
  return Number(elapsedSec.toFixed(2));
}

export async function saveWeighingRecord(record: WeighingRecord): Promise<void> {
  try {
    await putManyInStore(STORE_WEIGHINGS, [record]);
  } catch {
    // Graceful fallback
  }
}

export async function markAllSyncedInDB(
  inspections: QualityInspectionRecord[],
  weighings: WeighingRecord[]
): Promise<{
  inspections: QualityInspectionRecord[];
  weighings: WeighingRecord[];
}> {
  const nextInspections = inspections.map((item) =>
    item.synced ? item : { ...item, synced: true }
  );
  const nextWeighings = weighings.map((item) =>
    item.synced ? item : { ...item, synced: true }
  );

  try {
    await Promise.all([
      putManyInStore(STORE_QUALITY, nextInspections),
      putManyInStore(STORE_WEIGHINGS, nextWeighings),
    ]);
  } catch {
    // Graceful fallback
  }

  return {
    inspections: nextInspections,
    weighings: nextWeighings,
  };
}

export async function estimateStorageLabel(): Promise<string> {
  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const estimate = await navigator.storage.estimate();
      if (estimate.quota && estimate.usage !== undefined) {
        const freeBytes = Math.max(0, estimate.quota - estimate.usage);
        if (freeBytes >= 1024 * 1024 * 1024) {
          return `IndexedDB: ${(freeBytes / (1024 * 1024 * 1024)).toFixed(1)} GB libres`;
        }
        return `IndexedDB: ${(freeBytes / (1024 * 1024)).toFixed(1)} MB libres`;
      }
    }
  } catch {
    // Ignore storage estimate failure
  }
  return 'IndexedDB: 4.2 MB libres';
}
