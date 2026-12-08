import React, { useLayoutEffect, useRef, useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';
import { escHtml } from '../utils/blocksToHtml';
import { MediaUrlDialog, readFileAsDataUrl } from './DirectMediaEditors';

const svg = (inner: string) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

const EditableText: React.FC<{
  value: string;
  placeholder?: string;
  className?: string;
  tag?: 'span' | 'strong' | 'small' | 'h3' | 'h4' | 'p' | 'div';
  multiline?: boolean;
  onCommit: (next: string) => void;
}> = ({ value, placeholder, className = '', tag = 'span', multiline = false, onCommit }) => {
  const Tag = tag;
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerText !== value) {
      el.innerText = value;
    }
  }, [value]);

  return (
    <Tag
      ref={ref as any}
      className={`ng-db-editable ${className}`}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onInput={(e) => onCommit(e.currentTarget.innerText || '')}
      onBlur={(e) => onCommit(e.currentTarget.innerText || '')}
      onKeyDown={(e) => {
        if (!multiline && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
};

/* ── Shared Color Presets ───────────────────────────────────────── */
const BTN_COLORS: Array<{ id: string; label: string; bg: string; fg: string }> = [
  { id: 'default', label: 'Default', bg: '', fg: '' },
  { id: 'blue', label: 'Blue', bg: '#2563eb', fg: '#ffffff' },
  { id: 'green', label: 'Green', bg: '#10b981', fg: '#ffffff' },
  { id: 'purple', label: 'Purple', bg: '#7c3aed', fg: '#ffffff' },
  { id: 'amber', label: 'Amber', bg: '#f59e0b', fg: '#18181b' },
  { id: 'red', label: 'Red', bg: '#ef4444', fg: '#ffffff' },
  { id: 'outline', label: 'Outline', bg: 'transparent', fg: '' },
];

const CARD_SWATCHES = [
  { id: 'neutral', hex: '#71717a', label: 'Neutral' },
  { id: 'indigo', hex: '#6366f1', label: 'Indigo' },
  { id: 'emerald', hex: '#10b981', label: 'Emerald' },
  { id: 'amber', hex: '#f59e0b', label: 'Amber' },
  { id: 'rose', hex: '#f43f5e', label: 'Rose' },
];

function btnStyleFor(variant?: string, customColor?: string): React.CSSProperties | undefined {
  if (customColor) {
    return { background: customColor, borderColor: customColor, color: '#ffffff' };
  }
  const found = BTN_COLORS.find((c) => c.id === variant);
  if (!found || found.id === 'default') return undefined;
  if (found.id === 'outline') {
    return { background: 'transparent', color: 'var(--ng-foreground, #18181b)', borderColor: 'var(--ng-border, #d4d4d8)' };
  }
  return { background: found.bg, borderColor: found.bg, color: found.fg };
}

function btnStyleAttr(variant?: string, customColor?: string): string {
  if (customColor) {
    const c = escHtml(customColor);
    return ` style="background:${c};border-color:${c};color:#ffffff;"`;
  }
  const found = BTN_COLORS.find((c) => c.id === variant);
  if (!found || found.id === 'default') return '';
  if (found.id === 'outline') {
    return ` style="background:transparent;color:var(--ng-foreground, #18181b);border-color:var(--ng-border, #d4d4d8);"`;
  }
  return ` style="background:${found.bg};border-color:${found.bg};color:${found.fg};"`;
}

/* ── 1. Upgraded Button (Minimal Form: Text, URL, Type, Color) ──── */
const DEFAULT_BUTTON = { text: 'Get Started', url: 'https://example.com', styleType: 'solid', color: '#2563eb' };

function computeButtonCss(styleType = 'solid', color = '#2563eb'): React.CSSProperties {
  const c = color || '#2563eb';
  if (styleType === 'outline') {
    return { background: 'transparent', borderColor: c, color: c };
  }
  if (styleType === 'soft') {
    return {
      background: `color-mix(in srgb, ${c} 16%, transparent)`,
      borderColor: `color-mix(in srgb, ${c} 32%, transparent)`,
      color: c,
    };
  }
  if (styleType === 'ghost') {
    return { background: 'transparent', borderColor: 'transparent', color: c, boxShadow: 'none' };
  }
  return { background: c, borderColor: c, color: '#ffffff' };
}

function computeButtonStyleAttr(styleType = 'solid', color = '#2563eb'): string {
  const c = escHtml(color || '#2563eb');
  if (styleType === 'outline') {
    return ` style="background:transparent;border-color:${c};color:${c};"`;
  }
  if (styleType === 'soft') {
    return ` style="background:color-mix(in srgb, ${c} 16%, transparent);border-color:color-mix(in srgb, ${c} 32%, transparent);color:${c};"`;
  }
  if (styleType === 'ghost') {
    return ` style="background:transparent;border-color:transparent;color:${c};box-shadow:none;"`;
  }
  return ` style="background:${c};border-color:${c};color:#ffffff;"`;
}

const DirectButtonEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const text = data.text ?? DEFAULT_BUTTON.text;
  const url = data.url ?? DEFAULT_BUTTON.url;
  const styleType = data.styleType ?? data.variant ?? DEFAULT_BUTTON.styleType;
  const color = data.color ?? data.customColor ?? DEFAULT_BUTTON.color;

  const commit = (patch: Record<string, any>) =>
    onChange({ ...data, text, url, styleType, color, ...patch });

  return (
    <div className="ng-dp-card ng-dp-btn-form-card">
      <div className="ng-dp-btn-preview-bar">
        <button type="button" className="ng-cta-real-btn" style={computeButtonCss(styleType, color)}>
          {text || 'Button'}
        </button>
      </div>
      <div className="ng-dp-btn-miniform">
        <input
          type="text"
          className="cdx-input"
          value={text}
          placeholder="Button text..."
          onChange={(e) => commit({ text: e.target.value })}
        />
        <input
          type="text"
          className="cdx-input"
          value={url}
          placeholder="https://..."
          onChange={(e) => commit({ url: e.target.value })}
        />
        <select
          className="cdx-input"
          value={styleType}
          aria-label="Button type"
          onChange={(e) => commit({ styleType: e.target.value })}
        >
          <option value="solid">Solid</option>
          <option value="outline">Outline</option>
          <option value="soft">Soft</option>
          <option value="ghost">Ghost</option>
        </select>
        <input
          type="color"
          className="ng-db-color-input"
          title="Pick button color"
          value={color}
          onClick={(e) => e.stopPropagation()}
          onInput={(e) => commit({ color: (e.target as HTMLInputElement).value })}
          onChange={(e) => commit({ color: e.target.value })}
        />
      </div>
    </div>
  );
};

function renderButtonHtml(d: Record<string, any>): string {
  const text = escHtml(d.text || 'Button');
  const url = String(d.url || '').trim();
  const styleType = d.styleType || d.variant || 'solid';
  const color = d.color || d.customColor || '#2563eb';
  const style = computeButtonStyleAttr(styleType, color);
  const safeUrl = /^https?:\/\//i.test(url) || /^mailto:/i.test(url) || url.startsWith('#') ? url : '';
  const onclick = safeUrl ? ` onclick="window.open('${escHtml(safeUrl)}','_blank','noopener,noreferrer')"` : '';
  return `<div class="ng-dp-btn-block"><button type="button" class="ng-cta-real-btn"${style}${onclick}>${text}</button></div>`;
}

/* ── 2. Button Group (Multi-Button Row) ─────────────────────────── */
interface ButtonItem {
  text: string;
  url: string;
  variant: string;
  customColor?: string;
}

const DEFAULT_BUTTON_GROUP: { buttons: ButtonItem[] } = {
  buttons: [
    { text: 'Get Started', url: 'https://example.com', variant: 'blue', customColor: '' },
    { text: 'Documentation', url: 'https://github.com', variant: 'outline', customColor: '' },
  ],
};

const DirectButtonGroupEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlgIdx, setDlgIdx] = useState<number | null>(null);
  const buttons: ButtonItem[] =
    Array.isArray(data.buttons) && data.buttons.length ? data.buttons : DEFAULT_BUTTON_GROUP.buttons;

  const update = (i: number, patch: Partial<ButtonItem>) =>
    onChange({ ...data, buttons: buttons.map((b, k) => (k === i ? { ...b, ...patch } : b)) });

  return (
    <div className="ng-dp-btn-group">
      {buttons.map((b, i) => (
        <div key={i} className="ng-dp-btn-group-item">
          <button
            type="button"
            className={`ng-cta-real-btn is-${b.variant || 'default'}`}
            style={btnStyleFor(b.variant, b.customColor)}
          >
            <EditableText
              tag="span"
              value={b.text}
              placeholder="Label..."
              onCommit={(text) => update(i, { text })}
            />
          </button>
          <div className="ng-dp-btn-mini-tools">
            <input
              type="color"
              className="ng-db-color-input"
              title="Button color"
              value={b.customColor || '#2563eb'}
              onClick={(e) => e.stopPropagation()}
              onInput={(e) => update(i, { customColor: (e.target as HTMLInputElement).value, variant: 'custom' })}
              onChange={(e) => update(i, { customColor: e.target.value, variant: 'custom' })}
            />
            <button type="button" className="ng-db-icon-btn" title="Set URL" onClick={() => setDlgIdx(i)}>
              🔗
            </button>
            {buttons.length > 1 && (
              <button
                type="button"
                className="ng-db-icon-btn is-danger"
                title="Remove button"
                onClick={() => onChange({ ...data, buttons: buttons.filter((_, k) => k !== i) })}
              >
                ×
              </button>
            )}
          </div>
        </div>
      ))}
      <button
        type="button"
        className="ng-dp-pill is-dashed"
        onClick={() =>
          onChange({
            ...data,
            buttons: [...buttons, { text: 'New Button', url: 'https://example.com', variant: 'default', customColor: '' }],
          })
        }
      >
        + Button
      </button>

      {dlgIdx !== null && buttons[dlgIdx] && (
        <MediaUrlDialog
          title="Set Button URL"
          placeholder="https://..."
          initialUrl={buttons[dlgIdx].url || ''}
          accept=""
          onSave={(url) => update(dlgIdx, { url })}
          onClose={() => setDlgIdx(null)}
        />
      )}
    </div>
  );
};

