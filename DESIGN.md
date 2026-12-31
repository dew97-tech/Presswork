# DESIGN

Design system for the public site and the Presswork admin. Follow this file. If a value is missing, add it here first, then use it.

The idea: **show the facts at their real size.** A career is drawn on one month scale. A result is drawn as the share it describes. Everything else is large plain type, one flat magenta, and space.

Magenta is a press ink, which suits the name Presswork, and a staple of Dhaka rickshaw painting. The typeface is Anek Latin, whose sister family is Anek Bangla.

---

## Color

Tokens live in `src/app/globals.css`. Components use the Tailwind names (`bg-soft`, `text-ink-muted`), never a hex value.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `ground` | `#ffffff` | `#161114` | Page background |
| `soft` | `#f7f4f6` | `#211a1e` | Alternate section, code block, quiet panel |
| `sunken` | `#ece6ea` | `#33292f` | Segmented control track, inline code |
| `panel` | `#ffffff` | `#211a1e` | Admin panel, field, menu |
| `ink` | `#1d1519` | `#f6f0f3` | Headings and body |
| `ink-muted` | `#5d5258` | `#beb0b7` | Secondary copy |
| `ink-faint` | `#74676e` | `#a09199` | Dates and captions. Not on `sunken` in light mode |
| `rule` | `#e3dce0` | `#3b3036` | Dividers between table or list rows |
| `control` | `#8b7f85` | `#85767e` | Field borders, 3:1 minimum |
| `brand` | `#c4086a` | `#f47ab3` | Primary button, current role, focus ring |
| `brand-text` | `#b3045f` | `#ff94c4` | Links, current navigation item |
| `brand-soft` | `#fdeaf3` | `#3d1529` | Selected navigation, `mark`, key takeaway |
| `field` | `#a8065a` | `#a8065a` | The one full-width color band, white text |
| `ok` `warn` `danger` | see CSS | see CSS | Status only, always with a word |

Rules:

- One accent. To rebrand, change `brand*` and `field`; nothing else refers to magenta.
- At most one `field` band per page.
- One filled button per view. Repeated row actions are never filled.
- No gradients, glow, glass, texture, or grain.

---

## Type

Anek Latin for everything, Geist Mono for code and machine identifiers only. Hierarchy comes from size and weight, never from a second display face.

| Class | Use |
| --- | --- |
| `.display` | One per page: name, page title. Width 88%, weight 700, line-height 0.95 |
| `.title` | Section and item headings. Width 92%, weight 700 |
| `.label` | Form labels |
| `.meta` | Dates, sources, counts. 14px, tabular figures |
| `.prose` | Article body, shared by the site and the editor |

- Public body text is 18px, admin body text is 15 to 16px, nothing is below 14px.
- Sentence case everywhere. No uppercase labels, no monospace labels, no eyebrow line above a heading.
- Text columns stop at about 65 characters. In Anek that is `52ch` to `54ch`, because `ch` measures its wide zero.
- No middle dots between facts. Space them apart, or use a comma.

---

## Layout

- `.wrap` is the public container: 1240px, 20px gutters, 40px from `md`.
- Article pages use `.reading`: type runs from 19px to 22px and the column is 36 times that size, about 70 characters. The column is centred until `xl`, where the contents list sits beside it. Below `xl` the list is a disclosure above the text.
- Group with space first, then a change of ground. Rules only separate rows in a list or table.
- Put a heading in the left four columns and its content in the right eight, or stack them.
- Lists of words are sentences, not chips.
- Admin: a 240px sidebar from `lg`, a menu below it. White panels on `soft` ground in light mode, `panel` on `ground` in dark mode. Panels have no border or shadow.
- Wide tables scroll inside `.scroll-x`, which shades the side that has more, and carry a `min-w`. The page never scrolls sideways, down to 320px.

---

## Components

| Class | Notes |
| --- | --- |
| `.btn` | 44px. Add `.btn-primary`, `.btn-sm`, `.btn-icon`, `.btn-danger`. Small sizes grow to 44px on touch |
| `.field` | Input, select, textarea. 16px text so iOS does not zoom |
| `.panel` `.well` | Panel, and a quiet block inside a panel |
| `.segmented` | Filters and view switches. Uses `aria-pressed`, `aria-selected`, or `aria-current="true"` |
| `.link` | Underlined accent link |
| `Dialog` `AlertDialog` | From affectUI (MIT, `licenses/affectui.txt`), restyled with these tokens. Never use the browser's `confirm` or `prompt`. A confirmation names the object, and focus starts on the safe button |

A row of figures is one panel, not a row of cards. Status is a colored word, without a dot.

Shape: 6px controls, 12px panels, square data bars. Shadow (`shadow-float`) is only for things that float: menus, popovers, toasts.

---

## Data graphics

- `CareerTimeline` reads `src/data/resume.ts` and places every role on one scale. The current role is `brand`, past roles are `ink`, a role before a promotion is `ink-faint`.
- `ResultBars` draws a result only when it is a share of a real whole (`bar` in the case study data). Counts such as "4 modules" are written as a sentence.
- `LineChart` gives each measure its own plot on a shared time axis. Two scales never share a plot. Pointing at it reads out the value.

---

## Motion

One entrance on the whole site: career bars draw from their start date on load. Two icons that share a slot use `IconSwap` (adapted from transitions.dev). Menus and toasts fade in under 220ms, buttons press to 97%. Nothing waits for scroll to appear, and no text types itself. All of it is off under `prefers-reduced-motion`.

---

## Copy

Say the fact. Buttons start with a verb. Errors say what failed and what to do next.

Banned: elevate, seamless, unleash, next-gen, game-changer, robust, delve, journey, dive, passion, cutting-edge, empower, leverage, landscape, supercharge.

No em dash and no en dash (`npm run check:dashes`). Use a spaced hyphen in date ranges: `Oct 2024 - Present`. Every figure must be checkable.

---

## Accessibility

WCAG 2.2 AA. Text holds 4.5:1 and control borders 3:1 in both themes. Focus is a visible `brand` outline. Every public page must read without JavaScript, so there is no root `loading.tsx`; skeletons belong to the admin. Data bars carry `data-track` and `data-bar` so they survive high contrast mode. Scrollable code and tables take keyboard focus. Any class the article format allows needs a node in `editor-extensions.ts`, or the editor strips it. Links are never nested: a clickable row stretches its title link with `::after`.

---

## Assets

Real images only: project screenshots are captures of the running app, with sample data and a caption that says so. The icon is a white D for David with a code prompt cut out of it, on `field`. `npm run icons` rebuilds every size. `npm run og` rebuilds `public/og.png`; update the months in the script when a role changes.
