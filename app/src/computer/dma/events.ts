import { MemoryAddress } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";

import { selectMemoryChip } from "@/computer/bus/chip-select";
import {
  animateIORead,
  animateIOReadValue,
  animateIOWrite,
  drawBus,
} from "@/computer/bus/io-transfer";
import {
  busMasterAtom,
  chipSelectTargetAtom,
  showReadBusAnimationAtom,
  showWriteBusAnimationAtom,
} from "@/computer/bus/state";
import {
  memoryAccessAtom,
  memoryAddressAnchor,
  memoryAtom,
  operatingAddressAtom,
  writtenAddressesAtom,
} from "@/computer/memory/state";
import {
  activateRegister,
  anim,
  deactivateRegister,
  turnLineOff,
  turnLineOn,
} from "@/computer/shared/animate";
import { tagPathSource, tagPathTarget } from "@/computer/shared/bus-values";
import type { SimulatorEvent } from "@/computer/shared/types";
import { store } from "@/lib/jotai";
import { getSettings } from "@/lib/settings";
import { colors } from "@/lib/tailwind";

import { dmaMasterPaths } from "./layout";
import {
  CONTAtom,
  CTRLAtom,
  DATAAtom,
  DESTAtom,
  dmaAccessAtom,
  dmaPhaseAtom,
  ORIGAtom,
} from "./state";

const registerAtoms = {
  ORIG: ORIGAtom,
  DEST: DESTAtom,
  CONT: CONTAtom,
  CTRL: CTRLAtom,
} as const;

const masterPaths = () => dmaMasterPaths(getSettings().devices.pic);

function markCell(address: number, kind: "read" | "write", phase: "selecting" | "active") {
  if (!getSettings().animations) return;
  store.set(memoryAccessAtom, { address, kind, phase });
}

/** Apaga los buses que usó el DMA (como bus:reset después de un acceso de la CPU). */
async function releaseBuses() {
  store.set(memoryAccessAtom, null);
  store.set(chipSelectTargetAtom, null);
  store.set(showReadBusAnimationAtom, false);
  store.set(showWriteBusAnimationAtom, false);
  await Promise.all([
    anim(
      [
        { key: "bus.address.opacity", to: 0 },
        { key: "bus.data.opacity", to: 0 },
        { key: "bus.rd.opacity", to: 0 },
        { key: "bus.wr.opacity", to: 0 },
      ],
      { duration: 1, easing: "easeInSine" },
    ),
    turnLineOff("bus.mem"),
  ]);
}

/**
 * DMA: la CPU lo programa con OUT/IN como a cualquier módulo de E/S. Cuando
 * está copiando, pide el bus (HOLD), la CPU se lo cede (HLDA) y el DMA maneja
 * el bus: la dirección y RD/WR salen del DMA, y el dato pasa por su registro
 * "Dato" (de la memoria al DMA y del DMA a la memoria).
 */
