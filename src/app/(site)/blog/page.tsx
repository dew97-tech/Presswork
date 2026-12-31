import prisma from "@/app/lib/prisma";
import { getSiteUrl } from "@/app/lib/site";
import { isIndexableTagSummary, loadTagSummaries } from "@/app/lib/tags";
import BlogPagination from "@/app/ui/blog-pagination";
import BlogSearch from "@/app/ui/blog-search";
import PostList from "@/app/ui/post-list";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

function parsePage(value: string | undefined): number {
  return Math.max(1, Math.floor(Number(value)) || 1);
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
  }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const query = params?.query?.trim() ?? "";
  const page = parsePage(params?.page);

  const title = query
    ? `Search: ${query}`
    : page > 1
      ? `Blog, page ${page}`
      : "Blog";

  const canonical = query
    ? "/blog"
    : page > 1
      ? `/blog?page=${page}`
      : "/blog";

  return {
    title,
    description:
      "Notes on building web applications: Next.js, Laravel, databases, and the automation around them.",
    alternates: {
      canonical,
    },
    ...(query ? { robots: { index: false, follow: true } } : {}),
  };
}

const POSTS_PER_PAGE = 6;

export default async function BlogPage({
  searchParams,
}: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const query = params?.query || "";
  const currentPage = parsePage(params?.page);

  const tagSummaries = await loadTagSummaries();
  const indexableTagSlugs = new Set(
    tagSummaries
      .filter((summary) => isIndexableTagSummary(summary))
      .map((summary) => summary.slug),
  );
  const matchedTags = query
    ? tagSummaries
        .flatMap((summary) => summary.variants)
        .filter((tag) => tag.toLowerCase().includes(query.toLowerCase()))
    : [];

  const where = {
    published: true,
    ...(query && {
      OR: [
        { title: { contains: query, mode: "insensitive" as const } },
        { description: { contains: query, mode: "insensitive" as const } },
        ...(matchedTags.length > 0
          ? [{ tags: { hasSome: matchedTags } }]
          : []),
      ],
    }),
  };

  const totalPosts = await prisma.post.count({ where });
  const totalPages = Math.ceil(totalPosts / POSTS_PER_PAGE);

  // An empty page that answers 200 is a soft 404 to Google.
  if (currentPage > Math.max(1, totalPages)) {
    notFound();
  }

  const posts = await prisma.post.findMany({
    where,
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { date: "desc" }],
    skip: (currentPage - 1) * POSTS_PER_PAGE,
    take: POSTS_PER_PAGE,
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

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/blog#collection`,
        url: `${siteUrl}/blog`,
        name: "Blog",
        description:
          "Notes on building web applications: Next.js, Laravel, databases, and the automation around them.",
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${siteUrl}/blog#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${siteUrl}/blog`,
          },
        ],
      },
    ],
  };

  return (
    <div className="wrap pb-24 pt-10 md:pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="grid items-end gap-x-10 gap-y-8 md:grid-cols-12">
        <header className="md:col-span-7">
          <h1 className="display text-[clamp(3.5rem,8vw,6rem)]">Blog</h1>
          <p className="mt-5 max-w-[46ch] text-xl leading-snug text-ink-muted">
            Notes on building web applications: Next.js, Laravel, databases, and
            the automation around them.
          </p>
        </header>

        <div className="md:col-span-5">
          <Suspense fallback={<div className="h-11 rounded bg-soft" />}>
            <BlogSearch />
          </Suspense>
        </div>
      </div>

      <div className="mt-14 md:mt-20">
        {posts.length === 0 ? (
          <div>
            <p className="title text-2xl">
              {query ? `No posts match "${query}"` : "No posts yet"}
            </p>
            {query ? (
              <Link href="/blog" className="btn mt-5">
                Clear search
              </Link>
            ) : (
              <p className="mt-2 text-ink-muted">New posts will appear here.</p>
            )}
          </div>
        ) : (
          <PostList posts={posts} linkedTagSlugs={indexableTagSlugs} />
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-16">
          <Suspense fallback={<div className="h-11 w-56 rounded bg-soft" />}>
            <BlogPagination totalPages={totalPages} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
