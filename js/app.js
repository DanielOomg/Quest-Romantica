import { CosmosEngine } from './particles.js';
import {
  loadState,
  saveState,
  resetState,
  exportStateJSON,
  importStateJSON,
  compressImageFile,
  generateSummaryCardDataUrl,
  formatAnswersForShare,
} from './store.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ==================== STATE ====================
let state = loadState();
let currentView = 'welcome';
let activeCanvasMode = null;
let currentQuestionIndex = 0;
let finaleTimers = [];
let toastTimer = null;
let saveDebounceTimer = null;
let resetConfirmTimer = null;

// ==================== DOM REFERENCES ====================
const canvas = document.getElementById('cosmos-canvas');
const cosmos = new CosmosEngine(canvas);

const views = {
  welcome: document.getElementById('view-welcome'),
  quiz: document.getElementById('view-quiz'),
  finale: document.getElementById('view-finale'),
  summary: document.getElementById('view-summary'),
};

// Welcome
const welcomeGreeting = document.getElementById('welcome-greeting');
const welcomeTitle = document.getElementById('welcome-title');
const welcomeSubtitle = document.getElementById('welcome-subtitle');
const welcomeWhisper = document.getElementById('welcome-whisper');
const welcomeSecondary = document.getElementById('welcome-secondary');
const btnStart = document.getElementById('btn-start');
const btnContinue = document.getElementById('btn-continue');
const btnWelcomeSummary = document.getElementById('btn-welcome-summary');
const btnOpenStudio = document.getElementById('btn-open-studio');

// Quiz
const btnQuizHome = document.getElementById('btn-quiz-home');
const btnQuizStudio = document.getElementById('btn-quiz-studio');
const progressDots = document.getElementById('progress-dots');
const progressCounter = document.getElementById('progress-counter');
const questionCard = document.getElementById('question-card');
const memoryFrame = document.getElementById('memory-frame');
const memoryImage = document.getElementById('memory-image');
const memoryCaption = document.getElementById('memory-caption');
const questionPrompt = document.getElementById('question-prompt');
const questionHint = document.getElementById('question-hint');
const answerArea = document.getElementById('answer-area');
const reactionBox = document.getElementById('reaction-box');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');

// Finale
const btnFinaleStudio = document.getElementById('btn-finale-studio');
const finaleQuote = document.getElementById('finale-quote');
const finaleDetails = document.getElementById('finale-details');
const finaleMessage = document.getElementById('finale-message');
const finaleSignature = document.getElementById('finale-signature');
const btnViewSummary = document.getElementById('btn-view-summary');
const btnDownloadCard = document.getElementById('btn-download-card');
const btnRestart = document.getElementById('btn-restart');

// Summary
const btnSummaryBackRose = document.getElementById('btn-summary-back-rose');
const btnSummaryRoseBottom = document.getElementById('btn-summary-rose-bottom');
const btnSummaryHome = document.getElementById('btn-summary-home');
const btnSummaryStudio = document.getElementById('btn-summary-studio');
const summaryCouple = document.getElementById('summary-couple');
const summaryTitle = document.getElementById('summary-title');
const summaryQuote = document.getElementById('summary-quote');
const btnSummaryDownload = document.getElementById('btn-summary-download');
const btnSummaryWhatsApp = document.getElementById('btn-summary-whatsapp');
const keepsakeTimeline = document.getElementById('keepsake-timeline');

// Studio Dialog
const studioDialog = document.getElementById('studio-dialog');
const btnCloseStudio = document.getElementById('btn-close-studio');
const studioTabs = Array.from(document.querySelectorAll('.studio-tab'));
const studioPanels = {
  dedicatoria: document.getElementById('panel-dedicatoria'),
  preguntas: document.getElementById('panel-preguntas'),
  datos: document.getElementById('panel-datos'),
};
const metaInputs = Array.from(document.querySelectorAll('[data-meta]'));
const btnAddQuestion = document.getElementById('btn-add-question');
const studioQuestionsList = document.getElementById('studio-questions-list');
const btnExportJson = document.getElementById('btn-export-json');
const btnImportJson = document.getElementById('btn-import-json');
const inputImportJson = document.getElementById('input-import-json');
const btnResetDefault = document.getElementById('btn-reset-default');

// Toast
const toastEl = document.getElementById('toast');

// ==================== HELPERS ====================
function showToast(message, duration = 2200) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, duration);
}

function persistState(showSaved = true) {
  const result = saveState(state);
  if (!result.ok) {
    showToast(result.error || 'No se pudo guardar en este dispositivo', 3400);
    return false;
  }
  if (showSaved) {
    showToast('Guardado', 1400);
  }
  return true;
}

function persistStateDebounced() {
  clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    persistState(true);
  }, 360);
}

function clearFinaleTimers() {
  for (const id of finaleTimers) {
    clearTimeout(id);
  }
  finaleTimers = [];
}

