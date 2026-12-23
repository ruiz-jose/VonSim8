import type { SimulatorEvent } from "@/computer/shared/types";
import {
  animateOutputRead,
  animateOutputReadValue,
  animateOutputWrite,
} from "@/computer/simple-outputs/animate";
import { replayKeyboardInput, simulationAtom } from "@/computer/simulation";
import { store } from "@/lib/jotai";
import { isReplaying } from "@/lib/replay-mode";

export async function handleKeyboardEvent(event: SimulatorEvent<"keyboard:">): Promise<void> {
  switch (event.type) {
    case "keyboard:listen-key": {
      // El popup con el teclado (KeyboardPopup) se abre al ver waitingForInput

      // Al rehacer la ejecución para retroceder, se usa la tecla que ya se había ingresado
      if (isReplaying()) {
        replayKeyboardInput();
        return;
      }

      // Set state.waitingForInput = true
      store.set(simulationAtom, prev => {
        if (prev.type !== "running" || prev.waitingForInput) return prev;
        return { ...prev, waitingForInput: true };
      });

      // Wait until state.waitingForInput = false
      await new Promise<void>(resolve => {
        store.sub(simulationAtom, () => {
          const status = store.get(simulationAtom);
          if (status.type !== "running" || !status.waitingForInput) {
            resolve();
          }
        });
      });
      return;
    }

    case "keyboard:read": {
      await animateOutputRead("keyboard");
      return;
    }

    case "keyboard:read.ok": {
      await animateOutputReadValue("keyboard", event.value);
      return;
    }

    // El teclado es solo de entrada: el dato llega, pero el puerto no cambia
    case "keyboard:write": {
      await animateOutputWrite("keyboard", null);
      return;
    }

    case "keyboard:write.ok":
      return;

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
