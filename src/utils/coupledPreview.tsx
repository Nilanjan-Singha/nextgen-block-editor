import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { BlockRenderer } from '../components/BlockRenderer';
import { blocksToHtml } from './blocksToHtml';
import type { BlockEditorHandle, EditorJSData } from '../types';
import {
  applyBlockMenuPrefs,
  convertBlockData,
  getConvertTargetsForBlock,
  getMenuRowsForBlock,
  type BlockMenuPrefs,
} from './blockMenuAddons';
import { getBlockPrefKey, getBlockPrefs, setBlockPrefs } from './blockPrefsStore';

const NATIVE_INLINE_BLOCKS = new Set([
  'paragraph',
  'header',
  'h1',
  'h2',
  'h3',
  'list',
  'nestedlist',
  'checklist',
  'quote',
  'pullquote',
  'delimiter',
  'code',
  'table',
  'toggleh1',
  'toggleh2',
  'toggleh3',
  'today',
  'comment',
  'settings',
  'export',
]);

const PLACEHOLDER_GIF_URL =
  'https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3YzUwcTR6cGl1MmUweGFrN2NmaWJkYTcweWRkMnRmOWczZDB4Nmd1bSZlcD12MV9naWZzX3RyZW5kaW5nJmN0PWc/Zl7u48zLVFgLpRwq6f/giphy.gif';

const PLACEHOLDER_YT_EMBED_URL = 'https://www.youtube.com/embed/aqz-KE-bpKQ';

function buildPlaceholderBlock(
  blockData: EditorJSData['blocks'][number]
): EditorJSData['blocks'][number] | null {
  switch (blockData.type) {
    case 'image':
    case 'inlineImage':
    case 'simpleImage':
      return {
        ...blockData,
        data: {
          file: { url: 'https://placehold.co/480x260/f4f4f5/52525b?text=Image+Placeholder' },
          url: 'https://placehold.co/480x260/f4f4f5/52525b?text=Image+Placeholder',
          caption: '',
        },
      };
    case 'gif':
      return {
        ...blockData,
        data: {
          url: PLACEHOLDER_GIF_URL,
          caption: '',
        },
      };
    case 'embed':
      return {
        ...blockData,
        data: {
          embed: PLACEHOLDER_YT_EMBED_URL,
          align: 'center',
          size: 'medium',
          caption: '',
        },
      };
    case 'gallery':
      return {
        ...blockData,
        data: {
          items: [
            'https://placehold.co/400x240/f4f4f5/52525b?text=Gallery+1',
            'https://placehold.co/400x240/e4e4e7/3f3f46?text=Gallery+2',
            'https://placehold.co/400x240/f4f4f5/52525b?text=Gallery+3',
          ],
        },
      };
    case 'carousel':
      return {
        ...blockData,
        data: {
          items: [
            { url: 'https://placehold.co/480x240/f4f4f5/52525b?text=Slide+1', caption: 'Slide 1 placeholder' },
            { url: 'https://placehold.co/480x240/e4e4e7/3f3f46?text=Slide+2', caption: 'Slide 2 placeholder' },
          ],
        },
      };
    case 'masonry':
      return {
        ...blockData,
        data: {
          columns: 3,
          items: [
            { url: 'https://placehold.co/320x360/f4f4f5/52525b?text=Masonry+1', caption: 'Item 1' },
            { url: 'https://placehold.co/320x220/e4e4e7/3f3f46?text=Masonry+2', caption: 'Item 2' },
            { url: 'https://placehold.co/320x300/f4f4f5/52525b?text=Masonry+3', caption: 'Item 3' },
          ],
        },
      };
    case 'compare':
      return {
        ...blockData,
        data: {
          beforeUrl: 'https://placehold.co/480x270/e4e4e7/3f3f46?text=Before',
          afterUrl: 'https://placehold.co/480x270/18181b/f4f4f5?text=After',
          beforeLabel: 'Before',
          afterLabel: 'After',
        },
      };
    case 'bento':
      return {
        ...blockData,
        data: {
          preset: 'hero-left',
          tiles: [
            {
              kind: 'image',
              url: 'https://placehold.co/420x260/f4f4f5/52525b?text=Bento+Hero',
              title: 'Featured Tile',
              badge: 'Placeholder',
            },
            {
              kind: 'text',
              title: 'Tile 2',
              text: 'Double-click to customize this bento grid.',
            },
            {
              kind: 'text',
              title: 'Tile 3',
              text: 'Supports images, badges, and descriptions.',
            },
          ],
        },
      };
    case 'cards':
      return {
        ...blockData,
        data: {
          cards: [
            {
              title: 'Card One',
              subtitle: 'Placeholder card — click ✎ Edit to customize',
              badge: 'Sample',
              url: 'https://placehold.co/',
            },
            {
              title: 'Card Two',
              subtitle: 'Add links, badges, and descriptions',
              badge: 'Demo',
              url: 'https://placehold.co/',
            },
          ],
        },
      };
    case 'video':
      return {
        ...blockData,
        data: {
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          poster: 'https://placehold.co/800x450/18181b/f4f4f5?text=Video+Placeholder',
          caption: '',
        },
      };
    case 'audio':
      return {
        ...blockData,
        data: {
          url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
          title: 'Sample Audio Track',
          artist: 'Placeholder Artist',
          coverUrl: 'https://placehold.co/300x300/f4f4f5/52525b?text=Audio+Cover',
        },
      };
    case 'musicCarousel':
      return {
        ...blockData,
        data: {
          heading: '',
          tracks: [
            {
              url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
              title: 'Track One',
              artist: 'Artist A',
              coverUrl: 'https://placehold.co/300x300/f4f4f5/52525b?text=Track+1',
            },
            {
              url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
              title: 'Track Two',
              artist: 'Artist B',
              coverUrl: 'https://placehold.co/300x300/e4e4e7/3f3f46?text=Track+2',
            },
          ],
        },
      };
    case 'bookmark':
    case 'linkTool':
      return {
        ...blockData,
        data: {
          link: 'https://placehold.co/',
          meta: {
            title: 'Placeholder Bookmark',
            description: 'Add a URL to preview link metadata',
            image: { url: 'https://placehold.co/320x180/f4f4f5/52525b?text=Bookmark' },
          },
        },
      };
    case 'tags':
      return {
        ...blockData,
        data: { tags: ['design', 'editor', 'placeholder'] },
      };
    case 'badges':
      return {
        ...blockData,
        data: {
          items: [
            { label: 'New', tone: 'indigo' },
            { label: 'Beta', tone: 'emerald' },
          ],
        },
      };
    case 'hotkey':
      return {
        ...blockData,
        data: { keys: ['Ctrl', 'K'], label: 'Quick Command' },
      };
    case 'alert':
      return {
        ...blockData,
        data: { variant: 'info', message: 'Informational alert note' },
      };
    case 'callout':
      return {
        ...blockData,
        data: { icon: '💡', title: 'Callout', text: 'Callout details', variant: 'info' },
      };
    case 'frame':
      return {
        ...blockData,
        data: {
          device: 'browser',
          url: 'https://placehold.co/480x270/f4f4f5/52525b?text=Frame+Preview',
          caption: 'Frame placeholder',
        },
      };
    default:
      return null;
  }
}

