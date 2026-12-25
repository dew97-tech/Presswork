"use client";

import { cn } from "@/lib/utils";
import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();

  const isDark = resolvedTheme === "dark";
  const showSun = mounted && isDark;
  const showMoon = mounted && !isDark;

  const currentLabel = mounted ? (isDark ? "Dark" : "Light") : "Theme";
  const nextLabel = mounted ? (isDark ? "light" : "dark") : "the other";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={`${currentLabel} mode. Switch to ${nextLabel} mode.`}
      title={`${currentLabel} mode. Switch to ${nextLabel} mode.`}
      className="btn btn-icon text-ink"
    >
      <span className="relative inline-flex size-5 items-center justify-center">
        <Sun
          size={20}
          aria-hidden="true"
          className={cn(
            "absolute transition-[transform,opacity] duration-200 ease-out",
            showSun ? "rotate-0 opacity-100" : "-rotate-90 opacity-0",
          )}
        />
        <Moon
          size={20}
          aria-hidden="true"
          className={cn(
            "absolute transition-[transform,opacity] duration-200 ease-out",
            showMoon ? "rotate-0 opacity-100" : "rotate-90 opacity-0",
          )}
        />
      </span>
    </button>
  );
}
