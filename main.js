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

/* Scroll reveals: headings and content blocks fade up once as they enter the screen.
   Skipped entirely when the visitor prefers reduced motion. */
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealTargets = document.querySelectorAll(
    ".section .title, .about-lead, .contact-note, .split-row, .row.project, .stack-note, .site-footer",
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      /* Items arriving together come in one after another, a beat apart. */
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, i) => {
          entry.target.style.setProperty("--reveal-delay", `${Math.min(i, 4) * 0.07}s`);
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
    },
    { rootMargin: "0px 0px -10% 0px" },
  );

  revealTargets.forEach((el) => {
    el.setAttribute("data-reveal", "");
    revealObserver.observe(el);
  });
  document.documentElement.classList.add("motion");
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
