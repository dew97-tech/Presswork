"use client";

import ErrorScreen from "@/app/ui/error-screen";

export default function BlogError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorScreen
      {...props}
      title="The posts did not load"
      message="The blog could not reach its database. This is usually brief, so try again in a moment."
    />
  );
}
