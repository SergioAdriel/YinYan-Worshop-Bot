# Consultas, revisión y entrenamiento

Revisión: 1 de diciembre de 2026.

1. Recibe cambios con `recibir-aportes.cmd` antes de trabajar.
2. Abre `iniciar.cmd` y selecciona tu nombre. Erick es `alumno-a`; Daniel es `alumno-b`. El selector registra autoría, no autentica usuarios.
3. Consulta al bot. La herramienta local guarda texto, respuesta, versión, sesión, autor y fecha. Consultar no entrena automáticamente.
4. Prepara ejemplos completos desde Consultas, etiqueta y revisa pertinencia y diversidad. Solo los aprobados pasan al entrenamiento.
5. Entrena una jornada provisional: se congela la instantánea y se comparan tres clasificadores. Se conserva Random Forest y se informa por separado el ganador por validación cruzada.
6. Revisa métricas, matrices y errores antes de activar. Las versiones anteriores se conservan y los artefactos se validan.
7. Comparte con `subir-aportes.cmd`. Confirma datos e historial; el código se confirma por separado.

`data/team/` conserva originales y eventos por UUID; `data/training/` conserva todas las jornadas. No borres estos directorios al limpiar reportes. Ante divergencias Git, integra los registros de ambos compañeros antes de compartir; no sobrescribas sus carpetas.

Las fechas se guardan en UTC y se muestran en horario de Ciudad de México. Las quince etapas sintéticas son referencias importadas, no jornadas reales. La web pública no guarda consultas ni entrena; la colaboración continúa en la herramienta local.
