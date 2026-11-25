# Reference Audit — Mercury 2 Era Inception Labs (`inceptionlabs.ai`)

Audit Date: 2026-11-24
Project: Stime Networks / StimeMC — Strict Mercury 2 Era Design Reconstruction

## 1. Recovered Primary & Secondary Reference Sources

| Priority | Source | Capture / Timestamp | Status | Key Evidence Extracted |
| --- | --- | --- | --- | --- |
| 1 | Wayback Machine — `https://web.archive.org/web/20260303143650if_/https://www.inceptionlabs.ai/` | `2026-03-03 14:36:50 UTC` (Mercury 2 launch period, post Feb 24, 2026) | **Directly measured via headless Chromium + DOM/CSS extraction** | Full-page 1425×8856 screenshot, 1440×900 desktop hero screenshot, 390×844 mobile hero screenshot, 442 KB raw HTML, 230 KB CSS, computed heading/canvas styles |
| 1 | Wayback Machine CDX Index (`2026-02-24` to `2026-05-15`) | 23 homepage captures + `/about`, `/models`, `/blog`, `/enterprise`, `/research`, `/blog/introducing-mercury-2` | **Verified** | Confirmed continuous Mercury 2 launch era structure from Feb 25 through April 2026 |
| 5 | OpenDesignMD — `https://opendesignmd.com/designs/inceptionlabs-ai/DESIGN.md` | MIT-licensed extracted specification | **Fetched & verified** | Dual-mode palette tokens (`#FAF8F0`, `#F5F3EB`, `#EFF9F9`, `#000000`, `#041414`, `#18C4C3`, `#159999`, `#17C4C4`, `#7674FF`, `#F0783D`), typography scale, 2px base unit, 60px pill button geometry, sharp-cornered cards |
| 6 | Specification Fallbacks (`docs/mercury2-reconstruction-spec.md`) | Spec baseline | **Applied where archive data unavailable** | Controlled fallbacks for Inter 400 (Kmr Apparat license fallback), ASCII morph timings (40s rotation, ~8s hold, ~4s morph), 180ms UI hover transitions, pointer displacement bounds (≤12px, ≤3°) |

### Missing / Unavailable Historical Evidence
- **Licensed KMR Apparat Book font files**: Proprietary typeface by Kimera (`KMR Apparat Book`, weight `375`). Per Section 5.1, we do NOT redistribute or embed proprietary font files without a license. We use locally hosted `Inter-Variable.ttf` with optical weight `400` and matched display metrics as the controlled fallback.
- **Original Framer ASCII animation runtime timings**: Archived Wayback Machine script sub-resources on Framer CDN had partial CORS/asset load limitations for internal animation curves and broken partner logo images (`Trusted by teams at`). Controlled fallback motion parameters from Section 10.2 are applied and documented in `docs/MOTION_REFERENCE.md`.
- **Archived `/about` and `/models` subpages**: Wayback CDX returned HTML redirects/minimal shells (`100 bytes`) for `/about` and `/models` via `id_` raw fetch; light-mode editorial conventions were verified directly from the authentic March 3 homepage's light-mode sections (`y: 3400px–6000px`) and OpenDesignMD `DESIGN.md`.

## 2. Direct Measurements from Authentic March 3, 2026 Capture (`20260303143650`)

### 2.1 Measured CSS Color Tokens (Extracted directly from archived HTML/CSS)
- `--token-ba8437cf-...`: `#041414` (Primary dark technical ground & hero surface)
- `--token-a7b129ae-...`: `#FAF8F0` (Primary light editorial warm paper canvas & inverse light display text)
- `--token-f2894755-...`: `#EFF9F9` (Tertiary cool light tint)
- `--token-c2e82627-...`: `#18C4C3` (Primary cyan accent — hero keyword highlight, speed bars, parallel blocks)
- `--token-7cf02d35-...`: `#159999` (Muted cyan / teal — light-mode research eyebrow, links, teal pill)
- `--token-95264c4f-...`: `#127575` (Deep teal accent)
- `--token-e23ab992-...`: `#2B2A29` (Primary dark ink on `#FAF8F0` light editorial headings & body)
- `--token-bacd2dd1-...`: `#1A1918` (Warm near-black closing dark band surface)
- `--token-9f4eddeb-...`: `#7674FF` (Indigo accent — ASCII & secondary highlights)
- `--token-3baa7462-...`: `#F0783D` (Orange accent — light-mode family eyebrow, spec dots, ASCII highlights)
- `--token-4e92687b-...`: `#F3C719` (Warm gold highlight — closing band keyword highlight & ASCII detail)
- `--token-9ad4b125-...`: `#F7F7F71A` (~10% white hairline border on dark surfaces)

