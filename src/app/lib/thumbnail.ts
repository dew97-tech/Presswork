const ALLOWED_THUMBNAIL_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const ALLOWED_THUMBNAIL_HOSTS = new Set(["images.unsplash.com"]);

export function isAllowedThumbnailUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0) return true;
  // Reject protocol-relative URLs (e.g. //example.com/image.png).
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;

    return (
      parsed.hostname.endsWith(ALLOWED_THUMBNAIL_HOST_SUFFIX) ||
      ALLOWED_THUMBNAIL_HOSTS.has(parsed.hostname)
    );
  } catch {
    return false;
  }
}
