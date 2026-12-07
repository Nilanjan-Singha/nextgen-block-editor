const FONT_STORAGE_KEY = 'ng-demo-font-family';

const FOLDER_SVG =
  '<svg class="ng-ft-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>';

const FILE_SVG =
  '<svg class="ng-ft-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #22c55e, #eab308)',
  'linear-gradient(135deg, #6366f1, #ec4899)',
  'linear-gradient(135deg, #06b6d4, #3b82f6)',
  'linear-gradient(135deg, #f97316, #f43f5e)',
  'linear-gradient(135deg, #a855f7, #ec4899)',
  'linear-gradient(135deg, #10b981, #2563eb)',
];

export type DemoFontId = 'geist' | 'inter' | 'serif' | 'mono';

export function applySavedFontFamily(): DemoFontId {
  let saved: DemoFontId = 'geist';
  try {
    const raw = localStorage.getItem(FONT_STORAGE_KEY) as DemoFontId | null;
    if (raw && ['geist', 'inter', 'serif', 'mono'].includes(raw)) {
      saved = raw;
    }
  } catch {
    // ignore
  }
  document.documentElement.dataset.demoFont = saved;
  return saved;
}

function enhanceTerminals(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.ng-terminal').forEach((term) => {
    if (term.dataset.magicEnhanced === '1') return;
    term.dataset.magicEnhanced = '1';

    const lines = Array.from(term.querySelectorAll<HTMLElement>('.ng-term-line'));
    lines.forEach((line, idx) => {
      const raw = line.textContent || '';
      if (line.classList.contains('is-cmd') && raw.trim().startsWith('$')) {
        const rest = raw.trim().replace(/^\$\s*/, '');
        const [firstWord, ...others] = rest.split(' ');
        line.innerHTML = `<span class="ng-term-prompt">~ $</span> <span class="ng-term-cmd-word">${firstWord}</span>${
          others.length ? ` ${others.join(' ')}` : ''
        }`;
      }
      if (idx === lines.length - 1) {
        const cursor = document.createElement('span');
        cursor.className = 'ng-term-cursor';
        line.appendChild(cursor);
      }
    });
  });
}

function enhanceFileTrees(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.ng-file-tree').forEach((tree) => {
    if (tree.dataset.magicEnhanced === '1') return;
    tree.dataset.magicEnhanced = '1';

    const items = Array.from(tree.querySelectorAll<HTMLElement>('.ng-ft-item'));
    items.forEach((item) => {
      const commentEl = item.querySelector('.ng-ft-comment');
      const commentText = commentEl?.textContent?.trim() || '';
      const rawFull = (item.textContent || '').trim();
      const raw = commentText ? rawFull.replace(commentText, '').trim() : rawFull;
      const isDir = raw.startsWith('📂') || raw.endsWith('/');
      const cleanName = raw.replace(/^[📂📄]\s*/, '');
      const padLeft = parseInt(item.style.paddingLeft || '10', 10);
      const depth = Math.max(0, Math.round((padLeft - 10) / 20));

      let guidesHtml = '';
      for (let d = 1; d <= depth; d++) {
        guidesHtml += `<span class="ng-ft-guide" style="left:${d * 18 - 4}px"></span>`;
      }

      const commentHtml = commentText ? `<span class="ng-ft-comment">${commentText}</span>` : '';
      item.innerHTML = `${guidesHtml}${isDir ? FOLDER_SVG : FILE_SVG}<span>${cleanName}</span>${commentHtml}`;

      if (!isDir) {
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          items.forEach((other) => other.classList.remove('is-active'));
          item.classList.add('is-active');
        });
      }
    });
  });
}

