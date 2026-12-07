import { EMOJI_PRESETS } from '../blocks/richBlocks';
import { REACT_ICON_LIBRARY, iconEntryToSvgString, type IconEntry } from './iconLibrary';

export interface EmojiSideMenuOptions {
  anchorRect: DOMRect;
  initialQuery?: string;
  onSelect: (emoji: string) => void;
  onClose?: () => void;
}

export interface IconPickerOptions {
  anchorRect: DOMRect;
  initialQuery?: string;
  onSelect: (entry: IconEntry, svgHtml: string) => void;
  onClose?: () => void;
}

let activeMenuCleanup: (() => void) | null = null;

function positionBelowAnchor(popover: HTMLElement, anchorRect: DOMRect, menuW: number, menuH: number) {
  const gap = 6;
  const left = Math.max(8, Math.min(anchorRect.left, window.innerWidth - menuW - 8));
  const fitsBelow = anchorRect.bottom + gap + menuH <= window.innerHeight - 8;
  const top = fitsBelow
    ? anchorRect.bottom + gap
    : Math.max(8, anchorRect.top - menuH - gap);
  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
}

export function openEmojiSideMenu({
  anchorRect,
  initialQuery = '',
  onSelect,
  onClose,
}: EmojiSideMenuOptions): () => void {
  if (activeMenuCleanup) {
    activeMenuCleanup();
    activeMenuCleanup = null;
  }

  const popover = document.createElement('div');
  popover.className = 'editor-emoji-side-popover';
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-label', 'Emoji picker');

  positionBelowAnchor(popover, anchorRect, 276, 300);

  const searchIn = document.createElement('input');
  searchIn.type = 'search';
  searchIn.className = 'cdx-input editor-form-input';
  searchIn.placeholder = 'Search emoji (fire, rocket, heart...)';
  searchIn.value = initialQuery;

  const grid = document.createElement('div');
  grid.className = 'editor-emoji-grid';

  let currentList = EMOJI_PRESETS;

  const close = () => {
    document.removeEventListener('mousedown', onOutside, true);
    document.removeEventListener('keydown', onKey, true);
    popover.remove();
    activeMenuCleanup = null;
    onClose?.();
  };

  const renderGrid = (query = '') => {
    grid.innerHTML = '';
    const q = query.trim().toLowerCase();
    currentList = q
      ? EMOJI_PRESETS.filter((p) => p.name.toLowerCase().includes(q) || p.em.includes(q))
      : EMOJI_PRESETS;

    if (currentList.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column:1/-1;padding:12px;text-align:center;font-size:12px;opacity:0.65;';
      empty.textContent = 'No matching emoji';
      grid.appendChild(empty);
      return;
    }

    currentList.forEach(({ em, name }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = name;
      btn.className = 'editor-emoji-btn';
      btn.textContent = em;
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        const cb = onSelect;
        close();
        cb(em);
      });
      grid.appendChild(btn);
    });
  };

  const onOutside = (e: MouseEvent) => {
    if (!popover.contains(e.target as Node)) {
      close();
    }
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Enter' && document.activeElement === searchIn && currentList.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      const first = currentList[0].em;
      const cb = onSelect;
      close();
      cb(first);
    }
  };

  searchIn.addEventListener('input', () => renderGrid(searchIn.value));
  renderGrid(initialQuery);

  popover.append(searchIn, grid);
  document.body.appendChild(popover);
  document.addEventListener('mousedown', onOutside, true);
  document.addEventListener('keydown', onKey, true);

  queueMicrotask(() => {
    searchIn.focus();
    searchIn.setSelectionRange(searchIn.value.length, searchIn.value.length);
  });

  activeMenuCleanup = close;
  return close;
}

export function openInlineIconPicker({
  anchorRect,
  initialQuery = '',
  onSelect,
  onClose,
}: IconPickerOptions): () => void {
  if (activeMenuCleanup) {
    activeMenuCleanup();
    activeMenuCleanup = null;
  }

  const popover = document.createElement('div');
  popover.className = 'editor-emoji-side-popover ng-icon-picker-popover';
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-label', 'Icon picker');

  positionBelowAnchor(popover, anchorRect, 300, 320);

  const searchIn = document.createElement('input');
  searchIn.type = 'search';
  searchIn.className = 'cdx-input editor-form-input';
  searchIn.placeholder = 'Search react-icons (rocket, code, github...)';
  searchIn.value = initialQuery;

  const grid = document.createElement('div');
  grid.className = 'editor-emoji-grid ng-icon-picker-grid';

  let currentList = REACT_ICON_LIBRARY;

  const close = () => {
    document.removeEventListener('mousedown', onOutside, true);
    document.removeEventListener('keydown', onKey, true);
    popover.remove();
    activeMenuCleanup = null;
    onClose?.();
  };

  const renderGrid = (query = '') => {
    grid.innerHTML = '';
    const q = query.trim().toLowerCase();
    currentList = q
      ? REACT_ICON_LIBRARY.filter(
          (it) =>
            it.id.includes(q) ||
            it.label.toLowerCase().includes(q) ||
            it.tags.some((t) => t.includes(q))
        )
      : REACT_ICON_LIBRARY;

    if (currentList.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column:1/-1;padding:12px;text-align:center;font-size:12px;opacity:0.65;';
      empty.textContent = 'No matching icon';
      grid.appendChild(empty);
      return;
    }

    currentList.forEach((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = `${entry.label} (${entry.id})`;
      btn.className = 'editor-emoji-btn ng-icon-picker-btn';
      btn.innerHTML = iconEntryToSvgString(entry, 18);
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        const svgHtml = iconEntryToSvgString(entry, 16);
        const cb = onSelect;
        close();
        cb(entry, svgHtml);
      });
      grid.appendChild(btn);
    });
  };

  const onOutside = (e: MouseEvent) => {
    if (!popover.contains(e.target as Node)) close();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Enter' && document.activeElement === searchIn && currentList.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      const first = currentList[0];
      const svgHtml = iconEntryToSvgString(first, 16);
      const cb = onSelect;
      close();
      cb(first, svgHtml);
    }
  };

  searchIn.addEventListener('input', () => renderGrid(searchIn.value));
  renderGrid(initialQuery);

  popover.append(searchIn, grid);
  document.body.appendChild(popover);
  document.addEventListener('mousedown', onOutside, true);
  document.addEventListener('keydown', onKey, true);

  queueMicrotask(() => {
    searchIn.focus();
    searchIn.setSelectionRange(searchIn.value.length, searchIn.value.length);
  });

  activeMenuCleanup = close;
  return close;
}

