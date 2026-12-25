// Boost X entry for period boost-x-daily-20261225-2000.
// Reads POSTS.json next to this file, validates the post URLs,
// and writes a small summary JSON to the output directory given
// by MAKEFUN_OUTPUT_DIR or the first CLI argument. It never writes
// into the repo / entry directory itself.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const outputDirArg = process.argv[2];
const outputDirEnv = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir = outputDirArg || outputDirEnv;

if (!outputDir) {
  console.error(
    "Error: no output directory. Set MAKEFUN_OUTPUT_DIR or pass a directory as the first argument."
  );
  process.exit(1);
}

const resolvedOutput = resolve(outputDir);
if (resolvedOutput === here || resolvedOutput.startsWith(here + "/")) {
  console.error(
    "Error: output directory must be outside the repo/entry directory."
  );
  process.exit(1);
}

const raw = readFileSync(join(here, "POSTS.json"), "utf8");
let data: unknown;
try {
  data = JSON.parse(raw);
} catch {
  console.error("Error: POSTS.json is not valid JSON.");
  process.exit(1);
}

if (typeof data !== "object" || data === null || !("posts" in data)) {
  console.error("Error: POSTS.json must be an object with a `posts` array.");
  process.exit(1);
}

const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("Error: `posts` must be an array of 1 to 4 URLs.");
  process.exit(1);
}

const pattern = /^https:\/\/x\.com\/mycoin68\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    console.error(`Error: invalid post URL: ${String(post)}`);
    process.exit(1);
  }
}

if (new Set(posts).size !== posts.length) {
  console.error("Error: post URLs must be unique.");
  process.exit(1);
}

const summary = { count: posts.length, posts };
mkdirSync(resolvedOutput, { recursive: true });
writeFileSync(
  join(resolvedOutput, "summary.json"),
  JSON.stringify(summary, null, 2) + "\n",
  "utf8"
);

console.log(posts.length);
