(() => {
  const canvas = document.getElementById("oceanLifeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const container = canvas.parentElement;

  let W = 0;
  let H = 0;

  function resize() {
    W = Math.max(window.innerWidth || 320, 320);
    H = Math.max(window.innerHeight || 640, 480);
    canvas.width = W;
    canvas.height = H;
  }
  resize();
  window.addEventListener("resize", resize);

  // 1. Small Fish Schools (3 cohesive schools)
  const schools = [
    { cx: W * 0.2, cy: H * 0.22, vx: 1.05, vy: 0.12, dir: 1, count: 14, color: "rgba(195, 240, 255, 0.72)" },
    { cx: W * 0.8, cy: H * 0.54, vx: -0.92, vy: -0.10, dir: -1, count: 12, color: "rgba(155, 224, 248, 0.65)" },
    { cx: W * 0.45, cy: H * 0.78, vx: 0.85, vy: 0.08, dir: 1, count: 14, color: "rgba(120, 208, 242, 0.58)" }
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
    { type: "ray", x: -160, y: H * 0.66, vx: 0.95, vy: -0.18, size: 56, phase: 0, alpha: 0.34 },
    { type: "fish", x: W + 140, y: H * 0.32, vx: -0.82, vy: 0.08, size: 38, phase: 1.4, alpha: 0.28 },
    { type: "fish", x: -120, y: H * 0.82, vx: 0.72, vy: -0.06, size: 44, phase: 2.8, alpha: 0.26 }
  ];

  // 3. Sea Turtles
  const turtles = [
    { x: W * 0.16, y: H * 0.44, vx: 0.65, vy: -0.14, size: 32, phase: 0, alpha: 0.46 },
    { x: W * 0.84, y: H * 0.72, vx: -0.56, vy: -0.10, size: 36, phase: 2.1, alpha: 0.40 }
  ];

  // 4. Translucent Jellyfish (drifting gently upward)
  const jellies = [
    { x: W * 0.14, y: H * 0.78, vy: -0.36, size: 22, phase: 0.4, alpha: 0.48 },
    { x: W * 0.78, y: H * 0.36, vy: -0.28, size: 18, phase: 2.2, alpha: 0.42 },
    { x: W * 0.52, y: H * 0.92, vy: -0.32, size: 25, phase: 4.1, alpha: 0.44 }
  ];

  // 5. Bottom Crabs (scurrying near lower edge)
  const crabs = [
    { x: W * 0.18, vx: 0.48, size: 16, phase: 0, alpha: 0.55 },
    { x: W * 0.56, vx: -0.40, size: 14, phase: 1.7, alpha: 0.50 },
    { x: W * 0.82, vx: 0.42, size: 18, phase: 3.1, alpha: 0.52 }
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

    // Glowing translucent bell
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

    // Rim highlight
    ctx.strokeStyle = `rgba(210, 246, 255, ${alpha * 0.7})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Trailing tentacles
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
  let lastFrame = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    if (now - lastFrame < 33) return; // 30fps cap for zero lag
    lastFrame = now;

    const rect = container.getBoundingClientRect();
    const visible = rect.top < H * 0.85 && rect.bottom > 0;
    if (!visible) {
      canvas.style.opacity = "0";
      return;
    }

    // Smoothly fade in as user enters underwater zone
    const enterRatio = Math.min(1, Math.max(0, (H * 0.75 - rect.top) / 260));
    canvas.style.opacity = enterRatio.toFixed(2);

    t += 0.032;
    ctx.clearRect(0, 0, W, H);

    // Update & draw fish schools
    schools.forEach((s, si) => {
      s.cx += s.vx;
      s.cy += Math.sin(t * 0.6 + si) * 0.22;
      if (s.dir > 0 && s.cx > W + 180) s.cx = -180;
      if (s.dir < 0 && s.cx < -180) s.cx = W + 180;
    });
    smallFish.forEach((f) => {
      const s = schools[f.schoolIdx];
      const fx = s.cx + f.ox + Math.sin(t * 1.8 + f.phase) * 14;
      const fy = s.cy + f.oy + Math.cos(t * 1.5 + f.phase) * 8;
      const tail = Math.sin(t * 9 * f.speed + f.phase) * (f.size * 0.24);
      drawSmallFish(fx, fy, f.size, s.dir, tail, s.color);
    });

    // Update & draw jellyfish
    jellies.forEach((j) => {
      j.y += j.vy;
      j.x += Math.sin(t * 0.9 + j.phase) * 0.25;
      if (j.y < -80) {
        j.y = H + 70;
        j.x = W * (0.12 + Math.random() * 0.76);
      }
      const pulse = Math.sin(t * 2.2 + j.phase);
      drawJellyfish(j.x, j.y, j.size, pulse, t, j.alpha);
    });

    // Update & draw big fish & ray
    bigFish.forEach((bf) => {
      bf.x += bf.vx;
      bf.y += bf.vy + Math.sin(t * 0.8 + bf.phase) * 0.14;
      const dir = bf.vx >= 0 ? 1 : -1;
      if (dir > 0 && bf.x > W + 220) { bf.x = -220; bf.y = H * (0.25 + Math.random() * 0.55); }
      if (dir < 0 && bf.x < -220) { bf.x = W + 220; bf.y = H * (0.25 + Math.random() * 0.55); }
      if (bf.type === "ray") {
        drawMantaRay(bf.x, bf.y, bf.size, dir, Math.sin(t * 2.2 + bf.phase), bf.alpha);
      } else {
        drawBigFish(bf.x, bf.y, bf.size, dir, Math.sin(t * 4.2 + bf.phase) * 6, bf.alpha);
      }
    });

    // Update & draw sea turtles
    turtles.forEach((tu) => {
      tu.x += tu.vx;
      tu.y += tu.vy + Math.sin(t * 0.7 + tu.phase) * 0.12;
      const dir = tu.vx >= 0 ? 1 : -1;
      if (dir > 0 && tu.x > W + 160) { tu.x = -160; tu.y = H * 0.65; }
      if (dir < 0 && tu.x < -160) { tu.x = W + 160; tu.y = H * 0.72; }
      drawTurtle(tu.x, tu.y, tu.size, dir, Math.sin(t * 2.4 + tu.phase), tu.alpha);
    });

    // Update & draw bottom crabs
    crabs.forEach((c) => {
      c.x += c.vx;
      if (c.x > W - 60 || c.x < 60) c.vx *= -1;
      const cy = H - 36;
      drawCrab(c.x, cy, c.size, t * 8 + c.phase, c.alpha);
    });
  }

  requestAnimationFrame(loop);
})();
