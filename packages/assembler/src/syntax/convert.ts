import { Scanner } from "../lexer/scanner";
import type { Token } from "../lexer/tokens";
import {
  BYTE_REGISTERS,
  DATA_DIRECTIVES,
  INSTRUCTIONS,
  type Syntax,
  WORD_REGISTERS,
} from "../types";

/** Variables del programa (en mayúsculas) y el tamaño de sus datos. */
type Variables = Map<string, "BYTE" | "WORD">;

const BINARY = ["MOV", "ADD", "ADC", "SUB", "SBB", "CMP", "AND", "OR", "XOR"];
const UNARY = ["INC", "DEC", "NEG", "NOT"];

const includes = (list: readonly string[], value: string | undefined) =>
  value !== undefined && list.includes(value);

/** Posición donde empieza el comentario (el largo de la línea si no tiene). */
function commentStart(line: string): number {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === ";") return i;
  }
  return line.length;
}

/** Tokens de un fragmento de una línea, o null si el alumno la dejó a medio escribir. */
function scan(code: string): Token[] | null {
  try {
    return new Scanner(code).scanTokens().filter(t => t.type !== "EOF" && t.type !== "EOL");
  } catch {
    return null;
  }
}

function findVariables(source: string): Variables {
  const variables: Variables = new Map();
  for (const line of source.split("\n")) {
    const [name, directive] = scan(line.slice(0, commentStart(line))) ?? [];
    if (name?.type !== "IDENTIFIER") continue;
    if (directive?.type === "DB") variables.set(name.lexeme.toUpperCase(), "BYTE");
    if (directive?.type === "DW") variables.set(name.lexeme.toUpperCase(), "WORD");
  }
  return variables;
}

type Edit = { from: number; to: number; insert: string };

function applyEdits(text: string, edits: Edit[]): string {
  let result = text;
  for (const { from, to, insert } of [...edits].sort((a, b) => b.from - a.from || b.to - a.to)) {
    result = result.slice(0, from) + insert + result.slice(to);
  }
  return result;
}

/** `like` en minúsculas → `word` en minúsculas, para respetar cómo escribe el alumno. */
const matchCase = (word: string, like: string) =>
  like === like.toLowerCase() ? word.toLowerCase() : word;

const isVariable = (token: Token, variables: Variables) =>
  token.type === "IDENTIFIER" && variables.has(token.lexeme.toUpperCase());

/** Borra OFFSET y PTR (con el espacio que les sigue): en NASM no van. */
function dropMasmKeywords(code: string, tokens: Token[]): Edit[] {
  return tokens.flatMap((token, i) => {
    if (token.type !== "OFFSET" && token.type !== "PTR") return [];
    const next = tokens[i + 1];
    const to = next ? next.position.start : token.position.end;
    return [{ from: token.position.start, to, insert: "" }];
  });
}

/** Agrega OFFSET delante de cada variable que no lo tenga. */
function addOffsets(tokens: Token[], variables: Variables, like: string): Edit[] {
  return tokens.flatMap((token, i) => {
    if (!isVariable(token, variables) || tokens[i - 1]?.type === "OFFSET") return [];
    const at = token.position.start;
    return [{ from: at, to: at, insert: `${matchCase("OFFSET", like)} ` }];
  });
}

/** `x`, `x + 1`, `x - N`: lo que MASM entiende como un dato de memoria sin corchetes. */
function isPlainAccess(tokens: Token[], variables: Variables): boolean {
  return (
    isVariable(tokens[0], variables) &&
    (tokens.length === 1 || tokens[1].type === "PLUS" || tokens[1].type === "MINUS") &&
    !tokens.slice(1).some(t => isVariable(t, variables))
  );
}

