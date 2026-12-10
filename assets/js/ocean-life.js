(() => {
  const canvas = document.getElementById("oceanLifeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const container = canvas.parentElement;

  let W = 0;
  let H = 0;

  function resize() {
    const newW = Math.max(container.clientWidth || window.innerWidth, 320);
    const newH = Math.max(container.scrollHeight || container.getBoundingClientRect().height, 800);
    if (Math.abs(newW - W) < 2 && Math.abs(newH - H) < 8) return;
    W = newW;
    H = newH;
    const maxCanvasH = 8192;
    const ch = Math.min(H, maxCanvasH);
    const scaleY = ch / H;
    canvas.width = Math.floor(W);
    canvas.height = Math.floor(ch);
    ctx.setTransform(1, 0, 0, scaleY, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("load", resize);
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resize).observe(container);
  }

  // 1. Small Fish Schools across shallow & mid depths
  const schools = [
    { cx: W * 0.2, cy: 260, vx: 0.95, dir: 1, count: 14, color: "rgba(195, 240, 255, 0.72)" },
    { cx: W * 0.8, cy: 620, vx: -0.84, dir: -1, count: 12, color: "rgba(155, 224, 248, 0.65)" },
    { cx: W * 0.45, cy: 1180, vx: 0.78, dir: 1, count: 14, color: "rgba(120, 208, 242, 0.58)" },
    { cx: W * 0.72, cy: 1960, vx: -0.72, dir: -1, count: 12, color: "rgba(110, 198, 236, 0.48)" }
  ];
  const smallFish = [];
  schools.forEach((s, si) => {
    for (let i = 0; i < s.count; i++) {
      smallFish.push({
        schoolIdx: si,
        ox: (Math.random() - 0.5) * 150,
        oy: (Math.random() - 0.5) * 65,
        size: 7 + Math.random() * 5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.92 + Math.random() * 0.16
      });
    }
  });

  // 2. Large Majestic Fish & Manta Ray
  const bigFish = [
    { type: "ray", x: -160, y: 760, vx: 0.88, vy: -0.14, size: 58, phase: 0, alpha: 0.34 },
    { type: "fish", x: W + 140, y: 420, vx: -0.74, vy: 0.05, size: 38, phase: 1.4, alpha: 0.28 },
    { type: "fish", x: -120, y: 1480, vx: 0.68, vy: -0.04, size: 46, phase: 2.8, alpha: 0.26 },
    { type: "fish", x: W + 160, y: 2380, vx: -0.72, vy: 0.03, size: 42, phase: 4.1, alpha: 0.24 }
  ];

  // 3. Sea Turtles
  const turtles = [
    { x: W * 0.15, y: 700, vx: 0.58, vy: -0.10, size: 32, phase: 0, alpha: 0.46 },
    { x: W * 0.85, y: 1680, vx: -0.50, vy: -0.08, size: 38, phase: 2.1, alpha: 0.40 },
    { x: W * 0.25, y: 2680, vx: 0.48, vy: -0.07, size: 35, phase: 3.4, alpha: 0.36 }
  ];

  // 4. Translucent Glowing Jellyfish across mid & deep depths
  const jellies = [
    { x: W * 0.14, y: 1080, minY: 640, maxY: 1380, vy: -0.34, size: 22, phase: 0.4, alpha: 0.48 },
    { x: W * 0.82, y: 1860, minY: 1400, maxY: 2260, vy: -0.30, size: 20, phase: 2.2, alpha: 0.44 },
    { x: W * 0.48, y: 2640, minY: 2100, maxY: 3000, vy: -0.32, size: 24, phase: 4.1, alpha: 0.46 },
    { x: W * 0.22, y: 3320, minY: 2800, maxY: 3750, vy: -0.28, size: 21, phase: 1.5, alpha: 0.42 }
  ];

  // 5. Bottom Crabs (scurrying near ocean floor)
  const crabs = [
    { x: W * 0.18, yRatio: 0.94, vx: 0.42, size: 17, phase: 0, alpha: 0.55 },
    { x: W * 0.56, yRatio: 0.96, vx: -0.36, size: 15, phase: 1.7, alpha: 0.50 },
    { x: W * 0.82, yRatio: 0.93, vx: 0.38, size: 19, phase: 3.1, alpha: 0.52 }
  ];

  function drawSmallFish(x, y, size, dir, tailSwing, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-size * 0.8, 0);
    ctx.lineTo(-size * 1.45, -size * 0.42 + tailSwing);
    ctx.lineTo(-size * 1.45, size * 0.42 + tailSwing);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBigFish(x, y, size, dir, tailSwing, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = `rgba(110, 200, 232, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.quadraticCurveTo(size * 0.25, -size * 0.46, -size * 0.85, -size * 0.14);
    ctx.lineTo(-size * 1.35, -size * 0.45 + tailSwing);
    ctx.quadraticCurveTo(-size * 1.1, 0, -size * 1.35, size * 0.45 + tailSwing);
    ctx.lineTo(-size * 0.85, size * 0.14);
    ctx.quadraticCurveTo(size * 0.25, size * 0.46, size, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(size * 0.1, -size * 0.34);
    ctx.lineTo(-size * 0.25, -size * 0.62);
    ctx.lineTo(-size * 0.35, -size * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMantaRay(x, y, size, dir, flap, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = `rgba(140, 218, 244, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(size * 0.9, 0);
    ctx.quadraticCurveTo(size * 0.2, -size * (0.95 + flap * 0.25), -size * 0.55, -size * 0.18);
    ctx.lineTo(-size * 1.45, 0);
    ctx.lineTo(-size * 0.55, size * 0.18);
    ctx.quadraticCurveTo(size * 0.2, size * (0.95 + flap * 0.25), size * 0.9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTurtle(x, y, size, dir, flap, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = `rgba(130, 215, 232, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.72, size * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.85, 0, size * 0.28, size * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(size * 0.25, -size * 0.36);
    ctx.rotate(-0.55 + flap * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.35, size * 0.18, size * 0.48, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(size * 0.25, size * 0.36);
    ctx.rotate(0.55 - flap * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, size * 0.35, size * 0.18, size * 0.48, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(-size * 0.65, -size * 0.32, size * 0.14, size * 0.26, -0.6, 0, Math.PI * 2);
    ctx.ellipse(-size * 0.65, size * 0.32, size * 0.14, size * 0.26, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawJellyfish(x, y, size, pulse, time, alpha) {
    ctx.save();
    ctx.translate(x, y);
    const rx = size * (1 + pulse * 0.14);
    const ry = size * 0.68 * (1 - pulse * 0.12);

    const grad = ctx.createRadialGradient(0, -ry * 0.2, rx * 0.1, 0, 0, rx);
    grad.addColorStop(0, `rgba(210, 245, 255, ${alpha * 0.9})`);
    grad.addColorStop(1, `rgba(110, 208, 248, ${alpha * 0.28})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, Math.PI, 0, false);
    ctx.quadraticCurveTo(rx, ry * 0.35, 0, ry * 0.25);
    ctx.quadraticCurveTo(-rx, ry * 0.35, -rx, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(210, 246, 255, ${alpha * 0.7})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = `rgba(175, 232, 255, ${alpha * 0.65})`;
    ctx.lineWidth = 1.1;
    for (let i = -2; i <= 2; i++) {
      const tx = i * (rx * 0.28);
      ctx.beginPath();
      ctx.moveTo(tx, ry * 0.22);
      for (let s = 1; s <= 4; s++) {
        const py = ry * 0.22 + s * (size * 0.42);
        const px = tx + Math.sin(time * 2.4 + i + s * 0.9) * (3 + s * 1.2);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCrab(x, y, size, scuttle, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(243, 130, 82, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(243, 130, 82, ${alpha})`;
    ctx.lineWidth = 1.8;
    for (let side of [-1, 1]) {
      for (let l = 0; l < 3; l++) {
        const legOffset = Math.sin(scuttle + l * 1.4) * 3;
        ctx.beginPath();
        ctx.moveTo(side * size * 0.7, -size * 0.1 + l * 4);
        ctx.lineTo(side * (size * 1.35), -size * 0.25 + l * 5 + legOffset);
        ctx.lineTo(side * (size * 1.5), size * 0.35 + l * 4 + legOffset);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(side * size * 0.85, -size * 0.75, size * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  let t = 0;
  let lastNow = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) { lastNow = now; return; }

    if (Math.abs(container.scrollHeight - H) > 16) resize();
    const rect = container.getBoundingClientRect();
    const winH = window.innerHeight || 800;
    if (rect.bottom < -100 || rect.top > winH + 100) { lastNow = now; return; }

    const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.0167;
    lastNow = now;
    const step = dt * 60; // 1.0 at 60fps, 0.5 at 120fps
    t += dt * 1.9;

    // Clear only the visible band (+ margin) for 60fps+ silky performance
    const viewTop = Math.max(0, -rect.top - 180);
    const viewBot = Math.min(H, -rect.top + winH + 180);
    ctx.clearRect(0, viewTop, W, Math.max(1, viewBot - viewTop));

    schools.forEach((s, si) => {
      s.cx += s.vx * step;
      s.cy += Math.sin(t * 0.6 + si) * 0.22 * step;
      if (s.dir > 0 && s.cx > W + 180) s.cx = -180;
      if (s.dir < 0 && s.cx < -180) s.cx = W + 180;
    });
    smallFish.forEach((f) => {
      const s = schools[f.schoolIdx];
      const fx = s.cx + f.ox + Math.sin(t * 1.8 + f.phase) * 14;
      const fy = s.cy + f.oy + Math.cos(t * 1.5 + f.phase) * 8;
      if (fy < viewTop || fy > viewBot) return;
      const tail = Math.sin(t * 9 * f.speed + f.phase) * (f.size * 0.24);
      drawSmallFish(fx, fy, f.size, s.dir, tail, s.color);
    });

    jellies.forEach((j) => {
      j.y += j.vy * step;
      j.x += Math.sin(t * 0.9 + j.phase) * 0.25 * step;
      if (j.y < j.minY) j.y = j.maxY;
      if (j.y < viewTop || j.y > viewBot) return;
      drawJellyfish(j.x, j.y, j.size, Math.sin(t * 2.2 + j.phase), t, j.alpha);
    });

    bigFish.forEach((bf) => {
      bf.x += bf.vx * step;
      bf.y += (bf.vy + Math.sin(t * 0.8 + bf.phase) * 0.14) * step;
      const dir = bf.vx >= 0 ? 1 : -1;
      if (dir > 0 && bf.x > W + 220) bf.x = -220;
      if (dir < 0 && bf.x < -220) bf.x = W + 220;
      if (bf.y < viewTop || bf.y > viewBot) return;
      if (bf.type === "ray") {
        drawMantaRay(bf.x, bf.y, bf.size, dir, Math.sin(t * 2.2 + bf.phase), bf.alpha);
      } else {
        drawBigFish(bf.x, bf.y, bf.size, dir, Math.sin(t * 4.2 + bf.phase) * 6, bf.alpha);
      }
    });

    turtles.forEach((tu) => {
      tu.x += tu.vx * step;
      tu.y += (tu.vy + Math.sin(t * 0.7 + tu.phase) * 0.12) * step;
      const dir = tu.vx >= 0 ? 1 : -1;
      if (dir > 0 && tu.x > W + 160) { tu.x = -160; tu.y = 680 + Math.random() * 1400; }
      if (dir < 0 && tu.x < -160) { tu.x = W + 160; tu.y = 880 + Math.random() * 1400; }
      if (tu.y < viewTop || tu.y > viewBot) return;
      drawTurtle(tu.x, tu.y, tu.size, dir, Math.sin(t * 2.4 + tu.phase), tu.alpha);
    });

    crabs.forEach((c) => {
      c.x += c.vx * step;
      if (c.x > W - 60 || c.x < 60) c.vx *= -1;
      const cy = Math.min(H * c.yRatio, H - 60);
      if (cy < viewTop || cy > viewBot) return;
      drawCrab(c.x, cy, c.size, t * 8 + c.phase, c.alpha);
    });
  }

  requestAnimationFrame(loop);
})();