function renderButtonGroupHtml(d: Record<string, any>): string {
  const buttons: ButtonItem[] =
    Array.isArray(d.buttons) && d.buttons.length ? d.buttons : DEFAULT_BUTTON_GROUP.buttons;
  return (
    `<div class="ng-dp-btn-group">` +
    buttons
      .map((b) => {
        const safeUrl = /^https?:\/\//i.test(b.url || '') ? b.url : '';
        const onclick = safeUrl ? ` onclick="window.open('${escHtml(safeUrl)}','_blank','noopener,noreferrer')"` : '';
        return `<button type="button" class="ng-cta-real-btn is-${escHtml(b.variant || 'default')}"${btnStyleAttr(b.variant, b.customColor)}${onclick}>${escHtml(b.text || 'Button')}</button>`;
      })
      .join('') +
    `</div>`
  );
}

/* ── 3. Simple Testimonial (Single Clean Card) ──────────────────── */
const DEFAULT_SIMPLE_TESTIMONIAL = {
  quote: 'NextGen replaced 14 separate editor plugins and cut our publishing workflow time in half.',
  author: 'Elena Rostova',
  role: 'Staff Engineer, Linear',
  avatarUrl: '',
  stars: 5,
};

const DirectSimpleTestimonialEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlg, setDlg] = useState(false);
  const quote = data.quote ?? DEFAULT_SIMPLE_TESTIMONIAL.quote;
  const author = data.author ?? DEFAULT_SIMPLE_TESTIMONIAL.author;
  const role = data.role ?? DEFAULT_SIMPLE_TESTIMONIAL.role;
  const avatarUrl = data.avatarUrl ?? '';
  const stars = Number(data.stars ?? 5);

  const commit = (patch: Record<string, any>) =>
    onChange({ ...data, quote, author, role, avatarUrl, stars, ...patch });

  return (
    <figure className="ng-dp-simple-testimonial ng-dp-testimonial-pro">
      <div className="ng-dp-st-top">
        <span className="ng-dp-st-mark" aria-hidden="true">“</span>
        <div className="ng-dp-st-stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`ng-dp-star ${n <= stars ? 'is-on' : ''}`}
              onClick={() => commit({ stars: n })}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <EditableText
        tag="p"
        multiline
        className="ng-dp-st-quote"
        value={quote}
        placeholder="Write testimonial quote..."
        onCommit={(q) => commit({ quote: q })}
      />
      <figcaption className="ng-dp-st-foot">
        <div
          className="ng-dp-social-avatar ng-direct-media-drop"
          onClick={() => setDlg(true)}
          title="Click or drop avatar image"
          ref={(el) => {
            if (!el) return;
            (el as HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void }).__ngMediaDrop = (f, u) => {
              if (f && f.type.startsWith('image/')) readFileAsDataUrl(f, (res) => commit({ avatarUrl: res }));
              else if (u && u.trim()) commit({ avatarUrl: u.trim() });
            };
          }}
        >
          {avatarUrl ? <img src={avatarUrl} alt={author} /> : <span>{(author || 'A')[0]?.toUpperCase()}</span>}
        </div>
        <div className="ng-dp-st-author-meta">
          <EditableText tag="strong" value={author} placeholder="Author name..." onCommit={(a) => commit({ author: a })} />
          <EditableText tag="small" className="ng-dp-muted" value={role} placeholder="Role / Company..." onCommit={(r) => commit({ role: r })} />
        </div>
      </figcaption>

      {dlg && (
        <MediaUrlDialog
          title="Set Avatar URL or Upload"
          placeholder="https://..."
          initialUrl={avatarUrl}
          onSave={(u) => commit({ avatarUrl: u })}
          onClose={() => setDlg(false)}
        />
      )}
    </figure>
  );
};

