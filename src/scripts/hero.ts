import { initMotion, lite, reducedMotion, hasFinePointer } from './motion';

/**
 * Hero motion (Figma "03 Notes" › Page load · Hero, Hero · scroll and cursor).
 *
 * Load:   glow 0–900ms › BOB 200–1100ms ›
 *         photo fades in as a dark silhouette (opacity 400–1200ms), rising
 *         24px 400–1600ms, and is "lit" (brightness 0.15→1, saturation
 *         0.6→1) 600–2000ms ›
 *         tagline / Ask Bob / nav fade-up 16px, 80ms stagger, 1100–1600ms
 * Scroll: BOB 0.6×, photo 1×, glow 0.3×; BOB scales 1→0.9, fades to 30%
 * Cursor: glow follows ±30px; glow drifts on a 12s loop
 * Nav:    pill gains a border after 80px of scroll
 */
export function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;

  const { gsap, ScrollTrigger } = initMotion();

  const q = <T extends Element = HTMLElement>(sel: string) => hero.querySelector<T>(sel);
  const glowLoad = q('[data-hero-glow-load]');
  const glowDrift = q('[data-hero-glow-drift]');
  const glowFollow = q('[data-hero-glow-follow]');
  const glowScroll = q('[data-hero-glow-scroll]');
  const bob = q('[data-hero-bob]');
  const bobScroll = q('[data-hero-bob-scroll]');
  const photo = q('[data-hero-photo]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');

  // Tagline, Ask Bob, then nav (in that order, per the motion notes)
  const fadeUps = [
    ...hero.querySelectorAll<HTMLElement>('[data-load-fade]'),
    ...(nav?.querySelectorAll<HTMLElement>('[data-load-fade]') ?? []),
  ];

  /* ---------- Page load ---------- */
  if (reducedMotion) {
    gsap.set(photo, { filter: 'none' });
    gsap.to([glowLoad, bob, photo, ...fadeUps], { opacity: 1, duration: 0.15, ease: 'none' });
  } else {
    const tl = gsap.timeline({
      onComplete: () => {
        // Drop the filters so the photo and wordmark don't stay on filter layers
        gsap.set([bob, photo], { filter: 'none' });
      },
    });

    tl.fromTo(glowLoad, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.9 }, 0)
      .fromTo(
        bob,
        { opacity: 0, y: 40, filter: 'blur(12px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9 },
        0.2,
      )
      // Photo: a dark silhouette fades in and rises, overlapping BOB…
      // (opacity settles before the light comes up, so it reads as a solid
      // dark shape rather than a see-through one over the white wordmark)
      .fromTo(photo, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0.4)
      .fromTo(photo, { y: 24 }, { y: 0, duration: 1.2, ease: 'power2.out' }, 0.4)
      // …then gets "lit" as the glow behind it comes up, like stage lights
      .fromTo(
        photo,
        { filter: 'brightness(0.15) saturate(0.6)' },
        { filter: 'brightness(1) saturate(1)', duration: 1.4, ease: 'power2.inOut' },
        0.6,
      )
      .fromTo(
        fadeUps,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
        1.1,
      );
  }

  /* ---------- Nav border after 80px ---------- */
  if (nav) {
    ScrollTrigger.create({
      start: 80,
      end: 'max',
      onToggle: (self) => nav.classList.toggle('is-scrolled', self.isActive),
    });
  }

  if (lite) return;

  /* ---------- Scroll parallax (scrubbed) ---------- */
  const scrub = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true };

  gsap.to(bobScroll, {
    y: () => hero.offsetHeight * 0.4, // moves at 0.6× scroll
    scale: 0.9,
    opacity: 0.3,
    ease: 'none',
    scrollTrigger: scrub,
  });

  gsap.to(glowScroll, {
    y: () => hero.offsetHeight * 0.7, // moves at 0.3× scroll
    ease: 'none',
    scrollTrigger: { ...scrub },
  });

  /* ---------- Living glow: 12s drift loop ---------- */
  gsap
    .timeline({ repeat: -1, defaults: { duration: 4, ease: 'sine.inOut' } })
    .to(glowDrift, { x: 22, y: -16, scale: 1.04 })
    .to(glowDrift, { x: -18, y: 12, scale: 0.98 })
    .to(glowDrift, { x: 0, y: 0, scale: 1 });

  /* ---------- Glow follows the cursor (±30px) ---------- */
  if (hasFinePointer && glowFollow) {
    const toX = gsap.quickTo(glowFollow, 'x', { duration: 1.2, ease: 'power3.out' });
    const toY = gsap.quickTo(glowFollow, 'y', { duration: 1.2, ease: 'power3.out' });

    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      toX(gsap.utils.clamp(-1, 1, nx) * 30);
      toY(gsap.utils.clamp(-1, 1, ny) * 30);
    });
    hero.addEventListener('pointerleave', () => {
      toX(0);
      toY(0);
    });
  }
}

/* ---------- Ask Bob (hero) — static mock until Phase 4 ---------- */
export function initHeroAsk() {
  const form = document.querySelector<HTMLFormElement>('[data-hero-ask]');
  const input = form?.querySelector<HTMLInputElement>('input');
  if (!form || !input) return;

  form.querySelectorAll<HTMLButtonElement>('[data-suggestion]').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.suggestion ?? '';
      input.focus();
    });
  });
}