function isQuestionAnswered(q) {
  if (!q) return false;
  const ans = state.answers && state.answers[q.id];
  return Boolean(ans && String(ans.value || '').trim().length > 0);
}

function getAnsweredCount() {
  return state.questions.filter((q) => isQuestionAnswered(q)).length;
}

function getFirstUnansweredIndex() {
  const idx = state.questions.findIndex((q) => !isQuestionAnswered(q));
  return idx === -1 ? Math.max(0, state.questions.length - 1) : idx;
}

function updateNextButtonState() {
  const q = state.questions[currentQuestionIndex];
  const answered = isQuestionAnswered(q);
  const wasLocked = btnNext.classList.contains('is-locked');
  btnNext.classList.toggle('is-locked', !answered);
  btnNext.setAttribute('aria-disabled', String(!answered));

  if (wasLocked && answered) {
    cosmos.triggerWave('#ffd48c');
    if (!prefersReducedMotion.matches) {
      btnNext.classList.remove('is-just-unlocked');
      void btnNext.offsetWidth;
      btnNext.classList.add('is-just-unlocked');
    }
  }
}

function triggerAnswerRequiredFeedback() {
  showToast('Escribe o elige una respuesta para continuar ✨', 2400);

  const textarea = answerArea.querySelector('textarea.text-answer');
  const targetEl = textarea || answerArea;

  if (textarea) {
    textarea.focus();
  }

  if (!prefersReducedMotion.matches && targetEl) {
    targetEl.classList.remove('is-attention');
    void targetEl.offsetWidth;
    targetEl.classList.add('is-attention');
    targetEl.addEventListener(
      'animationend',
      () => targetEl.classList.remove('is-attention'),
      { once: true }
    );
  }
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function setCanvasMode(mode) {
  if (activeCanvasMode === mode) return;
  activeCanvasMode = mode;
  cosmos.setMode(mode);
}

function syncQuizScene(idx, total) {
  let scene = 'quiz';
  if (total >= 2 && idx === total - 1) {
    scene = 'fireworks';
  } else if (total >= 4 && idx >= 2 && idx <= Math.max(2, total - 2)) {
    scene = 'sakura';
  }
  views.quiz.dataset.scene = scene;
  setCanvasMode(scene);
}

// ==================== VIEW ROUTER ====================
function setView(viewName) {
  clearFinaleTimers();
  currentView = viewName;

  for (const [key, el] of Object.entries(views)) {
    const isTarget = key === viewName;
    el.hidden = !isTarget;
    el.classList.toggle('is-active', isTarget);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  if (viewName === 'welcome') {
    setCanvasMode('ambient');
    renderWelcome();
  } else if (viewName === 'quiz') {
    renderQuiz(true);
  } else if (viewName === 'finale') {
    renderFinale();
  } else if (viewName === 'summary') {
    setCanvasMode('fireworks');
    renderSummary();
  }
}

function refreshCurrentView() {
  if (currentView === 'welcome') {
    renderWelcome();
  } else if (currentView === 'quiz') {
    renderQuiz(false);
  } else if (currentView === 'finale') {
    updateFinaleText();
  } else if (currentView === 'summary') {
    renderSummary();
  }
}

// ==================== WELCOME VIEW ====================
function renderWelcome() {
  const { meta } = state;
  document.title = meta.title || 'Nuestro 2026';

  welcomeGreeting.textContent = meta.toName ? `Para ${meta.toName}` : '';
  welcomeTitle.textContent = meta.title || 'Nuestro 2026';
  welcomeSubtitle.textContent = meta.subtitle || '';
  welcomeWhisper.textContent = meta.fromName ? `Con amor, ${meta.fromName}` : '';

  const answeredCount = getAnsweredCount();
  welcomeSecondary.hidden = answeredCount === 0;
}

// ==================== QUIZ VIEW ====================
function renderQuiz(animateCard = true, direction = 'forward') {
  const total = state.questions.length;
  if (total === 0) {
    setView('finale');
    return;
  }

  if (currentQuestionIndex >= total) {
    currentQuestionIndex = total - 1;
  }
  if (currentQuestionIndex < 0) {
    currentQuestionIndex = 0;
  }

  syncQuizScene(currentQuestionIndex, total);

  const q = state.questions[currentQuestionIndex];
  const savedAnswer = (state.answers && state.answers[q.id]) || null;

  // Progress dots
  progressDots.replaceChildren();
  const firstUnanswered = getFirstUnansweredIndex();
  const allAnswered = getAnsweredCount() === total;
  state.questions.forEach((item, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'progress-dot';
    dot.setAttribute('aria-label', `Ir a la pregunta ${idx + 1}`);

    const hasAnswer = isQuestionAnswered(item);
    const isReachable = allAnswered || idx <= firstUnanswered || idx <= currentQuestionIndex;
    if (hasAnswer) dot.classList.add('is-answered');
    if (!isReachable) {
      dot.classList.add('is-locked');
      dot.setAttribute('aria-disabled', 'true');
    }
    if (idx === currentQuestionIndex) {
      dot.classList.add('is-current');
      dot.setAttribute('aria-current', 'step');
    }

    dot.addEventListener('click', () => {
      if (idx === currentQuestionIndex) return;
      const canReach =
        getAnsweredCount() === state.questions.length ||
        idx <= getFirstUnansweredIndex() ||
        idx < currentQuestionIndex;
      if (idx > currentQuestionIndex && (!canReach || !isQuestionAnswered(q))) {
        triggerAnswerRequiredFeedback();
        return;
      }
      const navDir = idx > currentQuestionIndex ? 'forward' : 'backward';
      currentQuestionIndex = idx;
      cosmos.triggerWave('#ffaacd');
      renderQuiz(true, navDir);
    });
    progressDots.appendChild(dot);
  });

  progressCounter.textContent = `${currentQuestionIndex + 1} / ${total}`;

  // Optional memory image
  if (q.image && q.image.trim().length > 0) {
    memoryImage.src = q.image;
    memoryImage.alt = q.imageCaption || q.prompt || 'Recuerdo de 2026';
    memoryCaption.textContent = q.imageCaption || '';
    memoryFrame.hidden = false;
  } else {
    memoryImage.removeAttribute('src');
    memoryCaption.textContent = '';
    memoryFrame.hidden = true;
  }

  questionPrompt.textContent = q.prompt || '';
  questionHint.textContent = q.hint || '';

  // Render answer controls by type
  answerArea.replaceChildren();
  if (q.type === 'choice') {
    renderChoiceOptions(q, savedAnswer);
  } else if (q.type === 'vibe') {
    renderVibeOptions(q, savedAnswer);
  } else {
    renderTextAnswer(q, savedAnswer);
  }

  // Reaction micro-message
  if (savedAnswer && savedAnswer.reaction) {
    reactionBox.textContent = savedAnswer.reaction;
    reactionBox.hidden = false;
  } else {
    reactionBox.textContent = '';
    reactionBox.hidden = true;
  }

  // Footer navigation
  btnPrev.disabled = currentQuestionIndex === 0;
  btnNext.textContent = currentQuestionIndex === total - 1 ? 'Ver sorpresa final ✨' : 'Siguiente';
  updateNextButtonState();

  if (animateCard && !prefersReducedMotion.matches) {
    questionCard.classList.remove('is-entering', 'is-entering-forward', 'is-entering-backward');
    void questionCard.offsetWidth;
    questionCard.classList.add(
      'is-entering',
      direction === 'backward' ? 'is-entering-backward' : 'is-entering-forward'
    );
  }
}

function renderChoiceOptions(q, savedAnswer) {
  const list = document.createElement('div');
  list.className = 'choice-list';
  list.setAttribute('role', 'radiogroup');
  list.setAttribute('aria-label', q.prompt);

  const options = Array.isArray(q.options) ? q.options : [];
  options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.style.setProperty('--stagger', String(idx));
    const isSelected = Boolean(savedAnswer && savedAnswer.value === opt.label);
    if (isSelected) btn.classList.add('is-selected');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(isSelected));

    const emojiSpan = document.createElement('span');
    emojiSpan.className = 'choice-emoji';
    emojiSpan.setAttribute('aria-hidden', 'true');
    emojiSpan.textContent = opt.emoji || '✨';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = opt.label;

    btn.append(emojiSpan, labelSpan);

    btn.addEventListener('click', (e) => {
      selectOption(q, opt, e, '#ff3c78');
    });

    list.appendChild(btn);
  });

  answerArea.appendChild(list);
}

