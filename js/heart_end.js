/* ==========================================================================
   heart_end.js — Η τελευταία οθόνη: η ίδια καρδιά από «I love you» με την
   αρχική οθόνη, χωρίς κουμπί Start. Εμφανίζεται μετά το «ΣΥΝΕΧΕΙΑ» του δώρου
   και μένει εκεί (το τέλος του παιχνιδιού).
   ========================================================================== */
(function () {
  window.showHeartEnd = function () {
    if (document.getElementById('heart-end')) return;
    const wrap = document.createElement('div');
    wrap.id = 'heart-end';
    wrap.style.cssText = 'position:fixed;inset:0;background:#000;z-index:9999;opacity:0;transition:opacity 1.2s ease;';
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    wrap.appendChild(canvas);
    document.body.appendChild(wrap);
    requestAnimationFrame(() => { wrap.style.opacity = '1'; });

    const ctx = canvas.getContext('2d');
    let width, height, cx, cy, heartScale;
    let particles = [];
    let animationStartTime = null;
    const colors = ['#ff0a37', '#ff2a55', '#ff4d6d', '#ff758f', '#ff9eb5', '#ffffff', '#e01e37', '#c9184a'];

    // Παραμετρική εξίσωση καρδιάς με γεωμετρικό κεντράρισμα (ίδια με την αρχική οθόνη)
    function getHeartPoint(t, r) {
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 2.55;
      return { x: hx * heartScale * r, y: hy * heartScale * r };
    }
    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      cx = width / 2; cy = height / 2;
      heartScale = Math.min(width / 38, height / 36);
    }
    function generateCrispHeart() {
      particles = [];
      const outlineCount = 260;
      for (let i = 0; i < outlineCount; i++) {
        const t = (i / outlineCount) * Math.PI * 2;
        const r = (i % 2 === 0) ? 1.0 : 0.94;
        const pt = getHeartPoint(t, r);
        particles.push({ x: 0, y: 0, targetX: pt.x, targetY: pt.y, color: i % 5 === 0 ? '#ff8fa3' : '#ff1e42', fontSize: 9, delay: Math.random() * 0.55, speed: 0.055 + Math.random() * 0.03, alpha: 0 });
      }
      const rings = 18;
      for (let ring = 1; ring < rings; ring++) {
        const r = ring / rings;
        const pointsInRing = Math.max(8, Math.floor(outlineCount * r * 0.85));
        for (let j = 0; j < pointsInRing; j++) {
          const t = ((j + (ring % 2) * 0.5) / pointsInRing) * Math.PI * 2;
          const jitterR = r + (Math.random() - 0.5) * 0.035;
          const clampedR = Math.max(0.02, Math.min(0.95, jitterR));
          const pt = getHeartPoint(t, clampedR);
          particles.push({ x: 0, y: 0, targetX: pt.x, targetY: pt.y, color: colors[Math.floor(Math.random() * colors.length)], fontSize: Math.floor(Math.random() * 3) + 9, delay: Math.random() * 0.65, speed: 0.05 + Math.random() * 0.035, alpha: 0 });
        }
      }
    }
    function animate(timestamp) {
      if (!animationStartTime) animationStartTime = timestamp;
      const elapsed = (timestamp - animationStartTime) / 1000;
      ctx.clearRect(0, 0, width, height);
      let beatScale = 1;
      if (elapsed > 1.3) { const beatTime = (elapsed - 1.3) * 5.2; beatScale = 1 + Math.pow(Math.sin(beatTime), 4) * 0.06; }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      particles.forEach(p => {
        if (elapsed > p.delay) {
          p.x += (p.targetX - p.x) * p.speed;
          p.y += (p.targetY - p.y) * p.speed;
          if (p.alpha < 1) p.alpha = Math.min(1, p.alpha + 0.045);
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.font = `bold ${p.fontSize}px Arial, sans-serif`;
          ctx.fillStyle = p.color;
          if (p.color === '#ffffff' || p.color === '#ff9eb5') { ctx.shadowColor = '#ff2a55'; ctx.shadowBlur = 5; }
          ctx.fillText('I love you', cx + p.x * beatScale, cy + p.y * beatScale);
          ctx.restore();
        }
      });
      requestAnimationFrame(animate);
    }
    window.addEventListener('resize', () => { resize(); generateCrispHeart(); });
    resize();
    generateCrispHeart();
    requestAnimationFrame(animate);
  };
})();
