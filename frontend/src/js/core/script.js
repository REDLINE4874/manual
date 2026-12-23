/* Inicializa las vistas, calculadoras y navegación de la aplicación. */
renderNav();
renderHome();
renderDigitos();
initCalculators();
if (typeof initProfilingModule === "function") { initProfilingModule(); }
showView("home");

const utilityLinks = document.getElementById("utilityLinks");
const utilityNav = document.querySelector(".utility-nav");
document
  .querySelectorAll('.utility-nav__actions .utility-action[data-view="documentos"]')
  .forEach((button) => button.remove());

function updateUtilityNavOverflow() {
  if (!utilityNav) return;
  utilityNav.classList.toggle(
    "utility-nav--scrollable",
    utilityNav.scrollWidth > utilityNav.clientWidth + 1
  );
}

if (utilityNav) {
  if ("ResizeObserver" in window) {
    const navResizeObserver = new ResizeObserver(updateUtilityNavOverflow);
    [utilityNav, ...utilityNav.children].forEach((item) => navResizeObserver.observe(item));
  }
  window.addEventListener("resize", updateUtilityNavOverflow);
  window.addEventListener("load", updateUtilityNavOverflow);
  document.fonts?.ready.then(updateUtilityNavOverflow);
  requestAnimationFrame(updateUtilityNavOverflow);
}

const mobileNavigationMedia = window.matchMedia("(max-width: 999px)");
const mobileNavigationActions = utilityNav?.querySelector(".utility-nav__actions");
const mobileNavigationContainer = document.getElementById("navContainer");
const mobileHomeButton = mobileNavigationContainer?.querySelector('.nav-item[data-view="home"]');
const mobileHomeLabel = mobileHomeButton?.querySelector(".nav-label");
const originalMobileHomeLabel = mobileHomeLabel?.textContent ?? "";
const mobileInternalTabs = document.getElementById("internalTabs");

const mobileMorePanel = document.createElement("section");
mobileMorePanel.className = "mobile-navigation-more";
mobileMorePanel.id = "mobileNavigationMore";
mobileMorePanel.setAttribute("role", "dialog");
mobileMorePanel.setAttribute("aria-modal", "true");
mobileMorePanel.setAttribute("aria-labelledby", "mobileNavigationMoreTitle");
mobileMorePanel.hidden = true;

const mobileMoreTitle = document.createElement("h2");
mobileMoreTitle.id = "mobileNavigationMoreTitle";
mobileMoreTitle.textContent = "Más opciones";

const mobileMoreHeader = document.createElement("div");
mobileMoreHeader.className = "mobile-navigation-more__header";
const mobileMoreClose = document.createElement("button");
mobileMoreClose.className = "mobile-navigation-more__close";
mobileMoreClose.type = "button";
mobileMoreClose.setAttribute("aria-label", "Cerrar opciones de navegación");
mobileMoreClose.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>';
mobileMoreHeader.append(mobileMoreTitle, mobileMoreClose);

const tabletDrawerToggle = document.createElement("button");
tabletDrawerToggle.className = "tablet-navigation-drawer-toggle";
tabletDrawerToggle.type = "button";
tabletDrawerToggle.setAttribute("aria-label", "Abrir menú de navegación");
tabletDrawerToggle.setAttribute("aria-controls", mobileMorePanel.id);
tabletDrawerToggle.setAttribute("aria-expanded", "false");
tabletDrawerToggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>';
utilityNav?.append(tabletDrawerToggle);
const tabletDrawerTogglePlaceholder = document.createComment("");
tabletDrawerToggle.before(tabletDrawerTogglePlaceholder);

const mobilePreferencesBar = document.createElement("div");
mobilePreferencesBar.className = "mobile-preferences-bar";
mobilePreferencesBar.id = "mobilePreferencesBar";
mobilePreferencesBar.setAttribute("role", "group");
mobilePreferencesBar.setAttribute("aria-label", "Abrir navegación y preferencias");

const mobileMoreSections = document.createElement("div");
mobileMoreSections.className = "mobile-navigation-more__sections";

function createMobileNavigationSection(sectionClassName, label, contentId) {
  const section = document.createElement("section");
  section.className = sectionClassName;
  section.id = contentId;
  section.setAttribute("aria-label", label);
  section.hidden = true;

  const content = document.createElement("div");
  content.className = "mobile-navigation-more__section-content";
  section.append(content);
  return { section, content };
}

