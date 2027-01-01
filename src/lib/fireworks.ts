import { goldenLights } from './goldenLights';

const random = (min: number, max: number) => min + Math.random() * (max - min);
const light = ['#c63724', '#f5755e', '#ac2938', '#df902d'];
const night = ['#ffd073', '#fff2b4', '#ff9466', '#8ce8bb'];
const common = ['peony', 'rings', 'willow', 'spiral'] as const;
const special = ['split', 'stardust', 'comet', 'cluster'] as const;
type Shape = typeof common[number] | typeof special[number];
const turn = Math.PI * 2;

function spark(radius: number) {
  return {
    x: 0, y: 0, angle: random(0, turn), bend: random(-.15, .15),
    speed: radius * random(.55, 1.09), drag: random(2.5, 4.8),
    gravity: radius * random(.21, .39), delay: random(0, .075),
    life: random(.8, 1.58), trail: random(.1, .32), phase: random(0, turn),
    thickness: random(.62, 1.12), color: Math.round(Math.random()),
  };
}
type Spark = ReturnType<typeof spark>;

function position(s: Spark, t: number, wind: number) {
  const travel = s.speed * (1 - Math.exp(-s.drag * t));
  const angle = s.angle + s.bend * (1 - Math.exp(-1.8 * t));
  return {
    x: s.x + Math.cos(angle) * travel + wind * t * t,
    y: s.y + Math.sin(angle) * travel + s.gravity * t * t,
  };
}

function makeSparks(shape: Shape, radius: number, wind: number) {
  const density = shape === 'stardust' ? 1.75 : shape === 'comet' ? .28 : shape === 'cluster' ? .55 : 1;
  const count = Math.round((12 + radius * .52) * density * random(.86, 1.14));
  const rotation = random(0, turn);
  const twist = Math.random() < .5 ? -1 : 1;
  const accent = Math.random() < .55 ? 2 : 3;
  const sparks: Spark[] = [];
  for (let i = 0; i < count; i++) {
    const s = spark(radius);
    const step = (i + Math.random()) / count;
    if (Math.random() < .15) s.color = accent;
    if (shape === 'rings') {
      const inner = i % 3 === 0;
      s.angle = rotation + step * turn;
      s.speed = radius * (inner ? random(.39, .61) : random(.85, 1.08));
      s.gravity *= .6;
      s.trail *= .54;
      if (inner) {
        s.delay += random(.07, .19);
        s.color = accent;
      }
    } else if (shape === 'willow') {
      s.angle = Math.PI + Math.PI * step + random(-.12, .12);
      s.drag = random(1.9, 3.3);
      s.gravity = radius * random(.42, .62);
      s.life = random(1.38, 1.92);
      s.trail = random(.45, .78);
      s.thickness *= .83;
      s.color = i % 2;
    } else if (shape === 'spiral') {
      s.angle = rotation + (i % 5) * turn / 5 + step * twist + random(-.13, .13);
      s.bend = twist * random(.8, 1.5);
      s.speed = radius * (.27 + step * random(.61, .88));
      s.delay += step * .15;
    } else if (shape === 'comet') {
      s.angle = rotation + step * turn;
      s.trail = random(.38, .64);
      s.thickness = random(1.12, 1.57);
      s.bend *= 2;
      s.gravity *= 1.35;
    } else if (shape === 'stardust') {
      s.speed *= random(.18, 1.14);
      s.thickness *= .64;
      s.trail = random(.015, .065);
      s.delay += random(0, .19);
    } else if (i % 4 === 0) {
      s.speed *= .49;
      s.delay += random(.06, .24);
      s.life *= .72;
    }
    sparks.push(s);

    // 从母火星当时的位置分裂，花簇偏早、较密，碎星稍晚零散闪开。
    if (shape !== 'split' && shape !== 'cluster') continue;
    const cluster = shape === 'cluster';
    if (i % Math.ceil(count / (cluster ? 4 : 6))) continue;
    const age = cluster ? random(.19, .43) : random(.38, .69);
    const origin = position(s, age, wind);
    const fragments = cluster ? 10 : 4;
    for (let j = 0; j < fragments; j++) {
      const child = spark(radius);
      child.x = origin.x;
      child.y = origin.y;
      child.delay = s.delay + age + random(0, .048);
      child.angle = (j + Math.random()) * turn / fragments;
      child.speed *= cluster ? .32 : .19;
      child.thickness *= .72;
      child.life *= .52;
      child.trail *= .5;
      child.color = j % 3 ? s.color : accent;
      sparks.push(child);
    }
  }
  return sparks;
}