export async function handleDMAEvent(event: SimulatorEvent<"dma:">): Promise<void> {
  switch (event.type) {
    case "dma:read": {
      await animateIORead("dma");
      return;
    }

    case "dma:read.ok": {
      await animateIOReadValue("dma", event.value);
      return;
    }

    case "dma:write": {
      // Como en los demás módulos: el valor del MBR viaja hasta el registro
      await animateIOWrite("dma", event.register);
      return;
    }

    case "dma:write.ok":
      return;

    case "dma:register.update": {
      store.set(registerAtoms[event.register], event.value);
      if (event.register === "CTRL" && event.value.bit(0)) store.set(dmaPhaseAtom, "idle");
      await activateRegister(`dma.${event.register}`);
      await deactivateRegister(`dma.${event.register}`);
      return;
    }

    case "dma:hold.on": {
      // Al final de la instrucción el DMA pide el bus
      store.set(dmaPhaseAtom, "hold");
      await turnLineOn("bus.hold", 6);
      return;
    }

    case "dma:hlda.on": {
      // La CPU termina la instrucción y le cede el bus: desde acá espera
      await turnLineOn("bus.hlda", 6);
      store.set(busMasterAtom, "dma");
      store.set(dmaPhaseAtom, "bus");
      return;
    }

    case "dma:mem.read": {
      // La dirección (ORIG) y RD salen del DMA hacia la memoria
      const { address } = event;
      const paths = masterPaths();
      store.set(dmaAccessAtom, { kind: "read", address });
      store.set(showReadBusAnimationAtom, true);
      markCell(address, "read", "selecting");
      void activateRegister("dma.ORIG", colors.blue[500]);
      await Promise.all([
        drawBus(
          "address",
          tagPathTarget(
            tagPathSource(paths.address, Byte.fromUnsigned(address, 8)),
            memoryAddressAnchor(address),
          ),
        ),
        drawBus("rd", paths.rd),
        selectMemoryChip(),
      ]);
      markCell(address, "read", "active");
      void deactivateRegister("dma.ORIG");
      return;
    }

    case "dma:mem.read.ok": {
      // El dato vuelve por el bus de datos y queda en el registro "Dato" del DMA
      store.set(operatingAddressAtom, MemoryAddress.from(event.address));
      const paths = masterPaths();
      await drawBus(
        "data",
        tagPathTarget(tagPathSource(paths.dataFromMemory, event.value), "dma.DATA"),
      );
      store.set(DATAAtom, event.value);
      await activateRegister("dma.DATA", colors.mantis[400]);
      await deactivateRegister("dma.DATA");
      await releaseBuses();
      return;
    }

    case "dma:mem.write": {
      // Escritura: la dirección (DEST), el dato y WR salen juntos del DMA
      const { address } = event;
      const paths = masterPaths();
      store.set(dmaAccessAtom, { kind: "write", address });
      store.set(showWriteBusAnimationAtom, true);
      store.set(operatingAddressAtom, MemoryAddress.from(address));
      markCell(address, "write", "selecting");
      void activateRegister("dma.DEST", colors.blue[500]);
      void activateRegister("dma.DATA", colors.mantis[400]);
      await Promise.all([
        drawBus(
          "address",
          tagPathTarget(
            tagPathSource(paths.address, Byte.fromUnsigned(address, 8)),
            memoryAddressAnchor(address),
          ),
        ),
        drawBus(
          "data",
          tagPathTarget(tagPathSource(paths.dataToMemory, event.value), `memory.${address}`),
        ),
        drawBus("wr", paths.wr),
        selectMemoryChip(),
      ]);
      markCell(address, "write", "active");
      void deactivateRegister("dma.DEST");
      void deactivateRegister("dma.DATA");
      return;
    }

    case "dma:mem.write.ok": {
      const address = event.address;
      store.set(memoryAtom, arr => [
        ...arr.slice(0, address),
        event.value,
        ...arr.slice(address + 1),
      ]);
      store.set(writtenAddressesAtom, prev => new Set(prev).add(address));
      setTimeout(() => {
        store.set(writtenAddressesAtom, prev => {
          const next = new Set(prev);
          next.delete(address);
          return next;
        });
      }, 3000);
      await anim(
        { key: "memory.operating-cell.color", to: colors.mantis[400] },
        { duration: 1, easing: "easeOutQuart" },
      );
      await Promise.all([
        anim(
          { key: "memory.operating-cell.color", to: colors.white },
          { duration: 1, easing: "easeOutQuart" },
        ),
        releaseBuses(),
      ]);
      return;
    }

    case "dma:advance": {
      // ORIG + 1, DEST + 1, CONT − 1: los tres cambian juntos
      store.set(ORIGAtom, event.ORIG);
      store.set(DESTAtom, event.DEST);
      store.set(CONTAtom, event.CONT);
      store.set(dmaAccessAtom, null);
      await Promise.all([
        activateRegister("dma.ORIG"),
        activateRegister("dma.DEST"),
        activateRegister("dma.CONT"),
      ]);
      await Promise.all([
        deactivateRegister("dma.ORIG"),
        deactivateRegister("dma.DEST"),
        deactivateRegister("dma.CONT"),
      ]);
      return;
    }

    case "dma:release": {
      // HOLD y HLDA se apagan: la CPU vuelve a manejar el bus
      store.set(busMasterAtom, "cpu");
      // Si ya copió todo, sigue el aviso de fin (dma:done)
      store.set(dmaPhaseAtom, store.get(CONTAtom).isZero() ? "done" : "idle");
      await Promise.all([turnLineOff("bus.hold"), turnLineOff("bus.hlda")]);
      return;
    }

    case "dma:done": {
      store.set(dmaPhaseAtom, "done");
      // Aviso al PIC por IRQ3 (el PIC prende el bit 3 de IRR a continuación)
      if (getSettings().devices.pic) {
        await turnLineOn("bus.int3", 6);
        void turnLineOff("bus.int3");
      }
      return;
    }

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
