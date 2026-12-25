import type { ReactNode } from "react";

/** Two icons sharing one slot. Styles are .icon-swap in globals.css. */
export function IconSwap({
  showSecond,
  first,
  second,
}: {
  showSecond: boolean;
  first: ReactNode;
  second: ReactNode;
}) {
  return (
    <span className="icon-swap" data-second={showSecond} aria-hidden="true">
      <span>{first}</span>
      <span>{second}</span>
    </span>
  );
}
