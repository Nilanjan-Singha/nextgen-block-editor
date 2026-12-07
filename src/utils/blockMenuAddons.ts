import type { EditorJSData } from '../types';

export interface MenuPillOption {
  id: string;
  label: string;
}

export interface MenuRowConfig {
  key:
    | 'align'
    | 'size'
    | 'columns'
    | 'gap'
    | 'density'
    | 'width'
    | 'style'
    | 'wrap'
    | 'height'
    | 'variant'
    | 'device'
    | 'display'
    | 'state'
    | 'level';
  label: string;
  options: MenuPillOption[];
  defaultValue: string;
}

export interface ConvertTarget {
  type: string;
  label: string;
}

export type BlockMenuPrefs = Record<string, string>;

const ALIGN_ROW: MenuRowConfig = {
  key: 'align',
  label: 'Align',
  defaultValue: 'left',
  options: [
    { id: 'left', label: 'Left' },
    { id: 'center', label: 'Center' },
    { id: 'right', label: 'Right' },
  ],
};

const ALIGN_CENTER_ROW: MenuRowConfig = {
  ...ALIGN_ROW,
  defaultValue: 'center',
};

const SIZE_ROW: MenuRowConfig = {
  key: 'size',
  label: 'Size',
  defaultValue: 'full',
  options: [
    { id: 'small', label: 'S' },
    { id: 'medium', label: 'M' },
    { id: 'large', label: 'L' },
    { id: 'full', label: 'Full' },
  ],
};

const WIDTH_ROW: MenuRowConfig = {
  key: 'width',
  label: 'Width',
  defaultValue: 'standard',
  options: [
    { id: 'standard', label: 'Standard' },
    { id: 'wide', label: 'Wide' },
    { id: 'full', label: 'Full' },
  ],
};

const DENSITY_ROW: MenuRowConfig = {
  key: 'density',
  label: 'Density',
  defaultValue: 'standard',
  options: [
    { id: 'compact', label: 'Compact' },
    { id: 'standard', label: 'Standard' },
  ],
};

