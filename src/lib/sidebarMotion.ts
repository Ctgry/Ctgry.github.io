const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const ease = 'cubic-bezier(.22,.75,.22,1)';
export function canAnimate() {
  return !reduced.matches && typeof Element.prototype.animate === 'function';
}

// 用当前可见高度作为下一次动画的起点，结束后交还给内容自然撑高。
export function setupFolds(narrow: MediaQueryList) {
  const panels = [...document.querySelectorAll<HTMLDetailsElement>('aside details')];
  const running = new Map<HTMLDetailsElement, Animation>();
  for (const panel of panels) {
    const summary = panel.querySelector('summary')!;
    summary.addEventListener('click', event => {
      if (!canAnimate() && !running.has(panel)) return;
      event.preventDefault();
      const open = !panel.open || panel.classList.contains('closing');
      const from = panel.getBoundingClientRect().height;
      running.get(panel)?.cancel();
      panel.open = open;
      panel.classList.toggle('closing', !open);
      const to = panel.getBoundingClientRect().height;
      // 收起时在裁剪结束前保留内容，以便反向展开。
      panel.open = true;
      panel.classList.add('folding');
      const motion = panel.animate([{height: from + 'px'}, {height: to + 'px'}], {
        duration: open ? 280 : 220, easing: ease,
      });
      running.set(panel, motion);
      motion.onfinish = () => {
        if (running.get(panel) !== motion) return;
        running.delete(panel);
        panel.open = open;
        panel.classList.remove('closing', 'folding');
      };
    });
  }
  return () => {
    for (const panel of panels) {
      running.get(panel)?.cancel();
      if (panel.classList.contains('closing')) panel.open = false;
      panel.classList.remove('closing', 'folding');
      if (panel.classList.contains('fold')) panel.open = !narrow.matches;
    }
    running.clear();
  };
}
