/* ---------- Hero: entrance (ek baar) + background slider ---------- */
(() => {
  const { animate, stagger } = Motion;

  const hero = document.querySelector(".hero");
  if (!hero) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = (s) => (reduce ? 0 : s);

  /* ---------- Entrance animation: sirf page load par ---------- */
  animate(
    hero.querySelectorAll("[data-hero-in]"),
    { opacity: [0, 1], y: [30, 0] },
    { duration: t(0.7), delay: stagger(0.12), ease: "easeOut" },
  );
  animate(
    hero.querySelectorAll("[data-hero-card]"),
    { opacity: [0, 1], y: [40, 0] },
    { duration: t(0.8), delay: t(0.35), ease: "easeOut" },
  );

  /* ---------- Background slider + synced pagination ---------- */
  const slides = [...hero.querySelectorAll(".hero-slide")];
  const dots = [...hero.querySelectorAll(".hero-dot")];
  if (slides.length < 2) return;

  const INTERVAL = 5000; // kitne ms baad image badle
  const FADE = 1.2; // fade duration (seconds)
  let current = 0;
  let zTop = 1;
  let timer;

  function zoom(slide) {
    animate(slide, { scale: [1.1, 1] }, { duration: t(7), ease: "linear" });
  }

  function setActiveDot(index) {
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", active);
    });
  }

  function goTo(next) {
    if (next === current) return;
    const prev = slides[current];
    const incoming = slides[next];

    incoming.style.zIndex = ++zTop; // nayi slide hamesha upar

    animate(
      incoming,
      { opacity: [0, 1] },
      { duration: t(FADE), ease: "easeInOut" },
    );
    zoom(incoming);
    animate(prev, { opacity: 0 }, { duration: t(FADE), ease: "easeInOut" });

    current = next;
    setActiveDot(current);
  }

  function start() {
    clearInterval(timer);
    timer = setInterval(() => goTo((current + 1) % slides.length), INTERVAL);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      goTo(i);
      start(); // autoplay timer reset
    });
  });

  // tab chhupa ho to autoplay ruk jaye
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearInterval(timer);
    else start();
  });

  zoom(slides[0]);
  setActiveDot(0);
  start();
})();

