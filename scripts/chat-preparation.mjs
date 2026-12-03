import {readFileSync} from 'node:fs';
import {apiError} from './team-store.mjs';

const config = JSON.parse(readFileSync(new URL('./chat-preparation.json', import.meta.url), 'utf8'));
const apiKey = () => process.env.YINYAN_ENABLE_OPENAI === '1' ? process.env.OPENAI_API_KEY?.trim() : undefined;
export const chatPreparationEnabled = () => Boolean(apiKey());

export async function prepareChatText({message, question}, request = fetch) {
  const key = apiKey();
  if (!key) throw apiError('OpenAI no está configurado.', 503);
  if (typeof message !== 'string' || !message.trim() || message.length > 1500
      || (question != null && (typeof question !== 'string' || question.length > 400))) {
    throw apiError('El mensaje o la pregunta anterior no son válidos.');
  }

  const model = process.env.OPENAI_MODEL?.trim() || config.defaultModel;
  try {
    const response = await request('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({
        model, store: false, max_output_tokens: 800,
        ...(model === config.defaultModel && {reasoning: {effort: 'none'}}),
        instructions: config.instructions.join('\n'),
        input: JSON.stringify({mensaje: message, pregunta_anterior: question ?? null}),
        text: {format: config.format},
      }),
    });
    if (!response.ok) throw new Error('Error de OpenAI');
    const data = await response.json();
    const output = data.output?.filter(item => item.type === 'message' && item.role === 'assistant')
      .flatMap(item => item.content).find(item => item.type === 'output_text');
    if (data.status !== 'completed' || !output) throw new Error('Respuesta incompleta');
    const prepared = JSON.parse(output.text).text;
    if (typeof prepared !== 'string' || !prepared.trim() || prepared.length > 1500) throw new Error('Texto inválido');
    return {text: prepared.trim(), model};
  } catch {
    throw apiError('No se pudo preparar el mensaje con OpenAI.', 502);
  }
}
