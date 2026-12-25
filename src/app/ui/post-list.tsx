import { publishedDate } from "@/app/lib/post-dates";
import { slugify } from "@/app/lib/slug";
import { displayTag } from "@/app/lib/tags";
import Image from "next/image";
import Link from "next/link";

type PostListItem = {
  slug: string;
  title: string;
  description: string;
  date: Date;
  publishedAt: Date | null;
  readTime: string;
  tags: string[];
  thumbnail: string | null;
};

export function formatPostDate(value: Date): string {
  return value.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function TagLink({ tag, linked }: { tag: string; linked: boolean }) {
  return linked ? (
    <Link
      href={`/blog/tag/${slugify(tag)}`}
      className="link relative z-10"
      title={tag}
    >
      {displayTag(tag)}
    </Link>
  ) : (
    <span title={tag}>{displayTag(tag)}</span>
  );
}

/**
 * The title link covers the whole row through its ::after, so tag links can sit
 * beside it instead of being nested inside another link.
 */
export default function PostList({
  posts,
  linkedTagSlugs,
}: {
  posts: PostListItem[];
  linkedTagSlugs: Set<string>;
}) {
  return (
    <ul className="space-y-12">
      {posts.map((post) => (
        <li key={post.slug}>
          <article className="group relative flex flex-col gap-5 sm:flex-row sm:justify-between sm:gap-10">
            <div className="min-w-0">
              <h2 className="title max-w-[38ch] text-[1.75rem]">
                <Link
                  href={`/blog/${post.slug}`}
                  className="decoration-2 underline-offset-[0.15em] transition-colors after:absolute after:inset-0 group-hover:text-brand-text group-hover:underline"
                >
                  {post.title}
                </Link>
              </h2>
              {post.description ? (
                <p className="mt-2 line-clamp-2 max-w-[52ch] text-ink-muted">
                  {post.description}
                </p>
              ) : null}
              <p className="meta mt-3 flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  <time dateTime={publishedDate(post).toISOString()}>
                    {formatPostDate(publishedDate(post))}
                  </time>
                  , {post.readTime}
                </span>
                {post.tags.slice(0, 3).map((tag) => (
                  <TagLink
                    key={tag}
                    tag={tag}
                    linked={linkedTagSlugs.has(slugify(tag))}
                  />
                ))}
              </p>
            </div>

            {post.thumbnail ? (
              <Image
                src={post.thumbnail}
                alt=""
                width={224}
                height={126}
                sizes="224px"
                className="image-edge order-first aspect-video w-full max-w-56 shrink-0 self-start rounded object-cover sm:order-none sm:w-56"
              />
            ) : null}
          </article>
        </li>
      ))}
    </ul>
  );
}
