import React, { useRef, useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';
import { escHtml } from '../utils/blocksToHtml';
import { detectCodeLanguage, highlightCodeHtml, SUPPORTED_LANGUAGES } from '../utils/syntaxHighlight';
import {
  REACT_ICON_LIBRARY,
  findIconEntry,
  iconEntryToSvgString,
} from '../utils/iconLibrary';

const svg = (inner: string) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

/* ── 1. Code with Explanation Block ─────────────────────────────── */
const DEFAULT_CODE_EXPLAIN = {
  language: 'typescript',
  title: 'How this hook works',
  code: `export function useDebounce<T>(value: T, ms = 250) {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const t = setTimeout(() => setDebounced(value), ms);\n    return () => clearTimeout(t);\n  }, [value, ms]);\n  return debounced;\n}`,
  explanation:
    'Stores the latest value in local state and delays updates until the user pauses typing for `ms` milliseconds. The cleanup function cancels pending timers automatically.',
};

const DirectCodeExplainEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const language = data.language ?? DEFAULT_CODE_EXPLAIN.language;
  const title = data.title ?? DEFAULT_CODE_EXPLAIN.title;
  const code = data.code ?? DEFAULT_CODE_EXPLAIN.code;
  const explanation = data.explanation ?? DEFAULT_CODE_EXPLAIN.explanation;
  const [copied, setCopied] = useState(false);

  const commit = (patch: Record<string, any>) =>
    onChange({ ...data, language, title, code, explanation, ...patch });

  return (
    <div className="ng-code-explain-wrap">
      <div className="editor-code-block ng-code-explain-code">
        <div className="editor-code-block-head">
          <select
            className="editor-code-badge"
            value={language}
            aria-label="Code language"
            style={{ border: 'none', cursor: 'pointer', outline: 'none' }}
            onChange={(e) => commit({ language: e.target.value })}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="editor-code-copy"
            onClick={() => {
              navigator.clipboard?.writeText(code).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <textarea
          className="ng-cg-code-area"
          rows={Math.max(4, code.split('\n').length)}
          value={code}
          spellCheck={false}
          placeholder="// Paste or write code..."
          onChange={(e) => commit({ code: e.target.value })}
        />
      </div>
      <div className="ng-ce-note-pane ng-ce-note-below">
        <input
          type="text"
          className="ng-ce-title-input"
          value={title}
          placeholder="Explanation heading..."
          onChange={(e) => commit({ title: e.target.value })}
        />
        <textarea
          className="ng-ce-note-area"
          rows={2}
          value={explanation}
          placeholder="Explain how this code works..."
          onChange={(e) => commit({ explanation: e.target.value })}
        />
      </div>
    </div>
  );
};

function renderCodeExplainHtml(d: Record<string, any>): string {
  const rawCode = String(d.code || '');
  const lang = d.language && d.language !== 'auto' ? String(d.language) : detectCodeLanguage(rawCode);
  const labelObj = SUPPORTED_LANGUAGES.find((l) => l.id === lang);
  const label = labelObj ? labelObj.label : lang;
  const highlighted = highlightCodeHtml(rawCode, lang);
  const title = escHtml(String(d.title || 'Explanation'));
  const exp = escHtml(String(d.explanation || '')).replace(/\n/g, '<br>');
  return (
    `<div class="ng-code-explain-wrap">` +
    `<div class="editor-code-block"><div class="editor-code-block-head"><span class="editor-code-badge">${escHtml(
      label
    )}</span><button type="button" class="editor-code-copy" data-copy-code>Copy</button></div><pre><code>${highlighted}</code></pre></div>` +
    `<div class="ng-ce-note-pane ng-ce-note-below"><h4 class="ng-ce-note-title">${title}</h4><p class="ng-ce-note-body">${exp}</p></div>` +
    `</div>`
  );
}

/* ── 2. File Upload Zone Block (Dotted + Upload Files Card) ─────── */
interface UploadedFileEntry {
  name: string;
  size: number;
  type?: string;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const DirectUploadZoneEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const files: UploadedFileEntry[] = Array.isArray(data.files) ? data.files : [];
  const label = data.label ?? 'Upload files';
  const hint = data.hint ?? 'Drag & drop files here, or click to browse';

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: UploadedFileEntry[] = Array.from(fileList).map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type,
    }));
    onChange({ ...data, label, hint, files: [...files, ...added] });
  };

  return (
    <div className="ng-upload-zone-wrap">
      <div
        role="button"
        tabIndex={0}
        className={`ng-upload-zone${dragging ? ' is-dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(false);
          addFiles(e.dataTransfer?.files || null);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <span className="ng-upload-zone-plus">+</span>
        <strong className="ng-upload-zone-title">{label}</strong>
        <small className="ng-dp-muted">{hint}</small>
      </div>

      {files.length > 0 && (
        <div className="ng-upload-zone-list">
          {files.map((f, i) => (
            <div key={i} className="ng-upload-zone-item">
              <span className="ng-upload-zone-name">📄 {f.name}</span>
              <div className="ng-dp-pills">
                <small className="ng-dp-muted">{formatBytes(f.size)}</small>
                <button
                  type="button"
                  className="ng-dp-mini-x"
                  title="Remove file"
                  onClick={() => onChange({ ...data, label, hint, files: files.filter((_, k) => k !== i) })}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

function renderUploadZoneHtml(d: Record<string, any>): string {
  const files: UploadedFileEntry[] = Array.isArray(d.files) ? d.files : [];
  const label = escHtml(String(d.label || 'Upload files'));
  const listHtml = files.length
    ? `<div class="ng-upload-zone-list">${files
        .map(
          (f) =>
            `<div class="ng-upload-zone-item"><span class="ng-upload-zone-name">📄 ${escHtml(f.name)}</span><small class="ng-dp-muted">${formatBytes(f.size)}</small></div>`
        )
        .join('')}</div>`
    : `<div class="ng-upload-zone"><span class="ng-upload-zone-plus">+</span><strong class="ng-upload-zone-title">${label}</strong></div>`;
  return `<div class="ng-upload-zone-wrap">${listHtml}</div>`;
}

/* ── 3. Announcement Bar Block ──────────────────────────────────── */
const DEFAULT_ANNOUNCEMENT = {
  badge: 'NEW',
  text: 'Introducing v1.3 with resizable bento cards, custom trackers, and React Icons.',
  ctaText: 'Learn more →',
  ctaUrl: 'https://example.com',
  color: '#4f46e5',
};

const DirectAnnouncementEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const badge = data.badge ?? DEFAULT_ANNOUNCEMENT.badge;
  const text = data.text ?? DEFAULT_ANNOUNCEMENT.text;
  const ctaText = data.ctaText ?? DEFAULT_ANNOUNCEMENT.ctaText;
  const ctaUrl = data.ctaUrl ?? DEFAULT_ANNOUNCEMENT.ctaUrl;
  const color = data.color ?? DEFAULT_ANNOUNCEMENT.color;
  const [editing, setEditing] = useState(false);

  const commit = (patch: Record<string, any>) =>
    onChange({ ...data, badge, text, ctaText, ctaUrl, color, ...patch });

  return (
    <div className="ng-announcement-wrap">
      <div
        className="ng-announcement-bar"
        style={{
          background: `color-mix(in srgb, ${color} 14%, var(--ng-card, #ffffff))`,
          borderColor: `color-mix(in srgb, ${color} 38%, var(--ng-border, #e4e4e7))`,
        }}
      >
        {badge && (
          <span className="ng-announcement-badge" style={{ background: color }}>
            {badge}
          </span>
        )}
        <span className="ng-announcement-text">{text}</span>
        {ctaText && (
          <a
            href={ctaUrl || '#'}
            className="ng-announcement-cta"
            style={{ color }}
            onClick={(e) => {
              e.preventDefault();
              setEditing(true);
            }}
          >
            {ctaText}
          </a>
        )}
        <div className="ng-dp-pills" style={{ marginLeft: 'auto' }}>
          <input
            type="color"
            className="ng-db-color-input"
            title="Pick announcement color"
            value={color}
            onClick={(e) => e.stopPropagation()}
            onInput={(e) => commit({ color: (e.target as HTMLInputElement).value })}
            onChange={(e) => commit({ color: e.target.value })}
          />
          <button type="button" className="ng-dp-pill" onClick={() => setEditing((v) => !v)}>
            {editing ? 'Done' : 'Edit'}
          </button>
        </div>
      </div>

      {editing && (
        <div className="ng-announcement-form">
          <input
            type="text"
            className="cdx-input"
            value={badge}
            placeholder="Badge (optional)"
            onChange={(e) => commit({ badge: e.target.value })}
          />
          <input
            type="text"
            className="cdx-input"
            value={text}
            placeholder="Announcement message..."
            onChange={(e) => commit({ text: e.target.value })}
          />
          <input
            type="text"
            className="cdx-input"
            value={ctaText}
            placeholder="CTA text (optional)"
            onChange={(e) => commit({ ctaText: e.target.value })}
          />
          <input
            type="text"
            className="cdx-input"
            value={ctaUrl}
            placeholder="https://..."
            onChange={(e) => commit({ ctaUrl: e.target.value })}
          />
        </div>
      )}
    </div>
  );
};

