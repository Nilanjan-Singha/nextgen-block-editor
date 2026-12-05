import React, { useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';

const DEFAULT_IMG = 'https://placehold.co/480x260/f4f4f5/52525b?text=Click+or+Drop+Image';
const DEFAULT_GIF =
  'https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3YzUwcTR6cGl1MmUweGFrN2NmaWJkYTcweWRkMnRmOWczZDB4Nmd1bSZlcD12MV9naWZzX3RyZW5kaW5nJmN0PWc/Zl7u48zLVFgLpRwq6f/giphy.gif';
const DEFAULT_YT = 'https://www.youtube.com/embed/aqz-KE-bpKQ';

export function normalizeEmbedUrl(raw: string): string {
  let trimmed = raw.trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) trimmed = `https://${trimmed}`;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.startsWith('/shorts/')) {
        return `https://www.youtube.com/embed/${u.pathname.split('/')[2] || ''}`;
      }
      if (u.pathname.startsWith('/live/')) {
        return `https://www.youtube.com/embed/${u.pathname.split('/')[2] || ''}`;
      }
    }
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (host === 'vimeo.com') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
    if (host === 'codepen.io' && u.pathname.includes('/pen/')) {
      return trimmed.replace('/pen/', '/embed/');
    }
    if (host === 'open.spotify.com' && !u.pathname.startsWith('/embed/')) {
      return `https://open.spotify.com/embed${u.pathname}`;
    }
    if (host === 'loom.com' && u.pathname.includes('/share/')) {
      return trimmed.replace('/share/', '/embed/');
    }
    if (host === 'figma.com' && !u.pathname.startsWith('/embed')) {
      return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(trimmed)}`;
    }
  } catch {
    // keep trimmed URL as-is
  }
  return trimmed;
}

export function readFileAsDataUrl(file: File, cb: (url: string) => void) {
  // Use instant Blob object URLs for videos, audio, or large files (> 1MB) to avoid freezing the main thread with giant base64 strings
  if (file.type.startsWith('video/') || file.type.startsWith('audio/') || file.size > 1_000_000) {
    cb(URL.createObjectURL(file));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const res = String(reader.result || '');
    if (res) cb(res);
  };
  reader.readAsDataURL(file);
}

/* ── Reusable Compact URL / File Dialog ─────────────────────────── */
export const MediaUrlDialog: React.FC<{
  title: string;
  placeholder: string;
  initialUrl: string;
  accept?: string;
  onSave: (url: string) => void;
  onClose: () => void;
}> = ({ title, placeholder, initialUrl, accept = 'image/*', onSave, onClose }) => {
  const [val, setVal] = useState(initialUrl);

  const commit = () => {
    const clean = val.trim();
    if (clean) onSave(clean);
    onClose();
  };

  return (
    <div
      className="ng-media-dialog-backdrop"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ng-media-dialog"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ng-media-dialog-head">
          <strong>{title}</strong>
          <button type="button" className="ng-db-icon-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <form
          className="ng-media-dialog-form"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            commit();
          }}
        >
          <input
            type="text"
            autoFocus
            className="cdx-input"
            placeholder={placeholder}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape') onClose();
            }}
          />
          <div className="ng-media-dialog-actions">
            {accept && (
              <label className="excalidraw-btn" style={{ cursor: 'pointer' }}>
                Upload File
                <input
                  type="file"
                  accept={accept}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      readFileAsDataUrl(f, (u) => {
                        onSave(u);
                        onClose();
                      });
                    }
                  }}
                />
              </label>
            )}
            <button type="submit" className="ng-media-dialog-save">
              Apply
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ── 1. Direct-Preview Image & GIF Editor ───────────────────────── */
interface MediaBlockData extends Record<string, unknown> {
  url?: string;
  file?: { url?: string };
  caption?: string;
}

const createDirectSingleMediaEditor = (kind: 'image' | 'gif') => {
  const DirectSingleMedia: React.FC<{
    data: MediaBlockData;
    onChange: (next: MediaBlockData) => void;
  }> = ({ data, onChange }) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const url = data.file?.url || data.url || (kind === 'gif' ? DEFAULT_GIF : DEFAULT_IMG);

    const setUrl = (nextUrl: string) => {
      onChange({ ...data, url: nextUrl, file: { url: nextUrl } });
    };

    return (
      <figure
        className="ng-direct-media-wrap ng-direct-media-drop"
        ref={(el) => {
          if (!el) return;
          (el as HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void }).__ngMediaDrop = (
            f?: File,
            u?: string
          ) => {
            if (f && f.type.startsWith('image/')) readFileAsDataUrl(f, setUrl);
            else if (u && /^https?:\/\//i.test(u.trim())) setUrl(u.trim());
          };
        }}
      >
        <div
          className="ng-direct-media-stage"
          onClick={() => setDialogOpen(true)}
          title={`Click to set ${kind.toUpperCase()} URL or drop a file`}
        >
          <img src={url} alt={data.caption || kind} />
          <span className="ng-direct-media-hint">
            Click to set URL · Drop {kind === 'gif' ? 'GIF' : 'image'}
          </span>
        </div>

        <figcaption
          className="ng-direct-media-cap ng-db-editable"
          contentEditable
          suppressContentEditableWarning
          data-placeholder="Add caption..."
          onBlur={(e) => onChange({ ...data, caption: e.currentTarget.textContent || '' })}
        >
          {data.caption || ''}
        </figcaption>

        {dialogOpen && (
          <MediaUrlDialog
            title={kind === 'gif' ? 'Set GIF URL or Upload' : 'Set Image URL or Upload'}
            placeholder={kind === 'gif' ? 'https://media.giphy.com/...' : 'https://...'}
            initialUrl={data.url || data.file?.url || ''}
            accept={kind === 'gif' ? 'image/gif,image/*' : 'image/*'}
            onSave={setUrl}
            onClose={() => setDialogOpen(false)}
          />
        )}
      </figure>
    );
  };
  return DirectSingleMedia;
};

/* ── 2. Direct-Preview Embed Editor ─────────────────────────────── */
interface EmbedBlockData extends Record<string, unknown> {
  embed?: string;
  align?: string;
  size?: string;
  caption?: string;
}

const DirectEmbedEditor: React.FC<{
  data: EmbedBlockData;
  onChange: (next: EmbedBlockData) => void;
}> = ({ data, onChange }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [localEmbed, setLocalEmbed] = useState<string>(
    () => data.embed || (data.url as string | undefined) || (data.source as string | undefined) || DEFAULT_YT
  );

  React.useEffect(() => {
    const incoming = data.embed || (data.url as string | undefined) || (data.source as string | undefined);
    if (incoming && incoming !== localEmbed) {
      setLocalEmbed(incoming);
    }
  }, [data.embed, data.url, data.source]);

  const embedUrl = localEmbed || DEFAULT_YT;

  const setEmbed = (raw: string) => {
    const normalized = normalizeEmbedUrl(raw);
    if (!normalized) return;
    setLocalEmbed(normalized);
    onChange({
      ...data,
      embed: normalized,
      source: raw.trim(),
      url: normalized,
      align: data.align || 'center',
      size: data.size || 'medium',
    });
  };

  return (
    <div
      className="ng-direct-media-wrap ng-direct-media-drop"
      ref={(el) => {
        if (!el) return;
        (el as HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void }).__ngMediaDrop = (
          _f?: File,
          u?: string
        ) => {
          if (u && u.trim()) setEmbed(u.trim());
        };
      }}
    >
      <div className="ng-direct-embed-bar">
        <button
          type="button"
          className="ng-direct-media-pill"
          onClick={() => setDialogOpen(true)}
        >
          🔗 Change Embed URL
        </button>
      </div>
      <div className="editor-embed-wrap" data-align={data.align || 'center'} data-size={data.size || 'medium'}>
        <iframe key={embedUrl} src={embedUrl} title={data.caption || 'Embed'} loading="lazy" allowFullScreen />
      </div>
      {dialogOpen && (
        <MediaUrlDialog
          title="Set Embed URL (YouTube, Vimeo, Figma, etc.)"
          placeholder="https://youtube.com/watch?v=..."
          initialUrl={data.embed || ''}
          accept=""
          onSave={setEmbed}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </div>
  );
};

/* ── 3. Direct-Preview Masonry & Gallery Editor ─────────────────── */
interface MasonryItem {
  url: string;
  caption?: string;
}
interface MasonryBlockData extends Record<string, unknown> {
  columns?: number;
  items?: Array<string | MasonryItem>;
}

const createDirectGridMediaEditor = (kind: 'masonry' | 'gallery') => {
  const defaultItems: MasonryItem[] = [
    { url: 'https://placehold.co/360x420/f4f4f5/52525b?text=Photo+1', caption: '' },
    { url: 'https://placehold.co/360x280/e4e4e7/3f3f46?text=Photo+2', caption: '' },
    { url: 'https://placehold.co/360x360/f4f4f5/52525b?text=Photo+3', caption: '' },
  ];

  const DirectGridMedia: React.FC<{
    data: MasonryBlockData;
    onChange: (next: MasonryBlockData) => void;
  }> = ({ data, onChange }) => {
    const [editIdx, setEditIdx] = useState<number | null>(null);
    const [addingNew, setAddingNew] = useState(false);
    const items: MasonryItem[] =
      Array.isArray(data.items) && data.items.length > 0
        ? data.items.map((it) => (typeof it === 'string' ? { url: it, caption: '' } : it))
        : defaultItems;

    const saveItems = (next: MasonryItem[]) => {
      if (kind === 'gallery') {
        onChange({ ...data, items: next.map((i) => i.url) });
      } else {
        onChange({ ...data, columns: data.columns || 3, items: next });
      }
    };

    const updateAt = (idx: number, patch: Partial<MasonryItem>) => {
      saveItems(items.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
    };

    const addNew = (url: string) => {
      const clean = url.trim();
      if (!clean) return;
      saveItems([...items, { url: clean, caption: '' }]);
    };

    return (
      <div className="ng-direct-media-wrap">
        <div className={kind === 'masonry' ? `editor-masonry cols-${data.columns || 3}` : 'editor-gallery'}>
          {items.map((it, idx) => (
            <figure
              key={idx}
              className="ng-direct-grid-tile ng-direct-media-drop"
              ref={(el) => {
                if (!el) return;
                (el as HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void }).__ngMediaDrop = (
                  f?: File,
                  u?: string
                ) => {
                  if (f && f.type.startsWith('image/')) {
                    readFileAsDataUrl(f, (res) => updateAt(idx, { url: res }));
                  } else if (u && /^https?:\/\//i.test(u.trim())) {
                    updateAt(idx, { url: u.trim() });
                  }
                };
              }}
            >
              {items.length > 1 && (
                <button
                  type="button"
                  className="ng-direct-tile-del"
                  title="Remove image"
                  onClick={(e) => {
                    e.stopPropagation();
                    saveItems(items.filter((_, i) => i !== idx));
                  }}
                >
                  ×
                </button>
              )}
              <img
                src={it.url}
                alt={it.caption || ''}
                onClick={() => setEditIdx(idx)}
                title="Click to change URL or drop image"
              />
              {kind === 'masonry' && (
                <figcaption
                  className="ng-direct-media-cap ng-db-editable"
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Caption..."
                  onBlur={(e) => updateAt(idx, { caption: e.currentTarget.textContent || '' })}
                >
                  {it.caption || ''}
                </figcaption>
              )}
            </figure>
          ))}

          <div
            role="button"
            tabIndex={0}
            className="ng-direct-grid-add ng-direct-media-drop"
            onClick={() => setAddingNew(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setAddingNew(true);
              }
            }}
            title="Click to add image URL/upload, or drop an image here"
            ref={(el) => {
              if (!el) return;
              (el as HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void }).__ngMediaDrop = (
                f?: File,
                u?: string
              ) => {
                if (f && f.type.startsWith('image/')) {
                  readFileAsDataUrl(f, (res) => addNew(res));
                } else if (u && /^https?:\/\//i.test(u.trim())) {
                  addNew(u.trim());
                }
              };
            }}
          >
            <span className="ng-direct-bento-plus">+</span>
            <span className="ng-direct-grid-add-label">Add image</span>
          </div>
        </div>

        {editIdx !== null && items[editIdx] && (
          <MediaUrlDialog
            title="Replace Image URL or Upload"
            placeholder="https://..."
            initialUrl={items[editIdx].url}
            onSave={(u) => updateAt(editIdx, { url: u })}
            onClose={() => setEditIdx(null)}
          />
        )}

        {addingNew && (
          <MediaUrlDialog
            title="Add New Image URL or Upload"
            placeholder="https://..."
            initialUrl=""
            onSave={(u) => addNew(u)}
            onClose={() => setAddingNew(false)}
          />
        )}
      </div>
    );
  };
  return DirectGridMedia;
};

/* ── 4. Direct-Preview Video Editor ─────────────────────────────── */
interface VideoBlockData extends Record<string, unknown> {
  url?: string;
  poster?: string;
  caption?: string;
}

const DirectVideoEditor: React.FC<{
  data: VideoBlockData;
  onChange: (next: VideoBlockData) => void;
}> = ({ data, onChange }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const videoUrl =
    data.url || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

  const setUrl = (nextUrl: string) => onChange({ ...data, url: nextUrl });

  return (
    <figure
      className="ng-direct-media-wrap ng-direct-media-drop"
      ref={(el) => {
        if (!el) return;
        (el as HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void }).__ngMediaDrop = (
          f?: File,
          u?: string
        ) => {
          if (f && f.type.startsWith('video/')) readFileAsDataUrl(f, setUrl);
          else if (u && /^https?:\/\//i.test(u.trim())) setUrl(u.trim());
        };
      }}
    >
      <div className="ng-direct-embed-bar">
        <button
          type="button"
          className="ng-direct-media-pill"
          onClick={() => setDialogOpen(true)}
        >
          🎬 Change Video URL / Upload
        </button>
      </div>
      <video
        controls
        preload="metadata"
        className="editor-video-el"
        poster={data.poster || 'https://placehold.co/480x270/18181b/f4f4f5?text=Video+Preview'}
        src={videoUrl}
      />
      <figcaption
        className="ng-direct-media-cap ng-db-editable"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Add video caption..."
        onBlur={(e) => onChange({ ...data, caption: e.currentTarget.textContent || '' })}
      >
        {data.caption || ''}
      </figcaption>
      {dialogOpen && (
        <MediaUrlDialog
          title="Set Video URL or Upload"
          placeholder="https://.../video.mp4"
          initialUrl={data.url || ''}
          accept="video/*"
          onSave={setUrl}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </figure>
  );
};

let registered = false;

export function registerDirectMediaBlocks(): void {
  if (registered) return;
  registered = true;

  registerBlock<MediaBlockData>({
    type: 'image',
    label: 'Image',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    defaultData: { url: DEFAULT_IMG, file: { url: DEFAULT_IMG }, caption: '' },
    Editor: createDirectSingleMediaEditor('image'),
  });

  registerBlock<MediaBlockData>({
    type: 'gif',
    label: 'GIF',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 10v4M12 10v4M16 10h2"/></svg>',
    defaultData: { url: DEFAULT_GIF, caption: '' },
    Editor: createDirectSingleMediaEditor('gif'),
  });

  registerBlock<EmbedBlockData>({
    type: 'embed',
    label: 'Embed',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    defaultData: { embed: DEFAULT_YT, align: 'center', size: 'medium', caption: '' },
    Editor: DirectEmbedEditor,
  });

  registerBlock<MasonryBlockData>({
    type: 'masonry',
    label: 'Masonry Grid',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    defaultData: { columns: 3, items: [] },
    Editor: createDirectGridMediaEditor('masonry'),
  });

  registerBlock<MasonryBlockData>({
    type: 'gallery',
    label: 'Gallery',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>',
    defaultData: { items: [] },
    Editor: createDirectGridMediaEditor('gallery'),
  });

  registerBlock<VideoBlockData>({
    type: 'video',
    label: 'Video',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 15 12 10 15 10 9"/></svg>',
    defaultData: { url: '', caption: '' },
    Editor: DirectVideoEditor,
  });
}
