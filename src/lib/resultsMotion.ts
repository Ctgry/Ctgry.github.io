// 只在用户改变条件时过渡。保持查询框可用，连续输入以最新结果为准。
let active: ViewTransition | undefined;

export function changeResults(scope: HTMLElement, update: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return;
  }
  active?.skipTransition();
  const root = document.documentElement;
  root.dataset.results = scope.id;
  const transition = document.startViewTransition(update);
  active = transition;
  transition.finished.finally(() => {
    if (active !== transition) return;
    delete root.dataset.results;
    active = undefined;
  });
}
