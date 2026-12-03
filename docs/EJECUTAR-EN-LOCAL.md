# Instalación y ejecución

Revisión: 3 de diciembre de 2026. Ejecuta los comandos desde la raíz.

En Windows abre `iniciar.cmd`. Usa los intérpretes de `runtime/` cuando están disponibles. Mantén abierta su consola y entra en `http://127.0.0.1:4173`. El arranque normal funciona sin internet y deja OpenAI desactivado incluso si la terminal tiene una clave configurada. Cierra cualquier instancia anterior antes de abrir la versión de entrega.

Para un clon nuevo instala Python 3.12 y Node.js 22. Crea el entorno con `python -m venv .venv`, instala `requirements-lock.txt` usando el Python del entorno y configura `YINYAN_PYTHON` con su ruta absoluta. El servidor no requiere paquetes npm adicionales: `node scripts/serve.mjs`. También está disponible `python scripts/serve.py` con la misma API.

## Reproducir la entrega sin internet

La copia con `runtime/` incluye los intérpretes y dependencias utilizados. Puedes verificar la jornada activa con estos comandos de PowerShell.

```powershell
.\runtime\node.exe scripts/run-tests.mjs
.\runtime\node.exe scripts/check-current-dialogue.mjs
.\runtime\python\python.exe -m src.create_notebook
.\runtime\python\python.exe scripts/generate-report.py
```

En **Jornadas**, la evaluación final de la versión activa devuelve el resultado guardado si el mismo conjunto ya se evaluó. Para una jornada diferente se requiere una reserva nueva. `--version UUID` selecciona una instantánea para el notebook o el PDF. [Datos y protocolo](../data/README.md).

## Opción conectada de OpenAI

Cierra cualquier instancia de YinYan que tengas abierta. Abre PowerShell en la raíz y ejecuta estos comandos. Introduce la [clave del proyecto de OpenAI](https://platform.openai.com/api-keys) cuando se te solicite.

```powershell
$env:OPENAI_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'Clave de OpenAI' -AsSecureString)).Password
.\iniciar.cmd --openai
```

El servidor usa `gpt-6.1-terra` por defecto. Si lo arrancas directamente con Node o Python, la opción se habilita con `YINYAN_ENABLE_OPENAI=1` y `OPENAI_API_KEY`. El servidor envía el mensaje actual y, cuando corresponde, la pregunta de diagnóstico pendiente. Esta opción requiere internet y queda fuera de la ejecución de entrega. [Guía de la API](https://developers.openai.com/api/docs/quickstart).

Prueba «la plei se pone como comal», responde a la pregunta del bot y abre **Ver mapa de decisiones**. El mapa muestra el texto preparado y los términos que llegaron al Random Forest. Puedes abrir una nueva consulta para limpiar el contexto. Sin clave, el bot usa el flujo local automáticamente.

## Resolver problemas de inicio

Cierra una instancia anterior antes de reiniciar. `PORT` cambia el puerto. El servidor de administración escucha solamente en esta computadora.

El clon debe incluir `data/training/training_history.json` y las referencias importadas. Si faltan, recibe cambios o ejecuta `node scripts/restore-training-catalog.mjs`. La recuperación verifica sus fuentes antes de escribir y conserva jornadas y aportes.

## Verificación

Los resultados de escritorio y móvil se registran en `reports/`. `node scripts/workflow-browser-check.mjs` ejecuta el flujo de navegador con datos temporales e intercepta las solicitudes externas. La compilación pública se prueba localmente antes de cualquier publicación. [Publicación](PUBLICACION.md).
