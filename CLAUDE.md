# Bob Bhaskara — Portfolio v2

Personal portfolio for Muhammad Eshan Bobby Bhaskara ("Bobby" on the site; "Bob" in "Hi, I'm Bob." and "Ask Bob"), Information Systems student at Universitas Indonesia. Audience: recruiters for Product / Product Ops and AI / Software Engineering internships. Tone: relaxed, semi-professional, honest. Site language: English only.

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
- Deploy: Vercel at https://bobbybhaskara.dev (`site` in `astro.config.mjs`; www redirects to it). `vercel.json` permanently redirects the old `bobbybhaskara.vercel.app` host to the same path on the new domain (host-matched, so preview deployments are untouched). `public/robots.txt` and `public/sitemap.xml` use the same domain.
- Ask Bob: one Vercel function (`/api/ask`) calling an LLM API, via `@astrojs/vercel`. Every page stays prerendered; only `src/pages/api/ask.ts` has `prerender = false`. Text only for v1 (no voice). See "Ask Bob" below.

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
| text/tertiary | #788297 (Figma #6B7489, lifted for 4.5:1 contrast) |
| text/inverse | #05070D |
| accent/blue | #3D7BFF |
| accent/cyan | #5CE1FF |
| glow/deep | #1E4FE0 |
| accent/orange | #FC734D |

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

Shape: cards radius 28px (24px mobile), pills fully rounded. Page margin 80px desktop, 24px mobile. Section padding (top/bottom) was tightened by a third from the Figma frames: desktop Statement 136/136, Work 24/104, About 56/104, Ask 80/104, Motion 56/104, Contact 136/104; mobile Statement 64, Work 16/64, About/Ask/Motion 40/64, Contact 64/40. Glow = blurred ellipses (blur 120–220px) in glow/deep and accent/cyan, used in Hero, Ask Bob, Contact, and behind card mockups. Exceptions: the warm orange glow at the base of the hero, and the ambient glows below.

Accent/orange is used sparingly: both "Contact Bob" buttons (dark text on orange), the dot in the Ask Bob inputs, the "Key decision" labels, and small section labels/kickers ("About", the Ask Bob kicker dot). Blue stays the main color.

Ambient glows: Statement, Selected work, About and Motion each get one or two very large, soft blue or orange blobs at ~16% opacity, off-center, placed as in the Figma frames (`Ambient glow / …` layers). Sections are transparent so they show through. Built as radial gradients (`.ambient` in global.css) rather than blur filters.

Film grain: a subtle fixed noise overlay over the whole page (`public/images/grain.png`, tiled, ~4% opacity, pointer-events none).

## Assets
- `src/assets/bob-cutout.png`: transparent full-body cutout of Bob (1882×3344), hero only. Served via `src/data/heroImage.ts` (AVIF/WebP/PNG srcset shared with a `<head>` preload, fetchpriority high; phones get ~2× density at most, i.e. the ~960w file) plus a 20px inline WebP LQIP shown blurred at once and cross-faded to the full photo once decoded. Show head to mid-thigh (top ~56% of the image), centered, in front of the glow and light streaks, fading out at the bottom.
- `src/assets/bob-about.jpg`: regular photo of Bob (1200×1800), About only. Full-bleed in the rounded About card at 2:3 (object-fit: cover), no glow inside the card, with a subtle dark gradient at the bottom (transparent → ~35% bg/base). Served as AVIF/WebP via `astro:assets`.
- `public/images/grain.png`: tiled noise for the film-grain overlay.
- `src/assets/projects/`: project screenshots `veto.png` (pre-cropped to the camera feed + truck; the full screen is too dense at card size), `nanem.png`, `ngebedah-dunia.png`, `ristek.png`, served as AVIF/WebP.
- `public/clips/<slug>.mp4`: muted loops; `src/assets/clips/<slug>.jpg`: their posters (AVIF/WebP), for `ristek-company-profile`, `bikuntracker-spot`, `ristalk-bumper`. Posters and loops are dimmed to brightness 0.92. The Company Profile loop is rotated to open on the bus-stop shot (its poster frame), so it doesn't start on the white chat screen.
- `public/og.jpg`: 1200×630 share image, a capture of the hero with only the name, tagline, "BOB" and photo (nothing overlaps the photo). Recapture with headless Chrome at 1200×630 from `/?still&og`: `?still` renders the final hero frame without the load animation, `og` hides the Ask Bob pill/chips and the nav pill/CTA.
- `public/favicon.svg`.
- Only referenced files are kept: optimized images live in `src/assets/`, `public/` holds just the grain, the clip loops, the share image, the CV, the favicon, robots.txt and sitemap.xml.
- `public/cv.pdf`: the CV, linked from Contact.

