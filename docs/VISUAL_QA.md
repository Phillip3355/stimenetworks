# Visual Quality Assurance — Mercury 2 Era Reconstruction

Audit Date: 2026-11-24
Verification Browser: Headless Chromium 1254 (WebGL2 SwiftShader + CDP)
Evidence Directory: `docs/verification/mercury2-reconstruction/`

## 1. Acceptance Tolerance Audit (1440×900 Reference Viewport)

| Element / Property | Historical Reference (March 3, 2026 / Spec) | Implemented Measured Value | Deviation | Status |
| --- | --- | --- | --- | --- |
| Header height | `64px` (spec fallback) | `64px` | `0px` (≤ 4px) | PASS |
| Desktop horizontal left gutter | `56px` (measured `x: 56px` on March 3 H1) | `56px` (`gutterLeft: 56`, `h1Left: 56`) | `0px` (≤ 4px) | PASS |
| Navigation link font size | `12px` | `12px` | `0px` (≤ 1px) | PASS |
| Primary CTA border radius | `60px` | `60px` | `0px` (≤ 2px) | PASS |
| Hero H1 font size / line-height | `64px / 64px` (`1.0`) | `64px / 64px` | `0px` (≤ 1px) | PASS |
| Hero H1 weight | `375` (`400` Inter controlled fallback) | `400` | Controlled fallback | PASS |
| Hero H1 foreground color | `#FAF8F0` (`rgb(250, 248, 240)`) | `rgb(250, 248, 240)` | Exact match | PASS |
| Hero background | `#041414` (`rgb(4, 20, 20)`) | `rgb(4, 20, 20)` | Exact match | PASS |
| Light editorial section background | `#FAF8F0` (`rgb(250, 248, 240)`) | `rgb(250, 248, 240)` | Exact match | PASS |
| Closing dark section background | `#1A1918` (`rgb(26, 25, 24)`) | `rgb(26, 25, 24)` | Exact match | PASS |
| Footer background | `#000000` (`rgb(0, 0, 0)`) | `rgb(0, 0, 0)` | Exact match | PASS |
| Technical & editorial card radius | `0px` (sharp corners) | `0px` | `0px` (≤ 2px) | PASS |
| ASCII rotation / hold / morph timings | `22.0s` / `4.8s` / `2.7s` (tuned 1:1 wall-clock motion) | `22.0s` / `4.8s` / `2.7s` (`speed: 1.0`) | `0%` (exact) | PASS |
| Hover transition duration | `180ms` | `180ms` | `0%` | PASS |
| Console / runtime errors | `0` | `0` | Exact match | PASS |

## 2. Multi-Viewport Responsive Matrix (Section 15)

| Viewport | Gutter | Hero H1 Size | Horizontal Overflow | ASCII Renderer | Status |
| --- | --- | --- | --- | --- | --- |
| `1920×1080` | centered (`1328px` cap) | `64px` | `false` (`scrollWidth: 1912`) | `webgl` (5 canvases) | PASS |
| `1440×900` | `56px` | `64px` | `false` (`scrollWidth: 1432`) | `webgl` (5 canvases) | PASS |
| `1280×800` | `56px` | `64px` | `false` (`scrollWidth: 1272`) | `webgl` (5 canvases) | PASS |
| `1024×768` | `32px` | `48px` | `false` (`scrollWidth: 1016`) | `webgl` (5 canvases) | PASS |
| `768×1024` | `32px` | `48px` | `false` (`scrollWidth: 760`) | `webgl` (5 canvases) | PASS |
| `390×844` | `20px` | `40px` | `false` (`scrollWidth: 390`) | `webgl` (5 canvases) | PASS |
| `360×800` | `20px` | `40px` | `false` (`scrollWidth: 360`) | `webgl` (5 canvases) | PASS |

- **`prefers-reduced-motion: reduce`** (1440×900): Verified `data-ascii-renderer="static"` renders a crisp, high-resolution deterministic Canvas 2D ASCII sculpture preserving identical hero composition without continuous animation.

## 3. Subpage Consistency Audit (1440×900 Desktop & 390×844 Mobile)

