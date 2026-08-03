import { useEffect, useMemo, useReducer, useState } from "preact/hooks";
import { AppCard } from "./AppCard";
import { AppDetailDialog } from "./AppDetailDialog";
import { CommandModule } from "./CommandModule";
import { ConfiguratorHeader } from "./ConfiguratorHeader";
import { PackageDrawer } from "./PackageDrawer";
import { PackageSearch } from "./PackageSearch";
import { ToastRegion, type ToastRecord } from "./ToastRegion";
import { popularPackages } from "../../data/popular-packages";
import { searchCatalog } from "../../lib/catalog/catalog-client";
import { buildPackageCommand, buildSinglePackageCommand } from "../../lib/commands/build-command";
import { copyText } from "../../lib/clipboard/copy-text";
import { loadSelectedPackages, saveSelectedPackages } from "../../lib/storage/package-storage";
import type { PackageRecord } from "../../lib/catalog/types";
import { useI18n } from "../../lib/i18n/use-i18n";
import type { Locale } from "../../lib/i18n/translations";
import "./configurator.css";

interface State { selectedIds: string[]; query: string; resultLimit: number; drawerOpen: boolean; detailId: string | null; toasts: ToastRecord[]; }
type Action = { type: "toggle"; id: string } | { type: "query"; query: string } | { type: "limit" } | { type: "drawer"; open: boolean } | { type: "detail"; id: string | null } | { type: "toast"; toast: ToastRecord } | { type: "remove"; id: string } | { type: "toast-remove"; id: string };

const initialState: State = { selectedIds: [], query: "", resultLimit: 12, drawerOpen: false, detailId: null, toasts: [] };
function reducer(state: State, action: Action): State {
  if (action.type === "toggle") return { ...state, selectedIds: state.selectedIds.includes(action.id) ? state.selectedIds.filter((id) => id !== action.id) : [...state.selectedIds, action.id] };
  if (action.type === "remove") return { ...state, selectedIds: state.selectedIds.filter((id) => id !== action.id) };
  if (action.type === "query") return { ...state, query: action.query, resultLimit: 12 };
  if (action.type === "limit") return { ...state, resultLimit: Math.min(48, state.resultLimit + 12) };
  if (action.type === "drawer") return { ...state, drawerOpen: action.open };
  if (action.type === "detail") return { ...state, detailId: action.id };
  if (action.type === "toast") return { ...state, toasts: [...state.toasts, action.toast].slice(-3) };
  return { ...state, toasts: state.toasts.filter((toast) => toast.id !== action.id) };
}