function renderAnnouncementHtml(d: Record<string, any>): string {
  const badge = escHtml(String(d.badge || ''));
  const text = escHtml(String(d.text || DEFAULT_ANNOUNCEMENT.text));
  const ctaText = escHtml(String(d.ctaText || ''));
  const ctaUrl = escHtml(String(d.ctaUrl || '#'));
  const color = escHtml(String(d.color || DEFAULT_ANNOUNCEMENT.color));
  return (
    `<div class="ng-announcement-bar" style="background:color-mix(in srgb, ${color} 14%, var(--ng-card, #ffffff));border-color:color-mix(in srgb, ${color} 38%, var(--ng-border, #e4e4e7));">` +
    (badge ? `<span class="ng-announcement-badge" style="background:${color};">${badge}</span>` : '') +
    `<span class="ng-announcement-text">${text}</span>` +
    (ctaText ? `<a href="${ctaUrl}" target="_blank" rel="noopener noreferrer" class="ng-announcement-cta" style="color:${color};">${ctaText}</a>` : '') +
    `</div>`
  );
}

/* ── 4. Icons Library Block (/icons powered by react-icons) ─────── */
const DEFAULT_ICONS_BLOCK = {
  icons: ['sparkles', 'rocket', 'code', 'zap'],
  size: 24,
  color: '#6366f1',
};

const DirectIconsBlockEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const selectedIds: string[] =
    Array.isArray(data.icons) && data.icons.length ? data.icons : DEFAULT_ICONS_BLOCK.icons;
  const size = Number(data.size ?? DEFAULT_ICONS_BLOCK.size);
  const color = data.color ?? DEFAULT_ICONS_BLOCK.color;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');

  const commit = (patch: Record<string, any>) =>
    onChange({ ...data, icons: selectedIds, size, color, ...patch });

  const q = query.trim().toLowerCase();
  const filtered = q
    ? REACT_ICON_LIBRARY.filter(
        (it) =>
          it.id.includes(q) ||
          it.label.toLowerCase().includes(q) ||
          it.tags.some((t) => t.includes(q))
      )
    : REACT_ICON_LIBRARY;

  return (
    <div className="ng-dp-card ng-icons-block">
      <div className="ng-dp-topbar" style={{ marginBottom: 10 }}>
        <div className="ng-icons-selected-row">
          {selectedIds.map((id, idx) => {
            const entry = findIconEntry(id);
            if (!entry) return null;
            const IconComp = entry.Icon;
            return (
              <span key={`${id}-${idx}`} className="ng-icon-chip" title={`${entry.label} (click × to remove)`}>
                <IconComp size={size} color={color} />
                {selectedIds.length > 1 && (
                  <button
                    type="button"
                    className="ng-dp-mini-x"
                    onClick={() => commit({ icons: selectedIds.filter((_, k) => k !== idx) })}
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
          <button
            type="button"
            className="ng-dp-pill is-dashed"
            onClick={() => setPickerOpen((v) => !v)}
          >
            {pickerOpen ? 'Close Library' : '+ Add Icon'}
          </button>
        </div>
        <div className="ng-dp-pills">
          <select
            className="cdx-input"
            style={{ width: 76, padding: '4px 6px' }}
            value={size}
            aria-label="Icon size"
            onChange={(e) => commit({ size: Number(e.target.value) })}
          >
            <option value={18}>18px</option>
            <option value={24}>24px</option>
            <option value={32}>32px</option>
            <option value={40}>40px</option>
          </select>
          <input
            type="color"
            className="ng-db-color-input"
            title="Icon color"
            value={color}
            onClick={(e) => e.stopPropagation()}
            onInput={(e) => commit({ color: (e.target as HTMLInputElement).value })}
            onChange={(e) => commit({ color: e.target.value })}
          />
        </div>
      </div>

      {pickerOpen && (
        <div className="ng-icons-library-drawer">
          <input
            type="search"
            className="cdx-input"
            placeholder="Search react-icons (rocket, github, sparkles, code...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ marginBottom: 8 }}
          />
          <div className="ng-icons-library-grid">
            {filtered.map((entry) => {
              const IconComp = entry.Icon;
              return (
                <button
                  key={entry.id}
                  type="button"
                  className="ng-icons-library-item"
                  title={entry.label}
                  onClick={() => commit({ icons: [...selectedIds, entry.id] })}
                >
                  <IconComp size={20} />
                  <span>{entry.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

function renderIconsBlockHtml(d: Record<string, any>): string {
  const ids: string[] = Array.isArray(d.icons) && d.icons.length ? d.icons : DEFAULT_ICONS_BLOCK.icons;
  const size = Number(d.size ?? DEFAULT_ICONS_BLOCK.size);
  const color = String(d.color ?? DEFAULT_ICONS_BLOCK.color);
  const svgs = ids
    .map((id) => {
      const entry = findIconEntry(id);
      if (!entry) return '';
      return `<span class="ng-icon-chip" title="${escHtml(entry.label)}">${iconEntryToSvgString(entry, size, color)}</span>`;
    })
    .filter(Boolean)
    .join('');
  return `<div class="ng-icons-selected-row">${svgs}</div>`;
}

let registered = false;

export function registerDirectNewBlocks(): void {
  if (registered) return;
  registered = true;

  registerBlock({
    type: 'codeExplain',
    label: 'Code + Explanation',
    icon: svg('<polyline points="8 6 2 12 8 18"/><line x1="14" y1="8" x2="22" y2="8"/><line x1="14" y1="12" x2="22" y2="12"/><line x1="14" y1="16" x2="19" y2="16"/>'),
    defaultData: DEFAULT_CODE_EXPLAIN,
    Editor: DirectCodeExplainEditor,
    toHtml: renderCodeExplainHtml,
  });

  registerBlock({
    type: 'uploadZone',
    label: 'File Upload Zone',
    icon: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>'),
    defaultData: { label: 'Upload files', hint: 'Drag & drop files here, or click to browse', files: [] },
    Editor: DirectUploadZoneEditor,
    toHtml: renderUploadZoneHtml,
  });

  registerBlock({
    type: 'announcement',
    label: 'Announcement Bar',
    icon: svg('<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
    defaultData: DEFAULT_ANNOUNCEMENT,
    Editor: DirectAnnouncementEditor,
    toHtml: renderAnnouncementHtml,
  });
}
