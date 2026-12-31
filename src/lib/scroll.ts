// 页内滚动不新增历史记录。只清除旧的阅读位置，保留归档等页面的筛选状态。
export function scrollToPosition(target: HTMLElement) {
  if (location.hash && (location.hash === '#top' || document.querySelector('article.reader'))) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }

  // 让键盘从目标位置继续浏览，避免聚焦时先跳到终点。
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    block: 'start',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
