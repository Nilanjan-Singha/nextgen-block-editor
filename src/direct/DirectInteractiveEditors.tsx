import React, { useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';
import { MediaUrlDialog } from './DirectMediaEditors';

const InlineText: React.FC<{
  value: string;
  placeholder?: string;
  className?: string;
  tag?: 'div' | 'span' | 'h3' | 'h4' | 'p' | 'strong' | 'small';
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
        if (tag !== 'p' && tag !== 'div' && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
};

/* ── 1. Stats ───────────────────────────────────────────────────── */
const DirectStatsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const stats: Array<{ value: string; label: string; delta?: string }> =
    Array.isArray(data.stats) && data.stats.length
      ? data.stats
      : [
          { value: '99.9%', label: 'Uptime', delta: '+0.4%' },
          { value: '42k', label: 'Active Users', delta: '+18%' },
          { value: '12ms', label: 'P95 Latency', delta: '-6ms' },
        ];
  const update = (i: number, patch: Record<string, string>) =>
    onChange({ ...data, stats: stats.map((s, k) => (k === i ? { ...s, ...patch } : s)) });

  return (
    <div className="ng-dp-grid-auto">
      {stats.map((s, i) => (
        <div key={i} className="ng-dp-tile">
          {stats.length > 1 && (
            <button
              type="button"
              className="ng-direct-tile-del"
              onClick={() => onChange({ ...data, stats: stats.filter((_, k) => k !== i) })}
            >
              ×
            </button>
          )}
          <InlineText
            tag="h3"
            className="ng-dp-stat-val"
            value={s.value}
            placeholder="0"
            onCommit={(value) => update(i, { value })}
          />
          <InlineText
            tag="small"
            className="ng-dp-muted"
            value={s.label}
            placeholder="Metric..."
            onCommit={(label) => update(i, { label })}
          />
          <InlineText
            tag="span"
            className="ng-dp-badge"
            value={s.delta || '+0%'}
            placeholder="+0%"
            onCommit={(delta) => update(i, { delta })}
          />
        </div>
      ))}
      <div
        role="button"
        tabIndex={0}
        className="ng-direct-grid-add"
        onClick={() => onChange({ ...data, stats: [...stats, { value: '100', label: 'New KPI', delta: '+5%' }] })}
      >
        <span className="ng-direct-bento-plus">+</span>
        <span className="ng-direct-grid-add-label">Add stat</span>
      </div>
    </div>
  );
};

/* ── 2. Pricing Table ───────────────────────────────────────────── */
const DirectPricingEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const tiers: Array<{ name: string; monthly: string; yearly: string; features: string[]; cta: string; popular?: boolean }> =
    Array.isArray(data.tiers) && data.tiers.length
      ? data.tiers
      : [
          { name: 'Starter', monthly: '$12', yearly: '$9', features: ['10 Projects', 'Community Support'], cta: 'Get Started' },
          { name: 'Pro', monthly: '$29', yearly: '$22', features: ['Unlimited Projects', 'Priority Support', 'Custom Domain'], cta: 'Upgrade', popular: true },
        ];
  const update = (i: number, patch: Record<string, any>) =>
    onChange({ ...data, tiers: tiers.map((t, k) => (k === i ? { ...t, ...patch } : t)) });

  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar">
        <div className="ng-dp-pills">
          <button type="button" className={`ng-dp-pill ${billing === 'monthly' ? 'is-active' : ''}`} onClick={() => setBilling('monthly')}>Monthly</button>
          <button type="button" className={`ng-dp-pill ${billing === 'yearly' ? 'is-active' : ''}`} onClick={() => setBilling('yearly')}>Yearly</button>
        </div>
      </div>
      <div className="ng-dp-grid-auto">
        {tiers.map((t, i) => (
          <div key={i} className={`ng-dp-tile ${t.popular ? 'is-featured' : ''}`}>
            {tiers.length > 1 && (
              <button type="button" className="ng-direct-tile-del" onClick={() => onChange({ ...data, tiers: tiers.filter((_, k) => k !== i) })}>×</button>
            )}
            <div className="ng-dp-topbar">
              <InlineText tag="strong" value={t.name} placeholder="Tier..." onCommit={(name) => update(i, { name })} />
              <button type="button" className={`ng-dp-pill ${t.popular ? 'is-active' : ''}`} onClick={() => update(i, { popular: !t.popular })}>★</button>
            </div>
            <InlineText
              tag="h3"
              className="ng-dp-stat-val"
              value={billing === 'monthly' ? t.monthly : t.yearly}
              placeholder="$0"
              onCommit={(val) => update(i, { [billing]: val })}
            />
            <div className="ng-dp-stack" style={{ margin: '8px 0' }}>
              {(t.features || []).map((f, fi) => (
                <div key={fi} className="ng-dp-list-row">
                  <span>✓</span>
                  <InlineText
                    tag="span"
                    value={f}
                    placeholder="Feature..."
                    onCommit={(v) => update(i, { features: t.features.map((x, fk) => (fk === fi ? v : x)) })}
                  />
                </div>
              ))}
              <button type="button" className="ng-dp-pill is-dashed" onClick={() => update(i, { features: [...(t.features || []), 'New feature'] })}>
                + Feature
              </button>
            </div>
            <div className="ng-dp-cta-btn">
              <InlineText tag="span" value={t.cta || 'Choose'} onCommit={(cta) => update(i, { cta })} />
            </div>
          </div>
        ))}
        <div
          role="button"
          tabIndex={0}
          className="ng-direct-grid-add"
          onClick={() =>
            onChange({
              ...data,
              tiers: [...tiers, { name: 'Enterprise', monthly: '$99', yearly: '$79', features: ['Dedicated SLA'], cta: 'Contact Us' }],
            })
          }
        >
          <span className="ng-direct-bento-plus">+</span>
          <span className="ng-direct-grid-add-label">Add tier</span>
        </div>
      </div>
    </div>
  );
};