/* ---------- Why Parents Choose: desktop panels + mobile cards ---------- */
(() => {
  const { animate, inView, stagger } = Motion;

  const section = document.querySelector(".wpc-section");
  if (!section) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = (s) => (reduce ? 0 : s);
  const EASE = [0.22, 1, 0.36, 1];
  const GROW = 4.2; // CSS ke .is-active flex-grow jaisa hi

  /* ======================================================
     1. Desktop: expanding panels
     ====================================================== */
  const panels = [...section.querySelectorAll(".wpc-panel")].map((el) => ({
    el,
    bg: el.querySelector(".wpc-bg"),
    tint: el.querySelector(".wpc-tint"),
    strip: el.querySelector(".wpc-strip"),
    caption: el.querySelector(".wpc-caption"),
  }));

  let active = Math.max(
    0,
    panels.findIndex((p) => p.el.classList.contains("is-active")),
  );

  const activate = (index) => {
    if (index === active) return;
    active = index;

    panels.forEach(({ el, bg, tint, strip, caption }, i) => {
      const on = i === index;

      el.classList.toggle("is-active", on);
      el.setAttribute("aria-expanded", on);

      animate(
        el,
        { flexGrow: on ? GROW : 1 },
        { duration: t(0.65), ease: EASE },
      );
      animate(tint, { opacity: on ? 0 : 1 }, { duration: t(0.4) });
      animate(
        strip,
        { opacity: on ? 0 : 1 },
        { duration: t(0.3), delay: on ? 0 : t(0.3) },
      );
      animate(
        caption,
        { opacity: on ? 1 : 0, y: on ? 0 : 30 },
        {
          duration: t(on ? 0.5 : 0.25),
          delay: on ? t(0.3) : 0,
          ease: "easeOut",
        },
      );
      animate(
        bg,
        { scale: on ? 1.05 : 1 },
        { duration: t(1.2), ease: "easeOut" },
      );
    });
  };

  panels.forEach(({ el }, i) => {
    const go = () => activate(i);
    el.addEventListener("mouseenter", go);
    el.addEventListener("click", go);
    el.addEventListener("focus", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });

  /* ======================================================
     2. Entrance animations (scroll par, sirf ek baar)
        - heading apne aap observe hoti hai (section se nahi)
        - har mobile card apne aap observe hota hai
     ====================================================== */
  if (reduce) return; // motion kam: sab kuch seedha dikhe

  const onceInView = (el, fn, amount) => {
    let done = false;
    inView(
      el,
      () => {
        if (done) return;
        done = true;
        fn();
      },
      { amount },
    );
  };

  // heading (bar + title)
  const head = section.querySelector("[data-wpc-head]");
  if (head) {
    head.style.opacity = 0;
    onceInView(
      head,
      () =>
        animate(
          head,
          { opacity: [0, 1], y: [24, 0] },
          { duration: 0.6, ease: "easeOut" },
        ),
      0.3,
    );
  }

  // desktop panels
  const panelsWrap = section.querySelector(".wpc-panels");
  if (panelsWrap) {
    const els = panels.map((p) => p.el);
    els.forEach((el) => (el.style.opacity = 0));
    onceInView(
      panelsWrap,
      () =>
        animate(
          els,
          { opacity: [0, 1], y: [40, 0] },
          { duration: 0.7, delay: stagger(0.08), ease: "easeOut" },
        ),
      0.25,
    );
  }

  // mobile cards: har card scroll par alag se aata hai
  section.querySelectorAll(".wpc-mcard").forEach((card) => {
    const img = card.querySelector("img");
    card.style.opacity = 0;
    onceInView(
      card,
      () => {
        animate(
          card,
          { opacity: [0, 1], y: [40, 0] },
          { duration: 0.6, ease: "easeOut" },
        );
        if (img) {
          animate(img, { scale: [1.2, 1] }, { duration: 1, ease: "easeOut" });
        }
      },
      0.2,
    );
  });
})();

/* ---------- Academics slider ---------- */
(() => {
  const { animate, inView, stagger } = Motion;

  const section = document.querySelector(".acd-section");
  if (!section) return;

  // Yahan slides ka heading aur text badlo (images HTML me, isi order me)
  const slidesData = [
    {
      heading: "Primary (Class 1–5)",
      text: "Activity-based learning, STEM and lots of time outdoors.",
    },
    {
      heading: "Middle (Class 6–8)",
      text: "Deeper subjects, robotics and coding.",
    },
    {
      heading: "Secondary (Class 9–12)",
      text: "Board-exam focus, modern labs and career guidance.",
    },
  ];

  const imgs = [...section.querySelectorAll(".acd-img")];
  const chip = section.querySelector("[data-acd-chip]");
  const headingEl = section.querySelector("[data-acd-heading]");
  const textEl = section.querySelector("[data-acd-text]");
  const textWrap = section.querySelector(".acd-slide-text");
  const bar = section.querySelector(".acd-progress-bar");
  const prevBtn = section.querySelector("[data-acd-prev]");
  const nextBtn = section.querySelector("[data-acd-next]");
  const media = section.querySelector("[data-acd-media]");

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = (s) => (reduce ? 0 : s);
  const EASE = [0.22, 1, 0.36, 1];
  const total = slidesData.length;
  const pct = (i) => `${((i + 1) / total) * 100}%`;

  let current = 0;
  let busy = false;
  let zTop = 1;

  async function goTo(next, dir) {
    if (busy || next === current) return;
    busy = true;

    const prevImg = imgs[current];
    const nextImg = imgs[next];
    nextImg.style.zIndex = ++zTop; // nayi image hamesha upar

    // 1) top line nayi slide tak fill ho
    animate(bar, { width: pct(next) }, { duration: t(0.8), ease: EASE });

    // 2) image: fade + halka slide + zoom
    const imageAnim = animate(
      nextImg,
      { opacity: [0, 1], x: [dir * 60, 0], scale: [1.06, 1] },
      { duration: t(0.9), ease: EASE },
    );

    // 3) chip + heading/text: out -> text swap -> in
    const swapTargets = [chip, textWrap];
    const textAnim = (async () => {
      await animate(
        swapTargets,
        { opacity: 0, x: -dir * 30 },
        { duration: t(0.25), ease: "easeIn" },
      );
      chip.textContent = slidesData[next].heading;
      headingEl.textContent = slidesData[next].heading;
      textEl.textContent = slidesData[next].text;
      await animate(
        swapTargets,
        { opacity: [0, 1], x: [dir * 30, 0] },
        { duration: t(0.45), ease: "easeOut" },
      );
    })();

    await Promise.all([imageAnim, textAnim]);

    prevImg.style.opacity = 0; // purani image ab chhupa do
    current = next;
    busy = false;
  }

  const next = () => goTo((current + 1) % total, 1);
  const prev = () => goTo((current - 1 + total) % total, -1);

  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);

  // mobile par image ko swipe karke bhi slide badle
  let startX = 0;
  media.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), {
    passive: true,
  });
  media.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    },
    { passive: true },
  );

  /* ---------- Scroll par ek baar entrance animation ---------- */
  const items = [...section.querySelectorAll("[data-acd-in]")];
  bar.style.width = "0%";
  media.style.opacity = 0;
  items.forEach((el) => (el.style.opacity = 0));

  inView(
    section,
    () => {
      animate(bar, { width: pct(0) }, { duration: t(0.9), ease: EASE });
      animate(
        media,
        { opacity: [0, 1], x: [-40, 0] },
        { duration: t(0.8), ease: "easeOut" },
      );
      animate(
        items,
        { opacity: [0, 1], y: [24, 0] },
        {
          duration: t(0.6),
          delay: stagger(0.1, { startDelay: 0.2 }),
          ease: "easeOut",
        },
      );
    },
    { amount: 0.3 },
  );
})();
/* ---------- Campus Gallery slider ---------- */
(() => {
  const { animate, inView, stagger } = Motion;

  const section = document.querySelector(".gal-section");
  if (!section) return;

  // Yahan apni 10 images, red box ka text aur description badlo
  const slidesData = [
    {
      img: "./images/Photo.webp",
      label: "Drone View",
      text: "35 acres of classrooms, courts, fields and open green space.",
    },
    {
      img: "./images/Photo-1.webp",
      label: "Main Building",
      text: "Bright, airy classrooms around a green central courtyard.",
    },
    {
      img: "./images/Photo-2.webp",
      label: "Smart Classrooms",
      text: "Modern teaching tools in every classroom.",
    },
    {
      img: "./images/Photo-9.webp",
      label: "Science Labs",
      text: "Hands-on experiments in well-equipped labs.",
    },
    {
      img: "./images/Photo-3.webp",
      label: "Library",
      text: "A quiet, well-stocked space for reading and research.",
    },
    {
      img: "./images/Photo-4.webp",
      label: "Sports Fields",
      text: "Open grounds for football, cricket and athletics.",
    },
    {
      img: "./images/Photo-5.webp",
      label: "Courts",
      text: "Basketball and tennis courts right inside the campus.",
    },
    {
      img: "./images/Photo-6.webp",
      label: "Green Campus",
      text: "Tree-lined paths and open spaces by the river.",
    },
    {
      img: "./images/Photo-7.webp",
      label: "Art Studio",
      text: "A creative room for painting, craft and design.",
    },
    {
      img: "./images/Photo-8.webp",
      label: "Riverside View",
      text: "A calm riverside setting that keeps learning fresh.",
    },
  ];

  const AUTOPLAY = 8000;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = (s) => (reduce ? 0 : s);
  const EASE = [0.22, 1, 0.36, 1];
  const total = slidesData.length;
  const pad = (n) => String(n).padStart(2, "0");

  const slidesWrap = section.querySelector("[data-gal-slides]");
  const dotsWrap = section.querySelector("[data-gal-dots]");
  const frame = section.querySelector("[data-gal-frame]");
  const label = section.querySelector("[data-gal-label]");
  const counterCur = section.querySelector("[data-gal-current]");
  const counterTotal = section.querySelector("[data-gal-total]");
  const prevBtn = section.querySelector("[data-gal-prev]");
  const nextBtn = section.querySelector("[data-gal-next]");

  let current = 0;
  let busy = false;
  let zTop = 1;
  let timer;

  /* ---------- images + dots data se banao ---------- */
  slidesData.forEach((s, i) => {
    const img = document.createElement("img");
    img.className = "gal-slide";
    img.src = s.img;
    img.alt = s.label;
    if (i > 0) img.loading = "lazy";
    slidesWrap.appendChild(img);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "gal-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Show image ${i + 1}`);
    dot.addEventListener("click", () => {
      goTo(i, i > current ? 1 : -1);
      restart();
    });
    dotsWrap.appendChild(dot);
  });

  const imgs = [...slidesWrap.querySelectorAll(".gal-slide")];
  const dots = [...dotsWrap.querySelectorAll(".gal-dot")];

  label.textContent = slidesData[0].label;
  counterCur.textContent = pad(1);
  counterTotal.textContent = pad(total);

  function setActiveDot(index) {
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", active);
    });
  }

  /* ---------- slide change ---------- */
  async function goTo(next, dir) {
    if (busy || next === current) return;
    busy = true;

    const prevImg = imgs[current];
    const nextImg = imgs[next];
    nextImg.style.zIndex = ++zTop; // nayi image hamesha upar
    setActiveDot(next);

    // 1) image: fade + halka slide + zoom
    const imageAnim = animate(
      nextImg,
      { opacity: [0, 1], x: [dir * 40, 0], scale: [1.08, 1] },
      { duration: t(1), ease: EASE },
    );

    // 2) red box text + description + counter: out -> swap -> in
    const textAnim = (async () => {
      await Promise.all([
        animate(
          label,
          { opacity: 0, x: -12 },
          { duration: t(0.2), ease: "easeIn" },
        ),
        animate(
          [counterCur],
          { opacity: 0, y: -10 },
          { duration: t(0.2), ease: "easeIn" },
        ),
      ]);

      label.textContent = slidesData[next].label;
      counterCur.textContent = pad(next + 1);

      await Promise.all([
        animate(
          label,
          {
            opacity: [0, 1],
            x: [0, 0],
            clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"],
          },
          { duration: t(0.5), ease: EASE },
        ),
        animate(
          [counterCur],
          { opacity: [0, 1], y: [10, 0] },
          { duration: t(0.4), delay: t(0.1), ease: "easeOut" },
        ),
      ]);
    })();

    await Promise.all([imageAnim, textAnim]);

    prevImg.style.opacity = 0; // purani image ab chhupa do
    current = next;
    busy = false;
  }

  const next = () => goTo((current + 1) % total, 1);
  const prev = () => goTo((current - 1 + total) % total, -1);

  nextBtn.addEventListener("click", () => {
    next();
    restart();
  });
  prevBtn.addEventListener("click", () => {
    prev();
    restart();
  });

  /* ---------- autoplay (6s) ---------- */
  function stop() {
    clearInterval(timer);
  }
  function start() {
    stop();
    timer = setInterval(next, AUTOPLAY);
  }
  function restart() {
    start();
  }

  // mouse section par ho to ruk jaye (touch par nahi)
  section.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") stop();
  });
  section.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") start();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  /* ---------- mobile swipe ---------- */
  let startX = 0;
  frame.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), {
    passive: true,
  });
  frame.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) {
        (dx < 0 ? next : prev)();
        restart();
      }
    },
    { passive: true },
  );

  /* ---------- Scroll par ek baar entrance animation ---------- */
  const leftItems = [...section.querySelectorAll("[data-gal-in]")];
  const right = section.querySelector("[data-gal-right]");
  leftItems.forEach((el) => (el.style.opacity = 0));
  right.style.opacity = 0;

  inView(
    section,
    () => {
      animate(
        leftItems,
        { opacity: [0, 1], y: [24, 0] },
        { duration: t(0.6), delay: stagger(0.1), ease: "easeOut" },
      );
      animate(
        right,
        { opacity: [0, 1], x: [40, 0] },
        { duration: t(0.8), delay: t(0.2), ease: "easeOut" },
      );
      start(); // autoplay section dikhne par shuru ho
    },
    { amount: 0.3 },
  );
})();
/* ---------- Transport: bus stops par aage-aage chalti hai (loop) ---------- */
(() => {
  const { animate, inView, stagger } = Motion;

  const section = document.querySelector(".trn-section");
  if (!section) return;
  const root = document.querySelector("[data-route]");
  const stops = [...root.querySelectorAll(".stop")];
  const last = stops.length - 1;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let step = 0,
    timer = null;

  const go = (n) => {
    step = n;
    root.style.setProperty("--step", n);
    stops.forEach((s, i) => {
      s.classList.toggle("is-done", i < n);
      s.classList.toggle("is-current", i === n);
      s.firstElementChild.toggleAttribute("aria-current", i === n);
    });
  };
  const next = () => go(step >= last ? 0 : step + 1);
  const start = () => {
    if (!reduce && !timer) timer = setInterval(next, 2500);
  };
  const pause = () => {
    clearInterval(timer);
    timer = null;
  };

  stops.forEach((s, i) =>
    s.firstElementChild.addEventListener("click", () => go(i)),
  );
  root.addEventListener("mouseenter", pause);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", pause);
  root.addEventListener("focusout", start);

  // reduced motion: koi animation nahi, sab kuch seedha dikhe
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const left = section.querySelector("[data-trn-left]");
  const route = section.querySelector("[data-trn-route]");
  const features = [...section.querySelectorAll("[data-trn-feature]")];

  [left, route, ...features].forEach((el) => el && (el.style.opacity = 0));

  const EASE = "easeOut";
  let entered = false;

  inView(
    section,
    () => {
      if (entered) return;
      entered = true;

      animate(
        left,
        { opacity: [0, 1], x: [-40, 0] },
        { duration: 0.7, ease: EASE },
      );
      animate(
        route,
        { opacity: [0, 1], x: [40, 0] },
        { duration: 0.7, delay: 0.15, ease: EASE },
      );
      animate(
        features,
        { opacity: [0, 1], y: [30, 0] },
        { duration: 0.6, delay: stagger(0.1, { startDelay: 0.4 }), ease: EASE },
      );
    },
    { amount: 0.3 },
  );
  go(0);
  start();
})();

