export interface EditorJSBlock {
  id?: string;
  type: string;
  data: Record<string, unknown>;
}

export interface EditorJSData {
  time?: number;
  version?: string;
  blocks: EditorJSBlock[];
}

export interface BlockEditorHandle {
  save: () => Promise<EditorJSData | null>;
  undo: () => void;
  redo: () => void;
}

export interface BlockEditorProps {
  initialData?: EditorJSData;
  placeholder?: string;
  linkEndpoint?: string;
  enabledTools?: string[];
  /**
   * When false (or when enabledTools is provided without allowToolConfiguration=true),
   * restricts commands to enabledTools and hides ungranted commands in Settings.
   */
  allowToolConfiguration?: boolean;
  /** Optional notice shown in Settings -> Components when command access is restricted. */
  accessNoticeText?: string;
  showStats?: boolean;
  showAiBar?: boolean;
  /** Render a visible border frame around the outer editor container div. Defaults to false. */
  showOuterBorder?: boolean;
  /** Render visible borders around each block's outer div for inspecting layout boundaries. Defaults to false. */
  showBlockBorders?: boolean;
  /**
   * When true (default), settled blocks render live via BlockRenderer inline inside the editor,
   * with smooth edit/preview transitions, between-block '+' inserters, uniform '⋮⋮' block menus,
   * keyboard shortcuts, and drag-and-drop/paste media support.
   */
  coupledPreview?: boolean;
  onAiRequest?: (params: {
    mode: 'continue' | 'ask';
    prompt: string;
    context: string;
  }) => Promise<string>;
  className?: string;
  onReady?: () => void;
  onChange?: (data: EditorJSData) => void;
  onThemeChange?: (theme: string) => void;
}

export interface BlockRendererProps {
  data: EditorJSData | null | undefined;
  theme?: string;
  className?: string;
  /** Render visual placeholders (placehold.co, GIF, YouTube embed) for empty media blocks. Defaults to true. */
  showPlaceholders?: boolean;
  /** Apply persisted block menu preferences (align, size, columns, width, etc.) from localStorage. Defaults to true. */
  applyStoredPrefs?: boolean;
  /** Render a visible border frame around the outer renderer container div. Defaults to false. */
  showOuterBorder?: boolean;
  /** Render visible borders around each rendered block's outer div for inspecting layout boundaries. Defaults to false. */
  showBlockBorders?: boolean;
}
