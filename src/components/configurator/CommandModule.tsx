import { signalElement } from "../../lib/motion/motion-controller";
import { useEffect, useRef } from "preact/hooks";
import type { TranslationKey } from "../../lib/i18n/translations";

interface Props { command: string; count: number; copied: boolean; onCopy: () => void; t: (key: TranslationKey) => string; }

export function CommandModule({ command, count, copied, onCopy, t }: Props) {
  const moduleRef = useRef<HTMLElement>(null);
  useEffect(() => signalElement(moduleRef.current), [command]);
  return (
    <section class="command-module" aria-labelledby="command-title" ref={moduleRef}>
      <div class="command-module__eyebrow"><span class="status-dot" /> {t("commandBay")} <span class="command-module__count">{count.toString().padStart(2, "0")} {t("packages")}</span></div>
      <div class="command-module__body">
        <div><h1 id="command-title">{t("buildTitle")}</h1><p>{t("buildDescription")}</p></div>
        <button class="primary-button" type="button" disabled={!command} onClick={onCopy}>{copied ? `✓ ${t("copied")}` : t("copyCommand")}</button>
      </div>
      <pre class="command-line" aria-live="polite">{command || t("selectPackages")}</pre>
    </section>
  );
}
