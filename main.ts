// Hamster vs. Croissant: The Wordless Rescue
// One wordless picture: a tiny hamster hauling a giant croissant.
// The image was made for this entry and ships in assets/entry.png;
// this program copies it to the output directory as entry.png.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
// Resolve the shipped picture whether the runner starts in the repo
// root or somewhere else, then hold it to the gate before copying:
// a whole PNG, 1024 by 1024, at most 1 MiB.
const candidates = [
  join(here, "assets", "entry.png"),
  join(process.cwd(), "assets", "entry.png"),
];
const source = candidates.find((path) => existsSync(path));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

if (!source) {
  throw new Error("assets/entry.png is missing from the repository");
}
const bytes = readFileSync(source);
const isPng =
  bytes.length > 24 &&
  bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
const width = isPng ? bytes.readUInt32BE(16) : 0;
const height = isPng ? bytes.readUInt32BE(20) : 0;
if (!isPng || width !== 1024 || height !== 1024 || statSync(source).size > 1048576) {
  throw new Error(
    "entry.png fails the gate: png=" + isPng + " " + width + "x" + height +
      " bytes=" + statSync(source).size,
  );
}
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "entry.png"));
console.log("wrote entry.png to " + outDir);
