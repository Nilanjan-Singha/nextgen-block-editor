import { escHtml } from '../utils/blocksToHtml';

/* ── 1. Fill-in-the-Blank Exercise ──────────────────────────────── */
export interface FillBlankData {
  prompt: string; // e.g. "React uses a {{virtual}} DOM for {{fast}} updates."
}

export function renderFillBlankHtml(d: Partial<FillBlankData>): string {
  const prompt = d.prompt || '';
  if (!prompt.trim()) return '';
  const body = escHtml(prompt).replace(
    /\{\{([^}]+)\}\}/g,
    (_, ans: string) =>
      `<input type="text" class="ng-blank-input" data-blank-ans="${ans.trim()}" placeholder="..." aria-label="Fill in the blank">`
  );
  return (
    `<div class="ng-fill-blank" data-fill-blank>` +
    `<p class="ng-fb-text">${body}</p>` +
    `<div class="ng-fb-foot"><button type="button" class="ng-fb-check" data-fb-check>Check Answers</button><span class="ng-fb-score" data-fb-score></span></div></div>`
  );
}

export class FillBlankTool {
  private data: FillBlankData;
  static get toolbox() {
    return {
      title: 'Fill in the Blank',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16"/><path d="M9 16l3-12 3 12"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<FillBlankData> }) {
    this.data = {
      prompt: data?.prompt ?? 'The {{mitochondria}} is the powerhouse of the {{cell}}.',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card';
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.placeholder = 'Wrap answers in {{double braces}}';
    area.value = this.data.prompt;
    area.oninput = () => (this.data.prompt = area.value);
    wrap.append(area);
    return wrap;
  }
  save(): FillBlankData {
    return this.data;
  }
}

/* ── 2. Drag / Click Pair Matching Exercise ─────────────────────── */
export interface DragMatchData {
  pairs: Array<{ left: string; right: string }>;
}

export function renderDragMatchHtml(d: Partial<DragMatchData>): string {
  const pairs = Array.isArray(d.pairs) && d.pairs.length ? d.pairs : [];
  if (!pairs.length) return '';
  const shuffledRight = [...pairs].sort((a, b) => a.right.localeCompare(b.right));
  return (
    `<div class="ng-match" data-drag-match>` +
    `<div class="ng-match-cols">` +
    `<div class="ng-match-col">${pairs
      .map(
        (p, i) =>
          `<button type="button" class="ng-match-item" data-match-side="left" data-match-key="${escHtml(
            p.left
          )}" data-match-idx="${i}">${escHtml(p.left)}</button>`
      )
      .join('')}</div>` +
    `<div class="ng-match-col">${shuffledRight
      .map(
        (p, i) =>
          `<button type="button" class="ng-match-item" data-match-side="right" data-match-key="${escHtml(
            p.left
          )}" data-match-idx="${i}">${escHtml(p.right)}</button>`
      )
      .join('')}</div>` +
    `</div><div class="ng-match-status" data-match-status>Select a left item, then its matching right item.</div></div>`
  );
}

export class DragMatchTool {
  private data: DragMatchData;
  static get toolbox() {
    return {
      title: 'Match Pairs',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<DragMatchData> }) {
    this.data = {
      pairs:
        data?.pairs ?? [
          { left: 'HTTP 200', right: 'OK' },
          { left: 'HTTP 404', right: 'Not Found' },
          { left: 'HTTP 500', right: 'Internal Server Error' },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card';
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.value = this.data.pairs.map((p) => `${p.left} = ${p.right}`).join('\n');
    area.oninput = () => {
      this.data.pairs = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const [left, right] = l.split('=').map((s) => s.trim());
          return { left: left || '', right: right || '' };
        });
    };
    wrap.append(area);
    return wrap;
  }
  save(): DragMatchData {
    return this.data;
  }
}

/* ── 3. Spaced-Repetition Flashcard Progress ────────────────────── */
export interface FlashcardProgressData {
  deckTitle: string;
  cards: Array<{ front: string; back: string }>;
}

export function renderFlashcardProgressHtml(d: Partial<FlashcardProgressData>): string {
  const cards = Array.isArray(d.cards) && d.cards.length ? d.cards : [];
  if (!cards.length) return '';
  return (
    `<div class="ng-srs" data-srs-deck='${escHtml(JSON.stringify(cards))}'>` +
    `<div class="ng-srs-head"><strong>${escHtml(
      d.deckTitle || 'Spaced Repetition Deck'
    )}</strong><span data-srs-progress>Card 1 / ${cards.length}</span></div>` +
    `<div class="ng-srs-card" data-srs-card><div data-srs-front>${escHtml(
      cards[0].front
    )}</div><div class="ng-srs-back" data-srs-back style="display:none">${escHtml(
      cards[0].back
    )}</div></div>` +
    `<div class="ng-srs-actions"><button type="button" data-srs-flip>Show Answer</button><button type="button" data-srs-rate="again">Again</button><button type="button" data-srs-rate="good">Good</button><button type="button" data-srs-rate="easy">Easy</button></div></div>`
  );
}

export class FlashcardProgressTool {
  private data: FlashcardProgressData;
  static get toolbox() {
    return {
      title: 'SRS Flashcards',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<FlashcardProgressData> }) {
    this.data = {
      deckTitle: data?.deckTitle ?? 'Computer Science Fundamentals',
      cards:
        data?.cards ?? [
          { front: 'What is Big-O of binary search?', back: 'O(log n)' },
          { front: 'What does ACID stand for?', back: 'Atomicity, Consistency, Isolation, Durability' },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const t = document.createElement('input');
    t.className = 'cdx-input';
    t.value = this.data.deckTitle;
    t.oninput = () => (this.data.deckTitle = t.value);
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.value = this.data.cards.map((c) => `${c.front} :: ${c.back}`).join('\n');
    area.oninput = () => {
      this.data.cards = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const [front, back] = l.split('::').map((s) => s.trim());
          return { front: front || '', back: back || '' };
        });
    };
    wrap.append(t, area);
    return wrap;
  }
  save(): FlashcardProgressData {
    return this.data;
  }
}

/* ── 4. Graded Quiz Summary with Score Export ───────────────────── */
export interface QuizSummaryData {
  title: string;
  passingScore: number;
}

export function renderQuizSummaryHtml(d: Partial<QuizSummaryData>): string {
  return (
    `<div class="ng-quiz-summary" data-quiz-summary data-passing="${Number(d.passingScore) || 70}">` +
    `<div><h4>${escHtml(d.title || 'Course Quiz Summary')}</h4><p data-qs-stats>Complete quizzes on this page and click Compute Score.</p></div>` +
    `<div class="ng-qs-actions"><button type="button" data-qs-compute>Compute Score</button><button type="button" data-qs-export>Export CSV</button></div></div>`
  );
}

export class QuizSummaryTool {
  private data: QuizSummaryData;
  static get toolbox() {
    return {
      title: 'Quiz Summary & Export',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<QuizSummaryData> }) {
    this.data = {
      title: data?.title ?? 'Assessment Results',
      passingScore: data?.passingScore ?? 70,
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-inline-grid-2';
    const t = document.createElement('input');
    t.className = 'cdx-input';
    t.value = this.data.title;
    t.oninput = () => (this.data.title = t.value);
    const p = document.createElement('input');
    p.className = 'cdx-input';
    p.type = 'number';
    p.value = String(this.data.passingScore);
    p.placeholder = 'Passing %';
    p.oninput = () => (this.data.passingScore = Number(p.value) || 70);
    wrap.append(t, p);
    return wrap;
  }
  save(): QuizSummaryData {
    return this.data;
  }
}

/* ── 5. Color Palette Swatch Card (Hex / RGB / OKLCH Copy) ──────── */
export interface ColorPaletteData {
  title: string;
  colors: Array<{ name: string; hex: string }>;
}

function hexToRgbStr(hex: string): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return 'rgb(0,0,0)';
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

export function renderColorPaletteHtml(d: Partial<ColorPaletteData>): string {
  const colors = Array.isArray(d.colors) && d.colors.length ? d.colors : [];
  if (!colors.length) return '';
  return (
    `<div class="ng-palette" data-color-palette>` +
    (d.title ? `<div class="ng-palette-title">${escHtml(d.title)}</div>` : '') +
    `<div class="ng-palette-grid">` +
    colors
      .map((c) => {
        const rgb = hexToRgbStr(c.hex);
        return `<button type="button" class="ng-swatch-card" data-copy-text="${escHtml(c.hex)}" title="Click to copy ${escHtml(
          c.hex
        )}"><span class="ng-swatch-box" style="background:${escHtml(c.hex)}"></span><strong>${escHtml(
          c.name
        )}</strong><code>${escHtml(c.hex)}</code><small>${escHtml(rgb)}</small></button>`;
      })
      .join('') +
    `</div></div>`
  );
}

export class ColorPaletteTool {
  private data: ColorPaletteData;
  static get toolbox() {
    return {
      title: 'Color Palette',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<ColorPaletteData> }) {
    this.data = {
      title: data?.title ?? 'Brand Color Tokens',
      colors:
        data?.colors ?? [
          { name: 'Zinc 900', hex: '#18181b' },
          { name: 'Indigo 600', hex: '#4f46e5' },
          { name: 'Emerald 500', hex: '#10b981' },
          { name: 'Amber 500', hex: '#f59e0b' },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.value = this.data.colors.map((c) => `${c.name} | ${c.hex}`).join('\n');
    area.oninput = () => {
      this.data.colors = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const [name, hex] = l.split('|').map((s) => s.trim());
          return { name: name || 'Color', hex: hex || '#18181b' };
        });
    };
    wrap.append(area);
    return wrap;
  }
  save(): ColorPaletteData {
    return this.data;
  }
}

/* ── 6. 3D Model Viewer (.glb / .gltf) ──────────────────────────── */
export interface ModelViewerData {
  src: string;
  poster?: string;
  alt: string;
}

export function renderModelViewerHtml(d: Partial<ModelViewerData>): string {
  const src = d.src || 'https://modelviewer.dev/shared-assets/models/Astronaut.glb';
  return (
    `<figure class="ng-model-viewer">` +
    `<model-viewer src="${escHtml(src)}" alt="${escHtml(
      d.alt || '3D Model'
    )}" camera-controls auto-rotate style="width:100%;height:320px;background:var(--ng-muted,#f4f4f5);border-radius:10px;"></model-viewer>` +
    `<figcaption>${escHtml(d.alt || 'Interactive 3D Model (.glb)')}</figcaption></figure>`
  );
}

