import { IconButton } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { useTranslate } from "@/lib/i18n";
import { isLightTheme, setTheme } from "@/lib/theme";

/** Botón sol / luna para cambiar entre modo claro y oscuro. */
export function ThemeToggle({ showTooltip = true }: { showTooltip?: boolean }) {
  const translate = useTranslate();
  const light = isLightTheme();
  const label = translate(light ? "settings.theme.toDark" : "settings.theme.toLight");

  return (
    <Tooltip content={label} position="bottom" disabled={!showTooltip}>
      <IconButton
        icon={
          <span
            className={
              light ? "icon-[lucide--moon] block size-5" : "icon-[lucide--sun] block size-5"
            }
          />
        }
        onClick={() => setTheme(light ? "dark" : "light")}
        variant="ghost"
        size="md"
        aria-label={label}
        className="hover-lift"
        data-testid="theme-toggle"
      />
    </Tooltip>
  );
}
