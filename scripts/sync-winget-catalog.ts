import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { resolve } from "node:path";
import YAML from "yaml";

const execFile = promisify(execFileCallback);
const root = resolve(import.meta.dirname, "..");
const seedPath = resolve(root, "src/data/catalog.seed.json");
const output = resolve(root, "public/catalog");
const checkout = resolve("/tmp", "winget-pkgs-catalog");

interface Manifest {
  PackageIdentifier?: string;
  PackageName?: string;
  Publisher?: string;
  PackageVersion?: string;
  ShortDescription?: string;
  Tags?: string[];
  Categories?: string[];
  Installers?: Array<{ Architecture?: string; InstallerType?: string }>;
}

async function filesIn(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => entry.isDirectory() ? filesIn(resolve(directory, entry.name)) : [resolve(directory, entry.name)]));
  return nested.flat();
}

async function readSeed() {
  return JSON.parse(await readFile(seedPath, "utf8"));
}

async function readOfficialCatalog() {
  await rm(checkout, { recursive: true, force: true });
  await execFile("git", ["clone", "--filter=blob:none", "--no-checkout", "--depth=1", "https://github.com/microsoft/winget-pkgs.git", checkout], { timeout: 900_000 });
  await execFile("git", ["-C", checkout, "sparse-checkout", "set", "manifests"], { timeout: 120_000 });
  await execFile("git", ["-C", checkout, "checkout", "--force", "HEAD"], { timeout: 900_000 });
  const manifestFiles = (await filesIn(resolve(checkout, "manifests"))).filter((file) => file.endsWith(".yaml"));
  const packages = new Map<string, Manifest>();
  for (const file of manifestFiles) {
    let manifest: Manifest;
    try {
      manifest = YAML.parse(await readFile(file, "utf8")) as Manifest;
    } catch {
      continue;
    }
    if (!manifest.PackageIdentifier) continue;
    const current = packages.get(manifest.PackageIdentifier);
    if (!current || String(manifest.PackageVersion ?? "") > String(current.PackageVersion ?? "")) {
      packages.set(manifest.PackageIdentifier, { ...current, ...manifest, Installers: [...(current?.Installers ?? []), ...(manifest.Installers ?? [])] });
    } else if (current) {
      Object.assign(current, manifest);
      current.Installers = [...(current.Installers ?? []), ...(manifest.Installers ?? [])];
      current.Tags = [...new Set([...(current.Tags ?? []), ...(manifest.Tags ?? [])])];
      current.Categories = [...new Set([...(current.Categories ?? []), ...(manifest.Categories ?? [])])];
    }
  }
  return [...packages.values()].filter((manifest) => manifest.PackageName).map((manifest) => ({
    id: manifest.PackageIdentifier!,
    name: manifest.PackageName!,
    publisher: manifest.Publisher ?? "",
    version: manifest.PackageVersion,
    description: manifest.ShortDescription,
    tags: manifest.Tags ?? [],
    categories: manifest.Categories ?? [],
    architectures: [...new Set((manifest.Installers ?? []).map((installer) => installer.Architecture).filter(Boolean))],
    installerTypes: [...new Set((manifest.Installers ?? []).map((installer) => installer.InstallerType).filter(Boolean))],
    popularity: 0,
  }));
}

const catalog = process.argv.includes("--seed") ? await readSeed() : await readOfficialCatalog();
await mkdir(output, { recursive: true });
await writeFile(resolve(output, "catalog.search.json"), JSON.stringify(catalog));
await writeFile(resolve(output, "catalog.details.json"), JSON.stringify(catalog));
await writeFile(resolve(output, "catalog.meta.json"), JSON.stringify({ source: process.argv.includes("--seed") ? "local seed" : "github.com/microsoft/winget-pkgs", generatedAt: new Date().toISOString(), count: catalog.length }));
console.log(`Wrote ${catalog.length} catalog records.`);