function renderVibeOptions(q, savedAnswer) {
  const grid = document.createElement('div');
  grid.className = 'vibe-grid';
  grid.setAttribute('role', 'radiogroup');
  grid.setAttribute('aria-label', q.prompt);

  const options = Array.isArray(q.options) ? q.options : [];
  options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vibe-btn';
    btn.style.setProperty('--stagger', String(idx));
    const isSelected = Boolean(savedAnswer && savedAnswer.value === opt.label);
    if (isSelected) btn.classList.add('is-selected');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(isSelected));

    const emojiSpan = document.createElement('span');
    emojiSpan.className = 'vibe-emoji';
    emojiSpan.setAttribute('aria-hidden', 'true');
    emojiSpan.textContent = opt.emoji || '✨';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = opt.label;

    btn.append(emojiSpan, labelSpan);

    btn.addEventListener('click', (e) => {
      selectOption(q, opt, e, '#ffd48c');
      cosmos.triggerWave('#ff3c78');
    });

    grid.appendChild(btn);
  });

  answerArea.appendChild(grid);
}

function selectOption(q, opt, event, burstColor) {
  if (!state.answers) state.answers = {};
  state.answers[q.id] = {
    value: opt.label,
    emoji: opt.emoji || '',
    reaction: opt.reaction || '',
    updatedAt: Date.now(),
  };

  persistState(false);

  const rect = event.currentTarget.getBoundingClientRect();
  const burstX = event.clientX || rect.left + rect.width / 2;
  const burstY = event.clientY || rect.top + rect.height / 2;
  cosmos.triggerBurst(burstX, burstY, burstColor, 30);

  // Update selection styling in-place for crisp feel
  const siblings = answerArea.querySelectorAll('[role="radio"]');
  siblings.forEach((el) => {
    const match = el === event.currentTarget;
    el.classList.toggle('is-selected', match);
    el.setAttribute('aria-checked', String(match));
  });

  // Update dot state & next button state
  const currentDot = progressDots.children[currentQuestionIndex];
  if (currentDot) currentDot.classList.add('is-answered');
  const nextDot = progressDots.children[currentQuestionIndex + 1];
  if (nextDot) {
    nextDot.classList.remove('is-locked');
    nextDot.removeAttribute('aria-disabled');
  }
  updateNextButtonState();

  if (opt.reaction) {
    reactionBox.textContent = opt.reaction;
    reactionBox.hidden = false;
    if (!prefersReducedMotion.matches) {
      reactionBox.classList.remove('is-popping');
      void reactionBox.offsetWidth;
      reactionBox.classList.add('is-popping');
    }
  } else {
    reactionBox.hidden = true;
  }
}

