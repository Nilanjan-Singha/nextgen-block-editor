import React, { useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';
import { MediaUrlDialog, readFileAsDataUrl } from './DirectMediaEditors';
import { EMOJI_PRESETS } from '../blocks/richBlocks';
import { REACT_ICON_LIBRARY, findIconEntry, iconEntryToSvgString } from '../utils/iconLibrary';

type DropHost = HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void };

function bindMediaDrop(
  el: HTMLElement | null,
  acceptPrefix: 'image/' | 'audio/' | 'video/' | 'any',
  onUrl: (url: string, file?: File) => void
) {
  if (!el) return;
  (el as DropHost).__ngMediaDrop = (f?: File, u?: string) => {
    if (f && (acceptPrefix === 'any' || f.type.startsWith(acceptPrefix))) {
      readFileAsDataUrl(f, (res) => onUrl(res, f));
    } else if (u && u.trim()) {
      onUrl(u.trim());
    }
  };
}

const InlineText: React.FC<{
  value: string;
  placeholder?: string;
  className?: string;
  tag?: 'div' | 'span' | 'h3' | 'h4' | 'p' | 'strong' | 'small';
  onCommit: (next: string) => void;
}> = ({ value, placeholder, className = '', tag = 'div', onCommit }) => {
  const Tag = tag;
  const isMultiline = tag === 'p' || tag === 'div';
  const elRef = React.useRef<HTMLElement | null>(null);

  React.useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const current = isMultiline ? el.innerText : el.textContent;
    if (document.activeElement !== el && current !== value) {
      if (isMultiline) el.innerText = value;
      else el.textContent = value;
    }
  }, [value, isMultiline]);

  return (
    <Tag
      ref={elRef as any}
      className={`ng-db-editable ${className}`}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onInput={(e) => onCommit((isMultiline ? e.currentTarget.innerText : e.currentTarget.textContent) || '')}
      onBlur={(e) => onCommit((isMultiline ? e.currentTarget.innerText : e.currentTarget.textContent) || '')}
      onKeyDown={(e) => {
        if (!isMultiline && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
};

/* ── 1. Page Cover (Banner + Clickable Icon/Emoji Modal + Title + Subtitle) ── */
const DirectCoverEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlg, setDlg] = useState(false);
  const [iconModal, setIconModal] = useState(false);
  const [iconTab, setIconTab] = useState<'emoji' | 'icons'>('emoji');
  const [iconQuery, setIconQuery] = useState('');
  const coverUrl = data.coverUrl || '';
  const showIcon = data.showIcon !== false;
  const icon = data.icon ?? '✨';
  const iconId: string = data.iconId || '';
  const title = data.title ?? 'Page Title';
  const subtitle = data.subtitle ?? 'Add a short subtitle or summary for this page...';

  const matchedIconEntry = iconId ? findIconEntry(iconId) : undefined;
  const MatchedIconComp = matchedIconEntry?.Icon;
  const q = iconQuery.trim().toLowerCase();

  return (
    <div
      className="ng-dp-cover ng-direct-media-drop"
      ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, coverUrl: u }))}
    >
      <div
        className={`ng-dp-cover-img-wrap${coverUrl ? '' : ' ng-dp-cover-blank'}`}
        onClick={() => setDlg(true)}
        title="Click or drop cover image"
      >
        {coverUrl ? (
          <img src={coverUrl} alt="Page cover" />
        ) : (
          <div className="ng-dp-cover-blank-inner">Click or Drop Cover Banner</div>
        )}
        <span className="ng-direct-media-hint">Click to set cover · Drop image</span>
        <button
          type="button"
          className="ng-dp-pill ng-dp-cover-icon-toggle"
          onClick={(e) => {
            e.stopPropagation();
            onChange({ ...data, showIcon: !showIcon, icon: icon || '✨' });
          }}
        >
          {showIcon ? 'Hide icon' : '+ Add icon'}
        </button>
      </div>
      <div className="ng-dp-cover-meta">
        {showIcon && (
          <button
            type="button"
            className="ng-dp-cover-icon ng-dp-cover-icon-btn"
            title="Click to choose icon or emoji"
            onClick={(e) => {
              e.stopPropagation();
              setIconModal(true);
            }}
          >
            {MatchedIconComp ? <MatchedIconComp size={28} /> : icon || '✨'}
          </button>
        )}
        <div className="ng-dp-cover-headings">
          <InlineText
            tag="h3"
            className="ng-dp-cover-title"
            value={title}
            placeholder="Page title..."
            onCommit={(nextTitle) => onChange({ ...data, title: nextTitle })}
          />
          <InlineText
            tag="p"
            className="ng-dp-cover-subtitle"
            value={subtitle}
            placeholder="Add subtitle..."
            onCommit={(nextSub) => onChange({ ...data, subtitle: nextSub })}
          />
        </div>
      </div>

      {iconModal && (
        <div
          className="ng-media-dialog-backdrop"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) setIconModal(false);
          }}
        >
          <div className="ng-media-dialog ng-icon-chooser-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ng-media-dialog-head">
              <strong>Choose Cover Icon or Emoji</strong>
              <button type="button" className="ng-db-icon-btn" onClick={() => setIconModal(false)}>
                ×
              </button>
            </div>
            <div className="ng-dp-pills" style={{ marginBottom: 8 }}>
              <button
                type="button"
                className={`ng-dp-pill ${iconTab === 'emoji' ? 'is-active' : ''}`}
                onClick={() => setIconTab('emoji')}
              >
                Emojis
              </button>
              <button
                type="button"
                className={`ng-dp-pill ${iconTab === 'icons' ? 'is-active' : ''}`}
                onClick={() => setIconTab('icons')}
              >
                Icons
              </button>
            </div>
            <input
              type="search"
              autoFocus
              className="cdx-input"
              placeholder={iconTab === 'emoji' ? 'Search emoji...' : 'Search react-icons...'}
              value={iconQuery}
              onChange={(e) => setIconQuery(e.target.value)}
              style={{ marginBottom: 8 }}
            />
            {iconTab === 'emoji' ? (
              <div className="editor-emoji-grid" style={{ maxHeight: 220, overflowY: 'auto' }}>
                {EMOJI_PRESETS.filter((p) => !q || p.name.includes(q) || p.em.includes(q)).map((p) => (
                  <button
                    key={p.em}
                    type="button"
                    className="editor-emoji-btn"
                    title={p.name}
                    onClick={() => {
                      onChange({ ...data, icon: p.em, iconId: '', showIcon: true });
                      setIconModal(false);
                    }}
                  >
                    {p.em}
                  </button>
                ))}
              </div>
            ) : (
              <div className="ng-icons-library-grid" style={{ maxHeight: 220, overflowY: 'auto' }}>
                {REACT_ICON_LIBRARY.filter(
                  (it) => !q || it.id.includes(q) || it.label.toLowerCase().includes(q) || it.tags.some((t) => t.includes(q))
                ).map((entry) => {
                  const Ic = entry.Icon;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      className="ng-icons-library-item"
                      onClick={() => {
                        onChange({ ...data, iconId: entry.id, icon: '', showIcon: true });
                        setIconModal(false);
                      }}
                    >
                      <Ic size={20} />
                      <span>{entry.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {dlg && (
        <MediaUrlDialog
          title="Set Cover Image URL or Upload"
          placeholder="https://..."
          initialUrl={coverUrl}
          onSave={(nextUrl) => onChange({ ...data, coverUrl: nextUrl })}
          onClose={() => setDlg(false)}
        />
      )}
    </div>
  );
};

/* ── 2. Device Frame (iPhone | Android | Browser | PC) ──────────── */
const DirectFrameEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlg, setDlg] = useState(false);
  const device = data.device || 'iphone';
  const src = data.src || 'https://placehold.co/480x320/f4f4f5/52525b?text=Click+or+Drop+Screen';
  const devices = [
    { id: 'iphone', label: 'iPhone' },
    { id: 'samsung', label: 'Android' },
    { id: 'browser', label: 'Browser' },
    { id: 'laptop', label: 'PC' },
  ];
  return (
    <div
      className="ng-dp-card ng-direct-media-drop"
      ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, src: u, contentType: 'image' }))}
    >
      <div className="ng-dp-topbar">
        <div className="ng-dp-pills">
          {devices.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`ng-dp-pill ${device === d.id ? 'is-active' : ''}`}
              onClick={() => onChange({ ...data, device: d.id })}
            >
              {d.label}
            </button>
          ))}
        </div>
        <button type="button" className="ng-direct-media-pill" onClick={() => setDlg(true)}>
          Set Screen URL
        </button>
      </div>
      <figure className="editor-frame-block" data-device={device}>
        <div className={`editor-frame-shell is-${device}`}>
          {device === 'browser' && (
            <div className="ng-dp-browser-chrome">
              <span />
              <span />
              <span />
              <InlineText
                tag="small"
                value={data.address || 'https://app.example.com'}
                placeholder="https://..."
                onCommit={(address) => onChange({ ...data, address })}
              />
            </div>
          )}
          <div className="ng-direct-media-stage" onClick={() => setDlg(true)}>
            <img src={src} alt={data.caption || 'Frame screen'} />
            <span className="ng-direct-media-hint">Click to set URL · Drop image</span>
          </div>
        </div>
        <InlineText
          tag="p"
          className="ng-direct-media-cap"
          value={data.caption || ''}
          placeholder="Add frame caption..."
          onCommit={(caption) => onChange({ ...data, caption })}
        />
      </figure>
      {dlg && (
        <MediaUrlDialog
          title="Set Device Screen Image URL or Upload"
          placeholder="https://..."
          initialUrl={data.src || ''}
          onSave={(u) => onChange({ ...data, src: u, contentType: 'image' })}
          onClose={() => setDlg(false)}
        />
      )}
    </div>
  );
};

