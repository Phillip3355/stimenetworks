# STIME NETWORKS — STRICT MERCURY 2 ERA DESIGN RECONSTRUCTION

## 0. ABSOLUTE DESIGN DIRECTIVE

Completely redesign the existing Stime Networks website using the Mercury 2-era Inception Labs website as the exclusive visual reference.

This is a reference-driven visual reconstruction project, not an open-ended creative design task.

Do not create a website that is merely inspired by Inception Labs. Reconstruct its visual design language, composition, typography, spacing, graphical treatment, component styling, interaction patterns, and motion behavior with the highest achievable fidelity.

The intended result should visually resemble the Mercury 2-era Inception Labs website adapted to Stime Networks and its Minecraft-related products, services, and content.

Do not introduce an independent visual identity beyond the necessary replacement of brand-specific assets and content.

Do not combine the reference with Ollama, Linear, Vercel, Apple, OpenAI, Anthropic, or any other design system.

All previous design instructions, generated mockups, terminal-inspired concepts, and alternative visual directions are superseded by this specification.

The historical visual reference takes absolute priority over your own design preferences.

## 1. AUTHORITATIVE REFERENCE MATERIAL

### 1.1 Primary Reference

The Inception Labs marketing website during the Mercury 2 launch period, beginning February 24, 2026.

Official website: https://www.inceptionlabs.ai/
Official Mercury 2 announcement: https://www.inceptionlabs.ai/blog/introducing-mercury-2
Historical archive: https://web.archive.org/web/20260301000000/https://www.inceptionlabs.ai/

Search for working archived captures from February 24 through April 2026. If necessary, expand the search to the subsequent Mercury 2 marketing period, prioritizing captures from before later major product redesigns.

### 1.2 Secondary Design Reference

- https://opendesignmd.com/designs/inceptionlabs-ai/
- Machine-readable design reference: https://opendesignmd.com/designs/inceptionlabs-ai/DESIGN.md
- Additional reference: https://design.withfudge.com/share/inceptionlabs.ai-design
- Design studio reference: https://reboot.studio/

Use the documented Mercury 2 and Mercury Edit visual materials to recover missing design details.

### 1.3 Reference Priority

When reference sources disagree, apply the following priority:

1. Authentic Mercury 2 launch-period website captures.
2. Recorded interactions and screen recordings from the same period.
3. Screenshots of the Mercury 2-era marketing website.
4. Extracted visual properties from corresponding archived pages.
5. The documented Inception Labs design system.
6. Explicit fallback implementation values provided in this specification.

The current Inception Labs website must not automatically override historical references. Do not silently substitute a newer Mercury 3 or Mercury Voice redesign for the intended Mercury 2-era website. If an exact historical reference cannot be recovered, document the missing evidence and use the closest verified Mercury 2-era material. Never claim historical pixel-perfect fidelity without supporting reference captures.

## 2. MANDATORY REFERENCE ANALYSIS

Before modifying the existing website, perform a comprehensive visual audit of the target reference. Use browser automation, developer tools, screenshots, archived pages, computed styles, and publicly accessible visual materials where available.

Capture or reconstruct the following: full-page desktop screenshots, individual viewport screenshots, mobile screenshots, tablet screenshots, navigation appearance and behavior, hero composition, section boundaries, content container widths, horizontal alignment, vertical spacing, text wrapping, typography measurements, button dimensions, border thickness, corner radii, background colors, foreground colors, illustration placement, ASCII character density, ASCII character dimensions, animation duration, animation speed, graphic transformation behavior, hover states, scroll-triggered behavior, footer composition.

Inspect the computed styles instead of guessing measurements from appearance whenever possible. Extract the actual visual properties into a local design reference document. Create the following files or their equivalent within the existing project documentation structure: DESIGN_REFERENCE.md, DESIGN_TOKENS.md, MOTION_REFERENCE.md, REFERENCE_AUDIT.md, VISUAL_QA.md.

Record which values were directly measured, which were obtained from secondary references, and which are implementation fallbacks. Do not begin production UI implementation until the reference audit and design tokens are established.

## 3. VISUAL IDENTITY

The website must communicate the same visual characteristics as the Mercury 2-era reference: technical precision, editorial sophistication, restrained typography, generous negative space, computational artwork, high-quality generative graphics, clear visual hierarchy, minimal interface decoration, carefully controlled color, calm and deliberate motion.

