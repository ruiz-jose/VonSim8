import type { EditorView } from "@codemirror/view";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { joinSpanish } from "@/computer/simple-view";
import { showDevicesForProgram, useSimulation } from "@/computer/simulation";
import { changeSyntax } from "@/editor/change-syntax";
import { forgetFile } from "@/editor/StatusBar";
import { FIRST_CYCLE_ID, firstCycleViewAtom } from "@/first-cycle/state";
import { lastTopicAtom, programOpened, takeFromPath, tryingAtom } from "@/learning/path/state";
import { placeOfMission } from "@/learning/path/topics";
import { store } from "@/lib/jotai";
import { MOBILE_TAB_EVENT } from "@/lib/mobile-tab";
import { getSyntax, inSyntax } from "@/lib/syntax";
import { toast } from "@/lib/toast";
import {
  activeMissionIdAtom,
  currentCode,
  findMission,
  leaveMissionCode,
  loadMissionCode,
  missionResultAtom,
  programOutsideMission,
} from "@/missions/state";

import { exampleOf, findExample, isOwnWork, rememberShared } from "./content";
import { Dialog } from "./Dialog";
import { decodeShared, type Shared } from "./link";

/** Saca lo compartido de la dirección, para que al recargar no se vuelva a abrir. */
function clearHash() {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

function invalidLink() {
  clearHash();
  toast({
    title: "No se pudo abrir el enlace",
    description: "Puede estar cortado o ser de otra versión. Pedí que te lo manden de nuevo.",
    variant: "error",
    duration: 10_000,
  });
}

function openMission(id: string, syntax: Shared["syntax"]) {
  const mission = findMission(id);
  if (!mission) return invalidLink();
  changeSyntax(syntax);
  const active = findMission(store.get(activeMissionIdAtom));
  if (active?.id !== mission.id) {
    // Lo que había en el editor queda guardado y vuelve al salir de la misión
    loadMissionCode(mission, active?.id ?? null);
    store.set(activeMissionIdAtom, mission.id);
    store.set(missionResultAtom, null);
  }
  store.set(tryingAtom, null);
  store.set(lastTopicAtom, placeOfMission(mission.id)?.topic.id ?? null);
  clearHash();
  if (!takeFromPath()) toast({ title: `Misión abierta: ${mission.title}`, variant: "info" });
}

/** Texto del programa compartido, o null si es un ejemplo que esta versión no tiene. */
function sharedProgram({ type, value, syntax }: Shared): string | null {
  if (type === "program") return value;
  const example = findExample(value);
  return example ? inSyntax(example.contenido, syntax) : null;
}

function openProgram(program: string, syntax: Shared["syntax"]) {
  const example = exampleOf(program, syntax);
  const active = findMission(store.get(activeMissionIdAtom));
  if (active) {
    leaveMissionCode(active.id);
    store.set(activeMissionIdAtom, null);
    store.set(missionResultAtom, null);
  }
  changeSyntax(syntax);
  // Que «Guardar» no pise el archivo que estaba abierto
  forgetFile(program);
  const view = window.codemirror;
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: program } });
  rememberShared(program);
  programOpened(example?.filename ?? null);
  const extras = showDevicesForProgram(program);
  clearHash();
  if (takeFromPath()) return;
  toast({
    title: example ? `Ejemplo abierto: ${example.nombre}` : "Programa compartido abierto",
    description:
      extras.length > 0
        ? `Usa ${joinSpanish(extras)}, así que ya se muestran en la computadora.`
        : undefined,
    variant: "info",
  });
}

/** El editor no está montado si en el celular se ve otra pestaña. */
const editorReady = () =>
  (window.codemirror as unknown as EditorView | null)?.dom.isConnected === true;

/**
 * Abre el programa o la misión que trae la dirección (ver link.ts), al entrar o
 * si cambia con la página abierta. Antes de reemplazar algo escrito por el
 * alumno, pregunta.
 */
export function SharedLinkOpener() {
  const { dispatch } = useSimulation();
  const [pending, setPending] = useState<{ program: string; syntax: Shared["syntax"] } | null>(
    null,
  );

  useEffect(() => {
    let timer: number | undefined;

    const open = (shared: Shared) => {
      if (!editorReady()) {
        timer = window.setTimeout(() => open(shared), 50);
        return;
      }
      if (shared.type === "mission") {
        dispatch("cpu.stop", true);
        openMission(shared.value, shared.syntax);
        return;
      }
      const program = sharedProgram(shared);
      if (program === null) return invalidLink();
      const active = findMission(store.get(activeMissionIdAtom));
      const current = active ? programOutsideMission() : currentCode();
      if (current.trim() !== program.trim() && isOwnWork(current, getSyntax())) {
        setPending({ program, syntax: shared.syntax });
        return;
      }
      dispatch("cpu.stop", true);
      openProgram(program, shared.syntax);
    };

    const check = () => {
      window.clearTimeout(timer);
      setPending(null);
      const shared = decodeShared(window.location.hash);
      if (shared === null) return;
      if (shared === "invalid") return invalidLink();
      if (shared.type === "guide") {
        if (shared.value !== FIRST_CYCLE_ID) return invalidLink();
        clearHash();
        store.set(firstCycleViewAtom, "tour");
        return;
      }
      // Lo compartido se abre directo: la bienvenida no lo tapa
      store.set(firstCycleViewAtom, null);
      window.dispatchEvent(new CustomEvent(MOBILE_TAB_EVENT, { detail: { tab: "editor" } }));
      open(shared);
    };

    timer = window.setTimeout(check);
    window.addEventListener("hashchange", check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", check);
    };
    // `dispatch` es siempre la misma función del simulador
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const keepMine = useCallback(() => {
    takeFromPath();
    clearHash();
    setPending(null);
  }, []);

  if (!pending) return null;

  return (
    <Dialog
      title="Abrir el programa compartido"
      icon="icon-[lucide--file-down]"
      onClose={keepMine}
      testId="shared-link-dialog"
      className="max-w-sm"
    >
      <div className="flex flex-col gap-3 p-4 text-sm">
        <p>Ya tenés un programa escrito. Si abrís el compartido, lo reemplaza en el editor.</p>
        <Button
          variant="primary"
          onClick={() => {
            setPending(null);
            dispatch("cpu.stop", true);
            openProgram(pending.program, pending.syntax);
          }}
        >
          Reemplazar el mío
        </Button>
        <Button variant="outline" onClick={keepMine}>
          Quedarme con el mío
        </Button>
      </div>
    </Dialog>
  );
}