const BLOCK_MENU_CONFIGS: Record<string, MenuRowConfig[]> = {
  // 1. Text, Headings & Editorial
  paragraph: [ALIGN_ROW],
  h1: [ALIGN_ROW],
  h2: [ALIGN_ROW],
  h3: [ALIGN_ROW],
  header: [ALIGN_ROW],
  quote: [ALIGN_ROW],
  pullquote: [],
  callout: [
    {
      key: 'variant',
      label: 'Variant',
      defaultValue: 'info',
      options: [
        { id: 'info', label: 'Info' },
        { id: 'tip', label: 'Tip' },
        { id: 'warning', label: 'Warn' },
        { id: 'danger', label: 'Danger' },
      ],
    },
  ],
  alert: [
    {
      key: 'variant',
      label: 'Variant',
      defaultValue: 'info',
      options: [
        { id: 'info', label: 'Info' },
        { id: 'tip', label: 'Tip' },
        { id: 'warning', label: 'Warn' },
        { id: 'danger', label: 'Danger' },
      ],
    },
  ],
  toggleh1: [
    {
      key: 'state',
      label: 'State',
      defaultValue: 'open',
      options: [
        { id: 'open', label: 'Open' },
        { id: 'collapsed', label: 'Collapsed' },
      ],
    },
  ],
  toggleh2: [
    {
      key: 'state',
      label: 'State',
      defaultValue: 'open',
      options: [
        { id: 'open', label: 'Open' },
        { id: 'collapsed', label: 'Collapsed' },
      ],
    },
  ],
  toggleh3: [
    {
      key: 'state',
      label: 'State',
      defaultValue: 'open',
      options: [
        { id: 'open', label: 'Open' },
        { id: 'collapsed', label: 'Collapsed' },
      ],
    },
  ],
  collapsible: [
    {
      key: 'state',
      label: 'State',
      defaultValue: 'open',
      options: [
        { id: 'open', label: 'Open' },
        { id: 'collapsed', label: 'Collapsed' },
      ],
    },
  ],
  spoiler: [
    {
      key: 'state',
      label: 'State',
      defaultValue: 'collapsed',
      options: [
        { id: 'open', label: 'Open' },
        { id: 'collapsed', label: 'Collapsed' },
      ],
    },
  ],
  delimiter: [
    {
      key: 'style',
      label: 'Style',
      defaultValue: 'dots',
      options: [
        { id: 'dots', label: '•••' },
        { id: 'line', label: 'Line' },
        { id: 'stars', label: '★★★' },
      ],
    },
  ],
  code: [
    WIDTH_ROW,
    {
      key: 'wrap',
      label: 'Wrap',
      defaultValue: 'wrap',
      options: [
        { id: 'wrap', label: 'Wrap' },
        { id: 'scroll', label: 'Scroll' },
      ],
    },
  ],
  latex: [
    {
      key: 'display',
      label: 'Display',
      defaultValue: 'block',
      options: [
        { id: 'block', label: 'Block' },
        { id: 'inline', label: 'Inline' },
      ],
    },
  ],

  // 2. Media, Embeds & Visuals
  image: [ALIGN_CENTER_ROW, SIZE_ROW],
  inlineImage: [ALIGN_CENTER_ROW, SIZE_ROW],
  simpleImage: [ALIGN_CENTER_ROW, SIZE_ROW],
  gif: [ALIGN_CENTER_ROW, SIZE_ROW],
  video: [ALIGN_CENTER_ROW, SIZE_ROW],
  frame: [
    {
      key: 'device',
      label: 'Device',
      defaultValue: 'browser',
      options: [
        { id: 'browser', label: 'Browser' },
        { id: 'phone', label: 'Phone' },
        { id: 'tablet', label: 'Tablet' },
        { id: 'desktop', label: 'Desktop' },
      ],
    },
  ],
  gallery: [
    {
      key: 'columns',
      label: 'Columns',
      defaultValue: '3',
      options: [
        { id: '2', label: '2' },
        { id: '3', label: '3' },
        { id: '4', label: '4' },
      ],
    },
    {
      key: 'gap',
      label: 'Gap',
      defaultValue: 'normal',
      options: [
        { id: 'tight', label: 'Tight' },
        { id: 'normal', label: 'Normal' },
        { id: 'wide', label: 'Wide' },
      ],
    },
  ],
  masonry: [
    {
      key: 'columns',
      label: 'Columns',
      defaultValue: '3',
      options: [
        { id: '2', label: '2' },
        { id: '3', label: '3' },
        { id: '4', label: '4' },
      ],
    },
    {
      key: 'gap',
      label: 'Gap',
      defaultValue: 'normal',
      options: [
        { id: 'tight', label: 'Tight' },
        { id: 'normal', label: 'Normal' },
        { id: 'wide', label: 'Wide' },
      ],
    },
  ],
  carousel: [SIZE_ROW],
  compare: [SIZE_ROW],
  audio: [
    ALIGN_CENTER_ROW,
    {
      key: 'style',
      label: 'Layout',
      defaultValue: 'card',
      options: [
        { id: 'compact', label: 'Compact' },
        { id: 'card', label: 'Card' },
      ],
    },
  ],
  musicCarousel: [
    {
      key: 'style',
      label: 'Layout',
      defaultValue: 'card',
      options: [
        { id: 'compact', label: 'Compact' },
        { id: 'card', label: 'Card' },
      ],
    },
  ],
  excalidraw: [
    {
      key: 'height',
      label: 'Height',
      defaultValue: 'standard',
      options: [
        { id: 'compact', label: 'Compact' },
        { id: 'standard', label: 'Standard' },
        { id: 'tall', label: 'Tall' },
      ],
    },
  ],
  mermaid: [],

  // 3. Layout, Cards & Interactive Blocks
  bento: [
    {
      key: 'columns',
      label: 'Columns',
      defaultValue: '3',
      options: [
        { id: '2', label: '2' },
        { id: '3', label: '3' },
        { id: '4', label: '4' },
      ],
    },
    DENSITY_ROW,
  ],
  cards: [
    {
      key: 'columns',
      label: 'Columns',
      defaultValue: '2',
      options: [
        { id: '2', label: '2' },
        { id: '3', label: '3' },
      ],
    },
    DENSITY_ROW,
  ],
  timeline: [DENSITY_ROW],
  steps: [DENSITY_ROW],
  changelog: [DENSITY_ROW],
  stats: [
    WIDTH_ROW,
    {
      key: 'style',
      label: 'Style',
      defaultValue: 'bordered',
      options: [
        { id: 'bordered', label: 'Bordered' },
        { id: 'striped', label: 'Minimal' },
      ],
    },
  ],
  proscons: [WIDTH_ROW],
  table: [
    WIDTH_ROW,
    {
      key: 'style',
      label: 'Style',
      defaultValue: 'bordered',
      options: [
        { id: 'bordered', label: 'Bordered' },
        { id: 'striped', label: 'Striped' },
      ],
    },
  ],
  button: [
    ALIGN_LEFT_OR_CENTER(),
    {
      key: 'style',
      label: 'Style',
      defaultValue: 'primary',
      options: [
        { id: 'primary', label: 'Primary' },
        { id: 'outline', label: 'Outline' },
        { id: 'ghost', label: 'Ghost' },
      ],
    },
  ],
  badges: [
    ALIGN_ROW,
    {
      key: 'size',
      label: 'Size',
      defaultValue: 'medium',
      options: [
        { id: 'small', label: 'S' },
        { id: 'medium', label: 'M' },
      ],
    },
  ],
  tags: [
    ALIGN_ROW,
    {
      key: 'size',
      label: 'Size',
      defaultValue: 'medium',
      options: [
        { id: 'small', label: 'S' },
        { id: 'medium', label: 'M' },
      ],
    },
  ],
  hotkey: [ALIGN_ROW],
  emoji: [
    ALIGN_ROW,
    {
      key: 'size',
      label: 'Size',
      defaultValue: 'medium',
      options: [
        { id: 'small', label: 'S' },
        { id: 'medium', label: 'M' },
        { id: 'large', label: 'L' },
      ],
    },
  ],
  bookmark: [
    {
      key: 'style',
      label: 'Layout',
      defaultValue: 'card',
      options: [
        { id: 'compact', label: 'Compact' },
        { id: 'card', label: 'Card' },
      ],
    },
  ],
  linkTool: [
    {
      key: 'style',
      label: 'Layout',
      defaultValue: 'card',
      options: [
        { id: 'compact', label: 'Compact' },
        { id: 'card', label: 'Card' },
      ],
    },
  ],
  attaches: [
    {
      key: 'style',
      label: 'Layout',
      defaultValue: 'card',
      options: [
        { id: 'compact', label: 'Compact' },
        { id: 'card', label: 'Card' },
      ],
    },
  ],
  upload: [
    {
      key: 'style',
      label: 'Layout',
      defaultValue: 'card',
      options: [
        { id: 'compact', label: 'Compact' },
        { id: 'card', label: 'Card' },
      ],
    },
  ],
  chart: [WIDTH_ROW],
  quiz: [WIDTH_ROW],
  poll: [WIDTH_ROW],
  flashcards: [WIDTH_ROW],
  kanban: [WIDTH_ROW],
  eisenhower: [WIDTH_ROW],
  form: [WIDTH_ROW],
  timer: [WIDTH_ROW],
  footnotes: [WIDTH_ROW],
  dialogue: [WIDTH_ROW],
  diff: [WIDTH_ROW],
  toc: [WIDTH_ROW],
  scratch: [WIDTH_ROW],
};

