import { animateIORead, animateIOReadValue, animateIOWrite } from "@/computer/bus/io-transfer";
import {
  activateRegister,
  deactivateRegister,
  turnLineOff,
  turnLineOn,
} from "@/computer/shared/animate";
import type { SimulatorEvent } from "@/computer/shared/types";
import { store } from "@/lib/jotai";

import { COMPAtom, CONTAtom, timerRequestAtom } from "./state";

export async function handleTimerEvent(event: SimulatorEvent<"timer:">): Promise<void> {
  switch (event.type) {
    case "timer:read": {
      await animateIORead("timer");
      return;
    }

    case "timer:read.ok": {
      await animateIOReadValue("timer", event.value);
      return;
    }

    case "timer:write": {
      // Como en la memoria: el valor del MBR viaja hasta el registro destino
      await animateIOWrite("timer", event.register);
      return;
    }

    case "timer:register.update": {
      // Como en la memoria: el valor se ve apenas llega el dato y después se resalta
      switch (event.register) {
        case "CONT": {
          store.set(CONTAtom, event.value);
          break;
        }

        case "COMP": {
          store.set(COMPAtom, event.value);
          break;
        }

        default: {
          const _exhaustiveCheck: never = event.register;
          return _exhaustiveCheck;
        }
      }
      await activateRegister(`timer.${event.register}`);
      await deactivateRegister(`timer.${event.register}`);
      return;
    }

    case "timer:write.ok":
      return;

    case "timer:int.off": {
      store.set(timerRequestAtom, false);
      await turnLineOff("bus.int0");
      return;
    }

    case "timer:int.on": {
      store.set(timerRequestAtom, true);
      await turnLineOn("bus.int0", 10);
      return;
    }

    case "timer:tick" as any: {
      store.set(CONTAtom, (event as any).cont);
      await turnLineOn("bus.int0", 2);
      await turnLineOff("bus.int0");
      return;
    }

    default: {
      const _exhaustiveCheck: never = event as never;
      return _exhaustiveCheck;
    }
  }
}
