import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useSetAtom } from "jotai";
import { memo, useCallback } from "react";

import { keyboardShortcutsOpenAtom } from "@/components/KeyboardShortcuts";
import { usePhone } from "@/hooks/usePhone";
import { useTranslate } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

// Declaración de la variable global definida por Vite
declare const __COMMIT_HASH__: string;

const DOCS_URL = `${import.meta.env.VITE_SITE_URL}docs/`;
const CHANGELOG_URL = `${DOCS_URL}changelog.html`;
const REPO_URL = "https://github.com/ruiz-jose/VonSim8";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-mantis-300 transition-colors";

/** Acceso con ícono y nombre: lo que puede necesitar el alumno. */
const itemClass = clsx(
  "flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-1 text-xs font-medium text-stone-200 hover:bg-stone-800 hover:text-white sm:h-8 sm:gap-2 sm:px-2.5 sm:text-sm",
  focusRing,
);

const ItemIcon = ({ icon }: { icon: string }) => (
  <span className={clsx(icon, "size-4 shrink-0 text-mantis-400")} aria-hidden="true" />
);

/** Barra inferior: a la izquierda, la ayuda; a la derecha, los créditos y la versión. */
export const Footer = memo(() => {
  const translate = useTranslate();
  const [settings] = useSettings();
  const openShortcuts = useSetAtom(keyboardShortcutsOpenAtom);
  const isPhone = usePhone() !== null;

  // El programa se lee al hacer clic, para que el reporte lleve lo que hay escrito
  const reportIssue = useCallback(() => {
    const program = window.codemirror?.state.doc.toString() || "";
    const body = translate("footer.issue.body", settings, program);
    window.open(`${REPO_URL}/issues/new?body=${encodeURIComponent(body)}`, "_blank", "noopener");
  }, [translate, settings]);

  return (
    <footer
      className="flex items-center justify-between gap-1 bg-black px-2 py-0.5 text-white sm:py-1.5"
      data-testid="footer"
    >
      <div className="flex items-center sm:gap-1" data-testid="footer-links">
        <a href={DOCS_URL} target="_blank" rel="noreferrer" className={itemClass}>
          <ItemIcon icon="icon-[lucide--book-open]" />
          {translate("footer.documentation")}
        </a>

        {/* Los atajos solo sirven con teclado */}
        {!isPhone && (
          <button
            type="button"
            onClick={() => openShortcuts(true)}
            className={clsx(itemClass, "[@media(pointer:coarse)]:hidden")}
          >
            <ItemIcon icon="icon-[lucide--keyboard]" />
            {translate("footer.shortcuts")}
            <kbd className="rounded border border-stone-600 bg-stone-800 px-1.5 font-mono text-xs text-stone-300">
              F1
            </kbd>
          </button>
        )}

        <button type="button" onClick={reportIssue} className={itemClass}>
          <ItemIcon icon="icon-[lucide--bug]" />
          {translate("footer.issue.report")}
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1 text-xs text-stone-400">
        <span className="hidden px-1.5 lg:inline">{translate("footer.copyright")}</span>
        <a
          href={CHANGELOG_URL}
          target="_blank"
          rel="noreferrer"
          title={translate("footer.changelog")}
          className={clsx(
            "flex h-10 flex-col items-end justify-center rounded-lg px-1 text-[11px] leading-tight hover:bg-stone-800 hover:text-white max-[349px]:hidden sm:h-8 sm:px-1.5 sm:text-xs",
            focusRing,
          )}
        >
          <span className="lg:hidden">{translate("footer.copyright")}</span>
          <span className="font-mono">v{__COMMIT_HASH__}</span>
        </a>
        {!isPhone && (
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            title={translate("footer.source")}
            aria-label={translate("footer.source")}
            className={clsx(
              "flex size-8 items-center justify-center rounded-lg hover:bg-stone-800 hover:text-white",
              focusRing,
            )}
          >
            <FontAwesomeIcon icon={faGithub} className="size-4" />
          </a>
        )}
      </div>
    </footer>
  );
});

Footer.displayName = "Footer";