## Page structure and copy (single page)
1. **Nav** — left: "Bobby Bhaskara". Center: glass pill with links Work, About, Motion, Ask Bob. Right: white pill button "Contact Bob".
2. **Hero** (100vh) — giant "BOB" wordmark as a faint background layer (vertical gradient ~22% blue-white → 0, BEHIND the glow; it reads as depth, not a headline), blue glow with a slightly reduced cyan core, soft vertical light streaks (thin, blurred, blue → orange, strongest near the center) and a warm orange glow at the base under the photo, then Bob's photo in front. Bottom-left: "Builds products.\nTells the story." plus small line "Information Systems · Universitas Indonesia". Bottom-right: Ask Bob input pill ("Ask Bob anything…", round white send button) with two suggestion chips above: "What did you build at the hackathon?", "How do you use AI?".
3. **Statement** — centered, Heading/L, max width ~1040px: "Still early, but the rule stays the same: build things people actually need, and ask why before how." Revealed word by word on scroll (part before the colon is bright first).
4. **Selected work** — header "Selected work", right side "Four projects. One decision each." 2×2 grid of equal-height cards, in this order:
   1. **VETO** — meta "Finalist · RISTEK Hackathon 2026" — "Middleware that stops overloaded trucks before they leave the warehouse." — Key decision: "Kept AI out of the live checks, so every blocked truck comes with a reason a person can read."
   2. **NANEM** — meta "Team of 5 · Plant catalog" — "A web app that recommends plants for urban farming, based on local weather and how you grow." — Key decision: "Went rule-based instead of machine learning: users can't measure soil nutrients, and existing models were trained on farm crops, not potted plants."
   3. **Ngebedah Dunia** — meta "Side project · Solo" — "An n8n pipeline that turns a topic into a YouTube Short, narrated in my cloned voice." — Key decision: "Automated the grind but kept topic picks and final review in my hands, all run from a control center on my phone."
   4. **RISTEK motion work** — meta "Marketing & Comms · RISTEK" — "A company profile and the launch campaign for BikunTracker's live ETA." — Key decision: "Opened the BikunTracker spot with the pain of waiting blind for the bus, then showed the features."
   Card = media area + title row (title left, meta right) + summary + divider + "Key decision" (orange label) and text.
   Media area = the real screenshot in a device frame. All frames share the same straight-on angle, scale, radius, hairline border, soft shadow and blue glow (`ProjectMedia.astro`): VETO and NANEM in the same minimal browser window, Ngebedah Dunia in a centered phone, RISTEK as a 16:9 video frame with a small play button and progress line in the lower-left. Light screenshots (VETO, NANEM, RISTEK) are dimmed to brightness 0.92.
5. **About** — left: photo card (bob-about.jpg, 2:3, full-bleed). Right: label "About", heading "Hi, I'm Bob.", paragraph: "I study Information Systems at Universitas Indonesia and spend most of my time somewhere between code, video, and people. Most of what I do is translating between them: turning ideas into products, and products into stories people get. Lately, that means figuring out where AI actually saves people time, and where it just gets in the way." Then experience rows (role · org · year):
   - Marketing & Communications · RISTEK Fasilkom UI · 2026 — now
   - Expert Staff, Liaison Officer · Open House Fasilkom UI · 2026 — now
   - Public Relations · ARUNG Fasilkom UI · 2026
   - Product Management Trainee · Pekan RISTEK · 2025
   - CFO, startup pitch · Nongky · 2025
   - Chief Production Officer · Blobtoon.co · 2024
