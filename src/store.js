// Tiny IndexedDB wrapper. Designs live only in this browser on this Mac.
const DB = 'lilac-studio';
let dbp;

function open() {
  dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('designs', { keyPath: 'id' });
      req.result.createObjectStore('kv');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

async function tx(store, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = t.onabort = () => reject(t.error);
  });
}

export const store = {
  listDesigns: async () => (await tx('designs', 'readonly', (s) => s.getAll())).sort((a, b) => b.updated - a.updated),
  getDesign: (id) => tx('designs', 'readonly', (s) => s.get(id)),
  putDesign: (d) => tx('designs', 'readwrite', (s) => s.put(d)),
  deleteDesign: (id) => tx('designs', 'readwrite', (s) => s.delete(id)),
  get: (k) => tx('kv', 'readonly', (s) => s.get(k)),
  set: (k, v) => tx('kv', 'readwrite', (s) => s.put(v, k)),
};
