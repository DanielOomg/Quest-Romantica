export const STORAGE_KEY = 'year_end_quiz_template_v1';

function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    svg.replace(/\s+/g, ' ').trim()
  )}`;
}

const ART_STARRY_NIGHT = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="g1" cx="65%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#ff3c78" stop-opacity="0.34"/>
      <stop offset="45%" stop-color="#e10f37" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#040208" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="shoot" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffd48c" stop-opacity="0"/>
      <stop offset="100%" stop-color="#ffd48c" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="800" height="500" fill="#040208"/>
  <rect width="800" height="500" fill="url(#g1)"/>
  <path d="M0 390 Q220 335 420 375 T800 355 L800 500 L0 500 Z" fill="#0b0514"/>
  <path d="M0 420 Q280 375 540 410 T800 395 L800 500 L0 500 Z" fill="#06020d"/>
  <g fill="#ffd48c" opacity="0.85">
    <circle cx="110" cy="95" r="2"/><circle cx="185" cy="145" r="1.4"/><circle cx="260" cy="70" r="2.2"/>
    <circle cx="340" cy="125" r="1.5"/><circle cx="460" cy="85" r="2.5"/><circle cx="590" cy="110" r="1.8"/>
    <circle cx="675" cy="75" r="2.2"/><circle cx="715" cy="180" r="1.6"/><circle cx="145" cy="240" r="1.5"/>
    <circle cx="515" cy="215" r="1.8"/><circle cx="395" cy="230" r="1.3"/><circle cx="640" cy="255" r="1.5"/>
  </g>
  <line x1="170" y1="88" x2="310" y2="152" stroke="url(#shoot)" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="310" cy="152" r="4" fill="#ffd48c" filter="url(#glow)"/>
  <g transform="translate(545 155)" filter="url(#glow)">
    <path d="M0 -24 L5 -5 L24 0 L5 5 L0 24 L-5 5 L-24 0 L-5 -5 Z" fill="#ffd48c"/>
    <circle r="5" fill="#fff5df"/>
  </g>
</svg>
`);

const ART_CONSTELLATIONS = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="g2" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#e10f37" stop-opacity="0.30"/>
      <stop offset="55%" stop-color="#ff3c78" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#040208" stop-opacity="1"/>
    </radialGradient>
    <filter id="glow2"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="800" height="500" fill="#040208"/>
  <rect width="800" height="500" fill="url(#g2)"/>
  <ellipse cx="400" cy="250" rx="285" ry="120" fill="none" stroke="#ff3c78" stroke-opacity="0.22" stroke-width="1.2" transform="rotate(-14 400 250)"/>
  <ellipse cx="400" cy="250" rx="235" ry="95" fill="none" stroke="#ffd48c" stroke-opacity="0.2" stroke-width="1" transform="rotate(16 400 250)"/>
  <polyline points="175,270 255,195 345,230 400,175 465,245 555,190 625,260" fill="none" stroke="#ffd48c" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="4 5"/>
  <polyline points="205,330 300,295 400,320 500,285 595,330" fill="none" stroke="#ff3c78" stroke-opacity="0.6" stroke-width="1.5"/>
  <g filter="url(#glow2)">
    <circle cx="175" cy="270" r="4" fill="#ffd48c"/><circle cx="255" cy="195" r="5" fill="#ff3c78"/>
    <circle cx="345" cy="230" r="4" fill="#ffd48c"/><circle cx="400" cy="175" r="6.5" fill="#fff2d6"/>
    <circle cx="465" cy="245" r="4.5" fill="#ff3c78"/><circle cx="555" cy="190" r="5" fill="#ffd48c"/>
    <circle cx="625" cy="260" r="4" fill="#ff3c78"/><circle cx="300" cy="295" r="4" fill="#ffd48c"/>
    <circle cx="400" cy="320" r="5.5" fill="#ff3c78"/><circle cx="500" cy="285" r="4" fill="#ffd48c"/>
  </g>
