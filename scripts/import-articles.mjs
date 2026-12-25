// Imports content/articles into the Post table.
//
//   node scripts/import-articles.mjs            dry run, writes nothing
//   node scripts/import-articles.mjs --draft    create missing posts as drafts
//   node scripts/import-articles.mjs --publish  create missing posts as published
//
// Existing slugs are always skipped, so a second run never overwrites edits
// made in the admin.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const modes = ["--draft", "--publish"].filter((flag) => process.argv.includes(flag));
if (modes.length > 1) {
  console.error("Use either --draft or --publish, not both.");
  process.exit(1);
}
const mode = modes[0];
const published = mode === "--publish";

const root = join(import.meta.dirname, "..");
const directory = join(root, "content", "articles");
const articles = JSON.parse(await readFile(join(directory, "index.json"), "utf8"));

// Read and check everything first so a missing file cannot leave a partial import.
const posts = [];
for (const article of articles) {
  if (!existsSync(join(root, "public", article.cover))) {
    throw new Error(`Cover is missing: public${article.cover}`);
  }
  posts.push({
    slug: article.slug,
    title: article.title,
    description: article.description,
    content: await readFile(join(directory, `${article.slug}.html`), "utf8"),
    readTime: article.readTime,
    tags: article.tags,
    keywords: article.keywords,
    topic: article.title,
    thumbnail: article.cover,
    source: "ai",
  });
}

const prisma = new PrismaClient();
try {
  const existing = new Set(
    (
      await prisma.post.findMany({
        where: { slug: { in: posts.map((post) => post.slug) } },
        select: { slug: true },
      })
    ).map((post) => post.slug),
  );
  const missing = posts.filter((post) => !existing.has(post.slug));

  for (const slug of existing) console.log(`skip    ${slug} (already exists)`);
  for (const post of missing) console.log(`${mode ? "create " : "would create"} ${post.slug}`);

  if (mode && missing.length > 0) {
    const now = Date.now();
    const { count } = await prisma.post.createMany({
      // One minute apart: the blog sorts by publishedAt, and equal timestamps
      // give an unstable order that breaks pagination and hydration.
      data: missing.map((post, index) => {
        const date = new Date(now - index * 60_000);
        return {
          ...post,
          published,
          date,
          generatedAt: date,
          publishedAt: published ? date : null,
        };
      }),
      skipDuplicates: true,
    });
    console.log(`\nCreated ${count} ${published ? "published posts" : "drafts"}.`);
  } else if (!mode) {
    console.log("\nDry run. Pass --draft or --publish to write.");
  }
} finally {
  await prisma.$disconnect();
}
