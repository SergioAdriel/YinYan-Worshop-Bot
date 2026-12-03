"""Compara configuraciones con CV del entrenamiento y guarda una candidata provisional.

No abre la prueba final ni usa el benchmark para elegir parámetros. La activación
de la candidata es un paso posterior a la revisión de sus resultados.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


def main():
    import argparse
    import json
    from datetime import datetime, timezone
    import sklearn
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.model_selection import StratifiedKFold, cross_validate
    from scripts.team_store import TeamStore
    from src.training_data import make_pipeline
    from src.training_runs import Registry, FOREST_PARAMS, atomic_json, read_json

    registry = Registry()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--version', help='Jornada congelada que se compara. Por defecto se usa la activa.')
    args = parser.parse_args()
    version_id = args.version or registry.active_id()
    if not version_id:
        raise ValueError('Se necesita una jornada con instantánea.')
    registry.validate_artifacts(version_id)
    frozen = read_json(registry.run_folder(version_id) / 'snapshot.json')
    current = TeamStore(ROOT, registry.runtime).snapshot()
    if current['approved_revision'] != frozen['approved_revision']:
        raise ValueError('Hay ejemplos aprobados nuevos. Entrena esa revisión antes de comparar esta instantánea.')
    rows = frozen['training_examples']
    texts, targets = [r['text'] for r in rows], [r['intent'] for r in rows]
    variants = [{}, {'max_features': .25}, {'max_features': .5}, {'max_features': 1.0},
                {'max_features': .5, 'class_weight': 'balanced'},
                {'max_features': .5, 'min_samples_leaf': 2}]
    folds = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    results = []
    for index, variant in enumerate(variants):
        parameters = {**FOREST_PARAMS, **variant}
        scores = cross_validate(make_pipeline(RandomForestClassifier(**parameters)), texts, targets,
                                cv=folds, scoring={'f1_macro': 'f1_macro', 'accuracy': 'accuracy'}, n_jobs=1)
        row = {'configuration': index + 1, 'parameters': parameters,
               'f1_macro_mean': float(scores['test_f1_macro'].mean()),
               'f1_macro_std': float(scores['test_f1_macro'].std()),
               'accuracy_mean': float(scores['test_accuracy'].mean()),
               'fold_f1_macro': scores['test_f1_macro'].tolist()}
        results.append(row)
        print(json.dumps(row), flush=True)
    best = max(results, key=lambda row: row['f1_macro_mean'])
    report = {'generated_at': datetime.now(timezone.utc).isoformat(), 'version_id': version_id,
              'approved_revision': frozen['approved_revision'], 'training_count': len(rows),
              'sklearn_version': sklearn.__version__, 'selection': 'Mayor F1 macro medio en cinco pliegues estratificados del entrenamiento; semilla 42.',
              'final_holdout_used': False, 'benchmark_used_for_selection': False,
              'configurations': results, 'selected_configuration': best['configuration'],
              'candidate_id': None,
              'limitations': 'La búsqueda utiliza los mismos datos de desarrollo; su mejor CV no estima por sí sola la generalización. Hace falta la prueba final reservada.'}
    path = ROOT / 'reports/forest-validation.json'
    atomic_json(path, report)
    if best['f1_macro_mean'] > results[0]['f1_macro_mean']:
        reserved = registry.reserve(current, 'system', forest_parameters=best['parameters'])
        report['candidate_id'] = reserved['id']
        atomic_json(path, report)
        candidate = registry.train(reserved['id'])
        assert candidate['protocol']['parameters']['random_forest'] == best['parameters']
        assert abs(candidate['cv']['random_forest']['f1_macro_mean'] - best['f1_macro_mean']) < 1e-10
        report['candidate_status'] = candidate['status']
        report['candidate_journey'] = candidate['journey']
        report['benchmark_after_selection'] = {name: {'accuracy': metrics['accuracy'], 'correct': metrics['correct'], 'total': metrics['total']} for name, metrics in candidate['models'].items()}
        report['activation'] = 'Provisional: el modelo activo anterior se conserva.'
        atomic_json(path, report)
    print(json.dumps({'report': str(path.relative_to(ROOT)), 'selected_configuration': best['configuration'],
                      'baseline_f1_macro': results[0]['f1_macro_mean'], 'best_f1_macro': best['f1_macro_mean'],
                      'candidate_id': report['candidate_id']}, ensure_ascii=True), flush=True)


if __name__ == '__main__':
    main()