### 2.2 Measured Homepage Section Color Sequence (Top → Bottom, 1440px Desktop)
1. **Header + Hero** — Dark `#041414` ground, `#FAF8F0` typography, split 50/50 composition: left-aligned `64px` H1 at `x: 56px` with `#18C4C3` keyword highlight block, `17px` body copy, pill CTA, and right-half full-bleed real-time ASCII `<canvas>` (`713×974px`).
2. **Editorial Statement + Technical Metrics** — Continuous dark `#041414` ground; left ASCII `<canvas>` (`710×671px`), right large editorial statement (`36–40px` muted `#FAF8F0` with bright emphasis words) + horizontal technical readout bars (`#18C4C3` active bar vs. muted dark bars + right-aligned `Geist Mono` metrics).
3. **Architecture / Mechanism Showcase ("The diffusion difference")** — Continuous dark `#041414` ground; left `48px` H2 (`line-height: 52.8px`, `1.1`), right concise `15–17px` explanation, followed by clean sharp-cornered parallel flow diagram blocks (`#18C4C3` and `#0D2424`) above hairline horizontal progress tracks.
4. **Interactive Showcase Band** — Continuous dark `#041414` ground; centered `48px` H2 (`x: 413px, w: 600px`), minimal icon-text tabs, sharp hairline-bordered two-column technical container.
5. **Warm Paper Editorial Band — Feature Showcase ("Build the future...")** — Clean transition to Light `#FAF8F0` warm paper canvas; `48px` H2 in `#2B2A29`, warm pill CTA, horizontal row of sharp-cornered `#F5F3EB` panels each pairing top title, embedded `332×332` ASCII `<canvas>`, and bottom description.
6. **Warm Paper Editorial Band — Product Family ("Meet our family...")** — Light `#FAF8F0` canvas; `#F0783D` orange sentence-case eyebrow (`13px`), `48px` H2 in `#2B2A29`, hairline-divided horizontal rows (`1px solid rgba(0,0,0,0.10)`) with left dot-matrix icon + `32px` name + pill CTA + inline link, and right bold lead sentence + muted description + orange-marked metadata items.
7. **Warm Paper Editorial Band — Foundation / Research ("Led by visionary...")** — Light `#FAF8F0` canvas; `#159999` teal sentence-case eyebrow, two-column asymmetric grid (left `48px` H2 + short lead + teal pill CTA; right hairline-divided list rows with title, description, and right-aligned teal `Read more >` links).
8. **Dark Closing Band — Community / News & Final Statement** — Transition to Dark `#1A1918` / `#000000` canvas; `48px` H2 in `#FAF8F0`, white pill CTA (`#FFFFFF` bg, `#000000` text), sharp-cornered hairline-divided grid (`rgba(255,255,255,0.10)`), closing `48–56px` statement paired with right-aligned ASCII `<canvas>` (`925×490px`) and 3 open hairline-separated technical pillars with `2px` vertical accent markers.
9. **Footer** — Dark `#041414` / `#000000`, subtle top hairline, clean brand lockup + link columns + legal line.

### 2.3 Measured Typography & Layout Geometry
- **Hero H1**: `64px` desktop (`40px` mobile), weight `375` (`400` Inter fallback), `line-height: 1.0` (`64px`), `letter-spacing: 0`, left-aligned at `56px` desktop inset, `max-width: 440–520px`.
- **Major Section H2**: `48px` desktop (`36–40px` tablet/mobile), weight `375` (`400` Inter fallback), `line-height: 1.1` (`52.8px`), `letter-spacing: 0`.
- **Body Large**: `17px`, weight `400`, `line-height: 1.7`.
- **Body Standard**: `15px`, weight `400`, `line-height: 1.7–1.93`.
- **Navigation**: `12–13px`, weight `400`, normal case (NOT wide-tracked uppercase monospace), `16px` horizontal padding, NO `/` dividers between nav links, NO floating glass capsule.
- **Horizontal Gutters**: `56px` desktop (`32px` tablet, `20px` mobile); container max-width `1280px–1440px`.
- **Vertical Section Padding**: `140px–160px` desktop (`96px` tablet, `64px` mobile).
- **Primary Button**: Pill `border-radius: 60px`, `padding: 12px 20px`, `font-size: 12–13px`, solid high-contrast inversion (`#FFFFFF`/`#000000` on dark, `#000000`/`#FFFFFF` on light), zero glow, zero gradient.
- **Cards / Technical Panels**: `border-radius: 0px` (sharp corners), `1px` hairline borders, `32px–40px` internal padding.

