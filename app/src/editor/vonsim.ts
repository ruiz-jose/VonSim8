import {
  HighlightStyle,
  LanguageSupport,
  StreamLanguage,
  syntaxHighlighting,
} from "@codemirror/language";
import { linter, lintGutter } from "@codemirror/lint";
import { Tag, tags } from "@lezer/highlight";
import {
  type AssembleResultError,
  type AssembleResultSuccess,
  DATA_DIRECTIVES,
  findMissingBrackets,
  INSTRUCTIONS,
  REGISTERS,
} from "@vonsim/assembler";

import { store } from "@/lib/jotai";
import { getSettings } from "@/lib/settings";
import { assembleProgram, getSyntax } from "@/lib/syntax";

import { syntaxChanged } from "./change-syntax";
import {
  buildBracketWarnings,
  buildDiagnostics,
  errorLineHighlighter,
  type LintableError,
} from "./diagnostics";
import { firstErrorLineAtom, lintErrorsAtom } from "./StatusBar";

/**
 * This is the VonSim language definition.
 * It is used to highlight the code in the editor.
 * Also, it is used to lint the code.
 */

const vonsimTags = {
  character: tags.character,
  comment: tags.comment,
  "data-directive": Tag.define(),
  identifier: tags.variableName,
  instruction: Tag.define(),
  label: tags.labelName,
  number: tags.number,
  operator: tags.operator,
  offset: Tag.define(),
  "ptr-size": Tag.define(),
  punctuation: tags.punctuation,
  register: Tag.define(),
  special: Tag.define(),
  string: tags.string,
  unassigned: Tag.define(),
} as const;

const vonsimLanguage = StreamLanguage.define({
  name: "vonsim",
  token: (stream): keyof typeof vonsimTags | null => {
    if (stream.eatSpace()) return null;

    if (stream.match(/[01]+b\b/i)) return "number";
    if (stream.match(/\d[a-f\d]*h\b/i)) return "number";
    if (stream.match(/\d+\b/)) return "number";

    if (stream.match(/'[^'\n]'/)) {
      return "character";
    }

    if (stream.eat('"')) {
      stream.eatWhile(/[^"\n]/);
      stream.eat('"');
      return "string";
    }

    if (stream.eat(/[*+-]/)) {
      return "operator";
    }

    if (stream.eat(/[(),[\]]/)) {
      return "punctuation";
    }

    if (stream.eat("?")) {
      return "unassigned";
    }

    if (stream.eat(";")) {
      stream.skipToEnd();
      return "comment";
    }

    if (stream.eat(/[a-z_.]/i)) {
      stream.eatWhile(/\w/);
      const word = stream.current().toUpperCase();
      if (word === "ORG" || word === "END" || word === ".DATA" || word === ".CODE")
        return "special";
      if (word === "OFFSET") return "offset";
      if (word === "BYTE" || word === "WORD" || word === "PTR") return "ptr-size";
      if ((DATA_DIRECTIVES as readonly string[]).includes(word)) return "data-directive";
      if ((INSTRUCTIONS as readonly string[]).includes(word)) return "instruction";
      if ((REGISTERS as readonly string[]).includes(word)) return "register";

      if (stream.eat(":")) return "label";
      return "identifier";
    }

    stream.next();
    return null;
  },
  languageData: {
    commentTokens: { line: ";" },
    closeBrackets: { brackets: ["(", "[", '"'] },
  },
  tokenTable: vonsimTags,
});

const vonsimHighlighter = syntaxHighlighting(
  HighlightStyle.define([
    { tag: vonsimTags.character, class: "text-orange-300" },
    { tag: vonsimTags.comment, class: "text-stone-500 italic" },
    { tag: vonsimTags["data-directive"], class: "text-rose-400/80" },
    // { tag: vonsimTags.identifier, class: "" },
    { tag: vonsimTags.instruction, class: "text-mantis-400" },
    // { tag: vonsimTags.label, class: "" },
    { tag: vonsimTags.number, class: "text-cyan-300/60" },
    { tag: vonsimTags.operator, class: "text-rose-300" },
    { tag: vonsimTags.offset, class: "text-rose-400/80 italic" },
    { tag: vonsimTags["ptr-size"], class: "text-rose-400/80 italic" },
    { tag: vonsimTags.punctuation, class: "text-stone-600" },
    { tag: vonsimTags.register, class: "text-emerald-400/80" },
    { tag: vonsimTags.special, class: "text-yellow-300/80" },
    { tag: vonsimTags.string, class: "text-orange-300" },
    { tag: vonsimTags.unassigned, class: "text-rose-400/80" },
  ]),
);

const vonsimLinter = linter(
  view => {
    const source = view.state.doc.toString();
    const result = assembleProgram(source);

    if (result.success) {
      store.set(lintErrorsAtom, 0);
      store.set(firstErrorLineAtom, 0);
      if (getSyntax() !== "nasm") return [];
      const { instructions, data } = result as AssembleResultSuccess;
      const missing = findMissingBrackets(instructions, data);
      return buildBracketWarnings(missing, source, getSettings().language);
    }

    // Type assertion since we know result is AssembleResultError after the success check
    const errorResult = result as AssembleResultError;
    const lang = getSettings().language;
    const errors = buildDiagnostics(errorResult.errors as LintableError[], source, lang);
    store.set(lintErrorsAtom, errors.length);
    store.set(firstErrorLineAtom, errors[0]?.line ?? 0);
    return errors;
  },
  {
    delay: 200, // gotta go fast
    needsRefresh: update =>
      update.transactions.some(tr => tr.effects.some(effect => effect.is(syntaxChanged))),
  },
);

export function VonSim() {
  return new LanguageSupport(vonsimLanguage, [
    vonsimHighlighter,
    vonsimLinter,
    lintGutter(),
    errorLineHighlighter,
  ]);
}
