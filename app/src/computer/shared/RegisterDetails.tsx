import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";

import { ByteValue } from "./ByteValue";
import { registerInfo } from "./register-info";
import type { RegisterKey } from "./springs";

/**
 * Contenido de la ventana que se abre al hacer clic en un registro, con el
 * mismo formato que la de una celda de memoria (memory/CellDetails.tsx).
 */
export function RegisterDetails({
  name,
  registerKey,
  value,
  port,
  headerClassName = "border-stone-700 bg-stone-800/60",
}: {
  name: string;
  registerKey: RegisterKey;
  value: Byte<8>;
  /** Dirección del puerto, si es un registro de E/S. */
  port?: string;
  /** Fondo y borde del encabezado. */
  headerClassName?: string;
}) {
  const info = registerInfo[registerKey];
  return (
    <>
      <header className={clsx("border-b px-4 py-2.5", headerClassName)}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-white">Registro {name}</h3>
          {port && (
            <span className="rounded bg-mantis-700 px-2 py-0.5 text-xs font-bold text-white">
              Puerto {port}
            </span>
          )}
        </div>
        {info && <p className="text-xs text-stone-300">{info.fullName}</p>}
      </header>
      <div className="space-y-3 px-4 py-3">
        {info && (
          <div className="text-sm text-stone-300">
            <p>{info.role}</p>
            {info.pointsTo && (
              <p className="mt-1">
                Ahora apunta a la celda{" "}
                <b className="font-mono text-white">{value.toString("hex")}h</b>.
              </p>
            )}
          </div>
        )}
        <ByteValue value={value} />
      </div>
    </>
  );
}
