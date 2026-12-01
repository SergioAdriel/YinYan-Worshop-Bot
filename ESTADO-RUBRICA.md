# Prototipo funcional — Estado al 1 de diciembre de 2026

Entrega final prevista: **4 de diciembre de 2026**. Esta matriz distingue infraestructura comprobada, datos pendientes y verificaciones de entrega; no declara terminado el proyecto.

Estados: **Cumplido**, **Pendiente de datos**, **Pendiente de verificación**, **No cumplido**.

| Requisito | Estado | Evidencia |
| --- | --- | --- |
| Dominio único y delimitado, opción B | Cumplido | docs/dominio-e-intenciones.md: soporte de computadoras, celulares y consolas. |
| Diez intenciones con significado y acciones | Cumplido | 16 intenciones en data/simulation.json y docs/dominio-e-intenciones.md. |
| Doscientos ejemplos de entrenamiento | Cumplido | 448 muestras de base y aportaciones aprobadas. |
| Veinte ejemplos por intención | Pendiente de datos | Ejemplos aprobados que faltan: 1; tabla por intención más abajo. |
| Procedencia y datos estructurados | Cumplido | JSON/CSV; base sintética identificada y eventos reales nuevos en data/team/. |
| Diversidad y revisión humana de los ejemplos nuevos | Pendiente de datos | Flujo de revisión implementado; completar y revisar las expresiones que faltan. |
| Ausencia de duplicados y etiquetas contradictorias | Cumplido | Tokenización compartida y rechazo de coincidencias con base, benchmark y prueba final; tests/example-review.test.mjs. |
| Prueba final independiente de al menos 50 consultas | Pendiente de datos | data/final-test.csv: 0 consultas; benchmark conocido separado de 80 mensajes. |
| Normalización, limpieza y caracteres especiales | Cumplido | src/preprocessing.py; web/ml.js; pruebas de paridad. |
| Tokenización y lematización ligera | Cumplido | Diccionario explícito, negación conservada y mismo proceso en entrenamiento e inferencia. |
| TF-IDF ajustado dentro de cada partición | Cumplido | Pipeline unigramas/bigramas, frecuencia sublineal y normalización L2. |
| Dos clasificadores supervisados propios | Cumplido | Naive Bayes, regresión logística y Random Forest por jornada; pipelines guardados con joblib. |
| Validación comparable y selección justificada | Cumplido | Cinco pliegues estratificados, semilla 42; ganador por F1 macro informado por separado del Random Forest elegido; benchmark y prueba final no eligen el modelo. |
| Vectorizador y clasificador almacenados | Cumplido | data/training/runs/<UUID>/: los pipelines y exportaciones JSON verificadas. |
| Accuracy, precision, recall y F1 macro | Cumplido | run.json y las tres tablas de modelos de cada jornada. |
| Dos matrices de confusión | Cumplido | JSON y figuras confusion-*.png dentro de cada jornada. |
| Tres errores reales interpretados, cuando existen | Cumplido | Errores observados en run.json, notebook y PDF; no se fabrican si hay menos. |
| Clasificación automática y respuestas coherentes | Cumplido | web/ml.js; web/dialogue.js; comprobación funcional de la versión aprobada. |
| Tres variantes de respuesta cuando corresponde | Cumplido | Modo sencillo conserva variantes sociales y orientaciones; tests/concise.test.mjs. |
| Contexto efectivo durante tres turnos | Cumplido | Equipo, falla y respuestas pendientes modifican el siguiente mensaje y el resumen. |
| Ambigüedad, desconocidos y temas ajenos | Cumplido | Aclaración incluso con clasificación confiada de una frase sin síntoma; recuperación guiada. |
| Reinicio del contexto | Cumplido | Nueva consulta y comando explícito de reinicio; historial y estado de conversación reiniciados. |
| Interfaz web funcional y móvil | Cumplido | reports/test-results.json; tests/; reports/workflow-browser-results.json |
| Guardar ejemplos antes del entrenamiento | Cumplido | UUID, autor, hora, estado y versión; eventos inmutables y persistencia tras reinicio. |
| Pendiente, aprobado y rechazado | Cumplido | Edición/retiro de pendientes y reapertura controlada de revisados; solo aprobados se entrenan. |
| Jornadas reales y numeración automática | Cumplido | Reserva exclusiva, ID único, instante UTC real y estado failed si no termina. |
| Modelos provisional, activo e histórico | Cumplido | Activación explícita, validación de artefactos y recuperación de versiones anteriores. |
| Comparación con entrenamiento anterior | Cumplido | Métricas y diferencias por jornada, sin forzar mejora ni reemplazo automático. |
| Panel de progreso y cumplimiento | Cumplido | Conteos, distribución, faltantes, versiones, fecha y estados basados en evidencia. |
| Evaluación final preparada y protegida | Cumplido | Acción explícita; mínimo 50, separación de datos y recibo semántico que impide reutilizar la prueba para comparar otra versión. |
| Cuatro responsables consistentes | Cumplido | docs/equipo.json y selector: Erick, Daniel, Sergio y Raynier; no se afirma autenticación por roles. |
| Repositorio compartible con instalación Windows | Cumplido | README, .cmd, requirements-lock.txt y ayudantes Git probados con dos clones temporales. |
| Notebook ejecutable de la versión elegida | Cumplido | notebooks/experimentacion.ipynb; --version; CV y métricas reproducidas con su instantánea. |
| PDF de máximo ocho cuartillas principales | Cumplido | docs/reporte-tecnico.pdf: 7 páginas principales; hashes en docs/pdf-verification.json. |
| URL del repositorio GitHub entregada al profesor | Pendiente de verificación | Repositorio configurado en GitHub; falta confirmar la entrega de su URL al docente. |
| Defensa y comprensión de todos los integrantes | Pendiente de verificación | Guía de demostración disponible; la presentación en vivo corresponde al equipo. |

