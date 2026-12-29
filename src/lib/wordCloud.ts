// 只保存本次浏览的随机种子。每次排版从同一位置开始，刷新和跨页时不会反复打乱。
function visitSeed() {
  const key = 'ctgry-cloud-seed';
  const seed = Math.floor(Math.random() * 4294967296);
  try {
    const saved = sessionStorage.getItem(key);
    if (saved !== null) return Number(saved);
    sessionStorage.setItem(key, String(seed));
  } catch { /* 禁用存储时仍可在当前页切换 */ }
  return seed;
}

const seed = visitSeed();
export function shuffle<T>(items: T[]) {
  let state = seed;
  for (let i = items.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

interface Box { x: number; y: number; w: number; h: number }

// 从中心向外沿椭圆找空位。用实际链接的尺寸参与碰撞检测，保留可聚焦的文字。
function position(w: number, h: number, width: number, placed: Box[], angle: number, centerFirst: boolean) {
  const stretch = Math.min(2.6, Math.max(1.7, width / 240));
  // 窄侧栏里错开相邻行的起点，给同一行的其他词留出位置。
  const shift = centerFirst ? 0 : Math.cos(angle) * Math.min(32, (width - w) * .24);
  const center = (width - w) / 2 + shift;
  const bottom = Math.max(0, ...placed.map(b => b.y + b.h));
  for (let radius = 0; radius < bottom + h; radius += 5) {
    const steps = Math.max(1, Math.ceil(radius * stretch));
    for (let k = 0; k < steps; k++) {
      const t = angle + k * Math.PI * 2 / steps;
      const x = Math.round(center + Math.cos(t) * radius * stretch);
      if (x < 0 || x + w > width) continue;
      const y = Math.round(Math.sin(t) * radius - h / 2);
      if (placed.every(b => x + w + 8 <= b.x || b.x + b.w + 8 <= x ||
          y + h + 6 <= b.y || b.y + b.h + 6 <= y)) return { x, y, w, h };
    }
  }
  return { x: Math.floor(center), y: bottom + 5, w, h };
}

export function layoutWords(cloud: HTMLElement, links: HTMLAnchorElement[]) {
  const width = cloud.clientWidth;
  if (!width) return;
  const words = links.filter(link => !link.hidden)
    .sort((a, b) => Number(b.dataset.count) - Number(a.dataset.count))
    .map(link => ({ link, w: link.offsetWidth, h: link.offsetHeight }));
  let height = 0;
  // 大型归档分段排版，限制单次碰撞检查的范围，不截断搜索结果。
  for (let start = 0; start < words.length; start += 36) {
    const group = words.slice(start, start + 36);
    const boxes: Box[] = [];
    for (const { w, h } of group) {
      const angle = (seed % 360) * Math.PI / 180 + boxes.length * 2.4;
      const centerFirst = !boxes.length && (group.length === 1 || group[0].link.dataset.count !== group[1].link.dataset.count);
      boxes.push(position(w, h, width, boxes, angle, centerFirst));
    }
    const top = Math.min(...boxes.map(b => b.y));
    group.forEach(({ link }, i) => {
      link.style.left = boxes[i].x + 'px';
      link.style.top = height + boxes[i].y - top + 'px';
    });
    height += Math.max(...boxes.map(b => b.y + b.h)) - top + 10;
  }
  cloud.style.height = Math.max(0, height - 10) + 'px';
}
