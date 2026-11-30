import { initMotion, lite, reducedMotion, hasFinePointer, getLenis } from './motion';

/**
 * Everything below the hero. Same language as the hero reveal: soft eases,
 * fades and gentle rises — no lines, flashes or hard edges.
 */
export function initSections() {
  const { gsap, ScrollTrigger } = initMotion();

  initReveals(gsap, ScrollTrigger);
  initStatement(gsap);
  initWorkCards(gsap, ScrollTrigger);
  initAskMock(gsap, ScrollTrigger);
  initClips();
  initMagnetic(gsap);
  initLapTimer();
  initScrollSpy(ScrollTrigger);
  initAmbient(gsap);
  initAboutPhoto(gsap);
}

type Gsap = ReturnType<typeof initMotion>['gsap'];
type ST = ReturnType<typeof initMotion>['ScrollTrigger'];

/* ---------- Generic fade-up for headings, copy, clips ---------- */
function initReveals(gsap: Gsap, ScrollTrigger: ST) {
  const els = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  if (!els.length) return;

  if (reducedMotion) {
    gsap.set(els, { opacity: 0 });
    ScrollTrigger.batch(els, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, duration: 0.15, ease: 'none' }),
    });
    return;
  }

  gsap.set(els, { opacity: 0, y: 24 });
  ScrollTrigger.batch(els, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power2.out',
        stagger: 0.08,
        clearProps: 'transform',
      }),
  });
}

/* ---------- Statement: words go dim + blurred → bright + sharp ---------- */
function initStatement(gsap: Gsap) {
  const section = document.querySelector<HTMLElement>('[data-statement]');
  const words = gsap.utils.toArray<HTMLElement>('[data-statement] [data-word]');
  if (!section || !words.length || lite) return; // lite keeps the static two-tone design

  const textPrimary = '#f3f6fb';
  const textTertiary = '#6b7489';

  gsap.set(words, { color: textTertiary, opacity: 0.45, filter: 'blur(6px)' });

  gsap
    .timeline({
      scrollTrigger: {
        trigger: section.querySelector('p'),
        // first word lights up as the paragraph reaches the viewport centre,
        // the last one shortly after its bottom does
        start: 'top 62%',
        end: 'bottom 45%',
        scrub: 0.8,
      },
    })
    .to(words, {
      color: textPrimary,
      opacity: 1,
      filter: 'blur(0px)',
      ease: 'power1.out',
      stagger: 0.12,
      duration: 0.5,
    });
}

/* ---------- Work cards: rise 40px + fade, 100ms stagger ---------- */
function initWorkCards(gsap: Gsap, ScrollTrigger: ST) {
  const cards = gsap.utils.toArray<HTMLElement>('[data-card]');
  if (!cards.length) return;

  if (reducedMotion) {
    gsap.set(cards, { opacity: 0 });
    ScrollTrigger.batch(cards, {
      start: 'top 90%',
      once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, duration: 0.15, ease: 'none' }),
    });
    return;
  }

  gsap.set(cards, { opacity: 0, y: 40 });
  ScrollTrigger.batch(cards, {
    start: 'top 88%',
    once: true,
    onEnter: (b) =>
      gsap.to(b, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.1,
        clearProps: 'transform',
      }),
  });
}

/* ---------- Ask Bob (static mock until Phase 4) ---------- */
function initAskMock(gsap: Gsap, ScrollTrigger: ST) {
  const form = document.querySelector<HTMLFormElement>('[data-ask-form]');
  const input = document.querySelector<HTMLInputElement>('[data-ask-input]');
  const note = document.querySelector<HTMLElement>('[data-ask-note]');
  const answer = document.querySelector<HTMLElement>('[data-stream]');
  const askSection = document.getElementById('ask');

  // Example answer streams in word by word (~30ms/word) the first time it's seen
  if (answer && !lite) {
    const words = answer.textContent?.trim().split(/\s+/) ?? [];
    answer.textContent = '';
    const spans = words.map((w, i) => {
      const s = document.createElement('span');
      s.textContent = w;
      answer.append(s, i < words.length - 1 ? ' ' : '');
      return s;
    });
    gsap.set(spans, { opacity: 0 });
    ScrollTrigger.create({
      trigger: answer,
      start: 'top 80%',
      once: true,
      onEnter: () =>
        gsap.to(spans, { opacity: 1, duration: 0.35, ease: 'power1.out', stagger: 0.03 }),
    });
  }

  // Shorter placeholder on narrow screens so it isn't cut off
  if (input?.dataset.placeholderShort) {
    const full = input.placeholder;
    const short = input.dataset.placeholderShort;
    const mq = window.matchMedia('(max-width: 767px)');
    const apply = () => (input.placeholder = mq.matches ? short : full);
    apply();
    mq.addEventListener('change', apply);
  }

  // Chips fill the input (sending comes with the real endpoint in Phase 4)
  document.querySelectorAll<HTMLButtonElement>('#ask [data-suggestion]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!input) return;
      input.value = chip.dataset.suggestion ?? '';
      input.focus();
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (note) note.hidden = false;
  });

  // Hero pill: carry the question down to the Ask Bob section
  const heroForm = document.querySelector<HTMLFormElement>('[data-hero-ask]');
  heroForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = heroForm.querySelector('input')?.value.trim() ?? '';
    if (input && q) input.value = q;
    scrollToEl(askSection);
    input?.focus({ preventScroll: true });
  });
}

