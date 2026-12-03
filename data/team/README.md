# Consultas y aportes del equipo

Revisión: 3 de diciembre de 2026.

Erick corresponde a `alumno-a` y Daniel a `alumno-b`. Se conservan consultas en `queries/`, ejemplos en `examples/`, revisiones en `events/` y retiradas como eventos trazables. Cada registro original conserva UUID, responsable y fecha. Las consultas no entran automáticamente al entrenamiento: necesitan un ejemplo completo revisado y aprobado.

La jornada de entrega incorpora 125 registros de Erick, 102 de Daniel, uno de Sergio y uno sintético de `contacto` en `system/`. El registro sintético tiene sus eventos y una comprobación automática de la etiqueta. Su revisión humana queda por confirmar. El sistema guarda instantes UTC y muestra fechas en Ciudad de México.

Los modelos e instantáneas están en `data/training/`. `data/local/` guarda cachés. El flujo local funciona sin sincronizar Git. Para colaboración remota, `recibir-aportes.cmd` y `subir-aportes.cmd` son acciones explícitas que requieren conexión.