function ALIGN_LEFT_OR_CENTER(): MenuRowConfig {
  return ALIGN_ROW;
}

export function getMenuRowsForBlock(blockType: string | undefined): MenuRowConfig[] {
  if (!blockType) return [];
  return BLOCK_MENU_CONFIGS[blockType] || [];
}

const CONVERT_TARGETS: Record<string, ConvertTarget[]> = {
  paragraph: [
    { type: 'h1', label: 'H1' },
    { type: 'h2', label: 'H2' },
    { type: 'h3', label: 'H3' },
    { type: 'quote', label: 'Quote' },
    { type: 'callout', label: 'Callout' },
    { type: 'code', label: 'Code' },
  ],
  h1: [
    { type: 'paragraph', label: 'Text' },
    { type: 'h2', label: 'H2' },
    { type: 'h3', label: 'H3' },
    { type: 'quote', label: 'Quote' },
  ],
  h2: [
    { type: 'paragraph', label: 'Text' },
    { type: 'h1', label: 'H1' },
    { type: 'h3', label: 'H3' },
    { type: 'quote', label: 'Quote' },
  ],
  h3: [
    { type: 'paragraph', label: 'Text' },
    { type: 'h1', label: 'H1' },
    { type: 'h2', label: 'H2' },
    { type: 'quote', label: 'Quote' },
  ],
  header: [
    { type: 'paragraph', label: 'Text' },
    { type: 'quote', label: 'Quote' },
    { type: 'callout', label: 'Callout' },
  ],
  quote: [
    { type: 'paragraph', label: 'Text' },
    { type: 'pullquote', label: 'Pullquote' },
    { type: 'callout', label: 'Callout' },
  ],
  pullquote: [
    { type: 'quote', label: 'Quote' },
    { type: 'paragraph', label: 'Text' },
  ],
  callout: [
    { type: 'alert', label: 'Alert' },
    { type: 'quote', label: 'Quote' },
    { type: 'paragraph', label: 'Text' },
  ],
  alert: [
    { type: 'callout', label: 'Callout' },
    { type: 'quote', label: 'Quote' },
  ],
  tabs: [
    { type: 'accordion', label: 'Accordion' },
    { type: 'faq', label: 'FAQ' },
  ],
  accordion: [
    { type: 'tabs', label: 'Tabs' },
    { type: 'faq', label: 'FAQ' },
  ],
  faq: [
    { type: 'accordion', label: 'Accordion' },
    { type: 'tabs', label: 'Tabs' },
  ],
  steps: [{ type: 'timeline', label: 'Timeline' }],
  timeline: [{ type: 'steps', label: 'Steps' }],
};

