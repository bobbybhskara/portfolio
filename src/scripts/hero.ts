import { initMotion, lite, reducedMotion, hasFinePointer } from './motion';

/**
 * Hero motion (Figma "03 Notes" › Page load · Hero, Hero · scroll and cursor).
 *
 * Load (starts once the photo has decoded and the fonts are ready, or after
 * 1.2s at most with the blurred placeholder standing in; soft eases, 8–12px of
 * movement, nothing pops):
 *   glow 0–1.8s › BOB (faint depth layer) 0.2–1.8s › light streaks + warm glow
 *   0.4–2.4s › photo: dark silhouette fades in 0.5–1.9s while rising 12px
 *   0.5–2.3s, then is "lit" (brightness 0.15→1, saturation 0.6→1) 0.8–2.6s ›
 *   tagline, Ask Bob 1.4s+ (10px, 1.2s, 150ms stagger) › nav last and slowest
 *   1.8–3.4s (8px, 1.6s)
 * Scroll: BOB 0.6×, photo 1×, glow + streaks 0.3×; BOB scales 1→0.9, fades
 * Cursor: core glow follows ±30px and drifts on a 12s loop
 * Nav:    past the hero it hides on scroll down and returns on scroll up
 *         (wordmark stays hidden, pill turns solid); always shown at the top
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
  const streaks = q('[data-hero-streaks]');
  const warm = q('[data-hero-warm]');
  const bob = q('[data-hero-bob]');
  const bobScroll = q('[data-hero-bob-scroll]');
  const photo = q('[data-hero-photo]');
  const photoImg = q<HTMLImageElement>('[data-hero-photo-full]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');

  const heroFades = [...hero.querySelectorAll<HTMLElement>('[data-load-fade]')];
  const navFades = [...(nav?.querySelectorAll<HTMLElement>('[data-load-fade]') ?? [])];

  /* ---------- Page load ---------- */
  const playLoad = () => {
    if (reducedMotion) {
      gsap.set(photo, { filter: 'none' });
      gsap.to([glowLoad, streaks, warm, bob, photo, ...heroFades, ...navFades], {
        opacity: 1,
        duration: 0.15,
        ease: 'none',
      });
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: () => {
        // Drop the filters so the photo and wordmark don't stay on filter layers
        gsap.set([bob, photo], { filter: 'none' });
      },
    });

    tl.fromTo(glowLoad, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.8 }, 0)
      .fromTo(
        bob,
        { opacity: 0, y: 12, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out' },
        0.2,
      )
      .fromTo([streaks, warm], { opacity: 0 }, { opacity: 1, duration: 2, ease: 'power1.inOut' }, 0.4)
      // Photo: a dark silhouette fades in and rises…
      .fromTo(photo, { opacity: 0 }, { opacity: 1, duration: 1.4 }, 0.5)
      .fromTo(photo, { y: 12 }, { y: 0, duration: 1.8, ease: 'expo.out' }, 0.5)
      // …then gets "lit" as the light behind it comes up, like stage lights
      .fromTo(
        photo,
        { filter: 'brightness(0.15) saturate(0.6)' },
        { filter: 'brightness(1) saturate(1)', duration: 1.8, ease: 'power2.inOut' },
        0.8,
      )
      .fromTo(
        heroFades,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: 'expo.out' },
        1.4,
      )
      // Nav last and slowest
      .fromTo(
        navFades,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 1.6, stagger: 0.12, ease: 'expo.out' },
        1.8,
      );
  };

  // Hard refresh: the full photo may still be downloading. A blurred inline
  // placeholder (LQIP) is already in place, so wait at most ~1.2s for the full
  // photo (and the fonts, so the tagline doesn't reflow mid-fade), then start
  // anyway; the full photo cross-fades over the placeholder whenever it lands.
  const photoReady = photoImg
    ? photoImg.decode().catch(
        () =>
          new Promise<void>((res) => {
            if (photoImg.complete) return res();
            photoImg.addEventListener('load', () => res(), { once: true });
            photoImg.addEventListener('error', () => res(), { once: true });
          }),
      )
    : Promise.resolve();
  photoReady.then(() => photoImg?.classList.add('is-loaded'));

  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  const timeout = new Promise((res) => setTimeout(res, 1200));
  Promise.race([Promise.all([photoReady, fontsReady]), timeout]).then(() =>
    requestAnimationFrame(playLoad),
  );

  /* ---------- Nav: hide on scroll down, show on scroll up ---------- */
  if (nav) initNavScroll(nav, hero);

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
    y: () => hero.offsetHeight * 0.7, // glow, streaks, warm glow: 0.3× scroll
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

/* ---------- Ask Bob (hero): chips fill the pill and send it; the submit
   handler in sections.ts carries the question to the Ask Bob section ---------- */
export function initHeroAsk() {
  const form = document.querySelector<HTMLFormElement>('[data-hero-ask]');
  const input = form?.querySelector<HTMLInputElement>('input');
  if (!form || !input) return;

  form.querySelectorAll<HTMLButtonElement>('[data-suggestion]').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.suggestion ?? '';
      form.requestSubmit();
    });
  });
}

/* ---------- Nav visibility on scroll ----------
   Within the hero the nav is always shown. Past it, scrolling down 8px+
   hides it and scrolling up 8px+ brings it back (the pill only; the wordmark
   returns at the top). Keyboard focus inside the nav, or an open mobile menu,
   always shows it. Reduced motion: same states, no slide (CSS). */
function initNavScroll(nav: HTMLElement, hero: HTMLElement) {
  const THRESHOLD = 8;
  const menuToggle = nav.querySelector<HTMLElement>('[data-menu-toggle]');
  let lastY = window.scrollY;

  // Scroll events already fire at most once per frame, and this is cheap
  const update = () => {
    const y = window.scrollY;
    const past = y > hero.offsetHeight - nav.offsetHeight;
    nav.classList.toggle('is-scrolled', past);
    // Keyboard focus only: a mouse click leaves focus on the link, which
    // shouldn't pin the nav open
    const pinned = !!nav.querySelector(':focus-visible');
    const menuOpen = menuToggle?.getAttribute('aria-expanded') === 'true';
    if (!past || pinned || menuOpen) {
      nav.classList.remove('is-hidden');
      lastY = y;
      return;
    }
    const dy = y - lastY;
    if (Math.abs(dy) < THRESHOLD) return; // accumulate until it's a real scroll
    nav.classList.toggle('is-hidden', dy > 0);
    lastY = y;
  };

  window.addEventListener('scroll', update, { passive: true });
  nav.addEventListener('focusin', () => {
    if (nav.querySelector(':focus-visible')) nav.classList.remove('is-hidden');
  });
  update();
}
