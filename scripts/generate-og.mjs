import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createElement as h } from "react";

const require = createRequire(import.meta.url);
const { ImageResponse } = require("next/dist/compiled/@vercel/og/index.node.js");

const GROUND = "#FFFFFF";
const INK = "#1D1519";
const INK_MUTED = "#5D5258";
const TRACK = "#F7F4F6";
const EARLIER = "#74676E";
const BRAND = "#C4086A";

// Months from the first role (Apr 2022), mirroring src/data/resume.ts.
const MONTHS_TOTAL = 57;
const ROWS = [
  [{ start: 30, length: 27, color: BRAND }],
  [{ start: 29, length: 7, color: INK }],
  [
    { start: 0, length: 12, color: EARLIER },
    { start: 11, length: 19, color: INK },
  ],
];

async function loadGoogleFont(weight, width) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Anek+Latin:wdth,wght@${width},${weight}`,
  ).then((response) => response.text());
  const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];
  if (!url) throw new Error(`No TrueType file for Anek Latin ${weight}`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Font download failed (${response.status}): ${weight}`);
  }
  return response.arrayBuffer();
}

const fonts = [
  { name: "Display", data: await loadGoogleFont(700, 88), weight: 700, style: "normal" },
  { name: "Text", data: await loadGoogleFont(400, 100), weight: 400, style: "normal" },
];

const percent = (months) => `${(months / MONTHS_TOTAL) * 100}%`;

const image = new ImageResponse(
  h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: GROUND,
        padding: "64px 72px 72px",
        fontFamily: "Text",
        color: INK,
      },
    },
    h(
      "div",
      { style: { display: "flex", flexDirection: "column" } },
      h(
        "div",
        {
          style: {
            fontFamily: "Display",
            fontWeight: 700,
            fontSize: 152,
            lineHeight: 1,
            letterSpacing: "-0.02em",
          },
        },
        "David Dew Mallick",
      ),
      h(
        "div",
        { style: { marginTop: 12, fontSize: 36, color: INK_MUTED } },
        "Intermediate Software Engineer at JB Connect Ltd.",
      ),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 18 } },
      ...ROWS.map((segments) =>
        h(
          "div",
          {
            style: {
              display: "flex",
              position: "relative",
              height: 56,
              backgroundColor: TRACK,
            },
          },
          ...segments.map((segment) =>
            h("div", {
              style: {
                position: "absolute",
                top: 0,
                left: percent(segment.start),
                width: percent(segment.length),
                height: 56,
                backgroundColor: segment.color,
              },
            }),
          ),
        ),
      ),
    ),
  ),
  { width: 1200, height: 630, fonts },
);

const buffer = Buffer.from(await image.arrayBuffer());
await writeFile("public/og.png", buffer);
console.log(`Wrote public/og.png (${buffer.length} bytes)`);
