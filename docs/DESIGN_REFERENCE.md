# Design Reference — Stime Networks (Mercury 2 Era Reconstruction)

This document translates the verified March 3, 2026 Mercury 2-era Inception Labs visual architecture into the exact design blueprint for Stime Networks / StimeMC.

## 1. Visual Architecture & Dual-Mode System

The Mercury 2 design language strictly pairs two cohesive visual environments without mixing surface metaphors inside a single section:

1. **Dark Technical Environment (`#041414` / `#000000` / `#1A1918`)**
   - Used for the homepage hero, technical crossplay & architecture showcase, closing community/news showcase, dark code blocks, and site footer.
   - Foreground ink is warm off-white `#FAF8F0` / `#FFFFFF` with muted secondary text at `rgba(250, 248, 240, 0.68)`.
   - Hairline borders use `rgba(255, 255, 255, 0.10)`.
   - Cyan (`#18C4C3`) serves as the high-precision technical signal (hero keyword block, active data indicators, parallel flow nodes, ASCII computational highlights).

2. **Light Warm Paper Editorial Environment (`#FAF8F0` / `#F5F3EB`)**
   - Used for editorial storytelling bands on the homepage (Server Group showcase, Server Family registry, Stime History & Research foundation) and for all reading, guide, policy, news, and operational pages (`/join`, `/rules`, `/recovery-guidelines`, `/history`, `/updates`, `/news`, `/[...slug]`, `/server-mechanism`, `/support`, `/taskboard`).
   - Primary foreground ink is `#000000` / `#2B2A29`, secondary muted ink is `#575551` (contrast ≥ 6.4:1 on `#FAF8F0`), subtle surface panels use `#F5F3EB`, cool technical tints use `#EFF9F9`, and dividers use `rgba(0, 0, 0, 0.10)`.
   - Orange (`#F0783D`) marks product/server family eyebrows and spec markers; muted teal (`#159999`) marks foundation/documentation eyebrows and inline editorial links.

## 2. Header & Navigation (`Navbar.tsx`)

- **Height**: `64px` fixed (`--nav-height: 64px`), horizontal inset `56px` desktop (`32px` tablet, `20px` mobile), max-width `1440px`.
- **Mode Awareness**:
  - Over the dark homepage hero (at top) and dark hero pages: transparent over `#041414` (becoming solid `#041414` with `1px solid rgba(255, 255, 255, 0.10)` bottom hairline on scroll), `#FAF8F0` links, crisp `#FAF8F0` pill primary action with `#041414` text.
  - On warm-paper editorial pages (and when scrolled into light sections): solid `#FAF8F0` surface with `1px solid rgba(0, 0, 0, 0.10)` bottom hairline, `#000000` / `#2B2A29` links, `#000000` pill primary action with `#FFFFFF` text.
- **Typography & Restraint**:
  - Brand identity: minimal geometric diamond mark + clean `Stime Networks` wordmark (`15px`, weight `400`, zero wide uppercase tracking).
  - Primary nav links: `12px–13px` Inter `400`, normal sentence case, `16px` horizontal padding, **zero `/` dividers**, **zero decorative header rule**, **zero glass capsule**, **zero glow**.
  - Single pill CTA (`border-radius: 60px`, `padding: 10px 20px`, `font-size: 12px`) linking to `/join`.
  - Preserved `KO / EN` language switch and accessible mobile drawer (`inert` background, focus trap, Escape return).

## 3. Homepage Composition & Section Mapping

Following the exact March 3, 2026 homepage progression:

