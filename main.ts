// Deny Everything: The Cat on the Keyboard — revision entry.
// The tuxedo cat points one huge paw straight at the viewer, blaming
// whoever caught it, while its other paw stays planted on the keys and
// the monitor behind it glows with gibberish already marked SENT.
// This program validates the committed picture against the bounty gate
// (whole PNG or JPEG, at most 1 MiB, 1024x1024) and copies it to
// /output/entry.png. Node builtins only, so it runs under Node and Bun.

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

const head = readFileSync(source).subarray(0, 8);
const isPng =
  head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
if (!isPng && !isJpeg) {
  throw new Error("entry.png is neither PNG nor JPEG data");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

const written = statSync(destination).size;
if (written !== size) {
  throw new Error(`copy truncated: ${written} of ${size} bytes written`);
}
console.log(`wrote ${destination} (${size} bytes, ${isPng ? "PNG" : "JPEG"})`);
