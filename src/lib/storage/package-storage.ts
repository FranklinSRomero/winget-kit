const STORAGE_KEY = "winget-kit:selected-packages";

export function loadSelectedPackages(storage: Storage = localStorage): string[] {
  try {
    const value: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is string => typeof id === "string" && id.length > 0))];
  } catch {
    return [];
  }
}

export function saveSelectedPackages(ids: string[], storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]));
}

export { STORAGE_KEY };
