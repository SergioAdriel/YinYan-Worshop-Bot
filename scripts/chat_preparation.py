"""Adaptador de OpenAI para el servidor Python de YinYan."""
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen

from scripts.team_store import ApiError

CONFIG = json.loads(Path(__file__).with_name('chat-preparation.json').read_text(encoding='utf-8'))


def chat_preparation_enabled():
    return os.environ.get('YINYAN_ENABLE_OPENAI') == '1' and bool(os.environ.get('OPENAI_API_KEY', '').strip())


def prepare_chat_text(data):
    if not chat_preparation_enabled():
        raise ApiError('OpenAI no está configurado.', 503)
    key = os.environ['OPENAI_API_KEY'].strip()
    message, question = data.get('message'), data.get('question')
    if (not isinstance(message, str) or not message.strip() or len(message) > 1500
            or (question is not None and (not isinstance(question, str) or len(question) > 400))):
        raise ApiError('El mensaje o la pregunta anterior no son válidos.')

    model = os.environ.get('OPENAI_MODEL', '').strip() or CONFIG['defaultModel']
    payload = {
        'model': model, 'store': False, 'max_output_tokens': 800,
        'instructions': '\n'.join(CONFIG['instructions']),
        'input': json.dumps({'mensaje': message, 'pregunta_anterior': question}, ensure_ascii=False),
        'text': {'format': CONFIG['format']},
    }
    if model == CONFIG['defaultModel']:
        payload['reasoning'] = {'effort': 'none'}
    try:
        request = Request('https://api.openai.com/v1/responses', data=json.dumps(payload).encode(),
                          headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
        with urlopen(request, timeout=6) as response:
            result = json.load(response)
        if result.get('status') != 'completed':
            raise ValueError('Respuesta incompleta')
        output = next(content['text'] for item in result['output']
                      if item['type'] == 'message' and item['role'] == 'assistant'
                      for content in item['content'] if content['type'] == 'output_text')
        prepared = json.loads(output)['text']
        if not isinstance(prepared, str) or not prepared.strip() or len(prepared) > 1500:
            raise ValueError('Texto inválido')
        return {'text': prepared.strip(), 'model': model}
    except (OSError, ValueError, KeyError, TypeError, AttributeError, StopIteration):
        raise ApiError('No se pudo preparar el mensaje con OpenAI.', 502) from None
