# YinYan Workshop: chatbot de soporte técnico informático

Desarrollador principal: Sergio Adriel Muñoz Camarena
Integrantes declarados: Erick Mendoza Mendoza; Daniel Gibran Luciano Tellez; Sergio Adriel Muñoz Camarena; Raynier Jetsahe Torres Flores
Grupo: 1959 · Inteligencia Artificial
Institución: FES Aragón
Docente: VICTOR MANUEL SANCHEZ SANCHEZ
Fecha de corte: 3 de diciembre de 2026
Entrega final prevista: 4 de diciembre de 2026

Siete páginas principales, además de portada y referencias.

## 1. Problema, objetivo y organización

YinYan Workshop es un prototipo de soporte técnico informático, correspondiente a la opción B. Su objetivo es interpretar consultas sobre computadoras, celulares y consolas, formular preguntas breves y ofrecer comprobaciones externas o derivación al taller.

El alcance comprende fallas de encendido, carga, temperatura, rendimiento, conexión, pantalla, sonido, almacenamiento, software, controles y líquidos, además de saludo, despedida, ayuda, presupuesto y contacto. No confirma componentes dañados ni promete reparaciones, precios o citas.

El equipo está integrado por Erick Mendoza Mendoza y Daniel Gibran Luciano Tellez, responsables de construir y revisar el dataset; Sergio Adriel Muñoz Camarena, desarrollador principal del chatbot, el gestor y la interfaz; y Raynier Jetsahe Torres Flores, responsable de integración, entrenamiento, comparación y verificación. Esta distribución corresponde a la indicada por el equipo; la bitácora conserva las aportaciones y ejecuciones verificables sin asignar cantidades históricas individuales.

La aplicación separa clasificación supervisada, gestor de diálogo e interfaz. El aprendizaje consiste en ajustar TF-IDF y el clasificador a ejemplos etiquetados; las respuestas provienen de plantillas.

La base inicial y sus quince cortes acumulativos son sintéticos. Cada jornada de entrenamiento registra su fecha, responsable, versión de datos y resultados. La entrega final está prevista para el 4 de diciembre de 2026.

La herramienta local utiliza Node.js o Python en 127.0.0.1 para revisar ejemplos, entrenar y conservar consultas. La exportación pública de dist/ ejecuta el clasificador y el diálogo dentro del navegador, sin API ni acceso al historial del equipo. scripts/build.mjs prepara esta web para alojamiento estático. Las conversaciones públicas permanecen en memoria durante la sesión.

## 2. Dataset, intenciones y procedencia

La versión evaluada utiliza 240 ejemplos sintéticos de base y 229 ejemplos adicionales activos: 469 en total, distribuidos entre 17 intenciones. La evaluación contiene 85 consultas adicionales, separadas del ajuste. La tabla muestra los datos efectivos de esta ejecución.

Todas las categorías alcanzan el mínimo de 20 ejemplos por intención.

Las etiquetas representan necesidades comunicativas distintas; el equipo es una entidad del contexto, no una clase adicional. Su significado y acción se describen en docs/dominio-e-intenciones.md. Los ejemplos están en JSON y las consultas de evaluación en CSV.

La base y sus quince etapas contienen ejemplos sintéticos de práctica. Algunas entradas contienen faltas, abreviaturas y acentos omitidos para representar redacciones de práctica; las respuestas mantienen buena ortografía. La revisión humana de pertinencia y diversidad debe documentarse antes de presentar el corpus como validado por el equipo.

Los archivos de data/team/ contienen las aportaciones nuevas por responsable. Empiezan pendientes y pueden aprobarse o rechazarse después de revisar texto, etiqueta y diversidad. Solo los aprobados se incorporan a la siguiente jornada. La edición y retirada de pendientes conserva eventos; un ejemplo revisado debe reabrirse antes de cambiarlo. Se detectan duplicados normalizados y etiquetas contradictorias, sin tratar las respuestas del bot como etiquetas verdaderas.

