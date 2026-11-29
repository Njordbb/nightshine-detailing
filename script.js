/* NIGHTSHINE · interactions & motion */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  let lenis = null;
  // secret 10% off: shared by every price renderer on the page
  const deal = { on: false, subs: [] };
  const dealHTML = (n) => { const b = Math.round(n); return deal.on ? `<s class="was">$${b}</s>$${Math.round(b * 0.9)}` : '$' + b; };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- Fallback: no GSAP (offline CDN) ---------- */
  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.remove('js');
    initRoad(); initMobileBays(); initRing(); initPackages(); initForm(); initDeal(); initNav(false); initMobileMenu();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll ---------- */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.__lenis = lenis;
  }
  // anchor links through Lenis
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -20, duration: 1.6 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Split helpers ---------- */
  $$('[data-split] .line').forEach((line) => {
    const inner = document.createElement('span');
    inner.className = 'line__in';
    while (line.firstChild) inner.appendChild(line.firstChild);
    line.appendChild(inner);
  });
  $$('[data-scrub-words]').forEach((el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  /* ---------- Preloader → intro ---------- */
  const loader = $('.loader');
  const heroLines = $$('.hero__title .line__in');
  gsap.set(heroLines, { yPercent: 110 });
  gsap.set(['.hero__eyebrow', '.hero__lede', '.hero__ctas > *', '.hero__steps'], { opacity: 0, y: 24 });
  gsap.set('.nav', { yPercent: -150, opacity: 0 });

  const intro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero__video', { scale: 1.35 }, { scale: 1.08, duration: 2.4, ease: 'power3.out' }, 0)
      .to(heroLines, { yPercent: 0, duration: 1.4, stagger: 0.12 }, 0.15)
      .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 1 }, 0.3)
      .to('.nav', { yPercent: 0, opacity: 1, duration: 1.2 }, 0.4)
      .to('.hero__lede', { opacity: 1, y: 0, duration: 1 }, 0.6)
      .to('.hero__ctas > *', { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.7)
      .to('.hero__steps', { opacity: 1, y: 0, duration: 1 }, 0.85)
      .add(() => { lenis && lenis.start(); }, 0.5);
  };

  if (reduce) {
    loader && loader.remove();
    gsap.set([heroLines, '.hero__eyebrow', '.hero__lede', '.hero__ctas > *', '.hero__steps', '.nav'], { clearProps: 'all' });
  } else {
    const count = $('.loader__count span');
    const state = { v: 0 };
    let loaded = false;
    const video = $('.hero__video');
    const done = () => { loaded = true; };
    if (video && video.readyState >= 3) done();
    else if (video) { video.addEventListener('canplaythrough', done, { once: true }); video.addEventListener('error', done, { once: true }); }
    setTimeout(done, 2600); // never wait too long

    const ltl = gsap.timeline();
    ltl
      .to(state, { v: 82, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { count.textContent = String(Math.round(state.v)).padStart(3, '0'); } })
      .to('.loader__bar i', { scaleX: 0.82, duration: 1.1, ease: 'power2.inOut' }, 0)
      .add(() => {
        if (!loaded) { ltl.pause(); const id = setInterval(() => { if (loaded) { clearInterval(id); ltl.resume(); } }, 60); }
      })
      .to(state, { v: 100, duration: 0.4, ease: 'power1.out', onUpdate: () => { count.textContent = String(Math.round(state.v)).padStart(3, '0'); } })
      .to('.loader__bar i', { scaleX: 1, duration: 0.4 }, '<')
      .to('.loader__inner', { y: -40, opacity: 0, duration: 0.6, ease: 'power3.in' }, '+=0.1')
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.15')
      .add(intro, '-=0.65')
      .add(() => loader.remove());
  }

  /* ---------- Hero scroll choreography ---------- */
  if (!reduce) {
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .fromTo('[data-hero-media]', { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(6% 4% 10% 4% round 28px)', ease: 'none' }, 0)
      .to('.hero__video', { yPercent: 12, ease: 'none' }, 0)
      .to('.hero__content', { yPercent: -18, opacity: 0.2, ease: 'none' }, 0)
      .to('.hero__steps', { opacity: 0, ease: 'none' }, 0);
  }
  // step ticker
  const steps = $$('.hero__steps li');
  let stepI = 0;
  setInterval(() => {
    steps[stepI].classList.remove('is-active');
    stepI = (stepI + 1) % steps.length;
    void steps[stepI].offsetWidth;
    steps[stepI].classList.add('is-active');
  }, 2600);

  /* ---------- Generic line reveals (non-hero) ---------- */
  $$('[data-split]').forEach((el) => {
    if (el.closest('.hero')) return;
    const lines = $$('.line__in', el);
    if (reduce) return;
    gsap.fromTo(lines, { yPercent: 110, rotate: 2 }, {
      yPercent: 0, rotate: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });
  $$('.reveal-up').forEach((el) => {
    if (reduce) return;
    gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // eyebrows
  if (!reduce) $$('.eyebrow:not(.hero__eyebrow)').forEach((el) => {
    gsap.from(el, { opacity: 0, x: -20, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* ---------- Manifesto word scrub ---------- */
  $$('[data-scrub-words]').forEach((el) => {
    const words = $$('.w', el);
    if (reduce) return;
    gsap.fromTo(words, { opacity: 0.12, filter: 'blur(8px)', y: 10 }, {
      opacity: 1, filter: 'blur(0px)', y: 0, ease: 'none', stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 }
    });
  });

  /* ---------- Velocity marquee ---------- */
  const track = $('[data-marquee]');
  if (track) {
    track.innerHTML += track.innerHTML; // duplicate for seamless loop
    let x = 0, dir = -1, boost = 0;
    const half = () => track.scrollWidth / 2;
    if (!reduce) {
      gsap.ticker.add(() => {
        x += (0.6 + boost) * dir;
        const h = half();
        if (x <= -h) x += h; if (x > 0) x -= h;
        track.style.transform = `translate3d(${x}px,0,0)`;
        boost *= 0.92;
      });
      ScrollTrigger.create({
        onUpdate: (self) => { dir = self.direction === 1 ? -1 : 1; boost = Math.min(Math.abs(self.getVelocity()) / 220, 14); }
      });
    }
  }

  /* ---------- Showcase car ---------- */
  const car = $('[data-tilt-car]');
  if (car && !reduce) {
    gsap.fromTo('.showcase__car img', { xPercent: 22, opacity: 0, scale: 0.9 }, {
      xPercent: 0, opacity: 1, scale: 1, ease: 'expo.out', duration: 1.8,
      scrollTrigger: { trigger: car, start: 'top 80%' }
    });
    gsap.from('.showcase .tag', { opacity: 0, scale: 0.8, duration: 0.8, stagger: 0.15, ease: 'back.out(2)', delay: 0.6, scrollTrigger: { trigger: car, start: 'top 70%' } });
    gsap.to('.showcase__car img', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.showcase', start: 'top bottom', end: 'bottom top', scrub: true } });
    if (fine) {
      const img = $('img', car);
      const rx = gsap.quickTo(img, 'rotationY', { duration: 0.8, ease: 'power3' });
      const ry = gsap.quickTo(img, 'rotationX', { duration: 0.8, ease: 'power3' });
      car.addEventListener('mousemove', (e) => {
        const r = car.getBoundingClientRect();
        rx(((e.clientX - r.left) / r.width - 0.5) * 14);
        ry(-((e.clientY - r.top) / r.height - 0.5) * 8);
      });
      car.addEventListener('mouseleave', () => { rx(0); ry(0); });
    }
  }
  // counters
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count); const dec = parseInt(el.dataset.decimals || '0', 10);
    const fmt = (v) => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-AU');
    if (reduce) { el.textContent = fmt(end); return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v)), scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* ---------- Service bays ---------- */
  const bays = $$('.bay');
  bays.forEach((bay, i) => {
    const flip = bay.classList.contains('bay--flip');
    const img = $('.bay__img', bay);
    const pic = $('.bay__ground', bay);
    const body = $('.bay__body', bay);
    const num = $('.bay__num', bay);
    const corner = flip ? '60px 4px 4px 4px' : '4px 60px 4px 4px';

    if (!reduce) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: bay, start: 'top 78%' } });
      // the panel is now just a faded dot pattern under the road: fade it in, no box-shaped wipe
      tl.fromTo(pic, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0)
        .from($$('.bay__kicker, .bay__title, .bay__desc, .bay__spec, .bay__link', body), { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 }, 0.5)
        .from($$('.chips li', body), { y: 16, opacity: 0, scale: 0.9, duration: 0.7, ease: 'back.out(2)', stagger: 0.06 }, 0.8)
        .from($$('figcaption, .bay__badge', bay), { opacity: 0, y: 10, duration: 0.8 }, 1.1)
        .fromTo(num, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }, 0.2);

      // number drift (the dot pattern stays locked to the road, no parallax)
      gsap.to(num, { yPercent: -35, ease: 'none', scrollTrigger: { trigger: bay, start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    // clicking the scene still books that bay (no hover movement on the panel)
    if (fine && !reduce) {
      const media = $('.bay__media', bay);
      media.addEventListener('click', () => { const l = $('.bay__link', bay); l && l.click(); });
      media.style.cursor = 'pointer';
    }
  });
  // bay index indicator
  const idx = $('.bays__index');
  if (idx && bays.length) {
    const cur = $('.bays__index-cur', idx);
    ScrollTrigger.create({
      trigger: '.bays__list', start: 'top 60%', end: 'bottom 40%',
      onToggle: (s) => idx.classList.toggle('is-on', s.isActive),
      onUpdate: (s) => { gsap.set('.bays__index-bar i', { scaleY: s.progress }); }
    });
    bays.forEach((b) => ScrollTrigger.create({ trigger: b, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => { if (s.isActive) cur.textContent = b.dataset.bay; } }));
  }
  // aurora drifts with scroll
  if (!reduce) {
    gsap.to('.bays .a1', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.bays', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.bays .a2', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.bays', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- Reviews marquee rows ---------- */
  $$('[data-review-row]').forEach((row) => {
    row.innerHTML += row.innerHTML;
    $$('.review', row).forEach((r, i) => { if (i >= row.children.length / 2) r.setAttribute('aria-hidden', 'true'); });
    if (reduce) return;
    const left = row.dataset.reviewRow === 'left';
    let x = left ? 0 : -row.scrollWidth / 2, speed = 0.45, target = 0.45;
    row.addEventListener('mouseenter', () => (target = 0));
    row.addEventListener('mouseleave', () => (target = 0.45));
    gsap.ticker.add(() => {
      speed += (target - speed) * 0.08;
      const h = row.scrollWidth / 2;
      x += left ? -speed : speed;
      if (x <= -h) x += h; if (x > 0) x -= h;
      row.style.transform = `translate3d(${x}px,0,0)`;
    });
  });
  if (!reduce) gsap.from('.rating', { scale: 0.85, opacity: 0, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.rating', start: 'top 90%' } });

  /* ---------- Booking/contact reveals ---------- */
  if (!reduce) {
    gsap.from('.form', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.form', start: 'top 85%' } });
    gsap.from('.form__step', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.form', start: 'top 75%' } });
    gsap.from('.contact__list li', { x: -30, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.contact__list', start: 'top 85%' } });
    gsap.fromTo('.contact__map', { clipPath: 'inset(10% 10% 10% 10% round 24px)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', opacity: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.contact__map', start: 'top 85%' } });
    gsap.from('.footer__giant', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });
  }

  /* ---------- Cursor, magnetic, footer glow ---------- */
  if (fine && !reduce) {
    const cursor = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.1 }), dy = gsap.quickTo(dot, 'y', { duration: 0.1 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    window.addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('mouseover', (e) => {
      const v = e.target.closest('[data-cursor]');
      const l = e.target.closest('a, button, label, input, textarea');
      cursor.classList.toggle('is-view', !!v);
      cursor.classList.toggle('is-link', !v && !!l);
      if (v) label.textContent = v.dataset.cursor;
    });
    document.addEventListener('mouseleave', () => gsap.to(cursor, { opacity: 0 }));
    document.addEventListener('mouseenter', () => gsap.to(cursor, { opacity: 1 }));

    $$('[data-magnetic]').forEach((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener('mouseleave', () => { mx(0); my(0); });
    });
  }
  const giant = $('[data-giant]');
  if (giant) giant.addEventListener('mousemove', (e) => {
    const r = giant.getBoundingClientRect();
    giant.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
    giant.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
  });

  initNav(true); initMobileMenu(); initRoad(); initMobileBays(); initRing(); initPackages(); initForm(); initDeal();
  window.addEventListener('load', () => ScrollTrigger.refresh());

  /* ================= helpers ================= */
  function initNav(withScroll) {
    const nav = $('[data-nav]');
    let last = 0;
    const onScroll = (y) => {
      if (y > 300 && y > last + 4) nav.classList.add('is-hidden');
      else if (y < last - 4 || y < 300) nav.classList.remove('is-hidden');
      last = y;
    };
    if (withScroll && lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
    else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
    nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
    // active section
    const links = $$('.nav__links a');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => io.observe(s));
  }

  function initMobileMenu() {
    const btn = $('.nav__burger'), menu = $('#mobile-menu');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
      if (open && window.gsap && !reduce) gsap.from($$('a', menu), { y: 40, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'expo.out' });
      lenis && (open ? lenis.stop() : lenis.start());
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }
  function closeMenu() {
    const btn = $('.nav__burger'), menu = $('#mobile-menu');
    if (!btn || btn.getAttribute('aria-expanded') !== 'true') return;
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu');
    menu.hidden = true; lenis && lenis.start();
  }

  /* Scroll-driven top-down road through the service bays.
     Each bay is a drive-through wash tunnel. The car starts dusty, rolls through each tunnel
     as you scroll, parks just past the exit (its STOP sign turns green), and that bay's
     moment plays: 1 shiny + wet with water trail, 2 sparkles, 3 chat bubbles, 4 photo crowd.
     Everything rewinds when you scroll back up.

     Performance model: nothing is repainted while you scroll.
       - Road, scenery, tunnels, signs, car parts, people and stars are pre-drawn once into
         bitmaps (canvas or <img> of an SVG).
       - Everything that moves only changes transform or opacity, which the GPU composites.
       - Looping effects only run while their bay is on screen.
     Desktop: one road weaves through every bay. Tablet: a road per panel. Phone: none. */
  function initRoad() {
    const list = $('.bays__list');
    const host = list && $('.road', list);
    if (!host) return;
    const panels = $$('.bay__img', list);
    const G = window.gsap || null;
    const anim = !!G && !reduce;
    const NS = 'http://www.w3.org/2000/svg';
    const PHONE = 760;
    const S = { ready: false };
    let refs = {}, fx = [], running = false, raf = 0;

    // asphalt grain tile, generated once
    const tile = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 160;
      const g = c.getContext('2d'); const img = g.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255, a = Math.random() < 0.5 ? Math.random() * 40 : Math.random() * 14;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = a;
      }
      g.putImageData(img, 0, 0);
      return c.toDataURL();
    })();

    const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const f2 = (n) => n.toFixed(2);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const oct = (r) => Array.from({ length: 8 }, (_, k) => {
      const a = (Math.PI / 8) + k * Math.PI / 4;
      return f2(Math.cos(a) * r) + ',' + f2(Math.sin(a) * r);
    }).join(' ');
    const star = (r) => { const k = r * 0.16; return `M0 ${f2(-r)} C${f2(k)} ${f2(-k)} ${f2(k)} ${f2(-k)} ${f2(r)} 0 C${f2(k)} ${f2(k)} ${f2(k)} ${f2(k)} 0 ${f2(r)} C${f2(-k)} ${f2(k)} ${f2(-k)} ${f2(k)} ${f2(-r)} 0 C${f2(-k)} ${f2(-k)} ${f2(-k)} ${f2(-k)} 0 ${f2(-r)}Z`; };

    // write-only-when-changed helpers keep per-frame DOM work near zero
    const setCls = (el, c, on) => { const k = '_' + c; if (el[k] !== on) { el[k] = on; el.classList.toggle(c, on); } };
    const setOp = (el, v) => { if (el._op === undefined || Math.abs(el._op - v) > 0.01) { el._op = v; el.style.opacity = f2(v); } };

    /* ---------- sprite helpers ---------- */
    const div = (cls, parent = host) => { const d = document.createElement('div'); if (cls) d.className = cls; parent.appendChild(d); return d; };
    const place = (el, x, y, w, h) => { Object.assign(el.style, { left: f2(x) + 'px', top: f2(y) + 'px', width: f2(w) + 'px', height: f2(h) + 'px' }); return el; };
    const svgURL = (vb, inner, defs = '') => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${GDEFS}${defs}</defs>${inner}</svg>`);
    // an <img> of an SVG: rasterised once by the browser, then just a texture
    const img = (parent, cls, vb, inner, x, y, w, h, defs) => {
      const i = new Image(); i.className = cls || ''; i.alt = ''; i.decoding = 'async'; i.draggable = false;
      i.src = svgURL(vb, inner, defs);
      place(i, x, y, w, h); parent.appendChild(i);
      return i;
    };

    const GDEFS = `
      <radialGradient id="rdShadowR"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".6" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <linearGradient id="rdBody" x1="0" x2="1"><stop offset="0" stop-color="#050706"/><stop offset=".22" stop-color="#18201b"/><stop offset=".5" stop-color="#2b3530"/><stop offset=".78" stop-color="#18201b"/><stop offset="1" stop-color="#050706"/></linearGradient>
      <linearGradient id="rdGloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".32" stop-color="#d4ffe9" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".66" stop-color="#3df5a2" stop-opacity=".22"/><stop offset=".74" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="rdGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3a2e"/><stop offset="1" stop-color="#050b08"/></linearGradient>
      <linearGradient id="rdRoof" x1="0" x2="1"><stop offset="0" stop-color="#0b0f0d"/><stop offset=".5" stop-color="#1c2420"/><stop offset="1" stop-color="#0b0f0d"/></linearGradient>
      <linearGradient id="rdWall" x1="0" x2="1"><stop offset="0" stop-color="#26302b"/><stop offset=".12" stop-color="#151b18"/><stop offset=".88" stop-color="#151b18"/><stop offset="1" stop-color="#26302b"/></linearGradient>
      <linearGradient id="rdRoofGloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#3df5a2" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="rdBeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#eafff4" stop-opacity=".28"/><stop offset=".5" stop-color="#bfffdc" stop-opacity=".08"/><stop offset="1" stop-color="#bfffdc" stop-opacity="0"/></linearGradient>
      <linearGradient id="rdBld" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e2522"/><stop offset="1" stop-color="#111614"/></linearGradient>
      <linearGradient id="rdSolar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a3040"/><stop offset="1" stop-color="#0b161e"/></linearGradient>
      <radialGradient id="rdLeaf" cx=".4" cy=".35"><stop offset="0" stop-color="#3f8f5e"/><stop offset=".6" stop-color="#1f5c3a"/><stop offset="1" stop-color="#0e2f1e"/></radialGradient>
      <radialGradient id="rdHead"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#d4ffe9" stop-opacity="0"/></radialGradient>
      <radialGradient id="rdTail"><stop offset="0" stop-color="#ff4455" stop-opacity=".95"/><stop offset="1" stop-color="#ff2233" stop-opacity="0"/></radialGradient>
      <radialGradient id="rdStarGlow"><stop offset="0" stop-color="#d4ffe9" stop-opacity=".55"/><stop offset="1" stop-color="#3df5a2" stop-opacity="0"/></radialGradient>
      <linearGradient id="rdRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef3a42"/><stop offset="1" stop-color="#a5121c"/></linearGradient>
      <linearGradient id="rdGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cffb4"/><stop offset="1" stop-color="#0a9a59"/></linearGradient>
      <linearGradient id="rdSignGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

    /* ---------- car parts (all drawn pointing up, centred at 0,0; viewBox -64 -222 128 280) ---------- */
    const CAR_VB = '-64 -222 128 280';
    const BODY = 'M-15 -46 Q-22.5 -45 -22.5 -35 L-23 34 Q-22.5 45.5 -13 46.5 L13 46.5 Q22.5 45.5 23 34 L22.5 -35 Q22.5 -45 15 -46 Z';
    const CLIP = `<clipPath id="rdBodyClip"><path d="${BODY}"/></clipPath>`;
    const carBase = `
      <rect x="-28" y="-50" width="64" height="112" rx="22" fill="url(#rdShadowR)"/>
      <path d="M-17 -46 L17 -46 L58 -215 L-58 -215 Z" fill="url(#rdBeam)"/>
      <rect x="-24" y="-35" width="4" height="15" rx="2" fill="#050605"/><rect x="20" y="-35" width="4" height="15" rx="2" fill="#050605"/>
      <rect x="-24.5" y="20" width="4.5" height="16" rx="2" fill="#050605"/><rect x="20" y="20" width="4.5" height="16" rx="2" fill="#050605"/>
      <path d="${BODY}" fill="url(#rdBody)" stroke="rgba(125,255,192,.35)" stroke-width=".8"/>
      <path d="${BODY}" fill="url(#rdGloss)" opacity=".12"/>
      <path d="M-9 -44 Q-10 -34 -11 -24 M9 -44 Q10 -34 11 -24" stroke="rgba(255,255,255,.12)" stroke-width=".9" fill="none"/>
      <path d="M-17.5 -21 Q0 -27 17.5 -21 L15.5 -6 Q0 -9 -15.5 -6 Z" fill="url(#rdGlass)"/>
      <rect x="-15.5" y="-6" width="31" height="26" rx="5" fill="url(#rdRoof)"/>
      <rect x="-11" y="-2" width="22" height="18" rx="3" fill="rgba(4,14,10,.75)" stroke="rgba(125,255,192,.12)" stroke-width=".6"/>
      <path d="M-15.5 20 Q0 23 15.5 20 L13.5 31 Q0 33.5 -13.5 31 Z" fill="url(#rdGlass)"/>
      <rect x="-18.6" y="-5" width="2.2" height="24" rx="1.1" fill="#0a1a14"/><rect x="16.4" y="-5" width="2.2" height="24" rx="1.1" fill="#0a1a14"/>
      <ellipse cx="-24.6" cy="-13" rx="3.4" ry="2.1" fill="#101512" stroke="rgba(125,255,192,.3)" stroke-width=".5"/>
      <ellipse cx="24.6" cy="-13" rx="3.4" ry="2.1" fill="#101512" stroke="rgba(125,255,192,.3)" stroke-width=".5"/>`;
    const carGloss = `<path d="${BODY}" fill="url(#rdGloss)"/><path d="M-12 -21.5 Q-4 -24 4 -24.2 L-2 -8.6 Q-8 -8 -13.6 -7 Z" fill="rgba(255,255,255,.22)"/>`;
    const carLamps = `
      <path d="M-18 -44.6 Q-13 -46.2 -7.5 -46 L-8 -43.4 Q-13 -43.4 -17 -42.2 Z" fill="#f2fff8"/>
      <path d="M18 -44.6 Q13 -46.2 7.5 -46 L8 -43.4 Q13 -43.4 17 -42.2 Z" fill="#f2fff8"/>
      <circle cx="-12.5" cy="-44.6" r="6" fill="url(#rdHead)"/><circle cx="12.5" cy="-44.6" r="6" fill="url(#rdHead)"/>
      <rect x="-19" y="44.2" width="10" height="2.4" rx="1.2" fill="#ff3344"/><rect x="9" y="44.2" width="10" height="2.4" rx="1.2" fill="#ff3344"/>`;
    const carBrake = `<ellipse cx="-14" cy="47" rx="11" ry="6" fill="url(#rdTail)"/><ellipse cx="14" cy="47" rx="11" ry="6" fill="url(#rdTail)"/>`;
    const clipped = (s) => `<g clip-path="url(#rdBodyClip)">${s}</g>`;
    const dirtSVG = () => {
      const r = rng(7); let s = '<rect x="-24" y="-48" width="48" height="96" fill="rgba(128,108,78,.42)"/>';
      for (let i = 0; i < 34; i++) {
        const side = r() < 0.55, x = side ? (r() < 0.5 ? -1 : 1) * (14 + r() * 9) : (r() - 0.5) * 36;
        const y = (r() - 0.5) * 90, rx = 1.2 + r() * (side ? 4.5 : 2.6), ry = rx * (0.6 + r() * 0.8);
        s += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="rgba(${92 + (r() * 30) | 0},${72 + (r() * 22) | 0},${46 + (r() * 16) | 0},${f2(0.45 + r() * 0.4)})"/>`;
      }
      return clipped(s);
    };
    const foamSVG = () => {
      const r = rng(11); let s = '';
      for (let i = 0; i < 40; i++) s += `<circle cx="${f2((r() - 0.5) * 50)}" cy="${f2((r() - 0.5) * 96)}" r="${f2(3 + r() * 7)}" fill="rgba(255,255,255,${f2(0.55 + r() * 0.4)})"/>`;
      return clipped(s);
    };
    const wetSVG = () => {
      const r = rng(23); let s = '<rect x="-24" y="-48" width="48" height="96" fill="rgba(10,40,50,.28)"/>';
      for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 40, y = -40 + r() * 70; s += `<path d="M${f2(x)} ${f2(y)} q ${f2((r() - 0.5) * 2)} ${f2(6 + r() * 8)} 0 ${f2(12 + r() * 10)}" stroke="rgba(220,245,255,.35)" stroke-width=".8" fill="none" stroke-linecap="round"/>`; }
      for (let i = 0; i < 52; i++) {
        const x = (r() - 0.5) * 44, y = (r() - 0.5) * 92, rr = 0.45 + r() * 1.25;
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(rr)}" fill="rgba(235,250,255,${f2(0.5 + r() * 0.4)})"/><circle cx="${f2(x - rr * 0.3)}" cy="${f2(y - rr * 0.3)}" r="${f2(rr * 0.35)}" fill="#fff"/>`;
      }
      return clipped(s);
    };
    const bodyMask = "url(\"data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CAR_VB}"><path d="${BODY}"/></svg>`) + "\")";

    /* ---------- scenery (rasterised into the road bitmap) ---------- */
    function sceneSVG(i, box, st, sc, rw, TW) {
      const r = rng(101 + i * 17);
      const L = S.carL;
      const ch = TW / 2 + 16 * sc;
      const rects = [];
      const circles = [];
      const R = (x0, y0, x1, y1) => rects.push({ x0, y0, x1, y1 });
      R(st.x - ch, box.y - 60, st.x + ch, box.y + box.h + 60);
      circles.push({ x: st.signX, y: st.signY, r: 40 * st.sgs });
      R(box.x, box.y + box.h - 44, box.x + 290 * Math.max(sc, .8), box.y + box.h);
      if (i === 1) R(box.x + box.w - 140, box.y, box.x + box.w, box.y + 56);
      if (i === 0) { R(st.x - rw * 0.75 - 110 * sc, st.park - 26 * sc, st.x - rw / 2, st.park + 34 * sc); circles.push({ x: st.lane, y: st.park, r: L * 0.8 }); }
      if (i === 1) circles.push({ x: st.lane, y: st.park, r: L * 1.25 });
      if (i === 2) R(box.x, st.park - L * 1.5, st.x - rw / 2, st.park + L * 1.5);
      if (i === 3) circles.push({ x: st.lane, y: st.park, r: L * 1.85 });
      const hitRect = (x0, y0, x1, y1, pad = 0) => rects.some((q) => x1 + pad > q.x0 && x0 - pad < q.x1 && y1 + pad > q.y0 && y0 - pad < q.y1)
        || circles.some((c) => { const nx = clamp(c.x, x0, x1), ny = clamp(c.y, y0, y1); return Math.hypot(c.x - nx, c.y - ny) < c.r + pad; });
      const sides = [
        { a: box.x + 10, b: st.x - ch - 4, outer: 'left' },
        { a: st.x + ch + 4, b: box.x + box.w - 10, outer: 'right' }
      ];
      let html = '';
      sides.forEach((sd) => {
        const sw = sd.b - sd.a;
        if (sw < 44 * sc) return;
        let y = box.y + 12 + r() * 20 * sc, n = 0;
        while (y < box.y + box.h - 40 * sc && n < 4) {
          const bw = clamp(sw * (0.42 + r() * 0.38), 36 * sc, 130 * sc), bh = (44 + r() * 72) * sc;
          const x0 = sd.outer === 'left' ? sd.a + r() * 8 * sc : sd.b - bw - r() * 8 * sc;
          if (y + bh < box.y + box.h - 8 && !hitRect(x0, y, x0 + bw, y + bh, 8 * sc)) {
            R(x0 - 6 * sc, y - 6 * sc, x0 + bw + 6 * sc, y + bh + 6 * sc);
            html += building(x0, y, bw, bh, sc, r);
            y += bh + (14 + r() * 22) * sc; n++;
          } else y += 16 * sc;
        }
      });
      const trees = [];
      sides.forEach((sd) => {
        const sw = sd.b - sd.a;
        if (sw < 20 * sc) return;
        let placed = 0;
        for (let k = 0; k < 90 && placed < 10; k++) {
          const rad = (7 + r() * 8) * Math.max(sc, .75);
          const x = sd.a + rad + r() * Math.max(1, sw - rad * 2), y = box.y + rad + 4 + r() * (box.h - rad * 2 - 8);
          if (hitRect(x - rad, y - rad, x + rad, y + rad, 2)) continue;
          if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < (t.r + rad) * 0.92)) continue;
          trees.push({ x, y, r: rad }); placed++;
        }
      });
      trees.sort((a, b) => a.y - b.y).forEach((t) => { html += tree(t.x, t.y, t.r, r); });
      return html;
    }
    function building(x, y, w, h, sc, r) {
      let s = `<rect x="${f2(x + 7 * sc)}" y="${f2(y + 9 * sc)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(3 * sc)}" fill="rgba(0,0,0,.5)"/>
        <rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(3 * sc)}" fill="url(#rdBld)" stroke="rgba(190,255,220,.09)" stroke-width="${f2(sc)}"/>
        <rect x="${f2(x + 4 * sc)}" y="${f2(y + 4 * sc)}" width="${f2(w - 8 * sc)}" height="${f2(h - 8 * sc)}" rx="${f2(2 * sc)}" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="${f2(sc)}"/>`;
      if (r() < 0.45 && w > 54 * sc && h > 50 * sc) {
        const pw = w * 0.5, ph = h * 0.42, px = x + w * 0.4 - pw / 2 + r() * w * 0.1, py = y + h * 0.18;
        s += `<rect x="${f2(px)}" y="${f2(py)}" width="${f2(pw)}" height="${f2(ph)}" fill="url(#rdSolar)" stroke="rgba(120,170,200,.25)" stroke-width="${f2(.6 * sc)}"/>`;
        for (let k = 1; k < 4; k++) s += `<line x1="${f2(px + pw * k / 4)}" x2="${f2(px + pw * k / 4)}" y1="${f2(py)}" y2="${f2(py + ph)}" stroke="rgba(120,170,200,.2)" stroke-width="${f2(.5 * sc)}"/>`;
        s += `<line x1="${f2(px)}" x2="${f2(px + pw)}" y1="${f2(py + ph / 2)}" y2="${f2(py + ph / 2)}" stroke="rgba(120,170,200,.2)" stroke-width="${f2(.5 * sc)}"/>`;
      }
      const units = 1 + Math.floor(r() * 3);
      for (let k = 0; k < units; k++) {
        const uw = (9 + r() * 7) * sc, ux = x + 7 * sc + r() * (w - uw - 14 * sc), uy = y + h - (16 + r() * 10) * sc - uw * 0.7 * k * 0.4;
        s += `<rect x="${f2(ux + 2 * sc)}" y="${f2(uy + 3 * sc)}" width="${f2(uw)}" height="${f2(uw * 0.7)}" rx="${f2(1.2 * sc)}" fill="rgba(0,0,0,.45)"/><rect x="${f2(ux)}" y="${f2(uy)}" width="${f2(uw)}" height="${f2(uw * 0.7)}" rx="${f2(1.2 * sc)}" fill="#29312d" stroke="rgba(255,255,255,.07)" stroke-width="${f2(.6 * sc)}"/><circle cx="${f2(ux + uw / 2)}" cy="${f2(uy + uw * 0.35)}" r="${f2(uw * 0.22)}" fill="#161b19"/>`;
      }
      if (r() < 0.5) s += `<circle cx="${f2(x + w - 6 * sc)}" cy="${f2(y + 6 * sc)}" r="${f2(1.6 * sc)}" fill="#3df5a2" opacity=".8"/>`;
      return s;
    }
    function tree(x, y, rad, r) {
      let s = `<circle cx="${f2(x + rad * 0.45)}" cy="${f2(y + rad * 0.6)}" r="${f2(rad * 1.05)}" fill="url(#rdShadowR)"/>`;
      const lobes = 3 + Math.floor(r() * 3);
      for (let k = 0; k < lobes; k++) {
        const a = k / lobes * Math.PI * 2 + r(), d = rad * 0.38;
        s += `<circle cx="${f2(x + Math.cos(a) * d)}" cy="${f2(y + Math.sin(a) * d)}" r="${f2(rad * (0.55 + r() * 0.2))}" fill="url(#rdLeaf)"/>`;
      }
      s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(rad * 0.7)}" fill="url(#rdLeaf)"/><circle cx="${f2(x - rad * 0.28)}" cy="${f2(y - rad * 0.3)}" r="${f2(rad * 0.3)}" fill="rgba(170,255,205,.10)"/>`;
      return s;
    }

    function build() {
      fx.forEach((f) => f && f.kill && f.kill());
      fx = [];
      host.innerHTML = '';
      S.ready = false;
      if (window.innerWidth <= PHONE) { host.style.display = 'none'; return; }
      host.style.display = '';
      const lr = list.getBoundingClientRect();
      const W = Math.round(lr.width), H = Math.round(lr.height);
      if (!W || !H) return;
      S.connected = window.innerWidth > 1024;
      S.boxes = panels.map((p) => { const r = p.getBoundingClientRect(); return { x: r.left - lr.left, y: r.top - lr.top, w: r.width, h: r.height }; });
      const b = S.boxes;
      S.roadW = Math.max(58, Math.min(118, b[0].w * 0.16));
      const rw = S.roadW, sc = rw / 118;
      S.sc = sc;
      S.carL = 93 * sc;
      const L = S.carL;
      const pts = b.map((o) => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 }));

      // road sections (each revealed by a wipe as you scroll)
      const segs = [];
      if (S.connected) {
        segs.push({ d: `M${f2(pts[0].x)} ${f2(b[0].y - 120)} L${f2(pts[0].x)} ${f2(b[0].y + b[0].h)}`, ys: b[0].y - 120, panel: 0 });
        for (let i = 1; i < b.length; i++) {
          const x0 = pts[i - 1].x, y0 = b[i - 1].y + b[i - 1].h, x1 = pts[i].x, y1 = b[i].y;
          const k = Math.max(40, (y1 - y0) * 0.55);
          segs.push({ d: `M${f2(x0)} ${f2(y0)} C${f2(x0)} ${f2(y0 + k)} ${f2(x1)} ${f2(y1 - k)} ${f2(x1)} ${f2(y1)}`, ys: y0, panel: -1 });
          segs.push({ d: `M${f2(x1)} ${f2(y1)} L${f2(x1)} ${f2(b[i].y + b[i].h)}`, ys: y1, panel: i });
        }
        const le = b.at(-1);
        segs.push({ d: `M${f2(pts.at(-1).x)} ${f2(le.y + le.h)} L${f2(pts.at(-1).x)} ${f2(le.y + le.h + 140)}`, ys: le.y + le.h, panel: -1 });
      } else {
        b.forEach((o, i) => segs.push({ d: `M${f2(pts[i].x)} ${f2(o.y)} L${f2(pts[i].x)} ${f2(o.y + o.h)}`, ys: o.y, panel: i }));
      }
      const fullD = segs.map((s) => s.d).join(' ');

      // stop geometry
      const sgs = Math.max(0.72, sc);
      const T = L * 2.1, TW = rw + 44 * sc;
      S.T = T; S.TW = TW;
      S.stops = pts.map((p, i) => {
        const y0 = p.y - T * 0.72, y1 = y0 + T, park = y1 + L * 0.62;
        return { i, x: p.x, y0, y1, park, lane: p.x + rw * 0.25, box: b[i], sgs, signX: p.x + rw / 2 + 36 * sgs, signY: park + L * 0.15, arrived: null };
      });

      const top = S.connected ? b[0].y - 120 : 0, bot = S.connected ? b.at(-1).y + b.at(-1).h + 140 : H;
      const fadeDefs = `
        <pattern id="rdTex" patternUnits="userSpaceOnUse" width="160" height="160"><image href="${tile}" width="160" height="160"/></pattern>
        <linearGradient id="rdFadeG" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${bot}">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${(140 / (bot - top)).toFixed(4)}" stop-color="#fff"/>
          <stop offset="${(1 - 140 / (bot - top)).toFixed(4)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <mask id="rdFade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#rdFadeG)"/></mask>`;
      const stack = (id) => `
          <use href="#${id}" fill="none" stroke="rgba(61,245,162,.07)" stroke-width="${f2(rw + 54)}"/>
          <use href="#${id}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="${f2(rw + 22)}"/>
          <use href="#${id}" fill="none" stroke="#252d29" stroke-width="${f2(rw + 10)}"/>
          <use href="#${id}" fill="none" stroke="#121513" stroke-width="${f2(rw)}"/>
          <use href="#${id}" fill="none" stroke="url(#rdTex)" stroke-width="${f2(rw)}"/>
          <use href="#${id}" fill="none" stroke="rgba(236,244,239,.78)" stroke-width="${f2(rw - 10 * sc)}"/>
          <use href="#${id}" fill="none" stroke="#121513" stroke-width="${f2(rw - 15 * sc)}"/>
          <use href="#${id}" fill="none" stroke="url(#rdTex)" stroke-width="${f2(rw - 15 * sc)}"/>
          <use href="#${id}" fill="none" stroke="rgba(240,246,242,.72)" stroke-width="${f2(2.6 * Math.max(sc, .7))}" stroke-dasharray="${f2(22 * sc)} ${f2(18 * sc)}"/>`;

      // zero-size SVG used only to measure the road
      const meas = document.createElementNS(NS, 'svg');
      meas.setAttribute('class', 'rd-meas'); meas.setAttribute('width', '0'); meas.setAttribute('height', '0');
      meas.innerHTML = `<path id="rdPath" d="${fullD}" fill="none"/>` + segs.map((sg, k) => `<path d="${sg.d}" fill="none"/>`).join('');
      host.appendChild(meas);
      const mPaths = $$('path', meas);
      refs = { path: mPaths[0], scenes: [] };

      /* layer 1: road + scenery drawn ONCE into canvases */
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const raster = (cls, x, y, w, h, content, extraDefs = '') => {
        x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h);
        const wrap = div('rd-ras ' + cls);
        place(wrap, x, y, w, h);
        const inner = div('', wrap);
        const cv = document.createElement('canvas');
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        cv.style.width = w + 'px'; cv.style.height = h + 'px';
        inner.appendChild(cv);
        const im = new Image();
        im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); };
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><defs>${GDEFS}${fadeDefs}${extraDefs}</defs>${content}</svg>`);
        return wrap;
      };
      b.forEach((o, i) => refs.scenes.push(raster('rd-scene', o.x - 10, o.y - 10, o.w + 20, o.h + 20, sceneSVG(i, o, S.stops[i], sc, rw, TW))));
      const pad = (rw + 54) / 2 + 6;
      segs.forEach((sg, k) => {
        const bb = mPaths[k + 1].getBBox();
        const el = raster('rd-seg', bb.x - pad, bb.y - pad, bb.width + pad * 2, bb.height + pad * 2,
          `<g mask="url(#rdFade)">${stack('rdSeg' + k)}</g>`, `<path id="rdSeg${k}" d="${sg.d}"/>`);
        el.style.setProperty('--dur', f2(clamp((bb.height + bb.width * 0.5) / 900, 0.7, 1.5)) + 's');
        sg.el = el;
      });
      S.segs = segs;

      // sample the road once: length -> point, monotonic in y
      S.total = refs.path.getTotalLength();
      S.step = Math.max(2, S.total / 1500);
      S.table = [];
      for (let l = 0; l <= S.total; l += S.step) { const p = refs.path.getPointAtLength(l); S.table.push({ l, x: p.x, y: p.y }); }
      const lastP = refs.path.getPointAtLength(S.total); S.table.push({ l: S.total, x: lastP.x, y: lastP.y });
      S.stops.forEach((s) => { s.l = lookupL(s.park); });

      /* layer 2: stop lines + under-car glows */
      S.stops.forEach((s) => {
        s.line = place(div('rd-line'), s.x + 2, s.park + L / 2 + 7 * sc, rw / 2 - 9 * sc, 6 * sc);
        s.under = div('rd-bay-under');
      });

      /* layer 3: wet tyre tracks after wash 1 (bitmap, revealed by a transform wipe) */
      buildTrail();

      /* layer 4: the car: stacked pre-drawn parts, moved and faded on the GPU */
      const cw = 128 * sc, chh = 280 * sc;
      const car = div('rd-car');
      place(car, 0, 0, cw, chh);
      car.style.transformOrigin = `${f2(64 * sc)}px ${f2(222 * sc)}px`;
      const part = (cls, inner, defs) => img(car, 'rd-part ' + cls, CAR_VB, inner, 0, 0, cw, chh, defs);
      part('', carBase);
      refs.gloss = part('rd-p-gloss', carGloss);
      refs.dirt = part('rd-p-dirt', dirtSVG(), CLIP);
      refs.wet = part('rd-p-wet', wetSVG(), CLIP);
      refs.foam = part('rd-p-foam', foamSVG(), CLIP);
      const sweepBox = place(div('rd-part rd-sweepbox', car), 0, 0, cw, chh);
      sweepBox.style.webkitMaskImage = sweepBox.style.maskImage = bodyMask;
      refs.sweep = place(div('rd-sweep', sweepBox), cw / 2 - 52 * sc, 0, 26 * sc, chh);
      if (G) G.set(refs.sweep, { skewX: -18 }); else refs.sweep.style.transform = 'skewX(-18deg)';
      part('', carLamps);
      refs.brake = part('rd-p-brake', carBrake);
      refs.car = car;
      S.carOX = 64 * sc; S.carOY = 222 * sc;
      [refs.gloss, refs.wet, refs.foam, refs.brake].forEach((e) => { e.style.opacity = 0; e._op = 0; });

      /* layer 5: per bay: tunnel, brushes, suds, LEDs, drips, sign, effects */
      S.stops.forEach((s) => buildBay(s, T, TW, sc, rw, sgs));

      // scroll -> car mapping: the car parks at each stop for a stretch of scroll
      const vh = window.innerHeight;
      S.startY = S.stops[0].y0 - L * 0.75;
      const gaps = [S.stops[0].park - S.startY];
      for (let i = 1; i < S.stops.length; i++) gaps.push(S.stops[i].park - S.stops[i - 1].park);
      const A = Math.min(vh * 0.2, Math.min(...gaps) * 0.34);
      S.knots = [[S.startY + A * 0.2, S.startY]];
      S.stops.forEach((s) => { S.knots.push([s.park - A, s.park], [s.park + A, s.park]); });
      S.wetFrom = S.stops[0].y1; S.wetTo = S.stops[1] ? S.stops[0].park + (S.stops[1].y0 - S.stops[0].park) * 0.75 : S.stops[0].park + 400;

      fx = S.stops.map((s) => [fxShine, fxSparkle, fxMessages, fxCrowd][s.i] ? [fxShine, fxSparkle, fxMessages, fxCrowd][s.i](s) : null);

      S.cur = null; S.pose = '';
      S.ready = true;
      render(true);
    }

    function buildBay(s, T, TW, sc, rw, sgs) {
      const m = 90, o = s.box;
      const root = place(div('rd-bay'), o.x - m, o.y - m, o.w + m * 2, o.h + m * 2);
      const bay = div('rd-bay-in', root);
      bay.style.left = f2(-(o.x - m)) + 'px'; bay.style.top = f2(-(o.y - m)) + 'px';
      s.bay = root;
      root.classList.add('is-near'); // visible while effects measure themselves; render() updates it
      const x0 = s.x - TW / 2, y0 = s.y0, wall = 9 * sc, gx = x0 + wall, gw = TW - wall * 2, r = rng(31 + s.i);
      // tunnel shell (one bitmap)
      let ribs = '';
      for (let y = y0 + 14 * sc; y < y0 + T - 6 * sc; y += 13 * sc) ribs += `<line x1="${f2(gx)}" x2="${f2(gx + gw)}" y1="${f2(y)}" y2="${f2(y)}"/>`;
      const br = gw * 0.2;
      const brushAt = [[-0.24, 0.34], [0.24, 0.34], [-0.24, 0.7], [0.24, 0.7]].map(([fxp, fyp]) => [s.x + gw * fxp, y0 + T * fyp]);
      let spokes = '';
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; spokes += `<line x1="0" y1="0" x2="${f2(Math.cos(a) * 20)}" y2="${f2(Math.sin(a) * 20)}"/>`; }
      const brushInner = `<circle r="20" fill="rgba(61,245,162,.10)" stroke="rgba(125,255,192,.5)" stroke-width="1.2"/><g stroke="rgba(125,255,192,.38)" stroke-width="1.4" stroke-linecap="round">${spokes}</g><circle r="3" fill="#3df5a2"/>`;
      const sudsAt = [];
      for (let k = 0; k < 16; k++) { const end = k % 2 ? y0 + T - 4 * sc : y0 + 4 * sc; sudsAt.push([gx + r() * gw, end + (r() - 0.5) * 16 * sc, (2.5 + r() * 5) * sc, -r() * 2]); }
      const staticBrushes = brushAt.map(([bx, by]) => `<g transform="translate(${f2(bx)} ${f2(by)}) scale(${f2(br / 20)})">${brushInner}</g>`).join('');
      const staticSuds = sudsAt.map(([x, y, rr]) => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(rr)}" fill="rgba(255,255,255,.22)"/>`).join('');
      const vx = x0 - 6, vy = y0 - 6, vw = TW + 24 * sc + 12, vh = T + 26 * sc + 12;
      img(bay, 'rd-tunnel', `${f2(vx)} ${f2(vy)} ${f2(vw)} ${f2(vh)}`, `
        <rect x="${f2(x0 + 6 * sc)}" y="${f2(y0 + 10 * sc)}" width="${f2(TW)}" height="${f2(T)}" rx="${f2(12 * sc)}" fill="rgba(0,0,0,.5)"/>
        <rect x="${f2(x0)}" y="${f2(y0)}" width="${f2(TW)}" height="${f2(T)}" rx="${f2(9 * sc)}" fill="url(#rdWall)" stroke="rgba(125,255,192,.28)" stroke-width="${f2(1 * sc)}"/>
        <rect x="${f2(gx)}" y="${f2(y0 + 4 * sc)}" width="${f2(gw)}" height="${f2(T - 8 * sc)}" rx="${f2(5 * sc)}" fill="rgba(6,12,9,.74)"/>
        ${staticSuds}${staticBrushes}
        <g stroke="rgba(255,255,255,.05)" stroke-width="${f2(1 * sc)}">${ribs}</g>
        <rect x="${f2(gx)}" y="${f2(y0 + 4 * sc)}" width="${f2(gw)}" height="${f2(T - 8 * sc)}" rx="${f2(5 * sc)}" fill="url(#rdRoofGloss)"/>`, vx, vy, vw, vh);
      const animBox = div('rd-anim', bay);
      // animated copies (only displayed while the car is inside the tunnel)
      const brushSrc = svgURL('-22 -22 44 44', brushInner);
      brushAt.forEach(([bx, by], k) => {
        const im = new Image(); im.className = 'rd-brush'; im.alt = ''; im.src = brushSrc;
        if (k % 2) im.style.animationDirection = 'reverse';
        place(im, bx - br * 1.1, by - br * 1.1, br * 2.2, br * 2.2);
        animBox.appendChild(im);
      });
      sudsAt.forEach(([x, y, rr, delay]) => {
        const d = place(div('rd-sud', animBox), x - rr, y - rr, rr * 2, rr * 2);
        d.style.animationDelay = f2(delay) + 's';
      });
      [[y0, ''], [y0 + T, ' rd-led-exit']].forEach(([y, extra]) => {
        place(div('rd-led rd-led-glow' + extra, bay), gx - 3 * sc, y - 4 * sc, gw + 6 * sc, 8 * sc);
        place(div('rd-led rd-led-bar' + extra, bay), gx, y - 1.5 * sc, gw, 3 * sc);
      });
      const drops = div('rd-drops', animBox);
      for (let k = 0; k < 12; k++) {
        const rr = (1 + r() * 1.6) * sc;
        const d = place(div('rd-drop', drops), gx + r() * gw - rr, y0 + T + 2 * sc - rr, rr * 2, rr * 2);
        d.style.animationDelay = f2(-r() * 1.4) + 's';
        d.style.setProperty('--dx', f2((r() - 0.5) * 30 * sc) + 'px');
        d.style.setProperty('--dy', f2((14 + r() * 26) * sc) + 'px');
      }
      const lab = place(div('rd-washlabel mono', bay), s.x - 40, y0 + T * 0.52 - 8, 80, 16);
      lab.textContent = 'WASH 0' + (s.i + 1);
      lab.style.fontSize = f2(Math.max(7, 9 * sc)) + 'px';
      s.wash = root;

      // STOP sign
      const sz = 56 * sgs;
      const sign = place(div('rd-stop', bay), s.signX - sz / 2, s.signY - sz / 2, sz, sz);
      place(div('rd-stop-shadow', sign), sz * 0.1, sz * 0.2, sz, sz);
      place(div('rd-stop-halo rd-on', sign), -sz * 0.25, -sz * 0.25, sz * 1.5, sz * 1.5);
      const plate = (fill, cls) => img(sign, 'rd-plate ' + cls, '-28 -28 56 56', `<polygon points="${oct(23)}" fill="#f4f6f4"/><polygon points="${oct(20.5)}" fill="${fill}"/><polygon points="${oct(20.5)}" fill="url(#rdSignGloss)"/>`, 0, 0, sz, sz);
      plate('url(#rdRed)', 'rd-off');
      plate('url(#rdGreen)', 'rd-on');
      place(div('rd-ring', sign), sz * 0.09, sz * 0.09, sz * 0.82, sz * 0.82);
      const txt = div('rd-stop-txt', sign); txt.textContent = 'STOP'; txt.style.fontSize = f2(11.5 * sgs) + 'px';
      const lbl = div('rd-stop-lbl mono', sign); lbl.textContent = 'BAY 0' + (s.i + 1); lbl.style.fontSize = f2(8.5 * sgs) + 'px';
      s.sign = sign;
      s.fxg = div('rd-fx', bay);
    }

    function buildTrail() {
      const s0 = S.stops[0], s1 = S.stops[1];
      const sc = S.sc, L = S.carL;
      const La = lookupL(s0.y1 - L * 0.1);
      let Lb = s1 ? La + (lookupL(s1.y0) - La) * 0.6 : La + 600 * sc;
      if (!S.connected) Lb = Math.min(Lb, lookupL(s0.box.y + s0.box.h - 4));
      const r = rng(77);
      const off = S.roadW * 0.25, track = 19 * sc;
      const ptsL = [], ptsR = [];
      let drips = '';
      let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
      for (let l = La; l <= Lb; l += 6) {
        const p = at(l), pa = at(l - 4), pb = at(l + 4);
        let tx = pb.x - pa.x, ty = pb.y - pa.y; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
        const cx = p.x + ty * off, cy = p.y - tx * off;
        const lx = cx + ty * track, ly = cy - tx * track, rx = cx - ty * track, ry = cy + tx * track;
        ptsL.push(`${f2(lx)} ${f2(ly)}`); ptsR.push(`${f2(rx)} ${f2(ry)}`);
        minX = Math.min(minX, lx, rx); maxX = Math.max(maxX, lx, rx); minY = Math.min(minY, ly, ry); maxY = Math.max(maxY, ly, ry);
        const dens = 1 - (l - La) / (Lb - La);
        if (r() < 0.55 * dens + 0.08) {
          const dx = (r() - 0.5) * track * 2.2, rr = (0.8 + r() * 2.4) * sc;
          drips += `<ellipse cx="${f2(cx + ty * dx)}" cy="${f2(cy - tx * dx)}" rx="${f2(rr * 1.3)}" ry="${f2(rr)}"/>`;
        }
      }
      const pad = 12;
      const x = minX - pad, y = minY - pad, w = maxX - minX + pad * 2, h = maxY - minY + pad * 2;
      const wrap = place(div('rd-trail'), x, y, w, h);
      const inner = place(div('', wrap), 0, 0, w, h);
      img(inner, '', `${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)}`, `
        <g fill="none" stroke-linecap="round">
          <path d="M${ptsL.join(' L')}" stroke="url(#rdWetG)" stroke-width="${f2(5.5 * sc)}"/>
          <path d="M${ptsR.join(' L')}" stroke="url(#rdWetG)" stroke-width="${f2(5.5 * sc)}"/>
          <path d="M${ptsL.join(' L')}" stroke="rgba(235,250,255,.22)" stroke-width="${f2(1.2 * sc)}"/>
          <path d="M${ptsR.join(' L')}" stroke="rgba(235,250,255,.22)" stroke-width="${f2(1.2 * sc)}"/>
        </g><g fill="rgba(190,230,245,.45)">${drips}</g>`, 0, 0, w, h,
        `<linearGradient id="rdWetG" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(minY)}" x2="0" y2="${f2(maxY)}"><stop offset="0" stop-color="#a9dcec" stop-opacity=".55"/><stop offset=".55" stop-color="#a9dcec" stop-opacity=".28"/><stop offset="1" stop-color="#a9dcec" stop-opacity="0"/></linearGradient>`);
      const pw = S.roadW * 1.1, ph = L * 0.84;
      const puddle = place(div('rd-puddle'), s0.x + S.roadW * 0.1 - pw / 2, s0.y1 + L * 0.25 - ph / 2, pw, ph);
      puddle.style.opacity = 0; puddle._op = 0;
      S.trail = { La, Lb, y, h, wrap, inner, puddle, shown: -1 };
    }

    /* ---- stop moments: each returns { set(on, instant), kill() } ---- */
    function layer(parent, cls, x, y) { const g = div('rd-moment is-vis ' + cls, parent); g.style.transform = `translate(${f2(x)}px, ${f2(y)}px)`; return g; }
    function driver(tl, g) {
      let on = false;
      return {
        set(next, instant) {
          if (next === on && !instant) return;
          on = next;
          g.classList.toggle('is-on', on);
          if (!tl) { g.style.opacity = on ? 1 : 0; return; }
          if (instant || !anim) tl.progress(on ? 1 : 0).pause();
          else if (on) tl.play(); else tl.reverse();
        },
        kill() { tl && tl.kill(); },
        tickVis() { setCls(g, 'is-vis', on || (!!tl && tl.progress() > 0)); }
      };
    }
    const sweepCar = (tl, at) => tl && tl.fromTo(refs.sweep, { x: -20 * S.sc }, { x: 120 * S.sc, duration: 1.1, ease: 'power2.inOut' }, at);
    const halo = (s, rx, ry) => { const h = place(div('rd-halo', s.under), s.lane - rx, s.park - ry, rx * 2, ry * 2); h.style.opacity = 0; return h; };
    const starImg = (parent, cls, x, y, size, col) => img(parent, cls, `${f2(-size * 1.4)} ${f2(-size * 1.4)} ${f2(size * 2.8)} ${f2(size * 2.8)}`,
      `<circle r="${f2(size * 1.3)}" fill="url(#rdStarGlow)"/><path d="${star(size)}" fill="${col}"/>`, x - size * 1.4, y - size * 1.4, size * 2.8, size * 2.8);

    // 1: comes out shiny (and wet): light sweep, halo, corner glints, tag
    function fxShine(s) {
      const sc = S.sc, L = S.carL, k = Math.max(sc, .8);
      const hl = halo(s, L * 0.62, L * 0.82);
      const g = layer(s.fxg, 'rd-m1', 0, 0);
      const ring = place(div('rd-ring2', g), s.lane - L * 0.5, s.park - L * 0.5, L, L);
      const glints = [[-16, -40, 13], [17, -28, 9], [15, 36, 11], [-14, 22, 7]].map(([x, y, r]) => starImg(g, 'rd-glint', s.lane + x * sc, s.park + y * sc, r * sc, '#fff'));
      const tag = place(div('rd-tag mono', g), s.x - S.roadW * 0.5 - 104 * k, s.park - 12 * k, 96 * k, 24 * k);
      tag.textContent = 'SPOTLESS ✓'; tag.style.fontSize = f2(8.5 * k) + 'px';
      let tl = null;
      if (G) {
        tl = G.timeline({ paused: true });
        sweepCar(tl, 0);
        tl.fromTo(hl, { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0)
          .fromTo(ring, { scale: 0.6, opacity: 0 }, { opacity: 0.9, duration: 0.08 }, 0.05)
          .to(ring, { scale: 2.2, opacity: 0, duration: 1.15, ease: 'power2.out' }, 0.13)
          .fromTo(glints, { scale: 0, rotation: -45 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(3)', stagger: 0.12 }, 0.35)
          .fromTo(tag, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, 0.5);
      }
      const dr = driver(tl, g);
      return { set: dr.set, kill: dr.kill, tick: dr.tickVis };
    }

    // 2: shines even more: sparkles pop all around the car and keep twinkling
    function fxSparkle(s) {
      const sc = S.sc, L = S.carL, r = rng(97);
      const hl = halo(s, L * 0.78, L * 0.98);
      const g = layer(s.fxg, 'rd-m2', 0, 0);
      const pops = [];
      for (let k = 0; k < 16; k++) {
        const a = r() * Math.PI * 2, rad = 0.45 + r() * 0.6;
        const x = s.lane + Math.cos(a) * L * 0.75 * rad, y = s.park + Math.sin(a) * L * 0.92 * rad, size = (6 + r() * 12) * Math.max(sc, .8);
        const col = r() < 0.6 ? '#ffffff' : (r() < 0.5 ? '#d4ffe9' : '#7dffc0');
        const wrap = div('rd-pop', g);
        const im = starImg(wrap, 'rd-twinkle', x, y, size, col);
        im.style.animationDelay = f2(r() * 1.6) + 's';
        pops.push(wrap);
      }
      let tl = null;
      if (G) {
        tl = G.timeline({ paused: true });
        sweepCar(tl, 0);
        tl.fromTo(hl, { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0);
        pops.forEach((p, k) => { const im = p.firstChild; const ox = parseFloat(im.style.left) + parseFloat(im.style.width) / 2, oy = parseFloat(im.style.top) + parseFloat(im.style.height) / 2; p.style.transformOrigin = `${f2(ox)}px ${f2(oy)}px`; });
        tl.fromTo(pops, { scale: 0, rotation: -90, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.55, ease: 'back.out(3)', stagger: { each: 0.05, from: 'random' } }, 0.2);
      }
      const dr = driver(tl, g);
      return { set: dr.set, kill: dr.kill, tick: dr.tickVis };
    }

    // 3: chat bubbles: typing, then three messages (real HTML text)
    function fxMessages(s) {
      const sc = S.sc, box = s.box;
      const right = s.x - S.roadW / 2 - 16 * sc;
      const avail = right - (box.x + 12);
      const msgs = [
        { t: 'Wow, what a car 😍', me: false },
        { t: 'That colour is unreal', me: true },
        { t: "Where'd you get it detailed??", me: false }
      ];
      const g = layer(s.fxg, 'rd-m3', 0, 0);
      const col = div('rd-chat', g);
      let fs = clamp(14 * Math.max(sc, 0.85), 11.5, 14.5);
      col.style.fontSize = f2(fs) + 'px';
      const typing = div('rd-bubble rd-them rd-typing', col);
      typing.innerHTML = '<i></i><i></i><i></i>';
      const bubs = msgs.map((m) => { const d = div('rd-bubble ' + (m.me ? 'rd-me' : 'rd-them'), col); d.textContent = m.t; return d; });
      const read = div('rd-read', col); read.textContent = 'Delivered';
      col.insertBefore(read, bubs[2]);
      Object.assign(col.style, { left: '0px', top: '0px', width: 'max-content' });
      const natural = col.offsetWidth;
      if (natural > avail) { fs *= avail / natural; col.style.fontSize = f2(fs) + 'px'; }
      const w = Math.min(avail, col.offsetWidth);
      col.style.width = f2(w) + 'px';
      col.style.left = f2(right - w) + 'px';
      col.style.top = f2(s.park - col.offsetHeight / 2 - 6 * sc) + 'px';
      // the typing bubble sits on top of message 1's slot
      typing.style.position = 'absolute'; typing.style.left = '0'; typing.style.top = f2(bubs[0].offsetTop) + 'px';
      let tl = null;
      if (G) {
        tl = G.timeline({ paused: true });
        tl.fromTo(typing, { scale: 0.4, opacity: 0, transformOrigin: '0% 100%' }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2.5)' }, 0)
          .to(typing, { opacity: 0, scale: 0.8, duration: 0.2 }, 0.85)
          .fromTo(bubs[0], { scale: 0.3, opacity: 0, y: 10, transformOrigin: '0% 100%' }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2.2)' }, 0.9)
          .fromTo(bubs[1], { scale: 0.3, opacity: 0, y: 10, transformOrigin: '100% 100%' }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2.2)' }, 1.5)
          .fromTo(read, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.9)
          .fromTo(bubs[2], { scale: 0.3, opacity: 0, y: 10, transformOrigin: '0% 100%' }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2.2)' }, 2.2);
      }
      const dr = driver(tl, g);
      return {
        set: dr.set, kill: dr.kill,
        tick() { dr.tickVis(); setCls(g, 'is-typing', g.classList.contains('is-on') && !!tl && tl.progress() < 0.34); }
      };
    }

    // 4: a loose, scattered crowd dashes over and starts snapping photos quickly
    function fxCrowd(s) {
      const sc = S.sc, L = S.carL, box = s.box, r = rng(53);
      const ps = Math.max(0.85, sc) * 1.45;
      const shirts = ['#e9ece9', '#3d6bd9', '#c94b4b', '#e0b84a', '#2fbf86', '#7a5cd6', '#ef8a3c', '#d6d0c4'];
      const hair = ['#1b1410', '#3a2a1c', '#d9b26a', '#0d0d0d', '#5a3a22', '#8a8f8c', '#2a1c12', '#4a3426'];
      const TWh = S.roadW / 2 + 22 * sc;
      const g = layer(s.fxg, 'rd-m4', 0, 0);
      const people = [];
      for (let tries = 0; tries < 600 && people.length < 8; tries++) {
        const a = r() * Math.PI * 2, dist = L * (0.72 + r() * 0.9);
        const tx = s.lane + Math.cos(a) * dist * 0.85 + (r() - 0.5) * 14 * sc;
        const ty = s.park + Math.sin(a) * dist + (r() - 0.5) * 14 * sc;
        if (ty < s.y1 + 10 * sc && Math.abs(tx - s.x) < TWh + 10 * sc) continue;           // not on the tunnel roof
        if (Math.abs(tx - s.lane) < 30 * sc && Math.abs(ty - s.park) < L * 0.62) continue;  // not on the car
        if (Math.hypot(tx - s.signX, ty - s.signY) < 36 * s.sgs) continue;                 // not on the sign
        if (tx < box.x + 14 || tx > box.x + box.w - 14 || ty < box.y + 14 || ty > box.y + box.h - 14) continue;
        if (people.some((p) => Math.hypot(p.tx - tx, p.ty - ty) < 20 * ps)) continue;
        people.push({ tx, ty });
      }
      const size = 34 * ps;
      const els = people.map((p, j) => {
        const fromLeft = r() < (p.tx < s.lane ? 0.85 : 0.15);
        p.sx = fromLeft ? box.x + 6 + r() * 24 : box.x + box.w - 6 - r() * 24;
        p.sy = clamp(p.ty + (r() - 0.5) * 180 * sc, box.y + 10, box.y + box.h - 10);
        p.run = Math.atan2(p.ty - p.sy, p.tx - p.sx) * 180 / Math.PI + 90;
        p.face = Math.atan2(s.park - p.ty, s.lane - p.tx) * 180 / Math.PI + 90 + (r() - 0.5) * 24;
        p.delay = r() * 0.28;
        p.dur = 0.55 + r() * 0.3;
        const shirt = shirts[j % shirts.length], hr = hair[(j * 3) % hair.length];
        const el = place(div('rd-person', g), -size / 2, -size / 2, size, size);
        const turn = place(div('rd-turn', el), 0, 0, size, size);
        const bob = place(div('rd-bob', turn), 0, 0, size, size);
        img(bob, '', '-17 -21 34 34', `
          <ellipse cx="3" cy="5" rx="10" ry="7" fill="url(#rdShadowR)"/>
          <path d="M-6.5 -1 L-3.2 -8.5 M6.5 -1 L3.2 -8.5" stroke="${shirt}" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse rx="8.4" ry="5.2" fill="${shirt}"/><ellipse rx="8.4" ry="5.2" fill="url(#rdSignGloss)"/>
          <rect x="-3.3" y="-12.6" width="6.6" height="4.4" rx="1.2" fill="#0c0f0e" stroke="rgba(255,255,255,.35)" stroke-width=".6"/>
          <circle cy=".4" r="4.3" fill="${hr}"/>`, 0, 0, size, size);
        // flash sits at the phone (local 0,-16 in a 34-unit box centred at 0,-4)
        const fl = place(div('rd-flash', bob), size / 2 - 11 * ps, size * (21 - 16) / 34 - 11 * ps, 22 * ps, 22 * ps);
        fl.style.animationDelay = f2(r() * 0.9) + 's';
        // keep rotation pivot at the person's centre (0,0 local -> 17,21 of 34 box)
        turn.style.transformOrigin = bob.style.transformOrigin = `${f2(size * 17 / 34)}px ${f2(size * 21 / 34)}px`;
        p.ox = size * 17 / 34; p.oy = size * 21 / 34;
        return { el, turn, bob, p };
      });
      let tl = null;
      if (G) {
        tl = G.timeline({ paused: true });
        els.forEach(({ el, turn, bob, p }) => {
          const t = p.delay, dx = size / 2 - p.ox, dy = size / 2 - p.oy;
          tl.fromTo(el, { x: p.sx + dx, y: p.sy + dy, opacity: 0 }, { opacity: 1, duration: 0.15 }, t)
            .to(el, { x: p.tx + dx, y: p.ty + dy, duration: p.dur, ease: 'power3.out' }, t)
            .fromTo(bob, { scale: 1 }, { scale: 1.08, duration: 0.1, repeat: Math.round(p.dur / 0.1) - 1, yoyo: true, ease: 'sine.inOut' }, t)
            .fromTo(turn, { rotation: p.run }, { rotation: p.face, duration: 0.22, ease: 'power2.out' }, t + p.dur * 0.75);
        });
      } else {
        els.forEach(({ el, turn, p }) => { el.style.opacity = 1; el.style.transform = `translate(${f2(p.tx + size / 2 - p.ox)}px, ${f2(p.ty + size / 2 - p.oy)}px)`; turn.style.transform = `rotate(${f2(p.face)}deg)`; });
      }
      const dr = driver(tl, g);
      return {
        set(on, instant) { dr.set(on, instant); },
        tick() { dr.tickVis(); setCls(g, 'is-shooting', g.classList.contains('is-on') && (!tl || tl.progress() > 0.55)); },
        kill: dr.kill
      };
    }

    function lookupIndex(y) {
      const t = S.table; let lo = 0, hi = t.length - 1;
      if (y <= t[0].y) return 0;
      if (y >= t[hi].y) return hi;
      while (lo < hi) { const m = (lo + hi) >> 1; if (t[m].y < y) lo = m + 1; else hi = m; }
      return lo;
    }
    function lookupL(y) { return S.table[lookupIndex(y)].l; }
    function at(l) {
      const t = S.table, f = Math.max(0, Math.min(t.length - 1.001, l / S.step)), i = Math.floor(f), k = f - i;
      const a = t[i], b = t[Math.min(i + 1, t.length - 1)];
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    function mapCar(cy) {
      const K = S.knots;
      if (cy <= K[0][0]) return K[0][1];
      for (let i = 1; i < K.length; i++) {
        if (cy <= K[i][0]) { const [x0, y0] = K[i - 1], [x1, y1] = K[i]; return y0 + (y1 - y0) * ((cy - x0) / (x1 - x0)); }
      }
      return K.at(-1)[1];
    }

    function render(snap) {
      if (!S.ready) return;
      const lr = list.getBoundingClientRect();
      const vh = window.innerHeight;
      const cy = vh * 0.5 - lr.top;
      const target = lookupL(mapCar(cy));
      if (S.cur === null || snap || reduce) S.cur = target;
      else { const d = target - S.cur; S.cur = Math.abs(d) < 0.05 ? target : S.cur + d * 0.1; }
      const speed = Math.abs(target - S.cur);

      // road sections and scenery reveal ahead of the reader (transform/opacity transitions)
      const revY = cy + vh * 0.42;
      S.segs.forEach((sg) => {
        const on = revY >= sg.ys + 10;
        setCls(sg.el, 'is-on', on);
        if (sg.panel >= 0) setCls(refs.scenes[sg.panel], 'is-on', on);
      });

      // car pose: heading from the road tangent, kept in the left lane (Australia)
      const p = at(S.cur), pa = at(S.cur - 6), pb = at(S.cur + 6);
      let tx = pb.x - pa.x, ty = pb.y - pa.y; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
      const off = S.roadW * 0.25;
      const x = p.x + ty * off, y = p.y - tx * off;
      const rot = Math.atan2(ty, tx) * 180 / Math.PI + 90;
      const pose = `translate3d(${f2(x - S.carOX)}px, ${f2(y - S.carOY)}px, 0) rotate(${f2(rot)}deg)`;
      if (pose !== S.pose) { S.pose = pose; refs.car.style.transform = pose; }
      const vis = S.connected || S.boxes.some((o) => p.y >= o.y - 2 && p.y <= o.y + o.h + 2);
      setCls(refs.car, 'is-hidden', !vis);
      setOp(refs.brake, Math.max(0.15, 1 - Math.min(1, speed / 40)));

      // wash progress drives dirt, foam, wetness and shine (scrubbed, so it rewinds naturally)
      let foam = 0, level = 0;
      S.stops.forEach((s, i) => {
        const pt = lr.top + s.box.y;
        setCls(s.bay, 'is-near', pt < vh + 150 && pt + s.box.h > -150);
        const prog = (p.y - s.y0) / (s.y1 - s.y0);
        if (prog > 0 && prog < 1) foam = Math.max(foam, Math.sin(Math.PI * prog));
        level += smooth(0.55, 1, prog);
        setCls(s.wash, 'is-active', p.y > s.y0 - S.carL * 0.5 && p.y < s.y1 + S.carL * 0.5);
        const arrived = p.y >= s.park - 3;
        setCls(s.wash, 'is-done', arrived);
        setCls(s.sign, 'is-lit', arrived);
        setCls(s.line, 'is-lit', arrived);
        setCls(s.sign, 'is-shown', revY >= s.park - 40);
        if (s.arrived !== arrived && fx[i]) fx[i].set(arrived, s.arrived === null);
        s.arrived = arrived;
        if (fx[i] && fx[i].tick) fx[i].tick();
      });
      const s0 = S.stops[0];
      setOp(refs.dirt, 1 - smooth(0.3, 0.85, (p.y - s0.y0) / (s0.y1 - s0.y0)));
      setOp(refs.foam, foam * 0.95);
      setOp(refs.wet, smooth(0.55, 1, (p.y - s0.y0) / (s0.y1 - s0.y0)) * (1 - smooth(S.wetFrom + (S.wetTo - S.wetFrom) * 0.45, S.wetTo, p.y)));
      setOp(refs.gloss, clamp(level * 0.3, 0, 1));

      // wet tyre tracks revealed up to the back of the car (transform wipe)
      const tr = S.trail;
      const shownL = clamp(S.cur - S.carL * 0.4, tr.La, tr.Lb);
      const edgeY = S.cur - S.carL * 0.4 <= tr.La ? tr.y : clamp(at(shownL).y + 4, tr.y, tr.y + tr.h);
      const vis2 = edgeY - tr.y;
      if (Math.abs(vis2 - tr.shown) > 0.5) {
        tr.shown = vis2;
        const hid = tr.h - vis2;
        tr.wrap.style.transform = `translate3d(0, ${f2(-hid)}px, 0)`;
        tr.inner.style.transform = `translate3d(0, ${f2(hid)}px, 0)`;
        setOp(tr.puddle, clamp((S.cur - tr.La) / (S.carL * 0.8), 0, 1));
      }
    }

    const loop = () => { render(false); raf = running ? requestAnimationFrame(loop) : 0; };
    const io = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running && !raf) raf = requestAnimationFrame(loop);
    }, { rootMargin: '200px 0px' });
    io.observe(list);

    let t = 0, lastW = 0;
    const rebuild = () => { clearTimeout(t); t = setTimeout(build, 150); };
    new ResizeObserver(() => { const w = list.offsetWidth; if (w !== lastW || !S.ready) { lastW = w; rebuild(); } }).observe(list);
    window.addEventListener('resize', rebuild);
    window.addEventListener('load', rebuild);
    if (document.fonts) document.fonts.ready.then(rebuild);
    build();
  }

  /* "Fresh off the floor": a concave 3D ring of cards, turned with the side arrows (or keys /
     swipe). It loops endlessly: the 10 photos are shown twice around a full circle, 180° apart,
     so the same photo is never on screen twice. Cards left of the centre line are a halftone
     print, cards right of it are full colour, and the card crossing the centre is split at the
     line. "View all photos" opens a full-screen gallery with a large viewer. */
  function initRing() {
    const sec = $('[data-ring]');
    if (!sec) return;
    const ring = $('.ring', sec);
    const track = $('.ring__track', sec);
    const base = $$('.ring__card', sec);
    const N = base.length;
    // second copy for a seamless loop
    base.forEach((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); $('img', k).alt = ''; track.appendChild(k); });
    const cards = $$('.ring__card', sec);
    const M = cards.length;
    const STEP = 360 / M;
    const capT = $('.ring__cap b', sec), capM = $('.ring__cap span', sec), capEl = $('.ring__cap', sec);
    const idxEl = $('.ring__idx', sec), bar = $('.ring__count b', sec);
    let R = 0, W = 0, cur = 0, target = 0, lastK = -1, raf = 0;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const norm = (a) => ((a % 360) + 540) % 360 - 180;

    const layout = () => {
      W = cards[0].offsetWidth;
      R = W * 3.63;
      cards.forEach((c, i) => {
        c._a = i * STEP;
        c.style.transform = `rotateY(${-c._a}deg) translateZ(${(-R).toFixed(1)}px)`;
        c._cut = null; c._op = null;
      });
    };

    // halftone print of each photo, drawn once (needs CORS; Unsplash allows it)
    const toneOf = (card) => {
      const img = $('.ring__color', card), cv = $('.ring__tone', card);
      const run = () => {
        try {
          const CW = 600, CH = 800, cell = 8;
          const cols = Math.ceil(CW / cell), rows = Math.ceil(CH / cell);
          const sm = document.createElement('canvas'); sm.width = cols; sm.height = rows;
          const sx = sm.getContext('2d', { willReadFrequently: true });
          const ir = img.naturalWidth / img.naturalHeight, cr = cols / rows;
          let w = img.naturalWidth, h = img.naturalHeight, ox = 0, oy = 0;
          if (ir > cr) { w = h * cr; ox = (img.naturalWidth - w) / 2; } else { h = w / cr; oy = (img.naturalHeight - h) / 2; }
          sx.drawImage(img, ox, oy, w, h, 0, 0, cols, rows);
          const px = sx.getImageData(0, 0, cols, rows).data;
          cv.width = CW; cv.height = CH;
          const g = cv.getContext('2d');
          g.fillStyle = '#eceeec'; g.fillRect(0, 0, CW, CH);
          g.fillStyle = '#151816';
          for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
              const i = (y * cols + x) * 4;
              let l = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
              l = Math.pow(clamp((l - 0.04) / 0.8, 0, 1), 0.62);
              const rad = cell * 0.56 * Math.sqrt(1 - l);
              if (rad < 0.6) continue;
              g.beginPath(); g.arc(x * cell + cell / 2, y * cell + cell / 2, rad, 0, Math.PI * 2); g.fill();
            }
          }
        } catch (e) {
          card.classList.add('no-tone');
          const clone = img.cloneNode();
          clone.className = 'ring__toneimg'; clone.alt = ''; clone.removeAttribute('crossorigin');
          card.insertBefore(clone, img);
        }
      };
      if (img.complete && img.naturalWidth) run(); else img.addEventListener('load', run, { once: true });
    };
    cards.forEach(toneOf);

    const paint = () => {
      track.style.transform = `rotateY(${cur.toFixed(3)}deg)`;
      cards.forEach((c) => {
        const a = norm(c._a - cur);
        const abs = Math.abs(a);
        const op = 1 - smooth(62, 82, abs);
        if (c._op === null || Math.abs(op - c._op) > 0.01) { c._op = op; c.style.opacity = op.toFixed(3); c.style.visibility = op <= 0 ? 'hidden' : ''; }
        if (abs >= 88) return;
        // where the screen's centre line crosses this card (0 = left edge, 1 = right edge)
        const u = -R * Math.tan(a * Math.PI / 180);
        const cut = clamp((u + W / 2) / W, 0, 1) * 100;
        if (c._cut === null || Math.abs(cut - c._cut) > 0.15) {
          c._cut = cut;
          c.style.setProperty('--cut', cut.toFixed(2) + '%');
          c.classList.toggle('is-split', cut > 0.5 && cut < 99.5);
        }
      });
      const k = ((Math.round(cur / STEP) % N) + N) % N;
      if (k !== lastK) {
        lastK = k;
        const c = base[k];
        capT.innerHTML = c.dataset.title; capM.innerHTML = c.dataset.meta;
        idxEl.textContent = String(k + 1).padStart(2, '0');
        bar.style.transform = `scaleX(${((k + 1) / N).toFixed(4)})`;
        capEl.classList.remove('is-in'); void capEl.offsetWidth; capEl.classList.add('is-in');
      }
    };
    // endless auto-rotation: a slow, steady spin that eases to a stop while the mouse is over it
    // (or the full gallery is open), only runs while on screen, and stays still for reduced motion
    const SPEED = STEP / 2.8; // degrees per second, about one photo every 2.8 s
    let vel = SPEED, want = SPEED, visible = false, paused = false, last = 0;
    const loop = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      vel += ((paused ? 0 : want) - vel) * Math.min(1, dt * 3.5);
      cur += vel * dt;
      paint();
      if (visible) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
    };
    const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: '100px 0px' }).observe(ring);
    ring.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') want = 0; });
    ring.addEventListener('pointerleave', () => { want = SPEED; });
    let t = 0;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { layout(); paint(); }, 120); });
    layout(); paint();

    initLightbox(base,
      (k) => { if (k !== undefined) cur = k * STEP + 360 * Math.round((cur - k * STEP) / 360); paused = false; paint(); },
      () => { paused = true; });
  }

  /* Full-screen gallery: a grid of every photo; clicking one opens a large viewer with
     caption, previous / next, counter and keyboard support. */
  function initLightbox(cards, onClose, onOpen) {
    const open = $('[data-ring-open]');
    if (!open) return;
    const photos = cards.map((c) => {
      const img = $('img', c);
      const id = (img.src.match(/photo-[\w-]+/) || [''])[0];
      return {
        title: c.dataset.title, meta: c.dataset.meta, alt: img.alt,
        thumb: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&h=860&q=75`,
        full: `https://images.unsplash.com/${id}?auto=format&fit=max&w=1800&q=82`
      };
    });
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.hidden = true;
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-labelledby', 'lb-title');
    lb.innerHTML = `
      <div class="lb__bar wrap">
        <div><p class="mono lb__eyebrow">Recent work · Melbourne</p><h2 class="display lb__title" id="lb-title">Fresh off the <em class="script">floor.</em></h2></div>
        <button type="button" class="lb__close" aria-label="Close gallery"><span></span><span></span></button>
      </div>
      <div class="lb__grid wrap">${photos.map((p, i) => `
        <button type="button" class="lb__tile" data-i="${i}" aria-label="Open photo ${i + 1}: ${p.title}">
          <img data-src="${p.thumb}" alt="${p.alt}" decoding="async" />
          <span class="lb__tilecap"><b>${p.title}</b><span class="mono">${p.meta}</span></span>
        </button>`).join('')}
      </div>
      <div class="lb__view" hidden>
        <figure class="lb__figure"><img class="lb__img" alt="" /><figcaption class="lb__cap"><b></b><span class="mono"></span></figcaption></figure>
        <button type="button" class="lb__nav lb__nav--prev" aria-label="Previous photo"><svg class="ico"><use href="#i-arrow"/></svg></button>
        <button type="button" class="lb__nav lb__nav--next" aria-label="Next photo"><svg class="ico"><use href="#i-arrow"/></svg></button>
        <div class="lb__viewbar"><button type="button" class="lb__back mono"><svg class="ico"><use href="#i-arrow"/></svg> All photos</button><span class="lb__count mono"></span></div>
      </div>`;
    document.body.appendChild(lb);
    const grid = $('.lb__grid', lb), view = $('.lb__view', lb), big = $('.lb__img', lb);
    const capB = $('.lb__cap b', lb), capS = $('.lb__cap span', lb), count = $('.lb__count', lb);
    let cur = 0, lastFocus = null;
    const G = window.gsap && !reduce ? window.gsap : null;

    const show = (i) => {
      cur = (i + photos.length) % photos.length;
      const p = photos[cur];
      big.classList.add('is-loading');
      const im = new Image();
      im.onload = () => { big.src = p.full; big.alt = p.alt; big.classList.remove('is-loading'); };
      im.src = p.full;
      capB.textContent = p.title; capS.innerHTML = p.meta;
      count.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
    };
    const openView = (i) => {
      show(i);
      view.hidden = false; grid.classList.add('is-hidden');
      if (G) G.fromTo('.lb__figure', { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
      $('.lb__nav--next', lb).focus({ preventScroll: true });
    };
    const backToGrid = () => {
      view.hidden = true; grid.classList.remove('is-hidden');
      const tile = $(`.lb__tile[data-i="${cur}"]`, lb); tile && tile.focus({ preventScroll: true });
    };
    const openLb = () => {
      if (onOpen) onOpen();
      lastFocus = document.activeElement;
      lb.hidden = false; view.hidden = true; grid.classList.remove('is-hidden'); lb.scrollTop = 0;
      document.documentElement.classList.add('lb-open');
      lenis && lenis.stop();
      requestAnimationFrame(() => lb.classList.add('is-open'));
      if (G) G.fromTo($$('.lb__tile', lb), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05, delay: 0.1 });
      setTimeout(() => $('.lb__close', lb).focus({ preventScroll: true }), 50);
    };
    const closeLb = () => {
      lb.classList.remove('is-open');
      setTimeout(() => { lb.hidden = true; }, reduce ? 0 : 350);
      document.documentElement.classList.remove('lb-open');
      lenis && lenis.start();
      if (onClose) onClose(view.hidden ? undefined : cur);
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    };

    // start fetching thumbnails as soon as the visitor shows intent to open the gallery
    const warm = () => $$('.lb__tile img[data-src]', lb).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    open.addEventListener('pointerenter', warm, { once: true });
    open.addEventListener('focus', warm, { once: true });
    open.addEventListener('click', () => { warm(); openLb(); });
    $('.lb__close', lb).addEventListener('click', closeLb);
    $$('.lb__tile', lb).forEach((b) => b.addEventListener('click', () => openView(+b.dataset.i)));
    $('.lb__nav--prev', lb).addEventListener('click', () => show(cur - 1));
    $('.lb__nav--next', lb).addEventListener('click', () => show(cur + 1));
    $('.lb__back', lb).addEventListener('click', backToGrid);
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); if (!view.hidden) backToGrid(); else closeLb(); return; }
      if (!view.hidden && e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
      if (!view.hidden && e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
      if (e.key === 'Tab') {
        const f = $$('button', lb).filter((b) => b.offsetParent !== null);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    // swipe in the large viewer
    let sx = null;
    view.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) sx = e.clientX; });
    view.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
  }

  /* Secret 10% off. A sneaky detailer peeks in the first time the visitor reaches their
     details (name / phone / email). Clicking him opens an envelope; collecting it takes 10%
     off every price on the site and adds it to the booking request. Remembered per browser. */
  function initDeal() {
    const KEY = 'ns-secret-10';
    const sneak = $('[data-sneak]'), dlg = $('[data-deal]'), toast = $('[data-deal-toast]');
    const form = $('[data-form]');
    if (!sneak || !dlg || !form) return;
    const store = { get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } } };
    const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

    // hidden field so the request carries the discount
    const field = document.createElement('input');
    field.type = 'hidden'; field.name = 'discount'; field.value = '';
    form.appendChild(field);

    // static prices: bay kickers + bay checkboxes in the form
    const statics = $$('.bay__kicker span:last-child, .opt small').filter((el) => /\$\d/.test(el.textContent));
    statics.forEach((el) => { el.dataset.orig = el.innerHTML; });
    const renderStatics = () => statics.forEach((el) => {
      el.innerHTML = deal.on ? el.dataset.orig.replace(/\$(\d+)/g, (m, n) => `<s class="was">$${n}</s>$${Math.round(n * 0.9)}`) : el.dataset.orig;
    });

    const badge = (where, cls) => {
      if (!where || $('.deal-badge', where)) return;
      const b = document.createElement('p');
      b.className = 'deal-badge ' + (cls || '');
      b.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-check"/></svg> 10% off applied';
      where === form ? form.insertBefore(b, form.firstChild) : where.appendChild(b);
    };

    const apply = (animate) => {
      deal.on = true;
      field.value = '10% off (secret envelope)';
      renderStatics();
      deal.subs.forEach((fn) => fn());
      badge(form); badge($('.pk__for'));
      const ok = $('.form__success p', form);
      if (ok && !$('.deal-ok', ok)) { const s = document.createElement('span'); s.className = 'deal-ok'; s.textContent = 'Your 10% off is locked in.'; ok.appendChild(s); }
      if (animate) $$('[data-price], [data-pill-price], .bay__kicker span:last-child, .opt small').forEach((el) => { el.classList.remove('deal-pop'); void el.offsetWidth; el.classList.add('deal-pop'); });
    };

    const state = store.get();
    if (state === 'collected') { apply(false); return; }
    if (state === 'dismissed') return;

    let shown = false, lastFocus = null;
    const show = async () => {
      if (shown || deal.on) return;
      shown = true;
      sneak.hidden = false;
      await wait(30);
      sneak.classList.add('is-in');
      await wait(750);
      sneak.classList.add('is-talk');
    };
    const leave = async () => {
      sneak.classList.remove('is-talk');
      sneak.classList.add('is-out');
      await wait(600);
      sneak.hidden = true;
    };
    ['f-name', 'f-phone', 'f-email'].forEach((id) => {
      const i = $('#' + id, form);
      if (i) i.addEventListener('focus', () => setTimeout(show, reduce ? 0 : 450));
    });

    const open = async () => {
      lastFocus = document.activeElement;
      dlg.hidden = false;
      lenis && lenis.stop();
      await wait(20);
      dlg.classList.add('is-open');
      await wait(650);
      dlg.classList.add('is-flap');
      await wait(550);
      dlg.classList.add('is-letter');
      await wait(300);
      $('[data-deal-collect]', dlg).focus({ preventScroll: true });
    };
    const close = async () => {
      dlg.classList.remove('is-letter');
      await wait(250);
      dlg.classList.remove('is-flap', 'is-open');
      await wait(400);
      dlg.hidden = true; dlg.classList.remove('is-collected');
      lenis && lenis.start();
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    };

    $('.sneak__guy', sneak).addEventListener('click', open);
    $('.sneak__x', sneak).addEventListener('click', () => { store.set('dismissed'); leave(); });
    $$('[data-deal-close]', dlg).forEach((b) => b.addEventListener('click', close));
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        const f = $$('button', $('.deal__dialog', dlg));
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    $('[data-deal-collect]', dlg).addEventListener('click', async () => {
      store.set('collected');
      dlg.classList.add('is-collected');
      await wait(450);
      await close();
      apply(true);
      sneak.classList.add('is-thanks');
      $('.sneak__bubble', sneak).textContent = 'Enjoy. You didn’t get it from me.';
      toast.hidden = false;
      await wait(20);
      toast.classList.add('is-on');
      setTimeout(() => { toast.classList.remove('is-on'); setTimeout(() => { toast.hidden = true; }, 500); }, 3600);
      await wait(2200);
      leave();
    });
  }

  /* Bays on phones (the big road animation is desktop/tablet only): a slim road runs beside the
     bay cards and a small car drives down it as you scroll, passing under a mini drive-through
     wash at each bay (its lights come on while the car is inside). Only transforms change per frame. */
  function initMobileBays() {
    const list = $('.bays__list');
    if (!list) return;
    const mq = window.matchMedia('(max-width: 760px)');
    const bays = $$('.bay', list);
    const road = document.createElement('div');
    road.className = 'mroad'; road.setAttribute('aria-hidden', 'true');
    road.innerHTML = `${bays.map(() => '<span class="mroad__wash"><i></i><i></i></span>').join('')}
      <div class="mroad__car"><svg viewBox="-8 -15 16 30"><path d="M-5.5 -13 Q-7 -12.6 -7 -10 L-7 10.5 Q-7 13.4 -4 13.6 L4 13.6 Q7 13.4 7 10.5 L7 -10 Q7 -12.6 5.5 -13 Z" fill="#1a221e" stroke="#7dffc0" stroke-width=".8"/><path d="M-5 -6 Q0 -8 5 -6 L4.4 -1.5 Q0 -2.4 -4.4 -1.5 Z" fill="#0b1a14"/><rect x="-4.4" y="0" width="8.8" height="7" rx="1.6" fill="#242e29"/><path d="M-4.4 8 Q0 9 4.4 8 L3.8 11 Q0 11.8 -3.8 11 Z" fill="#0b1a14"/><rect x="-6" y="12.6" width="3.4" height="1.2" rx=".6" fill="#ff3344"/><rect x="2.6" y="12.6" width="3.4" height="1.2" rx=".6" fill="#ff3344"/><rect x="-5.6" y="-13.4" width="3" height="1" rx=".5" fill="#eafff4"/><rect x="2.6" y="-13.4" width="3" height="1" rx=".5" fill="#eafff4"/></svg></div>`;
    list.appendChild(road);
    const car = $('.mroad__car', road), washes = $$('.mroad__wash', road);
    let top = 0, h = 0, marks = [], raf = 0, visible = false, last = -1;

    const layout = () => {
      if (!mq.matches) return;
      top = bays[0].offsetTop + 30;
      const lastBay = bays.at(-1);
      h = Math.max(40, lastBay.offsetTop + lastBay.offsetHeight - 30 - top);
      road.style.top = top + 'px'; road.style.height = h + 'px';
      marks = bays.map((b, i) => { const y = b.offsetTop + 40 - top; washes[i].style.top = y + 'px'; return y; });
      last = -1;
    };
    const frame = () => {
      raf = 0;
      if (!mq.matches) return;
      const r = list.getBoundingClientRect();
      const y = Math.max(0, Math.min(h - 24, window.innerHeight * 0.55 - r.top - top));
      if (Math.abs(y - last) < 0.5) return;
      last = y;
      car.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      marks.forEach((m, i) => {
        const c = y + 12; // car centre
        washes[i].classList.toggle('is-active', c > m - 22 && c < m + 22);
        washes[i].classList.toggle('is-done', c >= m + 22);
        bays[i].classList.toggle('is-reached', c >= m);
      });
    };
    const request = () => { if (visible && !raf) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; request(); }, { rootMargin: '200px 0px' }).observe(list);
    window.addEventListener('scroll', request, { passive: true });
    if (lenis) lenis.on('scroll', request);
    const relayout = () => { layout(); request(); };
    window.addEventListener('resize', relayout);
    window.addEventListener('load', relayout);
    if (document.fonts) document.fonts.ready.then(relayout);
    if (mq.addEventListener) mq.addEventListener('change', relayout);
    // bay text animates in after load; re-measure once it settles
    setTimeout(relayout, 1600);
    layout(); request();
  }

  function initPackages() {
    const wrap = $('[data-pk]');
    if (!wrap) return;
    const anim = !!window.gsap && !reduce;
    const stage = $('[data-pk-stage]', wrap);
    const word = $('[data-pk-word]', wrap);
    const btns = $$('[data-vehicle]', wrap);
    const ind = $('.pk__ind', wrap);
    const cars = $$('.pk__car', wrap);
    const pkgs = $$('.pkg', wrap);
    const form = $('[data-form]');
    const ORDER = ['sedan', 'suv', 'large'];
    const INFO = {
      sedan: { word: 'Sedan', name: 'Sedan', desc: 'Coupes, sedans and hatchbacks' },
      suv: { word: 'SUV', name: 'SUV', desc: 'Compact to mid-size SUVs and 4x4s' },
      large: { word: 'Large', name: 'Large vehicle', desc: '7-seaters, people movers and dual-cab utes' }
    };
    let current = 'sedan', busy = null;
    if (anim) stage.classList.add('pk--gsap');

    const splitWord = (text) => {
      word.innerHTML = '';
      [...text].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; word.appendChild(s); });
      return $$('.ch', word);
    };
    splitWord(INFO.sedan.word);
    if (anim) gsap.set(cars, { opacity: (i) => (cars[i].dataset.car === current ? 1 : 0) });

    const moveInd = () => {
      const b = btns.find((x) => x.dataset.vehicle === current);
      ind.style.width = b.offsetWidth + 'px';
      ind.style.transform = `translateX(${b.offsetLeft}px)`;
    };
    moveInd();
    window.addEventListener('resize', moveInd);
    if (document.fonts) document.fonts.ready.then(moveInd);

    const updatePrices = (v, instant) => {
      const idx = ORDER.indexOf(v);
      $$('[data-price]', wrap).forEach((el) => {
        const to = +el.dataset.price.split(',')[idx];
        const from = el._base === undefined ? to : el._base;
        el._base = to;
        if (!anim || instant || from === to) { el.innerHTML = dealHTML(to); return; }
        const o = { n: from };
        gsap.to(o, { n: to, duration: 0.9, ease: 'power3.out', onUpdate: () => { el.innerHTML = dealHTML(o.n); } });
        gsap.fromTo(el, { y: -6, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
      });
      if (form) $$('[data-pill-price]', form).forEach((el) => {
        const src = $(`.pkg[data-pkg="${el.dataset.pillPrice}"] [data-price]`, wrap);
        el.innerHTML = 'from ' + dealHTML(+src.dataset.price.split(',')[idx]);
      });
    };
    deal.subs.push(() => updatePrices(current, true));

    const setVehicle = (v, { syncForm = true } = {}) => {
      if (v === current || !INFO[v]) return;
      const dir = ORDER.indexOf(v) > ORDER.indexOf(current) ? 1 : -1;
      const prevCar = cars.find((c) => c.dataset.car === current);
      const nextCar = cars.find((c) => c.dataset.car === v);
      current = v;
      btns.forEach((b) => { const on = b.dataset.vehicle === v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
      moveInd();
      updatePrices(v);
      $('[data-pk-idx]', wrap).textContent = String(ORDER.indexOf(v) + 1).padStart(2, '0');
      const name = $('[data-pk-name]', wrap), desc = $('[data-pk-desc]', wrap);
      if (syncForm && form) { const r = $(`input[name="vehicle"][value="${v}"]`, form); if (r) r.checked = true; }

      if (!anim) {
        cars.forEach((c) => c.classList.toggle('is-on', c === nextCar));
        splitWord(INFO[v].word); name.textContent = INFO[v].name; desc.textContent = INFO[v].desc;
        return;
      }
      if (busy) busy.progress(1);
      cars.forEach((c) => c.classList.toggle('is-on', c === nextCar));
      const tl = gsap.timeline({ onComplete: () => { busy = null; } });
      busy = tl;
      // out: car drives off, letters lift away, copy fades
      tl.to(prevCar, { xPercent: -28 * dir, opacity: 0, scale: 0.94, filter: 'blur(8px)', duration: 0.55, ease: 'power3.in' }, 0)
        .to($$('.ch', word), { yPercent: -105, opacity: 0, duration: 0.42, ease: 'power3.in', stagger: { each: 0.035, from: dir > 0 ? 'start' : 'end' } }, 0)
        .to([name, desc], { opacity: 0, y: -8, duration: 0.3, ease: 'power2.in' }, 0)
        .fromTo('.pk__sweep', { xPercent: -100 * dir, opacity: 1 }, { xPercent: 100 * dir, opacity: 1, duration: 1.1, ease: 'power2.inOut' }, 0.1)
        .set('.pk__sweep', { opacity: 0 })
        .add(() => {
          const chs = splitWord(INFO[v].word);
          name.textContent = INFO[v].name; desc.textContent = INFO[v].desc;
          gsap.fromTo(chs, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.045 });
          gsap.to([name, desc], { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.06 });
        }, 0.45)
        // in: new car rolls in from the other side
        .fromTo(nextCar, { xPercent: 32 * dir, opacity: 0, scale: 1.04, filter: 'blur(10px)' },
          { xPercent: 0, opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.15, ease: 'expo.out', clearProps: 'filter' }, 0.42)
        .set(prevCar, { xPercent: 0, scale: 1, filter: 'none' });
    };

    btns.forEach((b) => b.addEventListener('click', () => setVehicle(b.dataset.vehicle)));
    $('[data-pk-switch]', wrap).addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const v = ORDER[(ORDER.indexOf(current) + step + ORDER.length) % ORDER.length];
      setVehicle(v);
      btns.find((b) => b.dataset.vehicle === v).focus();
    });

    // accordion
    const openPkg = (key, { syncForm = true } = {}) => {
      pkgs.forEach((p) => {
        const on = p.dataset.pkg === key;
        p.classList.toggle('is-open', on);
        $('.pkg__head', p).setAttribute('aria-expanded', String(on));
      });
      if (syncForm && form) { const r = $(`input[name="package"][value="${key}"]`, form); if (r) r.checked = true; }
      if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 750);
    };
    pkgs.forEach((p) => {
      $('.pkg__head', p).addEventListener('click', () => openPkg(p.dataset.pkg));
      $('[data-pkg-choose]', p).addEventListener('click', () => {
        openPkg(p.dataset.pkg);
        const target = $('#book-form');
        if (lenis) lenis.scrollTo(target, { offset: -90, duration: 1.4 }); else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        if (form && anim) gsap.fromTo(form, { boxShadow: '0 0 0 1px rgba(61,245,162,.7), 0 0 60px -10px rgba(61,245,162,.45)' }, { boxShadow: '0 0 0 1px rgba(61,245,162,0), 0 0 60px -10px rgba(61,245,162,0)', duration: 1.6, delay: 1.2, ease: 'power2.out', clearProps: 'boxShadow' });
      });
    });

    // form → packages
    if (form) {
      $$('input[name="vehicle"]', form).forEach((r) => r.addEventListener('change', () => setVehicle(r.value, { syncForm: false })));
      $$('input[name="package"]', form).forEach((r) => r.addEventListener('change', () => openPkg(r.value, { syncForm: false })));
    }
  }

  function initForm() {
    const form = $('[data-form]');
    if (!form) return;
    const date = $('#f-date', form);
    const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    date.min = today.toISOString().slice(0, 10);

    // pre-select from "Book this bay"
    $$('[data-bay-pick]').forEach((a) => a.addEventListener('click', () => {
      const cb = $(`input[name="service"][value="${a.dataset.bayPick}"]`, form);
      if (cb) cb.checked = true;
    }));

    // progress
    const prog = $$('.book__progress li');
    $$('.form__step', form).forEach((step, i) => step.addEventListener('focusin', () => prog.forEach((p, j) => p.classList.toggle('is-on', j <= i))));

    const rules = {
      name: (v) => v.trim().length >= 2 || 'Please enter your name.',
      phone: (v) => /^[\d\s()+-]{8,}$/.test(v.trim()) || 'Enter a phone number we can text, e.g. 0412 345 678.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Enter a valid email, e.g. you@example.com.',
      date: (v) => {
        if (!v) return 'Choose a preferred date.';
        const d = new Date(v + 'T00:00');
        if (d.getDay() === 1) return 'We are closed on Mondays. Please pick Tuesday to Sunday.';
        if (v < date.min) return 'Please choose a date from today onwards.';
        return true;
      }
    };
    const check = (input) => {
      const rule = rules[input.name]; if (!rule) return true;
      const res = rule(input.value); const err = $('#err-' + input.name);
      const ok = res === true;
      input.setAttribute('aria-invalid', String(!ok));
      if (err) err.textContent = ok ? '' : res;
      return ok;
    };
    Object.keys(rules).forEach((n) => { const i = form.elements[n]; i.addEventListener('blur', () => i.value && check(i)); i.addEventListener('input', () => i.getAttribute('aria-invalid') === 'true' && check(i)); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      ['date', 'name', 'phone', 'email'].forEach((n) => { const i = form.elements[n]; if (!check(i) && !firstBad) firstBad = i; });
      if (firstBad) { firstBad.focus({ preventScroll: true }); (lenis ? lenis.scrollTo(firstBad, { offset: -160 }) : firstBad.scrollIntoView({ block: 'center' })); return; }

      const btn = $('button[type="submit"]', form), label = $('.btn__label', btn);
      btn.classList.add('is-loading'); btn.disabled = true; label.textContent = 'Sending...';
      // TODO: connect to a real endpoint (e.g. Formspree, Netlify Forms or your booking system)
      setTimeout(() => {
        const ok = $('.form__success', form); ok.hidden = false;
        if (window.gsap && !reduce) gsap.from(ok.children, { y: 30, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out' });
        btn.classList.remove('is-loading'); btn.disabled = false; label.textContent = 'Request appointment';
      }, 1100);
    });
  }
})();
