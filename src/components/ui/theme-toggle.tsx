"use client";

import { IconSwap } from "@/components/ui/icon-swap";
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
      <IconSwap
        showSecond={mounted && isDark}
        first={<Moon size={20} />}
        second={<Sun size={20} />}
      />
    </button>
  );
}
