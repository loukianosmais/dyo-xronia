/* ==========================================================================
   sprites_crete.js — Γραφικά του 2.3 (Ρέθυμνο): ενετικό λιμάνι, φάρος, παλιά
   πόλη (σπίτια με σαχνισιά, καμάρες, κρήνη, μιναρές), Φορτέτσα (τείχη, πύλη,
   κανόνια), ο παππούς της μαντινάδας, γλάροι, μπάλες κανονιού, το κινητό
   με τη βιντεοκλήση (special). Όλα ζωγραφισμένα με κώδικα.
   ========================================================================== */
(function () {
  const S = Sprites, c32 = U.c32, Pix = U.Pix, R = U.ramp;
  const OCH = R(['#8a5a2a', '#b98545', '#d9a865', '#f0cf96']);           // ώχρα / ψαμμίτης
  const STN = R(['#6e5a40', '#9a8260', '#c2a982', '#e2cfa8']);           // πέτρα τειχών
  const WOOD = R(['#3e2414', '#5e3820', '#86552f', '#b07a48']);
  const GRN = R(['#1f4a3a', '#2f6e55', '#4a9a76', '#86c8a2']);
  const LEAF = R(['#1c4f2a', '#2c7a3c', '#47a64c', '#86d26c']);
  const PLASTER = [['#c98a4a', '#e0a866', '#f2c98e'], ['#b8645a', '#d68a78', '#efb2a0'], ['#c9b25a', '#e2cc78', '#f4e2a2'], ['#9a8a6e', '#bfae8c', '#dccbaa']];

  // ------------------------------------------------------------- Έδαφος ----
  // style: 'harbour' μώλος από μεγάλες πέτρες · 'old' καλντερίμι + σοβατισμένος τοίχος
  //        'fort' τείχος Φορτέτσας · 'rock' βράχος. ch: 'B' σπίτι (σοβάς με παράθυρα)
  S.terrainCrete = function (tx, ty, nb, depth, ch, style) {
    const T = 32, p = new Pix(T, T), wx0 = tx * T, wy0 = ty * T, top = !nb.u;
    if (ch === 'B') style = 'house';
    if (ch === 'W') style = 'fort';
    const pl = PLASTER[(U.hash(tx >> 2, 3, 91) * PLASTER.length) | 0].map(c32);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const wx = wx0 + x, wy = wy0 + y, n = U.hash(wx >> 1, wy >> 1, 7);
      let col;
      if (style === 'harbour' || style === 'fort') {
        // πέτρινοι λιθόπλινθοι με αρμούς
        const bh = style === 'fort' ? 16 : 11, bw = style === 'fort' ? 28 : 22;
        const row = Math.floor(wy / bh), off = (row % 2) * (bw >> 1), jx = (wx + off) % bw, jy = wy % bh;
        const shade = U.hash(Math.floor((wx + off) / bw), row, 5);
        col = shade < 0.25 ? STN[1] : shade > 0.8 ? STN[3] : STN[2];
        if (n < 0.08) col = STN[1];
        if (jx === 0 || jy === 0) col = STN[0];
        else if (jy === 1) col = STN[3];
        if (top && y < 3) col = y === 0 ? STN[3] : STN[2];
      } else if (style === 'old') {
        if (top && y < 8) {                // καλντερίμι
          const cx = Math.floor((wx + (Math.floor(y / 4) % 2) * 4) / 8), cy2 = Math.floor(y / 4);
          const s2 = U.hash(cx, cy2 + ty * 3, 11);
          col = (wx + (Math.floor(y / 4) % 2) * 4) % 8 === 0 || y % 4 === 0 ? c32('#6a5a48') : s2 < 0.4 ? c32('#9a8a74') : s2 < 0.75 ? c32('#b3a284') : c32('#c8b898');
          if (y === 0) col = c32('#d8c8a6');
        } else {                           // κάτω από το καλντερίμι: πέτρινο θεμέλιο
          const row = Math.floor(wy / 12), jx = (wx + (row % 2) * 10) % 20;
          col = jx === 0 || wy % 12 === 0 ? c32('#6a5a46') : U.hash(Math.floor((wx + (row % 2) * 10) / 20), row, 3) < 0.4 ? c32('#a8957a') : c32('#b8a688');
          if (depth >= 2) col = jx === 0 || wy % 12 === 0 ? c32('#5a4a38') : c32('#9a8870');
        }
      } else if (style === 'house') {
        col = n < 0.1 ? pl[0] : n > 0.92 ? pl[2] : pl[1];
        if (top && y < 4) col = y < 2 ? c32('#d8c8a6') : c32('#8a7458');      // στηθαίο ταράτσας
        if (!nb.r && x > T - 4) col = pl[0];
      } else {                             // rock
        const rk = ['#5a4a3a', '#7a6650', '#9a8468', '#46382a'].map(c32);
        col = n < 0.18 ? rk[3] : n > 0.85 ? rk[2] : rk[1];
        if (top && y < 3) col = rk[2];
      }
      p.set(x, y, col);
    }
    // παράθυρα με πράσινα/καφέ παντζούρια στα σπίτια
    if (style === 'house' && U.hash(tx, ty, 21) < 0.6) {
      const sh = U.hash(tx, 0, 23) < 0.5 ? GRN : WOOD, wy1 = top ? 9 : 6, X0 = 10;
      p.rect(X0 - 2, wy1 - 2, 16, 19, STN[3]);                                    // πέτρινο πλαίσιο
      p.rect(X0, wy1, 12, 15, c32('#2a2a34')); p.rect(X0, wy1, 12, 5, c32('#4a4a5a'));
      p.rect(X0, wy1, 5, 15, sh[1]); p.rect(X0 + 7, wy1, 5, 15, sh[1]);
      for (let y = wy1 + 2; y < wy1 + 15; y += 3) { p.rect(X0 + 1, y, 3, 1, sh[0]); p.rect(X0 + 8, y, 3, 1, sh[0]); }
      p.rect(X0 - 3, wy1 + 15, 18, 2, STN[2]);
    }
    const edge = c32(style === 'house' || style === 'old' ? '#5a3a20' : '#3a2a1a');
    for (let i = 0; i < T; i++) {
      if (!nb.u) p.set(i, 0, edge);
      if (!nb.d) p.set(i, T - 1, edge);
      if (!nb.l) p.set(0, i, edge);
      if (!nb.r) p.set(T - 1, i, edge);
    }
    // πολεμίστρες στην κορυφή του τείχους
    if (style === 'fort' && top) { p.rect(4, 0, 8, 2, STN[0]); p.rect(20, 0, 8, 2, STN[0]); }
    return p.commit();
  };

  // --------------------------------------------------------- Διακοσμητικά --
  S.lighthouse = function () {
    const w = 46, h = 150, p = new Pix(w, h);
    // πέτρινος ενετικός φάρος: κωνικός πύργος, εξώστης, φανάρι
    for (let y = 36; y < h; y++) {
      const t = (y - 36) / (h - 36), hw = 9 + t * 6;
      for (let x = Math.round(23 - hw); x < 23 + hw; x++) {
        const f = (x - (23 - hw)) / (2 * hw);
        const course = (y % 10) === 0;
        p.set(x, y, course ? STN[0] : f < 0.25 ? STN[3] : f > 0.78 ? STN[1] : STN[2]);
      }
    }
    p.rect(9, 32, 28, 5, STN[2]); p.rect(9, 32, 28, 1, STN[3]); for (let x = 10; x < 36; x += 4) p.rect(x, 26, 1, 6, STN[1]); p.rect(9, 26, 28, 1, STN[1]);
    p.rect(16, 14, 14, 13, c32('#f6e7a0')); p.rect(16, 14, 14, 2, c32('#fff6cc')); p.rect(22, 14, 2, 13, STN[1]);
    p.ellipse(23, 13, 9, 6, 0, (x, y) => y > 13 ? 0 : c32('#6a4a30'));
    p.rect(22, 3, 2, 5, c32('#6a4a30'));
    p.rect(19, 60, 7, 12, c32('#2a2a34')); p.rect(19, 100, 7, 12, c32('#2a2a34'));
    p.outline(c32('#3a2a1a'));
    return { c: p.commit(), ax: 23, ay: h - 1 };
  };
  S.fishBoat = function (seed) {
    const w = 64, h = 30, p = new Pix(w, h);
    const cols = [['#2a64c4', '#ffffff'], ['#c23b2a', '#f6d84a'], ['#2f8a5a', '#ffffff']][(seed - 1) % 3];
    for (let x = 2; x < 62; x++) {
      const t = (x - 2) / 59, top = Math.round(14 - Math.pow(Math.abs(t - 0.5) * 2, 3) * 8), bot = Math.round(27 - Math.pow(Math.abs(t - 0.5) * 2, 2.2) * 9);
      for (let y = top; y <= bot; y++) p.set(x, y, y < top + 2 ? c32(cols[0]) : y < top + 4 ? c32(cols[1]) : c32('#f2efe6'));
    }
    p.rect(26, 6, 14, 8, c32('#f2efe6')); p.rect(26, 6, 14, 2, c32(cols[0])); p.rect(29, 9, 4, 3, c32('#7fb4e8'));
    p.rect(44, 0, 2, 14, WOOD[1]);
    p.outline(c32('#2a1a10'));
    return { c: p.commit(), ax: 32, ay: h - 1 };
  };
  // Ενετικό σπίτι με ξύλινο σαχνισί (κλειστό ξύλινο μπαλκόνι)
  S.sachnisi = function (seed) {
    const w = 60, h = 96, p = new Pix(w, h), pl = PLASTER[(seed - 1) % PLASTER.length].map(c32);
    p.rect(4, 8, 52, 88, pl[1]); p.rect(48, 8, 8, 88, pl[0]); p.rect(2, 4, 56, 5, STN[3]); p.rect(2, 8, 56, 1, STN[1]);
    // σαχνισί
    p.rect(10, 22, 40, 28, WOOD[2]); p.rect(10, 22, 40, 2, WOOD[3]); p.rect(10, 48, 40, 2, WOOD[0]);
    for (let x = 13; x < 48; x += 9) { p.rect(x, 26, 6, 9, c32('#2a2a34')); p.rect(x, 26, 6, 2, c32('#4a5a6a')); p.rect(x, 38, 6, 8, WOOD[1]); }
    for (let i = 0; i < 4; i++) p.line(14 + i * 11, 50, 18 + i * 11, 56, WOOD[0]);                       // φουρούσια
    // πέτρινη πόρτα με τοξωτό υπέρθυρο
    p.rect(20, 66, 20, 30, STN[2]); p.ellipse(30, 66, 10, 7, 0, (x, y) => y < 66 ? STN[2] : 0);
    p.rect(23, 68, 14, 28, WOOD[1]); p.ellipse(30, 68, 7, 5, 0, (x, y) => y < 68 ? WOOD[1] : 0); p.rect(29, 66, 2, 30, WOOD[0]);
    p.rect(26, 80, 2, 2, c32('#e6c060'));
    p.outline(c32('#3a2414'));
    return { c: p.commit(), ax: 30, ay: h - 1 };
  };
  S.archway = function () {
    const w = 70, h = 80, p = new Pix(w, h);
    p.rect(0, 0, 70, 80, STN[2]);
    for (let y = 0; y < h; y += 10) for (let x = (y / 10) % 2 * 9; x < w; x += 18) p.rect(x, y, 1, 10, STN[1]);
    for (let y = 0; y < h; y += 10) p.rect(0, y, w, 1, STN[1]);
    p.ellipse(35, 40, 22, 22, 0, (x, y) => y < 40 ? c32('#3a2e24') : 0); p.rect(13, 40, 44, 40, c32('#3a2e24'));
    p.ellipse(35, 40, 18, 18, 0, (x, y) => y < 40 ? c32('#5a4a38') : 0); p.rect(17, 40, 36, 40, c32('#5a4a38'));
    for (let a = 0; a < 9; a++) { const t = Math.PI + a / 8 * Math.PI; p.rect(Math.round(35 + Math.cos(t) * 23) - 1, Math.round(40 + Math.sin(t) * 23) - 1, 3, 3, STN[3]); }
    p.outline(c32('#3a2a1a'));
    return { c: p.commit(), ax: 35, ay: h - 1 };
  };
  // Κρήνη με κολόνες και λεοντοκεφαλές (εμπνευσμένη από την κρήνη της παλιάς πόλης)
  S.fountain = function () {
    const w = 84, h = 62, p = new Pix(w, h);
    p.rect(4, 44, 76, 18, STN[2]); p.rect(4, 44, 76, 2, STN[3]); p.rect(8, 50, 68, 6, c32('#4a8ab8')); p.rect(8, 50, 68, 1, c32('#9fd2f6'));
    for (const x of [8, 30, 50, 72]) { p.rect(x - 3, 6, 7, 40, STN[3]); p.rect(x + 2, 6, 2, 40, STN[1]); p.rect(x - 4, 4, 9, 3, STN[2]); p.rect(x - 4, 42, 9, 3, STN[2]); }
    p.rect(2, 0, 80, 5, STN[2]); p.rect(2, 0, 80, 1, STN[3]);
    for (const x of [19, 40, 61]) {
      p.ellipse(x, 26, 5, 5, 0, (xx, yy, u, v) => v < -0.3 ? STN[3] : STN[2]);
      p.rect(x - 2, 24, 1, 1, STN[0]); p.rect(x + 2, 24, 1, 1, STN[0]); p.rect(x - 1, 28, 3, 2, STN[0]);
      for (let y = 31; y < 50; y += 2) p.set(x, y, c32('#9fd2f6'));
    }
    p.outline(c32('#3a2a1a'));
    return { c: p.commit(), ax: 42, ay: h - 1 };
  };
  S.minaret = function () {
    const w = 26, h = 170, p = new Pix(w, h);
    for (let y = 30; y < h; y++) { p.rect(8, y, 10, 1, (y % 12) === 0 ? STN[1] : STN[2]); p.set(8, y, STN[3]); p.set(17, y, STN[1]); }
    p.rect(4, 48, 18, 5, STN[2]); p.rect(4, 48, 18, 1, STN[3]); p.rect(4, 52, 18, 1, STN[0]);
    p.rect(4, 100, 18, 4, STN[2]); p.rect(4, 100, 18, 1, STN[3]);
    for (let y = 8; y < 30; y++) { const hw = Math.round((y - 8) / 22 * 5); p.rect(13 - hw, y, hw * 2, 1, c32('#6a6e78')); }
    p.rect(12, 0, 2, 8, c32('#c9a640'));
    p.rect(11, 70, 3, 7, c32('#2a2a34')); p.rect(11, 120, 3, 7, c32('#2a2a34'));
    p.outline(c32('#3a2a1a'));
    return { c: p.commit(), ax: 13, ay: h - 1 };
  };
  S.palm = function (seed) {
    const w = 70, h = 110, p = new Pix(w, h), rng = U.rng(seed * 13 + 1);
    for (let y = h - 1; y > 30; y--) { const t = (h - y) / h, x = 35 + Math.sin(t * 2.2) * 6; p.rect(Math.round(x) - 3, y, 6, 1, y % 5 === 0 ? WOOD[0] : WOOD[2]); }
    const cx = 35 + Math.sin((h - 30) / h * 2.2) * 6, cy = 30;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.05 + i / 8 * 0.9) + (rng() - 0.5) * 0.2, L = 26 + rng() * 8;
      for (let k = 0; k < L; k++) {
        const x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k + k * k * 0.012;
        p.rect(Math.round(x), Math.round(y), 2, 2, k % 4 < 2 ? LEAF[2] : LEAF[1]);
        if (k % 3 === 0) p.set(Math.round(x + Math.sin(a) * 3), Math.round(y - Math.cos(a) * 3 + 2), LEAF[1]);
      }
    }
    p.outline(c32('#1a2a10'));
    return { c: p.commit(), ax: 35, ay: h - 1 };
  };
  S.cannonDecor = function () {
    const w = 48, h = 26, p = new Pix(w, h);
    p.rect(4, 4, 34, 10, c32('#2a2a30')); p.rect(4, 4, 34, 3, c32('#4a4a54')); p.rect(36, 3, 6, 12, c32('#1a1a20')); p.rect(0, 6, 5, 6, c32('#2a2a30'));
    p.ellipse(16, 18, 7, 7, 0, (x, y, u, v) => v < -0.3 ? WOOD[3] : WOOD[1]); p.ellipse(16, 18, 2, 2, WOOD[0]);
    p.rect(8, 14, 22, 4, WOOD[1]);
    p.outline(c32('#101014'));
    return { c: p.commit(), ax: 20, ay: h - 1 };
  };
  // Πύλη της Φορτέτσας (πέτρινο τόξο σε τείχος)
  S.fortGate = function () {
    const w = 96, h = 120, p = new Pix(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const row = Math.floor(y / 14), jx = (x + (row % 2) * 13) % 26;
      p.set(x, y, jx === 0 || y % 14 === 0 ? STN[0] : U.hash(Math.floor((x + (row % 2) * 13) / 26), row, 4) < 0.3 ? STN[1] : STN[2]);
    }
    p.ellipse(48, 62, 24, 24, 0, (x, y) => y < 62 ? c32('#2a2018') : 0); p.rect(24, 62, 48, 58, c32('#2a2018'));
    for (let a = 0; a < 11; a++) { const t = Math.PI + a / 10 * Math.PI; p.rect(Math.round(48 + Math.cos(t) * 27) - 2, Math.round(62 + Math.sin(t) * 27) - 2, 5, 5, STN[3]); }
    p.rect(42, 20, 12, 8, STN[3]); p.rect(44, 22, 8, 4, STN[1]);
    p.outline(c32('#2a1e12'));
    return { c: p.commit(), ax: 48, ay: h - 1 };
  };
  // Τζαμί με τρούλο στην κορυφή της Φορτέτσας
  S.domeMosque = function () {
    const w = 120, h = 96, p = new Pix(w, h);
    p.rect(14, 46, 92, 50, STN[2]); p.rect(14, 46, 92, 3, STN[3]); p.rect(96, 49, 10, 47, STN[1]);
    p.ellipse(60, 46, 34, 30, 0, (x, y, u, v) => y > 46 ? 0 : (u < -0.3 && v < -0.2) ? c32('#c8ccd4') : v > 0.4 ? c32('#6a6e78') : c32('#9a9ea8'));
    p.rect(58, 6, 4, 12, c32('#c9a640'));
    for (const x of [26, 48, 70, 88]) { p.rect(x, 60, 8, 16, c32('#2a2a34')); p.ellipse(x + 4, 60, 4, 3, 0, (xx, yy) => yy < 60 ? c32('#2a2a34') : 0); }
    p.outline(c32('#3a2a1a'));
    return { c: p.commit(), ax: 60, ay: h - 1 };
  };
  S.cafeTable = function (seed) {
    const w = 52, h = 34, p = new Pix(w, h), C = ['#2a64c4', '#c23b2a', '#2f8a5a'][(seed - 1) % 3];
    for (const x0 of [2, 38]) { p.rect(x0 + 1, 10, 2, 24, WOOD[1]); p.rect(x0 + 10, 20, 2, 14, WOOD[1]); p.rect(x0, 20, 13, 3, c32(C)); p.rect(x0 + 1, 8, 3, 12, c32(C)); }
    p.rect(14, 16, 24, 4, c32('#f2efe6')); p.rect(14, 19, 24, 1, c32('#c8c0a8')); p.rect(25, 20, 3, 14, WOOD[0]);
    p.rect(18, 11, 3, 5, c32('#e8a060')); p.rect(30, 12, 4, 4, c32('#ffffff')); p.rect(31, 10, 2, 2, c32('#6a3a1a'));    // ρακί και καφές
    p.outline(c32('#2a1a10'));
    return { c: p.commit(), ax: 26, ay: h - 1 };
  };

  // ------------------------------------------------- Γλάρος και μπάλα κανονιού --
  function gull(f) {
    const w = 34, h = 20, p = new Pix(w, h);
    const W = c32('#f6f6f2'), G = c32('#a8b0bc'), D = c32('#5a6270');
    p.ellipse(17, 11, 9, 4, 0, (x, y, u, v) => v > 0.3 ? c32('#dcdcd6') : W);
    p.ellipse(8, 9, 4, 3.5, W); p.rect(2, 9, 3, 2, c32('#f2b02a')); p.set(7, 8, c32('#101018'));
    p.line(24, 11, 31, 8, W); p.line(24, 12, 31, 12, G);
    if (f === 0) { p.line(14, 9, 22, 1, G); p.line(15, 9, 26, 2, G); p.line(22, 1, 26, 2, D); p.line(13, 10, 19, 3, W); }
    else { p.line(14, 12, 22, 18, G); p.line(15, 12, 26, 18, G); p.line(22, 18, 26, 18, D); p.line(13, 11, 20, 16, W); }
    p.outline(c32('#2a2e38'));
    return p.commit();
  }
  S.cannonball = function () {
    const p = new Pix(20, 20);
    p.ellipse(10, 10, 8, 8, 0, (x, y, u, v) => (u < -0.3 && v < -0.3) ? c32('#6a6e7a') : v > 0.4 ? c32('#101014') : c32('#2a2c34'));
    p.rect(6, 6, 2, 2, c32('#9aa0ac'));
    p.outline(c32('#050507'));
    return { c: p.commit(), ax: 0, ay: 10 };
  };

  // ------------------------------------------------- Ο παππούς της μαντινάδας --
  function pappous(mood, bob) {
    const w = 44, h = 68, p = new Pix(w, h), by = bob;
    const BLK = R(['#0e0e12', '#1c1c24', '#2c2c38', '#40404e']), SK = R(['#a8704a', '#c68a62', '#e0aa84']);
    // μπότες (στιβάνια) και βράκα
    p.rect(13, 54 + by, 7, 13 - by, c32('#2a1a10')); p.rect(23, 54 + by, 7, 13 - by, c32('#2a1a10'));
    p.rect(13, 54 + by, 7, 2, c32('#5a3a20')); p.rect(23, 54 + by, 7, 2, c32('#5a3a20'));
    p.ellipse(21, 46 + by, 12, 10, 0, (x, y, u, v) => v < -0.3 ? BLK[2] : BLK[1]);
    // ζώνη (κόκκινο ζωνάρι) και πουκάμισο
    p.rect(10, 36 + by, 22, 4, c32('#9a2a2a')); p.rect(10, 36 + by, 22, 1, c32('#c84a3a'));
    p.rect(11, 22 + by, 20, 15, BLK[1]); p.rect(11, 22 + by, 3, 15, BLK[2]);
    p.rect(19, 23 + by, 2, 12, BLK[0]);
    // χέρια, μαγκούρα
    p.rect(7, 24 + by, 4, 12, BLK[1]); p.rect(7, 36 + by, 4, 3, SK[1]);
    p.rect(31, 24 + by, 4, 11, BLK[1]); p.rect(31, 35 + by, 4, 3, SK[1]);
    p.rect(36, 12 + by, 2, 55 - by, WOOD[2]); p.rect(33, 10 + by, 5, 3, WOOD[2]);
    // κεφάλι, άσπρο μουστάκι και γένι
    p.ellipse(21, 14 + by, 7, 7.5, 0, (x, y, u, v) => u < -0.2 && v < -0.1 ? SK[2] : SK[1]);
    p.ellipse(21, 21 + by, 6, 4.5, 0, (x, y, u, v) => v < -0.2 ? c32('#ffffff') : c32('#e4e4ea'));
    p.rect(15, 16 + by, 12, 2, c32('#f2f2f6'));
    if (mood === 'happy') { p.line(16, 12 + by, 18, 11 + by, c32('#1a1010')); p.line(23, 11 + by, 25, 12 + by, c32('#1a1010')); }
    else { p.rect(17, 11 + by, 2, 2, c32('#1a1010')); p.rect(24, 11 + by, 2, 2, c32('#1a1010')); }
    if (mood === 'angry') { p.line(15, 8 + by, 19, 10 + by, c32('#e4e4ea')); p.line(27, 8 + by, 23, 10 + by, c32('#e4e4ea')); }
    else { p.rect(15, 9 + by, 5, 1, c32('#e4e4ea')); p.rect(22, 9 + by, 5, 1, c32('#e4e4ea')); }
    // σαρίκι (μαύρο μαντήλι με κρόσσια)
    p.ellipse(21, 8 + by, 9, 4.5, 0, (x, y, u, v) => v < -0.2 ? BLK[2] : BLK[1]);
    for (let x = 13; x < 30; x += 2) p.rect(x, 11 + by, 1, 3, BLK[0]);
    p.outline(c32('#050508'));
    return p.commit();
  }
  function pappousPortrait(mood, talk) {
    const p = new Pix(32, 32);
    const BLK = R(['#0e0e12', '#1c1c24', '#2c2c38', '#40404e']), SK = R(['#a8704a', '#c68a62', '#e0aa84']);
    p.rect(4, 26, 24, 6, BLK[1]);
    p.ellipse(16, 16, 10, 11, 0, (x, y, u, v) => u < -0.2 && v < -0.1 ? SK[2] : SK[1]);
    p.ellipse(16, 26, 9, 6, 0, (x, y, u, v) => v < -0.2 ? c32('#ffffff') : c32('#e4e4ea'));
    p.rect(8, 19, 16, 3, c32('#f2f2f6'));
    if (talk) p.rect(13, 22, 6, 2, c32('#5a1a1a'));
    if (mood === 'smile') { p.line(10, 14, 12, 13, c32('#1a1010')); p.line(19, 13, 21, 14, c32('#1a1010')); }
    else { p.rect(10, 13, 3, 2, c32('#1a1010')); p.rect(19, 13, 3, 2, c32('#1a1010')); }
    if (mood === 'angry') { p.line(8, 9, 13, 12, c32('#e4e4ea')); p.line(24, 9, 19, 12, c32('#e4e4ea')); }
    else { p.rect(8, 10, 6, 1, c32('#e4e4ea')); p.rect(18, 10, 6, 1, c32('#e4e4ea')); }
    p.ellipse(16, 5, 13, 6, 0, (x, y, u, v) => v < -0.2 ? BLK[2] : BLK[1]);
    for (let x = 4; x < 29; x += 2) p.rect(x, 9, 1, 3, BLK[0]);
    p.outline(c32('#050508'));
    return p.commit();
  }

  // ----------------------------------- Special: κινητό με βιντεοκλήση ------
  S.vcall = function () {
    const w = 22, h = 32, p = new Pix(w, h);
    p.rect(2, 1, 18, 30, c32('#1c1c24')); p.rect(3, 2, 16, 28, c32('#2c2c38'));
    p.rect(4, 4, 14, 22, c32('#3a5a8a'));
    // δύο μικρά πρόσωπα (κάτω μεγάλο, πάνω δεξιά μικρό παράθυρο)
    p.ellipse(11, 16, 4, 4.5, c32('#e0aa84')); p.rect(7, 11, 8, 3, c32('#4a2a18')); p.rect(7, 21, 8, 5, c32('#17171f'));
    p.rect(9, 15, 1, 1, c32('#101018')); p.rect(12, 15, 1, 1, c32('#101018'));
    p.rect(13, 5, 4, 5, c32('#d8e4f0')); p.rect(14, 6, 2, 2, c32('#c68a62')); p.rect(14, 8, 2, 2, c32('#2a2a34'));
    // καρδούλα
    p.rect(5, 6, 2, 2, c32('#ff4f82')); p.rect(7, 6, 2, 2, c32('#ff4f82')); p.rect(6, 8, 2, 1, c32('#ff4f82'));
    p.rect(9, 27, 4, 2, c32('#e04a4a'));
    p.rect(9, 2, 4, 1, c32('#101014'));
    p.outline(c32('#050507'));
    return { c: p.commit(), ax: 11, ay: 16 };
  };

  S.buildCrete = function () {
    S.gullFrames = [gull(0), gull(1)];
    S.cannonballSpr = S.cannonball();
    const fr = (m, b) => { const r = pappous(m, b); return { R: U.mirror(r), L: r }; };
    S.pappous = { idle0: fr('idle', 0), idle1: fr('idle', 1), angry: fr('angry', 0), happy: fr('happy', 0), ax: 22, ay: 67 };
    S.portraits.pappous = {
      neutral: pappousPortrait('idle', false), talk: pappousPortrait('idle', true),
      smile: pappousPortrait('smile', false), smileTalk: pappousPortrait('smile', true),
      angry: pappousPortrait('angry', false), angryTalk: pappousPortrait('angry', true)
    };
  };

  const DECOR = {
    lighthouse: () => S.lighthouse(), fishboat: (s) => S.fishBoat(s), sachnisi: (s) => S.sachnisi(s), archway: () => S.archway(),
    fountain: () => S.fountain(), minaret: () => S.minaret(), palm: (s) => S.palm(s), cannon: () => S.cannonDecor(),
    fortgate: () => S.fortGate(), mosque: () => S.domeMosque(), cafe: (s) => S.cafeTable(s)
  };
  const prev = S.decorFactory;
  S.decorFactory = function (type, seed, opt) {
    const r = DECOR[type] ? DECOR[type](seed || 1, opt) : null;
    return r || prev(type, seed, opt);
  };
})();
