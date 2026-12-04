import type { BlockMenuPrefs } from './blockMenuAddons';

export const PREFS_STORAGE_KEY = 'nextgen-editor-block-prefs-v1';

export function getBlockPrefKey(
  block: { id?: string; type?: string } | undefined,
  index: number
): string {
  if (block?.id) return `id:${block.id}`;
  return `idx:${index}:${block?.type || 'block'}`;
}

export function loadAllBlockPrefs(): Record<string, BlockMenuPrefs> {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, BlockMenuPrefs>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getBlockPrefs(key: string): BlockMenuPrefs {
  const all = loadAllBlockPrefs();
  return all[key] ? { ...all[key] } : {};
}

export function setBlockPrefs(key: string, prefs: BlockMenuPrefs): void {
  try {
    const all = loadAllBlockPrefs();
    all[key] = prefs;
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function prefsToDataAttrs(
  prefs?: BlockMenuPrefs,
  isMediaBlock?: boolean
): Record<string, string> {
  const attrs: Record<string, string> = {};
  if (!prefs) return attrs;
  if (prefs.align) attrs['data-menu-align'] = prefs.align;
  if (prefs.size) attrs['data-menu-size'] = prefs.size;
  if (prefs.columns) attrs['data-menu-cols'] = prefs.columns;
  if (prefs.gap) attrs['data-menu-gap'] = prefs.gap;
  if (prefs.density) attrs['data-menu-density'] = prefs.density;
  if (prefs.width) attrs['data-menu-width'] = prefs.width;
  if (prefs.style) attrs['data-menu-style'] = prefs.style;
  if (prefs.wrap) attrs['data-menu-wrap'] = prefs.wrap;
  if (prefs.height) attrs['data-menu-height'] = prefs.height;
  if (prefs.variant) attrs['data-menu-variant'] = prefs.variant;
  if (prefs.device) attrs['data-menu-device'] = prefs.device;
  if (prefs.display) attrs['data-menu-display'] = prefs.display;
  if (prefs.state) attrs['data-menu-state'] = prefs.state;
  if (isMediaBlock) {
    attrs['data-img-align'] = prefs.align || 'center';
    attrs['data-img-size'] = prefs.size || 'full';
  }
  return attrs;
}
