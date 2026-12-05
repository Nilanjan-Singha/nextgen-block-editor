import { escHtml } from '../utils/blocksToHtml';

/* ── 1. Pricing Table (Monthly / Yearly Toggle) ─────────────────── */
export interface PricingTier {
  name: string;
  monthly: string;
  yearly: string;
  popular?: boolean;
  features: string[];
  cta: string;
  url?: string;
}
export interface PricingTableData {
  tiers: PricingTier[];
}

export function renderPricingTableHtml(d: Partial<PricingTableData>): string {
  const tiers = Array.isArray(d.tiers) && d.tiers.length ? d.tiers : [];
  if (!tiers.length) return '';
  return (
    `<section class="ng-pricing" data-pricing>` +
    `<div class="ng-pricing-toggle"><button type="button" class="is-active" data-bill="monthly">Monthly</button><button type="button" data-bill="yearly">Yearly (Save 20%)</button></div>` +
    `<div class="ng-pricing-grid">` +
    tiers
      .map(
        (t) =>
          `<div class="ng-pricing-card${t.popular ? ' is-popular' : ''}">` +
          (t.popular ? `<span class="ng-pricing-badge">Popular</span>` : '') +
          `<h4>${escHtml(t.name)}</h4>` +
          `<div class="ng-pricing-price" data-monthly="${escHtml(t.monthly)}" data-yearly="${escHtml(
            t.yearly
          )}">${escHtml(t.monthly)}</div>` +
          `<ul>${(t.features || []).map((f) => `<li>✓ ${escHtml(f)}</li>`).join('')}</ul>` +
          `<a class="ng-pricing-cta" href="${escHtml(t.url || '#')}">${escHtml(t.cta || 'Get Started')}</a></div>`
      )
      .join('') +
    `</div></section>`
  );
}

