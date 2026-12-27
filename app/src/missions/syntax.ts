import { convertMentions, type Syntax } from "@vonsim/assembler";

import type { Mission } from "./types";

/** Enunciado de la misión en la sintaxis elegida. */
export const missionStatement = (mission: Mission, syntax: Syntax) =>
  (syntax === "nasm" && mission.statementNasm) || mission.statement;

/** Qué estaba mal en una misión «Encontrá el error», en la sintaxis elegida. */
export const missionBug = (mission: Mission, syntax: Syntax) =>
  mission.bug && syntax !== "masm"
    ? convertMentions(mission.bug, mission.starter, syntax)
    : mission.bug;

/** Explicación que cierra la misión, en la sintaxis elegida. */
export const missionExplanation = (mission: Mission, syntax: Syntax) =>
  mission.explanation && syntax !== "masm"
    ? convertMentions(mission.explanation, mission.starter, syntax)
    : mission.explanation;

/** Pistas de la misión en la sintaxis elegida: están escritas en MASM. */
export const missionHints = (mission: Mission, syntax: Syntax) =>
  syntax === "masm"
    ? mission.hints
    : mission.hints.map(hint => convertMentions(hint, mission.starter, syntax));
