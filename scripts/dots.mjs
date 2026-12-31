/**
 * Runs before every build. Shrinks each picture to a small grid of colors, so the
 * page can build that picture out of dots. Nothing to edit: add a picture to
 * /public/projects and it's picked up.
 */
import { readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const COLS = 68;
const files = [
  ...(await readdir("public/projects")).filter((f) => /\.(webp|png|jpe?g)$/i.test(f)).map((f) => `projects/${f}`),
  ...(await readdir("public")).filter((f) => /\.(webp|png|jpe?g)$/i.test(f) && f !== "social.png"),
];
const out = {};
for (const f of files) {
  const img = sharp(`public/${f}`);
  const { width, height } = await img.metadata();
  const rows = Math.round((COLS * height) / width);
  const px = await img.resize(COLS, rows, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const small = Buffer.alloc(COLS * rows * 2);
  for (let i = 0; i < COLS * rows; i++)
    small.writeUInt16LE(((px[i * 3] >> 3) << 11) | ((px[i * 3 + 1] >> 2) << 5) | (px[i * 3 + 2] >> 3), i * 2);
  out[f] = { cols: COLS, rows, px: small.toString("base64") };
}
await writeFile("content/dots.json", JSON.stringify(out));
console.log(`Prepared dots for ${files.length} pictures`);
