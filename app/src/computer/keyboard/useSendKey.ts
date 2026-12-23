import { charToDecimal } from "@vonsim/common/ascii";
import { useCallback } from "react";

import { useSimulation } from "@/computer/simulation";

/**
 * Entrega una tecla al programa. Con el PIC conectado se puede apretar en
 * cualquier momento: queda en el puerto del teclado y se avisa por la línea IRQ1. Devuelve si el programa la estaba esperando.
 */
export function useSendKey() {
  const { status, dispatch, devices } = useSimulation();

  return useCallback(
    (char: string): boolean => {
      if (status.type !== "running" || !devices.keyboard) return false;
      const valid = charToDecimal(char) !== null;
      const expected = status.waitingForInput && valid;
      if (expected || (devices.pic && valid)) dispatch("keyboard.sendChar", char);
      if (devices.pic) dispatch("f10.press");
      return expected;
    },
    [status, dispatch, devices.keyboard, devices.pic],
  );
}
