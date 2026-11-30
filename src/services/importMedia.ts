import { ImportResult, collectMediaRefs, rewriteMediaRefs } from './ankiImporter';

// Must match MEDIA_TYPES / limits in src/worker.ts.
const ALLOWED_EXTS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'mp3', 'm4a', 'aac', 'ogg', 'oga', 'opus', 'wav', 'flac', 'webm']);
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_BATCH_BYTES = 20 * 1024 * 1024;
const MAX_BATCH_FILES = 40;
const PARALLEL_BATCHES = 3;

export interface MediaUploadOutcome {
  result: ImportResult;
  uploaded: number;
  skipped: number;
  quotaReached: boolean;
}

const extOf = (name: string) => (name.split('?')[0].split('.').pop() || '').toLowerCase();

type Pending = { deckId: string; name: string; ext: string; bytes: Uint8Array };

function frame(deckId: string, files: Pending[]): ArrayBuffer {
  const header = new TextEncoder().encode(JSON.stringify({
    deckId,
    files: files.map((f) => ({ name: f.name, ext: f.ext, size: f.bytes.byteLength })),
  }));
  const total = 4 + header.byteLength + files.reduce((n, f) => n + f.bytes.byteLength, 0);
  const out = new Uint8Array(total);
  new DataView(out.buffer).setUint32(0, header.byteLength, true);
  out.set(header, 4);
  let at = 4 + header.byteLength;
  for (const f of files) { out.set(f.bytes, at); at += f.bytes.byteLength; }
  return out.buffer;
}

/**
 * Upload the images/audio an .apkg import uses and point the cards at them.
 * Without a sign-in token (guest mode) nothing is uploaded and the references are removed instead,
 * so cards never show broken pictures or raw "[sound:…]" text.
 */
export async function attachImportMedia(
  result: ImportResult,
  options: { token: string | null; targetDeckId?: string; onProgress?: (done: number, total: number) => void },
): Promise<MediaUploadOutcome> {
  if (result.summary.fileType !== 'apkg') return { result, uploaded: 0, skipped: 0, quotaReached: false };

  const files = result.media?.files ?? new Map<string, () => Promise<Uint8Array>>();
  const deckOf = (deckId: string) => options.targetDeckId ?? deckId;

  // Which names each destination deck needs (a file is stored once per deck so deleting a deck can delete its files).
  const needed = new Map<string, Set<string>>();
  let referencedCount = 0;
  for (const c of result.cards) {
    const refs = [...collectMediaRefs(c.front), ...collectMediaRefs(c.back)];
    if (refs.length === 0) continue;
    const set = needed.get(deckOf(c.deckId)) ?? new Set<string>();
    refs.forEach((r) => set.add(r));
    needed.set(deckOf(c.deckId), set);
  }
  needed.forEach((s) => { referencedCount += s.size; });

  const urls = new Map<string, Map<string, string>>(); // deckId -> name -> url
  let uploaded = 0;
  let quotaReached = false;

  if (options.token && files.size > 0) {
    const jobs: { deckId: string; name: string }[] = [];
    needed.forEach((names, deckId) => names.forEach((name) => {
      if (files.has(name) && ALLOWED_EXTS.has(extOf(name))) jobs.push({ deckId, name });
    }));
    let done = 0;
    options.onProgress?.(0, jobs.length);

    const send = async (deckId: string, batch: Pending[]) => {
      const body = frame(deckId, batch);
      let res: Response | null = null;
      for (let attempt = 0; attempt < 2 && !res?.ok; attempt++) {
        try {
          res = await fetch('/api/media', {
            method: 'POST',
            headers: { Authorization: `Bearer ${options.token}`, 'Content-Type': 'application/octet-stream' },
            body,
          });
        } catch {
          res = null;
        }
      }
      if (res?.ok) {
        const data = await res.json() as { results: ({ url: string } | { error: string })[] };
        data.results.forEach((r, i) => {
          if ('url' in r) {
            if (!urls.has(deckId)) urls.set(deckId, new Map());
            urls.get(deckId)!.set(batch[i].name, r.url);
            uploaded++;
          } else if (r.error === 'quota') {
            quotaReached = true;
          }
        });
      }
      done += batch.length;
      options.onProgress?.(done, jobs.length);
    };

    // Read files one by one (keeps memory low), cut them into batches per deck, keep a few batches in flight.
    const inFlight = new Set<Promise<void>>();
    const queue = async (deckId: string, batch: Pending[]) => {
      const p = send(deckId, batch).finally(() => inFlight.delete(p));
      inFlight.add(p);
      if (inFlight.size >= PARALLEL_BATCHES) await Promise.race(inFlight);
    };
    let batch: Pending[] = [];
    let batchBytes = 0;
    let batchDeck = '';
    for (const job of jobs) {
      if (quotaReached) break;
      if (batch.length > 0 && (job.deckId !== batchDeck || batch.length >= MAX_BATCH_FILES)) {
        await queue(batchDeck, batch);
        batch = []; batchBytes = 0;
      }
      let bytes: Uint8Array;
      try { bytes = await files.get(job.name)!(); } catch { done++; continue; }
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_FILE_BYTES) { done++; options.onProgress?.(done, jobs.length); continue; }
      if (batch.length > 0 && batchBytes + bytes.byteLength > MAX_BATCH_BYTES) {
        await queue(batchDeck, batch);
        batch = []; batchBytes = 0;
      }
      batchDeck = job.deckId;
      batch.push({ deckId: job.deckId, name: job.name, ext: extOf(job.name), bytes });
      batchBytes += bytes.byteLength;
    }
    if (batch.length > 0 && !quotaReached) await queue(batchDeck, batch);
    await Promise.all(inFlight);
  }

  const empty = new Map<string, string>();
  const cards = result.cards.map((c) => {
    const map = urls.get(deckOf(c.deckId)) ?? empty;
    const front = rewriteMediaRefs(c.front, map);
    const back = rewriteMediaRefs(c.back, map);
    return front === c.front && back === c.back ? c : { ...c, front: front || 'Untitled Card', back };
  });

  return {
    result: { ...result, cards, media: undefined },
    uploaded,
    skipped: Math.max(0, referencedCount - uploaded),
    quotaReached,
  };
}

/** How many distinct media files the cards in this import use (for the "Found …" summary). */
export function countImportMedia(result: ImportResult): number {
  return result.media?.files.size ?? 0;
}
