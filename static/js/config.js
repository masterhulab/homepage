/* =========================================================
 *  MasterHu Homepage — site configuration
 * =========================================================
 *
 *  Single source of truth for content, layout, themes and
 *  optional widgets. Edit a value, redeploy, and the next
 *  load reflects it.
 *
 *  Document metadata (<title>, description, Open Graph,
 *  JSON-LD) stays static in index.html so social crawlers
 *  can read it without executing JavaScript.
 *
 *  Every list entry accepts an optional `enabled: false`
 *  flag so items can be toggled off without deleting data,
 *  matching a future admin backend JSON contract.
 * ========================================================= */

var SITE_CONFIG = {
  schemaVersion: 1,

  /* ---- Brand & footer text ---- */
  brand: {
    navBrand: "MasterHu's Home",
    loading: "MasterHu",
    signature: "MasterHu",
    siteUrl: "https://masterhu.com.cn/",
    footer: "All Rights Reserved."
  },

  /* ---- Avatar (sidebar background, mobile hero image, 404) ---- */
  avatar: "./static/img/avatar.gif",
  avatarAlt: "MasterHu Avatar",

  /* ---- Background wallpapers (mode reserved for future seasonal/auto rules) ---- */
  background: {
    mode: "manual",
    pc: "./static/img/background.webp",
    mobile: "./static/img/background-wap.webp"
  },

  /* ---- Layout & module visibility ---- */
  layout: {
    defaultTheme: "theme-clear",
    sidebarPosition: "left",
    modules: {
      sidebar: true,
      uptime: true,
      analytics: true,
      timeline: true,
      snake: true,
      skills: true
    }
  },

  /* ---- Navigation links (rendered into .nav-links) ---- */
  nav: {
    links: [
      { icon: "📖", text: "博客", url: "https://blog.masterhu.com.cn", external: true, enabled: true },
      { icon: "💬", text: "留言板", url: "https://blog.masterhu.com.cn/message", external: true, enabled: true },
      { icon: "🤝", text: "友情链接", url: "https://blog.masterhu.com.cn/friends", external: true, enabled: true },
      { icon: "ℹ️", text: "关于", url: "https://blog.masterhu.com.cn/about", external: true, enabled: true }
    ]
  },

  /* ---- Hero: greeting, name and action buttons ---- */
  hero: {
    greeting: "Hello, I'm",
    name: "MasterHu",
    social: [
      {
        icon: "icon-github",
        label: "GitHub 主页",
        tip: "GitHub",
        url: "https://github.com/masterhulab",
        external: true,
        enabled: true
      },
      {
        icon: "icon-mail",
        label: "发送邮件",
        tip: "Mail",
        url: "mailto:i@masterhu.com.cn",
        enabled: true
      },
      {
        icon: "icon-sponsor",
        label: "赞赏支持",
        tip: "赞助",
        sponsor: true,
        image: "./static/img/reward.webp",
        enabled: true
      }
    ]
  },

  /* ---- Sidebar: bio, tags, timeline ---- */
  sidebar: {
    bio: [
      { icon: "icon-location", label: "所在地", text: "China", enabled: true },
      { icon: "icon-secret", label: "身份", text: "Secret", enabled: true },
      { text: "🏷️ Developer", enabled: true }
    ],
    tags: ["嵌入式", "Linux", "后端", "前端", "C/C++", "骑行", "跑者", "电子竞技"],
    timeline: [
      { text: "创建个人主页", date: "2026.1", enabled: true },
      { text: "搭建博客", date: "2025.1", enabled: true },
      { text: "搭建第一个网站(自用)", date: "2024.3", enabled: true },
      { text: "注册域名 masterhu.com.cn", date: "2024.1", enabled: true },
      { more: true, enabled: true },
      { text: "第一篇博客", date: "2020.2", enabled: true }
    ]
  },

  /* ---- Status labels & fallback copy ---- */
  status: {
    uptimeLabel: "⏳ 运行时间",
    sitePvLabel: "👀 总访问量",
    siteUvLabel: "👤 总访客数",
    pagePvLabel: "🔥 访问热度",
    loadingText: "加载中…",
    fallbackText: "—"
  },

  /* ---- Content sections: the "site" and "project" card grids ---- */
  sections: {
    site: {
      title: "site",
      cards: [
        {
          title: "📖 博客",
          desc: ["📝 记录 & 分享", "The Joy of Sharing"],
          icon: "./static/svg/blog.svg",
          iconAlt: "Blog Icon",
          url: "https://blog.masterhu.com.cn",
          external: true,
          enabled: true
        },
        {
          title: "💬 留言板",
          desc: ["🤙 欢迎来访留言交流"],
          icon: "./static/svg/message.svg",
          iconAlt: "Message Icon",
          url: "https://blog.masterhu.com.cn/message",
          external: true,
          enabled: true
        },
        {
          title: "🤝 友情链接",
          desc: ["👥 志同道合的小伙伴"],
          icon: "./static/svg/friends.svg",
          iconAlt: "Friends",
          url: "https://blog.masterhu.com.cn/friends",
          external: true,
          enabled: true
        },
        {
          title: "ℹ️ 关于",
          desc: ["👨‍💻 个人经历与技术栈"],
          icon: "./static/svg/about.svg",
          iconAlt: "About",
          url: "https://blog.masterhu.com.cn/about",
          external: true,
          enabled: true
        }
      ]
    },
    project: {
      title: "project",
      cards: [
        {
          title: "🏠 个人主页",
          desc: ["🚀 零依赖一键部署的静态个人主页"],
          icon: "./static/svg/homepage.svg",
          iconAlt: "Homepage",
          url: "https://github.com/masterhulab/homepage",
          external: true,
          enabled: true
        },
        {
          title: "📊 MHAnalytics",
          desc: ["📈 轻量级网站访问统计分析系统"],
          icon: "./static/svg/analytics.svg",
          iconAlt: "Analytics",
          url: "https://github.com/masterhulab/MHAnalytics",
          external: true,
          enabled: true
        }
      ]
    }
  },

  /* ---- Skills banner (self-hosted SVGs; swap the files to change) ---- */
  skills: {
    title: "skills",
    pc: { src: "./static/svg/skills-pc.svg", alt: "Technical Skills Icons", width: 892, height: 104 },
    mobile: { src: "./static/svg/skills-wap.svg", alt: "Technical Skills Icons", width: 442, height: 217 }
  },

  /* ---- Reward modal copy & mobile QR images ---- */
  reward: {
    hint: "⟵ 左右滑动切换 ⟶",
    images: [
      { src: "./static/img/alipay.webp", alt: "Alipay QR Code", enabled: true },
      { src: "./static/img/wechat.webp", alt: "WeChat QR Code", enabled: true }
    ]
  },

  /* ---- Theme switcher (each item binds a CSS class id in theme.css) ---- */
  themes: [
    { id: "theme-clear", name: "清晰原图", icon: "🖼️", enabled: true },
    { id: "theme-dim", name: "暗淡原图", icon: "🌗", enabled: true },
    { id: "theme-fresh", name: "清新卡片", icon: "🍃", enabled: true },
    { id: "theme-blur", name: "背景模糊", icon: "🌫️", enabled: true },
    { id: "theme-sky", name: "蔚蓝天际", icon: "🌊", enabled: true },
    { id: "theme-white", name: "简约纯白", icon: "⚪", enabled: true },
    { id: "theme-dark", name: "星河夜幕", icon: "🔮", enabled: true }
  ],

  /* ---- Hero motto (typewriter) ---- */
  mottos: [
    "不忘初心，方得始终！",
    "Stay hungry, stay foolish."
  ],
  typingInterval: 200,

  /* ---- Build date — drives the "running time" counter and footer year ---- */
  birthTime: "2026/01/01 00:00:00",
  /* Shown while birthTime is still in the future. */
  birthPendingText: "站点筹备中...",

  /* ---- GitHub contribution snake, one variant per background tone ---- */
  snake: {
    light: "./static/svg/snake-Light.svg",
    dark: "./static/svg/snake-Dark.svg"
  },

  /* ---- 404 page copy ---- */
  notFound: {
    title: "404 - MasterHu",
    heading: "页面去太空旅行了",
    description: ["这个页面可能已经被黑洞吞噬", "或者从未在这个宇宙中存在过。"],
    buttonText: "返回首页"
  },

  /* ---- Optional third-party widgets (injected after DOMContentLoaded) ---- */
  extras: [
    // Live2D mascot (disabled by default: upstream script logs TypeError and hides < 1700px)
    { tag: "link", enabled: false, attrs: { rel: "stylesheet", href: "https://registry.npmmirror.com/weblive2d/1.0.12/files/waifu.css" } },
    { tag: "script", enabled: false, attrs: { src: "https://registry.npmmirror.com/weblive2d/1.0.12/files/js/autoload.js" } },
    { tag: "script", enabled: true, attrs: { src: "https://insight.masterhu.com.cn/tracker.js" } }
  ]
};
