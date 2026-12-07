import type { EditorJSData } from '../types';
import { blocksToMarkdown } from './markdown';
import { SLASH_FUZZY_ALIASES } from './presets';

const RECENT_TOOLS_KEY = 'ng-editor-recent-tools-v1';

export function recordRecentTool(toolName: string): void {
  try {
    const raw = localStorage.getItem(RECENT_TOOLS_KEY);
    const prev = raw ? (JSON.parse(raw) as string[]) : [];
    const next = [toolName, ...prev.filter((t) => t !== toolName)].slice(0, 8);
    localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function getRecentTools(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_TOOLS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/* ── 1. Fuzzy Slash Search + Recently Used Ranking ──────────────── */
export function attachFuzzySlashAndRecents(container: HTMLElement): () => void {
  const applyAliasFilter = (input: HTMLInputElement) => {
    const q = input.value.trim().toLowerCase();
    const popover = input.closest('.ce-popover');
    if (!popover || !q) return;
    const items = Array.from(popover.querySelectorAll<HTMLElement>('.ce-popover-item'));
    let visibleCount = 0;

    items.forEach((item) => {
      const name = item.dataset.itemName || '';
      const title = (item.textContent || '').toLowerCase();
      const aliases = SLASH_FUZZY_ALIASES[name] || [];
      const matchesAlias = aliases.some((a) => a.includes(q) || q.includes(a));
      const matchesTitle = title.includes(q) || name.toLowerCase().includes(q);
      if (matchesAlias || matchesTitle) {
        item.classList.remove('ce-popover-item--hidden');
        item.style.display = '';
        visibleCount++;
      }
    });

    const nothingEl = popover.querySelector<HTMLElement>('.ce-popover__nothing-found-message');
    if (nothingEl && visibleCount > 0) {
      nothingEl.classList.remove('ce-popover__nothing-found-message--displayed');
      nothingEl.style.display = 'none';
    }
  };

  const onInput = (e: Event) => {
    const input = e.target as HTMLInputElement | null;
    if (!input || !input.closest('.ce-popover__search')) return;
    // Run after Editor.js built-in filter finishes hiding non-title matches
    queueMicrotask(() => applyAliasFilter(input));
    setTimeout(() => applyAliasFilter(input), 10);
  };

  const onClick = (e: Event) => {
    const target = e.target as HTMLElement | null;
    const item = target?.closest<HTMLElement>('.ce-popover-item');
    if (item?.dataset.itemName) {
      recordRecentTool(item.dataset.itemName);
    }
  };

  container.addEventListener('input', onInput, true);
  container.addEventListener('keyup', onInput, true);
  container.addEventListener('click', onClick, true);
  return () => {
    container.removeEventListener('input', onInput, true);
    container.removeEventListener('keyup', onInput, true);
    container.removeEventListener('click', onClick, true);
  };
}

/* ── 2. Multi-Block Selection (Shift+Click) & Batch Actions ─────── */
export function attachMultiBlockSelection(
  container: HTMLElement,
  onMutateDoc?: (mutator: (latest: EditorJSData) => EditorJSData) => void | Promise<void>
): () => void {
  const selected = new Set<HTMLElement>();
  const bar = document.createElement('div');
  bar.className = 'ng-batch-bar';
  bar.style.display = 'none';
  container.appendChild(bar);

  const getBlocks = () => {
    const redactor =
      container.querySelector<HTMLElement>('#editorjs > .codex-editor > .codex-editor__redactor') ||
      container.querySelector<HTMLElement>('.codex-editor__redactor');
    if (!redactor) return [];
    return Array.from(redactor.children).filter((el): el is HTMLElement =>
      el.classList.contains('ce-block')
    );
  };

  const clearSelection = () => {
    selected.forEach((el) => el.classList.remove('ng-block-selected'));
    selected.clear();
    bar.style.display = 'none';
  };

  const renderBar = () => {
    if (selected.size === 0) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'flex';
    bar.innerHTML = '';

    const count = document.createElement('span');
    count.className = 'ng-batch-count';
    count.textContent = `${selected.size} block${selected.size === 1 ? '' : 's'} selected`;

    const mkBtn = (label: string, fn: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'excalidraw-btn';
      b.textContent = label;
      b.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        fn();
      };
      return b;
    };

    const selectedIndices = () => {
      const all = getBlocks();
      return all
        .map((el, idx) => (selected.has(el) ? idx : -1))
        .filter((i) => i >= 0)
        .sort((a, b) => a - b);
    };

    const dupBtn = mkBtn('Duplicate', () => {
      const idxs = selectedIndices();
      if (!idxs.length || !onMutateDoc) return;
      void onMutateDoc((latest) => {
        const next = [...(latest.blocks || [])];
        const clones = idxs
          .map((i) => next[i])
          .filter(Boolean)
          .map((b) => JSON.parse(JSON.stringify(b)) as EditorJSData['blocks'][number]);
        next.splice(idxs[idxs.length - 1] + 1, 0, ...clones);
        return { ...latest, blocks: next };
      });
      clearSelection();
    });

    const copyMdBtn = mkBtn('Copy MD', () => {
      const idxs = selectedIndices();
      if (!idxs.length || !onMutateDoc) return;
      void onMutateDoc((latest) => {
        const subset = idxs.map((i) => latest.blocks[i]).filter(Boolean);
        const md = blocksToMarkdown({ blocks: subset });
        navigator.clipboard?.writeText(md).catch(() => {});
        return latest;
      });
    });

    const delBtn = mkBtn('Delete', () => {
      const idxs = new Set(selectedIndices());
      if (!idxs.size || !onMutateDoc) return;
      void onMutateDoc((latest) => {
        const remaining = (latest.blocks || []).filter((_, i) => !idxs.has(i));
        return {
          ...latest,
          blocks: remaining.length ? remaining : [{ type: 'paragraph', data: { text: '' } }],
        };
      });
      clearSelection();
    });

    const clearBtn = mkBtn('×', clearSelection);
    bar.append(count, dupBtn, copyMdBtn, delBtn, clearBtn);
  };

  const onClick = (e: MouseEvent) => {
    if (!e.shiftKey) return;
    const target = e.target as HTMLElement | null;
    if (!target || target.closest('.ng-batch-bar')) return;
    const all = getBlocks();
    const block = all.find((b) => b.contains(target));
    if (!block) return;
    e.preventDefault();
    if (selected.has(block)) {
      selected.delete(block);
      block.classList.remove('ng-block-selected');
    } else {
      selected.add(block);
      block.classList.add('ng-block-selected');
    }
    renderBar();
  };

  container.addEventListener('click', onClick, true);
  return () => {
    container.removeEventListener('click', onClick, true);
    clearSelection();
    bar.remove();
  };
}

/* ── 3. Inline Ghost Text Autocomplete (Tab to Accept, Esc Dismiss) */
const GHOST_SUGGESTIONS: Array<[RegExp, string]> = [
  [/\bnextgen\s*$/i, ' block editor makes structured publishing effortless.'],
  [/\bwelcome\s*$/i, ' to your new modular workspace.'],
  [/\bin summary\s*$/i, ', these changes streamline authoring and rendering across the board.'],
  [/\bfor example\s*$/i, ', you can press / to insert interactive blocks or Cmd+K to open the command palette.'],
  [/\btodo\s*$/i, ': review architecture, verify tests, and ship v2.0.'],
];

export function attachGhostTextAutocomplete(
  container: HTMLElement,
  isEnabled: () => boolean
): () => void {
  let timer: number | null = null;
  let ghostEl: HTMLSpanElement | null = null;

  const clearGhost = () => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
    ghostEl?.remove();
    ghostEl = null;
  };

  const onInput = (e: Event) => {
    clearGhost();
    if (!isEnabled()) return;
    const target = e.target as HTMLElement | null;
    if (!target || !target.classList.contains('ce-paragraph')) return;

    timer = window.setTimeout(() => {
      const text = (target.textContent || '').trimEnd();
      if (text.length < 4) return;
      const match = GHOST_SUGGESTIONS.find(([rx]) => rx.test(text));
      const suggestion = match ? match[1] : '';
      if (!suggestion) return;
      const span = document.createElement('span');
      span.className = 'ng-ghost-text';
      span.contentEditable = 'false';
      span.textContent = suggestion;
      target.appendChild(span);
      ghostEl = span;
    }, 850);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!ghostEl) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      const text = ghostEl.textContent || '';
      const parent = ghostEl.parentElement;
      ghostEl.remove();
      ghostEl = null;
      if (parent) {
        parent.appendChild(document.createTextNode(text));
      }
      return;
    }
    if (e.key === 'Escape' || e.key.length === 1) {
      clearGhost();
    }
  };

  container.addEventListener('input', onInput, true);
  container.addEventListener('keydown', onKeyDown, true);
  return () => {
    clearGhost();
    container.removeEventListener('input', onInput, true);
    container.removeEventListener('keydown', onKeyDown, true);
  };
}

