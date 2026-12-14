/* ==========================================================================
   finale.js — Το τέλος του 2.3 (επέκταση της Game): μετά τη συνάντηση, οθόνη
   με το κουτί-δώρο «???». Το γυρίζεις (σύρσιμο / βελάκια), το κουνάς
   (ακούγεται κάτι μέσα) και το ανοίγεις: πετάγεται το καπάκι, κομφετί, και
   βγαίνει το πραγματικό δώρο, που επίσης γυρίζει για να το δεις από παντού.
   Τρισδιάστατο σχήμα με ορθογραφική προβολή: κάθε έδρα είναι παραλληλόγραμμο,
   οπότε η υφή μπαίνει ακριβώς με ctx.setTransform.
   ========================================================================== */
(function () {
  const G = Game.prototype;

  // ----------------------------------------------------------- Υφές --------
  function tex(w, h, fn) { const c = U.canvas(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x, w, h); return c; }
  // Περιτύλιγμα: ροζ με πουά και χρυσή κορδέλα (cross = σταυρός για το καπάκι)
  function wrap(cross, w, h) {
    return tex(w, h, (x) => {
      x.fillStyle = '#d23f84'; x.fillRect(0, 0, w, h);
      for (let yy = 4; yy < h; yy += 10) for (let xx = (yy / 10 % 2) * 5 + 3; xx < w; xx += 10) { x.fillStyle = '#f07ab4'; x.fillRect(xx, yy, 3, 3); x.fillStyle = '#ffffff'; x.fillRect(xx, yy, 1, 1); }
      const band = (vx) => { x.fillStyle = '#f2c23a'; vx ? x.fillRect(w / 2 - 5, 0, 10, h) : x.fillRect(0, h / 2 - 5, w, 10); x.fillStyle = '#fff0a0'; vx ? x.fillRect(w / 2 - 5, 0, 2, h) : x.fillRect(0, h / 2 - 5, w, 2); x.fillStyle = '#b88a1a'; vx ? x.fillRect(w / 2 + 3, 0, 2, h) : x.fillRect(0, h / 2 + 3, w, 2); };
      band(true); if (cross) band(false);
      x.strokeStyle = '#7a1a4a'; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2);
    });
  }
  // Το δώρο: μαύρο compact σώμα. Μπροστά φακός, πάνω κουμπί και ροδέλα, πίσω οθόνη (χωρίς λογότυπο)
  function body(kind, w, h) {
    return tex(w, h, (x) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a3a44'); g.addColorStop(1, '#16161c');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,255,255,0.05)'; for (let yy = 0; yy < h; yy += 3) x.fillRect(0, yy, w, 1);      // υφή σαν δέρμα
      if (kind === 'front') {
        const cx = w * 0.56, cy = h * 0.52, R = h * 0.36;
        for (const [r, c] of [[R, '#0e0e12'], [R * 0.86, '#2a2a32'], [R * 0.7, '#08080c'], [R * 0.55, '#1a2a4a'], [R * 0.38, '#2f4a7a'], [R * 0.2, '#0a1020']]) { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
        x.fillStyle = 'rgba(200,230,255,0.55)'; x.beginPath(); x.arc(cx - R * 0.2, cy - R * 0.22, R * 0.12, 0, Math.PI * 2); x.fill();
        x.strokeStyle = '#8a8a96'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, R * 0.93, 0, Math.PI * 2); x.stroke();
        x.fillStyle = '#d8d8e0'; x.fillRect(w * 0.08, h * 0.14, w * 0.16, h * 0.16);                       // φλας
        x.fillStyle = '#f4f4f8'; x.fillRect(w * 0.09, h * 0.16, w * 0.14, h * 0.12);
        x.fillStyle = '#ff5a5a'; x.fillRect(w * 0.86, h * 0.14, 3, 3);                                     // λαμπάκι
        x.fillStyle = '#0a0a0e'; x.fillRect(w * 0.06, h * 0.4, w * 0.1, h * 0.5);                          // λαβή
      } else if (kind === 'back') {
        x.fillStyle = '#0a0a10'; x.fillRect(w * 0.08, h * 0.14, w * 0.6, h * 0.72);
        const sg = x.createLinearGradient(0, h * 0.14, 0, h * 0.86); sg.addColorStop(0, '#4a7ac0'); sg.addColorStop(1, '#f0a070');
        x.fillStyle = sg; x.fillRect(w * 0.1, h * 0.17, w * 0.56, h * 0.66);
        x.fillStyle = 'rgba(255,255,255,0.8)'; x.font = Math.round(h * 0.16) + 'px monospace'; x.fillText('♥', w * 0.33, h * 0.58);
        for (let i = 0; i < 4; i++) { x.fillStyle = '#5a5a66'; x.beginPath(); x.arc(w * 0.82, h * (0.25 + i * 0.17), h * 0.055, 0, Math.PI * 2); x.fill(); }
      } else if (kind === 'top') {
        x.fillStyle = '#c8c8d0'; x.beginPath(); x.arc(w * 0.78, h * 0.5, h * 0.26, 0, Math.PI * 2); x.fill();   // κουμπί λήψης
        x.fillStyle = '#9a9aa6'; x.beginPath(); x.arc(w * 0.78, h * 0.5, h * 0.16, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#2a2a32'; x.beginPath(); x.arc(w * 0.5, h * 0.5, h * 0.3, 0, Math.PI * 2); x.fill();     // ροδέλα
        x.strokeStyle = '#6a6a76'; for (let a = 0; a < 12; a++) { x.beginPath(); x.moveTo(w * 0.5, h * 0.5); x.lineTo(w * 0.5 + Math.cos(a / 2) * h * 0.3, h * 0.5 + Math.sin(a / 2) * h * 0.3); x.stroke(); }
      }
      x.strokeStyle = '#050508'; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2);
    });
  }

  // ------------------------------------------------- Ορθογραφική προβολή ---
  function rot(v, yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy;
    return [x, v[1] * cp + z * sp, -v[1] * sp + z * cp];      // θετικό pitch = βλέπουμε από πάνω
  }
  // Ζωγραφίζει κουτί διαστάσεων (W,H,D) με υφές ανά έδρα. faces: {front,back,left,right,top,bottom}
  function drawBox(ctx, cx, cy, sc, W, H, D, yaw, pitch, faces, liftTop) {
    const hx = W / 2, hy = H / 2, hz = D / 2;
    const F = [
      { n: [0, 0, -1], c: [[-hx, hy, -hz], [hx, hy, -hz], [-hx, -hy, -hz]], t: faces.front },
      { n: [0, 0, 1], c: [[hx, hy, hz], [-hx, hy, hz], [hx, -hy, hz]], t: faces.back },
      { n: [-1, 0, 0], c: [[-hx, hy, hz], [-hx, hy, -hz], [-hx, -hy, hz]], t: faces.left },
      { n: [1, 0, 0], c: [[hx, hy, -hz], [hx, hy, hz], [hx, -hy, -hz]], t: faces.right },
      { n: [0, 1, 0], c: [[-hx, hy, hz], [hx, hy, hz], [-hx, hy, -hz]], t: faces.top, top: true },
      { n: [0, -1, 0], c: [[-hx, -hy, -hz], [hx, -hy, -hz], [-hx, -hy, hz]], t: faces.bottom }
    ];
    const L = [-0.4, 0.7, -0.6], ln = Math.hypot(...L);
    const list = [];
    for (const f of F) {
      if (f.top && liftTop && liftTop.hide) continue;
      const n = rot(f.n, yaw, pitch);
      if (n[2] > -0.02) continue;                       // πίσω έδρα (κοιτάμε προς +z)
      const P = f.c.map(v => { let r = rot(v, yaw, pitch); if (f.top && liftTop) r = [r[0] + liftTop.dx, r[1] + liftTop.dy, r[2]]; return [cx + r[0] * sc, cy - r[1] * sc, r[2]]; });
      const light = Math.max(0.35, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / ln * -1 * 0.65 + 0.55);
      list.push({ P, t: f.t, light, z: (P[0][2] + P[1][2] + P[2][2]) / 3 });
    }
    list.sort((a, b) => b.z - a.z);
    for (const f of list) {
      const [p0, p1, p2] = f.P, tw = f.t.width, th = f.t.height;
      ctx.save();
      ctx.setTransform((p1[0] - p0[0]) / tw, (p1[1] - p0[1]) / tw, (p2[0] - p0[0]) / th, (p2[1] - p0[1]) / th, p0[0], p0[1]);
      ctx.drawImage(f.t, 0, 0);
      ctx.fillStyle = `rgba(0,0,0,${(1 - Math.min(1, f.light)) * 0.45})`; ctx.fillRect(0, 0, tw, th);
      if (f.light > 1) { ctx.fillStyle = `rgba(255,255,255,${(f.light - 1) * 0.5})`; ctx.fillRect(0, 0, tw, th); }
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ Ροή --------
  G.heartsBurst = function () {
    const p = this.p, s = this.sen;
    for (let i = 0; i < 18; i++) {
      const fx = (p.x + (s ? s.x : p.x)) / 2 + (Math.random() - 0.5) * 60;
      this.particles.push({ x: fx, y: p.y - 10 - Math.random() * 20, vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 60, g: -10, t: 0, life: 1.4 + Math.random() * 0.6, s: 3, c: i % 3 ? '#ff4f82' : '#ffd0e2' });
    }
    GameAudio.sfx('heart');
  };

  G.startGift = function () {
    if (!this.giftTex) {
      this.giftTex = {
        box: { front: wrap(false, 96, 80), back: wrap(false, 96, 80), left: wrap(false, 80, 80), right: wrap(false, 80, 80), top: wrap(true, 96, 80), bottom: wrap(false, 96, 80) },
        item: { front: body('front', 120, 72), back: body('back', 120, 72), left: body('side', 40, 72), right: body('side', 40, 72), top: body('top', 120, 40), bottom: body('side', 120, 40) }
      };
    }
    this.state = 'gift'; this.inputLock = 99;
    this.gift = { t: 0, yaw: -0.6, pitch: 0.35, vyaw: 0.35, vpitch: 0, drag: null, shake: 0, shakes: 0, open: 0, conf: [], btns: [], hint: 0 };
    this.startFade(-1, 0.6);
    GameAudio.playMusic('tender');
  };

  G.giftShake = function () {
    const Gf = this.gift; if (Gf.open || Gf.shake > 0) return;
    Gf.shake = 0.7; Gf.shakes++;
    // κροτάλισμα + πνιχτό «κλικ-κλικ» από μέσα
    GameAudio.sfx('rattle');
  };
  G.giftOpen = function () {
    const Gf = this.gift; if (Gf.open) return;
    Gf.open = 0.001;
    GameAudio.sfx('special');
    const vw = this.viewW, vh = this.viewH;
    for (let i = 0; i < 90; i++) Gf.conf.push({ x: vw / 2, y: vh * 0.5, vx: (Math.random() - 0.5) * 520, vy: -200 - Math.random() * 380, t: 0, c: ['#ff4f82', '#ffd24a', '#7ad8ff', '#9cf27a', '#ffffff', '#c88aff'][i % 6], r: Math.random() * 6 });
  };

  G.stepGift = function (dt) {
    const Gf = this.gift; Gf.t += dt;
    // περιστροφή από τα βελάκια
    const kx = (Input.right ? 1 : 0) - (Input.left ? 1 : 0), ky = (Input.down ? 1 : 0) - (Input.jumpHeld ? 1 : 0);
    if (kx) Gf.vyaw = kx * 2.2; if (ky) Gf.vpitch = ky * 1.6;
    if (!Gf.drag) { Gf.yaw += Gf.vyaw * dt; Gf.pitch += Gf.vpitch * dt; Gf.vyaw *= Math.pow(0.25, dt); Gf.vpitch *= Math.pow(0.1, dt); if (Math.abs(Gf.vyaw) < 0.25 && !kx) Gf.vyaw = 0.25 * Math.sign(Gf.vyaw || 1); }
    Gf.pitch = U.clamp(Gf.pitch, -1.2, 1.2);
    if (Gf.shake > 0) Gf.shake = Math.max(0, Gf.shake - dt);
    if (Gf.open) Gf.open += dt;
    for (const c of Gf.conf) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 420 * dt; c.vx *= Math.pow(0.5, dt); c.r += dt * 8; }
    Gf.conf = Gf.conf.filter(c => c.t < 4);
  };

  // Ποντίκι/αφή: σύρσιμο = γύρισμα, κουμπιά = κούνημα/άνοιγμα/συνέχεια
  G.giftPointer = function (x, y, type) {
    const Gf = this.gift; if (!Gf) return;
    if (type === 'down') {
      for (const b of Gf.btns) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
      Gf.drag = { x, y, t: performance.now() };
    } else if (type === 'move' && Gf.drag) {
      const dx = x - Gf.drag.x, dy = y - Gf.drag.y, dtm = Math.max(1, performance.now() - Gf.drag.t) / 1000;
      Gf.yaw += dx * 0.012; Gf.pitch += dy * 0.01;
      Gf.vyaw = dx * 0.012 / dtm * 0.5; Gf.vpitch = dy * 0.01 / dtm * 0.3;
      Gf.drag = { x, y, t: performance.now() };
    } else if (type === 'up') Gf.drag = null;
  };
  G.giftKey = function (e) {
    const Gf = this.gift; if (!Gf) return;
    if ((e.code === 'KeyK' || e.code === 'Space') && !Gf.open) { this.giftShake(); e.preventDefault(); }
    if ((e.code === 'Enter' || e.code === 'NumpadEnter')) { e.preventDefault(); if (!Gf.open) this.giftOpen(); else if (Gf.open > 2.5) this.giftDone(); }
  };
  G.giftDone = function () {
    if (this.gift.done) return;
    this.gift.done = true;
    this.startFade(1, 1.0);
    setTimeout(() => {
      this.state = 'done';
      this.hooks.onComplete && this.hooks.onComplete({ id: this.id, hearts: this.heartsGot, total: (this.prevTotal || 0) + this.world.hearts0.length + (this.def.fallHearts || 0) });
    }, 1100);
  };

  function button(ctx, Gf, label, x, y, w, h, col, fn) {
    ctx.fillStyle = '#2a0a1e'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, w, 3);
    const s = Font.sprite(label, '#ffffff', '#2a0a1e', 2); ctx.drawImage(s, Math.round(x + w / 2 - s.width / 2), Math.round(y + h / 2 - s.height / 2));
    Gf.btns.push({ x, y, w, h, fn });
  }

  G.drawGift = function (ctx) {
    const Gf = this.gift, vw = this.viewW, vh = this.viewH, T = this.giftTex;
    // φόντο: ζεστό σκοτάδι με αχνές λάμψεις
    const g = ctx.createRadialGradient(vw / 2, vh * 0.48, 10, vw / 2, vh * 0.48, Math.max(vw, vh) * 0.7);
    g.addColorStop(0, '#5a1a44'); g.addColorStop(1, '#14040f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    for (let i = 0; i < 40; i++) { const a = 0.3 + 0.3 * Math.sin(this.time * 1.2 + i); ctx.fillStyle = `rgba(255,220,240,${a * 0.5})`; ctx.fillRect(Math.round(U.hash(i, 1, 3) * vw), Math.round(U.hash(i, 2, 3) * vh), 2, 2); }
    const sc = Math.min(vw, vh) * 0.33, cx = vw / 2, cy = vh * 0.47;
    // ακτίνες φωτός όταν ανοίγει
    if (Gf.open) {
      const a = Math.min(1, Gf.open / 0.8) * 0.35;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(this.time * 0.25);
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillStyle = `rgba(255,230,160,${a * (i % 2 ? 0.6 : 1)})`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, -vh); ctx.lineTo(30, -vh); ctx.fill(); }
      ctx.restore();
    }
    const shx = Gf.shake > 0 ? Math.sin(Gf.t * 60) * 8 * (Gf.shake / 0.7) : 0, shr = Gf.shake > 0 ? Math.sin(Gf.t * 45) * 0.12 * (Gf.shake / 0.7) : 0;
    if (!Gf.open || Gf.open < 1.2) {
      // το κουτί (και το καπάκι που πετάγεται)
      const u = Gf.open ? Math.min(1, Gf.open / 1.2) : 0;
      const lift = Gf.open ? { dx: u * 2.2, dy: u * u * 3.5, hide: u > 0.85 } : null;
      ctx.save(); ctx.globalAlpha = Gf.open ? Math.max(0, 1 - u * 1.1) : 1;
      drawBox(ctx, cx + shx, cy, sc, 1.2, 1.0, 1.0, Gf.yaw + shr, Gf.pitch, T.box, lift);
      ctx.restore();
      // φιόγκος πάνω στο καπάκι
      if (!Gf.open) {
        const top = rot([0, 0.5, 0], Gf.yaw + shr, Gf.pitch), bx = cx + shx + top[0] * sc, by = cy - top[1] * sc;
        ctx.fillStyle = '#f2c23a';
        ctx.beginPath(); ctx.ellipse(bx - 14, by - 8, 14, 9, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(bx + 14, by - 8, 14, 9, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b88a1a'; ctx.beginPath(); ctx.ellipse(bx - 14, by - 8, 6, 4, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(bx + 14, by - 8, 6, 4, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e6a820'; ctx.fillRect(Math.round(bx - 6), Math.round(by - 12), 12, 9);
      }
    }
    if (Gf.open > 0.6) {
      // το δώρο ανεβαίνει από το κουτί και γυρίζει
      const u = Math.min(1, (Gf.open - 0.6) / 1.0), e = 1 - Math.pow(1 - u, 3);
      ctx.save(); ctx.globalAlpha = Math.min(1, u * 1.5);
      drawBox(ctx, cx, cy + (1 - e) * sc * 0.6, sc * (0.6 + 0.4 * e), 1.6, 0.98, 0.55, Gf.yaw, Gf.pitch * 0.8, T.item, null);
      // ο φακός που προεξέχει: κύκλος στο κέντρο της μπροστινής έδρας όταν φαίνεται
      ctx.restore();
    }
    // κομφετί
    for (const c of Gf.conf) { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-3, -1.5, 6, 3); ctx.restore(); }
    // κείμενα και κουμπιά
    Gf.btns = [];
    const title = Gf.open > 1.6 ? 'ΧΡΟΝΙΑ ΠΟΛΛΑ!' : '???';
    const ts = Font.sprite(title, Gf.open > 1.6 ? '#ffd24a' : '#ffd0e2', '#2a0a1e', 3);
    ctx.drawImage(ts, Math.round(vw / 2 - ts.width / 2), 14);
    const bw = Math.min(190, (vw - 60) / 2), bh = 40, by = vh - bh - 14;
    if (!Gf.open) {
      button(ctx, Gf, 'ΚΟΥΝΗΣΕ', Math.round(vw / 2 - bw - 10), by, bw, bh, '#8a3ac8', () => this.giftShake());
      button(ctx, Gf, 'ΑΝΟΙΞΕ', Math.round(vw / 2 + 10), by, bw, bh, '#d83a7a', () => this.giftOpen());
      if (Gf.t < 6) { ctx.globalAlpha = Math.min(1, (6 - Gf.t)); const h = Font.sprite('ΣΥΡΕ ΓΙΑ ΝΑ ΤΟ ΓΥΡΙΣΕΙΣ', '#ffd0e2', '#2a0a1e', 1.5); ctx.drawImage(h, Math.round(vw / 2 - h.width / 2), by - 24); ctx.globalAlpha = 1; }
    } else if (Gf.open > 2.5) {
      button(ctx, Gf, 'ΣΥΝΕΧΕΙΑ', Math.round(vw / 2 - bw / 2), by, bw, bh, '#d83a7a', () => this.giftDone());
    }
  };
})();
