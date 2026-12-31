import { extractFaq } from "@/app/lib/faq";
import { sanitizeArticleHtml } from "@/app/lib/article-content";
import prisma from "@/app/lib/prisma";
import { publishedDate } from "@/app/lib/post-dates";
import { getSiteUrl } from "@/app/lib/site";
import { withHeadingAnchors } from "@/app/lib/toc";
import { slugify } from "@/app/lib/slug";
import { getIndexableTagSlugs } from "@/app/lib/tags";
import ArticleToc from "@/app/ui/article-toc";
import ShareActions from "@/app/ui/share-actions";
import { formatPostDate, TagLink } from "@/app/ui/post-list";
import { resumeData } from "@/data/resume";
import { Metadata } from "next";
import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

export const revalidate = 86400;

const MORE_POSTS = 4;

const getPostBySlug = cache(async (slug: string) => {
  return prisma.post.findUnique({
    where: { slug },
  });
});

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: { slug: true },
  });

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post || !post.published) {
    return {
      title: "Post not found",
    };
  }

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/blog/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      url: `/blog/${slug}`,
      siteName: "David Dew Mallick",
      locale: "en_US",
      publishedTime: publishedDate(post).toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: ["David Dew Mallick"],
      images: post.thumbnail
        ? [{ url: post.thumbnail }]
        : [{ url: "/og.png", width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: post.thumbnail ? [post.thumbnail] : ["/og.png"],
    },
  };
}