| Intención | Entrenamiento | Evaluación |
| --- | ---: | ---: |
| almacenamiento | 29 | 5 |
| ayuda | 29 | 5 |
| carga | 39 | 5 |
| conexion | 32 | 5 |
| contacto | 20 | 5 |
| controles | 23 | 5 |
| despedida | 26 | 5 |
| encendido | 34 | 5 |
| fuera_contexto | 20 | 5 |
| liquidos | 23 | 5 |
| pantalla | 31 | 5 |
| presupuesto | 22 | 5 |
| rendimiento | 36 | 5 |
| saludo | 21 | 5 |
| software | 26 | 5 |
| sonido | 29 | 5 |
| temperatura | 29 | 5 |

## 3. Preparación de texto y entrenamiento

Se convierte a minúsculas, se aplica Unicode NFD, se retiran diacríticos y se tokeniza con [a-z0-9]+. Se elimina puntuación y una lista breve de palabras vacías, conservando «no». Un diccionario explícito ofrece lematización ligera de flexiones frecuentes; no es un analizador morfológico completo.

TF-IDF representa unigramas y bigramas, con frecuencia sublineal, IDF suavizado y normalización L2. El vocabulario y el IDF se aprenden exclusivamente con cada partición de entrenamiento. Python y JavaScript comparten las decisiones de preparación e inferencia, verificadas mediante pruebas de paridad.

Se comparan Multinomial Naive Bayes (alpha=0.25), regresión logística (C=8, max_iter=2000) y Random Forest (48 árboles, semilla 42) con los mismos ejemplos y TF-IDF. Se utilizan cinco pliegues estratificados con mezcla y semilla 42. El vectorizador se ajusta dentro de cada pliegue y el F1 macro promedio identifica al ganador de validación.

Naive Bayes: F1 macro 0.6547 ± 0.0327; Regresión logística: F1 macro 0.7009 ± 0.0546; Random Forest: F1 macro 0.5532 ± 0.0363. El ganador de validación es Regresión logística. La versión documentada contiene Random Forest, UUID 931b1de9-37c9-4424-85aa-46d22c7ec09a. Random Forest se conserva para inspeccionar rutas, condiciones TF-IDF y probabilidades de hojas. Esta elección educativa no implica mayor rendimiento: la regresión logística obtiene mejor F1 en esta jornada. Cada jornada conserva modelos, vectorizadores, parámetros, métricas y matrices. La activación es explícita y valida sus artefactos.

La validación usa particiones del entrenamiento. El benchmark de 85 consultas se usa para describir el desempeño de desarrollo. La prueba final se abre cuando ya están congelados la versión y sus parámetros.

La curva de la base va de 16 ejemplos y 13/80 aciertos en la etapa inicial a 240 ejemplos y 69/80 en la etapa 15. Cada etapa ajusta un modelo real con los ejemplos acumulados; no se agregan errores aleatorios ni se fija un porcentaje de éxito.

## 4. Resultados de la versión actual

Las cuatro métricas se calculan sobre la categoría más probable de cada consulta: accuracy, precision macro, recall macro y F1 macro. Los promedios macro asignan el mismo peso a cada intención. La tabla compara los algoritmos ajustados con el corpus actual.

El modelo activo es Random Forest; el ganador por F1 macro de validación es Regresión logística. El porcentaje de esta tabla mide clasificación, no calidad de reparación ni probabilidad de diagnóstico físico correcto.

En desarrollo, el Random Forest acierta 51/85 etiquetas. Su F1 macro es 55.32% en validación cruzada y 63.08% en el benchmark.

Con confianza mínima 0.24, margen 0.045 y cobertura léxica 0.20, el modelo activo acepta directamente 69/85 consultas. Entre las aceptadas acierta 50. En el resto puede pedir aclaración. Cobertura de aceptación y accuracy global son medidas diferentes: se cuenta una categoría más probable incluso cuando se rechaza para conversar.