</svg>
`);

const ART_FIREFLIES = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="g3" cx="50%" cy="60%" r="65%">
      <stop offset="0%" stop-color="#ffd48c" stop-opacity="0.22"/>
      <stop offset="45%" stop-color="#e10f37" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#040208" stop-opacity="1"/>
    </radialGradient>
    <filter id="glow3"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="800" height="500" fill="#040208"/>
  <rect width="800" height="500" fill="url(#g3)"/>
  <path d="M120 340 C260 220 340 380 460 250 C550 155 640 245 700 165" fill="none" stroke="#ffd48c" stroke-opacity="0.24" stroke-width="1.5" stroke-dasharray="3 7"/>
  <g filter="url(#glow3)">
    <circle cx="215" cy="285" r="6" fill="#ffd48c"/><circle cx="315" cy="200" r="4.5" fill="#ff3c78"/>
    <circle cx="410" cy="275" r="8" fill="#ffd48c"/><circle cx="485" cy="185" r="5" fill="#ff3c78"/>
    <circle cx="575" cy="255" r="6.5" fill="#ffd48c"/><circle cx="645" cy="175" r="4.5" fill="#ff3c78"/>
    <circle cx="265" cy="345" r="4" fill="#ff3c78"/><circle cx="520" cy="335" r="5" fill="#ffd48c"/>
  </g>
</svg>
`);

const ART_TWIN_MOONS = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="g4" cx="50%" cy="42%" r="65%">
      <stop offset="0%" stop-color="#ff3c78" stop-opacity="0.26"/>
      <stop offset="50%" stop-color="#e10f37" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#040208" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="moon1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff4db"/>
      <stop offset="100%" stop-color="#ffd48c"/>
    </linearGradient>
    <linearGradient id="moon2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff8fb3"/>
      <stop offset="100%" stop-color="#e10f37"/>
    </linearGradient>
    <filter id="glow4"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="800" height="500" fill="#040208"/>
  <rect width="800" height="500" fill="url(#g4)"/>
  <circle cx="345" cy="225" r="78" fill="url(#moon1)" filter="url(#glow4)"/>
  <circle cx="372" cy="212" r="66" fill="#0a0414"/>
  <circle cx="475" cy="255" r="52" fill="url(#moon2)" opacity="0.92" filter="url(#glow4)"/>
  <circle cx="456" cy="245" r="42" fill="#0b0415"/>
  <g fill="#ffd48c" opacity="0.8">
    <circle cx="190" cy="135" r="2"/><circle cx="255" cy="340" r="1.8"/><circle cx="600" cy="150" r="2.2"/>
    <circle cx="645" cy="310" r="1.7"/><circle cx="415" cy="120" r="2.4"/><circle cx="410" cy="365" r="1.6"/>
  </g>
</svg>
`);

const ART_GLOWING_ROSE = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="g5" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#ff3c78" stop-opacity="0.38"/>
      <stop offset="48%" stop-color="#e10f37" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#040208" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="petal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff6b9a"/>
      <stop offset="55%" stop-color="#e10f37"/>
      <stop offset="100%" stop-color="#6b0620"/>
    </linearGradient>
    <filter id="glow5"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="800" height="500" fill="#040208"/>
  <rect width="800" height="500" fill="url(#g5)"/>
  <circle cx="400" cy="230" r="135" fill="none" stroke="#ffd48c" stroke-opacity="0.18" stroke-width="1"/>
  <g transform="translate(400 225)" filter="url(#glow5)">
    <path d="M0 78 C-58 64 -84 12 -54 -40 C-36 -72 -12 -82 0 -92 C12 -82 36 -72 54 -40 C84 12 58 64 0 78 Z" fill="url(#petal)" opacity="0.88"/>
    <path d="M0 54 C-42 42 -54 2 -32 -36 C-18 -58 0 -64 0 -64 C0 -64 18 -58 32 -36 C54 2 42 42 0 54 Z" fill="#ff3c78" opacity="0.9"/>
    <path d="M0 28 C-22 20 -26 -6 -10 -28 C0 -40 14 -30 18 -14 C22 4 14 22 0 28 Z" fill="#ffd48c" opacity="0.85"/>
    <path d="M0 78 L0 165" stroke="#ffd48c" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M0 120 C24 112 42 98 48 84 C26 88 12 98 0 112" fill="#e10f37" opacity="0.7"/>
    <path d="M0 135 C-24 127 -42 113 -48 99 C-26 103 -12 113 0 127" fill="#ff3c78" opacity="0.65"/>
  </g>
</svg>
`);

