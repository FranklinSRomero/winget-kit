import type { PackageRecord } from "../../lib/catalog/types";
import { buildSinglePackageCommand } from "../../lib/commands/build-command";
import { confirmElement } from "../../lib/motion/motion-controller";
import type { TranslationKey } from "../../lib/i18n/translations";

interface Props {
  packageRecord: PackageRecord;
  selected: boolean;
  onToggle: () => void;
  onDetails: () => void;
  onCopy: () => void;
  t: (key: TranslationKey) => string;
}

export function AppCard({ packageRecord, selected, onToggle, onDetails, onCopy, t }: Props) {
  return (
    <article class={`app-card ${selected ? "is-selected" : ""}`} onClick={(event) => { if ((event.target as HTMLElement).closest(".app-card__main")) confirmElement(event.currentTarget as HTMLElement); }}>
      <button class="app-card__main" type="button" onClick={onToggle} aria-pressed={selected}>
        <span class={`app-icon app-icon--${packageRecord.iconKey ?? "default"}`} aria-hidden="true">{packageRecord.name.slice(0, 1)}</span>
        <span class="app-card__copy"><strong>{packageRecord.name}</strong><small>{packageRecord.publisher}</small></span>
        <span class="check-mark" aria-hidden="true">{selected ? "✓" : ""}</span>
      </button>
      <div class="app-card__footer">
        <code>{packageRecord.id}</code>
        <div class="app-card__actions">
          <button type="button" onClick={(event) => { event.stopPropagation(); onDetails(); }}>{t("details")}</button>
          <button type="button" aria-label={`${t("copy")} ${packageRecord.name}`} onClick={(event) => { event.stopPropagation(); void onCopy(); }}>
            {t("copy")}
          </button>
        </div>
      </div>
      <span class="registration-mark registration-mark--top" aria-hidden="true" />
      <span class="registration-mark registration-mark--bottom" aria-hidden="true" />
      <span class="sr-only">{buildSinglePackageCommand(packageRecord.id)}</span>
    </article>
  );
}