Las matrices usan etiqueta real en filas y predicción en columnas. Las celdas fuera de la diagonal muestran confusiones; sus imágenes originales y valores están disponibles en reports/ y en el notebook para ampliarlos. La variación de los resultados al agregar ejemplos no garantiza una mejora con usuarios reales.

| Modelo | Accuracy | Precision macro | Recall macro | F1 macro |
| --- | ---: | ---: | ---: | ---: |
| Naive Bayes | 82.35% | 87.22% | 82.35% | 83.33% |
| Regresión logística | 83.53% | 86.86% | 83.53% | 83.73% |
| Random Forest | 60.00% | 78.53% | 60.00% | 63.08% |

![current-confusion-naive_bayes](../reports/current-confusion-naive_bayes.png)

![current-confusion-logistic_regression](../reports/current-confusion-logistic_regression.png)

![current-confusion-random_forest](../reports/current-confusion-random_forest.png)

## 5. Diálogo, interfaz y colaboración local

El flujo recibe el mensaje, prepara el texto, clasifica la intención, consulta el estado, selecciona una respuesta y actualiza el contexto. El estado conserva dispositivo, falla, pregunta pendiente y respuestas previas. Una respuesta como «sí» completa la comprobación pendiente y modifica la orientación posterior.

El gestor conserva el equipo y la falla después de dar orientación. Los mensajes ambiguos o ajenos al caso retoman una pregunta sobre la falla identificada. Una falla nueva descrita por el usuario puede abrir otro diagnóstico. Las opciones guiadas distinguen un reinicio del equipo de un parpadeo de pantalla.

Las frases desconocidas, ambiguas o con baja confianza provocan aclaraciones o una explicación del alcance. Las opciones elegidas se registran como decisión del usuario; no se cuentan como aciertos del clasificador. Nueva consulta elimina el contexto. Las alertas de líquido o batería dañada priorizan detener el uso y acudir a revisión.

La interfaz se organiza en Chat, Consultas, Ejemplos y entrenar, Jornadas y Progreso. Se revisa el texto y su etiqueta antes de entrenar. La nueva jornada puede probarse antes de activarla.

data/team/ guarda consultas, ejemplos y revisiones con identificador, responsable y fecha UTC. La página muestra la hora de Ciudad de México. data/training/ conserva instantáneas, modelos y resultados. El selector atribuye los registros a un responsable.

El arranque normal y la evaluación de entrega usan TF-IDF y Random Forest en local. La preparación con OpenAI se habilita únicamente con la opción explícita de arranque y queda fuera de estas métricas.

## 6. Pruebas funcionales y errores observados

Las pruebas de tests/ comprueban contexto, reinicio, aclaraciones, paridad, persistencia y servidores. El registro reports/current-dialogue-results.json contiene 8/8 casos funcionales aprobados con el modelo actual, transcripciones de varios turnos y seis consultas de sondeo nuevas respecto al entrenamiento. Este archivo se distingue de la evidencia del experimento anterior. La suite registró 124/124 pruebas aprobadas, 0 fallidas y 0 omitidas, con ejecución terminada el 2026-12-03T22:44:23.045Z. El flujo de navegador registra 12 comprobaciones aprobadas y 0 fallidas; su alcance y fecha están en reports/workflow-browser-results.json.

Las comprobaciones distinguen pruebas aisladas del gestor con clasificación inyectada de pruebas con un modelo real. Se cubren paráfrasis, mensajes nuevos, tres turnos, ambigüedad, consultas fuera del dominio, recuperación de consultas y reinicio del contexto.

Los casos siguientes son errores observados del clasificador seleccionado, hasta tres de categorías distintas cuando existen. Las interpretaciones ayudan a discutir cobertura léxica y contexto; no se reutilizan estas frases como entrenamiento para mejorar artificialmente el mismo conjunto de evaluación. Si no se observan tres errores, se informa la cantidad disponible.

