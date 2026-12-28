/* กระเป๋ารอด — local data store (no network, no accounts) */
(function () {
  'use strict';
  const KEY = 'krapao-rod-v1';
  const THEMES = ['clay', 'glass', 'lux', 'game', 'note'];
  const CATS = {
    expense: [
      { name: 'ข้าว/น้ำ', icon: '🍜' }, { name: 'เดินทาง', icon: '🚌' }, { name: 'ของใช้', icon: '🧴' },
      { name: 'ช้อปปิ้ง', icon: '🛍️' }, { name: 'บันเทิง', icon: '🎮' }, { name: 'ค่าหอ', icon: '🏠' },
      { name: 'ค่าไฟ/น้ำ', icon: '💡' }, { name: 'เน็ต/มือถือ', icon: '📶' }, { name: 'ผ่อน/หนี้', icon: '💳' },
      { name: 'สุขภาพ', icon: '💊' }, { name: 'การเรียน', icon: '📚' }, { name: 'กาแฟ', icon: '☕' },
      { name: 'ของหวาน', icon: '🧁' }, { name: 'สัตว์เลี้ยง', icon: '🐶' }, { name: 'ของขวัญ', icon: '🎁' },
      { name: 'อื่นๆ', icon: '📦' }
    ],
    income: [
      { name: 'เงินจากบ้าน', icon: '💰' }, { name: 'เงินเดือน', icon: '💼' }, { name: 'งานพิเศษ', icon: '🛵' },
      { name: 'ทุน/กยศ', icon: '🎓' }, { name: 'ขายของ', icon: '🏷️' }, { name: 'เงินคืน', icon: '↩️' },
      { name: 'ดอกเบี้ย/ปันผล', icon: '📈' }, { name: 'อื่นๆ', icon: '✨' }
    ]
  };
  const GOAL_EMOJI = ['🎧', '📱', '💻', '👟', '🎒', '🚲', '✈️', '🎮', '📷', '🛏️', '🎸', '💍', '🍿', '🐱', '🎁', '📚'];

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function isoDate(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayISO() { return isoDate(new Date()); }
  function parseISO(s) { const p = String(s || '').split('-').map(Number); return new Date(p[0] || 2000, (p[1] || 1) - 1, p[2] || 1); }
  function parseNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    const n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function fmt(n) {
    const v = round2(n);
    return v.toLocaleString('th-TH', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
  }
  function fmtShort(n) {
    n = Number(n) || 0; const a = Math.abs(n);
    if (a >= 1000000) return (n / 1000000).toFixed(a >= 10000000 ? 0 : 1) + 'ล.';
    if (a >= 100000) return (n / 1000).toFixed(0) + 'k';
    return fmt(n);
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function daysUntil(dateStr) {
    const t = parseISO(dateStr); const now = parseISO(todayISO());
    return Math.round((t - now) / 86400000);
  }
  function addDays(dateStr, n) { const d = parseISO(dateStr); d.setDate(d.getDate() + n); return isoDate(d); }
  function addMonths(dateStr, n) { const d = parseISO(dateStr); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return isoDate(d); }
  const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const TH_MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  function thDate(dateStr, short) {
    const d = parseISO(dateStr);
    return (short ? TH_MONTHS : TH_MONTHS_FULL)[d.getMonth()] + ' ' + (d.getFullYear() + 543);
  }
  function thDateShort(dateStr) { const d = parseISO(dateStr); return d.getDate() + ' ' + TH_MONTHS[d.getMonth()]; }

  function defaultTools() {
    return {
      dorm: {
        active: 'a',
        a: { name: 'ห้อง A', rent: 4500, elec: 350, water: 120, net: 250, common: 0, people: 1 },
        b: { name: 'ห้อง B', rent: 5200, elec: 250, water: 120, net: 0, common: 100, people: 1 }
      },
      gpa: {
        target: 3.2,
        subjects: [
          { id: uid(), name: 'วิชาเอก', cr: 3, grade: 'A' },
          { id: uid(), name: 'วิชาทั่วไป', cr: 3, grade: 'B+' },
          { id: uid(), name: 'วิชาเลือก', cr: 2, grade: 'B' }
        ]
      },
      debt: { principal: 12000, rate: 0, months: 12 },
      tax: { salary: 18000, otHours: 0, otRate: 100, other: 0 }
    };
  }
  function defaultState() {
    return {
      version: 1, theme: 'clay', startingBalance: 0, nextIncomeDate: addDays(todayISO(), 14),
      nextIncomeAmount: 0, dailyBudget: null, savingPerMonth: 0, name: '',
      tx: [], goals: [], tools: defaultTools(), createdAt: Date.now()
    };
  }
  function normalizeToolNum(o, d) {
    o = o && typeof o === 'object' ? o : {};
    const out = {};
    for (const k of Object.keys(d)) {
      if (k === 'subjects') out[k] = Array.isArray(o[k]) ? o[k].filter(s => s && typeof s === 'object').map(s => ({ id: String(s.id || uid()), name: String(s.name || 'วิชา'), cr: Math.min(12, Math.max(0, parseNum(s.cr))), grade: String(s.grade || 'A') })) : d[k];
      else if (typeof d[k] === 'object' && d[k] !== null) out[k] = Object.assign({}, d[k], o[k] || {});
      else if (typeof d[k] === 'number') out[k] = parseNum(o[k] != null ? o[k] : d[k]);
      else out[k] = o[k] != null ? o[k] : d[k];
    }
    return out;
  }
  function normalize(raw) {
    const d = defaultState();
    if (!raw || typeof raw !== 'object') return d;
    const s = Object.assign(d, raw);
    s.version = 1;
    s.theme = THEMES.includes(raw.theme) ? raw.theme : 'clay';
    s.name = String(raw.name || '').slice(0, 40);
    s.startingBalance = round2(parseNum(raw.startingBalance));
    s.nextIncomeAmount = Math.max(0, round2(parseNum(raw.nextIncomeAmount)));
    s.nextIncomeDate = /^\d{4}-\d{2}-\d{2}$/.test(raw.nextIncomeDate || '') ? raw.nextIncomeDate : d.nextIncomeDate;
    s.dailyBudget = raw.dailyBudget === null || raw.dailyBudget === undefined || raw.dailyBudget === '' ? null : Math.max(0, round2(parseNum(raw.dailyBudget)));
    s.savingPerMonth = Math.max(0, round2(parseNum(raw.savingPerMonth)));
    s.tx = (Array.isArray(raw.tx) ? raw.tx : []).filter(t => t && typeof t === 'object').map(t => ({
      id: String(t.id || uid()), type: t.type === 'income' ? 'income' : 'expense',
      amount: Math.max(0, round2(parseNum(t.amount))), cat: String(t.cat || (t.type === 'income' ? 'อื่นๆ' : 'อื่นๆ')),
      icon: String(t.icon || '📦'), note: String(t.note || '').slice(0, 120),
      date: /^\d{4}-\d{2}-\d{2}$/.test(t.date || '') ? t.date : todayISO(), createdAt: Number(t.createdAt) || Date.now()
    })).filter(t => t.amount > 0);
    s.goals = (Array.isArray(raw.goals) ? raw.goals : []).filter(g => g && typeof g === 'object').map(g => ({
      id: String(g.id || uid()), name: String(g.name || 'เป้าหมาย').slice(0, 60),
      emoji: String(g.emoji || '🎁').slice(0, 8), price: Math.max(0, round2(parseNum(g.price))),
      saved: Math.max(0, round2(parseNum(g.saved))), monthly: g.monthly === null || g.monthly === undefined || g.monthly === '' ? null : Math.max(0, round2(parseNum(g.monthly))),
      note: String(g.note || '').slice(0, 80), createdAt: Number(g.createdAt) || Date.now(), doneAt: Number(g.doneAt) || null
    }));
    const dt = defaultTools();
    const t = raw.tools && typeof raw.tools === 'object' ? raw.tools : {};
    s.tools = {
      dorm: Object.assign(dt.dorm, { active: t.dorm && t.dorm.active === 'b' ? 'b' : 'a' }, { a: Object.assign({}, dt.dorm.a, (t.dorm && t.dorm.a) || {}), b: Object.assign({}, dt.dorm.b, (t.dorm && t.dorm.b) || {}) }),
      gpa: normalizeToolNum(t.gpa, dt.gpa), debt: normalizeToolNum(t.debt, dt.debt), tax: normalizeToolNum(t.tax, dt.tax)
    };
    for (const r of ['a', 'b']) {
      const room = s.tools.dorm[r];
      room.name = String(room.name || (r === 'a' ? 'ห้อง A' : 'ห้อง B')).slice(0, 30);
      for (const k of ['rent', 'elec', 'water', 'net', 'common']) room[k] = Math.max(0, parseNum(room[k]));
      room.people = Math.min(10, Math.max(1, Math.round(parseNum(room.people)) || 1));
    }
    return s;
  }

  let state;
  try { state = normalize(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { state = defaultState(); }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { if (window.KR && KR.toast) KR.toast('บันทึกไม่สำเร็จ: พื้นที่เก็บข้อมูลเต็ม'); return false; }
  }
  function replaceState(raw) { state = normalize(raw); save(); return state; }

  /* ---- backup ---- */
  const PREFIX = 'KRAPAO1:';
  function exportObj() { return { app: 'krapao-rod', version: 1, exportedAt: new Date().toISOString(), state: state }; }
  function encodeText() {
    const json = JSON.stringify(exportObj());
    const bytes = new TextEncoder().encode(json); let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return PREFIX + btoa(bin);
  }
  /* ---- legacy wallet-tracker data (read-only conversion; never deletes old data) ---- */
  const LEGACY_CAT = { 'อาหาร': 'ข้าว/น้ำ', 'เดินทาง': 'เดินทาง', 'ของใช้': 'ของใช้', 'ช้อปปิ้ง': 'ช้อปปิ้ง', 'บันเทิง': 'บันเทิง', 'การเรียน': 'การเรียน', 'หอพัก': 'ค่าหอ', 'อื่นๆ': 'อื่นๆ', 'เงินจากบ้าน': 'เงินจากบ้าน', 'รายได้พิเศษ': 'งานพิเศษ' };
  function legacyToParsed(src) {
    if (Array.isArray(src)) src = { transactions: src };
    if (!src || typeof src !== 'object' || (!Array.isArray(src.transactions) && !Array.isArray(src.wishlist))) return null;
    const allCats = CATS.expense.concat(CATS.income);
    const mapCat = (raw) => {
      const name = LEGACY_CAT[raw] || raw || 'อื่นๆ';
      const hit = allCats.find(c => c.name === name);
      return hit ? hit : { name, icon: '📦' };
    };
    const tx = (Array.isArray(src.transactions) ? src.transactions : []).filter(t => t && typeof t === 'object').map(t => {
      const mapped = mapCat(String(t.category || t.cat || ''));
      return {
        id: String(t.id || uid()), type: t.type === 'income' ? 'income' : 'expense',
        amount: Math.max(0, round2(parseNum(t.amount))), cat: mapped.name, icon: mapped.icon,
        note: String(t.note || '').slice(0, 120),
        date: /^\d{4}-\d{2}-\d{2}$/.test(t.date || '') ? t.date : todayISO(), createdAt: Number(t.createdAt) || Date.now()
      };
    }).filter(t => t.amount > 0);
    const goals = (Array.isArray(src.wishlist) ? src.wishlist : []).filter(w => w && typeof w === 'object').map(w => ({
      id: String(w.id || uid()), name: String(w.name || 'เป้าหมาย').slice(0, 60), emoji: '🎁',
      price: Math.max(0, round2(parseNum(w.price))), saved: 0, monthly: null, note: '', createdAt: Number(w.createdAt) || Date.now(), doneAt: null
    }));
    if (!tx.length && !goals.length) return null;
    return { kind: 'legacy', tx, goals };
  }
  function decodeBackup(text) {
    text = String(text || '').trim();
    if (!text) throw new Error('empty');
    let json = text;
    if (text.startsWith(PREFIX)) {
      const bin = atob(text.slice(PREFIX.length).replace(/\s+/g, ''));
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      json = new TextDecoder().decode(bytes);
    }
    const obj = JSON.parse(json);
    if (obj && obj.app === 'krapao-rod' && obj.state) return { kind: 'krapao', state: normalize(obj.state) };
    // legacy wallet-tracker backup ({transactions, wishlist, ...}), old IndexedDB snapshot, or array of transactions
    const parsed = legacyToParsed(obj);
    if (parsed) return parsed;
    throw new Error('unknown-format');
  }
  /* Read old wallet-tracker data that lives in THIS browser (IndexedDB wallet-state-db-v2 / localStorage mirror).
     Strictly read-only: never writes, deletes, or migrates the old database or its keys. */
  function readLegacyBrowserData() {
    return new Promise(resolve => {
      let settled = false;
      const done = data => { if (!settled) { settled = true; resolve(data || null); } };
      const timer = setTimeout(() => done(null), 2500);
      const finish = data => { clearTimeout(timer); done(data); };
      const fromLocal = () => {
        try {
          const v4 = JSON.parse(localStorage.getItem('wallet-state-backup-v4') || 'null');
          if (v4) {
            const snap = v4 && v4.wallet && typeof v4.wallet === 'object' ? v4.wallet : v4;
            const p = legacyToParsed(snap); if (p) return p;
          }
        } catch (e) { }
        try {
          const txRaw = JSON.parse(localStorage.getItem('wallet-transactions') || 'null');
          const wlRaw = JSON.parse(localStorage.getItem('wallet-wishlist-v1') || 'null');
          const p = legacyToParsed({ transactions: Array.isArray(txRaw) ? txRaw : [], wishlist: Array.isArray(wlRaw) ? wlRaw : [] });
          if (p) return p;
        } catch (e) { }
        return null;
      };
      try {
        if (!window.indexedDB) { finish(fromLocal()); return; }
        const openExisting = () => {
          let req;
          try { req = indexedDB.open('wallet-state-db-v2'); } catch (e) { finish(fromLocal()); return; }
          let created = false;
          req.onupgradeneeded = () => { created = true; try { req.transaction.abort(); } catch (e) { } };
          req.onerror = () => finish(fromLocal());
          req.onblocked = () => finish(fromLocal());
          req.onsuccess = () => {
            const db = req.result;
            try {
              if (created || !db.objectStoreNames.contains('state')) { db.close(); finish(fromLocal()); return; }
              const tx = db.transaction('state', 'readonly');
              const get = tx.objectStore('state').get('latest');
              tx.oncomplete = () => {
                const snap = get.result; try { db.close(); } catch (e) { }
                const p = snap && (snap.walletWriteId || Array.isArray(snap.transactions)) ? legacyToParsed(snap) : null;
                finish(p || fromLocal());
              };
              tx.onerror = tx.onabort = () => { try { db.close(); } catch (e) { } finish(fromLocal()); };
            } catch (e) { try { db.close(); } catch (e2) { } finish(fromLocal()); }
          };
        };
        if (indexedDB.databases) {
          indexedDB.databases().then(list => {
            const has = Array.isArray(list) && list.some(d => d && d.name === 'wallet-state-db-v2');
            if (!has) finish(fromLocal()); else openExisting();
          }).catch(openExisting);
        } else openExisting();
      } catch (e) { finish(fromLocal()); }
    });
  }
  function importMerge(parsed) {
    if (parsed.kind === 'krapao') {
      const incoming = parsed.state;
      state = incoming; save(); return { replaced: true, count: incoming.tx.length, goals: incoming.goals.length };
    }
    const hadTx = state.tx.length > 0;
    const seen = new Set(state.tx.map(t => t.id));
    let added = 0, netAdded = 0;
    for (const t of parsed.tx) {
      if (!seen.has(t.id)) { state.tx.push(t); seen.add(t.id); added++; netAdded += (t.type === 'income' ? t.amount : -t.amount); }
    }
    const gseen = new Set(state.goals.map(g => g.name + '|' + g.price));
    let gadded = 0;
    for (const g of parsed.goals) { if (!gseen.has(g.name + '|' + g.price)) { state.goals.push(g); gseen.add(g.name + '|' + g.price); gadded++; } }
    // Legacy data has no opening balance (its visible balance is the net of its transactions).
    // - into an empty ledger: leave startingBalance as-is (default 0) so balance = imported net
    // - into an existing ledger: offset startingBalance so merging history does not change current balance
    if (hadTx && added > 0) state.startingBalance = round2(state.startingBalance - netAdded);
    save(); return { replaced: false, count: added, goals: gadded };
  }
  function clearAll() { state = defaultState(); save(); }

  window.KR = {
    KEY, THEMES, CATS, GOAL_EMOJI, get state() { return state; }, save, replaceState, clearAll,
    uid, todayISO, isoDate, parseISO, parseNum, round2, fmt, fmtShort, escapeHtml, daysUntil, addDays, addMonths,
    thDate, thDateShort, TH_MONTHS, TH_MONTHS_FULL, exportObj, encodeText, decodeBackup, readLegacyBrowserData, importMerge, normalize, defaultState
  };
})();
