(() => {
  const canvas = document.getElementById("oceanLifeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const container = canvas.parentElement;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let inView = true;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
    }, { rootMargin: "200px 0px" });
    io.observe(container);
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    W = Math.max(rect.width, 320);
    H = Math.min(Math.max(window.innerHeight || 720, 480), 1080);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // 1. Small Fish Schools (3 cohesive schools)
  const schools = [
    { cx: W * 0.2, cy: H * 0.22, vx: 0.72, vy: 0.08, dir: 1, count: 10, color: "rgba(195, 240, 255, 0.72)" },
    { cx: W * 0.8, cy: H * 0.48, vx: -0.64, vy: -0.06, dir: -1, count: 9, color: "rgba(155, 224, 248, 0.65)" },
    { cx: W * 0.45, cy: H * 0.76, vx: 0.58, vy: 0.05, dir: 1, count: 10, color: "rgba(120, 208, 242, 0.58)" }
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

  // 2. Large Majestic Fish & Manta Ray (all positioned within 100vh sticky viewport)
  const bigFish = [
    { type: "ray", x: W * 0.22, y: H * 0.30, vx: 0.65, vy: -0.06, size: 58, phase: 0, alpha: 0.38 },
    { type: "fish", x: W * 0.78, y: H * 0.44, vx: -0.55, vy: 0.05, size: 38, phase: 1.4, alpha: 0.32 },
    { type: "fish", x: W * 0.12, y: H * 0.64, vx: 0.48, vy: -0.04, size: 46, phase: 2.8, alpha: 0.30 },
    { type: "fish", x: W * 0.88, y: H * 0.80, vx: -0.52, vy: 0.03, size: 42, phase: 4.1, alpha: 0.28 }
  ];

  // 3. Sea Turtles
  const turtles = [
    { x: W * 0.16, y: H * 0.38, vx: 0.44, vy: -0.05, size: 34, phase: 0, alpha: 0.48 },
    { x: W * 0.82, y: H * 0.72, vx: -0.38, vy: 0.04, size: 38, phase: 2.1, alpha: 0.42 }
  ];

  // 4. Bottom Crabs (scurrying near lower section)
  const crabs = [
    { x: W * 0.18, yRatio: 0.94, vx: 0.32, size: 17, phase: 0, alpha: 0.55 },
    { x: W * 0.56, yRatio: 0.96, vx: -0.26, size: 15, phase: 1.7, alpha: 0.50 },
    { x: W * 0.82, yRatio: 0.93, vx: 0.28, size: 19, phase: 3.1, alpha: 0.52 }
  ];

  function drawSmallFish(x, y, size, dir, tailAngle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.quadraticCurveTo(size * 0.2, -size * 0.42, -size * 0.75, 0);
    ctx.quadraticCurveTo(size * 0.2, size * 0.42, size, 0);
    ctx.fill();
    // Tail fin
    ctx.beginPath();
    ctx.moveTo(-size * 0.7, 0);
    ctx.lineTo(-size * 1.25, -size * 0.35 + tailAngle * 3);
    ctx.lineTo(-size * 1.25, size * 0.35 + tailAngle * 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawLargeFish(f, t) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const dir = f.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    ctx.globalAlpha = f.alpha;

    const tail = Math.sin(t * 2.8 + f.phase) * 0.25;
    const s = f.size;

    const grad = ctx.createLinearGradient(-s, -s * 0.4, s, s * 0.4);
    grad.addColorStop(0, "rgba(85, 180, 220, 0.85)");
    grad.addColorStop(1, "rgba(18, 72, 108, 0.95)");
    ctx.fillStyle = grad;

    // Sleek organic body
    ctx.beginPath();
    ctx.moveTo(s * 1.1, 0);
    ctx.bezierCurveTo(s * 0.55, -s * 0.48, -s * 0.45, -s * 0.35, -s * 0.95, tail * s * 0.4);
    ctx.lineTo(-s * 1.38, -s * 0.38 + tail * s * 0.7);
    ctx.quadraticCurveTo(-s * 1.15, tail * s * 0.4, -s * 1.38, s * 0.38 + tail * s * 0.7);
    ctx.lineTo(-s * 0.95, tail * s * 0.4);
    ctx.bezierCurveTo(-s * 0.45, s * 0.35, s * 0.55, s * 0.48, s * 1.1, 0);
    ctx.fill();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.24);
    ctx.quadraticCurveTo(-s * 0.15, -s * 0.58, -s * 0.4, -s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMantaRay(f, t) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const dir = f.vx >= 0 ? 1 : -1;
    const pitch = Math.atan2(f.vy, Math.abs(f.vx)) * 0.6;
    ctx.scale(dir, 1);
    ctx.rotate(pitch);
    ctx.globalAlpha = f.alpha;

    const flap = Math.sin(t * 1.8 + f.phase) * 0.28;
    const s = f.size;

    const grad = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 1.2);
    grad.addColorStop(0, "rgba(120, 210, 240, 0.8)");
    grad.addColorStop(1, "rgba(12, 54, 84, 0.95)");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(s * 0.65, 0);
    ctx.bezierCurveTo(s * 0.4, -s * (0.65 + flap), -s * 0.2, -s * (0.95 + flap), -s * 0.45, -s * (0.85 + flap));
    ctx.quadraticCurveTo(-s * 0.35, -s * 0.2, -s * 0.65, 0);
    ctx.quadraticCurveTo(-s * 0.35, s * 0.2, -s * 0.45, s * (0.85 - flap));
    ctx.bezierCurveTo(-s * 0.2, s * (0.95 - flap), s * 0.4, s * (0.65 - flap), s * 0.65, 0);
    ctx.fill();

    // Whip tail
    ctx.strokeStyle = "rgba(80, 175, 215, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.6, 0);
    ctx.quadraticCurveTo(-s * 1.1, flap * s * 0.4, -s * 1.6, -flap * s * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  function drawTurtle(tu, t) {
    ctx.save();
    ctx.translate(tu.x, tu.y);
    const dir = tu.vx >= 0 ? 1 : -1;
    const angle = Math.atan2(tu.vy, Math.abs(tu.vx));
    ctx.scale(dir, 1);
    ctx.rotate(angle);
    ctx.globalAlpha = tu.alpha;

    const s = tu.size;
    const stroke = Math.sin(t * 2.1 + tu.phase);

    ctx.fillStyle = "rgba(75, 175, 185, 0.85)";
    // Front flippers rowing
    ctx.save();
    ctx.translate(s * 0.22, -s * 0.38);
    ctx.rotate(-0.45 + stroke * 0.45);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.32, s * 0.16, s * 0.42, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(s * 0.22, s * 0.38);
    ctx.rotate(0.45 - stroke * 0.45);
    ctx.beginPath();
    ctx.ellipse(0, s * 0.32, s * 0.16, s * 0.42, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Back flippers
    ctx.beginPath();
    ctx.ellipse(-s * 0.55, -s * 0.24, s * 0.18, s * 0.1, 0.4, 0, Math.PI * 2);
    ctx.ellipse(-s * 0.55, s * 0.24, s * 0.18, s * 0.1, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.ellipse(s * 0.68, 0, s * 0.24, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shell
    const shellGrad = ctx.createRadialGradient(0, -s * 0.08, s * 0.1, 0, 0, s * 0.65);
    shellGrad.addColorStop(0, "rgba(130, 218, 220, 0.92)");
    shellGrad.addColorStop(1, "rgba(26, 98, 118, 0.95)");
    ctx.fillStyle = shellGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.58, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCrab(c, t) {
    const cy = H * c.yRatio + Math.sin(t * 1.4 + c.phase) * 3;
    ctx.save();
    ctx.translate(c.x, cy);
    ctx.globalAlpha = c.alpha;
    const s = c.size;
    const walk = Math.sin(t * 6.5 + c.phase);

    ctx.strokeStyle = "rgba(255, 138, 102, 0.85)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    // 3 legs each side
    for (let side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const legOff = (i - 1) * s * 0.28;
        const step = Math.sin(t * 7 + c.phase + i * 1.2) * 3;
        ctx.beginPath();
        ctx.moveTo(side * s * 0.45, legOff * 0.35);
        ctx.lineTo(side * (s * 0.95), legOff * 0.75 + step);
        ctx.lineTo(side * (s * 1.15), s * 0.45 + step);
        ctx.stroke();
      }
      // Claws
      ctx.beginPath();
      ctx.moveTo(side * s * 0.4, -s * 0.25);
      ctx.quadraticCurveTo(side * s * 0.85, -s * 0.72 + walk * 2, side * s * 0.55, -s * 0.95);
      ctx.stroke();
    }

    // Shell
    const crabGrad = ctx.createRadialGradient(0, -s * 0.1, s * 0.1, 0, 0, s * 0.7);
    crabGrad.addColorStop(0, "rgba(255, 165, 125, 0.95)");
    crabGrad.addColorStop(1, "rgba(210, 82, 52, 0.92)");
    ctx.fillStyle = crabGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.62, s * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  let start = performance.now();
  let lastFrame = 0;
  function frame(now) {
    if (document.hidden || !inView) {
      requestAnimationFrame(frame);
      return;
    }
    if (now - lastFrame < 32) {
      requestAnimationFrame(frame);
      return;
    }
    lastFrame = now;
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, W, H);

    // Update & draw schools
    schools.forEach((s) => {
      s.cx += s.vx;
      s.cy += s.vy + Math.sin(t * 0.8 + s.cx * 0.01) * 0.18;
      if (s.cy < H * 0.14) { s.cy = H * 0.14; s.vy = Math.abs(s.vy); }
      if (s.cy > H * 0.84) { s.cy = H * 0.84; s.vy = -Math.abs(s.vy); }
      if (s.dir > 0 && s.cx > W + 180) s.cx = -180;
      if (s.dir < 0 && s.cx < -180) s.cx = W + 180;
    });
    smallFish.forEach((f) => {
      const s = schools[f.schoolIdx];
      const fx = s.cx + f.ox + Math.sin(t * 2.2 + f.phase) * 8;
      const fy = s.cy + f.oy + Math.cos(t * 1.8 + f.phase) * 6;
      const tail = Math.sin(t * 9 * f.speed + f.phase);
      drawSmallFish(fx, fy, f.size, s.dir, tail, s.color);
    });

    // Update & draw large fish & manta ray
    bigFish.forEach((f) => {
      f.x += f.vx;
      f.y += f.vy + Math.sin(t * 0.6 + f.phase) * 0.25;
      if (f.y < H * 0.16) { f.y = H * 0.16; f.vy = Math.abs(f.vy); }
      if (f.y > H * 0.84) { f.y = H * 0.84; f.vy = -Math.abs(f.vy); }
      if (f.vx > 0 && f.x > W + 220) { f.x = -220; f.y = H * (0.2 + Math.random() * 0.62); }
      if (f.vx < 0 && f.x < -220) { f.x = W + 220; f.y = H * (0.2 + Math.random() * 0.62); }
      if (f.type === "ray") drawMantaRay(f, t);
      else drawLargeFish(f, t);
    });

    // Update & draw turtles
    turtles.forEach((tu) => {
      tu.x += tu.vx;
      tu.y += tu.vy + Math.sin(t * 0.9 + tu.phase) * 0.15;
      if (tu.y < H * 0.18) { tu.y = H * 0.18; tu.vy = Math.abs(tu.vy); }
      if (tu.y > H * 0.82) { tu.y = H * 0.82; tu.vy = -Math.abs(tu.vy); }
      if (tu.vx > 0 && tu.x > W + 160) { tu.x = -160; tu.y = H * (0.22 + Math.random() * 0.56); }
      if (tu.vx < 0 && tu.x < -160) { tu.x = W + 160; tu.y = H * (0.22 + Math.random() * 0.56); }
      drawTurtle(tu, t);
    });

    // Update & draw bottom crabs
    crabs.forEach((c) => {
      c.x += c.vx;
      if (c.x > W - 40 || c.x < 40) c.vx *= -1;
      drawCrab(c, t);
    });

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
