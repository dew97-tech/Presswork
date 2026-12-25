"use client";

import { useState, type PointerEvent } from "react";

export interface LineChartSeries {
  label: string;
  values: number[];
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function shortDate(label: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(label);
  if (!match) return label;
  const month = MONTHS[Number(match[2]) - 1] ?? match[2];
  return `${month} ${Number(match[3])}`;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

const WIDTH = 720;
const HEIGHT = 120;
const PAD = 6;

function linePath(values: number[], max: number): string {
  return values
    .map((value, index) => {
      const x =
        values.length === 1 ? WIDTH / 2 : (index / (values.length - 1)) * WIDTH;
      const y = PAD + (1 - value / max) * (HEIGHT - PAD * 2);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

/**
 * One plot per series on a shared time axis. Measures with different scales
 * never share a plot, because where their lines cross would mean nothing.
 */
export default function LineChart({
  dates,
  series,
  className,
}: {
  dates: string[];
  series: LineChartSeries[];
  className?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setActiveIndex(Math.round(share * (dates.length - 1)));
  };

  if (dates.length === 0) {
    return (
      <p className="flex h-40 items-center justify-center rounded bg-soft text-ink-muted">
        No data in this range.
      </p>
    );
  }

  const first = shortDate(dates[0]);
  const last = shortDate(dates[dates.length - 1]);
  const middle =
    dates.length > 7 ? shortDate(dates[Math.floor(dates.length / 2)]) : null;

  return (
    <figure className={className}>
      <div
        className="touch-pan-y space-y-5"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={() => setActiveIndex(null)}
      >
        {series.map((entry, index) => {
          const max = Math.max(...entry.values, 1);
          return (
            <div key={entry.label}>
              <p className="flex items-baseline justify-between gap-4 text-[0.9375rem]">
                <span className="font-medium">{entry.label}</span>
                <span className="meta">
                  {activeIndex === null
                    ? `Peak ${formatNumber(max)}`
                    : `${shortDate(dates[activeIndex])}: ${formatNumber(entry.values[activeIndex] ?? 0)}`}
                </span>
              </p>
              <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                preserveAspectRatio="none"
                role="img"
                aria-label={`${entry.label} from ${first} to ${last}, peak ${formatNumber(max)}`}
                className="mt-1 h-28 w-full"
              >
                {[PAD, HEIGHT - PAD].map((y) => (
                  <line
                    key={y}
                    x1={0}
                    x2={WIDTH}
                    y1={y}
                    y2={y}
                    stroke="var(--rule)"
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {activeIndex !== null && dates.length > 1 ? (
                  <line
                    x1={(activeIndex / (dates.length - 1)) * WIDTH}
                    x2={(activeIndex / (dates.length - 1)) * WIDTH}
                    y1={PAD}
                    y2={HEIGHT - PAD}
                    stroke="var(--control)"
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                ) : null}
                <path
                  d={linePath(entry.values, max)}
                  fill="none"
                  stroke={index === 0 ? "var(--brand)" : "var(--ink-muted)"}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          );
        })}
      </div>

      <figcaption className="meta mt-1 flex items-center justify-between">
        <span>{first}</span>
        {middle ? <span>{middle}</span> : null}
        <span>{last}</span>
      </figcaption>

      <table className="sr-only">
        <caption>{series.map((entry) => entry.label).join(" and ")} by date</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            {series.map((entry) => (
              <th key={entry.label} scope="col">
                {entry.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dates.map((date, index) => (
            <tr key={date}>
              <th scope="row">{date}</th>
              {series.map((entry) => (
                <td key={entry.label}>{formatNumber(entry.values[index] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
