import prisma from "@/app/lib/prisma";
import { getSiteUrl } from "@/app/lib/site";
import { getTagSummaries, loadTagSummaries, displayTag, MIN_INDEXABLE_POSTS, isIndexableTagSummary } from "@/app/lib/tags";
import PostList from "@/app/ui/post-list";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 3600;

export async function generateStaticParams() {
  const summaries = await loadTagSummaries();
  return summaries
    .filter((summary) => isIndexableTagSummary(summary))
    .map((summary) => ({ tag: summary.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const summary = (await getTagSummaries()).find((entry) => entry.slug === tag);

  if (!summary) {
    return { title: "Topic not found" };
  }

  const title = `Posts about ${displayTag(summary.tag)}`;
  const description = `Articles about ${displayTag(summary.tag)} on David Dew Mallick's engineering blog: Laravel, PHP, Next.js, databases, and the systems around them.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/blog/tag/${summary.slug}`,
    },
    ...(summary.count < MIN_INDEXABLE_POSTS
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function BlogTagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const summaries = await getTagSummaries();
  const summary = summaries.find((entry) => entry.slug === tag);

  if (!summary) {
    notFound();
  }

  const posts = await prisma.post.findMany({
    where: {
      published: true,
      tags: { hasSome: summary.variants },
    },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { date: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      date: true,
      publishedAt: true,
      readTime: true,
      tags: true,
      thumbnail: true,
    },
  });

  const relatedTopics = summaries
    .filter((entry) => entry.slug !== summary.slug && isIndexableTagSummary(entry))
    .slice(0, 5);

  const linkedTagSlugs = new Set(relatedTopics.map((entry) => entry.slug));

  const siteUrl = getSiteUrl();
  const tagUrl = `${siteUrl}/blog/tag/${summary.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${tagUrl}#collection`,
        url: tagUrl,
        name: `Posts about ${summary.tag}`,
        description: `Articles about ${summary.tag} on David Dew Mallick's engineering blog.`,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${tagUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${siteUrl}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: summary.tag,
            item: tagUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="wrap pb-24 pt-6 md:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Link href="/blog" className="link inline-flex min-h-11 items-center text-base">
        All posts
      </Link>

      <header className="mt-6">
        <h1
          className="display text-[clamp(3rem,7vw,5rem)]"
          title={summary.tag}
        >
          {displayTag(summary.tag)}
        </h1>
        <p className="mt-4 text-xl text-ink-muted">
          {summary.count} {summary.count === 1 ? "post" : "posts"} on this topic
        </p>
      </header>

      <div className="mt-14">
        {posts.length === 0 ? (
          <p className="text-ink-muted">No posts on this topic yet.</p>
        ) : (
          <PostList posts={posts} linkedTagSlugs={linkedTagSlugs} />
        )}
      </div>

      {relatedTopics.length > 0 && (
        <nav aria-label="Related topics" className="mt-16">
          <h2 className="title text-xl">Related topics</h2>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {relatedTopics.map((entry) => (
              <li key={entry.slug}>
                <Link
                  href={`/blog/tag/${entry.slug}`}
                  className="link inline-flex min-h-11 items-center"
                  title={entry.tag}
                >
                  {displayTag(entry.tag)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