export function getConvertTargetsForBlock(blockType: string | undefined): ConvertTarget[] {
  if (!blockType) return [];
  return CONVERT_TARGETS[blockType] || [];
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').trim();
}

export function convertBlockData(
  block: EditorJSData['blocks'][number],
  targetType: string
): EditorJSData['blocks'][number] {
  const d = (block.data || {}) as Record<string, unknown>;
  const rawText = String(d.text || d.code || d.message || d.title || '');
  const plain = stripHtml(rawText);

  if (targetType === 'paragraph') {
    return { type: 'paragraph', data: { text: rawText } };
  }
  if (targetType === 'h1' || targetType === 'h2' || targetType === 'h3') {
    return { type: targetType, data: { text: plain } };
  }
  if (targetType === 'quote') {
    return {
      type: 'quote',
      data: { text: rawText, caption: String(d.caption || d.author || '') },
    };
  }
  if (targetType === 'pullquote') {
    return {
      type: 'pullquote',
      data: { text: plain, caption: String(d.caption || '') },
    };
  }
  if (targetType === 'callout') {
    return {
      type: 'callout',
      data: { icon: '💡', title: String(d.title || 'Note'), text: plain, variant: String(d.variant || 'info') },
    };
  }
  if (targetType === 'alert') {
    return {
      type: 'alert',
      data: { variant: String(d.variant || 'info'), message: plain || String(d.title || '') },
    };
  }
  if (targetType === 'code') {
    return { type: 'code', data: { code: plain } };
  }

  // Tabs <-> Accordion <-> FAQ
  const rawItems = (Array.isArray(d.tabs)
    ? d.tabs
    : Array.isArray(d.items)
      ? d.items
      : []) as Array<Record<string, unknown>>;

  if (targetType === 'tabs') {
    return {
      type: 'tabs',
      data: {
        tabs: rawItems.map((it, i) => ({
          label: String(it.label || it.title || it.q || `Tab ${i + 1}`),
          content: String(it.content || it.body || it.a || ''),
        })),
      },
    };
  }
  if (targetType === 'accordion') {
    return {
      type: 'accordion',
      data: {
        items: rawItems.map((it, i) => ({
          title: String(it.title || it.label || it.q || `Section ${i + 1}`),
          body: String(it.body || it.content || it.a || ''),
        })),
      },
    };
  }
  if (targetType === 'faq') {
    return {
      type: 'faq',
      data: {
        items: rawItems.map((it, i) => ({
          q: String(it.q || it.title || it.label || `Question ${i + 1}`),
          a: String(it.a || it.body || it.content || ''),
        })),
      },
    };
  }

  // Steps <-> Timeline
  if (targetType === 'steps') {
    const items = (Array.isArray(d.items) ? d.items : Array.isArray(d.steps) ? d.steps : []) as Array<
      Record<string, unknown>
    >;
    return {
      type: 'steps',
      data: {
        items: items.map((it, i) => ({
          title: String(it.title || `Step ${i + 1}`),
          detail: String(it.detail || it.description || it.body || ''),
        })),
      },
    };
  }
  if (targetType === 'timeline') {
    const items = (Array.isArray(d.items) ? d.items : Array.isArray(d.steps) ? d.steps : []) as Array<
      Record<string, unknown>
    >;
    return {
      type: 'timeline',
      data: {
        items: items.map((it, i) => ({
          date: String(it.date || `Step ${i + 1}`),
          title: String(it.title || `Milestone ${i + 1}`),
          description: String(it.description || it.detail || it.body || ''),
        })),
      },
    };
  }

  return { ...block, type: targetType };
}

export function applyBlockMenuPrefs(el: HTMLElement | null | undefined, prefs?: BlockMenuPrefs) {
  if (!el) return;
  const p = prefs || {};
  const map: Array<[string, string | undefined]> = [
    ['menuAlign', p.align],
    ['menuSize', p.size],
    ['menuCols', p.columns],
    ['menuGap', p.gap],
    ['menuDensity', p.density],
    ['menuWidth', p.width],
    ['menuStyle', p.style],
    ['menuWrap', p.wrap],
    ['menuHeight', p.height],
    ['menuVariant', p.variant],
    ['menuDevice', p.device],
    ['menuDisplay', p.display],
    ['menuState', p.state],
  ];
  map.forEach(([attr, val]) => {
    if (val) {
      el.dataset[attr] = val;
    } else {
      delete el.dataset[attr];
    }
  });
}
