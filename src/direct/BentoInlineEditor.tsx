import React, { useLayoutEffect, useRef, useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';
import { escHtml } from '../utils/blocksToHtml';

interface BentoTile {
  kind: 'text' | 'image' | 'image-text';
  url?: string;
  title?: string;
  text?: string;
  accent?: string;
  customColor?: string;
}

interface BentoBlockData extends Record<string, unknown> {
  preset: 'hero-left' | 'hero-top' | 'equal' | '2x2' | 'spotlight';
  tiles: BentoTile[];
}

const LAYOUT_PRESETS: Array<{ id: BentoBlockData['preset']; label: string }> = [
  { id: 'hero-left', label: 'Hero Left' },
  { id: 'hero-top', label: 'Hero Top' },
  { id: 'equal', label: 'Equal' },
  { id: '2x2', label: '2×2' },
  { id: 'spotlight', label: 'Spotlight' },
];

const ACCENT_SWATCHES: Array<{ id: string; hex: string; label: string }> = [
  { id: 'neutral', hex: '#71717a', label: 'Neutral' },
  { id: 'indigo', hex: '#6366f1', label: 'Indigo' },
  { id: 'emerald', hex: '#10b981', label: 'Emerald' },
  { id: 'amber', hex: '#f59e0b', label: 'Amber' },
  { id: 'rose', hex: '#f43f5e', label: 'Rose' },
];

const DEFAULT_BENTO: BentoBlockData = {
  preset: 'hero-left',
  tiles: [
    {
      kind: 'image-text',
      url: 'https://placehold.co/600x320/18181b/f4f4f5?text=Drop+Image+Here',
      title: 'Visual Showcase',
      text: 'Image + text card — drop any image here and edit the copy below.',
      accent: 'neutral',
    },
    {
      kind: 'text',
      title: 'Edit Right on the Preview',
      text: 'Click any heading or paragraph to type directly — no form needed.',
      accent: 'indigo',
    },
    {
      kind: 'text',
      title: 'Custom Colors & Media',
      text: 'Hover any tile to pick a custom color, add an image, or delete it.',
      accent: 'emerald',
    },
  ],
};

const BentoEditable: React.FC<{
  value: string;
  placeholder: string;
  className: string;
  tag: 'h3' | 'p' | 'div';
  onCommit: (next: string) => void;
}> = ({ value, placeholder, className, tag, onCommit }) => {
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
    />
  );
};

