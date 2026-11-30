# Bob Bhaskara — Portfolio v2

Personal portfolio for Muhammad Eshan Bobby Bhaskara ("Bob"), Information Systems student at Universitas Indonesia. Audience: recruiters for Product / Product Ops and AI / Software Engineering internships. Tone: relaxed, semi-professional, honest. Site language: English only.

## Ground rules
- This folder is the only project. Do not touch any other repo (especially the old Django `myportofolio`).
- The design in Figma is the source of truth. Match it closely; do not invent new sections, colors, or fonts.
- Never invent facts, numbers, or achievements. If content is missing, use a clearly marked placeholder.
- Never write "open for internship" or similar. The soft CTA is "Contact Bob".
- Keep the UI minimal: few elements, big type, generous spacing. No tiny monospace labels everywhere, no neon/HUD clutter.
- Show progress in a browser and check visuals with screenshots after each phase.

## Stack
- Astro (static output), TypeScript.
- GSAP + ScrollTrigger for animation, Lenis for smooth scroll.
- Plain CSS with CSS custom properties for tokens (Tailwind is fine only if it maps 1:1 to the tokens below).
- Font: Geist (npm `geist` or `@fontsource-variable/geist`). One family for everything.
- Deploy: Vercel, on the free `*.vercel.app` domain for now.
- Ask Bob (later phase): one serverless function on Vercel calling an LLM API. Text only for v1 (no voice).

## Figma
- File: https://www.figma.com/design/zAoCwgdV6oUw23GuZVvIWn
- Desktop page frame: node `29:26` ("Desktop / 1440")
- Mobile page frame: node `32:2` ("Mobile / 390")
- Motion notes: node `54:2` (page "03 Notes")
- If the Figma MCP is connected, read these nodes for exact spacing and sizes.

## Design tokens
Colors (dark only):
| Token | Value |
|---|---|
| bg/base | #05070D |
| bg/surface | #0B0F19 |
| bg/elevated | #121826 |
| border/subtle | rgba(255,255,255,0.08) |
| border/strong | rgba(255,255,255,0.16) |
| glass/fill | rgba(255,255,255,0.06) |
| glass/active | rgba(255,255,255,0.12) |
| text/primary | #F3F6FB |
| text/secondary | #A0AABD |
| text/tertiary | #6B7489 |
| text/inverse | #05070D |
| accent/blue | #3D7BFF |
| accent/cyan | #5CE1FF |
| glow/deep | #1E4FE0 |

Type (Geist), desktop sizes; scale down on mobile as in Figma:
| Style | Weight | Size | Line height | Letter spacing |
|---|---|---|---|---|
| Display/Hero ("BOB") | 900 | 440px | 78% | -7% |
| Display/L | 700 | 96px | 96% | -4% |
| Heading/L | 600 | 56px | 106% | -3% |
| Heading/M | 600 | 36px | 115% | -2% |
| Title | 600 | 20px | 130% | -1% |
| Body/L | 400 | 20px | 150% | -0.5% |
| Body/M | 400 | 16px | 155% | 0 |
| Body/S | 400 | 14px | 150% | 0 |
| Label | 500 | 14px | 130% | 0 |

Shape: cards radius 28px (24px mobile), pills fully rounded. Page margin 80px desktop, 24px mobile. Glow = blurred ellipses (blur 120–220px) in glow/deep and accent/cyan, used only in Hero, Ask Bob, Contact, and behind card mockups.

## Assets
- `public/images/bob-cutout.png`: transparent full-body cutout of Bob (1882×3344). In the hero, show head to mid-thigh (top ~56% of the image), centered, layered IN FRONT of the "BOB" wordmark, fading out at the bottom. In About, show the full body inside a rounded card with a blue glow behind.
- Project media, reel clips, and the CV PDF are not ready yet. Use placeholders (see below).

## Page structure and copy (single page)
1. **Nav** — left: "Bob Bhaskara". Center: glass pill with links Work, About, Motion, Ask Bob. Right: white pill button "Contact Bob".
2. **Hero** (100vh) — giant "BOB" wordmark (vertical gradient white → faded blue), glow behind, Bob's photo in front. Bottom-left: "Builds products.\nTells the story." plus small line "Information Systems · Universitas Indonesia". Bottom-right: Ask Bob input pill ("Ask Bob anything…", round white send button) with two suggestion chips above: "What did you build at the hackathon?", "How do you use AI?".
3. **Statement** — centered, Heading/L, max width ~1040px: "Still early, but the rule stays the same: build things people actually need, and ask why before how." Revealed word by word on scroll (part before the colon is bright first).
4. **Selected work** — header "Selected work", right side "Four projects. One decision each." 2×2 grid of equal-height cards, in this order:
   1. **VETO** — meta "Finalist · RISTEK Hackathon 2026" — "Middleware that stops overloaded trucks before they leave the warehouse." — Key decision: "Kept AI out of the live checks, so every blocked truck comes with a reason a person can read."
   2. **NANEM** — meta "Team of 5 · Plant catalog" — "A web app that recommends plants for urban farming, based on local weather and how you grow." — Key decision: "Went rule-based instead of machine learning: users can't measure soil nutrients, and existing models were trained on farm crops, not potted plants."
   3. **Ngebedah Dunia** — meta "Side project · Solo" — "An n8n pipeline that turns a topic into a YouTube Short, narrated in my cloned voice." — Key decision: "Automated the grind but kept topic picks and final review in my hands, all run from a control center on my phone."
   4. **RISTEK motion work** — meta "Marketing & Comms · RISTEK" — "A company profile and the launch campaign for BikunTracker's live ETA." — Key decision: "Opened the BikunTracker spot with the pain of waiting blind for the bus, then showed the features."
   Card = media area (uniform device mockup: same frame, angle, and blue glow for every project) + title row (title left, meta right) + summary + divider + "Key decision" (cyan label) and text.