function getCaretTriggerRect(textNode: Text, start: number, end: number, fallback: HTMLElement): DOMRect {
  try {
    const r = document.createRange();
    r.setStart(textNode, Math.max(0, start));
    r.setEnd(textNode, Math.min(textNode.data.length, end));
    const rect = r.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) return rect;
  } catch {
    // fallback
  }
  return fallback.getBoundingClientRect();
}

export function attachEmojiSidePicker(container: HTMLElement): () => void {
  const onInput = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (!target || !target.isContentEditable) return;

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.startContainer.nodeType !== Node.TEXT_NODE || !range.collapsed) {
      return;
    }

    const textNode = range.startContainer as Text;
    const offset = range.startOffset;
    const before = textNode.data.slice(0, offset);

    // 1. Inline /icon trigger -> opens react-icons inline picker right below caret
    const iconSlashMatch = before.match(/(^|\s)(\/icon)$/i);
    if (iconSlashMatch) {
      const token = iconSlashMatch[2];
      const triggerStart = offset - token.length;
      const rect = getCaretTriggerRect(textNode, triggerStart, offset, target);
      openInlineIconPicker({
        anchorRect: rect,
        onSelect: (entry, svgHtml) => {
          if (textNode.isConnected) {
            const current = textNode.data;
            const beforeText = current.slice(0, triggerStart);
            const afterText = current.slice(offset);
            const span = document.createElement('span');
            span.className = 'ng-inline-icon';
            span.setAttribute('contenteditable', 'false');
            span.setAttribute('data-icon-id', entry.id);
            span.setAttribute('title', entry.label);
            span.innerHTML = svgHtml;

            const space = document.createTextNode('\u00A0');
            const afterNode = document.createTextNode(afterText);
            textNode.data = beforeText;
            const parent = textNode.parentNode;
            if (parent) {
              parent.insertBefore(span, textNode.nextSibling);
              parent.insertBefore(space, span.nextSibling);
              parent.insertBefore(afterNode, space.nextSibling);
              const nr = document.createRange();
              nr.setStart(space, 1);
              nr.setEnd(space, 1);
              const s = window.getSelection();
              if (s) {
                s.removeAllRanges();
                s.addRange(nr);
              }
            }
          }
          target.focus();
          target.dispatchEvent(new Event('input', { bubbles: true }));
        },
        onClose: () => target.focus(),
      });
      return;
    }

    // 2. /emoji trigger OR :shortcode trigger (e.g. :fire, :rocket, :emoji)
    const slashEmojiMatch = before.match(/(^|\s)(\/emoji)$/i);
    const colonEmojiMatch = before.match(/(^|\s)(:([a-z0-9_+-]{2,20}))$/i);
    if (!slashEmojiMatch && !colonEmojiMatch) return;

    const fullToken = slashEmojiMatch ? slashEmojiMatch[2] : colonEmojiMatch![2];
    const query = slashEmojiMatch ? '' : colonEmojiMatch![3];
    // For :shortcode, only auto-open if query is 'emoji' or matches at least 1 preset
    if (colonEmojiMatch && query.toLowerCase() !== 'emoji') {
      const hasMatch = EMOJI_PRESETS.some((p) => p.name.toLowerCase().includes(query.toLowerCase()));
      if (!hasMatch) return;
    }

    const triggerStart = offset - fullToken.length;
    const rect = getCaretTriggerRect(textNode, triggerStart, offset, target);

    openEmojiSideMenu({
      anchorRect: rect,
      initialQuery: query.toLowerCase() === 'emoji' ? '' : query,
      onSelect: (emoji) => {
        if (textNode.isConnected) {
          const current = textNode.data;
          textNode.data = current.slice(0, triggerStart) + emoji + current.slice(offset);
          const nextCaret = triggerStart + emoji.length;
          const newRange = document.createRange();
          newRange.setStart(textNode, nextCaret);
          newRange.setEnd(textNode, nextCaret);
          const s = window.getSelection();
          if (s) {
            s.removeAllRanges();
            s.addRange(newRange);
          }
        } else if (target.isConnected) {
          target.innerHTML = target.innerHTML.replace(fullToken, emoji);
        }
        target.focus();
        target.dispatchEvent(new Event('input', { bubbles: true }));
      },
      onClose: () => {
        target.focus();
      },
    });
  };

  container.addEventListener('input', onInput);
  return () => {
    container.removeEventListener('input', onInput);
    if (activeMenuCleanup) {
      activeMenuCleanup();
      activeMenuCleanup = null;
    }
  };
}
