import { escHtml } from '../utils/blocksToHtml';

export interface SplitColumnItem {
  width: number; // percentage (e.g. 50)
  kind: 'text' | 'image';
  title?: string;
  text?: string;
  imageUrl?: string;
}

export interface SplitLayoutData {
  columns: SplitColumnItem[];
}

export function renderSplitLayoutHtml(d: Partial<SplitLayoutData>): string {
  const cols = Array.isArray(d.columns) && d.columns.length >= 2 ? d.columns : [];
  if (!cols.length) return '';
  const gridCols = cols.map((c) => `${Math.max(15, Number(c.width) || 50)}fr`).join(' ');
  return (
    `<div class="ng-split-layout" style="grid-template-columns:${gridCols}">` +
    cols
      .map((col) => {
        if (col.kind === 'image') {
          const url = col.imageUrl || 'https://placehold.co/480x280/f4f4f5/52525b?text=Column+Image';
          return `<div class="ng-split-col is-image"><img src="${escHtml(url)}" alt="${escHtml(
            col.title || ''
          )}" loading="lazy">${col.title ? `<p class="ng-split-cap">${escHtml(col.title)}</p>` : ''}</div>`;
        }
        return `<div class="ng-split-col is-text">${
          col.title ? `<h4>${escHtml(col.title)}</h4>` : ''
        }<p>${escHtml(col.text || '')}</p></div>`;
      })
      .join('') +
    '</div>'
  );
}

export class SplitLayoutTool {
  private data: SplitLayoutData;

  static get toolbox() {
    return {
      title: 'Split Columns',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    };
  }

  constructor({ data }: { data?: Partial<SplitLayoutData> }) {
    this.data = {
      columns:
        Array.isArray(data?.columns) && data.columns.length >= 2
          ? data.columns.map((c) => ({
              width: Number(c.width) || Math.round(100 / data.columns!.length),
              kind: c.kind === 'image' ? 'image' : 'text',
              title: c.title ?? '',
              text: c.text ?? '',
              imageUrl: c.imageUrl ?? '',
            }))
          : [
              {
                width: 45,
                kind: 'image',
                title: 'Visual',
                imageUrl: 'https://placehold.co/480x280/f4f4f5/52525b?text=Left+Column',
              },
              {
                width: 55,
                kind: 'text',
                title: 'Split Column Layout',
                text: 'Drag the vertical divider between columns to resize smoothly.',
              },
            ],
    };
  }