5. **About** — left: photo card. Right: label "About", heading "Hi, I'm Bob.", paragraph: "I study Information Systems at Universitas Indonesia and spend most of my time somewhere between code, video, and people. Most of what I do is translating between them: turning ideas into products, and products into stories people get. Lately, that means figuring out where AI actually saves people time, and where it just gets in the way." Then experience rows (role · org · year):
   - Marketing & Communications · RISTEK Fasilkom UI · 2026 — now
   - Expert Staff, Liaison Officer · Open House Fasilkom UI · 2026 — now
   - Public Relations · ARUNG Fasilkom UI · 2026
   - Product Management Trainee · Pekan RISTEK · 2025
   - CFO, startup pitch · Nongky · 2025
   - Chief Production Officer · Blobtoon.co · 2024
6. **Ask Bob** — kicker pill "Ask Bob", Display/L "Skip the CV. Just ask.", sub "Ask Bob answers from my actual work. If it doesn't know, it says so." Chat card (example Q: "What did you build at the hackathon?"; example answer about VETO with a "From: VETO" source chip), input, and suggestion chips: "How do you use AI?", "What are you looking for next?", "Show me your video work". In phases 1–2 this is a static mock; wire it up in phase 4.
7. **Motion** — "I also cut video." / "Company profiles, launch spots, and Shorts." One large 16:9 clip + two 9:16 clips: "RISTEK Company Profile", "BikunTracker spot", "Ngebedah Dunia Short". Each is a short muted loop (6–10 s) that links to the full video.
8. **Contact** — "Let's build something." (gradient text), "Got a problem worth solving? Contact Bob, or ask Bob first." Buttons: "Contact Bob" (mailto:m.eshan.bobby@gmail.com), "Ask Bob". Links: LinkedIn (linkedin.com/in/bobbybhaskara), GitHub (github.com/bobbybhskara), CV (`/cv.pdf`), email.
9. **Footer** — "© 2026 Bob Bhaskara", "Built in Depok, Indonesia", "Lap 00:42.31" (live timer easter egg).

Put all project, experience, and link content in one data file (e.g. `src/data/content.ts`) so it can be swapped without touching components.

## Placeholders
- Project media: render the uniform device mockup with a neutral abstract screen until real screenshots are added at `public/projects/<slug>.png`.
- Clips: gradient poster frames until files are added at `public/clips/<slug>.mp4`.
- CV: link to `/cv.pdf` (file added later).

## Motion spec (from Figma page "03 Notes")
Default easing power3.out. Respect `prefers-reduced-motion`: everything becomes instant or a 150 ms fade, no parallax/scrub.
- **Page load (hero):** glow fades/scales in (0–900 ms) → "BOB" rises 40px with blur 12→0 (200–1100 ms) → photo, overlapping BOB, starts as a dark silhouette (brightness 0.15, saturation 0.6) and fades in from opacity 0 (400–1200 ms) while rising 24px (400–1600 ms), power2.out → as the glow comes on, the photo gets "lit": brightness and saturation ease up to normal over 1.4 s (600–2000 ms, power2.inOut), like stage lights, so the light seems to come from the glow → tagline, Ask Bob, nav fade up 16px, stagger 80 ms (1100–1600 ms). Soft eases only: no lines, hard edges, or flashes. Reduced motion: everything is a 150 ms fade.
- **Hero on scroll/cursor:** parallax (BOB 0.6×, photo 1×, glow 0.3×); BOB scales 1→0.9 and fades to 30% as the hero leaves; glow drifts slowly (12 s loop) and follows the cursor ±30px; nav pill gains a border after 80px scroll.
- **Statement:** each word goes from dim + blur 6px to bright and sharp as it crosses the viewport center (scrubbed).
- **Work cards:** enter rising 40px, stagger 100 ms; hover lifts 6px, brightens the glow, plays the muted clip; click expands into a detail view (can come later).
- **Signature transition (once):** before Ask Bob, the blue glow grows from the center to fill the screen and becomes the Ask Bob background (scrubbed).
- **Ask Bob:** answers stream in word by word; suggestion chips fill and send.
- **Motion clips:** autoplay muted in view, pause out of view.
- **Contact:** headline gradient slowly shifts (8 s loop); buttons have a subtle magnetic pull (max 8px).
- **Lite mode:** low-end devices or reduced motion → no parallax, no glow drift, no scrub.

## Quality bar
- Responsive: 1440 → 1024 → 768 → 390. Mobile follows the Figma mobile frame (stacked cards, full-width buttons, sticky-free).
- Accessibility: semantic HTML, visible focus states, alt text, contrast ≥ 4.5:1 for body text, keyboard-usable Ask Bob.
- Performance: Lighthouse ≥ 90 on mobile; lazy-load media; optimize the photo (WebP/AVIF with PNG fallback).

## Phases
1. Setup (Astro, fonts, tokens, Lenis, GSAP) + Nav + Hero with its load and scroll animations. Stop and show the result.
2. Statement, Selected work, About, Motion, Contact, Footer + mobile layouts + remaining animations.
3. Polish: signature transition, hover states, reduced motion, performance, accessibility pass.
4. Ask Bob: serverless endpoint, knowledge file (provided later), streaming answers, rate limit, refuses off-topic questions.
5. Deploy to Vercel.
