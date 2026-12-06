/* Camada de armazenamento local do Canivete Brasileiro.
 * Usa IndexedDB; se não estiver disponível (ex.: navegação privada em alguns
 * navegadores), cai automaticamente para LocalStorage com a mesma interface.
 *
 * Banco IndexedDB "canivete-brasileiro", com três tabelas (object stores):
 *  - tools: ferramentas { id, name, description, link, category, tags[], favorite, createdAt, updatedAt }
 *  - uses:  diário de soluções { id, toolId, problem, how, date, createdAt }
 *  - meta:  controle interno { key, value } (ex.: seedVersion = versão do catálogo inicial já carregada)
 * Na reserva em LocalStorage, as chaves são "canivete-brasileiro:tools", ":uses" e ":meta".
 * Os dados ficam somente neste navegador/aparelho; nada é enviado para a internet.
 */
(function (global) {
  'use strict';

  const DB_NAME = 'canivete-brasileiro';
  const DB_VERSION = 1;
  const STORES = ['tools', 'uses', 'meta'];

  /* ---------- IndexedDB ---------- */
  // Abre (ou cria, na primeira vez) o banco e as tabelas.
  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in global)) return reject(new Error('IndexedDB indisponível'));
      let req;
      try { req = indexedDB.open(DB_NAME, DB_VERSION); } catch (e) { return reject(e); }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('tools')) db.createObjectStore('tools', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('uses')) {
          const uses = db.createObjectStore('uses', { keyPath: 'id' });
          uses.createIndex('toolId', 'toolId', { unique: false });
        }
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('IndexedDB bloqueado'));
    });
  }

  function idbAdapter(db) {
    function tx(store, mode, fn) {
      return new Promise((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        let result;
        const r = fn(s);
        if (r && 'onsuccess' in r) r.onsuccess = () => { result = r.result; };
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      });
    }
    return {
      kind: 'indexeddb',
      all: (store) => tx(store, 'readonly', (s) => s.getAll()),
      get: (store, key) => tx(store, 'readonly', (s) => s.get(key)),
      put: (store, value) => tx(store, 'readwrite', (s) => s.put(value)),
      del: (store, key) => tx(store, 'readwrite', (s) => s.delete(key)),
      clear: (store) => tx(store, 'readwrite', (s) => s.clear()),
      putMany: (store, values) => tx(store, 'readwrite', (s) => { values.forEach((v) => s.put(v)); })
    };
  }

  /* ---------- LocalStorage (reserva) ---------- */
  function lsAdapter() {
    const keyOf = { tools: 'id', uses: 'id', meta: 'key' };
    const read = (store) => {
      try { return JSON.parse(localStorage.getItem(DB_NAME + ':' + store) || '{}'); } catch (e) { return {}; }
    };
    const write = (store, obj) => localStorage.setItem(DB_NAME + ':' + store, JSON.stringify(obj));
    return {
      kind: 'localstorage',
      all: async (store) => Object.values(read(store)),
      get: async (store, key) => read(store)[key],
      put: async (store, value) => { const o = read(store); o[value[keyOf[store]]] = value; write(store, o); },
      del: async (store, key) => { const o = read(store); delete o[key]; write(store, o); },
      clear: async (store) => write(store, {}),
      putMany: async (store, values) => { const o = read(store); values.forEach((v) => { o[v[keyOf[store]]] = v; }); write(store, o); }
    };
  }

  let adapterPromise = null;
  function adapter() {
    if (!adapterPromise) {
      adapterPromise = openIDB().then(idbAdapter).catch((err) => {
        console.warn('[Canivete] usando LocalStorage:', err && err.message);
        return lsAdapter();
      });
    }
    return adapterPromise;
  }

  const uid = () => (global.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  // Interface única usada pelo app, independente do armazenamento escolhido.
  const DB = {
    uid,
    async kind() { return (await adapter()).kind; },

    // Ferramentas
    async getTools() { return (await adapter()).all('tools'); },
    async getTool(id) { return (await adapter()).get('tools', id); },
    async saveTool(tool) {
      const a = await adapter();
      const now = Date.now();
      const t = Object.assign({ favorite: false, tags: [], createdAt: now }, tool);
      if (!t.id) t.id = uid();
      t.updatedAt = now;
      await a.put('tools', t);
      return t;
    },
    async deleteTool(id) {
      const a = await adapter();
      const uses = (await a.all('uses')).filter((u) => u.toolId === id);
      for (const u of uses) await a.del('uses', u.id);
      await a.del('tools', id);
    },

    // Diário de soluções (usos)
    async getUses() { return (await adapter()).all('uses'); },
    async getUsesByTool(toolId) {
      return (await (await adapter()).all('uses')).filter((u) => u.toolId === toolId);
    },
    async saveUse(use) {
      const a = await adapter();
      const u = Object.assign({ createdAt: Date.now() }, use);
      if (!u.id) u.id = uid();
      await a.put('uses', u);
      return u;
    },
    async deleteUse(id) { return (await adapter()).del('uses', id); },

    // Metadados
    async getMeta(key) { const r = await (await adapter()).get('meta', key); return r ? r.value : undefined; },
    async setMeta(key, value) { return (await adapter()).put('meta', { key, value }); },

    // Carga inicial / backup
    // Copia o catálogo inicial (js/seed.js) só na primeira abertura do app.
    async seedIfNeeded(seed) {
      const a = await adapter();
      const seeded = await DB.getMeta('seedVersion');
      if (seeded) return false;
      const existing = await a.all('tools');
      const ids = new Set(existing.map((t) => t.id));
      await a.putMany('tools', seed.buildSeedTools().filter((t) => !ids.has(t.id)));
      await DB.setMeta('seedVersion', seed.VERSION);
      return true;
    },
    // Recoloca ferramentas iniciais que foram excluídas, sem mexer nas existentes.
    async restoreSeed(seed) {
      const a = await adapter();
      const existing = await a.all('tools');
      const ids = new Set(existing.map((t) => t.id));
      const missing = seed.buildSeedTools().filter((t) => !ids.has(t.id));
      await a.putMany('tools', missing);
      return missing.length;
    },
    async exportAll() {
      const a = await adapter();
      return {
        app: 'Canivete Brasileiro',
        format: 1,
        exportedAt: new Date().toISOString(),
        tools: await a.all('tools'),
        uses: await a.all('uses')
      };
    },
    async importAll(data) {
      if (!data || !Array.isArray(data.tools)) throw new Error('Arquivo de backup inválido');
      const a = await adapter();
      const tools = data.tools.filter((t) => t && t.id && t.name);
      const uses = (data.uses || []).filter((u) => u && u.id && u.toolId);
      await a.putMany('tools', tools);
      await a.putMany('uses', uses);
      return { tools: tools.length, uses: uses.length };
    }
  };

  global.CaniveteDB = DB;
  global.CaniveteDB._stores = STORES;
})(self);
