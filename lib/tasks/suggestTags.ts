const DEFAULT_LIMIT = 5;

export function suggestTags(
  completed: readonly string[],
  draft: string,
  existingTags: readonly string[],
  limit: number = DEFAULT_LIMIT,
): string[] {
  const query = draft.trim();
  if (query.length === 0) {
    return [];
  }

  const queryLower = query.toLowerCase();
  const used = new Set(completed.map((tag) => tag.toLowerCase()));
  return existingTags
    .filter((tag) => {
      const tagLower = tag.toLowerCase();
      return (
        !used.has(tagLower) &&
        tagLower.startsWith(queryLower) &&
        tagLower !== queryLower
      );
    })
    .slice(0, limit);
}

export function normalizeTagList(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const part of tags) {
    const tag = part.trim().toLowerCase();
    if (tag.length === 0 || seen.has(tag)) {
      continue;
    }
    seen.add(tag);
    normalized.push(tag);
  }

  return normalized;
}
