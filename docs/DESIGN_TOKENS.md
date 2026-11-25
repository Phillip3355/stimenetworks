# Design Tokens — Mercury 2 Era System

Every token below is implemented centrally in `app/styles/main.css` and documented by provenance:
- **[Measured]**: Directly extracted from the authentic March 3, 2026 Wayback Machine capture (`20260303143650`).
- **[Secondary]**: Verified from OpenDesignMD `inceptionlabs-ai/DESIGN.md`.
- **[Fallback]**: Controlled specification fallback from `docs/mercury2-reconstruction-spec.md`.

## 1. Color Tokens

### Light Environment (Warm Paper Editorial)
| CSS Custom Property | Value | Provenance | Usage |
| --- | --- | --- | --- |
| `--m2-light-canvas` | `#FAF8F0` | Measured + Secondary | Primary light page & section canvas |
| `--m2-light-surface` | `#F5F3EB` | Secondary + Fallback | Secondary warm paper panels, card interiors |
| `--m2-light-surface-cool` | `#EFF9F9` | Measured + Secondary | Tertiary cool highlight surface |
| `--m2-light-ink` | `#000000` | Secondary + Fallback | Primary high-contrast ink, light-mode primary CTA background |
| `--m2-light-ink-secondary` | `#2B2A29` | Measured + Secondary | Editorial headings and primary body text |
| `--m2-light-muted` | `#575551` | Fallback (AA contrast ≥ 6.4:1 on `#FAF8F0`) | Captions, metadata, secondary labels |
| `--m2-light-hairline` | `rgba(0, 0, 0, 0.10)` | Secondary + Fallback | Standard 1px borders and dividers |
| `--m2-light-hairline-strong` | `rgba(0, 0, 0, 0.20)` | Fallback | Interactive outlines, form inputs, emphasized dividers |

### Dark Environment (Deep Technical)
| CSS Custom Property | Value | Provenance | Usage |
| --- | --- | --- | --- |
| `--m2-dark-canvas` | `#000000` | Secondary + Fallback | Pure black ground (footer, deep closing) |
| `--m2-dark-surface` | `#041414` | Measured + Secondary | Primary dark technical ground (hero, technology band, technical cards) |
| `--m2-dark-surface-elevated` | `#081E1E` | Measured (adjacent dark card tint) | Subtle interactive block elevation inside `#041414` |
| `--m2-dark-warm` | `#1A1918` | Measured | Closing editorial dark band surface |
| `--m2-dark-ink` | `#FAF8F0` | Measured | Primary warm-white display text on dark surfaces |
| `--m2-dark-white` | `#FFFFFF` | Secondary + Fallback | Pure white primary text and dark-mode primary button background |
| `--m2-dark-muted` | `rgba(250, 248, 240, 0.68)` | Measured | Secondary prose and metadata on dark surfaces |
| `--m2-dark-subtle` | `rgba(250, 248, 240, 0.48)` | Measured | Quiet labels and timestamps on dark surfaces |
| `--m2-dark-hairline` | `rgba(255, 255, 255, 0.10)` | Measured + Secondary | Standard 1px borders on dark surfaces |
| `--m2-dark-hairline-strong` | `rgba(255, 255, 255, 0.22)` | Fallback | Secondary button outlines and active dark borders |

### Accent Palette
| CSS Custom Property | Value | Provenance | Usage |
| --- | --- | --- | --- |
| `--m2-cyan` | `#18C4C3` | Measured + Secondary | Primary dark-mode technical accent, hero highlight block, active data bar, ASCII highlight |
| `--m2-cyan-muted` | `#159999` | Measured + Secondary | Light-mode teal eyebrow, editorial links, hover states |
| `--m2-teal-alt` | `#17C4C4` | Secondary + Fallback | Alternate teal for ASCII spatial fields |
| `--m2-teal-deep` | `#127575` | Measured | High-contrast accessible teal on light `#FAF8F0` (`≥ 5.2:1`) |
| `--m2-indigo` | `#7674FF` | Measured + Secondary | Secondary accent in ASCII illustrations and technical highlights |
| `--m2-orange` | `#F0783D` | Measured + Secondary | Warm editorial eyebrow, spec dots, ASCII highlights (never universal CTA) |
| `--m2-gold` | `#F3C719` | Measured | Closing keyword highlight & subtle ASCII rim tone |