/* ── 3. Carousel ────────────────────────────────────────────────── */
const DirectCarouselEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const items: Array<{ url: string; caption?: string }> =
    Array.isArray(data.items) && data.items.length
      ? data.items
      : [
          { url: 'https://placehold.co/640x320/f4f4f5/52525b?text=Slide+1', caption: 'Slide 1' },
          { url: 'https://placehold.co/640x320/e4e4e7/3f3f46?text=Slide+2', caption: 'Slide 2' },
        ];
  const [idx, setIdx] = useState(0);
  const [dlgMode, setDlgMode] = useState<'edit' | 'add' | null>(null);
  const safeIdx = Math.min(idx, items.length - 1);
  const active = items[safeIdx];

  const updateSlide = (patch: Partial<{ url: string; caption?: string }>) =>
    onChange({ ...data, items: items.map((it, i) => (i === safeIdx ? { ...it, ...patch } : it)) });

  return (
    <div
      className="ng-dp-card ng-direct-media-drop"
      ref={(el) => bindMediaDrop(el, 'image/', (u) => updateSlide({ url: u }))}
    >
      <div className="ng-dp-carousel-stage">
        <button
          type="button"
          className="ng-dp-nav-btn is-left"
          onClick={() => setIdx((safeIdx - 1 + items.length) % items.length)}
        >
          ‹
        </button>
        <div className="ng-direct-media-stage" onClick={() => setDlgMode('edit')}>
          <img src={active.url} alt={active.caption || ''} />
          <span className="ng-direct-media-hint">Click to replace · Drop image</span>
        </div>
        <button
          type="button"
          className="ng-dp-nav-btn is-right"
          onClick={() => setIdx((safeIdx + 1) % items.length)}
        >
          ›
        </button>
      </div>
      <div className="ng-dp-carousel-foot">
        <InlineText
          tag="span"
          className="ng-direct-media-cap"
          value={active.caption || ''}
          placeholder="Slide caption..."
          onCommit={(caption) => updateSlide({ caption })}
        />
        <div className="ng-dp-pills">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`ng-dp-dot ${i === safeIdx ? 'is-active' : ''}`}
              onClick={() => setIdx(i)}
            />
          ))}
          <button type="button" className="ng-dp-pill is-dashed" onClick={() => setDlgMode('add')}>
            + Slide
          </button>
          {items.length > 1 && (
            <button
              type="button"
              className="ng-dp-pill"
              onClick={() => {
                onChange({ ...data, items: items.filter((_, i) => i !== safeIdx) });
                setIdx(Math.max(0, safeIdx - 1));
              }}
            >
              ×
            </button>
          )}
        </div>
      </div>
      {dlgMode && (
        <MediaUrlDialog
          title={dlgMode === 'add' ? 'Add Slide Image URL or Upload' : 'Replace Slide Image'}
          placeholder="https://..."
          initialUrl={dlgMode === 'edit' ? active.url : ''}
          onSave={(u) => {
            if (dlgMode === 'add') {
              onChange({ ...data, items: [...items, { url: u, caption: `Slide ${items.length + 1}` }] });
              setIdx(items.length);
            } else {
              updateSlide({ url: u });
            }
          }}
          onClose={() => setDlgMode(null)}
        />
      )}
    </div>
  );
};

/* ── 4 & 5. Compare & Before/After Media ────────────────────────── */
const DirectCompareEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [pos, setPos] = useState(50);
  const [dlg, setDlg] = useState<'before' | 'after' | null>(null);
  const beforeUrl = data.beforeUrl || 'https://placehold.co/640x340/e4e4e7/3f3f46?text=Before';
  const afterUrl = data.afterUrl || 'https://placehold.co/640x340/18181b/f4f4f5?text=After';
  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar">
        <button type="button" className="ng-direct-media-pill" onClick={() => setDlg('before')}>
          Set Before Image
        </button>
        <input
          type="range"
          min={5}
          max={95}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          style={{ width: 120 }}
        />
        <button type="button" className="ng-direct-media-pill" onClick={() => setDlg('after')}>
          Set After Image
        </button>
      </div>
      <div className="ng-dp-compare-stage">
        <img
          src={afterUrl}
          alt="After"
          className="ng-dp-compare-img ng-direct-media-drop"
          ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, afterUrl: u }))}
          onClick={() => setDlg('after')}
        />
        <div
          className="ng-dp-compare-overlay ng-direct-media-drop"
          style={{ width: `${pos}%` }}
          ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, beforeUrl: u }))}
          onClick={() => setDlg('before')}
        >
          <img src={beforeUrl} alt="Before" />
        </div>
        <div className="ng-dp-compare-divider" style={{ left: `${pos}%` }} />
        <InlineText
          tag="span"
          className="ng-dp-compare-badge is-left"
          value={data.beforeLabel || 'Before'}
          onCommit={(beforeLabel) => onChange({ ...data, beforeLabel })}
        />
        <InlineText
          tag="span"
          className="ng-dp-compare-badge is-right"
          value={data.afterLabel || 'After'}
          onCommit={(afterLabel) => onChange({ ...data, afterLabel })}
        />
      </div>
      {dlg && (
        <MediaUrlDialog
          title={dlg === 'before' ? 'Set Before Image URL or Upload' : 'Set After Image URL or Upload'}
          placeholder="https://..."
          initialUrl={dlg === 'before' ? data.beforeUrl || '' : data.afterUrl || ''}
          onSave={(u) => onChange({ ...data, [dlg === 'before' ? 'beforeUrl' : 'afterUrl']: u })}
          onClose={() => setDlg(null)}
        />
      )}
    </div>
  );
};

/* ── 6. Audio Player ────────────────────────────────────────────── */
const SAMPLE_AUDIO_URL = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

function toSpotifyEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.replace(/^www\./, '') === 'open.spotify.com') {
      return u.pathname.startsWith('/embed/') ? url : `https://open.spotify.com/embed${u.pathname}`;
    }
  } catch {
    // ignore
  }
  return null;
}

const DirectAudioEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlg, setDlg] = useState<'audio' | 'cover' | null>(null);
  const url = data.url || SAMPLE_AUDIO_URL;
  const spotifyUrl = toSpotifyEmbed(url);

  return (
    <div
      className="ng-dp-audio ng-direct-media-drop"
      ref={(el) =>
        bindMediaDrop(el, 'any', (u, f) => {
          if (f?.type.startsWith('image/')) onChange({ ...data, url, coverUrl: u });
          else onChange({ ...data, url: u });
        })
      }
    >
      <div className="ng-dp-audio-art" onClick={() => setDlg('cover')} title="Click to set cover art">
        {data.coverUrl ? <img src={data.coverUrl} alt="" /> : <span>🎵</span>}
      </div>
      <div className="ng-dp-audio-body">
        <div className="ng-dp-topbar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <InlineText
              tag="strong"
              value={data.title ?? 'Midnight Drift'}
              placeholder="Track title..."
              onCommit={(title) => onChange({ ...data, url, title })}
            />
            <InlineText
              tag="small"
              className="ng-dp-muted"
              value={data.artist ?? 'Synthwave Collective'}
              placeholder="Artist..."
              onCommit={(artist) => onChange({ ...data, url, artist })}
            />
          </div>
          <button type="button" className="ng-direct-media-pill" onClick={() => setDlg('audio')}>
            Set Audio / Spotify URL
          </button>
        </div>
        {spotifyUrl ? (
          <iframe
            key={spotifyUrl}
            src={spotifyUrl}
            width="100%"
            height="80"
            style={{ border: 0, borderRadius: 10 }}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        ) : (
          <audio key={url} controls src={url} style={{ width: '100%' }} />
        )}
      </div>
      {dlg && (
        <MediaUrlDialog
          title={dlg === 'cover' ? 'Set Cover Art URL or Upload' : 'Set Audio or Spotify URL / Upload'}
          placeholder={dlg === 'cover' ? 'https://...' : 'https://.../track.mp3 or open.spotify.com/...'}
          initialUrl={dlg === 'cover' ? data.coverUrl || '' : data.url || ''}
          accept={dlg === 'cover' ? 'image/*' : 'audio/*'}
          onSave={(u) => onChange({ ...data, [dlg === 'cover' ? 'coverUrl' : 'url']: u })}
          onClose={() => setDlg(null)}
        />
      )}
    </div>
  );
};

