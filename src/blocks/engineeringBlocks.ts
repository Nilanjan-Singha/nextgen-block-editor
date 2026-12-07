import { escHtml } from '../utils/blocksToHtml';

/* ── 1. Multi-Tab Code Group (Synced across document) ───────────── */
export interface CodeGroupData {
  tabs: Array<{ label: string; code: string }>;
}

export function renderCodeGroupHtml(d: Partial<CodeGroupData>): string {
  const tabs = Array.isArray(d.tabs) && d.tabs.length ? d.tabs : [];
  if (!tabs.length) return '';
  return (
    `<div class="ng-code-group" data-code-group>` +
    `<div class="ng-code-group-bar">` +
    tabs
      .map(
        (t, i) =>
          `<button type="button" class="ng-cg-tab${i === 0 ? ' is-active' : ''}" data-cg-label="${escHtml(
            t.label
          )}" data-cg-idx="${i}">${escHtml(t.label)}</button>`
      )
      .join('') +
    `<button type="button" class="ng-cg-copy" data-cg-copy>Copy</button></div>` +
    tabs
      .map(
        (t, i) =>
          `<pre class="ng-cg-panel${i === 0 ? ' is-active' : ''}" data-cg-panel="${i}"><code>${escHtml(
            t.code
          )}</code></pre>`
      )
      .join('') +
    `</div>`
  );
}

