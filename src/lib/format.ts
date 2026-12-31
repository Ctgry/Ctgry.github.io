// 文章日期是日历日期，显示时不随访客时区跨日。
const full = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const short = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });

export const formatDate = (date: string) => full.format(new Date(date));
export const formatShortDate = (date: string) => short.format(new Date(date));
export const monthName = (yearMonth: string) => month.format(new Date(yearMonth + '-01'));
export const articleCount = (count: number) => count + (count === 1 ? ' article' : ' articles');

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'always' });
const units = [
  ['year', 365 * 86400], ['month', 30 * 86400], ['week', 7 * 86400],
  ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1],
] as const;

// 仅在文字需要改变时更新，包括从周到月等非整数倍的单位边界。
export function relativeTime(elapsed: number) {
  if (elapsed < 1000) return { text: 'Just now', next: 1000 - elapsed };
  let next = Infinity;
  for (const [unit, seconds] of units) {
    const interval = seconds * 1000;
    const count = Math.floor(elapsed / interval);
    if (count) {
      return { text: relative.format(-count, unit), next: Math.min(next, (count + 1) * interval) - elapsed };
    }
    next = interval;
  }
  return { text: '—', next: 60000 };
}
