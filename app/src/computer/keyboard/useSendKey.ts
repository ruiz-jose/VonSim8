import { charToDecimal } from "@vonsim/common/ascii";
import { useCallback } from "react";

import { useSimulation } from "@/computer/simulation";

/**
 * Entrega una tecla al programa. Si el PIC está conectado, además avisa la
 * pulsación por la línea IRQ1. Devuelve si el programa la estaba esperando.
 */
export function useSendKey() {
  const { status, dispatch, devices } = useSimulation();

  return useCallback(
    (char: string): boolean => {
      if (status.type !== "running" || !devices.keyboard) return false;
      const expected = status.waitingForInput && charToDecimal(char) !== null;
      if (expected) dispatch("keyboard.sendChar", char);
      if (devices.pic) dispatch("f10.press");
      return expected;
    },
    [status, dispatch, devices.keyboard, devices.pic],
  );
}
