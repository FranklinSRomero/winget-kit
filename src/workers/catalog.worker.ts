import { rankResults } from "../lib/catalog/rank-results";
import type { PackageRecord } from "../lib/catalog/types";

self.onmessage = (event: MessageEvent<{ packages: PackageRecord[]; query: string; limit: number }>) => {
  const { packages, query, limit } = event.data;
  self.postMessage(rankResults(packages, query).slice(0, limit));
};
