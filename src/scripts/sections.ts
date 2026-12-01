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
  initAskBob(gsap, ScrollTrigger);
  initClips();
  initMagnetic(gsap);
  initLapTimer();
  initScrollSpy(ScrollTrigger);
  initAmbient(gsap);
  initAboutPhoto(gsap);
  initSignature(gsap);
  initWorkDetail(gsap);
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
  const textTertiary = '#788297';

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

/* ---------- Ask Bob: streamed answers from /api/ask ----------
   The example exchange is the resting state. The first question clears it and
   the real conversation takes over the card. Replies stream in as they're
   generated (words fade in; instant under reduced motion). The log is
   aria-busy while an answer is streaming, so screen readers read it once,
   complete. */
type AskConfig = {
  errors: Record<'rate_limit' | 'busy' | 'network' | 'too_long' | 'generic', string>;
  contactLabel: string;
  contactHref: string;
  typingLabel: string;
  thinkingLabel: string;
  thinkingAfterMs: number;
  retryLabel: string;
  maxLength: number;
};
type Turn = { role: 'user' | 'assistant'; text: string };
const HISTORY_SENT = 6;

function initAskBob(gsap: Gsap, ScrollTrigger: ST) {
  const sectionEl = document.getElementById('ask');
  const formEl = document.querySelector<HTMLFormElement>('[data-ask-form]');
  const inputEl = document.querySelector<HTMLInputElement>('[data-ask-input]');
  const logEl = document.querySelector<HTMLElement>('[data-ask-log]');
  if (!sectionEl || !formEl || !inputEl || !logEl) return;
  const [section, form, input, log] = [sectionEl, formEl, inputEl, logEl];
  const send = document.querySelector<HTMLButtonElement>('[data-ask-send]');
  const exampleAnswer = document.querySelector<HTMLElement>('[data-stream]');
  const config = JSON.parse(section.dataset.askConfig ?? '{}') as AskConfig;

  // Example answer streams in word by word (~30ms/word) the first time it's seen
  if (exampleAnswer && !lite) {
    const words = exampleAnswer.textContent?.trim().split(/\s+/) ?? [];
    exampleAnswer.textContent = '';
    const spans = words.map((w, i) => {
      const s = document.createElement('span');
      s.textContent = w;
      exampleAnswer.append(s, i < words.length - 1 ? ' ' : '');
      return s;
    });
    gsap.set(spans, { opacity: 0 });
    ScrollTrigger.create({
      trigger: exampleAnswer,
      start: 'top 80%',
      once: true,
      onEnter: () =>
        gsap.to(spans, { opacity: 1, duration: 0.35, ease: 'power1.out', stagger: 0.03 }),
    });
  }

  // Shorter placeholder on narrow screens so it isn't cut off
  if (input.dataset.placeholderShort) {
    const full = input.placeholder;
    const short = input.dataset.placeholderShort;
    const mq = window.matchMedia('(max-width: 767px)');
    const apply = () => (input.placeholder = mq.matches ? short : full);
    apply();
    mq.addEventListener('change', apply);
  }

  const history: Turn[] = [];
  let busy = false;

  const setBusy = (on: boolean) => {
    busy = on;
    form.classList.toggle('is-live', on);
    log.setAttribute('aria-busy', String(on));
    if (send) send.disabled = on;
  };

  const scrollLog = () => {
    log.scrollTop = log.scrollHeight;
  };

  function addQuestion(text: string) {
    log.querySelectorAll('[data-ask-example]').forEach((el) => el.remove());
    const bubble = document.createElement('p');
    bubble.className = 'ask__bubble';
    bubble.textContent = text;
    log.append(bubble);
    return bubble;
  }

  function addAnswer() {
    const row = document.createElement('div');
    row.className = 'ask__answer';
    row.innerHTML =
      '<span class="ask__avatar" aria-hidden="true"></span>' +
      '<div class="ask__answer-body"><p class="ask__answer-text"></p></div>';
    const text = row.querySelector<HTMLElement>('.ask__answer-text')!;
    const typing = document.createElement('span');
    typing.className = 'ask__typing';
    typing.setAttribute('role', 'status');
    typing.setAttribute('aria-label', config.typingLabel);
    typing.innerHTML = `<i></i><i></i><i></i><span class="ask__thinking" aria-hidden="true">${config.thinkingLabel}</span>`;
    text.append(typing);
    log.append(row);
    scrollLog();
    // A slow first token shouldn't look frozen: say so, calmly
    setTimeout(() => {
      if (!typing.isConnected) return;
      typing.classList.add('is-slow');
      typing.setAttribute('aria-label', config.thinkingLabel);
    }, config.thinkingAfterMs);
    return text;
  }

  function showError(el: HTMLElement, code: keyof AskConfig['errors'], retry?: () => void) {
    el.classList.add('is-error');
    el.textContent = `${config.errors[code] ?? config.errors.generic} `;
    const a = document.createElement('a');
    a.href = config.contactHref;
    a.textContent = config.contactLabel;
    el.append(a, '.');
    if (retry) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--glass ask__retry';
      btn.textContent = config.retryLabel;
      btn.addEventListener('click', () => {
        if (busy) return;
        retry();
        if (hasFinePointer) input.focus({ preventScroll: true });
      });
      el.after(btn);
    }
    scrollLog();
  }

  /** Writes streamed text into `el`, a word at a time, without layout jumps. */
  function writer(el: HTMLElement) {
    let shown = '';
    let pending = '';
    let raf = 0;
    const flush = () => {
      raf = 0;
      // Release whole words only; keep a trailing partial word for later
      const cut = pending.search(/\s\S*$/);
      const ready = cut >= 0 ? pending.slice(0, cut + 1) : '';
      if (!ready) return;
      pending = pending.slice(ready.length);
      emit(ready);
    };
    const emit = (chunk: string) => {
      shown += chunk;
      if (lite) {
        el.textContent = shown;
      } else {
        for (const part of chunk.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) el.append(part);
          else {
            const w = document.createElement('span');
            w.className = 'ask__word';
            w.textContent = part;
            el.append(w);
          }
        }
      }
      scrollLog();
    };
    return {
      push(text: string) {
        el.querySelector('.ask__typing')?.remove();
        pending += text;
        if (!raf) raf = requestAnimationFrame(flush);
      },
      end() {
        if (raf) cancelAnimationFrame(raf);
        el.querySelector('.ask__typing')?.remove();
        if (pending) emit(pending);
        pending = '';
        return shown.trim();
      },
    };
  }

  /** Sends a question. `failed` is the answer row of a failed attempt at the
   * same question (Retry): it's replaced instead of asking again from scratch. */
  async function ask(raw: string, failed?: { row: Element; bubble: Element }) {
    const question = raw.trim().slice(0, config.maxLength);
    if (!question || busy) return;
    let bubble: Element;
    if (failed) {
      failed.row.remove();
      // Reuse the question bubble if it's still the last thing in the log
      bubble = failed.bubble.isConnected && log.lastElementChild === failed.bubble
        ? failed.bubble
        : addQuestion(question);
    } else {
      input.value = '';
      bubble = addQuestion(question);
    }
    const answerEl = addAnswer();
    const row = answerEl.closest('.ask__answer')!;
    const retry = () => void ask(question, { row, bubble });
    setBusy(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question, history: history.slice(-HISTORY_SENT) }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        const code = (data as { error?: string }).error;
        if (code === 'rate_limit' || code === 'too_long') showError(answerEl, code);
        else showError(answerEl, code === 'busy' ? 'busy' : 'generic', retry);
        return;
      }
      const out = writer(answerEl);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        out.push(value);
      }
      const answer = out.end();
      if (!answer) {
        showError(answerEl, 'generic', retry);
        return;
      }
      history.push({ role: 'user', text: question }, { role: 'assistant', text: answer });
    } catch {
      showError(answerEl, 'network', retry);
    } finally {
      setBusy(false);
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void ask(input.value);
  });

  // Chips fill the input and send
  section.querySelectorAll<HTMLButtonElement>('[data-suggestion]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (busy) return;
      void ask(chip.dataset.suggestion ?? '');
      // Keep focus nearby for keyboard users; don't pop the keyboard on phones
      if (hasFinePointer) input.focus({ preventScroll: true });
    });
  });

  // Hero pill and its chips: carry the question down here and send it
  const heroForm = document.querySelector<HTMLFormElement>('[data-hero-ask]');
  heroForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const heroInput = heroForm.querySelector('input');
    const q = heroInput?.value.trim() ?? '';
    scrollToEl(section);
    if (hasFinePointer || !q) input.focus({ preventScroll: true });
    if (q) {
      if (heroInput) heroInput.value = '';
      void ask(q);
    }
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

