import JSZip from 'jszip';
import initSqlJs from 'sql.js';
import * as fzstd from 'fzstd';
import { Card, Deck, CardType } from '../types/anki';
import { DEFAULT_DECK_SETTINGS } from './scheduler';

export interface ImportResult {
  decks: Deck[];
  cards: Card[];
  summary: {
    deckCount: number;
    cardCount: number;
    fileName: string;
    fileType: 'apkg' | 'tsv' | 'csv' | 'json';
  };
}

// Clean HTML tags from Anki fields while preserving safe rich formatting (b, i, u, headings, lists, colors)
export function cleanAnkiHtml(html: string): string {
  if (!html) return '';

  let text = html
    // 1. Remove dangerous script and style blocks
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    // 2. Convert common Anki line break wrappers
    .replace(/<br\s*[\/]?>/gi, '\n')
    .replace(/<div>/gi, '\n')
    .replace(/<\/div>/gi, '')
    .replace(/<p\s*>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    // 3. Clean entities
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  // 4. Strip unsafe or unnecessary tags while PRESERVING safe rich formatting tags:
  // b, strong, i, em, u, s, strike, del, h1, h2, h3, h4, ul, ol, li, span, code, pre, sub, sup, mark
  text = text.replace(/<\/?(?:applet|base|basefont|body|button|embed|form|frame|frameset|head|html|iframe|input|link|meta|noframes|noscript|object|param|script|style|title)\b[^>]*>/gi, '');

  // 5. Strip dangerous inline event attributes like onclick, onload
  text = text.replace(/\son\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '');

  // 6. Clean excessive newlines
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}

export function detectCardType(content: string): CardType {
  if (/\{\{c\d+::.*?\}\}/.test(content)) {
    return 'cloze';
  }
  return 'basic';
}

export async function parseAnkiFile(file: File, targetDeckId?: string): Promise<ImportResult> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'apkg') {
    return await parseApkgFile(file, targetDeckId);
  } else if (extension === 'json') {
    return await parseJsonFile(file, targetDeckId);
  } else if (['tsv', 'txt', 'csv'].includes(extension || '')) {
    return await parseTextDelimitedFile(file, targetDeckId);
  } else {
    throw new Error(`Unsupported file type: .${extension}. Please upload an .apkg, .txt, .tsv, or .csv export.`);
  }
}

// Cache the initialized SQL instance to prevent re-instantiation errors and redundant downloads
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sqlJsInstance: any = null;

