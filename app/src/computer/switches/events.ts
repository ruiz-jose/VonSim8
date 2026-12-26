import { turnLineOff, turnLineOn } from "@/computer/shared/animate";
import type { SimulatorEvent } from "@/computer/shared/types";
import { store } from "@/lib/jotai";

import { lastToggledAtom, switchesAtom } from "./state";

export async function handleSwitchesEvent(event: SimulatorEvent<"switches:">): Promise<void> {
  switch (event.type) {
    case "switches:toggle": {
      const on = !store.get(switchesAtom).bit(event.index);
      store.set(switchesAtom, switches => switches.withBit(event.index, on));
      store.set(lastToggledAtom, { index: event.index, on });
      await turnLineOn("bus.switches->pio", 2);
      await turnLineOff("bus.switches->pio");
      return;
    }

    default: {
      const _exhaustiveCheck: never = event as never;
      return _exhaustiveCheck;
    }
  }
}
