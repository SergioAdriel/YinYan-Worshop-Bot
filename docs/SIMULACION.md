# Procedencia de las referencias sintéticas

Revisión: 3 de diciembre de 2026.

`data/simulation.json` describe quince etapas acumulativas sintéticas. La base de entrenamiento contiene 240 ejemplos y dieciséis intenciones. Los modelos exportados están en `web/simulation/`; el catálogo compartido importa estas referencias con `run_type: imported_reference` y `journey: 0`.

No representan fechas reales de trabajo ni acreditan aportaciones personales. Las consultas y aportes reales de Erick y Daniel permanecen separados en `data/team/`. Las jornadas reales, con UUID, fecha y una instantánea congelada, están en `data/training/runs/`.

Los resultados originales de la curva se conservan en `data/reference/`. La jornada de entrega usa 17 intenciones y su propio benchmark de desarrollo, separado de estas etapas. `data/final-test.csv` conserva las 51 consultas reservadas que se evaluaron después de congelar la jornada activa. [Datos del proyecto](../data/README.md).
