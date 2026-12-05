import type { EditorJSBlock, EditorJSData } from '../types';

export interface BlockJsonSchema {
  type: 'object';
  required?: string[];
  properties: Record<string, { type: string }>;
}

export const BLOCK_JSON_SCHEMAS: Record<string, BlockJsonSchema> = {
  paragraph: { type: 'object', properties: { text: { type: 'string' } } },
  header: { type: 'object', properties: { text: { type: 'string' }, level: { type: 'number' } } },
  h1: { type: 'object', properties: { text: { type: 'string' } } },
  h2: { type: 'object', properties: { text: { type: 'string' } } },
  h3: { type: 'object', properties: { text: { type: 'string' } } },
  quote: { type: 'object', properties: { text: { type: 'string' }, caption: { type: 'string' } } },
  code: { type: 'object', properties: { code: { type: 'string' } } },
  image: { type: 'object', properties: { url: { type: 'string' }, caption: { type: 'string' } } },
  embed: { type: 'object', properties: { embed: { type: 'string' }, align: { type: 'string' }, size: { type: 'string' } } },
  cover: { type: 'object', properties: { title: { type: 'string' }, subtitle: { type: 'string' }, icon: { type: 'string' }, coverUrl: { type: 'string' } } },
  splitLayout: { type: 'object', required: ['columns'], properties: { columns: { type: 'array' } } },
  codeGroup: { type: 'object', required: ['tabs'], properties: { tabs: { type: 'array' } } },
  terminal: { type: 'object', properties: { title: { type: 'string' }, lines: { type: 'string' } } },
  apiEndpoint: { type: 'object', properties: { method: { type: 'string' }, url: { type: 'string' } } },
  envDiff: { type: 'object', properties: { leftEnv: { type: 'string' }, rightEnv: { type: 'string' } } },
  browserSupport: { type: 'object', properties: { feature: { type: 'string' } } },
  fileTree: { type: 'object', properties: { root: { type: 'string' }, tree: { type: 'string' } } },
  pricingTable: { type: 'object', required: ['tiers'], properties: { tiers: { type: 'array' } } },
  comparisonMatrix: { type: 'object', required: ['brands', 'rows'], properties: { brands: { type: 'array' }, rows: { type: 'array' } } },
  newsletterCta: { type: 'object', properties: { title: { type: 'string' }, buttonText: { type: 'string' } } },
  signature: { type: 'object', properties: { name: { type: 'string' }, role: { type: 'string' } } },
  countdown: { type: 'object', properties: { label: { type: 'string' }, targetIso: { type: 'string' } } },
  progressBar: { type: 'object', required: ['items'], properties: { items: { type: 'array' } } },
  starRating: { type: 'object', properties: { title: { type: 'string' }, score: { type: 'number' } } },
  decisionTree: { type: 'object', required: ['options'], properties: { question: { type: 'string' }, options: { type: 'array' } } },
  eventInvite: { type: 'object', properties: { title: { type: 'string' }, date: { type: 'string' } } },
  testimonialWall: { type: 'object', required: ['items'], properties: { items: { type: 'array' } } },
  roadmap: { type: 'object', properties: { planned: { type: 'array' }, inProgress: { type: 'array' }, shipped: { type: 'array' } } },
  fillBlank: { type: 'object', properties: { prompt: { type: 'string' } } },
  dragMatch: { type: 'object', required: ['pairs'], properties: { pairs: { type: 'array' } } },
  flashcardProgress: { type: 'object', required: ['cards'], properties: { deckTitle: { type: 'string' }, cards: { type: 'array' } } },
  quizSummary: { type: 'object', properties: { title: { type: 'string' }, passingScore: { type: 'number' } } },
  colorPalette: { type: 'object', required: ['colors'], properties: { title: { type: 'string' }, colors: { type: 'array' } } },
  modelViewer: { type: 'object', properties: { src: { type: 'string' }, alt: { type: 'string' } } },
  exifMasonry: { type: 'object', required: ['items'], properties: { items: { type: 'array' } } },
  beforeAfterMedia: { type: 'object', properties: { beforeUrl: { type: 'string' }, afterUrl: { type: 'string' } } },
};

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateBlock(block: unknown, index = 0): ValidationResult {
  const errors: string[] = [];
  if (!block || typeof block !== 'object') {
    return { valid: false, errors: [`blocks[${index}] must be an object`] };
  }
  const b = block as Partial<EditorJSBlock>;
  if (typeof b.type !== 'string' || !b.type.trim()) {
    errors.push(`blocks[${index}].type must be a non-empty string`);
  }
  if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) {
    errors.push(`blocks[${index}].data must be an object`);
  } else if (b.type && BLOCK_JSON_SCHEMAS[b.type]) {
    const schema = BLOCK_JSON_SCHEMAS[b.type];
    const dataObj = b.data as Record<string, unknown>;
    (schema.required || []).forEach((req) => {
      if (!(req in dataObj)) {
        errors.push(`blocks[${index}].data.${req} is required for "${b.type}"`);
      }
    });
    Object.entries(schema.properties).forEach(([prop, def]) => {
      const val = dataObj[prop];
      if (val === undefined) return;
      if (def.type === 'array' && !Array.isArray(val)) {
        errors.push(`blocks[${index}].data.${prop} must be an array`);
      } else if (def.type !== 'array' && typeof val !== def.type) {
        errors.push(`blocks[${index}].data.${prop} must be a ${def.type}`);
      }
    });
  }
  return { valid: errors.length === 0, errors };
}

export function validateDocument(doc: unknown): ValidationResult {
  if (!doc || typeof doc !== 'object') {
    return { valid: false, errors: ['Document must be an object'] };
  }
  const d = doc as Partial<EditorJSData>;
  if (!Array.isArray(d.blocks)) {
    return { valid: false, errors: ['Document.blocks must be an array'] };
  }
  const errors: string[] = [];
  d.blocks.forEach((b, i) => {
    const res = validateBlock(b, i);
    errors.push(...res.errors);
  });
  return { valid: errors.length === 0, errors };
}
