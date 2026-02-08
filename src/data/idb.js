import { DB_NAME, DB_VERSION } from "../config.js";

export function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;

      if (!db.objectStoreNames.contains("habits")) {
        const habits = db.createObjectStore("habits", { keyPath: "id" });
        habits.createIndex("createdAt", "createdAt", { unique: false });
      }

      if (!db.objectStoreNames.contains("checkins")) {
        const checkins = db.createObjectStore("checkins", { keyPath: "id" });
        checkins.createIndex("habitId", "habitId", { unique: false });
        checkins.createIndex("ts", "ts", { unique: false });
        checkins.createIndex("habitId_ts", ["habitId", "ts"], { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function tx(storeNames, mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeNames, mode);
    const stores = Object.fromEntries(
      storeNames.map(name => [name, t.objectStore(name)])
    );

    const resultPromise = (async () => fn(stores, t))();

    t.oncomplete = async () => {
      try {
        resolve(await resultPromise);
      } catch (e) {
        reject(e);
      }
      db.close();
    };
    t.onerror = () => { reject(t.error); db.close(); };
    t.onabort = () => { reject(t.error); db.close(); };
  });
}

export function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
