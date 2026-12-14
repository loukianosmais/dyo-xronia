/* ==========================================================================
   ufo.js — Το ξαφνικό UFO του 2.3 (επέκταση της Game). Στη στήλη def.ufo.c,
   χωρίς καμία προειδοποίηση: σβήνει η μουσική, τρέμει η οθόνη, κατεβαίνει
   από τον ουρανό ένας ιπτάμενος δίσκος με έναν μικρό πράσινο εξωγήινο,
   ρίχνει πράσινη δέσμη, σηκώνει την Αγγελική και εξαφανίζεται προς τα πάνω.
   (Βήμα 2: μετά έρχεται η οθόνη «μεταγραφής» και η ελεύθερη πτώση.)
   ========================================================================== */
(function () {
  const G = Game.prototype, c32 = U.c32, Pix = U.Pix;

  // -------------------------------------------------- Ιπτάμενος δίσκος ----
  function ufoSprite(f) {
    const w = 112, h = 56, p = new Pix(w, h), cx = 56;
    // γυάλινος θόλος με τον εξωγήινο
    p.ellipse(cx, 22, 20, 17, 0, (x, y, u, v) => y > 24 ? 0 : (u < -0.3 && v < -0.3) ? c32('#e8fbff') : c32('#9fe2f2'));
    // εξωγήινος: πράσινο κεφάλι, μαύρα μάτια, κεραίες
    p.ellipse(cx, 18, 8, 7, 0, (x, y, u, v) => u < -0.3 && v < -0.2 ? c32('#9cf27a') : c32('#5cc84a'));
    p.ellipse(cx - 3, 18, 2.4, 3, c32('#0a0a14')); p.ellipse(cx + 3, 18, 2.4, 3, c32('#0a0a14'));
    p.set(cx - 4, 17, c32('#ffffff')); p.set(cx + 2, 17, c32('#ffffff'));
    p.line(cx - 4, 12, cx - 6, 7, c32('#5cc84a')); p.line(cx + 4, 12, cx + 6, 7, c32('#5cc84a'));
    p.rect(cx - 7, 6, 2, 2, c32('#ffe27a')); p.rect(cx + 5, 6, 2, 2, c32('#ffe27a'));
    p.rect(cx - 2, 22, 4, 1, c32('#2a6a1a'));
    // ανταύγεια στο γυαλί
    p.line(cx - 13, 14, cx - 9, 9, c32('#ffffff'));
    // δίσκος
    p.ellipse(cx, 32, 52, 12, 0, (x, y, u, v) => v < -0.45 ? c32('#e6ebf2') : v > 0.4 ? c32('#5a6274') : v > 0.05 ? c32('#8a93a6') : c32('#b8c0ce'));
    p.rect(cx - 50, 31, 100, 1, c32('#4a5264'));
    // φωτάκια: αλλάζουν αργά (όχι γρήγορο αναβόσβημα)
    const cols = ['#ff5a5a', '#ffe27a', '#7af2ff', '#9cf27a'];
    for (let i = 0; i < 9; i++) { const x = cx - 40 + i * 10, col = cols[(i + f) % 4]; p.rect(x - 1, 34, 3, 3, c32(col)); }
    p.ellipse(cx, 42, 16, 4, 0, () => c32('#4a5264'));
    p.outline(c32('#1a1e2a'));
    return p.commit();
  }

  G.startAbduct = function () {
    const p = this.p;
    if (!Sprites.ufoFrames) Sprites.ufoFrames = [0, 1, 2, 3].map(ufoSprite);
    p.vx = 0; p.vy = 0;
    if (this.swords) this.swords.clear();
    GameAudio.stopMusic && GameAudio.stopMusic();
    GameAudio.sfx('ufo');
    this.state = 'abduct'; this.inputLock = 99;
    this.abd = { t: 0, x: p.x + p.w / 2, gy: p.y + p.h, py0: p.y, ux: p.x + p.w / 2 + 40, uy: -80, hide: false, beam: 0, faded: false, done: false };
    this.shake = Math.max(this.shake, 0.5);
  };

  G.stepAbduct = function (dt) {
    const A = this.abd, p = this.p;
    A.t += dt; p.animT += dt;
    const hoverY = A.gy - 150;
    if (A.t < 1.3) {                       // κατεβαίνει από τον ουρανό
      const u = A.t / 1.3, e = 1 - Math.pow(1 - u, 3);
      A.uy = -80 + (hoverY + 80) * e; A.ux = A.x + 40 * (1 - e);
      p.facing = 1;
    } else if (A.t < 1.6) {
      A.uy = hoverY + Math.sin(A.t * 4) * 2;
      if (A.beam === 0) { A.beam = 0.01; GameAudio.sfx('beam'); }
    } else if (A.t < 3.3) {                // δέσμη: η Αγγελική σηκώνεται
      A.uy = hoverY + Math.sin(A.t * 4) * 2;
      A.beam = Math.min(1, A.beam + dt * 4);
      const u = (A.t - 1.6) / 1.7, e = u * u;
      p.y = A.py0 - (A.py0 - (hoverY + 8)) * e;
      p.x = A.x - p.w / 2 + Math.sin(A.t * 6) * 3 * (1 - u);
      p.onGround = false; p.vy = -40;
      if (Math.random() < 0.5) this.particles.push({ x: A.x + (Math.random() - 0.5) * 40, y: A.gy - Math.random() * 120, vx: 0, vy: -60, g: 0, t: 0, life: 0.8, s: 2, c: Math.random() < 0.5 ? '#c8ff9a' : '#ffffff' });
    } else if (A.t < 3.6) {
      A.hide = true; A.beam = Math.max(0, A.beam - dt * 4);
    } else if (A.t < 4.4) {                // φεύγει προς τα πάνω
      A.beam = 0;
      const u = (A.t - 3.6) / 0.8;
      A.uy = hoverY - u * u * 420; A.ux = A.x + u * u * 120;
    }
    if (A.t > 4.3 && !A.faded) { A.faded = true; this.startFade(1, 0.8); }
    if (A.t > 5.3 && !A.done) {
      A.done = true; this.state = 'done';
      this.hooks.onComplete && this.hooks.onComplete({ id: this.id, hearts: this.heartsGot, total: this.world.hearts0.length });
    }
  };

  G.drawAbduct = function (ctx, camX) {
    const A = this.abd, yOff = this.yOff;
    const ux = Math.round(A.ux - camX), uy = Math.round(A.uy + yOff);
    if (A.beam > 0) {                      // πράσινη δέσμη (ημιδιαφανής τραπεζοειδής)
      const top = uy + 40, bot = Math.round(A.gy + yOff), wTop = 14, wBot = 46;
      ctx.save(); ctx.globalAlpha = 0.33 * A.beam;
      ctx.fillStyle = '#9cff7a';
      ctx.beginPath(); ctx.moveTo(ux - wTop, top); ctx.lineTo(ux + wTop, top); ctx.lineTo(ux + wBot, bot); ctx.lineTo(ux - wBot, bot); ctx.fill();
      ctx.globalAlpha = 0.25 * A.beam; ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 6; k++) { const yy = top + ((this.time * 90 + k * 30) % (bot - top)); const f = (yy - top) / (bot - top), hw = wTop + (wBot - wTop) * f; ctx.fillRect(ux - hw, Math.round(yy), hw * 2, 2); }
      ctx.restore();
    }
    const img = Sprites.ufoFrames[Math.floor(this.time * 2.5) % 4];
    ctx.drawImage(img, ux - 56, uy - 28);
  };
})();
