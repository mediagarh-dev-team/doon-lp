// Rotating word (Academic -> Sports -> Creative)
const words = document.querySelectorAll(".rotator .word");
let current = 0;
setInterval(() => {
  const prev = words[current];
  current = (current + 1) % words.length;
  prev.classList.replace("active", "out");
  words[current].classList.remove("out");
  words[current].classList.add("active");
  setTimeout(() => prev.classList.remove("out"), 950);
}, 3200);

// Gallery marquee: clone items to fill the screen, then duplicate the group for a seamless loop
(() => {
  const SPEED = 14; // 👈 Speed yahan kam kar di gayi hai (Pehle 18 thi, ab 10 hai)
  const originals = new Map();
  let builtFor = 0;

  const build = () => {
    builtFor = window.innerWidth;
    document.querySelectorAll(".marquee-track").forEach((track) => {
      const group = track.querySelector(".marquee-group");
      if (!originals.has(group)) originals.set(group, group.innerHTML);
      group.innerHTML = originals.get(group);
      track
        .querySelectorAll(".marquee-group[aria-hidden]")
        .forEach((g) => g.remove());

      const items = [...group.children];
      let guard = 0;
      while (group.scrollWidth < window.innerWidth && guard++ < 10) {
        items.forEach((item) => {
          const clone = item.cloneNode(true);
          group.appendChild(clone);
        });
      }

      const copy = group.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      track.appendChild(copy);
      track.style.setProperty("--dur", group.scrollWidth / SPEED + "s");
    });
  };

  build();
  let timer;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (window.innerWidth !== builtFor) build();
    }, 250);
  });
})();

// Testimonials slider (arrows, pagination dots, swipe)
(() => {
  const root = document.getElementById("testimonials");
  const slides = [...root.querySelectorAll(".testi-slide")];
  const bgs = [...root.querySelectorAll(".testi-bg")];
  const dots = [...root.querySelectorAll(".testi-dot")];
  let cur = 0;
  let locked = false;

  const go = (n, dir) => {
    n = (n + slides.length) % slides.length;
    if (n === cur || locked) return;
    dir = dir || (n > cur ? "next" : "prev");
    locked = true;
    setTimeout(() => (locked = false), 900);

    const out = slides[cur];
    const inn = slides[n];

    inn.style.transition = "none";
    inn.classList.remove("is-before", "is-after");
    inn.classList.add(dir === "next" ? "is-after" : "is-before");
    void inn.offsetWidth;
    inn.style.transition = "";

    out.classList.remove("active");
    out.classList.add(dir === "next" ? "is-before" : "is-after");
    out.setAttribute("aria-hidden", "true");

    inn.classList.remove("is-before", "is-after");
    inn.classList.add("active");
    inn.setAttribute("aria-hidden", "false");

    bgs[cur].classList.remove("active");
    bgs[n].classList.add("active");

    dots[cur].classList.remove("active");
    dots[cur].removeAttribute("aria-current");
    dots[n].classList.add("active");
    dots[n].setAttribute("aria-current", "true");

    cur = n;
  };

  root
    .querySelector(".testi-prev")
    .addEventListener("click", () => go(cur - 1, "prev"));
  root
    .querySelector(".testi-next")
    .addEventListener("click", () => go(cur + 1, "next"));
  dots.forEach((dot, i) => dot.addEventListener("click", () => go(i)));

  let startX = null;
  root.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), {
    passive: true,
  });
  root.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50)
      go(cur + (dx < 0 ? 1 : -1), dx < 0 ? "next" : "prev");
  });
})();

