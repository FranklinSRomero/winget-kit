import type { PackageRecord } from "../../lib/catalog/types";
import { buildPackageCommand } from "../../lib/commands/build-command";
import { useEffect, useRef } from "preact/hooks";
import type { TranslationKey } from "../../lib/i18n/translations";

interface Props { packages: PackageRecord[]; onClose: () => void; onRemove: (id: string) => void; onCopy: () => void; t: (key: TranslationKey) => string; }

export function PackageDrawer({ packages, onClose, onRemove, onCopy, t }: Props) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(document.querySelectorAll<HTMLElement>(".package-drawer button, .package-drawer [href], .package-drawer input"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  return <div class="drawer-layer" role="presentation" onClick={onClose}><aside class="package-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabIndex={-1} onClick={(event) => event.stopPropagation()}><div class="drawer-header"><div><span class="section-kicker">{t("assemblyBay")}</span><h2 id="drawer-title">{t("myPackage")} <span>{packages.length}</span></h2></div><button ref={closeButton} class="icon-button" type="button" aria-label={t("close")} onClick={onClose}>×</button></div>{packages.length === 0 ? <div class="drawer-empty"><span aria-hidden="true">□</span><p>{t("emptyPackage")}</p><small>{t("emptyHint")}</small></div> : <><ul class="selected-list">{packages.map((pkg) => <li key={pkg.id}><span class={`app-icon app-icon--${pkg.iconKey ?? "default"}`} aria-hidden="true">{pkg.name.slice(0, 1)}</span><span><strong>{pkg.name}</strong><code>{pkg.id}</code></span><button type="button" aria-label={`${t("remove")} ${pkg.name}`} onClick={() => onRemove(pkg.id)}>{t("remove")}</button></li>)}</ul><button class="primary-button drawer-copy" type="button" onClick={onCopy}>{t("copyFull")}</button><code class="drawer-preview">{buildPackageCommand(packages.map((pkg) => pkg.id))}</code></>}</aside></div>;
}
