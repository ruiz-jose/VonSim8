import type { FlagName } from "./alu";
import type { LineExplanation } from "./explain";
import type { Cell } from "./values";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  ...children: (Node | string | null)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children) if (child !== null) node.append(child);
  return node;
}

/** Texto con fragmentos `entre comillas invertidas` mostrados como código. */
function rich(text: string): Node[] {
  return text
    .split("`")
    .map((part, i) => (i % 2 === 1 ? el("code", undefined, part) : document.createTextNode(part)));
}

function cells(list: Cell[]) {
  const box = el("dl", "cm-explain-cells");
  for (const cell of list) {
    box.append(
      el(
        "div",
        cell.changed ? "cm-explain-cell cm-explain-cell-changed" : "cm-explain-cell",
        el("dt", undefined, cell.name),
        el("dd", undefined, cell.value),
      ),
    );
  }
  return box;
}

const FLAG_ORDER: FlagName[] = ["Z", "C", "S", "O", "I"];

function exampleSection(info: LineExplanation) {
  const ex = info.example;
  if (!ex) return null;
  const hasTable = ex.before.length > 0 || ex.after.length > 0;
  const flags = FLAG_ORDER.filter(f => ex.flags?.[f] !== undefined);
  if (!hasTable && !flags.length && !ex.cases?.length && !ex.note) return null;

  const section = el(
    "section",
    "cm-explain-example",
    el("h4", undefined, "Ejemplo con esta línea"),
  );
  if (hasTable) {
    const onlyAfter = ex.before.length === 0;
    section.append(
      el(
        "div",
        onlyAfter ? "cm-explain-table cm-explain-table-single" : "cm-explain-table",
        onlyAfter
          ? null
          : el("div", undefined, el("span", "cm-explain-label", "Antes"), cells(ex.before)),
        onlyAfter ? null : el("span", "cm-explain-arrow", "→"),
        ex.after.length
          ? el(
              "div",
              undefined,
              el("span", "cm-explain-label", onlyAfter ? "En memoria" : "Después"),
              cells(ex.after),
            )
          : null,
      ),
    );
  }
  if (flags.length) {
    const row = el("div", "cm-explain-flags", el("span", "cm-explain-label", "Flags después"));
    for (const f of flags)
      row.append(
        el(
          "span",
          ex.flags![f] ? "cm-explain-flag cm-explain-flag-on" : "cm-explain-flag",
          `${f} = ${ex.flags![f]}`,
        ),
      );
    section.append(row);
  }
  if (ex.cases?.length)
    section.append(el("ul", "cm-explain-cases", ...ex.cases.map(c => el("li", undefined, c))));
  if (ex.note) section.append(el("p", "cm-explain-note", ex.note));
  return section;
}

export function renderExplanation(info: LineExplanation): HTMLElement {
  const { entry } = info;
  const root = el("div", `cm-explain cm-explain-${entry.kind}`);
  root.setAttribute("role", "tooltip");
  root.setAttribute("aria-label", `${info.op}: ${entry.title}`);

  const parts = [
    el(
      "header",
      "cm-explain-header",
      el("span", "cm-explain-op", info.op),
      el(
        "div",
        undefined,
        el("strong", "cm-explain-title", entry.title),
        el("span", "cm-explain-syntax", `${info.op} ${entry.syntax}`),
      ),
    ),
    el("p", "cm-explain-what", ...rich(info.what)),
    el(
      "div",
      "cm-explain-row",
      el("span", "cm-explain-label", "Cambia"),
      el("span", "cm-explain-chips", ...info.changes.map(c => el("span", "cm-explain-chip", c))),
    ),
    el(
      "div",
      "cm-explain-row",
      el("span", "cm-explain-label", "Flags"),
      el("span", undefined, entry.flags),
    ),
    exampleSection(info),
    entry.tip ? el("p", "cm-explain-tip", entry.tip) : null,
  ];
  for (const part of parts) if (part) root.append(part);
  return root;
}