### Error 1 · Random Forest · evaluación de desarrollo

Mensaje: «Buenísima tarde, gente del taller».

Etiqueta esperada: saludo; predicción: contacto. Una fórmula de saludo coloquial no siempre comparte los términos más frecuentes del entrenamiento. Resultado observado: contacto; etiqueta esperada: saludo. Si la confianza es insuficiente, el gestor pide aclaración; una etiqueta incorrecta no implica que siempre se haya mostrado una orientación incorrecta.

### Error 2 · Random Forest · evaluación de desarrollo

Mensaje: «Se resolvió mi duda, te agradezco».

Etiqueta esperada: despedida; predicción: contacto. Un cierre indirecto sin fórmulas habituales puede carecer de las señales léxicas aprendidas. Resultado observado: contacto; etiqueta esperada: despedida. Si la confianza es insuficiente, el gestor pide aclaración; una etiqueta incorrecta no implica que siempre se haya mostrado una orientación incorrecta.

### Error 3 · Random Forest · evaluación de desarrollo

Mensaje: «Antes de comenzar, dime para qué sirves».

Etiqueta esperada: ayuda; predicción: contacto. Las peticiones generales y la cortesía comparten palabras; la intención pragmática depende de la frase completa. Resultado observado: contacto; etiqueta esperada: ayuda. Si la confianza es insuficiente, el gestor pide aclaración; una etiqueta incorrecta no implica que siempre se haya mostrado una orientación incorrecta.

## 7. Conclusiones, pendientes y reproducción

El prototipo integra un clasificador supervisado propio, un proceso de preparación reproducible, contexto conversacional y una interfaz local que permite revisión humana y entrenamiento colaborativo. La comparación actual de tres algoritmos y sus métricas permite explicar sus diferencias sin confundirlas con las de versiones anteriores.

Todas las categorías alcanzan el mínimo de 20 ejemplos por intención. Quedan por confirmar la revisión humana de los datos sintéticos, la entrega de la URL al docente y la defensa del equipo.

Prueba final reservada y ejecutada localmente: 40/51 aciertos, accuracy 78.43%, precisión macro 77.06%, recall macro 78.43% y F1 macro 76.51%. Las consultas son sintéticas y fueron preparadas con Codex. El resultado mide el clasificador en este conjunto reservado. En fuera_contexto, el clasificador acertó 0/3; las reglas de alcance se evalúan por separado en el chat.

iniciar.cmd abre el servidor local. reproducir-notebook.cmd y generar-reporte.cmd actualizan los documentos de la jornada activa. La prueba final y su recibo se conservan con la versión evaluada.

El notebook registra 13/13 celdas ejecutadas, 4 salidas PNG y 0 errores de ejecución.

![Evolución por etapas](../reports/current-learning-curve.png)

## Referencias

Consigna del curso. Proyecto Final I: Chatbot Inteligente mediante Aprendizaje Automático. Documento proporcionado por el usuario; entrega indicada el 4 de diciembre.

scikit-learn. User Guide: extracción de características textuales, pipelines, validación cruzada y métricas de clasificación. https://scikit-learn.org/stable/user_guide.html

Pedregosa, F. et al. (2011). Scikit-learn: Machine Learning in Python. Journal of Machine Learning Research, 12, 2825–2830. https://jmlr.org/papers/v12/pedregosa11a.html

Python Software Foundation. Documentación de Python y http.server. https://docs.python.org/3/library/http.server.html

YinYan Workshop. Perfil de contacto proporcionado: https://www.instagram.com/yinyan_workshop/. No se usó como fuente de consultas de entrenamiento.

Fuentes: instantánea de la jornada 931b1de9-37c9-4424-85aa-46d22c7ec09a; data/simulation.json y data/team/; src/training_runs.py y src/preprocessing.py; web/ml.js y web/dialogue.js; reports/current-experiment.json y sus figuras; tests/; notebooks/experimentacion.ipynb. Clasificador documentado: Random Forest.
