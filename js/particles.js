/**
 * CosmosEngine — 60fps DPI-aware HTML5 Canvas 2D generative particle engine
 * Inspired by @shecodesmx's glowing Pygame rose animation on pure black space (#040208).
 *
 * Modes: 'ambient' | 'quiz' | 'sakura' | 'rose-finale' | 'fireworks'
 */

const BG_COLOR = '#040208';
const MAX_DPR = 2;
const ROSE_DURATION = 5.0; // seconds from entering rose-finale to full bloom

const PALETTE = {
  stem: '#1ec878',
  stemLight: '#6ff5b0',
  outer: '#e10f37',
  mid: '#ff3c78',
  inner: '#ffaacd',
  core: '#fff4f8',
  gold: '#ffd48c',
  amber: '#ff9e58',
  champagne: '#ffecc2',
  lavender: '#c77dff',
  sakuraLight: '#ffc2da',
  sakuraMid: '#ff7aa8',
  sakuraDeep: '#ff4d8d',
  sakuraWhite: '#fff4f8',
};

const POETIC_TOKENS = [
  'love',
  '2026',
  'siempre',
  'bloom()',
  'nosotros',
  'import amor',
  '♥',
  '✦',
  '*',
];

const ROSE_SYMBOLS = ['*', '+', '·', '♥', '✦'];

const VALID_MODES = new Set(['ambient', 'quiz', 'sakura', 'rose-finale', 'fireworks']);

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv;
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function pick(arr) {
  return arr[(Math.random() * arr.length) | 0];
}

function hexToRgba(hex, alpha) {
  if (typeof hex !== 'string' || !/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex.trim())) {
    return `rgba(255, 60, 120, ${alpha})`;
  }
  const clean = hex.trim().slice(1);
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Create a small offscreen radial-glow sprite for fast additive drawing
 * (avoids expensive per-particle ctx.shadowBlur on mobile GPUs).
 */