function renderSimpleTestimonialHtml(d: Record<string, any>): string {
  const quote = escHtml(d.quote || DEFAULT_SIMPLE_TESTIMONIAL.quote).replace(/\n/g, '<br>');
  const author = escHtml(d.author || DEFAULT_SIMPLE_TESTIMONIAL.author);
  const role = escHtml(d.role || DEFAULT_SIMPLE_TESTIMONIAL.role);
  const stars = Math.max(0, Math.min(5, Number(d.stars ?? 5)));
  const avatar = d.avatarUrl
    ? `<img src="${escHtml(d.avatarUrl)}" alt="${author}" />`
    : `<span>${author.slice(0, 1).toUpperCase()}</span>`;
  return (
    `<figure class="ng-dp-simple-testimonial">` +
    `<div class="ng-dp-st-stars">${'★'.repeat(stars)}</div>` +
    `<p class="ng-dp-st-quote">${quote}</p>` +
    `<figcaption class="ng-dp-st-foot"><div class="ng-dp-social-avatar">${avatar}</div><div><strong>${author}</strong><small class="ng-dp-muted" style="display:block">${role}</small></div></figcaption>` +
    `</figure>`
  );
}

/* ── 4. Simple Card (Optional Icon + Title + Desc + Color Picker) ─ */
const DEFAULT_SIMPLE_CARD = {
  icon: '⚡',
  showIcon: true,
  title: 'Simple Card',
  description: 'Click to edit title and description, toggle the icon, or pick a card color.',
  customColor: '',
};

const DirectSimpleCardEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const icon = data.icon ?? DEFAULT_SIMPLE_CARD.icon;
  const showIcon = data.showIcon !== false;
  const title = data.title ?? DEFAULT_SIMPLE_CARD.title;
  const description = data.description ?? DEFAULT_SIMPLE_CARD.description;
  const customColor = data.customColor || '';

  const commit = (patch: Record<string, any>) =>
    onChange({ ...data, icon, showIcon, title, description, customColor, ...patch });

  const cardStyle: React.CSSProperties | undefined = customColor
    ? ({ '--card-accent': customColor } as React.CSSProperties)
    : undefined;

  return (
    <div className={`ng-dp-simple-card${customColor ? ' has-custom-color' : ''}`} style={cardStyle}>
      <div
        className="ng-dp-card-tools"
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="ng-db-icon-btn"
          title={showIcon ? 'Hide icon' : 'Show icon'}
          onClick={() => commit({ showIcon: !showIcon })}
        >
          {showIcon ? '😀' : '+😀'}
        </button>
        <label
          className="ng-color-square-picker"
          style={{ background: customColor || 'var(--ng-muted, #e4e4e7)' }}
          title="Pick card color"
        >
          <input
            type="color"
            value={customColor || '#6366f1'}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => commit({ customColor: e.target.value })}
          />
        </label>
        {customColor && (
          <button
            type="button"
            className="ng-db-icon-btn"
            title="Reset to default color"
            onClick={() => commit({ customColor: '' })}
          >
            ↺
          </button>
        )}
      </div>
      {showIcon && (
        <div className="ng-dp-sc-icon">
          <EditableText tag="span" value={icon} placeholder="✨" onCommit={(ic) => commit({ icon: ic })} />
        </div>
      )}
      <EditableText tag="h4" className="ng-dp-sc-title" value={title} placeholder="Card title..." onCommit={(t) => commit({ title: t })} />
      <EditableText
        tag="p"
        multiline
        className="ng-dp-sc-desc"
        value={description}
        placeholder="Write card description..."
        onCommit={(desc) => commit({ description: desc })}
      />
    </div>
  );
};

