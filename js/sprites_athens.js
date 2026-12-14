/* ==========================================================================
   sprites_athens.js — Γραφικά του 2.3 (Αθήνα, Βήμα 3): Παρθενώνας, αρχαίες
   κολόνες, νεοκλασικά της Πλάκας, περίπτερο, φανοστάτης, περιστέρια,
   μηχανάκι ντελίβερι, το κουτί-δώρο «???» (special). Όλα με κώδικα.
   ========================================================================== */
(function () {
  const S = Sprites, c32 = U.c32, Pix = U.Pix, R = U.ramp;
  const MAR = R(['#a8866a', '#d8b896', '#f0d6b2', '#fff0d8']);           // μάρμαρο στο ηλιοβασίλεμα
  const IRON = c32('#1e1e26');

  // Έδαφος: 'marble' βράχος/μάρμαρο της Ακρόπολης · 'street' πεζοδρόμιο με πλάκες
  const prevTerrain = S.terrainCrete;
  S.terrainCrete = function (tx, ty, nb, depth, ch, style) {
    if (ch === 'B' || (style !== 'marble' && style !== 'street')) return prevTerrain(tx, ty, nb, depth, ch, style);
    const T = 32, p = new Pix(T, T), wx0 = tx * T, wy0 = ty * T, top = !nb.u;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const wx = wx0 + x, wy = wy0 + y, n = U.hash(wx >> 1, wy >> 1, 13);
      let col;
      if (style === 'marble') {
        if (top && y < 6) { col = (wx % 24 === 0 || y === 5) ? MAR[0] : n < 0.2 ? MAR[1] : MAR[2]; if (y === 0) col = MAR[3]; }
        else { const rk = ['#8a6a4e', '#a8865e', '#c4a274', '#6e5238'].map(c32); col = n < 0.15 ? rk[3] : n > 0.86 ? rk[2] : rk[1]; if (((wy + (wx >> 3) * 5) % 15) === 0 && n > 0.3) col = rk[3]; }
      } else {
        if (top && y < 10) {
          const jx = wx % 16, jy = y;
          col = (jx === 0 || jy === 4 || jy === 9) ? c32('#8a8478') : n < 0.25 ? c32('#c2bcb0') : c32('#d2ccc0');
          if (y === 0) col = c32('#e8e2d6');
        } else if (top && y < 13) col = c32('#9a9488');                        // κράσπεδο
        else col = depth >= 1 ? (n < 0.5 ? c32('#3a3a42') : c32('#44444c')) : (n < 0.5 ? c32('#4a4a52') : c32('#54545c'));   // άσφαλτος από κάτω
      }
      p.set(x, y, col);
    }
    const edge = c32('#3a2a1e');
    for (let i = 0; i < T; i++) { if (!nb.u) p.set(i, 0, edge); if (!nb.l) p.set(0, i, edge); if (!nb.r) p.set(T - 1, i, edge); }
    return p.commit();
  };

  // ---------------------------------------------------------- Διακοσμητικά --
  S.parthenonBig = function () {
    const w = 236, h = 112, p = new Pix(w, h);
    p.rect(0, h - 8, w, 8, MAR[1]); p.rect(4, h - 14, w - 8, 6, MAR[2]); p.rect(8, h - 19, w - 16, 5, MAR[3]);
    for (let i = 0; i < 11; i++) {
      const x = 14 + i * 20; if (i === 6 || i === 7) continue;      // λείπουν κολόνες (ερείπιο)
      const top = (i === 9) ? 46 : 28;
      p.rect(x, top, 12, h - 19 - top, MAR[2]); p.rect(x, top, 3, h - 19 - top, MAR[3]); p.rect(x + 9, top, 3, h - 19 - top, MAR[0]);
      for (let k = x + 4; k < x + 9; k += 2) p.rect(k, top, 1, h - 19 - top, MAR[1]);
      p.rect(x - 2, top - 4, 16, 4, MAR[3]);
    }
    // επιστύλιο (με κενό στη μέση) και αέτωμα αριστερά
    p.rect(8, 16, 120, 9, MAR[2]); p.rect(8, 16, 120, 1, MAR[3]); for (let x = 10; x < 126; x += 7) p.rect(x, 19, 3, 4, MAR[1]);
    p.rect(176, 16, 52, 9, MAR[2]); p.rect(176, 16, 52, 1, MAR[3]);
    for (let y = 0; y < 16; y++) { const hw = Math.round(58 * (y / 15)); p.rect(68 - hw, y, hw * 2, 1, y === 15 ? MAR[1] : MAR[2]); }
    // σκαλωσιά (όπως σχεδόν πάντα!)
    for (let y = 30; y < h - 19; y += 12) p.rect(150, y, 22, 1, c32('#8a8a92'));
    p.rect(150, 28, 1, h - 47, c32('#8a8a92')); p.rect(171, 28, 1, h - 47, c32('#8a8a92'));
    p.outline(c32('#5a4030'));
    return { c: p.commit(), ax: 118, ay: h - 1 };
  };
  S.ruinColumn = function (seed) {
    const hh = [70, 46, 30][(seed - 1) % 3], w = 22, h = hh + 10, p = new Pix(w, h);
    p.rect(1, h - 6, 20, 6, MAR[1]); p.rect(1, h - 6, 20, 1, MAR[3]);
    p.rect(5, h - 6 - hh, 12, hh, MAR[2]); p.rect(5, h - 6 - hh, 3, hh, MAR[3]); p.rect(14, h - 6 - hh, 3, hh, MAR[0]);
    for (let k = 9; k < 14; k += 2) p.rect(k, h - 6 - hh, 1, hh, MAR[1]);
    for (let x = 5; x < 17; x++) if ((x * 7) % 3 === 0) p.set(x, h - 7 - hh, 0);     // σπασμένη κορυφή
    if (seed === 1) { p.rect(2, h - 10 - hh, 18, 4, MAR[3]); }
    p.outline(c32('#5a4030'));
    return { c: p.commit(), ax: 11, ay: h - 1 };
  };
  // Νεοκλασικό της Πλάκας: παστέλ πρόσοψη, αέτωμα, σιδερένιο μπαλκόνι, ψηλές μπαλκονόπορτες
  S.neoclassical = function (seed) {
    const cols = [['#d89a8a', '#f2c2b2'], ['#e0c27a', '#f4dca2'], ['#9ab8c8', '#c6dce6'], ['#c8b0d0', '#e4d0ea'], ['#e8d8c0', '#f8eedc']][(seed - 1) % 5];
    const w = 84, h = 118, p = new Pix(w, h), A = c32(cols[0]), B = c32(cols[1]), WH = c32('#fbf6ec');
    p.rect(4, 22, 76, 96, B); p.rect(72, 22, 8, 96, A);
    p.rect(2, 20, 80, 4, WH); p.rect(0, 16, 84, 4, WH);                                  // κορνίζα
    for (let y = 0; y < 16; y++) { const hw = Math.round(30 * (y / 15)); p.rect(42 - hw, y, hw * 2, 1, y === 15 ? A : WH); }   // αέτωμα
    p.ellipse(42, 10, 4, 3, A);
    for (const x of [12, 34, 56]) {
      // μπαλκονόπορτες με παντζούρια και ανώφλι
      p.rect(x - 2, 30, 18, 3, WH); p.rect(x, 33, 14, 30, c32('#2f5a44')); for (let y = 35; y < 62; y += 3) p.rect(x + 1, y, 12, 1, c32('#24463a'));
      p.rect(x + 6, 33, 2, 30, c32('#1c3a2e'));
      p.rect(x - 2, 72, 18, 3, WH); p.rect(x, 75, 14, 34, c32('#2f5a44')); for (let y = 77; y < 108; y += 3) p.rect(x + 1, y, 12, 1, c32('#24463a'));
    }
    // σιδερένιο μπαλκόνι
    p.rect(6, 62, 72, 3, WH); for (let x = 8; x < 76; x += 4) p.rect(x, 54, 1, 8, IRON); p.rect(6, 53, 72, 1, IRON);
    p.rect(0, 112, 84, 6, WH);
    p.outline(c32('#4a3a2e'));
    return { c: p.commit(), ax: 42, ay: h - 1 };
  };
  S.kiosk = function () {
    const w = 64, h = 74, p = new Pix(w, h);
    p.rect(2, 14, 60, 60, c32('#2a6a8a')); p.rect(2, 14, 60, 3, c32('#3a8aaa'));
    p.rect(0, 6, 64, 8, c32('#c23b2a')); for (let x = 0; x < 64; x += 8) p.rect(x, 6, 4, 8, c32('#f2efe6'));          // τέντα
    p.rect(8, 20, 48, 30, c32('#f2efe6'));
    const mags = ['#e83a3a', '#3a7ae8', '#f2c23a', '#3ab85a', '#e86aa8', '#8a5ae8'];
    for (let i = 0; i < 12; i++) { p.rect(10 + (i % 6) * 8, 22 + Math.floor(i / 6) * 13, 6, 11, c32(mags[(i * 5) % 6])); p.rect(11 + (i % 6) * 8, 24 + Math.floor(i / 6) * 13, 4, 1, c32('#ffffff')); }
    p.rect(8, 52, 48, 4, c32('#d8d2c4'));
    p.rect(44, 56, 16, 18, c32('#e8f4fa')); p.rect(46, 58, 12, 6, c32('#9ad4f0')); p.rect(46, 65, 12, 6, c32('#f0a8a8'));  // ψυγειάκι
    p.rect(6, 58, 30, 14, c32('#1f4f6a'));
    p.outline(c32('#10202a'));
    return { c: p.commit(), ax: 32, ay: h - 1 };
  };
  S.streetLamp = function () {
    const w = 18, h = 96, p = new Pix(w, h);
    p.rect(7, 16, 4, 80, IRON); p.rect(5, 88, 8, 8, IRON); p.rect(6, 40, 6, 2, IRON);
    p.rect(3, 4, 12, 12, IRON); p.rect(5, 6, 8, 8, c32('#ffe6a0')); p.rect(6, 7, 3, 3, c32('#fff8dc'));
    p.rect(8, 0, 2, 4, IRON);
    p.outline(c32('#0a0a10'));
    return { c: p.commit(), ax: 9, ay: h - 1 };
  };
  function pigeon(f) {
    const w = 28, h = 18, p = new Pix(w, h);
    const G1 = c32('#7a8090'), G2 = c32('#9aa0ae'), N = c32('#5a8a7a');
    p.ellipse(15, 10, 8, 4, 0, (x, y, u, v) => v > 0.3 ? c32('#b8bcc6') : G2);
    p.ellipse(7, 8, 3.6, 3.2, G1); p.rect(8, 10, 3, 2, N); p.rect(2, 8, 2, 1, c32('#e0a060')); p.set(6, 7, c32('#e83a2a'));
    p.line(22, 10, 27, 8, G1); p.line(22, 11, 27, 12, G1);
    if (f === 0) { p.line(13, 8, 19, 1, G1); p.line(14, 8, 22, 2, G1); }
    else { p.line(13, 11, 19, 17, G1); p.line(14, 11, 22, 16, G1); }
    p.outline(c32('#2a2e38'));
    return p.commit();
  }
  S.scooter = function () {
    const w = 58, h = 42, p = new Pix(w, h);
    // κουτί ντελίβερι (ουδέτερο, χωρίς λογότυπο)
    p.rect(34, 6, 20, 18, c32('#d83a2a')); p.rect(34, 6, 20, 2, c32('#f06a5a')); p.rect(36, 12, 16, 3, c32('#f2efe6'));
    // μηχανάκι
    p.ellipse(12, 34, 7, 7, 0, (x, y, u, v) => (u * u + v * v) < 0.25 ? c32('#8a8a92') : c32('#1a1a20'));
    p.ellipse(46, 34, 7, 7, 0, (x, y, u, v) => (u * u + v * v) < 0.25 ? c32('#8a8a92') : c32('#1a1a20'));
    p.rect(14, 24, 32, 6, c32('#e8e4dc')); p.rect(14, 24, 32, 2, c32('#ffffff')); p.rect(8, 14, 6, 16, c32('#e8e4dc'));
    p.rect(6, 12, 8, 3, c32('#2a2a30')); p.rect(2, 16, 5, 4, c32('#ffe27a'));
    // οδηγός με κράνος
    p.rect(22, 8, 10, 14, c32('#3a4a6a')); p.ellipse(26, 5, 6, 5, c32('#e83a2a')); p.rect(21, 4, 4, 3, c32('#2a2a34'));
    p.rect(14, 14, 9, 3, c32('#3a4a6a')); p.rect(26, 22, 4, 6, c32('#2a2a34'));
    p.outline(c32('#0a0a10'));
    return p.commit();
  };
  // Special: κουτί-δώρο «???»
  S.giftbox = function () {
    const w = 30, h = 30, p = new Pix(w, h);
    p.rect(3, 11, 24, 18, c32('#c23b7a')); p.rect(3, 11, 24, 2, c32('#e86aa8')); p.rect(23, 13, 4, 16, c32('#8a1a54'));
    p.rect(1, 7, 28, 6, c32('#d84a8a')); p.rect(1, 7, 28, 1, c32('#f28ac0'));
    p.rect(13, 7, 5, 22, c32('#ffd24a')); p.rect(13, 7, 1, 22, c32('#fff0a0'));
    p.ellipse(10, 4, 5, 3.5, c32('#ffd24a')); p.ellipse(20, 4, 5, 3.5, c32('#ffd24a')); p.rect(13, 3, 5, 4, c32('#e6a820'));
    for (const [x, y] of [[6, 16], [21, 22], [8, 24], [18, 15]]) p.set(x, y, c32('#ffffff'));
    p.outline(c32('#3a0a24'));
    return { c: p.commit(), ax: 15, ay: 15 };
  };

  // ------------------------------------------- Ο Λουκιανός (για το φινάλε) ---
  // Κοντά σγουρά καστανά μαλλιά, πυκνά φρύδια, μεγάλο χαμόγελο, ελαφρύ μούσι,
  // μαύρο πουλόβερ με λευκό γιακά από μέσα, σκούρο τζιν. Λίγο ψηλότερος από την Αγγελική.
  const LH = R(['#1e120c', '#2e1c12', '#45291a', '#5e3a24']), LK = R(['#b97f5c', '#d9a27c', '#efc29e']);
  const LT = R(['#0c0c12', '#16161e', '#22222c']), LJ = R(['#1c2638', '#26344c', '#34466a']);
  function louFrame(o) {
    const w = 32, h = 36, p = new Pix(w, h), by = o.by || 0, dir = o.dir || 1, oy = 4;
    // πόδια
    for (const [lx, dx, dy] of [[12.5, (o.lLeg || [0, 0])[0], (o.lLeg || [0, 0])[1]], [18.5, (o.rLeg || [0, 0])[0], (o.rLeg || [0, 0])[1]]]) {
      const x0 = Math.round(lx + dx);
      for (let y = 26 + oy + by; y <= 29 + oy + dy; y++) { p.set(x0 - 1, y, LJ[2]); p.set(x0, y, LJ[1]); p.set(x0 + 1, y, LJ[0]); }
      p.rect(x0 - 1, 30 + oy + dy, 4, 2, c32('#141418')); p.rect(x0 - 1, 30 + oy + dy, 4, 1, c32('#3a3a44'));
    }
    // χέρια
    const arm = (sx, sy, hx, hy) => { p.line(sx, sy, hx, hy, LT[1]); p.line(sx + (sx < 16 ? -1 : 1), sy, hx + (sx < 16 ? -1 : 1), hy, LT[0]); p.set(hx, hy + 1, LK[1]); p.set(hx + (sx < 16 ? -1 : 1), hy + 1, LK[0]); };
    const lh = o.lHand || [9, 26], rh = o.rHand || [23, 26];
    arm(10, 20 + oy + by, lh[0], lh[1] + oy - 1); arm(22, 20 + oy + by, rh[0], rh[1] + oy - 1);
    // μαύρο πουλόβερ (φαρδύτεροι ώμοι) + ζώνη τζιν
    const hw = [5, 6, 6, 6, 6, 6, 5];
    for (let i = 0; i < hw.length; i++) { const y = 19 + oy + i + by; for (let x = 16 - hw[i]; x < 16 + hw[i]; x++) { const f = (x - (16 - hw[i])) / (hw[i] * 2 - 1); p.set(x, y, f < 0.22 ? LT[2] : f > 0.78 ? LT[0] : LT[1]); } }
    for (let x = 11; x <= 21; x++) p.set(x, 21 + oy + by, LT[2]);                              // πλέξη στη λαιμόκοψη
    for (let x = 12; x <= 20; x++) { p.set(x, 26 + oy + by, LJ[1]); p.set(x, 27 + oy + by, LJ[0]); }
    // λευκός γιακάς και λαιμός
    p.rect(13, 17 + oy + by, 6, 3, c32('#f2f2f4')); p.rect(14, 17 + oy + by, 4, 2, LK[0]);
    // αυτιά, πρόσωπο
    p.rect(9, 11 + oy + by, 2, 4, LK[0]); p.rect(21, 11 + oy + by, 2, 4, LK[0]);
    p.ellipse(16, 11.4 + oy + by, 6.2, 6.4, 0, (x, y, u, v) => (u > 0.55) ? LK[0] : (v > 0.62) ? LK[0] : (u < -0.3 && v < 0.2) ? LK[2] : LK[1]);
    // ελαφρύ μούσι στο σαγόνι
    for (const [x, y] of [[12, 15], [13, 16], [19, 16], [20, 15], [15, 17], [17, 17], [11, 13], [21, 13]]) p.set(x, y + oy + by, c32('#9a6a50'));
    // σγουρά κοντά μαλλιά: όγκος στην κορυφή, κοντά στα πλάγια
    const curls = [[16, 5.6, 6], [11.2, 7, 3.2], [20.8, 7, 3.2], [13.4, 4.6, 3], [18.8, 4.4, 3], [9.8, 9, 1.8], [22.2, 9, 1.8]];
    for (const [cx, cy, r] of curls) p.ellipse(cx, cy + oy + by, r, r * 0.72, 0, (x, y, u, v) => (u < -0.3 && v < -0.3) ? LH[3] : v > 0.4 ? LH[0] : LH[1]);
    for (let i = 0; i < 14; i++) { const x = 11 + ((i * 5) % 11), y = 2 + oy + by + ((i * 3) % 5); p.set(x, y, i % 2 ? LH[3] : LH[2]); }
    p.rect(10, 8 + oy + by, 12, 1, LH[1]); p.set(10, 9 + oy + by, LH[1]); p.set(21, 9 + oy + by, LH[1]);
    // φρύδια (πυκνά), μάτια
    const ex = dir > 0 ? 1 : 0, ey = 11 + oy + by;
    if (o.mood === 'angry') { p.line(11, ey - 3, 14, ey - 2, LH[0]); p.line(21, ey - 3, 18, ey - 2, LH[0]); }
    else { p.rect(11, ey - 3, 4, 1, LH[0]); p.rect(18, ey - 3, 4, 1, LH[0]); p.set(11, ey - 2, LH[1]); p.set(21, ey - 2, LH[1]); }
    if (o.mood === 'happy') { p.line(12, ey, 13, ey - 1, c32('#1a0e0a')); p.line(13, ey - 1, 14, ey, c32('#1a0e0a')); p.line(18, ey, 19, ey - 1, c32('#1a0e0a')); p.line(19, ey - 1, 20, ey, c32('#1a0e0a')); }
    else { p.rect(12 + ex, ey - 1, 2, 2, c32('#1a0e0a')); p.rect(18 + ex, ey - 1, 2, 2, c32('#1a0e0a')); p.set(12 + ex, ey - 1, c32('#ffffff')); p.set(18 + ex, ey - 1, c32('#ffffff')); }
    // μύτη + χαμόγελο με δόντια
    p.set(16 + ex, ey + 1, LK[0]); p.set(16 + ex, ey + 2, LK[0]);
    p.rect(13, ey + 3, 7, 1, c32('#5a3026')); p.rect(13, ey + 4, 7, 1, c32('#ffffff')); p.rect(14, ey + 5, 5, 1, c32('#5a3026'));
    p.set(12, ey + 3, c32('#5a3026')); p.set(20, ey + 3, c32('#5a3026'));
    p.set(11, ey + 1, c32('#e8a890')); p.set(21, ey + 1, c32('#e8a890'));
    p.outline(c32('#1a0e12'));
    return p.commit();
  }
  function louPortrait(mood, talk) {
    const p = new Pix(32, 32);
    p.rect(4, 27, 24, 5, LT[1]); p.rect(12, 25, 8, 3, c32('#f2f2f4')); p.rect(13, 24, 6, 2, LK[0]);
    p.rect(3, 13, 3, 6, LK[0]); p.rect(26, 13, 3, 6, LK[0]);
    p.ellipse(16, 15, 11, 11.5, 0, (x, y, u, v) => (u > 0.55) ? LK[0] : (v > 0.62) ? LK[0] : (u < -0.3 && v < 0.2) ? LK[2] : LK[1]);
    for (const [x, y] of [[8, 20], [9, 22], [23, 22], [24, 20], [12, 24], [20, 24], [16, 25]]) p.set(x, y, c32('#9a6a50'));
    const curls = [[16, 5.5, 10], [8, 8, 5], [24, 8, 5], [11, 4, 5], [21, 4, 5], [5, 12, 2.6], [27, 12, 2.6]];
    for (const [cx, cy, r] of curls) p.ellipse(cx, cy, r, r * 0.7, 0, (x, y, u, v) => (u < -0.3 && v < -0.3) ? LH[3] : v > 0.4 ? LH[0] : LH[1]);
    for (let i = 0; i < 20; i++) p.set(6 + ((i * 7) % 21), 1 + ((i * 3) % 8), i % 2 ? LH[3] : LH[2]);
    if (mood === 'angry') { p.line(8, 10, 13, 12, LH[0]); p.line(24, 10, 19, 12, LH[0]); }
    else { p.rect(8, 10, 6, 2, LH[0]); p.rect(18, 10, 6, 2, LH[0]); }
    if (mood === 'smile') { p.line(9, 15, 11, 13, c32('#1a0e0a')); p.line(11, 13, 13, 15, c32('#1a0e0a')); p.line(19, 15, 21, 13, c32('#1a0e0a')); p.line(21, 13, 23, 15, c32('#1a0e0a')); }
    else { p.rect(10, 13, 3, 3, c32('#1a0e0a')); p.rect(19, 13, 3, 3, c32('#1a0e0a')); p.set(10, 13, c32('#ffffff')); p.set(19, 13, c32('#ffffff')); }
    p.rect(15, 16, 2, 3, LK[0]);
    if (talk) { p.rect(11, 21, 10, 4, c32('#7a2a2a')); p.rect(12, 21, 8, 1, c32('#ffffff')); }
    else { p.rect(11, 21, 10, 2, c32('#7a2a2a')); p.rect(12, 21, 8, 1, c32('#ffffff')); p.set(10, 20, c32('#7a2a2a')); p.set(21, 20, c32('#7a2a2a')); }
    p.rect(7, 18, 2, 1, c32('#e89a8a')); p.rect(23, 18, 2, 1, c32('#e89a8a'));
    p.outline(c32('#1a0e12'));
    return p.commit();
  }

  S.bench = function () {
    const w = 64, h = 30, p = new Pix(w, h), Wd = R(['#4a2c18', '#6e4627', '#9a6a3a', '#c79a5c']);
    for (const y of [4, 9, 16]) { p.rect(4, y, 56, 4, Wd[2]); p.rect(4, y, 56, 1, Wd[3]); }
    for (const x of [8, 54]) { p.rect(x, 2, 3, 28, IRON); p.rect(x - 2, 27, 7, 3, IRON); }
    p.rect(6, 20, 52, 2, IRON);
    p.outline(c32('#0a0a10'));
    return { c: p.commit(), ax: 32, ay: h - 1 };
  };
  S.buildAthens = function () {
    const fr = (o) => ({ R: louFrame(Object.assign({ dir: 1 }, o)), L: U.mirror(louFrame(Object.assign({}, o, { dir: -1 }))) });
    S.lou = { idle0: fr({}), idle1: fr({ by: 1 }), happy: fr({ mood: 'happy' }), angry: fr({ mood: 'angry' }), wave: fr({ rHand: [26, 13] }), ax: 16, ay: 35 };
    S.portraits.lou = {
      neutral: louPortrait('idle', false), talk: louPortrait('idle', true), smile: louPortrait('smile', false), smileTalk: louPortrait('smile', true),
      angry: louPortrait('angry', false), angryTalk: louPortrait('angry', true)
    };
    S.pigeonFrames = [pigeon(0), pigeon(1)];
    S.scooterSpr = S.scooter();
  };
  const DECOR = { parthenonBig: () => S.parthenonBig(), ruin: (s) => S.ruinColumn(s), neoclassical: (s) => S.neoclassical(s), kiosk: () => S.kiosk(), lamp: () => S.streetLamp(), bench: () => S.bench() };
  const prev = S.decorFactory;
  S.decorFactory = function (type, seed, opt) {
    const r = DECOR[type] ? DECOR[type](seed || 1, opt) : null;
    return r || prev(type, seed, opt);
  };
})();