export class ModelViewerTool {
  private data: ModelViewerData;
  static get toolbox() {
    return {
      title: '3D Model (.glb)',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<ModelViewerData> }) {
    this.data = {
      src: data?.src ?? 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      alt: data?.alt ?? 'Astronaut 3D Model',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-inline-grid-2';
    const u = document.createElement('input');
    u.className = 'cdx-input';
    u.value = this.data.src;
    u.placeholder = '.glb / .gltf URL';
    u.oninput = () => (this.data.src = u.value);
    const a = document.createElement('input');
    a.className = 'cdx-input';
    a.value = this.data.alt;
    a.placeholder = 'Caption';
    a.oninput = () => (this.data.alt = a.value);
    wrap.append(u, a);
    return wrap;
  }
  save(): ModelViewerData {
    return this.data;
  }
}

/* ── 7. EXIF Photo Masonry ──────────────────────────────────────── */
export interface ExifMasonryData {
  items: Array<{ url: string; camera: string; settings: string }>;
}

export function renderExifMasonryHtml(d: Partial<ExifMasonryData>): string {
  const items = Array.isArray(d.items) && d.items.length ? d.items : [];
  if (!items.length) return '';
  return (
    `<div class="editor-masonry cols-3 ng-exif-masonry">` +
    items
      .map(
        (it) =>
          `<figure class="editor-masonry-item"><img src="${escHtml(
            it.url || 'https://placehold.co/360x280/f4f4f5/52525b?text=Photo'
          )}" alt="${escHtml(it.camera)}" loading="lazy"><figcaption class="ng-exif-meta"><strong>${escHtml(
            it.camera
          )}</strong><span>${escHtml(it.settings)}</span></figcaption></figure>`
      )
      .join('') +
    `</div>`
  );
}

export class ExifMasonryTool {
  private data: ExifMasonryData;
  static get toolbox() {
    return {
      title: 'EXIF Photo Masonry',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<ExifMasonryData> }) {
    this.data = {
      items:
        data?.items ?? [
          { url: 'https://placehold.co/360x420/f4f4f5/52525b?text=Shot+1', camera: 'Sony A7 IV · 35mm', settings: 'f/1.8 · 1/500s · ISO 100' },
          { url: 'https://placehold.co/360x280/e4e4e7/3f3f46?text=Shot+2', camera: 'Fujifilm X100VI', settings: 'f/2.0 · 1/250s · ISO 200' },
          { url: 'https://placehold.co/360x360/f4f4f5/52525b?text=Shot+3', camera: 'Leica Q3 · 28mm', settings: 'f/2.8 · 1/1000s · ISO 100' },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card';
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.value = this.data.items.map((i) => `${i.url} | ${i.camera} | ${i.settings}`).join('\n');
    area.oninput = () => {
      this.data.items = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const [url, camera, settings] = l.split('|').map((s) => s.trim());
          return { url: url || '', camera: camera || 'Camera', settings: settings || '' };
        });
    };
    wrap.append(area);
    return wrap;
  }
  save(): ExifMasonryData {
    return this.data;
  }
}

/* ── 8. Before / After Media Slider (Image or Video) ────────────── */
export interface BeforeAfterMediaData {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
}

export function renderBeforeAfterMediaHtml(d: Partial<BeforeAfterMediaData>): string {
  const b = d.beforeUrl || 'https://placehold.co/480x270/e4e4e7/3f3f46?text=Before';
  const a = d.afterUrl || 'https://placehold.co/480x270/18181b/f4f4f5?text=After';
  const isVideo = /\.(mp4|webm)(\?|$)/i.test(b) || /\.(mp4|webm)(\?|$)/i.test(a);
  const renderMedia = (url: string, cls: string) =>
    isVideo
      ? `<video class="${cls}" src="${escHtml(url)}" autoplay loop muted playsinline></video>`
      : `<img class="${cls}" src="${escHtml(url)}" alt="" loading="lazy">`;
  return (
    `<div class="editor-compare" style="--pos:50%">` +
    renderMedia(a, 'editor-compare-after') +
    `<div class="editor-compare-before-wrap">${renderMedia(b, 'editor-compare-before')}</div>` +
    `<span class="editor-compare-label left">${escHtml(d.beforeLabel || 'Before')}</span>` +
    `<span class="editor-compare-label right">${escHtml(d.afterLabel || 'After')}</span>` +
    `<input type="range" class="editor-compare-range" min="0" max="100" value="50" aria-label="Compare before and after">` +
    `<div class="editor-compare-handle" aria-hidden="true">↔</div></div>`
  );
}

export class BeforeAfterMediaTool {
  private data: BeforeAfterMediaData;
  static get toolbox() {
    return {
      title: 'Before/After Video',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<BeforeAfterMediaData> }) {
    this.data = {
      beforeUrl: data?.beforeUrl ?? 'https://placehold.co/480x270/e4e4e7/3f3f46?text=Before',
      afterUrl: data?.afterUrl ?? 'https://placehold.co/480x270/18181b/f4f4f5?text=After',
      beforeLabel: data?.beforeLabel ?? 'Before',
      afterLabel: data?.afterLabel ?? 'After',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-inline-grid-2';
    const b = document.createElement('input');
    b.className = 'cdx-input';
    b.placeholder = 'Before image/video URL';
    b.value = this.data.beforeUrl;
    b.oninput = () => (this.data.beforeUrl = b.value);
    const a = document.createElement('input');
    a.className = 'cdx-input';
    a.placeholder = 'After image/video URL';
    a.value = this.data.afterUrl;
    a.oninput = () => (this.data.afterUrl = a.value);
    wrap.append(b, a);
    return wrap;
  }
  save(): BeforeAfterMediaData {
    return this.data;
  }
}
