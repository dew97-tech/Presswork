// Publishes the drafts listed in content/articles/release.json.
//
//   node scripts/release-articles.mjs            dry run, writes nothing
//   node scripts/release-articles.mjs --publish  publish the listed drafts
//
// Only the published state and dates change, so edits made in the admin are
// kept. Posts that are already published are left alone.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const write = process.argv.includes("--publish");
const file = join(import.meta.dirname, "..", "content", "articles", "release.json");
const slugs = JSON.parse(await readFile(file, "utf8"));

const prisma = new PrismaClient();
try {
  const posts = await prisma.post.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, published: true, thumbnail: true, tags: true },
  });
  const bySlug = new Map(posts.map((post) => [post.slug, post]));
  const now = Date.now();
  let released = 0;

  for (const [index, slug] of slugs.entries()) {
    const post = bySlug.get(slug);
    if (!post || post.published) {
      console.log(`skip    ${slug} (${post ? "already published" : "not found"})`);
      continue;
    }
    if (!post.thumbnail || post.tags.length === 0) {
      console.log(`skip    ${slug} (needs a cover and tags)`);
      continue;
    }
    if (write) {
      // One minute apart, because the blog sorts by publishedAt.
      const date = new Date(now - index * 60_000);
      const { count } = await prisma.post.updateMany({
        where: { slug, published: false },
        data: { published: true, publishedAt: date, date },
      });
      released += count;
    }
    console.log(`${write ? "publish" : "would publish"} ${slug}`);
  }
  console.log(write ? `\nPublished ${released} posts.` : "\nDry run. Pass --publish to write.");
} finally {
  await prisma.$disconnect();
}