6. **Ask Bob** — kicker pill "Ask Bob", Display/L "Skip the CV. Just ask.", sub "Ask Bob answers from my actual work. If it doesn't know, it says so." Chat card: the resting state is the example exchange (Q: "What did you build at the hackathon?"; answer about VETO with a "From: VETO" source chip), cleared on the first real question. Input, small note under it "Answers are generated by AI from Bob's own notes.", and suggestion chips: "What's your strongest project?", "What are you looking for?", "How do you use AI?". Live since phase 4 (see "Ask Bob" below).
7. **Motion** — "I also cut video." / "Company profiles, launch spots, and event bumpers." One large clip on the left and two smaller 16:9 clips stacked on the right (Figma 66:2: 852 / 404 columns, gap 24, radius 20). The right clips set the two row heights; the large clip spans both rows and stretches (video/poster object-fit: cover, ~1.65:1 on desktop), so its top meets the first right clip's top and its caption lines up with the bottom-right caption. Captions are the same height with a 12px gap everywhere. All stacked full width at 16:9 on mobile. Caption = title left, "duration ↗" right. Clips (title · duration · full video):
   - RISTEK Company Profile · 2:45 · https://youtu.be/5PF3DAalelE
   - BikunTracker videotron spot · 0:30 · https://youtu.be/Cjb-sSc9Cfw
   - RISTALK Seminar bumper · 0:42 · https://youtu.be/GAuHJhbfEZk
   Each shows its poster first, then a muted loop; clicking opens the YouTube video in a new tab.
8. **Contact** — "Let's build something." (gradient text), "Got a problem worth solving? Contact Bob, or ask Bob first." Buttons: "Contact Bob" (mailto:m.eshan.bobby@gmail.com), "Ask Bob". Links: LinkedIn (linkedin.com/in/bobbybhaskara), GitHub (github.com/bobbybhskara), CV (`/cv.pdf`), email.
9. **Footer** — "© 2026 Bobby Bhaskara", "Built in Depok, Indonesia", "Lap 00:42.31" (live timer easter egg).

Put all project, experience, and link content in one data file (e.g. `src/data/content.ts`) so it can be swapped without touching components.

## Placeholders
- None right now. The CV link is still guarded: Contact.astro hides it at build time if `public/cv.pdf` is ever removed, so it never links to a 404.

