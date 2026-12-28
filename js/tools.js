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

  const LIST = [
    { id: 'dorm', icon: '🏠', name: 'ค่าหอ', desc: 'เทียบ 2 ห้อง หารค่าไฟ/น้ำ/เน็ตต่อคน', render: renderDorm },
    { id: 'gpa', icon: '🎓', name: 'เกรดเทอมนี้', desc: 'คำนวณ GPA และดูว่าถึงเป้าหรือยัง', render: renderGpa },
    { id: 'debt', icon: '💳', name: 'ผ่อนของ / หนี้', desc: 'คำนวณค่างวดและดอกเบี้ยรวม', render: renderDebt },
    { id: 'tax', icon: '💼', name: 'เงินเดือน / โอที / ภาษี', desc: 'ประเมินรายได้สุทธิและภาษีหัก ณ ที่จ่าย', render: renderTax }
  ];
  const toolSaved = {
    dorm: d => 'ห้องถูกกว่า ' + (roomTotal(d.a).each <= roomTotal(d.b).each ? (d.a.name || 'A') : (d.b.name || 'B')),
    gpa: g => { const c = gpaCalc(g); return c.cr ? 'GPA ' + c.gpa.toFixed(2) + ' / ' + c.target.toFixed(2) : 'ยังไม่มีวิชา'; },
    debt: d => { const c = debtCalc(d); return c.P > 0 ? '฿' + fmt(c.monthly) + '/เดือน × ' + c.n + ' งวด' : 'ยังไม่มียอด'; },
    tax: t => { const c = taxCalc(t); return 'สุทธิ ฿' + fmt(c.net) + '/เดือน'; }
  };
  function summary(id) { return toolSaved[id](K.state.tools[id]); }
  function open(id, root) { const tool = LIST.find(x => x.id === id); if (tool) tool.render(root); }

  window.KRTools = { LIST, open, summary, calc: { dorm: roomTotal, gpa: gpaCalc, debt: debtCalc, tax: taxCalc } };
})();