function scrollToEl(el: HTMLElement | null) {
  if (!el) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { duration: 1.4 }); // honours scroll-margin-top
  else el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
}

/* ---------- Clips: autoplay muted in view, pause out of view ---------- */
function initClips() {
  const videos = document.querySelectorAll<HTMLVideoElement>('[data-clip-video]');
  // Reduced motion: posters only, no autoplay (the click still opens YouTube)
  if (!videos.length || reducedMotion || !('IntersectionObserver' in window)) return;

  // 1. Attach the source only when the clip gets near the viewport
  const loader = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        const v = target as HTMLVideoElement;
        if (v.dataset.src && !v.src) {
          v.src = v.dataset.src;
          v.preload = 'auto';
        }
        loader.unobserve(v);
      }
    },
    { rootMargin: '400px 0px' },
  );

  // 2. Play while in view, pause out of view
  const player = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const v = target as HTMLVideoElement;
        const media = v.parentElement;
        if (isIntersecting) {
          if (!v.src && v.dataset.src) v.src = v.dataset.src;
          v.play()
            .then(() => media?.classList.add('is-playing'))
            .catch(() => {});
        } else {
          v.pause();
        }
      }
    },
    { threshold: 0.4 },
  );

  videos.forEach((v) => {
    loader.observe(v);
    player.observe(v);
  });
}

/* ---------- Contact buttons: subtle magnetic pull (max 8px) ---------- */
function initMagnetic(gsap: Gsap) {
  if (lite || !hasFinePointer) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const toX = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const toY = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      toX(gsap.utils.clamp(-1, 1, dx) * 8);
      toY(gsap.utils.clamp(-1, 1, dy) * 8);
    });
    el.addEventListener('pointerleave', () => {
      toX(0);
      toY(0);
    });
  });
}

/* ---------- Footer lap timer: time on site (easter egg) ---------- */
function initLapTimer() {
  const el = document.querySelector<HTMLElement>('[data-lap]');
  if (!el) return;
  const start = performance.now();
  const pad = (n: number) => String(n).padStart(2, '0');
  const render = () => {
    const ms = performance.now() - start;
    const m = Math.floor(ms / 60000) % 100;
    const s = Math.floor(ms / 1000) % 60;
    const cs = Math.floor(ms / 10) % 100;
    el.textContent = `${pad(m)}:${pad(s)}.${pad(cs)}`;
  };

  // Only tick while the footer is on screen
  let timer: number | undefined;
  const io = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      render();
      timer ??= window.setInterval(render, 50);
    } else if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  });
  io.observe(el);
}

/* ---------- Nav: active link follows the current section ---------- */
function initScrollSpy(ScrollTrigger: ST) {
  const links = new Map<string, HTMLElement>();
  document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]').forEach((a) => {
    links.set(a.getAttribute('href')!.slice(1), a);
  });
  if (!links.size) return;

  const setActive = (id: string | null) => {
    links.forEach((a, key) => {
      const on = key === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  // Above the first section the design shows "Work" active
  const first = links.keys().next().value ?? null;
  setActive(first);

  document.querySelectorAll<HTMLElement>('[data-section]').forEach((section) => {
    const id = section.dataset.section!;
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => {
        if (self.isActive) setActive(links.has(id) ? id : null);
      },
      onLeaveBack: () => {
        if (section.previousElementSibling?.matches('[data-section]')) return;
        setActive(first);
      },
    });
  });
}

/* ---------- Ambient glows: drift slower than the content ---------- */
function initAmbient(gsap: Gsap) {
  if (lite) return; // static on reduced motion / low-end
  gsap.utils.toArray<HTMLElement>('[data-ambient]').forEach((el) => {
    gsap.fromTo(
      el,
      { y: -80 },
      {
        y: 80, // moving down while the page moves up = ~0.85× scroll speed
        ease: 'none',
        scrollTrigger: {
          trigger: el.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
  });
}

/* ---------- About photo: gentle parallax inside its card ---------- */
function initAboutPhoto(gsap: Gsap) {
  const photo = document.querySelector<HTMLElement>('[data-about-photo]');
  if (!photo || lite) return;
  gsap.fromTo(
    photo,
    { yPercent: -4.5 },
    {
      yPercent: 4.5, // stays within the 6% overscan on each side
      ease: 'none',
      scrollTrigger: {
        trigger: photo.parentElement,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  );
}
