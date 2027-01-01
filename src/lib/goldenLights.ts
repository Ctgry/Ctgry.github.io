// 预绘两套光点。浅色用饱和的朱红内核和柔和的珊瑚红光晕。
function softGlow(dark: boolean) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 64;
  const ctx = tile.getContext('2d')!;
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, dark ? '#ffe9af' : '#cb291e');
  glow.addColorStop(.16, dark ? '#ffda8d' : '#e83525');
  glow.addColorStop(.29, dark ? '#ffcb7177' : '#fa473a83');
  glow.addColorStop(.56, dark ? '#ffc5621a' : '#ff625031');
  glow.addColorStop(1, dark ? '#ffc56200' : '#ff6d5800');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return tile;
}

export function goldenLights(reduced: MediaQueryList, reading: boolean) {
  const canvas = document.createElement('canvas');
  canvas.className = 'ny-lights';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return { ripple() {}, dispose() {} };
  document.body.append(canvas);
  const gold = softGlow(true), red = softGlow(false);
  const bar = document.querySelector<HTMLElement>('.topbar')!;
  const pointer = { active: false, x: 0, y: 0, fromX: 0, fromY: 0 };
  const waves: { x: number, y: number, start: number }[] = [];
  const strength = reading ? .65 : 1;
  const create = (layer: number) => ({
    x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2,
    // 每 22 颗里 11 颗远景、8 颗中景、3 颗近景。随机灵敏度只影响鼠标。
    depth: (layer < 11 ? 0 : layer < 19 ? .34 : .72) + Math.random() * .28,
    sensitivity: (layer < 11 ? .22 : layer < 19 ? .84 : 1) * (.8 + Math.random() * .4),
    vx: 0, vy: 0, glint: 0,
  });
  const dots: ReturnType<typeof create>[] = [];
  let width = 0, height = 0, clearTop = 0, time = 0, last = 0, nextFrame = 0, frame = 0;
  const interval = 1000 / 60;
  const draw = (now: number) => {
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
    if (now + 1 < nextFrame) return;
    nextFrame = Math.max(nextFrame + interval, now + interval / 2);
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    time += dt;
    last = now;
    ctx.clearRect(0, 0, width, height);
    const dark = document.documentElement.dataset.theme === 'dark';
    const drag = Math.exp(-5.6 * dt);
    const { active, fromX, fromY } = pointer;
    const mx = pointer.x - fromX, my = pointer.y - fromY;
    const length = Math.hypot(mx, my);
    // 允许快扫时带起更多光点，但限制单帧推力，避免掉帧时突然推得过远。
    const speed = Math.min(1.4, Math.min(length, 21) / Math.max(1, dt * 900));
    pointer.fromX = pointer.x;
    pointer.fromY = pointer.y;
    while (waves.length && now - waves[0].start > 850) waves.shift();
    for (const dot of dots) {
      const { depth, phase } = dot;
      const angle = phase + time * (.28 + depth * .19);
      const x = dot.x * (width + 48) - 24;
      const y = dot.y * (height + 48) - 24;
      const response = (.35 + depth) * strength;
      let ax = 0, ay = 0, light = 0;
      if (active) {
        // 取整段鼠标路径上的最近点，快速扫过时也能带起沿途的光点。
        const along = Math.max(0, Math.min(1, ((x - fromX) * mx + (y - fromY) * my) / Math.max(1, length ** 2)));
        const rx = x - fromX - mx * along, ry = y - fromY - my * along;
        const distance = Math.hypot(rx, ry);
        light = Math.max(0, 1 - distance / 145);
        const influence = light ** 1.75 * dot.sensitivity;
        const push = 720 * Math.min(1, speed * 5) / Math.max(24, distance);
        const carry = 1680 * speed / Math.max(1, length);
        const swirl = Math.sign(mx * ry - my * rx) * Math.min(1, speed) * 4.5;
        ax = (rx * push + mx * carry - ry * swirl) * influence;
        ay = (ry * push + my * carry + rx * swirl) * influence;
      }
      // 冲击由内向外传播，波峰经过时只给一次短促的推力。
      for (const wave of waves) {
        const rx = x - wave.x, ry = y - wave.y;
        const distance = Math.hypot(rx, ry);
        const offset = (now - wave.start) * .52 - distance;
        if (offset < 0 || offset > 90 || distance >= 340) continue;
        const pulse = Math.sin(Math.PI * offset / 90) * (1 - distance / 340);
        const kick = pulse * 1950 / Math.max(10, distance);
        ax += rx * kick;
        ay += ry * kick;
        light = Math.max(light, pulse);
      }
      // 只衰减扰动速度，位移直接写入漂浮位置，越过屏幕外侧再循环。
      dot.vx = dot.vx * drag + ax * response * dt;
      dot.vy = dot.vy * drag + ay * response * dt;
      const dx = (dot.vx + (2 + 8 * depth) * Math.cos(angle)) * dt;
      const dy = (dot.vy - 4 - 10 * depth + 2 * Math.sin(angle * 1.31)) * dt;
      dot.x = (dot.x + 1 + dx / (width + 48)) % 1;
      dot.y = (dot.y + 1 + dy / (height + 48)) % 1;
      dot.glint += (light * strength - dot.glint) * dt * (light > dot.glint ? 12 : 4);
      const px = x + dx, py = y + dy;
      if (py <= clearTop) continue;
      const fade = Math.min(1, (py - clearTop) / 52);
      const opacity = (dark ? .32 : .53) + .22 * depth + .065 * Math.sin(angle * 2) + .14 * dot.glint;
      ctx.globalAlpha = fade * opacity;
      const radius = dark ? 3.5 + 4.2 * depth : 5.4 + 5.8 * depth;
      const r = radius * (1 + .12 * dot.glint);
      ctx.drawImage(dark ? gold : red, px - r, py - r, r * 2, r * 2);
    }
  };
  function ripple(x: number, y: number) {
    if (!reduced.matches && !document.hidden) waves.push({ x, y, start: performance.now() });
  }
  function leave() { pointer.active = false; }
  function move(e: PointerEvent) {
    if (e.pointerType === 'touch' || reduced.matches) return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (!pointer.active) {
      pointer.fromX = pointer.x;
      pointer.fromY = pointer.y;
      pointer.active = true;
    }
  }
  const reset = () => {
    cancelAnimationFrame(frame);
    last = nextFrame = 0;
    leave();
    waves.length = 0;
    if (document.hidden) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    clearTop = bar.offsetHeight + 24;
    const scale = Math.min(1.5, devicePixelRatio, 2200 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.min(131, Math.ceil(width * height / 16000));
    while (dots.length < count) dots.push(create(dots.length * 13 % 22));
    dots.length = count;
    for (const dot of dots) dot.vx = dot.vy = dot.glint = 0;
    draw(performance.now());
  };
  const resize = new ResizeObserver(reset);
  resize.observe(canvas);
  resize.observe(bar);
  const theme = new MutationObserver(() => { if (reduced.matches) reset(); });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', reset);
  reduced.addEventListener('change', reset);
  reset();
  function dispose() {
    cancelAnimationFrame(frame);
    resize.disconnect();
    theme.disconnect();
    document.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', reset);
    reduced.removeEventListener('change', reset);
    canvas.remove();
  }
  return { ripple, dispose };
}