// 同一视口内，自动、年份和背景点击共用同一尺寸分布。
function randomRadius() {
  const max = Math.min(92, Math.max(36, innerWidth * .075), innerHeight * .22);
  return random(max * .48, max);
}

// 每颗火星有独立的初速、阻力和燃烧时间，少量内层火星稍晚绽放。
function burst(host: HTMLElement, x: number, y: number, still: boolean, rise = false) {
  const radius = randomRadius();
  const shapes = Math.random() < .32 ? special : common;
  const shape = shapes[Math.floor(Math.random() * shapes.length)];
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mini = radius < 30;
  const size = Math.ceil(radius * 4.4);
  const ascent = rise ? Math.min(170, radius * 2.6) : 0;
  canvas.width = size * 2;
  canvas.height = (size + ascent) * 2;
  canvas.className = 'ny-burst';
  canvas.dataset.shape = shape;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { left: x + 'px', top: y + ascent / 2 + 'px',
    width: size + 'px', height: size + ascent + 'px' });
  host.append(canvas);
  ctx.scale(2, 2);
  ctx.translate(size / 2, size / 2);
  ctx.lineCap = 'round';

  const wind = random(-.105, .105) * radius;
  const sparks = makeSparks(shape, radius, wind);
  const end = Math.max(...sparks.map(s => s.delay + s.life));
  const arc = random(-.18, .18) * radius;
  const ascentTime = random(.42, .64);
  const motes = Array.from({ length: 22 }, () => ({
    start: random(.04, .96), dx: random(-.11, .11) * radius, size: random(.65, 1.6),
  }));
  const glow = (cx: number, cy: number, r: number, opacity: number) => {
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const dark = document.documentElement.dataset.theme === 'dark';
    gradient.addColorStop(0, dark ? '#fff7da' : '#fff1e8');
    gradient.addColorStop(.24, dark ? '#f5cf7ca0' : '#ff796294');
    gradient.addColorStop(1, dark ? '#e2b05300' : '#ff6d5900');
    ctx.globalAlpha = opacity;
    ctx.fillStyle = gradient;
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  };
  const duration = (mini ? 700 : 1000) * random(.91, 1.09);
  const start = performance.now() + (rise ? duration * ascentTime : 0);
  const draw = (now: number) => {
    if (!canvas.isConnected) return;
    const t = still ? .36 : (now - start) / duration;
    if (t >= end) return canvas.remove();
    const dark = document.documentElement.dataset.theme === 'dark';
    const colors = dark ? night : light;
    ctx.clearRect(-size / 2, -size / 2, size, size + ascent);
    // 自动烟花先升空，点击时直接在光标位置绽放。
    if (rise && t < .28) {
      for (let i = 0; i < 16; i++) {
        const u = (-t + i * .008) / ascentTime;
        if (u < 0 || u > 1) continue;
        const sx = Math.sin(u * 3.8) * arc, sy = ascent * u * (.42 + .58 * u);
        if (!i) glow(sx, sy, 9, 1);
        ctx.fillStyle = colors[0];
        ctx.globalAlpha = (1 - i / 16) * .95;
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
      ctx.fillStyle = colors[1];
      for (const m of motes) {
        const u = m.start;
        const age = (t + u * ascentTime) / .28;
        if (age < 0 || age >= 1) continue;
        ctx.globalAlpha = (1 - age) * .8;
        ctx.fillRect(Math.sin(u * 3.8) * arc + m.dx * age,
          ascent * u * (.42 + .58 * u) + 12 * age ** 2, m.size, m.size);
      }
    }
    if (t >= 0 && t < .38) glow(0, 0, radius * (.15 + t), 1 - t / .38);
    for (const s of sparks) {
      const age = t - s.delay;
      if (age < 0 || age >= s.life) continue;
      const f = age / s.life;
      const flicker = Math.sin(age * (21 + s.phase * 3) + s.phase);
      const fade = (1 - f ** 2.5) * (1 - f * .39 * (1 + flicker));
      ctx.strokeStyle = ctx.fillStyle = colors[s.color];
      const tail = Math.min(age, s.trail * (1 + age * .55));
      const steps = s.trail > .36 ? 11 : s.trail < .07 ? 2 : 6;
      let px = 0, py = 0;
      for (let j = 0; j <= steps; j++) {
        const part = j / steps;
        const u = age - tail * (1 - part);
        const { x: xx, y: yy } = position(s, u, wind);
        const broken = part < .7 && Math.sin(u * 47 + s.phase) > .42;
        if (j && broken) {
          ctx.globalAlpha = fade * (.28 + .6 * part);
          ctx.fillRect(xx + Math.sin(s.phase) * 1.4, yy + 5 * (age - u), 1.2, 1.2);
        } else if (j) {
          ctx.globalAlpha = fade * (.1 + .82 * part);
          ctx.lineWidth = (mini ? .9 : 1.2) * s.thickness * (.4 + part * .8);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(xx, yy);
          ctx.stroke();
        }
        px = xx;
        py = yy;
      }
      if (dark && !mini && s.color === 1) glow(px, py, 5 * s.thickness, .42 * fade);
      ctx.globalAlpha = fade;
      ctx.fillStyle = colors[s.color];
      ctx.beginPath();
      ctx.arc(px, py, (mini ? 1 : 1.4) * s.thickness * (1 - .48 * f), 0, turn);
      ctx.fill();
    }
    if (still) setTimeout(() => canvas.remove(), 1000);
    else requestAnimationFrame(draw);
  };
  draw(performance.now());
}