/* ── 7. Music Carousel ──────────────────────────────────────────── */
const DEFAULT_MUSIC_TRACKS = [
  {
    title: 'Midnight Drift',
    artist: 'Synthwave Collective',
    coverUrl: 'https://placehold.co/240x240/18181b/f4f4f5?text=Album+1',
    url: SAMPLE_AUDIO_URL,
  },
  {
    title: 'Solar Echoes',
    artist: 'Luna Waves',
    coverUrl: 'https://placehold.co/240x240/27272a/e4e4e7?text=Album+2',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
];

const DirectMusicCarouselEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const tracks: Array<{ title: string; artist: string; coverUrl: string; url: string }> =
    Array.isArray(data.tracks) && data.tracks.length ? data.tracks : DEFAULT_MUSIC_TRACKS;
  const [dlg, setDlg] = useState<{ idx: number; field: 'coverUrl' | 'url' } | null>(null);
  const updateTrack = (idx: number, patch: Record<string, string>) =>
    onChange({
      ...data,
      heading: data.heading ?? 'Featured Playlist',
      tracks: tracks.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    });

  return (
    <div className="ng-dp-card">
      <InlineText
        tag="h4"
        className="ng-dp-heading"
        value={data.heading ?? 'Featured Playlist'}
        placeholder="Playlist heading..."
        onCommit={(heading) => onChange({ ...data, heading, tracks })}
      />
      <div className="ng-dp-grid-auto">
        {tracks.map((tr, i) => (
          <div
            key={i}
            className="ng-dp-tile ng-direct-media-drop"
            ref={(el) => bindMediaDrop(el, 'image/', (u) => updateTrack(i, { coverUrl: u }))}
          >
            {tracks.length > 1 && (
              <button
                type="button"
                className="ng-direct-tile-del"
                onClick={() => onChange({ ...data, tracks: tracks.filter((_, k) => k !== i) })}
              >
                ×
              </button>
            )}
            <img
              src={tr.coverUrl || 'https://placehold.co/240x240/f4f4f5/52525b?text=Cover'}
              alt={tr.title}
              className="ng-dp-square-img"
              onClick={() => setDlg({ idx: i, field: 'coverUrl' })}
              title="Click to change cover art"
            />
            <InlineText
              tag="strong"
              value={tr.title}
              placeholder="Track..."
              onCommit={(title) => updateTrack(i, { title })}
            />
            <InlineText
              tag="small"
              className="ng-dp-muted"
              value={tr.artist}
              placeholder="Artist..."
              onCommit={(artist) => updateTrack(i, { artist })}
            />
            {tr.url && (
              <audio
                key={tr.url}
                controls
                src={tr.url}
                style={{ width: '100%', height: 32, marginTop: 4 }}
              />
            )}
            <button
              type="button"
              className="ng-dp-pill"
              style={{ marginTop: 6 }}
              onClick={() => setDlg({ idx: i, field: 'url' })}
            >
              {tr.url ? '🎵 Change Audio URL' : '+ Audio URL'}
            </button>
          </div>
        ))}
        <div
          role="button"
          tabIndex={0}
          className="ng-direct-grid-add"
          onClick={() =>
            onChange({
              ...data,
              tracks: [
                ...tracks,
                {
                  title: 'New Track',
                  artist: 'Artist',
                  coverUrl: 'https://placehold.co/240x240/f4f4f5/52525b?text=New',
                  url: SAMPLE_AUDIO_URL,
                },
              ],
            })
          }
        >
          <span className="ng-direct-bento-plus">+</span>
          <span className="ng-direct-grid-add-label">Add track</span>
        </div>
      </div>
      {dlg && (
        <MediaUrlDialog
          title={dlg.field === 'coverUrl' ? 'Set Cover Art URL or Upload' : 'Set Audio URL or Upload'}
          placeholder="https://..."
          initialUrl={tracks[dlg.idx]?.[dlg.field] || ''}
          accept={dlg.field === 'coverUrl' ? 'image/*' : 'audio/*'}
          onSave={(u) => updateTrack(dlg.idx, { [dlg.field]: u })}
          onClose={() => setDlg(null)}
        />
      )}
    </div>
  );
};

/* ── 8 & 9. Upload & Attaches ───────────────────────────────────── */
const createDirectFileEditor = (kind: 'upload' | 'attaches') => {
  const DirectFileEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
    data,
    onChange,
  }) => {
    const [dlg, setDlg] = useState(false);
    const name = data.name || data.title || 'document.pdf';
    const url = data.url || data.dataUrl || '';
    return (
      <div
        className="ng-dp-file-card ng-direct-media-drop"
        ref={(el) =>
          bindMediaDrop(el, 'any', (u, f) =>
            onChange({
              ...data,
              url: u,
              dataUrl: u,
              name: f?.name || data.name || 'uploaded-file',
              mime: f?.type || data.mime || '',
            })
          )
        }
      >
        <div className="ng-dp-file-icon">📎</div>
        <div style={{ flex: 1 }}>
          <InlineText
            tag="strong"
            value={name}
            placeholder="File name..."
            onCommit={(next) => onChange({ ...data, name: next, title: next })}
          />
          <div className="ng-dp-muted" style={{ fontSize: 12 }}>
            {url ? 'File attached · Drop new file to replace' : 'Drop any file here or click to upload/link'}
          </div>
        </div>
        <button type="button" className="ng-direct-media-pill" onClick={() => setDlg(true)}>
          {kind === 'upload' ? 'Upload / URL' : 'Attach File'}
        </button>
        {dlg && (
          <MediaUrlDialog
            title="Set File URL or Upload"
            placeholder="https://.../file.pdf"
            initialUrl={url}
            accept="*/*"
            onSave={(u) => onChange({ ...data, url: u, dataUrl: u })}
            onClose={() => setDlg(false)}
          />
        )}
      </div>
    );
  };
  return DirectFileEditor;
};

/* ── 10. Bookmark ───────────────────────────────────────────────── */
const DirectBookmarkEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlg, setDlg] = useState<'url' | 'image' | null>(null);
  return (
    <div
      className="ng-dp-bookmark ng-direct-media-drop"
      ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, image: u }))}
    >
      <div className="ng-dp-bookmark-body">
        <InlineText
          tag="strong"
          value={data.title || 'Bookmark Title'}
          placeholder="Link title..."
          onCommit={(title) => onChange({ ...data, title })}
        />
        <InlineText
          tag="p"
          className="ng-dp-muted"
          value={data.description || 'Short summary of the linked resource.'}
          placeholder="Description..."
          onCommit={(description) => onChange({ ...data, description })}
        />
        <button type="button" className="ng-dp-pill" onClick={() => setDlg('url')}>
          🔗 {data.url || 'Set bookmark URL'}
        </button>
      </div>
      <div className="ng-dp-bookmark-thumb" onClick={() => setDlg('image')} title="Click or drop thumbnail">
        <img src={data.image || 'https://placehold.co/220x140/f4f4f5/52525b?text=Preview'} alt="" />
      </div>
      {dlg && (
        <MediaUrlDialog
          title={dlg === 'url' ? 'Set Bookmark URL' : 'Set Thumbnail Image'}
          placeholder="https://..."
          initialUrl={dlg === 'url' ? data.url || '' : data.image || ''}
          accept={dlg === 'image' ? 'image/*' : ''}
          onSave={(u) => onChange({ ...data, [dlg]: u })}
          onClose={() => setDlg(null)}
        />
      )}
    </div>
  );
};

/* ── 11. Social Post (X, LinkedIn, Instagram cards with image preview & toHtml) ── */
const DEFAULT_SOCIAL = {
  platform: 'x',
  author: 'Dillion',
  handle: '@dillionverma',
  headline: 'Product Designer & Engineer',
  timestamp: '1min',
  avatarUrl: 'https://placehold.co/96x96/18181b/f4f4f5?text=D',
  text: 'Companies spend $30,000+ and several weeks to build beautiful landing pages like @linear and @reflectnotes ✨ I built @reactjs + @tailwindcss components for you to do the same in hours. #buildinpublic',
  mediaUrl: 'https://placehold.co/800x420/09090b/f4f4f5?text=Click+or+Drop+Post+Media',
  likes: '277',
  comments: '18',
  reposts: '11',
};

