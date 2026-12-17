// Deny Everything: The Cat on the Keyboard
// One caption-free image: a haloed orange cat raises one paw in denial
// while the other paw sits on the keys, its tail presses ENTER, and the
// screen behind it glows with gibberish already marked SENT.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outputDir = "/output";
const destination = join(outputDir, "entry.png");
const MAX_BYTES = 1024 * 1024;

if (!existsSync(source)) {
  throw new Error("entry.png is missing beside main.ts");
}
const size = statSync(source).size;
if (size === 0 || size > MAX_BYTES) {
  throw new Error(`entry.png is ${size} bytes, outside the 1 MiB gate`);
}
const header = readFileSync(source).subarray(0, 8);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!pngMagic.every((byte, i) => header[i] === byte)) {
  throw new Error("entry.png does not start with the PNG signature");
}
mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);
console.log(`wrote ${destination} (${size} bytes)`);