const BentoDirectEditor: React.FC<{
  data: BentoBlockData;
  onChange: (next: BentoBlockData) => void;
}> = ({ data, onChange }) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragSourceIdx, setDragSourceIdx] = useState<number | null>(null);
  const preset = data.preset || 'equal';
  const tiles = Array.isArray(data.tiles) && data.tiles.length > 0 ? data.tiles : DEFAULT_BENTO.tiles;

  const updateTile = (idx: number, patch: Partial<BentoTile>) => {
    const nextTiles = tiles.map((t, i) => (i === idx ? { ...t, ...patch } : t));
    onChange({ ...data, preset, tiles: nextTiles });
  };

  const reorderTiles = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    const next = [...tiles];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange({ ...data, preset, tiles: next });
  };

  const addTile = (kind: BentoTile['kind'] = 'text') => {
    onChange({
      ...data,
      preset,
      tiles: [
        ...tiles,
        kind === 'image-text'
          ? {
              kind: 'image-text',
              url: 'https://placehold.co/600x300/18181b/f4f4f5?text=Drop+Image',
              title: 'Image + Text Card',
              text: 'Drop an image above and write your description here.',
              accent: 'neutral',
            }
          : {
              kind: 'text',
              title: 'Untitled Card',
              text: 'Click here to write or drop an image onto this card.',
              accent: 'neutral',
            },
      ],
    });
  };

  const deleteTile = (idx: number) => {
    if (tiles.length <= 1) return;
    onChange({
      ...data,
      preset,
      tiles: tiles.filter((_, i) => i !== idx),
    });
  };

  const handleImageFile = (idx: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (url) {
        const cur = tiles[idx];
        const nextKind = cur?.kind === 'image' ? 'image' : 'image-text';
        updateTile(idx, { kind: nextKind, url });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="ng-direct-bento">
      <div className="editor-bento ng-direct-bento-grid ng-bento-draggable-grid">
        {tiles.map((tile, idx) => {
          const isCoverImage = tile.kind === 'image' && Boolean(tile.url);
          const isImageText = tile.kind === 'image-text' && Boolean(tile.url);
          const accentCls = tile.accent && tile.accent !== 'neutral' ? `accent-${tile.accent}` : '';
          const customStyle: React.CSSProperties | undefined =
            tile.customColor && !isCoverImage
              ? ({
                  '--bento-tint': tile.customColor,
                  background: `color-mix(in srgb, ${tile.customColor} 16%, var(--ng-card, #ffffff))`,
                  borderColor: `color-mix(in srgb, ${tile.customColor} 45%, var(--ng-border, #e4e4e7))`,
                } as React.CSSProperties)
              : undefined;

          return (
            <article
              key={idx}
              draggable
              className={`editor-bento-tile ng-direct-bento-card ${
                isCoverImage ? 'is-image' : isImageText ? 'is-image-text' : 'is-text'
              } ${accentCls}${dragIdx === idx ? ' is-drag-over' : ''}${dragSourceIdx === idx ? ' is-dragging' : ''}`}
              style={customStyle}
              onDragStart={(e) => {
                // Allow text selection inside contentEditable without dragging the whole card
                const target = e.target as HTMLElement | null;
                if (target?.closest('[contenteditable="true"], input, button, label')) {
                  e.preventDefault();
                  return;
                }
                setDragSourceIdx(idx);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('application/x-ng-bento-idx', String(idx));
              }}
              onDragEnd={() => {
                setDragSourceIdx(null);
                setDragIdx(null);
              }}
              ref={(el) => {
                if (!el) return;
                (el as HTMLElement & { __ngBentoDrop?: (file?: File, url?: string) => void }).__ngBentoDrop = (
                  file?: File,
                  url?: string
                ) => {
                  setDragIdx(null);
                  if (file && file.type.startsWith('image/')) {
                    handleImageFile(idx, file);
                  } else if (url && /^https?:\/\//i.test(url.trim())) {
                    const nextKind = tile.kind === 'image' ? 'image' : 'image-text';
                    updateTile(idx, { kind: nextKind, url: url.trim() });
                  }
                };
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dragIdx !== idx) setDragIdx(idx);
              }}
              onDragLeave={() => {
                if (dragIdx === idx) setDragIdx(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragIdx(null);
                const fromRaw = e.dataTransfer?.getData('application/x-ng-bento-idx');
                if (fromRaw !== '' && !Number.isNaN(Number(fromRaw))) {
                  reorderTiles(Number(fromRaw), idx);
                  setDragSourceIdx(null);
                  return;
                }
                if (dragSourceIdx !== null) {
                  reorderTiles(dragSourceIdx, idx);
                  setDragSourceIdx(null);
                  return;
                }
                const file = e.dataTransfer?.files?.[0];
                if (file && file.type.startsWith('image/')) {
                  handleImageFile(idx, file);
                  return;
                }
                const droppedUrl =
                  e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain');
                if (droppedUrl && /^https?:\/\//i.test(droppedUrl.trim())) {
                  updateTile(idx, { kind: 'image-text', url: droppedUrl.trim() });
                }
              }}
            >
              {/* Floating hover controls: Swatches + Working Color Picker + Mode Toggle + Image + Delete */}
              <div className="ng-direct-bento-tools" onClick={(e) => e.stopPropagation()}>
                {!isCoverImage && (
                  <div className="ng-direct-bento-swatches">
                    {ACCENT_SWATCHES.map((sw) => (
                      <button
                        key={sw.id}
                        type="button"
                        className={`ng-db-dot${tile.accent === sw.id && !tile.customColor ? ' is-active' : ''}`}
                        style={{ background: sw.hex }}
                        title={`Color: ${sw.label}`}
                        onClick={() => updateTile(idx, { accent: sw.id, customColor: undefined })}
                      />
                    ))}
                    <input
                      type="color"
                      className="ng-db-color-input"
                      title="Pick custom card color"
                      value={tile.customColor || '#6366f1'}
                      onClick={(e) => e.stopPropagation()}
                      onInput={(e) =>
                        updateTile(idx, {
                          customColor: (e.target as HTMLInputElement).value,
                          accent: 'neutral',
                        })
                      }
                      onChange={(e) =>
                        updateTile(idx, {
                          customColor: e.target.value,
                          accent: 'neutral',
                        })
                      }
                    />
                  </div>
                )}

                {Boolean(tile.url) && (
                  <button
                    type="button"
                    className="ng-db-icon-btn"
                    title={isCoverImage ? 'Switch to Image + Text' : 'Switch to Full Cover Image'}
                    onClick={() => updateTile(idx, { kind: isCoverImage ? 'image-text' : 'image' })}
                  >
                    {isCoverImage ? '▤' : '▣'}
                  </button>
                )}

                <label className="ng-db-icon-btn" title="Upload image" style={{ cursor: 'pointer' }}>
                  🖼
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageFile(idx, f);
                    }}
                  />
                </label>

                {Boolean(tile.url) && (
                  <button
                    type="button"
                    className="ng-db-icon-btn"
                    title="Remove image (text only)"
                    onClick={() => updateTile(idx, { kind: 'text', url: undefined })}
                  >
                    T
                  </button>
                )}

                {tiles.length > 1 && (
                  <button
                    type="button"
                    className="ng-db-icon-btn is-danger"
                    title="Delete card"
                    onClick={() => deleteTile(idx)}
                  >
                    ✕
                  </button>
                )}
              </div>

              {isCoverImage ? (
                <>
                  <img src={tile.url} alt={tile.title || ''} />
                  <BentoEditable
                    tag="div"
                    className="editor-bento-caption"
                    value={tile.title || ''}
                    placeholder="Add caption..."
                    onCommit={(title) => updateTile(idx, { title })}
                  />
                </>
              ) : isImageText ? (
                <div className="ng-db-imgtext">
                  <div className="ng-db-imgtext-media">
                    <img src={tile.url} alt={tile.title || ''} />
                  </div>
                  <div className="ng-db-body">
                    <BentoEditable
                      tag="h3"
                      className="ng-db-heading"
                      value={tile.title || ''}
                      placeholder="Card heading..."
                      onCommit={(title) => updateTile(idx, { title })}
                    />
                    <BentoEditable
                      tag="p"
                      className="ng-db-desc"
                      value={tile.text || ''}
                      placeholder="Write description..."
                      onCommit={(text) => updateTile(idx, { text })}
                    />
                  </div>
                </div>
              ) : (
                <div className="ng-db-body">
                  <BentoEditable
                    tag="h3"
                    className="ng-db-heading"
                    value={tile.title || ''}
                    placeholder="Card heading..."
                    onCommit={(title) => updateTile(idx, { title })}
                  />
                  <BentoEditable
                    tag="p"
                    className="ng-db-desc"
                    value={tile.text || ''}
                    placeholder="Write directly on this card or drop an image..."
                    onCommit={(text) => updateTile(idx, { text })}
                  />
                </div>
              )}
            </article>
          );
        })}

        <div className="ng-direct-bento-add-wrap">
          <button
            type="button"
            className="ng-direct-bento-add"
            onClick={() => addTile('text')}
            title="Add text card"
          >
            <span className="ng-direct-bento-plus">+</span>
            <span className="ng-direct-grid-add-label">Text card</span>
          </button>
          <button
            type="button"
            className="ng-direct-bento-add is-compact"
            onClick={() => addTile('image-text')}
            title="Add image + text card"
          >
            <span>+ Image + Text</span>
          </button>
        </div>
      </div>
    </div>
  );
};

