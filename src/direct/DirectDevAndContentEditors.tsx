import React, { useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';

const InlineText: React.FC<{
  value: string;
  placeholder?: string;
  className?: string;
  tag?: 'div' | 'span' | 'h3' | 'h4' | 'p' | 'strong' | 'small' | 'code' | 'pre' | 'blockquote';
  onCommit: (next: string) => void;
}> = ({ value, placeholder, className = '', tag = 'div', onCommit }) => {
  const Tag = tag;
  const elRef = React.useRef<HTMLElement | null>(null);

  React.useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.textContent !== value) {
      el.textContent = value;
    }
  }, [value]);

  return (
    <Tag
      ref={elRef as any}
      className={`ng-db-editable ${className}`}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onInput={(e) => onCommit(e.currentTarget.textContent || '')}
      onBlur={(e) => onCommit(e.currentTarget.textContent || '')}
      onKeyDown={(e) => {
        if (tag !== 'p' && tag !== 'div' && tag !== 'pre' && tag !== 'blockquote' && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
};

/* ── 1. Callout ─────────────────────────────────────────────────── */
const DirectCalloutEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const icons = ['💡', 'ℹ️', '⚠️', '✅', '🚀'];
  const icon = data.icon || '💡';
  return (
    <div className="ng-dp-callout">
      <button
        type="button"
        className="ng-dp-callout-icon"
        title="Click to cycle icon"
        onClick={() => onChange({ ...data, icon: icons[(icons.indexOf(icon) + 1) % icons.length] })}
      >
        {icon}
      </button>
      <div style={{ flex: 1 }}>
        <InlineText tag="strong" value={data.title || 'Pro Tip'} onCommit={(title) => onChange({ ...data, title })} />
        <InlineText
          tag="p"
          value={data.text || 'Click anywhere inside this callout to edit directly.'}
          onCommit={(text) => onChange({ ...data, text })}
        />
      </div>
    </div>
  );
};

/* ── 2. Alert Banner ────────────────────────────────────────────── */
const ALERT_TONES: Array<{ id: 'info' | 'tip' | 'warning' | 'danger'; label: string; color: string; icon: React.ReactNode }> = [
  {
    id: 'info',
    label: 'Info',
    color: '#0ea5e9',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
  },
  {
    id: 'tip',
    label: 'Success / Tip',
    color: '#10b981',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  {
    id: 'warning',
    label: 'Warning',
    color: '#f59e0b',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  {
    id: 'danger',
    label: 'Danger',
    color: '#ef4444',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
  },
];

const DirectAlertEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const rawVariant = data.variant === 'success' ? 'tip' : data.variant || 'info';
  const variant = rawVariant as 'info' | 'tip' | 'warning' | 'danger';
  const activeTone = ALERT_TONES.find((t) => t.id === variant) || ALERT_TONES[0];

  return (
    <div className={`ng-dp-alert is-${activeTone.id}`} role="alert">
      <div className="ng-dp-alert-icon" aria-hidden="true">
        {activeTone.icon}
      </div>
      <div className="ng-dp-alert-body">
        <div className="ng-dp-alert-head">
          <InlineText
            tag="strong"
            className="ng-dp-alert-title"
            value={data.title ?? 'Heads up'}
            placeholder="Alert title..."
            onCommit={(title) => onChange({ ...data, variant, title })}
          />
          <div className="ng-dp-alert-tones" aria-label="Alert tone">
            {ALERT_TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.label}
                className={`ng-dp-alert-tone-dot ${variant === t.id ? 'is-active' : ''}`}
                style={{ '--tone-c': t.color } as React.CSSProperties}
                onClick={() => onChange({ ...data, variant: t.id })}
              >
                <span />
              </button>
            ))}
          </div>
        </div>
        <InlineText
          tag="p"
          className="ng-dp-alert-msg"
          value={data.message ?? data.text ?? 'Important notice rendered directly in preview.'}
          placeholder="Write alert details..."
          onCommit={(msg) => onChange({ ...data, variant, message: msg, text: msg })}
        />
      </div>
    </div>
  );
};

