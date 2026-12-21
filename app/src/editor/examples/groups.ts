// Ejemplos agrupados por el contenido que desarrollan, en orden progresivo.
// Cada grupo lista los archivos de `ejemplos` en el orden en que conviene verlos.
import { ejemplos } from "./examples";

export type Ejemplo = (typeof ejemplos)[number];

export type GrupoEjemplos = {
  titulo: string;
  /** Qué se trabaja en el grupo, en pocas palabras. */
  temas: string;
  /** Ícono de lucide (clase de Tailwind iconify). */
  icono: string;
  ejemplos: Ejemplo[];
};

const definicion: { titulo: string; temas: string; icono: string; archivos: string[] }[] = [
  {
    titulo: "Ciclo de instrucción",
    temas: "Búsqueda y ejecución, modos de direccionamiento",
    icono: "icon-[lucide--refresh-cw]",
    archivos: [
      "ciclo_instruccion.asm",
      "ciclo_registro_inmediato.asm",
      "ciclo_directo.asm",
      "ciclo_indirecto.asm",
    ],
  },
  {
    titulo: "Datos, aritmética y decisiones",
    temas: "Variables, MOV, ADD, SUB, MUL, CMP, flags y saltos condicionales",
    icono: "icon-[lucide--calculator]",
    archivos: ["sumador.asm", "sumarsiiguales.asm", "sumarsimenor.asm", "multiplicar.asm"],
  },
  {
    titulo: "Bucles y vectores",
    temas: "Repeticiones, contadores y recorrido de memoria con BL",
    icono: "icon-[lucide--repeat]",
    archivos: ["bucle_condicion.asm", "maximo_vector.asm"],
  },
  {
    titulo: "Pila y subrutinas",
    temas: "PUSH, POP, CALL y RET",
    icono: "icon-[lucide--layers]",
    archivos: ["pila_push_pop.asm", "pila_call_ret.asm", "ciclo_saltos.asm"],
  },
  {
    titulo: "Pantalla y teclado",
    temas: "Servicios del sistema: INT 7 (mostrar) e INT 6 (leer)",
    icono: "icon-[lucide--monitor]",
    archivos: ["holamundo.asm", "ingresar_caracter.asm"],
  },
  {
    titulo: "Entrada/salida por puertos",
    temas: "IN y OUT: luces, display, llaves e impresora con sondeo",
    icono: "icon-[lucide--cable]",
    archivos: [
      "semaforo.asm",
      "control_leds.asm",
      "display_7_segmentos.asm",
      "leer_contrasena.asm",
      "impresora_sondeo.asm",
    ],
  },
  {
    titulo: "Interrupciones",
    temas:
      "Vector de interrupciones, INT, IRET, división por cero, PIC, teclado, timer e impresora",
    icono: "icon-[lucide--zap]",
    archivos: [
      "pila_int_iret.asm",
      "division_por_cero.asm",
      "contador_press.asm",
      "timer_mensaje.asm",
      "impresora_interrupcion.asm",
    ],
  },
  {
    titulo: "Acceso directo a memoria (DMA)",
    temas: "El DMA copia bytes sin la CPU: HOLD, HLDA y aviso por interrupción",
    icono: "icon-[lucide--arrow-left-right]",
    archivos: ["dma_copiar.asm"],
  },
];

const porArchivo = new Map(ejemplos.map(e => [e.filename, e]));

export const gruposEjemplos: GrupoEjemplos[] = definicion.map(({ archivos, ...grupo }) => ({
  ...grupo,
  ejemplos: archivos.map(archivo => {
    const ejemplo = porArchivo.get(archivo);
    if (!ejemplo) throw new Error(`Ejemplo no encontrado: ${archivo}`);
    return ejemplo;
  }),
}));

/** Número de cada ejemplo (por archivo), corrido en el orden de los grupos. */
export const numeroEjemplo = new Map(
  gruposEjemplos.flatMap(g => g.ejemplos).map((e, i) => [e.filename, i + 1]),
);
