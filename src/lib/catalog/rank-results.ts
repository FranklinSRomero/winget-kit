import type { PackageRecord } from "./types";
import { normalizeSearchText } from "./normalize";

export function rankResults(packages: PackageRecord[], query: string): PackageRecord[] {
  const needle = normalizeSearchText(query);
  if (!needle) return packages;
  return packages.map((pkg, index) => {
    const name = normalizeSearchText(pkg.name);
    const id = normalizeSearchText(pkg.id);
    const publisher = normalizeSearchText(pkg.publisher);
    const haystack = [name, id, publisher, ...pkg.tags.map(normalizeSearchText)].join(" ");
    let score = 0;
    if (name === needle || id === needle) score += 100;
    if (name.startsWith(needle) || id.startsWith(needle)) score += 60;
    if (name.includes(needle) || id.includes(needle)) score += 35;
    if (publisher.includes(needle) || haystack.includes(needle)) score += 10;
    return { pkg, score: score || -index };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).map(({ pkg }) => pkg);
}
