/* กระเป๋ารอด — original 3D clay-style mascot, outfits, hairstyles and icons (all original SVG) */
(function () {
  'use strict';
  const OUTFITS = [
    { id: 'uni', name: 'ชุดนักศึกษา' },
    { id: 'dorm', name: 'ชุดเด็กหอ' },
    { id: 'shop', name: 'เสื้อช็อป' },
    { id: 'hood', name: 'ฮู้ดดี้' },
    { id: 'cafe', name: 'สายคาเฟ่' },
    { id: 'ball', name: 'เสื้อบอล' },
    { id: 'scot', name: 'เชิ้ตลายสก็อต' },
    { id: 'club', name: 'แจ็กเก็ตคณะ' },
    { id: 'coat', name: 'เสื้อกาวน์' }
  ];
  const HAIRS = {
    girl: [['L', 'ยาวหน้าม้า'], ['P', 'หางม้า'], ['O', 'บ๊อบ'], ['E', 'สั้นทัดหู']],
    boy: [['W', 'วูล์ฟคัต'], ['H', 'มัดจุก'], ['N', 'คอมมา'], ['T', 'ครอปสั้น']]
  };
  const DEFS = '<defs>' +
    '<radialGradient id="mSkin" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#ffe6d2"/><stop offset=".55" stop-color="#ffd0b0"/><stop offset="1" stop-color="#f2ae86"/></radialGradient>' +
    '<radialGradient id="mSkin2" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffe9d8"/><stop offset=".6" stop-color="#ffd4b6"/><stop offset="1" stop-color="#f0aa82"/></radialGradient>' +
    '<radialGradient id="mHair" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#7a4a37"/><stop offset=".45" stop-color="#4a2a20"/><stop offset="1" stop-color="#2a1511"/></radialGradient>' +
    '<linearGradient id="mHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7c9ff"/><stop offset="1" stop-color="#a896f5"/></linearGradient>' +
    '<radialGradient id="mHi" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="mEye" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#5a3426"/><stop offset=".6" stop-color="#2e1712"/><stop offset="1" stop-color="#1a0c09"/></radialGradient>' +
    '<linearGradient id="mShoeShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '</defs>';

  function prof(p) {
    p = p && typeof p === 'object' ? p : {};
    const gender = p.gender === 'boy' ? 'boy' : 'girl';
    const hairList = HAIRS[gender];
    const hair = hairList.some(h => h[0] === p.hair) ? p.hair : hairList[0][0];
    const outfit = OUTFITS.some(o => o.id === p.outfit) ? p.outfit : 'uni';
    return { gender, hair, outfit };
  }

  function outfitCfg(P) {
    const g = P.gender === 'girl';
    switch (P.outfit) {
      case 'dorm': return { top: '#b9a7ff', sleeve: '#b9a7ff', edge: '#9c88ef', bottom: '#5f6fe0', type: 'shorts', shoes: '#ffd166', sole: '#e9a92e', long: true };
      case 'shop': return { top: '#f28c28', sleeve: '#f28c28', edge: '#cf6f12', bottom: '#3f4d6e', type: 'pants', shoes: '#6b4226', sole: '#efe3d2', long: true };
      case 'hood': return { top: '#f2b441', sleeve: '#f2b441', edge: '#d29222', bottom: '#6f8f5f', type: 'pants', shoes: '#fffaf2', sole: '#d8cdbd', long: true };
      case 'cafe': return { top: '#8b5e3c', sleeve: '#8b5e3c', edge: '#6e472a', bottom: '#3d3a44', type: 'pants', shoes: '#6b4226', sole: '#efe3d2', long: true };
      case 'ball': return { top: '#43bfa0', sleeve: '#43bfa0', edge: '#2d9780', bottom: '#f7f4ea', type: 'shorts', shoes: '#2f6f5e', sole: '#e9f4ee', long: false };
      case 'scot': return { top: '#e57361', sleeve: '#e57361', edge: '#bd5646', bottom: '#4a6fa5', type: 'pants', shoes: '#6b4226', sole: '#efe3d2', long: true };
      case 'club': return { top: '#2f9e6e', sleeve: '#fff3df', edge: '#227a54', bottom: '#2d3350', type: 'pants', shoes: '#fffaf2', sole: '#d8cdbd', long: true };
      case 'coat': return { top: '#f9fbff', sleeve: '#f9fbff', edge: '#d8e0ea', bottom: '#7fb3d5', type: 'pants', shoes: '#fffaf2', sole: '#d8cdbd', long: true };
      default: return { top: '#fffaf2', sleeve: '#fffaf2', edge: '#e4dccb', bottom: '#2f3b6b', type: g ? 'skirt' : 'pants', shoes: '#e3473f', sole: '#b92d2a', long: false };
    }
  }

  function shoe(x, fill, sole) {
    return '<g><rect x="' + x + '" y="232" width="25" height="13" rx="6.5" fill="' + fill + '"/>' +
      '<rect x="' + x + '" y="240" width="25" height="5" rx="2.5" fill="' + sole + '"/>' +
      '<rect x="' + (x + 4) + '" y="234" width="12" height="3" rx="1.5" fill="#fff" opacity=".38"/></g>';
  }

  function hairBack(hair) {
    switch (hair) {
      case 'L': return '<path d="M50 106 Q40 164 56 194 Q70 200 80 186 L77 110 Z" fill="url(#mHair)"/><path d="M170 106 Q180 164 164 194 Q150 200 140 186 L143 110 Z" fill="url(#mHair)"/>' +
        '<path d="M56 92 Q54 160 66 182 Q84 164 78 108 Z" fill="#fff" opacity=".06"/>';
      case 'P': return '<path d="M150 58 Q186 44 198 76 Q208 106 186 128 Q174 140 162 126 Q178 104 168 86 Q160 72 142 74 Z" fill="url(#mHair)"/>' +
        '<path d="M178 66 Q188 76 188 92" fill="none" stroke="#8a5a44" stroke-width="3" stroke-linecap="round" opacity=".45"/>';
      case 'O': return '<path d="M54 108 Q46 152 72 164 Q110 174 148 164 Q174 152 166 108 Z" fill="url(#mHair)"/>' +
        '<path d="M62 128 Q60 146 72 154" fill="none" stroke="#8a5a44" stroke-width="3" stroke-linecap="round" opacity=".4"/>';
      case 'E': return '<path d="M58 104 Q52 140 68 150 Q76 148 74 126 Z" fill="url(#mHair)"/>';
      case 'W': return '<path d="M58 106 Q54 142 68 154 Q92 160 110 150 Q128 160 152 154 Q166 142 162 106 Z" fill="url(#mHair)"/>';
      case 'H': return '<circle cx="111" cy="44" r="22" fill="url(#mHair)"/><circle cx="102" cy="36" r="7" fill="#fff" opacity=".16"/>';
      case 'N': return '<path d="M60 108 Q58 140 74 146 Q80 140 76 116 Z" fill="url(#mHair)"/>';
      default: return '<path d="M62 108 Q60 134 74 142 Q80 136 76 116 Z" fill="url(#mHair)"/>';
    }
  }

  function hairFront(hair) {
    const hl = '<path d="M78 70 Q98 58 126 64" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".16"/>';
    switch (hair) {
      case 'L': return '<path d="M56 100 Q56 48 110 46 Q164 48 164 100 Q152 80 136 84 Q124 96 112 80 Q98 96 84 84 Q68 82 56 100 Z" fill="url(#mHair)"/>' +
        '<path d="M58 92 Q52 132 62 154 Q70 156 74 140 Q70 112 76 92 Z" fill="url(#mHair)"/><path d="M162 92 Q168 132 158 154 Q150 156 146 140 Q150 112 144 92 Z" fill="url(#mHair)"/>' + hl;
      case 'P': return '<path d="M57 100 Q56 48 110 46 Q162 48 164 94 Q148 78 134 70 Q128 92 112 74 Q96 94 82 78 Q68 82 57 100 Z" fill="url(#mHair)"/>' +
        '<path d="M58 94 Q54 128 64 148 Q72 148 74 130 Q70 110 74 94 Z" fill="url(#mHair)"/>' +
        '<ellipse cx="146" cy="66" rx="10" ry="6" fill="#ffb703" transform="rotate(-28 146 66)"/><circle cx="146" cy="66" r="3.5" fill="#fff3c4"/>' + hl;
      case 'O': return '<path d="M56 102 Q56 48 110 46 Q164 48 164 102 Q152 84 132 88 Q122 80 112 90 Q100 80 88 88 Q68 84 56 102 Z" fill="url(#mHair)"/>' +
        '<path d="M58 96 Q52 126 64 140 Q72 138 72 122 Q68 108 74 94 Z" fill="url(#mHair)"/><path d="M162 96 Q168 126 156 140 Q148 138 148 122 Q152 108 146 94 Z" fill="url(#mHair)"/>' + hl;
      case 'E': return '<path d="M60 98 Q60 48 112 46 Q160 50 164 92 Q150 76 134 82 Q120 92 108 78 Q94 90 80 80 Q68 84 60 98 Z" fill="url(#mHair)"/>' +
        '<path d="M62 96 Q56 120 66 134 Q74 132 72 116 Z" fill="url(#mHair)"/><rect x="142" y="76" width="16" height="6" rx="3" fill="#ffb703" transform="rotate(22 150 79)"/>' + hl;
      case 'W': return '<path d="M56 102 Q54 48 110 46 Q166 48 164 102 Q154 86 142 92 Q136 78 122 88 Q112 70 100 86 Q86 74 78 90 Q66 88 56 102 Z" fill="url(#mHair)"/>' +
        '<path d="M60 96 Q54 128 62 146 Q70 142 70 124 Z" fill="url(#mHair)"/><path d="M162 96 Q168 128 160 146 Q152 142 152 124 Z" fill="url(#mHair)"/>' + hl;
      case 'H': return '<path d="M57 100 Q56 50 110 48 Q162 50 164 98 Q150 82 132 82 Q118 92 106 76 Q92 92 80 82 Q68 84 57 100 Z" fill="url(#mHair)"/>' +
        '<path d="M60 96 Q56 120 66 132 Q72 128 72 114 Z" fill="url(#mHair)"/><ellipse cx="146" cy="72" rx="6" ry="3" fill="#ffb703" transform="rotate(-30 146 72)"/>' + hl;
      case 'N': return '<path d="M58 100 Q58 50 110 47 Q160 50 164 96 Q146 76 124 82 Q112 96 98 80 Q84 86 70 82 Q62 90 58 100 Z" fill="url(#mHair)"/>' +
        '<path d="M140 78 Q154 88 160 106 Q148 102 140 92 Z" fill="url(#mHair)"/>' + hl;
      default: return '<path d="M58 98 Q60 50 110 47 Q162 50 164 98 Q152 82 136 86 Q122 78 112 88 Q98 78 86 86 Q68 84 58 98 Z" fill="url(#mHair)"/>' +
        '<path d="M72 58 Q84 50 96 52 M118 52 Q134 52 146 62" fill="none" stroke="#8a5a44" stroke-width="3" stroke-linecap="round" opacity=".4"/>' + hl;
    }
  }

  function outfitBody(P, C) {
    let s = '';
    /* legs + bottoms */
    if (C.type === 'skirt') {
      s += '<rect x="91" y="214" width="12" height="20" rx="5" fill="url(#mSkin)"/><rect x="117" y="214" width="12" height="20" rx="5" fill="url(#mSkin)"/>' +
        '<rect x="91" y="223" width="12" height="12" rx="3" fill="#fffaf2"/><rect x="117" y="223" width="12" height="12" rx="3" fill="#fffaf2"/>' +
        shoe(88, C.shoes, C.sole) + shoe(107, C.shoes, C.sole) +
        '<path d="M80 196 L140 196 L155 224 Q110 240 65 224 Z" fill="' + C.bottom + '"/>' +
        '<path d="M92 202 L86 227 M110 202 L110 232 M128 202 L134 227" stroke="#fff" stroke-opacity=".22" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M80 199 Q110 208 140 199" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>';
    } else if (C.type === 'shorts') {
      s += '<rect x="89" y="214" width="14" height="20" rx="6" fill="url(#mSkin)"/><rect x="117" y="214" width="14" height="20" rx="6" fill="url(#mSkin)"/>' +
        '<rect x="91" y="224" width="12" height="10" rx="3" fill="#fffaf2"/><rect x="117" y="224" width="12" height="10" rx="3" fill="#fffaf2"/>' +
        shoe(88, C.shoes, C.sole) + shoe(107, C.shoes, C.sole) +
        '<path d="M82 196 H138 L144 222 Q128 228 113 220 Q96 228 76 222 Z" fill="' + C.bottom + '"/>' +
        '<path d="M110 206 V222" stroke="#000" stroke-opacity=".12" stroke-width="2.5"/>';
    } else {
      s += '<rect x="86" y="198" width="22" height="40" rx="9" fill="' + C.bottom + '"/><rect x="112" y="198" width="22" height="40" rx="9" fill="' + C.bottom + '"/>' +
        '<rect x="91" y="204" width="3" height="26" rx="1.5" fill="#fff" opacity=".16"/>' +
        shoe(84, C.shoes, C.sole) + shoe(111, C.shoes, C.sole);
    }
    /* arms */
    if (C.long) {
      s += '<path d="M84 168 Q66 176 60 206" fill="none" stroke="' + C.sleeve + '" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M136 168 Q154 176 160 206" fill="none" stroke="' + C.sleeve + '" stroke-width="15" stroke-linecap="round"/>' +
        '<circle cx="59" cy="211" r="9" fill="url(#mSkin2)"/><circle cx="161" cy="211" r="9" fill="url(#mSkin2)"/>';
    } else {
      s += '<path d="M78 178 Q64 188 61 208" fill="none" stroke="url(#mSkin2)" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M142 178 Q156 188 159 208" fill="none" stroke="url(#mSkin2)" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M86 167 Q68 172 63 190" fill="none" stroke="' + C.sleeve + '" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M134 167 Q152 172 157 190" fill="none" stroke="' + C.sleeve + '" stroke-width="16" stroke-linecap="round"/>' +
        '<circle cx="60" cy="211" r="9" fill="url(#mSkin2)"/><circle cx="160" cy="211" r="9" fill="url(#mSkin2)"/>';
    }
    /* torso */
    s += '<path d="M80 166 Q80 160 88 160 H132 Q140 160 140 166 L140 200 Q110 209 80 200 Z" fill="' + C.top + '"/>' +
      '<path d="M86 164 Q86 160 92 160 H102 Q96 172 94 202 L84 200 Z" fill="#fff" opacity=".18"/>';
    if (C.long && P.outfit === 'hood') {
      s += '<path d="M80 170 Q110 154 140 170 Q136 184 110 180 Q84 184 80 170 Z" fill="' + C.edge + '"/>' +
        '<path d="M92 196 Q110 190 128 196 L126 205 Q110 210 94 205 Z" fill="' + C.edge + '" opacity=".7"/>' +
        '<path d="M103 168 V184 M117 168 V184" stroke="#fff3d0" stroke-width="3" stroke-linecap="round"/><circle cx="103" cy="186" r="2.6" fill="#fff3d0"/><circle cx="117" cy="186" r="2.6" fill="#fff3d0"/>';
    }
    if (P.outfit === 'uni') {
      s += '<path d="M98 160 L110 172 L122 160 Z" fill="#2f3b6b"/><path d="M110 172 V200" stroke="#d9d2c2" stroke-width="2"/>' +
        '<circle cx="110" cy="181" r="2" fill="#c9c2b4"/><circle cx="110" cy="190" r="2" fill="#c9c2b4"/>' +
        '<circle cx="126" cy="178" r="5" fill="#e3473f"/><path d="M123 178 H129 M126 175 V181" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
    }
    if (P.outfit === 'shop') {
      s += '<path d="M84 178 H136 V186 H84 Z" fill="#fff3c4" opacity=".85"/>' +
        '<rect x="114" y="176" width="16" height="16" rx="3" fill="#cf6f12"/><path d="M118 180 V188 M122 180 V188 M126 180 V188" stroke="#ffe0b0" stroke-width="1.8"/>' +
        '<circle cx="92" cy="176" r="3" fill="#fff3c4"/><circle cx="92" cy="190" r="3" fill="#fff3c4"/>';
    }
    if (P.outfit === 'cafe') {
      s += '<path d="M90 180 H130 V198 Q110 206 90 198 Z" fill="#5f3d24"/>' +
        '<path d="M101 186 H119 V194 Q110 200 101 194 Z" fill="#fff3df"/><path d="M119 187 Q125 188 119 193" fill="none" stroke="#fff3df" stroke-width="2.4"/>' +
        '<path d="M94 172 L110 166 L126 172" fill="none" stroke="#fff3df" stroke-width="2.5" stroke-linecap="round"/>';
    }
    if (P.outfit === 'ball') {
      s += '<path d="M110 162 V203" stroke="#fff" stroke-width="5" opacity=".85"/>' +
        '<text x="110" y="192" text-anchor="middle" font-size="22" font-weight="900" font-family="Inter,Arial" fill="#fff">7</text>';
    }
    if (P.outfit === 'scot') {
      s += '<path d="M92 162 V202 M100 162 V204 M120 162 V204 M128 162 V202" stroke="#7a2f26" stroke-width="2.5" opacity=".45"/>' +
        '<path d="M82 176 H138 M82 190 H138" stroke="#ffe1c4" stroke-width="2" opacity=".5"/>' +
        '<path d="M98 160 L110 172 L122 160 Z" fill="#bd5646"/>';
    }
    if (P.outfit === 'club') {
      s += '<path d="M110 164 V202" stroke="#1c5f41" stroke-width="2.5"/><circle cx="110" cy="171" r="2.2" fill="#ffe8a3"/><circle cx="110" cy="181" r="2.2" fill="#ffe8a3"/><circle cx="110" cy="191" r="2.2" fill="#ffe8a3"/>' +
        '<text x="124" y="186" text-anchor="middle" font-size="13" font-weight="900" font-family="Inter,Arial" fill="#fff3df">K</text>';
    }
    if (P.outfit === 'dorm') {
      s += '<path d="M84 172 H136 V182 H84 Z" fill="#fff" opacity=".2"/><path d="M112 174 L118 199 H104 Z" fill="#6a57d6" opacity=".55"/>';
    }
    if (P.outfit === 'coat') {
      s += '<path d="M98 160 L110 186 L122 160" fill="none" stroke="' + C.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="120" cy="180" r="2.5" fill="#b9c6d4"/><circle cx="120" cy="191" r="2.5" fill="#b9c6d4"/>' +
        '<path d="M86 160 Q86 186 102 190" fill="none" stroke="#4d8fb5" stroke-width="4" stroke-linecap="round"/><circle cx="104" cy="190" r="5" fill="#d9e6f2" stroke="#4d8fb5" stroke-width="2"/>' +
        '<rect x="116" y="188" width="16" height="9" rx="3" fill="#eaf2fa" stroke="#b9c6d4" stroke-width="1.5"/>';
    }
    if (P.outfit === 'hood' && C.type === 'pants') s += '<rect x="121" y="188" width="13" height="11" rx="3" fill="#5d7a4f"/>';
    return s;
  }

  function svg(profile, opts) {
    opts = opts || {};
    const P = prof(profile), C = outfitCfg(P);
    const cls = 'mascot' + (opts.cls ? ' ' + opts.cls : '');
    const style = opts.size ? ' style="width:' + Number(opts.size) + 'px;height:auto"' : '';
    const glasses = P.outfit === 'coat'
      ? '<g fill="none" stroke="#33415c" stroke-width="3.2" opacity=".9"><circle cx="91" cy="116" r="16"/><circle cx="129" cy="116" r="16"/><path d="M107 114 Q110 110 113 114"/><path d="M59 112 L75 113 M145 113 L161 112"/></g>'
      : '';
    return '<svg class="' + cls + '" viewBox="0 0 220 266" role="img" aria-label="มาสคอตกระเป๋ารอด" xmlns="http://www.w3.org/2000/svg"' + style + '>' + DEFS +
      '<ellipse cx="110" cy="250" rx="50" ry="8" fill="#6b3a1e" opacity=".18"/>' +
      hairBack(P.hair) +
      outfitBody(P, C) +
      /* neck + ears */
      '<rect x="101" y="148" width="18" height="18" rx="8" fill="#f0b08a"/>' +
      '<circle cx="55" cy="112" r="11" fill="url(#mSkin)"/><circle cx="165" cy="112" r="11" fill="url(#mSkin)"/>' +
      /* head */
      '<ellipse cx="110" cy="104" rx="56" ry="52" fill="url(#mSkin)"/>' +
      '<ellipse cx="86" cy="76" rx="26" ry="15" fill="#fff" opacity=".14"/>' +
      /* cheeks */
      '<ellipse cx="73" cy="131" rx="11" ry="7" fill="#ff8f8f" opacity=".42"/><ellipse cx="147" cy="131" rx="11" ry="7" fill="#ff8f8f" opacity=".42"/>' +
      /* eyes */
      '<ellipse cx="89" cy="116" rx="10.5" ry="13" fill="url(#mEye)"/><ellipse cx="131" cy="116" rx="10.5" ry="13" fill="url(#mEye)"/>' +
      '<circle cx="85.5" cy="111" r="4" fill="#fff"/><circle cx="127.5" cy="111" r="4" fill="#fff"/><circle cx="93" cy="121" r="2" fill="#fff" opacity=".7"/><circle cx="135" cy="121" r="2" fill="#fff" opacity=".7"/>' +
      /* brows, mouth */
      '<path d="M80 97 Q88 93 96 96 M124 96 Q132 93 140 97" fill="none" stroke="#4a2a20" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M102 134 Q110 141 118 134" fill="none" stroke="#7a3a2c" stroke-width="3" stroke-linecap="round"/>' +
      hairFront(P.hair) + glasses +
      '</svg>';
  }

  /* mini mascot for outfit/hair pickers (draws only head+torso simplified but still layered) */
  function mini(profile, opts) {
    opts = opts || {};
    const P = prof(profile);
    return '<span class="mascot-mini">' + svg(P, { cls: 'mascot-sm', size: opts.size || 66 }) + '</span>';
  }

  /* ---------- original clay icons ---------- */
  const ICONS = {
    purse: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="icRed" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ff8b72"/><stop offset=".5" stop-color="#ee4c3c"/><stop offset="1" stop-color="#b92722"/></radialGradient><radialGradient id="icGold" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#e9a51c"/></radialGradient></defs><ellipse cx="32" cy="55" rx="22" ry="5" fill="#7a3a1e" opacity=".2"/><path d="M21 20 Q21 9 32 9 Q43 9 43 20" fill="none" stroke="#b92722" stroke-width="5.5" stroke-linecap="round"/><rect x="9" y="20" width="46" height="32" rx="12" fill="url(#icRed)"/><path d="M9 32 Q32 25 55 32 V42 Q32 49 9 42 Z" fill="#c92f29" opacity=".55"/><ellipse cx="24" cy="26" rx="11" ry="4" fill="#fff" opacity=".28"/><circle cx="32" cy="39" r="6" fill="url(#icGold)"/><circle cx="30" cy="37" r="1.8" fill="#fff8d6"/><circle cx="23" cy="38" r="2" fill="#3b1714"/><circle cx="41" cy="38" r="2" fill="#3b1714"/><path d="M29 43 Q32 45.5 35 43" fill="none" stroke="#3b1714" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="16" cy="42" rx="3.5" ry="2" fill="#ffb3a3" opacity=".7"/><ellipse cx="48" cy="42" rx="3.5" ry="2" fill="#ffb3a3" opacity=".7"/></svg>',
    house: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="icRoof" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ff9c82"/><stop offset=".6" stop-color="#e8574a"/><stop offset="1" stop-color="#b9332c"/></radialGradient><linearGradient id="icWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#f1dfc0"/></linearGradient></defs><ellipse cx="32" cy="55" rx="24" ry="5" fill="#5a4a2a" opacity=".18"/><rect x="14" y="28" width="36" height="27" rx="6" fill="url(#icWall)"/><path d="M7 31 Q31 5 57 31 Q33 24 7 31 Z" fill="url(#icRoof)"/><path d="M15 28 Q31 13 46 27" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".25"/><rect x="27" y="39" width="10" height="16" rx="4" fill="#f0a02c"/><circle cx="34" cy="47" r="1.6" fill="#8a4a10"/><rect x="17" y="36" width="8" height="8" rx="2.5" fill="#8fd0ff" stroke="#fff" stroke-width="2"/><rect x="40" y="36" width="8" height="8" rx="2.5" fill="#8fd0ff" stroke="#fff" stroke-width="2"/><rect x="46" y="8" width="6" height="12" rx="3" fill="#e8574a"/></svg>',
    grade: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="icCard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#efe7d8"/></linearGradient><linearGradient id="icA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a68"/><stop offset="1" stop-color="#d4392e"/></linearGradient></defs><ellipse cx="32" cy="56" rx="20" ry="4" fill="#1e5a47" opacity=".18"/><g transform="rotate(-6 32 32)"><rect x="13" y="10" width="38" height="44" rx="7" fill="url(#icCard)" stroke="#fff" stroke-width="2"/><text x="32" y="40" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="25" font-weight="900" fill="url(#icA)">A+</text><rect x="21" y="46" width="22" height="3" rx="1.5" fill="#d8cdbd"/></g><path d="M50 8 l2.4 5.2 5.6 2.4 -5.6 2.4 -2.4 5.2 -2.4 -5.2 -5.6 -2.4 5.6 -2.4 z" fill="#ffcf3f"/><circle cx="12" cy="48" r="4" fill="#ffcf3f"/></svg>',
    goal: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="icGift" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ff8d78"/><stop offset=".55" stop-color="#ee4c3c"/><stop offset="1" stop-color="#b92722"/></radialGradient></defs><ellipse cx="32" cy="56" rx="22" ry="5" fill="#7a3a1e" opacity=".2"/><rect x="14" y="27" width="36" height="26" rx="6" fill="url(#icGift)"/><rect x="10" y="20" width="44" height="11" rx="5" fill="url(#icGift)"/><rect x="28" y="20" width="8" height="33" fill="#fff3d6"/><path d="M32 20 Q20 8 15 16 Q14 21 32 20 Q44 8 49 16 Q50 21 32 20 Z" fill="#fff3d6"/><ellipse cx="21" cy="30" rx="4" ry="2" fill="#fff" opacity=".25"/></svg>',
    tools: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="icBox" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#7ce0d0"/><stop offset=".55" stop-color="#2aa99a"/><stop offset="1" stop-color="#187a70"/></radialGradient></defs><ellipse cx="32" cy="56" rx="22" ry="4.5" fill="#124a45" opacity=".2"/><path d="M22 20 V15 Q22 10 27 10 H37 Q42 10 42 15 V20" fill="none" stroke="#187a70" stroke-width="5" stroke-linecap="round"/><rect x="8" y="20" width="48" height="12" rx="5" fill="url(#icBox)"/><rect x="11" y="30" width="42" height="23" rx="6" fill="url(#icBox)"/><rect x="27" y="27" width="10" height="9" rx="3" fill="#fff3d6"/><circle cx="32" cy="33" r="2" fill="#8a5a10"/><ellipse cx="21" cy="26" rx="7" ry="2.5" fill="#fff" opacity=".3"/></svg>',
    hanger: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#b9543c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M26 18 Q26 10 32 10 Q38 10 38 17 Q38 22 32 25"/><path d="M32 25 L8 42 Q6 46 12 46 H52 Q58 46 56 42 Z"/></g><path d="M32 25 L8 42 Q6 46 12 46 H52 Q58 46 56 42 Z" fill="#ee6a52" opacity=".22"/></svg>',
    palette: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 9 Q56 9 56 31 Q56 46 44 46 Q38 46 38 51 Q38 56 31 55 Q9 53 9 32 Q9 9 32 9 Z" fill="#fff7e6" stroke="#c9a782" stroke-width="3"/><circle cx="22" cy="25" r="5" fill="#ee4c3c"/><circle cx="35" cy="19" r="5" fill="#f5b02c"/><circle cx="46" cy="29" r="5" fill="#2aa99a"/><circle cx="22" cy="40" r="5" fill="#5b7fe0"/><circle cx="39" cy="41" r="4" fill="#b993e8"/></svg>',
    gear: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#c9a782"><circle cx="32" cy="13" r="6"/><circle cx="32" cy="51" r="6"/><circle cx="13" cy="32" r="6"/><circle cx="51" cy="32" r="6"/><circle cx="18.5" cy="18.5" r="5.5"/><circle cx="45.5" cy="18.5" r="5.5"/><circle cx="18.5" cy="45.5" r="5.5"/><circle cx="45.5" cy="45.5" r="5.5"/></g><circle cx="32" cy="32" r="17" fill="#fff7e6" stroke="#c9a782" stroke-width="3"/><circle cx="32" cy="32" r="6.5" fill="#c9a782"/></svg>',
    back: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M38 14 L20 32 L38 50" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    coin: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="icCoin" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff3ad"/><stop offset=".55" stop-color="#f7c531"/><stop offset="1" stop-color="#d89210"/></radialGradient></defs><circle cx="32" cy="34" r="23" fill="url(#icCoin)"/><circle cx="32" cy="34" r="17" fill="none" stroke="#fff2b0" stroke-width="2.5" opacity=".7"/><text x="32" y="42" text-anchor="middle" font-family="Inter,Arial" font-size="24" font-weight="900" fill="#a36108">฿</text></svg>'
  };
  function icon(name, cls) {
    const s = ICONS[name] || ICONS.purse;
    return '<span class="clay-ico' + (cls ? ' ' + cls : '') + '">' + s + '</span>';
  }

  window.KRMascot = { OUTFITS, HAIRS, prof, svg, mini, icon };
})();