The website must not resemble a conventional Minecraft server website. It must not resemble a gaming launcher, gaming dashboard, terminal emulator, cyberpunk interface, or generic technology startup template. The visual presentation should feel like a research-oriented technology company presenting a carefully engineered product. Minecraft-related content must be presented through this established visual language rather than through traditional gaming aesthetics. Do not use Minecraft-style visual conventions unless they are represented through reference-compatible ASCII artwork.

## 4. COLOR SYSTEM

Use the Mercury 2-era reference palette as the default color system. Do not invent a new palette based on existing Stime colors.

### 4.1 Light Environment

- Primary canvas: #FAF8F0
- Secondary warm surface: #F5F3EB
- Primary foreground: #000000
- Secondary foreground: #2B2A29
- Tertiary cool surface: #EFF9F9
- Hairline borders: rgba(0, 0, 0, 0.10)

The light background must resemble warm, slightly tinted paper. Do not replace it with pure white, cool gray, blue-gray, or a generic SaaS background.

### 4.2 Dark Environment

- Primary canvas: #000000
- Secondary technical surface: #041414
- Primary foreground: #FFFFFF
- Cyan accent: #18C4C3
- Muted cyan: #159999
- Alternate teal: #17C4C4
- Hairline borders: rgba(255, 255, 255, 0.10)

Dark surfaces must retain a precise, almost-black technical appearance. Do not replace black with a navy gradient or standard gray dark-mode palette.

### 4.3 Secondary Accent Colors

- Indigo: #7674FF
- Orange: #F0783D

Use these colors selectively within ASCII illustrations, data visualization, or clearly defined product-specific accents. Do not distribute accent colors randomly throughout the interface. Do not use orange or indigo as universal CTA colors.

### 4.4 Color Application Rules

- Preserve the reference's distinction between light editorial surfaces and dark technical surfaces.
- Follow the recovered homepage's actual section color sequence.
- Do not alternate section colors arbitrarily.
- Do not introduce additional color themes.
- Do not implement a theme toggle unless one already exists or the reference explicitly requires one.
- Avoid decorative gradients on buttons, navigation bars, and cards.
- Color variation within computational artwork is permitted when supported by the reference.
- Do not apply colorful ambient lighting around the interface.

If a verified historical capture establishes different values, replace these fallback tokens with the measured historical values.

## 5. TYPOGRAPHY

Typography is a primary design requirement. The typography must not be replaced with a generic modern font system selected by the implementation agent.

### 5.1 Display Typeface

Preferred typeface: Kmr Apparat. Preferred display weight: 375. Use the correct licensed font files if available. Do not download, redistribute, or embed proprietary font files without an appropriate license. If Kmr Apparat cannot be legally obtained, use Inter with a variable weight of 400 as the controlled fallback. Match the reference's text dimensions, line breaks, optical weight, and letter spacing as closely as possible. Do not use a heavy, bold, condensed, futuristic, or geometric gaming font.

### 5.2 Body Typeface

Use Inter. Default weight: 400. Emphasized weight: 500. Avoid unnecessary use of 600, 700, or heavier weights.

### 5.3 Technical Typeface

Use Geist Mono. Restrict monospace typography to: numerical metrics, technical information, server addresses where appropriate, benchmark displays, computational visualizations, ASCII graphics. Do not use monospace typography for all navigation, headings, paragraphs, or buttons.

### 5.4 Typography Scale

Use the following desktop values as the initial reference-derived scale:

| Role | Font size | Weight | Line height |
| --- | --- | --- | --- |
| Hero heading | 64px | 375 | 1.0 |
| Major section heading | 56px | 375 | 1.2 |
| Subsection heading | 48px | 375 | 1.1 |
| Feature heading | 28px | 375 | 1.5 |
| Large body text | 17px | 400 | 1.7 |
| Standard body text | 15px | 400 | 1.93 |
| Medium body text | 15px | 500 | 1.2 |
| Small label | 13px | 500 | 1.1 |
| Navigation | 12px | 400 | 1.2 |
| Technical metric | 28px | 400 | 1.0 |
| Legal text | 13px | 400 | 1.7 |

These values are controlled starting points, not permission to ignore verified historical measurements. Use zero or reference-matched letter spacing. Do not introduce wide uppercase tracking across the entire interface. Headings should feel refined, natural, and relatively lightweight rather than aggressive or oversized. Preserve the reference's intentional line breaks where equivalent content lengths allow.