/* ── 3. Pull Quote (Magic UI Editorial Flair) ───────────────────── */
const DirectPullQuoteEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <figure className="ng-dp-pullquote ng-dp-pullquote-magic">
    <span className="ng-dp-pq-mark" aria-hidden="true">“</span>
    <InlineText
      tag="blockquote"
      className="ng-dp-pq-quote"
      value={data.text || 'Simplicity is about subtracting the obvious and adding the meaningful.'}
      placeholder="Write a memorable pull quote..."
      onCommit={(text) => onChange({ ...data, text })}
    />
    <figcaption className="ng-dp-pq-footer">
      <span className="ng-dp-pq-line" aria-hidden="true" />
      <InlineText
        tag="small"
        className="ng-dp-pq-attr"
        value={data.attribution || data.caption || 'John Maeda'}
        placeholder="Author or source..."
        onCommit={(v) => onChange({ ...data, attribution: v, caption: v })}
      />
    </figcaption>
  </figure>
);

/* ── 4. Dialogue / Modal Card ───────────────────────────────────── */
const DirectDialogueEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card">
    <div className="ng-dp-topbar">
      <InlineText tag="strong" value={data.title || 'Confirm Action'} onCommit={(title) => onChange({ ...data, title })} />
      <span className="ng-dp-badge">
        <InlineText tag="span" value={data.triggerLabel || 'Open Dialog'} onCommit={(triggerLabel) => onChange({ ...data, triggerLabel })} />
      </span>
    </div>
    <InlineText
      tag="p"
      className="ng-dp-muted"
      value={data.body || 'Are you sure you want to publish these changes?'}
      onCommit={(body) => onChange({ ...data, body })}
    />
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
      <div className="ng-dp-cta-btn">
        <InlineText tag="span" value={data.confirmLabel || 'Confirm'} onCommit={(confirmLabel) => onChange({ ...data, confirmLabel })} />
      </div>
    </div>
  </div>
);

/* ── 5. Badges ──────────────────────────────────────────────────── */
const BADGE_TONES = ['neutral', 'info', 'success', 'warning', 'danger'] as const;
type BadgeTone = (typeof BADGE_TONES)[number];
interface BadgeItem {
  label: string;
  tone: BadgeTone;
}

const DEFAULT_BADGES: BadgeItem[] = [
  { label: 'v2.0', tone: 'info' },
  { label: 'Stable', tone: 'success' },
  { label: 'TypeScript', tone: 'neutral' },
];

const DirectBadgesEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const items: BadgeItem[] =
    Array.isArray(data.items) && data.items.length
      ? data.items.map((x: any) =>
          typeof x === 'string'
            ? { label: x, tone: 'neutral' as BadgeTone }
            : { label: String(x?.label || ''), tone: (BADGE_TONES.includes(x?.tone) ? x.tone : 'neutral') as BadgeTone }
        )
      : DEFAULT_BADGES;

  const update = (i: number, patch: Partial<BadgeItem>) =>
    onChange({ ...data, items: items.map((x, k) => (k === i ? { ...x, ...patch } : x)) });

  return (
    <div className="editor-badges ng-dp-badges-wrap">
      {items.map((b, i) => (
        <span key={i} className={`editor-badge tone-${b.tone} ng-dp-badge-pill`}>
          <button
            type="button"
            className="ng-dp-badge-dot"
            title={`Tone: ${b.tone} (click to cycle)`}
            onClick={() =>
              update(i, { tone: BADGE_TONES[(BADGE_TONES.indexOf(b.tone) + 1) % BADGE_TONES.length] })
            }
          />
          <InlineText
            tag="span"
            value={b.label}
            placeholder="Badge..."
            onCommit={(label) => update(i, { label })}
          />
          {items.length > 1 && (
            <button
              type="button"
              className="ng-dp-mini-x"
              title="Remove badge"
              onClick={() => onChange({ ...data, items: items.filter((_, k) => k !== i) })}
            >
              ×
            </button>
          )}
        </span>
      ))}
      <button
        type="button"
        className="ng-dp-pill is-dashed"
        onClick={() => onChange({ ...data, items: [...items, { label: 'New Badge', tone: 'info' }] })}
      >
        + Badge
      </button>
    </div>
  );
};