function renderTextAnswer(q, savedAnswer) {
  const wrap = document.createElement('div');
  wrap.className = 'text-answer-wrap';

  const textarea = document.createElement('textarea');
  textarea.className = 'text-answer';
  textarea.rows = 4;
  textarea.placeholder = q.placeholder || 'Escribe aquí tu recuerdo...';
  textarea.value = (savedAnswer && savedAnswer.value) || '';
  textarea.setAttribute('aria-label', q.prompt);

  const comfort = document.createElement('div');
  comfort.className = 'text-comfort';

  const statusText = document.createElement('span');
  const countText = document.createElement('span');

  const updateComfort = (val) => {
    const len = val.trim().length;
    statusText.textContent = len > 0 ? 'Guardado en tus recuerdos' : 'Tómate tu tiempo';
    countText.textContent = len > 0 ? `${len} caracteres` : '';
  };
  updateComfort(textarea.value);

  textarea.addEventListener('input', () => {
    if (!state.answers) state.answers = {};
    const val = textarea.value;
    if (val.trim().length > 0) {
      state.answers[q.id] = {
        value: val,
        updatedAt: Date.now(),
      };
    } else {
      delete state.answers[q.id];
    }

    updateComfort(val);
    const hasText = val.trim().length > 0;
    const currentDot = progressDots.children[currentQuestionIndex];
    if (currentDot) currentDot.classList.toggle('is-answered', hasText);
    const nextDot = progressDots.children[currentQuestionIndex + 1];
    if (nextDot && !isQuestionAnswered(state.questions[currentQuestionIndex + 1])) {
      nextDot.classList.toggle('is-locked', !hasText);
      if (hasText) {
        nextDot.removeAttribute('aria-disabled');
      } else {
        nextDot.setAttribute('aria-disabled', 'true');
      }
    }
    updateNextButtonState();
    saveState(state);
  });

  comfort.append(statusText, countText);
  wrap.append(textarea, comfort);
  answerArea.appendChild(wrap);
}

// ==================== FINALE VIEW ====================
function updateFinaleText() {
  const { meta } = state;
  finaleQuote.textContent = meta.finaleQuote ? `“${meta.finaleQuote}”` : '';
  finaleMessage.textContent = meta.finaleMessage || '';
  finaleSignature.textContent = meta.fromName ? `— ${meta.fromName}` : '';
}

function renderFinale() {
  clearFinaleTimers();
  updateFinaleText();

  finaleQuote.classList.remove('is-visible');
  finaleDetails.classList.remove('is-visible');

  activeCanvasMode = 'rose-finale';
  cosmos.setMode('rose-finale');

  if (prefersReducedMotion.matches) {
    finaleQuote.classList.add('is-visible');
    finaleDetails.classList.add('is-visible');
    return;
  }

  finaleTimers.push(
    setTimeout(() => {
      finaleQuote.classList.add('is-visible');
    }, 2200)
  );

  finaleTimers.push(
    setTimeout(() => {
      finaleDetails.classList.add('is-visible');
    }, 3800)
  );
}