export class CodeGroupTool {
  private data: CodeGroupData;
  static get toolbox() {
    return {
      title: 'Code Group (npm/pnpm)',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<CodeGroupData> }) {
    this.data = {
      tabs:
        Array.isArray(data?.tabs) && data.tabs.length
          ? data.tabs
          : [
              { label: 'npm', code: 'npm install nextgen-block-editor' },
              { label: 'pnpm', code: 'pnpm add nextgen-block-editor' },
              { label: 'yarn', code: 'yarn add nextgen-block-editor' },
              { label: 'bun', code: 'bun add nextgen-block-editor' },
            ],
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card';
    const head = document.createElement('div');
    head.className = 'editor-extra-head';
    head.textContent = 'Synced Multi-Tab Code Group';
    const list = document.createElement('div');
    list.className = 'ng-stack-sm';
    const paint = () => {
      list.innerHTML = '';
      this.data.tabs.forEach((tab, idx) => {
        const row = document.createElement('div');
        row.className = 'ng-inline-grid-2';
        const lbl = document.createElement('input');
        lbl.className = 'cdx-input';
        lbl.placeholder = 'Tab (npm, pnpm...)';
        lbl.value = tab.label;
        lbl.oninput = () => {
          tab.label = lbl.value;
        };
        const code = document.createElement('input');
        code.className = 'cdx-input';
        code.placeholder = 'Command or code...';
        code.value = tab.code;
        code.oninput = () => {
          tab.code = code.value;
        };
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'excalidraw-btn';
        rm.textContent = '×';
        rm.onclick = () => {
          if (this.data.tabs.length <= 1) return;
          this.data.tabs.splice(idx, 1);
          paint();
        };
        row.append(lbl, code, rm);
        list.appendChild(row);
      });
    };
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'excalidraw-btn';
    add.textContent = '+ Add Tab';
    add.onclick = () => {
      this.data.tabs.push({ label: 'tab', code: '' });
      paint();
    };
    paint();
    wrap.append(head, list, add);
    return wrap;
  }
  save(): CodeGroupData {
    return this.data;
  }
}

/* ── 2. Terminal / CLI Session Block ────────────────────────────── */
export interface TerminalData {
  title: string;
  lines: string;
}

export function renderTerminalHtml(d: Partial<TerminalData>): string {
  const raw = String(d.lines || '').trim();
  if (!raw) return '';
  const rows = raw.split('\n');
  const copyText = rows
    .filter((l) => l.trim().startsWith('$'))
    .map((l) => l.trim().replace(/^\$\s*/, ''))
    .join('\n') || raw;
  return (
    `<div class="ng-terminal" data-terminal>` +
    `<div class="ng-terminal-bar"><span class="ng-term-dots"><i></i><i></i><i></i></span><span class="ng-term-title">${escHtml(
      d.title || 'bash'
    )}</span><button type="button" class="ng-term-copy" data-copy-text="${escHtml(copyText)}">Copy</button></div>` +
    `<pre class="ng-terminal-body">${rows
      .map((line) => {
        const isCmd = line.trim().startsWith('$');
        return `<span class="ng-term-line${isCmd ? ' is-cmd' : ''}">${escHtml(line)}</span>`;
      })
      .join('\n')}</pre></div>`
  );
}

export class TerminalTool {
  private data: TerminalData;
  static get toolbox() {
    return {
      title: 'Terminal / CLI',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<TerminalData> }) {
    this.data = {
      title: data?.title ?? 'zsh — ~/project',
      lines:
        data?.lines ??
        '$ npm create vite@latest my-app\n$ cd my-app && npm install nextgen-block-editor\n✓ Ready in 420ms',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card';
    const titleIn = document.createElement('input');
    titleIn.className = 'cdx-input';
    titleIn.placeholder = 'Window title (e.g. bash)';
    titleIn.value = this.data.title;
    titleIn.oninput = () => {
      this.data.title = titleIn.value;
    };
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 4;
    area.placeholder = 'Prefix commands with $ (output lines without $)';
    area.value = this.data.lines;
    area.oninput = () => {
      this.data.lines = area.value;
    };
    wrap.append(titleIn, area);
    return wrap;
  }
  save(): TerminalData {
    return this.data;
  }
}

/* ── 3. HTTP / OpenAPI Endpoint Card ────────────────────────────── */
export interface ApiEndpointData {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  description: string;
  headers: string;
  body: string;
  response: string;
}

export function renderApiEndpointHtml(d: Partial<ApiEndpointData>): string {
  const method = d.method || 'GET';
  const url = d.url || '/api/v1/documents';
  return (
    `<div class="ng-api-card" data-api-card>` +
    `<div class="ng-api-head"><span class="ng-api-method is-${escHtml(
      method.toLowerCase()
    )}">${escHtml(method)}</span><code class="ng-api-url">${escHtml(url)}</code></div>` +
    (d.description ? `<p class="ng-api-desc">${escHtml(d.description)}</p>` : '') +
    `<details class="ng-api-section"><summary>Headers &amp; Body</summary>` +
    (d.headers ? `<pre class="ng-api-pre">${escHtml(d.headers)}</pre>` : '') +
    (d.body ? `<pre class="ng-api-pre">${escHtml(d.body)}</pre>` : '') +
    `</details>` +
    `<details class="ng-api-section" open><summary>Response (200 OK)</summary><pre class="ng-api-pre">${escHtml(
      d.response || '{\n  "ok": true\n}'
    )}</pre></details></div>`
  );
}

export class ApiEndpointTool {
  private data: ApiEndpointData;
  static get toolbox() {
    return {
      title: 'API Endpoint',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<ApiEndpointData> }) {
    this.data = {
      method: data?.method ?? 'POST',
      url: data?.url ?? 'https://api.example.com/v1/posts',
      description: data?.description ?? 'Creates a new published block document.',
      headers: data?.headers ?? 'Authorization: Bearer <token>\nContent-Type: application/json',
      body: data?.body ?? '{\n  "title": "Hello World"\n}',
      response: data?.response ?? '{\n  "id": "doc_123",\n  "status": "published"\n}',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const top = document.createElement('div');
    top.className = 'ng-inline-grid-2';
    const sel = document.createElement('select');
    sel.className = 'cdx-input editor-form-select';
    (['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const).forEach((m) => {
      const o = document.createElement('option');
      o.value = m;
      o.textContent = m;
      if (this.data.method === m) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = () => {
      this.data.method = sel.value as ApiEndpointData['method'];
    };
    const urlIn = document.createElement('input');
    urlIn.className = 'cdx-input';
    urlIn.value = this.data.url;
    urlIn.placeholder = 'Endpoint URL';
    urlIn.oninput = () => {
      this.data.url = urlIn.value;
    };
    top.append(sel, urlIn);
    const desc = document.createElement('input');
    desc.className = 'cdx-input';
    desc.value = this.data.description;
    desc.placeholder = 'Description';
    desc.oninput = () => {
      this.data.description = desc.value;
    };
    const resp = document.createElement('textarea');
    resp.className = 'cdx-input';
    resp.rows = 3;
    resp.value = this.data.response;
    resp.placeholder = 'JSON response';
    resp.oninput = () => {
      this.data.response = resp.value;
    };
    wrap.append(top, desc, resp);
    return wrap;
  }
  save(): ApiEndpointData {
    return this.data;
  }
}

/* ── 4. Environment / Config Diff with Masked Secrets ───────────── */
export interface EnvDiffData {
  leftLabel: string;
  rightLabel: string;
  leftEnv: string;
  rightEnv: string;
}

function maskEnvLines(raw: string): string {
  return raw
    .split('\n')
    .map((line) => {
      const m = line.match(/^([A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD|PASS)[A-Z0-9_]*)\s*=\s*(.+)$/i);
      if (m) return `${m[1]}=••••••••`;
      return line;
    })
    .join('\n');
}

export function renderEnvDiffHtml(d: Partial<EnvDiffData>): string {
  const left = d.leftEnv || '';
  const right = d.rightEnv || '';
  if (!left && !right) return '';
  return (
    `<div class="ng-env-diff" data-env-diff>` +
    `<div class="ng-env-head"><span>Environment Config Diff</span><button type="button" class="ng-env-reveal" data-env-toggle>Reveal Secrets</button></div>` +
    `<div class="ng-env-cols">` +
    `<div><div class="ng-env-label">${escHtml(d.leftLabel || '.env.development')}</div><pre data-masked="${escHtml(
      maskEnvLines(left)
    )}" data-raw="${escHtml(left)}">${escHtml(maskEnvLines(left))}</pre></div>` +
    `<div><div class="ng-env-label">${escHtml(d.rightLabel || '.env.production')}</div><pre data-masked="${escHtml(
      maskEnvLines(right)
    )}" data-raw="${escHtml(right)}">${escHtml(maskEnvLines(right))}</pre></div>` +
    `</div></div>`
  );
}

export class EnvDiffTool {
  private data: EnvDiffData;
  static get toolbox() {
    return {
      title: 'Env / Config Diff',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<EnvDiffData> }) {
    this.data = {
      leftLabel: data?.leftLabel ?? '.env.local',
      rightLabel: data?.rightLabel ?? '.env.production',
      leftEnv: data?.leftEnv ?? 'API_URL=http://localhost:3000\nAPI_SECRET_KEY=dev_123456',
      rightEnv: data?.rightEnv ?? 'API_URL=https://api.myapp.com\nAPI_SECRET_KEY=prod_998877',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const grid = document.createElement('div');
    grid.className = 'editor-diff-inputs';
    const l = document.createElement('textarea');
    l.className = 'cdx-input';
    l.rows = 3;
    l.value = this.data.leftEnv;
    l.oninput = () => {
      this.data.leftEnv = l.value;
    };
    const r = document.createElement('textarea');
    r.className = 'cdx-input';
    r.rows = 3;
    r.value = this.data.rightEnv;
    r.oninput = () => {
      this.data.rightEnv = r.value;
    };
    grid.append(l, r);
    wrap.append(grid);
    return wrap;
  }
  save(): EnvDiffData {
    return this.data;
  }
}

/* ── 5. Browser Support / Compatibility Matrix ──────────────────── */
export interface BrowserSupportData {
  feature: string;
  chrome: string;
  safari: string;
  firefox: string;
  edge: string;
}

export function renderBrowserSupportHtml(d: Partial<BrowserSupportData>): string {
  const browsers = [
    { name: 'Chrome', ver: d.chrome || '120+' },
    { name: 'Safari', ver: d.safari || '17.2+' },
    { name: 'Firefox', ver: d.firefox || '121+' },
    { name: 'Edge', ver: d.edge || '120+' },
  ];
  return (
    `<div class="ng-browser-matrix">` +
    `<div class="ng-bm-title">${escHtml(d.feature || 'Browser Support')}</div>` +
    `<div class="ng-bm-grid">` +
    browsers
      .map((b) => {
        const no = /^(no|unsupported|✕|-)$/i.test(b.ver.trim());
        return `<div class="ng-bm-item${no ? ' is-no' : ' is-yes'}"><strong>${b.name}</strong><span>${escHtml(
          b.ver
        )}</span></div>`;
      })
      .join('') +
    `</div></div>`
  );
}

export class BrowserSupportTool {
  private data: BrowserSupportData;
  static get toolbox() {
    return {
      title: 'Browser Support',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<BrowserSupportData> }) {
    this.data = {
      feature: data?.feature ?? 'CSS Container Queries',
      chrome: data?.chrome ?? '105+',
      safari: data?.safari ?? '16.0+',
      firefox: data?.firefox ?? '110+',
      edge: data?.edge ?? '105+',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const feat = document.createElement('input');
    feat.className = 'cdx-input';
    feat.value = this.data.feature;
    feat.placeholder = 'Feature name';
    feat.oninput = () => {
      this.data.feature = feat.value;
    };
    const row = document.createElement('div');
    row.className = 'ng-grid-4';
    (['chrome', 'safari', 'firefox', 'edge'] as const).forEach((k) => {
      const inp = document.createElement('input');
      inp.className = 'cdx-input';
      inp.placeholder = k;
      inp.value = this.data[k];
      inp.oninput = () => {
        this.data[k] = inp.value;
      };
      row.appendChild(inp);
    });
    wrap.append(feat, row);
    return wrap;
  }
  save(): BrowserSupportData {
    return this.data;
  }
}

/* ── 6. File Tree Explorer ──────────────────────────────────────── */
export interface FileTreeData {
  root: string;
  tree: string;
}

export function renderFileTreeHtml(d: Partial<FileTreeData>): string {
  const lines = String(d.tree || '')
    .split('\n')
    .filter((l) => l.trim().length > 0);
  if (!lines.length) return '';
  return (
    `<div class="ng-file-tree"><div class="ng-ft-head">📁 ${escHtml(d.root || 'project/')}</div>` +
    `<ul class="ng-ft-list">` +
    lines
      .map((line) => {
        const indent = line.search(/\S/);
        const clean = line.trim();
        const hashIdx = clean.indexOf('#');
        const mainRaw = hashIdx !== -1 ? clean.slice(0, hashIdx).trim() : clean;
        const comment = hashIdx !== -1 ? clean.slice(hashIdx + 1).trim() : '';
        const active = mainRaw.endsWith('*');
        const name = active ? mainRaw.slice(0, -1).trim() : mainRaw;
        const isDir = name.endsWith('/');
        const commentHtml = comment
          ? ` <span class="ng-ft-comment"># ${escHtml(comment)}</span>`
          : '';
        return `<li class="ng-ft-item${active ? ' is-active' : ''}" style="padding-left:${
          10 + indent * 10
        }px">${isDir ? '📂' : '📄'} ${escHtml(name)}${commentHtml}</li>`;
      })
      .join('') +
    `</ul></div>`
  );
}

export class FileTreeTool {
  private data: FileTreeData;
  static get toolbox() {
    return {
      title: 'File Tree',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    };
  }
  constructor({ data }: { data?: Partial<FileTreeData> }) {
    this.data = {
      root: data?.root ?? 'nextgen-app/',
      tree: data?.tree ?? 'src/\n  components/\n    Editor.tsx*\n  App.tsx\npackage.json',
    };
  }
  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-stack-sm';
    const rootIn = document.createElement('input');
    rootIn.className = 'cdx-input';
    rootIn.value = this.data.root;
    rootIn.placeholder = 'Root folder';
    rootIn.oninput = () => {
      this.data.root = rootIn.value;
    };
    const area = document.createElement('textarea');
    area.className = 'cdx-input';
    area.rows = 5;
    area.value = this.data.tree;
    area.placeholder = 'Indent with 2 spaces; suffix folders with / and active files with *';
    area.oninput = () => {
      this.data.tree = area.value;
    };
    wrap.append(rootIn, area);
    return wrap;
  }
  save(): FileTreeData {
    return this.data;
  }
}
