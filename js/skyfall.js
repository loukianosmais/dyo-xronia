/* ==========================================================================
   skyfall.js — 2.3, Βήμα 2 (επέκταση της Game):
   (α) «Μεταγραφή σε εξέλιξη»: χάρτης του Αιγαίου, το UFO ταξιδεύει από το
       Ρέθυμνο στην Αθήνα, μπάρα φόρτωσης με αστεία μηνύματα.
   (β) Ελεύθερη πτώση πάνω από την Αθήνα: ο εξωγήινος χαιρετά, η Αγγελική
       πέφτει μέσα από τα σύννεφα (ΧΩΡΙΣ εμπόδια), μαζεύει καρδιές με
       αριστερά/δεξιά και προσγειώνεται στην Ακρόπολη.
   ========================================================================== */
(function () {
  const G = Game.prototype, c32 = U.c32, Pix = U.Pix;
  const TR_DUR = 7.4;           // διάρκεια οθόνης μεταγραφής (δευτ.)
  const FALL_D = 2400;          // ύψος πτώσης (px)
  const FALL_V = 200;           // ταχύτητα πτώσης (px/s)

  // ------------------------------------------------- Χάρτης (lon, lat) ----
  const CRETE = [[23.52, 35.29], [23.6, 35.6], [23.75, 35.52], [24.05, 35.55], [24.25, 35.47], [24.5, 35.42], [24.85, 35.4], [25.1, 35.33], [25.45, 35.3], [25.75, 35.33], [26.0, 35.25], [26.3, 35.28], [26.15, 35.05], [25.85, 35.0], [25.5, 34.98], [25.0, 34.95], [24.75, 34.93], [24.45, 35.1], [24.05, 35.2], [23.75, 35.23]];
  const MAIN = [[22.2, 38.8], [23.2, 38.8], [23.6, 38.45], [24.1, 38.2], [24.05, 38.0], [23.95, 37.75], [24.03, 37.65], [23.9, 37.7], [23.75, 37.85], [23.55, 37.95], [23.45, 37.9], [23.15, 37.95], [23.15, 37.6], [23.4, 37.4], [23.05, 37.25], [23.0, 36.75], [22.75, 36.45], [22.2, 36.45]];
  const EVIA = [[23.6, 38.8], [24.2, 38.8], [24.6, 38.15], [24.35, 38.12], [23.9, 38.45]];
  const ISL = [[25.45, 37.05, 0.13], [25.15, 37.08, 0.09], [25.35, 37.45, 0.06], [25.43, 36.42, 0.06], [24.43, 36.7, 0.1], [24.92, 36.62, 0.05], [24.68, 36.97, 0.05], [25.1, 37.6, 0.07], [24.85, 37.85, 0.11], [24.93, 37.43, 0.05], [24.53, 37.15, 0.05], [25.0, 36.85, 0.05]];
  const RETH = [24.47, 35.37], ATH = [23.73, 37.98], CTRL = [25.4, 36.5];

  G.startTransfer = function () {
    const p = this.p;
    this.state = 'transfer'; this.inputLock = 99;
    this.tr = { t: 0, faded: false }; Sprites.makeUfo();
    this.abd = null;
    this.startFade(-1, 0.6);
    GameAudio.playMusic('space');
  };
  G.stepTransfer = function (dt) {
    const R = this.tr; R.t += dt;
    if (R.t > TR_DUR - 0.6 && !R.faded) { R.faded = true; this.startFade(1, 0.6); }
    if (R.t > TR_DUR) this.startFall();
  };

  function proj(vw, vh) {
    const lon0 = 22.3, lon1 = 26.6, lat0 = 34.6, lat1 = 38.7, k = Math.cos(36.6 * Math.PI / 180);
    const mw = (lon1 - lon0) * k, mh = lat1 - lat0, top = 34, bot = 62;
    const sc = Math.min((vw - 40) / mw, (vh - top - bot) / mh);
    const ox = (vw - mw * sc) / 2, oy = top + ((vh - top - bot) - mh * sc) / 2;
    return ([lo, la]) => [ox + (lo - lon0) * k * sc, oy + (lat1 - la) * sc];
  }
  function poly(ctx, P, pts, fill, edge) {
    ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function bez(a, c, b, u) { return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]]; }

  G.drawTransfer = function (ctx) {
    const R = this.tr, vw = this.viewW, vh = this.viewH, P = proj(vw, vh);
    ctx.fillStyle = '#0b1a3a'; ctx.fillRect(0, 0, vw, vh);
    // θάλασσα με ελαφριά κυματάκια
    for (let i = 0; i < 70; i++) { const x = U.hash(i, 1, 5) * vw, y = 30 + U.hash(i, 2, 5) * (vh - 100); if (Math.sin(this.time * 0.8 + i) > 0.3) { ctx.fillStyle = 'rgba(120,170,240,0.25)'; ctx.fillRect(Math.round(x), Math.round(y), 5, 1); } }
    poly(ctx, P, MAIN, '#3c5a3a', '#8fb07a'); poly(ctx, P, EVIA, '#3c5a3a', '#8fb07a'); poly(ctx, P, CRETE, '#3c5a3a', '#8fb07a');
    for (const [lo, la, r] of ISL) { const [x, y] = P([lo, la]); ctx.fillStyle = '#3c5a3a'; ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * 40), 0, Math.PI * 2); ctx.fill(); }
    // διαδρομή
    const u = U.clamp((R.t - 0.6) / (TR_DUR - 1.8), 0, 1), e = u * u * (3 - 2 * u);
    ctx.fillStyle = 'rgba(255,240,150,0.85)';
    for (let k = 0; k <= 40; k++) { const s = k / 40; if (s > e) break; if (k % 2) continue; const [x, y] = P(bez(RETH, CTRL, ATH, s)); ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
    // πόλεις
    for (const [q, name] of [[RETH, 'ΡΕΘΥΜΝΟ'], [ATH, 'ΑΘΗΝΑ']]) {
      const [x, y] = P(q);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6); ctx.fillStyle = '#ff4f82'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
      const s = Font.sprite(name, '#ffffff', '#0b1a3a', 1.5); ctx.drawImage(s, Math.round(x - s.width / 2), Math.round(y + (q === RETH ? 8 : -22)));
    }
    // UFO
    const [ux, uy] = P(bez(RETH, CTRL, ATH, e)), img = Sprites.ufoFrames[Math.floor(this.time * 2.5) % 4];
    ctx.drawImage(img, Math.round(ux - 28), Math.round(uy - 26 + Math.sin(this.time * 3) * 2), 56, 28);
    // τίτλος
    const t = Font.sprite('ΜΕΤΑΓΡΑΦΗ ΣΕ ΕΞΕΛΙΞΗ', '#ffe27a', '#0b1a3a', 2);
    ctx.drawImage(t, Math.round(vw / 2 - t.width / 2), 10);
    // μπάρα φόρτωσης + μηνύματα
    const bw = Math.min(460, vw - 60), bx = Math.round((vw - bw) / 2), by = vh - 42, pct = Math.floor(e * 100);
    ctx.fillStyle = '#05101f'; ctx.fillRect(bx - 3, by - 3, bw + 6, 16);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 1, by - 1, bw + 2, 12);
    ctx.fillStyle = '#05101f'; ctx.fillRect(bx, by, bw, 10);
    ctx.fillStyle = e >= 1 ? '#5cd65c' : '#ff4f82'; ctx.fillRect(bx, by, Math.round(bw * e), 10);
    const msgs = ['ΕΠΕΞΕΡΓΑΣΙΑ ΑΙΤΗΣΗΣ ΜΕΤΑΓΡΑΦΗΣ...', 'ΥΠΟΛΟΓΙΣΜΟΣ ΜΟΡΙΩΝ...', 'ΕΛΕΓΧΟΣ ΔΙΚΑΙΟΛΟΓΗΤΙΚΩΝ...', 'Η ΜΕΤΑΓΡΑΦΗ ΕΓΚΡΙΘΗΚΕ!'];
    const mi = e >= 1 ? 3 : Math.min(2, Math.floor(e * 3));
    const m = Font.sprite(msgs[mi] + (mi < 3 ? '  ' + pct + '%' : ''), mi === 3 ? '#7dff7d' : '#ffffff', '#0b1a3a', 1.5);
    ctx.drawImage(m, Math.round(vw / 2 - m.width / 2), by + 16);
    if (mi === 3) {                         // ✓ ζωγραφισμένο
      const cx = Math.round(vw / 2 + m.width / 2 + 10), cy = by + 21;
      ctx.fillStyle = '#7dff7d'; for (let i = 0; i < 4; i++) ctx.fillRect(cx - 4 + i, cy + i - 1, 2, 2); for (let i = 0; i < 7; i++) ctx.fillRect(cx + i, cy + 2 - i, 2, 2);
    }
  };

  // ------------------------------------------------- Ελεύθερη πτώση --------
  function parthenon() {
    const w = 150, h = 62, p = new Pix(w, h);
    const M = U.ramp(['#a8866a', '#d8b896', '#f0d6b2', '#fff0d8']);
    p.rect(0, h - 6, w, 6, M[1]); p.rect(4, h - 10, w - 8, 4, M[2]); p.rect(8, h - 13, w - 16, 3, M[3]);
    for (let i = 0; i < 9; i++) { const x = 12 + i * 15; if (i === 5) continue; p.rect(x, 18, 8, h - 31, M[2]); p.rect(x, 18, 2, h - 31, M[3]); p.rect(x + 6, 18, 2, h - 31, M[0]); }
    p.rect(8, 12, w - 16, 6, M[2]); p.rect(8, 12, w - 16, 1, M[3]);
    for (let x = 10; x < w - 10; x += 6) p.rect(x, 14, 3, 3, M[1]);
    for (let y = 0; y < 12; y++) { const hw = Math.round((w - 20) / 2 * (y / 11)); p.rect(w / 2 - hw, y, hw * 2, 1, y === 11 ? M[1] : M[2]); }
    p.rect(w / 2 - 22, 8, 44, 1, M[1]);
    p.outline(c32('#5a4030'));
    return p.commit();
  }
  G.startFall = function () {
    const vw = this.viewW, p = this.p;
    if (!Sprites.parthenonSpr) Sprites.parthenonSpr = parthenon();
    Sprites.makeUfo();
    this.tr = null;
    this.state = 'fall'; this.inputLock = 0;
    // καρδιές: σε «μονοπάτια» και τόξα ώστε να είναι ευχάριστο να τις κυνηγάς
    const hearts = [], rng = U.rng(2323), n = this.def.fallHearts || 16;
    for (let i = 0; i < n; i++) {
      const y = 520 + i * ((FALL_D - 900) / n), x = vw / 2 + Math.sin(i * 0.9) * Math.min(vw * 0.32, 230) + (rng() - 0.5) * 40;
      hearts.push({ x: U.clamp(x, 40, vw - 40), y, got: false });
    }
    // σύννεφα σε 3 επίπεδα βάθους
    const clouds = [];
    for (let i = 0; i < 40; i++) clouds.push({ x: rng() * (vw + 200) - 100, y: rng() * (FALL_D + 600) - 200, s: 0.6 + rng() * 1.4, z: [0.5, 0.8, 1.25][i % 3] });
    this.fall = { t: 0, y: 0, x: vw / 2, vx: 0, hearts, clouds, landed: 0, faded: false, done: false, ufoT: 0, spark: [] };
    p.facing = 1;
    this.startFade(-1, 0.5);
    GameAudio.sfx('whoosh');
  };
  G.stepFall = function (dt) {
    const F = this.fall, vw = this.viewW, p = this.p;
    F.t += dt; F.ufoT += dt; p.animT += dt;
    const endY = FALL_D;
    if (!F.landed) {
      const start = Math.min(1, F.t / 1.4);                   // ξεκινά αργά κάτω από το UFO
      const left = endY - F.y, auto = left < 520;              // τέλος: «πλοήγηση» στην Ακρόπολη
      if (auto) { F.vx = 0; F.x += (vw / 2 - F.x) * Math.min(1, dt * 2.4); }
      else {
        const dir = (Input.right ? 1 : 0) - (Input.left ? 1 : 0);
        if (dir) { F.vx += dir * 900 * dt; F.vx = U.clamp(F.vx, -220, 220); p.facing = dir; }
        else F.vx *= Math.pow(0.02, dt);
        F.x = U.clamp(F.x + F.vx * dt, 28, vw - 28);
      }
      const v = FALL_V * (0.25 + 0.75 * start) * (left < 180 ? Math.max(0.35, left / 180) : 1);
      F.y += v * dt;
      for (const h of F.hearts) {
        if (h.got) continue;
        if (Math.abs(h.x - F.x) < 22 && Math.abs(h.y - (F.y + 14)) < 24) {
          h.got = true; this.collectHeart({ x: -9999, y: -9999 });
          for (let k = 0; k < 8; k++) F.spark.push({ x: h.x, y: h.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, t: 0 });
        }
      }
      if (F.y >= endY) { F.y = endY; F.landed = 0.001; GameAudio.sfx('land'); for (let k = 0; k < 16; k++) F.spark.push({ x: F.x + (Math.random() - 0.5) * 30, y: F.y + 26, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 90, t: 0, dust: true }); }
    } else {
      F.landed += dt;
      if (F.landed > 1.8 && !F.faded) { F.faded = true; this.startFade(1, 0.9); }
      if (F.landed > 2.9 && !F.done) { F.done = true; this.enterAthens(); }
    }
    for (const s of F.spark) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.dust ? 200 : 0) * dt; }
    F.spark = F.spark.filter(s => s.t < 0.6);
  };

  function cloud(ctx, x, y, s, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 26], [50, 2, 20], [-22, 6, 16], [70, 8, 14], [30, 10, 22]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e6eef8';
    ctx.fillRect(Math.round(x - 30 * s), Math.round(y + 12 * s), Math.round(110 * s), Math.round(8 * s));
    ctx.globalAlpha = 1;
  }

  G.drawFall = function (ctx) {
    const F = this.fall, vw = this.viewW, vh = this.viewH, camY = F.y - vh * 0.36, prog = U.clamp(F.y / FALL_D, 0, 1);
    // ουρανός: από βαθύ μπλε ψηλά, σε ζεστό ηλιοβασίλεμα κοντά στην Αθήνα
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    const top = U.lerpColor ? null : null;
    const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = (pa >> 16) + ((pb >> 16) - (pa >> 16)) * k, gg = ((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * k, bl = (pa & 255) + ((pb & 255) - (pa & 255)) * k; return `rgb(${r | 0},${gg | 0},${bl | 0})`; };
    g.addColorStop(0, mix('#1a3a7a', '#4a6ab0', prog)); g.addColorStop(0.6, mix('#3a68b8', '#e8a070', prog)); g.addColorStop(1, mix('#6a9ad8', '#f6c080', prog));
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    // σύννεφα πίσω
    for (const c of F.clouds) if (c.z < 1) { const y = c.y - camY * c.z; if (y > -80 && y < vh + 60) cloud(ctx, c.x, y, c.s, c.z < 0.6 ? 0.45 : 0.7); }
    // η πόλη και η Ακρόπολη από κάτω
    const groundY = FALL_D + 28 - camY;
    if (groundY < vh + 260) {
      // μακρινή πόλη (σπιτάκια) και ο λόφος
      ctx.fillStyle = '#c9a882'; ctx.fillRect(0, groundY + 70, vw, vh);
      for (let i = 0; i < 60; i++) {
        const x = (i * 37) % (vw + 40) - 20, h = 14 + (i * 13) % 26, y = groundY + 70 - h + (i % 3) * 18;
        ctx.fillStyle = i % 4 === 0 ? '#e8d8c0' : i % 4 === 1 ? '#f2e6d2' : '#d8c4a6'; ctx.fillRect(x, y, 30, h + 40);
        ctx.fillStyle = 'rgba(255,220,120,0.9)'; if (i % 3 === 0) ctx.fillRect(x + 6, y + 6, 4, 4);
      }
      // ο βράχος της Ακρόπολης
      ctx.fillStyle = '#9a7a5a';
      ctx.beginPath(); ctx.moveTo(vw / 2 - 210, groundY + 90); ctx.lineTo(vw / 2 - 150, groundY + 30); ctx.lineTo(vw / 2 - 95, groundY + 4); ctx.lineTo(vw / 2 + 100, groundY + 2); ctx.lineTo(vw / 2 + 150, groundY + 26); ctx.lineTo(vw / 2 + 220, groundY + 90); ctx.fill();
      ctx.fillStyle = '#b8966e'; ctx.fillRect(vw / 2 - 98, groundY, 200, 6);
      ctx.fillStyle = '#7a5a3e'; for (let i = 0; i < 9; i++) ctx.fillRect(vw / 2 - 160 + i * 38, groundY + 40 + (i % 2) * 18, 10, 2);
      ctx.fillStyle = '#4a6a3a'; for (let i = 0; i < 12; i++) ctx.fillRect(vw / 2 - 180 + i * 32, groundY + 60 + (i % 3) * 8, 5, 4);
      const pt = Sprites.parthenonSpr; ctx.drawImage(pt, Math.round(vw / 2 - pt.width / 2), Math.round(groundY - pt.height + 2));
    }
    // UFO στην αρχή: ο εξωγήινος χαιρετά και φεύγει
    if (F.ufoT < 3.2) {
      const u = Math.max(0, F.ufoT - 1.6) / 1.6, ux = vw / 2 + u * u * 300, uy = 46 - F.t * 30 * 0 - u * u * 200 - camY * 0.15;
      const img = Sprites.ufoFrames[Math.floor(this.time * 2.5) % 4]; ctx.drawImage(img, Math.round(ux - 56), Math.round(uy - 28));
      if (F.ufoT < 2.2) {                  // χεράκι που κουνιέται
        const wv = Math.sin(this.time * 9) > 0 ? -1 : 1;
        ctx.fillStyle = '#5cc84a'; ctx.fillRect(Math.round(ux + 9), Math.round(uy - 30 + wv), 3, 8); ctx.fillRect(Math.round(ux + 8 + wv), Math.round(uy - 33 + wv), 5, 4);
        const s = Font.sprite('ΑΝΤΙΟ!', '#c8ff9a', '#0b1a3a', 1.5); ctx.drawImage(s, Math.round(ux + 18), Math.round(uy - 46));
      }
    }
    // καρδιές
    const hs = Sprites.heart.c;
    for (const h of F.hearts) { if (h.got) continue; const y = h.y - camY + Math.sin(this.time * 3 + h.x) * 2; if (y < -20 || y > vh + 20) continue; ctx.drawImage(hs, Math.round(h.x - hs.width), Math.round(y - hs.height), hs.width * 2, hs.height * 2); }
    // η Αγγελική
    const S = Sprites.player, py = F.y - camY;
    const img = S[F.landed ? (F.landed > 0.4 ? (Math.floor(this.time * 1.7) % 2 ? 'idle1' : 'idle0') : 'crouch') : (Math.floor(this.time * 6) % 2 ? 'fall' : 'jump')][this.p.facing >= 0 ? 'R' : 'L'];
    ctx.drawImage(img, Math.round(F.x - 16), Math.round(py - img.height + 28));
    // ριπές αέρα δίπλα της
    if (!F.landed) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 4; i++) { const yy = (py + 40 + ((this.time * 260 + i * 37) % 120)) | 0; ctx.fillRect(Math.round(F.x - 22 + (i % 2) * 44), yy, 1, 10); } }
    for (const s of F.spark) { ctx.fillStyle = s.dust ? 'rgba(210,190,160,0.8)' : (s.t * 10 | 0) % 2 ? '#ffffff' : '#ff8fb0'; ctx.fillRect(Math.round(s.x), Math.round(s.y - camY), 2, 2); }
    // σύννεφα μπροστά (ημιδιαφανή)
    for (const c of F.clouds) if (c.z > 1) { const y = c.y - camY * c.z; if (y > -80 && y < vh + 60) cloud(ctx, c.x, y, c.s, 0.35); }
    if (F.t < 4) {
      const a = Math.min(1, (4 - F.t) / 1);
      ctx.globalAlpha = a; const s = Font.sprite('ΜΑΖΕΨΕ ΤΙΣ ΚΑΡΔΙΕΣ!', '#ffffff', '#3b0a24', 1.5); ctx.drawImage(s, Math.round(vw / 2 - s.width / 2), vh - 40); ctx.globalAlpha = 1;
    }
  };

  // ---------------------------- Συνέχεια στην Αθήνα (ίδιο ημιεπίπεδο 2.3) --
  G.enterAthens = function () {
    const keep = { lives: this.lives, bank: this.lifeBank, got: this.heartsGot };
    const prev = (this.prevTotal || 0) + this.world.hearts0.length + (this.def.fallHearts || 0);
    const def = Levels[this.def.next];
    this.fall = null;
    this.def = def;
    this.sk = (def.sensei && def.sensei.key) || 'sensei';
    if (!this.save[this.sk]) this.save[this.sk] = { solved: false, wrong: [] };
    this.save[this.sk].solved = false;
    this.world = new World(def, { found: this.save.found, senseiSolved: false });
    this.prerenderTerrain();
    this.bd = Backdrop.build(def.theme, this.viewW, this.viewH);
    this.entering = true; this.restart(true); this.entering = false;
    this.cats = def.cats ? new Cats(this.world, def.cats) : null;
    this.lives = keep.lives; this.lifeBank = keep.bank; this.heartsGot = keep.got; this.prevTotal = prev;
    this.athensBase = { got: keep.got };
    GameAudio.playMusic(def.music);
  };

  // Πλήρης οθόνη για τη μεταγραφή και την πτώση (χωρίς τον κόσμο του επιπέδου)
  G.renderSky = function (ctx) {
    const vw = this.viewW, vh = this.viewH;
    ctx.save();
    if (this.state === 'transfer') this.drawTransfer(ctx); else this.drawFall(ctx);
    ctx.restore();
    if (this.state === 'fall') this.drawHUD(ctx);
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${this.fade})`; ctx.fillRect(0, 0, vw, vh); }
  };
})();