// ==================== SUMMARY VIEW ====================
function renderSummary() {
  const { meta, questions, answers = {} } = state;
  const from = meta.fromName || 'Nosotros';
  const to = meta.toName || '';
  summaryCouple.textContent = to ? `${from} & ${to}` : from;
  summaryTitle.textContent = meta.title || 'Nuestro 2026';
  summaryQuote.textContent = meta.finaleQuote ? `“${meta.finaleQuote}”` : '';

  keepsakeTimeline.replaceChildren();

  questions.forEach((q, idx) => {
    const li = document.createElement('li');
    li.className = 'keepsake-item';
    li.style.setProperty('--item-index', String(Math.min(idx, 10)));

    if (q.image && q.image.trim().length > 0) {
      const img = document.createElement('img');
      img.className = 'keepsake-photo';
      img.src = q.image;
      img.alt = q.imageCaption || q.prompt || 'Recuerdo';
      img.loading = 'lazy';
      li.appendChild(img);
    }

    const promptEl = document.createElement('h3');
    promptEl.className = 'keepsake-prompt';
    promptEl.textContent = q.prompt;
    li.appendChild(promptEl);

    const ans = answers[q.id];
    const answerEl = document.createElement('p');
    if (ans && ans.value && ans.value.trim().length > 0) {
      answerEl.className = 'keepsake-answer';
      answerEl.textContent = ans.emoji ? `${ans.emoji} ${ans.value}` : ans.value;
    } else {
      answerEl.className = 'keepsake-answer keepsake-answer--empty';
      answerEl.textContent = 'Aún sin responder';
    }
    li.appendChild(answerEl);

    keepsakeTimeline.appendChild(li);
  });
}

// ==================== SHARE & DOWNLOAD ACTIONS ====================
async function handleDownloadSummaryCard(button) {
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = 'Creando recuerdo...';
  try {
    const dataUrl = await generateSummaryCardDataUrl(state);
    downloadDataUrl(dataUrl, 'nuestro-2026-recuerdo.png');
    cosmos.triggerWave('#ffd48c');
    showToast('Tarjeta recuerdo descargada');
  } catch (err) {
    console.error(err);
    showToast('No se pudo generar la imagen', 3000);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function handleCopyWhatsApp() {
  const text = formatAnswersForShare(state);
  let copied = false;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.top = '0';
      temp.style.left = '-9999px';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.focus();
      temp.select();
      copied = document.execCommand('copy');
      temp.remove();
    } catch {
      copied = false;
    }
  }

  if (copied) {
    cosmos.triggerWave('#ffaacd');
    showToast('Copiado para WhatsApp');
  } else {
    showToast('No se pudo copiar al portapapeles', 2800);
  }
}

// ==================== STUDIO / EDITOR DIALOG ====================
function openStudio(defaultTab = 'dedicatoria') {
  populateStudioMeta();
  renderStudioQuestions();
  switchStudioTab(defaultTab);
  resetConfirmButton();
  if (!studioDialog.open) {
    studioDialog.showModal();
  }
}

function closeStudio() {
  if (studioDialog.open) {
    studioDialog.close();
  }
  refreshCurrentView();
}

