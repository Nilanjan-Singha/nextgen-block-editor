import React, { useLayoutEffect, useRef, useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';
import { escHtml } from '../utils/blocksToHtml';

interface BentoTile {
  kind: 'text' | 'image' | 'image-text';
  url?: string;
  icon?: string;
  showIcon?: boolean;
  title?: string;
  text?: string;
  accent?: string;
  customColor?: string;
  colSpan?: number;
  rowSpan?: number;
}

interface BentoBlockData extends Record<string, unknown> {
  preset?: 'hero-left' | 'hero-top' | 'equal' | '2x2' | 'spotlight';
  tiles: BentoTile[];
}

const ACCENT_SWATCHES: Array<{ id: string; hex: string; label: string }> = [
  { id: 'neutral', hex: '#71717a', label: 'Neutral' },
  { id: 'indigo', hex: '#6366f1', label: 'Indigo' },
  { id: 'emerald', hex: '#10b981', label: 'Emerald' },
  { id: 'amber', hex: '#f59e0b', label: 'Amber' },
  { id: 'rose', hex: '#f43f5e', label: 'Rose' },
];

const DEFAULT_BENTO: BentoBlockData = {
  preset: 'equal',
  tiles: [
    {
      kind: 'image-text',
      url: 'https://placehold.co/600x320/18181b/f4f4f5?text=Drop+Image+Here',
      title: 'Visual Showcase',
      text: 'Image + text card — drag any edge or corner to resize.',
      accent: 'neutral',
      colSpan: 2,
      rowSpan: 1,
    },
    {
      kind: 'text',
      title: 'Resizable Bento Card',
      text: 'Drag the right edge, bottom edge, or corner handle to adjust width and height.',
      accent: 'indigo',
      colSpan: 1,
      rowSpan: 1,
    },
    {
      kind: 'text',
      title: 'Custom Colors & Media',
      text: 'Hover any tile to pick a custom color, add an image, or delete it.',
      accent: 'emerald',
      colSpan: 1,
      rowSpan: 1,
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
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragSourceIdx, setDragSourceIdx] = useState<number | null>(null);
  const [resizingState, setResizingState] = useState<{
    idx: number;
    colSpan: number;
    rowSpan: number;
  } | null>(null);

  const preset = data.preset || 'equal';
  const tiles = Array.isArray(data.tiles) && data.tiles.length > 0 ? data.tiles : DEFAULT_BENTO.tiles;

  const updateTile = (idx: number, patch: Partial<BentoTile>) => {
    const nextTiles = tiles.map((t, i) => (i === idx ? { ...t, ...patch } : t));
    onChange({ ...data, preset, tiles: nextTiles });
  };

  const startResize = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number,
    axis: 'x' | 'y' | 'xy'
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const gridEl = gridRef.current;
    const cardEl = e.currentTarget.closest('.ng-direct-bento-card') as HTMLElement | null;
    if (!gridEl || !cardEl) return;

    const computedCols = getComputedStyle(gridEl)
      .gridTemplateColumns.split(' ')
      .filter((s) => s.trim().length > 0).length;
    const maxCols = Math.max(2, Math.min(4, computedCols || 3));
    const gridRect = gridEl.getBoundingClientRect();
    const cardRect = cardEl.getBoundingClientRect();
    const colUnit = Math.max(80, gridRect.width / maxCols);
    const rowUnit = 160;

    const startX = e.clientX;
    const startY = e.clientY;
    const startW = cardRect.width;
    const startH = cardRect.height;

    const initialCol = Math.max(1, Math.min(maxCols, tiles[idx]?.colSpan || 1));
    const initialRow = Math.max(1, Math.min(3, tiles[idx]?.rowSpan || 1));

    let liveCol = initialCol;
    let liveRow = initialRow;
    setResizingState({ idx, colSpan: liveCol, rowSpan: liveRow });

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (axis === 'x' || axis === 'xy') {
        liveCol = Math.max(1, Math.min(maxCols, Math.round((startW + dx) / colUnit)));
      }
      if (axis === 'y' || axis === 'xy') {
        liveRow = Math.max(1, Math.min(3, Math.round((startH + dy) / rowUnit)));
      }
      setResizingState({ idx, colSpan: liveCol, rowSpan: liveRow });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setResizingState(null);
      if (liveCol !== initialCol || liveRow !== initialRow) {
        updateTile(idx, { colSpan: liveCol, rowSpan: liveRow });
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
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
              colSpan: 1,
              rowSpan: 1,
            }
          : {
              kind: 'text',
              title: 'Untitled Card',
              text: 'Click here to write or drag the edges to resize.',
              accent: 'neutral',
              colSpan: 1,
              rowSpan: 1,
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
      <div ref={gridRef} className="editor-bento ng-direct-bento-grid ng-bento-draggable-grid">
        {tiles.map((tile, idx) => {
          const isCoverImage = tile.kind === 'image' && Boolean(tile.url);
          const isImageText = tile.kind === 'image-text' && Boolean(tile.url);
          const accentCls = tile.accent && tile.accent !== 'neutral' ? `accent-${tile.accent}` : '';
          const isResizing = resizingState?.idx === idx;
          const colSpan = isResizing ? resizingState.colSpan : Math.max(1, tile.colSpan || 1);
          const rowSpan = isResizing ? resizingState.rowSpan : Math.max(1, tile.rowSpan || 1);

          const resolvedAccentHex =
            tile.customColor ||
            (tile.accent && tile.accent !== 'neutral'
              ? ACCENT_SWATCHES.find((s) => s.id === tile.accent)?.hex || ''
              : '');
          const hasCustomColor = Boolean(resolvedAccentHex) && !isCoverImage;

          const cardStyle: React.CSSProperties = {
            gridColumn: `span ${colSpan}`,
            gridRow: `span ${rowSpan}`,
            ...(hasCustomColor ? ({ '--card-accent': resolvedAccentHex } as React.CSSProperties) : {}),
          };

          return (
            <article
              key={idx}
              className={`editor-bento-tile ng-direct-bento-card ${
                isCoverImage ? 'is-image' : isImageText ? 'is-image-text' : 'is-text'
              }${hasCustomColor ? ' has-custom-color' : ''}${dragIdx === idx ? ' is-drag-over' : ''}${
                dragSourceIdx === idx ? ' is-dragging' : ''
              }${isResizing ? ' is-resizing' : ''}`}
              style={cardStyle}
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
              {/* Floating hover controls: Optional Reorder Grip + Swatches + Color Picker + Mode + Image + Delete */}
              <div className="ng-direct-bento-tools" onClick={(e) => e.stopPropagation()}>
                <span
                  className="ng-db-icon-btn ng-bento-drag-grip"
                  title="Drag to reorder card"
                  draggable
                  onDragStart={(e) => {
                    e.stopPropagation();
                    setDragSourceIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('application/x-ng-bento-idx', String(idx));
                  }}
                  onDragEnd={() => {
                    setDragSourceIdx(null);
                    setDragIdx(null);
                  }}
                >
                  ⋮⋮
                </span>
                {!isCoverImage && (
                  <div
                    className="ng-direct-bento-swatches"
                    onMouseDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <label
                      className="ng-color-square-picker"
                      style={{ background: resolvedAccentHex || 'var(--ng-muted, #e4e4e7)' }}
                      title="Pick card color"
                    >
                      <input
                        type="color"
                        value={resolvedAccentHex || '#6366f1'}
                        onMouseDown={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          updateTile(idx, {
                            customColor: e.target.value,
                            accent: 'neutral',
                          })
                        }
                      />
                    </label>
                    {hasCustomColor && (
                      <button
                        type="button"
                        className="ng-db-icon-btn"
                        title="Reset to default color"
                        onClick={() => updateTile(idx, { customColor: undefined, accent: 'neutral' })}
                      >
                        ↺
                      </button>
                    )}
                  </div>
                )}

                {!isCoverImage && (
                  <button
                    type="button"
                    className="ng-db-icon-btn"
                    title={tile.showIcon ? 'Hide icon' : 'Add optional icon'}
                    onClick={() =>
                      updateTile(idx, {
                        showIcon: !tile.showIcon,
                        icon: tile.icon || '✨',
                      })
                    }
                  >
                    {tile.showIcon ? '😀' : '+😀'}
                  </button>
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
                    {tile.showIcon && (
                      <BentoEditable
                        tag="div"
                        className="ng-db-tile-icon"
                        value={tile.icon || '✨'}
                        placeholder="✨"
                        onCommit={(icon) => updateTile(idx, { icon })}
                      />
                    )}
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
                  {tile.showIcon && (
                    <BentoEditable
                      tag="div"
                      className="ng-db-tile-icon"
                      value={tile.icon || '✨'}
                      placeholder="✨"
                      onCommit={(icon) => updateTile(idx, { icon })}
                    />
                  )}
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

              {/* Drag-to-resize handles: Right edge (width), Bottom edge (height), Corner (both) */}
              <div
                className="ng-bento-resize-e"
                title="Drag to resize width"
                onPointerDown={(e) => startResize(e, idx, 'x')}
              />
              <div
                className="ng-bento-resize-s"
                title="Drag to resize height"
                onPointerDown={(e) => startResize(e, idx, 'y')}
              />
              <div
                className="ng-bento-resize-se"
                title="Drag to resize card"
                onPointerDown={(e) => startResize(e, idx, 'xy')}
              />
              {isResizing && (
                <div className="ng-bento-size-badge">
                  {colSpan} × {rowSpan}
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
  const tiles = Array.isArray(d.tiles) && d.tiles.length ? d.tiles : DEFAULT_BENTO.tiles;
  const inner = tiles
    .map((t) => {
      const resolvedHex =
        t.customColor ||
        (t.accent && t.accent !== 'neutral'
          ? ACCENT_SWATCHES.find((s) => s.id === t.accent)?.hex || ''
          : '');
      const hasColor = Boolean(resolvedHex) && t.kind !== 'image';
      const colorCls = hasColor ? ' has-custom-color' : '';
      const spanParts: string[] = [];
      if (t.colSpan && t.colSpan > 1) spanParts.push(`grid-column:span ${Math.min(4, Math.max(1, t.colSpan))};`);
      if (t.rowSpan && t.rowSpan > 1) spanParts.push(`grid-row:span ${Math.min(3, Math.max(1, t.rowSpan))};`);
      if (hasColor) {
        spanParts.push(`--card-accent:${escHtml(resolvedHex)};`);
      }
      const styleAttr = spanParts.length ? ` style="${spanParts.join('')}"` : '';
      if (t.kind === 'image' && t.url) {
        return `<article class="editor-bento-tile is-image"${styleAttr}><img src="${escHtml(t.url)}" alt="${escHtml(t.title || '')}" />${t.title ? `<div class="editor-bento-caption">${escHtml(t.title)}</div>` : ''}</article>`;
      }
      const iconHtml = t.showIcon && t.icon ? `<div class="ng-db-tile-icon">${escHtml(t.icon)}</div>` : '';
      if (t.kind === 'image-text' && t.url) {
        return `<article class="editor-bento-tile is-image-text${colorCls}"${styleAttr}><div class="ng-db-imgtext"><div class="ng-db-imgtext-media"><img src="${escHtml(t.url)}" alt="${escHtml(t.title || '')}" /></div><div class="ng-db-body">${iconHtml}${t.title ? `<h3 class="ng-db-heading">${escHtml(t.title)}</h3>` : ''}${t.text ? `<p class="ng-db-desc">${escHtml(t.text).replace(/\n/g, '<br>')}</p>` : ''}</div></div></article>`;
      }
      return `<article class="editor-bento-tile is-text${colorCls}"${styleAttr}><div class="ng-db-body">${iconHtml}${t.title ? `<h3 class="ng-db-heading">${escHtml(t.title)}</h3>` : ''}${t.text ? `<p class="ng-db-desc">${escHtml(t.text).replace(/\n/g, '<br>')}</p>` : ''}</div></article>`;
    })
    .join('');
  return `<div class="editor-bento ng-bento-draggable-grid">${inner}</div>`;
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
