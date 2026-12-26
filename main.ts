// Boost X entry validator for @mycoin68 posts
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const __filename: string = fileURLToPath(import.meta.url);
const __dirname: string = path.dirname(__filename);

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

try {
  const postsPath: string = path.join(__dirname, "POSTS.json");
  const raw: string = fs.readFileSync(postsPath, "utf8");
  const data: unknown = JSON.parse(raw);

  if (typeof data !== "object" || data === null || !("posts" in data)) {
    fail("POSTS.json must contain a posts array");
  }

  const posts: unknown = (data as { posts: unknown }).posts;

  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    fail("posts must be an array of 1 to 4 URLs");
  }

  const pattern: RegExp = /^https:\/\/x\.com\/mycoin68\/status\/\d+$/;
  for (const post of posts) {
    if (typeof post !== "string" || !pattern.test(post)) {
      fail(`Invalid post URL: ${String(post)}`);
    }
  }

  const validPosts: string[] = posts as string[];
  const outputDir: string =
    process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? process.cwd();

  fs.mkdirSync(outputDir, { recursive: true });
  const outputPath: string = path.join(outputDir, "posts.json");
  const output: { posts: string[]; count: number } = {
    posts: validPosts,
    count: validPosts.length,
  };
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(validPosts.length);
  process.exit(0);
} catch (error: unknown) {
  const message: string =
    error instanceof Error ? error.message : String(error);
  fail(message);
}