/* ── 6. Tags ────────────────────────────────────────────────────── */
const DirectTagsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const tags: string[] = Array.isArray(data.tags) && data.tags.length ? data.tags : ['design', 'editor', 'react'];
  return (
    <div className="ng-dp-pills">
      {tags.map((t, i) => (
        <span key={i} className="ng-dp-tag-chip">
          #
          <InlineText
            tag="span"
            value={t}
            onCommit={(v) => onChange({ ...data, tags: tags.map((x, k) => (k === i ? v : x)) })}
          />
          {tags.length > 1 && (
            <button type="button" className="ng-dp-mini-x" onClick={() => onChange({ ...data, tags: tags.filter((_, k) => k !== i) })}>×</button>
          )}
        </span>
      ))}
      <button type="button" className="ng-dp-pill is-dashed" onClick={() => onChange({ ...data, tags: [...tags, 'tag'] })}>
        + Tag
      </button>
    </div>
  );
};

/* ── 7. Hotkey (Always renders + between keys) ──────────────────── */
const DirectHotkeyEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const keys: string[] = Array.isArray(data.keys) && data.keys.length ? data.keys : ['Ctrl', 'K'];
  return (
    <div className="ng-dp-card ng-dp-topbar">
      <div className="ng-dp-pills ng-dp-hotkey-row">
        {keys.map((k, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="ng-dp-kbd-plus" aria-hidden="true">+</span>}
            <kbd className="ng-dp-kbd">
              <InlineText
                tag="span"
                value={k}
                onCommit={(v) => onChange({ ...data, keys: keys.map((x, idx) => (idx === i ? v : x)) })}
              />
              {keys.length > 1 && (
                <button
                  type="button"
                  className="ng-dp-kbd-x"
                  title="Remove key"
                  onClick={() => onChange({ ...data, keys: keys.filter((_, idx) => idx !== i) })}
                >
                  ×
                </button>
              )}
            </kbd>
          </React.Fragment>
        ))}
        <button type="button" className="ng-dp-pill is-dashed" onClick={() => onChange({ ...data, keys: [...keys, 'S'] })}>
          + Key
        </button>
      </div>
      <InlineText tag="span" className="ng-dp-muted" value={data.label || 'Open Command Palette'} onCommit={(label) => onChange({ ...data, label })} />
    </div>
  );
};

/* ── 8. Footnotes ───────────────────────────────────────────────── */
const DirectFootnotesEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const items: Array<{ text: string }> =
    Array.isArray(data.items) && data.items.length
      ? data.items.map((x: any) => (typeof x === 'string' ? { text: x } : x))
      : [{ text: 'First reference note — click to edit inline.' }];
  return (
    <div className="ng-dp-card">
      <small className="ng-dp-muted" style={{ fontWeight: 700 }}>Footnotes</small>
      <div className="ng-dp-stack" style={{ marginTop: 6 }}>
        {items.map((it, i) => (
          <div key={i} className="ng-dp-list-row">
            <small className="ng-dp-muted">[{i + 1}]</small>
            <div style={{ flex: 1 }}>
              <InlineText
                tag="span"
                value={it.text}
                onCommit={(text) => onChange({ ...data, items: items.map((x, k) => (k === i ? { ...x, text } : x)) })}
              />
            </div>
            {items.length > 1 && (
              <button type="button" className="ng-dp-mini-x" onClick={() => onChange({ ...data, items: items.filter((_, k) => k !== i) })}>×</button>
            )}
          </div>
        ))}
        <button type="button" className="ng-dp-add-row" onClick={() => onChange({ ...data, items: [...items, { text: 'New footnote...' }] })}>
          + Add Footnote
        </button>
      </div>
    </div>
  );
};

/* ── 9. Changelog ───────────────────────────────────────────────── */
const DEFAULT_CHANGELOG = {
  version: 'v2.1.0',
  date: '2026-12-05',
  items: [{ kind: 'Added', text: 'Direct-preview editing across every block.' }],
};

const DirectChangelogEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const items: Array<{ kind?: string; text: string }> =
    Array.isArray(data.items) && data.items.length
      ? data.items.map((x: any) => (typeof x === 'string' ? { kind: 'Added', text: x } : x))
      : DEFAULT_CHANGELOG.items;
  const kinds = ['Added', 'Fixed', 'Changed'];
  const update = (i: number, patch: Record<string, string>) =>
    onChange({
      ...data,
      version: data.version ?? DEFAULT_CHANGELOG.version,
      date: data.date ?? DEFAULT_CHANGELOG.date,
      items: items.map((x, k) => (k === i ? { ...x, ...patch } : x)),
    });
  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar">
        <InlineText tag="strong" value={data.version ?? DEFAULT_CHANGELOG.version} onCommit={(version) => onChange({ ...data, version, items })} />
        <InlineText tag="small" className="ng-dp-muted" value={data.date ?? DEFAULT_CHANGELOG.date} onCommit={(date) => onChange({ ...data, date, items })} />
      </div>
      <div className="ng-dp-stack" style={{ marginTop: 8 }}>
        {items.map((it, i) => (
          <div key={i} className="ng-dp-list-row">
            <button
              type="button"
              className="ng-dp-pill is-active"
              onClick={() => update(i, { kind: kinds[(kinds.indexOf(it.kind || 'Added') + 1) % kinds.length] })}
            >
              {it.kind || 'Added'}
            </button>
            <div style={{ flex: 1 }}>
              <InlineText tag="span" value={it.text} onCommit={(text) => update(i, { text })} />
            </div>
            {items.length > 1 && (
              <button type="button" className="ng-dp-mini-x" onClick={() => onChange({ ...data, items: items.filter((_, k) => k !== i) })}>×</button>
            )}
          </div>
        ))}
        <button type="button" className="ng-dp-add-row" onClick={() => onChange({ ...data, items: [...items, { kind: 'Added', text: 'New change' }] })}>
          + Add Release Note
        </button>
      </div>
    </div>
  );
};

/* ── 10. Terminal (Shift+Enter / Enter adds a new line, no +Line button) ── */
const DEFAULT_TERMINAL = {
  title: 'bash',
  lines: '$ npm install nextgen-block-editor\n✓ Installed successfully in 1.2s',
};

const DirectTerminalEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const title = data.title ?? DEFAULT_TERMINAL.title;
  const rawLines: string[] = Array.isArray(data.lines)
    ? data.lines.map(String)
    : typeof data.lines === 'string' && data.lines.length > 0
      ? data.lines.split('\n')
      : DEFAULT_TERMINAL.lines.split('\n');

  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const saveLines = (next: string[], nextTitle = title) =>
    onChange({ ...data, title: nextTitle, lines: next.join('\n') });

  return (
    <div className="ng-terminal">
      <div className="ng-term-head">
        <span className="ng-term-dots">
          <i /><i /><i />
        </span>
        <InlineText tag="small" value={title} onCommit={(t) => saveLines(rawLines, t)} />
      </div>
      <div className="ng-term-body">
        {rawLines.map((line, i) => (
          <div key={i} className={`ng-term-line ${line.trim().startsWith('$') ? 'is-cmd' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              className="ng-dp-ft-input"
              style={{ flex: 1, color: 'inherit', padding: '2px 6px' }}
              value={line}
              placeholder="$ command (Shift+Enter for new line)"
              onChange={(e) => saveLines(rawLines.map((x, k) => (k === i ? e.target.value : x)))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const next = [...rawLines];
                  next.splice(i + 1, 0, '$ ');
                  saveLines(next);
                  requestAnimationFrame(() => {
                    const nextEl = inputRefs.current[i + 1];
                    nextEl?.focus();
                  });
                } else if (e.key === 'Backspace' && line === '' && rawLines.length > 1) {
                  e.preventDefault();
                  saveLines(rawLines.filter((_, k) => k !== i));
                  requestAnimationFrame(() => {
                    const prevEl = inputRefs.current[Math.max(0, i - 1)];
                    prevEl?.focus();
                  });
                }
              }}
            />
            {rawLines.length > 1 && (
              <button type="button" className="ng-dp-mini-x" onClick={() => saveLines(rawLines.filter((_, k) => k !== i))}>×</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── 11. Code Group (Edit mode matches sleek preview 1:1) ───────── */
const DirectCodeGroupEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const tabs: Array<{ label: string; code: string }> =
    Array.isArray(data.tabs) && data.tabs.length
      ? data.tabs
      : [
          { label: 'npm', code: 'npm install nextgen-block-editor' },
          { label: 'pnpm', code: 'pnpm add nextgen-block-editor' },
        ];
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const safe = Math.min(active, tabs.length - 1);
  const update = (i: number, patch: Partial<{ label: string; code: string }>) =>
    onChange({ ...data, tabs: tabs.map((t, k) => (k === i ? { ...t, ...patch } : t)) });

  return (
    <div className="ng-code-group ng-cg-unified">
      <div className="ng-cg-bar">
        <div className="ng-dp-tabs ng-cg-tabs-row">
          {tabs.map((t, i) => (
            <div
              key={i}
              className={`ng-dp-tab ${i === safe ? 'is-active' : ''}`}
              onClick={() => setActive(i)}
            >
              <InlineText tag="span" value={t.label} onCommit={(label) => update(i, { label })} />
              {tabs.length > 1 && i === safe && (
                <button
                  type="button"
                  className="ng-dp-mini-x"
                  title="Remove tab"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange({ ...data, tabs: tabs.filter((_, k) => k !== i) });
                    setActive(Math.max(0, i - 1));
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            className="ng-dp-pill is-dashed"
            title="Add code tab"
            onClick={() => {
              onChange({ ...data, tabs: [...tabs, { label: 'yarn', code: 'yarn add nextgen-block-editor' }] });
              setActive(tabs.length);
            }}
          >
            + Tab
          </button>
        </div>
        <button
          type="button"
          className="ng-cg-copy"
          onClick={() => {
            navigator.clipboard?.writeText(tabs[safe]?.code || '').catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="ng-cg-body">
        <textarea
          className="ng-cg-code-area"
          rows={Math.max(2, (tabs[safe]?.code || '').split('\n').length)}
          value={tabs[safe]?.code || ''}
          spellCheck={false}
          onChange={(e) => update(safe, { code: e.target.value })}
        />
      </div>
    </div>
  );
};

/* ── 12. API Endpoint ───────────────────────────────────────────── */
const DirectApiEndpointEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
  const method = data.method || 'GET';
  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar">
        <div className="ng-dp-pills" style={{ flex: 1 }}>
          <button
            type="button"
            className="ng-dp-pill is-active"
            onClick={() => onChange({ ...data, method: methods[(methods.indexOf(method) + 1) % methods.length] })}
          >
            {method}
          </button>
          <InlineText tag="code" value={data.url || '/api/v1/documents'} onCommit={(url) => onChange({ ...data, url })} />
        </div>
      </div>
      <InlineText
        tag="p"
        className="ng-dp-muted"
        value={data.description || 'Fetch all published documents for the active workspace.'}
        onCommit={(description) => onChange({ ...data, description })}
      />
      <InlineText
        tag="pre"
        className="ng-dp-code-pre"
        value={data.body || '{\n  "status": "ok"\n}'}
        onCommit={(body) => onChange({ ...data, body })}
      />
    </div>
  );
};

/* ── 13. Env Diff ───────────────────────────────────────────────── */
const DirectEnvDiffEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-two-col">
    <div className="ng-dp-card">
      <InlineText tag="strong" value={data.leftLabel || 'Development (.env.local)'} onCommit={(leftLabel) => onChange({ ...data, leftLabel })} />
      <InlineText tag="pre" className="ng-dp-code-pre" value={data.leftEnv || 'API_URL=http://localhost:3000\nDEBUG=true'} onCommit={(leftEnv) => onChange({ ...data, leftEnv })} />
    </div>
    <div className="ng-dp-card">
      <InlineText tag="strong" value={data.rightLabel || 'Production (.env.prod)'} onCommit={(rightLabel) => onChange({ ...data, rightLabel })} />
      <InlineText tag="pre" className="ng-dp-code-pre" value={data.rightEnv || 'API_URL=https://api.example.com\nDEBUG=false'} onCommit={(rightEnv) => onChange({ ...data, rightEnv })} />
    </div>
  </div>
);

/* ── 14. Browser Support ────────────────────────────────────────── */
const DirectBrowserSupportEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card">
    <InlineText tag="strong" value={data.feature || 'CSS Container Queries'} onCommit={(feature) => onChange({ ...data, feature })} />
    <div className="ng-dp-grid-auto" style={{ marginTop: 8 }}>
      {(['chrome', 'firefox', 'safari', 'edge'] as const).map((b) => (
        <div key={b} className="ng-dp-tile ng-dp-center">
          <small className="ng-dp-muted" style={{ textTransform: 'capitalize' }}>{b}</small>
          <InlineText tag="strong" value={data[b] || '105+'} onCommit={(v) => onChange({ ...data, [b]: v })} />
        </div>
      ))}
    </div>
  </div>
);

/* ── 15. File Tree (Add Folders/Files Inside Any Folder OR Outside) */
const DEFAULT_FILE_TREE = {
  root: 'project/',
  tree: 'src/\n  components/\n    Editor.tsx\n  main.tsx',
};

const DirectFileTreeEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const rootName = data.root ?? DEFAULT_FILE_TREE.root;
  const rawTree = typeof data.tree === 'string' && data.tree.trim() ? data.tree : DEFAULT_FILE_TREE.tree;
  const lines = rawTree.split('\n');
  const save = (nextLines: string[], nextRoot = rootName) =>
    onChange({ ...data, root: nextRoot, tree: nextLines.join('\n') });

  const getIndent = (line: string) => {
    const m = line.match(/^(\s*)/);
    return m ? m[1].length : 0;
  };

  const insertInside = (idx: number, entry: string) => {
    const parentIndent = getIndent(lines[idx]);
    const child = `${' '.repeat(parentIndent + 2)}${entry}`;
    const next = [...lines];
    next.splice(idx + 1, 0, child);
    save(next);
  };

  const shiftIndent = (idx: number, delta: number) => {
    const cur = lines[idx];
    const curIndent = getIndent(cur);
    const nextIndent = Math.max(0, curIndent + delta);
    const clean = cur.trimStart();
    save(lines.map((x, k) => (k === idx ? `${' '.repeat(nextIndent)}${clean}` : x)));
  };

  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar" style={{ marginBottom: 8 }}>
        <div className="ng-dp-list-row" style={{ fontFamily: 'var(--ng-font-mono, monospace)', fontSize: 13 }}>
          <span>📁</span>
          <InlineText
            tag="strong"
            value={rootName}
            placeholder="project/"
            onCommit={(r) => save(lines, r)}
          />
        </div>
        <div className="ng-dp-pills">
          <button
            type="button"
            className="ng-dp-pill is-dashed"
            title="Add top-level folder"
            onClick={() => save([...lines, 'new-folder/'])}
          >
            + Folder
          </button>
          <button
            type="button"
            className="ng-dp-pill is-dashed"
            title="Add top-level file"
            onClick={() => save([...lines, 'new-file.ts'])}
          >
            + File
          </button>
        </div>
      </div>
      <div className="ng-dp-stack">
        {lines.map((line, i) => {
          const indent = getIndent(line);
          const clean = line.trimStart();
          const isDir = clean.trim().endsWith('/');
          return (
            <div
              key={i}
              className="ng-dp-list-row ng-dp-ft-row"
              style={{
                paddingLeft: `${Math.min(indent * 8, 96)}px`,
                fontFamily: 'var(--ng-font-mono, monospace)',
                fontSize: 13,
              }}
            >
              <span>{isDir ? '📁' : '📄'}</span>
              <input
                type="text"
                className="ng-dp-ft-input"
                value={clean}
                placeholder="name.ts # optional comment"
                onChange={(e) =>
                  save(lines.map((x, k) => (k === i ? `${' '.repeat(indent)}${e.target.value}` : x)))
                }
              />
              <div className="ng-dp-ft-actions">
                <button
                  type="button"
                  className="ng-db-icon-btn"
                  title="Outdent (move outside folder)"
                  onClick={() => shiftIndent(i, -2)}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="ng-db-icon-btn"
                  title="Indent (move inside folder)"
                  onClick={() => shiftIndent(i, 2)}
                >
                  →
                </button>
                {isDir && (
                  <>
                    <button
                      type="button"
                      className="ng-db-icon-btn"
                      title="Add folder inside"
                      onClick={() => insertInside(i, 'subfolder/')}
                    >
                      +📁
                    </button>
                    <button
                      type="button"
                      className="ng-db-icon-btn"
                      title="Add file inside"
                      onClick={() => insertInside(i, 'file.ts')}
                    >
                      +📄
                    </button>
                  </>
                )}
                {lines.length > 1 && (
                  <button
                    type="button"
                    className="ng-dp-mini-x"
                    title="Remove entry"
                    onClick={() => save(lines.filter((_, k) => k !== i))}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── 16. Code Diff ──────────────────────────────────────────────── */
const DirectDiffEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card">
    <InlineText tag="small" className="ng-dp-muted" value={data.filename || 'editor.ts'} onCommit={(filename) => onChange({ ...data, filename })} />
    <div className="ng-dp-two-col" style={{ marginTop: 6 }}>
      <div className="ng-dp-diff-pane is-del">
        <small>− Before</small>
        <InlineText tag="pre" className="ng-dp-code-pre" value={data.before || 'const mode = "form";'} onCommit={(before) => onChange({ ...data, before })} />
      </div>
      <div className="ng-dp-diff-pane is-add">
        <small>+ After</small>
        <InlineText tag="pre" className="ng-dp-code-pre" value={data.after || 'const mode = "direct-preview";'} onCommit={(after) => onChange({ ...data, after })} />
      </div>
    </div>
  </div>
);

/* ── 17. LaTeX Math ─────────────────────────────────────────────── */
const DirectLatexEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card ng-dp-center">
    <small className="ng-dp-muted">LaTeX Formula (click to edit)</small>
    <InlineText
      tag="code"
      className="ng-dp-math-box"
      value={data.tex || 'E = mc^2'}
      onCommit={(tex) => onChange({ ...data, tex })}
    />
  </div>
);

/* ── 18. Mermaid Diagram ────────────────────────────────────────── */
const DirectMermaidEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card">
    <div className="ng-dp-topbar">
      <strong style={{ fontSize: 13 }}>Mermaid Diagram</strong>
      <InlineText tag="small" className="ng-dp-muted" value={data.caption || 'Flowchart'} onCommit={(caption) => onChange({ ...data, caption })} />
    </div>
    <InlineText
      tag="pre"
      className="ng-dp-code-pre"
      value={data.code || 'graph LR\n  A[Click Preview] --> B[Edit Inline]\n  B --> C[Instant Save]'}
      onCommit={(code) => onChange({ ...data, code })}
    />
  </div>
);

/* ── 19. Chart ──────────────────────────────────────────────────── */
const DirectChartEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const points: Array<{ label: string; value: number }> =
    Array.isArray(data.points) && data.points.length
      ? data.points
      : [
          { label: 'Jan', value: 40 },
          { label: 'Feb', value: 65 },
          { label: 'Mar', value: 90 },
        ];
  const max = Math.max(1, ...points.map((p) => Number(p.value) || 0));
  const update = (i: number, patch: Partial<{ label: string; value: number }>) =>
    onChange({ ...data, points: points.map((p, k) => (k === i ? { ...p, ...patch } : p)) });

  return (
    <div className="ng-dp-card">
      <InlineText tag="strong" value={data.title || 'Monthly Growth'} onCommit={(title) => onChange({ ...data, title })} />
      <div className="ng-dp-chart-bars">
        {points.map((p, i) => (
          <div key={i} className="ng-dp-bar-col">
            <div className="ng-dp-bar-track">
              <div className="ng-dp-bar-fill" style={{ height: `${Math.round(((Number(p.value) || 0) / max) * 100)}%` }} />
            </div>
            <InlineText
              tag="small"
              value={String(p.value)}
              onCommit={(v) => update(i, { value: Number(v.replace(/[^\d.-]/g, '')) || 0 })}
            />
            <InlineText tag="small" className="ng-dp-muted" value={p.label} onCommit={(label) => update(i, { label })} />
          </div>
        ))}
        <button
          type="button"
          className="ng-dp-pill is-dashed"
          onClick={() => onChange({ ...data, points: [...points, { label: 'New', value: 50 }] })}
        >
          + Bar
        </button>
      </div>
    </div>
  );
};

let registered = false;

const svg = (inner: string) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export function registerDirectDevAndContentBlocks(): void {
  if (registered) return;
  registered = true;

  // Keep structured dev/data blocks (apiEndpoint, envDiff, browserSupport, diff, latex, mermaid, chart)
  // on their built-in editors; register direct-preview editorial & dev showcase blocks with crisp icons.
  const list: Array<{ type: string; label: string; icon: string; defaultData?: Record<string, any>; Editor: React.FC<any>; toHtml?: (d: Record<string, any>) => string }> = [
    { type: 'callout', label: 'Callout', icon: svg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'), defaultData: { icon: '💡', title: 'Pro Tip', text: 'Click anywhere inside this callout to edit directly.' }, Editor: DirectCalloutEditor },
    { type: 'alert', label: 'Alert', icon: svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'), defaultData: { variant: 'info', title: 'Heads up', message: 'Important notice rendered directly in preview.', text: 'Important notice rendered directly in preview.' }, Editor: DirectAlertEditor },
    { type: 'pullquote', label: 'Pull Quote', icon: svg('<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>'), Editor: DirectPullQuoteEditor },
    { type: 'dialogue', label: 'Dialogue', icon: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><line x1="7" y1="10" x2="17" y2="10"/><line x1="7" y1="14" x2="13" y2="14"/>'), Editor: DirectDialogueEditor },
    { type: 'badges', label: 'Badges', icon: svg('<path d="M12 2 15 8l6 1-4.5 4.5L18 20l-6-3-6 3 1.5-6.5L3 9l6-1z"/>'), defaultData: { items: DEFAULT_BADGES }, Editor: DirectBadgesEditor },
    { type: 'tags', label: 'Tags', icon: svg('<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><line x1="7" y1="7" x2="7.01" y2="7"/>'), Editor: DirectTagsEditor },
    {
      type: 'hotkey',
      label: 'Hotkey',
      icon: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 16h8"/>'),
      Editor: DirectHotkeyEditor,
      toHtml: (d: Record<string, any>) => {
        const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
        const keys: string[] = Array.isArray(d.keys) && d.keys.length ? d.keys : ['Ctrl', 'K'];
        const keysHtml = keys
          .map((k) => `<kbd class="ng-dp-kbd">${esc(String(k))}</kbd>`)
          .join('<span class="ng-dp-kbd-plus">+</span>');
        const label = d.label ? `<span class="ng-dp-muted">${esc(String(d.label))}</span>` : '';
        return `<div class="ng-dp-card ng-dp-topbar"><div class="ng-dp-pills ng-dp-hotkey-row">${keysHtml}</div>${label}</div>`;
      },
    },
    { type: 'footnotes', label: 'Footnotes', icon: svg('<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="12" y2="18"/>'), Editor: DirectFootnotesEditor },
    { type: 'changelog', label: 'Changelog', icon: svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'), defaultData: DEFAULT_CHANGELOG, Editor: DirectChangelogEditor },
    { type: 'terminal', label: 'Terminal', icon: svg('<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>'), defaultData: DEFAULT_TERMINAL, Editor: DirectTerminalEditor },
    { type: 'codeGroup', label: 'Code Group', icon: svg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>'), Editor: DirectCodeGroupEditor },
    { type: 'fileTree', label: 'File Tree', icon: svg('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'), defaultData: DEFAULT_FILE_TREE, Editor: DirectFileTreeEditor },
  ];

  list.forEach((def) => {
    registerBlock({ type: def.type, label: def.label, icon: def.icon, defaultData: def.defaultData || {}, Editor: def.Editor, toHtml: def.toHtml });
  });
}