function renderBentoToHtml(d: BentoBlockData): string {
  const preset = d.preset || 'hero-left';
  const tiles = Array.isArray(d.tiles) && d.tiles.length ? d.tiles : DEFAULT_BENTO.tiles;
  const inner = tiles
    .map((t) => {
      const accentCls = t.accent && t.accent !== 'neutral' ? ` accent-${escHtml(t.accent)}` : '';
      const styleAttr =
        t.customColor && t.kind !== 'image'
          ? ` style="background:color-mix(in srgb, ${escHtml(t.customColor)} 16%, var(--ng-card, #ffffff));border-color:color-mix(in srgb, ${escHtml(t.customColor)} 45%, var(--ng-border, #e4e4e7));"`
          : '';
      if (t.kind === 'image' && t.url) {
        return `<article class="editor-bento-tile is-image${accentCls}"><img src="${escHtml(t.url)}" alt="${escHtml(t.title || '')}" />${t.title ? `<div class="editor-bento-caption">${escHtml(t.title)}</div>` : ''}</article>`;
      }
      if (t.kind === 'image-text' && t.url) {
        return `<article class="editor-bento-tile is-image-text${accentCls}"${styleAttr}><div class="ng-db-imgtext"><div class="ng-db-imgtext-media"><img src="${escHtml(t.url)}" alt="${escHtml(t.title || '')}" /></div><div class="ng-db-body">${t.title ? `<h3 class="ng-db-heading">${escHtml(t.title)}</h3>` : ''}${t.text ? `<p class="ng-db-desc">${escHtml(t.text).replace(/\n/g, '<br>')}</p>` : ''}</div></div></article>`;
      }
      return `<article class="editor-bento-tile is-text${accentCls}"${styleAttr}><div class="ng-db-body">${t.title ? `<h3 class="ng-db-heading">${escHtml(t.title)}</h3>` : ''}${t.text ? `<p class="ng-db-desc">${escHtml(t.text).replace(/\n/g, '<br>')}</p>` : ''}</div></article>`;
    })
    .join('');
  return `<div class="editor-bento preset-${escHtml(preset)}">${inner}</div>`;
}

let registered = false;

export function registerDirectBentoBlock(): void {
  if (registered) return;
  registered = true;
  registerBlock<BentoBlockData>({
    type: 'bento',
    label: 'Bento Grid',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="10" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="11" width="8" height="10" rx="2"/><rect x="3" y="15" width="8" height="6" rx="2"/></svg>',
    defaultData: DEFAULT_BENTO,
    Editor: BentoDirectEditor,
    toHtml: renderBentoToHtml,
  });
}
