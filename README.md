# YinYan Workshop

<img src="web/assets/logo-yinyan.jpeg" alt="Logo de YinYan Workshop" width="120">

Chatbot de soporte técnico para computadoras, celulares y consolas. Proyecto Final I: TF-IDF, clasificación supervisada propia y contexto conversacional. Revisión: **1 de diciembre de 2026**. Entrega: **4 de diciembre de 2026**.

## Ejecutar y trabajar en equipo

Abre `iniciar.cmd` y conserva abierta la consola. Dirección habitual: `http://127.0.0.1:4173`. Consulta [instalación](docs/EJECUTAR-EN-LOCAL.md) y [flujo del equipo](docs/FLUJO-DE-TRABAJO.md). Para verificar: `node scripts/run-tests.mjs`.

## Datos conservados

`data/team/` conserva consultas, ejemplos y eventos con sus autores y fechas originales. Erick corresponde a `alumno-a`; Daniel, a `alumno-b`. El modelo activo incorpora **105 ejemplos aprobados de Erick, 102 de Daniel y uno de Sergio**, más 240 ejemplos base: **448 ejemplos y 16 intenciones**.

`data/training/` conserva todas las jornadas, instantáneas, modelos, métricas y activaciones. La jornada activa es la **11**, UUID `894e714b-0d55-40cc-bf00-60efdd08bf57`. Las referencias sintéticas necesarias se conservan en `data/reference/`, `data/simulation.json`, `web/simulation/` y las versiones importadas del catálogo. No representan sesiones reales de estudiantes.

## Random Forest y evaluación

Se comparan Naive Bayes, regresión logística y Random Forest usando el mismo TF-IDF, cinco pliegues estratificados y semilla 42. Se conserva **Random Forest** para inspeccionar las condiciones y probabilidades de los árboles. Esta elección educativa requiere justificación académica y no equivale a seleccionar el mayor rendimiento.

Random Forest acierta **51/80 (63.75 %)**; regresión logística acierta **69/80 (86.25 %)** y gana por F1 macro de validación cruzada. Las ochenta consultas son un benchmark conocido de desarrollo, no una prueba final inédita.

En Chat abre **Ver mapa de decisiones**: términos, probabilidades, árboles seleccionables, condiciones TF-IDF, hoja alcanzada, filtros y estado del diálogo. El bosque promedia probabilidades; el gestor utiliza contexto, aclaraciones y reglas explícitas de seguridad.

## Publicar

Ejecuta `node scripts/build.mjs` o `.\runtime\node.exe scripts/build.mjs`. `dist/` contiene un chat estático con el modelo activo y el explorador. No necesita API ni Python para responder. No publica consultas ni historial del equipo. La conversación pública permanece en memoria hasta reiniciar o recargar. Consulta [publicación](docs/PUBLICACION.md).

## Entregables

Para comparar seis configuraciones de Random Forest con los ejemplos aprobados de la versión activa, ejecuta `python scripts/compare-forest.py`. La selección utiliza solo validación cruzada del entrenamiento. Guarda sus resultados en `reports/forest-validation.json`; una mejora puede generar una candidata provisional, con parámetros congelados y sin sustituir automáticamente el modelo activo. La prueba final reservada no participa en esta selección.

La documentación describe la jornada activa 11 y su exportación pública: 448 ejemplos, 16 intenciones y tres clasificadores comparados. El notebook y el PDF conservan el mismo UUID y sus comprobantes de integridad.

- [Dominio e intenciones](docs/dominio-e-intenciones.md).
- [Estado de la consigna](ESTADO-RUBRICA.md), generado desde datos y evidencia vigente.
- [Notebook ejecutado](notebooks/experimentacion.ipynb) y [PDF técnico](docs/reporte-tecnico.pdf), de la misma jornada.
- [Guía de demostración](docs/guia-demostracion.md).

`reproducir-notebook.cmd` y `generar-reporte.cmd` regeneran documentos; admiten `--version UUID`. `reports/` contiene los resultados vigentes. El historial de experimentos permanece en `data/training/`.

Pendientes: un ejemplo diverso aprobado de `contacto`; al menos cincuenta consultas nuevas reservadas en `data/final-test.csv` y su evaluación final; institución y grupo; defensa del equipo. El logo oficial se conserva en `web/assets/logo-yinyan.jpeg` y se incluye en la herramienta local y en la exportación pública.
