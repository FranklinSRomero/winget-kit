import catalog from "./catalog.seed.json";
import type { PackageRecord } from "../lib/catalog/types";

export const popularPackages = catalog as PackageRecord[];
