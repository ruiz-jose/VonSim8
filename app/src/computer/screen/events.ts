import { activateRegister, deactivateRegister } from "@/computer/shared/animate";
import type { SimulatorEvent } from "@/computer/shared/types";
import {
  animateOutputRead,
  animateOutputReadValue,
  animateOutputWrite,
} from "@/computer/simple-outputs/animate";
import { store } from "@/lib/jotai";

import { screenAtom, screenPortAtom } from "./state";

export async function handleScreenEvent(event: SimulatorEvent<"screen:">): Promise<void> {
  switch (event.type) {
    case "screen:read": {
      await animateOutputRead("screen");
      return;
    }

    case "screen:read.ok": {
      await animateOutputReadValue("screen", event.value);
      return;
    }

    case "screen:write": {
      await animateOutputWrite("screen", "screen.PORT");
      return;
    }

    case "screen:update": {
      // El carácter llega al puerto y, enseguida, pasa a la memoria de video
      store.set(screenPortAtom, event.value);
      await activateRegister("screen.PORT");
      void deactivateRegister("screen.PORT");
      return;
    }

    case "screen:send-char": {
      store.set(screenAtom, event.output);
      return;
    }

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