| Section | Surface Mode | Inception Labs Reference Role | Stime Networks Reconstruction |
| --- | --- | --- | --- |
| **1. Hero (`Hero.tsx`)** | Dark `#041414` | Left-aligned `64px` H1 with `#18C4C3` highlight block, `17px` subtitle, pill CTA; right 50% full-bleed real-time ASCII canvas | Left-aligned `64px` headline (with `#18C4C3` highlight on `Stime`), `17px` StimeMC Rust/custom-protocol description, crisp pill actions (`Explore servers`, `Connection guide`); right/lower real-time morphing WebGL2 ASCII sculpture (`hero-morph` starting on `blocks` Minecraft totem, 50% MC sequence share across 6 forms + persistent peripheral voxel clusters) |
| **2. Engineering & Crossplay (`HomeTechnology.tsx`)** | Dark `#041414` | Split ASCII canvas + editorial statement; "The diffusion difference" parallel flow diagram + 3 sharp-cornered `#041414` technical cards (`40px` padding, `1px` hairlines) | Left-aligned `48px` heading + right description; clean Rust Native Core + Custom Protocol parallel comparison diagram (no external ViaProxy/Geyser hops; sharp `#18C4C3` & `#082020` blocks on hairline tracks); 3 sharp-cornered `#041414` technical pillars (Rust Native Core, In-House Java × Bedrock Protocol, Zero Client Mods) paired with live ASCII wave canvas |
| **3. Server Group & Worlds (`HomeServers.tsx`)** | Light `#FAF8F0` | "Build the future..." `#F5F3EB` sharp panels with embedded ASCII canvases | Transition to warm paper `#FAF8F0`; orange sentence-case eyebrow (`Server Structure`), `48px` `#2B2A29` heading; 2 sharp-cornered `#F5F3EB` architectural server slot panels (`Stime Legacy` -> `/stime-legacy` and `New Server / ???` -> `/new-server`) each with an embedded live ASCII canvas (`voxel` / `blocks`), structured overview/rules/connection status rows, and pill route button |
| **4. Architecture & Performance (`HomeAbout.tsx`)** | Light `#FAF8F0` | "Led by visionary AI researchers" teal-eyebrow 2-column layout (left heading + lead + teal pill CTA; right hairline-divided rows with `Read more >`) | Teal sentence-case eyebrow (`Architecture & Performance`), asymmetric 2-column layout: left `48px` heading + Rust core & custom protocol lead + pill CTA (`/server-mechanism`) and `/history` link; right hairline-divided 3-item performance design principles (`PROTOCOL`, `RUST CORE`, `VERIFIED`) linking to `/server-mechanism` |
| **5. News & Closing (`HomeNews.tsx`)** | Dark `#1A1918` → `#000000` | "Loved by leaders..." + "Enterprise-grade..." dark band with white pill CTA, hairline grid, right ASCII canvas, and 3 accent-ticked closing columns | Dark `#1A1918` / `#000000` ground; `48px` `#FAF8F0` heading + white pill CTA (`/news`); hairline-divided latest published report rows (preserving empty & error states); closing dark statement paired with ambient ASCII canvas (`emblem`) + 3 open hairline columns with `2px` vertical cyan/orange/indigo accent ticks linking to `/join`, `/rules`, `/updates` |
| **6. Footer (`Footer.tsx`)** | Dark `#000000` | Restrained dark footer with brand summary, clean link columns, bottom copyright | `#000000` ground, `1px solid rgba(255,255,255,0.10)` top border, clean `Stime Networks` lockup, 5 navigation groups (mobile native disclosures), restrained legal row |

## 4. Subpage Visual System

- **Editorial & Documentation Pages (`/join`, `/rules`, `/recovery-guidelines`, `/history`, `/updates`, `/news`, `/[...slug]`, `/server-mechanism`)**:
  - Warm paper `#FAF8F0` ground, `#F5F3EB` subtle callout/sidebar containers, sharp `0px` panel corners (and `60px` pill CTAs), `1px solid rgba(0,0,0,0.10)` hairlines, `#000000` / `#2B2A29` headings at weight `400` (`Kmr Apparat` → `Inter` controlled fallback), `15–17px` body copy, `Geist Mono` strictly for versions, dates, command snippets, and technical readouts.
  - Dark `#041414` code blocks (`pre`) and compact technical diagrams where technical emphasis is needed.
- **Server Hub & Detail Pages (`/servers`, `/servers/the-great-war`, `/servers/survival`, `/stime-legacy`, `/new-server`)**:
  - Dark `#041414` masthead with real-time ASCII canvas (for slot pages) or framed archival imagery with factual captions, transitioning cleanly into warm paper `#FAF8F0` reading columns and hairline-divided specification sections.
- **Operational Pages (`/support`, `/taskboard`, `/auth/callback`, `/manual`)**:
  - Warm paper `#FAF8F0` canvas, `#F5F3EB` secondary list/panel surfaces, `#FFFFFF` / `#FAF8F0` form controls with `1px solid rgba(0,0,0,0.16)` crisp borders, `#000000` primary actions, `#159999` focus outlines, preserving every existing interactive contract, container query, and security boundary.

## 5. Strictly Excluded Elements (Per Section 17)
- Zero viewport corner brackets (`.frameDecor`) or `+` crosshairs.
- Zero `001 / 002 / 003` decorative section numbering.
- Zero `/` separators between desktop navigation links.
- Zero glowing neon borders, gradient CTA fills, or `backdrop-filter: blur()` floating glass cards.
- Zero decorative rounded `16px` dark SaaS cards.
- Zero excessive uppercase monospace typography on headings, navigation, or buttons.