/* ---------- Academics: MOBILE card carousel ---------- */
(() => {
  const { animate, inView, stagger } = Motion;

  const carousel = document.querySelector("[data-acd-mob-carousel]");
  if (!carousel) return;

  const track = carousel.querySelector("[data-acd-mob-track]");
  const cards = [...carousel.querySelectorAll("[data-acd-mob-card]")];
  const dotsWrap = carousel.querySelector("[data-acd-mob-dots]");
  const prevBtn = carousel.querySelector("[data-acd-mob-prev]");
  const nextBtn = carousel.querySelector("[data-acd-mob-next]");

  if (!track || cards.length === 0) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const total = cards.length;
  let current = 0;
  let busy = false;

  /* ---- build dots ---- */
  cards.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "acd-mob-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Stage ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = [...dotsWrap.querySelectorAll(".acd-mob-dot")];

  function setDot(index) {
    dots.forEach((d, i) => {
      d.classList.toggle("active", i === index);
      d.setAttribute("aria-selected", i === index);
    });
  }

  /* ---- card width = card el's own offsetWidth (recalc on resize) ---- */
  function cardWidth() {
    return cards[0].offsetWidth + 40; // card + two 20px margins
  }

  function goTo(next) {
    if (busy || next === current) return;
    busy = true;
    current = next;

    const offset = current * cardWidth();

    if (reduce) {
      track.style.transform = `translateX(-${offset}px)`;
      busy = false;
    } else {
      animate(
        track,
        { x: -offset },
        {
          duration: 0.45,
          ease: [0.22, 1, 0.36, 1],
        },
      ).then(() => {
        busy = false;
      });
    }

    setDot(current);
  }

  prevBtn.addEventListener("click", () =>
    goTo(current > 0 ? current - 1 : total - 1),
  );
  nextBtn.addEventListener("click", () =>
    goTo(current < total - 1 ? current + 1 : 0),
  );

  /* ---- swipe support ---- */
  let startX = 0;
  carousel.addEventListener(
    "touchstart",
    (e) => (startX = e.touches[0].clientX),
    { passive: true },
  );
  carousel.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) {
        dx < 0
          ? goTo(current < total - 1 ? current + 1 : 0)
          : goTo(current > 0 ? current - 1 : total - 1);
      }
    },
    { passive: true },
  );

  /* ---- recalc position on resize (orientation change etc.) ---- */
  window.addEventListener("resize", () => {
    const offset = current * cardWidth();
    track.style.transform = `translateX(-${offset}px)`;
  });

  /* ---- entrance animation on scroll ---- */
  const section = document.querySelector(".acd-section");
  const mobileHead = section.querySelector(".acd-mobile-head");
  const mobItems = mobileHead
    ? [...mobileHead.querySelectorAll("[data-acd-mob-in]")]
    : [];

  if (mobileHead) mobileHead.style.opacity = 0;
  cards.forEach((c) => (c.style.opacity = 0));

  inView(
    section,
    () => {
      if (mobileHead) {
        animate(
          mobileHead,
          { opacity: [0, 1], y: [20, 0] },
          { duration: reduce ? 0 : 0.6, ease: "easeOut" },
        );
      }
      animate(
        cards,
        { opacity: [0, 1], y: [30, 0] },
        {
          duration: reduce ? 0 : 0.55,
          delay: stagger(0.1, { startDelay: 0.2 }),
          ease: "easeOut",
        },
      );
    },
    { amount: 0.2 },
  );
})();

