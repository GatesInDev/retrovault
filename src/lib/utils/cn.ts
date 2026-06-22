/**
 * Utility for merging class names. Handles conditional classes and
 * deduplication without extra dependencies.
 */
export function cn(...inputs: (string | undefined | null | false | 0)[]): string {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;
    const str = String(input).trim();
    if (str) classes.push(str);
  }

  // Deduplicate while preserving last occurrence (later classes win for Tailwind)
  const seen = new Map<string, number>();
  const result: string[] = [];

  for (let i = 0; i < classes.length; i++) {
    const parts = classes[i].split(/\s+/);
    for (const part of parts) {
      if (part) {
        seen.set(part, i);
      }
    }
  }

  // Rebuild in original order, keeping only last-seen index entries
  const allParts: string[] = [];
  for (const cls of classes) {
    allParts.push(...cls.split(/\s+/).filter(Boolean));
  }

  const added = new Set<string>();
  // Go in reverse to keep last occurrence, then reverse back
  for (let i = allParts.length - 1; i >= 0; i--) {
    const part = allParts[i];
    if (!added.has(part)) {
      added.add(part);
      result.unshift(part);
    }
  }

  return result.join(' ');
}
