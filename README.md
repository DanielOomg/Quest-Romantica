# Year-End Quiz PWA (Plantilla Base)

Aplicación web progresiva (PWA) interactiva, diseñada *mobile-first*, para crear un recorrido de preguntas y recuerdos de fin de año con animaciones en Canvas 2D y un cierre poético con una rosa luminosa de partículas.

## Características principales

- **Motor de partículas en Canvas (`js/particles.js`)**:
  - Escenas dinámicas: constelación inicial (`ambient`), lluvia de pétalos de cerezo (`sakura`) y fuegos artificiales (`fireworks`).
  - **Gran Final inspirado en SheCodesMx (`rose-finale`)**: rosa luminosa formada por partículas brillantes que florece progresivamente con ondas de luz y frase final.
  - Respeta `prefers-reduced-motion` y limita DPR para mantener fluidez en móviles.
- **Cuestionario interactivo (`js/app.js`)**:
  - Soporta preguntas abiertas (`text`), de opción múltiple (`choice`) y de vibra (`vibe`) con reacciones y ráfagas de partículas.
  - Validación para evitar avanzar sin responder.
  - Resumen final con línea de tiempo, descarga de tarjeta vertical PNG (`1080×1920`) y texto listo para copiar y pegar en WhatsApp.
- **Editor integrado ("Personalizar")**:
  - Permite editar título, nombres, dedicatoria final, preguntas, opciones y subir fotos propias (comprimidas automáticamente en el navegador).
  - Exportación e importación de respaldo en JSON y persistencia local (`localStorage`).
- **PWA instalable (`manifest.webmanifest` + `sw.js`)**:
  - Funciona sin conexión tras la primera carga y se puede añadir a la pantalla de inicio en Android/iOS.

## Cómo personalizar

1. **Desde la app**: abre el botón **Personalizar**, edita los textos/preguntas, sube tus fotos y guarda los cambios (o exporta el JSON para respaldo).
2. **Desde el código**: edita los valores iniciales en `js/store.js` dentro de `getDefaultState()` y, si agregas imágenes locales, inclúyelas en `APP_SHELL` dentro de `sw.js`.

## Cómo ejecutar localmente

Al usar módulos ES y Service Worker, sirve la carpeta con cualquier servidor HTTP estático:

```bash
npx serve .
# o con Python:
python -m http.server 8080
```

## Despliegue

Es 100% estática (HTML, CSS y JS puro sin build step). Puedes publicarla directamente en **GitHub Pages**, **Netlify**, **Vercel** o **Cloudflare Pages**.