function renderSocialRichText(text: string): React.ReactNode {
  return text.split(/([@#][A-Za-z0-9_]+)/g).map((part, i) =>
    /^[@#]/.test(part) ? (
      <span key={i} className="ng-dp-social-token">
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

function escapeSocialHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function richSocialTextHtml(text: string): string {
  return escapeSocialHtml(text)
    .replace(/\n/g, '<br>')
    .replace(/([@#][A-Za-z0-9_]+)/g, '<span class="ng-dp-social-token">$1</span>');
}

function renderSocialBlockHtml(d: Record<string, any>): string {
  const platform = d.platform || 'x';
  const author = escapeSocialHtml(String(d.author ?? DEFAULT_SOCIAL.author));
  const handle = escapeSocialHtml(String(d.handle ?? DEFAULT_SOCIAL.handle));
  const headline = escapeSocialHtml(String(d.headline ?? DEFAULT_SOCIAL.headline));
  const timestamp = escapeSocialHtml(String(d.timestamp ?? (platform === 'instagram' ? '5 DAYS AGO' : '1min')));
  const avatarUrl = String(d.avatarUrl ?? '');
  const mediaUrl = String(d.mediaUrl ?? '');
  const text = String(d.text ?? DEFAULT_SOCIAL.text);
  const likes = escapeSocialHtml(String(d.likes ?? (platform === 'instagram' ? '9,311' : '277')));
  const comments = escapeSocialHtml(String(d.comments ?? (platform === 'instagram' ? '987' : '18')));
  const reposts = escapeSocialHtml(String(d.reposts ?? '11'));

  const avatarHtml = avatarUrl
    ? `<img src="${escapeSocialHtml(avatarUrl)}" alt="${author}" />`
    : `<span>${author.slice(0, 1).toUpperCase()}</span>`;

  if (platform === 'linkedin') {
    return (
      `<div class="ng-dp-social-card ng-dp-social-linkedin">` +
      `<div class="ng-li-head">` +
      `<div class="ng-dp-social-avatar ng-li-avatar">${avatarHtml}</div>` +
      `<div class="ng-li-meta"><div class="ng-li-name-row"><strong>${author}</strong><span class="ng-dp-muted">· 3rd+</span></div><div class="ng-li-sub">${headline}</div><div class="ng-li-time">${timestamp} · 🌐</div></div>` +
      `<div class="ng-li-follow">+ Follow</div>` +
      `</div>` +
      `<div class="ng-dp-social-body"><p class="ng-dp-social-copy">${richSocialTextHtml(text)}</p></div>` +
      (mediaUrl ? `<div class="ng-dp-social-media ng-li-media"><img src="${escapeSocialHtml(mediaUrl)}" alt="LinkedIn post media" /></div>` : '') +
      `<div class="ng-li-stats"><span>👍💡❤️ ${likes}</span><span>${comments} comments · ${reposts} reposts</span></div>` +
      `<div class="ng-li-actions"><span>👍 Like</span><span>💬 Comment</span><span>🔁 Repost</span><span>➤ Send</span></div>` +
      `</div>`
    );
  }

  if (platform === 'instagram') {
    return (
      `<div class="ng-dp-social-card ng-dp-social-ig">` +
      `<div class="ng-ig-head"><div class="ng-dp-social-avatar ng-ig-avatar">${avatarHtml}</div><strong>${author}</strong><span class="ng-ig-more">•••</span></div>` +
      (mediaUrl ? `<div class="ng-ig-media"><img src="${escapeSocialHtml(mediaUrl)}" alt="Instagram post media" /></div>` : '') +
      `<div class="ng-ig-actions"><div class="ng-ig-left"><span>❤️</span><span>💬</span><span>➤</span></div><div class="ng-ig-dots"><i></i><i class="is-on"></i><i></i></div><span>🔖</span></div>` +
      `<div class="ng-ig-body"><div class="ng-ig-likes">${likes} likes</div><p class="ng-ig-cap"><strong>${author}</strong> ${richSocialTextHtml(text)}</p><div class="ng-ig-comments">View all ${comments} comments</div><div class="ng-ig-time">${timestamp}</div></div>` +
      `</div>`
    );
  }

  return (
    `<div class="ng-dp-social-card">` +
    `<div class="ng-dp-social-top"><div class="ng-dp-social-avatar">${avatarHtml}</div><div class="ng-dp-social-identity"><div class="ng-dp-social-name-row"><strong>${author}</strong></div><small class="ng-dp-muted">${handle}</small></div></div>` +
    `<div class="ng-dp-social-body"><p class="ng-dp-social-copy">${richSocialTextHtml(text)}</p></div>` +
    (mediaUrl ? `<div class="ng-dp-social-media"><img src="${escapeSocialHtml(mediaUrl)}" alt="Post attachment" /></div>` : '') +
    `</div>`
  );
}

const DirectSocialEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [editing, setEditing] = useState(false);
  const [dlg, setDlg] = useState<'avatarUrl' | 'mediaUrl' | null>(null);
  const platform: 'x' | 'linkedin' | 'instagram' =
    data.platform === 'linkedin' || data.platform === 'instagram' ? data.platform : 'x';
  const author = data.author ?? DEFAULT_SOCIAL.author;
  const handle = data.handle ?? DEFAULT_SOCIAL.handle;
  const headline = data.headline ?? DEFAULT_SOCIAL.headline;
  const timestamp = data.timestamp ?? (platform === 'instagram' ? '5 DAYS AGO' : '1min');
  const avatarUrl = data.avatarUrl ?? DEFAULT_SOCIAL.avatarUrl;
  const text = data.text ?? DEFAULT_SOCIAL.text;
  const mediaUrl = data.mediaUrl ?? DEFAULT_SOCIAL.mediaUrl;
  const likes = data.likes ?? (platform === 'instagram' ? '9,311' : '277');
  const comments = data.comments ?? (platform === 'instagram' ? '987' : '18');
  const reposts = data.reposts ?? '11';

  const platformBar = (
    <div className="ng-dp-social-switcher">
      <div className="ng-dp-pills">
        {([
          { id: 'x', label: '𝕏 Post' },
          { id: 'linkedin', label: 'LinkedIn' },
          { id: 'instagram', label: 'Instagram' },
        ] as const).map((p) => (
          <button
            key={p.id}
            type="button"
            className={`ng-dp-pill ${platform === p.id ? 'is-active' : ''}`}
            onClick={() => onChange({ ...data, platform: p.id })}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="ng-dp-pills">
        <button type="button" className="ng-dp-pill" onClick={() => setDlg('mediaUrl')}>
          🖼 {mediaUrl ? 'Change Image' : 'Add Image'}
        </button>
        <button
          type="button"
          className={`ng-dp-edit-toggle ${editing ? 'is-editing' : ''}`}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
    </div>
  );

  const mediaDialog = dlg && (
    <MediaUrlDialog
      title={dlg === 'avatarUrl' ? 'Set Avatar Image URL or Upload' : 'Set Post Image URL or Upload'}
      placeholder="https://..."
      initialUrl={dlg === 'avatarUrl' ? avatarUrl : mediaUrl}
      onSave={(u) => onChange({ ...data, [dlg]: u })}
      onClose={() => setDlg(null)}
    />
  );

  if (platform === 'linkedin') {
    return (
      <div className="ng-dp-social-wrap">
        {platformBar}
        <div className="ng-dp-social-card ng-dp-social-linkedin">
          <div className="ng-li-head">
            <div
              className="ng-dp-social-avatar ng-li-avatar ng-direct-media-drop"
              onClick={() => setDlg('avatarUrl')}
              title="Click or drop avatar"
              ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, avatarUrl: u }))}
            >
              {avatarUrl ? <img src={avatarUrl} alt={author} /> : <span>{(author || 'A')[0]?.toUpperCase()}</span>}
            </div>
            <div className="ng-li-meta">
              <div className="ng-li-name-row">
                {editing ? (
                  <InlineText tag="strong" value={author} placeholder="Name..." onCommit={(v) => onChange({ ...data, author: v })} />
                ) : (
                  <strong>{author}</strong>
                )}
                <span className="ng-dp-muted">· 3rd+</span>
              </div>
              {editing ? (
                <InlineText tag="small" className="ng-li-sub" value={headline} placeholder="Headline..." onCommit={(v) => onChange({ ...data, headline: v })} />
              ) : (
                <div className="ng-li-sub">{headline}</div>
              )}
              <div className="ng-li-time">{timestamp} · 🌐</div>
            </div>
            <div className="ng-li-head-right">
              <span className="ng-li-follow">+ Follow</span>
              <span className="ng-dp-muted">•••</span>
            </div>
          </div>

          <div className="ng-dp-social-body" onClick={() => !editing && setEditing(true)}>
            {editing ? (
              <InlineText tag="p" value={text} placeholder="Write LinkedIn post..." onCommit={(v) => onChange({ ...data, text: v })} />
            ) : (
              <p className="ng-dp-social-copy">{renderSocialRichText(text)}</p>
            )}
          </div>

          <div
            className="ng-dp-social-media ng-li-media ng-direct-media-drop"
            onClick={() => setDlg('mediaUrl')}
            title="Click or drop image"
            ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, mediaUrl: u }))}
          >
            {mediaUrl ? (
              <img src={mediaUrl} alt="LinkedIn post attachment" />
            ) : (
              <div className="ng-social-media-empty">Click or drop image</div>
            )}
          </div>

          <div className="ng-li-stats">
            <span>👍💡❤️ {likes}</span>
            <span>{comments} comments · {reposts} reposts</span>
          </div>
          <div className="ng-li-actions">
            <span>👍 Like</span>
            <span>💬 Comment</span>
            <span>🔁 Repost</span>
            <span>➤ Send</span>
          </div>
        </div>
        {mediaDialog}
      </div>
    );
  }

  if (platform === 'instagram') {
    return (
      <div className="ng-dp-social-wrap">
        {platformBar}
        <div className="ng-dp-social-card ng-dp-social-ig">
          <div className="ng-ig-head">
            <div
              className="ng-dp-social-avatar ng-ig-avatar ng-direct-media-drop"
              onClick={() => setDlg('avatarUrl')}
              title="Click or drop avatar"
              ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, avatarUrl: u }))}
            >
              {avatarUrl ? <img src={avatarUrl} alt={author} /> : <span>{(author || 'U')[0]?.toUpperCase()}</span>}
            </div>
            {editing ? (
              <InlineText tag="strong" value={author} placeholder="User Name..." onCommit={(v) => onChange({ ...data, author: v })} />
            ) : (
              <strong>{author}</strong>
            )}
            <span className="ng-ig-more">•••</span>
          </div>

          <div
            className="ng-ig-media ng-direct-media-drop"
            onClick={() => setDlg('mediaUrl')}
            title="Click or drop photo"
            ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, mediaUrl: u }))}
          >
            {mediaUrl ? (
              <img src={mediaUrl} alt="Instagram post media" />
            ) : (
              <div className="ng-social-media-empty">Click or drop image</div>
            )}
          </div>

          <div className="ng-ig-actions">
            <div className="ng-ig-left">
              <span>❤️</span>
              <span>💬</span>
              <span>➤</span>
            </div>
            <div className="ng-ig-dots">
              <i /><i className="is-on" /><i />
            </div>
            <span>🔖</span>
          </div>

          <div className="ng-ig-body" onClick={() => !editing && setEditing(true)}>
            <div className="ng-ig-likes">{likes} likes</div>
            {editing ? (
              <InlineText tag="p" value={text} placeholder="Write Instagram caption..." onCommit={(v) => onChange({ ...data, text: v })} />
            ) : (
              <p className="ng-ig-cap">
                <strong>{author}</strong> {renderSocialRichText(text)}
              </p>
            )}
            <div className="ng-ig-comments">View all {comments} comments</div>
            <div className="ng-ig-time">{timestamp}</div>
          </div>
        </div>
        {mediaDialog}
      </div>
    );
  }

  return (
    <div className="ng-dp-social-wrap">
      {platformBar}
      <div className="ng-dp-social-card">
        <div className="ng-dp-social-top">
          <div
            className="ng-dp-social-avatar ng-direct-media-drop"
            onClick={() => setDlg('avatarUrl')}
            title="Click or drop avatar image"
            ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, avatarUrl: u }))}
          >
            {avatarUrl ? <img src={avatarUrl} alt={author} /> : <span>{(author || 'A')[0]?.toUpperCase()}</span>}
          </div>
          <div className="ng-dp-social-identity">
            <div className="ng-dp-social-name-row">
              {editing ? (
                <InlineText tag="strong" value={author} placeholder="Name..." onCommit={(v) => onChange({ ...data, author: v })} />
              ) : (
                <strong>{author}</strong>
              )}
              <svg className="ng-dp-verified" width="16" height="16" viewBox="0 0 24 24" fill="#1d9bf0" aria-label="Verified">
                <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z" />
              </svg>
            </div>
            {editing ? (
              <InlineText tag="small" className="ng-dp-muted" value={handle} placeholder="@handle..." onCommit={(v) => onChange({ ...data, handle: v })} />
            ) : (
              <small className="ng-dp-muted">{handle}</small>
            )}
          </div>
          <span className="ng-dp-social-bird" aria-hidden="true" style={{ fontWeight: 800, fontSize: 16 }}>𝕏</span>
        </div>

        <div className="ng-dp-social-body" onClick={() => !editing && setEditing(true)}>
          {editing ? (
            <InlineText tag="p" value={text} placeholder="Write your X post..." onCommit={(v) => onChange({ ...data, text: v })} />
          ) : (
            <p className="ng-dp-social-copy">{renderSocialRichText(text)}</p>
          )}
        </div>

        {mediaUrl ? (
          <div
            className="ng-dp-social-media ng-direct-media-drop"
            onClick={() => setDlg('mediaUrl')}
            title="Click or drop image to replace"
            ref={(el) => bindMediaDrop(el, 'image/', (u) => onChange({ ...data, mediaUrl: u }))}
          >
            <img src={mediaUrl} alt="Post attachment" />
            {editing && (
              <button
                type="button"
                className="ng-direct-tile-del"
                style={{ opacity: 1 }}
                title="Remove image"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange({ ...data, mediaUrl: '' });
                }}
              >
                ×
              </button>
            )}
          </div>
        ) : (
          editing && (
            <button type="button" className="ng-dp-add-row" onClick={() => setDlg('mediaUrl')}>
              + Add Post Image
            </button>
          )
        )}
      </div>
      {mediaDialog}
    </div>
  );
};

