import { registerDirectBentoBlock } from './BentoInlineEditor';
import { registerDirectMarqueeBlock } from './MarqueeInlineEditor';
import { registerDirectMediaBlocks } from './DirectMediaEditors';
import { registerDirectMediaAndLayoutBlocks } from './DirectMediaAndLayoutEditors';
import { registerDirectInteractiveBlocks } from './DirectInteractiveEditors';
import { registerDirectDevAndContentBlocks } from './DirectDevAndContentEditors';

export { attachMagicUiEnhancer, applySavedFontFamily, type DemoFontId } from './magicUiEnhance';
export { MediaUrlDialog, normalizeEmbedUrl, readFileAsDataUrl } from './DirectMediaEditors';

export function registerAllDirectBlocks(): void {
  registerDirectBentoBlock();
  registerDirectMarqueeBlock();
  registerDirectMediaBlocks();
  registerDirectMediaAndLayoutBlocks();
  registerDirectInteractiveBlocks();
  registerDirectDevAndContentBlocks();
}
