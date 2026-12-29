import catalog from '../data/tags.json' with { type: 'json' };

// 只合并已登记的同义词及拼写变体，保留 +、/ 等有意义的符号。
export function tagKey(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s\p{Dash_Punctuation}]+/gu, '');
}

const terms = new Map<string, (typeof catalog)[number]>();
for (const term of catalog) {
  for (const label of [term.name, ...term.aliases]) {
    const key = tagKey(label);
    const previous = terms.get(key);
    if (!key || (previous && previous !== term)) {
      throw new Error('标签库中存在空名称或冲突的别名：' + label);
    }
    terms.set(key, term);
  }
}

export function findTag(label: string) {
  return terms.get(tagKey(label));
}

// 每次构建独立处理新词，避免开发服务器热更新后残留旧的显示名。
export function createTagNormalizer() {
  const names = new Map<string, string>();
  return (labels: string[]) => {
    const result = new Set<string>();
    for (const label of labels) {
      const key = tagKey(label);
      const name = findTag(label)?.name ?? names.get(key) ?? label.trim();
      names.set(key, name);
      result.add(name);
    }
    return [...result];
  };
}
