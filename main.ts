// Boost X entry checker for 26/12/2026: validates the post list in POSTS.json
// and writes a small count summary only to the caller-provided output folder.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

let raw: string;
try {
  raw = readFileSync(postsPath, "utf8");
} catch {
  console.error(`Cannot read POSTS.json beside main.ts (${postsPath})`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(raw);
} catch {
  console.error("POSTS.json is not valid JSON");
  process.exit(1);
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  console.error("POSTS.json must be an object with a posts array");
  process.exit(1);
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  console.error("POSTS.json must contain a posts array");
  process.exit(1);
}
if (posts.length < 1 || posts.length > 4) {
  console.error(`Expected 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}

const pattern = /^https:\/\/x\.com\/mycoin68\/status\/\d+$/;
const seen = new Set<string>();
for (const item of posts) {
  if (typeof item !== "string" || !pattern.test(item)) {
    console.error(`Invalid post URL: ${String(item)}`);
    process.exit(1);
  }
  if (seen.has(item)) {
    console.error(`Duplicate post URL: ${item}`);
    process.exit(1);
  }
  seen.add(item);
}

const outDirInput = process.env.MAKEFUN_OUTPUT_DIR || process.argv[2];
if (!outDirInput) {
  console.error(
    "Set MAKEFUN_OUTPUT_DIR or pass an output directory as the first argument",
  );
  process.exit(1);
}

const outDir = resolve(outDirInput);
if (outDir === resolve(here)) {
  console.error("Output directory must not be the entry directory");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const summary = { count: posts.length, posts };
writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
console.log(posts.length);
