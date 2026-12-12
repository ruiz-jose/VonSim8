import { animateIORead, animateIOReadValue, animateIOWrite } from "@/computer/bus/io-transfer";
import { activateRegister, deactivateRegister } from "@/computer/shared/animate";
import type { SimulatorEvent } from "@/computer/shared/types";
import { store } from "@/lib/jotai";

import { CAAtom, CBAtom, PAAtom, PBAtom } from "./state";

export async function handlePIOEvent(event: SimulatorEvent<"pio:">): Promise<void> {
  switch (event.type) {
    case "pio:read": {
      await animateIORead("pio");
      return;
    }

    case "pio:read.ok": {
      await animateIOReadValue("pio", event.value);
      return;
    }

    case "pio:write": {
      // Como en la memoria: el valor del MBR viaja hasta el registro destino
      await animateIOWrite("pio", event.register);
      return;
    }

    case "pio:register.update": {
      // Como en la memoria: el valor se ve apenas llega el dato y después se resalta
      switch (event.register) {
        case "PA": {
          store.set(PAAtom, event.value);
          break;
        }

        case "PB": {
          store.set(PBAtom, event.value);
          break;
        }

        case "CA": {
          store.set(CAAtom, event.value);
          break;
        }

        case "CB": {
          store.set(CBAtom, event.value);
          break;
        }

        default: {
          const _exhaustiveCheck: never = event.register;
          return _exhaustiveCheck;
        }
      }
      await activateRegister(`pio.${event.register}`);
      await deactivateRegister(`pio.${event.register}`);
      return;
    }

    case "pio:write.ok":
      return;

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