/** Convierte las instrucciones y directivas de un fragmento (sin comentario). */
function convertCode(code: string, variables: Variables, to: Syntax): string {
  const tokens = scan(code);
  if (!tokens) return code;

  const opIndex = tokens.findIndex(
    t => includes(INSTRUCTIONS, t.type) || includes(DATA_DIRECTIVES, t.type),
  );
  if (opIndex === -1) return code;
  const op = tokens[opIndex];
  const rest = tokens.slice(opIndex + 1);

  if (!BINARY.includes(op.type) && !UNARY.includes(op.type)) {
    return applyEdits(
      code,
      to === "nasm" ? dropMasmKeywords(code, rest) : addOffsets(rest, variables, op.lexeme),
    );
  }

  const operands: Token[][] = [[]];
  for (const token of rest) {
    if (token.type === "COMMA") operands.push([]);
    else operands[operands.length - 1].push(token);
  }

  /** Tamaño que impone el registro del otro operando, si hay uno. */
  const registerSize = operands
    .filter(o => o.length === 1)
    .map(o =>
      includes(BYTE_REGISTERS, o[0].type)
        ? ("BYTE" as const)
        : includes(WORD_REGISTERS, o[0].type)
          ? ("WORD" as const)
          : null,
    )
    .find(Boolean);

  const edits = operands.flatMap<Edit>(operand => {
    if (operand.length === 0) return [];
    const from = operand[0].position.start;
    const end = operand[operand.length - 1].position.end;
    const open = operand.findIndex(t => t.type === "LEFT_BRACKET");

    if (to === "nasm") {
      const edits = dropMasmKeywords(code, operand);
      const variable = operand.find(t => isVariable(t, variables));
      if (open !== -1 || !variable || operand.some(t => t.type === "OFFSET")) return edits;
      // NASM no recuerda el tamaño de la variable: se aclara si no lo dice un registro.
      const isWord = variables.get(variable.lexeme.toUpperCase()) === "WORD";
      const size = isWord && !registerSize ? `${matchCase("WORD", op.lexeme)} ` : "";
      return [
        { from, to: from, insert: `${size}[` },
        { from: end, to: end, insert: "]" },
      ];
    }

    if (open === -1) return addOffsets(operand, variables, op.lexeme);

    const close = operand.findIndex(t => t.type === "RIGHT_BRACKET");
    if (close === -1) return [];
    const inner = operand.slice(open + 1, close);
    if (inner.length === 0) return [];
    const written = operand[0].type === "BYTE" || operand[0].type === "WORD" ? operand[0] : null;
    const size = (written?.type as "BYTE" | "WORD" | undefined) ?? registerSize ?? "BYTE";

    if (isPlainAccess(inner, variables) && variables.get(inner[0].lexeme.toUpperCase()) === size) {
      const first = inner[0].position.start;
      const last = inner[inner.length - 1].position.end;
      return [{ from, to: end, insert: code.slice(first, last) }];
    }

    const isRegister = includes([...BYTE_REGISTERS, ...WORD_REGISTERS], inner[0].type);
    // MASM supone 8 bits en [dirección], pero pide el tamaño en INC [BL].
    const needsSize = isRegister ? UNARY.includes(op.type) : size === "WORD";
    const edits = addOffsets(inner, variables, op.lexeme);
    if (written && operand[1].type !== "PTR") {
      const at = written.position.end;
      edits.push({ from: at, to: at, insert: ` ${matchCase("PTR", written.lexeme)}` });
    } else if (!written && needsSize) {
      edits.push({ from, to: from, insert: `${matchCase(`${size} PTR`, op.lexeme)} ` });
    }
    return edits;
  });

  return applyEdits(code, edits);
}

const OPERAND = String.raw`(?:(?:BYTE|WORD)\s+(?:PTR\s+)?)?(?:\[[^\]\n]+\]|(?:OFFSET\s+)?\w+(?:\s*[+-]\s*\w+)?)`;
const SNIPPET = new RegExp(
  String.raw`\b(?:(?:${BINARY.join("|")})\s+${OPERAND}\s*,\s*${OPERAND}|(?:${UNARY.join("|")})\s+${OPERAND})`,
  "gi",
);
/** "INC y DEC": acá la «y» es la conjunción, no una variable. */
const CONJUNCTION = /^\w+\s+[yeoua]$/;

/** Convierte las instrucciones que se mencionan dentro de un texto. */
function convertProse(text: string, variables: Variables, to: Syntax): string {
  const converted = text.replace(SNIPPET, snippet =>
    CONJUNCTION.test(snippet) ? snippet : convertCode(snippet, variables, to),
  );
  if (to === "masm") return converted;
  // "OFFSET TABLA es la dirección…" → "TABLA es la dirección…"
  return converted.replace(/\bOFFSET\s+(\w+)/gi, (match, name: string) =>
    variables.has(name.toUpperCase()) ? name : match,
  );
}

/**
 * Pasa un programa de una sintaxis a la otra. Los dos generan los mismos bytes.
 *
 * Trabaja línea por línea y solo toca los operandos que cambian, así que
 * también sirve para programas incompletos: una línea que no se entiende queda
 * igual. En los comentarios convierte las instrucciones que se mencionan y
 * trata de mantenerlos alineados.
 */
export function convertSyntax(source: string, to: Syntax): string {
  const variables = findVariables(source);
  return source
    .split("\n")
    .map(line => {
      const start = commentStart(line);
      const code = line.slice(0, start);
      const converted = convertCode(code, variables, to);
      const comment = convertProse(line.slice(start), variables, to);
      if (converted === code || !comment) return converted + comment;
      const trimmed = converted.trimEnd();
      return trimmed + " ".repeat(Math.max(1, start - trimmed.length)) + comment;
    })
    .join("\n");
}

/**
 * Convierte las instrucciones mencionadas en un texto de ayuda (una pista, un
 * paso de la guía). `program` es el programa que define las variables.
 */
export function convertMentions(text: string, program: string, to: Syntax): string {
  return convertProse(text, findVariables(program), to);
}
