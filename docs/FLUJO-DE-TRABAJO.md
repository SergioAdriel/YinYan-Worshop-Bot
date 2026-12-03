# Consultas, revisión y entrenamiento

Revisión: 3 de diciembre de 2026.

1. Abre `iniciar.cmd` en la copia de entrega. El flujo de trabajo se ejecuta sin internet.
2. Selecciona el nombre del responsable. Erick es `alumno-a` y Daniel es `alumno-b`. El selector registra autoría.
3. Consulta al bot. La herramienta local guarda texto, respuesta, versión, sesión, autor y fecha. Consultar no entrena automáticamente.
4. Prepara ejemplos completos desde Consultas, etiqueta y revisa pertinencia y diversidad. Solo los aprobados pasan al entrenamiento.
5. Entrena una jornada provisional: se congela la instantánea y se comparan tres clasificadores. Se conserva Random Forest y se informa por separado el ganador por validación cruzada.
6. Revisa métricas, matrices y errores antes de activar. Las versiones anteriores se conservan y los artefactos se validan.
7. En **Jornadas**, abre la evaluación final solo para la versión elegida. La jornada de entrega conserva el resultado de 51 consultas reservadas. Mantén las consultas y los recibos junto con la versión evaluada.

`data/team/` conserva originales y eventos por UUID; `data/training/` conserva todas las jornadas. No borres estos directorios al limpiar reportes. Ante divergencias Git, integra los registros de ambos compañeros antes de compartir; no sobrescribas sus carpetas.

Las fechas se guardan en UTC y se muestran en horario de Ciudad de México. Las quince etapas sintéticas son referencias importadas. `recibir-aportes.cmd` y `subir-aportes.cmd` están disponibles para sincronizar Git cuando el equipo decida compartir los datos por red. La herramienta local funciona con los archivos de su copia.