async function getSqlInstance() {
  if (sqlJsInstance) {
    return sqlJsInstance;
  }

  // Pre-fetch the WASM binary from local origin or high-speed, CORS-enabled CDNs.
  // Passing `wasmBinary` directly into initSqlJs ensures Emscripten instantiates the
  // WebAssembly module directly from memory, completely eliminating the error:
  // "both async and sync fetching of the wasm failed".
  const wasmSources = [
    '/sql-wasm.wasm',
    'https://cdn.jsdelivr.net/npm/sql.js@1.15.0/dist/sql-wasm.wasm',
    'https://unpkg.com/sql.js@1.15.0/dist/sql-wasm.wasm',
  ];

  let wasmBinary: ArrayBuffer | null = null;
  for (const src of wasmSources) {
    try {
      const res = await fetch(src);
      if (res.ok) {
        wasmBinary = await res.arrayBuffer();
        break;
      }
    } catch {
      // Try next source
    }
  }

  if (wasmBinary) {
    sqlJsInstance = await initSqlJs({ wasmBinary });
    return sqlJsInstance;
  }

  // Fallback: locateFile on jsdelivr
  sqlJsInstance = await initSqlJs({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.15.0/dist/${file}`,
  });
  return sqlJsInstance;
}

// Empty, or a long bare number such as an export ID (84886455135). Short numbers ("21", "1945") are real content.
function isIdLike(v: string): boolean {
  return !v.trim() || /^\d{6,}$/.test(v.trim());
}

// True when a field has readable text once images, audio tags and HTML are removed
// (media files are not imported, so an image-only field would show as a broken picture).
function hasText(v: string): boolean {
  return v.replace(/<img\b[^>]*>/gi, '').replace(/\[sound:[^\]]*\]/gi, '').replace(/<[^>]+>/g, '').trim().length > 0;
}

// Pick which field becomes the card's front. Trust the deck's own template when it names a field with text;
// otherwise use the first field with real text that is not an ID. Falls back to field 0, the old behaviour.
export function chooseFrontIndex(fields: string[], templateIdx: number | undefined): number {
  if (templateIdx !== undefined && templateIdx < fields.length && hasText(fields[templateIdx])) return templateIdx;
  if (templateIdx === undefined && fields.length > 0 && hasText(fields[0]) && !isIdLike(fields[0])) return 0;
  const firstReal = fields.findIndex((f) => hasText(f) && !isIdLike(f));
  return firstReal >= 0 ? firstReal : 0;
}

// The first field a front template actually displays. Skips conditionals ({{#X}} {{^X}} {{/X}}),
// type-in answer boxes ({{type:X}} names the ANSWER field), hints and special fields like {{Tags}}.
export function frontFieldFromTemplate(qfmt: string, fieldNames: string[]): number | undefined {
  for (const m of qfmt.matchAll(/\{\{([^}]+)\}\}/g)) {
    const inner = m[1].trim();
    if (/^[#^/!]/.test(inner)) continue;
    const parts = inner.split(':');
    const name = parts.pop()!.trim();
    const filters = parts.map((p) => p.trim().toLowerCase());
    if (filters.some((f) => f === 'type' || f === 'hint' || f.startsWith('type'))) continue;
    let idx = fieldNames.indexOf(name);
    if (idx < 0) idx = fieldNames.findIndex((n) => n.toLowerCase() === name.toLowerCase());
    if (idx >= 0) return idx;
  }
  return undefined;
}

// Read the first string field (protobuf field 1 = q_format) from a modern Anki template config blob.
function readProtoString1(buf: Uint8Array): string | undefined {
  let i = 0;
  const varint = () => {
    let result = 0, shift = 0, b = 0;
    do {
      if (i >= buf.length) throw new Error('truncated');
      b = buf[i++];
      result += (b & 0x7f) * 2 ** shift;
      shift += 7;
    } while (b & 0x80);
    return result;
  };
  while (i < buf.length) {
    const key = varint();
    const fieldNo = Math.floor(key / 8);
    const wireType = key & 7;
    if (wireType === 2) {
      const len = varint();
      if (fieldNo === 1) return new TextDecoder().decode(buf.subarray(i, i + len));
      i += len;
    } else if (wireType === 0) varint();
    else if (wireType === 1) i += 8;
    else if (wireType === 5) i += 4;
    else return undefined;
  }
  return undefined;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function readFrontFieldIndexes(db: any): Map<string, number> {
  const out = new Map<string, number>();

  // Older packages (collection.anki2 / .anki21): note types live as JSON in col.models.
  try {
    const rawModels = db.exec('SELECT models FROM col LIMIT 1')[0]?.values[0]?.[0];
    if (rawModels) {
      const models = JSON.parse(rawModels as string) as Record<string, { flds?: { name: string; ord: number }[]; tmpls?: { qfmt?: string; ord?: number }[] }>;
      for (const [mid, m] of Object.entries(models)) {
        const names = [...(m?.flds || [])].sort((a, b) => a.ord - b.ord).map((f) => f.name);
        const first = [...(m?.tmpls || [])].sort((a, b) => (a.ord ?? 0) - (b.ord ?? 0))[0];
        const idx = frontFieldFromTemplate(first?.qfmt || '', names);
        if (idx !== undefined) out.set(mid, idx);
      }
    }
  } catch {
    // No usable JSON models; try the modern tables below
  }

  // Newer packages (Anki 2.1.50+): separate `fields` and `templates` tables, template text in a protobuf blob.
  try {
    const fieldRows = db.exec('SELECT ntid, ord, name FROM fields ORDER BY ntid, ord')[0]?.values || [];
    const namesByType = new Map<string, string[]>();
    for (const [ntid, ord, name] of fieldRows) {
      const key = String(ntid);
      if (!namesByType.has(key)) namesByType.set(key, []);
      namesByType.get(key)![Number(ord)] = String(name);
    }
    const templateRows = db.exec('SELECT ntid, config FROM templates WHERE ord = 0')[0]?.values || [];
    for (const [ntid, config] of templateRows) {
      const key = String(ntid);
      if (out.has(key) || !(config instanceof Uint8Array)) continue;
      const qfmt = readProtoString1(config);
      const idx = qfmt ? frontFieldFromTemplate(qfmt, namesByType.get(key) || []) : undefined;
      if (idx !== undefined) out.set(key, idx);
    }
  } catch {
    // Not a modern collection
  }

  return out;
}

// 1. APKG Parser using JSZip, fzstd and sql.js
async function parseApkgFile(file: File, targetDeckId?: string): Promise<ImportResult> {
  const zip = new JSZip();
  const zipContent = await zip.loadAsync(file);

  // Modern Anki packages (Anki 2.1.50+ / V3) use `collection.anki21b` compressed with Zstandard (zstd).
  // Legacy Anki packages use `collection.anki21` or `collection.anki2` (raw SQLite).
  let dbBuffer: Uint8Array | null = null;
  const anki21bFile = zipContent.file('collection.anki21b');
  const anki21File = zipContent.file('collection.anki21');
  const anki2File = zipContent.file('collection.anki2');

  if (anki21bFile) {
    const compressed = await anki21bFile.async('uint8array');
    dbBuffer = fzstd.decompress(compressed);
  } else if (anki21File) {
    dbBuffer = await anki21File.async('uint8array');
  } else if (anki2File) {
    dbBuffer = await anki2File.async('uint8array');
  }

  if (!dbBuffer) {
    throw new Error('Invalid .apkg package: collection database not found in archive.');
  }

  // Initialize SQLite with local/cached WASM
  const SQL = await getSqlInstance();

  const db = new SQL.Database(dbBuffer);

  // 1. Get decks
  let deckMap: Record<string, string> = {};
  const importedDecks: Deck[] = [];

  const defaultDeckName = file.name.replace(/\.apkg$/i, '');
  const primaryDeckId = targetDeckId || `deck_${Date.now()}`;

  // Modern Anki schema: query dedicated `decks` table
  try {
    const decksTable = db.exec('SELECT id, name FROM decks WHERE id != 1');
    if (decksTable.length > 0 && decksTable[0].values.length > 0) {
      for (const row of decksTable[0].values) {
        const id = String(row[0]);
        const name = String(row[1] || '').trim();
        if (name) {
          deckMap[id] = name;
        }
      }
    }
  } catch {
    // Modern decks table absent, proceed to legacy query
  }

  // Legacy Anki schema: query `col.decks` JSON field
  if (Object.keys(deckMap).length === 0) {
    try {
      const colQuery = db.exec('SELECT decks FROM col LIMIT 1');
      if (colQuery.length > 0 && colQuery[0].values.length > 0) {
        const rawJson = colQuery[0].values[0][0];
        if (rawJson) {
          const decksJson = JSON.parse(rawJson as string);
          for (const [id, d] of Object.entries(decksJson as Record<string, { id: number; name: string }>)) {
            if (id !== '1' && d && d.name) {
              deckMap[id] = d.name;
            }
          }
        }
      }
    } catch {
      // Fallback
    }
  }

  // 2. Query notes and cards first to determine which decks actually have cards
  const notesQuery = db.exec('SELECT id, mid, flds, tags FROM notes');

  // Map note type id -> index of the field shown on the front of its first card template.
  // Many shared decks put an ID or sort field first, so fields[0] is not always the question.
  const frontFieldIndex = readFrontFieldIndexes(db);
  const cardsQuery = db.exec('SELECT id, nid, did, ivl, factor, reps, lapses, type, due FROM cards');

  const notesMap = new Map<number, { flds: string[]; tags: string[]; frontIdx: number }>();
  if (notesQuery.length > 0) {
    for (const row of notesQuery[0].values) {
      const nid = row[0] as number;
      const mid = String(row[1]);
      const fldsRaw = (row[2] as string) || '';
      const tagsRaw = (row[3] as string) || '';
      const fields = fldsRaw.split('\x1f').map(cleanAnkiHtml);
      const tags = tagsRaw.trim().split(/\s+/).filter(Boolean);
      notesMap.set(nid, { flds: fields, tags, frontIdx: chooseFrontIndex(fields, frontFieldIndex.get(mid)) });
    }
  }

  // Find distinct deck IDs that actually contain cards
  const didWithCards = new Set<string>();
  if (cardsQuery.length > 0) {
    for (const row of cardsQuery[0].values) {
      didWithCards.add(String(row[2]));
    }
  }

  if (targetDeckId) {
    importedDecks.push({
      id: targetDeckId,
      name: defaultDeckName,
      description: `Imported from ${file.name}`,
      icon: '🎀',
      color: '#ff4d88',
      settings: { ...DEFAULT_DECK_SETTINGS },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  } else if (didWithCards.size <= 1) {
    // Single deck or single subdeck with cards: create 1 clean deck named after the file
    const cleanFileName = defaultDeckName.charAt(0).toUpperCase() + defaultDeckName.slice(1);
    const singleDid = Array.from(didWithCards)[0];
    const ankiName = (singleDid && deckMap[singleDid]) ? deckMap[singleDid].replace(/\x1f/g, '::') : '';
    const chosenName = cleanFileName || (ankiName ? ankiName.split('::').pop() : 'Imported Deck') || 'Imported Deck';

    importedDecks.push({
      id: primaryDeckId,
      name: chosenName,
      description: `Imported from ${file.name}`,
      icon: '🎀',
      color: '#ff4d88',
      settings: { ...DEFAULT_DECK_SETTINGS },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  } else {
    // Multiple decks with cards: create ONLY the decks that actually have cards (exclude empty parent shells)
    for (const did of didWithCards) {
      const rawName = deckMap[did] || `Deck ${did}`;
      const cleanName = rawName.replace(/\x1f/g, '::');
      importedDecks.push({
        id: `deck_${did}_${Date.now()}`,
        name: cleanName,
        description: `Imported deck from ${file.name}`,
        icon: '🎀',
        color: '#ff4d88',
        settings: { ...DEFAULT_DECK_SETTINGS },
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  }

  const cards: Card[] = [];
  if (cardsQuery.length > 0) {
    for (const row of cardsQuery[0].values) {
      const cid = row[0] as number;
      const nid = row[1] as number;
      const did = String(row[2]);
      const ivl = (row[3] as number) || 0;
      const factor = (row[4] as number) || 2500;
      const reps = (row[5] as number) || 0;
      const lapses = (row[6] as number) || 0;
      const cType = row[7] as number;

      const note = notesMap.get(nid);
      if (!note || note.flds.length === 0) continue;

      const front = note.flds[note.frontIdx] || 'Untitled Card';
      const back = note.flds.filter((f, i) => i !== note.frontIdx && f.trim() && !(i < note.frontIdx && isIdLike(f))).join('\n\n') || '';

      const detectedType = detectCardType(front);
      const ease = factor > 0 ? factor / 1000 : 2.5;

      let cardDeckId = primaryDeckId;
      if (targetDeckId) {
        cardDeckId = targetDeckId;
      } else if (importedDecks.length === 1) {
        cardDeckId = importedDecks[0].id;
      } else {
        const matchedDeck = importedDecks.find(d => d.id.includes(`_${did}_`)) || importedDecks[0];
        cardDeckId = matchedDeck ? matchedDeck.id : primaryDeckId;
      }

      cards.push({
        id: `c_${cid}_${Date.now()}`,
        deckId: cardDeckId,
        type: detectedType,
        front,
        back,
        tags: note.tags.length > 0 ? note.tags : ['Anki-Import'],
        createdAt: Date.now(),
        due: Date.now(),
        interval: Math.max(0, ivl),
        easeFactor: Math.max(1.3, ease),
        repetitions: reps,
        lapses,
        state: cType === 0 ? 'new' : cType === 1 ? 'learning' : 'review',
        stepIndex: 0,
      });
    }
  }

  db.close();

  return {
    decks: importedDecks,
    cards,
    summary: {
      deckCount: importedDecks.length,
      cardCount: cards.length,
      fileName: file.name,
      fileType: 'apkg',
    },
  };
}

// 2. Text / TSV / CSV Parser
const HEADER_WORDS = new Set(['front', 'back', 'question', 'answer', 'term', 'definition', 'word', 'meaning', 'prompt', 'tags']);
async function parseTextDelimitedFile(file: File, targetDeckId?: string): Promise<ImportResult> {
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);

  const delimiter = file.name.endsWith('.csv') ? ',' : '\t';

  const defaultDeckName = file.name.replace(/\.(txt|tsv|csv)$/i, '');
  const deckId = targetDeckId || `deck_${Date.now()}`;

  const deck: Deck = {
    id: deckId,
    name: defaultDeckName,
    description: `Imported from text file ${file.name}`,
    icon: '📝',
    color: '#ff4d88',
    settings: { ...DEFAULT_DECK_SETTINGS },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const cards: Card[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('#')) continue; // Skip Anki header lines like #separator:tab

    const parts = line.split(delimiter);
    if (parts.length < 1) continue;

    const front = cleanAnkiHtml(parts[0]);
    const back = parts.length > 1 ? cleanAnkiHtml(parts[1]) : '';
    const tagPart = parts.length > 2 ? cleanAnkiHtml(parts[2]) : '';
    const tags = tagPart ? tagPart.split(/[, ]+/).filter(Boolean) : ['Anki-Import'];

    if (!front) continue;
    // A spreadsheet's header row ("Front,Back", "Question;Answer", "Term,Definition") is not a card.
    if (cards.length === 0 && HEADER_WORDS.has(front.toLowerCase()) && (!back || HEADER_WORDS.has(back.toLowerCase()))) continue;

    cards.push({
      id: `c_import_${i}_${Date.now()}`,
      deckId,
      type: detectCardType(front),
      front,
      back,
      tags,
      createdAt: Date.now(),
      due: Date.now(),
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      lapses: 0,
      state: 'new',
      stepIndex: 0,
    });
  }

  return {
    decks: [deck],
    cards,
    summary: {
      deckCount: 1,
      cardCount: cards.length,
      fileName: file.name,
      fileType: delimiter === '\t' ? 'tsv' : 'csv',
    },
  };
}

// 3. JSON Backup Parser
async function parseJsonFile(file: File, targetDeckId?: string): Promise<ImportResult> {
  const text = await file.text();
  const parsed = JSON.parse(text);

  const decks: Deck[] = parsed.decks || [];
  let cards: Card[] = parsed.cards || [];

  if (targetDeckId) {
    cards = cards.map(c => ({ ...c, deckId: targetDeckId }));
  }

  return {
    decks,
    cards,
    summary: {
      deckCount: decks.length,
      cardCount: cards.length,
      fileName: file.name,
      fileType: 'json',
    },
  };
}
