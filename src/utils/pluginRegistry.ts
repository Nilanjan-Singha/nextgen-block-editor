import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { ToolConstructable } from '@editorjs/editorjs';

export interface CustomBlockDefinition<TData extends Record<string, unknown> = Record<string, unknown>> {
  type: string;
  label: string;
  icon?: string;
  defaultData?: TData;
  Editor: React.FC<{ data: TData; onChange: (next: TData) => void }>;
  Renderer?: React.FC<{ data: TData }>;
  toHtml?: (data: TData) => string;
  toMarkdown?: (data: TData) => string;
}

const registry = new Map<string, CustomBlockDefinition>();

/**
 * Register a custom React block in ~10 lines.
 * Automatically integrates with getEditorTools(), blocksToHtml(), and coupled BlockRenderer preview.
 */
export function registerBlock<TData extends Record<string, unknown>>(
  def: CustomBlockDefinition<TData>
): void {
  registry.set(def.type, def as unknown as CustomBlockDefinition);
}

export function unregisterBlock(type: string): void {
  registry.delete(type);
}

export function getRegisteredBlock(type: string): CustomBlockDefinition | undefined {
  return registry.get(type);
}

export function getRegisteredBlocks(): CustomBlockDefinition[] {
  return Array.from(registry.values());
}

export function buildRegisteredEditorTools(): Record<string, ToolConstructable> {
  const out: Record<string, ToolConstructable> = {};
  registry.forEach((def) => {
    const ToolClass = class CustomReactBlockTool {
      private data: Record<string, unknown>;
      private root: Root | null = null;

      static get toolbox() {
        return {
          title: def.label,
          icon:
            def.icon ||
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>',
        };
      }

      constructor({ data }: { data?: Record<string, unknown> }) {
        this.data = { ...(def.defaultData || {}), ...(data || {}) };
      }

      render(): HTMLElement {
        const host = document.createElement('div');
        host.className = 'editor-extra-card ng-custom-block';
        this.root = createRoot(host);
        const paint = () => {
          this.root?.render(
            React.createElement(def.Editor, {
              data: this.data,
              onChange: (next) => {
                this.data = next;
                paint();
              },
            })
          );
        };
        paint();
        return host;
      }

      save() {
        return this.data;
      }

      destroy() {
        const r = this.root;
        this.root = null;
        if (r) {
          window.setTimeout(() => {
            try {
              r.unmount();
            } catch {
              // ignore
            }
          }, 0);
        }
      }
    };
    out[def.type] = ToolClass as unknown as ToolConstructable;
  });
  return out;
}