## 6. SPACING AND LAYOUT

Negative space is an essential component of the design. Do not compress the interface to fit more information above the fold.

### 6.1 Spacing System

Use a 2px base spacing unit. Establish consistent spacing tokens based on this unit.

Default section spacing: Desktop 160px vertical padding; Tablet 96px vertical padding; Mobile 64px vertical padding.

Default horizontal page gutters: Desktop 56px; Tablet 32px; Mobile 20px.

Determine the actual maximum content width from the historical reference. If it cannot be recovered, use a 1440px maximum content width with centered alignment.

### 6.2 Layout Rules

- Use large, open compositions.
- Preserve intentional empty areas.
- Align related components to a consistent underlying grid.
- Maintain generous separation between major sections.
- Avoid unnecessary visible grid lines.
- Use full-width backgrounds where the reference uses them.
- Avoid placing every piece of content inside a card.
- Do not add floating decorative panels.
- Do not add unnecessary frames around the viewport.
- Do not fill empty areas with labels, badges, patterns, or icons.

Whitespace must remain intentional whitespace. Do not treat empty space as an unfinished design problem.

## 7. HEADER AND NAVIGATION

Reconstruct the navigation from the verified Mercury 2-era reference. The header must be visually lightweight and integrated into the surrounding page.

Required Composition: Stime brand identity, existing primary navigation destinations, a single prominent primary action, responsive mobile navigation.

Preserve the reference's actual alignment and proportions. If precise measurements are unavailable, use: Header height 64px; horizontal page inset 56px on desktop; navigation link font size 12px; navigation link horizontal padding 16px; primary action padding 12px vertical and 20px horizontal; primary action border radius 60px.

Use normal text links without individual boxes. Do not add a full-width floating glass navigation capsule. Do not apply a large blurred background. Do not add decorative separators between every navigation item. Do not add a thick header border. Do not use glowing navigation buttons. Sticky behavior must match the recovered reference or preserve necessary existing functionality without introducing new visual decoration.

## 8. HERO SECTION

The hero section must reproduce the compositional principles of the Mercury 2-era Inception Labs homepage. It is the most important visual area of the redesign.

### 8.1 Composition

Use the reference's measured layout, including: heading position, text alignment, graphic alignment, relationship between foreground and artwork, heading width, description width, CTA position, top and bottom whitespace, relative graphic scale. Replace Inception-specific branding and copy with equivalent existing Stime content. Do not invent a different layout because it seems more appropriate for a Minecraft server.

If the exact hero geometry cannot be recovered, use the following controlled fallback:
- Hero minimum height: one viewport minus the header.
- Main text aligned to the left content gutter.
- Text block maximum width: 520px.
- Headline size: 64px.
- Description size: 17px.
- Heading-to-description spacing: 24px.
- Description-to-action spacing: 32px.
- CTA gap: 12px.
- Primary artwork concentrated toward the right and lower portions of the hero.
- Background artwork extending beyond its primary visual bounds where appropriate.

### 8.2 Content Restrictions

The hero must contain only essential content. Do not introduce: a fixed server information bar, a row of feature cards, a statistics dashboard, multiple promotional banners, large announcement badges, redundant navigation shortcuts, decorative section numbering, terminal-style coordinates, unnecessary status indicators. The first viewport must remain spacious. Scrolling must reveal the remaining website content. Do not force the entire homepage into a single viewport.

## 9. ASCII ART — PRIMARY VISUAL SYSTEM

ASCII artwork is the defining graphical feature of this project. This requirement is not optional. Do not interpret ASCII as a minor decorative effect, text animation, or generic particle background. Reconstruct the Mercury 2-era reference's computational illustration aesthetic.

### 9.1 Fundamental Visual Characteristics

All ASCII illustrations must be composed of visible textual glyphs. Characters must form coherent visual structures through controlled variations in character density, character brightness, character selection, color, position, spatial distribution, surface orientation, depth. The artwork must display recognizable volume, curvature, silhouettes, internal structure, and negative space. Individual glyphs should remain distinguishable. The overall object should become clear when viewed from a normal viewing distance. The final result must feel like high-resolution computational artwork rendered using characters, not like a low-resolution terminal screenshot.

