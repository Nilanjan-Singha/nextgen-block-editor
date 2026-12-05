import React, { useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';

interface BentoTile {
  kind: 'text' | 'image';
  url?: string;
  title?: string;
  text?: string;
  badge?: string;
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
  { id: 'neutral', hex: '#f4f4f5', label: 'Neutral' },
  { id: 'indigo', hex: '#6366f1', label: 'Indigo' },
  { id: 'emerald', hex: '#10b981', label: 'Emerald' },
  { id: 'amber', hex: '#f59e0b', label: 'Amber' },
  { id: 'rose', hex: '#f43f5e', label: 'Rose' },
];

const DEFAULT_BENTO: BentoBlockData = {
  preset: 'hero-left',
  tiles: [
    {
      kind: 'image',
      url: 'https://placehold.co/600x400/18181b/f4f4f5?text=Drop+Image+Here',
      badge: 'Featured',
      title: 'Visual Showcase',
      accent: 'neutral',
    },
    {
      kind: 'text',
      badge: 'Fast',
      title: 'Edit Right on the Preview',
      text: 'Click any heading, badge, or paragraph to type directly — no form needed.',
      accent: 'indigo',
    },
    {
      kind: 'text',
      badge: 'Flexible',
      title: 'Custom Colors & Media',
      text: 'Hover any tile to change its color, drop an image, or delete it.',
      accent: 'emerald',
    },
  ],
};

const BentoDirectEditor: React.FC<{
  data: BentoBlockData;
  onChange: (next: BentoBlockData) => void;
}> = ({ data, onChange }) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const preset = data.preset || 'hero-left';
  const tiles = Array.isArray(data.tiles) && data.tiles.length > 0 ? data.tiles : DEFAULT_BENTO.tiles;

  const updateTile = (idx: number, patch: Partial<BentoTile>) => {
    const nextTiles = tiles.map((t, i) => (i === idx ? { ...t, ...patch } : t));
    onChange({ ...data, preset, tiles: nextTiles });
  };

  const addTile = () => {
    onChange({
      ...data,
      preset,
      tiles: [
        ...tiles,
        {
          kind: 'text',
          badge: 'New',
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
      if (url) updateTile(idx, { kind: 'image', url });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="ng-direct-bento">
      {/* Subtle top-right floating layout picker */}
      <div className="ng-direct-bento-topbar">
        <select
          className="ng-direct-bento-layout-select"
          aria-label="Bento layout"
          value={preset}
          onChange={(e) =>
            onChange({
              ...data,
              preset: e.target.value as BentoBlockData['preset'],
              tiles,
            })
          }
        >
          {LAYOUT_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {/* Live rendered Bento Grid — edit every tile directly in place */}
      <div className={`editor-bento preset-${preset} ng-direct-bento-grid`}>
        {tiles.map((tile, idx) => {
          const isImage = tile.kind === 'image' && Boolean(tile.url);
          const accentCls = tile.accent && tile.accent !== 'neutral' ? `accent-${tile.accent}` : '';
          const customStyle: React.CSSProperties | undefined =
            tile.customColor && !isImage
              ? {
                  background: `color-mix(in srgb, ${tile.customColor} 14%, var(--ng-card, #ffffff))`,
                  borderColor: `color-mix(in srgb, ${tile.customColor} 42%, var(--ng-border, #e4e4e7))`,
                }
              : undefined;

          return (
            <article
              key={idx}
              className={`editor-bento-tile ng-direct-bento-card ${
                isImage ? 'is-image' : 'is-text'
              } ${accentCls}${dragIdx === idx ? ' is-drag-over' : ''}`}
              style={customStyle}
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
                    updateTile(idx, { kind: 'image', url: url.trim() });
                  }
                };
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragIdx(idx);
              }}
              onDragLeave={() => setDragIdx(null)}
            >
              {/* Hover-revealed per-card mini toolbar */}
              <div className="ng-direct-bento-tools" contentEditable={false}>
                <div className="ng-direct-bento-swatches">
                  {ACCENT_SWATCHES.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      className={`ng-db-dot${
                        (tile.accent || 'neutral') === sw.id && !tile.customColor ? ' is-active' : ''
                      }`}
                      style={{ background: sw.hex }}
                      title={sw.label}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTile(idx, { accent: sw.id, customColor: undefined });
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    className="ng-db-color-input"
                    title="Pick custom color"
                    value={tile.customColor || '#6366f1'}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      updateTile(idx, { accent: 'neutral', customColor: e.target.value })
                    }
                  />
                </div>

                <label className="ng-db-icon-btn" title="Drop or pick image">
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

                {isImage && (
                  <button
                    type="button"
                    className="ng-db-icon-btn"
                    title="Switch to text card"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateTile(idx, { kind: 'text', url: '' });
                    }}
                  >
                    T
                  </button>
                )}

                {tiles.length > 1 && (
                  <button
                    type="button"
                    className="ng-db-icon-btn is-danger"
                    title="Delete card"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTile(idx);
                    }}
                  >
                    🗑
                  </button>
                )}
              </div>

              {isImage ? (
                <>
                  <img src={tile.url} alt={tile.title || ''} />
                  <span
                    className="editor-bento-badge ng-db-editable"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="Tag"
                    onBlur={(e) => updateTile(idx, { badge: e.currentTarget.textContent || '' })}
                  >
                    {tile.badge || ''}
                  </span>
                  <div
                    className="editor-bento-caption ng-db-editable"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="Add caption..."
                    onBlur={(e) => updateTile(idx, { title: e.currentTarget.textContent || '' })}
                  >
                    {tile.title || ''}
                  </div>
                </>
              ) : (
                <div className="ng-db-body">
                  <span
                    className="ng-db-badge-chip ng-db-editable"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="+ tag"
                    onBlur={(e) => updateTile(idx, { badge: e.currentTarget.textContent || '' })}
                  >
                    {tile.badge || ''}
                  </span>
                  <h3
                    className="ng-db-heading ng-db-editable"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="Card heading..."
                    onBlur={(e) => updateTile(idx, { title: e.currentTarget.textContent || '' })}
                  >
                    {tile.title || ''}
                  </h3>
                  <p
                    className="ng-db-desc ng-db-editable"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="Write directly on this card or drop an image..."
                    onBlur={(e) => updateTile(idx, { text: e.currentTarget.textContent || '' })}
                  >
                    {tile.text || ''}
                  </p>
                </div>
              )}
            </article>
          );
        })}

        {/* Dotted '+' Card to Add Another Card */}
        <button
          type="button"
          className="ng-direct-bento-add"
          onClick={addTile}
          title="Add card"
        >
          <span className="ng-direct-bento-plus">+</span>
        </button>
      </div>
    </div>
  );
};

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
  });
}