const ART_MIDNIGHT_FIREWORKS = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="g6" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#ffd48c" stop-opacity="0.24"/>
      <stop offset="45%" stop-color="#ff3c78" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#040208" stop-opacity="1"/>
    </radialGradient>
    <filter id="glow6"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="800" height="500" fill="#040208"/>
  <rect width="800" height="500" fill="url(#g6)"/>
  <g transform="translate(300 205)" stroke="#ffd48c" stroke-width="2" stroke-linecap="round" filter="url(#glow6)">
    <line x1="0" y1="-16" x2="0" y2="-78"/><line x1="0" y1="16" x2="0" y2="78"/>
    <line x1="-16" y1="0" x2="-78" y2="0"/><line x1="16" y1="0" x2="78" y2="0"/>
    <line x1="-12" y1="-12" x2="-56" y2="-56"/><line x1="12" y1="12" x2="56" y2="56"/>
    <line x1="12" y1="-12" x2="56" y2="-56"/><line x1="-12" y1="12" x2="-56" y2="56"/>
    <circle r="6" fill="#fff4db" stroke="none"/>
  </g>
  <g transform="translate(525 170)" stroke="#ff3c78" stroke-width="2" stroke-linecap="round" filter="url(#glow6)">
    <line x1="0" y1="-12" x2="0" y2="-58"/><line x1="0" y1="12" x2="0" y2="58"/>
    <line x1="-12" y1="0" x2="-58" y2="0"/><line x1="12" y1="0" x2="58" y2="0"/>
    <line x1="-9" y1="-9" x2="-42" y2="-42"/><line x1="9" y1="9" x2="42" y2="42"/>
    <line x1="9" y1="-9" x2="42" y2="-42"/><line x1="-9" y1="9" x2="-42" y2="42"/>
    <circle r="5" fill="#ffd48c" stroke="none"/>
  </g>
  <g fill="#ffd48c" opacity="0.85">
    <circle cx="200" cy="310" r="2.2"/><circle cx="425" cy="295" r="2.5"/><circle cx="620" cy="275" r="2"/>
  </g>