  render(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'editor-extra-card ng-split-editor';

    const head = document.createElement('div');
    head.className = 'ng-split-head';
    const label = document.createElement('span');
    label.textContent = 'Drag-Resizable Split Layout';

    const btnWrap = document.createElement('div');
    btnWrap.className = 'ng-split-head-actions';

    const setCount = (n: 2 | 3) => {
      const equal = Math.round(100 / n);
      while (this.data.columns.length < n) {
        this.data.columns.push({ width: equal, kind: 'text', title: `Column ${this.data.columns.length + 1}`, text: '' });
      }
      this.data.columns = this.data.columns.slice(0, n).map((c) => ({ ...c, width: equal }));
      paintCols();
    };

    const twoBtn = document.createElement('button');
    twoBtn.type = 'button';
    twoBtn.className = 'excalidraw-btn';
    twoBtn.textContent = '2 Cols';
    twoBtn.onclick = () => setCount(2);

    const threeBtn = document.createElement('button');
    threeBtn.type = 'button';
    threeBtn.className = 'excalidraw-btn';
    threeBtn.textContent = '3 Cols';
    threeBtn.onclick = () => setCount(3);

    btnWrap.append(twoBtn, threeBtn);
    head.append(label, btnWrap);

    const track = document.createElement('div');
    track.className = 'ng-split-track';

    const paintCols = () => {
      track.innerHTML = '';
      this.data.columns.forEach((col, idx) => {
        const pane = document.createElement('div');
        pane.className = 'ng-split-pane';
        pane.style.flex = `${col.width} 1 0%`;

        const bar = document.createElement('div');
        bar.className = 'ng-split-pane-bar';
        const kindSel = document.createElement('select');
        kindSel.className = 'cdx-input editor-form-select';
        ['text', 'image'].forEach((k) => {
          const o = document.createElement('option');
          o.value = k;
          o.textContent = k === 'image' ? 'Image' : 'Text';
          if (col.kind === k) o.selected = true;
          kindSel.appendChild(o);
        });
        kindSel.onchange = () => {
          col.kind = kindSel.value as 'text' | 'image';
          paintCols();
        };

        const pct = document.createElement('span');
        pct.className = 'ng-split-pct';
        pct.textContent = `${Math.round(col.width)}%`;

        bar.append(kindSel, pct);
        pane.appendChild(bar);

        const titleIn = document.createElement('input');
        titleIn.className = 'cdx-input';
        titleIn.placeholder = col.kind === 'image' ? 'Caption' : 'Column heading';
        titleIn.value = col.title || '';
        titleIn.oninput = () => {
          col.title = titleIn.value;
        };
        pane.appendChild(titleIn);

        if (col.kind === 'image') {
          const preview = document.createElement('img');
          preview.className = 'ng-split-img-preview';
          preview.src = col.imageUrl || 'https://placehold.co/480x240/f4f4f5/52525b?text=Image+Preview';
          preview.alt = col.title || 'Column image';
          pane.appendChild(preview);

          const urlIn = document.createElement('input');
          urlIn.className = 'cdx-input';
          urlIn.type = 'url';
          urlIn.placeholder = 'Paste image URL...';
          urlIn.value = col.imageUrl || '';
          urlIn.oninput = () => {
            col.imageUrl = urlIn.value;
            preview.src = urlIn.value.trim() || 'https://placehold.co/480x240/f4f4f5/52525b?text=Image+Preview';
          };
          pane.appendChild(urlIn);
        } else {
          const txt = document.createElement('textarea');
          txt.className = 'cdx-input';
          txt.rows = 3;
          txt.placeholder = 'Column content...';
          txt.value = col.text || '';
          txt.oninput = () => {
            col.text = txt.value;
          };
          pane.appendChild(txt);
        }

        track.appendChild(pane);

        if (idx < this.data.columns.length - 1) {
          const handle = document.createElement('div');
          handle.className = 'ng-split-gutter';

          const swapBtn = document.createElement('button');
          swapBtn.type = 'button';
          swapBtn.className = 'ng-split-swap-btn';
          swapBtn.title = 'Swap adjacent columns';
          swapBtn.textContent = '⇄';
          swapBtn.onmousedown = (e) => e.stopPropagation();
          swapBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const tmp = this.data.columns[idx];
            this.data.columns[idx] = this.data.columns[idx + 1];
            this.data.columns[idx + 1] = tmp;
            paintCols();
          };
          handle.appendChild(swapBtn);
          handle.title = 'Drag to resize columns';
          handle.addEventListener('pointerdown', (ev) => {
            ev.preventDefault();
            const startX = ev.clientX;
            const totalW = Math.max(100, track.getBoundingClientRect().width);
            const leftStart = this.data.columns[idx].width;
            const rightStart = this.data.columns[idx + 1].width;
            const combined = leftStart + rightStart;

            const onMove = (m: PointerEvent) => {
              const deltaPct = ((m.clientX - startX) / totalW) * 100;
              const nextLeft = Math.min(combined - 20, Math.max(20, leftStart + deltaPct));
              const nextRight = combined - nextLeft;
              this.data.columns[idx].width = Math.round(nextLeft);
              this.data.columns[idx + 1].width = Math.round(nextRight);
              const panes = track.querySelectorAll<HTMLElement>('.ng-split-pane');
              if (panes[idx]) {
                panes[idx].style.flex = `${this.data.columns[idx].width} 1 0%`;
                const p = panes[idx].querySelector('.ng-split-pct');
                if (p) p.textContent = `${this.data.columns[idx].width}%`;
              }
              if (panes[idx + 1]) {
                panes[idx + 1].style.flex = `${this.data.columns[idx + 1].width} 1 0%`;
                const p = panes[idx + 1].querySelector('.ng-split-pct');
                if (p) p.textContent = `${this.data.columns[idx + 1].width}%`;
              }
            };
            const onUp = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          });
          track.appendChild(handle);
        }
      });
    };

    paintCols();
    wrap.append(head, track);
    return wrap;
  }

  save(): SplitLayoutData {
    return this.data;
  }
}
