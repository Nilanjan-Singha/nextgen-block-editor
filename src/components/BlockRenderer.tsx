import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useInteractiveArticle } from '../hooks/useInteractiveArticle';
import type { BlockRendererProps, EditorJSData } from '../types';
import { blocksToHtml } from '../utils/blocksToHtml';
import { applyPlaceholderBlocks } from '../utils/coupledPreview';
import { getBlockPrefKey, getBlockPrefs, prefsToDataAttrs } from '../utils/blockPrefsStore';

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  data,
  theme,
  className,
  showPlaceholders = true,
  applyStoredPrefs = true,
  showOuterBorder = false,
  showBlockBorders = false,
}) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const normalizedData = useMemo<EditorJSData | null | undefined>(() => {
    if (!data || !Array.isArray(data.blocks)) return data;
    return showPlaceholders ? applyPlaceholderBlocks(data) : data;
  }, [data, showPlaceholders]);

  const renderedBlocks = useMemo(() => {
    const blocks = normalizedData?.blocks || [];
    return blocks
      .map((block, idx) => {
        const html = blocksToHtml({ blocks: [block] }).trim();
        if (!html || /^<p>(\s|&nbsp;|<br\s*\/?>)*<\/p>$/i.test(html)) {
          return null;
        }
        const isMedia =
          block.type === 'image' ||
          block.type === 'inlineImage' ||
          block.type === 'simpleImage' ||
          block.type === 'gif';
        const attrs = applyStoredPrefs
          ? prefsToDataAttrs(getBlockPrefs(getBlockPrefKey(block, idx)), isMedia)
          : {};
        return { key: block.id || `${block.type}-${idx}`, html, attrs };
      })
      .filter((b): b is NonNullable<typeof b> => b !== null);
  }, [normalizedData, applyStoredPrefs]);

  const combinedHtml = useMemo(
    () => renderedBlocks.map((b) => b.html).join(''),
    [renderedBlocks]
  );
  useInteractiveArticle(bodyRef, combinedHtml);

  useEffect(() => {
    const updateProgress = () => {
      const el = bodyRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.scrollHeight - window.innerHeight);
      const scrolled = Math.min(total, Math.max(0, -rect.top));
      setProgress(Math.round((scrolled / total) * 100));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [combinedHtml]);

  let resolvedTheme = theme;
  if (!resolvedTheme && typeof window !== 'undefined') {
    resolvedTheme =
      document.documentElement.getAttribute('data-ng-theme') ||
      (() => {
        try {
          return localStorage.getItem('ng-editor-theme') || undefined;
        } catch {
          return undefined;
        }
      })();
  }
  const attrTheme =
    resolvedTheme === 'light' || resolvedTheme === 'dark' ? resolvedTheme : undefined;

  return (
    <div
      ref={bodyRef}
      data-ng-theme={attrTheme}
      data-ng-outer-border={showOuterBorder ? 'true' : 'false'}
      data-ng-block-borders={showBlockBorders ? 'true' : undefined}
      className={className ? `article nextgen-editor-article ${className}` : 'article nextgen-editor-article'}
    >
      <div className="ng-reading-progress" aria-hidden="true">
        <div className="ng-reading-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="ng-renderer-blocks">
        {renderedBlocks.map((b) => (
          <div key={b.key} {...b.attrs} dangerouslySetInnerHTML={{ __html: b.html }} />
        ))}
      </div>
    </div>
  );
};
