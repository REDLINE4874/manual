(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  let observers = new Map();

  window.refreshMotionReveals = () => {
    observers.forEach((observer) => observer.disconnect());
    observers = new Map();

    const markForReveal = (element, index) => {
      if (
        element.matches("[data-reveal], [data-reveal-group]")
        || element.querySelector("[data-reveal-group]")
      ) return;

      element.dataset.reveal = "up";
      element.style.setProperty("--i", String(index));
    };

    document.querySelectorAll(
      "section, .view, .view [id$='Container'], .view [class*='grid']:not([data-reveal-group]), .view [class*='col'], .view [class*='block'], .view [class*='hero'], .view [role='list'], .view ul, .view ol",
    ).forEach((container) => {
      Array.from(container.children).forEach(markForReveal);
    });

    document.querySelectorAll(".view article").forEach((article) => {
      const siblings = Array.from(article.parentElement.children);
      markForReveal(article, siblings.indexOf(article));
    });
    document.querySelectorAll(
      ".view button:not(.calculator-select__option)",
    ).forEach((button) => {
      const siblings = Array.from(button.parentElement.children);
      markForReveal(button, siblings.indexOf(button));
    });
    document.querySelectorAll(".admin-view tbody tr").forEach((row) => {
      const siblings = Array.from(row.parentElement.children);
      markForReveal(row, siblings.indexOf(row));
    });
    document.querySelectorAll("theme-toggle").forEach((toggle, index) => {
      markForReveal(toggle, index);
    });

    const revealTargets = Array.from(
      document.querySelectorAll("[data-reveal], [data-reveal-group]"),
    ).filter((element) => {
      const group = element.closest("[data-reveal-group]");
      return !group || group === element;
    });

    if (!revealTargets.length) return;
    document.documentElement.classList.add("motion-ready");
    revealTargets.forEach((element) => element.classList.remove("is-visible"));

    const rootStyle = getComputedStyle(document.documentElement);
    const step = rootStyle.getPropertyValue("--stagger-step").trim();
    const stepValue = Number.parseFloat(step);
    const stepMs = step.endsWith("s") && !step.endsWith("ms")
      ? stepValue * 1000
      : stepValue;

    document.querySelectorAll("[data-reveal]").forEach((element) => {
      const index = Number.parseFloat(getComputedStyle(element).getPropertyValue("--i"));
      if (Number.isFinite(index) && Number.isFinite(stepMs)) {
        element.style.setProperty("--reveal-delay", `${Math.max(0, index * stepMs)}ms`);
      }
    });

    revealTargets.forEach((element) => {
      const root = element.parentElement?.closest("[data-reveal-root]") || null;
      let observer = observers.get(root);

      if (!observer) {
        observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle("is-visible", entry.isIntersecting);
          });
        }, { root, threshold: 0.12 });
        observers.set(root, observer);
      }

      observer.observe(element);
    });
  };

  window.refreshMotionReveals();
})();