### 9.2 Character System

Use a monospace glyph atlas. Recommended initial character ramp, ordered approximately by visual density: `" .,:;i!lI+*?xX#%&@"`. Adjust the ramp using measured glyph coverage. Do not select characters randomly without considering their visual density. Do not use rows of arbitrary binary digits as the primary visual style. Avoid a single repeated character across the entire illustration. If authentic references show a different character vocabulary, reproduce that vocabulary.

### 9.3 Graphic Geometry

Use continuous and spatially coherent forms. Suitable underlying geometries include: spheres, toroids, smooth parametric surfaces, volumetric clouds, flowing wave structures, organic particle formations, procedural terrain, abstract three-dimensional objects, original Stime-related symbolic structures. The geometry must be rendered through the ASCII system. Do not display the underlying solid 3D mesh as the finished illustration. Avoid conventional low-poly graphics, wireframe cubes, Minecraft screenshots, or pixel-art landscapes as substitutes.

### 9.4 Rendering Density

Measure the reference's actual character size and spacing whenever possible. If unavailable, begin with: Desktop character font size 7–9 CSS pixels; Mobile character font size 5–7 CSS pixels; character cell width approximately 0.6 times the font size; character cell height approximately 1.05 times the font size; device pixel ratio cap 1.5; density adjusted according to viewport dimensions and performance. Maintain monospace alignment. Do not introduce irregular random spacing that destroys the computational grid. Do not make the characters so small that the ASCII identity becomes invisible.

### 9.5 Lighting and Depth

Calculate graphical density from meaningful spatial information. Use combinations of: surface normals, directional lighting, ambient light, depth, occlusion, distance fields, procedural noise. Brighter or visually denser glyphs should correspond to the selected lighting and density model. Preserve dark or empty regions inside and around objects. Avoid uniformly dense artwork. Avoid outlining every surface with artificial neon edges. Do not use bloom as the primary method of producing depth.

### 9.6 Color Treatment

Use the reference's cyan, teal, indigo, orange, and neutral tones where appropriate. Color should emerge from the structure of the illustration. Apply controlled variations along surfaces, spatial fields, or local particle regions. Do not use arbitrary rainbow coloring. Do not render the illustration as a continuous smooth gradient that obscures individual characters. ASCII must remain visibly ASCII.

### 9.7 Prohibited Substitutes

The following do not satisfy the ASCII requirement: static AI-generated ASCII-looking images, ordinary PNG background images, animated GIF backgrounds, pre-rendered looping videos, generic star fields, matrix-style falling characters, random text rain, conventional particle effects without glyphs, glowing dots pretending to be characters, standard three-dimensional meshes without ASCII conversion, simple SVG dotted illustrations, low-quality terminal art, a generic ASCII filter applied without visual refinement. Build an actual character-based rendering system.

## 10. ASCII MOTION SYSTEM

The main ASCII artwork must remain alive over time. It must not appear as a static illustration with occasional opacity changes.

### 10.1 Reference Motion

Recover the original animation behavior from available screen recordings, archived implementations, and visual demonstrations. Measure the original rotation speed, movement direction, morphing duration, pause duration, loop behavior, noise evolution, character replacement behavior, graphic entrance animation, scroll response. Reproduce measured behavior before adding any new motion. The requirement for continuously changing shapes is an explicit Stime adaptation when the recovered historical illustration itself is static.

### 10.2 Controlled Fallback Motion

If original timing data is unavailable, implement the following: continuous slow spatial movement, gradual procedural surface deformation, a complete rotation over approximately 40 seconds, shape hold duration of approximately 8 seconds, shape transition duration of approximately 4 seconds, smooth and continuous transition between geometries, low-amplitude animated noise, no abrupt reset at loop boundaries. Use smooth interpolation with continuous first derivatives where practical. Do not introduce rapid rotations or aggressive transitions.

### 10.3 Morphing

Morphing must occur at the geometric or spatial-field level. Do not simulate morphing by fading one static image out and fading another image in. During transitions: 1. Preserve spatial continuity. 2. Gradually deform or redistribute the current structure. 3. Interpolate toward the target geometry. 4. Recalculate glyph density and lighting. 5. Allow characters to settle into the new form. Use stable point correspondence or compatible implicit surfaces to prevent uncontrolled particle jumps. Use deterministic seeds where applicable. Do not allow the entire illustration to collapse into meaningless noise for extended periods.

