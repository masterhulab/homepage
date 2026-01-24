/* =========================================================
 * MasterHu Homepage Script
 * Author: MasterHu
 * Website: https://masterhu.com.cn
 * License: CC BY-NC 4.0
 * ========================================================= */

(function () {
  "use strict";

  /* Storage Utility (LocalStorage Wrapper) */
  const Storage = {
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        console.warn("LocalStorage access denied", e);
      }
    },
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        console.warn("LocalStorage read failed", e);
        return null;
      }
    }
  };

  /* =========================================================================
   * Configuration
   * ========================================================================= */

  // config.js is the content source. Theme data lives there and only there;
  // if it is missing, the theme list is simply empty (the page renders with
  // the :root defaults and content areas stay blank — same as everywhere else).
  let ACTIVE_CFG = (typeof window !== "undefined" && window.SITE_CONFIG) ? window.SITE_CONFIG : null;

  function getEnabledThemes(cfg) {
    if (!cfg || !Array.isArray(cfg.themes)) return [];
    return cfg.themes.filter((t) => t && t.id && t.enabled !== false);
  }

  let THEME_LIST = getEnabledThemes(ACTIVE_CFG);
  let MOTTO_TEXTS = (ACTIVE_CFG && ACTIVE_CFG.mottos && ACTIVE_CFG.mottos.length)
    ? ACTIVE_CFG.mottos.slice()
    : [
        "不忘初心，方得始终！",
        "Stay hungry, stay foolish."
      ];

  let HERO_TYPING_INTERVAL = (ACTIVE_CFG && Number.isFinite(ACTIVE_CFG.typingInterval))
    ? ACTIVE_CFG.typingInterval
    : 200;

  const UPTIME_RENDER_ID = "run-time";

  // Desktop breakpoint — keep in sync with mobile.css (max-width: 800px) and
  // the desktop base layer in style.css (min-width: 801px)
  const DESKTOP_MQ = "(min-width: 801px)";

  function parseBirthTimestamp(cfg) {
    const raw = (cfg && cfg.birthTime) || "2026/01/01 00:00:00";
    const ts = new Date(raw).getTime();
    if (!Number.isFinite(ts)) {
      console.warn("Invalid birthTime:", raw, "— falling back to now.");
      return Date.now();
    }
    return ts;
  }

  // Precompute timestamp to avoid parsing the date repeatedly in the loop
  let BIRTH_TIMESTAMP = parseBirthTimestamp(ACTIVE_CFG);

  /* =========================================================================
   * Render Layer
   * Builds the DOM from SITE_CONFIG with createElement/textContent only —
   * never innerHTML for config strings — so the same renderer can safely
   * consume data from a remote source later.
   * ========================================================================= */

  /** Create an element; attrs is a plain object, text is optional. */
  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const key in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, key)) {
          node.setAttribute(key, attrs[key]);
        }
      }
    }
    if (text !== undefined && text !== null) {
      node.textContent = text;
    }
    return node;
  }

  /** Decorative SVG <use> reference into the icon sprite; the visible text or
   *  the parent's aria-label carries the meaning, so the icon stays silent. */
  function iconSvg(iconId) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "./static/svg/icons.svg#" + iconId);
    svg.appendChild(use);
    return svg;
  }

  /** Apply target/rel for external links; the renderer owns the rel attribute. */
  function linkAttrs(item) {
    const attrs = { href: item.url };
    if (item.external) {
      attrs.target = "_blank";
      attrs.rel = "noopener noreferrer";
    }
    return attrs;
  }

  /** Multi-line description: lines joined with <br>, built from text nodes. */
  function descParagraph(lines) {
    const p = el("p");
    if (lines === undefined || lines === null || lines === "") return p;
    (Array.isArray(lines) ? lines : [String(lines)]).forEach((line, i) => {
      if (i > 0) p.appendChild(document.createElement("br"));
      p.appendChild(document.createTextNode(line));
    });
    return p;
  }

  function renderBrand(cfg) {
    const brand = cfg.brand || {};
    const navBrand = document.getElementById("nav-brand");
    if (navBrand) navBrand.textContent = brand.navBrand || "";
    const loading = document.getElementById("loading-brand");
    if (loading) loading.textContent = brand.loading || "";

    const signature = document.getElementById("footer-signature");
    if (signature) signature.textContent = brand.signature || "";
    const link = document.getElementById("footer-link");
    if (link) {
      link.setAttribute("href", brand.siteUrl || "#");
      if (cfg.hero && cfg.hero.name) link.setAttribute("aria-label", cfg.hero.name);
    }
    const rights = document.getElementById("footer-rights");
    if (rights) rights.textContent = brand.footer || "";
  }

  function isEnabled(item) {
    return item && item.enabled !== false;
  }

  function resolveAssetUrl(src) {
    try {
      return new URL(src, document.baseURI).href;
    } catch (e) {
      return src;
    }
  }

  function applyBackground(cfg) {
    const bg = (cfg && cfg.background) || {};
    const root = document.documentElement;
    if (bg.pc) {
      root.style.setProperty("--bg-image-pc", 'url("' + resolveAssetUrl(bg.pc) + '")');
    }
    if (bg.mobile) {
      root.style.setProperty("--bg-image-wap", 'url("' + resolveAssetUrl(bg.mobile) + '")');
    }
  }

  function applyLayout(cfg) {
    const layout = (cfg && cfg.layout) || {};
    const rootLayout = document.querySelector(".mh-layout");
    if (rootLayout) {
      const pos = layout.sidebarPosition;
      if (pos === "right" || pos === "hidden") {
        rootLayout.setAttribute("data-sidebar", pos);
      } else {
        rootLayout.setAttribute("data-sidebar", "left");
      }
    }

    const mods = layout.modules || {};
    const setHidden = (elNode, show) => {
      if (elNode) elNode.classList.toggle("mh-hidden", show === false);
    };
    setHidden(document.querySelector(".mh-sidebar"), mods.sidebar);
    setHidden(document.getElementById("timeline-card"), mods.timeline);
    setHidden(document.getElementById("snake-box"), mods.snake);
    setHidden(document.getElementById("skills-section"), mods.skills);

    const showUptime = mods.uptime !== false;
    const showAnalytics = mods.analytics !== false;
    setHidden(document.getElementById("status-uptime-row"), showUptime);
    ["status-pv-row", "status-uv-row", "status-heat-row"].forEach((id) => {
      setHidden(document.getElementById(id), showAnalytics);
    });
    setHidden(document.getElementById("status-card"), showUptime || showAnalytics);
  }

  function renderNav(cfg) {
    const list = document.getElementById("nav-links");
    if (!list) return;
    list.textContent = "";
    const links = (cfg.nav && cfg.nav.links) || [];

    links.forEach((item) => {
      if (!isEnabled(item) || !item.url || !item.text) return;
      const a = el("a", linkAttrs(item), (item.icon ? item.icon + " " : "") + item.text);
      const li = el("li");
      li.appendChild(a);
      list.appendChild(li);
    });

    // Theme toggle rides along as the last nav entry
    const toggleLi = el("li");
    toggleLi.appendChild(el("button", {
      "class": "nav-theme-toggle",
      "type": "button",
      "aria-label": "切换主题"
    }));
    list.appendChild(toggleLi);
  }

  function renderStatus(cfg) {
    const status = cfg.status || {};
    const map = [
      ["status-uptime-label", status.uptimeLabel],
      ["status-site-pv-label", status.sitePvLabel],
      ["status-site-uv-label", status.siteUvLabel],
      ["status-page-pv-label", status.pagePvLabel]
    ];
    map.forEach(([id, label]) => {
      if (!label) return;
      const node = document.getElementById(id);
      if (node) node.textContent = label;
    });
    if (status.loadingText) {
      document.querySelectorAll(".mh-inline-loading").forEach((elNode) => {
        elNode.textContent = status.loadingText;
      });
    }
  }

  function renderSidebar(cfg) {
    const avatar = document.getElementById("sidebar-avatar");
    if (avatar && cfg.avatar) {
      avatar.style.backgroundImage = 'url("' + cfg.avatar + '")';
      avatar.setAttribute("role", "img");
      if (cfg.avatarAlt) avatar.setAttribute("aria-label", cfg.avatarAlt);
    }

    const bio = document.getElementById("sidebar-bio");
    if (bio) {
      bio.textContent = "";
      ((cfg.sidebar && cfg.sidebar.bio) || []).forEach((item) => {
        if (!isEnabled(item) || !item.text) return;
        const row = el("div", { "class": "mh-bio-item" });
        if (item.label) row.setAttribute("title", item.label);
        if (item.icon) {
          row.appendChild(iconSvg(item.icon));
          row.appendChild(document.createTextNode(item.text));
        } else {
          row.appendChild(el("span", null, item.text));
        }
        bio.appendChild(row);
      });
    }

    const tags = document.getElementById("sidebar-tags");
    if (tags) {
      tags.textContent = "";
      ((cfg.sidebar && cfg.sidebar.tags) || []).forEach((tag) => {
        tags.appendChild(el("div", { "class": "mh-tags-item" }, tag));
      });
    }

    const timeline = document.getElementById("sidebar-timeline");
    if (timeline) {
      timeline.textContent = "";
      ((cfg.sidebar && cfg.sidebar.timeline) || []).forEach((item) => {
        if (!isEnabled(item)) return;
        const li = el("li", {
          "class": "mh-timeline-item" + (item.more ? " mh-timeline-item--more" : "")
        });
        li.appendChild(el("div", { "class": "mh-timeline-dot" }));
        li.appendChild(el("div", { "class": "mh-timeline-text" }, item.text || "..."));
        // The "more" marker is a single ellipsis, not an entry with a date
        if (!item.more) {
          li.appendChild(el("div", { "class": "mh-timeline-date" }, item.date || "..."));
        }
        timeline.appendChild(li);
      });
    }
  }

  function renderHero(cfg) {
    const hero = cfg.hero || {};

    const avatarBox = document.getElementById("hero-avatar");
    if (avatarBox) {
      avatarBox.textContent = "";
      if (cfg.avatar) {
        avatarBox.appendChild(el("img", {
          src: cfg.avatar,
          alt: cfg.avatarAlt || "Avatar",
          width: "120",
          height: "120",
          loading: "eager",
          fetchpriority: "high",
          decoding: "async"
        }));
      }
    }

    const greeting = document.getElementById("hero-greeting");
    if (greeting) {
      greeting.textContent = "";
      if (hero.greeting) {
        greeting.appendChild(document.createTextNode(hero.greeting + " "));
      }
      if (hero.name) {
        greeting.appendChild(el("span", { "class": "gradient-text greeting-name" }, hero.name));
      }
    }

    const actions = document.getElementById("hero-actions");
    if (actions) {
      actions.textContent = "";
      (hero.social || []).forEach((item) => {
        if (!isEnabled(item) || !item.icon) return;
        if (item.sponsor) {
          const btn = el("button", {
            "class": "hero-actions-item js-sponsor-trigger",
            "type": "button",
            "aria-label": item.label || item.tip || "Sponsor"
          });
          if (item.image) btn.setAttribute("data-image", item.image);
          btn.appendChild(iconSvg(item.icon));
          if (item.tip) btn.appendChild(el("span", { "class": "hero-actions-item-tip" }, item.tip));
          actions.appendChild(btn);
        } else if (item.url) {
          const a = el("a", Object.assign({ "class": "hero-actions-item" }, linkAttrs(item)));
          a.setAttribute("aria-label", item.label || item.tip || item.url);
          a.appendChild(iconSvg(item.icon));
          if (item.tip) a.appendChild(el("span", { "class": "hero-actions-item-tip" }, item.tip));
          actions.appendChild(a);
        }
      });
    }
  }

  function renderCardGrid(gridEl, cards, cardClass) {
    gridEl.textContent = "";
    const kind = cardClass === "mh-site-card" ? "site" : "project";
    cards.forEach((card) => {
      if (!isEnabled(card) || !card.url || !card.title) return;
      const a = el("a", Object.assign({ "class": cardClass }, linkAttrs(card)));
      const content = el("div", { "class": "mh-" + kind + "-content" });
      content.appendChild(el("h3", null, card.title));
      content.appendChild(descParagraph(card.desc));
      a.appendChild(content);
      if (card.icon) {
        const iconBox = el("div", { "class": "mh-" + kind + "-icon" });
        iconBox.appendChild(el("img", {
          src: card.icon,
          alt: card.iconAlt || card.title,
          width: "39",
          height: "39",
          loading: "lazy",
          decoding: "async"
        }));
        a.appendChild(iconBox);
      }
      gridEl.appendChild(a);
    });
  }

  function renderSections(cfg) {
    const sections = cfg.sections || {};

    const siteTitle = document.getElementById("site-section-title");
    if (siteTitle) siteTitle.textContent = (sections.site && sections.site.title) || "";
    const siteGrid = document.getElementById("site-grid");
    if (siteGrid) renderCardGrid(siteGrid, (sections.site && sections.site.cards) || [], "mh-site-card");

    const projectTitle = document.getElementById("project-section-title");
    if (projectTitle) projectTitle.textContent = (sections.project && sections.project.title) || "";
    const projectGrid = document.getElementById("project-grid");
    if (projectGrid) renderCardGrid(projectGrid, (sections.project && sections.project.cards) || [], "mh-project-card");
  }

  function renderSkills(cfg) {
    const box = document.getElementById("skills");
    if (!box) return;
    box.textContent = "";
    if (!cfg.skills) return;
    const skillsTitle = document.getElementById("skills-section-title");
    if (skillsTitle) skillsTitle.textContent = cfg.skills.title || "";
    const variants = [
      { data: cfg.skills.pc, id: "skill-pc" },
      { data: cfg.skills.mobile, id: "skill-mobile" }
    ];
    variants.forEach((entry) => {
      if (!entry.data || !entry.data.src) return;
      box.appendChild(el("img", {
        id: entry.id,
        src: entry.data.src,
        alt: entry.data.alt || "Skills",
        width: String(entry.data.width || 0),
        height: String(entry.data.height || 0),
        loading: "lazy",
        decoding: "async"
      }));
    });
  }

  function renderReward(cfg) {
    const hint = document.getElementById("reward-hint");
    if (hint && cfg.reward && cfg.reward.hint) {
      hint.textContent = cfg.reward.hint;
    }
    const stack = document.getElementById("reward-stack");
    if (!stack) return;
    Array.from(stack.querySelectorAll(".stack-img")).forEach((node) => {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
    const rightArrow = stack.querySelector(".modal-arrow-right");
    ((cfg.reward && cfg.reward.images) || []).forEach((img) => {
      if (!isEnabled(img) || !img.src) return;
      const node = el("img", {
        "class": "stack-img",
        src: img.src,
        alt: img.alt || "Reward QR Code",
        loading: "lazy",
        decoding: "async"
      });
      // Keep the arrows as first/last children of the stack
      stack.insertBefore(node, rightArrow || null);
    });
  }

  /** Fill every content container from the config object (idempotent). */
  function renderConfig(cfg) {
    if (!cfg) return;
    ACTIVE_CFG = cfg;
    THEME_LIST = getEnabledThemes(cfg);
    if (Array.isArray(cfg.mottos) && cfg.mottos.length) {
      MOTTO_TEXTS = cfg.mottos.slice();
      const mottoAlt = document.getElementById("hero-motto-alt");
      if (mottoAlt) mottoAlt.textContent = MOTTO_TEXTS[0] || "";
    }
    if (Number.isFinite(cfg.typingInterval)) {
      HERO_TYPING_INTERVAL = cfg.typingInterval;
    }
    BIRTH_TIMESTAMP = parseBirthTimestamp(cfg);

    applyBackground(cfg);
    applyLayout(cfg);
    renderBrand(cfg);
    renderNav(cfg);
    renderStatus(cfg);
    renderSidebar(cfg);
    renderHero(cfg);
    renderSections(cfg);
    renderSkills(cfg);
    renderReward(cfg);

    if (UI.html) {
      UI.themeButton = document.querySelector(".nav-theme-toggle");
      applyTheme(currentThemeIndex);
      syncModalStack();
      updateFooterYear();
      initCardAnimationObserver();
    }
  }

  /* =========================================================================
   * Core Logic Section
   * ========================================================================= */

  /* UI Cache */
  let UI = {};

  /**
   * Caches DOM elements to avoid repeated queries.
   * Must run after renderConfig so dynamically built nodes are included.
   */
  function cacheUI() {
    UI = {
      html: document.documentElement,
      loading: document.querySelector(".mh-loading"),

      navBurger: document.querySelector(".nav-burger"),
      navLinks: document.querySelector(".nav-links"),
      themeButton: document.querySelector(".nav-theme-toggle"),

      modal: document.querySelector(".mh-modal"),
      modalMain: document.querySelector(".modal-main"),
      modalImage: document.querySelector(".modal-img"),
      modalStack: document.querySelector(".modal-stack"),
      // Stack logic
      modalStackItems: null,
      modalStackShow: null,
      modalStackIndex: 0,

      heroMotto: document.getElementById("hero-motto"),
      snakeImage: document.getElementById("snake-img"),
      uptimeElement: document.getElementById(UPTIME_RENDER_ID)
    };
  }

  /* Uptime Counter */
  // First paint rolls the day counter up from zero; afterwards it ticks normally.
  let uptimeAnimated = false;
  let uptimeRolling = false;

  const visibilityHandlers = [];
  let visibilityBound = false;

  function onVisibility(fn) {
    visibilityHandlers.push(fn);
    if (!visibilityBound) {
      visibilityBound = true;
      document.addEventListener("visibilitychange", () => {
        visibilityHandlers.forEach((cb) => cb(document.hidden));
      });
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function renderUptime(days, hours, minutes, seconds) {
    const node = UI.uptimeElement;
    if (!node) return;

    if (days < 0) {
      node.textContent = (ACTIVE_CFG && ACTIVE_CFG.birthPendingText) || "站点筹备中...";
      return;
    }

    const years = Math.floor(days / 365);
    const remainingDays = days % 365;

    const pad = (n) => String(n).padStart(2, "0");
    const yearDayPart = years > 0
      ? `${years}年${remainingDays}天`
      : `${days}天`;

    const timePart = `${pad(hours)} : ${pad(minutes)} : ${pad(seconds)}`;

    node.textContent = "";
    node.appendChild(document.createTextNode(yearDayPart));
    node.appendChild(document.createElement("br"));
    node.appendChild(document.createTextNode(timePart));
  }

  function updateSiteUptime() {
    // A rolling first paint owns the element until it finishes
    if (uptimeRolling) return;

    const diff = Date.now() - BIRTH_TIMESTAMP;
    if (diff < 0) {
      renderUptime(-1, 0, 0, 0);
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000) % 24;
    const minutes = Math.floor(diff / 60000) % 60;
    const seconds = Math.floor(diff / 1000) % 60;

    // Roll the day figure up once, easeOutCubic, ~1s; skip under reduced motion
    if (!uptimeAnimated && days > 0 && !prefersReducedMotion()) {
      uptimeAnimated = true;
      uptimeRolling = true;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min((now - t0) / 900, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        renderUptime(Math.round(days * eased), hours, minutes, seconds);
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          uptimeRolling = false;
        }
      };
      requestAnimationFrame(step);
      return;
    }
    uptimeAnimated = true;

    renderUptime(days, hours, minutes, seconds);
  }

  /**
   * Determines if a color is visually dark to adjust contrast.
   * @param {string} color - Hex or RGB color string
   * @returns {boolean} True if dark, false otherwise
   */
  function isDarkColor(color) {
    if (!color) return false;

    let r, g, b;
    if (color.startsWith("#")) {
      let hex = color.slice(1);
      if (hex.length === 3) hex = hex.split("").map(x => x + x).join("");
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      const rgb = color.match(/\d+/g);
      if (!rgb) return false;
      [r, g, b] = rgb.map(Number);
    }

    return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 128;
  }

  let currentThemeIndex = 0;

  /**
   * Apply theme by index into THEME_LIST
   * @param {number} index - Theme index
   * @returns {number} The safe index applied
   */
  function applyTheme(index) {
    const total = THEME_LIST.length;
    // No themes configured: leave the :root defaults and do nothing
    if (!total) return 0;
    const safeIndex = ((index % total) + total) % total;
    currentThemeIndex = safeIndex;
    const activeTheme = THEME_LIST[safeIndex];

    const html = UI.html || document.documentElement;
    const allIds = (ACTIVE_CFG && Array.isArray(ACTIVE_CFG.themes))
      ? ACTIVE_CFG.themes.map((t) => t && t.id).filter(Boolean)
      : THEME_LIST.map((t) => t.id);
    allIds.forEach((cls) => html.classList.remove(cls));
    html.classList.add(activeTheme.id);

    Storage.set("MH_THEME", activeTheme.id);

    if (UI.themeButton) {
      const name = activeTheme.name || activeTheme.id;
      const icon = activeTheme.icon || "🎨";
      UI.themeButton.textContent = icon + " " + name;
      UI.themeButton.setAttribute("aria-label", "切换主题（当前：" + name + "）");
      UI.themeButton.setAttribute("title", "点击切换主题");
    }

    // One style read covers both the snake variant and the address-bar color
    const rootStyle = getComputedStyle(html);

    const snakeEnabled = !(ACTIVE_CFG && ACTIVE_CFG.layout && ACTIVE_CFG.layout.modules
      && ACTIVE_CFG.layout.modules.snake === false);
    if (UI.snakeImage && snakeEnabled) {
      const textColor = rootStyle.getPropertyValue("--primary-text-color").trim();
      // White text implies a dark background, which needs the dark snake variant
      const suffix = isDarkColor(textColor) ? "Light" : "Dark";
      const snake = ACTIVE_CFG && ACTIVE_CFG.snake;
      if (snake && snake.light && snake.dark) {
        UI.snakeImage.src = suffix === "Dark" ? snake.dark : snake.light;
      } else {
        UI.snakeImage.src = `./static/svg/snake-${suffix}.svg`;
      }
    }

    // Keep the mobile address bar in sync with the active theme
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      // Read from CSS so a new theme only needs a variable, not a JS entry
      const themed = rootStyle.getPropertyValue("--theme-color").trim();
      themeColorMeta.setAttribute("content", themed || "#1c1c1e");
    }

    return safeIndex;
  }

  /* Modal Logic */
  /* Track the element that triggered the modal for focus restoration */
  let modalTriggerElement = null;
  let modalAnimTimer = null;
  let modalFocusTimer = null;
  let modalCloseTimer = null;

  function clearModalTimers() {
    clearTimeout(modalAnimTimer);
    clearTimeout(modalFocusTimer);
    clearTimeout(modalCloseTimer);
  }

  function openModal(imgUrl) {
    if (!UI.modal) return;

    clearModalTimers();
    if (!UI.modal.classList.contains("active")) {
      modalTriggerElement = document.activeElement;
    }

    // Update main image
    if (UI.modalImage && imgUrl) {
      UI.modalImage.src = imgUrl;
    }

    // Reset stack if exists
    if (UI.modalStackShow) {
      UI.modalStackIndex = 0;
      UI.modalStackShow(0);
    }

    UI.modal.classList.add("active");
    UI.modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    // Animation delay
    modalAnimTimer = setTimeout(() => {
      if (UI.modalMain) UI.modalMain.classList.add("active");
    }, 100);

    // Focus trap: focus the close button
    const closeBtn = UI.modal.querySelector(".modal-close");
    if (closeBtn) {
      modalFocusTimer = setTimeout(() => closeBtn.focus(), 150);
    }
  }

  function closeModal() {
    if (!UI.modal || !UI.modal.classList.contains("active")) return;

    clearModalTimers();
    if (UI.modalMain) UI.modalMain.classList.remove("active");

    // Let .modal-main scale down first, then fade the overlay. The image src is
    // left in place: clearing it here would show a broken-image icon during
    // the overlay's own 0.4s fade-out, and the reward image is cached anyway.
    modalCloseTimer = setTimeout(() => {
      UI.modal.classList.remove("active");
      UI.modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");

      // Restore focus to the trigger element
      if (modalTriggerElement && typeof modalTriggerElement.focus === "function") {
        modalTriggerElement.focus();
        modalTriggerElement = null;
      }
    }, 200);
  }

  function syncModalStack() {
    if (!UI.modalStack) return;
    const items = Array.from(UI.modalStack.querySelectorAll(".stack-img"));
    const arrowLeft = UI.modalStack.querySelector(".modal-arrow-left");
    const arrowRight = UI.modalStack.querySelector(".modal-arrow-right");
    const hint = UI.modalStack.querySelector(".modal-hint");

    if (items.length <= 1) {
      if (arrowLeft) arrowLeft.style.display = "none";
      if (arrowRight) arrowRight.style.display = "none";
      if (hint) hint.style.display = "none";
    } else {
      if (arrowLeft) arrowLeft.style.display = "";
      if (arrowRight) arrowRight.style.display = "";
      if (hint) hint.style.display = "";
    }

    UI.modalStackItems = items.length ? items : null;
    UI.modalStackIndex = 0;

    if (items.length) {
      UI.modalStackShow = (i) => {
        items.forEach((img, idx) => {
          img.style.display = idx === i ? "block" : "none";
        });
      };
      UI.modalStackShow(0);
    } else {
      UI.modalStackShow = null;
    }
  }

  /**
   * Initializes modal interactions (clicks, keyboard, swipes).
   */
  function initModal() {
    if (!UI.modal) return;

    // Event Delegation for Sponsors
    document.addEventListener("click", (e) => {
        const trigger = e.target.closest(".js-sponsor-trigger");
        if (trigger) {
            e.preventDefault();
            const imgUrl = trigger.getAttribute("data-image");
            openModal(imgUrl);
        }
    });

    // Close on click outside
    UI.modal.addEventListener("click", (e) => {
      if (e.target === UI.modal) closeModal();
    });

    // Close on button click
    const closeBtn = UI.modal.querySelector(".modal-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    // Close on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && UI.modal.classList.contains("active")) {
        closeModal();
      }
    });

    // Focus Trap + Arrow Key Navigation
    UI.modal.addEventListener("keydown", (e) => {
      if (!UI.modal.classList.contains("active")) return;

      // Arrow keys to switch images in stack
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && UI.modalStackItems) {
        e.preventDefault();
        if (e.key === "ArrowLeft") {
          UI.modalStackIndex = (UI.modalStackIndex - 1 + UI.modalStackItems.length) % UI.modalStackItems.length;
        } else {
          UI.modalStackIndex = (UI.modalStackIndex + 1) % UI.modalStackItems.length;
        }
        UI.modalStackShow(UI.modalStackIndex);
        return;
      }

      // Tab focus trap
      if (e.key !== "Tab") return;

      const focusable = Array.from(UI.modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )).filter((node) => !node.disabled && node.getClientRects().length > 0);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Mobile Stack Swipe Logic
    if (UI.modalStack) {
      syncModalStack();
      const arrowLeft = UI.modalStack.querySelector(".modal-arrow-left");
      const arrowRight = UI.modalStack.querySelector(".modal-arrow-right");

      const goNext = () => {
        if (!UI.modalStackItems || !UI.modalStackShow) return;
        UI.modalStackIndex = (UI.modalStackIndex + 1) % UI.modalStackItems.length;
        UI.modalStackShow(UI.modalStackIndex);
      };

      const goPrev = () => {
        if (!UI.modalStackItems || !UI.modalStackShow) return;
        UI.modalStackIndex = (UI.modalStackIndex - 1 + UI.modalStackItems.length) % UI.modalStackItems.length;
        UI.modalStackShow(UI.modalStackIndex);
      };

      // Touch events
      let startX = 0;
      let touching = false;
      const threshold = 40;

      UI.modalStack.addEventListener("touchstart", (e) => {
        if (!UI.modalStackItems || !e.touches || !e.touches[0]) return;
        touching = true;
        startX = e.touches[0].clientX;
      }, { passive: true });

      UI.modalStack.addEventListener("touchend", (e) => {
        if (!touching || !e.changedTouches || !e.changedTouches[0]) return;
        touching = false;
        const endX = e.changedTouches[0].clientX;
        const diff = endX - startX;

        if (Math.abs(diff) < threshold) return;
        diff < 0 ? goNext() : goPrev();
      }, { passive: true });

      // Arrow clicks
      arrowLeft?.addEventListener("click", (e) => {
        e.stopPropagation();
        goPrev();
      });

      arrowRight?.addEventListener("click", (e) => {
        e.stopPropagation();
        goNext();
      });
    }
  }

  /* Initializers */

  function initTheme() {
    let idx = -1;
    const savedId = Storage.get("MH_THEME");
    if (savedId) {
      idx = THEME_LIST.findIndex((t) => t.id === savedId);
    }
    if (idx < 0) {
      const legacy = parseInt(Storage.get("MH_THEME_INDEX"), 10);
      if (Number.isFinite(legacy) && THEME_LIST.length) {
        idx = ((legacy % THEME_LIST.length) + THEME_LIST.length) % THEME_LIST.length;
      }
    }
    if (idx < 0 && ACTIVE_CFG && ACTIVE_CFG.layout && ACTIVE_CFG.layout.defaultTheme) {
      idx = THEME_LIST.findIndex((t) => t.id === ACTIVE_CFG.layout.defaultTheme);
    }
    if (idx < 0) idx = 0;

    currentThemeIndex = applyTheme(idx);

    document.addEventListener("click", (e) => {
      if (e.target.closest(".nav-theme-toggle")) {
        currentThemeIndex = applyTheme(currentThemeIndex + 1);
      }
    });
  }

  function initMobileNav() {
    if (!UI.navBurger || !UI.navLinks) return;

    const isMobile = !window.matchMedia(DESKTOP_MQ).matches;

    // Mobile: nav is visually hidden on load — hide from screen readers too
    if (isMobile) {
      UI.navLinks.setAttribute("aria-hidden", "true");
    }

    const closeNav = () => {
      UI.navLinks.classList.remove("nav-active");
      UI.navBurger.classList.remove("toggle");
      document.body.classList.remove("nav-open");
      UI.navBurger.setAttribute("aria-expanded", "false");
      UI.navBurger.setAttribute("aria-label", "展开导航菜单");
      UI.navLinks.setAttribute("aria-hidden", "true");
    };

    UI.navBurger.addEventListener("click", () => {
      UI.navLinks.classList.toggle("nav-active");
      UI.navBurger.classList.toggle("toggle");
      document.body.classList.toggle("nav-open");

      const expanded = UI.navBurger.getAttribute("aria-expanded") === "true";
      UI.navBurger.setAttribute("aria-expanded", expanded ? "false" : "true");
      UI.navBurger.setAttribute("aria-label", expanded ? "展开导航菜单" : "收起导航菜单");
      UI.navLinks.setAttribute("aria-hidden", expanded ? "true" : "false");
    });

    // .nav-burger is a native <button>: Enter/Space already fire click

    // Reset nav state when the viewport crosses the 801px breakpoint (see mobile.css)
    const mq = window.matchMedia(DESKTOP_MQ);
    const syncNavForViewport = (e) => {
      if (e.matches) {
        UI.navLinks.classList.remove("nav-active");
        UI.navBurger.classList.remove("toggle");
        document.body.classList.remove("nav-open");
        UI.navBurger.setAttribute("aria-expanded", "false");
        UI.navBurger.setAttribute("aria-label", "展开导航菜单");
        UI.navLinks.removeAttribute("aria-hidden");
      } else if (!UI.navLinks.classList.contains("nav-active")) {
        UI.navLinks.setAttribute("aria-hidden", "true");
      }
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", syncNavForViewport);
    } else if (typeof mq.addListener === "function") {
      mq.addListener(syncNavForViewport);
    }

    UI.navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        closeNav();
      }
    });

    document.addEventListener("click", (e) => {
      if (
        UI.navLinks.classList.contains("nav-active") &&
        !e.target.closest(".nav-burger") &&
        !e.target.closest(".nav-links")
      ) {
        closeNav();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && UI.navLinks.classList.contains("nav-active")) {
        closeNav();
        UI.navBurger.focus();
      }
    });
  }

  /**
   * Initializes the typewriter effect for the hero section motto.
   */
  function initHeroTyping() {
    if (!UI.heroMotto) return;
    if (!MOTTO_TEXTS.length) {
      UI.heroMotto.textContent = "";
      return;
    }

    // The typewriter is aria-hidden, so mirror the motto as static text
    const mottoAlt = document.getElementById("hero-motto-alt");
    if (mottoAlt) mottoAlt.textContent = MOTTO_TEXTS[0];

    if (prefersReducedMotion()) {
      UI.heroMotto.textContent = MOTTO_TEXTS[0];
      return;
    }

    let mottoIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let pauseTicks = 0;

    const tick = () => {
      if (!MOTTO_TEXTS.length) return;
      if (pauseTicks-- > 0) return;

      mottoIndex %= MOTTO_TEXTS.length;
      const text = MOTTO_TEXTS[mottoIndex];
      if (charIndex > text.length) charIndex = text.length;
      if (!deleting) {
        charIndex += 1;
        UI.heroMotto.textContent = text.slice(0, charIndex);
        if (charIndex === text.length) {
          deleting = true;
          pauseTicks = 20;
        }
      } else {
        charIndex -= 1;
        UI.heroMotto.textContent = text.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          mottoIndex = (mottoIndex + 1) % MOTTO_TEXTS.length;
          pauseTicks = 10;
        }
      }
    };

    let timer = document.hidden ? null : setInterval(tick, HERO_TYPING_INTERVAL);
    onVisibility((hidden) => {
      clearInterval(timer);
      timer = hidden ? null : setInterval(tick, HERO_TYPING_INTERVAL);
    });
  }

  /**
   * Updates the footer year dynamically.
   */
  function updateFooterYear() {
    const node = document.getElementById("footer-year");
    if (!node) return;

    const now = new Date().getFullYear();
    const birthYear = new Date(BIRTH_TIMESTAMP).getFullYear();

    node.textContent = now > birthYear
      ? birthYear + " - " + now
      : String(now);
    node.setAttribute("datetime", String(now));
  }

  /**
   * Replaces indefinitely-pending stats placeholders.
   */
  function initStatsFallback() {
    const fallback = (ACTIVE_CFG && ACTIVE_CFG.status && ACTIVE_CFG.status.fallbackText) || "—";
    setTimeout(() => {
      ["mh_site_pv", "mh_site_uv", "mh_page_pv"].forEach((id) => {
        const node = document.getElementById(id);
        if (node && node.querySelector(".mh-inline-loading")) {
          node.textContent = fallback;
        }
      });
    }, 8000);
  }

  let extrasInjected = false;

  function initExtras(cfg) {
    if (extrasInjected || !cfg || !Array.isArray(cfg.extras)) return;
    extrasInjected = true;
    const head = document.head || document.documentElement;
    cfg.extras.forEach((item) => {
      if (!isEnabled(item) || !item.tag || !item.attrs) return;
      const node = document.createElement(item.tag);
      if (item.tag === "script") node.async = true;
      Object.keys(item.attrs).forEach((name) => {
        node.setAttribute(name, item.attrs[name]);
      });
      head.appendChild(node);
    });
  }

  /**
   * Reveal-on-scroll for cards and the skills banner: elements start hidden
   * (CSS) and get .mh-in the first time they enter the viewport. The same
   * observer keeps pausing/resuming the card icon float animation off-screen.
   */
  let cardObserver = null;

  function initCardAnimationObserver() {
    if (cardObserver) {
      cardObserver.disconnect();
      cardObserver = null;
    }
    const cards = document.querySelectorAll(
      ".mh-site-card, .mh-project-card, .mh-skills img"
    );
    if (!cards.length) return;

    if (!("IntersectionObserver" in window)) {
      // No observer support: show everything immediately
      cards.forEach((card) => card.classList.add("mh-in"));
      return;
    }

    // Reveal cards already at or above the fold (e.g. after hash/direct scroll)
    const revealVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      let pending = 0;
      cards.forEach((card) => {
        if (!card.classList.contains("mh-in")) {
          if (card.getBoundingClientRect().top < vh) {
            card.classList.add("mh-in");
          } else {
            pending += 1;
          }
        }
      });
      if (pending === 0) {
        window.removeEventListener("scroll", onScrollReveal);
      }
    };
    let scrollTicking = false;
    const onScrollReveal = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          scrollTicking = false;
          revealVisible();
        });
      }
    };
    window.addEventListener("scroll", onScrollReveal, { passive: true });
    revealVisible();

    cardObserver = new IntersectionObserver((entries) => {
      const viewH = window.innerHeight || document.documentElement.clientHeight;
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < viewH) {
          entry.target.classList.add("mh-in");
        }
        const icon = entry.target.querySelector("img");
        if (icon) {
          icon.style.animationPlayState = entry.isIntersecting ? "running" : "paused";
        } else if (entry.target.classList.contains("mh-in") && cardObserver) {
          cardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    cards.forEach((card) => cardObserver.observe(card));
  }

  /**
   * Nav scroll state: the pill shrinks and its glass darkens once the page
   * scrolls past the top. rAF-throttled so the scroll handler stays cheap.
   */
  function initNavScrollState() {
    const nav = document.querySelector(".mh-nav");
    if (!nav) return;

    let ticking = false;
    const update = () => {
      nav.classList.toggle("mh-scrolled", window.scrollY > 24);
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  // Loading removal logic with safety timeout
  function removeLoading() {
    if (!UI.loading || UI.loading.classList.contains("hide")) return;

    UI.loading.classList.add("hide");
    setTimeout(() => {
      UI.loading.style.display = "none";
    }, 600);
  }

  /* Bootstrap */
  document.addEventListener("DOMContentLoaded", () => {
    // The overlay only guards the first render pass. Waiting for window.load
    // would keep it up until every third-party asset arrives, and those can
    // hang for minutes behind a proxy.
    setTimeout(removeLoading, 400);
    // Last resort in case any bootstrap step below throws
    setTimeout(removeLoading, 5000);

    // Content first: the render layer must fill the containers before
    // cacheUI snapshots them and the interaction layer binds events.
    renderConfig(ACTIVE_CFG);
    cacheUI();
    initTheme();
    initMobileNav();
    initModal();
    initHeroTyping();
    updateFooterYear();
    if (typeof window !== "undefined") {
      window.renderHomepage = renderConfig;
    }

    // Uptime timer: only starts after DOM is ready and the tab is visible
    let uptimeTimer = document.hidden ? null : setInterval(updateSiteUptime, 1000);
    updateSiteUptime();

    onVisibility((hidden) => {
      clearInterval(uptimeTimer);
      if (hidden) {
        uptimeTimer = null;
      } else {
        updateSiteUptime();
        uptimeTimer = setInterval(updateSiteUptime, 1000);
      }
    });

    // Fall back to placeholders if the tracker script is blocked
    initStatsFallback();

    // Inject enabled third-party widgets without blocking first paint
    initExtras(ACTIVE_CFG);

    // Reveal cards on scroll; pause float animations off-screen
    initCardAnimationObserver();

    // Shrink the nav pill once the page scrolls
    initNavScrollState();

  });
})();