export class PricingTableTool {
  private data: PricingTableData;
  static get toolbox() {
    return {
      title: 'Pricing Table',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<PricingTableData> }) {
    this.data = {
      tiers:
        Array.isArray(data?.tiers) && data.tiers.length
          ? data.tiers
          : [
              { name: 'Starter', monthly: '$0/mo', yearly: '$0/yr', features: ['Core blocks', 'Markdown export'], cta: 'Start Free' },
              { name: 'Pro', monthly: '$19/mo', yearly: '$15/mo', popular: true, features: ['All 60+ blocks', 'AI & Custom plugins', 'Priority support'], cta: 'Upgrade to Pro' },
              { name: 'Team', monthly: '$49/mo', yearly: '$39/mo', features: ['Unlimited seats', 'SSO & Audit log', 'SLA'], cta: 'Contact Sales' },
            ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const head = document.createElement('div');
    head.className = 'editor-extra-head';
    head.textContent = 'Pricing Table (Monthly / Yearly)';
    const list = document.createElement('div');
    list.className = 'ng-stack-sm';
    const paint = () => {
      list.innerHTML = '';
      this.data.tiers.forEach((tier) => {
        const row = document.createElement('div');
        row.className = 'ng-grid-4';
        const n = document.createElement('input');
        n.className = 'cdx-input';
        n.value = tier.name;
        n.placeholder = 'Tier';
        n.oninput = () => (tier.name = n.value);
        const m = document.createElement('input');
        m.className = 'cdx-input';
        m.value = tier.monthly;
        m.placeholder = '$19/mo';
        m.oninput = () => (tier.monthly = m.value);
        const y = document.createElement('input');
        y.className = 'cdx-input';
        y.value = tier.yearly;
        y.placeholder = '$15/mo';
        y.oninput = () => (tier.yearly = y.value);
        const f = document.createElement('input');
        f.className = 'cdx-input';
        f.value = (tier.features || []).join(', ');
        f.placeholder = 'Features (comma-separated)';
        f.oninput = () => (tier.features = f.value.split(',').map((s) => s.trim()).filter(Boolean));
        row.append(n, m, y, f);
        list.appendChild(row);
      });
    };
    paint();
    wrap.append(head, list);
    return wrap;
  }
  save(): PricingTableData {
    return this.data;
  }
}

/* ── 2. Feature Comparison Matrix ───────────────────────────────── */
export interface ComparisonMatrixData {
  brands: string[];
  rows: Array<{ feature: string; values: string[] }>;
}

export function renderComparisonMatrixHtml(d: Partial<ComparisonMatrixData>): string {
  const brands = Array.isArray(d.brands) && d.brands.length ? d.brands : ['NextGen', 'Editor A', 'Editor B'];
  const rows = Array.isArray(d.rows) && d.rows.length ? d.rows : [];
  if (!rows.length) return '';
  return (
    `<div class="ng-matrix-wrap"><table class="ng-matrix"><thead><tr><th>Feature</th>${brands
      .map((b) => `<th>${escHtml(b)}</th>`)
      .join('')}</tr></thead><tbody>` +
    rows
      .map(
        (r) =>
          `<tr><td>${escHtml(r.feature)}</td>${brands
            .map((_, i) => {
              const v = (r.values?.[i] || '').trim();
              const cls = v === '✓' ? 'is-yes' : v === '✕' ? 'is-no' : 'is-partial';
              return `<td class="${cls}">${escHtml(v || '—')}</td>`;
            })
            .join('')}</tr>`
      )
      .join('') +
    `</tbody></table></div>`
  );
}

export class ComparisonMatrixTool {
  private data: ComparisonMatrixData;
  static get toolbox() {
    return {
      title: 'Comparison Matrix',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<ComparisonMatrixData> }) {
    this.data = {
      brands: data?.brands ?? ['NextGen', 'Legacy CMS', 'Basic Editor'],
      rows:
        data?.rows ?? [
          { feature: 'Coupled Live Preview', values: ['✓', '✕', '✕'] },
          { feature: '60+ Modular Blocks', values: ['✓', 'Partial', '✕'] },
          { feature: 'React 19 StrictMode Safe', values: ['✓', '✕', '✓'] },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const bIn = document.createElement('input');
    bIn.className = 'cdx-input';
    bIn.value = this.data.brands.join(', ');
    bIn.placeholder = 'Brands (comma-separated)';
    bIn.oninput = () => (this.data.brands = bIn.value.split(',').map((s) => s.trim()).filter(Boolean));
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 4;
    area.value = this.data.rows.map((r) => `${r.feature} | ${r.values.join(' | ')}`).join('\n');
    area.oninput = () => {
      this.data.rows = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const parts = l.split('|').map((s) => s.trim());
          return { feature: parts[0] || '', values: parts.slice(1) };
        });
    };
    wrap.append(bIn, area);
    return wrap;
  }
  save(): ComparisonMatrixData {
    return this.data;
  }
}

/* ── 3. Newsletter CTA ──────────────────────────────────────────── */
export interface NewsletterCtaData {
  title: string;
  subtitle: string;
  buttonText: string;
  placeholder: string;
}

export function renderNewsletterCtaHtml(d: Partial<NewsletterCtaData>): string {
  return (
    `<form class="ng-newsletter-cta" data-newsletter-form>` +
    `<div><h4>${escHtml(d.title || 'Stay in the loop')}</h4><p>${escHtml(
      d.subtitle || 'Get product updates and essays delivered weekly.'
    )}</p></div>` +
    `<div class="ng-newsletter-row"><input type="email" required placeholder="${escHtml(
      d.placeholder || 'you@example.com'
    )}"><button type="submit">${escHtml(d.buttonText || 'Subscribe')}</button></div></form>`
  );
}

export class NewsletterCtaTool {
  private data: NewsletterCtaData;
  static get toolbox() {
    return {
      title: 'Newsletter CTA',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<NewsletterCtaData> }) {
    this.data = {
      title: data?.title ?? 'Subscribe to the Newsletter',
      subtitle: data?.subtitle ?? 'Weekly engineering notes and release changelogs.',
      buttonText: data?.buttonText ?? 'Subscribe',
      placeholder: data?.placeholder ?? 'you@domain.com',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const t = document.createElement('input');
    t.className = 'cdx-input';
    t.value = this.data.title;
    t.oninput = () => (this.data.title = t.value);
    const s = document.createElement('input');
    s.className = 'cdx-input';
    s.value = this.data.subtitle;
    s.oninput = () => (this.data.subtitle = s.value);
    const b = document.createElement('input');
    b.className = 'cdx-input';
    b.value = this.data.buttonText;
    b.oninput = () => (this.data.buttonText = b.value);
    wrap.append(t, s, b);
    return wrap;
  }
  save(): NewsletterCtaData {
    return this.data;
  }
}

/* ── 4. Author Signature ────────────────────────────────────────── */
export interface SignatureData {
  name: string;
  role: string;
  signText: string;
}

export function renderSignatureHtml(d: Partial<SignatureData>): string {
  return (
    `<div class="ng-signature">` +
    `<div class="ng-signature-script">${escHtml(d.signText || d.name || 'Alex Rivera')}</div>` +
    `<div class="ng-signature-meta"><strong>${escHtml(d.name || 'Alex Rivera')}</strong><span>${escHtml(
      d.role || 'Author & Founder'
    )}</span></div></div>`
  );
}

export class SignatureTool {
  private data: SignatureData;
  static get toolbox() {
    return {
      title: 'Signature',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 20H7L3 16C2 15 2 13 3 12L13 2L22 11L20 20Z"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<SignatureData> }) {
    this.data = {
      name: data?.name ?? 'Alex Rivera',
      role: data?.role ?? 'Editorial Lead',
      signText: data?.signText ?? 'Alex Rivera',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-inline-grid-2';
    const n = document.createElement('input');
    n.className = 'cdx-input';
    n.value = this.data.name;
    n.placeholder = 'Name';
    n.oninput = () => {
      this.data.name = n.value;
      this.data.signText = n.value;
    };
    const r = document.createElement('input');
    r.className = 'cdx-input';
    r.value = this.data.role;
    r.placeholder = 'Role / Title';
    r.oninput = () => (this.data.role = r.value);
    wrap.append(n, r);
    return wrap;
  }
  save(): SignatureData {
    return this.data;
  }
}

/* ── 5. Countdown Timer / Launch Banner ─────────────────────────── */
export interface CountdownData {
  label: string;
  targetIso: string;
}

export function renderCountdownHtml(d: Partial<CountdownData>): string {
  const target = d.targetIso || new Date(Date.now() + 7 * 86400000).toISOString();
  return (
    `<div class="ng-countdown" data-countdown-target="${escHtml(target)}">` +
    `<div class="ng-cd-label">${escHtml(d.label || 'Launching Soon')}</div>` +
    `<div class="ng-cd-grid">` +
    `<div><strong data-cd="d">07</strong><span>Days</span></div>` +
    `<div><strong data-cd="h">00</strong><span>Hours</span></div>` +
    `<div><strong data-cd="m">00</strong><span>Mins</span></div>` +
    `<div><strong data-cd="s">00</strong><span>Secs</span></div>` +
    `</div></div>`
  );
}

export class CountdownTool {
  private data: CountdownData;
  static get toolbox() {
    return {
      title: 'Countdown Banner',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<CountdownData> }) {
    this.data = {
      label: data?.label ?? 'v2.0 Launch Countdown',
      targetIso: data?.targetIso ?? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-inline-grid-2';
    const l = document.createElement('input');
    l.className = 'cdx-input';
    l.value = this.data.label;
    l.oninput = () => (this.data.label = l.value);
    const dt = document.createElement('input');
    dt.className = 'cdx-input';
    dt.type = 'datetime-local';
    dt.value = this.data.targetIso.slice(0, 16);
    dt.oninput = () => (this.data.targetIso = dt.value);
    wrap.append(l, dt);
    return wrap;
  }
  save(): CountdownData {
    return this.data;
  }
}

/* ── 6. Progress / Milestone Bar & KPI Gauge ────────────────────── */
export interface ProgressBarData {
  items: Array<{ label: string; percent: number }>;
}

export function renderProgressBarHtml(d: Partial<ProgressBarData>): string {
  const items = Array.isArray(d.items) && d.items.length ? d.items : [];
  if (!items.length) return '';
  return (
    `<div class="ng-progress-list">` +
    items
      .map((it) => {
        const pct = Math.min(100, Math.max(0, Number(it.percent) || 0));
        return `<div class="ng-progress-item"><div class="ng-progress-head"><span>${escHtml(
          it.label
        )}</span><strong>${pct}%</strong></div><div class="ng-progress-track"><div class="ng-progress-fill" style="width:${pct}%"></div></div></div>`;
      })
      .join('') +
    `</div>`
  );
}

export class ProgressBarTool {
  private data: ProgressBarData;
  static get toolbox() {
    return {
      title: 'Progress / KPI Bars',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<ProgressBarData> }) {
    this.data = {
      items:
        data?.items ?? [
          { label: 'Q2 Product Roadmap', percent: 78 },
          { label: 'Documentation Coverage', percent: 92 },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.value = this.data.items.map((i) => `${i.label} | ${i.percent}`).join('\n');
    area.oninput = () => {
      this.data.items = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const [label, pct] = l.split('|').map((s) => s.trim());
          return { label: label || 'Milestone', percent: Number(pct) || 0 };
        });
    };
    wrap.append(area);
    return wrap;
  }
  save(): ProgressBarData {
    return this.data;
  }
}

/* ── 7. Star Rating / Review Summary Card ───────────────────────── */
export interface StarRatingData {
  title: string;
  score: number;
  verdict: string;
  criteria: Array<{ label: string; score: number }>;
}

export function renderStarRatingHtml(d: Partial<StarRatingData>): string {
  const score = Math.min(5, Math.max(0, Number(d.score) || 4.8));
  const full = Math.round(score);
  const stars = '★'.repeat(full) + '☆'.repeat(5 - full);
  return (
    `<div class="ng-rating-card">` +
    `<div class="ng-rating-head"><div><h4>${escHtml(d.title || 'Editor Review')}</h4><span class="ng-rating-verdict">${escHtml(
      d.verdict || 'Highly Recommended'
    )}</span></div><div class="ng-rating-score"><strong>${score.toFixed(1)}</strong><span>${stars}</span></div></div>` +
    `<div class="ng-rating-bars">${(d.criteria || [])
      .map((c) => {
        const pct = Math.min(100, Math.max(0, (Number(c.score) / 5) * 100));
        return `<div class="ng-rating-row"><span>${escHtml(c.label)}</span><div class="ng-progress-track"><div class="ng-progress-fill" style="width:${pct}%"></div></div><strong>${Number(
          c.score
        ).toFixed(1)}</strong></div>`;
      })
      .join('')}</div></div>`
  );
}

export class StarRatingTool {
  private data: StarRatingData;
  static get toolbox() {
    return {
      title: 'Star Rating Card',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<StarRatingData> }) {
    this.data = {
      title: data?.title ?? 'Overall Verdict',
      score: data?.score ?? 4.8,
      verdict: data?.verdict ?? "Editor's Choice",
      criteria:
        data?.criteria ?? [
          { label: 'Performance', score: 4.9 },
          { label: 'Design & UX', score: 4.8 },
          { label: 'Extensibility', score: 4.7 },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-inline-grid-2';
    const t = document.createElement('input');
    t.className = 'cdx-input';
    t.value = this.data.title;
    t.oninput = () => (this.data.title = t.value);
    const s = document.createElement('input');
    s.className = 'cdx-input';
    s.type = 'number';
    s.step = '0.1';
    s.min = '0';
    s.max = '5';
    s.value = String(this.data.score);
    s.oninput = () => (this.data.score = Number(s.value) || 0);
    wrap.append(t, s);
    return wrap;
  }
  save(): StarRatingData {
    return this.data;
  }
}

/* ── 8. Interactive Decision Tree / Wizard ──────────────────────── */
export interface DecisionTreeData {
  question: string;
  options: Array<{ label: string; result: string }>;
}

export function renderDecisionTreeHtml(d: Partial<DecisionTreeData>): string {
  const opts = Array.isArray(d.options) && d.options.length ? d.options : [];
  if (!opts.length) return '';
  return (
    `<div class="ng-decision-tree" data-decision-tree>` +
    `<div class="ng-dt-q">${escHtml(d.question || 'Which option fits best?')}</div>` +
    `<div class="ng-dt-opts">${opts
      .map(
        (o) =>
          `<button type="button" class="ng-dt-btn" data-dt-result="${escHtml(o.result)}">${escHtml(
            o.label
          )}</button>`
      )
      .join('')}</div>` +
    `<div class="ng-dt-out" data-dt-out>Select an option above to see the recommendation.</div></div>`
  );
}

export class DecisionTreeTool {
  private data: DecisionTreeData;
  static get toolbox() {
    return {
      title: 'Decision Wizard',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="3"/><line x1="12" y1="8" x2="12" y2="14"/><line x1="12" y1="14" x2="6" y2="19"/><line x1="12" y1="14" x2="18" y2="19"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<DecisionTreeData> }) {
    this.data = {
      question: data?.question ?? 'Which preset should you start with?',
      options:
        data?.options ?? [
          { label: 'Personal Notes & Essays', result: 'Use the Writer preset for a clean, distraction-free canvas.' },
          { label: 'Technical Docs & APIs', result: 'Use the Developer preset for Code Groups, API Cards, and Mermaid.' },
          { label: 'Blog or Landing Page', result: 'Use the CMS preset for Pricing Tables, CTAs, and Bento Grids.' },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const q = document.createElement('input');
    q.className = 'cdx-input';
    q.value = this.data.question;
    q.oninput = () => (this.data.question = q.value);
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.value = this.data.options.map((o) => `${o.label} => ${o.result}`).join('\n');
    area.oninput = () => {
      this.data.options = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const [label, result] = l.split('=>').map((s) => s.trim());
          return { label: label || 'Option', result: result || '' };
        });
    };
    wrap.append(q, area);
    return wrap;
  }
  save(): DecisionTreeData {
    return this.data;
  }
}

/* ── 9. Calendar / Event Invite Card (.ics + Google Calendar) ───── */
export interface EventInviteData {
  title: string;
  date: string;
  time: string;
  location: string;
}

export function renderEventInviteHtml(d: Partial<EventInviteData>): string {
  const title = d.title || 'Product Launch Livestream';
  const date = d.date || '2026-12-15';
  const time = d.time || '10:00 AM PST';
  const location = d.location || 'https://meet.google.com/';
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title
  )}&location=${encodeURIComponent(location)}`;
  return (
    `<div class="ng-event-card" data-event-card data-ev-title="${escHtml(title)}" data-ev-date="${escHtml(
      date
    )}" data-ev-loc="${escHtml(location)}">` +
    `<div class="ng-event-date"><span>${escHtml(date)}</span></div>` +
    `<div class="ng-event-meta"><h4>${escHtml(title)}</h4><p>${escHtml(time)} · ${escHtml(
      location
    )}</p></div>` +
    `<div class="ng-event-actions"><a href="${escHtml(
      gcal
    )}" target="_blank" rel="noopener noreferrer">Google Cal</a><button type="button" data-download-ics>.ics</button></div></div>`
  );
}

export class EventInviteTool {
  private data: EventInviteData;
  static get toolbox() {
    return {
      title: 'Event Invite',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<EventInviteData> }) {
    this.data = {
      title: data?.title ?? 'Design Review & Demo',
      date: data?.date ?? new Date().toISOString().slice(0, 10),
      time: data?.time ?? '11:00 AM UTC',
      location: data?.location ?? 'Google Meet',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-inline-grid-2';
    const fields: Array<[keyof EventInviteData, string]> = [
      ['title', 'Event title'],
      ['date', 'YYYY-MM-DD'],
      ['time', 'Time & timezone'],
      ['location', 'Location / Meet URL'],
    ];
    fields.forEach(([k, ph]) => {
      const inp = document.createElement('input');
      inp.className = 'cdx-input';
      inp.placeholder = ph;
      inp.value = this.data[k];
      inp.oninput = () => (this.data[k] = inp.value);
      wrap.appendChild(inp);
    });
    return wrap;
  }
  save(): EventInviteData {
    return this.data;
  }
}

/* ── 10. Testimonial Wall / Logo Marquee ────────────────────────── */
export interface TestimonialWallData {
  items: Array<{ quote: string; author: string }>;
}

export function renderTestimonialWallHtml(d: Partial<TestimonialWallData>): string {
  const items = Array.isArray(d.items) && d.items.length ? d.items : [];
  if (!items.length) return '';
  return (
    `<div class="ng-marquee"><div class="ng-marquee-track">` +
    [...items, ...items]
      .map(
        (it) =>
          `<div class="ng-marquee-card"><p>“${escHtml(it.quote)}”</p><span>— ${escHtml(
            it.author
          )}</span></div>`
      )
      .join('') +
    `</div></div>`
  );
}

export class TestimonialWallTool {
  private data: TestimonialWallData;
  static get toolbox() {
    return {
      title: 'Testimonial Marquee',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<TestimonialWallData> }) {
    this.data = {
      items:
        data?.items ?? [
          { quote: 'Fastest block editor setup we have ever shipped.', author: 'Maya K., CTO' },
          { quote: 'Coupled preview feels like magic for writers.', author: 'Liam R., Staff Eng' },
          { quote: 'One package replaced 15 separate plugins.', author: 'Priya S., PM' },
        ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card';
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 3;
    area.value = this.data.items.map((i) => `${i.quote} — ${i.author}`).join('\n');
    area.oninput = () => {
      this.data.items = area.value
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => {
          const [quote, author] = l.split('—').map((s) => s.trim());
          return { quote: quote || '', author: author || 'Customer' };
        });
    };
    wrap.append(area);
    return wrap;
  }
  save(): TestimonialWallData {
    return this.data;
  }
}

/* ── 11. Product Roadmap Board ──────────────────────────────────── */
export interface RoadmapData {
  planned: string[];
  inProgress: string[];
  shipped: string[];
}

export function renderRoadmapHtml(d: Partial<RoadmapData>): string {
  const cols = [
    { label: 'Planned', cls: 'is-planned', items: d.planned || [] },
    { label: 'In Progress', cls: 'is-progress', items: d.inProgress || [] },
    { label: 'Shipped', cls: 'is-shipped', items: d.shipped || [] },
  ];
  return (
    `<div class="ng-roadmap">` +
    cols
      .map(
        (c) =>
          `<div class="ng-roadmap-col"><div class="ng-roadmap-head ${c.cls}">${c.label}</div><ul>${c.items
            .map((i) => `<li>${escHtml(i)}</li>`)
            .join('')}</ul></div>`
      )
      .join('') +
    `</div>`
  );
}

export class RoadmapTool {
  private data: RoadmapData;
  static get toolbox() {
    return {
      title: 'Feature Roadmap',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="6" height="18" rx="1"/><rect x="10" y="3" width="6" height="12" rx="1"/><rect x="17" y="3" width="4" height="15" rx="1"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<RoadmapData> }) {
    this.data = {
      planned: data?.planned ?? ['Realtime Yjs sync', 'Mobile bottom toolbar'],
      inProgress: data?.inProgress ?? ['Custom React block SDK', 'Lazy bundle splitting'],
      shipped: data?.shipped ?? ['Coupled BlockRenderer preview', 'Uniform block menus'],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-grid-3';
    (['planned', 'inProgress', 'shipped'] as const).forEach((k) => {
      const a = document.createElement('textarea');
      a.className = 'cdx-input';
      a.rows = 3;
      a.placeholder = k;
      a.value = this.data[k].join('\n');
      a.oninput = () => (this.data[k] = a.value.split('\n').map((s) => s.trim()).filter(Boolean));
      wrap.appendChild(a);
    });
    return wrap;
  }
  save(): RoadmapData {
    return this.data;
  }
}