// Hero enquiry form: side drawer on desktop, inline card on mobile + CRM submit
(() => {
  const drawer = document.getElementById("enquiry");
  if (!drawer) return;

  const card = document.getElementById("enquiryCard");
  const tab = drawer.querySelector(".enquiry-tab");
  const closeBtn = drawer.querySelector(".enq-close");
  const form = document.getElementById("admissionForm");
  const submitBtn = document.getElementById("submitBtn");
  const responseDiv = document.getElementById("formResponse");
  const desktop = window.matchMedia("(min-width: 992px)");

  const SCROLL_CLOSE = 120;
  const THANK_YOU_URL = "/thankyou";
  const CRM_URL = "https://crm.mediagarh.com/CRM/api/leads/create";
  const CRM_API_KEY =
    "b62d20f5cd5e82d3ee1cfe7fc85cccbbe43db37e36830923557c912602afe023";

  let anchorY = 0;
  let closedByScroll = false;

  const isOpen = () => drawer.classList.contains("is-open");

  const setOpen = (open) => {
    drawer.classList.toggle("is-open", open);
    if (tab) tab.setAttribute("aria-expanded", String(open));
    card.inert = desktop.matches && !open;
    if (open) anchorY = window.scrollY;
  };

  const toggle = (open = !isOpen()) => {
    closedByScroll = false;
    setOpen(open);
  };

  const sync = () => {
    if (desktop.matches) {
      setOpen(window.scrollY < 40);
    } else {
      drawer.classList.remove("is-open");
      card.inert = false;
    }
  };

  card.inert = desktop.matches;
  setTimeout(sync, 700);
  desktop.addEventListener("change", sync);

  if (tab) tab.addEventListener("click", () => toggle());
  if (closeBtn) closeBtn.addEventListener("click", () => toggle(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && desktop.matches && isOpen()) toggle(false);
  });

  document.addEventListener(
    "click",
    (e) => {
      const trigger = e.target.closest(
        '[data-enquiry], [data-bs-target="#enquiry"], a[href="#enquiry"]',
      );
      if (!trigger) return;
      e.preventDefault();
      e.stopPropagation();

      if (desktop.matches) {
        toggle(true);
        setTimeout(() => {
          const first = card.querySelector("input");
          if (first) first.focus({ preventScroll: true });
        }, 450);
      } else {
        drawer.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    },
    true,
  );

  window.addEventListener(
    "scroll",
    () => {
      if (!desktop.matches) return;
      const y = window.scrollY;
      if (isOpen()) {
        if (
          !card.contains(document.activeElement) &&
          Math.abs(y - anchorY) > SCROLL_CLOSE
        ) {
          setOpen(false);
          closedByScroll = true;
        }
      } else if (closedByScroll && y < 40) {
        setOpen(true);
        closedByScroll = false;
      }
    },
    { passive: true },
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    responseDiv.className = "mt-3";
    responseDiv.textContent = "";
    submitBtn.disabled = true;
    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.innerHTML = "<span>Submitting...</span>";

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const city = document.getElementById("city").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const selectedClass = document.getElementById("classSelect").value;

    sessionStorage.setItem("admissionName", fullName);
    sessionStorage.setItem("admissionEmail", email);
    sessionStorage.setItem("admissionCity", city);
    sessionStorage.setItem("admissionPhone", "+91 " + phone);
    sessionStorage.setItem("admissionClass", selectedClass);

    const nameParts = fullName.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || firstName;

    const urlParams = new URLSearchParams(window.location.search);
    const payload = {
      form_id: 78,
      first_name: firstName,
      last_name: lastName,
      email: email,
      phone: phone,
      utm_source: urlParams.get("utm_source") || "",
      utm_medium: urlParams.get("utm_medium") || "",
      utm_campaign: urlParams.get("utm_campaign") || "",
      landing_url: window.location.href,
      referrer_url: document.referrer || "",
      custom_fields: {
        field_field_1794562713848_x6a0m: {
          label: "Name",
          type: "text",
          value: fullName,
          map_to: "first_name",
        },
        field_field_1794566408672_ythdw: {
          label: "Email Address",
          type: "email",
          value: email,
          map_to: "email",
        },
        field_field_1794566485532_t8r0u: {
          label: "Phone Number",
          type: "phone",
          value: phone,
          map_to: "phone_number",
        },
        field_field_1794569080889_14yil: {
          label: "City",
          type: "india_city",
          value: city,
          map_to: "city",
        },
        field_field_1794563297801_xo9qs: {
          label: "Class Seeking Admission",
          type: "select",
          value: selectedClass,
          map_to: "class",
        },
      },
    };

    try {
      const response = await fetch(CRM_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": CRM_API_KEY,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok || result.status === "success" || result.success) {
        window.location.href = THANK_YOU_URL;
      } else {
        throw new Error(
          result.message || "Submission failed. Please try again.",
        );
      }
    } catch (error) {
      responseDiv.className = "mt-3 alert alert-danger py-2 small";
      responseDiv.textContent =
        error.message || "An error occurred while submitting the form.";

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  });
})();