function renderSimpleCardHtml(d: Record<string, any>): string {
  const showIcon = d.showIcon !== false;
  const icon = escHtml(d.icon ?? DEFAULT_SIMPLE_CARD.icon);
  const title = escHtml(d.title ?? DEFAULT_SIMPLE_CARD.title);
  const desc = escHtml(d.description ?? DEFAULT_SIMPLE_CARD.description).replace(/\n/g, '<br>');
  const hasColor = Boolean(d.customColor);
  const styleAttr = hasColor ? ` style="--card-accent:${escHtml(d.customColor)};"` : '';
  return `<div class="ng-dp-simple-card${hasColor ? ' has-custom-color' : ''}"${styleAttr}>${showIcon && icon ? `<div class="ng-dp-sc-icon">${icon}</div>` : ''}<h4 class="ng-dp-sc-title">${title}</h4><p class="ng-dp-sc-desc">${desc}</p></div>`;
}

/* ── 5. Upgraded Card Grid (Cols selector + Color Picker + Dotted +) */
interface GridCardItem {
  icon?: string;
  showIcon?: boolean;
  title: string;
  subtitle: string;
  customColor?: string;
}

const DEFAULT_CARD_GRID: { columns: number; cards: GridCardItem[] } = {
  columns: 3,
  cards: [
    { icon: '⚡', showIcon: true, title: 'Fast Setup', subtitle: 'Edit cards right inside the preview.', customColor: '' },
    { icon: '🎨', showIcon: true, title: 'Custom Colors', subtitle: 'Hover any card to pick a color or toggle icon.', customColor: '' },
  ],
};

const DirectCardGridEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const columns = Number(data.columns || DEFAULT_CARD_GRID.columns);
  const cards: GridCardItem[] =
    Array.isArray(data.cards) && data.cards.length ? data.cards : DEFAULT_CARD_GRID.cards;

  const update = (i: number, patch: Partial<GridCardItem>) =>
    onChange({ ...data, columns, cards: cards.map((c, k) => (k === i ? { ...c, ...patch } : c)) });

  return (
    <div className="ng-dp-card-grid-wrap">
      <div className="ng-dp-topbar" style={{ justifyContent: 'flex-end', marginBottom: 10 }}>
        <div className="ng-dp-pills">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              className={`ng-dp-pill ${columns === n ? 'is-active' : ''}`}
              onClick={() => onChange({ ...data, columns: n, cards })}
            >
              {n} cols
            </button>
          ))}
        </div>
      </div>

      <div className="ng-dp-card-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {cards.map((c, i) => {
          const style: React.CSSProperties | undefined = c.customColor
            ? ({ '--card-accent': c.customColor } as React.CSSProperties)
            : undefined;
          return (
            <div key={i} className={`ng-dp-simple-card${c.customColor ? ' has-custom-color' : ''}`} style={style}>
              <div
                className="ng-dp-card-tools"
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="ng-db-icon-btn"
                  title={c.showIcon !== false ? 'Hide icon' : 'Show icon'}
                  onClick={() => update(i, { showIcon: c.showIcon === false })}
                >
                  {c.showIcon !== false ? '😀' : '+😀'}
                </button>
                <label
                  className="ng-color-square-picker"
                  style={{ background: c.customColor || 'var(--ng-muted, #e4e4e7)' }}
                  title="Pick card color"
                >
                  <input
                    type="color"
                    value={c.customColor || '#6366f1'}
                    onMouseDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => update(i, { customColor: e.target.value })}
                  />
                </label>
                {c.customColor && (
                  <button
                    type="button"
                    className="ng-db-icon-btn"
                    title="Reset to default color"
                    onClick={() => update(i, { customColor: '' })}
                  >
                    ↺
                  </button>
                )}
                {cards.length > 1 && (
                  <button
                    type="button"
                    className="ng-db-icon-btn is-danger"
                    title="Delete card"
                    onClick={() => onChange({ ...data, columns, cards: cards.filter((_, k) => k !== i) })}
                  >
                    ×
                  </button>
                )}
              </div>
              {c.showIcon !== false && (
                <div className="ng-dp-sc-icon">
                  <EditableText tag="span" value={c.icon || '✨'} placeholder="✨" onCommit={(icon) => update(i, { icon })} />
                </div>
              )}
              <EditableText tag="h4" className="ng-dp-sc-title" value={c.title} placeholder="Card title..." onCommit={(title) => update(i, { title })} />
              <EditableText
                tag="p"
                multiline
                className="ng-dp-sc-desc"
                value={c.subtitle}
                placeholder="Card description..."
                onCommit={(subtitle) => update(i, { subtitle })}
              />
            </div>
          );
        })}

        <div
          role="button"
          tabIndex={0}
          className="ng-direct-grid-add"
          onClick={() =>
            onChange({
              ...data,
              columns,
              cards: [...cards, { icon: '✨', showIcon: true, title: 'New Card', subtitle: 'Description', customColor: '' }],
            })
          }
        >
          <span className="ng-direct-bento-plus">+</span>
          <span className="ng-direct-grid-add-label">Add card</span>
        </div>
      </div>
    </div>
  );
};