const { section: mobileCardSection, content: mobileCardContent } =
  createMobileNavigationSection(
    "mobile-navigation-more__cards",
    "Tarjetas",
    "mobileMoreCards",
  );
const { section: mobileToolsSection, content: mobileToolsContent } =
  createMobileNavigationSection(
    "mobile-navigation-more__tools",
    "Herramientas",
    "mobileMoreTools",
  );
const mobileToolsItems = document.createElement("div");
mobileToolsItems.className = "mobile-navigation-more__items";
mobileToolsContent.append(mobileToolsItems);

const { section: mobilePagesSection, content: mobilePagesContent } =
  createMobileNavigationSection(
    "mobile-navigation-more__pages",
    "Secciones",
    "mobileMorePages",
  );
const mobilePagesItems = document.createElement("div");
mobilePagesItems.className = "mobile-navigation-more__items";
mobilePagesContent.append(mobilePagesItems);

mobileMoreSections.append(
  mobileCardSection,
  mobileToolsSection,
  mobilePagesSection,
);
const mobileNavigationSections = [
  mobileCardSection,
  mobileToolsSection,
  mobilePagesSection,
];
const tabletDrawerControls = document.createElement("div");
tabletDrawerControls.className = "tablet-navigation-drawer__controls";
tabletDrawerControls.setAttribute("aria-label", "Preferencias y cuenta");
const tabletDrawerControlsTitle = document.createElement("h3");
tabletDrawerControlsTitle.className = "tablet-navigation-drawer__controls-title";
tabletDrawerControlsTitle.textContent = "Preferencias y cuenta";
tabletDrawerControls.append(tabletDrawerControlsTitle);
mobileMorePanel.append(mobileMoreHeader, mobileMoreSections, tabletDrawerControls);

const mobileNavigationCategories = [
  {
    label: "Inicio",
    action: () => showView("home"),
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m3.5 10 8.5-7 8.5 7v9.5a1 1 0 0 1-1 1h-5.2v-6.2H9.7v6.2H4.5a1 1 0 0 1-1-1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"></path></svg>',
  },
  {
    label: "Tarjetas",
    section: mobileCardSection,
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"></rect><path d="M3 9h18M7 15h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>',
  },
  {
    label: "Secciones",
    section: mobilePagesSection,
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6h11M9 12h11M9 18h11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path><circle cx="4.5" cy="6" r="1" fill="currentColor"></circle><circle cx="4.5" cy="12" r="1" fill="currentColor"></circle><circle cx="4.5" cy="18" r="1" fill="currentColor"></circle></svg>',
  },
].map((category) => {
  const button = document.createElement("button");
  button.className = "mobile-navigation-category-toggle";
  button.type = "button";
  if (category.section) {
    button.setAttribute("aria-controls", category.section.id);
    button.setAttribute("aria-expanded", "false");
  }
  button.innerHTML = `${category.icon}<span>${category.label}</span>`;
  category.button = button;
  utilityNav?.append(button);
  return category;
});

let activeMobileCategory = null;

function closeMobileNavigationPanel(restoreFocus = false) {
  const focusTarget = mobileMoreTitle.textContent === "Navegación"
    ? tabletDrawerToggle
    : activeMobileCategory?.button;
  mobileMorePanel.hidden = true;
  mobileMorePanel.classList.remove("mobile-navigation-more--drawer");
  mobileMorePanel.classList.remove("mobile-navigation-more--sheet");
  tabletDrawerToggle.setAttribute("aria-expanded", "false");
  tabletDrawerToggle.setAttribute("aria-label", "Abrir menú de navegación");
  mobileNavigationSections.forEach((section) => {
    section.hidden = true;
  });
  mobileNavigationCategories.forEach((category) => {
    if (category.section) category.button.setAttribute("aria-expanded", "false");
    category.button.classList.remove("is-open");
  });
  activeMobileCategory = null;
  if (restoreFocus) focusTarget?.focus();
}

mobileMoreClose.addEventListener("click", () => closeMobileNavigationPanel(true));
tabletDrawerToggle.addEventListener("click", () => {
  if (!mobileMorePanel.hidden) {
    closeMobileNavigationPanel(true);
    return;
  }

  mobileNavigationSections.forEach((section) => {
    section.hidden = false;
  });
  mobileNavigationCategories.forEach((category) => {
    if (category.section) category.button.setAttribute("aria-expanded", "false");
    category.button.classList.remove("is-open");
  });
  activeMobileCategory = null;
  mobileMoreTitle.textContent = "Navegación";
  mobileMorePanel.classList.remove("mobile-navigation-more--sheet");
  mobileMorePanel.classList.add("mobile-navigation-more--drawer");
  mobileMorePanel.hidden = false;
  tabletDrawerToggle.setAttribute("aria-expanded", "true");
  tabletDrawerToggle.setAttribute("aria-label", "Cerrar menú de navegación");
  mobileMoreClose.focus();
});