/* ---------- Admission steps — MOBILE entrance + active state ---------- */
(() => {
  const section = document.querySelector("[data-adm]");
  if (!section) return;

  const steps = [...section.querySelectorAll(".step")];
  const isMobile = () => window.innerWidth < 992;

  /* ---- active state: first step active by default on mobile ---- */
  function setActive(index) {
    if (!isMobile()) return;
    steps.forEach((s, i) => s.classList.toggle("is-mob-active", i === index));
  }

  steps.forEach((step, i) => {
    // click / touch toggles active
    step.addEventListener("click", () => {
      const already = step.classList.contains("is-mob-active");
      setActive(already ? -1 : i); // toggle off if same
    });
    // keyboard enter/space
    step.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        step.click();
      }
    });
  });

  /* ---- entrance animation (mobile only, uses IntersectionObserver) ---- */
  if (!isMobile()) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduce) {
    section.classList.add("adm-mob-anim");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          // stagger each step in
          steps.forEach((step, i) => {
            setTimeout(() => {
              step.classList.add("mob-in");
            }, i * 110);
          });
          // set first step active after cards appear
          setTimeout(() => setActive(0), steps.length * 110 + 200);
          observer.disconnect();
        });
      },
      { threshold: 0.15 },
    );

    observer.observe(section);
  } else {
    // reduced motion: just show everything immediately
    steps.forEach((s) => s.classList.add("mob-in"));
    setActive(0);
  }

  // recalc if viewport resizes across breakpoint
  window.addEventListener("resize", () => {
    if (!isMobile()) {
      steps.forEach((s) => s.classList.remove("is-mob-active"));
    } else {
      const hasActive = steps.some((s) =>
        s.classList.contains("is-mob-active"),
      );
      if (!hasActive) setActive(0);
    }
  });
})();
document.documentElement.classList.add("js");

