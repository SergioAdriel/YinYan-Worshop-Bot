import {loadClassifier} from './ml.js';
import {createConversation} from './dialogue.js';
import {renderDecisionMap} from './decision-map.js';
import {loadTextPreparer} from './chat-preparation.js';

const $ = id => document.getElementById(id);
let conversation, latest, prepareText, sending = false;

function message(text, role = 'assistant', safety = false) {
  const row = document.createElement('div');
  row.className = `message ${role}${safety ? ' safety' : ''}`;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  row.append(bubble);
  const messages = $('public-messages');
  messages.append(row);
  messages.scrollTop = messages.scrollHeight;
}

function reset() {
  const response = conversation.reset();
  latest = null;
  $('public-messages').replaceChildren();
  $('public-suggestions').replaceChildren();
  $('public-input').value = '';
  $('public-map').disabled = true;
  message(response.text);
}

function renderSuggestions(response) {
  const suggestions = $('public-suggestions');
  for (const text of response.suggestions || []) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.onclick = () => {
      $('public-input').value = text;
      $('public-form').requestSubmit();
    };
    suggestions.append(button);
  }
  for (const action of response.actions || []) {
    const url = new URL(action.url);
    if (url.protocol !== 'https:') continue;
    const link = document.createElement('a');
    link.href = url.href;
    link.textContent = action.label;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    suggestions.append(link);
  }
}

$('public-form').addEventListener('submit', async event => {
  event.preventDefault();
  const input = $('public-input');
  const text = input.value.trim();
  if (!text || !conversation || sending) return;
  sending = true;
  const controls = [input, $('public-send'), $('public-reset')];
  controls.forEach(control => {control.disabled = true;});
  $('public-send').textContent = 'Preparando…';
  $('public-suggestions').replaceChildren();
  $('public-map').disabled = true;
  input.value = '';
  const previous = conversation.state.stage;
  let trace = [];
  message(text, 'user');
  try {
    const reply = conversation.reply(text, (...values) => {trace = values;});
    const response = prepareText ? await reply : reply;
    const [prediction, thresholds, contextual, preparation] = trace;
    latest = [response, prediction, thresholds, previous, contextual, preparation];
    message(response.text, 'assistant', response.safety);
    renderSuggestions(response);
  } catch {
    latest = null;
    message('No pude procesar ese mensaje. Cuéntame qué falla presenta tu equipo.');
  } finally {
    sending = false;
    controls.forEach(control => {control.disabled = false;});
    $('public-map').disabled = !latest;
    $('public-send').textContent = 'Enviar';
    input.focus();
  }
});

$('public-reset').onclick = () => {if (conversation && !sending) reset();};
$('public-map').onclick = () => {
  $('decision-content').replaceChildren(renderDecisionMap(...latest));
  $('decision-dialog').showModal();
};
$('public-close').onclick = () => $('decision-dialog').close();
try {
  let classifier;
  [classifier, prepareText] = await Promise.all([loadClassifier(), loadTextPreparer()]);
  conversation = createConversation(classifier, {concise: true, prepareText});
  $('public-status').textContent = prepareText ? 'OpenAI + Random Forest · listo' : 'Random Forest · listo';
  if (prepareText) $('public-processing').textContent = 'OpenAI recibe el mensaje y, cuando aplica, la pregunta de seguimiento. Evita incluir datos personales.';
  $('public-input').disabled = false;
  $('public-send').disabled = false;
  $('public-reset').disabled = false;
  reset();
} catch {
  $('public-status').textContent = 'No se pudo cargar el modelo. Recarga la página.';
}