/* ── 4. Built-In Stock Media & Icon Picker ──────────────────────── */
const STOCK_PHOTOS = [
  { label: 'Minimal Workspace', url: 'https://placehold.co/640x360/f4f4f5/18181b?text=Minimal+Workspace' },
  { label: 'Abstract Gradient', url: 'https://placehold.co/640x360/312e81/e0e7ff?text=Abstract+Studio' },
  { label: 'Architecture', url: 'https://placehold.co/640x360/18181b/fafafa?text=Modern+Architecture' },
  { label: 'Nature Light', url: 'https://placehold.co/640x360/064e3b/d1fae5?text=Botanical+Light' },
  { label: 'Product Mockup', url: 'https://placehold.co/640x360/1e293b/f8fafc?text=Product+Showcase' },
  { label: 'Editorial Paper', url: 'https://placehold.co/640x360/fef3c7/78350f?text=Editorial+Print' },
];

export function attachStockMediaPicker(container: HTMLElement): () => void {
  const enhance = () => {
    container
      .querySelectorAll<HTMLElement>('.custom-media-fields, .editor-cover-controls')
      .forEach((host) => {
        if (host.querySelector('.ng-stock-picker-btn')) return;
        const urlInput = host.querySelector<HTMLInputElement>('input[type="url"], input[type="text"][placeholder*="URL" i]');
        if (!urlInput) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'excalidraw-btn ng-stock-picker-btn';
        btn.textContent = '✨ Stock';
        btn.title = 'Choose from built-in stock placeholders';

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          let pop = host.querySelector<HTMLElement>('.ng-stock-popover');
          if (pop) {
            pop.remove();
            return;
          }
          pop = document.createElement('div');
          pop.className = 'ng-stock-popover';
          STOCK_PHOTOS.forEach((ph) => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'ng-stock-card';
            card.innerHTML = `<img src="${ph.url}" alt="${ph.label}"><span>${ph.label}</span>`;
            card.onclick = (ev) => {
              ev.preventDefault();
              urlInput.value = ph.url;
              urlInput.dispatchEvent(new Event('input', { bubbles: true }));
              pop?.remove();
            };
            pop!.appendChild(card);
          });
          host.appendChild(pop);
        });

        urlInput.insertAdjacentElement('afterend', btn);
      });
  };

  enhance();
  const obs = new MutationObserver(() => enhance());
  obs.observe(container, { childList: true, subtree: true });
  return () => obs.disconnect();
}
