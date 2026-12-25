"use client";

import {
  applyReview,
  discardReview,
  getReview,
  reviewArticle,
} from "@/app/lib/review-actions";
import type {
  ReviewHistoryItem,
  ReviewResult,
} from "@/app/lib/ai/review-article";
import type { ReviewFocus } from "@/app/lib/google/feedback";
import { toPlainText } from "@/app/lib/toc";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import {
  CheckCircle,
  CircleNotch,
  Info,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState, useTransition } from "react";

type ApplyField = "title" | "description" | "content";

const SEVERITY_COLORS: Record<string, string> = {
  error: "text-danger",
  warning: "text-warn",
  suggestion: "text-ink-faint",
};

const VERDICT_CLASSES: Record<string, string> = {
  supported: "text-ok border-ok/40",
  contradicted: "text-danger border-danger/40",
  unverifiable: "text-ink-faint border-rule",
};

const STATUS_LABELS: Record<string, string> = {
  completed: "Completed",
  applied: "Applied",
  discarded: "Discarded",
  failed: "Failed",
};

function formatTimestamp(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ArticleReviewPanel({
  postId,
  current,
  initialHistory,
  reviewModelLabel,
  webSearchConfigured,
  aiConfigured,
  initialFocus = null,
  initialReview = null,
  autoStart = false,
  onHistoryChange,
}: {
  postId: string;
  current: { title: string; description: string };
  initialHistory: ReviewHistoryItem[];
  reviewModelLabel: string;
  webSearchConfigured: boolean;
  aiConfigured: boolean;
  initialFocus?: ReviewFocus | null;
  initialReview?: ReviewResult | null;
  autoStart?: boolean;
  onHistoryChange?: (history: ReviewHistoryItem[]) => void;
}) {
  const { toast } = useToast();
  const [active, setActive] = useState<ReviewResult | null>(initialReview);
  const [focus, setFocus] = useState<ReviewFocus | null>(
    initialFocus ?? initialReview?.focus ?? null,
  );
  const [history, setHistory] = useState<ReviewHistoryItem[]>(initialHistory);
  const [selected, setSelected] = useState<Record<ApplyField, boolean>>({
    title: true,
    description: true,
    content: true,
  });
  const [isReviewing, startReview] = useTransition();
  const [isApplying, startApply] = useTransition();
  const [isLoading, startLoad] = useTransition();

  const suggested = active?.suggested ?? null;
  const activeFocus = active?.focus ?? focus;
  const hasSuggestions =
    Boolean(suggested?.title) ||
    Boolean(suggested?.description) ||
    Boolean(suggested?.content);

  const updateHistory = (
    updater: (prev: ReviewHistoryItem[]) => ReviewHistoryItem[],
  ) => {
    const next = updater(history);
    setHistory(next);
    onHistoryChange?.(next);
  };

  const handleReview = (focusOverride?: ReviewFocus | null) => {
    startReview(async () => {
      const reviewFocus = focusOverride ?? focus;
      const result = await reviewArticle(
        postId,
        reviewFocus ?? undefined,
      );

      if (!result.ok) {
        toast({
          variant: "error",
          label: "Review failed",
          title: result.error,
        });
        return;
      }

      setActive(result.review);
      setFocus(result.review.focus ?? reviewFocus ?? null);
      setSelected({
        title: Boolean(result.review.suggested?.title),
        description: Boolean(result.review.suggested?.description),
        content: Boolean(result.review.suggested?.content),
      });
      updateHistory((prev) =>
        [
          {
            id: result.review.reviewId,
            model: result.review.model,
            status: result.review.status,
            findingCount: result.review.findings.length,
            errorCount: result.review.findings.filter(
              (finding) => finding.severity === "error",
            ).length,
            warningCount: result.review.findings.filter(
              (finding) => finding.severity === "warning",
            ).length,
            feedbackTitle: result.review.focus?.title ?? null,
            createdAt: result.review.createdAt,
          },
          ...prev,
        ].slice(0, 5),
      );

      const errors = result.review.findings.filter(
        (finding) => finding.severity === "error",
      ).length;
      toast({
        variant: errors > 0 ? "error" : "success",
        label: "Review complete",
        title: `${result.review.findings.length} findings, ${errors} errors. ${
          result.review.usedWebSearch
            ? "Web search was used."
            : "No web search available."
        }`,
      });
    });
  };

  const autoStarted = useRef(false);

  useEffect(() => {
    if (!autoStart || !aiConfigured || !initialFocus || autoStarted.current) {
      return;
    }

    autoStarted.current = true;
    window.history.replaceState(null, "", `/admin/edit/${postId}?tab=review`);
    handleReview(initialFocus);
    // The review should start exactly once for the deep link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, aiConfigured, initialFocus, postId]);

  const handleApply = () => {
    if (!active) {
      return;
    }

    const fields = (["title", "description", "content"] as ApplyField[]).filter(
      (field) => selected[field] && suggested?.[field],
    );

    if (fields.length === 0) {
      toast({
        variant: "error",
        label: "Nothing selected",
        title: "Select at least one suggested field to apply.",
      });
      return;
    }

    startApply(async () => {
      const result = await applyReview(active.reviewId, fields);

      if (!result.ok) {
        toast({
          variant: "error",
          label: "Apply failed",
          title: result.error,
        });
        return;
      }

      updateHistory((prev) =>
        prev.map((item) =>
          item.id === active.reviewId ? { ...item, status: "applied" } : item,
        ),
      );
      setActive({ ...active, status: "applied" });
      toast({
        variant: "success",
        label: "Changes applied",
        title: "The article is being reloaded to show the applied changes.",
      });
      setTimeout(() => window.location.reload(), 700);
    });
  };

  const handleDiscard = () => {
    if (!active) {
      return;
    }

    startApply(async () => {
      const result = await discardReview(active.reviewId);
      if (!result.ok) {
        toast({
          variant: "error",
          label: "Discard failed",
          title: "This review was already applied or no longer exists.",
        });
        return;
      }
      updateHistory((prev) =>
        prev.map((item) =>
          item.id === active.reviewId ? { ...item, status: "discarded" } : item,
        ),
      );
      setActive(null);
      toast({ variant: "info", label: "Review discarded", title: "The article was not changed." });
    });
  };

  const handleView = (reviewId: string) => {
    startLoad(async () => {
      const result = await getReview(reviewId);
      if (!result.ok) {
        toast({ variant: "error", label: "Load failed", title: result.error });
        return;
      }
      if (!result.review) {
        toast({ variant: "error", label: "Load failed", title: "Review not found." });
        return;
      }

      setActive(result.review);
      setFocus(result.review.focus ?? null);
      setSelected({
        title: Boolean(result.review.suggested?.title),
        description: Boolean(result.review.suggested?.description),
        content: Boolean(result.review.suggested?.content),
      });
    });
  };

  const secondaryButtonClassName =
    "btn";

  return (
    <section className="panel space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="title text-2xl text-ink">
            AI review
          </h2>
          <p className="mt-1 text-[0.9375rem] text-ink-muted">
            Audits accuracy, code, SEO, and structure, and proposes corrections
            you can apply per field. When started from Search Console, the
            attached feedback is the review brief.
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[0.9375rem] text-ink-muted">
            <span>Reviewed by {reviewModelLabel}</span>
            <span
              className={cn(
                "inline-flex items-center rounded border px-2 py-0.5 text-sm",
                webSearchConfigured
                  ? "border-ok/40 text-ok"
                  : "border-warn/40 text-warn",
              )}
            >
              {webSearchConfigured
                ? "Web search on"
                : "No web search, claims are unverified"}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleReview()}
          disabled={isReviewing || isApplying || !aiConfigured}
          title={aiConfigured ? undefined : "AI is paused: no model API key is configured"}
          className="btn btn-primary"
        >
          {isReviewing ? (
            <CircleNotch size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <Sparkle size={14} aria-hidden="true" />
          )}
          <span>
            {isReviewing
              ? "Reviewing..."
              : activeFocus
                ? "Review again"
                : "Review article"}
          </span>
        </button>
      </header>

      {isReviewing ? (
        <p className="text-[0.9375rem] text-ink-muted">
          The reviewer reads the article and checks its claims. This can take up
          to a minute.
        </p>
      ) : null}

      {activeFocus ? (
        <div className="well">
          <p className="meta">Search Console feedback</p>
          <p className="mt-1 text-[0.9375rem] font-medium text-ink">
            {activeFocus.title}
          </p>
          <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-muted">
            {activeFocus.action}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-faint">
            <span>
              {activeFocus.range.startDate} to {activeFocus.range.endDate}
            </span>
            {activeFocus.section ? (
              <span>section: {activeFocus.section}</span>
            ) : null}
            {activeFocus.metrics ? (
              <span>
                {activeFocus.metrics.clicks} clicks ·{" "}
                {activeFocus.metrics.impressions} impressions ·{" "}
                {(activeFocus.metrics.ctr * 100).toFixed(2)}% CTR · position{" "}
                {activeFocus.metrics.position.toFixed(1)}
              </span>
            ) : null}
          </div>
          {activeFocus.queries.length > 0 ? (
            <p className="mt-2 text-[0.9375rem] text-ink-muted">
              Queries: {activeFocus.queries.join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}

      {active ? (
        <div className="space-y-6 border-t border-rule pt-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-faint">
            <span>{active.model}</span>
            <span>{STATUS_LABELS[active.status] ?? active.status}</span>
            <span>{formatTimestamp(active.createdAt)}</span>
            {typeof active.inputTokens === "number" ? (
              <span>
                {active.inputTokens} in / {active.outputTokens ?? 0} out tokens
              </span>
            ) : null}
            {typeof active.cost === "number" ? (
              <span>${active.cost.toFixed(4)}</span>
            ) : null}
          </div>

          {active.claims.length > 0 ? (
            <div>
              <h3 className="text-[0.9375rem] font-medium text-ink">
                Claims checked ({active.claims.length})
              </h3>
              <ul className="mt-3 space-y-3">
                {active.claims.map((claim, index) => (
                  <li
                    key={`${index}-${claim.claim.slice(0, 24)}`}
                    className="border-b border-rule pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded border px-2 py-0.5 text-sm",
                          VERDICT_CLASSES[claim.verdict],
                        )}
                      >
                        {claim.verdict}
                      </span>
                      <span className="text-[0.9375rem] text-ink">
                        {claim.claim}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.9375rem] text-ink-muted">
                      {claim.evidence}
                      {claim.sourceTitle ? ` (${claim.sourceTitle})` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {active.findings.length > 0 ? (
            <div>
              <h3 className="text-[0.9375rem] font-medium text-ink">
                Findings ({active.findings.length})
              </h3>
              <ul className="mt-3 space-y-3">
                {active.findings.map((finding, index) => (
                  <li
                    key={`${index}-${finding.title.slice(0, 24)}`}
                    className="well"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {finding.severity === "error" ? (
                        <WarningCircle
                          size={14}
                          weight="fill"
                          aria-hidden="true"
                          className="text-danger"
                        />
                      ) : finding.severity === "warning" ? (
                        <WarningCircle
                          size={14}
                          aria-hidden="true"
                          className="text-warn"
                        />
                      ) : (
                        <Info
                          size={14}
                          aria-hidden="true"
                          className="text-ink-faint"
                        />
                      )}
                      <span className="text-[0.9375rem] font-medium text-ink">
                        {finding.title}
                      </span>
                      <span className="text-sm text-ink-faint">
                        {finding.category}
                      </span>
                      {finding.verifiedBy === "code" ? (
                        <span className="text-sm text-ink-faint">
                          Verified by code
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          "text-sm",
                          SEVERITY_COLORS[finding.severity],
                        )}
                      >
                        {finding.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.9375rem] text-ink-muted">
                      {finding.detail}
                    </p>
                    {finding.fix ? (
                      <p className="mt-1 text-[0.9375rem] text-ink">
                        Fix: {finding.fix}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-[0.9375rem] text-ink-muted">
              No findings. The reviewer did not flag anything in this article.
            </p>
          )}

          {active.seoNotes ? (
            <div>
              <h3 className="text-[0.9375rem] font-medium text-ink">SEO notes</h3>
              <ul className="mt-2 space-y-1 text-[0.9375rem] text-ink-muted">
                {active.seoNotes.titleSuggestion ? (
                  <li>Title: {active.seoNotes.titleSuggestion}</li>
                ) : null}
                {active.seoNotes.descriptionSuggestion ? (
                  <li>
                    Description: {active.seoNotes.descriptionSuggestion}
                  </li>
                ) : null}
                {active.seoNotes.keywordNotes ? (
                  <li>{active.seoNotes.keywordNotes}</li>
                ) : null}
              </ul>
            </div>
          ) : null}

          {hasSuggestions && active.status === "completed" ? (
            <div className="space-y-4">
              <h3 className="text-[0.9375rem] font-medium text-ink">
                Suggested changes
              </h3>

              {suggested?.title ? (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[0.9375rem] text-ink">
                    <input
                      type="checkbox"
                      checked={selected.title}
                      onChange={(event) =>
                        setSelected((prev) => ({
                          ...prev,
                          title: event.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-brand"
                    />
                    <span>Apply title</span>
                  </label>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="well">
                      <p className="meta">Current</p>
                      <p className="mt-1 text-[0.9375rem] text-ink">
                        {current.title}
                      </p>
                    </div>
                    <div className="well">
                      <p className="meta">Suggested</p>
                      <p className="mt-1 text-[0.9375rem] text-ink">
                        {suggested.title}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {suggested?.description ? (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[0.9375rem] text-ink">
                    <input
                      type="checkbox"
                      checked={selected.description}
                      onChange={(event) =>
                        setSelected((prev) => ({
                          ...prev,
                          description: event.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-brand"
                    />
                    <span>Apply description</span>
                  </label>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="well">
                      <p className="meta">Current</p>
                      <p className="mt-1 text-[0.9375rem] text-ink">
                        {current.description}
                      </p>
                    </div>
                    <div className="well">
                      <p className="meta">Suggested</p>
                      <p className="mt-1 text-[0.9375rem] text-ink">
                        {suggested.description}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {suggested?.content ? (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[0.9375rem] text-ink">
                    <input
                      type="checkbox"
                      checked={selected.content}
                      onChange={(event) =>
                        setSelected((prev) => ({
                          ...prev,
                          content: event.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-brand"
                    />
                    <span>Apply rewritten article</span>
                  </label>
                  <details className="well">
                    <summary className="inline-flex min-h-9 list-none items-center gap-1.5 text-[0.9375rem] font-medium text-ink-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                      Preview rewritten content
                    </summary>
                    <p className="mt-2 line-clamp-6 whitespace-pre-wrap text-[0.9375rem] text-ink-muted">
                      {toPlainText(suggested.content)}
                    </p>
                  </details>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={isApplying}
                  className="btn btn-primary"
                >
                  {isApplying ? (
                    <CircleNotch
                      size={14}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle size={14} aria-hidden="true" />
                  )}
                  <span>Apply selected changes</span>
                </button>
                <button
                  type="button"
                  onClick={handleDiscard}
                  disabled={isApplying}
                  className={secondaryButtonClassName}
                >
                  Discard review
                </button>
              </div>
            </div>
          ) : null}

          {active.sources.length > 0 ? (
            <div>
              <h3 className="text-[0.9375rem] font-medium text-ink">Sources</h3>
              <ul className="mt-2 space-y-1 text-[0.9375rem]">
                {active.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-ink-muted underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
                    >
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {history.length > 0 ? (
        <details className="group border-t border-rule pt-4">
          <summary className="inline-flex min-h-9 list-none items-center gap-1.5 text-[0.9375rem] font-medium text-ink-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            History ({history.length})
          </summary>
          <ul className="mt-3 space-y-2">
            {history.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-2 last:border-b-0 last:pb-0"
              >
                <span className="text-[0.9375rem] text-ink-muted">
                  {formatTimestamp(item.createdAt)}
                  <span className="ml-3 text-sm text-ink-faint">
                    {item.model}
                  </span>
                  <span
                    className={cn(
                      "ml-3 text-sm",
                      item.status === "applied"
                        ? "text-ok"
                        : item.status === "failed"
                          ? "text-danger"
                          : "text-ink-faint",
                    )}
                  >
                    {STATUS_LABELS[item.status] ?? item.status}
                  </span>
                  <span className="ml-3 text-sm text-ink-faint">
                    {item.findingCount} findings
                  </span>
                  {item.feedbackTitle ? (
                    <span className="ml-3 text-sm text-brand">
                      GSC feedback
                    </span>
                  ) : null}
                </span>
                <button
                  type="button"
                  onClick={() => handleView(item.id)}
                  disabled={isLoading}
                  className="btn btn-sm"
                >
                  View
                </button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
