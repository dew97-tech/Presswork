"use client";

import ErrorScreen from "@/app/ui/error-screen";

export default function Error(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorScreen
      {...props}
      title="This page did not load"
      message="The server hit an error while building it. Try again, or start from the home page."
    />
  );
}
