// Makes web-sized webp copies of src/img/*.jpg into src/img/web/. Run: node scripts/optimize-images.mjs
import sharp from "sharp";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const dir = fileURLToPath(new URL("../src/img/", import.meta.url));
const out = join(dir, "web");
for (const f of readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
  const name = f.replace(/\.[^.]+$/, "");
  await sharp(join(dir, f)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(out, `${name}.webp`));
  console.log("ok", name);
}
