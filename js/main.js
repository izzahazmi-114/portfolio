// Put the current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
root.classList.add("js");

/* ---------- Scroll progress, header shadow, back-to-top, phone parallax ---------- */
const progress = document.querySelector(".scroll-progress");
const header = document.querySelector(".site-header");
const floatTop = document.querySelector(".float-top");
const heroPhone = document.querySelector(".phone-wrap");
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  const max = root.scrollHeight - window.innerHeight;
  if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header?.classList.toggle("scrolled", y > 10);
  floatTop?.classList.toggle("show", y > 900);
  if (!reduceMotion && heroPhone && y < 1200 && window.innerWidth > 800) {
    heroPhone.style.transform = `translateY(${y * 0.07}px)`;
  }
  ticking = false;
}
window.addEventListener("scroll", () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();

/* ---------- Highlight the menu link for the section in view ---------- */
const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean)
  .forEach((section) => navObserver.observe(section));

/* ---------- Reveal items one after another as they scroll into view ---------- */
const revealSelectors = [
  ".section-eyebrow", ".section h2", ".about-text", ".profile-photo",
  ".stats > div", ".edu", ".certs li", ".tags-main li", ".skill-grid > .card",
  ".job", ".job-points li", ".job-project", ".featured-main", ".features li",
  ".contact-grid > *",
];
const popSelectors = [".gallery figure", ".tablet-gallery figure"];

function prepare(el, pop) {
  // Stagger siblings that share a parent
  const siblings = [...el.parentElement.children].filter((c) => c.matches(el.tagName));
  const i = Math.max(0, siblings.indexOf(el));
  el.style.setProperty("--d", `${Math.min(i * 90, 540)}ms`);
  el.classList.add("rv");
  if (pop) el.classList.add("pop");
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add("in");
    revealObserver.unobserve(el);
    // Clean up afterwards so hover effects work normally
    const delay = parseInt(el.style.getPropertyValue("--d"), 10) || 0;
    setTimeout(() => {
      el.classList.remove("rv", "in", "pop");
      el.style.removeProperty("--d");
    }, delay + 900);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

if (!reduceMotion) {
  document.querySelectorAll(revealSelectors.join(",")).forEach((el) => prepare(el, false));
  document.querySelectorAll(popSelectors.join(",")).forEach((el) => prepare(el, true));
  document.querySelectorAll(".rv").forEach((el) => revealObserver.observe(el));
}

/* ---------- Draw the gold line under each heading ---------- */
const headingObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("drawn");
    headingObserver.unobserve(entry.target);
  });
}, { threshold: 0.6 });
document.querySelectorAll(".section h2").forEach((h) => {
  if (reduceMotion) h.classList.add("drawn");
  else headingObserver.observe(h);
});

/* ---------- Count the highlight numbers up ---------- */
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.count, 10);
    countObserver.unobserve(el);
    if (reduceMotion || !target) return;
    const start = performance.now();
    const duration = 1100;
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  });
}, { threshold: 0.6 });
document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));

/* ---------- Mobile menu ---------- */
const menuToggle = document.querySelector(".menu-toggle");
const menu = document.getElementById("nav-links");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (menuToggle && menu) {
  menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  // Close after choosing a link, tapping outside, pressing Escape, or widening the screen
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("open") && !e.target.closest(".nav")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  window.matchMedia("(min-width: 801px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });
}

/* ---------- Hero phone: show a different project screenshot every 3 seconds ---------- */
const slides = [...document.querySelectorAll(".phone-slides img")];
if (slides.length > 1) {
  let current = 0;
  setInterval(() => {
    if (document.hidden) return; // don't change slides while the tab is in the background
    slides[current].classList.remove("is-active");
    current = (current + 1) % slides.length;
    slides[current].classList.add("is-active");
  }, 3000);
}

/* ---------- Trailer videos: play (muted, looping) only while on screen ---------- */
const allVideos = [...document.querySelectorAll("video")];

// Only one video plays at a time, so sound never overlaps
allVideos.forEach((v) => v.addEventListener("play", () => {
  allVideos.forEach((other) => { if (other !== v) other.pause(); });
}));

const autoVideos = document.querySelectorAll(".autoplay-video");
if (autoVideos.length && !reduceMotion) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.play().catch(() => {}); // browser may still block it; controls remain
      } else {
        target.pause();
      }
    });
  }, { threshold: 0.6 }); // starts only when most of the video is on screen
  autoVideos.forEach((v) => videoObserver.observe(v));
}
