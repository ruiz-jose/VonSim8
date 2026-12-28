<p align="center">
  <img src="app/public/favicon.svg" height="128" alt="Logo de VonSim8" />
</p>

<h1 align="center">VonSim8</h1>

<p align="center">
  Un simulador de una computadora de 8 bits, para aprender arquitectura de computadoras y lenguaje ensamblador.
  <br />
  <a href="https://vonsim8.github.io/"><strong>Abrir el simulador</strong></a>
  ·
  <a href="https://vonsim8.github.io/docs/">Documentación</a>
  ·
  <a href="./docs/changelog.md">Novedades</a>
</p>

<p align="center">
  <img src="docs/public/images/simulador-compu.png" alt="VonSim8 en la computadora: a la izquierda el editor y a la derecha la CPU, la memoria y un semáforo" />
</p>

VonSim8 funciona en el navegador, en la computadora y en el celular, sin instalar nada ni crear una cuenta. Se escribe un programa en ensamblador y se ve, paso a paso, qué hace cada parte de la computadora para ejecutarlo.

## Qué tiene

**Para entender qué pasa**

- Una CPU inspirada en el Intel 8088, con registros de 8 bits, y una memoria de 256 bytes.
- El [ciclo de instrucción](./docs/instructioncycle/instructioncycle.md) explicado paso a paso, en dos fases: búsqueda y ejecución. Con **Practicar**, pregunta qué hizo la CPU antes de mostrarlo.
- Los datos viajando por los buses, y botones para avanzar de a un paso, una fase o una instrucción, o para retroceder.
- La pila, las interrupciones paso a paso, la memoria de control y las estadísticas de la CPU (CPI).

**Para programar**

- Un [editor](./docs/simulator/index.md#escribir-un-programa) con errores explicados y la ficha «Explicame esta línea».
- Sintaxis [MASM o NASM](./docs/computer/masm-nasm.md), con conversión automática.
- Programas de ejemplo ordenados en 8 temas.

**Para usar en clase**

- Un [camino de siete temas](./docs/simulator/missions.md), con explicaciones para tocar, programas y misiones que el simulador corrige solo.
- [Compartir](./docs/simulator/share.md) un programa, un ejemplo o una misión con un código QR.
- [Vista para el celular](./docs/simulator/mobile.md) y modo claro para el proyector.

## Dispositivos

Aparecen solos cuando el programa los usa. Los detalles están en la [documentación de entrada/salida](./docs/io/index.md).

| Dispositivo                                                               | Direcciones | Se conecta por |
| :------------------------------------------------------------------------ | :---------: | :------------- |
| [Timer](./docs/io/modules/timer.md) y [reloj](./docs/io/devices/clock.md) | `10h`–`11h` | Directo        |
| [PIC](./docs/io/modules/pic.md) (interrupciones)                          | `20h`–`2Bh` | Directo        |
| [Llaves y luces](./docs/io/devices/switches-and-leds.md)                  | `30h`–`33h` | PIO            |
| [Impresora](./docs/io/devices/printer.md)                                 | `40h`–`41h` | Handshake      |
| [Semáforo](./docs/io/devices/traffic-light.md)                            |    `50h`    | Directo        |
| [Display de 7 segmentos](./docs/io/devices/seven-segment.md)              |    `51h`    | Directo        |
| [Pantalla](./docs/io/devices/screen.md)                                   |    `52h`    | Directo        |
| [Teclado](./docs/io/devices/keyboard.md)                                  |    `53h`    | Directo        |
| [DMA](./docs/io/modules/dma.md) (copia de memoria sin la CPU)             | `60h`–`63h` | Directo        |
| [Pantalla de píxeles](./docs/io/devices/pixel-display.md) de 8×8          | `70h`–`78h` | Directo        |

## Un programa de ejemplo

```asm
; z = x + y
      MOV AL, x
      ADD AL, y
      MOV z, AL
      HLT

x DB 3
y DB 2
z DB 0
```

Copialo en el [simulador](https://vonsim8.github.io/) y avanzá con `F7` (un paso) o `F8` (una instrucción).

## Desarrollo

VonSim8 está hecho en [TypeScript](https://www.typescriptlang.org/), con React y Vite. Hacen falta [Node.js](https://nodejs.org/) 22 o posterior y [pnpm](https://pnpm.io) 10.

```bash
pnpm install       # instala las dependencias (la primera vez)
pnpm dev           # simulador en modo desarrollo
pnpm docs:dev      # documentación en modo desarrollo
pnpm build         # compila el simulador y la documentación en dist/
```

Antes de un pull request:

```bash
pnpm lint          # tipos y estilo (corrige lo que puede)
pnpm format:check  # formato
pnpm test          # tests
```

### Cómo está organizado

| Carpeta                                                             | Qué contiene                                                     |
| :------------------------------------------------------------------ | :--------------------------------------------------------------- |
| [`app`](./app/)                                                     | La aplicación web: editor, diagrama, misiones y configuración    |
| [`packages/assembler`](./packages/assembler/)                       | El ensamblador: convierte el texto del programa en instrucciones |
| [`packages/simulator`](./packages/simulator/)                       | La CPU, la memoria y los dispositivos                            |
| [`packages/common`](./packages/common/)                             | Utilidades que comparten los demás paquetes                      |
| [`packages/scripts`](./packages/scripts/)                           | El script que compila todo                                       |
| [`packages/eslint-config-vonsim`](./packages/eslint-config-vonsim/) | Configuración de ESLint                                          |
| [`packages/tsconfig`](./packages/tsconfig/)                         | Configuración de TypeScript                                      |
| [`docs`](./docs/)                                                   | La documentación, hecha con VitePress                            |
| [`examples`](./examples/)                                           | Programas para probar el simulador                               |
| [`e2e`](./e2e/)                                                     | Tests de punta a punta, con Playwright                           |

### Publicación

El sitio <https://vonsim8.github.io/> se compila desde `main` con un workflow programado, así que un cambio puede tardar unas horas en verse. La versión publicada está en [`version.txt`](https://vonsim8.github.io/version.txt). Los detalles están en la [guía de CI/CD](./.github/instructions/CI-CD.md).

### Visual Studio Code

Conviene instalar las [extensiones recomendadas](./.vscode/extensions.json). Si alguna no encuentra `tailwind.config.ts`, creá `.vscode/settings.json` con esto:

```json
{
  "eslint.workingDirectories": [{ "mode": "auto" }],
  "tailwindCSS.experimental.configFile": "./app/tailwind.config.ts"
}
```

## Errores y sugerencias

En el simulador, **Reportar un error** (en la barra inferior) prepara un informe con el programa del editor. También se puede abrir un [issue](https://github.com/ruiz-jose/VonSim8/issues).

## Créditos y licencia

VonSim8 se basa en [VonSim](https://github.com/vonsim/vonsim), de Facundo Quiroga, Manuel Bustos Berrondo y Juan Martín Seery ([III-LIDI](https://weblidi.info.unlp.edu.ar/), [Facultad de Informática](https://info.unlp.edu.ar/), [UNLP](https://unlp.edu.ar/)), con ayuda de Andoni Zubimendi y César Estrebou.

El código está bajo la licencia [GNU Affero General Public License v3.0](./LICENSE) y la documentación, bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

&copy; 2017-presente Facundo Quiroga, Manuel Bustos Berrondo y Juan Martín Seery.
