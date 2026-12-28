# Centro de Aprendizaje VonSim8

El Centro de Aprendizaje de VonSim8 es un sistema educativo interactivo diseñado para enseñar conceptos fundamentales de arquitectura de computadoras y programación en ensamblador.

## Características Principales

### 🎯 Tutoriales Interactivos

- **Componentes de la CPU**: Aprende sobre ALU, Unidad de Control y registros
- **Registros de la CPU**: Comprende los diferentes tipos de registros y sus funciones
- **Memoria RAM**: Entiende el funcionamiento de la memoria principal
- **Fundamentos de la CPU**: Conceptos básicos de CPU y registros

### 🧭 Un solo punto de entrada

Desde diciembre de 2026 vive en `src/learning/LearningCenter.tsx` y es un solo camino de siete temas (`src/learning/path/topics.ts`), con cinco pasos cada uno:

- **Mirá**: una explicación de `src/learning/looks/`, el recorrido inicial o un tutorial de este directorio (los terminados se guardan en `vonsim8-tutorials-done`).
- **Probá**: un ejemplo de `src/editor/examples/`.
- **Resolvé**: tres misiones de `src/missions/`.

Se abre desde el birrete del encabezado o desde el botón "Mi camino" de la barra del editor (también en celular). El antiguo sistema de puntos y logros (`EducationalProgress`) se quitó: nada le enviaba eventos y competía con las insignias de las misiones.

## Estructura de Archivos

```
educational/
├── README.md                    # Esta documentación
├── index.ts                     # Exportaciones de componentes
├── InteractiveTutorial.tsx      # Tutoriales interactivos
└── ConceptVisualizer.tsx        # Visualizaciones de conceptos
```

## Componentes Principales

### InteractiveTutorial

Sistema de tutoriales paso a paso que incluye:

- Explicaciones detalladas de conceptos
- Evaluaciones interactivas (quizzes)
- Progreso automático entre pasos
- Al terminar, el tutorial queda marcado con ✔ en el Centro de Aprendizaje

## Conceptos Educativos

### Componentes de la CPU

- **ALU (Unidad Aritmético-Lógica)**: Ejecuta operaciones aritméticas y lógicas
- **Unidad de Control**: Coordina el funcionamiento de todos los componentes
- **Registro de Flags**: Indicadores del estado de las operaciones (C, Z)

### Registros de la CPU

- **Registros de Propósito General**: AL, BL, CL, DL para datos
- **Puntero de Instrucción (IP)**: Dirección de la próxima instrucción
- **Registro de Instrucción (IR)**: Instrucción en curso
- **Registros de Memoria**: MAR y MBR para comunicación con memoria

### Memoria RAM

- **Estructura**: 256 celdas de 1 byte cada una
- **Direccionamiento**: Hexadecimal (00h-FFh)
- **Buses**: Datos (bidireccional), Direcciones (unidireccional), Control (rd/wr)
- **Registros**: MAR (dirección) y MBR (datos)

## Uso del Sistema

### Para Estudiantes

1. Abre el Centro de Aprendizaje con el birrete del encabezado o con el botón "Mi camino"
2. Toca **Continuar** para seguir con el próximo paso
3. Completa los cinco pasos de un tema para ganar su insignia

### Para Desarrolladores

1. Los tutoriales se definen en `InteractiveTutorial.tsx`
2. Las visualizaciones se configuran en `ConceptVisualizer.tsx`
3. Los tutoriales que se ofrecen, los ejemplos y las misiones de cada tema se eligen en `src/learning/path/topics.ts`
4. Las misiones están en `src/missions/`

## Integración con VonSim8

El Centro de Aprendizaje está integrado con el simulador principal:

- Los tutoriales pueden referenciar componentes reales de la CPU
- Las visualizaciones muestran el estado actual del simulador
- El progreso (misiones, insignias y tutoriales leídos) se guarda automáticamente

## Tecnologías Utilizadas

- **React**: Componentes funcionales con hooks
- **TypeScript**: Tipado estático para mejor desarrollo
- **Tailwind CSS**: Estilos y animaciones
- **FontAwesome**: Iconografía
- **localStorage**: Persistencia de progreso

## Contribuciones

Para mejorar el Centro de Aprendizaje:

1. Agrega nuevos tutoriales en `InteractiveTutorial.tsx`
2. Crea visualizaciones en `ConceptVisualizer.tsx`
3. Agrega misiones en `src/missions/missions.ts`
4. Actualiza esta documentación

## Próximas Mejoras

- [ ] Animaciones más fluidas en las visualizaciones
- [ ] Tutoriales avanzados sobre interrupciones
- [ ] Ejercicios prácticos con el simulador
- [ ] Sistema de certificaciones
- [ ] Exportación de progreso
- [ ] Modo multijugador para competencias
