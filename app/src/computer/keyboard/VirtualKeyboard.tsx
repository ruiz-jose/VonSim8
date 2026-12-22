import "./keyboard.css";

import clsx from "clsx";
import { useMemo, useState } from "react";
import SimpleKeyboard from "react-simple-keyboard/build/index.modern";

import { useLanguage } from "@/lib/settings";

import { displays, layouts } from "./layouts";

const accentDeadKeys = "Á É Í Ó Ú á é í ó ú \u0301";
const diaeresisDeadKeys = "Ü ü \u0308";
const digits = "1 2 3 4 5 6 7 8 9 0";

const specialKeys: Record<string, string> = {
  "{bksp}": "\b",
  "{enter}": "\n",
  "{tab}": "\t",
  "{space}": " ",
  // Tilde y diéresis sueltas (tecla muerta apretada dos veces)
  "\u0301": "\u00b4",
  "\u0308": "\u00a8",
};

/**
 * Teclado en pantalla. Resuelve mayúsculas, tildes y símbolos, y avisa con
 * `onChar` cada carácter elegido.
 */
export function VirtualKeyboard({
  size = "device",
  onChar,
}: {
  /** `device`: en el diagrama. `popup`: teclas grandes. `compact`: pantallas angostas. */
  size?: "device" | "popup" | "compact";
  onChar: (char: string) => void;
}) {
  const language = useLanguage();
  const compact = size === "compact";

  const [shift, setShift] = useState<"none" | "once" | "lock">("none");
  const [symbols, setSymbols] = useState(false);
  const [deadKey, setDeadKey] = useState<"accent" | "diaeresis" | null>(null);

  const layout = useMemo(() => {
    if (compact) {
      if (symbols) return "compact-symbols";
      return `compact-${language}${shift !== "none" ? "-shift" : ""}`;
    }
    // La capa con diéresis y sin mayúsculas se llama "es-diaeresis-default"
    if (language === "es" && deadKey === "diaeresis") {
      return shift !== "none" ? "es-diaeresis-shift" : "es-diaeresis-default";
    }
    return [language, language === "es" && deadKey, shift !== "none" && "shift"]
      .filter(Boolean)
      .join("-");
  }, [compact, symbols, language, deadKey, shift]);

  const display = compact
    ? {
        ...displays[language],
        "{shiftleft}": "⇧",
        "{bksp}": "⌫",
        "{symbols}": symbols ? "abc" : "?123",
      }
    : displays[language];

  const handleKey = (button: string) => {
    if (button === "{shiftleft}" || button === "{shiftright}") {
      setShift(shift => (shift === "none" ? "once" : "none"));
      return;
    }
    if (button === "{lock}") {
      setShift(shift => (shift === "none" ? "lock" : "none"));
      return;
    }
    if (button === "{symbols}") {
      setSymbols(symbols => !symbols);
      return;
    }

    if (deadKey) {
      // Con una tilde pendiente solo valen las vocales que la llevan
      const allowed = deadKey === "accent" ? accentDeadKeys : diaeresisDeadKeys;
      if (!allowed.split(" ").includes(button)) return;
      setDeadKey(null);
    } else if (button === "\u0301") {
      setDeadKey("accent");
      return;
    } else if (button === "\u0308") {
      setDeadKey("diaeresis");
      return;
    }

    if (shift === "once") setShift("none");
    onChar(specialKeys[button] ?? button);
  };

  return (
    <SimpleKeyboard
      // Puede haber dos a la vez (diagrama y popup): cada uno necesita su clase
      baseClass={`vonsim-keyboard-${size}`}
      // eslint-disable-next-line tailwindcss/no-custom-classname
      theme={clsx(
        "hg-theme-vonsim",
        `hg-size-${size}`,
        `hg-shift-${shift}`,
        symbols && "hg-symbols",
        deadKey === "accent" && "hg-accentDeadKey",
        deadKey === "diaeresis" && "hg-diaeresisDeadKey",
      )}
      layoutName={layout}
      layout={layouts}
      display={display}
      buttonTheme={[
        { class: "hg-accentDeadKeyButton", buttons: accentDeadKeys },
        { class: "hg-diaeresisDeadKeyButton", buttons: diaeresisDeadKeys },
        { class: "hg-digit", buttons: digits },
      ]}
      disableButtonHold
      onKeyPress={handleKey}
    />
  );
}