function renderCardGridHtml(d: Record<string, any>): string {
  const cols = Number(d.columns || DEFAULT_CARD_GRID.columns);
  const cards: GridCardItem[] =
    Array.isArray(d.cards) && d.cards.length ? d.cards : DEFAULT_CARD_GRID.cards;
  const inner = cards
    .map((c) => {
      const hasColor = Boolean(c.customColor);
      const styleAttr = hasColor ? ` style="--card-accent:${escHtml(c.customColor)};"` : '';
      return `<div class="ng-dp-simple-card${hasColor ? ' has-custom-color' : ''}"${styleAttr}>${c.showIcon !== false && c.icon ? `<div class="ng-dp-sc-icon">${escHtml(c.icon)}</div>` : ''}<h4 class="ng-dp-sc-title">${escHtml(c.title || '')}</h4><p class="ng-dp-sc-desc">${escHtml(c.subtitle || '').replace(/\n/g, '<br>')}</p></div>`;
    })
    .join('');
  return `<div class="ng-dp-card-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr));">${inner}</div>`;
}

let registered = false;

export function registerDirectExtraBlocks(): void {
  if (registered) return;
  registered = true;

  registerBlock({
    type: 'button',
    label: 'Button',
    icon: svg('<rect x="3" y="7" width="18" height="10" rx="5"/><line x1="9" y1="12" x2="15" y2="12"/>'),
    defaultData: DEFAULT_BUTTON,
    Editor: DirectButtonEditor,
    toHtml: renderButtonHtml,
  });

  registerBlock({
    type: 'buttonGroup',
    label: 'Button Group',
    icon: svg('<rect x="2" y="8" width="9" height="8" rx="4"/><rect x="13" y="8" width="9" height="8" rx="4"/>'),
    defaultData: DEFAULT_BUTTON_GROUP,
    Editor: DirectButtonGroupEditor,
    toHtml: renderButtonGroupHtml,
  });

  registerBlock({
    type: 'simpleTestimonial',
    label: 'Simple Testimonial',
    icon: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
    defaultData: DEFAULT_SIMPLE_TESTIMONIAL,
    Editor: DirectSimpleTestimonialEditor,
    toHtml: renderSimpleTestimonialHtml,
  });

  registerBlock({
    type: 'simpleCard',
    label: 'Card',
    icon: svg('<rect x="3" y="4" width="18" height="16" rx="3"/><line x1="7" y1="10" x2="14" y2="10"/><line x1="7" y1="14" x2="17" y2="14"/>'),
    defaultData: { ...DEFAULT_SIMPLE_CARD, title: 'Card Title' },
    Editor: DirectSimpleCardEditor,
    toHtml: renderSimpleCardHtml,
  });

  registerBlock({
    type: 'cards',
    label: 'Card Grid',
    icon: svg('<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/>'),
    defaultData: DEFAULT_CARD_GRID,
    Editor: DirectCardGridEditor,
    toHtml: renderCardGridHtml,
  });
}
