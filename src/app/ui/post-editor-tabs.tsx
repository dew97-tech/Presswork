"use client";

import type { ReviewHistoryItem, ReviewResult } from "@/app/lib/ai/review-article";
import type { ReviewFocus } from "@/app/lib/google/feedback";
import ArticleReviewPanel from "@/app/ui/article-review-panel";
import PostForm from "@/app/ui/post-form";
import { useState, type ComponentProps } from "react";

type PostFormPost = NonNullable<ComponentProps<typeof PostForm>["post"]>;

export default function PostEditorTabs({
  post,
  current,
  initialHistory,
  reviewModelLabel,
  webSearchConfigured,
  aiConfigured,
  initialTab = "write",
  initialFocus = null,
  initialReview = null,
  autoStart = false,
}: {
  post: PostFormPost;
  current: { title: string; description: string };
  initialHistory: ReviewHistoryItem[];
  reviewModelLabel: string;
  webSearchConfigured: boolean;
  aiConfigured: boolean;
  initialTab?: "write" | "review";
  initialFocus?: ReviewFocus | null;
  initialReview?: ReviewResult | null;
  autoStart?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"write" | "review">(initialTab);
  const [history, setHistory] = useState<ReviewHistoryItem[]>(initialHistory);

  const latest = history.find(
    (item) => item.status === "completed" || item.status === "applied",
  );

  return (
    <div className="w-full space-y-6">
      <div
        className="segmented"
        role="tablist"
        aria-label="Post editor"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "write"}
          onClick={() => setActiveTab("write")}
        >
          Write
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "review"}
          onClick={() => setActiveTab("review")}
          className="inline-flex items-center gap-2"
        >
          <span>Review</span>
          {latest && (latest.errorCount > 0 || latest.warningCount > 0) ? (
            <span className="text-sm tabular-nums">
              {latest.errorCount > 0 ? (
                <span className="text-danger">
                  {latest.errorCount} {latest.errorCount === 1 ? "error" : "errors"}
                </span>
              ) : null}
              {latest.errorCount > 0 && latest.warningCount > 0 ? (
                <span className="text-ink-faint"> · </span>
              ) : null}
              {latest.warningCount > 0 ? (
                <span className="text-warn">
                  {latest.warningCount}{" "}
                  {latest.warningCount === 1 ? "warning" : "warnings"}
                </span>
              ) : null}
            </span>
          ) : null}
        </button>
      </div>

      <div role="tabpanel" hidden={activeTab !== "write"}>
        <PostForm post={post} />
      </div>

      <div role="tabpanel" hidden={activeTab !== "review"}>
        <ArticleReviewPanel
          postId={post.id}
          current={current}
          initialHistory={initialHistory}
          reviewModelLabel={reviewModelLabel}
          webSearchConfigured={webSearchConfigured}
          aiConfigured={aiConfigured}
          initialFocus={initialFocus}
          initialReview={initialReview}
          autoStart={autoStart}
          onHistoryChange={setHistory}
        />
      </div>
    </div>
  );
}
