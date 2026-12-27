import { hex } from "@/trace/progress";

import { rows, stateAfter } from "./program";

/** Partes de la CPU, en el orden en que se presentan. */
export type Part = "IP" | "MAR" | "MBR" | "IR" | "AL" | "ALU";

export type QuestionData = {
  text: string;
  /** Con `hint` cuando no es la correcta: por qué no, sin decir cuál es. */
  options: { text: string; hint?: string }[];
};

export type Screen = {
  /** Etapa, desde 0 (ver STAGES). */
  stage: number;
  title: string;
  body: React.ReactNode;
  view: "loop" | "diagram" | "compare" | "table" | "end";
  /** Pasos del ciclo ya hechos en esta pantalla. */
  done?: number;
  /** Instrucciones del programa que ya se ven en la memoria. */
  program?: number;
  parts?: Part[];
  /** Al responder bien, `after` reemplaza al texto y, en el diagrama, se hace el paso. */
  question?: QuestionData;
  after?: React.ReactNode;
};

export const STAGES = ["La idea", "La búsqueda", "La ejecución", "La repetición", "Te toca a vos"];

const h = (value: number) => <b className="font-mono text-stone-50">{hex(value)}h</b>;
const Term = ({ children }: { children: React.ReactNode }) => (
  <b className="text-stone-50">{children}</b>
);
const Code = ({ children }: { children: string }) => (
  <b className="whitespace-nowrap font-mono text-mantis-300">{children}</b>
);

/** Byte que hay en una dirección. */
const byteAt = (address: number) => stateAfter(0).memory[address];
const [mov, add, sub] = rows;
const FETCH_PARTS: Part[] = ["IP", "MAR", "MBR", "IR"];
const ALL_PARTS: Part[] = [...FETCH_PARTS, "AL", "ALU"];