### 10.4 Character Changes

Character changes must correspond to actual changes in surface lighting, depth, position, or density. Do not randomly replace every glyph on every frame. Reduce temporal flickering through stable sampling, hysteresis, or controlled temporal interpolation. Motion must remain visually calm.

### 10.5 Mouse Interaction

Only reproduce interaction effects supported by the reference or the explicit requirements of this specification. If a subtle pointer response is included, limit it to: maximum spatial displacement of approximately 12px, maximum rotation offset of approximately 3 degrees, smooth interpolation back to the neutral position. Do not scatter particles aggressively when the pointer moves. Do not attach the entire graphic directly to the cursor.

### 10.6 Scroll Interaction

Preserve standard document scrolling. The graphic may respond subtly to scrolling through position, orientation, or density changes. Do not hijack scrolling. Do not introduce mandatory scroll snapping. Do not lock the user into a prolonged animation sequence. Do not add artificial scrolling sections solely to showcase an effect.

## 11. ASCII RENDERING ARCHITECTURE

Preserve the existing project's framework and architecture unless a technical limitation requires a documented change. Implement the ASCII renderer as an isolated and reusable graphical system.

Preferred implementation: WebGL2, GPU-based glyph atlas rendering, Three.js where appropriate, custom GLSL shaders, render-to-texture geometry or implicit surface sampling, instanced glyph rendering or equivalent GPU-driven rendering. A Canvas-based fallback is acceptable for unsupported devices.

Recommended Rendering Pipeline: 1. Generate or update the underlying geometry. 2. Apply time-dependent spatial deformation. 3. Render or sample geometry depth and surface normals. 4. Calculate lighting and spatial density. 5. Quantize the result into the character grid. 6. Select glyphs based on coverage and density. 7. Apply reference-compatible color. 8. Render the glyph atlas. 9. Composite the illustration with the page.

Where practical, keep intermediate rendering operations on the GPU. Avoid expensive GPU-to-CPU pixel readbacks on every frame. Do not generate thousands of individual DOM elements. Do not use React state updates for every character or animation frame.

The renderer must support configuration of: character ramp, font atlas, cell size, density, brightness, palette, camera, rotation, surface noise, morphing duration, animation speed, shape definitions, rendering quality. The renderer must be separate from application state, server APIs, and business logic.

## 12. BUTTONS AND INTERACTIVE COMPONENTS

Follow the reference's restrained component styling.

### 12.1 Primary Buttons

Light environment: background #000000, text #FFFFFF. Dark environment: background #FFFFFF, text #000000. Default fallback dimensions: border radius 60px, horizontal padding 20px, vertical padding 12px, font size 12px, font weight 400. Do not add glowing borders. Do not add gradients. Do not add exaggerated shadows. Do not use large gaming-style CTA buttons.

### 12.2 Secondary Buttons

Use reference-compatible secondary surfaces or subtle outlines. Preserve the pill-shaped geometry. Do not introduce complex button variants.

### 12.3 Hover Behavior

Use minimal and controlled visual changes. Possible changes include: slight background color adjustment, subtle foreground color adjustment, reference-matched arrow movement, restrained opacity adjustment. Fallback transition duration: 180ms. Do not enlarge buttons dramatically. Do not use elastic animations. Do not introduce arbitrary three-dimensional hover transforms.

### 12.4 Cards

Technical feature panels may retain the reference's precise, sharp-cornered treatment. Do not round every panel simply because the buttons are rounded. Use cards only where the reference or existing content structure requires them. Default technical card surface: #041414. Default internal padding: 40px. Use hairline dividers where needed. Do not create a generic bento dashboard.

## 13. BELOW-THE-FOLD CONTENT

The redesign must apply to the entire website, not only the hero. Reconstruct the reference's visual rhythm across all existing content. Preserve the existing Stime pages and actual information.

Content mapping (Inception reference role → Stime content role):
- Product introduction → Network or server introduction
- Model showcase → Game mode or world showcase
- Technical feature presentation → Custom gameplay systems
- Performance visualization → Actual server technology and performance
- Product comparison → Comparison of available game modes
- Developer resources → Existing documentation or wiki
- Product announcements → Server updates and season announcements
- Enterprise or contact sections → Community and contact information
- Product CTA → Server connection or play action

