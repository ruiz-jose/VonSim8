import type { Byte } from "@vonsim/common/byte";

import { animateIORead, animateIOReadValue, animateIOWrite } from "@/computer/bus/io-transfer";
import {
  activateRegister,
  anim,
  deactivateRegister,
  populateDataBus,
  turnLineOff,
  turnLineOn,
} from "@/computer/shared/animate";
import { tagPathSource, tagPathTarget } from "@/computer/shared/bus-values";
import type { SimulatorEvent } from "@/computer/shared/types";
import { store } from "@/lib/jotai";
import { getSettings } from "@/lib/settings";

import { IMRAtom, IRRAtom, ISRAtom, linesAtoms } from "./state";

export async function handlePICEvent(event: SimulatorEvent<"pic:">): Promise<void> {
  switch (event.type) {
    case "pic:read": {
      await animateIORead("pic");
      return;
    }

    case "pic:read.ok": {
      await animateIOReadValue("pic", event.value);
      return;
    }

    case "pic:write": {
      // Como en la memoria: el valor del MBR viaja hasta el registro destino
      await animateIOWrite("pic", event.register);
      return;
    }

    case "pic:register.update": {
      // Como en la memoria: el valor se ve apenas llega el dato y después se resalta
      switch (event.register) {
        case "IMR": {
          store.set(IMRAtom, event.value);
          break;
        }

        case "IRR": {
          store.set(IRRAtom, event.value);
          break;
        }

        case "ISR": {
          store.set(ISRAtom, event.value);
          break;
        }

        case "IRQ0":
        case "IRQ1":
        case "IRQ2":
        case "IRQ3":
        case "IRQ4":
        case "IRQ5":
        case "IRQ6":
        case "IRQ7": {
          const n = Number(event.register.slice(3));
          store.set(linesAtoms[n], event.value);
          break;
        }

        default: {
          const _exhaustiveCheck: never = event;
          return _exhaustiveCheck;
        }
      }
      await activateRegister(`pic.${event.register}`);
      await deactivateRegister(`pic.${event.register}`);
      return;
    }

    case "pic:write.ok":
      return;

    case "pic:intr.off": {
      await turnLineOff("bus.intr");
      return;
    }

    case "pic:intr.on": {
      await turnLineOn("bus.intr", 10);
      return;
    }

    case "pic:int.send": {
      // El ID viaja del PIC al MBR por el bus de datos, con su valor a la vista
      await drawDataPathFromPIC(event.number);
      await populateDataBus(event.number);
      return;
    }

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}

/**
 * Recorrido del bus de datos desde el PIC hasta el MBR (el mismo trazado que
 * la línea de datos del PIC en DataLines.tsx, y la entrada al MBR por abajo
 * como en las lecturas del PIO).
 */
const PIC_TO_MBR_PATH = "M 450 790 L 765 790 L 765 249 L 645 249 L 645 285 L 615 285 L 615 274";

async function drawDataPathFromPIC(value: Byte<8>) {
  const settings = getSettings();
  if (!settings.animations) return;
  const path = tagPathTarget(tagPathSource(PIC_TO_MBR_PATH, value), "cpu.MBR");
  const eu = 1000 / settings.simulationSpeed;
  await anim(
    [
      { key: "bus.data.path", from: path },
      { key: "bus.data.opacity", from: 1 },
      { key: "bus.data.strokeDashoffset", from: 1, to: 0 },
    ],
    { duration: 4 * eu, easing: "easeInOutSine", forceMs: true },
  );
  await anim({ key: "bus.data.opacity", to: 0 }, { duration: 1, easing: "easeInSine" });
}
