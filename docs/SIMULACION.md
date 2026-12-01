# Procedencia de las referencias sintéticas

Revisión: 1 de diciembre de 2026.

`data/simulation.json` describe quince etapas acumulativas sintéticas. La base de entrenamiento contiene 240 ejemplos y dieciséis intenciones. Los modelos exportados están en `web/simulation/`; el catálogo compartido importa estas referencias con `run_type: imported_reference` y `journey: 0`.

No representan fechas reales de trabajo ni acreditan aportaciones personales. Las consultas y aportes reales de Erick y Daniel permanecen separados en `data/team/`. Las jornadas reales, con UUID, fecha y una instantánea congelada, están en `data/training/runs/`.

Los resultados originales necesarios para reproducir la curva se conservan en `data/reference/`. `reports/` contiene la evaluación y comprobaciones vigentes. No uses el benchmark conocido para afirmar una nueva prueba final. `data/final-test.csv` se reserva para al menos cincuenta consultas inéditas.
