window.VanDB = (() => {
  const KEY = 'ds_van_data_v1';
  const defaultState = {
    settings: {
      companyName: 'مؤسسة الضامن للتوزيع',
      phone: '',
      address: '',
      exchangeRate: 13000,
      printerWidth: 58,
      preventNegativeStock: true
    },
    items: [
      {
        id: 1, code: '101', barcode: '6210001001', name: 'مادة تجريبية 1', costUsd: 1.00, priceUsd: 1.25,
        units: [
          { name: 'قطعة', factor: 1, barcodes: ['6210001001'], costUsd: 1.00, costSyp: 13000, priceUsd: 1.25, priceSyp: 16500 },
          { name: 'علبة', factor: 12, barcodes: ['6210001002'], costUsd: 11.50, costSyp: 149500, priceUsd: 14.00, priceSyp: 182000 }
        ]
      }
    ],
    customers: [
      { id: 1, name: 'زبون نقدي عام', phone: '', area: '', currency: 'SYP', balance: 0, currency: 'SYP', balance: 0, balanceUsd: 0 }
    ],
    suppliers: [
      { id: 1, name: 'المستودع الرئيسي (أمانة / نقدي)', phone: '', currency: 'SYP', balance: 0, balanceUsd: 0 }
    ],
    payments: [],
    suppliers: [
      { id: 1, name: 'المستودع الرئيسي (أمانة / نقدي)', phone: '', currency: 'SYP', balance: 0, currency: 'SYP', balance: 0, balanceUsd: 0 }
    ],
    suppliers: [
      { id: 1, name: 'المستودع الرئيسي (أمانة / نقدي)', phone: '', currency: 'SYP', balance: 0, balanceUsd: 0 }
    ],
    payments: [],
    moves: [],
    invoices: [],
    returns: [],
    receipts: [],
    payments: [],
    expenses: []
  };

  let state = null;

  function getRate() {
    return (state && state.settings && Number(state.settings.exchangeRate)) || 13000;
  }

  function migrateAccounts(st) {
    if (!st) return;
    const rate = (st.settings && Number(st.settings.exchangeRate)) || 13000;
    if (!Array.isArray(st.customers) || !st.customers.length) {
      st.customers = [{ id: 1, name: 'زبون نقدي عام', phone: '', area: '', currency: 'SYP', balance: 0, balanceUsd: 0 }];
    }
    st.customers.forEach(c => {
      if (!c.currency) c.currency = 'USD';
      if (c.balance === undefined) {
        const oldUsd = Number(c.balanceUsd) || 0;
        c.balance = c.currency === 'SYP' ? Math.round(oldUsd * rate) : +oldUsd.toFixed(4);
      }
      c.balanceUsd = c.currency === 'SYP' ? +(Number(c.balance) / rate).toFixed(4) : +Number(c.balance).toFixed(4);
    });
    if (!Array.isArray(st.suppliers) || !st.suppliers.length) {
      st.suppliers = [{ id: 1, name: 'المستودع الرئيسي (أمانة / نقدي)', phone: '', currency: 'SYP', balance: 0, balanceUsd: 0 }];
    }
    st.suppliers.forEach(s => {
      if (!s.currency) s.currency = 'SYP';
      if (s.balance === undefined) {
        const oldUsd = Number(s.balanceUsd) || 0;
        s.balance = s.currency === 'SYP' ? Math.round(oldUsd * rate) : +oldUsd.toFixed(4);
      }
      s.balanceUsd = s.currency === 'SYP' ? +(Number(s.balance) / rate).toFixed(4) : +Number(s.balance).toFixed(4);
    });
    if (!Array.isArray(st.payments)) st.payments = [];
    if (!Array.isArray(st.returns)) st.returns = [];
  }

  function normalizeUnitObj(u, isBase, rate) {
    const r = rate || getRate();
    const bList = [];
    if (Array.isArray(u.barcodes)) {
      u.barcodes.forEach(b => { const s = String(b || '').trim(); if (s && !bList.includes(s)) bList.push(s); });
    }
    if (u.barcode) {
      String(u.barcode).split(/[,،\s]+/).forEach(b => { const s = b.trim(); if (s && !bList.includes(s)) bList.push(s); });
    }
    let cUsd = Number(u.costUsd) || 0;
    let cSyp = Number(u.costSyp) || 0;
    if (cUsd > 0 && cSyp <= 0) cSyp = Math.round(cUsd * r);
    else if (cSyp > 0 && cUsd <= 0) cUsd = +(cSyp / r).toFixed(4);
    let pUsd = Number(u.priceUsd) || 0;
    let pSyp = Number(u.priceSyp) || 0;
    if (pUsd > 0 && pSyp <= 0) pSyp = Math.round(pUsd * r);
    else if (pSyp > 0 && pUsd <= 0) pUsd = +(pSyp / r).toFixed(4);
    return {
      name: String(u.name || (isBase ? 'قطعة' : '')).trim(),
      factor: isBase ? 1 : (Number(u.factor) || 0),
      barcodes: bList,
      barcode: bList[0] || '',
      costUsd: cUsd,
      costSyp: cSyp,
      priceUsd: pUsd,
      priceSyp: pSyp, baseCurrency: u.baseCurrency || 'SYP'
    };
  }

  function normalizeItemUnits(it) {
    if (!it) return;
    const rate = getRate();
    if (!Array.isArray(it.units) || it.units.length === 0) {
      it.units = [{
        name: it.unitName || 'قطعة',
        factor: 1,
        barcodes: [String(it.barcode || it.code || '').trim()].filter(Boolean),
        costUsd: Number(it.costUsd) || 0,
        costSyp: Math.round((Number(it.costUsd) || 0) * rate),
        priceUsd: Number(it.priceUsd) || 0,
        priceSyp: Math.round((Number(it.priceUsd) || 0) * rate)
      }];
    }
    if (!it.currency) it.currency = 'SYP';
    it.units = it.units.slice(0, 5).map((u, idx) => { u.baseCurrency = it.currency; return normalizeUnitObj(u, idx === 0, rate); });
    it.priceUsd = it.units[0].priceUsd;
    it.costUsd = it.units[0].costUsd;
    it.barcode = it.units[0].barcode || String(it.code || '');
  }

  function validateAndPrepareUnits(rawUnits, excludeItemId) {
    const s = load();
    const rate = getRate();
    const cleanUnits = [];
    const seenInThisItem = new Set();
    const globalBarcodes = new Map();
    s.items.forEach(it => {
      if (excludeItemId && Number(it.id) === Number(excludeItemId)) return;
      normalizeItemUnits(it);
      it.units.forEach(u => {
        (u.barcodes || []).forEach(bc => {
          globalBarcodes.set(bc.toLowerCase(), it.name + ' (' + u.name + ')');
        });
      });
    });
    for (let i = 0; i < Math.min(5, rawUnits.length); i++) {
      const r = rawUnits[i] || {};
      const name = String(r.name || '').trim();
      const factor = i === 0 ? 1 : (Number(r.factor) || 0);
      const rawBcStr = String(r.barcodesStr || '').trim();
      const cUsd = Number(r.costUsd) || 0;
      const cSyp = Number(r.costSyp) || 0;
      const pUsd = Number(r.priceUsd) || 0;
      const pSyp = Number(r.priceSyp) || 0;
      const hasAnyData = name || (i > 0 && factor > 0) || rawBcStr || cUsd > 0 || cSyp > 0 || pUsd > 0 || pSyp > 0;
      if (i === 0) {
        if (!name) throw new Error('يجب إدخال اسم الوحدة الأساسية (رقم 1).');
        if (pUsd <= 0 && pSyp <= 0) throw new Error('يجب إدخال سعر مبيع (دولار أو سوري) للوحدة الأساسية.');
      } else {
        if (!hasAnyData) continue;
        if (!name) throw new Error('خطأ في الوحدة رقم ' + (i + 1) + ': أدخل اسم الوحدة أو امسح بياناتها.');
        if (factor <= 1) throw new Error('خطأ في وحدة (' + name + '): عامل التحويل يجب أن يكون أكبر من 1.');
        if (pUsd <= 0 && pSyp <= 0) throw new Error('خطأ في وحدة (' + name + '): أدخل سعر مبيع (دولار أو سوري).');
      }
      const bList = [];
      if (rawBcStr) {
        rawBcStr.split(/[,،\n\s]+/).forEach(part => {
          const bc = part.trim();
          if (!bc) return;
          const low = bc.toLowerCase();
          if (seenInThisItem.has(low)) throw new Error('الباركود (' + bc + ') مكرر داخل نفس المادة!');
          if (globalBarcodes.has(low)) throw new Error('الباركود (' + bc + ') مستخدم مسبقاً في: ' + globalBarcodes.get(low));
          seenInThisItem.add(low);
          bList.push(bc);
        });
      }
      cleanUnits.push(normalizeUnitObj({ name, factor, barcodes: bList, costUsd: cUsd, costSyp: cSyp, priceUsd: pUsd, priceSyp: pSyp }, i === 0, rate));
    }
    if (cleanUnits.length === 0) throw new Error('يجب تعريف وحدة واحدة على الأقل للمادة.');
    return cleanUnits;
  }

  function load() {
    if (state) return state;
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? Object.assign({}, JSON.parse(JSON.stringify(defaultState)), JSON.parse(raw)) : JSON.parse(JSON.stringify(defaultState));
    } catch (e) {
      state = JSON.parse(JSON.stringify(defaultState));
    }
    migrateAccounts(state);
    if (state && Array.isArray(state.items)) state.items.forEach(normalizeItemUnits);
    return state;
  }

  const BACKUP_FILE = 'Download/DamensoftVan_AutoBackup.json';

  function writeSilentExternalBackup(jsonStr) {
    try {
      const chk = JSON.parse(jsonStr);
      const hasRealData = (chk.invoices && chk.invoices.length > 0) || (chk.moves && chk.moves.length > 0) || (chk.receipts && chk.receipts.length > 0) || (chk.payments && chk.payments.length > 0) || (chk.items && chk.items.length > 1) || (chk.customers && chk.customers.length > 1);
      if (!hasRealData) return;
    } catch (e) { return; }
    const dObj = new Date();
    const dayTag = dObj.getFullYear() + '-' + String(dObj.getMonth() + 1).padStart(2, '0') + '-' + String(dObj.getDate()).padStart(2, '0');
    const dailyName = 'Damensoft_Auto_' + dayTag + '.txt';
    try {
      if (window.DamensoftNative && window.DamensoftNative.saveBackup) {
        window.DamensoftNative.saveBackup("damensoft_van_db.txt", jsonStr);
        window.DamensoftNative.saveBackup(dailyName, jsonStr);
      }
    } catch (e) {}
    try {
      const plugins = window.Capacitor && window.Capacitor.Plugins;
      if (plugins && plugins.Filesystem) {
        plugins.Filesystem.writeFile({ path: BACKUP_FILE, data: jsonStr, directory: 'EXTERNAL_STORAGE', encoding: 'utf8' }).catch(() => {});
        plugins.Filesystem.writeFile({ path: 'Download/Damensoft_AutoSafe/' + dailyName, data: jsonStr, directory: 'EXTERNAL_STORAGE', encoding: 'utf8', recursive: true }).catch(() => {});
      }
    } catch (e) {}
  }

  async function tryAutoRestoreExternal() {
    try {
      if (!localStorage.getItem(KEY) && window.DamensoftNative && window.DamensoftNative.readBackup) {
        const rawN = window.DamensoftNative.readBackup("damensoft_van_db.txt");
        if (rawN && rawN.length > 10) {
          const p = JSON.parse(rawN);
          if (p && Array.isArray(p.items)) {
            if (p._license && p._license.devId && p._license.key) {
              localStorage.setItem('dv_device_id', p._license.devId);
              localStorage.setItem('dv_license_key', p._license.key);
            }
            state = Object.assign({}, JSON.parse(JSON.stringify(defaultState)), p);
            migrateAccounts(state);
            state.items.forEach(normalizeItemUnits);
            localStorage.setItem(KEY, JSON.stringify(state));
            return true;
          }
        }
      }
    } catch (e) {}
    try {
      if (localStorage.getItem(KEY)) return false;
      const plugins = window.Capacitor && window.Capacitor.Plugins;
      if (!plugins || !plugins.Filesystem) return false;
      const res = await plugins.Filesystem.readFile({ path: BACKUP_FILE, directory: 'EXTERNAL_STORAGE', encoding: 'utf8' });
      if (res && res.data) {
        const parsed = JSON.parse(res.data);
        if (parsed && Array.isArray(parsed.items)) {
          if (parsed._license && parsed._license.devId && parsed._license.key) {
            localStorage.setItem('dv_device_id', parsed._license.devId);
            localStorage.setItem('dv_license_key', parsed._license.key);
          }
          state = Object.assign({}, JSON.parse(JSON.stringify(defaultState)), parsed);
          migrateAccounts(state);
          if (Array.isArray(state.items)) state.items.forEach(normalizeItemUnits);
          localStorage.setItem(KEY, JSON.stringify(state));
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function save() {
    try {
      migrateAccounts(state);
if (state && Array.isArray(state.items)) state.items.forEach(normalizeItemUnits);
const licKey = localStorage.getItem('dv_license_key');
const devId = localStorage.getItem('dv_device_id');
if (licKey && devId) state._license = { devId: devId, key: licKey };
const jsonStr = JSON.stringify(state);
localStorage.setItem(KEY, jsonStr);
writeSilentExternalBackup(jsonStr);
} catch (e) {}
}
function findItemAndUnitByBarcode(codeStr) {
const s = load();
if (!codeStr) return null;
const cleanCode = String(codeStr).trim().toLowerCase();
if (!cleanCode) return null;
for (let i = 0; i < s.items.length; i++) {
const it = s.items[i];
normalizeItemUnits(it);
if (String(it.code || '').trim().toLowerCase() === cleanCode) return { item: it, unit: it.units[0], unitIndex: 0 };
for (let uIdx = 0; uIdx < it.units.length; uIdx++) {
const u = it.units[uIdx];
if (u && Array.isArray(u.barcodes) && u.barcodes.some(b => String(b).toLowerCase() === cleanCode)) {
return { item: it, unit: u, unitIndex: uIdx };
}
}
}
return null;
}
function getStockMap() {
const s = load();
const map = new Map();
s.items.forEach(it => {
normalizeItemUnits(it);
map.set(Number(it.id), { item: it, loaded: 0, sold: 0, remaining: 0 });
});
s.moves.forEach(m => {
const rec = map.get(Number(m.itemId));
if (!rec) return;
const q = Number(m.qty) || 0;
if (m.type === 'load') { rec.loaded += q; rec.remaining += q; }
else if (m.type === 'sale') { rec.sold += q; rec.remaining -= q; }
else if (m.type === 'return') { rec.sold -= q; rec.remaining += q; }
});
return map;
}
function formatStockInUnits(item, baseQty) {
if (!item) return String(baseQty || 0);
normalizeItemUnits(item);
const qty = Math.max(0, Math.floor(baseQty || 0));
if (qty === 0) return '0';
const activeUnits = (item.units || []).filter(u => u && u.name && Number(u.factor) > 0);
if (!activeUnits.length) return qty + ' قطعة';
const sorted = activeUnits.slice().sort((a, b) => Number(b.factor) - Number(a.factor));
let rem = qty;
const parts = [];
for (let i = 0; i < sorted.length; i++) {
const u = sorted[i];
const fac = Number(u.factor) || 1;
if (rem >= fac) {
const count = Math.floor(rem / fac);
rem %= fac;
parts.push(count + ' ' + u.name);
}
}
if (rem > 0) {
const baseU = sorted.find(u => Number(u.factor) === 1) || { name: 'قطعة' };
parts.push(rem + ' ' + baseU.name);
}
return parts.join(' + ') || '0';
}
function nextId(arr) {
if (!Array.isArray(arr)) return 1;
return arr.reduce((mx, x) => Math.max(mx, Number(x.id) || 0), 0) + 1;
}
function exportJson() { return JSON.stringify(load(), null, 2); }
function importJson(rawStr) {
const parsed = JSON.parse(rawStr);
if (!parsed || !Array.isArray(parsed.items)) throw new Error('ملف نسخة احتياطية غير صالح');
if (parsed._license && parsed._license.devId && parsed._license.key) {
localStorage.setItem('dv_device_id', parsed._license.devId);
localStorage.setItem('dv_license_key', parsed._license.key);
}
state = Object.assign({}, JSON.parse(JSON.stringify(defaultState)), parsed);
migrateAccounts(state);
if (Array.isArray(state.items)) state.items.forEach(normalizeItemUnits);
save();
}
return { load, save, tryAutoRestoreExternal, normalizeItemUnits, validateAndPrepareUnits, findItemAndUnitByBarcode, getStockMap, formatStockInUnits, nextId, exportJson, importJson };
})();