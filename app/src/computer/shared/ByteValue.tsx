import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";

import { useTranslate } from "@/lib/i18n";

/**
 * Un byte visto de todas las formas: sus 8 bits en dos grupos de 4, con el
 * dígito hexadecimal que forma cada grupo, y abajo en decimal y ASCII.
 */
export function ByteValue({ value }: { value: Byte<8> }) {
  const translate = useTranslate();
  const hex = value.toString("hex");
  const bits = value.toString("bin");

  return (
    <div className="space-y-3">
      <div aria-hidden="true" className="flex gap-2">
        <div className="flex flex-col justify-between py-2 text-xs text-stone-400">
          <span className="leading-6">{translate("generics.byte-representation.bin")}</span>
          <span className="leading-7">{translate("generics.byte-representation.hex")}</span>
        </div>
        {[0, 1].map(half => (
          <div key={half} className="flex-1 rounded-lg bg-stone-800 p-1.5 text-center font-mono">
            <div className="grid grid-cols-4 gap-0.5">
              {[...bits.slice(half * 4, half * 4 + 4)].map((bit, index) => (
                <span
                  key={index}
                  className={clsx(
                    "rounded py-0.5 text-base leading-tight",
                    bit === "1"
                      ? "bg-mantis-700 font-bold text-white"
                      : "bg-stone-700/60 text-stone-400",
                  )}
                >
                  {bit}
                </span>
              ))}
            </div>
            {/* Llave: estos 4 bits forman un dígito hexadecimal */}
            <div className="mx-1 mt-1 h-1.5 rounded-b border-x border-b border-stone-500" />
            <div className="mt-0.5 text-2xl font-bold leading-tight text-white">{hex[half]}</div>
          </div>
        ))}
      </div>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {(["uint", "int", "safe-ascii"] as const).map(rep => (
          <div key={rep} className="flex flex-col rounded-lg bg-stone-800 px-1 py-1.5">
            <dt className="text-xs leading-tight text-stone-400">
              {translate(`generics.byte-representation.${rep}`)}
            </dt>
            <dd className="mt-auto pt-0.5 font-mono text-lg font-bold leading-tight text-white">
              {value.toString(rep)}
            </dd>
          </div>
        ))}
      </dl>

      {/* Lo mismo que el dibujo de los bits, para lectores de pantalla */}
      <p className="sr-only">
        {translate("generics.byte-representation.hex")}: {hex}.{" "}
        {translate("generics.byte-representation.bin")}: {bits}.
      </p>
    </div>
  );
}