/* ---------- Signature transition into Ask Bob (once, scrubbed) ----------
   One fixed glow layer behind the transparent sections. As Ask Bob comes up it
   grows from a small soft point in the centre to fill the screen, holds as the
   section's background, then fades out as Motion arrives. */
function initSignature(gsap: Gsap) {
  const layer = document.querySelector<HTMLElement>('[data-signature]');
  const glow = document.querySelector<HTMLElement>('[data-signature-glow]');
  const section = document.getElementById('ask');
  if (!layer || !glow || !section || lite) return; // lite keeps the static glow

  document.documentElement.classList.add('signature-live');
  gsap.set(glow, { scale: 0.18, opacity: 0 });

  // Grow: from when the section's top enters until it's near the top
  gsap
    .timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 100%',
        end: 'top 10%',
        scrub: 0.6,
      },
    })
    .to(glow, { opacity: 1, duration: 0.35, ease: 'power1.in' }, 0)
    .to(glow, { scale: 1, duration: 1, ease: 'power2.inOut' }, 0);

  // Leave: dissolve outward as the section scrolls away
  gsap.fromTo(
    glow,
    { opacity: 1 },
    {
      opacity: 0,
      scale: 1.15,
      ease: 'power1.in',
      immediateRender: false,
      scrollTrigger: {
        trigger: section,
        start: 'bottom 90%',
        end: 'bottom 20%',
        scrub: 0.6,
      },
    },
  );

  // Hide the layer entirely when it's not in play (saves compositing)
  initMotion().ScrollTrigger.create({
    trigger: section,
    start: 'top 100%',
    end: 'bottom 20%',
    onToggle: (self) => gsap.set(layer, { visibility: self.isActive ? 'visible' : 'hidden' }),
  });
}

