/* กระเป๋ารอด — dorm & grade pages (hero + embedded calculators + grade cutoffs) */
(function () {
  'use strict';
  const K = window.KR, S = () => K.state, esc = K.escapeHtml, fmt = K.fmt;
  window.KRPages = window.KRPages || {};

  /* ================= Dorm page ================= */
  function dormHero() {
    const d = S().tools.dorm, calc = KRTools.calc.dorm;
    const A = calc(d.a), B = calc(d.b);
    const aWin = A.each <= B.each, win = aWin ? d.a : d.b;
    return { low: Math.min(A.each, B.each), diff: Math.abs(A.each - B.each), winName: win.name || (aWin ? 'ห้อง A' : 'ห้อง B') };
  }
  function dormSubHtml() {
    const h = dormHero();
    return h.diff < 0.01 ? 'ทั้งสองห้องเฉลี่ยเท่ากัน' : 'ถูกกว่า: ' + esc(h.winName) + ' — ประหยัด ฿' + fmt(h.diff) + '/เดือน (฿' + fmt(h.diff * 12) + '/ปี)';
  }
  function paintDormHero(root) {
    const h = dormHero();
    const n = root.querySelector('#dormHeroNum'), s = root.querySelector('#dormHeroSub');
    if (n) n.innerHTML = '<span class="cur">฿</span>' + fmt(h.low) + '<span class="rs"> /คน</span>';
    if (s) s.innerHTML = dormSubHtml();
  }
  function renderDorm() {
    const h = dormHero();
    return '<div class="hero card page-hero">' +
      '<div class="hero-top"><div class="grow"><div class="hero-label">ค่าหอถูกสุด (หารต่อคน)</div><div class="big-num" id="dormHeroNum"><span class="cur">฿</span>' + fmt(h.low) + '<span class="rs"> /คน</span></div><div class="big-sub" id="dormHeroSub">' + dormSubHtml() + '</div></div>' + KRUI.heroArt('dorm') + '</div>' +
      '<div class="hero-edit static mt8">🏠 เทียบค่าห้อง A กับ B หารค่าไฟ/น้ำ/เน็ตต่อคน</div>' +
      '</div>' +
      '<div class="card plain"><div class="card-title"><span>เทียบค่าห้อง 2 ห้อง</span><small>ผลลัพธ์อัปเดตทันที</small></div><div id="dormTool"></div></div>' +
      KRUI.strip(['tyear', 'ttrip', 'smove'], { title: 'เรื่องหอๆ ใกล้ตัว', all: true }) +
      '<div class="banner">🏠 ใส่ค่าห้องทั้งสองแบบในเครื่องมือด้านบน ตัวเลขทุกอย่างเก็บไว้ในเครื่องนี้เท่านั้น</div>';
  }
  function mountDorm(root) {
    const box = root.querySelector('#dormTool');
    KRTools.open('dorm', box);
    const paint = () => paintDormHero(root);
    box.addEventListener('input', paint);
    box.addEventListener('click', paint);
  }
  window.KRPages.dorm = renderDorm;
  window.KRPages.ondorm = mountDorm;

  /* ================= Grade page ================= */
  const PLAIN_KEYS = ['A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F'];
  const MINUS_KEYS = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'];
  function gpaSubHtml() {
    const c = KRTools.calc.gpa(S().tools.gpa);
    if (!c.cr) return 'เพิ่มวิชาก่อนนะ';
    return c.gpa >= c.target ? 'ถึงเป้า ' + c.target.toFixed(2) + ' แล้ว! เกินเป้า ' + (c.gpa - c.target).toFixed(2) : 'ยังขาดอีก ' + (c.target - c.gpa).toFixed(2) + ' จากเป้า ' + c.target.toFixed(2);
  }
  function paintGpaHero(root) {
    const c = KRTools.calc.gpa(S().tools.gpa);
    const n = root.querySelector('#gpaHeroNum'), s = root.querySelector('#gpaHeroSub');
    if (n) n.textContent = c.cr ? c.gpa.toFixed(2) : '—';
    if (s) s.textContent = gpaSubHtml();
  }
  function cutoffRowsHtml() {
    const g = S().tools.gpa;
    const keys = g.cutoffsMode === 'minus' ? MINUS_KEYS : PLAIN_KEYS;
    return keys.map(k => '<label class="cut-item"><span class="cut-grade">' + k + '</span><input class="input" type="number" min="0" max="100" step="1" inputmode="decimal" data-cut="' + k + '" value="' + esc(g.cutoffs[k]) + '"><span class="unit">%</span></label>').join('');
  }
  function renderGrade() {
    const g = S().tools.gpa, c = KRTools.calc.gpa(g);
    return '<div class="hero card page-hero">' +
      '<div class="hero-top"><div class="grow"><div class="hero-label">GPA เทอมนี้</div><div class="big-num" id="gpaHeroNum">' + (c.cr ? c.gpa.toFixed(2) : '—') + '</div><div class="big-sub" id="gpaHeroSub">' + esc(gpaSubHtml()) + '</div></div>' + KRUI.heroArt('grade') + '</div>' +
      '<div class="hero-edit static mt8">🎓 เป้าหมาย GPA ' + Number(g.target || 0).toFixed(2) + ' / 4.00</div>' +
      '</div>' +
      '<div class="card plain"><div class="card-title"><span>คำนวณ GPA</span><small>บันทึกอัตโนมัติ</small></div><div id="gpaTool"></div></div>' +
      '<div class="card plain" id="cutoffCard"><div class="card-title"><span>เกณฑ์คะแนนตัดเกรด</span><small>ใช้เทียบคะแนนในวิชา</small></div>' +
        '<div class="seg" id="cutMode"><button type="button" data-cutmode="plain" class="' + (g.cutoffsMode !== 'minus' ? 'on' : '') + '">แบบปกติ (A, B+, B)</button><button type="button" data-cutmode="minus" class="' + (g.cutoffsMode === 'minus' ? 'on' : '') + '">แบบมีตัวลบ (A-, B-)</button></div>' +
        '<div class="cut-grid mt12" id="cutGrid">' + cutoffRowsHtml() + '</div>' +
        '<div class="about-note">คะแนนขั้นต่ำ (%) ที่จะได้แต่ละเกรด — เกรด GPA ยังคิดตามมาตรฐาน A=4, B+=3.5, B=3, C+=2.5, C=2, D+=1.5, D=1, F=0</div>' +
      '</div>' +
      KRUI.strip(['sabs', 'sdrop', 'tax', 'tjob', 'tgo'], { title: 'เรื่องเรียนและงาน', all: true }) +
      '<div class="banner">🎓 ตัวเลขทั้งหมดคำนวณและเก็บไว้ในเครื่องนี้เท่านั้น</div>';
  }
  function mountGrade(root) {
    const box = root.querySelector('#gpaTool');
    KRTools.open('gpa', box);
    const paint = () => paintGpaHero(root);
    box.addEventListener('input', paint);
    box.addEventListener('change', paint);
    box.addEventListener('click', paint);
    const grid = root.querySelector('#cutGrid');
    const bindCuts = () => grid.querySelectorAll('[data-cut]').forEach(inp => inp.addEventListener('input', () => {
      const k = inp.dataset.cut;
      S().tools.gpa.cutoffs[k] = Math.max(0, Math.min(100, K.parseNum(inp.value))); K.save();
    }));
    root.querySelectorAll('[data-cutmode]').forEach(b => b.addEventListener('click', () => {
      S().tools.gpa.cutoffsMode = b.dataset.cutmode === 'minus' ? 'minus' : 'plain'; K.save();
      root.querySelectorAll('[data-cutmode]').forEach(x => x.classList.toggle('on', x === b));
      grid.innerHTML = cutoffRowsHtml(); bindCuts();
    }));
    bindCuts();
  }
  window.KRPages.grade = renderGrade;
  window.KRPages.ongrade = mountGrade;
})();
