/** Descubre si este alojamiento permite preparar mensajes con OpenAI. */
export async function loadTextPreparer(request = fetch) {
  try {
    const response = await request('./chat-config.json', {cache: 'no-store', signal: AbortSignal.timeout(2000)});
    if (!response.ok || (await response.json()).openai !== true) return null;
  } catch {
    return null;
  }

  return async input => {
    const response = await request('./api/chat/prepare', {
      method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(7000),
      headers: {'Content-Type': 'application/json'}, body: JSON.stringify(input),
    });
    if (!response.ok) throw new Error('OpenAI no está disponible.');
    const result = await response.json();
    if (typeof result.text !== 'string' || !result.text.trim() || result.text.length > 1500
        || typeof result.model !== 'string' || !result.model.trim()) throw new Error('La preparación no devolvió texto válido.');
    return {text: result.text.trim(), model: result.model};
  };
}