mobileNavigationCategories.forEach((category) => {
  category.button.addEventListener("click", () => {
    if (!category.section) {
      if (!mobileMorePanel.hidden) closeMobileNavigationPanel();
      category.action();
      return;
    }

    if (!mobileMorePanel.hidden && activeMobileCategory === category) {
      closeMobileNavigationPanel();
      return;
    }

    mobileNavigationSections.forEach((section) => {
      section.hidden = section !== category.section;
    });
    mobileNavigationCategories.forEach((item) => {
      const isSelected = item === category;
      if (item.section) item.button.setAttribute("aria-expanded", String(isSelected));
      item.button.classList.toggle("is-open", isSelected);
    });
    mobileMorePanel.classList.remove("mobile-navigation-more--drawer");
    mobileMorePanel.classList.add("mobile-navigation-more--sheet");
    tabletDrawerToggle.setAttribute("aria-expanded", "false");
    tabletDrawerToggle.setAttribute("aria-label", "Abrir menú de navegación");
    activeMobileCategory = category;
    mobileMoreTitle.textContent = category.label;
    mobileMorePanel.hidden = false;
    mobileMoreClose.focus();
  });
});

mobileMorePanel.addEventListener("click", (event) => {
  if (
    event.target === mobileMorePanel &&
    mobileMorePanel.classList.contains("mobile-navigation-more--sheet")
  ) {
    closeMobileNavigationPanel();
    return;
  }

  const action = event.target.closest(
    'a[href], .nav-item[data-card], .nav-item[data-view], .internal-tab, .utility-action[data-view], #adminNavButton, #authButton',
  );
  if (action) {
    closeMobileNavigationPanel(true);
  }
});
document.addEventListener("click", (event) => {
  if (
    !mobileMorePanel.hidden &&
    !mobileMorePanel.contains(event.target) &&
    !tabletDrawerToggle.contains(event.target) &&
    !mobileNavigationCategories.some((category) =>
      category.button.contains(event.target),
    )
  ) {
    closeMobileNavigationPanel();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileMorePanel.hidden) {
    closeMobileNavigationPanel(true);
  }
});

utilityNav?.after(mobileMorePanel);
document.body.append(mobilePreferencesBar);

const mobileNavigationItems = [
  { element: mobileNavigationContainer, target: mobileCardContent },
  ...Array.from(mobileNavigationActions?.querySelectorAll(".utility-action") ?? [])
    .map((element) => ({ element, target: mobileToolsItems })),
  { element: mobileHomeButton, target: mobilePagesItems },
  { element: mobileInternalTabs, target: mobilePagesItems },
  { element: utilityNav?.querySelector(".utility-nav__updated"), target: tabletDrawerControls },
  { element: utilityLinks, target: tabletDrawerControls },
  { element: utilityNav?.querySelector(".utility-nav__appearance"), target: tabletDrawerControls },
  { element: document.getElementById("authButton"), target: tabletDrawerControls },
  { element: document.getElementById("adminNavButton"), target: mobilePagesItems },
]
  .filter((item) => item.element)
  .map((item) => ({ ...item, placeholder: null }));

function updateMobileNavigation() {
  if (!utilityNav || !mobileNavigationActions) return;

  const isMobile = mobileNavigationMedia.matches;
  const wasMobile = utilityNav.classList.contains("utility-nav--mobile");
  utilityNav.classList.toggle("utility-nav--mobile", isMobile);
  if (wasMobile !== isMobile && !mobileMorePanel.hidden) {
    closeMobileNavigationPanel();
  }

  if (isMobile) {
    if (tabletDrawerToggle.parentElement !== mobilePreferencesBar) {
      mobilePreferencesBar.append(tabletDrawerToggle);
    }

    if (!mobileNavigationItems[0].placeholder) {
      if (typeof closeSidebar === "function") closeSidebar();
      mobileNavigationItems.forEach((item) => {
        item.placeholder = document.createComment("");
        item.element.before(item.placeholder);
        item.target.append(item.element);
      });
    } else {
      mobileNavigationItems.forEach((item) => {
        if (item.element.parentElement !== item.target) {
          item.target.append(item.element);
        }
      });
    }
    if (mobileHomeLabel) mobileHomeLabel.textContent = "Inicio";
    mobileHomeButton?.setAttribute("aria-label", "Inicio");
    utilityNav.setAttribute("aria-label", "Navegación principal");
  } else {
    closeMobileNavigationPanel();
    tabletDrawerToggle.setAttribute("aria-expanded", "false");
    if (tabletDrawerTogglePlaceholder.isConnected) {
      tabletDrawerTogglePlaceholder.replaceWith(tabletDrawerToggle);
    }
    mobileNavigationItems.forEach((item) => {
      if (item.placeholder?.isConnected) item.placeholder.replaceWith(item.element);
      item.placeholder = null;
    });
    if (mobileHomeLabel) mobileHomeLabel.textContent = originalMobileHomeLabel;
    mobileHomeButton?.removeAttribute("aria-label");
    utilityNav.setAttribute("aria-label", "Herramientas del manual");
  }

  updateUtilityNavOverflow();
}