function enhanceMarquees(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.ng-marquee').forEach((mq) => {
    if (mq.dataset.magicEnhanced === '1') return;
    mq.dataset.magicEnhanced = '1';

    const track = mq.querySelector<HTMLElement>('.ng-marquee-track');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll<HTMLElement>('.ng-marquee-card'));
    cards.forEach((card, idx) => {
      const quote = (card.querySelector('p')?.textContent || '').replace(/^[“"]|[”"]$/g, '');
      const authorRaw = (card.querySelector('span')?.textContent || 'User').replace(/^—\s*/, '');
      const name = authorRaw.split(',')[0].trim() || 'Alex';
      const handle = `@${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}`;
      const grad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];

      card.innerHTML =
        `<div class="ng-mq-head">` +
        `<span class="ng-mq-avatar" style="background:${grad}"></span>` +
        `<div class="ng-mq-meta"><strong>${name}</strong><small>${handle}</small></div>` +
        `</div><p>${quote}</p>`;
    });

    // Add second counter-scrolling row for the signature Magic UI 2-row marquee look
    if (mq.querySelectorAll('.ng-marquee-track').length === 1) {
      const row2 = track.cloneNode(true) as HTMLElement;
      row2.classList.add('is-reverse');
      mq.appendChild(row2);
    }
  });
}

function injectFontFamilyInSettings(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.ng-modal-panel').forEach((panel) => {
    // Only inject into the Appearance panel (which has the Theme select)
    if (!panel.querySelector('select.editor-form-select')) return;
    if (panel.querySelector('#ng-demo-font-select')) return;
    const firstLabel = panel.querySelector('.ng-field label')?.textContent || '';
    if (!/appearance/i.test(firstLabel)) return;

    const field = document.createElement('div');
    field.className = 'ng-field';
    const label = document.createElement('label');
    label.htmlFor = 'ng-demo-font-select';
    label.textContent = 'Font Family';

    const select = document.createElement('select');
    select.id = 'ng-demo-font-select';
    select.className = 'cdx-input editor-form-select';
    const current = applySavedFontFamily();

    (
      [
        { id: 'geist', label: 'Geist + Geist Mono (Default)' },
        { id: 'inter', label: 'Inter (Modern Sans)' },
        { id: 'serif', label: 'Newsreader (Editorial Serif)' },
        { id: 'mono', label: 'Geist Mono (Technical Mono)' },
      ] as Array<{ id: DemoFontId; label: string }>
    ).forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.id;
      o.textContent = opt.label;
      if (opt.id === current) o.selected = true;
      select.appendChild(o);
    });

    select.addEventListener('change', () => {
      const val = select.value as DemoFontId;
      document.documentElement.dataset.demoFont = val;
      try {
        localStorage.setItem(FONT_STORAGE_KEY, val);
      } catch {
        // ignore
      }
    });

    field.append(label, select);
    const firstField = panel.querySelector('.ng-field');
    if (firstField) {
      firstField.insertAdjacentElement('afterend', field);
    } else {
      panel.prepend(field);
    }
  });
}

const FRAME_DEVICES: Array<{ id: string; label: string }> = [
  { id: 'iphone', label: 'iPhone' },
  { id: 'samsung', label: 'Android' },
  { id: 'browser', label: 'Browser' },
  { id: 'laptop', label: 'PC' },
];