## Motion spec (from Figma page "03 Notes")
Default easing power3.out. Respect `prefers-reduced-motion`: everything becomes instant or a 150 ms fade, no parallax/scrub.
- **Page load (hero):** starts once the full hero photo has decoded (`img.decode()`) and fonts are ready (`document.fonts.ready`), or after 1.2 s at most, with the blurred LQIP standing in until the full photo cross-fades over it; everything stays hidden in CSS until the start. Slow and soft: durations 1.2–1.8 s, movement 8–12px, power2.out / expo.out, nothing pops. Glow fades/scales in 0.92→1 (0–1.8 s) → faint "BOB" rises 12px with blur 8→0 (0.2–1.8 s) → light streaks and warm glow fade in (0.4–2.4 s) → photo, as a dark silhouette (brightness 0.15, saturation 0.6), fades in (0.5–1.9 s) while rising 12px (0.5–2.3 s) → photo gets "lit": brightness and saturation ease up over 1.8 s (0.8–2.6 s, power2.inOut), like stage lights → tagline and Ask Bob fade up 10px, 150 ms stagger (from 1.4 s) → nav last and slowest, 8px over 1.6 s (from 1.8 s). Reduced motion: everything is a 150 ms fade.
- **Hero on scroll/cursor:** parallax (BOB 0.6×, photo 1×, glow + streaks 0.3×); BOB scales 1→0.9 and fades to 30% as the hero leaves; glow drifts slowly (12 s loop) and follows the cursor ±30px; light streaks drift in opacity very slowly (9–17 s each, static on reduced motion/lite); nav hides on scroll: always shown at the top and within the hero; past the hero, scrolling down (≥8px) slides the bar up and fades it out, scrolling up (≥8px) brings it back (300ms ease-out). No full-width backdrop or blur band: while scrolled, the wordmark stays hidden (reappears at the top) and only the pill (mobile: the menu button) gets a solid bg/surface fill with a subtle border. Keyboard focus inside the nav or an open mobile menu always shows it; mouse clicks don't pin it. Reduced motion: same states, instant, no slide. Applies on mobile too (the nav is fixed there as well).
- **Ambient glows:** slow parallax, slower than the content (±80px across the section); static on reduced motion/lite.
- **About photo:** gentle parallax inside its card on scroll (photo is 112% tall, moves ±4.5%); static on reduced motion/lite.
- **Statement:** each word goes from dim + blur 6px to bright and sharp as it crosses the viewport center (scrubbed).
- **Work cards:** enter rising 40px, stagger 100 ms; hover/focus lifts 6px, brightens the glow, nudges the device up; keyboard focus draws a cyan ring around the whole card. Click (or Enter) opens a detail view: a native modal `<dialog>` with the screenshot full width on top, then meta, title and summary beside a facts list (My role, Team when known, Stack or Tools), the key decision, and link buttons (first one white, the rest glass, ↗, new tab; none for Ngebedah Dunia, kept low-key). Data lives on each project in `content.ts` (`role`, `team`, `stack`, `links`). The panel centers when it fits and scrolls from the top when it's taller than the window. It expands softly from the clicked card (scale ≥0.82 → 1, drifts in from the card's direction, 0.8 s expo.out; text fades up with a 60 ms stagger) over a blurred dark scrim; Escape, the close button or the scrim fade it out (0.35 s) and return focus to the card. Reduced motion: 150 ms fade.
- **Signature transition (once):** one fixed, edge-less radial glow layer behind the transparent sections. As Ask Bob enters, it grows from the center (scale 0.18 → 1, opacity 0 → 1) to fill the screen, holds as the Ask Bob background, then dissolves outward as Motion arrives (all scrubbed). Lite mode / no JS: a static glow behind Ask Bob.
- **Ask Bob:** answers stream in as generated, words fading in (instant on reduced motion/lite); three soft typing dots until the first words, joined by a calm "Thinking…" after 4 s; if both models fail: "I'm a bit slow right now. Try again in a moment, or Contact Bob." plus a small Retry button (also on network/server errors) that resends the same question in place; the orange dot in the input breathes while Bob is answering (static on reduced motion). Suggestion chips send at once; the hero pill and its chips scroll down to Ask Bob and send there. On touch devices chips don't focus the input (no keyboard pop).
- **Motion clips:** poster first; the video source is attached only ~400px before the clip reaches the viewport; autoplay muted + playsinline in view (fades in over the poster), pause out of view. Reduced motion: posters only, no autoplay.
- **Contact:** headline gradient slowly shifts (8 s loop); buttons have a subtle magnetic pull (max 8px).
- **Lite mode:** low-end devices or reduced motion → no parallax, no glow or streak drift, no scrub.