## 3. Existing Stime Networks Website Inventory

### 3.1 Public & Operational Routes (All Preserved)
| Route | Role | Mode in Reconstruction | Preserved Functionality |
| --- | --- | --- | --- |
| `/` | Homepage | Dual-mode progression matching March 3 capture (Dark `#041414` Hero & Tech → Light `#FAF8F0` Servers & About → Dark `#1A1918`/`#000000` News & Footer) | Bilingual KO/EN, live published reports via Supabase (`loadHomeReports`), 2 server group slots (`/stime-legacy`, `/new-server`), interactive ASCII canvas |
| `/servers` | Server Group Hub | Dark `#041414` intro + Light `#FAF8F0` worlds + Dark `#041414` crossplay | Factual server registry (`THE GREAT WAR` preparing, `SURVIVAL` planned), archive imagery with factual captions |
| `/servers/the-great-war` | Server Detail | Dark `#041414` intro + Light `#FAF8F0` reading layout | Truthful lifecycle/connection state, anchor navigation |
| `/servers/survival` | Server Detail | Dark `#041414` intro + Light `#FAF8F0` reading layout | Truthful planned state, anchor navigation |
| `/stime-legacy` | Server Slot Page | Dark `#041414` ASCII hero + Light `#FAF8F0` slot sections | Reserved overview/rules/connection slots |
| `/new-server` | Server Slot Page | Dark `#041414` ASCII hero + Light `#FAF8F0` slot sections | Reserved independent brand/rules/connection slots |
| `/join` | Connection Guide | Light `#FAF8F0` editorial DocsLayout | Java/Bedrock tabs, honest unpublished connection states, clipboard copy + manual fallback |
| `/rules` | Server Rules | Light `#FAF8F0` editorial DocsLayout | Interactive `RuleMindMap`, `PolicyScope`, appeal links to `/support` |
| `/recovery-guidelines` | Recovery Guidelines | Light `#FAF8F0` editorial DocsLayout | `PolicyScope`, criteria timeline, support CTA |
| `/server-mechanism` | Server Mechanism | Light `#FAF8F0` editorial DocsLayout + dark technical diagram band | `CrossplayBridge compact`, 5-node ViaProxy + Geyser flow |
| `/history` | Server History | Light `#FAF8F0` editorial DocsLayout | Chronological 2023–2026 chapters |
| `/updates` | Website Updates | Light `#FAF8F0` editorial DocsLayout | Chronological changelog entries |
| `/news` | News Archive | Light `#FAF8F0` editorial DocsLayout | Published reports list, empty/error states, refresh button |
| `/[...slug]` (incl. `/News`) | Report Article | Light `#FAF8F0` editorial DocsLayout | Case-sensitive `/News` preservation, Markdown/GFM rendering, scrollable code/tables |
| `/support` | 1:1 Support Portal | Light `#FAF8F0` operational surface | Google OAuth, guest inquiry drawer/code lookup, realtime conversation, admin handoff |
| `/taskboard` | Admin Console | Light `#FAF8F0` operational surface | Admin gate, inquiry reply console, Markdown report editor/publisher |
| `/auth/callback` | OAuth Callback | Light `#FAF8F0` minimal surface | Preserved OAuth redirect & destination validation |
| `/manual` | Unlinked Admin Manual | Light `#FAF8F0` operational reference | Unlinked route preserved (verified by `manual-page.test.mjs`) |
| `/api/telegram/inquiry-alert` | API Route | Server-only (untouched) | Preserved atomic claim & authorization |

### 3.2 Legacy Visual Defects Being Eliminated
The previous iteration (`5c93860`) implemented a generic dark cyber-terminal mockup (`#06090c` everywhere, corner brackets `.frameDecor`, `+` tick marks, uppercase wide-tracked monospace navigation with `/` dividers, glowing teal borders on hero buttons, rounded `16px` SaaS gradient cards, `backdrop-filter: blur()` floating glass cards, and `001 / 002 / 003` decorative section numbering). All of these directly violate Sections 0, 4, 5, 7, 8, 12, and 17 of the Mercury 2 specification and are completely removed in this reconstruction.
