import { convertMentions, type Syntax } from "@vonsim/assembler";

import type { Mission } from "./types";

/** Enunciado de la misión en la sintaxis elegida. */
export const missionStatement = (mission: Mission, syntax: Syntax) =>
  (syntax === "nasm" && mission.statementNasm) || mission.statement;

/** Pistas de la misión en la sintaxis elegida: están escritas en MASM. */
export const missionHints = (mission: Mission, syntax: Syntax) =>
  syntax === "masm"
    ? mission.hints
    : mission.hints.map(hint => convertMentions(hint, mission.starter, syntax));
