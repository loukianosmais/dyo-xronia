/* ==========================================================================
   swords.js — Ιπτάμενα katana (εμπόδιο του 1.2), στυλ "laser" του Jetpack Joyride.
   Κάθε σπαθί έχει: c = στήλη-σκανδάλη, y = ύψος σε γραμμές πλέγματος
   (6.65 = χαμηλά, 6.2 = στη μέση, 5.5 = ψηλά, με το έδαφος στη γραμμή 7).
   Όταν η Αγγελική περάσει τη στήλη c, εμφανίζεται στη δεξιά άκρη της οθόνης
   προειδοποίηση (!) στο ύψος του σπαθιού. Μετά από WARN δευτερόλεπτα το σπαθί
   πετάει ΟΡΙΖΟΝΤΙΑ προς τα αριστερά, χωρίς να ακολουθεί τον χαρακτήρα.
   Αν τη χτυπήσει, χάνει μία ζωή. Λεπτομέρειες ρύθμισης: levels/level1_2.js.
   ========================================================================== */
(function () {
  const T = CFG.TILE;
  const WARN = 1.0;
  // Είδη βλημάτων: katana (1.2) και exam = διαγώνισμα (2.1)
  const KINDS = {
    katana: { len: 54, hh: 3, speed: 330, lanes: { low: 6.65, mid: 6.22, high: 5.5 }, spr: () => Sprites.katanaSpr },
    exam: { len: 30, hh: 6, speed: 300, lanes: { low: 6.7, mid: 6.1, high: 5.5 }, spr: () => Sprites.examSpr },
    // καρχαρίας (2.2): τυχαία λωρίδα· aim = πιθανότητα να "σημαδέψει" τη λωρίδα της παίκτριας
    // μπάλα κανονιού από τη Φορτέτσα (2.3): λωρίδες δίνονται ανά βολή (numeric) γιατί το έδαφος αλλάζει ύψος
    cannon: { len: 18, hh: 8, speed: 300, lanes: { low: 6.62, mid: 6.18, high: 5.5 }, spr: () => Sprites.cannonballSpr, smoke: true },
    shark: { len: 60, hh: 7, speed: 430, aim: 0.75, lanes: { a: 4.05, b: 4.95, c: 5.85, d: 6.75, e: 7.65, f: 8.5 }, spr: () => Sprites.sharkSpr, bubbles: true }
  };   // χαμηλά (πήδα) / μέση (πήδα ή σκύψε) / ψηλά (στάσου όρθια)

  // Χάρτινη μπάλα: κυλά/αναπηδά στο πάτωμα προς τα αριστερά (παίζει μόνο στο 2.1)
  const BALL = { r: 9, speed: 185, period: 0.64, height: 66 };

  // Υπο-είδη ανά βλήμα (kind σε κάθε εγγραφή): όλα ΟΡΙΖΟΝΤΙΑ από δεξιά
  const SUB = {
    gull: { len: 30, hh: 6, speed: 320, draw: (ctx, x, y, s) => ctx.drawImage(Sprites.gullFrames[Math.floor(s.x / 22) % 2 ? 1 : 0], x - 2, y - 10) },
    pigeon: { len: 24, hh: 6, speed: 290, draw: (ctx, x, y, s) => ctx.drawImage(Sprites.pigeonFrames[Math.floor(s.x / 18) % 2 ? 1 : 0], x - 2, y - 9) },
    scooter: { len: 46, hh: 12, speed: 360, draw: (ctx, x, y, s) => {
      const im = Sprites.scooterSpr; ctx.drawImage(im, x - 4, y - im.height + 14);
      ctx.fillStyle = 'rgba(200,200,200,0.5)'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 50 + i * 9 + ((Math.floor(s.x / 7) + i) % 3), y + 6 - i, 4 - i, 3 - (i > 1 ? 1 : 0));
    } }
  };
  // Γλάρος (2.3): βουτιά σε σχήμα U προς το σημείο όπου ήταν η Αγγελική (με μικρή πρόβλεψη)
  const GULL = { r: 10, dur: 1.35, span: 230, lead: 0.55 };

  class Swords {
    // list: [{c, lanes:['low','mid','high'], jit}] — σε ΚΑΘΕ ξεκίνημα/respawn το ύψος
    // (και λίγο η θέση σκανδάλης) επιλέγονται ΤΥΧΑΙΑ, ώστε να μην είναι ποτέ ίδια η σειρά.
    constructor(list, rand, kind, balls, gulls) {
      this.K = KINDS[kind] || KINDS.katana;
      this.rand = rand || Math.random;
      this.list = (list || []).map(o => ({ sub: SUB[o.kind] || null, c0: o.c, jit: o.jit === undefined ? 1 : o.jit, lanes: o.lanes || (o.y !== undefined ? [o.y] : Object.keys(this.K.lanes)), c: o.c, y: 0, st: 'idle', t: 0, x: 0, w: false }));
      this.balls = (balls || []).map(o => ({ c0: o.c, jit: o.jit === undefined ? 1 : o.jit, c: o.c, st: 'idle', t: 0, x: 0, ph: 0, w: false }));
      // gulls: [{c, gy (γραμμή εδάφους εκεί), jit}]
      this.gulls = (gulls || []).map(o => ({ c0: o.c, jit: o.jit === undefined ? 1 : o.jit, gy: o.gy || 7, c: o.c, st: 'idle', t: 0, tx: 0, w: false }));
      this.pad = 0;   // επιπλέον περιθώριο hitbox (μόνο για τον αυτόματο έλεγχο)
    }
    // fromX: από πού ξεκινά η παίκτρια. Σπαθιά πριν από αυτό το σημείο θεωρούνται "ξοδεμένα".
    reset(fromX) {
      for (const s of this.list) {
        const lane = s.lanes[Math.floor(this.rand() * s.lanes.length)];
        s.y = (typeof lane === 'number' ? lane : this.K.lanes[lane]) * T;
        s.c = s.c0 + (this.rand() * 2 - 1) * s.jit;
        s.st = s.c * T >= fromX ? 'idle' : 'done'; s.t = 0; s.w = false;
      }
      // ποτέ δύο κοντινοί στην ίδια λωρίδα
      for (let i = 1; i < this.list.length; i++) {
        const a = this.list[i - 1], b = this.list[i];
        if (Math.abs(a.c - b.c) < 4 && Math.abs(a.y - b.y) < 20) {
          // διάλεξε άλλη λωρίδα ΑΠΟ ΤΙΣ ΔΙΚΕΣ ΤΟΥ (ποτέ κάτω από το έδαφος)
          const alt = b.lanes.map(l => (typeof l === 'number' ? l : this.K.lanes[l]) * T).filter(y => Math.abs(y - a.y) >= 20);
          if (alt.length) b.y = alt[Math.floor(this.rand() * alt.length)];
        }
      }
      for (const g of this.gulls) { g.c = g.c0 + (this.rand() * 2 - 1) * g.jit; g.st = g.c * T >= fromX ? 'idle' : 'done'; g.t = 0; g.w = false; }
      for (const b of this.balls) {
        b.c = b.c0 + (this.rand() * 2 - 1) * b.jit; b.ph = this.rand();
        b.st = b.c * T >= fromX ? 'idle' : 'done'; b.t = 0; b.w = false;
      }
    }
    ballY(b) {   // κέντρο της μπάλας: αναπηδά με σταθερό ρυθμό
      const u = (((b.t + b.ph * BALL.period) % BALL.period) + BALL.period) % BALL.period / BALL.period;
      return 7 * T - BALL.r - 4 * BALL.height * u * (1 - u);
    }
    gullPos(g) {   // θέση του γλάρου κατά τη βουτιά (u: 0..1)
      const u = Math.min(1, g.t / GULL.dur), gy = g.gy * T - 16, top = gy - 230;
      return { x: g.tx + GULL.span * (1 - 2 * u), y: top + (gy - top) * (1 - Math.pow(2 * u - 1, 2)), u };
    }
    clear() { for (const s of this.list.concat(this.balls, this.gulls)) if (s.st === 'warn' || s.st === 'fly') s.st = 'done'; }
    get any() { return this.list.concat(this.balls, this.gulls).some(s => s.st === 'warn' || s.st === 'fly'); }

    // Επιστρέφει true αν χτύπησε την παίκτρια
    update(dt, p, camX, vw, sfx, canHit) {
      let hit = false;
      const px = p.x + p.w / 2;
      for (const s of this.list) {
        // γλάρος (2.3): πετά ΟΡΙΖΟΝΤΙΑ όπως τα υπόλοιπα, με δικό του μέγεθος/ταχύτητα
        const LEN = s.sub ? s.sub.len : this.K.len, HH = s.sub ? s.sub.hh : this.K.hh, SPEED = s.sub ? s.sub.speed : this.K.speed;
        if (s.st === 'idle') {
          if (px >= s.c * T) {
            s.st = 'warn'; s.t = 0; if (sfx) sfx('blip');
            if (this.K.aim && this.rand() < this.K.aim) {      // σημαδεύει τη λωρίδα της παίκτριας (όχι αν ήδη πετά άλλος εκεί)
              const ly = Object.values(this.K.lanes).map(v => v * T), py = p.y + p.h / 2;
              let best = ly[0]; for (const v of ly) if (Math.abs(v - py) < Math.abs(best - py)) best = v;
              if (!this.list.some(o => o !== s && (o.st === 'warn' || o.st === 'fly') && Math.abs(o.y - best) < 20)) s.y = best;
            }
          }
        } else if (s.st === 'warn') {
          s.t += dt;
          if (s.t >= WARN) { s.st = 'fly'; s.x = camX + vw + 24; if (sfx) sfx('whoosh'); }
        } else if (s.st === 'fly') {
          s.x -= SPEED * dt;
          // σταματά αν βρει τοίχο/έδαφος (δεν περνά ποτέ μέσα από το έδαφος)
          if (this.solid && this.solid(s.x + 3, s.y)) { s.st = 'done'; if (this.onPuff) this.onPuff(s.x + 3, s.y); continue; }
          const pd = this.pad;
          if (canHit !== false && s.x + 2 - pd < p.x + p.w && s.x + LEN - 4 + pd > p.x && s.y - HH - pd < p.y + p.h && s.y + HH + pd > p.y) {
            s.st = 'done'; hit = true;
          } else {
            // ξυστά: ήχος σφυρίγματος μία φορά όταν περνά από την παίκτρια
            if (!s.w && s.x < p.x + p.w + 4 && s.x + LEN > p.x) {
              s.w = true;
              const gap = Math.max(0, p.y - (s.y + HH), (s.y - HH) - (p.y + p.h));
              if (gap <= 34 && sfx) sfx('whiz');
            }
            if (s.x < camX - LEN - 40) s.st = 'done';
          }
        }
      }
      // γλάροι
      for (const g of this.gulls) {
        if (g.st === 'idle') {
          if (px >= g.c * T) { g.st = 'warn'; g.t = 0; g.tx = px + p.vx * (WARN + GULL.dur / 2) * GULL.lead; if (sfx) sfx('blip'); }
        } else if (g.st === 'warn') {
          g.t += dt;
          if (g.t >= WARN) { g.st = 'fly'; g.t = 0; if (sfx) sfx('whoosh'); }
        } else if (g.st === 'fly') {
          g.t += dt;
          const q = this.gullPos(g), R = GULL.r + this.pad;
          const nx = Math.max(p.x, Math.min(q.x, p.x + p.w)), ny = Math.max(p.y, Math.min(q.y, p.y + p.h));
          if (canHit !== false && Math.hypot(q.x - nx, q.y - ny) < R) { g.st = 'done'; hit = true; }
          else if (q.u >= 1) g.st = 'done';
        }
      }
      // χάρτινες μπάλες
      for (const b of this.balls) {
        if (b.st === 'idle') {
          if (px >= b.c * T) { b.st = 'warn'; b.t = 0; if (sfx) sfx('blip'); }
        } else if (b.st === 'warn') {
          b.t += dt;
          if (b.t >= WARN) { b.st = 'fly'; b.t = 0; b.x = camX + vw + 24; if (sfx) sfx('whoosh'); }
        } else if (b.st === 'fly') {
          b.t += dt; b.x -= BALL.speed * dt;
          const by = this.ballY(b), R = BALL.r - 1 + this.pad;
          const nx = Math.max(p.x, Math.min(b.x, p.x + p.w)), ny = Math.max(p.y, Math.min(by, p.y + p.h));
          const d = Math.hypot(b.x - nx, by - ny);
          if (canHit !== false && d < R) { b.st = 'done'; hit = true; }
          else {
            if (!b.w && b.x < p.x + p.w + 4 && b.x > p.x - 4) { b.w = true; if (d <= BALL.r + 22 && sfx) sfx('whiz'); }
            if (b.x < camX - 40) b.st = 'done';
          }
        }
      }
      return hit;
    }

    snapshot() { return { s: this.list.map(s => [s.st, s.t, s.x, s.y]), b: this.balls.map(b => [b.st, b.t, b.x, b.ph]), g: this.gulls.map(g => [g.st, g.t, g.tx]) }; }
    restore(a) {
      this.list.forEach((s, i) => { s.st = a.s[i][0]; s.t = a.s[i][1]; s.x = a.s[i][2]; s.y = a.s[i][3]; });
      this.balls.forEach((b, i) => { b.st = a.b[i][0]; b.t = a.b[i][1]; b.x = a.b[i][2]; b.ph = a.b[i][3]; });
      this.gulls.forEach((g, i) => { g.st = a.g[i][0]; g.t = a.g[i][1]; g.tx = a.g[i][2]; });
    }

    // Στον κόσμο (μέσα στο zoom/οπτική γωνία)
    draw(ctx, camX, yOff) {
      const spr = this.K.spr(), LEN = this.K.len;
      for (const s of this.list) {
        if (s.st !== 'fly') continue;
        const x = Math.round(s.x - camX), y = Math.round(s.y + yOff);
        if (s.sub) { s.sub.draw(ctx, x, y, s); continue; }
        if (this.K.bubbles) {                 // φυσαλίδες πίσω από τον καρχαρία
          for (let i = 0; i < 6; i++) { const bx = x + LEN + 4 + i * 11, by = y - 4 + ((i * 7 + Math.floor(s.x / 9)) % 9); ctx.fillStyle = i % 2 ? 'rgba(220,245,255,0.75)' : 'rgba(180,225,250,0.55)'; ctx.fillRect(bx, by, 2 + (i % 2), 2 + (i % 2)); }
          ctx.drawImage(spr.c, x, y - spr.ay); continue;
        }
        if (this.K.smoke) {                   // καπνός πίσω από τη μπάλα κανονιού
          for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(230,225,215,${0.5 - i * 0.09})`; const r = 3 + i; ctx.fillRect(x + LEN + 2 + i * 9, y - r / 2 + ((i * 5 + Math.floor(s.x / 13)) % 3) - 1, r, r); }
          ctx.drawImage(spr.c, x - 1, y - spr.ay); continue;
        }
        // ίχνος ταχύτητας
        for (let i = 0; i < 4; i++) {
          ctx.globalAlpha = 0.32 - i * 0.07;
          ctx.fillStyle = i < 2 ? '#ffffff' : '#ffc3d6';
          ctx.fillRect(x + LEN + 4 + i * 12, y - 2 + (i % 2), 9 - i, 1);
          ctx.fillRect(x + LEN + 10 + i * 12, y + 2 - (i % 2), 7 - i, 1);
        }
        ctx.globalAlpha = 1;
        ctx.drawImage(spr.c, x, y - spr.ay);
      }
    }

    drawGulls(ctx, camX, yOff, time) {
      for (const g of this.gulls) {
        if (g.st === 'warn') {          // σκιά στο έδαφος εκεί όπου θα βουτήξει
          const x = Math.round(g.tx - camX), y = Math.round(g.gy * T + yOff) - 2, a = Math.min(1, g.t / WARN);
          ctx.fillStyle = `rgba(0,0,0,${0.12 + 0.2 * a})`; const w = Math.round(10 + 14 * a);
          ctx.fillRect(x - w, y, w * 2, 3); ctx.fillRect(x - w + 3, y - 1, w * 2 - 6, 1);
        } else if (g.st === 'fly') {
          const q = this.gullPos(g), img = Sprites.gullFrames[Math.floor(time * 9) % 2];
          ctx.drawImage(img, Math.round(q.x - camX - 17), Math.round(q.y + yOff - 10));
        }
      }
    }

    drawBalls(ctx, camX, yOff, time) {
      const spr = Sprites.paperBallSpr;
      if (!spr) return;
      for (const b of this.balls) {
        if (b.st !== 'fly') continue;
        const x = Math.round(b.x - camX), y = Math.round(this.ballY(b) + yOff);
        // σκιά στο πάτωμα (μικραίνει όσο ανεβαίνει)
        const h = (7 * T - BALL.r - this.ballY(b)) / BALL.height, sw = Math.round(16 - h * 8);
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - sw / 2, Math.round(7 * T + yOff) - 1, sw, 2);
        ctx.save(); ctx.translate(x, y); ctx.rotate(-b.t * 7); ctx.drawImage(spr.c, -spr.ax, -spr.ay); ctx.restore();
      }
    }

    // Στην οθόνη (HUD): προειδοποιήσεις στη δεξιά άκρη
    drawMarkers(ctx, yOff, vw, time, camX) {
      for (const g of this.gulls) {
        if (g.st !== 'warn') continue;
        const left = WARN - g.t, blink = Math.floor(g.t * (left < 0.4 ? 18 : 8)) % 2 === 0;
        if (!blink && left > 0.25) continue;
        const x = U.clamp(Math.round(g.tx - (camX || 0)), 14, vw - 14), y = 70;
        ctx.fillStyle = '#2a0a18'; ctx.fillRect(x - 11, y - 9, 22, 18);
        ctx.fillStyle = '#ff2f5f'; ctx.fillRect(x - 9, y - 7, 18, 14);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 5, 3, 6); ctx.fillRect(x - 1, y + 3, 3, 3);
        ctx.fillStyle = '#ff2f5f'; ctx.fillRect(x - 3, y + 10, 7, 2); ctx.fillRect(x - 2, y + 12, 5, 2); ctx.fillRect(x - 1, y + 14, 3, 2);
      }
      const marks = this.list.map(s => ({ s, y: s.y })).concat(this.balls.map(b => ({ s: b, y: 7 * T - BALL.r - 4 })));
      for (const { s, y: yy } of marks) {
        if (s.st !== 'warn') continue;
        const left = WARN - s.t;
        const blink = Math.floor(s.t * (left < 0.4 ? 18 : 8)) % 2 === 0;
        const y = Math.round(yy + yOff);
        // αχνή γραμμή πορείας τις τελευταίες στιγμές
        if (left < 0.55) {
          ctx.fillStyle = 'rgba(255,60,100,0.35)';
          for (let x = vw - 30; x > vw - 190; x -= 8) ctx.fillRect(x, y, 4, 1);
        }
        if (!blink && left > 0.25) continue;
        const bx = vw - 16;
        ctx.fillStyle = '#2a0a18'; ctx.fillRect(bx - 11, y - 9, 22, 18);
        ctx.fillStyle = '#ff2f5f'; ctx.fillRect(bx - 9, y - 7, 18, 14);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - 1, y - 5, 3, 6); ctx.fillRect(bx - 1, y + 3, 3, 3);
        ctx.fillStyle = '#2a0a18';
        ctx.fillRect(bx - 17, y - 1, 6, 3); ctx.fillRect(bx - 15, y - 3, 2, 7);
        ctx.fillStyle = '#ff2f5f';
        ctx.fillRect(bx - 16, y, 5, 1); ctx.fillRect(bx - 14, y - 2, 1, 5);
      }
    }
  }
  window.Swords = Swords;
})();
