const PACKAGE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function buildSinglePackageCommand(packageId: string): string {
  const id = packageId.trim();
  if (!PACKAGE_ID.test(id)) throw new Error(`Invalid WinGet package id: ${packageId}`);
  return `winget install --id ${id} --exact --accept-package-agreements --accept-source-agreements`;
}

export function buildPackageCommand(packageIds: string[]): string {
  return [...new Set(packageIds.map((id) => id.trim()))]
    .map(buildSinglePackageCommand)
    .join("; ");
}
