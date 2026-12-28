/* กระเป๋ารอด — goals ("อยากได้ชิ้นนี้") + tools hub */
(function () {
  'use strict';
  const K = window.KR, S = () => K.state, esc = K.escapeHtml, fmt = K.fmt;
  window.KRPages = window.KRPages || {};

  /* ================= Goals ================= */
  function goalCalc(g) {
    const rem = Math.max(0, K.round2(g.price - g.saved));
    const pct = g.price > 0 ? Math.min(100, Math.round(g.saved / g.price * 100)) : 0;
    if (rem <= 0) return { rem: 0, pct: 100, done: true, none: false, text: 'ได้แล้ว! 🎉', date: null };
    const rate = g.monthly != null ? g.monthly : S().savingPerMonth;
    if (!(rate > 0)) return { rem, pct, done: false, none: true, text: 'ตั้ง “ออมได้เดือนละเท่าไหร่” ด้านบน เพื่อดูว่าจะได้วันไหน', date: null };
    const monthsExact = rem / rate;
    const whole = Math.floor(monthsExact);
    const extraDays = Math.ceil((monthsExact - whole) * 30.44);
    const date = K.addDays(K.addMonths(K.todayISO(), whole), extraDays);
    const y = K.parseISO(date).getFullYear() + 543;
    let when;
    if (whole >= 1) when = 'อีก ~' + whole + ' เดือน' + (extraDays > 0 ? ' ' + extraDays + ' วัน' : '') + ' (ถึง ' + K.thDate(date) + ')';
    else when = 'อีก ~' + Math.max(1, extraDays) + ' วัน (ถึง ' + K.thDateShort(date) + ' ' + y + ')';
    return { rem, pct, done: false, none: false, text: when, date };
  }
  function goalsSummary() {
    const gs = S().goals;
    const total = gs.reduce((a, g) => a + g.price, 0), saved = gs.reduce((a, g) => a + Math.min(g.saved, g.price), 0);
    return { total, saved, pct: total > 0 ? Math.min(100, Math.round(saved / total * 100)) : 0 };
  }
  function goalCardHtml(g) {
    const c = goalCalc(g);
    return '<div class="goal-card" data-goal="' + esc(g.id) + '">' +
      '<div class="goal-top"><div class="goal-emoji">' + esc(g.emoji) + '</div><div class="grow"><div class="goal-name">' + esc(g.name) + '</div>' +
      '<div class="goal-meta">ออมแล้ว ฿' + fmt(g.saved) + ' จาก ฿' + fmt(g.price) + ' (' + c.pct + '%)' + (g.note ? ' • ' + esc(g.note) : '') + '</div></div></div>' +
      '<div class="progress"><i style="width:' + c.pct + '%"></i></div>' +
      '<div class="goal-eta"><span>' + (c.done ? '<b>🎉 ' + c.text + '</b>' : (c.none ? c.text : 'เหลือ ฿' + fmt(c.rem) + ' — <b>' + c.text + '</b>')) + '</span></div>' +
      (c.done ? '' : '<div class="goal-actions"><button type="button" class="btn sm primary" data-gadd="' + esc(g.id) + '">+ ออมเพิ่ม</button><button type="button" class="btn sm" data-gedit="' + esc(g.id) + '">แก้ไข</button><button type="button" class="btn sm ghost" data-gdel="' + esc(g.id) + '" aria-label="ลบเป้าหมาย">🗑️</button></div>') +
      (c.done ? '<div class="goal-actions"><button type="button" class="btn sm" data-gedit="' + esc(g.id) + '">แก้ไข</button><button type="button" class="btn sm ghost" data-gdel="' + esc(g.id) + '">ลบ</button></div>' : '') +
      '</div>';
  }
  function goalListHtml() {
    const gs = S().goals.slice().sort((a, b) => (Number(!!a.doneAt) - Number(!!b.doneAt)) || ((b.createdAt || 0) - (a.createdAt || 0)));
    if (!gs.length) return '<div class="card plain"><div class="empty"><span class="big">🎯</span>ยังไม่มีเป้าหมายที่อยากได้<br>ลองเพิ่มของที่อยากได้สักชิ้น แล้วดูว่าจะได้วันไหน</div></div>';
    return gs.map(goalCardHtml).join('');
  }
  function renderGoals() {
    const s = S(), sum = goalsSummary();
    const openN = s.goals.filter(g => g.saved < g.price).length;
    return '<div class="hero card page-hero">' +
      '<div class="hero-top"><div class="grow"><div class="hero-label">ออมแล้วในเป้าหมาย</div><div class="big-num"><span class="cur">฿</span>' + fmt(sum.saved) + '</div><div class="big-sub">จาก ฿' + fmt(sum.total) + ' • ' + s.goals.length + ' รายการ</div></div>' + KRUI.heroArt('goal') + '</div>' +
      '<div class="meter"><div class="meter-fill ok" style="width:' + sum.pct + '%"></div></div>' +
      '<div class="meter-labels"><span>ความคืบหน้ารวม ' + sum.pct + '%</span><span>ยังไม่ครบ ' + openN + ' รายการ</span></div>' +
      '</div>' +
      '<div class="card plain">' +
        '<div class="card-title"><span>ออมได้เดือนละเท่าไหร่?</span><small>ใช้คำนวณวันที่จะได้ของ</small></div>' +
        '<label class="field" style="margin-bottom:0"><span>💸 เงินออมต่อเดือน</span><div class="input-row"><input class="input num" type="number" inputmode="decimal" min="0" step="100" id="goalRate" value="' + (s.savingPerMonth || '') + '" placeholder="เช่น 500"><span class="unit">฿ / เดือน</span></div></label>' +
        '<div class="about-note">ถ้าไม่แน่ใจ ให้ดูเงินเหลือจากหน้า “เดือนนี้” แล้วแบ่งมาออมเป็นจำนวนที่ทำได้จริงทุกเดือน</div>' +
      '</div>' +
      '<button type="button" class="btn primary block mb8" id="goalAdd">+ เพิ่มเป้าหมายใหม่</button>' +
      '<div id="goalList">' + goalListHtml() + '</div>' +
      '<div class="banner">🎯 เป้าหมายเป็นแค่การบันทึกเงินที่ตั้งใจออมไว้ ไม่ได้หักจากยอดเงินในหน้า “เดือนนี้” — กด “ออมเพิ่ม” เมื่อเก็บเงินได้จริง</div>' +
      KRUI.strip(['debt', 'wdebt', 'thour', 'tfuel', 'tyear'], { title: 'วางแผนก่อนซื้อ', all: true });
  }
  function bindGoalList(root) {
    const box = root.querySelector('#goalList'); if (!box) return;
    box.querySelectorAll('[data-gadd]').forEach(b => b.addEventListener('click', () => openSaveSheet(b.dataset.gadd)));
    box.querySelectorAll('[data-gedit]').forEach(b => b.addEventListener('click', () => openGoalSheet(b.dataset.gedit)));
    box.querySelectorAll('[data-gdel]').forEach(b => b.addEventListener('click', () => {
      const idx = S().goals.findIndex(g => g.id === b.dataset.gdel); if (idx < 0) return;
      const removed = S().goals.splice(idx, 1)[0]; K.save(); KRUI.render();
      KRUI.toast('ลบเป้าหมายแล้ว', 'เอากลับมา', () => { S().goals.splice(Math.min(idx, S().goals.length), 0, removed); K.save(); KRUI.render(); });
    }));
  }
  function refreshGoals(root) {
    const box = root.querySelector('#goalList'); if (box) box.innerHTML = goalListHtml();
    bindGoalList(root);
  }
  function openGoalSheet(goalId) {
    const g = goalId ? S().goals.find(x => x.id === goalId) : null;
    let emoji = g ? g.emoji : K.GOAL_EMOJI[0];
    KRUI.openSheet(g ? 'แก้ไขเป้าหมาย' : 'เพิ่มเป้าหมายใหม่',
      '<form id="goalForm" autocomplete="off" novalidate>' +
      '<div class="field-label">เลือกไอคอน</div><div class="cat-grid" id="goalEmoji" style="grid-template-columns:repeat(8,1fr);max-height:none">' +
        K.GOAL_EMOJI.map(e => '<button type="button" class="cat-btn ' + (e === emoji ? 'on' : '') + '" data-emoji="' + e + '" style="min-height:46px"><i>' + e + '</i></button>').join('') +
      '</div>' +
      '<label class="field mt8"><span>ชื่อสิ่งที่อยากได้</span><input class="input" id="goalName" maxlength="60" placeholder="เช่น หูฟังใหม่, ทริปเชียงใหม่" value="' + esc(g ? g.name : '') + '"></label>' +
      '<div class="two-col"><label class="field"><span>ราคา (฿)</span><input class="input num" id="goalPrice" type="number" inputmode="decimal" min="0" step="10" placeholder="0" value="' + esc(g ? g.price : '') + '"></label>' +
      '<label class="field"><span>ออมแล้ว (฿)</span><input class="input num" id="goalSaved" type="number" inputmode="decimal" min="0" step="10" placeholder="0" value="' + esc(g ? g.saved : 0) + '"></label></div>' +
      '<label class="field"><span>ออมเดือนละ (฿) — ไม่บังคับ (เว้นว่าง = ใช้ค่าในหน้าภาพรวม)</span><input class="input num" id="goalMonthly" type="number" inputmode="decimal" min="0" step="50" placeholder="ใช้ค่าเริ่มต้น" value="' + (g && g.monthly != null ? esc(g.monthly) : '') + '"></label>' +
      '<label class="field"><span>โน้ต (ไม่บังคับ)</span><input class="input" id="goalNote" maxlength="80" placeholder="เช่น เก็บไว้ซื้อตอนเซลล์" value="' + esc(g ? g.note : '') + '"></label>' +
      '<div class="sheet-actions">' + (g ? '<button type="button" class="btn danger" id="goalDelete">ลบ</button>' : '') + '<button type="submit" class="btn primary">' + (g ? 'บันทึกการแก้ไข' : 'เพิ่มเป้าหมาย') + '</button></div>' +
      '</form>',
      body => {
        const eg = body.querySelector('#goalEmoji');
        eg.querySelectorAll('[data-emoji]').forEach(b => b.addEventListener('click', () => { emoji = b.dataset.emoji; eg.querySelectorAll('[data-emoji]').forEach(x => x.classList.toggle('on', x === b)); }));
        body.querySelector('#goalForm').addEventListener('submit', e => {
          e.preventDefault();
          const name = body.querySelector('#goalName').value.trim();
          const price = K.round2(K.parseNum(body.querySelector('#goalPrice').value));
          const saved = Math.max(0, K.round2(K.parseNum(body.querySelector('#goalSaved').value)));
          const mRaw = body.querySelector('#goalMonthly').value.trim();
          const monthly = mRaw === '' ? null : Math.max(0, K.round2(K.parseNum(mRaw)));
          const note = body.querySelector('#goalNote').value.trim().slice(0, 80);
          if (!name) { KRUI.toast('ตั้งชื่อเป้าหมายก่อนนะ'); body.querySelector('#goalName').focus(); return; }
          if (!(price > 0)) { KRUI.toast('ใส่ราคาสิ่งที่อยากได้ก่อนนะ'); body.querySelector('#goalPrice').focus(); return; }
          if (g) {
            const t = S().goals.find(x => x.id === g.id);
            if (t) Object.assign(t, { name, emoji, price, saved, monthly, note, doneAt: saved >= price ? (t.doneAt || Date.now()) : null });
          } else {
            S().goals.push({ id: K.uid(), name, emoji, price, saved, monthly, note, createdAt: Date.now(), doneAt: saved >= price ? Date.now() : null });
          }
          K.save(); KRUI.closeSheet(); KRUI.render(); KRUI.toast(g ? 'บันทึกการแก้ไขแล้ว ✓' : 'เพิ่มเป้าหมายแล้ว 🎯');
        });
        const del = body.querySelector('#goalDelete');
        if (del) del.addEventListener('click', () => {
          const idx = S().goals.findIndex(x => x.id === g.id); if (idx < 0) return;
          const removed = S().goals.splice(idx, 1)[0]; K.save(); KRUI.closeSheet(); KRUI.render();
          KRUI.toast('ลบเป้าหมายแล้ว', 'เอากลับมา', () => { S().goals.splice(Math.min(idx, S().goals.length), 0, removed); K.save(); KRUI.render(); });
        });
      });
  }
  function openSaveSheet(goalId) {
    const g = S().goals.find(x => x.id === goalId); if (!g) return;
    KRUI.openSheet('ออมเพิ่ม: ' + g.emoji + ' ' + g.name,
      '<div class="about-note" style="margin-top:0">เหลืออีก ฿' + fmt(Math.max(0, g.price - g.saved)) + ' ก็ได้แล้ว!</div>' +
      '<div class="chips mt12">' + [100, 200, 500, 1000].map(v => '<button type="button" class="chip" data-quick="' + v + '">+' + v + '</button>').join('') + '</div>' +
      '<label class="field mt8"><span>จำนวนที่ออมเพิ่ม (฿)</span><input class="input num" id="saveAmt" type="number" inputmode="decimal" min="0" step="10" placeholder="0" style="font-size:20px;font-weight:800"></label>' +
      '<div class="sheet-actions"><button type="button" class="btn" id="saveCancel">ยกเลิก</button><button type="button" class="btn primary" id="saveGo">ออมเพิ่ม</button></div>',
      body => {
        const inp = body.querySelector('#saveAmt');
        body.querySelectorAll('[data-quick]').forEach(b => b.addEventListener('click', () => { inp.value = K.parseNum(inp.value) + Number(b.dataset.quick); inp.focus(); }));
        body.querySelector('#saveCancel').addEventListener('click', KRUI.closeSheet);
        body.querySelector('#saveGo').addEventListener('click', () => {
          const add = K.round2(K.parseNum(inp.value)); if (!(add > 0)) { KRUI.toast('ใส่จำนวนเงินก่อนนะ'); inp.focus(); return; }
          const t = S().goals.find(x => x.id === goalId); if (!t) return;
          t.saved = K.round2(t.saved + add);
          const done = t.saved >= t.price;
          if (done && !t.doneAt) t.doneAt = Date.now();
          K.save(); KRUI.closeSheet(); KRUI.render();
          KRUI.toast(done ? '🎉 ถึงเป้าหมายแล้ว! ได้ ' + t.name + ' แล้ว' : 'ออมเพิ่ม ฿' + fmt(add) + ' แล้ว ✓');
        });
      });
  }
  function mountGoals(root) {
    const inp = root.querySelector('#goalRate');
    inp.addEventListener('input', () => { S().savingPerMonth = Math.max(0, K.round2(K.parseNum(inp.value))); K.save(); refreshGoals(root); });
    root.querySelector('#goalAdd').addEventListener('click', () => openGoalSheet(null));
    bindGoalList(root);
  }
  window.KRPages.goals = renderGoals;
  window.KRPages.ongoals = mountGoals;

  /* ================= Tools hub ================= */
  const GROUPS = {
    student: { label: 'สายเรียน', icon: '🎓', ids: ['dorm', 'gpa', 'debt', 'sabs', 'sdrop', 'sinc', 'sterm', 'smove'], tip: 'ค่าหอ เกรด ขาดเรียน ดรอป รอบเงินเข้า ก้อนใหญ่เทอมนี้ และย้ายเข้าหอ' },
    work: { label: 'สายทำงาน', icon: '💼', ids: ['tax', 'wdebt', 'thour', 'tquit', 'tyear', 'tjob', 'tfam', 'ttrip', 'tfuel', 'tgo'], tip: 'เงินเดือน หนี้บัตร แลกชั่วโมง ลาออก บิลรายปี เทียบงาน ให้ที่บ้าน ค่าเดินทาง และขับรถเอง' }
  };
  function toolCardHtml(t) {
    return '<button type="button" class="tool-card" data-tool="' + t.id + '"><div class="tool-ico g-' + t.group + '">' + t.icon + '</div><div class="tool-name">' + esc(t.name) + '</div><div class="tool-desc">' + esc(t.desc) + '</div><div class="tool-save"><span data-sum="' + t.id + '">' + esc(KRTools.summary(t.id)) + '</span> ›</div></button>';
  }
  function renderTools() {
    const mode = S().mode === 'work' ? 'work' : 'student';
    const grp = GROUPS[mode];
    const tools = grp.ids.map(id => KRTools.LIST.find(t => t.id === id)).filter(Boolean);
    const other = mode === 'student' ? 'work' : 'student';
    return '<button type="button" class="back-chip" data-goto="month">‹ เดือนนี้</button>' +
      '<div class="page-title">เครื่องมือ</div><div class="page-sub">คำนวณเร็วๆ ก่อนตัดสินใจ — บันทึกผลไว้ในเครื่องอัตโนมัติ</div>' +
      '<div class="seg mode-seg mt12" id="modeSeg" role="tablist"><button type="button" data-mode="student" class="' + (mode === 'student' ? 'on' : '') + '">🎓 สายเรียน</button><button type="button" data-mode="work" class="' + (mode === 'work' ? 'on' : '') + '">💼 สายทำงาน</button></div>' +
      '<div class="group-note">' + grp.icon + ' ' + grp.tip + '</div>' +
      '<div class="tools-grid">' + tools.map(toolCardHtml).join('') + '</div>' +
      '<button type="button" class="card plain strip-link mt12" data-goto="ledger"><span class="sl-ico">🧾</span><span class="sl-main"><b>บัญชีรับจ่าย</b><small>จดรายการ แก้ไข ลบ และดูหมวดที่จ่ายเยอะสุด</small></span><span class="sl-arrow">›</span></button>' +
      '<button type="button" class="btn ghost block mt8" id="modeOther">' + (other === 'work' ? '💼 ดูเครื่องมือสายทำงาน' : '🎓 ดูเครื่องมือสายเรียน') + '</button>' +
      '<div class="card plain mt12"><div class="card-title"><span>💡 ใช้ยังไงให้รอด</span></div><ul class="tips">' +
        '<li><span>🏠</span><span>ก่อนเซ็นสัญญาหอ ลองใส่ค่าหอทั้งสองห้องในหน้า <b>ค่าหอ</b> เพื่อดูว่าหารแล้วถูกกว่ากันจริงไหม</span></li>' +
        '<li><span>🎓</span><span>หน้า <b>เกรด</b> ช่วยคำนวณ GPA และเช็กโควตาขาดเรียนได้ในที่เดียว</span></li>' +
        '<li><span>💳</span><span>ก่อนผ่อนของหรือใช้บัตร ดู <b>ดอกเบี้ยรวม</b> ในเครื่องมือหนี้ก่อนตัดสินใจ</span></li>' +
      '</ul></div>' +
      '<div class="banner">ข้อมูลทุกเครื่องมือคำนวณและเก็บไว้ในเครื่องนี้เท่านั้น ไม่มีการส่งออกไปที่ไหน</div>';
  }
  function mountTools(root) {
    const setMode = m => { S().mode = m === 'work' ? 'work' : 'student'; K.save(); KRUI.go('tools'); };
    root.querySelectorAll('#modeSeg [data-mode]').forEach(b => b.addEventListener('click', () => { if (b.dataset.mode !== S().mode) setMode(b.dataset.mode); }));
    const otherBtn = root.querySelector('#modeOther'); if (otherBtn) otherBtn.addEventListener('click', () => setMode(S().mode === 'work' ? 'student' : 'work'));
    root.querySelectorAll('.tool-card[data-tool]').forEach(b => b.addEventListener('click', () => KRUI.openTool(b.dataset.tool)));
  }
  window.KRPages.tools = renderTools;
  window.KRPages.ontools = mountTools;
})();