/* ── 3. Comparison Matrix ───────────────────────────────────────── */
const DirectComparisonMatrixEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const brands: string[] = Array.isArray(data.brands) && data.brands.length ? data.brands : ['NextGen', 'Legacy'];
  const rows: Array<{ feature: string; values: string[] }> =
    Array.isArray(data.rows) && data.rows.length
      ? data.rows
      : [
          { feature: 'Direct Preview', values: ['✓', '✗'] },
          { feature: 'Drag & Drop', values: ['✓', 'Partial'] },
        ];
  const cycle = (v: string) => (v === '✓' ? '✗' : v === '✗' ? 'Partial' : '✓');

  return (
    <div className="ng-dp-card">
      <table className="ng-dp-table">
        <thead>
          <tr>
            <th>Feature</th>
            {brands.map((b, bi) => (
              <th key={bi}>
                <InlineText
                  tag="span"
                  value={b}
                  onCommit={(v) => onChange({ ...data, brands: brands.map((x, k) => (k === bi ? v : x)) })}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri}>
              <td>
                <InlineText
                  tag="span"
                  value={r.feature}
                  onCommit={(feature) => onChange({ ...data, rows: rows.map((x, k) => (k === ri ? { ...x, feature } : x)) })}
                />
              </td>
              {brands.map((_, bi) => {
                const cell = r.values?.[bi] || '✓';
                return (
                  <td key={bi}>
                    <button
                      type="button"
                      className="ng-dp-pill"
                      onClick={() =>
                        onChange({
                          ...data,
                          rows: rows.map((x, k) =>
                            k === ri
                              ? { ...x, values: brands.map((__, ci) => (ci === bi ? cycle(cell) : x.values?.[ci] || '✓')) }
                              : x
                          ),
                        })
                      }
                    >
                      {cell}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        className="ng-dp-add-row"
        style={{ marginTop: 8 }}
        onClick={() => onChange({ ...data, rows: [...rows, { feature: 'New Feature', values: brands.map(() => '✓') }] })}
      >
        + Add Row
      </button>
    </div>
  );
};

/* ── 4. Newsletter CTA ──────────────────────────────────────────── */
const DirectNewsletterEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card ng-dp-center">
    <InlineText tag="h3" value={data.title || 'Stay in the loop'} onCommit={(title) => onChange({ ...data, title })} />
    <InlineText
      tag="p"
      className="ng-dp-muted"
      value={data.subtitle || 'Weekly product updates, zero spam.'}
      onCommit={(subtitle) => onChange({ ...data, subtitle })}
    />
    <div className="ng-dp-newsletter-bar">
      <div className="ng-dp-fake-input">
        <InlineText
          tag="span"
          value={data.placeholder || 'you@example.com'}
          onCommit={(placeholder) => onChange({ ...data, placeholder })}
        />
      </div>
      <div className="ng-dp-cta-btn">
        <InlineText
          tag="span"
          value={data.buttonText || 'Subscribe'}
          onCommit={(buttonText) => onChange({ ...data, buttonText })}
        />
      </div>
    </div>
  </div>
);

/* ── 5. CTA Button ──────────────────────────────────────────────── */
const DirectButtonEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [dlg, setDlg] = useState(false);
  return (
    <div className="ng-dp-card ng-dp-topbar">
      <div className="ng-dp-cta-btn">
        <InlineText tag="span" value={data.text || 'Get Started'} onCommit={(text) => onChange({ ...data, text })} />
      </div>
      <button type="button" className="ng-direct-media-pill" onClick={() => setDlg(true)}>
        🔗 {data.url || 'Set Link URL'}
      </button>
      {dlg && (
        <MediaUrlDialog
          title="Set Button Link URL"
          placeholder="https://..."
          initialUrl={data.url || ''}
          accept=""
          onSave={(url) => onChange({ ...data, url })}
          onClose={() => setDlg(false)}
        />
      )}
    </div>
  );
};

/* ── 6. Countdown ───────────────────────────────────────────────── */
const DirectCountdownEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const target = data.targetDate || new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 16);
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const d = Math.floor(diff / 86400_000);
  const h = Math.floor((diff % 86400_000) / 3600_000);
  const m = Math.floor((diff % 3600_000) / 60_000);
  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar">
        <InlineText tag="strong" value={data.title || 'Launch Countdown'} onCommit={(title) => onChange({ ...data, title })} />
        <input
          type="datetime-local"
          className="ng-dp-date-pill"
          value={target}
          onChange={(e) => onChange({ ...data, targetDate: e.target.value })}
        />
      </div>
      <div className="ng-dp-countdown-row">
        {[
          { n: d, l: 'Days' },
          { n: h, l: 'Hours' },
          { n: m, l: 'Mins' },
        ].map((u) => (
          <div key={u.l} className="ng-dp-tile ng-dp-center">
            <strong className="ng-dp-stat-val">{String(u.n).padStart(2, '0')}</strong>
            <small className="ng-dp-muted">{u.l}</small>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── 7. Progress Bar (Multiple bars, auto colors, no slider, optional labels) ── */
const PROGRESS_AUTO_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#8b5cf6', '#ef4444'];

interface ProgressBarItem {
  label?: string;
  value: number;
  color: string;
}

const DirectProgressBarEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const bars: ProgressBarItem[] =
    Array.isArray(data.bars) && data.bars.length
      ? data.bars
      : [
          {
            label: typeof data.label === 'string' ? data.label : 'Milestone Progress',
            value: typeof data.value === 'number' ? data.value : 68,
            color: PROGRESS_AUTO_COLORS[0],
          },
        ];

  const commit = (next: ProgressBarItem[]) =>
    onChange({ ...data, bars: next, label: next[0]?.label || '', value: next[0]?.value ?? 0 });

  const updateBar = (i: number, patch: Partial<ProgressBarItem>) =>
    commit(bars.map((b, k) => (k === i ? { ...b, ...patch } : b)));

  return (
    <div className="ng-dp-card ng-dp-progress-multi">
      <div className="ng-dp-stack" style={{ gap: 12 }}>
        {bars.map((b, i) => {
          const pct = Math.max(0, Math.min(100, Number(b.value) || 0));
          const color = b.color || PROGRESS_AUTO_COLORS[i % PROGRESS_AUTO_COLORS.length];
          return (
            <div key={i} className="ng-dp-progress-row">
              <div className="ng-dp-topbar" style={{ marginBottom: 5 }}>
                <InlineText
                  tag="strong"
                  value={b.label ?? ''}
                  placeholder="Optional label..."
                  onCommit={(label) => updateBar(i, { label })}
                />
                <div className="ng-dp-pills" style={{ gap: 6 }}>
                  <input
                    type="color"
                    className="ng-db-color-input"
                    title="Bar color"
                    value={color}
                    onClick={(e) => e.stopPropagation()}
                    onInput={(e) => updateBar(i, { color: (e.target as HTMLInputElement).value })}
                    onChange={(e) => updateBar(i, { color: e.target.value })}
                  />
                  <label className="ng-dp-pct-box">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className="ng-dp-pct-input"
                      value={pct}
                      onChange={(e) =>
                        updateBar(i, { value: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })
                      }
                    />
                    <span>%</span>
                  </label>
                  {bars.length > 1 && (
                    <button
                      type="button"
                      className="ng-dp-mini-x"
                      title="Remove bar"
                      onClick={() => commit(bars.filter((_, k) => k !== i))}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <div
                className="ng-dp-progress-track"
                title="Click on the bar to set percentage"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nextPct = Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100);
                  updateBar(i, { value: Math.max(0, Math.min(100, nextPct)) });
                }}
              >
                <div className="ng-dp-progress-fill" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        className="ng-dp-pill is-dashed"
        style={{ marginTop: 10 }}
        onClick={() =>
          commit([
            ...bars,
            {
              label: `Track ${bars.length + 1}`,
              value: 50,
              color: PROGRESS_AUTO_COLORS[bars.length % PROGRESS_AUTO_COLORS.length],
            },
          ])
        }
      >
        + Add Progress Bar
      </button>
    </div>
  );
};

/* ── 8. Star Rating ─────────────────────────────────────────────── */
const DirectStarRatingEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const score = Number(data.score ?? 4);
  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar">
        <InlineText tag="strong" value={data.title || 'Product Rating'} onCommit={(title) => onChange({ ...data, title })} />
        <div className="ng-dp-stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`ng-dp-star ${n <= score ? 'is-on' : ''}`}
              onClick={() => onChange({ ...data, score: n })}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <InlineText
        tag="p"
        className="ng-dp-muted"
        value={data.verdict || 'Click the stars above or edit this review summary inline.'}
        onCommit={(verdict) => onChange({ ...data, verdict })}
      />
    </div>
  );
};

/* ── 9. Poll ────────────────────────────────────────────────────── */
const DirectPollEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const options: Array<{ label: string; votes?: number }> =
    Array.isArray(data.options) && data.options.length
      ? data.options
      : [
          { label: 'Direct Preview Editing', votes: 14 },
          { label: 'Traditional Forms', votes: 2 },
        ];
  const total = Math.max(1, options.reduce((s, o) => s + (o.votes || 0), 0));
  return (
    <div className="ng-dp-card">
      <InlineText tag="strong" value={data.question || 'Which editor workflow do you prefer?'} onCommit={(question) => onChange({ ...data, question })} />
      <div className="ng-dp-stack" style={{ marginTop: 10 }}>
        {options.map((o, i) => {
          const pct = Math.round(((o.votes || 0) / total) * 100);
          return (
            <div key={i} className="ng-dp-poll-opt">
              <div className="ng-dp-poll-fill" style={{ width: `${pct}%` }} />
              <div className="ng-dp-poll-inner">
                <InlineText
                  tag="span"
                  value={o.label}
                  onCommit={(label) => onChange({ ...data, options: options.map((x, k) => (k === i ? { ...x, label } : x)) })}
                />
                <div className="ng-dp-pills">
                  <button
                    type="button"
                    className="ng-dp-pill"
                    onClick={() =>
                      onChange({
                        ...data,
                        options: options.map((x, k) => (k === i ? { ...x, votes: (x.votes || 0) + 1 } : x)),
                      })
                    }
                  >
                    +1 ({pct}%)
                  </button>
                  {options.length > 2 && (
                    <button type="button" className="ng-dp-mini-x" onClick={() => onChange({ ...data, options: options.filter((_, k) => k !== i) })}>×</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <button
          type="button"
          className="ng-dp-add-row"
          onClick={() => onChange({ ...data, options: [...options, { label: `Option ${options.length + 1}`, votes: 0 }] })}
        >
          + Add Poll Option
        </button>
      </div>
    </div>
  );
};

/* ── 10. FAQ (Accordion-style UI with collapsible items) ────────── */
const DEFAULT_FAQ = [
  { question: 'How does direct editing work?', answer: 'Click any question to expand its answer, or click Edit to update questions and answers inline.' },
  { question: 'Can I add more items?', answer: 'Yes — click Edit and use the + Add FAQ Item button below.' },
];

const DirectFaqEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [open, setOpen] = useState<number | null>(0);
  const [editing, setEditing] = useState(false);
  const items: Array<{ question: string; answer: string }> =
    Array.isArray(data.items) && data.items.length ? data.items : DEFAULT_FAQ;
  const update = (i: number, patch: Record<string, string>) =>
    onChange({ ...data, items: items.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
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
          <div className="ng-dp-acc-head" onClick={() => setOpen(open === i ? null : i)}>
            <span>{open === i ? '▾' : '▸'}</span>
            <div style={{ flex: 1 }} onClick={(e) => editing && e.stopPropagation()}>
              {editing ? (
                <InlineText tag="strong" value={it.question} placeholder="Question..." onCommit={(question) => update(i, { question })} />
              ) : (
                <strong>{it.question || 'Untitled question'}</strong>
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
                <div className="ng-dp-faq-ans">
                  <InlineText tag="p" className="ng-dp-muted" value={it.answer} placeholder="Answer..." onCommit={(answer) => update(i, { answer })} />
                </div>
              ) : (
                <div className="ng-dp-faq-ans">
                  <p className="ng-dp-preview-p ng-dp-muted">{it.answer}</p>
                </div>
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
            onChange({ ...data, items: [...items, { question: 'New Question?', answer: 'Answer...' }] });
            setOpen(items.length);
          }}
        >
          + Add FAQ
        </button>
      )}
    </div>
  );
};

/* ── 11. Quiz ───────────────────────────────────────────────────── */
const DirectQuizEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const options: string[] = Array.isArray(data.options) && data.options.length ? data.options : ['Option A', 'Option B', 'Option C'];
  const correctIndex = Number(data.correctIndex ?? 0);
  return (
    <div className="ng-dp-card">
      <InlineText tag="strong" value={data.question || 'What is the capital of France?'} onCommit={(question) => onChange({ ...data, question })} />
      <div className="ng-dp-stack" style={{ marginTop: 10 }}>
        {options.map((opt, i) => (
          <div key={i} className={`ng-dp-list-row ng-dp-quiz-opt ${i === correctIndex ? 'is-correct' : ''}`}>
            <button type="button" className="ng-dp-pill" onClick={() => onChange({ ...data, correctIndex: i })}>
              {i === correctIndex ? '✓ Correct' : 'Mark'}
            </button>
            <div style={{ flex: 1 }}>
              <InlineText
                tag="span"
                value={opt}
                onCommit={(v) => onChange({ ...data, options: options.map((x, k) => (k === i ? v : x)) })}
              />
            </div>
            {options.length > 2 && (
              <button type="button" className="ng-dp-mini-x" onClick={() => onChange({ ...data, options: options.filter((_, k) => k !== i) })}>×</button>
            )}
          </div>
        ))}
        <button type="button" className="ng-dp-add-row" onClick={() => onChange({ ...data, options: [...options, `Option ${options.length + 1}`] })}>
          + Add Choice
        </button>
      </div>
    </div>
  );
};

/* ── 12 & 13. Flashcards & Flashcard Progress ───────────────────── */
const DirectFlashcardsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const cards: Array<{ front: string; back: string }> =
    Array.isArray(data.cards) && data.cards.length
      ? data.cards
      : [{ front: 'What is WYSIWYG?', back: 'What You See Is What You Get — edit directly in preview.' }];
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const safe = Math.min(idx, cards.length - 1);
  const cur = cards[safe];
  const update = (patch: Partial<{ front: string; back: string }>) =>
    onChange({ ...data, cards: cards.map((c, i) => (i === safe ? { ...c, ...patch } : c)) });

  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar">
        <InlineText tag="strong" value={data.deckTitle || data.title || 'Flashcard Deck'} onCommit={(t) => onChange({ ...data, title: t, deckTitle: t })} />
        <button type="button" className="ng-dp-pill is-active" onClick={() => setFlipped(!flipped)}>
          {flipped ? 'Show Front' : 'Flip Card'}
        </button>
      </div>
      <div className="ng-dp-flashcard-face">
        <small className="ng-dp-muted">{flipped ? 'BACK' : 'FRONT'}</small>
        <InlineText
          tag="h4"
          value={flipped ? cur.back : cur.front}
          placeholder={flipped ? 'Answer...' : 'Prompt...'}
          onCommit={(v) => update(flipped ? { back: v } : { front: v })}
        />
      </div>
      <div className="ng-dp-topbar" style={{ marginTop: 8 }}>
        <div className="ng-dp-pills">
          <button type="button" className="ng-dp-pill" onClick={() => { setIdx((safe - 1 + cards.length) % cards.length); setFlipped(false); }}>←</button>
          <span className="ng-dp-muted" style={{ fontSize: 12 }}>{safe + 1} / {cards.length}</span>
          <button type="button" className="ng-dp-pill" onClick={() => { setIdx((safe + 1) % cards.length); setFlipped(false); }}>→</button>
        </div>
        <button
          type="button"
          className="ng-dp-pill is-dashed"
          onClick={() => {
            onChange({ ...data, cards: [...cards, { front: 'New Front', back: 'New Back' }] });
            setIdx(cards.length);
            setFlipped(false);
          }}
        >
          + Card
        </button>
      </div>
    </div>
  );
};

/* ── 14. Quiz Summary ───────────────────────────────────────────── */
const DirectQuizSummaryEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card ng-dp-center">
    <InlineText tag="h4" value={data.title || 'Quiz Results'} onCommit={(title) => onChange({ ...data, title })} />
    <InlineText tag="h3" className="ng-dp-stat-val" value={data.score || '8 / 10'} onCommit={(score) => onChange({ ...data, score })} />
    <InlineText
      tag="p"
      className="ng-dp-muted"
      value={data.message || 'Great job! Click here to customize the completion message.'}
      onCommit={(message) => onChange({ ...data, message })}
    />
  </div>
);

/* ── 15. Fill in the Blank ──────────────────────────────────────── */
const DirectFillBlankEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card">
    <small className="ng-dp-muted">Wrap blanks in {'{curly braces}'}</small>
    <InlineText
      tag="p"
      value={data.sentence || 'NextGen Editor lets you edit {everything} directly in the {preview}.'}
      onCommit={(sentence) => onChange({ ...data, sentence })}
    />
  </div>
);

/* ── 16. Drag & Match ───────────────────────────────────────────── */
const DirectDragMatchEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const pairs: Array<{ left: string; right: string }> =
    Array.isArray(data.pairs) && data.pairs.length
      ? data.pairs
      : [
          { left: 'HTML', right: 'Structure' },
          { left: 'CSS', right: 'Styling' },
        ];
  const update = (i: number, patch: Record<string, string>) =>
    onChange({ ...data, pairs: pairs.map((p, k) => (k === i ? { ...p, ...patch } : p)) });
  return (
    <div className="ng-dp-card">
      <div className="ng-dp-stack">
        {pairs.map((p, i) => (
          <div key={i} className="ng-dp-two-col">
            <div className="ng-dp-tile">
              <InlineText tag="span" value={p.left} onCommit={(left) => update(i, { left })} />
            </div>
            <div className="ng-dp-tile">
              <InlineText tag="span" value={p.right} onCommit={(right) => update(i, { right })} />
            </div>
          </div>
        ))}
        <button type="button" className="ng-dp-add-row" onClick={() => onChange({ ...data, pairs: [...pairs, { left: 'Term', right: 'Definition' }] })}>
          + Add Match Pair
        </button>
      </div>
    </div>
  );
};

/* ── 17. Kanban Board (With Column Colors) ──────────────────────── */
const KANBAN_DEFAULT_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];
const DEFAULT_KANBAN_COLS = [
  { title: 'To Do', color: '#3b82f6', cards: ['Design spec', 'Review feedback'] },
  { title: 'In Progress', color: '#f59e0b', cards: ['Direct editors'] },
  { title: 'Done', color: '#10b981', cards: ['Bento & Masonry'] },
];

const DirectKanbanEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [editing, setEditing] = useState(false);
  const columns: Array<{ title: string; color?: string; cards: string[] }> =
    Array.isArray(data.columns) && data.columns.length ? data.columns : DEFAULT_KANBAN_COLS;
  const updateCol = (ci: number, patch: Partial<{ title: string; color?: string; cards: string[] }>) =>
    onChange({ ...data, columns: columns.map((c, k) => (k === ci ? { ...c, ...patch } : c)) });

  return (
    <div className="ng-dp-preview-toggle-host">
      <div className="ng-dp-floating-edit-bar">
        <button
          type="button"
          className={`ng-dp-edit-toggle ${editing ? 'is-editing' : ''}`}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
      <div className="ng-dp-grid-3" onClick={() => !editing && setEditing(true)}>
        {columns.map((col, ci) => {
          const colColor = col.color || KANBAN_DEFAULT_COLORS[ci % KANBAN_DEFAULT_COLORS.length];
          return (
            <div
              key={ci}
              className="ng-dp-kanban-col ng-dp-kanban-colored"
              style={{
                borderTop: `3px solid ${colColor}`,
                background: `color-mix(in srgb, ${colColor} 7%, var(--ng-card, #ffffff))`,
              }}
            >
              <div className="ng-dp-topbar" style={{ marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
                  <span className="ng-kanban-dot" style={{ background: colColor }} />
                  {editing ? (
                    <InlineText tag="strong" value={col.title} onCommit={(title) => updateCol(ci, { title })} />
                  ) : (
                    <strong>{col.title}</strong>
                  )}
                </div>
                {editing && (
                  <input
                    type="color"
                    className="ng-db-color-input"
                    title="Column color"
                    value={colColor}
                    onClick={(e) => e.stopPropagation()}
                    onInput={(e) => updateCol(ci, { color: (e.target as HTMLInputElement).value })}
                    onChange={(e) => updateCol(ci, { color: e.target.value })}
                  />
                )}
              </div>
              <div className="ng-dp-stack" style={{ marginTop: 6 }}>
                {(col.cards || []).map((card, ki) => (
                  <div key={ki} className="ng-dp-tile ng-dp-list-row">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {editing ? (
                        <input
                          type="text"
                          className="ng-dp-ft-input"
                          style={{ width: '100%', fontFamily: 'inherit' }}
                          value={card}
                          placeholder="Task title..."
                          onChange={(e) => updateCol(ci, { cards: col.cards.map((x, j) => (j === ki ? e.target.value : x)) })}
                        />
                      ) : (
                        <span className="ng-dp-kanban-text">{card}</span>
                      )}
                    </div>
                    {editing && (
                      <button
                        type="button"
                        className="ng-dp-mini-x"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateCol(ci, { cards: col.cards.filter((_, j) => j !== ki) });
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
                    onClick={(e) => {
                      e.stopPropagation();
                      updateCol(ci, { cards: [...(col.cards || []), 'New task'] });
                    }}
                  >
                    + Card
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

/* ── 17b. Customizable Tracker Board (Magic UI Vibes + Fixed Color Picker) ── */
interface TrackerCol {
  title: string;
  color: string;
  items: Array<{ text: string; done?: boolean }>;
}

const DEFAULT_TRACKER: { title: string; columns: TrackerCol[] } = {
  title: 'Project / Syllabus Tracker',
  columns: [
    { title: 'Module 1', color: '#6366f1', items: [{ text: 'Core fundamentals', done: true }, { text: 'Practice exercises', done: false }] },
    { title: 'Module 2', color: '#0ea5e9', items: [{ text: 'Deep dive & architecture', done: false }] },
    { title: 'Completed', color: '#10b981', items: [{ text: 'Kickoff & setup', done: true }] },
  ],
};

const DirectTrackerEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const title = data.title ?? DEFAULT_TRACKER.title;
  const columns: TrackerCol[] =
    Array.isArray(data.columns) && data.columns.length ? data.columns : DEFAULT_TRACKER.columns;

  const commit = (nextCols: TrackerCol[], nextTitle = title) =>
    onChange({ ...data, title: nextTitle, columns: nextCols });

  const updateCol = (ci: number, patch: Partial<TrackerCol>) =>
    commit(columns.map((c, k) => (k === ci ? { ...c, ...patch } : c)));

  return (
    <div className="ng-dp-tracker-wrap ng-tracker-magic">
      <div className="ng-dp-topbar" style={{ marginBottom: 12 }}>
        <InlineText
          tag="strong"
          className="ng-tracker-heading"
          value={title}
          placeholder="Tracker title (e.g. Syllabus Tracker)..."
          onCommit={(t) => commit(columns, t)}
        />
        <button
          type="button"
          className="ng-dp-pill is-dashed"
          onClick={() =>
            commit([
              ...columns,
              {
                title: `Column ${columns.length + 1}`,
                color: KANBAN_DEFAULT_COLORS[columns.length % KANBAN_DEFAULT_COLORS.length],
                items: [{ text: 'New item', done: false }],
              },
            ])
          }
        >
          + Add Column
        </button>
      </div>
      <div
        className="ng-dp-tracker-grid"
        style={{ gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, columns.length))}, minmax(0, 1fr))` }}
      >
        {columns.map((col, ci) => {
          const colColor = col.color || KANBAN_DEFAULT_COLORS[ci % KANBAN_DEFAULT_COLORS.length];
          const doneCount = (col.items || []).filter((x) => x.done).length;
          const totalCount = (col.items || []).length;
          return (
            <div
              key={ci}
              className="ng-tracker-col-magic"
              style={
                {
                  '--trk-c': colColor,
                } as React.CSSProperties
              }
            >
              <div className="ng-tracker-col-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, flex: 1, minWidth: 0 }}>
                  <span className="ng-kanban-dot" style={{ background: colColor }} />
                  <InlineText
                    tag="strong"
                    value={col.title}
                    placeholder="Column name..."
                    onCommit={(nextName) => updateCol(ci, { title: nextName })}
                  />
                  <span className="ng-tracker-count-pill">
                    {doneCount}/{totalCount}
                  </span>
                </div>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                  onMouseDown={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  <label className="ng-color-dot-picker" style={{ background: colColor }} title="Pick column color">
                    <input
                      type="color"
                      value={colColor}
                      onMouseDown={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => updateCol(ci, { color: e.target.value })}
                    />
                  </label>
                  {columns.length > 1 && (
                    <button
                      type="button"
                      className="ng-dp-mini-x"
                      title="Delete column"
                      onClick={() => commit(columns.filter((_, k) => k !== ci))}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <div className="ng-dp-stack" style={{ gap: 7 }}>
                {(col.items || []).map((item, ii) => (
                  <div key={ii} className={`ng-tracker-card-magic${item.done ? ' is-done' : ''}`}>
                    <input
                      type="checkbox"
                      className="ng-tracker-check"
                      checked={Boolean(item.done)}
                      onChange={() =>
                        updateCol(ci, {
                          items: col.items.map((x, j) => (j === ii ? { ...x, done: !x.done } : x)),
                        })
                      }
                    />
                    <div className="ng-tracker-item-text">
                      <InlineText
                        tag="span"
                        value={item.text}
                        placeholder="Item..."
                        onCommit={(txt) =>
                          updateCol(ci, {
                            items: col.items.map((x, j) => (j === ii ? { ...x, text: txt } : x)),
                          })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className="ng-dp-mini-x"
                      onClick={() => updateCol(ci, { items: col.items.filter((_, j) => j !== ii) })}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="ng-dp-pill is-dashed"
                  onClick={() => updateCol(ci, { items: [...(col.items || []), { text: 'New item', done: false }] })}
                >
                  + Add Item
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── 18. Eisenhower Matrix ──────────────────────────────────────── */
const DirectEisenhowerEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const quads = [
    { key: 'doFirst', label: 'Do First (Urgent & Important)' },
    { key: 'schedule', label: 'Schedule (Not Urgent & Important)' },
    { key: 'delegate', label: 'Delegate (Urgent & Less Important)' },
    { key: 'eliminate', label: 'Eliminate (Neither)' },
  ];
  return (
    <div className="ng-dp-two-col">
      {quads.map((q) => {
        const list: string[] = Array.isArray(data[q.key]) && data[q.key].length ? data[q.key] : ['Click to edit task'];
        return (
          <div key={q.key} className="ng-dp-tile">
            <small className="ng-dp-muted" style={{ fontWeight: 700 }}>{q.label}</small>
            <div className="ng-dp-stack" style={{ marginTop: 6 }}>
              {list.map((t, i) => (
                <div key={i} className="ng-dp-list-row">
                  <InlineText
                    tag="span"
                    value={t}
                    onCommit={(v) => onChange({ ...data, [q.key]: list.map((x, k) => (k === i ? v : x)) })}
                  />
                  {list.length > 1 && (
                    <button type="button" className="ng-dp-mini-x" onClick={() => onChange({ ...data, [q.key]: list.filter((_, k) => k !== i) })}>×</button>
                  )}
                </div>
              ))}
              <button type="button" className="ng-dp-pill is-dashed" onClick={() => onChange({ ...data, [q.key]: [...list, 'New item'] })}>
                + Item
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ── 19. Roadmap (Matches renderRoadmapHtml: planned / inProgress / shipped) ─ */
const DEFAULT_ROADMAP = {
  planned: ['Mobile offline sync', 'Team permissions'],
  inProgress: ['Direct preview editors', 'Custom themes'],
  shipped: ['Bento & Masonry grids', 'Command palette'],
};

const DirectRoadmapEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const cols: Array<{ key: 'planned' | 'inProgress' | 'shipped'; label: string; cls: string }> = [
    { key: 'planned', label: 'Planned', cls: 'is-planned' },
    { key: 'inProgress', label: 'In Progress', cls: 'is-progress' },
    { key: 'shipped', label: 'Shipped', cls: 'is-shipped' },
  ];

  const getList = (key: 'planned' | 'inProgress' | 'shipped'): string[] =>
    Array.isArray(data[key]) ? data[key] : DEFAULT_ROADMAP[key];

  const commitAll = (patch: Partial<typeof DEFAULT_ROADMAP>) =>
    onChange({
      ...data,
      planned: patch.planned ?? getList('planned'),
      inProgress: patch.inProgress ?? getList('inProgress'),
      shipped: patch.shipped ?? getList('shipped'),
    });

  return (
    <div className="ng-dp-grid-3">
      {cols.map((col) => {
        const list = getList(col.key);
        return (
          <div key={col.key} className="ng-dp-kanban-col">
            <div className={`ng-roadmap-head ${col.cls}`} style={{ marginBottom: 8 }}>
              {col.label}
            </div>
            <div className="ng-dp-stack">
              {list.map((item, i) => (
                <div key={i} className="ng-dp-tile ng-dp-list-row">
                  <div style={{ flex: 1 }}>
                    <InlineText
                      tag="span"
                      value={item}
                      placeholder="Roadmap item..."
                      onCommit={(v) => commitAll({ [col.key]: list.map((x, k) => (k === i ? v : x)) })}
                    />
                  </div>
                  {list.length > 1 && (
                    <button
                      type="button"
                      className="ng-dp-mini-x"
                      onClick={() => commitAll({ [col.key]: list.filter((_, k) => k !== i) })}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="ng-dp-pill is-dashed"
                onClick={() => commitAll({ [col.key]: [...list, 'New roadmap item'] })}
              >
                + Item
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ── 20. Decision Wizard (Revamped Form-Fill + Preview UI) ──────── */
const DEFAULT_DECISION_TREE = {
  question: 'Which layout fits your content best?',
  options: [
    { label: 'Visual showcase', result: 'Use the Bento Grid or Masonry block.' },
    { label: 'Step-by-step guide', result: 'Use the Steps or Timeline block.' },
  ],
};

const DirectDecisionTreeEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [picked, setPicked] = useState(0);
  const question = data.question ?? DEFAULT_DECISION_TREE.question;
  const options: Array<{ label: string; result: string }> =
    Array.isArray(data.options) && data.options.length ? data.options : DEFAULT_DECISION_TREE.options;

  const updateOpt = (i: number, patch: Partial<{ label: string; result: string }>) =>
    onChange({
      ...data,
      question,
      options: options.map((x, k) => (k === i ? { ...x, ...patch } : x)),
    });

  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar" style={{ marginBottom: 10 }}>
        <strong style={{ fontSize: 13 }}>🧭 Decision Wizard</strong>
        <div className="ng-dp-pills">
          <button type="button" className={`ng-dp-pill ${mode === 'edit' ? 'is-active' : ''}`} onClick={() => setMode('edit')}>
            Edit Form
          </button>
          <button type="button" className={`ng-dp-pill ${mode === 'preview' ? 'is-active' : ''}`} onClick={() => setMode('preview')}>
            Preview
          </button>
        </div>
      </div>

      {mode === 'preview' ? (
        <div>
          <strong style={{ display: 'block', marginBottom: 10 }}>{question}</strong>
          <div className="ng-dp-pills" style={{ marginBottom: 10 }}>
            {options.map((o, i) => (
              <button
                key={i}
                type="button"
                className={`ng-dp-pill ${picked === i ? 'is-active' : ''}`}
                onClick={() => setPicked(i)}
              >
                {o.label}
              </button>
            ))}
          </div>
          {options[picked] && (
            <div className="ng-dp-tile">
              <small className="ng-dp-muted">Recommendation</small>
              <p className="ng-dp-preview-p">{options[picked].result}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="ng-dp-stack">
          <label className="ng-dp-form-field">
            <small className="ng-dp-muted">Wizard Question</small>
            <input
              type="text"
              className="cdx-input"
              value={question}
              placeholder="Ask a guiding question..."
              onChange={(e) => onChange({ ...data, question: e.target.value, options })}
            />
          </label>
          <div className="ng-dp-stack">
            {options.map((o, i) => (
              <div key={i} className="ng-dp-tile">
                <div className="ng-dp-topbar" style={{ marginBottom: 6 }}>
                  <small className="ng-dp-muted" style={{ fontWeight: 700 }}>Option {i + 1}</small>
                  {options.length > 1 && (
                    <button
                      type="button"
                      className="ng-dp-mini-x"
                      onClick={() => onChange({ ...data, question, options: options.filter((_, k) => k !== i) })}
                    >
                      ×
                    </button>
                  )}
                </div>
                <div className="ng-dp-two-col">
                  <input
                    type="text"
                    className="cdx-input"
                    value={o.label}
                    placeholder="Button label..."
                    onChange={(e) => updateOpt(i, { label: e.target.value })}
                  />
                  <input
                    type="text"
                    className="cdx-input"
                    value={o.result}
                    placeholder="Recommended outcome..."
                    onChange={(e) => updateOpt(i, { result: e.target.value })}
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              className="ng-dp-add-row"
              onClick={() =>
                onChange({ ...data, question, options: [...options, { label: 'New Option', result: 'Recommended result...' }] })
              }
            >
              + Add Decision Option
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── 20b. SRS Flashcards (Revamped Form-Fill + Study Preview UI) ── */
const DEFAULT_SRS_DECK = {
  deckTitle: 'Spaced Repetition Deck',
  cards: [
    { front: 'What does SRS stand for?', back: 'Spaced Repetition System — review cards right before you forget.' },
    { front: 'Why use active recall?', back: 'Retrieving an answer strengthens memory far more than re-reading.' },
  ],
};

const DirectSrsFlashcardsEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const deckTitle = data.deckTitle ?? DEFAULT_SRS_DECK.deckTitle;
  const cards: Array<{ front: string; back: string }> =
    Array.isArray(data.cards) && data.cards.length ? data.cards : DEFAULT_SRS_DECK.cards;
  const safe = Math.min(idx, cards.length - 1);

  const updateCard = (i: number, patch: Partial<{ front: string; back: string }>) =>
    onChange({ ...data, deckTitle, cards: cards.map((c, k) => (k === i ? { ...c, ...patch } : c)) });

  return (
    <div className="ng-dp-card">
      <div className="ng-dp-topbar" style={{ marginBottom: 10 }}>
        <strong style={{ fontSize: 13 }}>🧠 SRS Flashcards</strong>
        <div className="ng-dp-pills">
          <button type="button" className={`ng-dp-pill ${mode === 'edit' ? 'is-active' : ''}`} onClick={() => setMode('edit')}>
            Edit Cards ({cards.length})
          </button>
          <button type="button" className={`ng-dp-pill ${mode === 'preview' ? 'is-active' : ''}`} onClick={() => setMode('preview')}>
            Study Preview
          </button>
        </div>
      </div>

      {mode === 'preview' ? (
        <div>
          <div className="ng-dp-topbar">
            <strong>{deckTitle}</strong>
            <span className="ng-dp-badge">Card {safe + 1} / {cards.length}</span>
          </div>
          <div className="ng-dp-flashcard-face" style={{ cursor: 'pointer' }} onClick={() => setFlipped((f) => !f)}>
            <small className="ng-dp-muted">{flipped ? 'ANSWER (click to flip)' : 'QUESTION (click to reveal)'}</small>
            <h4 style={{ margin: 0 }}>{flipped ? cards[safe].back : cards[safe].front}</h4>
          </div>
          <div className="ng-dp-topbar" style={{ marginTop: 8 }}>
            <button type="button" className="ng-dp-pill" onClick={() => { setIdx((safe - 1 + cards.length) % cards.length); setFlipped(false); }}>
              ← Prev
            </button>
            <button type="button" className="ng-dp-pill is-active" onClick={() => setFlipped((f) => !f)}>
              {flipped ? 'Show Front' : 'Reveal Answer'}
            </button>
            <button type="button" className="ng-dp-pill" onClick={() => { setIdx((safe + 1) % cards.length); setFlipped(false); }}>
              Next →
            </button>
          </div>
        </div>
      ) : (
        <div className="ng-dp-stack">
          <label className="ng-dp-form-field">
            <small className="ng-dp-muted">Deck Title</small>
            <input
              type="text"
              className="cdx-input"
              value={deckTitle}
              placeholder="Spaced Repetition Deck..."
              onChange={(e) => onChange({ ...data, deckTitle: e.target.value, cards })}
            />
          </label>
          {cards.map((c, i) => (
            <div key={i} className="ng-dp-tile">
              <div className="ng-dp-topbar" style={{ marginBottom: 6 }}>
                <small className="ng-dp-muted" style={{ fontWeight: 700 }}>Card {i + 1}</small>
                {cards.length > 1 && (
                  <button
                    type="button"
                    className="ng-dp-mini-x"
                    onClick={() => onChange({ ...data, deckTitle, cards: cards.filter((_, k) => k !== i) })}
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="ng-dp-two-col">
                <input
                  type="text"
                  className="cdx-input"
                  value={c.front}
                  placeholder="Front (Question / Prompt)..."
                  onChange={(e) => updateCard(i, { front: e.target.value })}
                />
                <input
                  type="text"
                  className="cdx-input"
                  value={c.back}
                  placeholder="Back (Answer)..."
                  onChange={(e) => updateCard(i, { back: e.target.value })}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            className="ng-dp-add-row"
            onClick={() => onChange({ ...data, deckTitle, cards: [...cards, { front: '', back: '' }] })}
          >
            + Add Flashcard
          </button>
        </div>
      )}
    </div>
  );
};

/* ── 21. Event Invite ───────────────────────────────────────────── */
const DirectEventInviteEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card">
    <InlineText tag="h3" value={data.title || 'Product Design Review'} onCommit={(title) => onChange({ ...data, title })} />
    <div className="ng-dp-pills" style={{ margin: '8px 0' }}>
      <span className="ng-dp-badge">
        📅 <InlineText tag="span" value={data.date || 'Friday, May 15'} onCommit={(date) => onChange({ ...data, date })} />
      </span>
      <span className="ng-dp-badge">
        ⏰ <InlineText tag="span" value={data.time || '11:00 AM'} onCommit={(time) => onChange({ ...data, time })} />
      </span>
      <span className="ng-dp-badge">
        📍 <InlineText tag="span" value={data.location || 'Studio / Zoom'} onCommit={(location) => onChange({ ...data, location })} />
      </span>
    </div>
  </div>
);

/* ── 22. Focus Timer (With Color Picker) ────────────────────────── */
const DirectTimerEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const minutes = Number(data.minutes ?? 25);
  const color = data.color || '#6366f1';
  return (
    <div
      className="ng-dp-card ng-dp-topbar ng-dp-timer-colored"
      style={{
        background: `color-mix(in srgb, ${color} 12%, var(--ng-card, #ffffff))`,
        borderColor: `color-mix(in srgb, ${color} 36%, var(--ng-border, #e4e4e7))`,
      }}
    >
      <div>
        <InlineText tag="strong" value={data.label || 'Deep Work Session'} onCommit={(label) => onChange({ ...data, label })} />
        <div className="ng-dp-stat-val" style={{ color }}>{String(minutes).padStart(2, '0')}:00</div>
      </div>
      <div className="ng-dp-pills">
        {[15, 25, 45, 60].map((m) => (
          <button
            key={m}
            type="button"
            className={`ng-dp-pill ${minutes === m ? 'is-active' : ''}`}
            style={minutes === m ? { background: color, borderColor: color, color: '#ffffff' } : undefined}
            onClick={() => onChange({ ...data, minutes: m })}
          >
            {m}m
          </button>
        ))}
        <label
          className="ng-color-dot-picker"
          style={{ background: color }}
          title="Pick timer accent color"
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="color"
            value={color}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onChange({ ...data, color: e.target.value })}
          />
        </label>
      </div>
    </div>
  );
};

/* ── 23. Signature ──────────────────────────────────────────────── */
const DirectSignatureEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => (
  <div className="ng-dp-card">
    <div className="ng-dp-sig-line">
      <InlineText tag="h3" className="ng-dp-sig-script" value={data.name || 'Alex Rivera'} onCommit={(name) => onChange({ ...data, name })} />
    </div>
    <div className="ng-dp-topbar" style={{ marginTop: 6 }}>
      <InlineText tag="small" className="ng-dp-muted" value={data.role || 'Founder & Designer'} onCommit={(role) => onChange({ ...data, role })} />
      <InlineText tag="small" className="ng-dp-muted" value={data.date || new Date().toLocaleDateString()} onCommit={(date) => onChange({ ...data, date })} />
    </div>
  </div>
);

/* ── 24. Color Palette ──────────────────────────────────────────── */
const DEFAULT_COLORS = [
  { name: 'Ink', hex: '#18181b' },
  { name: 'Sky', hex: '#0ea5e9' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Amber', hex: '#f59e0b' },
];

const DirectColorPaletteEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const colors: Array<{ name: string; hex: string }> =
    Array.isArray(data.colors) && data.colors.length ? data.colors : DEFAULT_COLORS;
  const update = (i: number, patch: Record<string, string>) =>
    onChange({ ...data, colors: colors.map((c, k) => (k === i ? { ...c, ...patch } : c)) });

  return (
    <div className="ng-dp-grid-auto">
      {colors.map((c, i) => (
        <div key={i} className="ng-dp-tile">
          {colors.length > 1 && (
            <button type="button" className="ng-direct-tile-del" onClick={() => onChange({ ...data, colors: colors.filter((_, k) => k !== i) })}>×</button>
          )}
          <label className="ng-dp-swatch-box" style={{ background: c.hex }} title="Click to pick color">
            <input type="color" value={c.hex} onChange={(e) => update(i, { hex: e.target.value })} style={{ opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
          </label>
          <InlineText tag="strong" value={c.name} onCommit={(name) => update(i, { name })} />
          <small className="ng-dp-muted">{c.hex.toUpperCase()}</small>
        </div>
      ))}
      <div
        role="button"
        tabIndex={0}
        className="ng-direct-grid-add"
        onClick={() => onChange({ ...data, colors: [...colors, { name: 'Violet', hex: '#8b5cf6' }] })}
      >
        <span className="ng-direct-bento-plus">+</span>
        <span className="ng-direct-grid-add-label">Add color</span>
      </div>
    </div>
  );
};

/* ── 25. Form Builder (Direct Preview Form) ─────────────────────── */
const DirectFormBuilderEditor: React.FC<{ data: Record<string, any>; onChange: (d: any) => void }> = ({
  data,
  onChange,
}) => {
  const types = ['text', 'email', 'textarea', 'select'];
  const fields: Array<{ id: string; label: string; type: string; placeholder?: string }> =
    Array.isArray(data.fields) && data.fields.length
      ? data.fields
      : [
          { id: 'f1', label: 'Full Name', type: 'text', placeholder: 'Jane Doe' },
          { id: 'f2', label: 'Email Address', type: 'email', placeholder: 'jane@example.com' },
        ];
  const update = (i: number, patch: Record<string, any>) =>
    onChange({ ...data, fields: fields.map((f, k) => (k === i ? { ...f, ...patch } : f)) });

  return (
    <div className="ng-dp-card">
      <InlineText tag="h4" value={data.title || 'Contact Form'} onCommit={(title) => onChange({ ...data, title })} />
      <InlineText tag="p" className="ng-dp-muted" value={data.description || 'Edit labels and placeholders directly.'} onCommit={(description) => onChange({ ...data, description })} />
      <div className="ng-dp-stack" style={{ marginTop: 10 }}>
        {fields.map((f, i) => (
          <div key={f.id || i} className="ng-dp-tile">
            <div className="ng-dp-topbar">
              <InlineText tag="strong" value={f.label} onCommit={(label) => update(i, { label })} />
              <div className="ng-dp-pills">
                <button
                  type="button"
                  className="ng-dp-pill"
                  onClick={() => update(i, { type: types[(types.indexOf(f.type) + 1) % types.length] })}
                >
                  {f.type}
                </button>
                {fields.length > 1 && (
                  <button type="button" className="ng-dp-mini-x" onClick={() => onChange({ ...data, fields: fields.filter((_, k) => k !== i) })}>×</button>
                )}
              </div>
            </div>
            <div className="ng-dp-fake-input" style={{ marginTop: 6 }}>
              <InlineText tag="span" className="ng-dp-muted" value={f.placeholder || 'Placeholder...'} onCommit={(placeholder) => update(i, { placeholder })} />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="ng-dp-add-row"
          onClick={() => onChange({ ...data, fields: [...fields, { id: `f${Date.now()}`, label: 'New Field', type: 'text', placeholder: 'Type here...' }] })}
        >
          + Add Field
        </button>
      </div>
      <div className="ng-dp-cta-btn" style={{ marginTop: 12, width: 'fit-content' }}>
        <InlineText tag="span" value={data.submitLabel || 'Submit'} onCommit={(submitLabel) => onChange({ ...data, submitLabel })} />
      </div>
    </div>
  );
};

let registered = false;

const svg = (inner: string) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export function registerDirectInteractiveBlocks(): void {
  if (registered) return;
  registered = true;

  // Keep form-heavy blocks (form, poll, stats, quiz, countdown, pricingTable, comparisonMatrix, timer, etc.)
  // on their built-in structured editors; only register visual/direct-preview blocks here with distinct icons.
  const list: Array<{ type: string; label: string; icon: string; defaultData?: Record<string, any>; Editor: React.FC<any>; toHtml?: (d: Record<string, any>) => string }> = [
    { type: 'newsletterCta', label: 'Newsletter CTA', icon: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'), Editor: DirectNewsletterEditor },
    { type: 'button', label: 'Button', icon: svg('<rect x="3" y="7" width="18" height="10" rx="5"/><line x1="9" y1="12" x2="15" y2="12"/>'), Editor: DirectButtonEditor },
    {
      type: 'progressBar',
      label: 'Progress Bar',
      icon: svg('<rect x="2" y="9" width="20" height="6" rx="3"/><rect x="2" y="9" width="12" height="6" rx="3" fill="currentColor"/>'),
      Editor: DirectProgressBarEditor,
      toHtml: (d: Record<string, any>) => {
        const bars: ProgressBarItem[] = Array.isArray(d.bars) && d.bars.length
          ? d.bars
          : [{ label: d.label || 'Progress', value: Number(d.value ?? 68), color: PROGRESS_AUTO_COLORS[0] }];
        const rows = bars
          .map((b, i) => {
            const pct = Math.max(0, Math.min(100, Number(b.value) || 0));
            const color = String(b.color || PROGRESS_AUTO_COLORS[i % PROGRESS_AUTO_COLORS.length]).replace(/"/g, '');
            const lbl = String(b.label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
            return `<div class="ng-dp-progress-row"><div class="ng-dp-topbar" style="margin-bottom:5px">${lbl ? `<strong>${lbl}</strong>` : '<span></span>'}<span class="ng-dp-badge">${pct}%</span></div><div class="ng-dp-progress-track"><div class="ng-dp-progress-fill" style="width:${pct}%;background:${color};"></div></div></div>`;
          })
          .join('');
        return `<div class="ng-dp-card ng-dp-progress-multi"><div class="ng-dp-stack" style="gap:12px">${rows}</div></div>`;
      },
    },
    { type: 'starRating', label: 'Star Rating', icon: svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'), Editor: DirectStarRatingEditor },
    { type: 'faq', label: 'FAQ', icon: svg('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'), defaultData: { items: DEFAULT_FAQ }, Editor: DirectFaqEditor },
    { type: 'flashcards', label: 'Flashcards', icon: svg('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 2h8"/>'), Editor: DirectFlashcardsEditor },
    { type: 'flashcardProgress', label: 'SRS Flashcards', icon: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 2h10"/><path d="M9 12h6"/>'), defaultData: DEFAULT_SRS_DECK, Editor: DirectSrsFlashcardsEditor },
    { type: 'kanban', label: 'Kanban Board', icon: svg('<rect x="3" y="3" width="5" height="14" rx="1"/><rect x="10" y="3" width="5" height="9" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>'), defaultData: { columns: DEFAULT_KANBAN_COLS }, Editor: DirectKanbanEditor },
    {
      type: 'tracker',
      label: 'Custom Tracker',
      icon: svg('<rect x="2" y="3" width="20" height="18" rx="2"/><line x1="8" y1="3" x2="8" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>'),
      defaultData: DEFAULT_TRACKER,
      Editor: DirectTrackerEditor,
      toHtml: (d: Record<string, any>) => {
        const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        const cols: TrackerCol[] = Array.isArray(d.columns) && d.columns.length ? d.columns : DEFAULT_TRACKER.columns;
        const inner = cols
          .map((c, ci) => {
            const colColor = esc(c.color || KANBAN_DEFAULT_COLORS[ci % KANBAN_DEFAULT_COLORS.length]);
            const doneCount = (c.items || []).filter((x) => x.done).length;
            const totalCount = (c.items || []).length;
            const itemsHtml = (c.items || [])
              .map(
                (it) =>
                  `<div class="ng-tracker-card-magic${it.done ? ' is-done' : ''}"><span class="ng-tracker-check-glyph">${
                    it.done ? '✓' : ''
                  }</span><span class="ng-tracker-item-text">${esc(it.text || '')}</span></div>`
              )
              .join('');
            return `<div class="ng-tracker-col-magic" style="--trk-c:${colColor};"><div class="ng-tracker-col-head"><div style="display:flex;align-items:center;gap:7px"><span class="ng-kanban-dot" style="background:${colColor}"></span><strong>${esc(c.title || '')}</strong><span class="ng-tracker-count-pill">${doneCount}/${totalCount}</span></div></div><div class="ng-dp-stack" style="gap:7px">${itemsHtml}</div></div>`;
          })
          .join('');
        return `<div class="ng-dp-tracker-wrap ng-tracker-magic"><h4 class="ng-tracker-heading" style="margin:0 0 12px">${esc(String(d.title || DEFAULT_TRACKER.title))}</h4><div class="ng-dp-tracker-grid" style="grid-template-columns:repeat(${Math.min(4, Math.max(1, cols.length))},minmax(0,1fr));">${inner}</div></div>`;
      },
    },
    {
      type: 'timer',
      label: 'Focus Timer',
      icon: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/>'),
      defaultData: { label: 'Deep Work Session', minutes: 25, color: '#6366f1' },
      Editor: DirectTimerEditor,
      toHtml: (d: Record<string, any>) => {
        const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        const mins = Math.max(1, Number(d.minutes ?? 25));
        const color = esc(String(d.color || '#6366f1'));
        return `<div class="editor-timer ng-dp-card ng-dp-timer-colored ng-dp-timer-rendered" data-minutes="${mins}" style="background:color-mix(in srgb, ${color} 12%, var(--ng-card, #ffffff));border-color:color-mix(in srgb, ${color} 36%, var(--ng-border, #e4e4e7));"><div class="ng-dp-topbar"><div><strong style="display:block;font-size:14.5px;margin-bottom:2px;">${esc(String(d.label || 'Deep Work Session'))}</strong><div class="ng-dp-stat-val editor-timer-display" style="color:${color};">${String(mins).padStart(2, '0')}:00</div></div><div class="editor-timer-controls ng-dp-pills"><button type="button" class="ng-dp-pill is-active" data-timer-start style="background:${color};border-color:${color};color:#ffffff;padding:6px 16px;">Start</button><button type="button" class="ng-dp-pill" data-timer-reset style="padding:6px 14px;">Reset</button></div></div><div class="editor-timer-bar" style="margin-top:12px;"><div class="editor-timer-fill" style="background:${color};"></div></div></div>`;
      },
    },
    { type: 'eisenhower', label: 'Eisenhower Matrix', icon: svg('<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>'), Editor: DirectEisenhowerEditor },
    { type: 'roadmap', label: 'Roadmap', icon: svg('<path d="M3 17h6l3-10h9"/><circle cx="18" cy="7" r="2"/>'), defaultData: DEFAULT_ROADMAP, Editor: DirectRoadmapEditor },
    { type: 'decisionTree', label: 'Decision Wizard', icon: svg('<circle cx="12" cy="5" r="2"/><path d="M12 7v4m0 0-5 4m5-4 5 4"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'), defaultData: DEFAULT_DECISION_TREE, Editor: DirectDecisionTreeEditor },
    { type: 'signature', label: 'Signature', icon: svg('<path d="M2 19h20"/><path d="M4 15c2-4 4-6 6-2s4 2 8-4"/>'), Editor: DirectSignatureEditor },
    { type: 'colorPalette', label: 'Color Palette', icon: svg('<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20 2 2 0 0 0 2-2 2 2 0 0 1 2-2h2a4 4 0 0 0 4-4 10 10 0 0 0-10-12z"/>'), defaultData: { title: 'Brand Palette', colors: DEFAULT_COLORS }, Editor: DirectColorPaletteEditor },
  ];

  list.forEach((def) => {
    registerBlock({ type: def.type, label: def.label, icon: def.icon, defaultData: def.defaultData || {}, Editor: def.Editor, toHtml: def.toHtml });
  });
}
