import clsx from "clsx";
import { useAtom, useSetAtom } from "jotai";
import { useCallback, useEffect, useState } from "react";

import { useSyntax } from "@/lib/settings";
import { inSyntax } from "@/lib/syntax";
import { ShareDialog } from "@/share/ShareButton";
import { traceProgressAtom } from "@/trace/progress";
import { TraceDialog } from "@/trace/TraceDialog";

import { checkMission, describeData } from "./check";
import { findLevel, type LevelInfo, newlyEarnedLevel } from "./levels";
import { missions } from "./missions";
import { PixelPicture } from "./PixelPicture";
import {
  activeMissionIdAtom,
  completedMissionsAtom,
  currentCode,
  findMission,
  leaveMissionCode,
  loadMissionCode,
  missionResultAtom,
  restartMissionCode,
  saveMissionCode,
} from "./state";
import { missionBug, missionExplanation, missionHints, missionStatement } from "./syntax";
import type { MissionResult } from "./types";

/**
 * Con el teclado del celular abierto queda poco alto: el resultado y las pistas
 * se esconden para ver el código que se corrige, y vuelven al cerrarlo.
 */
const hiddenWhileTyping = "group-data-[typing=true]/app:hidden";

/**
 * Tarjeta de la misión abierta, arriba del editor: enunciado, botón Verificar
 * y el resultado (✔ o ✘ con una pista).
 */
