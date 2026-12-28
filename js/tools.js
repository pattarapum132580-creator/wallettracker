/* กระเป๋ารอด — mini calculators (dorm, GPA, installment, tax/OT) */
(function () {
  'use strict';
  const K = window.KR;
  const fmt = K.fmt, esc = K.escapeHtml;
  const GRADE_POINTS = { 'A': 4, 'B+': 3.5, 'B': 3, 'C+': 2.5, 'C': 2, 'D+': 1.5, 'D': 1, 'F': 0 };
  const GRADES = Object.keys(GRADE_POINTS);

  function num(v) { return Math.max(0, K.parseNum(v)); }

  /* ---------- Dorm ---------- */
  function roomTotal(r) {
    const sum = num(r.rent) + num(r.elec) + num(r.water) + num(r.net) + num(r.common);
    const people = Math.min(10, Math.max(1, Math.round(num(r.people)) || 1));
    return { sum, people, each: sum / people };
  }
  function dormResultHtml(d) {
    const A = roomTotal(d.a), B = roomTotal(d.b);
    const diff = Math.abs(A.each - B.each);
    const win = Math.abs(A.each - B.each) < 0.01 ? null : (A.each < B.each ? d.a : d.b);
    return '<div class="result-big">฿' + fmt(Math.min(A.each, B.each)) + '<span style="font-size:13px;font-weight:700"> /คน/เดือน</span></div>' +
      '<div class="muted tiny" style="margin:2px 0 8px">' + (win ? 'ถูกกว่า: ' + esc(win.name) + ' — ประหยัดได้ ฿' + fmt(diff) + ' ต่อคนต่อเดือน (฿' + fmt(diff * 12) + '/ปี)' : 'ทั้งสองห้องเฉลี่ยเท่ากัน') + '</div>' +
      '<div class="kv"><span>' + esc(d.a.name) + ' (หาร ' + A.people + ' คน)</span><b>฿' + fmt(A.each) + '</b></div>' +
      '<div class="kv"><span>' + esc(d.b.name) + ' (หาร ' + B.people + ' คน)</span><b>฿' + fmt(B.each) + '</b></div>' +
      '<div class="kv"><span>รวมทั้งห้อง ' + esc(d.a.name) + ' / ' + esc(d.b.name) + '</span><b>฿' + fmt(A.sum) + ' / ฿' + fmt(B.sum) + '</b></div>';
  }
  function bindDorm(root, rerender) {
    const saveAndCalc = () => {
      K.save();
      const out = root.querySelector('#dormOut'); if (out) out.innerHTML = dormResultHtml(K.state.tools.dorm);
      const saveTag = root.querySelector('#dormSaved'); if (saveTag) saveTag.textContent = 'บันทึกแล้ว ✓';
    };
    root.querySelectorAll('[data-room]').forEach(btn => btn.addEventListener('click', () => {
      K.state.tools.dorm.active = btn.dataset.room; K.save(); rerender();
    }));
    root.querySelectorAll('[data-dk]').forEach(inp => inp.addEventListener('input', () => {
      const room = K.state.tools.dorm.active;
      const k = inp.dataset.dk;
      K.state.tools.dorm[room][k] = k === 'name' ? inp.value.slice(0, 30) : num(inp.value);
      if (k === 'name') { const b = root.querySelector('[data-room="' + room + '"]'); if (b) b.textContent = inp.value || ('ห้อง ' + room.toUpperCase()); }
      saveAndCalc();
    }));
  }
  function renderDorm(root) {
    const d = K.state.tools.dorm; const active = d.active === 'b' ? 'b' : 'a'; const r = d[active];
    const f = (label, key, unit, step) => '<label class="field"><span>' + label + '</span><div class="input-row"><input class="input" type="number" inputmode="decimal" min="0" step="' + (step || 1) + '" data-dk="' + key + '" value="' + esc(r[key]) + '"><span class="unit">' + unit + '</span></div></label>';
    root.innerHTML =
      '<div class="room-switch">' +
        '<button type="button" data-room="a" class="' + (active === 'a' ? 'on' : '') + '">' + esc(d.a.name || 'ห้อง A') + '</button>' +
        '<button type="button" data-room="b" class="' + (active === 'b' ? 'on' : '') + '">' + esc(d.b.name || 'ห้อง B') + '</button>' +
      '</div>' +
      '<label class="field"><span>ชื่อห้อง</span><input class="input" maxlength="30" data-dk="name" value="' + esc(r.name) + '"></label>' +
      '<div class="two-col">' + f('ค่าเช่า', 'rent', '฿') + f('หารต่อ', 'people', 'คน') + '</div>' +
      '<div class="two-col">' + f('ค่าไฟ', 'elec', '฿') + f('ค่าน้ำ', 'water', '฿') + '</div>' +
      '<div class="two-col">' + f('ค่าเน็ต', 'net', '฿') + f('ส่วนกลาง/อื่นๆ', 'common', '฿') + '</div>' +
      '<div class="result-box" id="dormOut">' + dormResultHtml(d) + '</div>' +
      '<div class="about-note">แก้ตัวเลขแล้วผลลัพธ์อัปเดตทันที <span id="dormSaved" style="color:var(--green);font-weight:700"></span></div>';
    bindDorm(root, () => renderDorm(root));
  }

  /* ---------- GPA ---------- */
  function gpaCalc(g) {
    let cr = 0, pts = 0;
    for (const s of g.subjects) { const c = num(s.cr); cr += c; pts += c * (GRADE_POINTS[s.grade] != null ? GRADE_POINTS[s.grade] : 0); }
    const gpa = cr > 0 ? pts / cr : 0;
    const target = num(g.target) || 0;
    return { cr, pts, gpa, target, diff: gpa - target };
  }
  function gpaResultHtml(g) {
    const c = gpaCalc(g);
    const st = c.cr === 0 ? ['bad', 'เพิ่มวิชาก่อนนะ'] :
      (c.gpa >= c.target ? ['good', 'ถึงเป้าแล้ว! เกินเป้า ' + c.gpa.toFixed(2) + ' จาก ' + c.target.toFixed(2)] :
        ['bad', 'ยังขาดอีก ' + (c.target - c.gpa).toFixed(2) + ' จากเป้า ' + c.target.toFixed(2)]);
    return '<div class="result-big ' + st[0] + '">' + (c.cr ? c.gpa.toFixed(2) : '—') + '<span style="font-size:13px;font-weight:700"> GPA</span></div>' +
      '<div class="muted tiny" style="margin:2px 0 6px">' + esc(st[1]) + '</div>' +
      '<div class="kv"><span>หน่วยกิตรวม</span><b>' + c.cr + '</b></div>' +
      '<div class="kv"><span>คะแนนรวมที่ได้</span><b>' + c.pts.toFixed(1) + ' / ' + (c.cr * 4).toFixed(1) + '</b></div>';
  }
  function renderGpa(root) {
    const g = K.state.tools.gpa;
    const rows = g.subjects.map((s, i) =>
      '<div class="mini-row" data-id="' + esc(s.id) + '">' +
        '<input class="input" data-gk="name" value="' + esc(s.name) + '" placeholder="ชื่อวิชา" maxlength="40">' +
        '<input class="input cr" type="number" min="0" max="12" step="0.5" inputmode="decimal" data-gk="cr" value="' + esc(s.cr) + '">' +
        '<select class="input" data-gk="grade">' + GRADES.map(x => '<option value="' + x + '"' + (s.grade === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select>' +
        '<button type="button" class="mini-del" data-gdel="' + esc(s.id) + '" aria-label="ลบวิชา">✕</button>' +
      '</div>').join('');
    root.innerHTML =
      '<label class="field"><span>เป้าหมาย GPA เทอมนี้</span><div class="input-row"><input class="input" type="number" min="0" max="4" step="0.01" inputmode="decimal" data-target value="' + esc(g.target) + '"><span class="unit">/ 4.00</span></div></label>' +
      '<div class="field-label row between"><span>รายวิชา (ชื่อ / หน่วยกิต / เกรด)</span></div>' +
      '<div id="gpaRows">' + rows + '</div>' +
      '<button type="button" class="btn sm ghost block" id="gpaAdd">+ เพิ่มวิชา</button>' +
      '<div class="result-box" id="gpaOut">' + gpaResultHtml(g) + '</div>' +
      '<div class="about-note">เกรด A=4, B+=3.5, B=3, C+=2.5, C=2, D+=1.5, D=1, F=0</div>';
    const refresh = () => { const o = root.querySelector('#gpaOut'); if (o) o.innerHTML = gpaResultHtml(K.state.tools.gpa); };
    root.querySelector('[data-target]').addEventListener('input', e => { K.state.tools.gpa.target = num(e.target.value); K.save(); refresh(); });
    const rowsEl = root.querySelector('#gpaRows');
    rowsEl.addEventListener('input', e => {
      const row = e.target.closest('[data-id]'); if (!row) return;
      const sub = K.state.tools.gpa.subjects.find(x => x.id === row.dataset.id); if (!sub) return;
      const k = e.target.dataset.gk; if (!k) return;
      if (k === 'name') sub.name = e.target.value.slice(0, 40);
      else if (k === 'cr') sub.cr = Math.min(12, num(e.target.value));
      K.save(); refresh();
    });
    rowsEl.addEventListener('change', e => {
      const row = e.target.closest('[data-id]'); if (!row || e.target.dataset.gk !== 'grade') return;
      const sub = K.state.tools.gpa.subjects.find(x => x.id === row.dataset.id); if (sub) { sub.grade = e.target.value; K.save(); refresh(); }
    });
    rowsEl.addEventListener('click', e => {
      const b = e.target.closest('[data-gdel]'); if (!b) return;
      K.state.tools.gpa.subjects = K.state.tools.gpa.subjects.filter(x => x.id !== b.dataset.gdel);
      K.save(); renderGpa(root);
    });
    root.querySelector('#gpaAdd').addEventListener('click', () => {
      K.state.tools.gpa.subjects.push({ id: K.uid(), name: '', cr: 3, grade: 'A' }); K.save(); renderGpa(root);
    });
  }

  /* ---------- Debt / installment ---------- */
  function debtCalc(d) {
    const P = num(d.principal), rate = num(d.rate), n = Math.max(1, Math.round(num(d.months)) || 1);
    const r = rate / 1200;
    const monthly = r > 0 ? P * r / (1 - Math.pow(1 + r, -n)) : P / n;
    const total = monthly * n;
    return { P, rate, n, monthly: P > 0 ? monthly : 0, total: P > 0 ? total : 0, interest: P > 0 ? total - P : 0 };
  }
  function debtHtml(d) {
    const c = debtCalc(d);
    return '<div class="result-big">฿' + fmt(c.monthly) + '<span style="font-size:13px;font-weight:700"> /เดือน</span></div>' +
      '<div class="muted tiny" style="margin:2px 0 6px">ผ่อน ' + c.n + ' งวด' + (c.rate > 0 ? ' ดอกเบี้ย ' + c.rate + '%/ปี' : ' แบบดอกเบี้ย 0%') + '</div>' +
      '<div class="kv"><span>ยอดที่ต้องจ่ายทั้งหมด</span><b>฿' + fmt(c.total) + '</b></div>' +
      '<div class="kv"><span>ดอกเบี้ยรวม</span><b style="color:var(--red)">฿' + fmt(c.interest) + '</b></div>' +
      '<div class="kv"><span>เงินต้น</span><b>฿' + fmt(c.P) + '</b></div>';
  }
  function renderDebt(root) {
    const d = K.state.tools.debt;
    const f = (label, key, unit, step, max) => '<label class="field"><span>' + label + '</span><div class="input-row"><input class="input" type="number" min="0" ' + (max ? 'max="' + max + '" ' : '') + 'step="' + step + '" inputmode="decimal" data-dbk="' + key + '" value="' + esc(d[key]) + '"><span class="unit">' + unit + '</span></div></label>';
    root.innerHTML = '<div class="two-col">' + f('ยอดเงินต้น', 'principal', '฿', 100) + f('ดอกเบี้ยต่อปี', 'rate', '%', 0.01, 100) + '</div>' +
      f('จำนวนงวด (เดือน)', 'months', 'เดือน', 1, 600) +
      '<div class="result-box" id="debtOut">' + debtHtml(d) + '</div>' +
      '<div class="about-note">คำนวณแบบผ่อนเท่ากันทุกงวด ( annuity ) เหมาะกับการ์ดเครดิต/สินเชื่อส่วนบุคคล/ผ่อนของ</div>';
    root.querySelectorAll('[data-dbk]').forEach(inp => inp.addEventListener('input', () => {
      const k = inp.dataset.dbk; K.state.tools.debt[k] = k === 'months' ? Math.min(600, Math.max(1, Math.round(num(inp.value)) || 1)) : num(inp.value);
      K.save(); root.querySelector('#debtOut').innerHTML = debtHtml(K.state.tools.debt);
    }));
  }

  /* ---------- Tax / OT ---------- */
  function taxCalc(t) {
    const salary = num(t.salary), otHours = num(t.otHours), otRate = num(t.otRate), other = num(t.other);
    const otPay = otHours * otRate;
    const gross = salary + otPay + other;
    const annual = gross * 12;
    const expense = Math.min(100000, annual * 0.5);
    const taxable = Math.max(0, annual - expense - 60000 - 9000);
    const brackets = [[150000, .0], [150000, .05], [200000, .10], [250000, .15], [250000, .20], [1000000, .25], [3000000, .30], [Infinity, .35]];
    let left = taxable, tax = 0;
    for (const [w, rate] of brackets) { const part = Math.min(left, w); tax += part * rate; left -= part; if (left <= 0) break; }
    const monthlyTax = tax / 12;
    return { salary, otHours, otRate, other, otPay, gross, annual, taxable, tax, monthlyTax, net: gross - monthlyTax };
  }
  function taxHtml(t) {
    const c = taxCalc(t);
    return '<div class="result-big">฿' + fmt(c.net) + '<span style="font-size:13px;font-weight:700"> /เดือน (สุทธิ)</span></div>' +
      '<div class="muted tiny" style="margin:2px 0 6px">ประมาณการจากรายได้ ' + fmt(c.gross) + '฿/เดือน รวมค่าล่วงเวลา ฿' + fmt(c.otPay) + '</div>' +
      '<div class="kv"><span>หัก ณ ที่จ่ายประมาณ/เดือน</span><b style="color:var(--red)">฿' + fmt(c.monthlyTax) + '</b></div>' +
      '<div class="kv"><span>ภาษีทั้งปีประมาณ</span><b>฿' + fmt(c.tax) + '</b></div>' +
      '<div class="kv"><span>เงินได้สุทธิที่ต้องเสียภาษี/ปี</span><b>฿' + fmt(c.taxable) + '</b></div>';
  }
  function renderTax(root) {
    const t = K.state.tools.tax;
    const f = (label, key, unit, step) => '<label class="field"><span>' + label + '</span><div class="input-row"><input class="input" type="number" min="0" step="' + step + '" inputmode="decimal" data-tk="' + key + '" value="' + esc(t[key]) + '"><span class="unit">' + unit + '</span></div></label>';
    root.innerHTML = '<div class="two-col">' + f('เงินเดือน', 'salary', '฿', 100) + f('รายได้อื่นๆ', 'other', '฿', 100) + '</div>' +
      '<div class="two-col">' + f('โอที (ชม./เดือน)', 'otHours', 'ชม.', 1) + f('ค่าโอที', 'otRate', '฿/ชม.', 5) + '</div>' +
      '<div class="result-box" id="taxOut">' + taxHtml(t) + '</div>' +
      '<div class="about-note">หักค่าใช้จ่าย 50% (สูงสุด 100,000฿) + ลดหย่อนส่วนตัว 60,000฿ + ประกันสังคม 9,000฿ ต่อปี เป็นการประมาณการเท่านั้น</div>';
    root.querySelectorAll('[data-tk]').forEach(inp => inp.addEventListener('input', () => {
      K.state.tools.tax[inp.dataset.tk] = num(inp.value); K.save();
      root.querySelector('#taxOut').innerHTML = taxHtml(K.state.tools.tax);
    }));
  }

  /* ================= Extra tools (work + student) ================= */
  function res(big, sub, rows, cls) {
    return '<div class="result-big' + (cls ? ' ' + cls : '') + '">' + big + '</div>' +
      (sub ? '<div class="muted tiny" style="margin:2px 0 6px">' + sub + '</div>' : '') +
      (rows || []).map(r => '<div class="kv"><span>' + r[0] + '</span><b' + (r[2] ? ' style="color:var(--' + r[2] + ')"' : '') + '>' + r[1] + '</b></div>').join('');
  }
  function thb(n) { return '฿' + fmt(n); }
  function monthsText(m) {
    if (!isFinite(m)) return 'ไม่หมดสักที';
    m = Math.max(0, Math.round(m));
    if (!m) return '0 เดือน';
    const y = Math.floor(m / 12), r = m % 12;
    return (y ? y + ' ปี ' : '') + (r ? r + ' เดือน' : '');
  }
  function renderSimple(root, def) {
    const st = K.state.tools[def.id];
    root.innerHTML = '<div class="tool-fields two-col">' + def.fields.map(f => {
      const isDate = f.type === 'date';
      return '<label class="field"><span>' + f.label + '</span><div class="input-row"><input class="input" type="' + (isDate ? 'date' : 'number') + '"' + (isDate ? '' : ' inputmode="decimal" min="0" step="' + (f.step || 1) + '"' + (f.max != null ? ' max="' + f.max + '"' : '')) + ' data-stk="' + f.k + '" value="' + esc(st[f.k]) + '">' + (f.unit ? '<span class="unit">' + f.unit + '</span>' : '') + '</div></label>';
    }).join('') + '</div>' +
      (def.note ? '<div class="about-note" style="margin-top:0">' + def.note + '</div>' : '') +
      '<div class="result-box" id="stOut">' + def.html(st) + '</div>';
    root.querySelectorAll('[data-stk]').forEach(inp => inp.addEventListener('input', () => {
      const f = def.fields.find(x => x.k === inp.dataset.stk); if (!f) return;
      let val;
      if (f.type === 'date') { if (!/^\d{4}-\d{2}-\d{2}$/.test(inp.value)) return; val = inp.value; }
      else { val = num(inp.value); if (f.max != null) val = Math.min(f.max, val); if (f.int) val = Math.round(val); }
      K.state.tools[def.id][f.k] = val; K.save();
      const out = root.querySelector('#stOut'); if (out) out.innerHTML = def.html(K.state.tools[def.id]);
    }));
  }

  /* ---- wdebt: หนี้บัตรเครดิต/หนี้สิน ---- */
  function wdebtCalc(v) {
    const bal0 = num(v.balance), r = num(v.rate) / 1200, extra = num(v.extra);
    const pay = Math.max(bal0 * num(v.minPct) / 100, num(v.minFixed)) + extra;
    let bal = bal0, totalInt = 0, months = 0;
    if (bal0 > 0) {
      for (let i = 0; i < 600 && bal > 0.005; i++) {
        const int = bal * r;
        if (pay <= int) { months = Infinity; totalInt = Infinity; break; }
        bal = bal + int - pay; totalInt += int; months++;
      }
      if (bal > 0.005 && isFinite(months)) months = Infinity;
    }
    return { bal0, pay, months, totalInt, totalPaid: bal0 + totalInt, firstInt: bal0 * r };
  }
  const T_WDEBT = {
    id: 'wdebt', icon: '💳', group: 'work', name: 'หนี้บัตร / ดอกเบี้ย', desc: 'ยอดขั้นต่ำต้องจ่ายเท่าไหร่ จะหมดหนี้เมื่อไหร่',
    fields: [{ k: 'balance', label: 'ยอดหนี้คงเหลือ', unit: '฿', step: 100 }, { k: 'rate', label: 'ดอกเบี้ยต่อปี', unit: '%', step: 0.01, max: 100 }, { k: 'minPct', label: 'จ่ายขั้นต่ำ', unit: '% ของยอด', step: 0.5, max: 100 }, { k: 'minFixed', label: 'ขั้นต่ำสุด', unit: '฿', step: 50 }, { k: 'extra', label: 'จ่ายเพิ่ม/เดือน', unit: '฿', step: 50 }],
    html(v) {
      const c = wdebtCalc(v), ok = isFinite(c.months);
      return res(thb(c.pay) + '<span class="rs"> /เดือน</span>',
        c.bal0 <= 0 ? 'ยังไม่มียอดหนี้' : (ok ? 'ปิดหนี้ได้ใน ' + monthsText(c.months) : 'จ่ายขั้นต่ำไม่พอปิดดอกเบี้ย — ต้องจ่ายมากกว่า ' + thb(c.firstInt) + '/เดือน'),
        [['ยอดหนี้คงเหลือ', thb(c.bal0)], ['ดอกเบี้ยเดือนแรก', thb(c.firstInt), 'red'], ['ดอกเบี้ยรวมทั้งหมด', ok ? thb(c.totalInt) : 'ไม่สิ้นสุด', 'red'], ['ยอดที่จ่ายทั้งหมด', ok ? thb(c.totalPaid) : '—']], ok ? '' : 'bad');
    },
    sum(v) { const c = wdebtCalc(v); return c.bal0 <= 0 ? 'ยังไม่มียอดหนี้' : (isFinite(c.months) ? 'ปิดหนี้ใน ' + monthsText(c.months) : 'ขั้นต่ำไม่พอปิดดอก'); }
  };
  /* ---- thour: ของชิ้นนี้ = กี่ชั่วโมงทำงาน ---- */
  function thourCalc(v) {
    const price = num(v.price), hourly = num(v.hourly);
    const hours = hourly > 0 ? price / hourly : 0;
    return { price, hourly, hours, days: hours / 8 };
  }
  const T_THOUR = {
    id: 'thour', icon: '⏰', group: 'work', name: 'แลกกี่ชั่วโมง', desc: 'ของที่อยากได้ ต้องทำงานกี่ชั่วโมง',
    fields: [{ k: 'price', label: 'ราคาของที่อยากได้', unit: '฿', step: 10 }, { k: 'hourly', label: 'รายได้ต่อชั่วโมง', unit: '฿/ชม.', step: 5 }],
    html(v) {
      const c = thourCalc(v);
      return res(c.hours > 0 ? fmt(Math.round(c.hours * 10) / 10) + '<span class="rs"> ชั่วโมง</span>' : '—',
        c.hourly <= 0 ? 'ใส่รายได้ต่อชั่วโมงก่อนนะ' : (c.hours > 0 ? 'เท่ากับทำงาน ' + fmt(Math.round(c.days * 10) / 10) + ' วัน (วันละ 8 ชม.)' : 'ใส่ราคาของที่อยากได้'),
        [['ราคาของ', thb(c.price)], ['รายได้ต่อชั่วโมง', thb(c.hourly)], ['รายได้ต่อวัน (8 ชม.)', thb(c.hourly * 8)], ['ทำงานวันละ 4 ชม.', c.hourly > 0 && c.price > 0 ? fmt(Math.round(c.hours / 4 * 10) / 10) + ' วัน' : '—']]);
    },
    sum(v) { const c = thourCalc(v); return c.hours > 0 ? 'ต้องทำงาน ' + fmt(Math.round(c.hours * 10) / 10) + ' ชม.' : 'ใส่ราคาของก่อน'; }
  };
  /* ---- tquit: ลาออกได้ไหม ---- */
  function tquitCalc(v) {
    const salary = num(v.salary), savings = num(v.savings), expense = num(v.expense), months = num(v.months);
    const run = expense > 0 ? savings / expense : Infinity;
    const need = months * expense, gap = Math.max(0, need - savings), safe = run >= months;
    return { salary, savings, expense, months, run, need, gap, safe };
  }
  const T_TQUIT = {
    id: 'tquit', icon: '🚪', group: 'work', name: 'ลาออกได้ไหม', desc: 'เงินเก็บพอใช้พักกี่เดือน ควรลาออกได้หรือยัง',
    fields: [{ k: 'salary', label: 'เงินเดือนปัจจุบัน', unit: '฿', step: 500 }, { k: 'savings', label: 'เงินเก็บที่มี', unit: '฿', step: 500 }, { k: 'expense', label: 'ค่าใช้จ่าย/เดือน', unit: '฿', step: 500 }, { k: 'months', label: 'อยากพักกี่เดือน', unit: 'เดือน', step: 1 }],
    html(v) {
      const c = tquitCalc(v);
      return res(isFinite(c.run) ? fmt(Math.floor(c.run * 10) / 10) + '<span class="rs"> เดือน</span>' : '∞<span class="rs"> เดือน</span>',
        c.expense <= 0 ? 'ใส่ค่าใช้จ่ายต่อเดือนก่อนนะ' : (c.safe ? 'ลาออกได้! เงินเก็บพอใช้พัก ' + fmt(c.months) + ' เดือนสบายๆ' : 'ยังไม่พอสำหรับพัก ' + fmt(c.months) + ' เดือน — ขาดอีก ' + thb(c.gap)),
        [['เงินเก็บ', thb(c.savings)], ['ค่าใช้จ่าย/เดือน', thb(c.expense)], ['เป้าหมายพัก', fmt(c.months) + ' เดือน'], ['เงินที่ควรมี', thb(c.need)], ['สถานะ', c.safe ? 'พอ ✓' : 'ขาด ' + thb(c.gap), c.safe ? 'green' : 'red'], ['เงินเก็บ = กี่เดือนของเงินเดือน', c.salary > 0 ? fmt(Math.floor(c.savings / c.salary * 10) / 10) + ' เดือน' : '—']]);
    },
    sum(v) { const c = tquitCalc(v); return c.expense <= 0 ? 'ใส่ค่าใช้จ่ายก่อน' : (isFinite(c.run) ? 'อยู่ได้ ' + fmt(Math.floor(c.run * 10) / 10) + ' เดือน' : 'อยู่ได้เรื่อยๆ') + (c.safe ? ' ✓' : ''); }
  };
  /* ---- tyear: บิลรายปี ---- */
  function tyearCalc(v) {
    const monthly = num(v.monthly), yearly = num(v.yearly), saving = num(v.saving);
    const perMonth = monthly + yearly / 12;
    return { monthly, yearly, saving, perMonth, perYear: perMonth * 12, need: Math.max(0, perMonth - saving), left: saving - perMonth };
  }
  const T_TYEAR = {
    id: 'tyear', icon: '📅', group: 'work', name: 'บิลรายปี', desc: 'ค่าใช้จ่ายรายปี เฉลี่ยเป็นเดือนละเท่าไหร่',
    fields: [{ k: 'monthly', label: 'ค่าบิลรายเดือนรวม', unit: '฿/เดือน', step: 50 }, { k: 'yearly', label: 'ค่าบิลรายปี (ประกัน/ต่อทะเบียน)', unit: '฿/ปี', step: 100 }, { k: 'saving', label: 'กันเงินไว้/เดือน', unit: '฿/เดือน', step: 50 }],
    html(v) {
      const c = tyearCalc(v);
      return res(thb(c.perMonth) + '<span class="rs"> /เดือน</span>',
        c.need > 0 ? 'ต้องกันเงินเพิ่มอีก ' + thb(c.need) + '/เดือน' : 'เงินที่กันไว้พอแล้ว ✓ เหลือ ' + thb(c.left) + '/เดือน',
        [['บิลรายเดือนรวม', thb(c.monthly)], ['บิลรายปีเฉลี่ย/เดือน', thb(c.yearly / 12)], ['รวมต่อเดือน', thb(c.perMonth)], ['รวมทั้งปี', thb(c.perYear)], [c.need > 0 ? 'ต้องกันเพิ่ม/เดือน' : 'เหลือ/เดือน', thb(Math.abs(c.left)), c.need > 0 ? 'red' : 'green']]);
    },
    sum(v) { return thb(tyearCalc(v).perMonth) + '/เดือน'; }
  };
  /* ---- tjob: เทียบงาน 2 ที่ ---- */
  function tjobCalc(v) {
    const mk = (s, b, o, c) => { const sal = num(s), bon = num(b), ot = num(o), ben = num(c); const year = sal * 12 + sal * bon + ot * 12 + ben * 12; return { year, month: year / 12 }; };
    const a = mk(v.sa, v.ba, v.oa, v.ca), b = mk(v.sb, v.bb, v.ob, v.cb);
    const win = a.year >= b.year ? 'A' : 'B', diff = Math.abs(a.year - b.year);
    return { a, b, win, diff };
  }
  const T_TJOB = {
    id: 'tjob', icon: '⚖️', group: 'work', name: 'เทียบงาน 2 ที่', desc: 'รวมเงินเดือน โบนัส โอที สวัสดิการ แล้วที่ไหนดีกว่า',
    fields: [{ k: 'sa', label: 'เงินเดือน A', unit: '฿', step: 500 }, { k: 'ba', label: 'โบนัส A', unit: 'เดือน', step: 0.5 }, { k: 'oa', label: 'โอที/เดือน A', unit: '฿', step: 100 }, { k: 'ca', label: 'สวัสดิการ/เดือน A', unit: '฿', step: 100 }, { k: 'sb', label: 'เงินเดือน B', unit: '฿', step: 500 }, { k: 'bb', label: 'โบนัส B', unit: 'เดือน', step: 0.5 }, { k: 'ob', label: 'โอที/เดือน B', unit: '฿', step: 100 }, { k: 'cb', label: 'สวัสดิการ/เดือน B', unit: '฿', step: 100 }],
    html(v) {
      const c = tjobCalc(v);
      return res(thb(Math.max(c.a.month, c.b.month)) + '<span class="rs"> /เดือน</span>',
        'งาน ' + c.win + ' ให้รวมมากกว่า ' + thb(c.diff) + '/ปี (' + thb(c.diff / 12) + '/เดือน)',
        [['งาน A รวม/ปี', thb(c.a.year)], ['งาน B รวม/ปี', thb(c.b.year)], ['งาน A เฉลี่ย/เดือน', thb(c.a.month)], ['งาน B เฉลี่ย/เดือน', thb(c.b.month)], ['ต่างกัน/ปี', thb(c.diff), 'green']]);
    },
    sum(v) { const c = tjobCalc(v); return 'งาน ' + c.win + ' ดีกว่า ' + thb(c.diff / 12) + '/เดือน'; }
  };
  /* ---- tfam: ให้ที่บ้าน ---- */
  function tfamCalc(v) {
    const salary = num(v.salary), pct = Math.min(100, num(v.pct)), expense = num(v.expense);
    const give = salary * pct / 100, left = salary - give - expense;
    return { salary, pct, expense, give, left };
  }
  const T_TFAM = {
    id: 'tfam', icon: '🏡', group: 'work', name: 'ให้ที่บ้าน', desc: 'ส่งเงินกลับบ้านเท่าไหร่ แล้วเหลือใช้พอไหม',
    fields: [{ k: 'salary', label: 'เงินเดือน', unit: '฿', step: 500 }, { k: 'pct', label: 'ส่งให้ที่บ้าน', unit: '% ของเงินเดือน', step: 1, max: 100 }, { k: 'expense', label: 'ค่าใช้จ่ายตัวเอง/เดือน', unit: '฿', step: 500 }],
    html(v) {
      const c = tfamCalc(v);
      return res(thb(c.give) + '<span class="rs"> /เดือน</span>',
        c.left >= 0 ? 'เหลือใช้หลังส่งบ้าน ' + thb(c.left) + '/เดือน' : 'ไม่พอ! ขาดอีก ' + thb(-c.left) + '/เดือน',
        [['เงินเดือน', thb(c.salary)], ['ส่งให้ที่บ้าน (' + fmt(c.pct) + '%)', thb(c.give)], ['ค่าใช้จ่ายตัวเอง', thb(c.expense)], ['เหลือใช้', thb(c.left), c.left >= 0 ? 'green' : 'red']], c.left >= 0 ? '' : 'bad');
    },
    sum(v) { return 'ส่ง ' + thb(tfamCalc(v).give) + '/เดือน'; }
  };

  /* ---- ttrip: ค่าเดินทาง ---- */
  function ttripCalc(v) {
    const days = num(v.days), weeks = num(v.weeks), trip = num(v.trip), extra = num(v.extra), pass = num(v.pass);
    const trips = days * weeks, perTrip = trips * trip + extra, passTotal = pass > 0 ? pass + extra : Infinity;
    const usePass = pass > 0 && passTotal < perTrip, saving = pass > 0 ? Math.abs(perTrip - passTotal) : 0;
    return { trips, perTrip, passTotal, extra, pass, best: Math.min(perTrip, passTotal), usePass, saving };
  }
  const T_TTRIP = {
    id: 'ttrip', icon: '🚌', group: 'work', name: 'ค่าเดินทาง', desc: 'ไปทำงานทุกวัน จ่ายรายเที่ยวหรือซื้อผ่านรายเดือนดี',
    fields: [{ k: 'days', label: 'ไป/สัปดาห์', unit: 'วัน', step: 1, max: 7 }, { k: 'weeks', label: 'สัปดาห์/เดือน', unit: 'สัปดาห์', step: 0.5, max: 6 }, { k: 'trip', label: 'ค่าไป-กลับ/เที่ยว', unit: '฿', step: 1 }, { k: 'extra', label: 'ค่าอื่นๆ/เดือน', unit: '฿', step: 50 }, { k: 'pass', label: 'ค่าเดือนผ่าน (0 = ไม่มี)', unit: '฿', step: 50 }],
    html(v) {
      const c = ttripCalc(v);
      return res(isFinite(c.best) ? thb(c.best) + '<span class="rs"> /เดือน</span>' : '—',
        c.best <= 0 ? 'ใส่ค่าเดินทางก่อนนะ' : (c.pass <= 0 ? 'ยังไม่ได้ใส่ค่าเดือนผ่าน — จ่ายรายเที่ยว' : (c.usePass ? 'ซื้อผ่านรายเดือนถูกกว่า ประหยัด ' + thb(c.saving) + '/เดือน' : 'จ่ายรายเที่ยวถูกกว่า ประหยัด ' + thb(c.saving) + '/เดือน')),
        [['ไป-กลับ/เดือน', fmt(c.trips) + ' เที่ยว'], ['แบบจ่ายรายเที่ยว', thb(c.perTrip)], ['แบบผ่านรายเดือน', c.pass > 0 ? thb(c.passTotal) : '—'], ['ค่าอื่นๆ/เดือน', thb(c.extra)]]);
    },
    sum(v) { const c = ttripCalc(v); return isFinite(c.best) && c.best > 0 ? thb(c.best) + '/เดือน' : 'ใส่ค่าเดินทางก่อน'; }
  };
  /* ---- tfuel: ขับรถเอง ---- */
  function tfuelCalc(v) {
    const km = num(v.km), eff = num(v.eff), fuel = num(v.fuel), other = num(v.other), transit = num(v.transit);
    const liters = eff > 0 ? km / eff : 0, fuelCost = liters * fuel, car = fuelCost + other, diff = car - transit;
    return { km, eff, fuel, other, transit, liters, fuelCost, car, diff };
  }
  const T_TFUEL = {
    id: 'tfuel', icon: '⛽', group: 'work', name: 'ขับรถเอง vs ขนส่ง', desc: 'ค่าน้ำมัน+ค่าจอด เทียบกับค่าเดินทางสาธารณะ',
    fields: [{ k: 'km', label: 'ระยะทาง/เดือน', unit: 'กม.', step: 10 }, { k: 'eff', label: 'อัตราสิ้นเปลือง', unit: 'กม./ลิตร', step: 0.5 }, { k: 'fuel', label: 'ราคาน้ำมัน', unit: '฿/ลิตร', step: 0.5 }, { k: 'other', label: 'ค่าจอด/ทางด่วน/บำรุง', unit: '฿/เดือน', step: 50 }, { k: 'transit', label: 'ขนส่งสาธารณะ/เดือน', unit: '฿', step: 50 }],
    html(v) {
      const c = tfuelCalc(v);
      return res(thb(c.car) + '<span class="rs"> /เดือน</span>',
        c.transit <= 0 ? 'ยังไม่ได้ใส่ค่าเดินทางสาธารณะ' : (c.diff <= 0 ? 'ขับเองถูกกว่า ' + thb(-c.diff) + '/เดือน' : 'ใช้ขนส่งสาธารณะถูกกว่า ' + thb(c.diff) + '/เดือน'),
        [['น้ำมันที่ใช้', fmt(c.liters) + ' ลิตร'], ['ค่าน้ำมัน', thb(c.fuelCost)], ['ค่าจอด/อื่นๆ', thb(c.other)], ['รวมขับรถเอง', thb(c.car)], ['ขนส่งสาธารณะ', c.transit > 0 ? thb(c.transit) : '—']]);
    },
    sum(v) { const c = tfuelCalc(v); return thb(c.car) + '/เดือน'; }
  };
  /* ---- tgo: ไปแบบไหนดี ---- */
  function tgoCalc(v) {
    const dist = num(v.dist);
    const list = [
      { id: 'bus', name: 'รถเมล์/สองแถว', per: num(v.bus) },
      { id: 'train', name: 'รถไฟฟ้า/รถไฟ', per: num(v.train) },
      { id: 'taxi', name: 'แท็กซี่/วิน', per: num(v.taxi) },
      { id: 'car', name: 'ขับรถเอง', per: dist * num(v.car) }
    ].filter(m => m.per > 0);
    list.sort((a, b) => a.per - b.per);
    return { dist, days: num(v.days), list, best: list[0] || null };
  }
  const T_TGO = {
    id: 'tgo', icon: '🧭', group: 'work', name: 'ไปแบบไหนดี', desc: 'เทียบค่าเดินทางแต่ละแบบต่อเที่ยวและต่อเดือน',
    fields: [{ k: 'dist', label: 'ระยะทาง', unit: 'กม.', step: 0.5 }, { k: 'days', label: 'ไป/เดือน', unit: 'เที่ยว', step: 1 }, { k: 'bus', label: 'รถเมล์/สองแถว', unit: '฿/เที่ยว', step: 1 }, { k: 'train', label: 'รถไฟฟ้า/รถไฟ', unit: '฿/เที่ยว', step: 1 }, { k: 'taxi', label: 'แท็กซี่/วิน', unit: '฿/เที่ยว', step: 5 }, { k: 'car', label: 'ขับรถเอง', unit: '฿/กม.', step: 0.5 }],
    html(v) {
      const c = tgoCalc(v);
      if (!c.best) return res('—', 'ใส่ค่าโดยสารอย่างน้อย 1 แบบก่อนนะ', []);
      return res(thb(c.best.per * c.days) + '<span class="rs"> /เดือน</span>',
        'ถูกสุด: ' + c.best.name + ' — ' + thb(c.best.per) + '/เที่ยว × ' + fmt(c.days) + ' เที่ยว',
        c.list.map(m => [m.name, thb(m.per) + '/เที่ยว → ' + thb(m.per * c.days) + '/เดือน', m === c.best ? 'green' : '']));
    },
    sum(v) { const c = tgoCalc(v); return c.best ? c.best.name + ' ' + thb(c.best.per) + '/เที่ยว' : 'ใส่ค่าโดยสารก่อน'; }
  };
  /* ---- sabs: ขาดเรียนได้อีกกี่ครั้ง ---- */
  function sabsCalc(v) {
    const total = num(v.total), maxPct = num(v.maxPct), absent = num(v.absent);
    const allowed = Math.floor(total * maxPct / 100 + 1e-9), left = allowed - absent;
    return { total, maxPct, absent, allowed, left, can: Math.max(0, left), over: Math.max(0, -left), pct: total > 0 ? absent / total * 100 : 0 };
  }
  const T_SABS = {
    id: 'sabs', icon: '📋', group: 'student', name: 'ขาดเรียนได้อีกกี่ครั้ง', desc: 'เช็กโควตาขาดเรียนก่อนเสี่ยงตกวิชา',
    fields: [{ k: 'total', label: 'คาบเรียนทั้งหมด/เทอม', unit: 'คาบ', step: 1 }, { k: 'maxPct', label: 'ขาดได้ไม่เกิน', unit: '%', step: 1, max: 100 }, { k: 'absent', label: 'ขาดไปแล้ว', unit: 'คาบ', step: 1 }],
    html(v) {
      const c = sabsCalc(v);
      return res(c.left >= 0 ? c.can + '<span class="rs"> ครั้ง</span>' : 'ครบโควตา',
        c.over > 0 ? 'ขาดเกินโควตาแล้ว ' + c.over + ' ครั้ง — เสี่ยงไม่ให้สอบ!' : (c.can > 0 ? 'ขาดได้อีก ' + c.can + ' ครั้ง จากโควตา ' + c.allowed + ' ครั้ง (' + fmt(c.maxPct) + '%)' : 'ใช้โควตาขาดครบแล้ว — ห้ามขาดอีก'),
        [['คาบเรียนทั้งหมด', fmt(c.total) + ' คาบ'], ['ขาดได้สูงสุด', c.allowed + ' ครั้ง'], ['ขาดไปแล้ว', fmt(c.absent) + ' ครั้ง (' + fmt(Math.round(c.pct * 10) / 10) + '%)'], ['ขาดได้อีก', c.can + ' ครั้ง', c.can > 0 ? 'green' : 'red']], c.over > 0 || c.can <= 0 ? 'bad' : '');
    },
    sum(v) { const c = sabsCalc(v); return c.can > 0 ? 'ขาดได้อีก ' + c.can + ' ครั้ง' : 'ครบโควตาแล้ว'; }
  };
  /* ---- sdrop: ดรอปดีไหม ---- */
  function sdropCalc(v) {
    const gpa = Math.min(4, num(v.gpa)), done = num(v.done), dropCr = num(v.dropCr), dropGrade = Math.min(4, num(v.dropGrade)), target = Math.min(4, num(v.target));
    const pts = gpa * done;
    const keep = done + dropCr > 0 ? (pts + dropCr * dropGrade) / (done + dropCr) : 0;
    const drop = done > 0 ? pts / done : gpa;
    const gain = drop - keep;
    const advice = keep >= target ? 'ไม่ต้องดรอป — เก็บไว้ก็ยังถึงเป้า ' + target.toFixed(2) : (gain > 0.0001 ? 'ถ้าเป้า ' + target.toFixed(2) + ' การดรอปช่วยดึง GPA ขึ้นได้ ' + gain.toFixed(2) : 'ดรอปแล้วแทบไม่มีผลกับ GPA');
    return { gpa, done, dropCr, dropGrade, target, keep, drop, gain, advice };
  }
  const T_SDROP = {
    id: 'sdrop', icon: '📉', group: 'student', name: 'ดรอปดีไหม', desc: 'ถ้าดรอปวิชาที่เกรดไม่ดี GPA จะเป็นเท่าไหร่',
    fields: [{ k: 'gpa', label: 'GPA ตอนนี้', step: 0.01, max: 4 }, { k: 'done', label: 'หน่วยกิตที่ผ่านแล้ว', unit: 'หน่วยกิต', step: 1 }, { k: 'dropCr', label: 'วิชาที่จะดรอป', unit: 'หน่วยกิต', step: 1 }, { k: 'dropGrade', label: 'เกรดถ้าเก็บวิชานี้', step: 0.25, max: 4 }, { k: 'target', label: 'เป้าหมาย GPA', step: 0.05, max: 4 }],
    html(v) {
      const c = sdropCalc(v);
      return res(c.keep.toFixed(2) + '<span class="rs"> ถ้าเก็บวิชานี้</span>',
        'ถ้าดรอป: ' + c.drop.toFixed(2) + ' (' + (c.gain >= 0 ? '+' : '') + c.gain.toFixed(2) + ') — ' + c.advice,
        [['GPA ตอนนี้', c.gpa.toFixed(2)], ['ถ้าเก็บวิชานี้', c.keep.toFixed(2)], ['ถ้าดรอป', c.drop.toFixed(2), c.gain > 0.0001 ? 'green' : 'red'], ['เป้าหมาย', c.target.toFixed(2)], ['คำแนะนำ', c.advice]]);
    },
    sum(v) { const c = sdropCalc(v); return 'เก็บ ' + c.keep.toFixed(2) + ' / ดรอป ' + c.drop.toFixed(2); }
  };
  /* ---- sinc: รอบเงินเข้า ---- */
  function sincCalc(v) {
    const amount = num(v.amount), balance = num(v.balance), daily = num(v.daily);
    const left = Math.max(0, K.daysUntil(v.date));
    const run = daily > 0 ? balance / daily : left;
    const canDays = balance <= 0 ? 0 : Math.floor(run + 1e-9);
    const ok = balance > 0 && (daily <= 0 || run + 1e-9 >= left);
    const short = Math.max(0, daily * left - balance), surplus = Math.max(0, balance - daily * left);
    return { amount, balance, daily, date: v.date, left, run, canDays, ok, short, surplus, safeDaily: left > 0 ? Math.floor(balance / left) : balance };
  }
  const T_SINC = {
    id: 'sinc', icon: '📆', group: 'student', name: 'รอบเงินเข้า', desc: 'เงินที่เหลือจะใช้ได้ถึงวันเงินเข้าไหม',
    fields: [{ k: 'amount', label: 'เงินที่จะเข้า', unit: '฿', step: 100 }, { k: 'balance', label: 'เงินเหลือตอนนี้', unit: '฿', step: 100 }, { k: 'daily', label: 'ใช้/วัน', unit: '฿', step: 10 }, { k: 'date', label: 'วันที่เงินเข้า', type: 'date' }],
    html(v) {
      const c = sincCalc(v);
      return res(fmt(c.canDays) + '<span class="rs"> วัน</span>',
        c.balance <= 0 ? 'เงินหมดแล้ว — รอเงินเข้า ' + K.thDateShort(c.date) + ' (อีก ' + c.left + ' วัน)' : (c.ok ? (c.left <= 0 ? 'ถึงวันเงินเข้าแล้ว! เงินเข้าวันนี้ ' + thb(c.amount) : 'รอดถึงวันเงินเข้า! ใช้ได้อีก ' + c.left + ' วัน จะเหลือ ' + thb(c.surplus)) : 'จะหมดก่อนวันเงินเข้า ' + K.thDateShort(c.date) + ' (' + c.left + ' วัน) — ต้องใช้ไม่เกิน ' + thb(c.safeDaily) + '/วัน'),
        [['วันที่เงินเข้า', K.thDateShort(c.date) + ' (อีก ' + c.left + ' วัน)'], ['เงินที่จะเข้า', thb(c.amount)], ['เงินเหลือตอนนี้', thb(c.balance)], ['ใช้/วัน', thb(c.daily)]]
          .concat(c.left > 1 ? [['ใช้ได้ไม่เกิน/วัน', thb(c.safeDaily), c.ok ? 'green' : 'red']] : [])
          .concat([['สถานะ', c.ok ? 'รอด ✓' : 'ขาด ' + thb(c.short), c.ok ? 'green' : 'red']]), c.ok ? '' : 'bad');
    },
    sum(v) { const c = sincCalc(v); return c.ok ? 'รอด ✓ ใช้ได้อีก ' + c.canDays + ' วัน' : 'ไม่รอด — ขาด ' + thb(c.short); }
  };
  /* ---- sterm: ก้อนใหญ่เทอมนี้ ---- */
  function stermCalc(v) {
    const months = Math.max(1, num(v.months)), tuition = num(v.tuition), rent = num(v.rent), food = num(v.food), other = num(v.other), saved = num(v.saved);
    const living = (rent + food + other) * months, total = tuition + living, need = Math.max(0, total - saved), perMonth = need / months;
    return { months, tuition, rent, food, other, saved, living, total, need, perMonth, extra: saved - total };
  }
  const T_STERM = {
    id: 'sterm', icon: '🎒', group: 'student', name: 'ก้อนใหญ่เทอมนี้', desc: 'ค่าเทอม+ค่าอยู่ ค่ากิน ต้องเก็บเดือนละเท่าไหร่',
    fields: [{ k: 'months', label: 'เทอมนี้ยาว', unit: 'เดือน', step: 1 }, { k: 'tuition', label: 'ค่าเทอม', unit: '฿', step: 500 }, { k: 'rent', label: 'ค่าหอ/เดือน', unit: '฿', step: 100 }, { k: 'food', label: 'ค่ากิน/เดือน', unit: '฿', step: 100 }, { k: 'other', label: 'อื่นๆ/เดือน', unit: '฿', step: 100 }, { k: 'saved', label: 'เก็บไว้แล้ว', unit: '฿', step: 500 }],
    html(v) {
      const c = stermCalc(v);
      return res(thb(c.total),
        c.need > 0 ? 'ต้องเก็บเพิ่มอีก ' + thb(c.need) + ' → เดือนละ ' + thb(c.perMonth) : 'เก็บไว้ครบแล้ว! เหลือ ' + thb(c.extra),
        [['ค่าเทอม', thb(c.tuition)], ['ค่าอยู่/กิน/อื่นๆ', thb(c.living) + ' (' + c.months + ' เดือน)'], ['รวมทั้งเทอม', thb(c.total)], ['เก็บไว้แล้ว', thb(c.saved)], [c.need > 0 ? 'ต้องเก็บเพิ่ม/เดือน' : 'เหลือ', thb(c.need > 0 ? c.perMonth : c.extra), c.need > 0 ? 'red' : 'green']]);
    },
    sum(v) { const c = stermCalc(v); return c.need > 0 ? 'ต้องเก็บเพิ่ม ' + thb(c.need) : 'เก็บครบแล้ว ✓'; }
  };
  /* ---- smove: ย้ายเข้าหอ ---- */
  function smoveCalc(v) {
    const rent = num(v.rent), depM = num(v.depositMonths), setup = num(v.setup), utils = num(v.utils), transport = num(v.transport), current = num(v.current), budget = num(v.budget), savings = num(v.savings);
    const deposit = rent * depM, upfront = deposit + rent + setup, monthly = rent + utils + transport, diff = monthly - current, left = budget - monthly, gap = Math.max(0, upfront - savings);
    return { rent, depM, setup, utils, transport, current, budget, savings, deposit, upfront, monthly, diff, left, gap, afford: savings >= upfront };
  }
  const T_SMOVE = {
    id: 'smove', icon: '🔑', group: 'student', name: 'ย้ายเข้าหอ', desc: 'เงินที่ต้องเตรียมวันแรก และค่าใช้จ่ายต่อเดือนหลังย้าย',
    fields: [{ k: 'rent', label: 'ค่าเช่า/เดือน', unit: '฿', step: 100 }, { k: 'depositMonths', label: 'ค่ามัดจำ', unit: 'เดือน', step: 1 }, { k: 'setup', label: 'ของใช้/เปิดห้อง', unit: '฿', step: 100 }, { k: 'utils', label: 'น้ำ/ไฟ/เน็ต/เดือน', unit: '฿', step: 50 }, { k: 'transport', label: 'ค่าเดินทาง/เดือน', unit: '฿', step: 50 }, { k: 'current', label: 'ค่าที่พักเดิม/เดือน', unit: '฿', step: 100 }, { k: 'budget', label: 'งบ/เดือนที่มี', unit: '฿', step: 500 }, { k: 'savings', label: 'เงินเก็บที่มี', unit: '฿', step: 500 }],
    html(v) {
      const c = smoveCalc(v);
      return res(thb(c.upfront),
        c.afford ? 'เงินเก็บพอจ่ายวันแรก ✓ เหลือ ' + thb(c.savings - c.upfront) : 'ยังขาดอีก ' + thb(c.gap) + ' ก่อนย้าย',
        [['มัดจำ ' + c.depM + ' เดือน', thb(c.deposit)], ['ค่าเช่าเดือนแรก', thb(c.rent)], ['ของใช้/เปิดห้อง', thb(c.setup)], ['อยู่ต่อเดือน (เช่า+น้ำไฟ+เดินทาง)', thb(c.monthly)], ['เทียบที่พักเดิม', c.diff <= 0 ? 'ถูกกว่า ' + thb(-c.diff) + '/เดือน' : 'แพงขึ้น ' + thb(c.diff) + '/เดือน', c.diff <= 0 ? 'green' : 'red'], ['เหลือจากงบ/เดือน', thb(c.left), c.left >= 0 ? 'green' : 'red']], c.afford ? '' : 'bad');
    },
    sum(v) { return 'ต้องเตรียม ' + thb(smoveCalc(v).upfront); }
  };

  const EXTRA = [T_WDEBT, T_THOUR, T_TQUIT, T_TYEAR, T_TJOB, T_TFAM, T_TTRIP, T_TFUEL, T_TGO, T_SABS, T_SDROP, T_SINC, T_STERM, T_SMOVE];
  const LIST = [
    { id: 'dorm', icon: '🏠', group: 'student', name: 'ค่าหอ', desc: 'เทียบ 2 ห้อง หารค่าไฟ/น้ำ/เน็ตต่อคน', render: renderDorm },
    { id: 'gpa', icon: '🎓', group: 'student', name: 'เกรดเทอมนี้', desc: 'คำนวณ GPA และดูว่าถึงเป้าหรือยัง', render: renderGpa },
    { id: 'debt', icon: '💳', group: 'student', name: 'ผ่อนของ / หนี้', desc: 'คำนวณค่างวดและดอกเบี้ยรวม', render: renderDebt },
    { id: 'tax', icon: '💼', group: 'work', name: 'เงินเดือน / โอที / ภาษี', desc: 'ประเมินรายได้สุทธิและภาษีหัก ณ ที่จ่าย', render: renderTax }
  ].concat(EXTRA.map(t => ({ id: t.id, icon: t.icon, group: t.group, name: t.name, desc: t.desc, render: root => renderSimple(root, t) })));
  const toolSaved = {
    dorm: d => 'ห้องถูกกว่า ' + (roomTotal(d.a).each <= roomTotal(d.b).each ? (d.a.name || 'A') : (d.b.name || 'B')),
    gpa: g => { const c = gpaCalc(g); return c.cr ? 'GPA ' + c.gpa.toFixed(2) + ' / ' + c.target.toFixed(2) : 'ยังไม่มีวิชา'; },
    debt: d => { const c = debtCalc(d); return c.P > 0 ? '฿' + fmt(c.monthly) + '/เดือน × ' + c.n + ' งวด' : 'ยังไม่มียอด'; },
    tax: t => { const c = taxCalc(t); return 'สุทธิ ฿' + fmt(c.net) + '/เดือน'; }
  };
  for (const t of EXTRA) toolSaved[t.id] = v => t.sum(v);
  function summary(id) { return toolSaved[id] ? toolSaved[id](K.state.tools[id]) : ''; }
  function open(id, root) { const tool = LIST.find(x => x.id === id); if (tool) tool.render(root); }
  function renderCampus(root) { renderDorm(root); renderGpa(root); }

  window.KRTools = {
    LIST, open, summary, renderCampus,
    calc: { dorm: roomTotal, gpa: gpaCalc, debt: debtCalc, tax: taxCalc, wdebt: wdebtCalc, thour: thourCalc, tquit: tquitCalc, tyear: tyearCalc, tjob: tjobCalc, tfam: tfamCalc, ttrip: ttripCalc, tfuel: tfuelCalc, tgo: tgoCalc, sabs: sabsCalc, sdrop: sdropCalc, sinc: sincCalc, sterm: stermCalc, smove: smoveCalc }
  };
})();
