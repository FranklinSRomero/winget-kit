export interface PackageRecord {
  id: string;
  name: string;
  publisher: string;
  version?: string;
  description?: string;
  tags: string[];
  categories: string[];
  architectures: string[];
  installerTypes: string[];
  iconKey?: string;
  popularity?: number;
}
