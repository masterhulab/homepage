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

  class El {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.attrs = {};
      this.children = [];
      this.parentNode = null;
      this.style = {};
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
    get src() { return this.getAttribute("src") || ""; }
    set src(v) { this.setAttribute("src", v); }
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; }
    removeAttribute(k) { delete this.attrs[k]; }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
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
      const fns = this.listeners[evObj.type] || [];
      fns.forEach(fn => fn(evObj));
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

  // Build skeleton matching index.html
  const head = mk("head");
  const themeMeta = mk("meta", { name: "theme-color", content: "#667eea" });
  head.appendChild(themeMeta);
  html.appendChild(head);

  const loading = mk("div", { class: "mh-loading" });
  loading.appendChild(mk("span", { id: "loading-brand" }));
  body.appendChild(loading);

  const nav = mk("nav", { class: "mh-nav" });
  nav.appendChild(mk("span", { id: "nav-brand" }));
  nav.appendChild(mk("ul", { class: "nav-links", id: "nav-links" }));
  nav.appendChild(mk("div", { class: "nav-burger" }));
  body.appendChild(nav);

  ["sidebar-avatar", "sidebar-bio", "sidebar-tags", "sidebar-timeline",
   "run-time", "mh_site_pv", "mh_site_uv", "mh_page_pv",
   "hero-avatar", "hero-greeting", "hero-motto", "hero-motto-alt", "hero-actions",
   "site-section-title", "site-grid", "project-section-title", "project-grid",
   "skills-section-title", "skills", "footer-year", "footer-link", "footer-signature", "footer-rights"
  ].forEach(id => body.appendChild(mk("div", { id })));
  body.appendChild(mk("img", { id: "snake-img" }));

  const modal = mk("div", { class: "mh-modal", "aria-hidden": "true" });
  const modalMain = mk("div", { class: "modal-main" });
  modalMain.appendChild(mk("button", { class: "modal-close", type: "button" }));
  const modalStack = mk("div", { class: "modal-stack" });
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
    body,
    hidden: false,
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
  const sandbox = {
    document: doc,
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
    setInterval: () => { intervalCount += 1; return intervalCount; },
    clearInterval: () => {},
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

  return { doc, html, body, storage, themeMeta, timers, getIntervalCount: () => intervalCount, sandbox };
}

// Test 1: Default config renders all sections cleanly
{
  const env = createDomEnv();
  assert.strictEqual(env.doc.getElementById("nav-brand").textContent, "MasterHu's Home");
  assert.strictEqual(env.doc.getElementById("site-grid").children.length, 4);
  assert.strictEqual(env.doc.getElementById("project-grid").children.length, 2);
  assert.strictEqual(env.doc.getElementById("sidebar-tags").children.length, 8);
  assert.strictEqual(env.doc.getElementById("sidebar-timeline").children.length, 6);
  assert.strictEqual(env.doc.getElementById("reward-stack").querySelectorAll(".stack-img").length, 2);
  console.log("ok  : runtime renderConfig populates all containers");
}

// Test 2: Theme switching updates classList, storage, meta theme-color, snake SVG, and button label
{
  const env = createDomEnv({ themeIndex: 0 });
  assert.ok(env.html.classList.contains("theme-clear"));
  const toggle = env.doc.querySelector(".nav-theme-toggle");
  assert.strictEqual(toggle.textContent, "🖼️ 清晰原图");
  toggle.click();
  assert.ok(env.html.classList.contains("theme-dim"));
  assert.strictEqual(env.storage.get("MH_THEME_INDEX"), "1");
  // Cycle to theme-white (index 5)
  for (let i = 0; i < 4; i++) toggle.click();
  assert.ok(env.html.classList.contains("theme-white"));
  assert.strictEqual(env.themeMeta.getAttribute("content"), "#f2f2f7");
  assert.ok(env.doc.getElementById("snake-img").getAttribute("src").includes("snake-Light.svg"));
  console.log("ok  : runtime theme switching syncs class, storage, meta, snake, and label");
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
  const closeTimers = env.timers.filter(t => !t.cleared && t.ms === 400);
  assert.ok(closeTimers.length >= 1, "closeModal should schedule 400ms cleanup");
  closeTimers[closeTimers.length - 1].fn();
  assert.ok(!modal.classList.contains("active"));
  assert.strictEqual(modalImg.getAttribute("src"), "data:,");
  console.log("ok  : runtime modal open, stack switch, and Escape close");
}

// Test 4: Reduced motion disables typewriter interval & future birthTime shows pending text
{
  const env = createDomEnv({
    reducedMotion: true,
    mutateConfig: (cfg) => {
      cfg.birthTime = "2099/01/01 00:00:00";
      cfg.hero.name = "<img src=x onerror=alert(1)>";
    }
  });
  assert.strictEqual(env.doc.getElementById("hero-motto").textContent, "不忘初心，方得始终!");
  // Only uptime setInterval should run (1), not typing setInterval (would be 2)
  assert.strictEqual(env.getIntervalCount(), 1);
  assert.strictEqual(env.doc.getElementById("run-time").textContent, "站点筹备中...");
  // XSS check: greeting-name holds literal string, no <img> child created inside it
  const gName = env.doc.querySelector(".greeting-name");
  assert.strictEqual(gName.textContent, "<img src=x onerror=alert(1)>");
  assert.strictEqual(gName.children.length, 0);
  console.log("ok  : runtime reduced-motion, future birthTime, and XSS safety");
}

console.log("\nALL RUNTIME CHECKS PASSED");
