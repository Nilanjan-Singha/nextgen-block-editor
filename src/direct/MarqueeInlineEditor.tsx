import React, { useState } from 'react';
import { registerBlock } from '../utils/pluginRegistry';

export interface MarqueeTestimonialItem {
  quote: string;
  author: string;
  handle?: string;
  avatarUrl?: string;
}

export interface MarqueeBlockData extends Record<string, unknown> {
  items: MarqueeTestimonialItem[];
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #22c55e, #eab308)',
  'linear-gradient(135deg, #6366f1, #ec4899)',
  'linear-gradient(135deg, #06b6d4, #3b82f6)',
  'linear-gradient(135deg, #f97316, #f43f5e)',
  'linear-gradient(135deg, #a855f7, #ec4899)',
  'linear-gradient(135deg, #10b981, #2563eb)',
];

const DEFAULT_MARQUEE: MarqueeBlockData = {
  items: [
    {
      author: 'Jack',
      handle: '@jack',
      quote: "I've never seen anything like this before. It's amazing. I love it.",
      avatarUrl: '',
    },
    {
      author: 'Jill',
      handle: '@jill',
      quote: "I don't know what to say. I'm speechless. This is amazing.",
      avatarUrl: '',
    },
    {
      author: 'James',
      handle: '@james',
      quote: "I'm at a loss for words. This is amazing. I love it.",
      avatarUrl: '',
    },
  ],
};

const MarqueeDirectEditor: React.FC<{
  data: MarqueeBlockData;
  onChange: (next: MarqueeBlockData) => void;
}> = ({ data, onChange }) => {
  const [urlOpenIdx, setUrlOpenIdx] = useState<number | null>(null);
  const items = Array.isArray(data.items) && data.items.length > 0 ? data.items : DEFAULT_MARQUEE.items;

  const updateItem = (idx: number, patch: Partial<MarqueeTestimonialItem>) => {
    const next = items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    onChange({ ...data, items: next });
  };

  const addItem = () => {
    onChange({
      ...data,
      items: [
        ...items,
        {
          author: 'Alex',
          handle: '@alex',
          quote: 'Write a short customer testimonial here...',
          avatarUrl: '',
        },
      ],
    });
  };

  const removeItem = (idx: number) => {
    if (items.length <= 1) return;
    onChange({ ...data, items: items.filter((_, i) => i !== idx) });
  };

  const handleAvatarFile = (idx: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (url) updateItem(idx, { avatarUrl: url });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="ng-direct-marquee">
      <div className="ng-direct-marquee-grid">
        {items.map((item, idx) => {
          const grad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
          const handle =
            item.handle ||
            `@${(item.author || 'user').split(',')[0].toLowerCase().replace(/[^a-z0-9]+/g, '')}`;

          return (
            <div key={idx} className="ng-dm-card">
              <div className="ng-dm-card-actions">
                <button
                  type="button"
                  className="ng-db-icon-btn"
                  title="Paste avatar URL"
                  onClick={() => setUrlOpenIdx(urlOpenIdx === idx ? null : idx)}
                >
                  🔗
                </button>
                {items.length > 1 && (
                  <button
                    type="button"
                    className="ng-db-icon-btn is-danger"
                    title="Delete testimonial"
                    onClick={() => removeItem(idx)}
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="ng-mq-head">
                <label
                  className="ng-mq-avatar ng-mq-avatar-drop"
                  title="Click or drop image to set avatar"
                  style={
                    item.avatarUrl
                      ? {
                          backgroundImage: `url("${item.avatarUrl}")`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : { background: grad }
                  }
                  ref={(el) => {
                    if (!el) return;
                    (
                      el as HTMLElement & { __ngAvatarDrop?: (file?: File, url?: string) => void }
                    ).__ngAvatarDrop = (file?: File, url?: string) => {
                      if (file && file.type.startsWith('image/')) {
                        handleAvatarFile(idx, file);
                      } else if (url && /^https?:\/\//i.test(url.trim())) {
                        updateItem(idx, { avatarUrl: url.trim() });
                      }
                    };
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleAvatarFile(idx, f);
                    }}
                  />
                </label>

                <div className="ng-mq-meta">
                  <strong
                    className="ng-db-editable"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="Name"
                    onBlur={(e) => updateItem(idx, { author: e.currentTarget.textContent || '' })}
                  >
                    {item.author}
                  </strong>
                  <small
                    className="ng-db-editable"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="@handle"
                    onBlur={(e) => updateItem(idx, { handle: e.currentTarget.textContent || '' })}
                  >
                    {handle}
                  </small>
                </div>
              </div>

              {urlOpenIdx === idx && (
                <input
                  type="url"
                  className="cdx-input ng-dm-url-in"
                  placeholder="Paste avatar image URL..."
                  value={item.avatarUrl || ''}
                  onChange={(e) => updateItem(idx, { avatarUrl: e.target.value })}
                />
              )}

              <p
                className="ng-dm-quote ng-db-editable"
                contentEditable
                suppressContentEditableWarning
                data-placeholder="Write testimonial..."
                onBlur={(e) => updateItem(idx, { quote: e.currentTarget.textContent || '' })}
              >
                {item.quote}
              </p>
            </div>
          );
        })}

        <button
          type="button"
          className="ng-dm-add"
          onClick={addItem}
          title="Add another testimonial"
        >
          <span className="ng-direct-bento-plus">+</span>
          <span>Add Testimonial</span>
        </button>
      </div>
    </div>
  );
};

let registered = false;

export function registerDirectMarqueeBlock(): void {
  if (registered) return;
  registered = true;
  registerBlock<MarqueeBlockData>({
    type: 'testimonialWall',
    label: 'Testimonial Marquee',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    defaultData: DEFAULT_MARQUEE,
    Editor: MarqueeDirectEditor,
  });
}