(() => {
  const items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    return items.forEach((el) => el.classList.add("is-in"));
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
  );
  items.forEach((el) => io.observe(el));
})();
document.documentElement.classList.add("js");

/* ---------- scroll reveal (ek baar) ---------- */
(() => {
  const items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    return items.forEach((el) => el.classList.add("is-in"));
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
  );
  items.forEach((el) => io.observe(el));
})();

/* ---------- inline video play (popup nahi) ---------- */
(() => {
  const cards = [...document.querySelectorAll(".vcard")];

  const ytId = (u) => {
    const m = u.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/,
    );
    return m && m[1];
  };

  const build = (src, poster) => {
    if (/\.(mp4|webm|ogg)(\?|$)/i.test(src)) {
      const v = document.createElement("video");
      v.src = src;
      v.poster = poster;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      return v;
    }
    const f = document.createElement("iframe");
    const id = ytId(src);
    f.src = id
      ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`
      : src;
    f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    f.allowFullscreen = true;
    f.title = "Parent testimonial";
    return f;
  };

  const reset = (card) => {
    card.classList.remove("is-playing");
    card.querySelector(".vcard__media")?.remove();
  };

  cards.forEach((card) => {
    card.querySelector(".vcard__btn").addEventListener("click", () => {
      const src = card.dataset.video;
      if (!src || src.trim() === "") return; // video link khali ho toh kuch nahi

      // stop every other card first
      cards.forEach((c) => c !== card && reset(c));

      // if already playing, toggle off
      if (card.classList.contains("is-playing")) {
        reset(card);
        return;
      }

      const wrap = document.createElement("div");
      wrap.className = "vcard__media";

      const el = build(src, card.querySelector(".vcard__poster").src);
      wrap.append(el);

      // close button (X) top-right corner
      const close = document.createElement("button");
      close.type = "button";
      close.addEventListener("click", (e) => {
        e.stopPropagation();
        reset(card);
      });
      wrap.append(close);

      card.append(wrap);
      card.classList.add("is-playing");

      if (el.tagName === "VIDEO") {
        el.addEventListener("ended", () => reset(card));
      }
    });
  });

  /* section screen se bahar jaye toh video pause / band */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const card = e.target;
          if (e.isIntersecting || !card.classList.contains("is-playing"))
            return;
          const v = card.querySelector("video");
          v ? v.pause() : reset(card);
        });
      },
      { threshold: 0.15 },
    );
    cards.forEach((c) => io.observe(c));
  }
})();
/* ---------- CTA: entrance + floating decoration (Motion) ---------- */
(() => {
  const { animate, inView, stagger } = Motion;

  const section = document.querySelector(".cta");
  if (!section) return;

  // motion kam karna ho toh sab kuch seedha dikhe
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const card = section.querySelector("[data-cta-card]");
  const items = [...section.querySelectorAll("[data-cta-item]")]; // eyebrow, title, text, button, contact
  const diamonds = [...section.querySelectorAll("[data-cta-dia]")];
  const rings = [...section.querySelectorAll("[data-cta-ring]")];

  const EASE = [0.22, 1, 0.36, 1];

  // start state
  [card, ...items, ...diamonds].forEach((el) => (el.style.opacity = 0));

  let entered = false;

  inView(
    section,
    () => {
      if (entered) return;
      entered = true;

      // purple card neeche se aaye
      animate(
        card,
        { opacity: [0, 1], y: [50, 0], scale: [0.96, 1] },
        { duration: 0.9, ease: EASE },
      );

      // andar ka content ek ke baad ek
      animate(
        items,
        { opacity: [0, 1], y: [24, 0] },
        {
          duration: 0.7,
          delay: stagger(0.1, { startDelay: 0.35 }),
          ease: EASE,
        },
      );

      // diamonds pop-in, phir halka floating loop
      diamonds.forEach((el, i) => {
        animate(
          el,
          { opacity: [0, 1], scale: [0, 1] },
          { duration: 0.6, delay: 0.7 + i * 0.12, ease: [0.34, 1.56, 0.64, 1] },
        ).finished.then(() => {
          animate(
            el,
            { y: [0, -12, 0] },
            {
              duration: 5,
              delay: i * 0.6,
              repeat: Infinity,
              ease: "easeInOut",
            },
          );
        });
      });

      // rings slow breathing
      rings.forEach((el, i) => {
        animate(
          el,
          { scale: [1, 1.04, 1] },
          { duration: 8, delay: i * 1.2, repeat: Infinity, ease: "easeInOut" },
        );
      });
    },
    { amount: 0.3 },
  );
})();

/* ---------- SAC Sports — MOBILE entrance animation ---------- */
(() => {
  const isMobile = () => window.innerWidth < 992;
  if (!isMobile()) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sportsPane = document.querySelector("#pane-sports");
  if (!sportsPane) return;

  const cards = [...sportsPane.querySelectorAll(".gal--sports .gi")];
  if (!cards.length) return;

  function triggerEntrance() {
    if (reduce) {
      cards.forEach((c) => c.classList.add("sac-mob-in"));
      return;
    }
    cards.forEach((card, i) => {
      // stagger delay based on visual order
      const order = parseInt(card.style.getPropertyValue("--o") || i + 1, 10);
      setTimeout(
        () => {
          card.classList.add("sac-mob-in");
        },
        (order - 1) * 80,
      );
    });
  }

  // IntersectionObserver: fire when sports pane's grid enters viewport
  const grid = sportsPane.querySelector(".gal--sports");
  if (!grid) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        triggerEntrance();
        observer.disconnect();
      });
    },
    { threshold: 0.1 },
  );

  observer.observe(grid);

  // also fire when Bootstrap tab is shown (user switches to Sports tab)
  const tabBtn = document.querySelector("#tab-sports");
  if (tabBtn) {
    tabBtn.addEventListener("shown.bs.tab", () => {
      if (!isMobile()) return;
      // reset then re-animate
      cards.forEach((c) => c.classList.remove("sac-mob-in"));
      setTimeout(triggerEntrance, 50);
    });
  }
})();

/* ---------- Testimonials — MOBILE carousel ---------- */
(() => {
  const isMobile = () => window.innerWidth < 768;

  const carousel = document.querySelector("[data-tst-carousel]");
  if (!carousel) return;

  const track = carousel.querySelector("[data-tst-track]");
  const slides = [...carousel.querySelectorAll(".tst-slide")];
  const dotsWrap = carousel.querySelector("[data-tst-dots]");
  const prevBtn = carousel.querySelector("[data-tst-prev]");
  const nextBtn = carousel.querySelector("[data-tst-next]");

  if (!track || !slides.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const total = slides.length;
  let current = 0;
  let busy = false;

  /* ---- build dots ---- */
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "tst-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Testimonial ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = [...dotsWrap.querySelectorAll(".tst-dot")];

  /* ---- slide width (includes padding) ---- */
  function slideWidth() {
    return slides[0].offsetWidth;
  }

  /* ---- update active states ---- */
  function syncState(index) {
    slides.forEach((s, i) => s.classList.toggle("is-active", i === index));
    dots.forEach((d, i) => {
      d.classList.toggle("active", i === index);
      d.setAttribute("aria-selected", i === index);
    });
  }

  /* ---- translate track ---- */
  function goTo(next) {
    if (busy || next === current) return;
    busy = true;
    current = next;

    const offset = current * slideWidth();

    if (reduce) {
      track.style.transform = `translateX(-${offset}px)`;
      syncState(current);
      busy = false;
    } else {
      // use Motion if available, else CSS transition
      if (window.Motion) {
        Motion.animate(
          track,
          { x: -offset },
          { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        ).then(() => {
          busy = false;
        });
      } else {
        track.style.transform = `translateX(-${offset}px)`;
        setTimeout(() => {
          busy = false;
        }, 460);
      }
      syncState(current);
    }
  }

  const next = () => goTo(current < total - 1 ? current + 1 : 0);
  const prev = () => goTo(current > 0 ? current - 1 : total - 1);

  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);

  /* ---- swipe ---- */
  let startX = 0;
  carousel.addEventListener(
    "touchstart",
    (e) => (startX = e.touches[0].clientX),
    { passive: true },
  );
  carousel.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 48) dx < 0 ? next() : prev();
    },
    { passive: true },
  );

  /* ---- resize: recalc track offset ---- */
  window.addEventListener("resize", () => {
    const offset = current * slideWidth();
    track.style.transform = `translateX(-${offset}px)`;
  });

  /* ---- set initial active state ---- */
  if (!isMobile()) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        syncState(0);
        observer.disconnect();
      });
    },
    { threshold: 0.15 },
  );

  observer.observe(carousel);
  syncState(0);
})();
