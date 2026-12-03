# YinYan Workshop

<img src="web/assets/logo-yinyan.jpeg" alt="Logo de YinYan Workshop" width="120">

Chatbot de soporte técnico para computadoras, celulares y consolas. Proyecto Final I de **FES Aragón, grupo 1959 · Inteligencia Artificial**. Corte al **3 de diciembre de 2026**. Entrega prevista el **4 de diciembre de 2026**.

## Integrantes

- Erick Mendoza Mendoza
- Daniel Gibran Luciano Tellez
- Sergio Adriel Muñoz Camarena
- Raynier Jetsahe Torres Flores

## Ejecutar y trabajar en equipo

Abre `iniciar.cmd` y conserva abierta la consola. Usa `http://127.0.0.1:4173`. El chat, el registro de consultas, el entrenamiento y la evaluación de entrega funcionan en local. [Instalación](docs/EJECUTAR-EN-LOCAL.md) · [Flujo del equipo](docs/FLUJO-DE-TRABAJO.md).

## Datos conservados

El modelo de entrega utiliza **469 ejemplos y 17 intenciones**, con un mínimo de **20 ejemplos por intención**. Son 240 ejemplos sintéticos de base y 229 adicionales. Los registros adicionales corresponden a 125 de Erick, 102 de Daniel, uno de Sergio y un ejemplo sintético de `contacto` atribuido a `system`. Las consultas y sus fechas se conservan en `data/team/`. [Procedencia y particiones](data/README.md).

`data/training/` conserva las jornadas, instantáneas, métricas y activaciones. La entrega usa la **jornada 13**, UUID `931b1de9-37c9-4424-85aa-46d22c7ec09a`. Las quince etapas prácticas y sus referencias sintéticas se conservan por separado. [Versión activa](data/training/active.json) · [Etapas simuladas](docs/SIMULACION.md).

## Random Forest y evaluación

Se comparan Naive Bayes, regresión logística y Random Forest usando el mismo TF-IDF, cinco pliegues estratificados y semilla 42. **Random Forest** se usa en el chat para inspeccionar las condiciones y probabilidades de sus 48 árboles. La regresión logística obtuvo el mayor F1 macro de validación cruzada.

En el **benchmark de desarrollo**, Random Forest acertó **51/85 (60.00 %)** y regresión logística acertó **71/85 (83.53 %)**. En la **prueba final reservada**, Random Forest acertó **40/51 (78.43 %)**, con **F1 macro de 76.51 %**. Las consultas finales son sintéticas, tres por intención, y se evaluaron en local después de congelar la jornada y sus parámetros. [Estado de la rúbrica](ESTADO-RUBRICA.md) · [Reporte técnico](docs/reporte-tecnico.md).

En Chat abre **Ver mapa de decisiones**: términos, probabilidades, árboles seleccionables, condiciones TF-IDF, hoja alcanzada, filtros y estado del diálogo. El bosque promedia probabilidades; el gestor utiliza contexto, aclaraciones y reglas explícitas de seguridad.

## Ejecución local y preparación opcional con OpenAI

**Texto → preparación local → TF‑IDF → Random Forest → respuesta → siguiente turno.** El bot conserva la falla y el equipo cuando el usuario cambia de frase o envía un mensaje ambiguo. En **Ver mapa de decisiones** puedes revisar el texto que llegó al clasificador.

GPT‑6.1 Terra es una preparación opcional que requiere internet y un arranque explícito con `iniciar.cmd --openai`. La demostración, el entrenamiento y la evaluación de entrega usan el modo local. [Configuración de ejecución](docs/EJECUTAR-EN-LOCAL.md).

## Publicar

Ejecuta `node scripts/build.mjs` o `.\runtime\node.exe scripts/build.mjs`. `dist/` contiene un chat estático con el modelo activo y el explorador. No necesita API ni Python para responder. No publica consultas ni historial del equipo. La conversación pública permanece en memoria hasta reiniciar o recargar. Consulta [publicación](docs/PUBLICACION.md).

## Entregables

`python scripts/compare-forest.py --version UUID` compara seis configuraciones en local con los cinco pliegues del entrenamiento. `reports/forest-validation.json` conserva parámetros y resultados. Una mejora puede generar una candidata provisional. La prueba reservada se abre una vez elegida la jornada de entrega.

El notebook ejecutado, el PDF y la evidencia de entrega corresponden al UUID activo y guardan sus comprobantes de integridad.

- [Dominio e intenciones](docs/dominio-e-intenciones.md).
- [Estado de la consigna](ESTADO-RUBRICA.md), generado desde datos y evidencia vigente.
- [Notebook ejecutado](notebooks/experimentacion.ipynb) y [PDF técnico](docs/reporte-tecnico.pdf), de la misma jornada.
- [Guía de demostración](docs/guia-demostracion.md).

`reproducir-notebook.cmd` y `generar-reporte.cmd` regeneran documentos; admiten `--version UUID`. `reports/` contiene los resultados vigentes. El historial de experimentos permanece en `data/training/`.

Queda por confirmar la revisión humana de los datos sintéticos, la entrega de la URL al docente y la defensa del equipo.