function switchStudioTab(tabName) {
  studioTabs.forEach((tab) => {
    const active = tab.dataset.tab === tabName;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  for (const [key, panel] of Object.entries(studioPanels)) {
    const active = key === tabName;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  }
}

function populateStudioMeta() {
  metaInputs.forEach((input) => {
    const key = input.dataset.meta;
    input.value = (state.meta && state.meta[key]) || '';
  });
}

function renderStudioQuestions() {
  studioQuestionsList.replaceChildren();

  state.questions.forEach((q, idx) => {
    const card = document.createElement('div');
    card.className = 'studio-q-card';

    // Header row
    const head = document.createElement('div');
    head.className = 'studio-q-head';

    const indexLabel = document.createElement('span');
    indexLabel.className = 'studio-q-index';
    indexLabel.textContent = `Recuerdo ${idx + 1}`;

    const controls = document.createElement('div');
    controls.className = 'studio-q-controls';

    const btnUp = document.createElement('button');
    btnUp.type = 'button';
    btnUp.className = 'mini-btn';
    btnUp.textContent = '↑';
    btnUp.setAttribute('aria-label', `Subir pregunta ${idx + 1}`);
    btnUp.disabled = idx === 0;
    btnUp.addEventListener('click', () => moveQuestion(idx, -1));

    const btnDown = document.createElement('button');
    btnDown.type = 'button';
    btnDown.className = 'mini-btn';
    btnDown.textContent = '↓';
    btnDown.setAttribute('aria-label', `Bajar pregunta ${idx + 1}`);
    btnDown.disabled = idx === state.questions.length - 1;
    btnDown.addEventListener('click', () => moveQuestion(idx, 1));

    const btnDelete = document.createElement('button');
    btnDelete.type = 'button';
    btnDelete.className = 'mini-btn mini-btn--danger';
    btnDelete.textContent = 'Eliminar';
    btnDelete.disabled = state.questions.length <= 1;
    btnDelete.addEventListener('click', () => deleteQuestion(idx));

    controls.append(btnUp, btnDown, btnDelete);
    head.append(indexLabel, controls);
    card.appendChild(head);

    // Prompt
    card.appendChild(
      createField('Pregunta', 'input', q.prompt || '', (val) => {
        q.prompt = val;
        persistStateDebounced();
        refreshCurrentView();
      })
    );

    // Hint
    card.appendChild(
      createField('Subtítulo o pista', 'input', q.hint || '', (val) => {
        q.hint = val;
        persistStateDebounced();
        refreshCurrentView();
      })
    );

    // Type selector
    const typeGroup = document.createElement('div');
    typeGroup.className = 'field-group';
    const typeLabel = document.createElement('label');
    typeLabel.className = 'field-label';
    typeLabel.textContent = 'Tipo de respuesta';
    const typeSelect = document.createElement('select');
    typeSelect.className = 'field-select';

    const types = [
      { value: 'choice', label: 'Opciones (lista)' },
      { value: 'vibe', label: 'Vibra / tarjetas' },
      { value: 'text', label: 'Texto libre' },
    ];
    for (const t of types) {
      const optEl = document.createElement('option');
      optEl.value = t.value;
      optEl.textContent = t.label;
      if (q.type === t.value) optEl.selected = true;
      typeSelect.appendChild(optEl);
    }

    typeSelect.addEventListener('change', () => {
      q.type = typeSelect.value;
      if ((q.type === 'choice' || q.type === 'vibe') && (!Array.isArray(q.options) || q.options.length === 0)) {
        q.options = [
          { label: 'Opción 1', emoji: '✨', reaction: 'Qué hermoso recuerdo.' },
          { label: 'Opción 2', emoji: '💫', reaction: 'Uno de nuestros momentos favoritos.' },
        ];
      }
      persistState(true);
      renderStudioQuestions();
      refreshCurrentView();
    });

    typeGroup.append(typeLabel, typeSelect);
    card.appendChild(typeGroup);

    // Photo section
    const photoGroup = document.createElement('div');
    photoGroup.className = 'field-group';
    const photoLabel = document.createElement('span');
    photoLabel.className = 'field-label';
    photoLabel.textContent = 'Foto del recuerdo';
    photoGroup.appendChild(photoLabel);

    const photoRow = document.createElement('div');
    photoRow.className = 'studio-photo-row';

    if (q.image && q.image.trim().length > 0) {
      const preview = document.createElement('img');
      preview.className = 'studio-photo-preview';
      preview.src = q.image;
      preview.alt = q.imageCaption || 'Vista previa';
      photoRow.appendChild(preview);
    }

    const photoActions = document.createElement('div');
    photoActions.className = 'studio-photo-actions';

    const uploadLabel = document.createElement('label');
    uploadLabel.className = 'file-upload-label';
    uploadLabel.textContent = q.image ? 'Cambiar foto' : 'Subir foto';

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      try {
        showToast('Optimizando foto...', 1600);
        const compressed = await compressImageFile(file);
        q.image = compressed;
        persistState(true);
        renderStudioQuestions();
        refreshCurrentView();
      } catch (err) {
        console.error(err);
        showToast('No se pudo procesar la imagen', 3000);
      }
    });

    uploadLabel.appendChild(fileInput);
    photoActions.appendChild(uploadLabel);

    if (q.image && q.image.trim().length > 0) {
      const btnRemovePhoto = document.createElement('button');
      btnRemovePhoto.type = 'button';
      btnRemovePhoto.className = 'mini-btn mini-btn--danger';
      btnRemovePhoto.textContent = 'Quitar foto';
      btnRemovePhoto.addEventListener('click', () => {
        q.image = '';
        persistState(true);
        renderStudioQuestions();
        refreshCurrentView();
      });
      photoActions.appendChild(btnRemovePhoto);
    }

    photoRow.appendChild(photoActions);
    photoGroup.appendChild(photoRow);
    card.appendChild(photoGroup);

    // Image caption
    card.appendChild(
      createField('Pie de foto (opcional)', 'input', q.imageCaption || '', (val) => {
        q.imageCaption = val;
        persistStateDebounced();
        refreshCurrentView();
      })
    );

    // Type-specific fields
    if (q.type === 'choice' || q.type === 'vibe') {
      const optionsWrap = document.createElement('div');
      optionsWrap.className = 'field-group';

      const optLabel = document.createElement('span');
      optLabel.className = 'field-label';
      optLabel.textContent = 'Opciones y reacciones';
      optionsWrap.appendChild(optLabel);

      const optionsList = document.createElement('div');
      optionsList.className = 'studio-options-list';

      const opts = Array.isArray(q.options) ? q.options : [];
      opts.forEach((opt, optIdx) => {
        const row = document.createElement('div');
        row.className = 'studio-option-row';

        const emojiInput = document.createElement('input');
        emojiInput.type = 'text';
        emojiInput.className = 'field-input';
        emojiInput.value = opt.emoji || '';
        emojiInput.placeholder = '✨';
        emojiInput.setAttribute('aria-label', 'Emoji');
        emojiInput.addEventListener('input', () => {
          opt.emoji = emojiInput.value;
          persistStateDebounced();
          refreshCurrentView();
        });

        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.className = 'field-input';
        textInput.value = opt.label || '';
        textInput.placeholder = 'Texto de la opción';
        textInput.setAttribute('aria-label', 'Texto de la opción');
        textInput.addEventListener('input', () => {
          opt.label = textInput.value;
          persistStateDebounced();
          refreshCurrentView();
        });

        const btnDelOpt = document.createElement('button');
        btnDelOpt.type = 'button';
        btnDelOpt.className = 'mini-btn mini-btn--danger';
        btnDelOpt.textContent = '×';
        btnDelOpt.setAttribute('aria-label', 'Eliminar opción');
        btnDelOpt.disabled = opts.length <= 1;
        btnDelOpt.addEventListener('click', () => {
          q.options.splice(optIdx, 1);
          persistState(true);
          renderStudioQuestions();
          refreshCurrentView();
        });

        const reactionInput = document.createElement('input');
        reactionInput.type = 'text';
        reactionInput.className = 'field-input studio-option-reaction';
        reactionInput.value = opt.reaction || '';
        reactionInput.placeholder = 'Reacción cariñosa al elegir esta opción...';
        reactionInput.setAttribute('aria-label', 'Reacción');
        reactionInput.addEventListener('input', () => {
          opt.reaction = reactionInput.value;
          persistStateDebounced();
        });

        row.append(emojiInput, textInput, btnDelOpt, reactionInput);
        optionsList.appendChild(row);
      });

      const btnAddOpt = document.createElement('button');
      btnAddOpt.type = 'button';
      btnAddOpt.className = 'mini-btn';
      btnAddOpt.textContent = '+ Agregar opción';
      btnAddOpt.addEventListener('click', () => {
        if (!Array.isArray(q.options)) q.options = [];
        q.options.push({
          label: 'Nueva opción',
          emoji: '✨',
          reaction: 'Un detalle más para guardar en el corazón.',
        });
        persistState(true);
        renderStudioQuestions();
        refreshCurrentView();
      });

      optionsWrap.append(optionsList, btnAddOpt);
      card.appendChild(optionsWrap);
    } else {
      card.appendChild(
        createField('Texto de ejemplo (placeholder)', 'input', q.placeholder || '', (val) => {
          q.placeholder = val;
          persistStateDebounced();
          refreshCurrentView();
        })
      );
    }

    studioQuestionsList.appendChild(card);
  });
}

