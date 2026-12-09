import { inflateRawSync } from "zlib";

// A .docx file is a zip. Read the entries we need straight from the zip's central directory.
function readZipEntries(buf: Buffer, wanted: string[]): Map<string, string> {
  const out = new Map<string, string>();
  // End of central directory record: last 22 bytes, plus up to 64 KB of comment.
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Not a zip file");

  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Broken zip directory");
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (!wanted.includes(name)) continue;

    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    if (method === 0) out.set(name, data.toString("utf8"));
    else if (method === 8) out.set(name, inflateRawSync(data).toString("utf8"));
  }
  return out;
}

const decode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/** Text and web links from a .docx file, in the same shape the PDF reader gives the model. */
export function extractTextAndLinksFromDocx(buf: Buffer): string {
  const files = readZipEntries(buf, ["word/document.xml", "word/_rels/document.xml.rels"]);
  const xml = files.get("word/document.xml");
  if (!xml) throw new Error("No document.xml in this file");

  // Only text runs and layout markers count; whitespace between tags is formatting, not content.
  let text = "";
  for (const [tag, run] of xml.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>|<\/w:p>/g)) {
    text += run !== undefined ? decode(run) : tag === "<w:tab/>" ? "\t" : "\n";
  }
  text = text.replace(/\n{3,}/g, "\n\n").trim();

  const links = new Set<string>();
  for (const m of (files.get("word/_rels/document.xml.rels") ?? "").matchAll(/<Relationship\b[^>]*>/g)) {
    const target = m[0].match(/Target="([^"]+)"/)?.[1];
    if (m[0].includes('TargetMode="External"') && target && /^(https?:|mailto:)/.test(target)) links.add(decode(target));
  }

  if (links.size === 0) return text;
  return `${text}\n\n--- DETECTED HYPERLINKS IN DOCUMENT ---\n${[...links].map((l) => `- ${l}`).join("\n")}\n\nNote: Associate the URLs above with the correct sections (like LinkedIn, GitHub, or individual Project URLs) based on context in the text.`;
}
