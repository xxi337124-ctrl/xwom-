const DB_NAME = 'sunstudio_db';
const DB_VERSION = 2; // Incremented version for new store
const STORE_NAME = 'app_data';
const ASSETS_STORE_NAME = 'assets_data';

const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains(ASSETS_STORE_NAME)) {
        db.createObjectStore(ASSETS_STORE_NAME);
      }
    };

    request.onsuccess = (event: any) => {
      resolve(event.target.result);
    };

    request.onerror = (event: any) => {
      reject(event.target.error);
    };
  });
};

export const saveToStorage = async (key: string, data: any) => {
    const db = await getDB();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(data, key);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
};

export const loadFromStorage = async <T>(key: string): Promise<T | undefined> => {
    const db = await getDB();
    return new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(key);

      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
};

export const saveAsset = async (id: string, blob: Blob): Promise<void> => {
    const db = await getDB();
    return new Promise<void>((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE_NAME, 'readwrite');
        const store = tx.objectStore(ASSETS_STORE_NAME);
        store.put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
};

export const loadAsset = async (id: string): Promise<Blob | undefined> => {
    const db = await getDB();
    return new Promise<Blob | undefined>((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE_NAME, 'readonly');
        const store = tx.objectStore(ASSETS_STORE_NAME);
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const assetToBase64 = async (assetUri: string): Promise<string> => {
    if (!assetUri.startsWith('asset://')) return assetUri;
    const blob = await loadAsset(assetUri.replace('asset://', ''));
    if (!blob) throw new Error("Asset not found");
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};