All audited subpages rendered with `0` horizontal overflow at both `1440px` and `390px`, warm-paper `#FAF8F0` body ground (`rgb(250, 248, 240)`), and exact Mercury 2 typography & pill CTA scales:
- `/servers` (`56px` dark masthead H1 → warm paper world panels → dark crossplay band)
- `/stime-legacy` (`56px` dark ASCII masthead H1 → warm paper slot sections)
- `/join` (`48px` warm paper DocsLayout H1, Java/Bedrock tabs, honest unpublished states)
- `/rules` (`48px` warm paper DocsLayout H1, interactive `RuleMindMap`, `PolicyScope`)
- `/history` (`48px` warm paper DocsLayout H1, chronological chapters)
- `/news` (`48px` warm paper DocsLayout H1, preserved empty/error states)
- `/server-mechanism` (`48px` warm paper DocsLayout H1, compact crossplay bridge)
- `/support` (`48px` warm paper portal H1, Google login & guest inquiry flows)

## 4. Defects Caught & Resolved During Visual QA Loop

1. **Round 1 Defect — WebGL Premultiplied Alpha Cell Fill**: Initial WebGL screenshots revealed solid teal/white rectangular blocks behind ASCII glyphs because `gl_FragColor = vec4(finalColor, alpha)` emitted unpremultiplied RGB while the WebGL compositor defaulted to `premultipliedAlpha: true`.
   - **Resolution**: Switched fragment output to premultiplied alpha (`gl_FragColor = vec4(finalColor * alpha, alpha)`), increased glyph atlas tile resolution to `48×72px` (`600 48px "Geist Mono"`), and refined coverage contrast. Round 2 screenshots verified razor-sharp individual glyphs on both `#041414` dark and `#FAF8F0` warm paper surfaces.
2. **Round 1 Defect — Canvas Intrinsic Height Inflation**: Setting `canvas.height` to DPR-scaled pixel dimensions inflated the CSS Grid hero row height to `1373px` on a `900px` viewport.
   - **Resolution**: Positioned `<canvas>` with `position: absolute; inset: 0` inside an `overflow: hidden; position: relative` wrapper in `AsciiBackground.tsx`. Round 2 measured hero stage height at exactly `836px` (`900px - 64px` header).
3. **Round 1 Defect — Support Card Korean Orphan Character**: `"구글 로그인으로 시작하기"` wrapped `"기"` onto a second line on `/support`.
   - **Resolution**: Added `word-break: keep-all` to `.timelineTitle` in `functional.module.css`. Round 2 verified clean Korean word wrapping (`구글 로그인으로 / 시작하기`).

## 5. Summary of Remaining Documented Differences from Historical Reference

1. **Display Typeface**: Locally hosted `Inter` (weight `400`) is used as the controlled fallback for proprietary `KMR Apparat Book` (weight `375`) per Section 5.1 licensing rules.
2. **Stime Networks Brand, Bilingual Content & Truthful Registry**: All copy, routes, server group slots (`Stime Legacy` private-leaning, `New Server` pre-launch `???`), Rust native core & custom protocol architecture documentation, and live support/report workflows reflect authentic Stime Networks / StimeMC content in Korean (`ko`) and English (`en`).
3. **Original Real-Time Morphing ASCII System**: Replaces Inception Labs' proprietary graphics with an independent WebGL2/Canvas 2D raymarched SDF ASCII renderer featuring continuous `22.0s` spatial rotation (`1.0x` wall-clock pacing) and smooth geometric morphing across 6 Stime computational forms (including `voxel` and `blocks`, with the hero starting on `blocks` alongside persistent peripheral voxel clusters).
4. **Omitted Reference-Specific Marketing Widgets**: Per Sections 8.2 & 13, Inception's top launch promo bar, interactive AI chat prompt box, partner logo marquee, and synthetic LLM token-per-second benchmark charts are omitted rather than fabricated.
5. **Captured Evidence Files**:
   - `docs/verification/mercury2-reconstruction/home-hero-1440.png` (Korean desktop hero)
   - `docs/verification/mercury2-reconstruction/home-hero-en-1440.png` (English desktop hero)
   - `docs/verification/mercury2-reconstruction/home-hero-768.png` (Tablet hero)
   - `docs/verification/mercury2-reconstruction/home-hero-390.png` (Mobile hero)
   - `docs/verification/mercury2-reconstruction/home-reduced-motion-1440.png` (Reduced-motion static ASCII)
   - `docs/verification/mercury2-reconstruction/home-full-1440.png` (Full homepage 1440px)
   - `docs/verification/mercury2-reconstruction/page-join-1440.png`, `page-rules-1440.png`, `page-history-1440.png`, `page-stime-legacy-1440.png`, `page-support-1440.png`
   - `docs/verification/mercury2-reconstruction/qa-report.json`