/* ── 12. Slides (Preview First, Click/Edit to edit) ─────────────── */
const DEFAULT_SLIDES = [
  { title: 'Slide 1 — Opening', body: 'Browse slides cleanly in preview. Click Edit to customize content.' },
  { title: 'Slide 2 — Key Insight', body: 'Use the arrows below to step through your presentation.' },
];

const DirectSlidesEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const slides: Array<{ title: string; body: string }> =
    Array.isArray(data.slides) && data.slides.length ? data.slides : DEFAULT_SLIDES;
  const [idx, setIdx] = useState(0);
  const [editing, setEditing] = useState(false);
  const safe = Math.min(idx, slides.length - 1);
  const cur = slides[safe];
  const update = (patch: Partial<{ title: string; body: string }>) =>
    onChange({ ...data, slides: slides.map((s, i) => (i === safe ? { ...s, ...patch } : s)) });

  return (
    <div className="ng-dp-slide-deck ng-dp-preview-toggle-host">
      <div className="ng-dp-topbar" style={{ marginBottom: 8 }}>
        <span className="ng-dp-muted" style={{ fontSize: 12, fontWeight: 600 }}>
          Slide {safe + 1} of {slides.length}
        </span>
        <button
          type="button"
          className={`ng-dp-edit-toggle ${editing ? 'is-editing' : ''}`}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
      <div className="ng-dp-slide-stage" onClick={() => !editing && setEditing(true)}>
        {editing ? (
          <>
            <InlineText
              tag="h3"
              value={cur.title}
              placeholder="Slide heading..."
              onCommit={(title) => update({ title })}
            />
            <InlineText
              tag="p"
              value={cur.body}
              placeholder="Slide content..."
              onCommit={(body) => update({ body })}
            />
          </>
        ) : (
          <>
            <h3 style={{ margin: 0 }}>{cur.title}</h3>
            <p className="ng-dp-preview-p">{cur.body}</p>
          </>
        )}
      </div>
      <div className="ng-dp-topbar" style={{ marginTop: 8 }}>
        <div className="ng-dp-pills">
          <button
            type="button"
            className="ng-dp-pill"
            onClick={() => setIdx((safe - 1 + slides.length) % slides.length)}
          >
            ← Prev
          </button>
          <span className="ng-dp-muted" style={{ fontSize: 12 }}>
            {safe + 1} / {slides.length}
          </span>
          <button type="button" className="ng-dp-pill" onClick={() => setIdx((safe + 1) % slides.length)}>
            Next →
          </button>
        </div>
        {editing && (
          <div className="ng-dp-pills">
            <button
              type="button"
              className="ng-dp-pill is-dashed"
              onClick={() => {
                onChange({ ...data, slides: [...slides, { title: `Slide ${slides.length + 1}`, body: '' }] });
                setIdx(slides.length);
              }}
            >
              + Slide
            </button>
            {slides.length > 1 && (
              <button
                type="button"
                className="ng-dp-pill"
                onClick={() => {
                  onChange({ ...data, slides: slides.filter((_, i) => i !== safe) });
                  setIdx(Math.max(0, safe - 1));
                }}
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ── 13. Tabs (Preview First, Toggle Edit) ──────────────────────── */
const DEFAULT_TABS = [
  { label: 'Overview', content: 'Switch tabs directly in preview. Click Edit to customize labels and content.' },
  { label: 'Details', content: 'Tabs render cleanly in both the editor and BlockRenderer.' },
];

const DirectTabsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const tabs: Array<{ label: string; content: string }> =
    Array.isArray(data.tabs) && data.tabs.length ? data.tabs : DEFAULT_TABS;
  const [active, setActive] = useState(0);
  const [editing, setEditing] = useState(false);
  const safe = Math.min(active, tabs.length - 1);
  const update = (i: number, patch: Partial<{ label: string; content: string }>) =>
    onChange({ ...data, tabs: tabs.map((t, k) => (k === i ? { ...t, ...patch } : t)) });

  return (
    <div className="ng-dp-card ng-dp-preview-toggle-host">
      <div className="ng-dp-tabbar">
        <div className="ng-dp-pills" style={{ flex: 1 }}>
          {tabs.map((t, i) => (
            <div
              key={i}
              role="tab"
              aria-selected={i === safe}
              className={`ng-dp-tab ${i === safe ? 'is-active' : ''}`}
              onClick={() => setActive(i)}
            >
              {editing ? (
                <InlineText
                  tag="span"
                  value={t.label}
                  placeholder="Tab"
                  onCommit={(label) => update(i, { label })}
                />
              ) : (
                <span>{t.label}</span>
              )}
              {editing && tabs.length > 1 && (
                <button
                  type="button"
                  className="ng-dp-mini-x"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange({ ...data, tabs: tabs.filter((_, k) => k !== i) });
                    setActive(Math.max(0, safe - 1));
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {editing && (
            <button
              type="button"
              className="ng-dp-pill is-dashed"
              onClick={() => {
                onChange({ ...data, tabs: [...tabs, { label: `Tab ${tabs.length + 1}`, content: '' }] });
                setActive(tabs.length);
              }}
            >
              + Tab
            </button>
          )}
        </div>
        <button
          type="button"
          className={`ng-dp-edit-toggle ${editing ? 'is-editing' : ''}`}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
      <div className="ng-dp-tab-panel">
        {editing ? (
          <InlineText
            tag="p"
            value={tabs[safe].content}
            placeholder="Write tab content..."
            onCommit={(content) => update(safe, { content })}
          />
        ) : (
          <p className="ng-dp-preview-p">{tabs[safe].content || 'Empty tab'}</p>
        )}
      </div>
    </div>
  );
};

/* ── 14. Accordion (Preview First, Toggle Edit) ─────────────────── */
const DEFAULT_ACCORDION = [
  { title: 'First Section', body: 'Click headers to expand or collapse. Click Edit to change titles and content.' },
  { title: 'Second Section', body: 'Add or remove accordion sections cleanly in edit mode.' },
];

const DirectAccordionEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const items: Array<{ title: string; body: string }> =
    Array.isArray(data.items) && data.items.length ? data.items : DEFAULT_ACCORDION;
  const [open, setOpen] = useState<number>(0);
  const [editing, setEditing] = useState(false);
  const update = (i: number, patch: Partial<{ title: string; body: string }>) =>
    onChange({ ...data, items: items.map((it, k) => (k === i ? { ...it, ...patch } : it)) });

  return (
    <div className="ng-dp-stack ng-dp-preview-toggle-host">
      <div className="ng-dp-floating-edit-bar">
        <button
          type="button"
          className={`ng-dp-edit-toggle ${editing ? 'is-editing' : ''}`}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
      {items.map((it, i) => (
        <div key={i} className="ng-dp-acc-item">
          <div className="ng-dp-acc-head" onClick={() => setOpen(open === i ? -1 : i)}>
            <span className="ng-dp-muted">{open === i ? '▾' : '▸'}</span>
            <div style={{ flex: 1 }} onClick={(e) => editing && e.stopPropagation()}>
              {editing ? (
                <InlineText
                  tag="strong"
                  value={it.title}
                  placeholder="Section title..."
                  onCommit={(title) => update(i, { title })}
                />
              ) : (
                <strong>{it.title}</strong>
              )}
            </div>
            {editing && items.length > 1 && (
              <button
                type="button"
                className="ng-dp-mini-x"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange({ ...data, items: items.filter((_, k) => k !== i) });
                }}
              >
                ×
              </button>
            )}
          </div>
          {open === i && (
            <div className="ng-dp-acc-body">
              {editing ? (
                <InlineText
                  tag="p"
                  value={it.body}
                  placeholder="Section details..."
                  onCommit={(body) => update(i, { body })}
                />
              ) : (
                <p className="ng-dp-preview-p">{it.body || 'Empty section'}</p>
              )}
            </div>
          )}
        </div>
      ))}
      {editing && (
        <button
          type="button"
          className="ng-dp-add-row"
          onClick={() => {
            onChange({ ...data, items: [...items, { title: 'New Section', body: '' }] });
            setOpen(items.length);
          }}
        >
          + Add Accordion Item
        </button>
      )}
    </div>
  );
};

/* ── 15. Collapsible ────────────────────────────────────────────── */
const DirectCollapsibleEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="ng-dp-acc-item">
      <div className="ng-dp-acc-head" onClick={() => setOpen(!open)}>
        <span>{open ? '▾' : '▸'}</span>
        <div style={{ flex: 1 }} onClick={(e) => e.stopPropagation()}>
          <InlineText
            tag="strong"
            value={data.title || 'Click to expand details'}
            placeholder="Collapsible title..."
            onCommit={(title) => onChange({ ...data, title })}
          />
        </div>
      </div>
      {open && (
        <div className="ng-dp-acc-body">
          <InlineText
            tag="p"
            value={data.text || 'Hidden collapsible body text...'}
            placeholder="Details..."
            onCommit={(text) => onChange({ ...data, text })}
          />
        </div>
      )}
    </div>
  );
};

/* ── 16. Spoiler (Click-to-unblur + minimal form for user label) ── */
const DEFAULT_SPOILER = { label: '', text: 'Hidden spoiler text — click to reveal.' };

const DirectSpoilerEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [revealed, setRevealed] = useState(true);
  const label = data.label ?? '';
  const text = data.text ?? DEFAULT_SPOILER.text;

  return (
    <div className="ng-dp-spoiler-wrap">
      <div className="ng-dp-spoiler-form">
        <input
          type="text"
          className="cdx-input ng-dp-spoiler-label-input"
          value={label}
          placeholder="Optional spoiler label (e.g. Plot twist)..."
          onChange={(e) => onChange({ ...data, label: e.target.value, text })}
        />
        <button
          type="button"
          className="ng-dp-pill"
          onClick={() => setRevealed((r) => !r)}
        >
          {revealed ? 'Blur Preview' : 'Reveal'}
        </button>
      </div>
      <div
        className={`ng-dp-spoiler-clean${revealed ? ' is-revealed' : ''}`}
        onClick={() => {
          if (!revealed) setRevealed(true);
        }}
      >
        {label.trim() && <span className="ng-dp-spoiler-user-label">{label}</span>}
        <div className="ng-dp-spoiler-text">
          <InlineText
            tag="p"
            value={text}
            placeholder="Hidden spoiler text..."
            onCommit={(nextText) => onChange({ ...data, label, text: nextText })}
          />
        </div>
      </div>
    </div>
  );
};

/* ── 17. Feature Cards ──────────────────────────────────────────── */
const DirectCardsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const cards: Array<{ title: string; subtitle: string; badge?: string }> =
    Array.isArray(data.cards) && data.cards.length
      ? data.cards
      : [
          { title: 'Fast Setup', subtitle: 'Edit cards right inside the preview.', badge: 'New' },
          { title: 'Zero Forms', subtitle: 'Click any text to change it inline.', badge: 'Pro' },
        ];
  const update = (i: number, patch: Record<string, string>) =>
    onChange({ ...data, cards: cards.map((c, k) => (k === i ? { ...c, ...patch } : c)) });

  return (
    <div className="ng-dp-grid-auto">
      {cards.map((c, i) => (
        <div key={i} className="ng-dp-tile">
          {cards.length > 1 && (
            <button
              type="button"
              className="ng-direct-tile-del"
              onClick={() => onChange({ ...data, cards: cards.filter((_, k) => k !== i) })}
            >
              ×
            </button>
          )}
          <InlineText
            tag="span"
            className="ng-dp-badge"
            value={c.badge || 'Tag'}
            placeholder="Badge"
            onCommit={(badge) => update(i, { badge })}
          />
          <InlineText
            tag="h4"
            value={c.title}
            placeholder="Card title..."
            onCommit={(title) => update(i, { title })}
          />
          <InlineText
            tag="p"
            className="ng-dp-muted"
            value={c.subtitle}
            placeholder="Card description..."
            onCommit={(subtitle) => update(i, { subtitle })}
          />
        </div>
      ))}
      <div
        role="button"
        tabIndex={0}
        className="ng-direct-grid-add"
        onClick={() =>
          onChange({ ...data, cards: [...cards, { title: 'New Card', subtitle: 'Description', badge: 'Item' }] })
        }
      >
        <span className="ng-direct-bento-plus">+</span>
        <span className="ng-direct-grid-add-label">Add card</span>
      </div>
    </div>
  );
};

/* ── 18. Timeline ───────────────────────────────────────────────── */
const DirectTimelineEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const steps: Array<{ date?: string; title: string; body?: string }> =
    Array.isArray(data.steps) && data.steps.length
      ? data.steps
      : [
          { date: 'Q1 2026', title: 'Launch Alpha', body: 'Initial release with core blocks.' },
          { date: 'Q2 2026', title: 'Direct Preview', body: 'Inline editing across all components.' },
        ];
  const update = (i: number, patch: Record<string, string>) => {
    const next = steps.map((s, k) => (k === i ? { ...s, ...patch } : s));
    onChange({ ...data, steps: next, items: next });
  };
  return (
    <div className="ng-dp-timeline">
      {steps.map((s, i) => (
        <div key={i} className="ng-dp-tl-row">
          <div className="ng-dp-tl-dot" />
          <div className="ng-dp-tl-content">
            <InlineText
              tag="small"
              className="ng-dp-muted"
              value={s.date || 'Date'}
              placeholder="Date..."
              onCommit={(date) => update(i, { date })}
            />
            <InlineText
              tag="strong"
              value={s.title}
              placeholder="Milestone..."
              onCommit={(title) => update(i, { title })}
            />
            <InlineText
              tag="p"
              className="ng-dp-muted"
              value={s.body || ''}
              placeholder="Details..."
              onCommit={(body) => update(i, { body })}
            />
          </div>
          {steps.length > 1 && (
            <button
              type="button"
              className="ng-dp-mini-x"
              onClick={() => {
                const next = steps.filter((_, k) => k !== i);
                onChange({ ...data, steps: next, items: next });
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="ng-dp-add-row"
        onClick={() => {
          const next = [...steps, { date: 'Next', title: 'New Milestone', body: '' }];
          onChange({ ...data, steps: next, items: next });
        }}
      >
        + Add Milestone
      </button>
    </div>
  );
};

/* ── 19. Steps ──────────────────────────────────────────────────── */
const DirectStepsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const items: Array<{ title: string; body: string }> =
    Array.isArray(data.items) && data.items.length
      ? data.items
      : [
          { title: 'Install Package', body: 'Run npm install to get started.' },
          { title: 'Render Editor', body: 'Drop the component onto your page.' },
        ];
  const update = (i: number, patch: Record<string, string>) => {
    const next = items.map((s, k) => (k === i ? { ...s, ...patch } : s));
    onChange({ ...data, items: next, steps: next });
  };
  return (
    <div className="ng-dp-stack">
      {items.map((s, i) => (
        <div key={i} className="ng-dp-step-row">
          <span className="ng-dp-step-num">{i + 1}</span>
          <div style={{ flex: 1 }}>
            <InlineText
              tag="strong"
              value={s.title}
              placeholder="Step title..."
              onCommit={(title) => update(i, { title })}
            />
            <InlineText
              tag="p"
              className="ng-dp-muted"
              value={s.body}
              placeholder="Step instructions..."
              onCommit={(body) => update(i, { body })}
            />
          </div>
          {items.length > 1 && (
            <button
              type="button"
              className="ng-dp-mini-x"
              onClick={() => {
                const next = items.filter((_, k) => k !== i);
                onChange({ ...data, items: next, steps: next });
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="ng-dp-add-row"
        onClick={() => {
          const next = [...items, { title: `Step ${items.length + 1}`, body: '' }];
          onChange({ ...data, items: next, steps: next });
        }}
      >
        + Add Step
      </button>
    </div>
  );
};

/* ── 20. Pros & Cons ────────────────────────────────────────────── */
const DirectProsConsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const pros: string[] = Array.isArray(data.pros) && data.pros.length ? data.pros : ['Instant inline editing'];
  const cons: string[] = Array.isArray(data.cons) && data.cons.length ? data.cons : ['Needs modern browser'];
  return (
    <div className="ng-dp-two-col">
      <div className="ng-dp-procon is-pro">
        <strong>✓ Pros</strong>
        {pros.map((p, i) => (
          <div key={i} className="ng-dp-list-row">
            <InlineText
              tag="span"
              value={p}
              placeholder="Add pro..."
              onCommit={(v) => onChange({ ...data, pros: pros.map((x, k) => (k === i ? v : x)) })}
            />
            {pros.length > 1 && (
              <button
                type="button"
                className="ng-dp-mini-x"
                onClick={() => onChange({ ...data, pros: pros.filter((_, k) => k !== i) })}
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="ng-dp-pill is-dashed"
          onClick={() => onChange({ ...data, pros: [...pros, 'New pro'] })}
        >
          + Pro
        </button>
      </div>
      <div className="ng-dp-procon is-con">
        <strong>✕ Cons</strong>
        {cons.map((c, i) => (
          <div key={i} className="ng-dp-list-row">
            <InlineText
              tag="span"
              value={c}
              placeholder="Add con..."
              onCommit={(v) => onChange({ ...data, cons: cons.map((x, k) => (k === i ? v : x)) })}
            />
            {cons.length > 1 && (
              <button
                type="button"
                className="ng-dp-mini-x"
                onClick={() => onChange({ ...data, cons: cons.filter((_, k) => k !== i) })}
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="ng-dp-pill is-dashed"
          onClick={() => onChange({ ...data, cons: [...cons, 'New con'] })}
        >
          + Con
        </button>
      </div>
    </div>
  );
};

/* ── 21. EXIF Photo Masonry ─────────────────────────────────────── */
const DirectExifMasonryEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const items: Array<{ url: string; camera?: string; settings?: string }> =
    Array.isArray(data.items) && data.items.length
      ? data.items
      : [
          {
            url: 'https://placehold.co/360x280/18181b/f4f4f5?text=EXIF+Photo+1',
            camera: 'Sony A7 IV',
            settings: '35mm · f/1.8 · 1/500s',
          },
          {
            url: 'https://placehold.co/360x360/27272a/e4e4e7?text=EXIF+Photo+2',
            camera: 'Fujifilm X100VI',
            settings: '23mm · f/2 · ISO 200',
          },
        ];
  const [dlg, setDlg] = useState<number | 'add' | null>(null);
  const update = (i: number, patch: Record<string, string>) =>
    onChange({ ...data, items: items.map((it, k) => (k === i ? { ...it, ...patch } : it)) });

  return (
    <div className="ng-dp-grid-auto">
      {items.map((it, i) => (
        <figure
          key={i}
          className="ng-direct-grid-tile ng-direct-media-drop"
          ref={(el) => bindMediaDrop(el, 'image/', (u) => update(i, { url: u }))}
        >
          {items.length > 1 && (
            <button
              type="button"
              className="ng-direct-tile-del"
              onClick={() => onChange({ ...data, items: items.filter((_, k) => k !== i) })}
            >
              ×
            </button>
          )}
          <img src={it.url} alt="" onClick={() => setDlg(i)} />
          <div className="ng-dp-exif-meta">
            <InlineText
              tag="strong"
              value={it.camera || 'Camera'}
              placeholder="Camera..."
              onCommit={(camera) => update(i, { camera })}
            />
            <InlineText
              tag="small"
              className="ng-dp-muted"
              value={it.settings || '35mm · f/2'}
              placeholder="EXIF..."
              onCommit={(settings) => update(i, { settings })}
            />
          </div>
        </figure>
      ))}
      <div
        role="button"
        tabIndex={0}
        className="ng-direct-grid-add ng-direct-media-drop"
        onClick={() => setDlg('add')}
        ref={(el) =>
          bindMediaDrop(el, 'image/', (u) =>
            onChange({ ...data, items: [...items, { url: u, camera: 'Camera', settings: 'ISO 100' }] })
          )
        }
      >
        <span className="ng-direct-bento-plus">+</span>
        <span className="ng-direct-grid-add-label">Add photo</span>
      </div>
      {dlg !== null && (
        <MediaUrlDialog
          title={dlg === 'add' ? 'Add EXIF Photo URL or Upload' : 'Replace Photo URL or Upload'}
          placeholder="https://..."
          initialUrl={typeof dlg === 'number' ? items[dlg]?.url || '' : ''}
          onSave={(u) => {
            if (dlg === 'add') {
              onChange({ ...data, items: [...items, { url: u, camera: 'Camera', settings: 'ISO 100' }] });
            } else {
              update(dlg, { url: u });
            }
          }}
          onClose={() => setDlg(null)}
        />
      )}
    </div>
  );
};

/* ── 22. 3D Model Viewer ────────────────────────────────────────── */
const DirectModelViewerEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlg, setDlg] = useState(false);
  return (
    <div
      className="ng-dp-card ng-direct-media-drop"
      ref={(el) => bindMediaDrop(el, 'any', (u) => onChange({ ...data, src: u, url: u }))}
    >
      <div className="ng-dp-topbar">
        <InlineText
          tag="strong"
          value={data.title || '3D Model Preview'}
          placeholder="Model title..."
          onCommit={(title) => onChange({ ...data, title })}
        />
        <button type="button" className="ng-direct-media-pill" onClick={() => setDlg(true)}>
          🧊 Set .GLB / .GLTF URL
        </button>
      </div>
      <div className="ng-dp-3d-stage" onClick={() => setDlg(true)}>
        <div className="ng-dp-3d-badge">🧊 3D Model</div>
        <div className="ng-dp-muted" style={{ fontSize: 12 }}>
          {data.src || data.url || 'Click or drop a .glb / .gltf file'}
        </div>
      </div>
      {dlg && (
        <MediaUrlDialog
          title="Set 3D Model URL (.glb / .gltf) or Upload"
          placeholder="https://.../model.glb"
          initialUrl={data.src || data.url || ''}
          accept=".glb,.gltf"
          onSave={(u) => onChange({ ...data, src: u, url: u })}
          onClose={() => setDlg(false)}
        />
      )}
    </div>
  );
};

let registered = false;

const svg = (inner: string) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export function registerDirectMediaAndLayoutBlocks(): void {
  if (registered) return;
  registered = true;

  const list: Array<{
    type: string;
    label: string;
    icon: string;
    Editor: React.FC<any>;
    defaultData?: Record<string, any>;
    toHtml?: (data: Record<string, any>) => string;
  }> = [
    {
      type: 'cover',
      label: 'Page Cover',
      icon: svg('<rect x="3" y="4" width="18" height="10" rx="2"/><line x1="3" y1="19" x2="15" y2="19"/>'),
      Editor: DirectCoverEditor,
      toHtml: (d: Record<string, any>) => {
        const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        const img = d.coverUrl
          ? `<div class="ng-dp-cover-img-wrap"><img src="${esc(String(d.coverUrl))}" alt="Page cover" /></div>`
          : `<div class="ng-dp-cover-img-wrap ng-dp-cover-blank"></div>`;
        let iconHtml = '';
        if (d.showIcon !== false) {
          const entry = d.iconId ? findIconEntry(String(d.iconId)) : undefined;
          if (entry) {
            iconHtml = `<span class="ng-dp-cover-icon">${iconEntryToSvgString(entry, 28)}</span>`;
          } else if (d.icon) {
            iconHtml = `<span class="ng-dp-cover-icon">${esc(String(d.icon))}</span>`;
          }
        }
        const title = `<h3 class="ng-dp-cover-title">${esc(String(d.title || 'Page Title'))}</h3>`;
        const sub = d.subtitle ? `<p class="ng-dp-cover-subtitle">${esc(String(d.subtitle))}</p>` : '';
        return `<div class="ng-dp-cover">${img}<div class="ng-dp-cover-meta">${iconHtml}<div class="ng-dp-cover-headings">${title}${sub}</div></div></div>`;
      },
    },
    { type: 'frame', label: 'Device Frame', icon: svg('<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>'), Editor: DirectFrameEditor, defaultData: { device: 'iphone' } },
    { type: 'carousel', label: 'Carousel', icon: svg('<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M2 8v8M22 8v8"/>'), Editor: DirectCarouselEditor },
    { type: 'compare', label: 'Image Compare', icon: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="2" x2="12" y2="22"/>'), Editor: DirectCompareEditor },
    { type: 'beforeAfterMedia', label: 'Before / After', icon: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="2" x2="12" y2="22"/>'), Editor: DirectCompareEditor },
    { type: 'audio', label: 'Audio Player', icon: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'), defaultData: { title: 'Midnight Drift', artist: 'Synthwave Collective', url: SAMPLE_AUDIO_URL, coverUrl: '' }, Editor: DirectAudioEditor },
    { type: 'musicCarousel', label: 'Music Carousel', icon: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>'), defaultData: { heading: 'Featured Playlist', tracks: DEFAULT_MUSIC_TRACKS }, Editor: DirectMusicCarouselEditor },
    { type: 'upload', label: 'File Upload', icon: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>'), Editor: createDirectFileEditor('upload') },
    { type: 'attaches', label: 'Attachment', icon: svg('<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>'), Editor: createDirectFileEditor('attaches') },
    { type: 'bookmark', label: 'Bookmark', icon: svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'), defaultData: { title: 'Bookmark Title', description: 'Short summary of the linked resource.', url: 'https://example.com', image: '' }, Editor: DirectBookmarkEditor },
    { type: 'social', label: 'Social Post', icon: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'), defaultData: DEFAULT_SOCIAL, Editor: DirectSocialEditor, toHtml: renderSocialBlockHtml },
    { type: 'slides', label: 'Slides', icon: svg('<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>'), defaultData: { slides: DEFAULT_SLIDES }, Editor: DirectSlidesEditor },
    { type: 'tabs', label: 'Tabs', icon: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="4" x2="9" y2="10"/>'), defaultData: { tabs: DEFAULT_TABS }, Editor: DirectTabsEditor },
    { type: 'accordion', label: 'Accordion', icon: svg('<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="12" width="18" height="8" rx="1"/>'), defaultData: { items: DEFAULT_ACCORDION }, Editor: DirectAccordionEditor },
    { type: 'collapsible', label: 'Collapsible', icon: svg('<polyline points="6 9 12 15 18 9"/>'), Editor: DirectCollapsibleEditor },
    {
      type: 'spoiler',
      label: 'Spoiler',
      icon: svg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/>'),
      defaultData: DEFAULT_SPOILER,
      Editor: DirectSpoilerEditor,
      toHtml: (d: Record<string, any>) => {
        const lbl = String(d.label || '').trim().replace(/&/g, '&amp;').replace(/</g, '&lt;');
        const body = String(d.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');
        return `<div class="ng-dp-spoiler-clean" onclick="this.classList.toggle('is-revealed')">${lbl ? `<span class="ng-dp-spoiler-user-label">${lbl}</span>` : ''}<p class="ng-dp-spoiler-text">${body}</p></div>`;
      },
    },
    { type: 'cards', label: 'Feature Cards', icon: svg('<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/>'), Editor: DirectCardsEditor },
    { type: 'timeline', label: 'Timeline', icon: svg('<line x1="6" y1="4" x2="6" y2="20"/><circle cx="6" cy="7" r="2"/><circle cx="6" cy="17" r="2"/><line x1="11" y1="7" x2="20" y2="7"/><line x1="11" y1="17" x2="20" y2="17"/>'), Editor: DirectTimelineEditor },
    { type: 'steps', label: 'Steps', icon: svg('<line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4M4 10h2M4 18h2"/>'), Editor: DirectStepsEditor },
    { type: 'proscons', label: 'Pros & Cons', icon: svg('<polyline points="4 12 8 16 14 8"/><line x1="16" y1="14" x2="21" y2="19"/><line x1="21" y1="14" x2="16" y2="19"/>'), Editor: DirectProsConsEditor },
    { type: 'exifMasonry', label: 'EXIF Masonry', icon: svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'), Editor: DirectExifMasonryEditor },
  ];

  list.forEach((def) => {
    registerBlock({
      type: def.type,
      label: def.label,
      icon: def.icon,
      defaultData: def.defaultData || {},
      Editor: def.Editor,
      toHtml: def.toHtml,
    });
  });
}
