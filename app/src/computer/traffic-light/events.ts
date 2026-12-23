import { activateRegister, deactivateRegister } from "@/computer/shared/animate";
import type { SimulatorEvent } from "@/computer/shared/types";
import {
  animateOutputRead,
  animateOutputReadValue,
  animateOutputWrite,
} from "@/computer/simple-outputs/animate";
import { store } from "@/lib/jotai";

import { trafficLightAtom } from "./state";

export async function handleTrafficLightEvent(
  event: SimulatorEvent<"trafficLight:">,
): Promise<void> {
  switch (event.type) {
    case "trafficLight:read": {
      await animateOutputRead("trafficLight");
      return;
    }

    case "trafficLight:read.ok": {
      await animateOutputReadValue("trafficLight", event.value);
      return;
    }

    case "trafficLight:write": {
      await animateOutputWrite("trafficLight", "trafficLight.PORT");
      return;
    }

    case "trafficLight:update": {
      // Se ve apenas llega el dato: el registro marca el cambio después
      store.set(trafficLightAtom, event.value);
      await activateRegister("trafficLight.PORT");
      await deactivateRegister("trafficLight.PORT");
      return;
    }

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
