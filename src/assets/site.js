const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".primary-nav");

if (toggle && nav) {
  function closeMenu() {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      toggle.focus();
    }
  });

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

const progress = document.querySelector("[data-reading-progress]");

if (progress) {
  const update = () => {
    const doc = document.documentElement;
    const total = doc.scrollHeight - doc.clientHeight;

    progress.style.width =
      total > 0 ? `${(doc.scrollTop / total) * 100}%` : "0%";
  };

  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  addEventListener("load", update);
  update();
}

const readingModeButton = document.querySelector("[data-reading-mode]");

function exitReadingMode() {
  document.body.classList.remove("reading-mode");

  if (readingModeButton) {
    readingModeButton.textContent = "Read";
    readingModeButton.setAttribute("aria-pressed", "false");
  }
}

if (readingModeButton) {
  readingModeButton.setAttribute("aria-pressed", "false");

  readingModeButton.addEventListener("click", () => {
    const active = document.body.classList.toggle("reading-mode");

    readingModeButton.textContent = active ? "Exit" : "Read";
    readingModeButton.setAttribute("aria-pressed", String(active));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      exitReadingMode();
    }
  });
}