function createField(labelText, type, initialValue, onInput) {
  const group = document.createElement('div');
  group.className = 'field-group';

  const label = document.createElement('label');
  label.className = 'field-label';
  label.textContent = labelText;

  const control = document.createElement(type === 'textarea' ? 'textarea' : 'input');
  if (type !== 'textarea') control.type = 'text';
  control.className = type === 'textarea' ? 'field-textarea' : 'field-input';
  control.value = initialValue;
  control.addEventListener('input', () => onInput(control.value));

  group.append(label, control);
  return group;
}

function moveQuestion(index, delta) {
  const target = index + delta;
  if (target < 0 || target >= state.questions.length) return;
  const [moved] = state.questions.splice(index, 1);
  state.questions.splice(target, 0, moved);
  persistState(true);
  renderStudioQuestions();
  refreshCurrentView();
}

function deleteQuestion(index) {
  if (state.questions.length <= 1) return;
  const [removed] = state.questions.splice(index, 1);
  if (removed && state.answers && state.answers[removed.id]) {
    delete state.answers[removed.id];
  }
  persistState(true);
  renderStudioQuestions();
  refreshCurrentView();
}

function addNewQuestion() {
  const newQ = {
    id: `q_${Date.now()}`,
    type: 'choice',
    prompt: '¿Qué otro recuerdo de 2026 quieres guardar aquí?',
    hint: 'Elige o edita esta pregunta a tu manera',
    image: '',
    imageCaption: '',
    options: [
      { label: 'Una aventura inesperada', emoji: '✨', reaction: 'Esas sorpresas son las mejores.' },
      { label: 'Un abrazo que lo curó todo', emoji: '🤍', reaction: 'Siempre nuestro lugar seguro.' },
    ],
    placeholder: 'Escribe tu recuerdo aquí...',
  };
  state.questions.push(newQ);
  persistState(true);
  renderStudioQuestions();
  refreshCurrentView();
  studioQuestionsList.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetConfirmButton() {
  clearTimeout(resetConfirmTimer);
  btnResetDefault.classList.remove('is-confirming');
  btnResetDefault.textContent = 'Restablecer plantilla original';
  btnResetDefault.dataset.confirm = 'false';
}

// ==================== EVENT LISTENERS ====================
// Tap anywhere for subtle cosmic stardust burst
document.addEventListener('pointerdown', (e) => {
  if (studioDialog.open) return;
  if (e.target.closest('button, textarea, input, select, a')) return;
  cosmos.triggerBurst(e.clientX, e.clientY, '#ffaacd', 12);
});

// Welcome navigation
btnStart.addEventListener('click', (e) => {
  cosmos.triggerBurst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, '#ff3c78', 32);
  cosmos.triggerWave('#ff3c78');
  currentQuestionIndex = 0;
  setView('quiz');
});

