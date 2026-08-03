import type { TranslationKey } from "../../lib/i18n/translations";
interface Props { query: string; onChange: (query: string) => void; t: (key: TranslationKey) => string; }

export function PackageSearch({ query, onChange, t }: Props) {
  return <label class="search-field"><span aria-hidden="true">⌕</span><input value={query} onInput={(event) => onChange((event.currentTarget as HTMLInputElement).value)} placeholder={t("search")} aria-label={t("searchFirefox")} /><kbd>⌘ K</kbd>{query && <button type="button" aria-label={t("close")} onClick={() => onChange("")}>×</button>}</label>;
}
