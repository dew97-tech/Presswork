"use client";

import DeletePostButton from "@/app/ui/delete-post-button";
import GeneratePostButton from "@/app/ui/generate-post-button";
import { getModel } from "@/app/lib/ai/models";
import { cn } from "@/lib/utils";
import { Eye, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

interface PostItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  published: boolean;
  date: string | Date;
  readTime: string;
  tags: string[];
  thumbnail?: string | null;
  source?: string;
  aiModel?: string | null;
  topic?: string | null;
  keywords?: string[];
}

export default function AdminPostsManager({
  initialPosts,
  maxAutoDrafts,
  aiConfigured,
}: {
  initialPosts: PostItem[];
  maxAutoDrafts: number;
  aiConfigured: boolean;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const stats = useMemo(() => {
    return {
      total: initialPosts.length,
      published: initialPosts.filter((p) => p.published).length,
      drafts: initialPosts.filter((p) => !p.published).length,
      aiDrafts: initialPosts.filter((p) => !p.published && p.source === "ai")
        .length,
    };
  }, [initialPosts]);

  const filteredPosts = useMemo(() => {
    return initialPosts.filter((post) => {
      if (statusFilter === "published" && !post.published) return false;
      if (statusFilter === "draft" && post.published) return false;

      if (!query.trim()) return true;

      const q = query.toLowerCase();
      const matchesTitle = post.title.toLowerCase().includes(q);
      const matchesDesc = post.description.toLowerCase().includes(q);
      const matchesTags = post.tags.some((t) => t.toLowerCase().includes(q));

      return matchesTitle || matchesDesc || matchesTags;
    });
  }, [initialPosts, query, statusFilter]);

  const filters = [
    { key: "all" as const, label: "All", count: stats.total },
    { key: "published" as const, label: "Published", count: stats.published },
    { key: "draft" as const, label: "Drafts", count: stats.drafts },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="title text-[2.25rem]">Articles</h1>
          <p className="mt-1 text-ink-muted">
            {stats.aiDrafts >= maxAutoDrafts
              ? "Daily generation is paused until an AI draft is published or deleted."
              : `AI draft slots used: ${stats.aiDrafts} of ${maxAutoDrafts}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GeneratePostButton aiConfigured={aiConfigured} />
          <Link href="/admin/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" />
            New post
          </Link>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="segmented self-start" role="group" aria-label="Filter by status">
          {filters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setStatusFilter(filter.key)}
              aria-pressed={statusFilter === filter.key}
            >
              {filter.label}{" "}
              <span className="tabular-nums text-ink-faint">{filter.count}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <label htmlFor="admin-search" className="sr-only">
            Search articles
          </label>
          <input
            id="admin-search"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, excerpt or tag"
            className="field pl-10"
          />
          <MagnifyingGlass
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
          />
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg bg-panel">
        {filteredPosts.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-lg font-semibold">
              {query
                ? `No articles match "${query}"`
                : statusFilter === "draft"
                  ? "No drafts"
                  : "No articles yet"}
            </p>
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="btn mt-4"
              >
                Clear search
              </button>
            ) : (
              <Link href="/admin/new" className="btn mt-4">
                Write a post
              </Link>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-rule">
            {filteredPosts.map((post) => (
              <li
                key={post.id}
                className="grid gap-x-6 gap-y-3 px-4 py-4 transition-colors hover:bg-hover sm:px-5 md:grid-cols-[minmax(0,1fr)_7rem_10rem] md:items-center"
              >
                <div className="flex min-w-0 items-start gap-4">
                  {post.thumbnail ? (
                    <Image
                      src={post.thumbnail}
                      alt=""
                      width={80}
                      height={52}
                      sizes="80px"
                      className="image-edge mt-0.5 hidden h-[52px] w-20 shrink-0 rounded object-cover sm:block"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <Link
                      href={`/admin/edit/${post.id}`}
                      className="text-lg font-semibold leading-snug underline-offset-4 hover:underline"
                    >
                      {post.title}
                    </Link>
                    <p className="meta mt-0.5 flex flex-wrap gap-x-3">
                      <span className="max-w-full truncate" title={`/blog/${post.slug}`}>
                        /{post.slug}
                      </span>
                      {post.tags.length > 0 ? (
                        <span>{post.tags.slice(0, 2).join(", ")}</span>
                      ) : null}
                      {post.source === "ai" ? (
                        <span>
                          Written by AI
                          {post.aiModel
                            ? ` (${getModel(post.aiModel)?.label ?? post.aiModel})`
                            : ""}
                        </span>
                      ) : null}
                      {post.keywords && post.keywords.length > 0 ? (
                        <span>Keyword: {post.keywords[0]}</span>
                      ) : null}
                    </p>
                  </div>
                </div>

                <div className="flex items-baseline gap-3 md:block">
                  <p
                    className={cn(
                      "text-base font-medium",
                      post.published ? "text-ink-muted" : "text-warn",
                    )}
                  >
                    {post.published ? "Published" : "Draft"}
                  </p>
                  <p className="meta whitespace-nowrap">
                    {new Date(post.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      timeZone: "UTC",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2 md:justify-end">
                  {post.published ? (
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      aria-label={`View ${post.title} on the site`}
                      title="View on the site"
                      className="btn btn-icon"
                    >
                      <Eye size={18} aria-hidden="true" />
                    </Link>
                  ) : null}
                  <Link
                    href={`/admin/edit/${post.id}`}
                    aria-label={`Edit ${post.title}`}
                    className="btn btn-sm"
                  >
                    Edit
                  </Link>
                  <DeletePostButton postId={post.id} postTitle={post.title} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