export const SCREENS: Screen[] = [
  // 1. La idea
  {
    stage: 0,
    view: "loop",
    title: "La CPU repite siempre lo mismo",
    body: (
      <>
        <Term>Busca</Term> una instrucción en la memoria y la <Term>ejecuta</Term>. Después busca la
        siguiente. Eso es el <Term>ciclo de instrucción</Term>.
      </>
    ),
  },
  {
    stage: 0,
    view: "diagram",
    done: 0,
    program: 1,
    parts: [],
    title: "Un programa de una sola instrucción",
    body: (
      <>
        <Code>MOV AL, 5</Code> guarda un 5 en AL, un lugar dentro de la CPU. En la memoria ocupa dos
        celdas: {h(byteAt(mov.address))} es el código de la instrucción y {h(byteAt(1))} es el dato.
      </>
    ),
  },
  // 2. La búsqueda
  {
    stage: 1,
    view: "diagram",
    done: 0,
    program: 1,
    parts: ["IP"],
    title: "IP dice dónde está la próxima instrucción",
    body: <>IP es un registro: guarda un número dentro de la CPU. Vale {h(0)}, la primera celda.</>,
  },
  {
    stage: 1,
    view: "diagram",
    done: 1,
    program: 1,
    parts: ["IP", "MAR"],
    title: "MAR dice qué celda quiere usar la CPU",
    body: <>La dirección que está en IP se copia en MAR. La memoria ya sabe qué celda leer.</>,
  },
  {
    stage: 1,
    view: "diagram",
    done: 2,
    program: 1,
    parts: ["IP", "MAR", "MBR"],
    title: "MBR recibe lo que se lee de la memoria",
    body: (
      <>
        Llega {h(byteAt(0))}, lo que había en la celda {h(0)}. Y a IP se le suma 1: ya apunta a la
        celda que sigue.
      </>
    ),
  },
  {
    stage: 1,
    view: "diagram",
    done: 3,
    program: 1,
    parts: FETCH_PARTS,
    title: "IR guarda la instrucción que se va a ejecutar",
    body: (
      <>
        El código pasa de MBR a IR y la CPU ya sabe qué tiene que hacer.{" "}
        <Term>Terminó la búsqueda.</Term>
      </>
    ),
  },
  // 3. La ejecución
  {
    stage: 2,
    view: "diagram",
    done: 4,
    program: 1,
    parts: FETCH_PARTS,
    title: "Falta traer el 5",
    body: <>Está en la celda que sigue, y IP ya apunta ahí. Otra vez, IP se copia en MAR.</>,
  },
  {
    stage: 2,
    view: "diagram",
    done: 5,
    program: 1,
    parts: FETCH_PARTS,
    title: "El 5 llega a MBR",
    body: <>Todo lo que viene de la memoria entra por MBR. IP vuelve a sumar 1.</>,
  },
  {
    stage: 2,
    view: "diagram",
    done: 6,
    program: 1,
    parts: [...FETCH_PARTS, "AL"],
    title: "El 5 llega a AL",
    body: (
      <>
        AL es el registro donde trabaja tu programa. La instrucción se ejecutó:{" "}
        <Term>completaste un ciclo.</Term>
      </>
    ),
  },
  {
    stage: 2,
    view: "diagram",
    done: 6,
    program: 2,
    parts: [...FETCH_PARTS, "AL"],
    title: "Ahora, una segunda instrucción",
    body: (
      <>
        <Code>ADD AL, 3</Code> le suma 3 a lo que hay en AL. No hay que avisarle a la CPU: IP ya
        vale {h(add.address)}, justo donde empieza.
      </>
    ),
  },
  {
    stage: 2,
    view: "diagram",
    done: 7,
    program: 2,
    parts: [...FETCH_PARTS, "AL"],
    title: "Empieza otra búsqueda",
    body: <>IP se copia en MAR.</>,
  },
  {
    stage: 2,
    view: "diagram",
    done: 8,
    program: 2,
    parts: [...FETCH_PARTS, "AL"],
    title: "El código llega a MBR",
    body: <>Se lee la celda {h(add.address)} y a IP se le suma 1.</>,
  },
  {
    stage: 2,
    view: "diagram",
    done: 9,
    program: 2,
    parts: [...FETCH_PARTS, "AL"],
    title: "Y pasa a IR",
    body: <>La CPU ya sabe que tiene que sumar. Terminó la búsqueda y empieza la ejecución.</>,
  },
  {
    stage: 2,
    view: "diagram",
    done: 10,
    program: 2,
    parts: [...FETCH_PARTS, "AL"],
    title: "Falta traer el 3",
    body: <>Está en la celda {h(add.address + 1)}: IP se copia en MAR.</>,
  },
  {
    stage: 2,
    view: "diagram",
    done: 11,
    program: 2,
    parts: [...FETCH_PARTS, "AL"],
    title: "El 3 llega a MBR",
    body: <>Ya están los dos números en la CPU: el 5 en AL y el 3 en MBR.</>,
  },
  {
    stage: 2,
    view: "diagram",
    done: 12,
    program: 2,
    parts: ALL_PARTS,
    title: "La ALU hace la cuenta",
    body: (
      <>
        Es la parte de la CPU que suma, resta y compara. El resultado, 8, queda en AL y reemplaza al
        5.
      </>
    ),
  },
  // 4. La repetición
  {
    stage: 3,
    view: "compare",
    title: "Los dos ciclos, uno al lado del otro",
    body: <>Compará los pasos que hizo la CPU con cada instrucción.</>,
    question: {
      text: "¿Qué parte es siempre igual?",
      options: [
        {
          text: "La ejecución",
          hint: "Mirá el último paso de cada una: MOV copia y ADD suma. No es igual.",
        },
        { text: "La búsqueda" },
        {
          text: "Ninguna",
          hint: "Compará los tres primeros pasos de cada columna.",
        },
      ],
    },
    after: (
      <>
        ¡Eso es! La <Term>búsqueda</Term> no cambia nunca, porque la CPU todavía no sabe qué
        instrucción es. Lo que cambia es la <Term>ejecución</Term>.
      </>
    ),
  },
  // 5. Te toca a vos
  {
    stage: 4,
    view: "diagram",
    done: 12,
    program: 3,
    parts: ALL_PARTS,
    title: "¿Qué hace primero la CPU?",
    body: (
      <>
        Se agregó <Code>SUB AL, 1</Code>, que le resta 1 a AL. IP vale {h(sub.address)}.
      </>
    ),
    question: {
      text: "Elegí el próximo paso",
      options: [
        {
          text: "Resta 1 en la ALU",
          hint: "Todavía no sabe que tiene que restar: primero hay que buscar la instrucción.",
        },
        {
          text: "Copia MBR en AL",
          hint: "MBR todavía tiene el 3 de la instrucción anterior.",
        },
        { text: "Copia IP en MAR" },
      ],
    },
    after: <>¡Bien! Toda búsqueda empieza igual: la dirección de IP pasa a MAR.</>,
  },
  {
    stage: 4,
    view: "diagram",
    done: 13,
    program: 3,
    parts: ALL_PARTS,
    title: "¿Qué llega a MBR?",
    body: <>MAR vale {h(sub.address)} y la CPU lee la memoria.</>,
    question: {
      text: "Elegí el valor que llega",
      options: [
        { text: `${hex(byteAt(sub.address))}h` },
        {
          text: `${hex(sub.address)}h`,
          hint: "Esa es la dirección, y está en MAR. A MBR llega lo que hay adentro de la celda.",
        },
        {
          text: `${hex(byteAt(sub.address + 1))}h`,
          hint: "Ese es el dato y está en la celda que sigue. Fijate a qué celda apunta MAR.",
        },
      ],
    },
    after: (
      <>¡Bien! Llega {h(byteAt(sub.address))}, el código de la instrucción. Y a IP se le suma 1.</>
    ),
  },
  {
    stage: 4,
    view: "diagram",
    done: 14,
    program: 3,
    parts: ALL_PARTS,
    title: "¿A dónde va el código?",
    body: <>El código de la instrucción está en MBR. Falta un paso para terminar la búsqueda.</>,
    question: {
      text: "Elegí el registro",
      options: [
        { text: "A AL", hint: "AL guarda los datos del programa, y esto es una instrucción." },
        { text: "A IR" },
        { text: "A MAR", hint: "MAR guarda direcciones, y esto es una instrucción." },
      ],
    },
    after: (
      <>
        ¡Bien! IR guarda la instrucción. <Term>Predijiste una búsqueda completa.</Term>
      </>
    ),
  },
  {
    stage: 4,
    view: "table",
    title: "Ahora, ejecutá SUB AL, 1",
    body: <>Completá los casilleros de la tabla.</>,
    after: (
      <>
        ¡Perfecto! AL pasó de 8 a 7. <Term>Seguiste un ciclo completo sin ayuda.</Term>
      </>
    ),
  },
  {
    stage: 4,
    view: "end",
    title: "¡Terminaste tu primer ciclo!",
    body: (
      <>
        Los programas suelen terminar con <Code>HLT</Code>, que detiene la CPU. Si no, seguiría
        buscando y ejecutando sin parar.
      </>
    ),
  },
];
