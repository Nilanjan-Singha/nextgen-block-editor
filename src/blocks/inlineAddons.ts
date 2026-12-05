import type { InlineTool } from '@editorjs/editorjs';

function wrapSelection(
  range: Range,
  tag: string,
  className: string,
  attrs?: Record<string, string>,
  fallbackText?: string
): HTMLElement {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  }
  const contents = range.extractContents();
  if (!contents.textContent?.trim() && fallbackText) {
    el.textContent = fallbackText;
  } else {
    el.appendChild(contents);
  }
  range.insertNode(el);
  return el;
}

function createSimpleWrapInlineTool(config: {
  tag: string;
  className: string;
  title: string;
  icon: string;
  shortcut?: string;
}): new () => InlineTool {
  return class SimpleWrapInline implements InlineTool {
    static get isInline() {
      return true;
    }
    static get title() {
      return config.title;
    }
    static get sanitize() {
      return { [config.tag]: { class: true } };
    }
    private button: HTMLButtonElement | null = null;
    private state = false;

    render(): HTMLElement {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ce-inline-tool';
      btn.title = config.title;
      btn.innerHTML = config.icon;
      this.button = btn;
      return btn;
    }

    surround(range: Range): void {
      if (!range) return;
      const sel = window.getSelection();
      const parent = sel?.anchorNode?.parentElement?.closest(`${config.tag}.${config.className}`);
      if (parent) {
        const text = document.createTextNode(parent.textContent || '');
        parent.replaceWith(text);
        return;
      }
      wrapSelection(range, config.tag, config.className);
    }

    checkState(): boolean {
      const sel = window.getSelection();
      const active = Boolean(
        sel?.anchorNode?.parentElement?.closest(
          config.className ? `${config.tag}.${config.className}` : config.tag
        )
      );
      this.state = active;
      this.button?.classList.toggle('ce-inline-tool--active', active);
      return active;
    }

    get shortcut() {
      return config.shortcut || '';
    }
  };
}

export const InlineKbdTool = createSimpleWrapInlineTool({
  tag: 'kbd',
  className: 'ng-inline-kbd',
  title: 'Keyboard Shortcut',
  icon: '<span style="font-size:10px;font-weight:700;border:1px solid currentColor;border-radius:3px;padding:0 3px;">⌘K</span>',
});

export const InlineSupTool = createSimpleWrapInlineTool({
  tag: 'sup',
  className: 'ng-inline-sup',
  title: 'Superscript',
  icon: '<span style="font-size:11px;font-weight:700;">x<sup>2</sup></span>',
});

export const InlineSubTool = createSimpleWrapInlineTool({
  tag: 'sub',
  className: 'ng-inline-sub',
  title: 'Subscript',
  icon: '<span style="font-size:11px;font-weight:700;">H<sub>2</sub></span>',
});

export class InlineMathTool implements InlineTool {
  static get isInline() {
    return true;
  }
  static get title() {
    return 'Inline Math';
  }
  static get sanitize() {
    return { span: { class: true, 'data-tex': true } };
  }
  private button: HTMLButtonElement | null = null;

  render(): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ce-inline-tool';
    btn.title = 'Inline Math (KaTeX)';
    btn.innerHTML = '<span style="font-size:11px;font-weight:700;">∑</span>';
    this.button = btn;
    return btn;
  }

  surround(range: Range): void {
    const tex = range.toString().trim() || 'E = mc^2';
    const el = wrapSelection(range, 'span', 'ng-inline-math', { 'data-tex': tex }, tex);
    void import('katex')
      .then((m) => {
        const katex = m.default || m;
        el.innerHTML = katex.renderToString(tex, { throwOnError: false, displayMode: false });
      })
      .catch(() => {
        el.textContent = `$${tex}$`;
      });
  }

  checkState(): boolean {
    const active = Boolean(window.getSelection()?.anchorNode?.parentElement?.closest('.ng-inline-math'));
    this.button?.classList.toggle('ce-inline-tool--active', active);
    return active;
  }
}

export class InlineTooltipTool implements InlineTool {
  static get isInline() {
    return true;
  }
  static get title() {
    return 'Tooltip / Definition';
  }
  static get sanitize() {
    return { abbr: { class: true, 'data-tooltip': true, title: true } };
  }
  private button: HTMLButtonElement | null = null;

  render(): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ce-inline-tool';
    btn.title = 'Add Tooltip';
    btn.innerHTML = '<span style="font-size:11px;font-weight:700;text-decoration:underline dotted;">?</span>';
    this.button = btn;
    return btn;
  }

  surround(range: Range): void {
    const tip = window.prompt('Tooltip / definition text:', 'Definition or explanation') || '';
    if (!tip.trim()) return;
    wrapSelection(range, 'abbr', 'ng-inline-tooltip', {
      'data-tooltip': tip.trim(),
      title: tip.trim(),
    });
  }

  checkState(): boolean {
    const active = Boolean(window.getSelection()?.anchorNode?.parentElement?.closest('.ng-inline-tooltip'));
    this.button?.classList.toggle('ce-inline-tool--active', active);
    return active;
  }
}