Do not add fake model comparison tables simply because they exist in the reference. Translate the purpose of each section to the actual Stime content.

Section Presentation: use generous vertical separation, large lightweight editorial headings, keep text blocks relatively narrow, combine text with original ASCII illustrations, use reference-matched alignment, avoid excessive card-based layouts, maintain the reference's measured color progression, preserve its balance between illustration and information. ASCII artwork should remain the primary graphical medium across the marketing surfaces. Do not replace it with conventional gaming screenshots except where actual gameplay imagery is functionally necessary.

## 14. SERVER INFORMATION

Retain all existing functionality. Server information must be presented as integrated content, not as a permanent dashboard overlay.

Existing server-related information may include: server address, Java compatibility, Bedrock compatibility, online player count, server availability, supported versions, game modes, connection instructions. Only display verified and available values. Do not invent player counts, server statistics, supported versions, uptime values, or performance metrics. Use the existing server address where applicable. If live data is unavailable, display an honest unavailable state rather than fabricated information. The server connection interface must follow the same typography, spacing, and button system as the rest of the website.

## 15. RESPONSIVE DESIGN

The reference design must remain recognizable at every supported viewport size. Test the following viewport widths: 1920px, 1440px, 1280px, 1024px, 768px, 390px, 360px.

Desktop: preserve the full-scale reference composition. Maintain generous spacing and the intended relationship between typography and ASCII artwork.

Tablet: reduce horizontal gutters and section spacing proportionally. Fallback hero heading size: 48px. Do not introduce unnecessary alternate layouts.

Mobile: fallback hero heading size 40px, horizontal gutters 20px, section vertical spacing 64px, stack columns when required, preserve the pill-shaped buttons, reposition artwork to maintain readable foreground text. Do not remove the ASCII identity on mobile. Reduce rendering density or animation complexity instead of removing the entire visual system. Prevent horizontal overflow. Ensure all interactive elements remain accessible.

## 16. PERFORMANCE AND ACCESSIBILITY

Visual fidelity must not result in an unusable website.

Performance Requirements: target smooth 60 FPS animation on capable desktop devices; target stable 30 FPS or better on supported mobile devices; adapt rendering density according to device capability; avoid continuous layout recalculation; avoid unnecessary CPU-GPU synchronization; pause unnecessary rendering when the document is hidden; suspend off-screen animation where appropriate; initialize nonessential graphical resources without blocking content; prevent layout shifts when fonts or graphics load; dispose of GPU resources correctly; avoid memory growth during prolonged animation; provide a graceful fallback for unsupported graphics capabilities. Do not make the entire page depend on successful WebGL initialization.

Accessibility Requirements: maintain readable foreground contrast; preserve semantic HTML; preserve keyboard navigation; provide visible keyboard focus states; support prefers-reduced-motion; provide meaningful alternative descriptions for important illustrations; hide purely decorative ASCII content from screen readers; ensure animations do not interfere with links, buttons, or text selection. Reduced-motion mode must preserve the same visual composition using a stable or minimally animated ASCII illustration.

## 17. STRICTLY PROHIBITED DESIGN DECISIONS

Do not introduce any of the following unless explicitly verified as part of the target reference: terminal-style website frames, command-line navigation, decorative brackets around every section, corner crosshairs, sci-fi HUD elements, cyberpunk visual language, neon outlines, matrix rain, excessive monospace typography, heavy bold headlines, oversized gradient headlines, generic SaaS gradient backgrounds, floating glassmorphism panels, excessive background blur, decorative floating icons, random technical labels, unnecessary section numbering, artificial system status labels, large bento grids, repetitive rounded cards, standard gaming website layouts, Minecraft-style pixel fonts, decorative pixel textures, full-screen gameplay screenshots as the default hero, aggressive scroll effects, excessive hover scaling, spring animations, generic AI-generated web design patterns.

Do not add decorative elements simply to make the website look more sophisticated. If an element is not necessary and does not exist in the reference, omit it.

## 18. BRAND ADAPTATION BOUNDARIES

The permitted changes from the target visual reference are limited to: replacing the Inception brand with Stime Networks; replacing product-specific copy with existing Stime content; replacing navigation destinations with actual Stime destinations; replacing AI-specific functionality with existing server functionality; creating original ASCII illustrations appropriate to Stime; adding continuous geometric morphing as explicitly requested; necessary accessibility and performance improvements; necessary responsive adaptations.