window.addEventListener("resize", updateMobileNavigation);
updateMobileNavigation();

const utilityLinksTrigger = utilityLinks?.querySelector(".utility-links__trigger");
utilityLinksTrigger?.addEventListener("click", (event) => {
  event.stopPropagation();
  const isOpen = utilityLinks.classList.toggle("is-open");
  utilityLinksTrigger.setAttribute("aria-expanded", String(isOpen));
});
document.addEventListener("click", () => {
  utilityLinks?.classList.remove("is-open");
  utilityLinksTrigger?.setAttribute("aria-expanded", "false");
});

const internalTabs = document.getElementById("internalTabs");
internalTabs?.querySelector('.internal-tab[data-view="documentos"]')?.remove();
let draggedTab = null;

function lockParentScrollOnFrame(frame) {
  const lock = () => document.body.classList.add("iframe-scroll-active");
  const unlock = () => document.body.classList.remove("iframe-scroll-active");
  frame.addEventListener("mouseenter", lock);
  frame.addEventListener("mouseleave", unlock);
  frame.addEventListener("focus", lock);
  frame.addEventListener("blur", unlock);
}

document.querySelectorAll("iframe").forEach(lockParentScrollOnFrame);

internalTabs?.querySelectorAll(".internal-tab").forEach((tab) => {
  tab.addEventListener("click", () => showView(tab.dataset.view));
  tab.addEventListener("dragstart", () => {
    draggedTab = tab;
    tab.classList.add("is-dragging");
  });
  tab.addEventListener("dragend", () => {
    draggedTab = null;
    tab.classList.remove("is-dragging");
    internalTabs.querySelectorAll(".internal-tab").forEach((item) => item.classList.remove("is-over"));
  });
  tab.addEventListener("dragover", (event) => {
    event.preventDefault();
    if (draggedTab && draggedTab !== tab) tab.classList.add("is-over");
  });
  tab.addEventListener("dragleave", () => tab.classList.remove("is-over"));
  tab.addEventListener("drop", (event) => {
    event.preventDefault();
    tab.classList.remove("is-over");
    if (!draggedTab || draggedTab === tab) return;
    const tabs = [...internalTabs.children];
    const draggedIndex = tabs.indexOf(draggedTab);
    const targetIndex = tabs.indexOf(tab);
    internalTabs.insertBefore(draggedTab, draggedIndex < targetIndex ? tab.nextSibling : tab);
  });
});

const FLOATING_WINDOWS = {
  documentos: {
    title: "Formalización",
    url: "https://docs.google.com/spreadsheets/d/1VcjjlgxWYKs2rRVI-MwBDXtqmDICwqb0lYqVTqrTnAk/edit?usp=sharing",
  },
  guia: {
    title: "Script",
    url: "https://docs.google.com/document/d/1Zz8njzGEmzn64qu22OI75u31GSvuI3hcPHY3It_ZqzI/preview",
  },
};

let floatingWindowZ = 121;

