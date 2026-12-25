"use client";

import { Check, Copy, ShareNetwork } from "@phosphor-icons/react";
import { useState } from "react";

export default function ShareActions({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url: window.location.href,
        });
      } catch {
      }
    } else {
      await handleCopyLink();
    }
  };

  return (
    <div className="-ml-3 flex items-center sm:ml-0">
      <button
        onClick={handleCopyLink}
        type="button"
        aria-live="polite"
        className="btn btn-sm border-transparent bg-transparent text-ink-muted"
      >
        {copied ? (
          <>
            <Check size={17} aria-hidden="true" className="text-ok" />
            <span className="text-ok">Copied</span>
          </>
        ) : (
          <>
            <Copy size={17} aria-hidden="true" />
            <span>Copy link</span>
          </>
        )}
      </button>

      <button
        onClick={handleShare}
        type="button"
        className="btn btn-sm border-transparent bg-transparent text-ink-muted"
      >
        <ShareNetwork size={17} aria-hidden="true" />
        <span>Share</span>
      </button>
    </div>
  );
}