Do not reuse Inception's logo, proprietary illustrations, copyrighted marketing copy, or private source code. Reimplement the visual system independently. Do not introduce misleading affiliation with Inception Labs. The objective is maximum fidelity to the reference's design language while retaining Stime's own identity and functionality.

## 19. IMPLEMENTATION WORKFLOW

Execute the following phases in order.

Phase 1 — Audit: Inspect the current Stime website. Inventory all pages, routes, features, API connections, and interactive components. Recover historical reference materials. Establish documented design and motion measurements.

Phase 2 — Design System: Implement centralized color, typography, spacing, radius, border, and motion tokens. Remove conflicting legacy visual styles. Implement the shared layout, navigation, buttons, and typography components.

Phase 3 — ASCII Rendering System: Develop the renderer independently. Test glyph appearance, density, lighting, geometry, animation, and morphing before integrating it into the homepage. Compare its output against the reference artwork. Do not proceed with a low-quality placeholder renderer.

Phase 4 — Homepage Reconstruction: Implement the reference-driven hero. Reconstruct the below-the-fold content using the established visual system. Integrate existing functionality.

Phase 5 — Remaining Pages: Apply the same design language consistently to all existing public pages. Preserve their actual purpose and functionality. Do not redesign individual pages using unrelated visual styles.

Phase 6 — Responsive and Performance Optimization: Test desktop, tablet, and mobile layouts. Optimize rendering and resource consumption. Resolve accessibility issues.

Phase 7 — Visual Fidelity Review: Use browser automation to capture the implemented website. Compare its visual characteristics with the recovered historical references. Identify and correct deviations. Repeat the review until no material visual deviations remain beyond documented brand and content differences.

## 20. VISUAL QUALITY ASSURANCE

Do not consider successful compilation or passing functional tests sufficient evidence of visual completion. Use actual rendered screenshots. Compare the implementation with historical reference captures at equivalent viewport dimensions.

For each comparison, inspect: background color accuracy, typography family, typography weight, heading dimensions, line height, text wrapping, header geometry, component alignment, button proportions, container dimensions, section spacing, graphic dimensions, character size, character density, illustration silhouette, color distribution, empty-space distribution, overall visual balance. Where content differs, compare equivalent component regions rather than expecting identical full-page pixels. Use screenshot overlays and image-difference tools where appropriate.

Acceptance Tolerances (for directly measurable and structurally equivalent elements): layout position deviation approximately 4px or less at the reference viewport; typography size deviation 1px or less; border radius deviation 2px or less; major spacing deviation approximately 4px or less; color values exact token matches; measured animation timing deviation approximately 10% or less. Document necessary deviations caused by different text lengths, original artwork, accessibility, or missing historical evidence. Do not report fictional similarity percentages. Do not approve the implementation based solely on subjective descriptions such as "modern," "clean," or "premium."

## 21. FINAL DELIVERABLES

Deliver a production-ready website, not a concept or prototype. The implementation must include: complete redesigned public-facing pages; centralized design tokens; original real-time ASCII renderer; continuous graphical morphing; reference-compatible motion; responsive layouts; preserved existing functionality; performance optimizations; accessibility support; reference audit documentation; desktop and mobile screenshots; visual comparison documentation; a summary of remaining differences from the historical reference.

Do not deliver unfinished placeholder sections. Do not leave the previous design system partially active. Do not ask the user to choose between alternative design directions. There is only one accepted design direction: the Mercury 2-era Inception Labs visual system, reconstructed for Stime Networks.

## 22. FINAL NON-NEGOTIABLE REQUIREMENT

This is not a request to produce your interpretation of the reference. This is a request to reproduce its visual language as faithfully as possible through independent implementation. When uncertain about a design decision, inspect the reference again. When a verified historical measurement is available, use it. When no measurement is available, use the explicitly documented fallback. When an unnecessary decorative element is absent from the reference, do not introduce it.

The finished website should feel as though Stime Networks had been presented using the same design system, graphical techniques, editorial principles, and interaction philosophy as the Inception Labs Mercury 2-era website.

Do not create a generic Minecraft website with ASCII decorations. Reconstruct the target design system itself. Reference fidelity takes priority over creative interpretation. Implement, inspect, compare, correct, and repeat until the result satisfies the documented visual acceptance criteria.