export function WingetConfigurator() {
  const [state, dispatch] = useReducer(reducer, initialState, (value) => ({ ...value, selectedIds: typeof window === "undefined" ? [] : loadSelectedPackages() }));
  const [copied, setCopied] = useState(false);
  const [catalog, setCatalog] = useState<PackageRecord[]>(popularPackages);
  const [searchResults, setSearchResults] = useState<PackageRecord[]>(popularPackages);
  const { locale, setLocale, dark, setDark, t } = useI18n();
  const selected = useMemo(() => catalog.filter((pkg) => state.selectedIds.includes(pkg.id)), [catalog, state.selectedIds]);
  const visible = state.query ? searchResults : popularPackages;
  const detail = state.detailId ? catalog.find((pkg) => pkg.id === state.detailId) : undefined;
  const command = buildPackageCommand(state.selectedIds);

  useEffect(() => saveSelectedPackages(state.selectedIds), [state.selectedIds]);
  useEffect(() => {
    fetch("/catalog/catalog.search.json")
      .then((response) => response.ok ? response.json() as Promise<PackageRecord[]> : Promise.reject(new Error("catalog unavailable")))
      .then((records) => { if (records.length) setCatalog(records); })
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!state.query) {
      setSearchResults(popularPackages);
      return;
    }
    let worker: Worker | undefined;
    try {
      worker = new Worker(new URL("../../workers/catalog.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (event: MessageEvent<PackageRecord[]>) => setSearchResults(event.data);
      worker.onerror = () => setSearchResults(searchCatalog(catalog, state.query, state.resultLimit));
      worker.postMessage({ packages: catalog, query: state.query, limit: state.resultLimit });
    } catch {
      setSearchResults(searchCatalog(catalog, state.query, state.resultLimit));
    }
    return () => worker?.terminate();
  }, [catalog, state.query, state.resultLimit]);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); document.querySelector<HTMLInputElement>(".search-field input")?.focus(); } if (event.key === "Escape") { if (document.querySelector(".drawer-layer")) dispatch({ type: "drawer", open: false }); else dispatch({ type: "query", query: "" }); } }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, []);

  const toast = (message: string, tone: ToastRecord["tone"] = "success") => { const id = `${Date.now()}-${message}`; dispatch({ type: "toast", toast: { id, message, tone } }); window.setTimeout(() => dispatch({ type: "toast-remove", id }), 2800); };
  const copy = async (text: string, success: string) => { const ok = await copyText(text); if (ok) { setCopied(true); toast(success); window.setTimeout(() => setCopied(false), 900); } else toast(t("unableCopy"), "error"); };
  const toggle = (pkg: PackageRecord) => { const wasSelected = state.selectedIds.includes(pkg.id); dispatch({ type: "toggle", id: pkg.id }); toast(`${pkg.name} ${wasSelected ? t("removed") : t("added")}`); };

  return <div class="app-shell"><ConfiguratorHeader count={selected.length} onOpenDrawer={() => dispatch({ type: "drawer", open: true })} locale={locale} onLocaleChange={(next: Locale) => setLocale(next)} dark={dark} onToggleTheme={() => setDark((value) => !value)} t={t} /><main><CommandModule command={command} count={selected.length} copied={copied} onCopy={() => void copy(command, t("fullCommandCopied"))} t={t} /><section class="how-section" id="about" aria-labelledby="how-title"><div class="how-section__intro"><span class="section-kicker">{t("howItWorks")}</span><h2 id="how-title">{t("howTitle")}</h2><p>{t("howIntro")}</p></div><div class="how-steps"><article><span>{t("howStepOne").slice(0, 2)}</span><h3>{t("howStepOne")}</h3><p>{t("howStepOneDescription")}</p></article><article><span>{t("howStepTwo").slice(0, 2)}</span><h3>{t("howStepTwo")}</h3><p>{t("howStepTwoDescription")}</p></article><article><span>{t("howStepThree").slice(0, 2)}</span><h3>{t("howStepThree")}</h3><p>{t("howStepThreeDescription")}</p></article></div></section><div class="catalog-toolbar"><div><span class="section-kicker">{t("localCatalog")}</span><h2 id="catalog">{t("chooseApps")}</h2><p class="catalog-description">{t("catalogDescription")}</p></div><PackageSearch query={state.query} onChange={(query) => dispatch({ type: "query", query })} t={t} /></div><section class="catalog-section" aria-labelledby="catalog"><p class="catalog-note">{state.query ? `${visible.length} ${t("records")}` : t("popular")} <span>{catalog.length.toLocaleString(locale)} {t("records")}</span></p><div class="app-grid">{visible.map((pkg) => <AppCard key={pkg.id} packageRecord={pkg} selected={state.selectedIds.includes(pkg.id)} onToggle={() => toggle(pkg)} onDetails={() => dispatch({ type: "detail", id: pkg.id })} onCopy={() => void copy(buildSinglePackageCommand(pkg.id), `${pkg.name}: ${t("commandCopied")}`)} t={t} />)}</div>{state.query && visible.length >= state.resultLimit && state.resultLimit < 48 && <button class="load-more" type="button" onClick={() => dispatch({ type: "limit" })}>{t("showMore")}</button>}{state.query && visible.length === 0 && <div class="no-results">{t("noMatches")} “{state.query}”.</div>}</section></main><footer class="site-footer"><span>{t("localCatalogFooter")}</span><span>{t("footerText")}</span></footer><ToastRegion toasts={state.toasts} />{state.drawerOpen && <PackageDrawer packages={selected} onClose={() => dispatch({ type: "drawer", open: false })} onRemove={(id) => { const pkg = catalog.find((item) => item.id === id); dispatch({ type: "remove", id }); if (pkg) toast(`${pkg.name} ${t("removed")}`); }} onCopy={() => void copy(command, t("fullCommandCopied"))} t={t} />}{detail && <AppDetailDialog packageRecord={detail} onClose={() => dispatch({ type: "detail", id: null })} t={t} />}</div>;
}
