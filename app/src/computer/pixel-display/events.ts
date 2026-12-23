import { activateRegister, deactivateRegister } from "@/computer/shared/animate";
import type { SimulatorEvent } from "@/computer/shared/types";
import {
  animateOutputRead,
  animateOutputReadValue,
  animateOutputWrite,
} from "@/computer/simple-outputs/animate";
import { store } from "@/lib/jotai";

import { pixelColorAtom, type PixelRow, pixelRowAtoms, pixelRowColorAtoms } from "./state";

export async function handlePixelDisplayEvent(
  event: SimulatorEvent<"pixelDisplay:">,
): Promise<void> {
  switch (event.type) {
    case "pixelDisplay:read": {
      await animateOutputRead("pixelDisplay");
      return;
    }

    case "pixelDisplay:read.ok": {
      await animateOutputReadValue("pixelDisplay", event.value);
      return;
    }

    case "pixelDisplay:write": {
      await animateOutputWrite("pixelDisplay", `pixelDisplay.${event.register}`);
      return;
    }

    case "pixelDisplay:update": {
      // Se ve apenas llega el dato: el registro marca el cambio después
      if (event.register === "COLOR") {
        store.set(pixelColorAtom, event.value);
      } else {
        const row = Number(event.register.slice(3)) as PixelRow;
        store.set(pixelRowAtoms[row], event.value);
        store.set(pixelRowColorAtoms[row], store.get(pixelColorAtom));
      }
      await activateRegister(`pixelDisplay.${event.register}`);
      await deactivateRegister(`pixelDisplay.${event.register}`);
      return;
    }

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
