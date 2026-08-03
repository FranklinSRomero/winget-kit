import type { PackageRecord } from "./types";
import { rankResults } from "./rank-results";

export function searchCatalog(packages: PackageRecord[], query: string, limit = 12): PackageRecord[] {
  return rankResults(packages, query).slice(0, limit);
}