function createGlowSprite(color, size = 32) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const half = size * 0.5;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.22, hexToRgba(color, 0.95));
  grad.addColorStop(0.55, hexToRgba(color, 0.36));
  grad.addColorStop(1, hexToRgba(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export class CosmosEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      throw new Error('CosmosEngine requires a valid HTMLCanvasElement.');
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.mode = 'ambient';
    this.running = false;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;

    // Reduced motion preference
    this.motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    this.reducedMotion = this.motionQuery ? this.motionQuery.matches : false;

    // Pre-rendered glow sprites
    this.sprites = new Map();
    this._initSprites();

    // Scene state collections
    this.stars = [];
    this.shootingStars = [];
    this.shootingStarTimer = rand(1.6, 3.8);
    this.poeticTokens = [];
    this.constellationPoints = [];
    this.constellationEdges = [];
    this.constellationRunners = [];
    this.quizSparkles = [];
    this.bursts = [];
    this.burstRings = [];
    this.waves = [];
    this.rockets = [];
    this.fireworkSparks = [];
    this.fireworkFlashes = [];

    // Rose finale state
    this.roseParticles = [];
    this.roseOrbits = [];
    this.roseElapsed = 0;
    this.roseActive = false;
    this.roseWave1Fired = false;
    this.roseWave2Fired = false;
    this.roseWave3Fired = false;
    this.roseFireworkTimer = 0;

    // Sakura mode state
    this.sakuraBranches = [];
    this.sakuraBlossoms = [];
    this.sakuraPetals = [];
    this.sakuraBokeh = [];
    this.sakuraElapsed = 0;
    this.sakuraGustPhase = 0;

    // Fireworks scheduler & festive atmosphere state
    this.fireworkTimer = 0;
    this.fireworkSalvoQueue = [];
    this.fireworkElapsed = 0;
    this.skyLanterns = [];
    this.fireworkBokeh = [];
    this.fireworkEmbers = [];
    this.cityBuildings = [];
    this.cityLights = [];
    this.festiveArcPoints = [];

    // Bound listeners
    this._onResize = this._handleResize.bind(this);
    this._onMotionChange = (e) => {
      this.reducedMotion = Boolean(e.matches);
    };
    this._tick = this._loop.bind(this);

    this._handleResize();
    this._initStars();
    this._initPoeticTokens();
    this._initConstellationHeart();
    this._initQuizSparkles();
    this._initSakuraScene();
    this._initFireworksScene();
  }

  _initSprites() {
    const colors = [
      PALETTE.stem,
      PALETTE.stemLight,
      PALETTE.outer,
      PALETTE.mid,
      PALETTE.inner,
      PALETTE.core,
      PALETTE.gold,
      PALETTE.amber,
      PALETTE.champagne,
      PALETTE.lavender,
      PALETTE.sakuraLight,
      PALETTE.sakuraMid,
      PALETTE.sakuraDeep,
      PALETTE.sakuraWhite,
    ];
    for (const color of colors) {
      this.sprites.set(color, createGlowSprite(color, 32));
    }
  }

  _getSprite(color) {
    if (!this.sprites.has(color)) {
      this.sprites.set(color, createGlowSprite(color, 32));
    }
    return this.sprites.get(color);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._handleResize();

    window.addEventListener('resize', this._onResize, { passive: true });
    if (this.motionQuery) {
      if (typeof this.motionQuery.addEventListener === 'function') {
        this.motionQuery.addEventListener('change', this._onMotionChange);
      } else if (typeof this.motionQuery.addListener === 'function') {
        this.motionQuery.addListener(this._onMotionChange);
      }
    }

    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    if (!this.running) return;
    this.running = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.removeEventListener('resize', this._onResize);
    if (this.motionQuery) {
      if (typeof this.motionQuery.removeEventListener === 'function') {
        this.motionQuery.removeEventListener('change', this._onMotionChange);
      } else if (typeof this.motionQuery.removeListener === 'function') {
        this.motionQuery.removeListener(this._onMotionChange);
      }
    }
  }

  /**
   * @param {'ambient' | 'quiz' | 'sakura' | 'rose-finale' | 'fireworks'} mode
   */
  setMode(mode) {
    if (!VALID_MODES.has(mode)) return;
    const prev = this.mode;
    this.mode = mode;

    if (mode === 'sakura') {
      if (prev !== 'sakura') {
        this.sakuraElapsed = 0;
      }
    } else if (mode === 'rose-finale') {
      if (prev !== 'rose-finale' || !this.roseActive) {
        this._initRoseFinale();
      }
    } else if (mode === 'fireworks') {
      if (prev !== 'fireworks') {
        this.fireworkElapsed = 0;
      }
      this.fireworkTimer = 0.72;
      this.fireworkSalvoQueue = [];
      // Immediate celebratory salvo within 0.25s framed around the upper sky & sides
      this._spawnFirework(this.width * 0.2, this.height * 0.17, PALETTE.gold, 'willow');
      this.fireworkSalvoQueue.push(
        {
          delay: 0.14,
          fn: () =>
            this._spawnFirework(
              this.width * 0.8,
              this.height * 0.19,
              PALETTE.mid,
              'double-ring'
            ),
        },
        {
          delay: 0.26,
          fn: () =>
            this._spawnFirework(
              this.width * 0.5,
              this.height * 0.12,
              PALETTE.lavender,
              'chrysanthemum'
            ),
        }
      );
      if (!this.reducedMotion) {
        this._launchRocket(this.width * 0.16, this.height * 0.28, PALETTE.gold);
      }
    }
  }

  /**
   * Explode glowing particles, tiny hearts, and a soft expanding glow ring
   * at viewport CSS px coordinates.
   * @param {number} x
   * @param {number} y
   * @param {string} [color='#ff3c78']
   * @param {number} [count=28]
   */
  triggerBurst(x, y, color = '#ff3c78', count = 28) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = x - rect.left;
    const cy = y - rect.top;

    // Soft local expanding glow ring at tap point
    if (this.burstRings.length > 10) {
      this.burstRings.shift();
    }
    this.burstRings.push({
      x: cx,
      y: cy,
      color,
      life: 0,
      maxLife: this.reducedMotion ? 0.55 : 0.65,
      maxRadius: this.reducedMotion ? 44 : 88,
    });

    const effectiveCount = this.reducedMotion
      ? Math.min(count, 10)
      : Math.min(count, 60);

    // Cap total active burst particles for 60fps stability
    if (this.bursts.length > 280) {
      this.bursts.splice(0, this.bursts.length - 210);
    }

    const paletteMix = [color, PALETTE.core, PALETTE.gold, PALETTE.inner];
    for (let i = 0; i < effectiveCount; i++) {
      const angle = (Math.PI * 2 * i) / effectiveCount + rand(-0.2, 0.2);
      const speed = this.reducedMotion ? rand(18, 45) : rand(68, 230);
      const isHeart = Math.random() < 0.28;
      this.bursts.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (this.reducedMotion ? 5 : 24),
        size: isHeart ? rand(9, 14.5) : rand(2.4, 5.4),
        color: i % 4 === 0 ? pick(paletteMix) : color,
        alpha: 1,
        life: 0,
        maxLife: rand(0.75, 1.45),
        isHeart,
        isSparkle: !isHeart && Math.random() < 0.35,
        spin: rand(-2.8, 2.8),
        rotation: rand(0, Math.PI * 2),
      });
    }
  }

  /**
   * Expanding luminous ring pulse from center.
   * @param {string} [color='#ff3c78']
   */
  triggerWave(color = '#ff3c78') {
    if (this.waves.length > 12) {
      this.waves.shift();
    }
    const maxRadius = Math.hypot(this.width, this.height) * 0.58;
    this.waves.push({
      x: this.width * 0.5,
      y: this.mode === 'rose-finale' ? this.height * 0.43 : this.height * 0.5,
      radius: 12,
      maxRadius,
      color,
      life: 0,
      maxLife: this.reducedMotion ? 1.8 : 1.55,
      lineWidth: 2.4,
    });
  }

  /**
   * Returns 0..1 progress of the rose bloom animation.
   * @returns {number}
   */
  getRoseProgress() {
    if (!this.roseActive) return 0;
    const duration = this.reducedMotion ? 1.2 : ROSE_DURATION;
    return clamp(this.roseElapsed / duration, 0, 1);
  }

  _handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth || 300));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight || 150));
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    const prevW = this.width || w;
    const prevH = this.height || h;

    this.width = w;
    this.height = h;
    this.dpr = dpr;

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Rescale existing ambient positions smoothly on resize
    if (this.stars.length > 0 && (prevW !== w || prevH !== h)) {
      const sx = w / prevW;
      const sy = h / prevH;
      for (const s of this.stars) {
        s.x *= sx;
        s.y *= sy;
      }
      for (const t of this.poeticTokens) {
        t.x *= sx;
        t.y *= sy;
      }
      for (const sp of this.quizSparkles) {
        sp.x *= sx;
        sp.y *= sy;
      }
      for (const pt of this.sakuraPetals) {
        pt.x *= sx;
        pt.y *= sy;
      }
      for (const bk of this.sakuraBokeh) {
        bk.x *= sx;
        bk.y *= sy;
      }
      for (const bk of this.fireworkBokeh) {
        bk.x *= sx;
        bk.y *= sy;
      }
      for (const em of this.fireworkEmbers) {
        em.x *= sx;
        em.y *= sy;
      }
      for (const ln of this.skyLanterns) {
        ln.x *= sx;
        ln.y *= sy;
      }
    }
  }

  _initStars() {
    this.stars = [];
    const count = 148;
    const tints = [
      PALETTE.core,
      PALETTE.inner,
      PALETTE.gold,
      '#d6dcff',
      PALETTE.mid,
      PALETTE.lavender,
    ];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: rand(0.6, 2.0),
        baseAlpha: rand(0.24, 0.88),
        twinkleSpeed: rand(0.9, 2.9),
        phase: rand(0, Math.PI * 2),
        driftY: rand(-4.5, -1.0),
        color: i % 5 === 0 ? pick(tints) : PALETTE.core,
      });
    }
  }

  _spawnShootingStar() {
    if (this.reducedMotion || this.shootingStars.length >= 3) return;
    const fromLeft = Math.random() < 0.65;
    const startX = fromLeft
      ? rand(0.05, 0.55) * this.width
      : rand(0.45, 0.95) * this.width;
    const startY = rand(0.04, 0.34) * this.height;
    const angle = fromLeft ? rand(0.28, 0.58) : Math.PI - rand(0.28, 0.58);
    const speed = rand(420, 680);
    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: rand(68, 128),
      life: 0,
      maxLife: rand(0.55, 0.95),
      color: Math.random() < 0.72 ? PALETTE.gold : PALETTE.core,
    });
  }

  _initPoeticTokens() {
    this.poeticTokens = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const isGold = i % 3 === 0;
      this.poeticTokens.push({
        text: POETIC_TOKENS[i % POETIC_TOKENS.length],
        x: rand(0.06, 0.94) * this.width,
        y: rand(0.08, 0.94) * this.height,
        vy: rand(-42, -22),
        swayAmp: rand(12, 26),
        swaySpeed: rand(0.85, 1.55),
        phase: rand(0, Math.PI * 2),
        fontSize: rand(11, 15),
        alpha: rand(0.18, 0.34),
        color: isGold ? PALETTE.gold : PALETTE.inner,
      });
    }
  }

  _initConstellationHeart() {
    this.constellationPoints = [];
    this.constellationEdges = [];
    const total = 26;

    for (let i = 0; i < total; i++) {
      const t = (i / total) * Math.PI * 2;
      // Classic parametric heart normalized roughly to [-1, 1]
      const hx = (16 * Math.pow(Math.sin(t), 3)) / 17;
      const hy =
        -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        ) / 17;

      this.constellationPoints.push({
        nx: hx,
        ny: hy,
        r: i % 3 === 0 ? rand(2.2, 3.2) : rand(1.3, 2.2),
        phase: rand(0, Math.PI * 2),
        color: i % 4 === 0 ? PALETTE.gold : i % 2 === 0 ? PALETTE.mid : PALETTE.inner,
      });
      this.constellationEdges.push([i, (i + 1) % total]);
    }

    // Subtle interior constellation chords
    const chords = [
      [0, 13],
      [3, 10],
      [23, 16],
      [6, 20],
      [4, 22],
    ];
    for (const edge of chords) {
      this.constellationEdges.push(edge);
    }

    // Luminous sparks gliding smoothly along the constellation lines
    this.constellationRunners = [];
    const runnerCount = 7;
    for (let i = 0; i < runnerCount; i++) {
      this.constellationRunners.push({
        edgeIdx: (i * 4) % this.constellationEdges.length,
        t: rand(0, 1),
        speed: rand(0.45, 0.9),
        color: i % 2 === 0 ? PALETTE.gold : PALETTE.core,
      });
    }
  }

  _initQuizSparkles() {
    this.quizSparkles = [];
    const count = 22;
    for (let i = 0; i < count; i++) {
      this.quizSparkles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: rand(-11, -4),
        vx: rand(-3, 3),
        size: rand(1.5, 3.2),
        alpha: rand(0.18, 0.44),
        phase: rand(0, Math.PI * 2),
        color: i % 3 === 0 ? PALETTE.gold : PALETTE.inner,
      });
    }
  }

  /**
   * Build multi-forked framing cherry blossom trees, lush 5-petal blossom clusters,
   * subtle depth bokeh orbs, and 75 falling notched sakura petals.
   */
  _initSakuraScene() {
    // Multi-forked dark cherry-wood limbs framing top-left, top-right & sides
    // while keeping the center clear for quiz card legibility.
    this.sakuraBranches = [
      // Left tree trunk & multi-forked overhanging canopy limbs
      { p0: [-0.04, 1.03], p1: [0.05, 0.78], p2: [-0.01, 0.44], p3: [0.05, 0.13], w0: 15.5, w1: 6.5, sway: 0.35, blossoms: false },
      { p0: [0.04, 0.17], p1: [0.14, 0.08], p2: [0.28, 0.03], p3: [0.47, 0.07], w0: 7.0, w1: 1.5, sway: 1.15, blossoms: true },
      { p0: [0.17, 0.09], p1: [0.24, 0.03], p2: [0.34, 0.01], p3: [0.44, 0.02], w0: 3.6, w1: 1.0, sway: 1.35, blossoms: true },
      { p0: [0.24, 0.07], p1: [0.3, 0.1], p2: [0.37, 0.11], p3: [0.43, 0.14], w0: 2.8, w1: 0.9, sway: 1.3, blossoms: true },
      { p0: [0.03, 0.24], p1: [0.12, 0.18], p2: [0.22, 0.15], p3: [0.34, 0.18], w0: 5.2, w1: 1.3, sway: 1.05, blossoms: true },
      { p0: [0.13, 0.19], p1: [0.18, 0.24], p2: [0.24, 0.26], p3: [0.29, 0.29], w0: 2.6, w1: 0.9, sway: 1.15, blossoms: true },
      { p0: [0.02, 0.46], p1: [0.07, 0.42], p2: [0.12, 0.39], p3: [0.18, 0.42], w0: 4.0, w1: 1.1, sway: 0.88, blossoms: true },
      { p0: [0.08, 0.42], p1: [0.11, 0.47], p2: [0.15, 0.49], p3: [0.19, 0.52], w0: 2.4, w1: 0.85, sway: 0.95, blossoms: true },
      { p0: [0.02, 0.84], p1: [0.08, 0.8], p2: [0.14, 0.82], p3: [0.22, 0.88], w0: 4.8, w1: 1.2, sway: 0.68, blossoms: true },

      // Right tree trunk & multi-forked overhanging canopy limbs
      { p0: [1.04, 1.03], p1: [0.95, 0.76], p2: [1.01, 0.45], p3: [0.94, 0.14], w0: 14.5, w1: 6.2, sway: 0.35, blossoms: false },
      { p0: [0.95, 0.18], p1: [0.85, 0.08], p2: [0.71, 0.04], p3: [0.53, 0.09], w0: 6.8, w1: 1.5, sway: 1.15, blossoms: true },
      { p0: [0.82, 0.1], p1: [0.75, 0.04], p2: [0.65, 0.01], p3: [0.56, 0.03], w0: 3.5, w1: 1.0, sway: 1.35, blossoms: true },
      { p0: [0.75, 0.08], p1: [0.69, 0.12], p2: [0.62, 0.13], p3: [0.57, 0.16], w0: 2.7, w1: 0.9, sway: 1.3, blossoms: true },
      { p0: [0.96, 0.26], p1: [0.88, 0.2], p2: [0.78, 0.18], p3: [0.67, 0.22], w0: 5.0, w1: 1.2, sway: 1.0, blossoms: true },
      { p0: [0.86, 0.21], p1: [0.81, 0.26], p2: [0.75, 0.28], p3: [0.71, 0.31], w0: 2.5, w1: 0.85, sway: 1.1, blossoms: true },
      { p0: [0.98, 0.54], p1: [0.93, 0.49], p2: [0.87, 0.48], p3: [0.82, 0.52], w0: 4.0, w1: 1.1, sway: 0.88, blossoms: true },
      { p0: [0.91, 0.5], p1: [0.88, 0.55], p2: [0.84, 0.58], p3: [0.8, 0.6], w0: 2.3, w1: 0.85, sway: 0.95, blossoms: true },
      { p0: [0.98, 0.86], p1: [0.92, 0.82], p2: [0.85, 0.84], p3: [0.77, 0.9], w0: 4.6, w1: 1.2, sway: 0.68, blossoms: true },
    ];

    const evalCubic = (b, t) => {
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;
      return [
        mt2 * mt * b.p0[0] +
          3 * mt2 * t * b.p1[0] +
          3 * mt * t2 * b.p2[0] +
          t2 * t * b.p3[0],
        mt2 * mt * b.p0[1] +
          3 * mt2 * t * b.p1[1] +
          3 * mt * t2 * b.p2[1] +
          t2 * t * b.p3[1],
      ];
    };

    const blossomColors = [
      PALETTE.sakuraLight,
      PALETTE.sakuraMid,
      PALETTE.sakuraDeep,
      PALETTE.sakuraWhite,
    ];

    this.sakuraBlossoms = [];
    for (const b of this.sakuraBranches) {
      if (!b.blossoms) continue;
      const clusterCount = b.w0 > 5.0 ? 30 : b.w0 > 3.2 ? 20 : 14;
      for (let i = 0; i < clusterCount; i++) {
        const u = rand(0.1, 1.0);
        const [bx, by] = evalCubic(b, u);
        const spread = lerp(0.018, 0.056, u);
        const angle = rand(0, Math.PI * 2);
        const dist = Math.sqrt(Math.random()) * spread;
        this.sakuraBlossoms.push({
          nx: bx + Math.cos(angle) * dist,
          ny: by + Math.sin(angle) * dist * 0.72,
          size: rand(2.8, 6.4),
          alpha: rand(0.58, 0.96),
          color: pick(blossomColors),
          isFlower: Math.random() < 0.34,
          rotation: rand(0, Math.PI * 2),
          swayFactor: b.sway * lerp(0.45, 1.15, u),
          phase: rand(0, Math.PI * 2),
          twinkleSpeed: rand(1.1, 2.5),
        });
      }
    }

    // Subtle soft background/foreground sakura bokeh orbs for atmospheric depth
    this.sakuraBokeh = [];
    for (let i = 0; i < 16; i++) {
      const isForeground = i >= 12;
      this.sakuraBokeh.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: rand(6, 16) * (isForeground ? 1.4 : 0.7),
        vy: rand(8, 20) * (isForeground ? 1.4 : 0.7),
        r: isForeground ? rand(18, 30) : rand(10, 22),
        alpha: isForeground ? rand(0.05, 0.09) : rand(0.06, 0.13),
        color: pick(blossomColors),
        phase: rand(0, Math.PI * 2),
      });
    }

    // 75 falling cherry-blossom petals (notched silhouettes with 3D flutter)
    this.sakuraPetals = [];
    const petalCount = 75;
    for (let i = 0; i < petalCount; i++) {
      this.sakuraPetals.push(this._createSakuraPetal(true));
    }
  }

  _createSakuraPetal(initial = false) {
    const depth = rand(0.42, 1.25);
    const spawnFromLeft = Math.random() < 0.38;
    const x = initial
      ? rand(-0.05, 1.05) * this.width
      : spawnFromLeft
        ? rand(-28, this.width * 0.26)
        : rand(-12, this.width * 1.08);
    const y = initial
      ? rand(-0.08, 1.02) * this.height
      : spawnFromLeft
        ? rand(-20, this.height * 0.48)
        : rand(-52, -8);

    const palettes = [
      [PALETTE.sakuraWhite, PALETTE.sakuraLight],
      [PALETTE.sakuraLight, PALETTE.sakuraMid],
      [PALETTE.sakuraMid, PALETTE.sakuraDeep],
      [PALETTE.sakuraWhite, PALETTE.sakuraMid],
    ];
    const [tipColor, baseColor] = pick(palettes);

    return {
      x,
      y,
      depth,
      size: rand(5.8, 11.6) * depth,
      vx: rand(18, 46) * depth,
      vy: rand(26, 62) * depth,
      swayAmp: rand(14, 38) * depth,
      swaySpeed: rand(0.75, 1.8),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-2.1, 2.1),
      flutterPhase: rand(0, Math.PI * 2),
      flutterSpeed: rand(1.8, 4.0),
      phase: rand(0, Math.PI * 2),
      alpha: clamp(rand(0.4, 0.9) * depth, 0.3, 0.94),
      tipColor,
      baseColor,
    };
  }

  /**
   * Build festive New Year's Eve atmosphere for 'fireworks' mode:
   * distant dreamy city skyline + twinkling warm lights, floating sky lanterns
   * along left/right margins, champagne/gold bokeh orbs, floating embers, and
   * a delicate top constellation shimmer arc.
   */
  _initFireworksScene() {
    // 1. Subtle distant skyline silhouette (normalized coordinates)
    this.cityBuildings = [];
    this.cityLights = [];
    let cursorX = 0.04;
    while (cursorX < 0.96) {
      // Leave slight soft rolling gaps near edges so hills breathe
      const edgeBias = Math.abs(cursorX - 0.5);
      if (Math.random() < 0.22 + edgeBias * 0.25) {
        cursorX += rand(0.02, 0.05);
        continue;
      }
      const bw = rand(0.018, 0.042);
      const centerLift = Math.max(0, 1 - edgeBias * 2.1);
      const bh = rand(0.022, 0.046) + centerLift * rand(0.012, 0.038);
      const hasSpire = centerLift > 0.35 && Math.random() < 0.32;
      this.cityBuildings.push({
        nx: cursorX,
        nw: bw,
        nh: bh,
        hasSpire,
        spireH: hasSpire ? rand(0.01, 0.024) : 0,
      });

      // Tiny twinkling warm windows on each building
      const lightCount = Math.floor(rand(2, 6));
      for (let i = 0; i < lightCount; i++) {
        this.cityLights.push({
          nx: cursorX + rand(0.18, 0.82) * bw,
          nyOffset: rand(0.18, 0.86) * bh,
          size: rand(0.9, 1.8),
          alpha: rand(0.32, 0.88),
          twinkleSpeed: rand(1.1, 3.2),
          phase: rand(0, Math.PI * 2),
          color:
            Math.random() < 0.68
              ? PALETTE.gold
              : Math.random() < 0.72
                ? PALETTE.champagne
                : PALETTE.inner,
        });
      }
      cursorX += bw + rand(0.002, 0.012);
    }

    // Scattered warm village lights tucked along the lower hills
    for (let i = 0; i < 24; i++) {
      this.cityLights.push({
        nx: rand(0.02, 0.98),
        nyOffset: rand(0.006, 0.028),
        size: rand(0.9, 1.6),
        alpha: rand(0.24, 0.68),
        twinkleSpeed: rand(0.9, 2.8),
        phase: rand(0, Math.PI * 2),
        color: Math.random() < 0.7 ? PALETTE.amber : PALETTE.gold,
      });
    }

    // 2. Floating golden & amber sky lanterns rising along left & right margins
    this.skyLanterns = [];
    const lanternCount = 12;
    for (let i = 0; i < lanternCount; i++) {
      const side = i % 2 === 0 ? 'left' : 'right';
      this.skyLanterns.push(this._createSkyLantern(side, true));
    }

    // 3. Champagne & gold atmospheric bokeh orbs
    this.fireworkBokeh = [];
    const bokehColors = [PALETTE.gold, PALETTE.champagne, PALETTE.amber, PALETTE.inner];
    for (let i = 0; i < 18; i++) {
      const inMargin = i < 12;
      const onLeft = i % 2 === 0;
      const bx = inMargin
        ? onLeft
          ? rand(0.02, 0.34) * this.width
          : rand(0.66, 0.98) * this.width
        : rand(0.18, 0.82) * this.width;
      this.fireworkBokeh.push({
        x: bx,
        y: Math.random() * this.height,
        vx: rand(-5, 5),
        vy: rand(-12, -4),
        r: rand(12, 32),
        alpha: rand(0.04, 0.105),
        color: pick(bokehColors),
        phase: rand(0, Math.PI * 2),
        pulseSpeed: rand(0.6, 1.4),
      });
    }

    // 4. Delicate floating warm embers / champagne sparks
    this.fireworkEmbers = [];
    const emberColors = [PALETTE.gold, PALETTE.champagne, PALETTE.amber, PALETTE.inner, PALETTE.core];
    for (let i = 0; i < 36; i++) {
      this.fireworkEmbers.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: rand(-8, 8),
        vy: rand(-22, -7),
        size: rand(1.1, 2.7),
        alpha: rand(0.22, 0.62),
        phase: rand(0, Math.PI * 2),
        swayAmp: rand(6, 16),
        swaySpeed: rand(0.8, 1.9),
        color: pick(emberColors),
      });
    }

    // 5. Subtle festive constellation shimmer arc across the upper sky
    this.festiveArcPoints = [];
    const arcCount = 13;
    for (let i = 0; i < arcCount; i++) {
      const u = i / (arcCount - 1);
      const nx = lerp(0.06, 0.94, u);
      const arch = Math.sin(u * Math.PI);
      const ny = 0.14 - arch * 0.085 + (i % 2 === 0 ? -0.008 : 0.01);
      this.festiveArcPoints.push({
        nx,
        ny,
        r: i % 3 === 0 ? rand(2.0, 2.9) : rand(1.1, 1.9),
        phase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(1.2, 2.6),
        color: i % 3 === 0 ? PALETTE.champagne : i % 2 === 0 ? PALETTE.gold : PALETTE.inner,
        isStar: i % 3 === 0,
      });
    }
  }

  _createSkyLantern(side = null, initial = false) {
    const chosenSide = side || (Math.random() < 0.5 ? 'left' : 'right');
    const depth = rand(0.55, 1.15);
    const nx = chosenSide === 'left' ? rand(0.03, 0.24) : rand(0.76, 0.97);
    const x = nx * this.width;
    const y = initial
      ? rand(0.08, 0.94) * this.height
      : this.height + rand(18, 64);

    return {
      side: chosenSide,
      x,
      y,
      depth,
      size: rand(8.5, 14.5) * depth,
      vy: rand(-20, -9) * depth,
      swayAmp: rand(8, 22) * depth,
      swaySpeed: rand(0.45, 0.95),
      tiltPhase: rand(0, Math.PI * 2),
      flickerPhase: rand(0, Math.PI * 2),
      flickerSpeed: rand(3.2, 6.2),
      alpha: clamp(rand(0.42, 0.86) * depth, 0.36, 0.92),
      tone: Math.random() < 0.65 ? PALETTE.gold : PALETTE.amber,
    };
  }

  /**
   * Build ~1,180 staged glowing particles & tiny symbols for the signature
   * SheCodesMx glowing rose: stem -> leaves -> sepals -> sculptural 3D layered petals -> orbiting golden stardust ribbons.
   */
  _initRoseFinale() {
    this.roseElapsed = 0;
    this.roseActive = true;
    this.roseWave1Fired = false;
    this.roseWave2Fired = false;
    this.roseWave3Fired = false;
    this.roseFireworkTimer = 0;
    this.roseParticles = [];
    this.roseOrbits = [];

    const addParticle = (opts) => {
      const startAngle = rand(0, Math.PI * 2);
      const startRadius = rand(0.75, 1.85);
      this.roseParticles.push({
        sx: Math.cos(startAngle) * startRadius,
        sy: Math.sin(startAngle) * startRadius * 0.92,
        tx: opts.tx,
        ty: opts.ty,
        delay: opts.delay,
        duration: opts.duration,
        color: opts.color,
        size: opts.size,
        alpha: opts.alpha ?? 0.92,
        part: opts.part,
        layer: opts.layer ?? 0,
        symbol: opts.symbol || null,
        swirlDir: Math.random() < 0.5 ? 1 : -1,
        swirlTurns: rand(1.3, 2.9),
        phase: rand(0, Math.PI * 2),
        shimmerSpeed: rand(1.5, 3.6),
      });
    };

    // 1. Emerald-green glowing stem (0.0s - 1.55s): graceful slight S-curve
    const stemCount = 152;
    for (let i = 0; i < stemCount; i++) {
      const u = i / (stemCount - 1);
      const y = lerp(1.22, 0.24, u);
      const curveX = Math.sin(u * Math.PI * 1.15) * 0.055;
      const spread = (Math.random() - 0.5) * lerp(0.036, 0.022, u);
      const isHighlight = Math.random() < 0.3;
      addParticle({
        tx: curveX + spread,
        ty: y,
        delay: u * 0.9,
        duration: rand(0.55, 0.75),
        color: isHighlight ? PALETTE.stemLight : PALETTE.stem,
        size: isHighlight ? rand(1.9, 3.2) : rand(2.2, 3.8),
        part: 'stem',
        symbol: Math.random() < 0.16 ? pick(['·', '+', '*']) : null,
      });
    }

    // 2. Two curved botanical leaves (0.75s - 2.2s)
    const buildLeaf = (side, attachY, tilt, baseDelay) => {
      const leafCount = 96;
      const attachX = Math.sin(((1.22 - attachY) / 0.98) * Math.PI * 1.15) * 0.055;
      for (let i = 0; i < leafCount; i++) {
        const u = Math.pow(Math.random(), 0.72);
        const length = 0.45 * u;
        const maxHalfWidth = 0.148 * Math.sin(u * Math.PI) * (1 - 0.14 * u);
        const edgePick = Math.random();
        let v;
        if (edgePick < 0.38) {
          v = (Math.random() < 0.5 ? 1 : -1) * rand(0.84, 1.0);
        } else if (edgePick < 0.58) {
          v = rand(-0.13, 0.13);
        } else {
          v = rand(-0.84, 0.84);
        }

        const localX = length;
        const localY = v * maxHalfWidth - Math.sin(u * Math.PI) * 0.05;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        const rx = (localX * cosT - localY * sinT) * side;
        const ry = localX * sinT + localY * cosT;

        const isVeinOrRim = Math.abs(v) > 0.84 || Math.abs(v) < 0.15;
        addParticle({
          tx: attachX + rx,
          ty: attachY + ry,
          delay: baseDelay + u * 0.55 + rand(0, 0.12),
          duration: rand(0.55, 0.75),
          color: isVeinOrRim && Math.random() < 0.58 ? PALETTE.stemLight : PALETTE.stem,
          size: isVeinOrRim ? rand(2.1, 3.5) : rand(1.6, 2.9),
          part: 'leaf',
          symbol: Math.random() < 0.18 ? pick(['·', '*', '+']) : null,
        });
      }
    };

    buildLeaf(-1, 0.78, -0.46, 0.95);
    buildLeaf(1, 0.62, -0.52, 1.25);

    // Glowing sepals cradling the base of the rose bud
    for (let i = 0; i < 38; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const u = Math.random();
      const tx = side * (0.04 + u * 0.23);
      const ty = 0.24 - Math.sin(u * Math.PI * 0.8) * 0.125 + u * 0.04;
      addParticle({
        tx,
        ty,
        delay: 1.55 + u * 0.35,
        duration: 0.6,
        color: Math.random() < 0.44 ? PALETTE.stemLight : PALETTE.stem,
        size: rand(1.9, 3.1),
        part: 'leaf',
      });
    }

    // 3. Sculptural multi-layered 3D cupped rose petals (1.75s - 4.75s)
    const buildPetalRing = ({
      count,
      petalCount,
      minR,
      maxR,
      phaseOffset,
      tiltY,
      yOffset,
      cupLift,
      color,
      accentColor,
      delayStart,
      delaySpan,
      part,
      layer,
      symbolChance,
    }) => {
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2 + rand(-0.035, 0.035);
        // Sculptural rose-petal scallop curve with crisp overlapping lobes
        const wave = 0.5 + 0.5 * Math.cos(petalCount * theta + phaseOffset);
        const scalloped = Math.pow(wave, 0.62);
        // Concentrate glow along petal rims & curled edges for unmistakable 3D form
        const radialFill =
          Math.random() < 0.54 ? rand(0.8, 1.0) : Math.pow(Math.random(), 0.52);
        const r = lerp(minR, maxR, scalloped * radialFill);

        // Spiral curl + 3D foreshortened cup elevation
        const curl = theta + r * 0.42;
        const tx = Math.cos(curl) * r;
        const ty =
          Math.sin(curl) * r * tiltY +
          yOffset -
          cupLift * scalloped * radialFill * (0.5 + 0.5 * Math.sin(curl));

        const isRim = radialFill > 0.85;
        const chosenColor =
          isRim && accentColor && Math.random() < 0.48 ? accentColor : color;

        addParticle({
          tx,
          ty,
          delay: delayStart + (i / count) * delaySpan + rand(0, 0.14),
          duration: rand(0.85, 1.15),
          color: chosenColor,
          size: isRim ? rand(2.4, 4.2) : rand(1.8, 3.4),
          alpha: isRim ? 0.98 : rand(0.74, 0.93),
          part,
          layer,
          symbol: Math.random() < symbolChance ? pick(ROSE_SYMBOLS) : null,
        });
      }
    };

    // Warm white luminous core (tight golden-angle phyllotaxis spiral bud)
    const coreCount = 92;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < coreCount; i++) {
      const u = i / coreCount;
      const r = 0.145 * Math.sqrt(u);
      const theta = i * goldenAngle;
      addParticle({
        tx: Math.cos(theta) * r,
        ty: Math.sin(theta) * r * 0.76 - 0.145,
        delay: 1.9 + u * 0.5,
        duration: rand(0.65, 0.85),
        color: i < 42 ? PALETTE.core : PALETTE.inner,
        size: i < 28 ? rand(2.7, 4.5) : rand(2.0, 3.6),
        alpha: 0.99,
        part: 'core',
        layer: 0,
        symbol: Math.random() < 0.24 ? pick(['✦', '*', '♥']) : null,
      });
    }

    // Inner petals: soft pink (#ffaacd) with warm-white curled rims
    buildPetalRing({
      count: 170,
      petalCount: 5,
      minR: 0.11,
      maxR: 0.31,
      phaseOffset: 0.25,
      tiltY: 0.8,
      yOffset: -0.115,
      cupLift: 0.055,
      color: PALETTE.inner,
      accentColor: PALETTE.core,
      delayStart: 2.2,
      delaySpan: 0.75,
      part: 'inner',
      layer: 1,
      symbolChance: 0.24,
    });

    // Middle petals: bright neon magenta (#ff3c78) with soft pink highlights
    buildPetalRing({
      count: 245,
      petalCount: 6,
      minR: 0.22,
      maxR: 0.51,
      phaseOffset: 1.15,
      tiltY: 0.85,
      yOffset: -0.06,
      cupLift: 0.075,
      color: PALETTE.mid,
      accentColor: PALETTE.inner,
      delayStart: 2.8,
      delaySpan: 0.85,
      part: 'mid',
      layer: 2,
      symbolChance: 0.25,
    });

    // Outer petals: rich crimson (#e10f37) with neon magenta rim definition
    buildPetalRing({
      count: 275,
      petalCount: 7,
      minR: 0.35,
      maxR: 0.7,
      phaseOffset: 0.55,
      tiltY: 0.89,
      yOffset: -0.005,
      cupLift: 0.08,
      color: PALETTE.outer,
      accentColor: PALETTE.mid,
      delayStart: 3.4,
      delaySpan: 0.95,
      part: 'outer',
      layer: 3,
      symbolChance: 0.22,
    });

    // 4. Orbiting golden stardust ribbons (#ffd48c) around the luminous rose
    const orbitCount = 42;
    for (let i = 0; i < orbitCount; i++) {
      this.roseOrbits.push({
        angle: (i / orbitCount) * Math.PI * 2 + rand(-0.2, 0.2),
        speed: rand(0.36, 0.82) * (i % 2 === 0 ? 1 : -1),
        radiusX: rand(0.56, 1.08),
        radiusY: rand(0.44, 0.92),
        tilt: rand(-0.38, 0.38),
        yOffset: rand(-0.18, 0.36),
        size: rand(1.9, 3.6),
        phase: rand(0, Math.PI * 2),
        delay: rand(3.6, 5.0),
        hasRibbon: i < 16,
        symbol: Math.random() < 0.3 ? pick(['✦', '*', '·']) : null,
      });
    }
  }

  /**
   * Spawn a multi-layered firework burst:
   * 'chrysanthemum' | 'willow' | 'double-ring' | 'heart'
   */
  _spawnFirework(x, y, primaryColor, forcedStyle = null) {
    // Cap total sparks for consistent 60fps
    if (this.fireworkSparks.length > 580) {
      this.fireworkSparks.splice(0, this.fireworkSparks.length - 440);
    }

    const fwColors = [
      PALETTE.gold,
      PALETTE.mid,
      PALETTE.inner,
      PALETTE.core,
      PALETTE.lavender,
    ];
    const color = primaryColor || pick(fwColors);
    const secondary =
      color === PALETTE.gold
        ? PALETTE.core
        : color === PALETTE.lavender
          ? PALETTE.inner
          : color === PALETTE.mid
            ? PALETTE.gold
            : PALETTE.mid;

    const style =
      forcedStyle ||
      pick(['chrysanthemum', 'willow', 'double-ring', 'chrysanthemum', 'heart']);

    // Subtle sky-flash bloom on detonation
    if (!this.reducedMotion) {
      if (this.fireworkFlashes.length > 8) this.fireworkFlashes.shift();
      this.fireworkFlashes.push({
        x,
        y,
        color,
        radius: rand(95, 165),
        life: 0,
        maxLife: 0.45,
      });
    }

    const pushSpark = (vx, vy, opts) => {
      this.fireworkSparks.push({
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        color: opts.color,
        size: opts.size,
        life: 0,
        maxLife: opts.maxLife,
        drag: opts.drag ?? 0.96,
        gravity: opts.gravity ?? 44,
        crackle: opts.crackle ?? false,
        twinklePhase: rand(0, Math.PI * 2),
      });
    };

    if (style === 'heart') {
      const count = this.reducedMotion ? 18 : 52;
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const hx = (16 * Math.pow(Math.sin(t), 3)) / 16;
        const hy =
          -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          ) / 16;
        const speed = this.reducedMotion ? 42 : rand(62, 86);
        pushSpark(hx * speed, hy * speed, {
          color: i % 3 === 0 ? PALETTE.core : i % 2 === 0 ? PALETTE.mid : PALETTE.inner,
          size: rand(2.1, 3.8),
          maxLife: rand(2.4, 3.3),
          drag: 0.968,
          gravity: 16,
          crackle: true,
        });
      }
      return;
    }

    if (style === 'willow') {
      const count = this.reducedMotion ? 16 : 48;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.08, 0.08);
        const speed = this.reducedMotion ? rand(30, 58) : rand(58, 152);
        pushSpark(Math.cos(angle) * speed, Math.sin(angle) * speed - 14, {
          color: i % 5 === 0 ? PALETTE.core : PALETTE.gold,
          size: rand(1.9, 3.5),
          maxLife: rand(1.6, 2.4),
          drag: 0.972,
          gravity: 68,
          crackle: true,
        });
      }
      return;
    }

    if (style === 'double-ring') {
      const outerCount = this.reducedMotion ? 14 : 36;
      const innerCount = this.reducedMotion ? 10 : 22;
      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2 + rand(-0.05, 0.05);
        const speed = this.reducedMotion ? 56 : rand(125, 165);
        pushSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, {
          color,
          size: rand(2.0, 3.6),
          maxLife: rand(1.2, 1.9),
          drag: 0.955,
          gravity: 42,
          crackle: i % 2 === 0,
        });
      }
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2 + rand(-0.08, 0.08);
        const speed = this.reducedMotion ? 32 : rand(62, 92);
        pushSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, {
          color: secondary,
          size: rand(1.8, 3.2),
          maxLife: rand(1.0, 1.6),
          drag: 0.952,
          gravity: 36,
          crackle: true,
        });
      }
      return;
    }

    // Default: lush chrysanthemum
    const count = this.reducedMotion ? 16 : 48;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand(-0.1, 0.1);
      const speed = this.reducedMotion ? rand(28, 60) : rand(52, 168);
      pushSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, {
        color: i % 4 === 0 ? secondary : color,
        size: rand(1.9, 3.7),
        maxLife: rand(1.15, 2.05),
        drag: 0.958,
        gravity: 46,
        crackle: i % 3 === 0,
      });
    }
  }

  _launchRocket(targetX = null, targetY = null, forcedColor = null) {
    if (this.rockets.length >= 5) return;
    // Favor left/right/top framing lanes so bursts shine around quiz cards too
    let x = targetX;
    let ty = targetY;
    if (x === null) {
      const lane = Math.random();
      if (lane < 0.38) {
        x = rand(0.08, 0.3) * this.width;
        ty = rand(0.1, 0.38) * this.height;
      } else if (lane < 0.76) {
        x = rand(0.7, 0.92) * this.width;
        ty = rand(0.1, 0.38) * this.height;
      } else {
        x = rand(0.32, 0.68) * this.width;
        ty = rand(0.08, 0.2) * this.height;
      }
    } else if (ty === null) {
      ty = rand(0.12, 0.34) * this.height;
    }

    const fwColors = [PALETTE.gold, PALETTE.mid, PALETTE.inner, PALETTE.lavender, PALETTE.core];
    const color = forcedColor || pick(fwColors);
    this.rockets.push({
      x,
      y: this.height + 10,
      vx: rand(-26, 26),
      vy: -rand(380, 520),
      targetY: ty,
      color,
      trail: [{ x, y: this.height + 10 }],
    });
  }

  _loop(now) {
    if (!this.running) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    this.elapsed += dt;

    this._update(dt);
    this._render();

    this.rafId = requestAnimationFrame(this._tick);
  }

  _update(dt) {
    const motionScale = this.reducedMotion ? 0.18 : 1;

    // Update stardust
    for (const s of this.stars) {
      s.y += s.driftY * dt * motionScale;
      if (s.y < -4) {
        s.y = this.height + 4;
        s.x = Math.random() * this.width;
      }
    }

    // Occasional graceful shooting stars in ambient, quiz, sakura, and fireworks
    if (
      !this.reducedMotion &&
      (this.mode === 'ambient' ||
        this.mode === 'quiz' ||
        this.mode === 'sakura' ||
        this.mode === 'fireworks')
    ) {
      this.shootingStarTimer -= dt;
      if (this.shootingStarTimer <= 0) {
        this.shootingStarTimer =
          this.mode === 'fireworks' ? rand(2.2, 4.6) : rand(2.6, 5.8);
        this._spawnShootingStar();
      }
    }
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.life += dt;
      if (st.life >= st.maxLife) {
        this.shootingStars.splice(i, 1);
        continue;
      }
      st.x += st.vx * dt;
      st.y += st.vy * dt;
    }

    // Update ambient poetic tokens & constellation line runners
    if (this.mode === 'ambient') {
      for (const t of this.poeticTokens) {
        t.y += t.vy * dt * motionScale;
        if (t.y < -28) {
          t.y = this.height + 24;
          t.x = rand(0.06, 0.94) * this.width;
        }
      }
      if (!this.reducedMotion) {
        for (const r of this.constellationRunners) {
          r.t += r.speed * dt;
          if (r.t >= 1) {
            r.t -= 1;
            r.edgeIdx = (r.edgeIdx + 1) % this.constellationEdges.length;
          }
        }
      }
    }

    // Update quiz floating sparkles
    if (this.mode === 'quiz') {
      for (const sp of this.quizSparkles) {
        sp.y += sp.vy * dt * motionScale;
        sp.x += sp.vx * dt * motionScale;
        if (sp.y < -10) {
          sp.y = this.height + 10;
          sp.x = Math.random() * this.width;
        }
        if (sp.x < -10) sp.x = this.width + 10;
        if (sp.x > this.width + 10) sp.x = -10;
      }
    }

    // Update sakura falling petals & atmospheric depth bokeh
    if (this.mode === 'sakura') {
      this.sakuraElapsed += dt;
      this.sakuraGustPhase += dt * 0.42;
      // Occasional gentle wind-gust flurries sweeping diagonally
      const gustPulse = Math.pow(Math.max(0, Math.sin(this.sakuraGustPhase)), 3);
      const windGust = this.reducedMotion
        ? 0
        : Math.sin(this.elapsed * 0.6) * 14 + gustPulse * 46;
      const speedScale = this.reducedMotion ? 0.14 : 1;

      for (const bk of this.sakuraBokeh) {
        bk.x += (bk.vx + windGust * 0.25) * dt * speedScale;
        bk.y += bk.vy * dt * speedScale;
        if (bk.y > this.height + bk.r * 2) {
          bk.y = -bk.r * 2;
          bk.x = Math.random() * this.width;
        }
        if (bk.x > this.width + bk.r * 2) {
          bk.x = -bk.r * 2;
        }
      }

      for (let i = 0; i < this.sakuraPetals.length; i++) {
        const pt = this.sakuraPetals[i];
        const swayVx = this.reducedMotion
          ? 0
          : Math.cos(this.elapsed * pt.swaySpeed + pt.phase) * pt.swayAmp;
        pt.x += (pt.vx + windGust * pt.depth + swayVx * 0.65) * dt * speedScale;
        pt.y += (pt.vy + gustPulse * 8 * pt.depth) * dt * speedScale;
        pt.rot += (pt.rotSpeed + gustPulse * 1.4) * dt * speedScale;
        pt.flutterPhase += pt.flutterSpeed * dt * speedScale;

        if (pt.y > this.height + 34 || pt.x > this.width + 48) {
          this.sakuraPetals[i] = this._createSakuraPetal(false);
        }
      }
    }

    // Update rose-finale timeline & celebratory accents
    if (this.mode === 'rose-finale' && this.roseActive) {
      this.roseElapsed += dt;

      if (!this.reducedMotion) {
        if (!this.roseWave1Fired && this.roseElapsed >= 4.6) {
          this.roseWave1Fired = true;
          this.triggerWave(PALETTE.mid);
          this._spawnFirework(this.width * 0.18, this.height * 0.22, PALETTE.gold, 'willow');
          this._spawnFirework(this.width * 0.82, this.height * 0.2, PALETTE.mid, 'double-ring');
        }
        if (!this.roseWave2Fired && this.roseElapsed >= 5.3) {
          this.roseWave2Fired = true;
          this.triggerWave(PALETTE.gold);
          this._spawnFirework(this.width * 0.5, this.height * 0.14, PALETTE.gold, 'chrysanthemum');
        }
        if (!this.roseWave3Fired && this.roseElapsed >= 6.0) {
          this.roseWave3Fired = true;
          this.triggerWave(PALETTE.inner);
          this._spawnFirework(this.width * 0.22, this.height * 0.16, PALETTE.lavender, 'heart');
        }
        if (this.roseElapsed >= 6.4) {
          this.roseFireworkTimer -= dt;
          if (this.roseFireworkTimer <= 0) {
            this.roseFireworkTimer = rand(1.8, 2.8);
            const sideX =
              Math.random() < 0.5
                ? rand(0.09, 0.28) * this.width
                : rand(0.72, 0.91) * this.width;
            const y = rand(0.12, 0.34) * this.height;
            this._spawnFirework(sideX, y, pick([PALETTE.gold, PALETTE.mid, PALETTE.lavender]));
          }
        }
      }
    }

    // Process immediate fireworks salvo queue
    if (this.fireworkSalvoQueue.length > 0) {
      for (let i = this.fireworkSalvoQueue.length - 1; i >= 0; i--) {
        const item = this.fireworkSalvoQueue[i];
        item.delay -= dt;
        if (item.delay <= 0) {
          this.fireworkSalvoQueue.splice(i, 1);
          if (this.mode === 'fireworks') {
            item.fn();
          }
        }
      }
    }

    // Update fireworks mode lively launcher (every ~0.7–1.2s) & atmospheric layers
    if (this.mode === 'fireworks') {
      this.fireworkElapsed += dt;

      // Update sky lanterns rising softly along the left/right margins
      for (let i = 0; i < this.skyLanterns.length; i++) {
        const ln = this.skyLanterns[i];
        ln.y += ln.vy * dt * motionScale;
        if (ln.y < -ln.size * 3.2) {
          this.skyLanterns[i] = this._createSkyLantern(ln.side, false);
        }
      }

      // Update champagne/gold bokeh orbs
      for (const bk of this.fireworkBokeh) {
        bk.x += bk.vx * dt * motionScale;
        bk.y += bk.vy * dt * motionScale;
        if (bk.y < -bk.r * 2) {
          bk.y = this.height + bk.r * 2;
        }
        if (bk.x < -bk.r * 2) bk.x = this.width + bk.r * 2;
        if (bk.x > this.width + bk.r * 2) bk.x = -bk.r * 2;
      }

      // Update floating soft embers
      for (const em of this.fireworkEmbers) {
        em.y += em.vy * dt * motionScale;
        em.x += em.vx * dt * motionScale;
        if (em.y < -12) {
          em.y = this.height + 12;
          em.x = Math.random() * this.width;
        }
        if (em.x < -12) em.x = this.width + 12;
        if (em.x > this.width + 12) em.x = -12;
      }

      this.fireworkTimer -= dt;
      if (this.fireworkTimer <= 0) {
        if (this.reducedMotion) {
          this.fireworkTimer = rand(1.9, 2.8);
          const sideX =
            Math.random() < 0.5
              ? rand(0.12, 0.32) * this.width
              : rand(0.68, 0.88) * this.width;
          this._spawnFirework(sideX, rand(0.12, 0.34) * this.height);
        } else {
          this.fireworkTimer = rand(0.68, 1.18);
          this._launchRocket();
          // Occasional paired rocket for celebratory feel
          if (Math.random() < 0.32) {
            this._launchRocket();
          }
        }
      }
    }

    // Update rockets with comet trails & trailing ember sparks
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 125 * dt;

      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      if (Math.random() < 0.55 && this.fireworkSparks.length < 560) {
        this.fireworkSparks.push({
          x: r.x + rand(-2, 2),
          y: r.y + rand(-2, 2),
          px: r.x,
          py: r.y,
          vx: rand(-18, 18),
          vy: rand(18, 52),
          color: PALETTE.gold,
          size: rand(1.1, 2.0),
          life: 0,
          maxLife: rand(0.22, 0.42),
          drag: 0.94,
          gravity: 35,
          crackle: false,
          twinklePhase: rand(0, Math.PI * 2),
        });
      }

      if (r.y <= r.targetY || r.vy >= -40) {
        this._spawnFirework(r.x, r.y, r.color);
        this.rockets.splice(i, 1);
      }
    }

    // Update firework sky flashes
    for (let i = this.fireworkFlashes.length - 1; i >= 0; i--) {
      const f = this.fireworkFlashes[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        this.fireworkFlashes.splice(i, 1);
      }
    }

    // Update firework sparks
    for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
      const p = this.fireworkSparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.fireworkSparks.splice(i, 1);
        continue;
      }
      p.px = p.x;
      p.py = p.y;
      const drag = Math.pow(p.drag, dt * 60);
      p.vx *= drag;
      p.vy = p.vy * drag + (this.reducedMotion ? 10 : p.gravity) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Update interactive bursts & local burst rings
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.bursts.splice(i, 1);
        continue;
      }
      const drag = Math.pow(0.94, dt * 60);
      b.vx *= drag;
      b.vy = b.vy * drag + (this.reducedMotion ? 8 : 55) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rotation += b.spin * dt;
      b.alpha = 1 - b.life / b.maxLife;
    }

    for (let i = this.burstRings.length - 1; i >= 0; i--) {
      const br = this.burstRings[i];
      br.life += dt;
      if (br.life >= br.maxLife) {
        this.burstRings.splice(i, 1);
      }
    }

    // Update expanding waves
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.life += dt;
      if (w.life >= w.maxLife) {
        this.waves.splice(i, 1);
        continue;
      }
      const p = easeOutCubic(w.life / w.maxLife);
      w.radius = lerp(14, w.maxRadius, p);
    }
  }

  _render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Pure black space backdrop
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, w, h);

    // 2. Atmospheric sky backdrop
    if (this.mode === 'fireworks') {
      this._renderFireworksSky(ctx);
    } else {
      const glowAlpha =
        this.mode === 'quiz'
          ? 0.1
          : this.mode === 'sakura'
            ? 0.18
            : this.mode === 'rose-finale'
              ? 0.24
              : 0.2;
      const topGlow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.08,
        0,
        w * 0.5,
        h * 0.14,
        Math.max(w, h) * 0.72
      );
      topGlow.addColorStop(
        0,
        this.mode === 'sakura'
          ? `rgba(255, 92, 147, ${glowAlpha})`
          : `rgba(225, 15, 55, ${glowAlpha})`
      );
      topGlow.addColorStop(0.45, `rgba(110, 12, 48, ${glowAlpha * 0.4})`);
      topGlow.addColorStop(1, 'rgba(4, 2, 8, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Twinkling stardust + graceful shooting stars
    this._renderStars(ctx);
    this._renderShootingStars(ctx);

    // 4. Mode-specific scene layers
    if (this.mode === 'ambient') {
      this._renderPoeticTokens(ctx);
      this._renderConstellationHeart(ctx);
    } else if (this.mode === 'quiz') {
      this._renderQuizSparkles(ctx);
    } else if (this.mode === 'sakura') {
      this._renderSakura(ctx);
    } else if (this.mode === 'rose-finale') {
      this._renderFireworks(ctx, 0.85);
      this._renderRoseFinale(ctx);
    } else if (this.mode === 'fireworks') {
      this._renderFireworksAtmosphere(ctx);
      this._renderFireworks(ctx, 1.0);
      this._renderFireworksForeground(ctx);
    }

    // 5. Global interactive overlays (waves + bursts work in every mode)
    this._renderWaves(ctx);
    this._renderBursts(ctx);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  _renderStars(ctx) {
    const dimFactor = this.mode === 'quiz' ? 0.55 : this.mode === 'sakura' ? 0.65 : 1;
    const twinkleScale = this.reducedMotion ? 0.25 : 1;

    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.stars) {
      const wave =
        0.62 + 0.38 * Math.sin(this.elapsed * s.twinkleSpeed * twinkleScale + s.phase);
      const alpha = s.baseAlpha * wave * dimFactor;
      if (alpha <= 0.02) continue;

      const sprite = this._getSprite(s.color);
      const drawSize = s.r * 5.2;
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, s.x - drawSize * 0.5, s.y - drawSize * 0.5, drawSize, drawSize);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  _renderShootingStars(ctx) {
    if (this.shootingStars.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const st of this.shootingStars) {
      const p = st.life / st.maxLife;
      const alpha = Math.sin(p * Math.PI) * 0.9;
      if (alpha <= 0.02) continue;

      const speed = Math.hypot(st.vx, st.vy) || 1;
      const tailX = st.x - (st.vx / speed) * st.length;
      const tailY = st.y - (st.vy / speed) * st.length;

      const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
      grad.addColorStop(0, hexToRgba(PALETTE.core, alpha));
      grad.addColorStop(0.3, hexToRgba(st.color, alpha * 0.72));
      grad.addColorStop(1, hexToRgba(st.color, 0));

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      const sprite = this._getSprite(st.color);
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, st.x - 8, st.y - 8, 16, 16);
    }
    ctx.restore();
  }

  _renderPoeticTokens(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const t of this.poeticTokens) {
      const sway = this.reducedMotion
        ? 0
        : Math.sin(this.elapsed * t.swaySpeed + t.phase) * t.swayAmp;
      const pulse = 0.72 + 0.28 * Math.sin(this.elapsed * 0.9 + t.phase);
      ctx.font = `300 ${t.fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.fillStyle = t.color;
      ctx.globalAlpha = t.alpha * pulse;
      ctx.fillText(t.text, t.x + sway, t.y);
    }

    ctx.restore();
  }

  _renderConstellationHeart(ctx) {
    const cx = this.width * 0.5;
    const cy = this.height * 0.27;
    const baseScale = Math.min(this.width, this.height) * 0.14;

    // Warm rhythmic double-beat heartbeat pulse ("lub-dub")
    let pulse = 1;
    let beatGlow = 0;
    if (!this.reducedMotion) {
      const cycle = (this.elapsed * 0.85) % 1;
      const beat1 = Math.exp(-Math.pow((cycle - 0.14) / 0.055, 2));
      const beat2 = 0.65 * Math.exp(-Math.pow((cycle - 0.3) / 0.065, 2));
      beatGlow = beat1 + beat2;
      pulse = 1 + 0.055 * beatGlow;
    }
    const scale = baseScale * pulse;

    const coords = this.constellationPoints.map((pt) => ({
      x: cx + pt.nx * scale,
      y: cy + pt.ny * scale,
      pt,
    }));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Warm crimson-rose heartbeat aura
    const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 1.55);
    aura.addColorStop(0, `rgba(255, 60, 120, ${0.14 + 0.1 * beatGlow})`);
    aura.addColorStop(0.55, `rgba(225, 15, 55, ${0.05 + 0.04 * beatGlow})`);
    aura.addColorStop(1, 'rgba(4, 2, 8, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 1.55, 0, Math.PI * 2);
    ctx.fill();

    // Constellation connecting lines
    ctx.strokeStyle = `rgba(255, 170, 205, ${0.22 + 0.1 * beatGlow})`;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    for (const [a, b] of this.constellationEdges) {
      const pA = coords[a];
      const pB = coords[b];
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
    }
    ctx.stroke();

    // Tiny luminous sparks gliding along the constellation lines
    if (!this.reducedMotion) {
      for (const r of this.constellationRunners) {
        const [a, b] = this.constellationEdges[r.edgeIdx];
        const pA = coords[a];
        const pB = coords[b];
        const rx = lerp(pA.x, pB.x, r.t);
        const ry = lerp(pA.y, pB.y, r.t);
        const sprite = this._getSprite(r.color);
        ctx.globalAlpha = 0.88;
        ctx.drawImage(sprite, rx - 7, ry - 7, 14, 14);
      }
    }

    // Glowing star nodes
    for (const { x, y, pt } of coords) {
      const tw = 0.65 + 0.35 * Math.sin(this.elapsed * 2.1 + pt.phase);
      const sprite = this._getSprite(pt.color);
      const size = pt.r * (5.6 + beatGlow * 1.2);
      ctx.globalAlpha = clamp(0.78 * tw + beatGlow * 0.15, 0, 1);
      ctx.drawImage(sprite, x - size * 0.5, y - size * 0.5, size, size);
    }

    ctx.restore();
  }

  _renderQuizSparkles(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sp of this.quizSparkles) {
      const tw = 0.55 + 0.45 * Math.sin(this.elapsed * 1.8 + sp.phase);
      const sprite = this._getSprite(sp.color);
      const drawSize = sp.size * 5.0;
      ctx.globalAlpha = sp.alpha * tw;
      ctx.drawImage(
        sprite,
        sp.x - drawSize * 0.5,
        sp.y - drawSize * 0.5,
        drawSize,
        drawSize
      );
    }
    ctx.restore();
  }

  /**
   * Render multi-forked framing sakura trees, lush 5-petal blossom canopies,
   * atmospheric depth bokeh, and 75 notched falling cherry-blossom petals.
   */
  _renderSakura(ctx) {
    const w = this.width;
    const h = this.height;
    const fadeIn = this.reducedMotion
      ? 1
      : easeOutCubic(clamp(this.sakuraElapsed / 0.65, 0, 1));
    const gustPulse = Math.pow(Math.max(0, Math.sin(this.sakuraGustPhase)), 3);
    const breeze = this.reducedMotion
      ? 0
      : Math.sin(this.elapsed * 0.85) * 6.5 + gustPulse * 7.5;

    ctx.save();

    // 1. Soft sakura canopy moonlight aura + drifting background bokeh orbs
    ctx.globalCompositeOperation = 'lighter';
    const cornerGlows = [
      [w * 0.12, h * 0.1, Math.min(w, h) * 0.5],
      [w * 0.88, h * 0.12, Math.min(w, h) * 0.5],
    ];
    for (const [gx, gy, gr] of cornerGlows) {
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      grad.addColorStop(0, `rgba(255, 122, 168, ${0.18 * fadeIn})`);
      grad.addColorStop(0.5, `rgba(255, 77, 141, ${0.07 * fadeIn})`);
      grad.addColorStop(1, 'rgba(4, 2, 8, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const bk of this.sakuraBokeh) {
      const pulse = 0.78 + 0.22 * Math.sin(this.elapsed * 0.9 + bk.phase);
      const sprite = this._getSprite(bk.color);
      const d = bk.r * 2;
      ctx.globalAlpha = bk.alpha * pulse * fadeIn;
      ctx.drawImage(sprite, bk.x - bk.r, bk.y - bk.r, d, d);
    }

    // 2. Multi-forked dark cherry-wood limbs framing edges/corners
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const scaleW = clamp(Math.min(w, h) / 420, 0.75, 1.35);

    for (const b of this.sakuraBranches) {
      const swayX = breeze * b.sway;
      const swayY = breeze * b.sway * 0.34;

      const x0 = b.p0[0] * w;
      const y0 = b.p0[1] * h;
      const x1 = b.p1[0] * w + swayX * 0.35;
      const y1 = b.p1[1] * h + swayY * 0.35;
      const x2 = b.p2[0] * w + swayX * 0.72;
      const y2 = b.p2[1] * h + swayY * 0.72;
      const x3 = b.p3[0] * w + swayX;
      const y3 = b.p3[1] * h + swayY;

      // Cherry-wood twilight rim highlight
      ctx.strokeStyle = `rgba(79, 34, 68, ${0.86 * fadeIn})`;
      ctx.lineWidth = ((b.w0 + b.w1) * 0.5 + 1.5) * scaleW;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
      ctx.stroke();

      // Deeper cherry-bark core
      ctx.strokeStyle = `rgba(44, 20, 40, ${0.96 * fadeIn})`;
      ctx.lineWidth = ((b.w0 + b.w1) * 0.5) * scaleW;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
      ctx.stroke();
    }

    // 3. Lush glowing 5-petal sakura blossom clusters along the canopies
    ctx.globalCompositeOperation = 'lighter';
    for (const bl of this.sakuraBlossoms) {
      const localSway = this.reducedMotion
        ? 0
        : Math.sin(this.elapsed * 0.95 + bl.phase) * 3.8 * bl.swayFactor;
      const bx = bl.nx * w + breeze * bl.swayFactor + localSway;
      const by = bl.ny * h + breeze * bl.swayFactor * 0.32 + localSway * 0.4;
      const shimmer = this.reducedMotion
        ? 0.88
        : 0.72 + 0.28 * Math.sin(this.elapsed * bl.twinkleSpeed + bl.phase);
      const alpha = bl.alpha * shimmer * fadeIn;

      const sprite = this._getSprite(bl.color);
      const drawSize = bl.size * 5.2 * scaleW;
      ctx.globalAlpha = alpha * 0.74;
      ctx.drawImage(sprite, bx - drawSize * 0.5, by - drawSize * 0.5, drawSize, drawSize);

      if (bl.isFlower) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(
          bl.rotation +
            (this.reducedMotion ? 0 : Math.sin(this.elapsed + bl.phase) * 0.14)
        );
        ctx.globalAlpha = alpha * 0.88;
        ctx.fillStyle = bl.color;
        const r = bl.size * 0.84 * scaleW;
        for (let k = 0; k < 5; k++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.78, r * 0.36, r * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 4. 75 falling delicately notched sakura petals with 3D-like flutter
    ctx.globalCompositeOperation = 'source-over';
    for (const pt of this.sakuraPetals) {
      const flutterScale = this.reducedMotion
        ? 0.82
        : 0.34 + 0.66 * Math.abs(Math.cos(pt.flutterPhase));
      const s = pt.size;

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.scale(1, flutterScale);
      ctx.globalAlpha = pt.alpha * fadeIn;

      const grad = ctx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, pt.tipColor);
      grad.addColorStop(0.65, pt.baseColor);
      grad.addColorStop(1, PALETTE.sakuraDeep);
      ctx.fillStyle = grad;

      // Authentic curved sakura petal with subtle heart-like notch at the tip
      ctx.beginPath();
      ctx.moveTo(0, s * 0.88);
      ctx.bezierCurveTo(-s * 0.68, s * 0.32, -s * 0.74, -s * 0.55, -s * 0.24, -s * 0.92);
      ctx.quadraticCurveTo(-s * 0.06, -s * 0.96, 0, -s * 0.64);
      ctx.quadraticCurveTo(s * 0.06, -s * 0.96, s * 0.24, -s * 0.92);
      ctx.bezierCurveTo(s * 0.74, -s * 0.55, s * 0.68, s * 0.32, 0, s * 0.88);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 244, 248, 0.36)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  _renderRoseFinale(ctx) {
    if (!this.roseActive) return;

    const w = this.width;
    const h = this.height;
    const cx = w * 0.5;
    const cy = h * 0.43;
    const scale = Math.min(w * 0.42, h * 0.31);
    const t = this.roseElapsed;
    const progress = this.getRoseProgress();

    // Peak bloom opening (3.6s - 5.5s): petals open wider, then breathe gently
    let bloomOpen = 1;
    if (!this.reducedMotion) {
      const openPhase = clamp((t - 4.0) / 1.4, 0, 1);
      const peakOvershoot = Math.sin(openPhase * Math.PI) * 0.09;
      const settledBase = lerp(0.83, 1.0, easeOutCubic(openPhase));
      const breathe =
        t > 5.2
          ? Math.sin((t - 5.2) * 1.35) * 0.03 * clamp((t - 5.2) / 1.0, 0, 1)
          : 0;
      bloomOpen = settledBase + peakOvershoot + breathe;
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Luminous rose core halo as petals assemble
    const haloStrength = clamp((t - 1.8) / 2.6, 0, 1);
    if (haloStrength > 0.01) {
      const haloR = scale * 1.2 * bloomOpen;
      const halo = ctx.createRadialGradient(
        cx,
        cy - scale * 0.08,
        0,
        cx,
        cy - scale * 0.08,
        haloR
      );
      halo.addColorStop(0, `rgba(255, 244, 248, ${0.16 * haloStrength})`);
      halo.addColorStop(0.28, `rgba(255, 60, 120, ${0.2 * haloStrength})`);
      halo.addColorStop(0.62, `rgba(225, 15, 55, ${0.1 * haloStrength})`);
      halo.addColorStop(1, 'rgba(4, 2, 8, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy - scale * 0.08, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle emerald stem glow
    const stemGlow = clamp(t / 1.6, 0, 1);
    if (stemGlow > 0.01) {
      const sGrad = ctx.createRadialGradient(
        cx,
        cy + scale * 0.72,
        0,
        cx,
        cy + scale * 0.72,
        scale * 0.65
      );
      sGrad.addColorStop(0, `rgba(30, 200, 120, ${0.13 * stemGlow})`);
      sGrad.addColorStop(1, 'rgba(4, 2, 8, 0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(cx, cy + scale * 0.72, scale * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    const glyphFont = `500 ${Math.max(9, Math.round(scale * 0.055))}px ui-monospace, SFMono-Regular, Menlo, sans-serif`;
    ctx.font = glyphFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Render all ~1,140 rose particles with swirling spiral assembly trajectories
    for (const p of this.roseParticles) {
      let localP;
      if (this.reducedMotion) {
        localP = easeInOutSine(progress);
      } else {
        if (t < p.delay) {
          const ambientFade = clamp(t / Math.max(0.2, p.delay), 0, 1) * 0.05;
          if (ambientFade <= 0.01) continue;
          const ax = cx + p.sx * scale;
          const ay = cy + p.sy * scale;
          const sprite = this._getSprite(p.color);
          const sz = p.size * 3.2;
          ctx.globalAlpha = ambientFade;
          ctx.drawImage(sprite, ax - sz * 0.5, ay - sz * 0.5, sz, sz);
          continue;
        }
        localP = clamp((t - p.delay) / p.duration, 0, 1);
      }

      const eased = easeInOutCubic(localP);
      const isPetal =
        p.part === 'core' ||
        p.part === 'inner' ||
        p.part === 'mid' ||
        p.part === 'outer';

      const layerExpand = isPetal ? lerp(1, bloomOpen, 0.35 + p.layer * 0.25) : 1;
      let tx = p.tx * layerExpand;
      let ty = p.ty * layerExpand;

      if (!this.reducedMotion && localP >= 0.98) {
        tx += Math.sin(t * 1.15 + p.phase) * 0.008;
        ty += Math.cos(t * 0.95 + p.phase) * 0.006;
      }

      let nx;
      let ny;
      if (this.reducedMotion) {
        nx = tx;
        ny = ty;
      } else {
        // Multi-turn spiral swirl curve into target position (inspired by rosa.py)
        const inv = 1 - eased;
        const swirlAngle = Math.pow(inv, 1.55) * p.swirlTurns * p.swirlDir;
        const relX = (p.sx - tx) * inv;
        const relY = (p.sy - ty) * inv;
        const cosA = Math.cos(swirlAngle);
        const sinA = Math.sin(swirlAngle);
        nx = tx + (relX * cosA - relY * sinA);
        ny = ty + (relX * sinA + relY * cosA);
      }

      const x = cx + nx * scale;
      const y = cy + ny * scale;
      const shimmer = this.reducedMotion
        ? 0.9
        : 0.72 + 0.28 * Math.sin(t * p.shimmerSpeed + p.phase);
      const alpha = p.alpha * shimmer * (this.reducedMotion ? eased : lerp(0.28, 1, eased));

      const sprite = this._getSprite(p.color);
      const drawSize = p.size * 4.4;
      ctx.globalAlpha = alpha * 0.86;
      ctx.drawImage(sprite, x - drawSize * 0.5, y - drawSize * 0.5, drawSize, drawSize);

      if (p.symbol && eased > 0.52) {
        ctx.globalAlpha = alpha * 0.94;
        ctx.fillStyle = p.color;
        ctx.fillText(p.symbol, x, y);
      }
    }

    // Orbiting golden stardust ribbons & sparks (#ffd48c)
    const goldSprite = this._getSprite(PALETTE.gold);
    for (const o of this.roseOrbits) {
      const appear = this.reducedMotion
        ? progress
        : clamp((t - o.delay) / 1.1, 0, 1);
      if (appear <= 0.01) continue;

      const angle = o.angle + (this.reducedMotion ? 0 : t * o.speed);
      const cosT = Math.cos(o.tilt);
      const sinT = Math.sin(o.tilt);
      const evalOrbit = (a) => {
        const ox = Math.cos(a) * o.radiusX * bloomOpen;
        const oy = Math.sin(a) * o.radiusY * bloomOpen;
        return [
          cx + (ox * cosT - oy * sinT) * scale,
          cy + (ox * sinT + oy * cosT + o.yOffset) * scale,
        ];
      };

      const [x, y] = evalOrbit(angle);

      // Gentle glowing golden stardust ribbon arc behind selected orbiters
      if (o.hasRibbon && !this.reducedMotion) {
        ctx.strokeStyle = hexToRgba(PALETTE.gold, appear * 0.26);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        const steps = 6;
        for (let s = 0; s <= steps; s++) {
          const trailA = angle - (s / steps) * 0.42 * Math.sign(o.speed);
          const [rx, ry] = evalOrbit(trailA);
          if (s === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.stroke();
      }

      const twinkle = 0.55 + 0.45 * Math.sin(t * 3.1 + o.phase);
      const alpha = appear * twinkle * 0.94;
      const sz = o.size * 5.0;

      ctx.globalAlpha = alpha;
      ctx.drawImage(goldSprite, x - sz * 0.5, y - sz * 0.5, sz, sz);
      if (o.symbol) {
        ctx.fillStyle = PALETTE.gold;
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillText(o.symbol, x, y);
      }
    }

    ctx.restore();
  }

  /**
   * Layer 1 for 'fireworks' mode: romantic New Year's Eve twilight sky gradient,
   * subtle indigo/crimson/gold nebula clouds, and warm horizon reflection.
   */
  _renderFireworksSky(ctx) {
    const w = this.width;
    const h = this.height;
    const fadeIn = this.reducedMotion
      ? 1
      : easeOutCubic(clamp(this.fireworkElapsed / 0.75, 0, 1));
    const breathe = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.42) * 0.025;

    // Deep midnight indigo -> twilight plum -> crimson dusk -> warm golden horizon
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#050616');
    skyGrad.addColorStop(0.32, '#0d0924');
    skyGrad.addColorStop(0.64, '#1b0b28');
    skyGrad.addColorStop(0.84, '#2a1025');
    skyGrad.addColorStop(0.95, '#3b1c1f');
    skyGrad.addColorStop(1, '#221015');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Subtle indigo nebula plume (upper-left)
    const neb1 = ctx.createRadialGradient(
      w * 0.2,
      h * 0.22,
      0,
      w * 0.2,
      h * 0.22,
      Math.max(w, h) * 0.56
    );
    neb1.addColorStop(0, `rgba(92, 74, 210, ${(0.16 + breathe) * fadeIn})`);
    neb1.addColorStop(0.5, `rgba(48, 28, 118, ${0.07 * fadeIn})`);
    neb1.addColorStop(1, 'rgba(4, 2, 8, 0)');
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, w, h);

    // Subtle crimson-rose nebula plume (upper-right)
    const neb2 = ctx.createRadialGradient(
      w * 0.82,
      h * 0.26,
      0,
      w * 0.82,
      h * 0.26,
      Math.max(w, h) * 0.52
    );
    neb2.addColorStop(0, `rgba(225, 38, 96, ${(0.14 - breathe * 0.5) * fadeIn})`);
    neb2.addColorStop(0.48, `rgba(130, 18, 62, ${0.065 * fadeIn})`);
    neb2.addColorStop(1, 'rgba(4, 2, 8, 0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, w, h);

    // Soft golden zenith mist near top center
    const nebTop = ctx.createRadialGradient(
      w * 0.5,
      h * 0.04,
      0,
      w * 0.5,
      h * 0.08,
      Math.max(w, h) * 0.45
    );
    nebTop.addColorStop(0, `rgba(255, 212, 140, ${(0.13 + breathe) * fadeIn})`);
    nebTop.addColorStop(0.5, `rgba(255, 130, 108, ${0.055 * fadeIn})`);
    nebTop.addColorStop(1, 'rgba(4, 2, 8, 0)');
    ctx.fillStyle = nebTop;
    ctx.fillRect(0, 0, w, h);

    // Warm golden horizon reflection glow rising gently from the lower edge
    const horizonGlow = ctx.createRadialGradient(
      w * 0.5,
      h * 0.99,
      0,
      w * 0.5,
      h * 0.95,
      Math.max(w * 0.85, h * 0.34)
    );
    horizonGlow.addColorStop(0, `rgba(255, 208, 132, ${(0.24 + breathe) * fadeIn})`);
    horizonGlow.addColorStop(0.38, `rgba(255, 138, 78, ${0.12 * fadeIn})`);
    horizonGlow.addColorStop(0.7, `rgba(198, 52, 86, ${0.055 * fadeIn})`);
    horizonGlow.addColorStop(1, 'rgba(4, 2, 8, 0)');
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);

    ctx.restore();
  }

  /**
   * Layer 2 for 'fireworks' mode (behind bursts): top festive constellation arc,
   * champagne/gold bokeh orbs, and delicate rising embers.
   */
  _renderFireworksAtmosphere(ctx) {
    const w = this.width;
    const h = this.height;
    const fadeIn = this.reducedMotion
      ? 1
      : easeOutCubic(clamp(this.fireworkElapsed / 0.8, 0, 1));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Subtle festive constellation / shimmer arc across the upper sky
    if (this.festiveArcPoints.length > 1) {
      const arcCoords = this.festiveArcPoints.map((pt) => ({
        x: pt.nx * w,
        y: pt.ny * h,
        pt,
      }));

      ctx.strokeStyle = `rgba(255, 224, 168, ${0.16 * fadeIn})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      for (let i = 0; i < arcCoords.length; i++) {
        const p = arcCoords[i];
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      for (const { x, y, pt } of arcCoords) {
        const tw = this.reducedMotion
          ? 0.85
          : 0.58 + 0.42 * Math.sin(this.elapsed * pt.twinkleSpeed + pt.phase);
        const sprite = this._getSprite(pt.color);
        const sz = pt.r * 5.2;
        ctx.globalAlpha = 0.72 * tw * fadeIn;
        ctx.drawImage(sprite, x - sz * 0.5, y - sz * 0.5, sz, sz);

        if (pt.isStar) {
          const arm = pt.r * (1.8 + 0.65 * tw);
          ctx.strokeStyle = hexToRgba(PALETTE.champagne, 0.48 * tw * fadeIn);
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
          ctx.stroke();
        }
      }
    }

    // 2. Soft champagne / golden bokeh orbs
    for (const bk of this.fireworkBokeh) {
      const pulse = this.reducedMotion
        ? 0.85
        : 0.74 + 0.26 * Math.sin(this.elapsed * bk.pulseSpeed + bk.phase);
      const sprite = this._getSprite(bk.color);
      const d = bk.r * 2;
      ctx.globalAlpha = bk.alpha * pulse * fadeIn;
      ctx.drawImage(sprite, bk.x - bk.r, bk.y - bk.r, d, d);
    }

    // 3. Delicate floating embers & golden sparkles
    for (const em of this.fireworkEmbers) {
      const sway = this.reducedMotion
        ? 0
        : Math.sin(this.elapsed * em.swaySpeed + em.phase) * em.swayAmp;
      const tw = this.reducedMotion
        ? 0.85
        : 0.48 + 0.52 * Math.sin(this.elapsed * 2.2 + em.phase);
      const sprite = this._getSprite(em.color);
      const sz = em.size * 4.8;
      ctx.globalAlpha = em.alpha * tw * fadeIn;
      ctx.drawImage(sprite, em.x + sway - sz * 0.5, em.y - sz * 0.5, sz, sz);
    }

    ctx.restore();
  }

  /**
   * Layer 3 for 'fireworks' mode (in front of bursts): dreamy distant hills &
   * illuminated city silhouette with twinkling warm lights, plus floating sky lanterns
   * gently ascending along the left and right margins.
   */
  _renderFireworksForeground(ctx) {
    const w = this.width;
    const h = this.height;
    const fadeIn = this.reducedMotion
      ? 1
      : easeOutCubic(clamp(this.fireworkElapsed / 0.85, 0, 1));
    const baseLineY = h * 0.945;

    ctx.save();

    // 1. Far misty rolling hills silhouette
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = fadeIn;
    ctx.fillStyle = '#0c0618';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.905);
    ctx.bezierCurveTo(w * 0.18, h * 0.865, w * 0.34, h * 0.915, w * 0.52, h * 0.895);
    ctx.bezierCurveTo(w * 0.72, h * 0.87, w * 0.86, h * 0.91, w, h * 0.885);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 2. Distant city skyline nestled on the horizon
    ctx.fillStyle = '#080412';
    for (const b of this.cityBuildings) {
      const bx = b.nx * w;
      const bw = Math.max(4, b.nw * w);
      const bh = b.nh * h;
      const topY = baseLineY - bh;
      ctx.fillRect(bx, topY, bw, h - topY);

      if (b.hasSpire) {
        const cx = bx + bw * 0.5;
        ctx.fillRect(cx - 0.75, topY - b.spireH * h, 1.5, b.spireH * h);
      }
    }

    // 3. Soft warm golden ridge mist & twinkling miniature city lights
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.cityLights) {
      const tw = this.reducedMotion
        ? 0.85
        : 0.45 + 0.55 * Math.sin(this.elapsed * l.twinkleSpeed + l.phase);
      const lx = l.nx * w;
      const ly = baseLineY - l.nyOffset * h;
      const sprite = this._getSprite(l.color);
      const sz = l.size * 5.2;
      ctx.globalAlpha = l.alpha * tw * fadeIn * 0.9;
      ctx.drawImage(sprite, lx - sz * 0.5, ly - sz * 0.5, sz, sz);
    }

    // 4. Closer dark rolling hills grounding the bottom edge
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = fadeIn;
    ctx.fillStyle = '#05030b';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.945);
    ctx.bezierCurveTo(w * 0.24, h * 0.915, w * 0.42, h * 0.968, w * 0.64, h * 0.948);
    ctx.bezierCurveTo(w * 0.82, h * 0.93, w * 0.92, h * 0.955, w, h * 0.935);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Subtle warm golden rim highlight hugging the lower horizon curve
    ctx.strokeStyle = `rgba(255, 198, 120, ${0.22 * fadeIn})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.945);
    ctx.bezierCurveTo(w * 0.24, h * 0.915, w * 0.42, h * 0.968, w * 0.64, h * 0.948);
    ctx.bezierCurveTo(w * 0.82, h * 0.93, w * 0.92, h * 0.955, w, h * 0.935);
    ctx.stroke();

    // 5. Floating golden/amber sky lanterns ascending gently on left & right margins
    for (const ln of this.skyLanterns) {
      const sway = this.reducedMotion
        ? 0
        : Math.sin(this.elapsed * ln.swaySpeed + ln.tiltPhase) * ln.swayAmp;
      const tilt = this.reducedMotion
        ? 0
        : Math.cos(this.elapsed * ln.swaySpeed + ln.tiltPhase) * 0.085;
      const flicker = this.reducedMotion
        ? 0.92
        : 0.84 + 0.16 * Math.sin(this.elapsed * ln.flickerSpeed + ln.flickerPhase);

      const lx = ln.x + sway;
      const ly = ln.y;
      const s = ln.size;
      const topW = s * 0.62;
      const botW = s * 0.38;
      const bodyH = s * 1.18;

      // Soft warm outer halo (glow sprite, zero shadowBlur)
      ctx.globalCompositeOperation = 'lighter';
      const haloSprite = this._getSprite(ln.tone);
      const haloSize = s * 5.6;
      ctx.globalAlpha = ln.alpha * flicker * 0.46 * fadeIn;
      ctx.drawImage(
        haloSprite,
        lx - haloSize * 0.5,
        ly - haloSize * 0.48,
        haloSize,
        haloSize
      );

      // Paper lantern body
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(tilt);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = ln.alpha * fadeIn;

      const bodyGrad = ctx.createLinearGradient(0, -bodyH * 0.5, 0, bodyH * 0.5);
      bodyGrad.addColorStop(0, ln.tone === PALETTE.amber ? '#d96b38' : '#e69448');
      bodyGrad.addColorStop(0.55, '#ffd48c');
      bodyGrad.addColorStop(1, '#fff6dc');
      ctx.fillStyle = bodyGrad;

      ctx.beginPath();
      ctx.moveTo(-topW, -bodyH * 0.34);
      ctx.quadraticCurveTo(-topW * 1.04, -bodyH * 0.56, 0, -bodyH * 0.56);
      ctx.quadraticCurveTo(topW * 1.04, -bodyH * 0.56, topW, -bodyH * 0.34);
      ctx.lineTo(botW, bodyH * 0.48);
      ctx.lineTo(-botW, bodyH * 0.48);
      ctx.closePath();
      ctx.fill();

      // Faint warm paper ribs for delicate depth
      ctx.strokeStyle = 'rgba(180, 92, 42, 0.24)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -bodyH * 0.54);
      ctx.lineTo(0, bodyH * 0.47);
      ctx.moveTo(-topW * 0.5, -bodyH * 0.46);
      ctx.lineTo(-botW * 0.5, bodyH * 0.47);
      ctx.moveTo(topW * 0.5, -bodyH * 0.46);
      ctx.lineTo(botW * 0.5, bodyH * 0.47);
      ctx.stroke();

      // Bright candle core glint at the base of the lantern
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ln.alpha * flicker * 0.85 * fadeIn;
      const coreSprite = this._getSprite(PALETTE.champagne);
      const coreSize = s * 1.5;
      ctx.drawImage(
        coreSprite,
        -coreSize * 0.5,
        bodyH * 0.24 - coreSize * 0.5,
        coreSize,
        coreSize
      );

      ctx.restore();
    }

    ctx.restore();
  }

  _renderFireworks(ctx, opacityScale = 1) {
    if (
      this.rockets.length === 0 &&
      this.fireworkSparks.length === 0 &&
      this.fireworkFlashes.length === 0
    ) {
      return;
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Subtle sky-flash detonation glow
    for (const f of this.fireworkFlashes) {
      const p = f.life / f.maxLife;
      const alpha = (1 - p) * (1 - p) * 0.26 * opacityScale;
      if (alpha <= 0.01) continue;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      grad.addColorStop(0, hexToRgba(PALETTE.core, alpha * 0.85));
      grad.addColorStop(0.35, hexToRgba(f.color, alpha));
      grad.addColorStop(1, 'rgba(4, 2, 8, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising glowing comet rockets with sparkling tails
    ctx.lineCap = 'round';
    for (const r of this.rockets) {
      if (r.trail.length > 1) {
        for (let i = 1; i < r.trail.length; i++) {
          const prev = r.trail[i - 1];
          const curr = r.trail[i];
          const tAlpha = (i / r.trail.length) * 0.72 * opacityScale;
          ctx.strokeStyle = hexToRgba(r.color, tAlpha);
          ctx.lineWidth = 1.2 + (i / r.trail.length) * 1.4;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      const sprite = this._getSprite(r.color);
      ctx.globalAlpha = 0.95 * opacityScale;
      ctx.drawImage(sprite, r.x - 10, r.y - 10, 20, 20);
    }

    // Multi-layered burst sparks with drooping trails & twinkling crackle tips
    for (const p of this.fireworkSparks) {
      const lifeRatio = 1 - p.life / p.maxLife;
      const crackleBoost =
        p.crackle && lifeRatio < 0.42
          ? 0.45 + 0.75 * Math.abs(Math.sin(this.elapsed * 26 + p.twinklePhase))
          : 1;
      const alpha = clamp(lifeRatio * crackleBoost * opacityScale, 0, 1);
      if (alpha <= 0.02) continue;

      ctx.strokeStyle = hexToRgba(p.color, alpha * 0.62);
      ctx.lineWidth = Math.max(1, p.size * 0.58);
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      const sprite = this._getSprite(p.color);
      const sz = p.size * (p.crackle && lifeRatio < 0.35 ? 5.2 : 4.5);
      ctx.globalAlpha = alpha * 0.94;
      ctx.drawImage(sprite, p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
    }

    ctx.restore();
  }

  _renderWaves(ctx) {
    if (this.waves.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const w of this.waves) {
      const p = w.life / w.maxLife;
      const alpha = (1 - p) * (1 - p) * 0.68;
      if (alpha <= 0.01) continue;

      ctx.strokeStyle = hexToRgba(w.color, alpha);
      ctx.lineWidth = w.lineWidth * (1 + (1 - p) * 1.45);
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = hexToRgba(PALETTE.core, alpha * 0.48);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w.x, w.y, Math.max(2, w.radius - 6), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderBursts(ctx) {
    if (this.bursts.length === 0 && this.burstRings.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Soft expanding local glow rings on tap bursts
    for (const br of this.burstRings) {
      const p = br.life / br.maxLife;
      const eased = easeOutCubic(p);
      const radius = lerp(8, br.maxRadius, eased);
      const alpha = (1 - p) * (1 - p) * 0.65;
      if (alpha <= 0.01) continue;

      ctx.strokeStyle = hexToRgba(br.color, alpha);
      ctx.lineWidth = 2.2 * (1 - p) + 0.6;
      ctx.beginPath();
      ctx.arc(br.x, br.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const b of this.bursts) {
      if (b.alpha <= 0.02) continue;
      if (b.isHeart) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rotation * 0.25);
        ctx.font = `600 ${Math.round(b.size)}px sans-serif`;
        ctx.fillStyle = b.color;
        ctx.globalAlpha = b.alpha;
        ctx.fillText('♥', 0, 0);
        ctx.restore();
      } else {
        const sprite = this._getSprite(b.color);
        const sz = b.size * 4.4;
        ctx.globalAlpha = b.alpha;
        ctx.drawImage(sprite, b.x - sz * 0.5, b.y - sz * 0.5, sz, sz);
        if (b.isSparkle && b.alpha > 0.35) {
          ctx.font = `500 ${Math.round(b.size * 2.2)}px sans-serif`;
          ctx.fillStyle = PALETTE.core;
          ctx.globalAlpha = b.alpha * 0.85;
          ctx.fillText('✦', b.x, b.y);
        }
      }
    }

    ctx.restore();
  }
}