export function renderBlockSafe(block: EditorJSData['blocks'][number]) {
  if (block.type === 'cover') {
    const d = (block.data || {}) as {
      coverUrl?: string;
      gradient?: string;
      icon?: string;
      title?: string;
      subtitle?: string;
    };
    const coverUrl = d.coverUrl?.trim();
    const bannerStyle: React.CSSProperties = coverUrl
      ? {
          backgroundImage: `url("${coverUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }
      : {
          background: 'var(--ng-muted, #f4f4f5)',
        };
    return (
      <div className="article nextgen-editor-article">
        <div>
          <header className="editor-cover-card">
            <div className="editor-cover-banner" style={bannerStyle} />
            {d.icon ? <div className="editor-cover-icon">{d.icon}</div> : null}
            <div className="editor-cover-meta">
              {d.title ? <h1 className="editor-cover-title">{d.title}</h1> : null}
              {d.subtitle ? <p className="editor-cover-subtitle">{d.subtitle}</p> : null}
            </div>
          </header>
        </div>
      </div>
    );
  }
  return <BlockRenderer data={{ blocks: [block] }} />;
}

export function applyPlaceholderBlocks(data: EditorJSData): EditorJSData {
  if (!data || !Array.isArray(data.blocks)) return data;
  return {
    ...data,
    blocks: data.blocks.map((block) => {
      if (block.type === 'excalidraw' || block.type === 'drawing') {
        return block;
      }
      const renderedHtml = blocksToHtml({ blocks: [block] }).trim();
      if (!renderedHtml) {
        return buildPlaceholderBlock(block) || block;
      }
      return block;
    }),
  };
}

interface MountedPreview {
  root: Root;
  host: HTMLDivElement;
  renderTarget: HTMLDivElement;
  blockKey: string;
}

type ImgAlign = 'left' | 'center' | 'right';
type ImgSize = 'small' | 'medium' | 'large' | 'full';
interface ImgOpts {
  align: ImgAlign;
  size: ImgSize;
}

export function attachCoupledBlockRenderer(
  container: HTMLElement,
  getLatestDoc: () => EditorJSData,
  editorRef: React.RefObject<BlockEditorHandle | null>,
  onMutateDoc?: (mutator: (latest: EditorJSData) => EditorJSData) => void | Promise<void>
): () => void {
  const mounted = new Map<HTMLElement, MountedPreview>();
  const blockPrefs = new WeakMap<HTMLElement, BlockMenuPrefs>();
  const knownBlocks = new WeakSet<HTMLElement>();
  let initializedBlocks = false;
  let lastActiveBlock: HTMLElement | null = null;
  let currentlyEditingBlock: HTMLElement | null = null;
  let suppressUnsettle = false;
  let settleTimer: number | null = null;
  let settling = false;
  let hasPendingSettle = false;
  let pendingActiveBlock: HTMLElement | null = null;

  const isMediaOptsBlock = (blockEl: HTMLElement | null) => {
    if (!blockEl) return false;
    const t = blockEl.dataset.ngBlockType;
    if (t === 'image' || t === 'inlineImage' || t === 'simpleImage' || t === 'gif') {
      return true;
    }
    return Boolean(blockEl.querySelector('.custom-media-fields'));
  };

  const applyImgAttrs = (el: HTMLElement | null | undefined, prefs?: BlockMenuPrefs) => {
    if (!el) return;
    el.dataset.imgAlign = prefs?.align || 'center';
    el.dataset.imgSize = prefs?.size || 'full';
  };

  const syncDomFromPref = (blockEl: HTMLElement, key: string, val: string) => {
    if (key === 'variant') {
      const sel = blockEl.querySelector<HTMLSelectElement>('select');
      if (sel && Array.from(sel.options).some((o) => o.value === val)) {
        sel.value = val;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else if (key === 'device') {
      const sel = blockEl.querySelector<HTMLSelectElement>('.editor-frame-controls select, select');
      if (sel && Array.from(sel.options).some((o) => o.value === val)) {
        sel.value = val;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else if (key === 'display') {
      const cb = blockEl.querySelector<HTMLInputElement>('input[type="checkbox"]');
      if (cb) {
        const wantDisplay = val === 'block';
        if (cb.checked !== wantDisplay) {
          cb.checked = wantDisplay;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    } else if (key === 'state') {
      const details = blockEl.querySelector<HTMLDetailsElement>('details');
      if (details) details.open = val === 'open';
    }
  };

  const getTopLevelRedactor = (): HTMLElement | null =>
    container.querySelector<HTMLElement>('#editorjs > .codex-editor > .codex-editor__redactor') ||
    container.querySelector<HTMLElement>('.codex-editor__redactor');

  const getTopLevelBlocks = (): HTMLElement[] => {
    const redactor = getTopLevelRedactor();
    if (!redactor) return [];
    return Array.from(redactor.children).filter((el): el is HTMLElement =>
      el.classList.contains('ce-block')
    );
  };

  const getTopLevelBlockFromTarget = (target: HTMLElement | null): HTMLElement | null => {
    if (!target) return null;
    const redactor = getTopLevelRedactor();
    if (!redactor) return target.closest<HTMLElement>('.ce-block');
    let cur: HTMLElement | null = target;
    while (cur && cur.parentElement !== redactor) {
      cur = cur.parentElement;
    }
    return cur && cur.classList.contains('ce-block') ? cur : null;
  };

  const inferBlockTypeFromDom = (blockEl: HTMLElement): string | undefined => {
    if (blockEl.dataset.ngBlockType) return blockEl.dataset.ngBlockType;
    if (blockEl.querySelector('.custom-media-fields')) return 'image';
    if (blockEl.querySelector('.editor-gallery-builder, .editor-gallery')) return 'gallery';
    if (blockEl.querySelector('.editor-carousel-builder, .editor-carousel')) return 'carousel';
    if (blockEl.querySelector('.editor-masonry-builder, .editor-masonry')) return 'masonry';
    if (blockEl.querySelector('.editor-compare-builder, .editor-compare')) return 'compare';
    if (blockEl.querySelector('.editor-bento-shell, .editor-bento')) return 'bento';
    if (blockEl.querySelector('.editor-audio-builder, .editor-audio-card')) return 'audio';
    if (blockEl.querySelector('.editor-video-el, .editor-video-block')) return 'video';
    if (blockEl.querySelector('.editor-embed-wrap')) return 'embed';
    if (blockEl.querySelector('.excalidraw-tool')) return 'excalidraw';
    return undefined;
  };

  const getPrefKeyForBlockEl = (blockEl: HTMLElement): string => {
    const allBlocks = getTopLevelBlocks();
    const idx = Math.max(0, allBlocks.indexOf(blockEl));
    const blockId = blockEl.dataset.id;
    const blockType = inferBlockTypeFromDom(blockEl);
    return getBlockPrefKey({ id: blockId, type: blockType }, idx);
  };

  const readPrefs = (blockEl: HTMLElement): BlockMenuPrefs => {
    const cached = blockPrefs.get(blockEl);
    if (cached && Object.keys(cached).length > 0) return cached;
    const stored = getBlockPrefs(getPrefKeyForBlockEl(blockEl));
    blockPrefs.set(blockEl, stored);
    return stored;
  };

  const writePrefs = (blockEl: HTMLElement, prefs: BlockMenuPrefs) => {
    blockPrefs.set(blockEl, prefs);
    setBlockPrefs(getPrefKeyForBlockEl(blockEl), prefs);
  };

  const syncBlockMediaAttrs = (blockEl: HTMLElement) => {
    const prefs = readPrefs(blockEl);
    const contentEl = blockEl.querySelector<HTMLElement>('.ce-block__content');
    applyBlockMenuPrefs(contentEl, prefs);
    const entry = contentEl ? mounted.get(contentEl) : undefined;
    applyBlockMenuPrefs(entry?.renderTarget, prefs);

    if (isMediaOptsBlock(blockEl)) {
      const previewEl = blockEl.querySelector<HTMLElement>('.custom-media-preview');
      applyImgAttrs(previewEl, prefs);
      applyImgAttrs(entry?.renderTarget, prefs);
    }
  };

  const unifySettingsPopover = (blockEl: HTMLElement | null) => {
    const popoverItems = container.querySelector<HTMLElement>('.ce-settings .ce-popover__items');
    if (!popoverItems) return;

    // 1. Render per-component add-on pill rows (Align, Size, Columns, Width, Density, Convert To, Duplicate)
    if (blockEl) {
      injectPopoverAddonOptions(blockEl);
    }

    // 2. Group native renderSettings() items (Align, Size, Platform, Tone, Background)
    //    into the same compact pill-row UI so all block menus look uniform.
    popoverItems.querySelectorAll('.ng-popover-unified-opts').forEach((n) => n.remove());

    const items = Array.from(popoverItems.querySelectorAll<HTMLElement>('.ce-popover-item'));
    if (!items.length) return;

    type GroupDef = { label: string; match: RegExp; shortLabel?: (t: string) => string };
    const groups: GroupDef[] = [
      {
        label: 'Platform',
        match: /^(Twitter\s*\/\s*X|X|LinkedIn|Instagram)$/i,
        shortLabel: (t) => (/twitter/i.test(t) ? 'X' : t),
      },
      {
        label: 'Align',
        match: /^Align\s+(Left|Center|Right)$|^(Left|Center|Right)$/i,
        shortLabel: (t) => t.replace(/^Align\s+/i, ''),
      },
      {
        label: 'Size',
        match: /^(Size:\s*)?(Small|Medium|Large|Full)$/i,
        shortLabel: (t) => {
          const clean = t.replace(/^Size:\s*/i, '');
          if (/^small$/i.test(clean)) return 'S';
          if (/^medium$/i.test(clean)) return 'M';
          if (/^large$/i.test(clean)) return 'L';
          return clean;
        },
      },
      {
        label: 'Theme',
        match: /^(Tone:\s*|Bg:\s*|Theme:\s*)?(Dark|Light|Indigo|Slate|Emerald|Rose|Warm|Clean|Neutral)$/i,
        shortLabel: (t) => t.replace(/^(Tone:\s*|Bg:\s*|Theme:\s*)/i, ''),
      },
    ];

    const wrap = document.createElement('div');
    wrap.className = 'ng-popover-media-opts ng-popover-unified-opts';
    let addedAnyGroup = false;

    groups.forEach((g) => {
      const matched: Array<{ el: HTMLElement; text: string }> = [];
      items.forEach((item) => {
        if (item.classList.contains('ng-popover-item-grouped')) return;
        const titleEl = item.querySelector<HTMLElement>('.ce-popover-item__title');
        const raw = (titleEl?.textContent || item.textContent || '').trim();
        if (g.match.test(raw)) {
          matched.push({ el: item, text: raw });
        }
      });

      if (matched.length < 2) return;
      addedAnyGroup = true;

      const row = document.createElement('div');
      row.className = 'ng-popover-media-row';
      const labelEl = document.createElement('span');
      labelEl.className = 'ng-popover-media-label';
      labelEl.textContent = g.label;

      const pills = document.createElement('div');
      pills.className = 'ng-popover-media-pills';

      matched.forEach(({ el, text }) => {
        el.classList.add('ng-popover-item-grouped');
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = el.classList.contains('ce-popover-item--active');
        btn.className = `ng-img-opt-btn${isActive ? ' is-active' : ''}`;
        btn.textContent = g.shortLabel ? g.shortLabel(text) : text;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          el.click();
          pills.querySelectorAll('.ng-img-opt-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          window.setTimeout(() => {
            void settleOtherBlocks(null);
          }, 60);
        });
        pills.appendChild(btn);
      });

      row.append(labelEl, pills);
      wrap.appendChild(row);
    });

    if (addedAnyGroup) {
      popoverItems.prepend(wrap);
    }
  };
  const injectPopoverAddonOptions = (blockEl: HTMLElement) => {
    const popoverItems = container.querySelector<HTMLElement>('.ce-settings .ce-popover__items');
    if (!popoverItems) return;
    popoverItems.querySelectorAll('.ng-popover-addon-opts').forEach((n) => n.remove());

    const blockType = blockEl.dataset.ngBlockType;
    const rows = getMenuRowsForBlock(blockType);
    const convertTargets = getConvertTargetsForBlock(blockType);
    if (!rows.length && !convertTargets.length && !onMutateDoc) return;

    const current: BlockMenuPrefs = readPrefs(blockEl);

    const wrap = document.createElement('div');
    wrap.className = 'ng-popover-media-opts ng-popover-addon-opts';

    rows.forEach((rowCfg) => {
      const row = document.createElement('div');
      row.className = 'ng-popover-media-row';
      const title = document.createElement('span');
      title.className = 'ng-popover-media-label';
      title.textContent = rowCfg.label;
      const pills = document.createElement('div');
      pills.className = 'ng-popover-media-pills';
      const activeVal = current[rowCfg.key] || rowCfg.defaultValue;

      rowCfg.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ng-img-opt-btn${activeVal === opt.id ? ' is-active' : ''}`;
        btn.textContent = opt.label;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const prefs = readPrefs(blockEl);
          prefs[rowCfg.key] = opt.id;
          writePrefs(blockEl, prefs);
          pills.querySelectorAll('.ng-img-opt-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          syncDomFromPref(blockEl, rowCfg.key, opt.id);
          syncBlockMediaAttrs(blockEl);
          if (blockEl.querySelector('.ce-block__content.is-coupled-settled')) {
            window.setTimeout(() => void settleOtherBlocks(null), 50);
          }
        });
        pills.appendChild(btn);
      });

      row.append(title, pills);
      wrap.appendChild(row);
    });

    if (onMutateDoc && convertTargets.length > 0) {
      const row = document.createElement('div');
      row.className = 'ng-popover-media-row';
      const title = document.createElement('span');
      title.className = 'ng-popover-media-label';
      title.textContent = 'Convert';
      const pills = document.createElement('div');
      pills.className = 'ng-popover-media-pills';

      convertTargets.forEach((target) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ng-img-opt-btn';
        btn.textContent = target.label;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const allBlocks = Array.from(container.querySelectorAll<HTMLElement>('.ce-block'));
          const idx = allBlocks.indexOf(blockEl);
          if (idx < 0) return;
          void onMutateDoc((latest) => {
            const nextBlocks = [...(latest.blocks || [])];
            if (nextBlocks[idx]) {
              nextBlocks[idx] = convertBlockData(nextBlocks[idx], target.type);
            }
            return { ...latest, blocks: nextBlocks };
          });
        });
        pills.appendChild(btn);
      });

      row.append(title, pills);
      wrap.appendChild(row);
    }

    if (onMutateDoc) {
      const row = document.createElement('div');
      row.className = 'ng-popover-media-row';
      const title = document.createElement('span');
      title.className = 'ng-popover-media-label';
      title.textContent = 'Action';
      const pills = document.createElement('div');
      pills.className = 'ng-popover-media-pills';

      const dupBtn = document.createElement('button');
      dupBtn.type = 'button';
      dupBtn.className = 'ng-img-opt-btn';
      dupBtn.textContent = 'Duplicate';
      dupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const allBlocks = Array.from(container.querySelectorAll<HTMLElement>('.ce-block'));
        const idx = allBlocks.indexOf(blockEl);
        if (idx < 0) return;
        void onMutateDoc((latest) => {
          const nextBlocks = [...(latest.blocks || [])];
          if (nextBlocks[idx]) {
            const clone = JSON.parse(JSON.stringify(nextBlocks[idx])) as EditorJSData['blocks'][number];
            nextBlocks.splice(idx + 1, 0, clone);
          }
          return { ...latest, blocks: nextBlocks };
        });
      });

      pills.appendChild(dupBtn);
      row.append(title, pills);
      wrap.appendChild(row);
    }

    popoverItems.prepend(wrap);
  };

  const ensureBetweenAddButton = (blockEl: HTMLElement) => {
    if (blockEl.querySelector(':scope > .ng-between-add-btn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ng-between-add-btn';
    btn.title = 'Add block below';
    btn.setAttribute('aria-label', 'Add block below');
    btn.textContent = '+';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Move Editor.js toolbar to this block without un-settling a settled block
      suppressUnsettle = true;
      blockEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      blockEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      const contentEl = blockEl.querySelector<HTMLElement>('.ce-block__content');
      contentEl?.click();
      window.setTimeout(() => {
        suppressUnsettle = false;
        const plusBtn =
          container.querySelector<HTMLButtonElement>('#editorjs > .codex-editor > .ce-toolbar .ce-toolbar__plus') ||
          container.querySelector<HTMLButtonElement>('.ce-toolbar__plus');
        plusBtn?.click();
      }, 30);
    });
    blockEl.appendChild(btn);
  };

  const unmountPreview = (contentEl: HTMLElement) => {
    contentEl.classList.remove('is-coupled-settled');
    const existing = mounted.get(contentEl);
    if (existing) {
      existing.host.style.display = 'none';
    }
  };

  const mountOrUpdatePreview = (contentEl: HTMLElement, blockData: EditorJSData['blocks'][number]) => {
    const key = JSON.stringify(blockData);
    let entry = mounted.get(contentEl);
    if (!entry) {
      const host = document.createElement('div');
      host.className = 'ng-coupled-preview';
      host.tabIndex = -1;
      host.title = 'Double-click to edit block · Drop or paste image/URL';

      const openBlockForEditing = () => {
        if (settleTimer !== null) {
          window.clearTimeout(settleTimer);
          settleTimer = null;
        }
        unmountPreview(contentEl);
        const parentBlockEl = contentEl.closest<HTMLElement>('.ce-block');
        const showBlockToolbar = (el: HTMLElement | null) => {
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const coords = {
            bubbles: true,
            clientX: rect.left + 20,
            clientY: rect.top + 20,
          };
          el.dispatchEvent(new MouseEvent('mouseover', coords));
          el.dispatchEvent(new MouseEvent('mousemove', coords));
          el.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
          const inner = el.querySelector<HTMLElement>(':scope > .ce-block__content');
          inner?.dispatchEvent(new MouseEvent('mouseover', coords));
          inner?.dispatchEvent(new MouseEvent('mousemove', coords));
        };
        if (parentBlockEl) {
          lastActiveBlock = parentBlockEl;
          currentlyEditingBlock = parentBlockEl;
          showBlockToolbar(parentBlockEl);
          void settleOtherBlocks(parentBlockEl);
        }
        window.requestAnimationFrame(() => {
          const candidates = Array.from(
            contentEl.querySelectorAll<HTMLElement>(
              '[contenteditable="true"], input:not([type="file"]), textarea, select, button'
            )
          );
          const firstVisible = candidates.find(
            (el) => !el.closest('.ng-coupled-preview') && el.offsetParent !== null
          );
          firstVisible?.focus();
          showBlockToolbar(parentBlockEl);
          window.setTimeout(() => showBlockToolbar(parentBlockEl), 60);
        });
      };

      const editPill = document.createElement('button');
      editPill.type = 'button';
      editPill.className = 'ng-coupled-edit-btn';
      editPill.textContent = '✎ Edit';
      editPill.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openBlockForEditing();
      });

      const renderTarget = document.createElement('div');
      renderTarget.className = 'ng-coupled-render-target';

      host.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openBlockForEditing();
      });

      host.append(editPill, renderTarget);
      contentEl.appendChild(host);

      const root = createRoot(renderTarget);
      entry = { root, host, renderTarget, blockKey: '' };
      mounted.set(contentEl, entry);
    }

    const parentBlockEl = contentEl.closest<HTMLElement>('.ce-block');
    if (parentBlockEl) {
      applyBlockMenuPrefs(entry.renderTarget, blockPrefs.get(parentBlockEl));
      if (isMediaOptsBlock(parentBlockEl)) {
        applyImgAttrs(entry.renderTarget, blockPrefs.get(parentBlockEl));
      }
    }

    // Hide edit form synchronously BEFORE revealing preview host so both are never visible at once
    contentEl.classList.add('is-coupled-settled');
    entry.host.style.display = 'block';

    if (entry.blockKey !== key) {
      entry.blockKey = key;
      const renderedHtml = blocksToHtml({ blocks: [blockData] }).trim();
      if (!renderedHtml) {
        const placeholderBlock = buildPlaceholderBlock(blockData);
        if (placeholderBlock) {
          entry.host.classList.add('is-placeholder');
          entry.root.render(renderBlockSafe(placeholderBlock));
        } else {
          entry.host.classList.remove('is-placeholder');
          const niceName =
            blockData.type.charAt(0).toUpperCase() + blockData.type.slice(1);
          entry.root.render(
            <div className="ng-coupled-placeholder">
              <strong>{niceName}</strong>
              <span>Empty block — double-click or click ✎ Edit to configure</span>
            </div>
          );
        }
      } else {
        entry.host.classList.remove('is-placeholder');
        entry.root.render(renderBlockSafe(blockData));
      }
    }
  };

  const settleOtherBlocks = async (activeBlock: HTMLElement | null) => {
    if (settling) {
      hasPendingSettle = true;
      pendingActiveBlock = activeBlock;
      return;
    }
    settling = true;
    try {
      let doc = getLatestDoc();
      if (editorRef.current) {
        try {
          const fresh = await editorRef.current.save();
          if (fresh && Array.isArray(fresh.blocks)) {
            doc = fresh;
          }
        } catch {
          // fall back to latestDoc
        }
      }

      const blockEls = getTopLevelBlocks();
      const docBlocks = Array.isArray(doc.blocks) ? doc.blocks : [];
      const docById = new Map<string, EditorJSData['blocks'][number]>();
      docBlocks.forEach((b) => {
        if (b?.id) docById.set(b.id, b);
      });

      blockEls.forEach((blockEl, idx) => {
        ensureBetweenAddButton(blockEl);
        const contentEl = blockEl.querySelector<HTMLElement>(':scope > .ce-block__content');
        if (!contentEl) return;

        // Match by stable Editor.js block ID first so empty/dropped blocks never shift indices below them
        const idMatch = blockEl.dataset.id ? docById.get(blockEl.dataset.id) : undefined;
        let blockData: EditorJSData['blocks'][number] | undefined = idMatch;
        if (!blockData && docBlocks.length === blockEls.length) {
          blockData = docBlocks[idx];
        }

        const inferredType = blockData?.type || inferBlockTypeFromDom(blockEl);
        if (inferredType) {
          blockEl.dataset.ngBlockType = inferredType;
        }
        syncBlockMediaAttrs(blockEl);

        if (activeBlock && blockEl === activeBlock) {
          unmountPreview(contentEl);
          return;
        }

        if (!inferredType || NATIVE_INLINE_BLOCKS.has(inferredType)) {
          unmountPreview(contentEl);
          return;
        }

        // Keep empty whiteboards visible as the live interactive canvas
        if (inferredType === 'excalidraw' || inferredType === 'drawing') {
          const d = (blockData?.data || {}) as { dataUrl?: string; url?: string };
          if (!d.dataUrl && !d.url) {
            unmountPreview(contentEl);
            return;
          }
        }

        // If the block has no saved data yet (e.g. empty image/gif/embed/media block),
        // synthesize a placeholder block with placehold.co / default URLs so it still renders cleanly!
        const effectiveBlock: EditorJSData['blocks'][number] = blockData || {
          id: blockEl.dataset.id,
          type: inferredType,
          data: {},
        };

        const renderedHtml = blocksToHtml({ blocks: [effectiveBlock] }).trim();
        if (!renderedHtml) {
          const placeholder = buildPlaceholderBlock(effectiveBlock);
          if (placeholder) {
            mountOrUpdatePreview(contentEl, effectiveBlock);
          } else {
            unmountPreview(contentEl);
          }
          return;
        }

        mountOrUpdatePreview(contentEl, effectiveBlock);
      });
    } finally {
      settling = false;
      if (hasPendingSettle) {
        const nextActive = pendingActiveBlock;
        hasPendingSettle = false;
        pendingActiveBlock = null;
        void settleOtherBlocks(nextActive);
      }
    }
  };

  const onFocusOrClick = (e: Event) => {
    if (suppressUnsettle) return;
    const target = e.target as HTMLElement | null;
    // Ignore detached targets (e.g. '+ Add' / '×' buttons inside forms that re-render their list on click)
    if (!target || !target.isConnected) return;

    if (target.closest('.ce-toolbar__settings-btn')) {
      const targetBlock =
        container.querySelector<HTMLElement>('.ce-block--focused') ||
        container.querySelector<HTMLElement>('.ce-block:hover') ||
        lastActiveBlock;
      window.setTimeout(() => unifySettingsPopover(targetBlock), 25);
      return;
    }

    // Ignore clicks on the Edit pill, between-block +, or Editor.js floating toolbars/popovers
    if (
      target.closest('.ng-coupled-edit-btn') ||
      target.closest('.ng-between-add-btn') ||
      target.closest('.ce-toolbar') ||
      target.closest('.ce-popover') ||
      target.closest('.ce-inline-toolbar')
    ) {
      return;
    }

    const activeBlock = getTopLevelBlockFromTarget(target);
    if (!activeBlock) {
      // Clicked outside any component area (including outside toggle h1/h2/h3):
      // blur any nested toggle input so new blocks are created in the top-level editor.
      if (document.activeElement instanceof HTMLElement && container.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      if (currentlyEditingBlock) {
        currentlyEditingBlock = null;
        void settleOtherBlocks(null);
      }
      return;
    }

    lastActiveBlock = activeBlock;
    ensureBetweenAddButton(activeBlock);
    syncBlockMediaAttrs(activeBlock);

    const activeContent = activeBlock.querySelector<HTMLElement>(':scope > .ce-block__content');
    const clickedSettledPreview = Boolean(target.closest('.ng-coupled-preview'));

    // Still inside the same block being edited -> never prematurely settle it
    if (!clickedSettledPreview && activeBlock === currentlyEditingBlock) {
      return;
    }

    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }

    if (clickedSettledPreview) {
      // Single-clicking a settled preview moves Editor.js's toolbar (⋮⋮ menu) to this block
      // and settles any *other* block that was previously being edited.
      activeBlock.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      activeBlock.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      if (currentlyEditingBlock && currentlyEditingBlock !== activeBlock) {
        currentlyEditingBlock = null;
        void settleOtherBlocks(null);
      }
      return;
    }

    // User moved to a different block / next line -> settle the previous block (if it has content)
    // and keep the newly focused block editable
    if (activeContent) {
      unmountPreview(activeContent);
    }
    currentlyEditingBlock = activeBlock;
    void settleOtherBlocks(activeBlock);
  };

  // Watch for newly inserted top-level blocks (e.g. via '/' command or '+'):
  // keep the newly inserted block in edit mode without auto-settling it on insertion.
  const blockObserver = new MutationObserver(() => {
    const blocks = getTopLevelBlocks();
    blocks.forEach((b) => {
      ensureBetweenAddButton(b);
      if (!knownBlocks.has(b)) {
        knownBlocks.add(b);
        if (initializedBlocks) {
          currentlyEditingBlock = b;
          const c = b.querySelector<HTMLElement>(':scope > .ce-block__content');
          if (c) unmountPreview(c);
        }
      }
    });
  });
  blockObserver.observe(container, { childList: true, subtree: true });

  // Track edits inside a block so it stays active while editing
  const onUserEdit = (e: Event) => {
    const target = e.target as HTMLElement | null;
    const blockEl = getTopLevelBlockFromTarget(target);
    if (blockEl) {
      currentlyEditingBlock = blockEl;
    }
  };

  // Initial settle pass ONLY for already-populated blocks loaded from storage
  const initTimer = window.setTimeout(() => {
    getTopLevelBlocks().forEach((b) => knownBlocks.add(b));
    initializedBlocks = true;
    void settleOtherBlocks(currentlyEditingBlock);
  }, 450);

  const normalizeMediaUrlForBlock = (blockType: string, rawUrl: string): string => {
    const trimmed = rawUrl.trim();
    if (blockType === 'embed') {
      const ytWatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
      if (ytWatch) return `https://www.youtube.com/embed/${ytWatch[1]}`;
    }
    return trimmed;
  };

  const applyMediaPayloadToBlock = (blockEl: HTMLElement, payloadUrl: string) => {
    if (!onMutateDoc) return;
    const allBlocks = Array.from(container.querySelectorAll<HTMLElement>('.ce-block'));
    const idx = allBlocks.indexOf(blockEl);
    if (idx < 0) return;

    void onMutateDoc((latest) => {
      const nextBlocks = [...(latest.blocks || [])];
      const target = nextBlocks[idx];
      if (!target) return latest;
      const finalUrl = normalizeMediaUrlForBlock(target.type, payloadUrl);
      const prevData = (target.data || {}) as Record<string, unknown>;

      if (target.type === 'image' || target.type === 'inlineImage' || target.type === 'simpleImage') {
        nextBlocks[idx] = { ...target, data: { ...prevData, file: { url: finalUrl }, url: finalUrl } };
      } else if (target.type === 'gif' || target.type === 'video' || target.type === 'audio') {
        nextBlocks[idx] = { ...target, data: { ...prevData, url: finalUrl } };
      } else if (target.type === 'embed') {
        nextBlocks[idx] = { ...target, data: { ...prevData, embed: finalUrl } };
      } else if (target.type === 'bookmark' || target.type === 'linkTool') {
        nextBlocks[idx] = { ...target, data: { ...prevData, link: finalUrl } };
      }
      return { ...latest, blocks: nextBlocks };
    });
  };

  const handleMediaDropOrPaste = (
    blockEl: HTMLElement,
    files: FileList | null | undefined,
    text: string
  ): boolean => {
    if (!onMutateDoc) return false;
    const blockType = blockEl.dataset.ngBlockType || '';
    const mediaTypes = new Set([
      'image',
      'inlineImage',
      'simpleImage',
      'gif',
      'video',
      'audio',
      'embed',
      'bookmark',
      'linkTool',
    ]);
    if (!mediaTypes.has(blockType)) return false;

    const file = files?.[0];
    if (file && (file.type.startsWith('image/') || file.type.startsWith('video/') || file.type.startsWith('audio/'))) {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        if (res) applyMediaPayloadToBlock(blockEl, res);
      };
      reader.readAsDataURL(file);
      return true;
    }

    const trimmed = text.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      applyMediaPayloadToBlock(blockEl, trimmed);
      return true;
    }
    return false;
  };

  const onDragOver = (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    const preview = target?.closest<HTMLElement>('.ng-coupled-preview');
    if (!preview) return;
    e.preventDefault();
    preview.classList.add('is-drop-target');
  };

  const onDragLeave = (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    const preview = target?.closest<HTMLElement>('.ng-coupled-preview');
    if (preview) preview.classList.remove('is-drop-target');
  };

  const onDrop = (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    const preview = target?.closest<HTMLElement>('.ng-coupled-preview');
    const blockEl = target?.closest<HTMLElement>('.ce-block');
    if (!preview || !blockEl) return;
    preview.classList.remove('is-drop-target');
    const urlText = e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain') || '';
    if (handleMediaDropOrPaste(blockEl, e.dataTransfer?.files, urlText)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onPaste = (e: ClipboardEvent) => {
    const target = e.target as HTMLElement | null;
    const preview = target?.closest<HTMLElement>('.ng-coupled-preview');
    const blockEl = target?.closest<HTMLElement>('.ce-block');
    if (!preview || !blockEl) return;
    const urlText = e.clipboardData?.getData('text/plain') || '';
    if (handleMediaDropOrPaste(blockEl, e.clipboardData?.files, urlText)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    const activeBlock =
      target?.closest<HTMLElement>('.ce-block') ||
      container.querySelector<HTMLElement>('.ce-block--focused') ||
      lastActiveBlock;

    if (e.key === 'Escape') {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      currentlyEditingBlock = null;
      void settleOtherBlocks(null);
      return;
    }

    if (!activeBlock || !onMutateDoc) return;
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;

    const allBlocks = Array.from(container.querySelectorAll<HTMLElement>('.ce-block'));
    const idx = allBlocks.indexOf(activeBlock);
    if (idx < 0) return;

    if (e.key.toLowerCase() === 'd' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      void onMutateDoc((latest) => {
        const nextBlocks = [...(latest.blocks || [])];
        if (nextBlocks[idx]) {
          const clone = JSON.parse(JSON.stringify(nextBlocks[idx])) as EditorJSData['blocks'][number];
          nextBlocks.splice(idx + 1, 0, clone);
        }
        return { ...latest, blocks: nextBlocks };
      });
      return;
    }

    if (e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const swapIdx = e.key === 'ArrowUp' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= allBlocks.length) return;
      e.preventDefault();
      e.stopPropagation();
      void onMutateDoc((latest) => {
        const nextBlocks = [...(latest.blocks || [])];
        if (!nextBlocks[idx] || !nextBlocks[swapIdx]) return latest;
        [nextBlocks[idx], nextBlocks[swapIdx]] = [nextBlocks[swapIdx], nextBlocks[idx]];
        return { ...latest, blocks: nextBlocks };
      });
    }
  };

  container.addEventListener('focusin', onFocusOrClick);
  container.addEventListener('input', onUserEdit);
  container.addEventListener('change', onUserEdit);
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('dragover', onDragOver);
  container.addEventListener('dragleave', onDragLeave);
  container.addEventListener('drop', onDrop);
  container.addEventListener('paste', onPaste);
  document.addEventListener('click', onFocusOrClick);

  return () => {
    blockObserver.disconnect();
    window.clearTimeout(initTimer);
    if (settleTimer !== null) window.clearTimeout(settleTimer);
    container.removeEventListener('focusin', onFocusOrClick);
    container.removeEventListener('input', onUserEdit);
    container.removeEventListener('change', onUserEdit);
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('dragover', onDragOver);
    container.removeEventListener('dragleave', onDragLeave);
    container.removeEventListener('drop', onDrop);
    container.removeEventListener('paste', onPaste);
    document.removeEventListener('click', onFocusOrClick);
    mounted.forEach(({ root, host }) => {
      host.remove();
      window.setTimeout(() => {
        try {
          root.unmount();
        } catch {
          // ignore unmount errors
        }
      }, 0);
    });
    mounted.clear();
  };
}
