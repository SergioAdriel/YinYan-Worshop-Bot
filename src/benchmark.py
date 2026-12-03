"""Development benchmarks for the original and expanded intent catalogs."""
from collections.abc import Iterable
import csv
from pathlib import Path

from src.preprocessing import tokenize

ROOT = Path(__file__).resolve().parents[1]
BASE_EVALUATION = ROOT / 'data/test.csv'
EXPANDED_EVALUATION = ROOT / 'data/test-ampliado.csv'


def evaluation_spec(labels: Iterable[str]):
    if 'fuera_contexto' in labels:
        return EXPANDED_EVALUATION, 85
    return BASE_EVALUATION, 80


def read_evaluation(training):
    labels = {row['intent'] for row in training}
    path, size = evaluation_spec(labels)
    with path.open(encoding='utf-8-sig', newline='') as stream:
        evaluation = list(csv.DictReader(stream))
    if len(evaluation) != size or {row['intent'] for row in evaluation} != labels:
        raise ValueError(f'La evaluación debe contener {size} consultas y las mismas categorías del entrenamiento.')
    keys = {' '.join(tokenize(row['text'])) for row in training}
    for row in evaluation:
        if ' '.join(tokenize(row['text'])) in keys:
            raise ValueError(f"La consulta de evaluación aparece en entrenamiento: {row['text']}")
    return evaluation
