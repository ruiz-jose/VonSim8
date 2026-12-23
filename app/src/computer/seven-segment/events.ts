import { activateRegister, deactivateRegister } from "@/computer/shared/animate";
import type { SimulatorEvent } from "@/computer/shared/types";
import {
  animateOutputRead,
  animateOutputReadValue,
  animateOutputWrite,
} from "@/computer/simple-outputs/animate";
import { store } from "@/lib/jotai";

import { sevenSegmentAtom } from "./state";

export async function handleSevenSegmentEvent(
  event: SimulatorEvent<"sevenSegment:">,
): Promise<void> {
  switch (event.type) {
    case "sevenSegment:read": {
      await animateOutputRead("sevenSegment");
      return;
    }

    case "sevenSegment:read.ok": {
      await animateOutputReadValue("sevenSegment", event.value);
      return;
    }

    case "sevenSegment:write": {
      await animateOutputWrite("sevenSegment", "sevenSegment.PORT");
      return;
    }

    case "sevenSegment:update": {
      // Se ve apenas llega el dato: el registro marca el cambio después
      store.set(sevenSegmentAtom, event.value);
      await activateRegister("sevenSegment.PORT");
      await deactivateRegister("sevenSegment.PORT");
      return;
    }

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
