# Publicar el chat

Revisión: 3 de diciembre de 2026.

1. Ejecuta `node scripts/build.mjs` desde la raíz. En Windows puedes usar `.\runtime\node.exe scripts/build.mjs`.
2. Verifica con `node scripts/public-browser-check.mjs` (necesita Chrome).
3. Sube el contenido de `dist/` a un alojamiento estático mediante HTTPS. `index.html` debe quedar en la raíz pública. Las rutas relativas admiten subcarpetas.
4. Comprueba consulta, seguimiento de tres turnos, reinicio y explorador de árboles desde la dirección publicada.

El chat carga el Random Forest activo y clasifica dentro del navegador. No envía mensajes a APIs; el contexto permanece en memoria hasta recargar o reiniciar. No incluye revisión, entrenamiento ni acceso al historial del equipo.

Para presentar la interfaz localmente ejecuta `node scripts/serve.mjs --dist` después de compilar. La compilación estática utiliza inferencia local. La preparación conectada solo se habilita en un servidor local con los ajustes explícitos descritos en la [guía de ejecución](EJECUTAR-EN-LOCAL.md#opción-conectada-de-openai).

La herramienta completa sigue disponible con `iniciar.cmd`. No publiques el servidor de administración, `data/team/`, `data/training/` ni `runtime/`. La exportación incluye solo recursos del chat y el modelo de inferencia, con su vocabulario y parámetros.

El paquete está preparado, todavía sin publicar en una dirección externa. Cuando actives otra jornada, recompila y sustituye los archivos del alojamiento. La cabecera incluye el logo oficial de `web/assets/logo-yinyan.jpeg`; la compilación copia este recurso a `dist/assets/`.