</svg>
`);

export function getDefaultState() {
  return {
    meta: {
      title: 'Nuestro Año',
      subtitle: 'Un recorrido interactivo de preguntas y recuerdos',
      fromName: 'Tu nombre',
      toName: 'Para ti',
      finaleQuote: 'Hay cosas que también se pueden programar con el corazón.',
      finaleMessage: 'Personaliza este mensaje final desde el botón Personalizar.'
    },
    questions: [
      {
        id: 'q1',
        type: 'text',
        prompt: 'Pregunta de ejemplo 1 — Un momento especial del año',
        hint: 'Personaliza esta pregunta y sube tu propia foto desde el editor.',
        image: ART_STARRY_NIGHT,
        imageCaption: 'Ilustración de ejemplo · Noche estrellada',
        placeholder: 'Escribe tu respuesta aquí...'
      },
      {
        id: 'q2',
        type: 'vibe',
        prompt: 'Pregunta de ejemplo 2 — Elige la vibra que mejor resume este año',
        hint: 'Puedes editar las opciones, emojis y reacciones desde Personalizar.',
        image: ART_CONSTELLATIONS,
        imageCaption: 'Ilustración de ejemplo · Constelaciones',
        options: [
          {
            label: 'Calma y luz nocturna',
            emoji: '🌙',
            reaction: 'Una energía serena y luminosa para recordar.'
          },
          {
            label: 'Aventura y nuevos caminos',
            emoji: '🌅',
            reaction: 'Siempre listos para descubrir el siguiente destino.'
          },
          {
            label: 'Tarde tranquila y café',
            emoji: '☕',
            reaction: 'Los pequeños rituales son los que más se disfrutan.'
          },
          {
            label: 'Música y celebración',
            emoji: '🎶',
            reaction: 'El mejor ritmo para cerrar el año con alegría.'
          }
        ]
      },
      {
        id: 'q3',
        type: 'text',
        prompt: 'Pregunta de ejemplo 3 — Algo que te sacó una gran sonrisa',
        hint: 'Comparte un recuerdo alegre para guardar en la cápsula.',
        image: ART_FIREFLIES,
        imageCaption: 'Ilustración de ejemplo · Luciérnagas',
        placeholder: 'Escribe tu respuesta aquí...'
      },
      {
        id: 'q4',
        type: 'text',
        prompt: 'Pregunta de ejemplo 4 — Lo mejor de este trayecto',
        hint: 'Un aprendizaje, logro o instante que quieras recordar.',
        image: ART_TWIN_MOONS,
        imageCaption: 'Ilustración de ejemplo · Lunas',
        placeholder: 'Escribe tu respuesta aquí...'
      },
      {
        id: 'q5',
        type: 'choice',
        prompt: 'Pregunta de ejemplo 5 — Tu plan favorito para cerrar el año',
        hint: 'Elige la opción que mejor te represente.',
        image: ART_GLOWING_ROSE,
        imageCaption: 'Ilustración de ejemplo · Rosa luminosa',
        options: [
          {
            label: 'Cena especial y brindis',
            emoji: '🥂',
            reaction: 'Un clásico perfecto para despedir el año.'
          },
          {
            label: 'Noche de películas y descanso',
            emoji: '🍿',
            reaction: 'Comodidad total y cero prisas.'
          },
          {
            label: 'Escapada o paseo al aire libre',
            emoji: '🧭',
            reaction: 'Recibir el año nuevo explorando nuevos horizontes.'
          },
          {
            label: 'Escribir metas y escuchar música',
            emoji: '✨',
            reaction: 'Inspiración lista para lo que viene.'
          }
        ]
      },
      {
        id: 'q6',
        type: 'text',
        prompt: 'Pregunta de ejemplo 6 — Un deseo para el próximo año',
        hint: 'Escribe un propósito o meta para el año que comienza.',
        image: ART_MIDNIGHT_FIREWORKS,
        imageCaption: 'Ilustración de ejemplo · Fuegos artificiales',
        placeholder: 'Escribe tu deseo para el próximo año...'
      }
    ],
    answers: {}
  };
}

function normalizeState(raw) {
  const defaults = getDefaultState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const meta = {
    ...defaults.meta,
    ...(raw.meta && typeof raw.meta === 'object' ? raw.meta : {})
  };

  for (const key of Object.keys(defaults.meta)) {
    if (typeof meta[key] !== 'string') {
      meta[key] = defaults.meta[key];
    }
  }

  let questions = defaults.questions;
  if (Array.isArray(raw.questions) && raw.questions.length > 0) {
    const validQuestions = raw.questions
      .filter((q) => q && typeof q === 'object' && typeof q.id === 'string' && q.id.trim())
      .map((q) => {
        const type = ['choice', 'text', 'vibe'].includes(q.type) ? q.type : 'text';
        const base = {
          id: q.id.trim(),
          type,
          prompt: typeof q.prompt === 'string' ? q.prompt : '',
          hint: typeof q.hint === 'string' ? q.hint : '',
          image: typeof q.image === 'string' ? q.image : '',
          imageCaption: typeof q.imageCaption === 'string' ? q.imageCaption : ''
        };
        if (type === 'text') {
          base.placeholder =
            typeof q.placeholder === 'string'
              ? q.placeholder
              : 'Escribe tu respuesta aquí...';
        } else {
          base.options = Array.isArray(q.options)
            ? q.options
                .filter((opt) => opt && typeof opt === 'object' && typeof opt.label === 'string')
                .map((opt) => ({
                  label: opt.label,
                  emoji: typeof opt.emoji === 'string' ? opt.emoji : '✨',
                  reaction: typeof opt.reaction === 'string' ? opt.reaction : ''
                }))
            : [];
        }
        return base;
      });

    if (validQuestions.length > 0) {
      questions = validQuestions;
    }
  }

  const answers = {};
  if (raw.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers)) {
    for (const [qId, ans] of Object.entries(raw.answers)) {
      if (ans && typeof ans === 'object' && typeof ans.value === 'string') {
        answers[qId] = {
          value: ans.value,
          ...(typeof ans.emoji === 'string' ? { emoji: ans.emoji } : {}),
          ...(typeof ans.reaction === 'string' ? { reaction: ans.reaction } : {}),
          updatedAt: typeof ans.updatedAt === 'number' ? ans.updatedAt : Date.now()
        };
      }
    }
  }

  return { meta, questions, answers };
}

export function loadState() {
  try {
    if (typeof localStorage === 'undefined') {
      return getDefaultState();
    }
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return getDefaultState();
    }
    const parsed = JSON.parse(serialized);
    const normalized = normalizeState(parsed);
    normalized.answers = {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    if (typeof localStorage === 'undefined') {
      return { ok: false, error: 'El almacenamiento local no está disponible en este navegador.' };
    }
    const normalized = normalizeState(state);
    normalized.answers = {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);
    return {
      ok: false,
      error: isQuota
        ? 'Se alcanzó el límite de almacenamiento del navegador. Prueba usando fotos más ligeras o exportando tu respaldo.'
        : 'No se pudieron guardar los cambios en este navegador.'
    };
  }
}

export function resetState() {
  const fresh = getDefaultState();
  saveState(fresh);
  return fresh;
}

export function exportStateJSON(state) {
  return JSON.stringify(normalizeState(state), null, 2);
}

export function importStateJSON(jsonStr) {
  if (typeof jsonStr !== 'string' || !jsonStr.trim()) {
    throw new Error('El archivo o texto JSON está vacío.');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new Error('El formato JSON no es válido. Verifica que el archivo no esté dañado.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('El respaldo no tiene una estructura válida.');
  }

  if (!parsed.meta || typeof parsed.meta !== 'object') {
    throw new Error('Falta la sección de configuración principal (meta) en el archivo.');
  }

  if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
    throw new Error('El archivo debe incluir al menos una pregunta válida.');
  }

  const hasValidQuestion = parsed.questions.every(
    (q) =>
      q &&
      typeof q === 'object' &&
      typeof q.id === 'string' &&
      q.id.trim().length > 0 &&
      typeof q.prompt === 'string' &&
      ['choice', 'text', 'vibe'].includes(q.type)
  );

  if (!hasValidQuestion) {
    throw new Error('Una o más preguntas tienen un formato incompatible.');
  }

  if (
    parsed.answers !== undefined &&
    (typeof parsed.answers !== 'object' || parsed.answers === null || Array.isArray(parsed.answers))
  ) {
    throw new Error('El formato de las respuestas guardadas no es válido.');
  }

  return normalizeState(parsed);
}

export async function compressImageFile(file, maxWidth = 900, quality = 0.8) {
  if (!file) {
    throw new Error('No se seleccionó ningún archivo de imagen.');
  }
  if (file.type && !file.type.startsWith('image/')) {
    throw new Error('El archivo seleccionado no es una imagen válida.');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada.'));
    image.src = dataUrl;
  });

  const targetWidth = Math.min(img.naturalWidth || img.width, maxWidth);
  const scale = targetWidth / (img.naturalWidth || img.width || 1);
  const targetHeight = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(targetWidth));
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo para optimizar la imagen.');
  }

  ctx.fillStyle = '#040208';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', quality);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 3) {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        let chunk = word;
        while (chunk.length > 1 && ctx.measureText(`${chunk}…`).width > maxWidth) {
          chunk = chunk.slice(0, -1);
        }
        lines.push(`${chunk}…`);
        current = '';
      }
      if (lines.length === maxLines) {
        break;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  } else if (current && lines.length === maxLines) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = `${last.replace(/[.,;:\s]+$/, '')}…`;
  }

  return lines;
}

function drawGlowingRoseEmblem(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
  halo.addColorStop(0, 'rgba(255, 60, 120, 0.52)');
  halo.addColorStop(0.55, 'rgba(225, 15, 55, 0.22)');
  halo.addColorStop(1, 'rgba(4, 2, 8, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 212, 140, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();

  const petalGrad = ctx.createLinearGradient(-34, -38, 34, 38);
  petalGrad.addColorStop(0, '#ff6b9a');
  petalGrad.addColorStop(0.55, '#e10f37');
  petalGrad.addColorStop(1, '#7a0724');

  ctx.fillStyle = petalGrad;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.bezierCurveTo(-18, -14, -22, -36, 0, -42);
    ctx.bezierCurveTo(22, -36, 18, -14, 0, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(255, 60, 120, 0.92)';
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 + 0.3);
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.bezierCurveTo(-11, -9, -13, -22, 0, -26);
    ctx.bezierCurveTo(13, -22, 11, -9, 0, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#ffd48c';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 11 : 4.2;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export async function generateSummaryCardDataUrl(state) {
  const normalized = normalizeState(state);
  const width = 1080;
  const height = 1920;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo crear el lienzo para la tarjeta de recuerdo.');
  }

  ctx.fillStyle = '#040208';
  ctx.fillRect(0, 0, width, height);

  const nebula1 = ctx.createRadialGradient(220, 320, 40, 220, 320, 680);
  nebula1.addColorStop(0, 'rgba(225, 15, 55, 0.34)');
  nebula1.addColorStop(0.55, 'rgba(255, 60, 120, 0.11)');
  nebula1.addColorStop(1, 'rgba(4, 2, 8, 0)');
  ctx.fillStyle = nebula1;
  ctx.fillRect(0, 0, width, height);

  const nebula2 = ctx.createRadialGradient(880, 1460, 30, 880, 1460, 720);
  nebula2.addColorStop(0, 'rgba(255, 60, 120, 0.28)');
  nebula2.addColorStop(0.5, 'rgba(255, 212, 140, 0.09)');
  nebula2.addColorStop(1, 'rgba(4, 2, 8, 0)');
  ctx.fillStyle = nebula2;
  ctx.fillRect(0, 0, width, height);

  let seed = 20262027;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 130; i++) {
    const sx = rand() * width;
    const sy = rand() * height;
    const sr = 0.8 + rand() * 2.1;
    const alpha = 0.2 + rand() * 0.7;
    ctx.fillStyle =
      i % 7 === 0
        ? `rgba(255, 212, 140, ${alpha.toFixed(2)})`
        : i % 11 === 0
          ? `rgba(255, 60, 120, ${alpha.toFixed(2)})`
          : `rgba(255, 245, 250, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255, 212, 140, 0.26)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 36);
  ctx.stroke();

  drawGlowingRoseEmblem(ctx, width / 2, 165, 1.15);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd48c';
  ctx.font = '600 26px "Segoe UI", system-ui, -apple-system, sans-serif';
  ctx.fillText('CÁPSULA DE RECUERDOS', width / 2, 275);

  ctx.fillStyle = '#fff6f9';
  ctx.font = '700 74px Georgia, "Times New Roman", serif';
  ctx.fillText(normalized.meta.title || 'Nuestro Año', width / 2, 362);

  const coupleLine = `${normalized.meta.fromName || 'Tu nombre'}  ♥  ${
    normalized.meta.toName || 'Para ti'
  }`;
  ctx.fillStyle = '#ff7ca8';
  ctx.font = '500 32px "Segoe UI", system-ui, -apple-system, sans-serif';
  ctx.fillText(coupleLine, width / 2, 422);

  const divGrad = ctx.createLinearGradient(220, 460, width - 220, 460);
  divGrad.addColorStop(0, 'rgba(255, 212, 140, 0)');
  divGrad.addColorStop(0.5, 'rgba(255, 212, 140, 0.55)');
  divGrad.addColorStop(1, 'rgba(255, 212, 140, 0)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 460);
  ctx.lineTo(width - 220, 460);
  ctx.stroke();

  const answeredItems = normalized.questions
    .map((q) => ({ question: q, answer: normalized.answers[q.id] }))
    .filter((item) => item.answer && item.answer.value && item.answer.value.trim());

  const highlights = answeredItems.slice(0, 6);
  let cursorY = 505;
  const cardX = 96;
  const cardW = width - 192;

  if (highlights.length === 0) {
    drawRoundedRect(ctx, cardX, cursorY + 40, cardW, 240, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 212, 140, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd48c';
    ctx.font = '600 34px Georgia, serif';
    ctx.fillText('Tu cápsula de recuerdos', width / 2, cursorY + 135);
    ctx.fillStyle = 'rgba(255, 245, 249, 0.82)';
    ctx.font = '400 28px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      'Responde las preguntas para llenar esta postal con tus recuerdos.',
      width / 2,
      cursorY + 195
    );
  } else {
    const availableHeight = 1015;
    const gap = 22;
    const maxCardH = Math.floor((availableHeight - gap * (highlights.length - 1)) / highlights.length);

    for (const item of highlights) {
      const emojiPrefix = item.answer.emoji ? `${item.answer.emoji} ` : '✦ ';
      const promptText = item.question.prompt;
      const answerText = `${emojiPrefix}${item.answer.value.trim()}`;

      ctx.textAlign = 'left';
      ctx.font = '500 23px "Segoe UI", system-ui, sans-serif';
      const promptLines = wrapTextLines(ctx, promptText, cardW - 64, 1);

      ctx.font = '600 30px "Segoe UI", system-ui, sans-serif';
      const maxAnsLines = highlights.length >= 6 ? 2 : 3;
      const answerLines = wrapTextLines(ctx, answerText, cardW - 64, maxAnsLines);

      const neededH = Math.min(maxCardH, Math.max(122, 62 + answerLines.length * 40));

      drawRoundedRect(ctx, cardX, cursorY, cardW, neededH, 24);
      ctx.fillStyle = 'rgba(20, 9, 30, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 60, 120, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      drawRoundedRect(ctx, cardX + 16, cursorY + 22, 5, neededH - 44, 3);
      ctx.fillStyle = '#ff3c78';
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 212, 140, 0.88)';
      ctx.font = '500 23px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(promptLines[0] || '', cardX + 40, cursorY + 46);

      ctx.fillStyle = '#fff6f9';
      ctx.font = '600 30px "Segoe UI", system-ui, sans-serif';
      answerLines.forEach((line, idx) => {
        ctx.fillText(line, cardX + 40, cursorY + 90 + idx * 38);
      });

      cursorY += neededH + gap;
    }
  }

  const footerTop = 1565;
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, footerTop);
  ctx.lineTo(width - 220, footerTop);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd48c';
  ctx.font = 'italic 600 34px Georgia, "Times New Roman", serif';
  const quoteLines = wrapTextLines(
    ctx,
    `“${normalized.meta.finaleQuote || 'Hay cosas que también se pueden programar con el corazón.'}”`,
    width - 200,
    2
  );
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, footerTop + 66 + idx * 44);
  });

  ctx.fillStyle = 'rgba(255, 240, 246, 0.82)';
  ctx.font = '400 25px "Segoe UI", system-ui, sans-serif';
  const msgLines = wrapTextLines(ctx, normalized.meta.finaleMessage || '', width - 220, 3);
  const msgStartY = footerTop + 80 + quoteLines.length * 44;
  msgLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, msgStartY + idx * 35);
  });

  ctx.fillStyle = 'rgba(255, 212, 140, 0.65)';
  ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('✦  RECUERDOS  ✦', width / 2, height - 88);

  return canvas.toDataURL('image/png');
}

export function formatAnswersForShare(state) {
  const normalized = normalizeState(state);
  const lines = [];
  const title = normalized.meta.title || 'Nuestro Año';
  const fromName = normalized.meta.fromName || 'Tu nombre';
  const toName = normalized.meta.toName || 'Para ti';

  lines.push(`✨ *${title}* ✨`);
  lines.push(`De ${fromName} para ${toName} ❤️`);
  lines.push('');

  const answered = normalized.questions
    .map((q) => ({ q, a: normalized.answers[q.id] }))
    .filter((item) => item.a && item.a.value && item.a.value.trim());

  if (answered.length === 0) {
    lines.push('Todavía no hay respuestas guardadas.');
  } else {
    answered.forEach(({ q, a }, index) => {
      const emoji = a.emoji ? `${a.emoji} ` : '💫 ';
      lines.push(`${index + 1}. *${q.prompt}*`);
      lines.push(`   ${emoji}${a.value.trim()}`);
      lines.push('');
    });
  }

  if (normalized.meta.finaleQuote) {
    lines.push(`_"${normalized.meta.finaleQuote}"_`);
  }
  if (normalized.meta.finaleMessage) {
    lines.push(normalized.meta.finaleMessage);
  }

  return lines.join('\n');
}
