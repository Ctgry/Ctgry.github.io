export const isDemo = import.meta.env.DEV && import.meta.env.MODE === 'demo';

// 以正式目录的文件名为准，即使正式稿尚未公开，也不在相同网址展示样稿。
export function withSamples<T extends { id: string; data: { draft: boolean } }>(
  originals: T[], samples: T[],
) {
  const ids = new Set(originals.map(item => item.id));
  return [...originals, ...samples.filter(item => !ids.has(item.id))]
    .filter(item => !item.data.draft);
}
