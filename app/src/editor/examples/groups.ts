// Ejemplos agrupados por el contenido que desarrollan, en orden progresivo.
// Cada grupo lista los archivos de `ejemplos` en el orden en que conviene verlos.
import { ejemplos } from "./examples";

export type Ejemplo = (typeof ejemplos)[number] & {
  /** Qué hace o qué muestra el programa, en una línea. */
  resumen: string;
};

export type ColoresGrupo = {
  /** Fondo y color del ícono del grupo. */
  icono: string;
  /** Borde y fondo del grupo abierto. */
  abierto: string;
  /** Número del ejemplo. */
  numero: string;
};

type InfoGrupo = {
  titulo: string;
  /** Qué se trabaja en el grupo, en pocas palabras. */
  temas: string;
  /** Ícono de lucide (clase de Tailwind iconify). */
  icono: string;
  /** Clases literales para que Tailwind las encuentre. */
  colores: ColoresGrupo;
};

export type GrupoEjemplos = InfoGrupo & { ejemplos: Ejemplo[] };

/**
 * Los colores siguen la paleta de la memoria (código azul, datos verde, pila
 * amarillo, teclado y pantalla fucsia); el resto usa tonos que no se confunden
 * con esos.
 */
const definicion: (InfoGrupo & {
  /** Archivo y resumen de cada ejemplo. */
  archivos: [archivo: string, resumen: string][];
})[] = [
  {
    titulo: "Ciclo de instrucción",
    temas: "Búsqueda, ejecución y direccionamiento",
    icono: "icon-[lucide--refresh-cw]",
    colores: {
      icono: "bg-blue-500/20 text-blue-300",
      abierto: "border-blue-500/40 bg-blue-500/5",
      numero: "bg-blue-500/20 text-blue-200",
    },
    archivos: [
      ["ciclo_instruccion.asm", "Empezá por acá: qué hace la CPU en cada ciclo"],
      ["ciclo_registro_inmediato.asm", "El dato está en la CPU o en la instrucción"],
      ["ciclo_directo.asm", "La instrucción trae la dirección del dato"],
      ["ciclo_indirecto.asm", "BL guarda la dirección del dato"],
    ],
  },
  {
    titulo: "Formato binario",
    temas: "Los bytes de cada instrucción",
    icono: "icon-[lucide--binary]",
    colores: {
      icono: "bg-teal-500/20 text-teal-300",
      abierto: "border-teal-500/40 bg-teal-500/5",
      numero: "bg-teal-500/20 text-teal-200",
    },
    archivos: [["codificar.asm", "Escribí los bytes a mano y buscalos en la memoria"]],
  },
  {
    titulo: "Datos, aritmética y decisiones",
    temas: "Variables, cuentas, flags y saltos",
    icono: "icon-[lucide--calculator]",
    colores: {
      icono: "bg-emerald-500/20 text-emerald-300",
      abierto: "border-emerald-500/40 bg-emerald-500/5",
      numero: "bg-emerald-500/20 text-emerald-200",
    },
    archivos: [
      ["sumador.asm", "Suma dos variables: z = x + y"],
      ["sumarsiiguales.asm", "Decide con SUB, el flag Z y JZ"],
      ["sumarsimenor.asm", "Decide con CMP, el flag C y JC"],
      ["multiplicar.asm", "El resultado ocupa dos registros: DL y AL"],
    ],
  },
  {
    titulo: "Bucles y vectores",
    temas: "Repetir y recorrer la memoria con BL",
    icono: "icon-[lucide--repeat]",
    colores: {
      icono: "bg-cyan-500/20 text-cyan-300",
      abierto: "border-cyan-500/40 bg-cyan-500/5",
      numero: "bg-cyan-500/20 text-cyan-200",
    },
    archivos: [
      ["bucle_condicion.asm", "Suma los números del 1 al 9"],
      ["maximo_vector.asm", "Busca el número más grande entre diez"],
    ],
  },
  {
    titulo: "Pila y subrutinas",
    temas: "PUSH, POP, CALL y RET",
    icono: "icon-[lucide--layers]",
    colores: {
      icono: "bg-yellow-500/20 text-yellow-300",
      abierto: "border-yellow-500/40 bg-yellow-500/5",
      numero: "bg-yellow-500/20 text-yellow-200",
    },
    archivos: [
      ["pila_push_pop.asm", "El último dato que entra es el primero que sale"],
      ["pila_call_ret.asm", "Llama a una subrutina que duplica AL"],
      ["ciclo_saltos.asm", "Cómo cambia IP con JMP, CALL y RET"],
    ],
  },
  {
    titulo: "Pantalla y teclado",
    temas: "Mostrar con INT 7 u OUT y leer con INT 6 o IN",
    icono: "icon-[lucide--monitor]",
    colores: {
      icono: "bg-fuchsia-500/20 text-fuchsia-300",
      abierto: "border-fuchsia-500/40 bg-fuchsia-500/5",
      numero: "bg-fuchsia-500/20 text-fuchsia-200",
    },
    archivos: [
      ["holamundo.asm", "Escribe «Hola!» en la pantalla"],
      ["pantalla_out.asm", "La CPU manda una letra por vez a la pantalla"],
      ["teclado_in.asm", "La CPU toma la tecla del puerto del teclado"],
      ["ingresar_caracter.asm", "Espera una tecla y guarda su código ASCII"],
    ],
  },
  {
    titulo: "Entrada/salida por puertos",
    temas: "IN y OUT con luces, píxeles, llaves e impresora",
    icono: "icon-[lucide--cable]",
    colores: {
      icono: "bg-orange-500/20 text-orange-300",
      abierto: "border-orange-500/40 bg-orange-500/5",
      numero: "bg-orange-500/20 text-orange-200",
    },
    archivos: [
      ["semaforo.asm", "Cambia las luces de un semáforo"],
      ["control_leds.asm", "Prende una luz sí y una no"],
      ["display_7_segmentos.asm", "Cuenta de 0 a 9 en el display"],
      ["pixel_movil.asm", "Prende un píxel y lo corre hacia la izquierda"],
      ["pixel_letra_a.asm", "Escribe las filas de la letra una por una"],
      ["pixel_carita.asm", "Copia un dibujo de la memoria a los píxeles"],
      ["pixel_corazon.asm", "Una animación: solo cambian dos filas"],
      ["leer_contrasena.asm", "Las luces se prenden si acertás las llaves"],
      ["impresora_sondeo.asm", "Pregunta si la impresora está libre e imprime"],
    ],
  },
  {
    titulo: "Interrupciones",
    temas: "Vector, INT, IRET, PIC y dispositivos",
    icono: "icon-[lucide--zap]",
    colores: {
      icono: "bg-rose-500/20 text-rose-300",
      abierto: "border-rose-500/40 bg-rose-500/5",
      numero: "bg-rose-500/20 text-rose-200",
    },
    archivos: [
      ["pila_int_iret.asm", "Qué se guarda en la pila al interrumpir"],
      ["division_por_cero.asm", "La CPU se interrumpe a sí misma"],
      ["contador_press.asm", "Cada tecla interrumpe y suma 1"],
      ["timer_mensaje.asm", "Muestra «hola» a los 10 segundos"],
      ["impresora_interrupcion.asm", "La impresora avisa cuando está lista"],
    ],
  },
  {
    titulo: "Acceso directo a memoria (DMA)",
    temas: "Copiar bytes sin la CPU",
    icono: "icon-[lucide--arrow-left-right]",
    colores: {
      icono: "bg-violet-500/20 text-violet-300",
      abierto: "border-violet-500/40 bg-violet-500/5",
      numero: "bg-violet-500/20 text-violet-200",
    },
    archivos: [["dma_copiar.asm", "Copia «HOLA» mientras la CPU hace otra cosa"]],
  },
];

const porArchivo = new Map(ejemplos.map(e => [e.filename, e]));

export const gruposEjemplos: GrupoEjemplos[] = definicion.map(({ archivos, ...grupo }) => ({
  ...grupo,
  ejemplos: archivos.map(([archivo, resumen]) => {
    const ejemplo = porArchivo.get(archivo);
    if (!ejemplo) throw new Error(`Ejemplo no encontrado: ${archivo}`);
    return { ...ejemplo, resumen };
  }),
}));

/** Temas que se ven al abrir la lista por primera vez; los demás se piden con un botón. */
export const TEMAS_INICIALES = 3;

/** Número de cada ejemplo (por archivo), corrido en el orden de los grupos. */
export const numeroEjemplo = new Map(
  gruposEjemplos.flatMap(g => g.ejemplos).map((e, i) => [e.filename, i + 1]),
);
