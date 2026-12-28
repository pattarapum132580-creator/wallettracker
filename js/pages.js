/* กระเป๋ารอด — month survival page + ledger + add/edit sheet */
(function () {
  'use strict';
  const K = window.KR, S = () => K.state, esc = K.escapeHtml, fmt = K.fmt;
  window.KRPages = window.KRPages || {};
  const $ = id => document.getElementById(id);
  const WD = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

  function totals() {
    let inc = 0, exp = 0;
    for (const t of S().tx) { if (t.type === 'income') inc += t.amount; else exp += t.amount; }
    return { inc, exp, balance: K.round2(S().startingBalance + inc - exp) };
  }
  function computeBudget() {
    const s = S(), t = totals();
    const funds = Math.max(0, t.balance);
    const rawDays = Math.max(0, K.daysUntil(s.nextIncomeDate));
    const daysLeft = Math.max(1, rawDays);
    const auto = Math.floor(funds / daysLeft);
    const daily = s.dailyBudget != null ? s.dailyBudget : auto;
    const isAuto = s.dailyBudget == null;
    const surviveDays = daily > 0 ? funds / daily : daysLeft;
    const surviveInt = funds <= 0 ? 0 : (daily > 0 ? Math.floor(surviveDays + 1e-9) : daysLeft);
    const ok = funds > 0 && (daily <= 0 || surviveDays + 1e-9 >= daysLeft);
    const required = Math.ceil((funds / daysLeft) * 100) / 100;
    const surplus = Math.max(0, funds - daily * daysLeft);
    const shortfall = Math.max(0, daily * daysLeft - funds);
    return { funds, rawDays, daysLeft, auto, daily, isAuto, surviveDays, surviveInt, ok, required, surplus, shortfall, nextAmt: s.nextIncomeAmount || 0 };
  }
  function budgetVerdict(b) {
    const s = S(), today = K.todayISO();
    if (b.funds <= 0) return { cls: 'bad', ico: '🫠', title: 'เงินหมดแล้ว...', desc: 'เริ่มจากจดรายการแรก หรือแก้ไขเงินตั้งต้น/วันเงินเข้าให้ตรงกับความจริงก่อนนะ' };
    if (b.ok && b.daily <= 0) return { cls: 'ok', ico: '🧘', title: 'ไม่ใช้เงินเลย รอดชัวร์!', desc: 'ถ้าไม่ใช้จ่ายจนถึงวันเงินเข้า จะเหลือ ฿' + fmt(b.funds) + ' เต็มจำนวน' };
    if (b.ok) return { cls: 'ok', ico: '🎉', title: 'รอดถึงวันเงินเข้า!', desc: b.rawDays === 0 ? 'ถึงวันเงินเข้าแล้ว! ถ้ายังไม่ได้รับเงิน อย่าลืมกด “แก้ไขเงินตั้งต้น / วันเงินเข้า” เพื่ออัปเดตรอบถัดไป' : 'ใช้วันละ ฿' + fmt(b.daily) + ' ได้อีก ' + b.rawDays + ' วัน จะเหลือ ฿' + fmt(b.surplus) + (b.nextAmt > 0 ? ' แล้วยังมีเงินเข้าอีก ฿' + fmt(b.nextAmt) + ' ตอนนั้น' : '') };
    const runOut = K.addDays(today, b.surviveInt);
    return { cls: 'bad', ico: '😱', title: 'จะหมดก่อนวันเงินเข้า!', desc: 'ถ้าใช้ ฿' + fmt(b.daily) + '/วัน เงินจะหมดประมาณ ' + K.thDateShort(runOut) + ' (อีก ' + b.surviveInt + ' วัน) ต้องรอดอีก ' + (b.daysLeft - b.surviveInt) + ' วัน — ใช้ไม่เกิน ฿' + fmt(Math.floor(b.required)) + '/วันจะรอดพอดี' };
  }
  function monthTips(b) {
    const s = S(), today = K.todayISO(), mk = today.slice(0, 7), tips = [];
    if (b.funds > 0 && !b.ok) {
      tips.push('ลดใช้ต่อวันเหลือ <b>฿' + fmt(Math.max(0, Math.floor(b.required))) + '/วัน</b> จะรอดพอดีถึงวันเงินเข้า');
      tips.push('หรือหารายได้เพิ่มอีก <b>฿' + fmt(Math.ceil(b.shortfall)) + '</b> ก่อนวันเงินเข้า ก็จะกลับมารอด');
    } else if (b.ok && b.surplus > 0 && b.daily > 0) {
      tips.push('สิ้นเดือนนี้จะเหลือ <b>฿' + fmt(b.surplus) + '</b> — แบ่งเข้าช่องทางออมหรือเป้าหมายได้เลย');
    }
    const cats = {};
    for (const t of s.tx) if (t.type === 'expense' && t.date.slice(0, 7) === mk) cats[t.cat] = (cats[t.cat] || 0) + t.amount;
    const top = Object.entries(cats).sort((a, b2) => b2[1] - a[1])[0];
    if (top) tips.push('เดือนนี้จ่ายค่า<b>' + esc(top[0]) + '</b> ไป ฿' + fmt(top[1]) + ' (สูงสุด) — ลดแค่ 20% ก็ประหยัดได้ ฿' + fmt(top[1] * 0.2));
    const todayExp = s.tx.filter(t => t.type === 'expense' && t.date === today).reduce((a, t) => a + t.amount, 0);
    if (b.daily > 0 && todayExp > b.daily) tips.push('วันนี้ใช้ไป <b>฿' + fmt(todayExp) + '</b> เกินงบวันละ ฿' + fmt(b.daily) + ' อยู่ ฿' + fmt(todayExp - b.daily) + ' — วันพรุ่งนี้ลองเบรกหน่อยนะ');
    if (!tips.length) tips.push('เริ่มจดรายรับรายจ่ายวันนี้ เพื่อให้คำแนะนำตรงกับเงินจริงมากขึ้น');
    if (s.tx.length === 0) tips.push('ยังไม่มีรายการเลย — แตะปุ่ม <b>+</b> หรือหมวดด้านบนเพื่อจดรายการแรก');
    if (b.rawDays === 0) tips.push('วันเงินเข้าถึงหรือเลยกำหนดแล้ว — แตะ “แก้ไขเงินตั้งต้น / วันเงินเข้า” เพื่ออัปเดตรอบถัดไป');
    return tips;
  }
  function sparkHtml(b) {
    const today = K.todayISO(), days = [];
    for (let i = 6; i >= 0; i--) {
      const d = K.addDays(today, -i);
      const sum = S().tx.filter(t => t.type === 'expense' && t.date === d).reduce((a, t) => a + t.amount, 0);
      days.push({ d, sum, wd: WD[K.parseISO(d).getDay()], isToday: i === 0 });
    }
    const max = Math.max(b.daily || 0, ...days.map(x => x.sum), 1);
    return days.map(x => '<div class="spark-col ' + (b.daily > 0 && x.sum > b.daily ? 'over' : '') + '" title="' + K.thDateShort(x.d) + ': ฿' + fmt(x.sum) + '"><div class="spark-bar" style="height:' + Math.max(4, Math.round(x.sum / max * 100)) + '%"></div><span>' + (x.isToday ? 'วันนี้' : x.wd) + '</span></div>').join('');
  }
  function moneySheet() {
    const s = S();
    KRUI.openSheet('แก้ไขข้อมูลเงิน',
      '<label class="field"><span>เงินตั้งต้น / ยอดในบัญชีตอนเริ่มใช้ (฿)</span><input class="input" type="number" inputmode="decimal" min="0" step="100" id="mStart" value="' + esc(s.startingBalance) + '"></label>' +
      '<div class="about-note" style="margin:0 0 10px">เงินที่มีตอนนี้ = เงินตั้งต้น + รายรับทั้งหมด − รายจ่ายทั้งหมด</div>' +
      '<div class="two-col"><label class="field"><span>วันเงินเข้าถัดไป</span><input class="input" type="date" id="mDate" value="' + esc(s.nextIncomeDate) + '"></label>' +
      '<label class="field"><span>เงินที่จะเข้า (฿)</span><input class="input" type="number" inputmode="decimal" min="0" step="100" id="mAmt" value="' + esc(s.nextIncomeAmount) + '"></label></div>' +
      '<button type="button" class="btn ghost block" id="mAuto">รีเซ็ตงบต่อวันเป็นอัตโนมัติ (เฉลี่ยเท่ากันทุกวัน)</button>' +
      '<div class="sheet-actions"><button type="button" class="btn" id="mCancel">ยกเลิก</button><button type="button" class="btn primary" id="mSave">บันทึก</button></div>',
      body => {
        body.querySelector('#mCancel').addEventListener('click', KRUI.closeSheet);
        body.querySelector('#mAuto').addEventListener('click', () => { s.dailyBudget = null; K.save(); KRUI.closeSheet(); KRUI.render(); KRUI.toast('ใช้งบต่อวันอัตโนมัติแล้ว'); });
        body.querySelector('#mSave').addEventListener('click', () => {
          s.startingBalance = K.round2(K.parseNum(body.querySelector('#mStart').value));
          s.nextIncomeAmount = Math.max(0, K.round2(K.parseNum(body.querySelector('#mAmt').value)));
          const nd = body.querySelector('#mDate').value;
          if (/^\d{4}-\d{2}-\d{2}$/.test(nd)) s.nextIncomeDate = nd;
          K.save(); KRUI.closeSheet(); KRUI.render(); KRUI.toast('บันทึกแล้ว ✓');
        });
      });
  }
  function paintBudget(root) {
    const b = computeBudget(), v = budgetVerdict(b);
    const q = id => root.querySelector('#' + id);
    if (!q('budgetRange')) return;
    const range = q('budgetRange');
    const max = Math.max(100, Math.ceil(Math.max(b.funds, b.daily * 2, b.daysLeft * 100, 100) / 50) * 50);
    range.max = max; range.value = Math.min(b.daily, max);
    range.style.setProperty('--p', Math.max(0, Math.min(100, (Math.min(b.daily, max) / max) * 100)) + '%');
    q('budgetVal').textContent = '฿' + fmt(b.daily) + (b.isAuto ? ' *' : '');
    q('verdictBox').className = 'verdict ' + v.cls;
    q('verdictBox').innerHTML = '<div class="verdict-ico">' + v.ico + '</div><div><div class="verdict-title">' + v.title + '</div><div class="verdict-desc">' + v.desc + '</div></div>';
    const pct = b.funds <= 0 ? 0 : (b.daily > 0 ? Math.max(4, Math.min(100, (b.funds / (b.daily * b.daysLeft)) * 100)) : 100);
    q('meterFill').className = 'meter-fill ' + (b.ok ? 'ok' : 'bad');
    q('meterFill').style.width = pct + '%';
    q('meterLeft').textContent = b.funds <= 0 ? 'ยังไม่มีเงินเหลือ' : (b.ok ? '✓ ใช้ได้จนถึงวันเงินเข้า' : 'จะหมดประมาณ ' + K.thDateShort(K.addDays(K.todayISO(), b.surviveInt)));
    q('meterRight').textContent = 'วันเงินเข้า ' + K.thDateShort(S().nextIncomeDate) + ' (อีก ' + Math.max(0, b.rawDays) + ' วัน)';
    q('statSurvive').innerHTML = '<b>' + (b.funds <= 0 ? '0' : (b.daily <= 0 ? b.daysLeft + '+' : b.surviveInt)) + '</b><span>วันที่เงินจะใช้ได้</span>';
    const today = K.todayISO();
    const todayExp = S().tx.filter(t => t.type === 'expense' && t.date === today).reduce((a, t) => a + t.amount, 0);
    q('statToday').innerHTML = '<b>฿' + fmt(todayExp) + '</b><span>ใช้ไปวันนี้' + (b.daily > 0 ? ' / ฿' + fmt(b.daily) : '') + '</span>';
    q('statNext').innerHTML = '<b>' + (b.nextAmt > 0 ? '฿' + K.fmtShort(b.nextAmt) : '—') + '</b><span>เงินเข้าอีก ' + Math.max(0, b.rawDays) + ' วัน</span>';
    q('budgetHint').textContent = b.isAuto ? 'อัตโนมัติ: เงิน ÷ วันที่เหลือ (แตะแล้วลากเพื่อลอง)' : 'กำหนดเอง — กดปุ่ม “อัตโนมัติ” เพื่อคืนค่าเฉลี่ย';
    q('tipsBox').innerHTML = monthTips(b).map(t => '<li><span>💡</span><span>' + t + '</span></li>').join('');
    q('sparkBox').innerHTML = sparkHtml(b);
  }
  function legacyBannerHtml() {
    const d = window.__legacyFound; if (!d) return '';
    return '<div class="card plain" style="border:1.5px dashed var(--accent2)">' +
      '<div class="card-title"><span>👛 พบข้อมูลกระเป๋าเงินเดิมในเครื่องนี้</span><small>ยังไม่ถูกลบ</small></div>' +
      '<div class="about-note" style="margin-top:0">มีรายการ ' + d.tx.length + ' รายการ' + (d.goals.length ? ' และเป้าหมาย ' + d.goals.length + ' รายการ' : '') + ' จากกระเป๋าเงินเวอร์ชันก่อน — อยากนำเข้ามาดูในกระเป๋ารอดไหม? ข้อมูลเดิมในเครื่องจะไม่ถูกลบ</div>' +
      '<div class="row mt12"><button type="button" class="btn primary sm" id="legacyImport">นำเข้าข้อมูลเดิม</button><button type="button" class="btn sm ghost" id="legacyDismiss">ไม่นำเข้า</button></div>' +
      '</div>';
  }
  function renderMonth() {
    const t = totals(), mk = K.todayISO().slice(0, 7);
    const mRows = S().tx.filter(x => x.date.slice(0, 7) === mk);
    const mInc = mRows.filter(x => x.type === 'income').reduce((a, x) => a + x.amount, 0);
    const mExp = mRows.filter(x => x.type === 'expense').reduce((a, x) => a + x.amount, 0);
    return legacyBannerHtml() + '<div class="hero card page-hero">' +
      '<div class="hero-top"><div class="grow"><div class="hero-label">เงินที่มีตอนนี้</div><div class="big-num"><span class="cur">฿</span>' + fmt(t.balance) + '</div>' +
      '<div class="big-sub">เงินตั้งต้น + รายรับ − รายจ่าย</div></div>' + KRUI.heroArt('month') + '</div>' +
      '<button type="button" class="hero-edit mt8" id="heroEdit">✏️ แก้ไขเงินตั้งต้น / วันเงินเข้า</button>' +
      '<div id="verdictBox" class="verdict"></div>' +
      '<div class="meter"><div class="meter-fill" id="meterFill" style="width:0%"></div></div>' +
      '<div class="meter-labels"><span id="meterLeft"></span><span id="meterRight"></span></div>' +
      '</div>' +
      '<button type="button" class="card plain strip-link" id="monthLedger" data-goto="ledger"><span class="sl-ico">🧾</span><span class="sl-main"><b>บัญชีรับจ่ายเดือนนี้</b><small>รับ +฿' + fmt(mInc) + ' • จ่าย −฿' + fmt(mExp) + ' • ' + mRows.length + ' รายการ</small></span><span class="sl-arrow">›</span></button>' +
      '<div class="card plain">' +
        '<div class="card-title"><span>งบใช้ต่อวัน <small id="budgetHint" style="display:block"></small></span><button type="button" class="btn sm ghost" id="budgetAuto">อัตโนมัติ</button></div>' +
        '<div class="slider-head"><span class="muted tiny">เลื่อนดูว่าจะรอดไหม</span><span class="slider-val" id="budgetVal">฿0</span></div>' +
        '<input type="range" class="range" id="budgetRange" min="0" max="1000" step="1" value="0" aria-label="งบใช้ต่อวัน">' +
        '<div class="stat-grid"><div class="stat" id="statSurvive"></div><div class="stat" id="statToday"></div><div class="stat" id="statNext"></div></div>' +
      '</div>' +
      '<div class="card plain"><div class="card-title"><span>ใช้ไป 7 วันล่าสุด</span><small>แท่งแดง = เกินงบ/วัน</small></div><div class="spark" id="sparkBox"></div></div>' +
      '<div class="card plain"><div class="card-title"><span>จดรายจ่ายเร็ว</span><button type="button" class="btn sm ghost" id="quickIncome">+ รายรับ</button></div>' +
        '<div class="quick-cats">' + K.CATS.expense.slice(0, 10).map(c => '<button type="button" class="qcat" data-qtype="expense" data-qcat="' + esc(c.name) + '" data-qicon="' + c.icon + '"><i>' + c.icon + '</i>' + esc(c.name) + '</button>').join('') + '</div>' +
      '</div>' +
      '<div class="card plain"><div class="card-title"><span>ทางรอดของเดือนนี้</span><small>💡</small></div><ul class="tips" id="tipsBox"></ul></div>' +
      KRUI.strip(['sinc', 'sterm', 'tquit', 'tfam'], { title: 'เช็กก่อนสิ้นเดือน', all: true });
  }
  function mountMonth(root) {
    paintBudget(root);
    const b = computeBudget();
    const range = root.querySelector('#budgetRange');
    range.addEventListener('input', () => {
      const v = K.parseNum(range.value);
      S().dailyBudget = v; K.save(); paintBudget(root);
    });
    root.querySelector('#budgetAuto').addEventListener('click', () => { S().dailyBudget = null; K.save(); paintBudget(root); KRUI.toast('ใช้งบต่อวันอัตโนมัติแล้ว'); });
    root.querySelector('#heroEdit').addEventListener('click', moneySheet);
    root.querySelector('#quickIncome').addEventListener('click', () => openTxSheet({ type: 'income' }));
    root.querySelectorAll('[data-qcat]').forEach(btn => btn.addEventListener('click', () => openTxSheet({ type: btn.dataset.qtype, cat: btn.dataset.qcat, icon: btn.dataset.qicon })));
    const legacyImport = root.querySelector('#legacyImport');
    if (legacyImport) legacyImport.addEventListener('click', () => {
      const d = window.__legacyFound; if (!d) return;
      const r = K.importMerge(d); window.__legacyFound = null; K.save(); KRUI.render();
      KRUI.toast('นำเข้าข้อมูลเดิมแล้ว ' + r.count + ' รายการ' + (r.goals ? ' และ ' + r.goals + ' เป้าหมาย' : '') + ' — ข้อมูลเก่าในเครื่องยังอยู่ครบ');
    });
    const legacyDismiss = root.querySelector('#legacyDismiss');
    if (legacyDismiss) legacyDismiss.addEventListener('click', () => {
      window.__legacyFound = null; try { sessionStorage.setItem('krapao-legacy-dismissed', '1'); } catch (e) { }
      KRUI.render();
    });
    void b;
  }
  window.KRPages.month = renderMonth;
  window.KRPages.onmonth = mountMonth;

  /* ================= Add / edit transaction sheet ================= */
  function openTxSheet(opts) {
    opts = opts || {};
    const editing = opts.txId ? S().tx.find(t => t.id === opts.txId) : null;
    let type = editing ? editing.type : (opts.type === 'income' ? 'income' : 'expense');
    let cat = editing ? editing.cat : (opts.cat || null);
    let icon = editing ? editing.icon : (opts.icon || null);
    let amount = editing ? editing.amount : (opts.amount || 0);
    const noteVal = editing ? editing.note : '';
    const dateVal = editing ? editing.date : K.todayISO();
    const bodyHtml = '<form id="txForm" autocomplete="off" novalidate>' +
      '<div class="seg" role="tablist"><button type="button" class="exp" data-txtype="expense">รายจ่าย</button><button type="button" class="inc" data-txtype="income">รายรับ</button></div>' +
      '<div class="amount-display" id="txAmtShow"><small>฿</small>0</div>' +
      '<input type="range" class="range" id="txRange" min="0" max="1000" step="10" value="0" aria-label="จำนวนเงิน">' +
      '<label class="field mt8"><span>หรือพิมพ์จำนวนเงิน (฿)</span><input class="input num" id="txAmtInput" type="number" inputmode="decimal" min="0" step="1" placeholder="0" style="font-size:20px;font-weight:800;text-align:center"></label>' +
      '<div class="field-label mt8">เลือกหมวด</div><div class="cat-grid" id="txCatGrid"></div>' +
      '<label class="field mt8"><span>โน้ต (ไม่บังคับ)</span><input class="input" id="txNote" maxlength="120" placeholder="เช่น ข้าวมันไก่ + ชาเย็น" value="' + esc(noteVal) + '"></label>' +
      '<label class="field"><span>วันที่</span><input class="input" id="txDate" type="date" value="' + esc(dateVal) + '"></label>' +
      '<div class="sheet-actions">' + (editing ? '<button type="button" class="btn danger" id="txDelete">ลบ</button>' : '') + '<button type="submit" class="btn primary">' + (editing ? 'บันทึกการแก้ไข' : 'บันทึกรายการ') + '</button></div>' +
      '</form>';
    KRUI.openSheet(editing ? 'แก้ไขรายการ' : 'เพิ่มรายการ', bodyHtml, body => {
      const range = body.querySelector('#txRange'), amtInput = body.querySelector('#txAmtInput'), show = body.querySelector('#txAmtShow'), grid = body.querySelector('#txCatGrid');
      const paintAmt = () => {
        show.innerHTML = '<small>฿</small>' + fmt(amount);
        const max = Math.max(1000, Math.ceil(amount / 100) * 100);
        range.max = max; range.value = Math.min(amount, max);
        range.style.setProperty('--p', Math.min(100, (amount / max) * 100) + '%');
      };
      const paintSeg = () => body.querySelectorAll('[data-txtype]').forEach(b => b.classList.toggle('on', b.dataset.txtype === type));
      const paintCats = () => {
        let list = K.CATS[type].slice();
        if (cat && !list.some(c => c.name === cat)) list.push({ name: cat, icon: icon || '📦' });
        grid.innerHTML = list.map(c => '<button type="button" class="cat-btn ' + (c.name === cat ? 'on' : '') + '" data-cat="' + esc(c.name) + '" data-icon="' + esc(c.icon) + '"><i>' + esc(c.icon) + '</i>' + esc(c.name) + '</button>').join('');
        grid.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; icon = b.dataset.icon; paintCats(); }));
      };
      paintSeg(); paintCats(); paintAmt();
      if (amount) amtInput.value = amount;
      body.querySelectorAll('[data-txtype]').forEach(b => b.addEventListener('click', () => {
        if (type === b.dataset.txtype) return;
        type = b.dataset.txtype; if (!K.CATS[type].some(c => c.name === cat)) { cat = null; icon = null; }
        paintSeg(); paintCats();
      }));
      range.addEventListener('input', () => { amount = Math.max(0, K.parseNum(range.value)); amtInput.value = amount || ''; paintAmt(); });
      amtInput.addEventListener('input', () => { amount = Math.max(0, K.parseNum(amtInput.value)); paintAmt(); });
      body.querySelector('#txForm').addEventListener('submit', e => {
        e.preventDefault();
        amount = Math.max(0, K.round2(K.parseNum(amtInput.value)));
        if (!(amount > 0)) { KRUI.toast('ใส่จำนวนเงินก่อนนะ'); amtInput.focus(); return; }
        if (!cat) { KRUI.toast('เลือกหมวดก่อนนะ'); return; }
        const date = /^\d{4}-\d{2}-\d{2}$/.test(body.querySelector('#txDate').value) ? body.querySelector('#txDate').value : K.todayISO();
        const note = body.querySelector('#txNote').value.trim().slice(0, 120);
        if (editing) {
          const t = S().tx.find(x => x.id === editing.id);
          if (t) Object.assign(t, { type, amount, cat, icon, note, date });
        } else {
          S().tx.push({ id: K.uid(), type, amount, cat, icon: icon || '📦', note, date, createdAt: Date.now() });
        }
        K.save(); KRUI.closeSheet(); KRUI.render(); KRUI.toast(editing ? 'บันทึกการแก้ไขแล้ว ✓' : (type === 'income' ? 'เพิ่มรายรับแล้ว ✓' : 'เพิ่มรายจ่ายแล้ว ✓'));
      });
      const del = body.querySelector('#txDelete');
      if (del) del.addEventListener('click', () => {
        const idx = S().tx.findIndex(x => x.id === editing.id); if (idx < 0) return;
        const removed = S().tx.splice(idx, 1)[0]; K.save(); KRUI.closeSheet(); KRUI.render();
        KRUI.toast('ลบรายการแล้ว', 'เอากลับมา', () => { S().tx.splice(Math.min(idx, S().tx.length), 0, removed); K.save(); KRUI.render(); });
      });
    });
  }
  window.KRPages.openTxSheet = openTxSheet;

  /* ================= Ledger ================= */
  let ledgerMonth = K.todayISO().slice(0, 7), ledgerFilter = 'all';
  function shiftMonthKey(key, delta) {
    const p = key.split('-').map(Number); const d = new Date(p[0], p[1] - 1 + delta, 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  function monthLabel(key) { const p = key.split('-').map(Number); return K.TH_MONTHS_FULL[p[1] - 1] + ' ' + (p[0] + 543); }
  function renderLedger() {
    const mk = ledgerMonth, today = K.todayISO(), curKey = today.slice(0, 7);
    const rows = S().tx.filter(t => t.date.slice(0, 7) === mk);
    const inc = rows.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
    const exp = rows.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
    const shown = rows.filter(t => ledgerFilter === 'all' || t.type === ledgerFilter).sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
    // category bars
    const cats = {};
    rows.filter(t => t.type === 'expense').forEach(t => { cats[t.cat] = cats[t.cat] || { sum: 0, icon: t.icon }; cats[t.cat].sum += t.amount; });
    const topCats = Object.entries(cats).sort((a, b) => b[1].sum - a[1].sum).slice(0, 4);
    const maxCat = topCats.length ? topCats[0][1].sum : 1;
    let catHtml = '';
    if (ledgerFilter !== 'income' && topCats.length) {
      catHtml = '<div class="card plain"><div class="card-title"><span>จ่ายเยอะสุดในเดือนนี้</span><small>Top ' + topCats.length + '</small></div><div class="cat-bars">' +
        topCats.map(([name, o]) => '<div class="cat-bar-row"><span class="cb-name">' + esc(o.icon) + ' ' + esc(name) + '</span><span class="cb-track"><span class="cb-fill" style="width:' + Math.max(4, Math.round(o.sum / maxCat * 100)) + '%"></span></span><span class="cb-val">฿' + fmt(o.sum) + '</span></div>').join('') + '</div></div>';
    }
    // grouped list
    let listHtml = '';
    if (!shown.length) {
      listHtml = '<div class="empty"><span class="big">🧾</span>' + (rows.length ? 'ไม่มีรายการตามตัวกรองนี้' : 'ยังไม่มีรายการในเดือนนี้<br>แตะปุ่ม + เพื่อเริ่มจดรายจ่ายหรือรายรับ') + '</div>';
    } else {
      const groups = {};
      for (const t of shown) { (groups[t.date] = groups[t.date] || []).push(t); }
      listHtml = Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(date => {
        const label = date === today ? 'วันนี้' : (date === K.addDays(today, -1) ? 'เมื่อวาน' : K.thDateShort(date) + ' ' + (K.parseISO(date).getFullYear() + 543));
        return '<div class="tx-day">' + label + '</div><div class="tx-list">' + groups[date].map(t =>
          '<div class="tx" data-tx="' + esc(t.id) + '" role="button" tabindex="0" aria-label="แก้ไขรายการ ' + esc(t.cat) + '">' +
          '<div class="tx-ico">' + esc(t.icon || (t.type === 'income' ? '💰' : '📦')) + '</div>' +
          '<div class="tx-main"><div class="tx-name">' + esc(t.cat) + '</div>' + (t.note ? '<div class="tx-note">' + esc(t.note) + '</div>' : '') + '</div>' +
          '<div class="tx-amt ' + t.type + '">' + (t.type === 'income' ? '+' : '−') + '฿' + fmt(t.amount) + '</div>' +
          '<button type="button" class="tx-del" data-del="' + esc(t.id) + '" aria-label="ลบรายการ">✕</button></div>').join('') + '</div>';
      }).join('');
    }
    return '<button type="button" class="back-chip" data-goto="month">‹ เดือนนี้</button><div class="page-title">บัญชีรับจ่าย</div><div class="page-sub mb8">จดทุกบาท รู้ทุกบาท</div>' +
      '<div class="month-nav"><button type="button" class="icon-btn" id="lmPrev" aria-label="เดือนก่อนหน้า">‹</button><b>' + monthLabel(mk) + '</b><button type="button" class="icon-btn" id="lmNext" aria-label="เดือนถัดไป">›</button></div>' +
      '<div class="summary3"><div class="sum-box inc"><span>รายรับ</span><b>+฿' + fmt(inc) + '</b></div><div class="sum-box exp"><span>รายจ่าย</span><b>−฿' + fmt(exp) + '</b></div><div class="sum-box"><span>คงเหลือเดือนนี้</span><b style="color:' + (inc - exp >= 0 ? 'var(--green)' : 'var(--red)') + '">฿' + fmt(inc - exp) + '</b></div></div>' +
      '<div class="row between mb8"><div class="chips">' + [['all', 'ทั้งหมด'], ['expense', 'รายจ่าย'], ['income', 'รายรับ']].map(([v, l]) => '<button type="button" class="chip ' + (ledgerFilter === v ? 'on' : '') + '" data-lf="' + v + '">' + l + '</button>').join('') + '</div>' +
      (mk !== curKey ? '<button type="button" class="btn sm ghost" id="lmToday">เดือนนี้</button>' : '') + '</div>' +
      catHtml + listHtml +
      '<div class="banner mt16">💡 แตะที่รายการเพื่อแก้ไข หรือกด ✕ เพื่อลบ (ลบแล้วกด “เอากลับมา” ได้)</div>';
  }
  function mountLedger(root) {
    const today = K.todayISO();
    root.querySelector('#lmPrev').addEventListener('click', () => { ledgerMonth = shiftMonthKey(ledgerMonth, -1); KRUI.render(); });
    root.querySelector('#lmNext').addEventListener('click', () => { ledgerMonth = shiftMonthKey(ledgerMonth, 1); KRUI.render(); });
    const todayBtn = root.querySelector('#lmToday'); if (todayBtn) todayBtn.addEventListener('click', () => { ledgerMonth = today.slice(0, 7); KRUI.render(); });
    root.querySelectorAll('[data-lf]').forEach(b => b.addEventListener('click', () => { ledgerFilter = b.dataset.lf; KRUI.render(); }));
    root.querySelectorAll('[data-tx]').forEach(row => {
      row.addEventListener('click', e => { if (e.target.closest('[data-del]')) return; openTxSheet({ txId: row.dataset.tx }); });
      row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTxSheet({ txId: row.dataset.tx }); } });
    });
    root.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.del, idx = S().tx.findIndex(t => t.id === id); if (idx < 0) return;
      const removed = S().tx.splice(idx, 1)[0]; K.save(); KRUI.render();
      KRUI.toast('ลบรายการแล้ว', 'เอากลับมา', () => { S().tx.splice(Math.min(idx, S().tx.length), 0, removed); K.save(); KRUI.render(); });
    }));
  }
  window.KRPages.ledger = renderLedger;
  window.KRPages.onledger = mountLedger;
})();