## Ask Bob (phase 4)
- **Knowledge:** `src/data/ask-bob-knowledge.md` is the ONLY source. It's loaded whole as the system prompt (`src/lib/ask/prompt.ts`, section 1 = rules and voice); the only line added in code is a plain-text format rule. Never hardcode facts anywhere else. Edit the file and redeploy to change what Bob knows.
- **Endpoint:** `POST /api/ask` with `{ question, history }` → streamed `text/plain`. Errors are JSON `{ error }`: 400 empty/bad, 413 `too_long`, 429 `rate_limit` (with `retry-after`), 503 `busy`, 500 `server`. Visitor copy for each lives in `content.ts` (`askBob.errors`), each ending in a Contact Bob link.
- **Limits:** question ≤ 500 chars; the last 6 messages (3 exchanges) of history, each ≤ 1500 chars; output ≤ 300 tokens.
- **Timeouts:** first token within 12 s from the primary model, then 10 s from the fallback (`FIRST_TOKEN_MS` in `ask.ts`); once text flows there's no cap. The function's `maxDuration` is 60 s (`vercel({ maxDuration })` in `astro.config.mjs`, within the Hobby limit). In dev only, the header `x-ask-simulate: slow-primary | slow-both` stalls those attempts to test this (stripped from production builds).
- **Logs:** each request logs `[ask] answered by <model> (fallback), first token <ms>ms`, or `[ask] <model> no first token in <ms>ms` / `<model> <status>` on the way to the fallback. Check them in Vercel → Logs.
- **Providers:** `src/lib/ask/providers/` — `LLM_PROVIDER` (default `gemini`) picks one from `index.ts`. Adding Anthropic/OpenAI = one file implementing `Provider` (`stream()` yielding text chunks) + one line in the registry.
- **Gemini:** REST streaming, no SDK. `GEMINI_MODEL` (default `gemini-3.5-flash`, thinking budget 0); on 429/5xx, an empty reply, or no first token in time, it retries once on `GEMINI_FALLBACK_MODEL` (default `gemini-3.5-flash-lite`, thinking level `minimal`: thinking tokens count against the 300-token cap and truncated answers). Flash was often returning 503 "high demand" during testing, and on Dec 1 2026 it went silent past the old 25 s timeout, so the fallback matters.
- **Env:** `GEMINI_API_KEY` (plus optional `LLM_PROVIDER`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`) are declared in `astro.config.mjs` `env.schema` as server secrets and read with `getSecret` at request time (`src/lib/ask/env.ts`). Never use `import.meta.env` for them: Vite inlines it into the bundle. Local: `.env` (gitignored; `.env.example` has the names). Vercel: project env vars for production and preview (sensitive) and development (encrypted; Vercel doesn't allow sensitive there), added with `vercel env add` from piped `.env`. The project is linked locally (`.vercel/`, gitignored). Never print, log or commit the key.
- **Voice:** never mentions or explains its own rules, notes or wording restrictions; stays first person when declining; Indonesian replies use "aku", casual-polite, no stiff customer-service phrasing; improvement/lesson/opinion questions are answered only from the file (VETO has a "What I'd improve next" list); anything not covered gets "I haven't written that down yet, ask me directly", never invented. Add new opinions to the knowledge file, not the prompt.
- **Wording:** availability is always "I can take on part-time work alongside my studies." Never "open to" about work (too close to "open for internship"); hours per week only when asked about time commitment. These rules live in the knowledge file, section 1.
- **Rate limit:** 10 messages per visitor (IP from `x-forwarded-for`) per rolling hour, **in memory** (`src/lib/ask/rateLimit.ts`). Requests that fail on our side (503 `busy`, 500 `server`) are refunded, so a Retry doesn't count twice. Known limit: each warm function instance has its own counter and it resets on cold starts, so it's a soft limit. Move to Vercel KV / Upstash Redis if it's ever abused.
- **Accessibility:** the log is `role="log"` + `aria-live="polite"` and `aria-busy` while an answer streams (read once, complete); the typing dots have a status label; input has `maxlength` and is described by the note; Enter sends.

## Quality bar
- Responsive: 1440 → 1024 → 768 → 390. Mobile follows the Figma mobile frame (stacked cards, full-width buttons); the nav hides on scroll down and returns on scroll up, as on desktop.
- Accessibility: semantic HTML, visible focus states, alt text, contrast ≥ 4.5:1 for body text, keyboard-usable Ask Bob.
- Performance: Lighthouse ≥ 90 on mobile (last run: Performance 99, Accessibility 100, Best Practices 100, SEO 100); lazy-load media; optimize the photo (WebP/AVIF with PNG fallback).

## Phases
1. Setup (Astro, fonts, tokens, Lenis, GSAP) + Nav + Hero with its load and scroll animations. Stop and show the result.
2. Statement, Selected work, About, Motion, Contact, Footer + mobile layouts + remaining animations.
3. Polish: signature transition, hover states, reduced motion, performance, accessibility pass.
4. Ask Bob: serverless endpoint, knowledge file, streaming answers, rate limit, refuses off-topic questions. (Done.)
5. Deploy to Vercel. (Done: https://bobbybhaskara.dev.)