function enhanceDeviceFrames(root: ParentNode) {
  // 1. Relabel Frame block's native select to iPhone / Android / Browser / PC
  root.querySelectorAll<HTMLSelectElement>('.editor-frame-controls select').forEach((sel) => {
    if (sel.dataset.frameDevicesFixed === '1') return;
    sel.dataset.frameDevicesFixed = '1';
    Array.from(sel.options).forEach((opt) => {
      if (opt.value === 'samsung') opt.textContent = 'Android';
      else if (opt.value === 'laptop') opt.textContent = 'PC';
      else if (opt.value === 'macbook') opt.remove();
    });
  });

  // 2. Replace the Device pill row inside the ⋮⋮ block menu popover for Frame blocks
  root.querySelectorAll<HTMLElement>('.ng-popover-addon-opts .ng-popover-media-row').forEach((row) => {
    const label = row.querySelector('.ng-popover-media-label')?.textContent?.trim();
    if (label !== 'Device' || row.dataset.frameMenuFixed === '1') return;
    row.dataset.frameMenuFixed = '1';

    const pills = row.querySelector<HTMLElement>('.ng-popover-media-pills');
    if (!pills) return;

    const activeBlock =
      document.querySelector<HTMLElement>('.ce-block--focused') ||
      document.querySelector<HTMLElement>('.ce-block[data-ng-block-type="frame"]:hover') ||
      document.querySelector<HTMLElement>('.ce-block[data-ng-block-type="frame"]');
    const frameSelect = activeBlock?.querySelector<HTMLSelectElement>('.editor-frame-controls select');
    const currentDevice = frameSelect?.value || 'iphone';

    pills.innerHTML = '';
    FRAME_DEVICES.forEach((dev) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ng-img-opt-btn${currentDevice === dev.id ? ' is-active' : ''}`;
      btn.textContent = dev.label;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pills.querySelectorAll('.ng-img-opt-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (frameSelect) {
          frameSelect.value = dev.id;
          frameSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        // Also update settled preview figure if currently settled
        const figure = activeBlock?.querySelector<HTMLElement>('.editor-frame-block');
        if (figure) {
          figure.dataset.device = dev.id;
          const shell = figure.querySelector<HTMLElement>('.editor-frame-shell');
          if (shell) shell.className = `editor-frame-shell is-${dev.id}`;
        }
      });
      pills.appendChild(btn);
    });
  });
}

function fixCommandPaletteInteraction() {
  document.querySelectorAll<HTMLElement>('.ng-cmdk, .ng-modal, .ng-media-dialog, .ng-scratch-sticky').forEach((modal) => {
    if (modal.dataset.cmdkFixed === '1') return;
    modal.dataset.cmdkFixed = '1';

    // Stop focusin at the modal/drawer so coupledPreview (on .nextgen-editor-shell) never blurs the input/textarea.
    modal.addEventListener('focusin', (e) => e.stopPropagation());

    const input = modal.querySelector<HTMLInputElement>('.ng-cmdk-input');
    if (input) {
      window.setTimeout(() => input.focus(), 30);
    }
  });
}

function attachUniversalDropAndPaste(): () => void {
  const applyUrlToComponent = (componentEl: HTMLElement, rawUrl: string): boolean => {
    let finalUrl = rawUrl.trim();
    if (!finalUrl) return false;

    const blockEl = componentEl.closest<HTMLElement>('.ce-block');
    const blockType = blockEl?.dataset.ngBlockType || '';
    if (blockType === 'embed') {
      const yt = finalUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
      if (yt) finalUrl = `https://www.youtube.com/embed/${yt[1]}`;
    }

    // 1. Direct-edit Bento card handler
    const bentoCard = componentEl.closest<
      HTMLElement & { __ngBentoDrop?: (file?: File, url?: string) => void }
    >('.ng-direct-bento-card');
    if (bentoCard?.__ngBentoDrop) {
      bentoCard.__ngBentoDrop(undefined, finalUrl);
      return true;
    }

    // 2. Find an appropriate URL/media input or textarea inside the component
    const targetInput =
      componentEl.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        'input[type="url"], input[placeholder*="url" i], input[placeholder*="image" i], input[placeholder*="link" i], input[placeholder*="video" i], input[placeholder*="audio" i], input[placeholder*="embed" i], input[placeholder*="before" i], input[placeholder*="src" i]'
      ) ||
      blockEl?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        'input[type="url"], input[placeholder*="url" i], input[placeholder*="image" i], textarea[placeholder*="url" i]'
      );

    if (targetInput) {
      if (targetInput.tagName === 'TEXTAREA' && targetInput.value.trim()) {
        targetInput.value = `${targetInput.value.trim()}\n${finalUrl}`;
      } else {
        targetInput.value = finalUrl;
      }
      targetInput.dispatchEvent(new Event('input', { bubbles: true }));
      targetInput.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }

    return false;
  };

  const handlePayload = (
    target: HTMLElement,
    files: FileList | null | undefined,
    text: string,
    isPaste: boolean
  ): boolean => {
    // Never intercept native paste/drop inside URL/Upload dialogs or regular text inputs when pasting
    if (target.closest('.ng-media-dialog')) return false;
    if (isPaste && target.closest('input, textarea') && !(files && files.length > 0)) {
      return false;
    }

    const componentEl = target.closest<HTMLElement>(
      '.ng-direct-media-drop, .ng-mq-avatar-drop, .ng-direct-bento-card, .custom-media-fields, .editor-cover-builder, .editor-extra-card, .block-card, .ng-split-pane, .editor-frame-block, .editor-form-builder'
    );
    if (!componentEl) return false;

    const directMedia = componentEl.closest<
      HTMLElement & { __ngMediaDrop?: (f?: File, u?: string) => void }
    >('.ng-direct-media-drop');
    if (directMedia?.__ngMediaDrop) {
      const f = files?.[0];
      if (f && (f.type.startsWith('image/') || f.type.startsWith('video/'))) {
        directMedia.__ngMediaDrop(f, undefined);
        return true;
      }
      if (/^https?:\/\//i.test(text.trim())) {
        directMedia.__ngMediaDrop(undefined, text.trim());
        return true;
      }
    }

    const avatarDrop = componentEl.closest<
      HTMLElement & { __ngAvatarDrop?: (f?: File, url?: string) => void }
    >('.ng-mq-avatar-drop');
    if (avatarDrop?.__ngAvatarDrop) {
      const f = files?.[0];
      if (f && f.type.startsWith('image/')) {
        avatarDrop.__ngAvatarDrop(f, undefined);
        return true;
      }
      if (/^https?:\/\//i.test(text.trim())) {
        avatarDrop.__ngAvatarDrop(undefined, text.trim());
        return true;
      }
    }

    const file = files?.[0];
    if (
      file &&
      (file.type.startsWith('image/') ||
        file.type.startsWith('video/') ||
        file.type.startsWith('audio/'))
    ) {
      const bentoCard = componentEl.closest<
        HTMLElement & { __ngBentoDrop?: (f?: File, url?: string) => void }
      >('.ng-direct-bento-card');
      if (bentoCard?.__ngBentoDrop) {
        bentoCard.__ngBentoDrop(file, undefined);
        return true;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        if (res) applyUrlToComponent(componentEl, res);
      };
      reader.readAsDataURL(file);
      return true;
    }

    // For paste inside an already-focused text input/textarea/contentEditable, let native text paste work
    // unless it's a file or dropped text onto a component!
    const isEditableField = Boolean(
      target.closest('input, textarea, [contenteditable="true"]')
    );
    const trimmed = text.trim();
    if (!trimmed) return false;

    if (!isPaste) {
      // Dropped URL or text onto a component
      if (/^https?:\/\//i.test(trimmed)) {
        return applyUrlToComponent(componentEl, trimmed);
      }
      if (isEditableField) {
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
          target.value = target.value ? `${target.value} ${trimmed}` : trimmed;
          target.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        }
        const editable = target.closest<HTMLElement>('[contenteditable="true"]');
        if (editable) {
          editable.textContent = editable.textContent
            ? `${editable.textContent} ${trimmed}`
            : trimmed;
          editable.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        }
      }
    } else if (!isEditableField && /^https?:\/\//i.test(trimmed)) {
      return applyUrlToComponent(componentEl, trimmed);
    }

    return false;
  };

  const onDragOver = (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const comp = target.closest<HTMLElement>(
      '.ng-direct-media-drop, .ng-mq-avatar-drop, .ng-direct-bento-card, .custom-media-fields, .editor-cover-builder, .editor-extra-card, .block-card, .ng-split-pane, .editor-frame-block, .editor-form-builder'
    );
    if (!comp) return;
    e.preventDefault();
    comp.classList.add('is-drop-target');
  };

  const onDragLeave = (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    const comp = target?.closest<HTMLElement>('.is-drop-target');
    comp?.classList.remove('is-drop-target');
  };

  // Capture phase so we handle drops inside components BEFORE Editor.js creates a new image block!
  const onDropCapture = (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    target.closest<HTMLElement>('.is-drop-target')?.classList.remove('is-drop-target');
    const urlText =
      e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain') || '';
    if (handlePayload(target, e.dataTransfer?.files, urlText, false)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };

  const onPasteCapture = (e: ClipboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const text = e.clipboardData?.getData('text/plain') || '';
    if (handlePayload(target, e.clipboardData?.files, text, true)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };

  document.addEventListener('dragover', onDragOver, true);
  document.addEventListener('dragleave', onDragLeave, true);
  document.addEventListener('drop', onDropCapture, true);
  document.addEventListener('paste', onPasteCapture, true);

  return () => {
    document.removeEventListener('dragover', onDragOver, true);
    document.removeEventListener('dragleave', onDragLeave, true);
    document.removeEventListener('drop', onDropCapture, true);
    document.removeEventListener('paste', onPasteCapture, true);
  };
}

const iSvg = (inner: string) =>
  `<svg class="ng-it-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

const INLINE_TOOL_ICONS: Array<{ match: RegExp; title: string; icon: string; isEmoji?: boolean }> = [
  { match: /bold/i, title: 'Bold', icon: iSvg('<path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>') },
  { match: /italic/i, title: 'Italic', icon: iSvg('<line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/>') },
  { match: /underline/i, title: 'Underline', icon: iSvg('<path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" y1="20" x2="20" y2="20"/>') },
  { match: /strike/i, title: 'Strikethrough', icon: iSvg('<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" y1="12" x2="20" y2="12"/>') },
  { match: /inlinecode|code/i, title: 'Inline Code', icon: iSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>') },
  { match: /marker|highlight/i, title: 'Highlight', icon: iSvg('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>') },
  { match: /textcolor|color/i, title: 'Text Color', icon: iSvg('<path d="M4 20h16"/><path d="m6 16 6-12 6 12"/><path d="M8 12h8"/>') },
  { match: /hyperlink|link/i, title: 'Link', icon: iSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>') },
  { match: /mention/i, title: 'Mention (@)', icon: iSvg('<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>') },
  { match: /airewrite|rewrite|ai/i, title: 'AI Rewrite', icon: iSvg('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/>') },
  { match: /spoiler/i, title: 'Spoiler', icon: iSvg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/>') },
  { match: /math/i, title: 'Inline Math', icon: iSvg('<path d="M18 4H6l6 8-6 8h12"/>') },
  { match: /kbd|hotkey|key/i, title: 'Keyboard Key', icon: iSvg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 15h8"/>') },
  { match: /tooltip/i, title: 'Tooltip', icon: iSvg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="15" x2="12.01" y2="15"/>') },
  { match: /status/i, title: 'Status Pill', icon: iSvg('<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="8" cy="12" r="2" fill="currentColor"/>') },
  { match: /footnote/i, title: 'Footnote', icon: iSvg('<path d="M4 19h10"/><path d="M4 14h14"/><path d="M4 9h10"/><path d="M18 5v6"/><path d="M16 7l2-2"/>') },
  { match: /superscript|\bsup\b/i, title: 'Superscript', icon: iSvg('<path d="m4 19 8-8"/><path d="m12 19-8-8"/><path d="M20 9h-4c0-1.5.44-2 1.5-2.5S20 5.33 20 4c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07"/>') },
  { match: /subscript|\bsub\b/i, title: 'Subscript', icon: iSvg('<path d="m4 5 8 8"/><path d="m12 5-8 8"/><path d="M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07"/>') },
  { match: /timestamp|time|date/i, title: 'Timestamp', icon: iSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>') },
  { match: /emoji/i, title: 'Insert Emoji', icon: iSvg('<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>'), isEmoji: true },
];

function enhanceInlineToolbar(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.ce-inline-toolbar').forEach((bar) => {
    const emojiBar = bar.querySelector<HTMLElement>('.ng-inline-emoji-bar');
    // Close emoji bar whenever toolbar closes
    if (!bar.classList.contains('ce-inline-toolbar--showed') && emojiBar) {
      emojiBar.classList.remove('is-emoji-open');
    }

    bar.querySelectorAll<HTMLElement>('.ce-inline-tool, .ce-popover-item').forEach((btn) => {
      if (btn.dataset.ngIconFixed === '1') return;
      const hint = `${btn.dataset.tool || ''} ${btn.dataset.itemName || ''} ${btn.getAttribute('title') || ''} ${btn.textContent || ''}`.trim();
      const matched = INLINE_TOOL_ICONS.find((spec) => spec.match.test(hint));
      if (!matched) return;
      btn.dataset.ngIconFixed = '1';
      btn.title = matched.title;

      const iconHost = btn.querySelector<HTMLElement>('.ce-popover-item__icon') || btn;
      iconHost.innerHTML = matched.icon;

      if (matched.isEmoji) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const eb = bar.querySelector<HTMLElement>('.ng-inline-emoji-bar');
          if (eb) eb.classList.toggle('is-emoji-open');
        });
      } else {
        btn.addEventListener('click', () => {
          const eb = bar.querySelector<HTMLElement>('.ng-inline-emoji-bar');
          if (eb) eb.classList.remove('is-emoji-open');
        });
      }
    });
  });
}

let savedEditorRange: Range | null = null;

function trackEditorCaret(): () => void {
  const capture = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const node = range.startContainer;
    const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    if (el?.closest('.codex-editor [contenteditable="true"]') && !el.closest('.ng-cmdk, .ng-modal')) {
      savedEditorRange = range.cloneRange();
    }
  };
  document.addEventListener('selectionchange', capture);
  document.addEventListener('keyup', capture, true);
  document.addEventListener('mouseup', capture, true);
  return () => {
    document.removeEventListener('selectionchange', capture);
    document.removeEventListener('keyup', capture, true);
    document.removeEventListener('mouseup', capture, true);
  };
}

const CMDK_INLINE_COMMANDS: Array<{ id: string; label: string; keywords: string; html: () => string }> = [
  { id: 'inline-kbd', label: 'Insert Hotkey (Ctrl+K)', keywords: 'hotkey keyboard kbd shortcut key', html: () => '<kbd class="ng-inline-kbd">Ctrl+K</kbd>' },
  { id: 'inline-mention', label: 'Insert Mention (@user)', keywords: 'mention user tag @', html: () => '<a class="editor-mention" href="https://example.com">@alex</a>' },
  { id: 'inline-timestamp', label: 'Insert Timestamp', keywords: 'timestamp date time now clock', html: () => `<time class="ng-inline-ts" datetime="${new Date().toISOString()}">${new Date().toLocaleString()}</time>` },
  { id: 'inline-status', label: 'Insert Status Pill', keywords: 'status pill badge progress', html: () => '<span class="ng-inline-status is-info">In Progress</span>' },
  { id: 'inline-tooltip', label: 'Insert Tooltip', keywords: 'tooltip hover note hint', html: () => '<abbr class="ng-inline-tooltip" data-tooltip="Helpful note" title="Helpful note">Hover info</abbr>' },
  { id: 'inline-math', label: 'Insert Inline Math', keywords: 'math latex equation formula', html: () => '<span class="ng-inline-math" data-tex="E = mc^2">E = mc²</span>' },
  { id: 'inline-footnote', label: 'Insert Footnote', keywords: 'footnote reference citation', html: () => '<sup class="ng-inline-fn" data-fn="1" title="Footnote 1">[1]</sup>' },
  { id: 'inline-code', label: 'Insert Inline Code', keywords: 'code inline snippet', html: () => '<code class="inline-code">code</code>' },
  { id: 'inline-emoji', label: 'Insert Emoji (✨)', keywords: 'emoji sparkle icon', html: () => '✨' },
];

function insertInlineHtmlAtCaret(html: string) {
  let range = savedEditorRange;
  let editable: HTMLElement | null = null;
  if (range) {
    const node = range.startContainer;
    const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    editable = el?.closest<HTMLElement>('.codex-editor [contenteditable="true"]') || null;
  }
  if (!editable || !document.contains(editable)) {
    const all = document.querySelectorAll<HTMLElement>('.codex-editor .ce-paragraph[contenteditable="true"], .codex-editor [contenteditable="true"]');
    editable = all[all.length - 1] || null;
    if (!editable) return;
    range = document.createRange();
    range.selectNodeContents(editable);
    range.collapse(false);
  }
  editable.focus();
  const sel = window.getSelection();
  if (sel && range) {
    sel.removeAllRanges();
    sel.addRange(range);
    const tpl = document.createElement('template');
    tpl.innerHTML = `${html}&nbsp;`;
    const frag = tpl.content;
    const lastNode = frag.lastChild;
    range.deleteContents();
    range.insertNode(frag);
    if (lastNode) {
      const nextRange = document.createRange();
      nextRange.setStartAfter(lastNode);
      nextRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nextRange);
      savedEditorRange = nextRange.cloneRange();
    }
  }
  editable.dispatchEvent(new Event('input', { bubbles: true }));
}

function enhanceCommandPaletteWithInlineCommands() {
  const modal = document.querySelector<HTMLElement>('.ng-cmdk');
  if (!modal) return;
  const list = modal.querySelector<HTMLElement>('.ng-cmdk-list');
  const input = modal.querySelector<HTMLInputElement>('.ng-cmdk-input');
  if (!list || !input) return;

  const renderInlineItems = () => {
    const q = (input.value || '').trim().toLowerCase();
    const matches = CMDK_INLINE_COMMANDS.filter(
      (c) => !q || c.label.toLowerCase().includes(q) || c.keywords.includes(q) || 'inline'.includes(q)
    );
    const existing = list.querySelectorAll('.ng-cmdk-inline-injected');
    if (modal.dataset.inlineCmdkQuery === q && existing.length === matches.length) {
      return;
    }
    modal.dataset.inlineCmdkQuery = q;
    existing.forEach((n) => n.remove());
    if (matches.length === 0) return;

    // Hide "No matching commands." if our inline commands matched
    const emptyEl = list.querySelector<HTMLElement>('.ng-cmdk-empty');
    if (emptyEl) emptyEl.style.display = 'none';

    matches.forEach((cmd) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ng-cmdk-item ng-cmdk-inline-injected';
      btn.innerHTML = `<span>${cmd.label}</span><small>Inline</small>`;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Close Command Palette immediately via its backdrop onClick handler
        const backdrop = modal.closest<HTMLElement>('.ng-modal-backdrop');
        if (backdrop) {
          backdrop.click();
        } else {
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        }
        window.setTimeout(() => insertInlineHtmlAtCaret(cmd.html()), 25);
      });
      list.appendChild(btn);
    });
  };

  if (modal.dataset.inlineCmdkBound !== '1') {
    modal.dataset.inlineCmdkBound = '1';
    input.addEventListener('input', () => window.setTimeout(renderInlineItems, 0));
  }
  renderInlineItems();
}

export function attachMagicUiEnhancer(): () => void {
  applySavedFontFamily();
  const detachDropPaste = attachUniversalDropAndPaste();
  const detachCaret = trackEditorCaret();

  // Stop click bubbling from #root -> document when clicking inside modals/Cmd+K,
  // AFTER React's #root event delegation has already handled onClick/onChange!
  const rootEl = document.getElementById('root');
  const stopModalDocClick = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.ng-cmdk, .ng-modal, .ng-modal-backdrop, .ng-media-dialog, .ng-media-dialog-backdrop, .ng-scratch-sticky')) {
      e.stopPropagation();
    }
  };
  rootEl?.addEventListener('click', stopModalDocClick);

  let scheduled = false;
  const run = () => {
    observer.disconnect();
    try {
      enhanceTerminals(document);
      enhanceFileTrees(document);
      enhanceMarquees(document);
      enhanceDeviceFrames(document);
      injectFontFamilyInSettings(document);
      fixCommandPaletteInteraction();
      enhanceInlineToolbar(document);
      enhanceCommandPaletteWithInlineCommands();
    } finally {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      run();
    });
  });
  run();
  return () => {
    detachDropPaste();
    detachCaret();
    rootEl?.removeEventListener('click', stopModalDocClick);
    observer.disconnect();
  };
}