### Semantic Compatibility Aliases (Light Default for Shared Subpages)
Legacy CSS custom property names (`--color-canvas`, `--color-surface`, `--color-ink`, `--color-body`, `--color-hairline`, `--color-primary`, `--color-on-primary`, `--color-accent`, etc.) are mapped to the **Light Warm Paper** Mercury 2 tokens at `:root` so every shared documentation, support, and operational surface renders cleanly on `#FAF8F0` with zero legacy dark `#06090c` bleed, while dark bands explicitly scope dark tokens via `.surfaceDark` / `--m2-dark-*`.

## 2. Typography Tokens

| Token | Family | Desktop Size | Tablet Size | Mobile Size | Weight | Line Height | Letter Spacing | Provenance |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `--type-hero` | Inter (Kmr Apparat fallback) | `64px` | `48px` | `40px` | `400` (`375` ref) | `1.0` | `-0.02em` | Measured + Fallback |
| `--type-section` | Inter (Kmr Apparat fallback) | `56px` | `44px` | `36px` | `400` (`375` ref) | `1.15` | `-0.015em` | Secondary + Fallback |
| `--type-subsection` | Inter (Kmr Apparat fallback) | `48px` | `38px` | `32px` | `400` (`375` ref) | `1.1` | `-0.015em` | Measured |
| `--type-feature` | Inter (Kmr Apparat fallback) | `28px` | `24px` | `22px` | `400` (`375` ref) | `1.35` | `-0.01em` | Secondary + Fallback |
| `--type-body-lg` | Inter | `17px` | `16px` | `16px` | `400` | `1.7` | `0` | Measured + Secondary |
| `--type-body` | Inter | `15px` | `15px` | `15px` | `400` | `1.75` (`1.93` editorial) | `0` | Secondary + Fallback |
| `--type-body-md` | Inter | `15px` | `15px` | `15px` | `500` | `1.25` | `0` | Secondary |
| `--type-label` | Inter | `13px` | `13px` | `13px` | `500` | `1.15` | `0` | Secondary |
| `--type-nav` | Inter | `12px` | `12px` | `13px` | `400` | `1.2` | `0` | Secondary + Fallback |
| `--type-metric` | Geist Mono | `28px` | `24px` | `22px` | `400` | `1.0` | `0` | Secondary |
| `--type-legal` | Inter | `13px` | `13px` | `13px` | `400` | `1.7` | `0` | Secondary |

## 3. Spacing, Layout & Shape Tokens (2px Base Unit)

| Token | Value | Provenance |
| --- | --- | --- |
| `--space-unit` | `2px` | Secondary + Fallback |
| `--space-1` .. `--space-12` | `2px, 4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px, 56px, 64px` | Secondary + Fallback |
| `--section-py-desktop` | `160px` (`140px` measured compact bands) | Measured + Fallback |
| `--section-py-tablet` | `96px` | Secondary + Fallback |
| `--section-py-mobile` | `64px` | Secondary + Fallback |
| `--gutter-desktop` | `56px` | Measured + Secondary |
| `--gutter-tablet` | `32px` | Fallback |
| `--gutter-mobile` | `20px` | Measured + Secondary |
| `--container-max` | `1440px` (`1320px` inner reading cap) | Measured + Fallback |
| `--nav-height` | `64px` | Fallback |
| `--radius-panel` | `0px` (sharp technical cards & editorial panels) | Measured + Secondary |
| `--radius-control` | `4px` (form inputs only) | Fallback |
| `--radius-pill` | `60px` (primary & secondary pill buttons) | Measured + Secondary |
| `--motion-hover` | `180ms cubic-bezier(0.22, 1, 0.36, 1)` | Fallback |
