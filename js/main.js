// Put the current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

// Fade sections in as they scroll into view
const sections = document.querySelectorAll(".section");
sections.forEach((el) => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
sections.forEach((el) => observer.observe(el));
