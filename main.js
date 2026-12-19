/* Section links: mark the section nearest the middle of the screen as current. */
const nav = document.querySelector(".site-nav");
const navLinks = [...nav.querySelectorAll("a")];
const sections = navLinks.map((link) => document.querySelector(link.getAttribute("href")));

const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const current = link.getAttribute("href") === `#${entry.target.id}`;
        if (current) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  { rootMargin: "-40% 0px -55% 0px" },
);

sections.forEach((section) => section && spyObserver.observe(section));

/* Scroll reveals + lively scroll/pointer micro-interactions.
   Skipped entirely when the visitor prefers reduced motion. */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
  const revealTargets = document.querySelectorAll(
    ".section .title, .about-lead, .contact-note, .split-row, .row.project, .stack-note, .site-footer",
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      /* Items arriving together come in one after another, a beat apart. */
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, i) => {
          entry.target.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 0.08}s`);
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
    },
    { rootMargin: "0px 0px -8% 0px" },
  );

  revealTargets.forEach((el) => {
    el.setAttribute("data-reveal", "");
    revealObserver.observe(el);
  });
  document.documentElement.classList.add("motion");

  /* Top reading progress bar + subtle hero scroll parallax. */
  const heroPhoto = document.querySelector(".hero-photo");
  let scrollTicking = false;

  function updateScrollEffects() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));

    if (heroPhoto && scrollTop < window.innerHeight * 1.2) {
      heroPhoto.style.setProperty("--hero-parallax", `${(scrollTop * 0.16).toFixed(1)}px`);
    }
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true },
  );
  updateScrollEffects();

  /* Cursor-following spotlight inside hovered project rows. */
  document.querySelectorAll(".row.project").forEach((row) => {
    row.addEventListener("pointermove", (event) => {
      const rect = row.getBoundingClientRect();
      row.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      row.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
}

/* Phone menu. */
const menuButton = nav.querySelector(".menu-btn");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenu(false);
    if (resumeOverlay && !resumeOverlay.hidden) closeResume();
  }
});

/* Interactive Resume Dossier */
const resumeOverlay = document.querySelector("#resume-overlay");
const resumeOpenButtons = document.querySelectorAll("[data-resume-open]");
const resumeCloseButton = resumeOverlay?.querySelector("[data-resume-close]");
const lensButtons = resumeOverlay?.querySelectorAll("[data-lens]") ?? [];
const filterableItems = resumeOverlay?.querySelectorAll("[data-tags]") ?? [];
let lastFocusedElement = null;

function openResume(trigger) {
  if (!resumeOverlay) return;
  lastFocusedElement = trigger || document.activeElement;
  resumeOverlay.hidden = false;
  resumeOverlay.setAttribute("data-state", "open");
  document.body.classList.add("resume-open");
  setMenu(false);
  resumeCloseButton?.focus();
}

function closeResume() {
  if (!resumeOverlay) return;
  resumeOverlay.hidden = true;
  resumeOverlay.removeAttribute("data-state");
  document.body.classList.remove("resume-open");
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

resumeOpenButtons.forEach((btn) => {
  btn.addEventListener("click", () => openResume(btn));
});

resumeCloseButton?.addEventListener("click", closeResume);

lensButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const lens = btn.getAttribute("data-lens");
    lensButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
    filterableItems.forEach((item) => {
      if (lens === "all") {
        item.classList.remove("is-dimmed");
        return;
      }
      const tags = (item.getAttribute("data-tags") || "").split(" ");
      item.classList.toggle("is-dimmed", !tags.includes(lens));
    });
  });
});

function flashButtonLabel(button, temporaryText) {
  const original = button.textContent;
  button.textContent = temporaryText;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

resumeOverlay?.querySelector("[data-resume-copy-email]")?.addEventListener("click", (event) => {
  navigator.clipboard?.writeText("aakash.vermaa06@gmail.com");
  flashButtonLabel(event.currentTarget, "Copied!");
});
