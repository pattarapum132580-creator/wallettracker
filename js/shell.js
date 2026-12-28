/* กระเป๋ารอด — app shell: sheets, toast, settings, routing */
(function () {
  'use strict';
  const K = window.KR, S = () => K.state;
  const $ = id => document.getElementById(id);
  const esc = K.escapeHtml;
  const PAGES = ['month', 'dorm', 'grade', 'goals', 'ledger', 'tools'];
  const THEME_NAMES = { clay: 'คลาสสิก', glass: 'กระจก', lux: 'หรูหรา', game: 'เกม', note: 'สมุดโน้ต' };
  const THEME_ICON = { clay: '🧸', glass: '🫧', lux: '👑', game: '👾', note: '📒' };
  const THEME_COLOR = { clay: '#fff3da', glass: '#141a3a', lux: '#0f0e0c', game: '#101225', note: '#f7f0df' };
  window.KRPages = window.KRPages || {};
  let page = 'month', toastTimer = null, deferredInstall = null;

  function applyTheme() {
    const th = K.THEMES.includes(S().theme) ? S().theme : 'clay';
    document.documentElement.setAttribute('data-theme', th);
    const meta = $('tc'); if (meta) meta.setAttribute('content', THEME_COLOR[th]);
  }
  function toast(msg, actionLabel, actionFn) {
    const el = $('toast'); if (!el) return;
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (actionLabel ? '<button type="button" id="toastAct">' + esc(actionLabel) + '</button>' : '');
    el.classList.add('show');
    clearTimeout(toastTimer);
    if (actionLabel && actionFn) $('toastAct').addEventListener('click', () => { el.classList.remove('show'); actionFn(); });
    toastTimer = setTimeout(() => el.classList.remove('show'), actionLabel ? 5000 : 2600);
  }
  function closeSheet() {
    const sh = $('sh'); if (!sh) return;
    sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; document.body.classList.remove('sheet-open');
    const f = window.__sheetOnClose; window.__sheetOnClose = null; if (f) f();
    setTimeout(() => { if (!sh.classList.contains('open')) sh.innerHTML = ''; }, 300);
  }
  function openSheet(title, bodyHtml, onMount, onClose) {
    window.__sheetOnClose = onClose || null;
    const sh = $('sh');
    sh.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="sheet-grip"></div>' +
      '<div class="sheet-head"><div class="sheet-title">' + esc(title) + '</div><button type="button" class="sheet-close" id="sheetClose" aria-label="ปิด">✕</button></div>' +
      '<div class="sheet-body">' + bodyHtml + '</div></div>';
    sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; document.body.classList.add('sheet-open');
    $('sheetClose').addEventListener('click', closeSheet);
    if (onMount) onMount(sh.querySelector('.sheet-body'));
  }
  function confirmSheet(title, message, yesLabel, onYes, danger) {
    openSheet(title, '<p style="font-size:13.5px;line-height:1.6;color:var(--ink2)">' + message + '</p>' +
      '<div class="sheet-actions"><button type="button" class="btn" id="cfNo">ยกเลิก</button><button type="button" class="btn ' + (danger ? 'danger' : 'primary') + '" id="cfYes">' + esc(yesLabel || 'ยืนยัน') + '</button></div>',
      body => {
        body.querySelector('#cfNo').addEventListener('click', closeSheet);
        body.querySelector('#cfYes').addEventListener('click', () => { closeSheet(); onYes(); });
      });
  }
  window.KRUI = { $, toast, openSheet, closeSheet, confirmSheet, get page() { return page; }, render: o => render(o), applyTheme, go: p => go(p), openTool: id => openToolSheet(id), refreshToolSummaries: () => refreshToolSummaries(), heroArt: (k, c) => heroArt(k, c), strip: (ids, o) => stripHtml(ids, o) };

  /* ---------- original clay mascot / scenes / tool strips ---------- */
  function mascotSvg() { return window.KRMascot ? KRMascot.svg(S().profile, { cls: 'mascot' }) : ''; }
  function heroArt(key, cls) {
    const scene = window.KRScenes ? KRScenes.svg(key) : '';
    const m = window.KRMascot ? KRMascot.svg(S().profile, { cls: 'mascot' }) : '';
    return '<div class="hero-art' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><div class="hero-scene">' + scene + '</div><div class="hero-mascot">' + m + '</div></div>';
  }
  function stripHtml(ids, opts) {
    opts = opts || {};
    const items = ids.map(id => {
      const t = KRTools.LIST.find(x => x.id === id); if (!t) return '';
      return '<button type="button" class="strip-tool" data-strip-tool="' + t.id + '"><span class="strip-ico">' + t.icon + '</span><span class="strip-name">' + esc(t.name) + '</span><span class="strip-sub" data-sum="' + t.id + '">' + esc(KRTools.summary(t.id)) + '</span></button>';
    }).join('');
    return '<div class="card plain tool-strip-card"><div class="card-title"><span>' + (opts.title || 'เครื่องมือช่วยคิด') + '</span>' + (opts.all ? '<button type="button" class="link-btn" data-goto="tools">ดูทั้งหมด ›</button>' : '') + '</div><div class="tool-strip">' + items + '</div></div>';
  }
  function refreshToolSummaries() {
    document.querySelectorAll('[data-sum]').forEach(el => { el.textContent = KRTools.summary(el.dataset.sum); });
  }
  function openToolSheet(id) {
    const tool = KRTools.LIST.find(t => t.id === id); if (!tool) return;
    openSheet(tool.icon + ' ' + tool.name, '<div id="toolBody"><div class="empty">กำลังโหลด...</div></div>', body => {
      KRTools.open(id, body.querySelector('#toolBody'));
    }, () => { refreshToolSummaries(); });
  }
  function openWardrobe() {
    const prof = () => S().profile;
    openSheet('แต่งตัวมาสคอต',
      '<div class="wardrobe"><div class="wardrobe-stage" id="wdStage"></div>' +
      '<div class="field-label center">เลือกตัวละคร</div>' +
      '<div class="seg" id="wdGender"><button type="button" data-gender="girl">ผู้หญิง</button><button type="button" data-gender="boy">ผู้ชาย</button></div>' +
      '<div class="field-label mt12">ชุด (9 แบบ)</div><div class="outfit-grid" id="wdOutfits">' + KRMascot.OUTFITS.map(o => '<button type="button" class="outfit-opt" data-outfit="' + o.id + '"><span class="outfit-swatch sw-o-' + o.id + '"></span>' + o.name + '</button>').join('') + '</div>' +
      '<div class="field-label mt12">ทรงผม</div><div class="hair-grid" id="wdHairs"></div>' +
      '<div class="about-note">มาสคอตเป็นการ์ดประจำตัวในเครื่องนี้เท่านั้น — เปลี่ยนชุด/ทรงผมได้ตลอด</div></div>',
      body => {
        const paint = () => {
          const pr = prof();
          body.querySelector('#wdStage').innerHTML = KRMascot.svg(pr, { cls: 'mascot-lg' });
          body.querySelectorAll('[data-gender]').forEach(b => b.classList.toggle('on', b.dataset.gender === pr.gender));
          body.querySelectorAll('[data-outfit]').forEach(b => b.classList.toggle('on', b.dataset.outfit === pr.outfit));
          const hairs = body.querySelector('#wdHairs');
          hairs.innerHTML = KRMascot.HAIRS[pr.gender].map(([id, name]) => '<button type="button" class="hair-opt ' + (id === pr.hair ? 'on' : '') + '" data-hair="' + id + '">' + name + '</button>').join('');
          hairs.querySelectorAll('[data-hair]').forEach(b => b.addEventListener('click', () => { S().profile.hair = b.dataset.hair; K.save(); paint(); render({ keepScroll: true }); }));
        };
        body.querySelectorAll('[data-gender]').forEach(b => b.addEventListener('click', () => {
          const g = b.dataset.gender; if (prof().gender === g) return;
          S().profile.gender = g; S().profile.hair = KRMascot.HAIRS[g][0][0]; K.save(); paint(); render({ keepScroll: true });
        }));
        body.querySelectorAll('[data-outfit]').forEach(b => b.addEventListener('click', () => { S().profile.outfit = b.dataset.outfit; K.save(); paint(); render({ keepScroll: true }); }));
        paint();
      });
  }
  function openThemeSheet() {
    openSheet('ธีมหน้าตา',
      '<div class="theme-grid" style="margin-top:2px">' + K.THEMES.map(t => '<button type="button" class="theme-opt ' + (S().theme === t ? 'on' : '') + '" data-theme-pick="' + t + '"><span class="theme-swatch sw-' + t + '">' + THEME_ICON[t] + '</span>' + THEME_NAMES[t] + '</button>').join('') + '</div>' +
      '<div class="about-note">เลือกได้ 5 แบบ: คลาสสิกดินปั้น, กระจก, หรูหรา, เกม, สมุดโน้ต — เปลี่ยนได้ตลอดเวลา</div>',
      body => {
        body.querySelectorAll('[data-theme-pick]').forEach(btn => btn.addEventListener('click', () => {
          S().theme = btn.dataset.themePick; K.save(); applyTheme();
          body.querySelectorAll('[data-theme-pick]').forEach(b => b.classList.toggle('on', b === btn));
          render({ keepScroll: true }); toast('เปลี่ยนธีมเป็น ' + THEME_NAMES[S().theme] + ' แล้ว');
        }));
      });
  }

  /* ---------- settings ---------- */
  function downloadBackup() {
    const blob = new Blob([JSON.stringify(K.exportObj(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'krapao-rod-backup-' + K.todayISO() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('ดาวน์โหลดไฟล์สำรองแล้ว ✓');
  }
  async function copyBackup() {
    const text = K.encodeText();
    try { await navigator.clipboard.writeText(text); toast('คัดลอกข้อความสำรองแล้ว ✓'); return; } catch (e) { /* fallback */ }
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove();
      toast(ok ? 'คัดลอกข้อความสำรองแล้ว ✓' : 'คัดลอกไม่สำเร็จ — ใช้ดาวน์โหลดไฟล์แทน');
    } catch (e) { toast('คัดลอกไม่สำเร็จ — ใช้ดาวน์โหลดไฟล์แทน'); }
  }
  function processImportText(text) {
    let parsed;
    try { parsed = K.decodeBackup(text); } catch (e) { toast('อ่านไฟล์ไม่ได้ — ไม่ใช่ไฟล์สำรองที่รองรับ'); return; }
    if (parsed.kind === 'krapao') {
      confirmSheet('นำเข้าข้อมูลสำรอง', 'ไฟล์นี้มี ' + parsed.state.tx.length + ' รายการ และ ' + parsed.state.goals.length + ' เป้าหมาย<br><b>จะแทนที่ข้อมูลปัจจุบันทั้งหมด</b> (รวมธีมและการตั้งค่า) ดำเนินการต่อไหม?', 'นำเข้าและแทนที่', () => {
        K.importMerge(parsed); applyTheme(); if (window.KRUI) KRUI.closeSheet(); toast('นำเข้าข้อมูลสำรองแล้ว ✓'); render();
      }, false);
    } else {
      confirmSheet('นำเข้าจากกระเป๋าเงินเดิม', 'พบรายการ ' + parsed.tx.length + ' รายการ และเป้าหมาย ' + parsed.goals.length + ' รายการ<br>จะ<b>รวม</b>เข้ากับข้อมูลปัจจุบัน (ไม่ทับของเดิม) ดำเนินการต่อไหม?', 'นำเข้า', () => {
        const r = K.importMerge(parsed); toast('นำเข้าแล้ว ' + r.count + ' รายการ' + (r.goals ? ' และ ' + r.goals + ' เป้าหมาย' : '')); render();
      }, false);
    }
  }
  function openImportSheet() {
    openSheet('นำเข้าข้อมูลสำรอง',
      '<div class="about-note" style="margin-top:0">รองรับไฟล์สำรองของกระเป๋ารอด, ข้อความที่ขึ้นต้นด้วย KRAPAO1: และไฟล์สำรองจากแอปกระเป๋าเงินเดิม (ที่มีรายการ transactions)</div>' +
      '<button type="button" class="btn block ghost mt12" id="impPick">📁 เลือกไฟล์สำรอง</button>' +
      '<label class="field mt12"><span>หรือวางข้อความสำรองตรงนี้</span><textarea class="input" id="impText" rows="4" placeholder="KRAPAO1:..."></textarea></label>' +
      '<button type="button" class="btn primary block" id="impGo">นำเข้าข้อมูล</button>',
      body => {
        body.querySelector('#impPick').addEventListener('click', () => $('fileImport').click());
        body.querySelector('#impGo').addEventListener('click', () => processImportText(body.querySelector('#impText').value));
      });
  }
  function openInstallGuide() {
    const steps = /iphone|ipad|ipod/i.test(navigator.userAgent)
      ? ['เปิดเว็บนี้ใน Safari', 'แตะปุ่มแชร์ (□↑) ที่แถบล่าง', 'เลือก “เพิ่มไปที่หน้าจอโฮม”', 'ตั้งชื่อ “กระเป๋ารอด” แล้วกดเพิ่ม']
      : ['เปิดเว็บนี้ใน Chrome', 'แตะเมนู ⋮ มุมขวาบน', 'เลือก “ติดตั้งแอป” หรือ “เพิ่มไปที่หน้าจอหลัก”', 'กดติดตั้ง — ใช้งานออฟไลน์ได้เหมือนแอปจริง'];
    openSheet('ติดตั้งลงหน้าจอมือถือ',
      '<ol class="install-steps">' + steps.map(s => '<li>' + s + '</li>').join('') + '</ol>' +
      (deferredInstall ? '<button type="button" class="btn primary block mt16" id="installNow">ติดตั้งเลย</button>' : '') +
      '<div class="about-note">หลังติดตั้งแล้ว เปิดใช้ได้แม้ไม่มีเน็ต ข้อมูลการเงินทั้งหมดเก็บอยู่ในเครื่องนี้เท่านั้น</div>',
      body => { const b = body.querySelector('#installNow'); if (b) b.addEventListener('click', async () => { closeSheet(); deferredInstall.prompt(); try { await deferredInstall.userChoice; } catch (e) { } deferredInstall = null; }); });
  }
  function openSettings() {
    const s = S();
    openSheet('ตั้งค่า',
      '<div class="field-label">ธีมหน้าตา</div>' +
      '<div class="theme-grid">' + K.THEMES.map(t => '<button type="button" class="theme-opt ' + (s.theme === t ? 'on' : '') + '" data-theme-pick="' + t + '"><span class="theme-swatch sw-' + t + '">' + THEME_ICON[t] + '</span>' + THEME_NAMES[t] + '</button>').join('') + '</div>' +
      '<div class="card-title" style="margin-top:16px">ข้อมูลเงิน <small>ใช้คำนวณหน้าเดือนนี้</small></div>' +
      '<label class="field"><span>ชื่อที่อยากให้เรียก (ไม่บังคับ)</span><input class="input" maxlength="40" id="setName" placeholder="เช่น มะปราง" value="' + esc(s.name) + '"></label>' +
      '<label class="field"><span>เงินตั้งต้น / ยอดในบัญชีตอนเริ่มใช้ (฿)</span><input class="input" type="number" inputmode="decimal" min="0" step="100" id="setStart" value="' + esc(s.startingBalance) + '"></label>' +
      '<div class="two-col"><label class="field"><span>วันเงินเข้าถัดไป</span><input class="input" type="date" id="setNextDate" value="' + esc(s.nextIncomeDate) + '"></label>' +
      '<label class="field"><span>เงินที่จะเข้า (฿)</span><input class="input" type="number" inputmode="decimal" min="0" step="100" id="setNextAmt" value="' + esc(s.nextIncomeAmount) + '"></label></div>' +
      '<button type="button" class="btn primary block" id="setMoneySave">บันทึกการตั้งค่า</button>' +
      '<div class="card-title" style="margin-top:18px">สำรองข้อมูล <small>ข้อมูลอยู่ในเครื่องเท่านั้น</small></div>' +
      '<button type="button" class="settings-link" id="btnBackupFile"><i>⬇️</i><span>ดาวน์โหลดไฟล์สำรอง<small>ไฟล์ JSON เก็บไว้กันข้อมูลหาย</small></span><span class="arrow">›</span></button>' +
      '<button type="button" class="settings-link" id="btnBackupCopy"><i>📋</i><span>คัดลอกข้อความสำรอง<small>สำหรับเก็บในโน้ต/แชทตัวเอง</small></span><span class="arrow">›</span></button>' +
      '<button type="button" class="settings-link" id="btnImport"><i>📥</i><span>นำเข้าข้อมูล<small>ไฟล์สำรองหรือจากกระเป๋าเงินเดิม</small></span><span class="arrow">›</span></button>' +
      '<button type="button" class="settings-link" id="btnLegacyLocal"><i>👛</i><span>นำเข้าจากกระเป๋าเงินเดิมในเครื่องนี้<small>อ่านข้อมูลเดิมในเบราว์เซอร์นี้ — ไม่ลบข้อมูลเดิม</small></span><span class="arrow">›</span></button>' +
      '<div class="card-title" style="margin-top:18px">แอป</div>' +
      '<button type="button" class="settings-link" id="btnInstall"><i>📲</i><span>ติดตั้งลงหน้าจอมือถือ<small>เปิดใช้แบบออฟไลน์ได้</small></span><span class="arrow">›</span></button>' +
      '<button type="button" class="settings-link" id="btnClear" style="color:var(--red)"><i>🗑️</i><span>ล้างข้อมูลทั้งหมด<small>ลบรายการ เป้าหมาย และการตั้งค่าในเครื่องนี้</small></span><span class="arrow">›</span></button>' +
      '<div class="about-note">กระเป๋ารอดเวอร์ชัน 2.0 — ทำงานในเครื่องล้วน ไม่มีบัญชีผู้ใช้ ไม่ส่งข้อมูลออกไปที่ใด ตัวเลขในหน้าเครื่องมือเป็นการประมาณการเท่านั้น</div>',
      body => {
        body.querySelectorAll('[data-theme-pick]').forEach(btn => btn.addEventListener('click', () => {
          S().theme = btn.dataset.themePick; K.save(); applyTheme();
          body.querySelectorAll('[data-theme-pick]').forEach(b => b.classList.toggle('on', b === btn));
          render(); toast('เปลี่ยนธีมเป็น ' + THEME_NAMES[S().theme] + ' แล้ว');
        }));
        body.querySelector('#setMoneySave').addEventListener('click', () => {
          const s2 = S();
          s2.name = body.querySelector('#setName').value.trim().slice(0, 40);
          s2.startingBalance = K.round2(K.parseNum(body.querySelector('#setStart').value));
          s2.nextIncomeAmount = Math.max(0, K.round2(K.parseNum(body.querySelector('#setNextAmt').value)));
          const nd = body.querySelector('#setNextDate').value;
          if (/^\d{4}-\d{2}-\d{2}$/.test(nd)) s2.nextIncomeDate = nd;
          K.save(); closeSheet(); render(); toast('บันทึกการตั้งค่าแล้ว ✓');
        });
        body.querySelector('#btnBackupFile').addEventListener('click', downloadBackup);
        body.querySelector('#btnBackupCopy').addEventListener('click', copyBackup);
        body.querySelector('#btnImport').addEventListener('click', openImportSheet);
        body.querySelector('#btnLegacyLocal').addEventListener('click', async () => {
          const d = await K.readLegacyBrowserData();
          if (!d) { toast('ไม่พบข้อมูลกระเป๋าเงินเดิมในเครื่องนี้'); return; }
          confirmSheet('นำเข้าข้อมูลกระเป๋าเงินเดิมในเครื่อง', 'พบรายการ ' + d.tx.length + ' รายการ และเป้าหมาย ' + d.goals.length + ' รายการ<br>จะ<b>รวม</b>เข้ากับข้อมูลปัจจุบัน และ<b>ไม่ลบ</b>ข้อมูลเดิมในเครื่อง ดำเนินการต่อไหม?', 'นำเข้า', () => {
            const r = K.importMerge(d); window.__legacyFound = null;
            toast('นำเข้าแล้ว ' + r.count + ' รายการ' + (r.goals ? ' และ ' + r.goals + ' เป้าหมาย' : '')); render();
          }, false);
        });
        body.querySelector('#btnInstall').addEventListener('click', openInstallGuide);
        body.querySelector('#btnClear').addEventListener('click', () => {
          confirmSheet('ล้างข้อมูลทั้งหมด', 'รายการรับจ่าย เป้าหมาย เครื่องมือ และการตั้งค่าทั้งหมดในเครื่องนี้จะถูกลบถาวร<br>แนะนำให้<b>ดาวน์โหลดไฟล์สำรอง</b>ก่อนล้าง', 'ล้างข้อมูลทั้งหมด', () => {
            K.clearAll(); applyTheme(); render(); toast('ล้างข้อมูลทั้งหมดแล้ว');
          }, true);
        });
      });
  }

  /* ---------- topbar & nav ---------- */
  function topbarHtml() {
    const s = S();
    const sub = s.name ? 'สวัสดี ' + esc(s.name) + ' 👋' : 'วางแผนเงินให้รอดทั้งเดือน';
    const ico = n => window.KRMascot ? KRMascot.icon(n) : '';
    return '<div class="topbar"><div class="brand"><div class="brand-logo">' + ico('purse') + '</div><div><div class="brand-name">กระเป๋ารอด</div><div class="brand-sub">' + sub + '</div></div></div>' +
      '<div class="top-actions">' +
      '<button type="button" class="icon-btn clay-btn" id="btnWardrobe" aria-label="แต่งตัวมาสคอต" title="แต่งตัวมาสคอต">' + ico('hanger') + '</button>' +
      '<button type="button" class="icon-btn clay-btn" id="btnTheme" aria-label="เปลี่ยนธีม" title="เปลี่ยนธีม">' + ico('palette') + '</button>' +
      '<button type="button" class="icon-btn clay-btn" id="btnSettings" aria-label="ตั้งค่า" title="ตั้งค่า">' + ico('gear') + '</button></div></div>';
  }
  function renderTabs() {
    const tabs = [
      { id: 'month', icon: 'purse', label: 'เดือนนี้' }, { id: 'dorm', icon: 'house', label: 'ค่าหอ' },
      { id: 'grade', icon: 'grade', label: 'เกรด' }, { id: 'goals', icon: 'goal', label: 'อยากได้' }
    ];
    $('tabs').innerHTML = tabs.map(t => '<button type="button" class="tab ' + (page === t.id ? 'active' : '') + '" data-tab="' + t.id + '" aria-label="' + t.label + '"><i>' + (window.KRMascot ? KRMascot.icon(t.icon) : '') + '</i><span>' + t.label + '</span></button>').join('');
  }
  function render(opts) {
    const pg = $('pg'); if (!pg) return;
    document.body.setAttribute('data-page', page);
    const fn = KRPages[page] || KRPages.month;
    pg.innerHTML = topbarHtml() + fn();
    const wb = $('btnWardrobe'); if (wb) wb.addEventListener('click', openWardrobe);
    const tb = $('btnTheme'); if (tb) tb.addEventListener('click', openThemeSheet);
    const setBtn = $('btnSettings'); if (setBtn) setBtn.addEventListener('click', openSettings);
    pg.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => go(b.dataset.goto)));
    pg.querySelectorAll('[data-strip-tool]').forEach(b => b.addEventListener('click', () => openToolSheet(b.dataset.stripTool)));
    renderTabs();
    if (window.KRPages && KRPages['on' + page]) KRPages['on' + page](pg);
    if (!opts || !opts.keepScroll) window.scrollTo(0, 0);
  }
  function go(p) {
    if (!PAGES.includes(p)) p = 'month';
    if (location.hash !== '#' + p) history.replaceState(null, '', '#' + p);
    page = p; render();
  }
  function init() {
    applyTheme();
    const h = (location.hash || '').replace('#', '');
    if (PAGES.includes(h)) page = h;
    $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
    $('fab').addEventListener('click', () => { if (window.KRPages && KRPages.openTxSheet) KRPages.openTxSheet({}); });
    $('sh').addEventListener('click', e => { if (e.target === $('sh')) closeSheet(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
    $('fileImport').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      try { processImportText(await f.text()); } catch (err) { toast('อ่านไฟล์ไม่สำเร็จ'); }
    });
    window.addEventListener('hashchange', () => { const p = (location.hash || '').replace('#', ''); if (PAGES.includes(p) && p !== page) { page = p; render(); } });
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
    render();
    // Offer (never force) import of old wallet-tracker data in this browser. Old data is left untouched.
    (async () => {
      try {
        if (S().tx.length > 0) return;
        if (sessionStorage.getItem('krapao-legacy-dismissed') === '1') return;
        const data = await K.readLegacyBrowserData();
        if (data && !S().tx.length && !window.__legacyFound) { window.__legacyFound = data; if (page === 'month') render(); }
      } catch (e) { }
    })();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { }));
    }
  }
  window.KRUI.mascot = mascotSvg;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
