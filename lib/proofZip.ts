type Entry = { method: number; offset: number; compressed: number; size: number };

const compressionLimit = 20 * 1024 * 1024;
const invalid = () => Error('Le fichier bureautique ne peut pas être lu.');

export function openProofZip(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder();
  const valid = (offset: number, length: number) => offset >= 0 && offset + length <= bytes.length;
  let end = bytes.length - 22;
  const earliest = Math.max(0, end - 65535);
  while (end >= earliest && (view.getUint32(end, true) !== 0x06054b50
    || end + 22 + view.getUint16(end + 20, true) !== bytes.length)) end--;
  if (end < earliest || view.getUint16(end + 4, true) || view.getUint16(end + 6, true)) throw invalid();
  const count = view.getUint16(end + 10, true);
  let cursor = view.getUint32(end + 16, true);
  const stop = cursor + view.getUint32(end + 12, true);
  if (!valid(cursor, stop - cursor) || stop > end || count > 4096) throw invalid();

  const entries = new Map<string, Entry>();
  for (let index = 0; index < count; index++) {
    if (cursor + 46 > stop || view.getUint32(cursor, true) !== 0x02014b50) throw invalid();
    const flags = view.getUint16(cursor + 8, true);
    const method = view.getUint16(cursor + 10, true);
    const compressed = view.getUint32(cursor + 20, true);
    const size = view.getUint32(cursor + 24, true);
    const names = view.getUint16(cursor + 28, true);
    const extras = view.getUint16(cursor + 30, true);
    const comment = view.getUint16(cursor + 32, true);
    const local = view.getUint32(cursor + 42, true);
    const nameOffset = cursor + 46;
    cursor = nameOffset + names + extras + comment;
    if (cursor > stop || !valid(local, 30) || view.getUint32(local, true) !== 0x04034b50) throw invalid();
    const offset = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    if (!(flags & 1) && valid(offset, compressed) && offset + compressed <= stop) {
      entries.set(decoder.decode(bytes.subarray(nameOffset, nameOffset + names)), { method, offset, compressed, size });
    }
  }

  return {
    has: (name: string) => entries.has(name),
    async read(name: string, limit = compressionLimit): Promise<Uint8Array> {
      const entry = entries.get(name);
      if (!entry || entry.size > limit) throw invalid();
      const packed = buffer.slice(entry.offset, entry.offset + entry.compressed);
      if (entry.method === 0 && packed.byteLength === entry.size) return new Uint8Array(packed);
      if (entry.method !== 8) throw invalid();
      const output = new Uint8Array(entry.size);
      const reader = new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      let length = 0;
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          if (length + value.length > output.length) {
            await reader.cancel();
            throw invalid();
          }
          output.set(value, length);
          length += value.length;
        }
      } finally { reader.releaseLock(); }
      if (length !== output.length) throw invalid();
      return output;
    },
  };
}

export type ProofZip = ReturnType<typeof openProofZip>;
