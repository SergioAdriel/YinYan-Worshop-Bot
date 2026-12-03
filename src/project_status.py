"""Generate the progress summary and requirement matrix from current evidence."""
from datetime import datetime, timezone
import json
from pathlib import Path
from scripts.team_store import TeamStore
from src.training_runs import Registry, atomic_json, progress, read_json

ROOT = Path(__file__).resolve().parents[1]


def write_status():
    registry = Registry()
    snapshot = TeamStore(ROOT, registry.runtime).snapshot()
    state = progress(snapshot, registry.runtime)
    tests = read_json(ROOT / 'reports/test-results.json', {})
    browser = read_json(ROOT / 'reports/workflow-browser-results.json', {})
    delivery = read_json(ROOT / 'reports/current-delivery-verification.json', {})
    team = read_json(ROOT / 'docs/equipo.json')
    active = state['active'].get('version')
    final = state['final_evaluation']
    automated = sum(row['source'] == 'synthetic' and row['reviewed_by'] == 'system' for row in snapshot['approved_examples'])
    final_balance = 'La prueba final sigue pendiente.'
    if final:
        final_balance = (f"{final['correct']}/{final['total']} aciertos ({100 * final['metrics']['accuracy']:.2f} %). "
                         f"F1 macro {100 * final['metrics']['f1_macro']:.2f} %. "
                         f"[Resultado de la jornada](data/training/{final['result_path']}).")
    checked = {row['id']: row['status'] for row in state['rubric']}
    verified = tests.get('complete') and checked['context'] == 'Cumplido'
    functionality = 'Cumplido' if verified else 'Pendiente de verificación'
    evidence = 'reports/test-results.json; tests/; reports/workflow-browser-results.json'
    rows = [
        ('Dominio único y delimitado, opción B', 'Cumplido', 'docs/dominio-e-intenciones.md: soporte de computadoras, celulares y consolas.'),
        ('Diez intenciones con significado y acciones', 'Cumplido', f"{len(state['intents'])} intenciones en data/intenciones.json y docs/dominio-e-intenciones.md."),
        ('Doscientos ejemplos de entrenamiento', 'Cumplido' if state['counts']['approved'] >= 200 else 'Pendiente de datos', f"{state['counts']['approved']} muestras de base y aportaciones aprobadas."),
        ('Veinte ejemplos por intención', checked['dataset'], f"Ejemplos aprobados que faltan: {state['missing_examples_total']}; tabla por intención más abajo."),
        ('Procedencia y datos estructurados', 'Cumplido', 'JSON/CSV; base sintética identificada y eventos reales nuevos en data/team/.'),
        ('Diversidad y revisión humana de los ejemplos nuevos', 'Pendiente de verificación', f"Queda por confirmar la revisión humana de los datos sintéticos. Ejemplos aprobados por el sistema: {automated}."),
        ('Ausencia de duplicados y etiquetas contradictorias', functionality, 'Tokenización compartida y rechazo de coincidencias con base, benchmark y prueba final; tests/example-review.test.mjs.'),
        ('Prueba final independiente de al menos 50 consultas', checked['final'], f"data/final-test.csv contiene {state['final_test_size']} consultas reservadas. {final_balance}"),
        ('Normalización, limpieza y caracteres especiales', checked['pln'], 'src/preprocessing.py; web/ml.js; pruebas de paridad.'),
        ('Tokenización y lematización ligera', checked['pln'], 'Diccionario explícito, negación conservada y mismo proceso en entrenamiento e inferencia.'),
        ('TF-IDF ajustado dentro de cada partición', checked['pln'], 'Pipeline unigramas/bigramas, frecuencia sublineal y normalización L2.'),
        ('Dos clasificadores supervisados propios', checked['models'], 'Naive Bayes, regresión logística y Random Forest por jornada; pipelines guardados con joblib.'),
        ('Validación comparable y selección justificada', checked['models'], 'Cinco pliegues estratificados, semilla 42; ganador por F1 macro informado por separado del Random Forest elegido; benchmark y prueba final no eligen el modelo.'),
        ('Vectorizador y clasificador almacenados', functionality, 'data/training/runs/<UUID>/: los pipelines y exportaciones JSON verificadas.'),
        ('Accuracy, precision, recall y F1 macro', checked['models'], 'run.json y las tres tablas de modelos de cada jornada.'),
        ('Dos matrices de confusión', checked['models'], 'JSON y figuras confusion-*.png dentro de cada jornada.'),
        ('Tres errores reales interpretados, cuando existen', checked['models'], 'Errores observados en run.json, notebook y PDF; no se fabrican si hay menos.'),
        ('Clasificación automática y respuestas coherentes', functionality, 'web/ml.js; web/dialogue.js; comprobación funcional de la versión aprobada.'),
        ('Tres variantes de respuesta cuando corresponde', checked['context'], 'Modo sencillo conserva variantes sociales y orientaciones; tests/concise.test.mjs.'),
        ('Contexto efectivo durante tres turnos', checked['context'], 'Equipo, falla y respuestas pendientes modifican el siguiente mensaje y el resumen.'),
        ('Ambigüedad, desconocidos y temas ajenos', checked['context'], 'Aclaración incluso con clasificación confiada de una frase sin síntoma; recuperación guiada.'),
        ('Reinicio del contexto', checked['context'], 'Nueva consulta y comando explícito de reinicio; historial y estado de conversación reiniciados.'),
        ('Interfaz web funcional y móvil', functionality, evidence),
        ('Guardar ejemplos antes del entrenamiento', functionality, 'UUID, autor, hora, estado y versión; eventos inmutables y persistencia tras reinicio.'),
        ('Pendiente, aprobado y rechazado', functionality, 'Edición/retiro de pendientes y reapertura controlada de revisados; solo aprobados se entrenan.'),
        ('Jornadas reales y numeración automática', functionality, 'Reserva exclusiva, ID único, instante UTC real y estado failed si no termina.'),
        ('Modelos provisional, activo e histórico', functionality, 'Activación explícita, validación de artefactos y recuperación de versiones anteriores.'),
        ('Comparación con entrenamiento anterior', functionality, 'Métricas y diferencias por jornada, sin forzar mejora ni reemplazo automático.'),
        ('Panel de progreso y cumplimiento', functionality, 'Conteos, distribución, faltantes, versiones, fecha y estados basados en evidencia.'),
        ('Evaluación final preparada y protegida', functionality, 'Acción explícita; mínimo 50, separación de datos y recibo semántico que impide reutilizar la prueba para comparar otra versión.'),
        ('Cuatro responsables consistentes', 'Cumplido', 'docs/equipo.json y selector: Erick, Daniel, Sergio y Raynier; no se afirma autenticación por roles.'),
        ('Repositorio compartible con instalación Windows', functionality, 'README, .cmd, requirements-lock.txt y ayudantes Git probados con dos clones temporales.'),
        ('Notebook ejecutable de la versión elegida', checked['documents'], 'notebooks/experimentacion.ipynb; --version; CV y métricas reproducidas con su instantánea.'),
        ('PDF de máximo ocho cuartillas principales', checked['documents'], f"docs/reporte-tecnico.pdf: {delivery.get('main_content_pages', 'por verificar')} páginas principales; hashes en docs/pdf-verification.json."),
        ('URL del repositorio GitHub entregada al profesor', 'Pendiente de verificación', 'Repositorio configurado en GitHub; falta confirmar la entrega de su URL al docente.'),
        ('Defensa y comprensión de todos los integrantes', 'Pendiente de verificación', 'Guía de demostración disponible; la presentación en vivo corresponde al equipo.'),
    ]
    title = f"# Estado de la rúbrica al {team['fecha']}"
    lines = [title, '', f"**{team['institucion']} · Grupo {team['grupo']}**. Entrega prevista para el **4 de diciembre de 2026**.", '',
             'Estados: **Cumplido**, **Pendiente de datos**, **Pendiente de verificación**, **No cumplido**.', '',
             '| Requisito | Estado | Evidencia |', '| --- | --- | --- |']
    lines += [f'| {name} | {status} | {description} |' for name, status, description in rows]
    lines += ['', '## Distribución del dataset', '', '| Intención | Base | Aprobados con base | Pendientes | Rechazados | Faltan para 20 |', '| --- | ---: | ---: | ---: | ---: | ---: |']
    lines += [f"| {row['intent']} | {row['base']} | {row['approved']} | {row['pending']} | {row['rejected']} | {row['missing']} |" for row in state['per_intent']]
    lines += ['', f"Ejemplos aprobados de entrenamiento que faltan: **{state['missing_examples_total']}**. Consultas reservadas: **{state['final_test_size']}** (mínimo 50).", '', '## Verificación del avance', '',
              f"Suite de pruebas: {tests.get('passed', 0)}/{tests.get('tests', 0)} aprobadas, {tests.get('failed', 0)} fallidas, {tests.get('skipped', 0)} omitidas.",
              f"Navegador: {browser.get('passed', 0)} comprobaciones aprobadas y {browser.get('failed', 0)} fallidas; jornadas de QA aisladas en Temp."]
    if active:
        values = active['models'][active['selected_model']]
        lines += ['', f"Modelo activo: **{active['selected_model']}**, jornada **{active['journey']}**, UUID `{active['id']}`.",
                  f"Ejecución real: `{active['created_at']}` a `{active['finished_at']}`; responsable `{active['author']}`.",
                  f"Benchmark conocido: {values['correct']}/{values['total']} aciertos ({100*values['accuracy']:.2f} %), F1 macro {100*values['f1_macro']:.2f} %. Random Forest se conserva para inspeccionar árboles; el ganador de validación se informa por separado."]
    lines += ['', 'El entrenamiento, las pruebas y los documentos se ejecutaron en local. La revisión de diversidad, la entrega al docente y la defensa se registran por separado.', '']
    lines += ['## Estado de las cinco áreas evaluadas', '',
              '| Área | Estado actual | Pendiente o limitación |',
              '| --- | --- | --- |',
              f"| Dataset y PLN | {state['counts']['approved']} ejemplos, {len(state['per_intent'])} intenciones y PLN implementado | {state['missing_examples_total']} ejemplos faltantes para el mínimo. Queda por confirmar la revisión humana de los datos sintéticos. |",
              '| Entrenamiento y comparación | Tres clasificadores y cinco pliegues comparables | Random Forest se conserva para inspeccionar árboles; la regresión logística tiene mejor F1 en la jornada activa. |',
              f"| Diseño conversacional | {checked['context']} | Mantener las comprobaciones de tres turnos, ambigüedad, temas ajenos y reinicio. |",
              f"| Evaluación experimental | Métricas y matrices de desarrollo disponibles. {final_balance} | Las consultas finales sintéticas requieren revisión humana si se presentan como evidencia de diversidad lingüística. |",
              f"| Integración y documentación | Documentos: {checked['documents']} | Confirmar la entrega de la URL y presentar la demostración y defensa del equipo. |", '',
              'Esta revisión describe evidencias y pendientes; no asigna una calificación oficial.', '']
    forest = read_json(ROOT / 'reports/forest-validation.json', {})
    if forest.get('version_id') == registry.active_id() and forest.get('configurations'):
        baseline = forest['configurations'][0]
        selected = next(row for row in forest['configurations'] if row['configuration'] == forest['selected_configuration'])
        lines += ['## Comparación adicional de Random Forest', '',
                  f"Se compararon {len(forest['configurations'])} configuraciones con cinco pliegues del entrenamiento, semilla 42 y {forest['training_count']} ejemplos. F1 macro medio de la configuración original: {baseline['f1_macro_mean']:.4f}; mejor resultado de la búsqueda: {selected['f1_macro_mean']:.4f}.", '',
                  'Se conserva el modelo activo. La búsqueda no utiliza la prueba final ni el benchmark para elegir parámetros. Repetir un entrenamiento idéntico no aporta datos nuevos ni garantiza mejoras.', '',
                  'Resultados y parámetros: [forest-validation.json](reports/forest-validation.json).', '']
    (ROOT / 'ESTADO-RUBRICA.md').write_text('\n'.join(lines), encoding='utf-8')
    atomic_json(ROOT / 'reports/project-status.json', {'generated_at': datetime.now(timezone.utc).isoformat(),
        'active_id': registry.active_id(), 'requirements': [{'requirement': name, 'status': status, 'evidence': description} for name, status, description in rows],
        'progress': state})
    return state


if __name__ == '__main__':
    print(json.dumps(write_status()['counts'], ensure_ascii=True))