/* ---------- Work card → detail view ----------
   Native <dialog> (focus trap, Escape, inert page). Opens with a soft expand
   from the clicked card; closes with a short fade back. Reduced motion: 150 ms
   fade. Focus returns to the card that opened it. */
function initWorkDetail(gsap: Gsap) {
  const dialog = document.querySelector<HTMLDialogElement>('[data-detail]');
  const panel = dialog?.querySelector<HTMLElement>('[data-detail-panel]');
  const scrim = dialog?.querySelector<HTMLElement>('[data-detail-scrim]');
  if (!dialog || !panel || !scrim || typeof dialog.showModal !== 'function') return;

  const items = [...dialog.querySelectorAll<HTMLElement>('[data-detail-item]')];
  let trigger: HTMLElement | null = null;
  let closing = false;

  const open = (slug: string, from: HTMLElement) => {
    const item = items.find((i) => i.dataset.detailItem === slug);
    if (!item) return;
    trigger = from;
    items.forEach((i) => (i.hidden = i !== item));
    dialog.setAttribute('aria-labelledby', `detail-title-${slug}`);

    getLenis()?.stop();
    document.documentElement.classList.add('has-modal');
    dialog.showModal();
    dialog.scrollTop = 0;
    gsap.killTweensOf([panel, scrim]);

    if (reducedMotion) {
      gsap.fromTo([scrim, panel], { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none' });
      return;
    }

    // Expand from the card: start a little smaller, shifted toward the card
    const card = from.closest('.work-card') ?? from;
    const c = card.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const dx = (c.left + c.width / 2 - (p.left + p.width / 2)) * 0.35;
    const dy = (c.top + c.height / 2 - (p.top + p.height / 2)) * 0.35;
    const scale = gsap.utils.clamp(0.82, 0.96, c.width / p.width);

    gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' });
    gsap.fromTo(
      panel,
      { opacity: 0, x: dx, y: dy, scale },
      { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.8, ease: 'expo.out', clearProps: 'transform' },
    );
    gsap.fromTo(
      item.querySelectorAll('[data-detail-fade]'),
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, delay: 0.15, ease: 'expo.out' },
    );
  };

  const finish = () => {
    dialog.close();
    document.documentElement.classList.remove('has-modal');
    getLenis()?.start();
    gsap.set([panel, scrim], { clearProps: 'all' });
    trigger?.focus({ preventScroll: true });
    closing = false;
  };

  const close = () => {
    if (!dialog.open || closing) return;
    closing = true;
    if (reducedMotion) {
      gsap.to([scrim, panel], { opacity: 0, duration: 0.15, ease: 'none', onComplete: finish });
      return;
    }
    gsap.to(scrim, { opacity: 0, duration: 0.4, ease: 'power2.in' });
    gsap.to(panel, {
      opacity: 0,
      y: 12,
      scale: 0.98,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: finish,
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn.dataset.openProject!, btn));
  });
  dialog.querySelector('[data-detail-close]')?.addEventListener('click', close);
  scrim.addEventListener('click', close);
  // Escape: animate out instead of the instant native close
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
}
