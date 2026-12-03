import {OUTSIDE_CONTEXT} from './dialogue.js';

/** Representa los valores reales de inferencia sin modificar la predicción. */
export function renderDecisionMap(response, prediction, thresholds = {}, previousStage = 'inicio', contextual = false, preparation) {
  const el = (tag, cls, text) => {const n = document.createElement(tag); n.className = cls; if (text !== undefined) n.textContent = text; return n;};
  const pct = x => `${(100 * (x || 0)).toFixed(1)} %`;
  const map = el('div', 'decision-map');
  const hero = el('header', 'forest-hero');
  hero.append(el('span', 'forest-eyebrow', 'DEL MENSAJE A LA RESPUESTA'), el('h3', '', 'Dentro del bosque'), el('p', '', 'Cada árbol recorre condiciones sobre el texto. El bosque promedia las probabilidades de sus hojas.')); map.append(hero);
  if (prediction) {
    const pipeline = el('ol', 'forest-pipeline');
    const model = {random_forest: 'Random Forest', logistic_regression: 'Regresión logística', naive_bayes: 'Naive Bayes'}[prediction.model] || 'Clasificador';
    const steps = [preparation?.model ? 'Preparación con OpenAI' : 'Texto del usuario', 'Vector TF-IDF', model, 'Respuesta con contexto'];
    steps.forEach(text => {
      const step = el('li', '');
      step.append(el('strong', '', text));
      pipeline.append(step);
    });
    map.append(pipeline);
    const input = el('section', 'forest-section');
    input.append(el('h4', '', contextual ? 'Términos del caso actual' : 'Términos de este mensaje'));
    if (preparation?.text) input.append(el('p', 'forest-caption', `Texto preparado por ${preparation.model} · ${preparation.text}`));
    else if (preparation?.model) input.append(el('p', 'forest-caption', `Se usó el mensaje original tras consultar a ${preparation.model}.`));
    else if (preparation?.unavailable) input.append(el('p', 'forest-caption', 'OpenAI no estuvo disponible. Se usó el mensaje original de este turno.'));
    const tokens = el('div', 'forest-tokens'); (prediction.tokens || []).forEach(t => tokens.append(el('span', '', t)));
    input.append(tokens, el('p', 'forest-caption', 'Las palabras y pares de palabras se convierten en valores TF-IDF usando el vocabulario del entrenamiento.')); map.append(input);
    const distribution = el('section', 'forest-section'); distribution.append(el('h4', '', 'Resultado del clasificador'));
    for (const alternative of prediction.alternatives || []) {const row = el('div', 'forest-probability'); const track = el('div', 'forest-track'), bar = el('span', ''); bar.style.width = `${100 * alternative.confidence}%`; track.append(bar); row.append(el('strong', '', alternative.intent), track, el('span', '', pct(alternative.confidence))); distribution.append(row);} map.append(distribution);
    const paths = prediction.treePaths || [];
    if (paths.length) {
      const forest = el('section', 'forest-section'); forest.append(el('h4', '', `Explora los ${paths.length} árboles`), el('p', 'forest-caption', 'Selecciona un árbol para seguir su recorrido real. El verde indica coincidencia de su clase principal con la del bosque. El resultado promedia probabilidades, no votos simples.'));
      const grid = el('div', 'forest-grid'), detail = el('div', 'forest-detail'), buttons = [];
      function select(index) {
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
        detail.replaceChildren(el('h4', '', `Árbol ${index + 1} · ruta hasta la hoja`)); const route = el('ol', 'forest-route');
        for (const step of paths[index].steps) {const item = el('li', 'forest-node'); item.append(el('strong', '', `¿Cuánto pesa «${step.term}»?`), el('span', '', `TF-IDF ${step.value.toFixed(5)} ${step.goesLeft ? '≤' : '>'} ${step.threshold.toFixed(5)}`), el('small', '', `Rama ${step.goesLeft ? 'izquierda' : 'derecha'}`)); route.append(item);}
        const leaf = paths[index].probabilities.map((value, i) => ({value, intent: prediction.classes[i]})).sort((a,b) => b.value - a.value);
        const end = el('li', 'forest-node forest-leaf'); end.append(el('strong', '', 'Hoja alcanzada'), el('span', '', leaf.filter(x => x.value > 0).slice(0,3).map(x => `${x.intent}: ${pct(x.value)}`).join(' · '))); route.append(end); detail.append(route);
      }
      paths.forEach((path, i) => {const top = path.probabilities.indexOf(Math.max(...path.probabilities)); const agrees = prediction.classes[top] === prediction.intent; const button = el('button', `forest-tree${agrees ? ' agrees' : ''}`, String(i + 1).padStart(2,'0')); button.type = 'button'; button.title = `Árbol ${i + 1}: ${prediction.classes[top]}`; button.setAttribute('aria-label', button.title); button.addEventListener('click', () => select(i)); buttons.push(button); grid.append(button);}); forest.append(grid, detail); select(0); map.append(forest);
    }
    const gates = el('section', 'forest-section'); gates.append(el('h4', '', 'Filtros de confianza')); const cards = el('div', 'forest-gates');
    for (const [name, value, minimum] of [['Confianza', prediction.confidence, thresholds.confidence], ['Margen entre las dos primeras', prediction.margin, thresholds.margin], ['Vocabulario reconocido', prediction.knownRatio, thresholds.knownRatio]]) {const pass = value >= minimum, card = el('div', `forest-gate ${pass ? 'pass' : 'fail'}`); card.append(el('span', '', name), el('strong', '', pct(value)), el('small', '', `${pass ? 'Cumple' : 'Pide aclaración'} · mínimo ${pct(minimum)}`)); cards.append(card);}
    gates.append(cards, el('p', 'forest-caption', prediction.accepted ? 'La predicción supera los filtros. El gestor de diálogo decide cómo utilizarla.' : 'La predicción no supera todos los filtros. El gestor de diálogo decide si puede responder con el contexto o con una regla.')); map.append(gates);
  } else map.append(el('p', 'forest-section', response.safety ? 'Una regla de seguridad respondió antes de clasificar.' : 'Este turno no necesitó clasificación.'));
  const outside = response.intent === OUTSIDE_CONTEXT;
  const outcome = el('section', 'forest-outcome');
  outcome.append(el('span', 'forest-eyebrow', 'RESPUESTA CON CONTEXTO'), el('h4', '', outside ? 'Fuera de contexto' : response.intent || 'aclaración'), el('p', '', `${previousStage} → ${response.context?.stage || 'respuesta'}`));
  if (outside && (!prediction?.accepted || prediction.intent !== OUTSIDE_CONTEXT)) outcome.append(el('p', '', 'El gestor de diálogo identificó un tema ajeno al soporte del taller.'));
  outcome.append(el('p', '', response.text)); map.append(outcome); return map;
}
