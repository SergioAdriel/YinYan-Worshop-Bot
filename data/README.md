# Datos del proyecto

Revisión: 3 de diciembre de 2026.

- `team/`: consultas, ejemplos y eventos originales del equipo; conservar autores, fechas y UUID.
- `training/`: catálogo, instantáneas, clasificadores, métricas y activaciones de todas las jornadas.
- `reference/`: resultados históricos necesarios para reproducir la base sintética.
- `simulation.json` y CSV originales: fuentes estructuradas identificadas como referencia.
- `final-test.csv`: 51 consultas sintéticas reservadas para la jornada de entrega, con tres por intención. Codex preparó las frases y las etiquetas. Se comprobó su separación tras la tokenización respecto al entrenamiento, el benchmark y la reserva usada para la jornada 12. La prueba se ejecutó en local después de congelar el modelo. La revisión humana de estos datos queda por confirmar.
- `local/`: cachés y estado local, excluidos de Git.

La jornada de entrega incorpora 240 ejemplos base y 229 adicionales: Erick 125, Daniel 102, Sergio 1 y un caso sintético de `contacto` registrado y comprobado por `system`. Todas las intenciones cuentan con al menos 20 ejemplos. La jornada 12 y su prueba quedan archivadas porque una corrección de codificación del ejemplo exigió entrenar otra versión y usar una reserva distinta. El sitio público exportado distribuye el modelo de inferencia.
