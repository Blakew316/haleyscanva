// Everything is kept in IndexedDB in this browser: designs, her own templates,
// uploaded assets and preferences. Nothing is sent anywhere.
const DB = 'lilac-studio';
const STORES = ['designs', 'templates', 'assets'];
let dbp;

function open() {
  dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of STORES) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' });
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

async function tx(storeName, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, mode);
    const req = fn(t.objectStore(storeName));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = t.onabort = () => reject(t.error);
  });
}

const table = (name, sortKey) => ({
  list: async () => (await tx(name, 'readonly', (s) => s.getAll())).sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0)),
  get: (id) => tx(name, 'readonly', (s) => s.get(id)),
  put: (v) => tx(name, 'readwrite', (s) => s.put(v)),
  delete: (id) => tx(name, 'readwrite', (s) => s.delete(id)),
});

export const store = {
  designs: table('designs', 'updated'),
  templates: table('templates', 'created'),
  assets: table('assets', 'added'),
  get: (k) => tx('kv', 'readonly', (s) => s.get(k)),
  set: (k, v) => tx('kv', 'readwrite', (s) => s.put(v, k)),

  /** Ask the browser to never clear this data on its own. */
  async protect() {
    try {
      if (await navigator.storage?.persisted?.()) return true;
      return (await navigator.storage?.persist?.()) || false;
    } catch { return false; }
  },

  async usage() {
    try { const e = await navigator.storage.estimate(); return e.usage || 0; } catch { return 0; }
  },

  /** One file holding everything, for safekeeping or moving to another device. */
  async backup() {
    const out = { app: 'lilac-studio', version: 2, saved: Date.now(), kv: {} };
    for (const s of STORES) out[s] = await store[s].list();
    for (const k of ['name', 'prefs', 'myBackgrounds', 'recentColors', 'myColors', 'recentFonts']) out.kv[k] = await store.get(k);
    return out;
  },

  async restore(data) {
    if (data?.app !== 'lilac-studio') throw new Error('not a backup');
    let n = 0;
    for (const s of STORES) for (const item of data[s] || []) { await store[s].put(item); n++; }
    for (const [k, v] of Object.entries(data.kv || {})) if (v != null) await store.set(k, v);
    return n;
  },
};
