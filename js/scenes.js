/* กระเป๋ารอด — original clay-style SVG scenes (hand-built, no external assets) */
(function () {
  'use strict';
  const G = (id, stops, radial) => '<' + (radial ? 'radialGradient' : 'linearGradient') + ' id="' + id + '"' + (radial ? ' cx=".35" cy=".28" r=".9"' : ' x1="0" y1="0" x2="0" y2="1"') + '>' + stops.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>').join('') + '</' + (radial ? 'radialGradient' : 'linearGradient') + '>';
  const DEFS = '<defs>' +
    G('scGlass', [[0, '#ffffff', .82], [.5, '#eaf7ff', .45], [1, '#c9e8f7', .35]]) +
    G('scCoin', [[0, '#fff2a0'], [.55, '#f6c22c'], [1, '#cf8d0d']], true) +
    G('scCoin2', [[0, '#ffe98a'], [.55, '#eab021'], [1, '#b97a08']], true) +
    G('scRed', [[0, '#ff9782'], [.55, '#ee4b3b'], [1, '#b62520']], true) +
    G('scRed2', [[0, '#ff8c76'], [.5, '#e24133'], [1, '#a51f1a']], true) +
    G('scCream', [[0, '#fffdf6'], [1, '#ecd9b8']]) +
    G('scRoof', [[0, '#ff9b80'], [.55, '#e54f42'], [1, '#b23028']], true) +
    G('scBlue', [[0, '#9fd4ff'], [.6, '#4f8fe0'], [1, '#2d5aa8']], true) +
    G('scGreen', [[0, '#7ce3bd'], [.6, '#2ea987'], [1, '#19775f']], true) +
    G('scYellow', [[0, '#ffe37a'], [.55, '#f5b62a'], [1, '#c88710']], true) +
    G('scGold', [[0, '#ffe9a8'], [.55, '#e7b84c'], [1, '#a97a1f']], true) +
    G('scBook1', [[0, '#ff9382'], [1, '#c9382d']], true) +
    G('scBook2', [[0, '#8fccff'], [1, '#2f6fc0']], true) +
    G('scBook3', [[0, '#8ee3be'], [1, '#248b70']], true) +
    G('scHi', [[.5, '#fff', .6], [1, '#fff', 0]], true) +
    '</defs>';
  const shadow = (cx, cy, rx) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="8" fill="#5a331e" opacity=".16"/>';
  const coin = (x, y, r, rot, g) => '<g transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')"><ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * .78) + '" fill="url(#' + (g || 'scCoin') + ')"/><ellipse cx="' + x + '" cy="' + (y - r * .18) + '" rx="' + (r * .78) + '" ry="' + (r * .6) + '" fill="url(#' + (g || 'scCoin') + ')" stroke="#fff4b8" stroke-opacity=".55" stroke-width="1.5"/><ellipse cx="' + (x - r * .25) + '" cy="' + (y - r * .42) + '" rx="' + (r * .28) + '" ry="' + (r * .18) + '" fill="#fff" opacity=".45"/></g>';

  function month() {
    return '<svg viewBox="0 0 200 190" aria-hidden="true">' + DEFS + shadow(128, 176, 56) +
      /* coin stack left */
      coin(42, 164, 17, 0) + coin(42, 154, 17, 6) + coin(42, 144, 17, -5) +
      /* jar */
      '<path d="M92 62 Q84 84 84 118 Q84 164 128 164 Q172 164 172 118 Q172 84 164 62 Z" fill="url(#scGlass)" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>' +
      /* coins in jar */
      '<g opacity=".96">' + coin(108, 140, 15, -18) + coin(138, 144, 16, 12) + coin(154, 128, 14, 28) + coin(116, 120, 14, 8) + coin(144, 118, 15, -14) + coin(128, 100, 13, 20) + coin(148, 148, 13, -26) + coin(96, 150, 12, 14) + '</g>' +
      /* jar gloss */
      '<path d="M98 76 Q92 98 95 122" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M158 88 Q163 106 161 124" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>' +
      /* lid */
      '<ellipse cx="128" cy="58" rx="46" ry="14" fill="url(#scRed2)"/><ellipse cx="128" cy="54" rx="42" ry="11" fill="url(#scRed)"/>' +
      '<ellipse cx="114" cy="50" rx="18" ry="4.5" fill="#fff" opacity=".3"/>' +
      /* purse in front */
      '<g transform="translate(4 118) rotate(-8 40 30)"><path d="M26 18 Q26 4 40 4 Q54 4 54 18" fill="none" stroke="#a51f1a" stroke-width="5.5" stroke-linecap="round"/><rect x="8" y="16" width="64" height="44" rx="15" fill="url(#scRed)"/><path d="M8 32 Q40 24 72 32 V44 Q40 52 8 44 Z" fill="#b92722" opacity=".45"/><ellipse cx="28" cy="24" rx="15" ry="5" fill="#fff" opacity=".25"/><circle cx="40" cy="39" r="7.5" fill="url(#scGold)"/><circle cx="37.5" cy="36.5" r="2" fill="#fff8d6"/><circle cx="29" cy="38" r="2.4" fill="#3b1714"/><circle cx="51" cy="38" r="2.4" fill="#3b1714"/><path d="M36 43 Q40 46 44 43" fill="none" stroke="#3b1714" stroke-width="2" stroke-linecap="round"/></g>' +
      /* sparkles */
      '<path d="M182 34 l2.2 4.8 4.8 2.2 -4.8 2.2 -2.2 4.8 -2.2 -4.8 -4.8 -2.2 4.8 -2.2z" fill="#ffcf3f"/><path d="M22 86 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6z" fill="#fff" opacity=".8"/>' +
      '</svg>';
  }
  function dorm() {
    return '<svg viewBox="0 0 200 190" aria-hidden="true">' + DEFS + shadow(104, 174, 74) +
      /* house body */
      '<rect x="50" y="78" width="112" height="92" rx="14" fill="url(#scCream)"/>' +
      '<path d="M38 88 Q102 16 164 88 Q104 72 38 88 Z" fill="url(#scRoof)"/>' +
      '<path d="M56 80 Q96 40 136 74" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".22"/>' +
      '<rect x="120" y="32" width="15" height="28" rx="6" fill="url(#scRed)"/><ellipse cx="127.5" cy="32" rx="7.5" ry="3.5" fill="#ffb3a0"/>' +
      /* door & windows */
      '<rect x="88" y="112" width="38" height="58" rx="14" fill="#f0a02c"/><rect x="93" y="117" width="28" height="48" rx="10" fill="#ffc35c" opacity=".65"/><circle cx="118" cy="142" r="4" fill="#7a430e"/>' +
      '<rect x="58" y="102" width="24" height="24" rx="7" fill="#9dd8ff" stroke="#fff" stroke-width="5"/><path d="M58 114 H82 M70 102 V126" stroke="#fff" stroke-width="3.5"/>' +
      '<rect x="130" y="102" width="24" height="24" rx="7" fill="#ffd76e" stroke="#fff" stroke-width="5"/><path d="M130 114 H154 M142 102 V126" stroke="#fff" stroke-width="3.5"/>' +
      '<ellipse cx="74" cy="154" rx="12" ry="6" fill="#e85a4a"/><rect x="66" y="146" width="16" height="12" rx="5" fill="#e85a4a"/>' +
      '<rect x="62" y="158" width="24" height="10" rx="4" fill="#d9c3a2"/>' +
      /* key */
      '<g transform="rotate(18 160 146)"><circle cx="160" cy="132" r="15" fill="none" stroke="url(#scGold)" stroke-width="9"/><rect x="155" y="144" width="10" height="38" rx="5" fill="url(#scGold)"/><rect x="160" y="160" width="15" height="8" rx="4" fill="url(#scGold)"/><rect x="160" y="172" width="11" height="8" rx="4" fill="url(#scGold)"/><circle cx="155" cy="127" r="3.5" fill="#fff" opacity=".5"/></g>' +
      '<path d="M24 52 l2.4 5.2 5.2 2.4 -5.2 2.4 -2.4 5.2 -2.4 -5.2 -5.2 -2.4 5.2 -2.4z" fill="#fff" opacity=".75"/>' +
      '</svg>';
  }
  function grade() {
    return '<svg viewBox="0 0 200 190" aria-hidden="true">' + DEFS + shadow(104, 174, 70) +
      /* books stack */
      '<g transform="rotate(-4 100 158)"><rect x="24" y="138" width="132" height="30" rx="10" fill="url(#scBook2)"/><rect x="32" y="144" width="116" height="7" rx="3.5" fill="#fff" opacity=".35"/><rect x="146" y="143" width="8" height="20" rx="3" fill="#fff" opacity=".5"/></g>' +
      '<g transform="rotate(3 100 128)"><rect x="36" y="110" width="126" height="29" rx="10" fill="url(#scBook1)"/><rect x="44" y="116" width="110" height="7" rx="3.5" fill="#fff" opacity=".32"/><rect x="152" y="115" width="8" height="19" rx="3" fill="#fff" opacity=".5"/></g>' +
      '<g transform="rotate(-2 98 100)"><rect x="46" y="82" width="118" height="28" rx="10" fill="url(#scBook3)"/><rect x="54" y="88" width="102" height="7" rx="3.5" fill="#fff" opacity=".3"/></g>' +
      /* card */
      '<g transform="rotate(7 150 62)"><rect x="116" y="22" width="66" height="78" rx="13" fill="url(#scCream)" stroke="#fff" stroke-width="3"/><text x="149" y="70" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="38" font-weight="900" fill="#e2443a">A+</text><rect x="131" y="82" width="36" height="5" rx="2.5" fill="#d6c7b1"/><ellipse cx="131" cy="34" rx="9" ry="5" fill="#fff" opacity=".6" transform="rotate(-20 131 34)"/></g>' +
      /* pencil */
      '<g transform="rotate(-34 62 66)"><rect x="54" y="-4" width="17" height="86" rx="5" fill="url(#scYellow)"/><rect x="54" y="-4" width="6" height="86" fill="#fff" opacity=".25"/><rect x="54" y="82" width="17" height="13" rx="4" fill="#f1d9b0"/><path d="M54 95 L62.5 114 L71 95 Z" fill="#f3c58d"/><path d="M59 106 L62.5 114 L66 106 Z" fill="#4a2c1d"/><rect x="54" y="-14" width="17" height="12" rx="5" fill="#ee6a58"/></g>' +
      /* stars */
      '<path d="M24 34 l3.2 7.2 7.4 3.2 -7.4 3.2 -3.2 7.2 -3.2 -7.2 -7.4 -3.2 7.4 -3.2z" fill="#ffd03f"/><path d="M186 118 l2.4 5.4 5.6 2.4 -5.6 2.4 -2.4 5.4 -2.4 -5.4 -5.6 -2.4 5.6 -2.4z" fill="#ffd03f"/>' +
      '</svg>';
  }
  function goal() {
    return '<svg viewBox="0 0 200 190" aria-hidden="true">' + DEFS + shadow(100, 176, 76) +
      /* pedestal cloud */
      '<path d="M34 158 Q22 146 38 138 Q44 122 66 128 Q80 112 104 122 Q128 110 144 126 Q168 122 172 140 Q186 150 170 160 Z" fill="url(#scCream)"/>' +
      /* sneaker */
      '<g transform="rotate(-10 100 90)">' +
      '<path d="M46 76 Q46 44 74 42 Q96 40 108 60 Q130 66 152 76 Q170 84 170 98 Q168 108 154 108 H52 Q40 108 40 96 Z" fill="url(#scRed)"/>' +
      '<path d="M40 96 Q100 112 170 94 Q172 110 156 114 H52 Q38 114 38 102 Z" fill="#fffdf6"/>' +
      '<path d="M46 76 Q44 50 68 44 Q60 62 66 82 Z" fill="#fff" opacity=".2"/>' +
      '<path d="M84 56 L100 66 M94 60 L108 74 M106 68 L120 82" stroke="#fff8ec" stroke-width="6" stroke-linecap="round"/>' +
      '<ellipse cx="150" cy="96" rx="15" ry="6" fill="#fff" opacity=".28"/>' +
      '<circle cx="62" cy="90" r="6" fill="#fff" opacity=".2"/></g>' +
      /* headphones behind */
      '<g transform="rotate(12 158 72)"><path d="M128 74 Q128 34 158 34 Q188 34 188 74" fill="none" stroke="#3f5fb5" stroke-width="12" stroke-linecap="round"/><path d="M132 74 Q132 40 158 38" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".3"/><rect x="122" y="64" width="22" height="34" rx="11" fill="url(#scRed)"/><rect x="172" y="64" width="22" height="34" rx="11" fill="url(#scRed)"/><ellipse cx="128" cy="72" rx="4" ry="7" fill="#fff" opacity=".3"/></g>' +
      /* coins */
      coin(30, 140, 15, 0) + coin(46, 152, 14, -10) + coin(170, 150, 14, 12) +
      '<path d="M180 24 l2.4 5.4 5.4 2.4 -5.4 2.4 -2.4 5.4 -2.4 -5.4 -5.4 -2.4 5.4 -2.4z" fill="#fff" opacity=".8"/>' +
      '</svg>';
  }
  const SCENES = { month, dorm, grade, goal };
  function svg(name) { return (SCENES[name] || month)(); }
  window.KRScenes = { svg };
})();