export class InlineStatusTool implements InlineTool {
  static get isInline() {
    return true;
  }
  static get title() {
    return 'Status Pill';
  }
  static get sanitize() {
    return { span: { class: true } };
  }
  private button: HTMLButtonElement | null = null;
  private tones = ['is-info', 'is-success', 'is-warn', 'is-danger'];
  private idx = 0;

  render(): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ce-inline-tool';
    btn.title = 'Status Pill';
    btn.innerHTML = '<span style="font-size:10px;font-weight:700;padding:1px 4px;border-radius:999px;background:currentColor;color:#fff;opacity:.85;">●</span>';
    this.button = btn;
    return btn;
  }

  surround(range: Range): void {
    const tone = this.tones[this.idx++ % this.tones.length];
    wrapSelection(range, 'span', `ng-inline-status ${tone}`, undefined, 'BETA');
  }

  checkState(): boolean {
    const active = Boolean(window.getSelection()?.anchorNode?.parentElement?.closest('.ng-inline-status'));
    this.button?.classList.toggle('ce-inline-tool--active', active);
    return active;
  }
}

export class InlineFootnoteTool implements InlineTool {
  static get isInline() {
    return true;
  }
  static get title() {
    return 'Inline Footnote';
  }
  static get sanitize() {
    return { sup: { class: true, 'data-fn': true, title: true } };
  }
  private button: HTMLButtonElement | null = null;

  render(): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ce-inline-tool';
    btn.title = 'Insert Footnote Ref';
    btn.innerHTML = '<span style="font-size:10px;font-weight:700;">[1]</span>';
    this.button = btn;
    return btn;
  }

  surround(range: Range): void {
    const existingCount = document.querySelectorAll('.ng-inline-footnote').length + 1;
    const note = window.prompt('Footnote text:', 'Citation or reference note') || `Note ${existingCount}`;
    const sup = document.createElement('sup');
    sup.className = 'ng-inline-footnote';
    sup.dataset.fn = note;
    sup.title = note;
    sup.textContent = `[${existingCount}]`;
    range.collapse(false);
    range.insertNode(sup);
  }

  checkState(): boolean {
    const active = Boolean(window.getSelection()?.anchorNode?.parentElement?.closest('.ng-inline-footnote'));
    this.button?.classList.toggle('ce-inline-tool--active', active);
    return active;
  }
}

export class InlineTimestampTool implements InlineTool {
  static get isInline() {
    return true;
  }
  static get title() {
    return 'Timestamp';
  }
  static get sanitize() {
    return { time: { class: true, datetime: true } };
  }
  private button: HTMLButtonElement | null = null;

  render(): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ce-inline-tool';
    btn.title = 'Insert Date / Timestamp';
    btn.innerHTML = '<span style="font-size:11px;">🕒</span>';
    this.button = btn;
    return btn;
  }

  surround(range: Range): void {
    const now = new Date();
    const iso = now.toISOString();
    const label = now.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    const el = document.createElement('time');
    el.className = 'ng-inline-timestamp';
    el.setAttribute('datetime', iso);
    el.textContent = `📅 ${label}`;
    range.collapse(false);
    range.insertNode(el);
  }

  checkState(): boolean {
    const active = Boolean(window.getSelection()?.anchorNode?.parentElement?.closest('.ng-inline-timestamp'));
    this.button?.classList.toggle('ce-inline-tool--active', active);
    return active;
  }
}

export class InlineEmojiTool implements InlineTool {
  static get isInline() {
    return true;
  }
  static get title() {
    return 'Emoji / Icon';
  }
  private button: HTMLButtonElement | null = null;
  private actionsEl: HTMLDivElement | null = null;
  private savedRange: Range | null = null;
  private emojis = ['✨', '🚀', '💡', '🔥', '✅', '⚠️', '📌', '🎯', '⚡', '💎', '📝', '🎉'];

  render(): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ce-inline-tool';
    btn.title = 'Insert Emoji / Icon';
    btn.innerHTML = '<span style="font-size:12px;">☺</span>';
    this.button = btn;
    return btn;
  }

  surround(range: Range): void {
    this.savedRange = range.cloneRange();
  }

  renderActions(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'ng-inline-emoji-bar';
    this.emojis.forEach((em) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ng-inline-emoji-btn';
      b.textContent = em;
      b.addEventListener('click', (e) => {
        e.preventDefault();
        if (this.savedRange) {
          this.savedRange.collapse(false);
          this.savedRange.insertNode(document.createTextNode(em));
        }
      });
      wrap.appendChild(b);
    });
    this.actionsEl = wrap;
    return wrap;
  }

  checkState(): boolean {
    return Boolean(this.actionsEl);
  }
}
