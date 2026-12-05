import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_TOOL_NAMES, TOOL_LABELS } from '../utils/popoverCategories';
import { EDITOR_PRESETS, SLASH_FUZZY_ALIASES, type EditorPresetId } from '../utils/presets';
import { getRecentTools, recordRecentTool } from '../utils/authoringEnhancements';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onInsertBlock: (toolName: string) => void;
  onSelectPreset: (preset: EditorPresetId) => void;
  onToggleTheme: () => void;
  onToggleFocusMode: () => void;
  onOpenSettings: () => void;
  onOpenExport: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Recent' | 'Actions' | 'Presets' | 'Insert Block';
  label: string;
  keywords: string;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onInsertBlock,
  onSelectPreset,
  onToggleTheme,
  onToggleFocusMode,
  onOpenSettings,
  onOpenExport,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const recents = getRecentTools();
    const list: PaletteItem[] = [
      ...recents.map((t) => ({
        id: `recent-${t}`,
        group: 'Recent' as const,
        label: `Insert ${TOOL_LABELS[t] || t}`,
        keywords: `${t} ${(SLASH_FUZZY_ALIASES[t] || []).join(' ')}`,
        run: () => {
          recordRecentTool(t);
          onInsertBlock(t);
        },
      })),
      {
        id: 'act-theme',
        group: 'Actions',
        label: 'Toggle Light / Dark Theme',
        keywords: 'theme dark light appearance mode',
        run: onToggleTheme,
      },
      {
        id: 'act-focus',
        group: 'Actions',
        label: 'Toggle Focus Mode (Dim Surrounding Blocks)',
        keywords: 'focus reading zen dim mode',
        run: onToggleFocusMode,
      },
      {
        id: 'act-export',
        group: 'Actions',
        label: 'Export Document (Markdown / HTML / JSON)',
        keywords: 'export markdown html json pdf download',
        run: onOpenExport,
      },
      {
        id: 'act-settings',
        group: 'Actions',
        label: 'Open Editor Settings',
        keywords: 'settings preferences ai components',
        run: onOpenSettings,
      },
      ...(Object.keys(EDITOR_PRESETS) as EditorPresetId[]).map((pid) => ({
        id: `preset-${pid}`,
        group: 'Presets' as const,
        label: `Switch Preset → ${EDITOR_PRESETS[pid].label}`,
        keywords: `preset ${pid} ${EDITOR_PRESETS[pid].description}`,
        run: () => onSelectPreset(pid),
      })),
      ...ALL_TOOL_NAMES.map((t) => ({
        id: `block-${t}`,
        group: 'Insert Block' as const,
        label: TOOL_LABELS[t] || t,
        keywords: `${t} ${(SLASH_FUZZY_ALIASES[t] || []).join(' ')}`,
        run: () => {
          recordRecentTool(t);
          onInsertBlock(t);
        },
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return list.slice(0, 32);
    return list
      .filter(
        (it) =>
          it.label.toLowerCase().includes(q) ||
          it.keywords.toLowerCase().includes(q) ||
          it.group.toLowerCase().includes(q)
      )
      .slice(0, 28);
  }, [query, onInsertBlock, onSelectPreset, onToggleTheme, onToggleFocusMode, onOpenSettings, onOpenExport]);

  if (!open) return null;

  const execute = (item?: PaletteItem) => {
    if (!item) return;
    onClose();
    item.run();
  };

  return (
    <div
      className="ng-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ng-cmdk">
        <input
          ref={inputRef}
          type="text"
          className="ng-cmdk-input"
          placeholder="Type a command, block name (img, yt, wb, pricing...), or preset..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              onClose();
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIdx((i) => Math.min(items.length - 1, i + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx((i) => Math.max(0, i - 1));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              execute(items[activeIdx]);
            }
          }}
        />
        <div className="ng-cmdk-list">
          {items.length === 0 ? (
            <div className="ng-cmdk-empty">No matching commands.</div>
          ) : (
            items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                className={`ng-cmdk-item${idx === activeIdx ? ' is-active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => execute(it)}
              >
                <span>{it.label}</span>
                <small>{it.group}</small>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
