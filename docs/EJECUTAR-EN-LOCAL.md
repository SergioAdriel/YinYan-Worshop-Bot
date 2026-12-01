# Instalación y ejecución

Revisión: 1 de diciembre de 2026. Ejecuta los comandos desde la raíz.

En Windows abre `iniciar.cmd`. Busca primero los intérpretes de `runtime/` y después los instalados. Mantén abierta su consola y entra en `http://127.0.0.1:4173`.

Para un clon nuevo instala Python 3.12 y Node.js 22. Crea el entorno con `python -m venv .venv`, instala `requirements-lock.txt` usando el Python del entorno y configura `YINYAN_PYTHON` con su ruta absoluta. El servidor no requiere paquetes npm adicionales: `node scripts/serve.mjs`. También está disponible `python scripts/serve.py` con la misma API.

## Resolver problemas de inicio

Cierra una instancia anterior antes de reiniciar. `PORT` cambia el puerto. El servidor de administración escucha solamente en esta computadora.

El clon debe incluir `data/training/training_history.json` y las referencias importadas. Si faltan, recibe cambios o ejecuta `node scripts/restore-training-catalog.mjs`. La recuperación verifica sus fuentes antes de escribir y conserva jornadas y aportes.

## Verificación

`node scripts/run-tests.mjs` ejecuta las pruebas. `node scripts/query-browser-check.mjs` necesita Chrome y verifica guardado con datos temporales. `reproducir-notebook.cmd --version UUID` reproduce la instantánea y `generar-reporte.cmd --version UUID` genera su PDF. Sin versión explícita se documenta la activa. Para publicar consulta [Publicación](PUBLICACION.md).
