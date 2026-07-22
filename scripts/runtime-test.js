/* Zero-dependency runtime test for config.js + script.js.
 * Executes the real renderer and interaction handlers against a minimal DOM
 * shim in Node's vm module.
 *   node scripts/runtime-test.js
 */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const configSrc = fs.readFileSync(path.join(root, "static/js/config.js"), "utf8");
const scriptSrc = fs.readFileSync(path.join(root, "static/js/script.js"), "utf8");

function createDomEnv(opts = {}) {
  const listeners = new Map();
  const storage = new Map();
  if (opts.themeId !== undefined) {
    storage.set("MH_THEME", String(opts.themeId));
  }
  if (opts.themeIndex !== undefined) {
    storage.set("MH_THEME_INDEX", String(opts.themeIndex));
  }

  class ClassList {
    constructor(el) { this.el = el; this.set = new Set(); }
    add(...cls) { cls.forEach(c => this.set.add(c)); }
    remove(...cls) { cls.forEach(c => this.set.delete(c)); }
    toggle(c, force) {
      if (force === true) { this.set.add(c); return true; }
      if (force === false) { this.set.delete(c); return false; }
      if (this.set.has(c)) { this.set.delete(c); return false; }
      this.set.add(c); return true;
    }
    contains(c) { return this.set.has(c); }
  }

  class StyleMap {
    constructor() { this.vars = {}; }
    setProperty(k, v) { this.vars[k] = String(v); }
    getPropertyValue(k) { return this.vars[k] || ""; }
  }

  class El {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.attrs = {};
      this.children = [];
      this.parentNode = null;
      this.style = new StyleMap();
      this.classList = new ClassList(this);
      this._text = "";
      this.listeners = {};
    }
    setAttribute(k, v) {
      this.attrs[k] = String(v);
      if (k === "class") {
        this.classList.set = new Set(String(v).split(/\s+/).filter(Boolean));
      }
      if (k === "id") this.id = String(v);
    }
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; }
    removeAttribute(k) { delete this.attrs[k]; }
    get src() { return this.getAttribute("src") || ""; }
    set src(v) { this.setAttribute("src", v); }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx !== -1) {
        this.children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    insertBefore(newNode, refNode) {
      if (!refNode) return this.appendChild(newNode);
      const idx = this.children.indexOf(refNode);
      if (idx === -1) return this.appendChild(newNode);
      newNode.parentNode = this;
      this.children.splice(idx, 0, newNode);
      return newNode;
    }
    set textContent(val) {
      this.children = [];
      this._text = val == null ? "" : String(val);
    }
    get textContent() {
      if (!this.children.length) return this._text;
      return this.children.map(c => c.textContent).join("");
    }
    addEventListener(ev, fn) {
      (this.listeners[ev] = this.listeners[ev] || []).push(fn);
    }
    dispatchEvent(evObj) {
      (this.listeners[evObj.type] || []).forEach(fn => fn(evObj));
    }
    click() {
      const ev = { type: "click", target: this, preventDefault() {}, stopPropagation() {} };
      this.dispatchEvent(ev);
      let p = this.parentNode;
      while (p) {
        p.dispatchEvent(ev);
        p = p.parentNode;
      }
      doc.dispatchEvent(ev);
    }
    focus() { doc.activeElement = this; }
    closest(sel) {
      let cur = this;
      while (cur) {
        if (matches(cur, sel)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    querySelectorAll(sel) {
      const out = [];
      const visit = (n) => {
        for (const c of n.children) {
          if (c.tagName !== "#TEXT") {
            if (matches(c, sel)) out.push(c);
            visit(c);
          }
        }
      };
      visit(this);
      return out;
    }
    getBoundingClientRect() { return { top: 0, bottom: 100 }; }
    getClientRects() { return this.style.display === "none" ? [] : [{}]; }
  }

  function matches(el, sel) {
    return sel.split(",").map(s => s.trim()).some(part => {
      if (part.startsWith(".")) return el.classList.contains(part.slice(1));
      if (part.startsWith("#")) return el.id === part.slice(1);
      if (part === 'meta[name="theme-color"]') return el.tagName === "META" && el.getAttribute("name") === "theme-color";
      if (part === "button") return el.tagName === "BUTTON";
      if (part === "[href]") return el.getAttribute("href") !== null;
      return el.tagName === part.toUpperCase();
    });
  }

  const body = new El("body");
  const html = new El("html");
  html.appendChild(body);

  function mk(tag, attrs = {}) {
    const e = new El(tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    return e;
  }

  const head = mk("head");
  const themeMeta = mk("meta", { name: "theme-color", content: "#1c1c1e" });
  head.appendChild(themeMeta);
  html.appendChild(head);

  const loading = mk("div", { class: "mh-loading" });
  loading.appendChild(mk("span", { id: "loading-brand" }));
  body.appendChild(loading);

  const nav = mk("nav", { class: "mh-nav" });
  nav.appendChild(mk("span", { id: "nav-brand" }));
  nav.appendChild(mk("ul", { class: "nav-links", id: "nav-links" }));
  nav.appendChild(mk("button", { class: "nav-burger", type: "button" }));
  body.appendChild(nav);

  const layout = mk("main", { class: "mh-layout" });
  const sidebar = mk("aside", { class: "mh-sidebar" });
  ["sidebar-avatar", "sidebar-bio", "sidebar-tags"].forEach(id => sidebar.appendChild(mk("div", { id })));
  const statusCard = mk("dl", { class: "mh-sidebar-section mh-status", id: "status-card" });
  const uptimeRow = mk("div", { id: "status-uptime-row" });
  uptimeRow.appendChild(mk("dt", { id: "status-uptime-label" }));
  uptimeRow.appendChild(mk("dd", { id: "run-time" }));
  statusCard.appendChild(uptimeRow);
  const pvRow = mk("div", { id: "status-pv-row" });
  pvRow.appendChild(mk("dt", { id: "status-site-pv-label" }));
  pvRow.appendChild(mk("span", { id: "mh_site_pv" }));
  statusCard.appendChild(pvRow);
  const uvRow = mk("div", { id: "status-uv-row" });
  uvRow.appendChild(mk("dt", { id: "status-site-uv-label" }));
  uvRow.appendChild(mk("span", { id: "mh_site_uv" }));
  statusCard.appendChild(uvRow);
  const heatRow = mk("div", { id: "status-heat-row" });
  heatRow.appendChild(mk("dt", { id: "status-page-pv-label" }));
  heatRow.appendChild(mk("span", { id: "mh_page_pv" }));
  statusCard.appendChild(heatRow);
  sidebar.appendChild(statusCard);

  const timelineCard = mk("div", { class: "mh-sidebar-section mh-timeline", id: "timeline-card" });
  timelineCard.appendChild(mk("ul", { id: "sidebar-timeline" }));
  sidebar.appendChild(timelineCard);
  layout.appendChild(sidebar);

  const content = mk("div", { class: "mh-content" });
  ["hero-avatar", "hero-greeting", "hero-motto", "hero-motto-alt", "hero-actions",
   "site-section-title", "site-grid", "project-section-title", "project-grid"
  ].forEach(id => content.appendChild(mk("div", { id })));
  const snakeBox = mk("div", { class: "snake", id: "snake-box" });
  snakeBox.appendChild(mk("img", { id: "snake-img" }));
  content.appendChild(snakeBox);
  const skillsSection = mk("section", { class: "mh-sections", id: "skills-section" });
  skillsSection.appendChild(mk("h2", { id: "skills-section-title" }));
  skillsSection.appendChild(mk("div", { id: "skills" }));
  content.appendChild(skillsSection);
  layout.appendChild(content);
  body.appendChild(layout);

  ["footer-year", "footer-link", "footer-signature", "footer-rights"].forEach(id => body.appendChild(mk("div", { id })));

  const modal = mk("div", { class: "mh-modal", "aria-hidden": "true" });
  const modalMain = mk("div", { class: "modal-main" });
  modalMain.appendChild(mk("button", { class: "modal-close", type: "button" }));
  const modalStack = mk("div", { class: "modal-stack" });
  modalStack.appendChild(mk("div", { class: "modal-hint", id: "reward-hint" }));
  const rewardStack = mk("div", { id: "reward-stack" });
  rewardStack.appendChild(mk("button", { class: "modal-arrow modal-arrow-left", type: "button" }));
  rewardStack.appendChild(mk("button", { class: "modal-arrow modal-arrow-right", type: "button" }));
  modalStack.appendChild(rewardStack);
  modalMain.appendChild(modalStack);
  modalMain.appendChild(mk("img", { class: "modal-img", src: "data:," }));
  modal.appendChild(modalMain);
  body.appendChild(modal);

  const doc = {
    documentElement: html,
    head,
    body,
    baseURI: "https://masterhu.com.cn/",
    hidden: Boolean(opts.hidden),
    activeElement: body,
    createElement: (tag) => new El(tag),
    createElementNS: (_, tag) => new El(tag),
    createTextNode: (t) => { const n = new El("#TEXT"); n._text = String(t); return n; },
    getElementById: (id) => html.querySelector("#" + id),
    querySelector: (sel) => html.querySelector(sel),
    querySelectorAll: (sel) => html.querySelectorAll(sel),
    addEventListener: (ev, fn) => {
      (listeners.get(ev) || listeners.set(ev, []).get(ev)).push(fn);
    },
    dispatchEvent: (evObj) => {
      (listeners.get(evObj.type) || []).forEach(fn => fn(evObj));
    }
  };

  let intervalCount = 0;
  const timers = [];
  const intervals = [];
  const sandbox = {
    document: doc,
    URL,
    console,
    Date,
    Math,
    Number,
    String,
    Array,
    Object,
    parseInt,
    setTimeout: (fn, ms) => { const id = timers.length + 1; timers.push({ id, fn, ms, cleared: false }); return id; },
    clearTimeout: (id) => { const t = timers.find(x => x.id === id); if (t) t.cleared = true; },
    setInterval: (fn, ms) => { intervalCount += 1; intervals.push({ id: intervalCount, fn, ms, cleared: false }); return intervalCount; },
    clearInterval: (id) => { const t = intervals.find(x => x.id === id); if (t) t.cleared = true; },
    requestAnimationFrame: () => {},
    localStorage: {
      setItem: (k, v) => storage.set(k, String(v)),
      getItem: (k) => storage.has(k) ? storage.get(k) : null
    },
    getComputedStyle: (node) => ({
      getPropertyValue: (prop) => {
        if (prop === "--primary-text-color") {
          return node.classList.contains("theme-fresh") || node.classList.contains("theme-sky") || node.classList.contains("theme-white")
            ? "#000000" : "#ffffff";
        }
        if (prop === "--theme-color") {
          return node.classList.contains("theme-white") ? "#f2f2f7" : "#1c1c1e";
        }
        return "";
      }
    }),
    performance: { now: () => 0 }
  };
  const winListeners = new Map();
  sandbox.window = sandbox;
  sandbox.window.innerHeight = 900;
  sandbox.window.scrollY = 0;
  sandbox.window.addEventListener = (ev, fn) => {
    (winListeners.get(ev) || winListeners.set(ev, []).get(ev)).push(fn);
  };
  sandbox.window.dispatchEvent = (evObj) => {
    (winListeners.get(evObj.type) || []).forEach(fn => fn(evObj));
  };
  sandbox.window.matchMedia = (q) => ({
    matches: q.includes("reduced-motion") ? Boolean(opts.reducedMotion) : true,
    addEventListener: () => {}
  });

  vm.createContext(sandbox);
  vm.runInContext(configSrc, sandbox);
  if (opts.mutateConfig) opts.mutateConfig(sandbox.SITE_CONFIG);
  vm.runInContext(scriptSrc, sandbox);
  doc.dispatchEvent({ type: "DOMContentLoaded" });

  return { doc, html, head, body, layout, storage, themeMeta, timers, intervals, getIntervalCount: () => intervalCount, sandbox };
}

// Test 1: Default render, status labels, reward hint, and enabled extras only
{
  const env = createDomEnv();
  assert.strictEqual(env.doc.getElementById("nav-brand").textContent, "MasterHu's Home");
  assert.strictEqual(env.doc.getElementById("site-grid").children.length, 4);
  assert.strictEqual(env.doc.getElementById("project-grid").children.length, 2);
  assert.strictEqual(env.doc.getElementById("sidebar-tags").children.length, 8);
  assert.strictEqual(env.doc.getElementById("sidebar-timeline").children.length, 6);
  assert.strictEqual(env.doc.getElementById("reward-stack").querySelectorAll(".stack-img").length, 2);
  assert.strictEqual(env.doc.getElementById("reward-hint").textContent, "⟵ 左右滑动切换 ⟶");
  assert.strictEqual(env.doc.getElementById("status-uptime-label").textContent, "⏳ 运行时间");
  assert.ok(env.html.style.getPropertyValue("--bg-image-pc").includes("background.webp"));
  assert.ok(env.html.style.getPropertyValue("--bg-image-wap").includes("background-wap.webp"));
  const extraScripts = env.head.querySelectorAll("script");
  assert.strictEqual(extraScripts.length, 1);
  assert.ok(extraScripts[0].getAttribute("src").includes("tracker.js"));
  console.log("ok  : runtime renderConfig populates containers and injects enabled extras only");
}

// Test 2: Theme switching by id, legacy index migration, meta theme-color, and snake SVG
{
  const env = createDomEnv({ themeId: "theme-clear" });
  assert.ok(env.html.classList.contains("theme-clear"));
  const toggle = env.doc.querySelector(".nav-theme-toggle");
  assert.strictEqual(toggle.textContent, "🖼️ 清晰原图");
  toggle.click();
  assert.ok(env.html.classList.contains("theme-dim"));
  assert.strictEqual(env.storage.get("MH_THEME"), "theme-dim");
  for (let i = 0; i < 4; i++) toggle.click();
  assert.ok(env.html.classList.contains("theme-white"));
  assert.strictEqual(env.storage.get("MH_THEME"), "theme-white");
  assert.strictEqual(env.themeMeta.getAttribute("content"), "#f2f2f7");
  assert.ok(env.doc.getElementById("snake-img").getAttribute("src").includes("snake-Light.svg"));
  console.log("ok  : runtime theme switching syncs id, storage, meta, snake, and label");
}

// Test 3: Modal open/close, mobile stack arrow switching, and Escape behavior
{
  const env = createDomEnv();
  const sponsorBtn = env.doc.querySelector(".js-sponsor-trigger");
  const modal = env.doc.querySelector(".mh-modal");
  const modalImg = env.doc.querySelector(".modal-img");
  sponsorBtn.click();
  assert.ok(modal.classList.contains("active"));
  assert.strictEqual(modal.getAttribute("aria-hidden"), "false");
  assert.strictEqual(modalImg.getAttribute("src"), "./static/img/reward.webp");

  const stackImgs = env.doc.getElementById("reward-stack").querySelectorAll(".stack-img");
  assert.strictEqual(stackImgs[0].style.display, "block");
  assert.strictEqual(stackImgs[1].style.display, "none");
  env.doc.querySelector(".modal-arrow-right").click();
  assert.strictEqual(stackImgs[0].style.display, "none");
  assert.strictEqual(stackImgs[1].style.display, "block");

  env.doc.dispatchEvent({ type: "keydown", key: "Escape" });
  const closeTimers = env.timers.filter(t => !t.cleared && t.ms === 200);
  assert.ok(closeTimers.length >= 1, "closeModal should schedule 200ms cleanup");
  closeTimers[closeTimers.length - 1].fn();
  assert.ok(!modal.classList.contains("active"));
  assert.strictEqual(modal.getAttribute("aria-hidden"), "true");
  assert.strictEqual(modalImg.getAttribute("src"), "./static/img/reward.webp");
  console.log("ok  : runtime modal open, stack switch, and Escape close");
}

// Test 4: Reduced motion, future birthTime, XSS safety, missing optional fields, and enabled:false
{
  const env = createDomEnv({
    reducedMotion: true,
    mutateConfig: (cfg) => {
      cfg.birthTime = "2099/01/01 00:00:00";
      cfg.hero.name = "<img src=x onerror=alert(1)>";
      delete cfg.hero.greeting;
      cfg.sections.site.cards.push({ title: "No desc", url: "https://example.com" });
      cfg.sections.site.cards.push({ title: "Disabled", url: "https://example.com", enabled: false });
    }
  });
  assert.strictEqual(env.doc.getElementById("hero-motto").textContent, "不忘初心，方得始终！");
  assert.strictEqual(env.getIntervalCount(), 1);
  assert.strictEqual(env.doc.getElementById("run-time").textContent, "站点筹备中...");
  const gName = env.doc.querySelector(".greeting-name");
  assert.strictEqual(gName.textContent, "<img src=x onerror=alert(1)>");
  assert.strictEqual(gName.children.length, 0);
  assert.ok(!env.doc.getElementById("hero-greeting").textContent.includes("undefined"));
  const siteGrid = env.doc.getElementById("site-grid");
  assert.strictEqual(siteGrid.children.length, 5);
  assert.ok(!siteGrid.textContent.includes("undefined"));
  assert.ok(!siteGrid.textContent.includes("Disabled"));
  siteGrid.querySelectorAll("img").forEach((img) => {
    assert.notStrictEqual(img.getAttribute("src"), "undefined");
  });
  console.log("ok  : runtime reduced-motion, future birthTime, XSS safety, and enabled filter");
}

// Test 5: Accessibility contract for rendered controls
{
  const env = createDomEnv({ themeId: "theme-dark" });
  const actions = env.doc.getElementById("hero-actions");
  const actionItems = actions.querySelectorAll(".hero-actions-item");
  assert.strictEqual(actionItems.length, 3);
  actionItems.forEach((item) => {
    assert.ok(item.getAttribute("aria-label"), "every hero action needs an aria-label");
    item.querySelectorAll("svg").forEach((svg) => {
      assert.strictEqual(svg.getAttribute("aria-hidden"), "true");
    });
  });
  const toggle = env.doc.querySelector(".nav-theme-toggle");
  assert.ok(toggle.getAttribute("aria-label").includes("星河夜幕"));
  console.log("ok  : runtime decorative icons and labelled controls");
}

// Test 6: Legacy negative themeIndex wrap, background-tab timer guard, and modal trigger focus
{
  const env = createDomEnv({ themeIndex: -10, hidden: true });
  assert.ok(env.html.classList.contains("theme-sky"));
  assert.ok(!env.html.classList.contains("undefined"));
  assert.strictEqual(env.getIntervalCount(), 0);

  env.doc.hidden = false;
  env.doc.dispatchEvent({ type: "visibilitychange" });
  assert.strictEqual(env.getIntervalCount(), 2);

  const sponsorBtn = env.doc.querySelector(".js-sponsor-trigger");
  const closeBtn = env.doc.querySelector(".modal-close");
  sponsorBtn.focus();
  sponsorBtn.click();
  closeBtn.focus();
  sponsorBtn.click();
  closeBtn.click();
  const closeTimers = env.timers.filter(t => !t.cleared && t.ms === 200);
  closeTimers[closeTimers.length - 1].fn();
  assert.strictEqual(env.doc.activeElement, sponsorBtn);
  console.log("ok  : runtime legacy negative index, hidden-tab guard, and modal trigger focus");
}

// Test 7: Layout controls and idempotent window.renderHomepage re-rendering
{
  const env = createDomEnv();
  const cfg = env.sandbox.SITE_CONFIG;
  const typingInterval = env.intervals.find(t => !t.cleared && t.ms === cfg.typingInterval);
  assert.ok(typingInterval, "typing interval should start on load");
  for (let i = 0; i < 6; i++) typingInterval.fn();

  cfg.layout.sidebarPosition = "right";
  cfg.layout.modules.snake = false;
  cfg.layout.modules.skills = false;
  cfg.layout.modules.timeline = false;
  cfg.brand.navBrand = "Updated Brand";
  cfg.mottos = ["动态配置预览"];
  env.doc.getElementById("snake-img").setAttribute("src", "sentinel");
  env.sandbox.window.renderHomepage(cfg);
  env.sandbox.window.renderHomepage(cfg);

  assert.strictEqual(env.layout.getAttribute("data-sidebar"), "right");
  assert.ok(env.doc.getElementById("snake-box").classList.contains("mh-hidden"));
  assert.strictEqual(env.doc.getElementById("snake-img").getAttribute("src"), "sentinel");
  assert.ok(env.doc.getElementById("skills-section").classList.contains("mh-hidden"));
  assert.ok(env.doc.getElementById("timeline-card").classList.contains("mh-hidden"));
  assert.strictEqual(env.doc.getElementById("nav-brand").textContent, "Updated Brand");
  assert.strictEqual(env.doc.getElementById("hero-motto-alt").textContent, "动态配置预览");
  assert.strictEqual(env.doc.getElementById("site-grid").children.length, 4);
  assert.strictEqual(env.doc.getElementById("reward-stack").querySelectorAll(".stack-img").length, 2);
  for (let i = 0; i < 4; i++) typingInterval.fn();
  assert.ok(env.doc.getElementById("hero-motto").textContent.length <= "动态配置预览".length);
  console.log("ok  : runtime layout controls and idempotent re-rendering");
}

console.log("\nALL RUNTIME CHECKS PASSED");