btnContinue.addEventListener('click', () => {
  currentQuestionIndex = getFirstUnansweredIndex();
  setView('quiz');
});

btnWelcomeSummary.addEventListener('click', () => {
  setView('summary');
});

// Quiz navigation
btnQuizHome.addEventListener('click', () => setView('welcome'));

btnPrev.addEventListener('click', () => {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex -= 1;
    cosmos.triggerWave('#ffaacd');
    renderQuiz(true, 'backward');
  }
});

btnNext.addEventListener('click', () => {
  const currentQ = state.questions[currentQuestionIndex];
  if (!isQuestionAnswered(currentQ)) {
    triggerAnswerRequiredFeedback();
    return;
  }

  if (currentQuestionIndex < state.questions.length - 1) {
    currentQuestionIndex += 1;
    cosmos.triggerWave('#ffaacd');
    renderQuiz(true, 'forward');
  } else {
    cosmos.triggerWave('#ff3c78');
    setView('finale');
  }
});

// Finale actions
btnViewSummary.addEventListener('click', () => setView('summary'));
btnDownloadCard.addEventListener('click', () => handleDownloadSummaryCard(btnDownloadCard));
btnRestart.addEventListener('click', () => {
  currentQuestionIndex = 0;
  setView('welcome');
});

// Summary actions
btnSummaryBackRose.addEventListener('click', () => setView('finale'));
btnSummaryRoseBottom.addEventListener('click', () => setView('finale'));
btnSummaryHome.addEventListener('click', () => setView('welcome'));
btnSummaryDownload.addEventListener('click', () => handleDownloadSummaryCard(btnSummaryDownload));
btnSummaryWhatsApp.addEventListener('click', handleCopyWhatsApp);

// Studio open / close triggers
btnOpenStudio.addEventListener('click', () => openStudio('dedicatoria'));
btnQuizStudio.addEventListener('click', () => openStudio('preguntas'));
btnFinaleStudio.addEventListener('click', () => openStudio('dedicatoria'));
btnSummaryStudio.addEventListener('click', () => openStudio('dedicatoria'));
btnCloseStudio.addEventListener('click', closeStudio);

studioDialog.addEventListener('click', (e) => {
  if (e.target === studioDialog) {
    closeStudio();
  }
});

studioDialog.addEventListener('cancel', () => {
  refreshCurrentView();
});

studioTabs.forEach((tab) => {
  tab.addEventListener('click', () => switchStudioTab(tab.dataset.tab));
});

// Meta live editing
metaInputs.forEach((input) => {
  input.addEventListener('input', () => {
    const key = input.dataset.meta;
    if (!state.meta) state.meta = {};
    state.meta[key] = input.value;
    persistStateDebounced();
    refreshCurrentView();
  });

  input.addEventListener('change', () => {
    clearTimeout(saveDebounceTimer);
    persistState(true);
  });
});

btnAddQuestion.addEventListener('click', addNewQuestion);

// Export / Import / Reset
btnExportJson.addEventListener('click', () => {
  const json = exportStateJSON(state);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, 'nuestro-2026-recuerdos.json');
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Archivo JSON exportado');
});

btnImportJson.addEventListener('click', () => {
  inputImportJson.value = '';
  inputImportJson.click();
});

inputImportJson.addEventListener('change', async () => {
  const file = inputImportJson.files && inputImportJson.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const imported = importStateJSON(text);
    state = imported;
    persistState(false);
    populateStudioMeta();
    renderStudioQuestions();
    refreshCurrentView();
    showToast('Recuerdos importados con éxito');
  } catch (err) {
    showToast(err.message || 'El archivo JSON no es válido', 3400);
  }
});

btnResetDefault.addEventListener('click', () => {
  if (btnResetDefault.dataset.confirm !== 'true') {
    btnResetDefault.dataset.confirm = 'true';
    btnResetDefault.classList.add('is-confirming');
    btnResetDefault.textContent = 'Toca de nuevo para confirmar';
    resetConfirmTimer = setTimeout(resetConfirmButton, 4200);
    return;
  }

  state = resetState();
  currentQuestionIndex = 0;
  resetConfirmButton();
  populateStudioMeta();
  renderStudioQuestions();
  refreshCurrentView();
  showToast('Plantilla original restablecida');
});

// ==================== BOOT & PWA ====================
cosmos.start();
setView('welcome');

if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration errors in restricted origins
    });
  });
}
