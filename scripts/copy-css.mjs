import fs from 'node:fs/promises';
import path from 'node:path';

const distDir = path.resolve('dist');
await fs.mkdir(distDir, { recursive: true });

const rawKatexCss = await fs.readFile(path.resolve('node_modules/katex/dist/katex.min.css'), 'utf-8');
// Point KaTeX font URLs to jsDelivr CDN so bundled styles.css never hits local 404/HTML OTS errors
const katexCss = rawKatexCss.replace(
  /url\(fonts\/KaTeX_/g,
  'url(https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/fonts/KaTeX_'
);
const excalidrawCss = await fs.readFile(
  path.resolve('node_modules/@excalidraw/excalidraw/dist/prod/index.css'),
  'utf-8'
);
const editorCss = await fs.readFile(path.resolve('src/styles/editor.css'), 'utf-8');
const blocksCss = await fs.readFile(path.resolve('src/styles/blocks.css'), 'utf-8');
const shadcnCss = await fs.readFile(path.resolve('src/styles/shadcn.css'), 'utf-8');
const polishCss = await fs.readFile(path.resolve('src/styles/polish.css'), 'utf-8');

await fs.writeFile(
  path.join(distDir, 'styles.css'),
  `${katexCss}\n\n${excalidrawCss}\n\n${editorCss}\n\n${blocksCss}\n\n${shadcnCss}\n\n${polishCss}`,
  'utf-8'
);
console.log('Bundled dist/styles.css');