export function celebrate() {
  const badge = document.getElementById('celebrate')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reading = !(badge instanceof HTMLButtonElement);
  const lights = goldenLights(reduced, reading);
  const bar = badge.closest('header')!;
  function layer(name: string) {
    const el = document.createElement('div');
    el.className = name;
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
    return el;
  }
  // 自动烟花在卡片背后，手动烟花在前景，两者都不受栏宽裁切。
  const clicks = layer('ny-clicks');
  const sky = reading ? null : layer('ny-sky');
  let gap = 0;
  const timers = new Set<number>();
  function later(delay: number, fn: () => void) {
    const id = window.setTimeout(() => { timers.delete(id); fn(); }, delay);
    timers.add(id);
  }
  function clear() {
    timers.forEach(id => clearTimeout(id));
    timers.clear();
    document.querySelectorAll('.ny-burst').forEach(el => el.remove());
  }
  function launch(side: number, height: number, rise = false) {
    if (!sky) return;
    if (gap >= 42) {
      const x = side ? sky.clientWidth - gap / 2 : gap / 2;
      const y = innerHeight * height;
      burst(sky, x, y, reduced.matches, rise);
      if (!rise) lights.ripple(x, y);
    } else {
      // 窄屏将年份彩蛋贴在顶栏分隔线附近，避开第一篇文章。
      const x = bar.clientWidth * (side ? .73 : .27), y = bar.clientHeight - 3;
      burst(bar, x, y, reduced.matches);
      const bounds = bar.getBoundingClientRect();
      lights.ripple(bounds.left + x, bounds.top + y);
    }
  }
  function ambient() {
    launch(Math.round(Math.random()), random(.22, .8), true);
    later(random(5300, 8800), ambient);
  }
  function setup() {
    clear();
    gap = document.body.getBoundingClientRect().left;
    if (reading || document.hidden || reduced.matches || gap < 70) return;
    later(420, () => launch(1, .29, true));
    later(1790, () => launch(0, .51, true));
    later(8200, ambient);
  }
  function click(event: MouseEvent) {
    if (event.defaultPrevented || event.button || document.querySelectorAll('.ny-burst').length >= 8) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!reading && badge.contains(target)) {
      launch(0, .23);
      later(350, () => launch(1, .32));
      if (!reduced.matches && gap >= 70) later(650, () => launch(0, .56));
      return;
    }
    if (target.closest('.card, header, dialog, a, button, input, label, select, textarea, summary, [role="button"], [contenteditable], .prose, .lead, .divider, h1, h2, h3, p, svg')) return;
    if (window.getSelection()?.isCollapsed === false) return;
    const { clientX: x, clientY: y } = event;
    burst(clicks, x, y, reduced.matches);
    lights.ripple(x, y);
  }
  const resize = new ResizeObserver(() => {
    if (document.body.getBoundingClientRect().left !== gap) setup();
  });
  resize.observe(document.body);
  resize.observe(document.documentElement);
  reduced.addEventListener('change', setup);
  document.addEventListener('visibilitychange', setup);
  document.addEventListener('click', click);
  setup();
  return () => {
    clear();
    lights.dispose();
    clicks.remove();
    sky?.remove();
    resize.disconnect();
    reduced.removeEventListener('change', setup);
    document.removeEventListener('visibilitychange', setup);
    document.removeEventListener('click', click);
  };
}