function openFloatingWindow(view) {
  const config = FLOATING_WINDOWS[view];
  if (!config) return;

  const existing = document.querySelector(`.floating-window[data-view="${view}"]`);
  if (existing) {
    existing.hidden = false;
    existing.classList.remove("is-minimized");
    existing.style.zIndex = ++floatingWindowZ;
    return;
  }

  const windowElement = document.createElement("section");
  windowElement.className = "floating-window";
  windowElement.dataset.view = view;
  windowElement.setAttribute("aria-label", `Ventana de ${config.title}`);
  windowElement.style.zIndex = ++floatingWindowZ;
  windowElement.innerHTML = `
    <header class="floating-window__bar">
      <span class="floating-window__title">${config.title}</span>
      <button class="floating-window__control" type="button" data-window-action="minimize" title="Minimizar">−</button>
      <button class="floating-window__control" type="button" data-window-action="maximize" title="Maximizar">□</button>
      <button class="floating-window__control" type="button" data-window-action="close" title="Cerrar">×</button>
    </header>
    <div class="floating-window__body">
      <div class="floating-window__toolbar" aria-label="Controles de lectura">
        <span>Zoom</span>
        <button type="button" class="floating-window__zoom" data-zoom-action="decrease" title="Reducir zoom">−</button>
        <output class="floating-window__zoom-value">100%</output>
        <button type="button" class="floating-window__zoom" data-zoom-action="increase" title="Aumentar zoom">+</button>
        <button type="button" class="floating-window__zoom-reset" data-zoom-action="reset">Restablecer</button>
      </div>
      <div class="floating-window__viewport">
        <iframe src="${config.url}" title="${config.title}" loading="lazy"></iframe>
      </div>
      <span class="floating-window__resize" aria-hidden="true"></span>
    </div>`;

  document.body.appendChild(windowElement);
  lockParentScrollOnFrame(windowElement.querySelector("iframe"));
  makeFloatingWindowInteractive(windowElement);
}

function makeFloatingWindowInteractive(windowElement) {
  const bar = windowElement.querySelector(".floating-window__bar");
  const resizeHandle = windowElement.querySelector(".floating-window__resize");
  const viewport = windowElement.querySelector(".floating-window__viewport");
  const frame = viewport.querySelector("iframe");
  const zoomValue = windowElement.querySelector(".floating-window__zoom-value");
  let zoom = 1;
  let dragState = null;
  let resizeState = null;

  const applyZoom = () => {
    frame.style.width = `${100 / zoom}%`;
    frame.style.height = `${100 / zoom}%`;
    frame.style.transform = `scale(${zoom})`;
    zoomValue.value = `${Math.round(zoom * 100)}%`;
    zoomValue.textContent = `${Math.round(zoom * 100)}%`;
  };
  applyZoom();

  windowElement.addEventListener("pointerdown", () => {
    windowElement.style.zIndex = ++floatingWindowZ;
  });

  bar.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    const rect = windowElement.getBoundingClientRect();
    dragState = { offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    bar.setPointerCapture(event.pointerId);
  });
  bar.addEventListener("pointermove", (event) => {
    if (!dragState) return;
    windowElement.style.left = `${Math.max(0, event.clientX - dragState.offsetX)}px`;
    windowElement.style.top = `${Math.max(0, event.clientY - dragState.offsetY)}px`;
  });
  bar.addEventListener("pointerup", () => { dragState = null; });

  resizeHandle.addEventListener("pointerdown", (event) => {
    const rect = windowElement.getBoundingClientRect();
    resizeState = { startX: event.clientX, startY: event.clientY, width: rect.width, height: rect.height };
    resizeHandle.setPointerCapture(event.pointerId);
  });
  resizeHandle.addEventListener("pointermove", (event) => {
    if (!resizeState) return;
    windowElement.style.width = `${Math.max(360, resizeState.width + event.clientX - resizeState.startX)}px`;
    windowElement.style.height = `${Math.max(260, resizeState.height + event.clientY - resizeState.startY)}px`;
  });
  resizeHandle.addEventListener("pointerup", () => { resizeState = null; });

  windowElement.querySelectorAll("[data-window-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.windowAction;
      if (action === "close") windowElement.remove();
      if (action === "minimize") windowElement.classList.toggle("is-minimized");
      if (action === "maximize") {
        const maximized = windowElement.dataset.maximized === "true";
        windowElement.dataset.maximized = String(!maximized);
        windowElement.style.left = maximized ? "7%" : "0";
        windowElement.style.top = maximized ? "9%" : "0";
        windowElement.style.width = maximized ? "min(86vw,1280px)" : "100vw";
        windowElement.style.height = maximized ? "min(82vh,860px)" : "100vh";
      }
    });
  });

  windowElement.querySelectorAll("[data-zoom-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.zoomAction;
      if (action === "increase") zoom = Math.min(1.6, zoom + 0.1);
      if (action === "decrease") zoom = Math.max(0.8, zoom - 0.1);
      if (action === "reset") zoom = 1;
      applyZoom();
    });
  });
}