export function MissionCard() {
  const [activeId, setActiveId] = useAtom(activeMissionIdAtom);
  const [result, setResult] = useAtom(missionResultAtom);
  const [completed, setCompleted] = useAtom(completedMissionsAtom);
  const [hintsShown, setHintsShown] = useState(0);
  /** Insignia ganada con la última verificación (para festejarla). */
  const [badge, setBadge] = useState<LevelInfo | null>(null);
  /** Dibujo terminado que se está compartiendo. */
  const [sharing, setSharing] = useState<string | null>(null);
  const closeShare = useCallback(() => setSharing(null), []);
  /** Tabla de seguimiento abierta (en las misiones que se cumplen completándola). */
  const [tracing, setTracing] = useState(false);
  const closeTrace = useCallback(() => setTracing(false), []);
  const setTraceProgress = useSetAtom(traceProgressAtom);
  const syntax = useSyntax();
  const mission = findMission(activeId);

  useEffect(() => {
    setHintsShown(0);
    setBadge(null);
  }, [activeId]);

  if (!mission) return null;

  const showOutcome = (outcome: MissionResult) => {
    setResult(outcome);
    setBadge(outcome.ok ? newlyEarnedLevel(completed, mission.id) : null);
    if (outcome.ok) {
      setCompleted(prev => (prev.includes(mission.id) ? prev : [...prev, mission.id]));
    } else {
      // Al fallar, se muestra al menos la primera pista.
      setHintsShown(n => Math.max(n, 1));
    }
  };

  const verify = () => {
    saveMissionCode(mission.id);
    showOutcome(checkMission(mission, currentCode(), syntax));
  };

  const leave = () => {
    leaveMissionCode(mission.id);
    setActiveId(null);
    setResult(null);
  };

  const restart = () => {
    if (!confirm("¿Volver a empezar la misión? Se borra lo que escribiste.")) return;
    restartMissionCode(mission);
    if (mission.trace) setTraceProgress(null);
    setResult(null);
  };

  const next = missions[missions.findIndex(m => m.id === mission.id) + 1] ?? null;
  const goNext = () => {
    if (!next) return;
    loadMissionCode(next, mission.id);
    setActiveId(next.id);
    setResult(null);
  };

  const hints = missionHints(mission, syntax).slice(0, hintsShown);
  const level = findLevel(mission.level);
  const bug = missionBug(mission, syntax);
  const explanation = missionExplanation(mission, syntax);
  const goal = mission.expected(mission.cases[0]);
  // Si falló con otros datos, la figura es la de esos datos
  const picture = result?.drawing?.expected ?? goal.pixels;

  return (
    <section
      aria-label={`Misión: ${mission.title}`}
      data-testid="mission-card"
      className="border-b border-sky-500/30 bg-sky-950/40 px-3 py-2 text-sm"
    >
      <div className="flex items-start gap-2">
        <span
          className={clsx(
            "mt-0.5 size-4 shrink-0",
            bug ? "icon-[lucide--bug] text-orange-400" : "icon-[lucide--target] text-sky-400",
          )}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold text-sky-100">
              {bug ? "Encontrá el error" : "Misión"}: {mission.title}
            </span>
            {/* En «Encontrá el error» el título ya dice el nivel */}
            {!bug && (
              <span
                className={clsx(
                  "flex items-center gap-1 text-[11px] uppercase tracking-wider",
                  level.colors.text,
                )}
              >
                <span className={clsx(level.icon, "size-3")} />
                {level.title}
              </span>
            )}
          </div>
          <p className="text-stone-200">{missionStatement(mission, syntax)}</p>
        </div>
        {picture && <PixelPicture pixels={picture} label="Objetivo" />}
        <button
          type="button"
          onClick={restart}
          className="rounded p-1 text-stone-400 hover:bg-stone-800 hover:text-white"
          title="Volver a empezar"
          aria-label="Volver a empezar la misión"
        >
          <span className="icon-[lucide--rotate-ccw] size-4" />
        </button>
        <button
          type="button"
          onClick={leave}
          className="rounded p-1 text-stone-400 hover:bg-stone-800 hover:text-white"
          title="Salir de la misión (vuelve tu programa anterior)"
          aria-label="Salir de la misión"
        >
          <span className="icon-[lucide--x] size-4" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={mission.trace ? () => setTracing(true) : verify}
          data-testid="mission-verify"
          className="flex items-center gap-1.5 rounded-lg bg-mantis-600 px-3 py-1 font-medium text-white hover:bg-mantis-500 focus:outline-none focus:ring-2 focus:ring-mantis-300"
        >
          <span
            className={clsx(
              "size-4",
              mission.trace ? "icon-[lucide--table-2]" : "icon-[lucide--check-check]",
            )}
          />
          {mission.trace ? "Completar la tabla" : "Verificar"}
        </button>
        {result?.ok && goal.freeDrawing && (
          <button
            type="button"
            onClick={() => setSharing(currentCode())}
            data-testid="mission-share-drawing"
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-1 font-medium text-rose-300 hover:bg-rose-500/15"
          >
            <span className="icon-[lucide--qr-code] size-4" />
            Compartir mi dibujo
          </button>
        )}
        {result?.ok && next && (
          <button
            type="button"
            onClick={goNext}
            className="flex items-center gap-1 rounded-lg border border-sky-500/40 px-3 py-1 font-medium text-sky-200 hover:bg-sky-500/15"
          >
            Siguiente misión: {next.title}
            <span className="icon-[lucide--arrow-right] size-4" />
          </button>
        )}
        {!result?.ok && hintsShown < mission.hints.length && (
          <button
            type="button"
            onClick={() => setHintsShown(n => n + 1)}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-amber-300 hover:bg-amber-500/10"
          >
            <span className="icon-[lucide--lightbulb] size-4" />
            {hintsShown === 0 ? "Pista" : "Otra pista"}
          </button>
        )}
      </div>

      {result && (
        <div
          role="status"
          data-testid="mission-result"
          className={clsx(
            "mt-2 rounded-lg border px-3 py-2",
            hiddenWhileTyping,
            result.ok
              ? "border-mantis-500/40 bg-mantis-500/15 text-mantis-100"
              : "border-red-500/40 bg-red-500/10 text-red-100",
          )}
        >
          {result.ok ? (
            <>
              <p>
                <span className="mr-1 font-bold text-mantis-300">✔ ¡Misión cumplida!</span>
                {result.total > 1 &&
                  `Probé tu programa con ${result.total} juegos de datos distintos y en todos dio bien.`}
                {explanation && ` ${explanation}`}
              </p>
              {bug && (
                <p data-testid="mission-bug" className="mt-1">
                  <strong className="text-mantis-300">Qué estaba mal:</strong> {bug}
                </p>
              )}
              {badge && (
                <p
                  data-testid="mission-badge"
                  className="mt-2 flex items-center gap-2 font-medium text-stone-100"
                >
                  <span
                    className={clsx(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border-2",
                      badge.colors.earned,
                    )}
                  >
                    <span className={clsx(badge.icon, "size-4", badge.colors.text)} />
                  </span>
                  <span>
                    ¡Ganaste la insignia <strong>{badge.badge}</strong>! Completaste el nivel{" "}
                    {badge.title}.
                  </span>
                </p>
              )}
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <p className="min-w-0 flex-1">
                  <span className="mr-1 font-bold text-red-300">✘ Todavía no.</span>
                  {result.message}
                </p>
                {result.drawing && <PixelPicture pixels={result.drawing.got} label="Tu dibujo" />}
              </div>
              {/* Con un solo caso, los datos son los que ya están en el código */}
              {result.data && result.total > 1 && (
                <p className="mt-1 text-xs text-stone-300">
                  Probé con{" "}
                  <span className="font-mono">{describeData(result.data, mission.textInputs)}</span>
                  {result.passed > 0 &&
                    ` (con ${result.passed === 1 ? "el primer juego de datos" : `los primeros ${result.passed}`} sí funcionó)`}
                  {bug
                    ? ". Ejecutalo paso a paso con esos valores para encontrar el error."
                    : ". Cargá esos valores en el código y corré el programa para ver qué pasa."}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {hints.length > 0 && !result?.ok && (
        <ul className={clsx("mt-2 space-y-1", hiddenWhileTyping)}>
          {hints.map(hint => (
            <li key={hint} className="flex gap-1.5 text-amber-100">
              <span className="icon-[lucide--lightbulb] mt-0.5 size-4 shrink-0 text-amber-400" />
              <span>
                <strong className="text-amber-300">Pista:</strong> {hint}
              </span>
            </li>
          ))}
        </ul>
      )}

      {tracing && (
        <TraceDialog
          source={inSyntax(mission.starter, syntax)}
          syntax={syntax}
          hideSteps={mission.trace === "sin-pasos"}
          onClose={closeTrace}
          onComplete={({ revealed }) => {
            if (revealed === 0) showOutcome({ ok: true, passed: 1, total: 1 });
          }}
          revealedNote="Para cumplir la misión, completala sin usar «Ver la respuesta»."
        />
      )}
      {sharing !== null && <ShareDialog program={sharing} initial="program" onClose={closeShare} />}
    </section>
  );
}
