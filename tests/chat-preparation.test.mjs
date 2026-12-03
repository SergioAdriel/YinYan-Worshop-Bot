import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chatPreparationEnabled, prepareChatText} from '../scripts/chat-preparation.mjs';
import {loadTextPreparer} from '../web/chat-preparation.js';
import {createConversation} from '../web/dialogue.js';
import {createClassifier} from '../web/ml.js';

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const {active_id: version} = await readJson('../data/training/active.json');
const classifier = createClassifier(await readJson(`../data/training/runs/${version}/model.json`));

test('Prepara el texto antes del TF-IDF y el bosque, conserva el caso y vuelve a empezar tras reiniciar', async () => {
  const raw = 'la plei se pone como comal';
  const prepared = 'La consola PlayStation se calienta mucho';
  const calls = [];
  const prepareText = await loadTextPreparer(async (path, options) => {
    if (path === './chat-config.json') return Response.json({openai: true});
    assert.equal(path, './api/chat/prepare');
    assert.equal(options.method, 'POST');
    const input = JSON.parse(options.body);
    calls.push(input);
    const text = { [raw]: prepared, 'nomás en partidas largas': 'Solo se calienta al jugar', nel: 'No' }[input.message] || input.message;
    return Response.json({text, model: 'modelo-de-prueba'});
  });
  const chat = createConversation(classifier, {concise: true, prepareText});
  const seen = [];
  const inspect = (...args) => seen.push(args);
  const first = await chat.reply(raw, inspect);
  assert.equal(first.context.device, 'consola');
  assert.equal(first.context.issue, 'temperatura');
  assert.equal(first.context.stage, 'pregunta_1');
  assert.deepEqual(seen[0][0].tokens, classifier.tokenize(prepared));
  assert.ok(seen[0][0].treePaths.length > 0);
  assert.equal(seen[0][3].text, prepared);
  assert.equal(chat.state.history[0].text, raw);
  assert.deepEqual(calls[0], {message: raw, question: null});

  assert.equal((await chat.reply('nomás en partidas largas', inspect)).context.stage, 'pregunta_2');
  assert.deepEqual(calls[1], {message: 'nomás en partidas largas', question: first.text});
  assert.equal(seen[1][2], true);
  assert.deepEqual(seen[1][0].tokens, classifier.tokenize(`${prepared}\nSolo se calienta al jugar`));
  assert.equal((await chat.reply('nel', inspect)).context.stage, 'orientacion');
  assert.match(chat.getSummary(), /la plei se pone como comal/);

  await chat.reply('Nueva conversación');
  const fresh = await chat.reply('Mi laptop no enciende', inspect);
  assert.equal(fresh.context.issue, 'encendido');
  assert.equal(fresh.context.device, 'computadora');
  assert.deepEqual(calls[3], {message: 'Mi laptop no enciende', question: null});
  assert.equal(calls.length, 4);
  assert.deepEqual(seen.at(-1)[0].tokens, classifier.tokenize('Mi laptop no enciende'));
});

test('Con errores de OpenAI se usa el texto original y las alertas explícitas se resuelven de inmediato', async () => {
  let requests = 0;
  const chat = createConversation(classifier, {prepareText: async () => {requests++; throw new Error('sin conexión');}});
  let trace;
  const response = await chat.reply('Mi celular no carga', (...args) => {trace = args;});
  assert.equal(response.intent, 'carga');
  assert.deepEqual(trace[0].tokens, classifier.tokenize('Mi celular no carga'));
  assert.deepEqual(trace[3], {unavailable: true});
  const safety = chat.reply('Mi celular tiene la batería hinchada');
  assert.equal(safety.safety, true);
  assert.equal(requests, 1);
});

test('El adaptador usa Responses con salida estructurada y oculta errores del proveedor', async t => {
  const before = process.env.OPENAI_API_KEY;
  const flagBefore = process.env.YINYAN_ENABLE_OPENAI;
  process.env.OPENAI_API_KEY = 'prueba-local';
  delete process.env.YINYAN_ENABLE_OPENAI;
  t.after(() => {
    if (before === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = before;
    if (flagBefore === undefined) delete process.env.YINYAN_ENABLE_OPENAI;
    else process.env.YINYAN_ENABLE_OPENAI = flagBefore;
  });
  assert.equal(chatPreparationEnabled(), false);
  process.env.YINYAN_ENABLE_OPENAI = '1';
  const input = {message: 'mi lap no da señales de vida', question: null};
  const result = await prepareChatText(input, async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization, 'Bearer prueba-local');
    const payload = JSON.parse(options.body);
    assert.equal(payload.store, false);
    assert.equal(payload.text.format.strict, true);
    assert.deepEqual(JSON.parse(payload.input), {mensaje: input.message, pregunta_anterior: null});
    return Response.json({status: 'completed', output: [
      {type: 'reasoning'},
      {type: 'message', role: 'assistant', content: [{type: 'output_text', text: '{"text":"Mi laptop no enciende"}'}]},
    ]});
  });
  assert.equal(result.text, 'Mi laptop no enciende');
  await assert.rejects(prepareChatText(input, async () => Response.json({error: 'detalle interno'}, {status: 429})), {status: 502, message: 'No se pudo preparar el mensaje con OpenAI.'});
});