## Distribución del dataset

| Intención | Base | Aprobados con base | Pendientes | Rechazados | Faltan para 20 |
| --- | ---: | ---: | ---: | ---: | ---: |
| saludo | 15 | 21 | 0 | 0 | 0 |
| despedida | 15 | 26 | 0 | 0 | 0 |
| ayuda | 15 | 29 | 0 | 0 | 0 |
| encendido | 15 | 34 | 0 | 0 | 0 |
| carga | 15 | 39 | 0 | 0 | 0 |
| temperatura | 15 | 29 | 0 | 0 | 0 |
| rendimiento | 15 | 36 | 0 | 0 | 0 |
| conexion | 15 | 32 | 0 | 0 | 0 |
| pantalla | 15 | 31 | 0 | 0 | 0 |
| sonido | 15 | 29 | 0 | 0 | 0 |
| almacenamiento | 15 | 29 | 0 | 0 | 0 |
| software | 15 | 26 | 0 | 0 | 0 |
| controles | 15 | 23 | 0 | 0 | 0 |
| liquidos | 15 | 23 | 0 | 0 | 0 |
| presupuesto | 15 | 22 | 0 | 0 | 0 |
| contacto | 15 | 19 | 0 | 0 | 1 |

Ejemplos aprobados de entrenamiento que faltan: **1**. Consultas de prueba final pendientes: **50**. No se agregaron muestras para aparentar cumplimiento.

## Verificación del avance

Suite de pruebas: 118/118 aprobadas, 0 fallidas, 0 omitidas.
Navegador: 12 comprobaciones aprobadas y 0 fallidas; jornadas de QA aisladas en Temp.

Modelo activo: **random_forest**, jornada **11**, UUID `894e714b-0d55-40cc-bf00-60efdd08bf57`.
Ejecución real: `2026-11-25T20:38:46.469Z` a `2026-11-25T20:39:36.318Z`; responsable `system`.
Benchmark conocido: 51/80 aciertos (63.75 %), F1 macro 67.56 %. Random Forest se conserva para inspeccionar árboles; el ganador de validación se informa por separado.

Las pruebas del sistema verifican componentes y flujos; no sustituyen la revisión lingüística, la nueva prueba reservada ni la demostración con preguntas del docente.

## Estado de las cinco áreas evaluadas

| Área | Estado actual | Pendiente o limitación |
| --- | --- | --- |
| Dataset y PLN | 448 ejemplos; 16 intenciones; PLN implementado | Faltan 1 ejemplos aprobados para completar veinte por intención y cerrar la revisión de diversidad. |
| Entrenamiento y comparación | Tres clasificadores y cinco pliegues comparables | Random Forest se conserva para inspeccionar árboles; la regresión logística tiene mejor F1 en la jornada activa. |
| Diseño conversacional | Cumplido | Mantener las comprobaciones de tres turnos, ambigüedad, temas ajenos y reinicio. |
| Evaluación experimental | Métricas y matrices de desarrollo disponibles | Prueba final independiente: 0/50 consultas. No está completada. |
| Integración y documentación | Documentos: Cumplido | Completar institución y grupo; presentar la demostración y defensa del equipo. |

Esta revisión describe evidencias y pendientes; no asigna una calificación oficial.

## Comparación adicional de Random Forest

Se compararon 6 configuraciones con cinco pliegues del entrenamiento, semilla 42 y 448 ejemplos. F1 macro medio de la configuración original: 0.5915; mejor resultado de la búsqueda: 0.5915.

Se conserva el modelo activo. La búsqueda no utiliza la prueba final ni el benchmark para elegir parámetros. Repetir un entrenamiento idéntico no aporta datos nuevos ni garantiza mejoras.

Resultados y parámetros: [forest-validation.json](reports/forest-validation.json).