function cleanArticleContent(rawHtml: string): string {
  if (!rawHtml) return "";
  return sanitizeArticleHtml(rawHtml);
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post || !post.published) {
    notFound();
  }

  const relatedCandidates = await prisma.post.findMany({
    where: {
      published: true,
      slug: { not: slug },
    },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      date: true,
      publishedAt: true,
      readTime: true,
      tags: true,
    },
  });

  // Every post is a candidate, and ties go to the nearest in time. Preferring
  // the newest gave them all the links and left older posts with none.
  const postTime = publishedDate(post).getTime();
  const timeGap = (candidate: (typeof relatedCandidates)[number]) =>
    Math.abs(publishedDate(candidate).getTime() - postTime);

  const morePosts = relatedCandidates
    .map((candidate) => ({
      candidate,
      shared: candidate.tags.filter((tag) => post.tags.includes(tag)).length,
    }))
    .sort(
      (a, b) =>
        b.shared - a.shared || timeGap(a.candidate) - timeGap(b.candidate),
    )
    .slice(0, MORE_POSTS)
    .map((entry) => entry.candidate);

  const siteUrl = getSiteUrl();
  const { personal } = resumeData;
  const articleUrl = `${siteUrl}/blog/${slug}`;
  const indexableTagSlugs = await getIndexableTagSlugs();
  const published = publishedDate(post);
  const updatedAt = post.updatedAt;
  const showUpdated = updatedAt.getTime() - published.getTime() > 86_400_000;

  const { content: articleHtml, headings } = withHeadingAnchors(
    cleanArticleContent(post.content),
  );
  const faqs = extractFaq(articleHtml);
  const showToc = headings.length >= 3;
  // Code and tables can scroll sideways, so keyboards need to reach them.
  const readableHtml = articleHtml
    .replace(/<pre(?=[\s>])/g, '<pre tabindex="0"')
    .replace(/<div class="table-wrapper"/g, '<div tabindex="0" class="table-wrapper"');

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${articleUrl}#article`,
        headline: post.title,
        description: post.description,
        url: articleUrl,
        mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
        image: post.thumbnail ? [post.thumbnail] : [`${siteUrl}/og.png`],
        datePublished: published.toISOString(),
        dateModified: updatedAt.toISOString(),
        author: {
          "@type": "Person",
          name: personal.name,
          url: siteUrl,
          sameAs: [personal.github, personal.linkedin],
        },
        publisher: {
          "@type": "Organization",
          name: personal.name,
          url: siteUrl,
          logo: {
            "@type": "ImageObject",
            url: `${siteUrl}/android-chrome-512x512.png`,
          },
        },
        articleSection: post.tags[0],
        ...(post.keywords.length > 0 ? { keywords: post.keywords } : {}),
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${articleUrl}#breadcrumb`,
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
            name: post.title,
            item: articleUrl,
          },
        ],
      },
      ...(faqs.length >= 2
        ? [
            {
              "@type": "FAQPage",
              "@id": `${articleUrl}#faq`,
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <article className="reading pb-24 pt-6 md:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="wrap">
        {/* One centred column until the contents list fits beside the text. */}
        <header
          className={`reading-column ${
            showToc ? "xl:mx-0 xl:max-w-[900px]" : ""
          }`}
        >
          <Link
            href="/blog"
            className="link inline-flex min-h-11 items-center text-base"
          >
            All posts
          </Link>
          <h1 className="title mt-6 text-[clamp(2.25rem,5.2vw,3.75rem)] leading-[1.04]">
            {/* A CVE number split over two lines is hard to read. */}
            {post.title.split(/(CVE-\d+-\d+:?)/).map((part, index) =>
              index % 2 === 1 ? (
                <span key={index} className="whitespace-nowrap">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </h1>
          {post.description && (
            <p className="mt-5 max-w-[56ch] text-[1.375rem] leading-snug text-ink-muted">
              {post.description}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="meta flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem]">
              <span>
                <time dateTime={published.toISOString()}>
                  {formatPostDate(published)}
                </time>
                , {post.readTime}
              </span>
              {showUpdated && (
                <span>
                  Updated{" "}
                  <time dateTime={updatedAt.toISOString()}>
                    {formatPostDate(updatedAt)}
                  </time>
                </span>
              )}
              {post.tags.map((tag) => (
                <TagLink
                  key={tag}
                  tag={tag}
                  linked={indexableTagSlugs.has(slugify(tag))}
                />
              ))}
            </p>
            <ShareActions title={post.title} />
          </div>
        </header>

        {post.thumbnail && (
          <div className="image-edge relative mt-10 aspect-[2/1] w-full overflow-hidden rounded-lg bg-soft">
            <Image
              src={post.thumbnail}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1240px) 100vw, 1160px"
            />
          </div>
        )}

        <div
          className={`mt-10 md:mt-12 ${
            showToc
              ? "xl:grid xl:grid-cols-[var(--reading-measure)_minmax(0,1fr)] xl:gap-20"
              : ""
          }`}
        >
          <div className={`reading-column min-w-0 ${showToc ? "xl:mx-0" : ""}`}>
            {showToc && (
              <details className="no-print group mb-8 rounded-lg bg-soft px-5 xl:hidden">
                <summary className="flex min-h-12 list-none items-center justify-between text-base font-semibold [&::-webkit-details-marker]:hidden">
                  On this page
                  <CaretDown
                    size={18}
                    aria-hidden="true"
                    className="transition-transform group-open:rotate-180"
                  />
                </summary>
                <nav aria-label="On this page" className="pb-4">
                  <ul>
                    {headings.map((heading) => (
                      <li
                        key={heading.id}
                        className={heading.level === 3 ? "pl-4" : undefined}
                      >
                        <a
                          href={`#${heading.id}`}
                          className="flex min-h-11 items-center py-1.5 text-base leading-snug text-ink-muted transition-colors hover:text-ink"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </details>
            )}
            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: readableHtml }}
            />

            <div className="mt-16 rounded-lg bg-soft p-6">
              <p className="text-base text-ink-muted">Written by</p>
              <p className="title mt-1 text-2xl">{personal.name}</p>
              <p className="mt-1 text-base text-ink-muted">
                {personal.role} at {personal.company}
              </p>
              <p className="mt-2 flex flex-wrap gap-x-6 text-base">
                <a
                  href={`mailto:${personal.email}`}
                  className="link inline-flex min-h-11 items-center"
                >
                  Email
                </a>
                <a
                  href={personal.github}
                  target="_blank"
                  rel="noreferrer"
                  className="link inline-flex min-h-11 items-center"
                >
                  GitHub
                </a>
                <a
                  href={personal.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="link inline-flex min-h-11 items-center"
                >
                  LinkedIn
                </a>
              </p>
            </div>
          </div>

          {showToc && (
            <aside className="hidden xl:block">
              <div className="sticky top-24 max-h-[calc(100dvh-8rem)] max-w-xs overflow-y-auto overscroll-contain">
                <ArticleToc headings={headings} />
              </div>
            </aside>
          )}
        </div>

        {morePosts.length > 0 && (
          <section aria-labelledby="more-posts" className="mt-20">
            <h2 id="more-posts" className="title text-[2rem]">
              More posts
            </h2>
            <ul className="mt-6 grid gap-x-16 gap-y-8 md:grid-cols-2">
              {morePosts.map((related) => (
                <li key={related.slug}>
                  <Link
                    href={`/blog/${related.slug}`}
                    className="link text-xl font-semibold leading-snug"
                  >
                    {related.title}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-base text-ink-muted">
                    {related.description}
                  </p>
                  <p className="meta mt-1.5">
                    {formatPostDate(publishedDate(related))}, {related.readTime}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
