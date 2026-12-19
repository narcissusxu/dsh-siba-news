window.__ModuleLoader__.load({
  id: "dsh-siba-news",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    const React = require("react");
    const h = React.createElement;
    const { useState, useEffect, useRef, useMemo } = React;

    const API = "/api/dsh-siba-news";
    const PANEL_ID = "dsh-siba-news";
    const STORAGE_KEY = "dsh-siba-news:appearance:v2";
    const DEFAULT_APPEARANCE = { theme: "auto", fontSize: 16, font: "system" };
    const THEMES = [
      { id: "light", label: "浅色", icon: "sun" },
      { id: "dark", label: "深色", icon: "moon" },
      { id: "auto", label: "自动", icon: "monitor" },
    ];
    const FONTS = [
      { id: "system", label: "系统默认", stack: 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif' },
      { id: "yahei", label: "微软雅黑", stack: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif' },
      { id: "song", label: "宋体", stack: '"Songti SC", "SimSun", "Noto Serif SC", serif' },
      { id: "kai", label: "楷体", stack: '"KaiTi", "STKaiti", "Kaiti SC", "FangSong", serif' },
      { id: "mono", label: "等宽", stack: '"Cascadia Mono", "JetBrains Mono", Consolas, "Microsoft YaHei", monospace' },
    ];
    const BUCKETS = [
      { id: "all", label: "全部" },
      { id: "active", label: "现役" },
      { id: "honor", label: "荣誉毕业" },
      { id: "alumni", label: "毕业档案" },
    ];
    const SOURCE_TONE = { bilibili: "pink", toutiao: "red", so360: "teal", weibo: "orange", douyin: "ink" };
    const SOURCE_ICON = { bilibili: "play", toutiao: "news", so360: "news", weibo: "flame", douyin: "flame" };
    const PAGE_SIZE = 10;

    const ICONS = {
      refresh: ["M20 11a8 8 0 0 0-14.6-3.2L4 9", "M4 4v5h5", "M4 13a8 8 0 0 0 14.6 3.2L20 15", "M20 20v-5h-5"],
      search: ["M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14", "M16.5 16.5L21 21"],
      sun: ["M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8", "M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"],
      moon: ["M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z"],
      monitor: ["M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z", "M8.5 21h7M12 17v4"],
      pen: ["M4.5 19.5l4.2-1L20 7.2a2 2 0 0 0-2.8-2.8L5.8 15.8l-1.3 3.7z", "M15.8 5.8l2.8 2.8"],
      close: ["M6 6l12 12M18 6L6 18"],
      arrow: ["M7 17L17 7", "M9 7h8v8"],
      copy: ["M9 9h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z", "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"],
      check: ["M5 12.5l4.5 4.5L19 7.5"],
      clock: ["M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17", "M12 7.2v5l3.2 2"],
      pin: ["M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21z", "M12 7a2.8 2.8 0 1 0 0 5.6A2.8 2.8 0 0 0 12 7z"],
      sparkles: ["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z", "M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"],
      down: ["M6 9l6 6 6-6"],
      calendar: ["M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z", "M3 10h18M8 3v4M16 3v4"],
      play: ["M8 5.5v13l11-6.5-11-6.5z"],
      flame: ["M12 21.5c4 0 7-2.7 7-6.7 0-2.7-1.6-4.6-3.5-6.3-.5 1.4-1.4 2.3-2.4 2.7.2-3.4-1.4-6.5-4-8.4.1 3-1.2 4.7-2.7 6.3-1.2 1.3-1.9 2.9-1.9 5.2 0 4.3 3 7.2 7.5 7.2z"],
      news: ["M4 5h13a1 1 0 0 1 1 1v13a2 2 0 0 0 2-2V8", "M4 5a1 1 0 0 0-1 1v12a2 2 0 0 0 2 2h13", "M6.5 9h8M6.5 13h8M6.5 17h5"],
      alert: ["M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17", "M12 7.6v5.2", "M12 16.4h.01"],
      inbox: ["M4 13.5l2.7-8.2A2 2 0 0 1 8.6 4h6.8a2 2 0 0 1 1.9 1.3L20 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4.5z", "M4 13.5h4.2l1.2 2.8h5.2l1.2-2.8H20"],
      plus: ["M12 5v14M5 12h14"],
      minus: ["M5 12h14"],
      reset: ["M4 4v6h6", "M4.8 15a8 8 0 1 0 1.7-8.4L4 10"],
      users: ["M9 5a3.1 3.1 0 1 0 0 6.2A3.1 3.1 0 0 0 9 5", "M3 20c0-3.1 2.5-5.1 6-5.1s6 2 6 5.1", "M15.7 5.4a3.1 3.1 0 0 1 0 5.7", "M17.4 15.1c2.2.4 3.6 2.1 3.6 4.9"],
      clockSmall: ["M12 7v5l3 2"],
      star: ["M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z"],
    };

    function Icon({ name, size = 18, sw = 1.8, style }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: sw, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", style },
        (ICONS[name] || []).map((d, i) => h("path", { key: i, d })));
    }

    function BrandMark({ size = 34 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 48 48", "aria-hidden": "true", style: { flex: "none", display: "block" } },
        h("defs", null,
          h("linearGradient", { id: "siba-bg", x1: "0", y1: "0", x2: "1", y2: "1" }, h("stop", { offset: "0%", stopColor: "#4f7cff" }), h("stop", { offset: "100%", stopColor: "#22b8a0" })),
          h("linearGradient", { id: "siba-drop", x1: "0", y1: "0", x2: "1", y2: "1" }, h("stop", { offset: "0%", stopColor: "#ffb15a" }), h("stop", { offset: "100%", stopColor: "#ff6678" }))),
        h("rect", { x: 2, y: 2, width: 44, height: 44, rx: 14, fill: "url(#siba-bg)" }),
        h("rect", { x: 12, y: 19, width: 24, height: 19, rx: 6, fill: "rgba(255,255,255,.16)" }),
        h("path", { d: "M17 25h11M17 30h14M17 35h10", stroke: "#fff", strokeWidth: 2.6, strokeLinecap: "round" }),
        h("path", { d: "M31 12c3.7 3.8 5.6 6.7 5.6 9.4a5.6 5.6 0 0 1-11.2 0c0-2.7 1.9-5.6 5.6-9.4z", fill: "url(#siba-drop)" }));
    }

    /* -------------------------- appearance -------------------------- */
    function readAppearance() {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (raw && typeof raw === "object") {
          return {
            theme: THEMES.some((t) => t.id === raw.theme) ? raw.theme : DEFAULT_APPEARANCE.theme,
            fontSize: Math.min(20, Math.max(13, Number(raw.fontSize) || DEFAULT_APPEARANCE.fontSize)),
            font: FONTS.some((f) => f.id === raw.font) ? raw.font : DEFAULT_APPEARANCE.font,
          };
        }
      } catch { /* private mode or blocked storage */ }
      return { ...DEFAULT_APPEARANCE };
    }

    const CSS = `
.siba-app{--bg:#f4f6fb;--bg-soft:#eef2f9;--surface:#ffffff;--surface-2:#f4f6fb;--ink:#151b2e;--ink-2:#33405c;--muted:#748096;--faint:#9aa4b7;--line:rgba(27,42,85,.09);--line-strong:rgba(27,42,85,.14);--accent:#4169f6;--accent-2:#0fa99a;--warm:#ff7b62;--good:#0d9b72;--danger:#d8485f;--hero:#ffffff;--hero-ink:#111a33;--hero-sub:#53617e;--pill:rgba(65,105,246,.09);--shadow:0 1px 2px rgba(24,39,75,.04),0 12px 34px rgba(24,39,75,.06);--shadow-lg:0 22px 60px rgba(24,39,75,.16);--ring:rgba(65,105,246,.3);--glass:rgba(244,246,251,.86);color-scheme:light}
.siba-app[data-theme=dark]{--bg:#0d1018;--bg-soft:#111522;--surface:#161b28;--surface-2:#1c2233;--ink:#f0f3fb;--ink-2:#cbd4e7;--muted:#8e9bb4;--faint:#63708a;--line:rgba(170,190,255,.1);--line-strong:rgba(170,190,255,.17);--accent:#7c9cff;--accent-2:#2fd0bd;--warm:#ff9479;--good:#38c99c;--danger:#ff7c91;--hero:#131b33;--hero-ink:#f7f9ff;--hero-sub:#b3c0df;--pill:rgba(124,156,255,.14);--shadow:0 1px 2px rgba(0,0,0,.22),0 14px 36px rgba(0,0,0,.22);--shadow-lg:0 28px 80px rgba(0,0,0,.55);--ring:rgba(124,156,255,.38);--glass:rgba(13,16,24,.82);color-scheme:dark}
.siba-app,.siba-app *{box-sizing:border-box}
.siba-app{height:100%;min-height:100%;overflow-y:auto;overflow-x:hidden;background:radial-gradient(1100px 430px at 78% -12%,rgba(92,126,255,.11),transparent 65%),radial-gradient(800px 360px at -10% 24%,rgba(34,198,176,.07),transparent 70%),var(--bg);color:var(--ink);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;line-height:1.6;scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent}
.siba-app ::selection{background:rgba(92,126,255,.25)}
.siba-app button,.siba-app input{font:inherit;color:inherit}
.siba-app button{cursor:pointer;border:0;background:none}
.siba-app button:disabled{cursor:default;opacity:.55}
.siba-app button:focus-visible,.siba-app input:focus-visible,.siba-app a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.siba-app button svg,.siba-app a svg{flex:none}
@keyframes siba-spin{to{transform:rotate(360deg)}}
@keyframes siba-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes siba-pop{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
@keyframes siba-pulse{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes siba-glow{0%,100%{box-shadow:0 0 0 0 rgba(124,156,255,.26)}50%{box-shadow:0 0 0 9px rgba(124,156,255,0)}}
.siba-top{position:sticky;top:0;z-index:30;background:var(--glass);backdrop-filter:blur(20px) saturate(150%);-webkit-backdrop-filter:blur(20px) saturate(150%);border-bottom:1px solid var(--line)}
.siba-progress{position:absolute;left:0;right:0;bottom:-1px;height:2px;overflow:hidden;background:transparent}
.siba-progress:after{content:"";position:absolute;top:0;bottom:0;width:32%;left:-32%;background:linear-gradient(90deg,transparent,var(--accent),var(--accent-2),transparent);animation:siba-progress 1.4s ease-in-out infinite}
@keyframes siba-progress{to{left:102%}}
.siba-topin{max-width:1180px;margin:0 auto;padding:14px 30px;display:flex;align-items:center;gap:14px}
.siba-brand{display:flex;align-items:center;gap:11px;min-width:0;margin-right:auto}
.siba-brandtext{min-width:0}
.siba-brandname{font-size:1.08em;font-weight:780;letter-spacing:.02em;line-height:1.35;white-space:nowrap}
.siba-brandsub{font-size:.66em;letter-spacing:.16em;color:var(--muted);font-weight:650;line-height:1.4;text-transform:uppercase}
.siba-actions{display:flex;align-items:center;gap:8px;flex-wrap:nowrap}
.siba-count{display:inline-flex;align-items:center;gap:6px;font-size:.75em;color:var(--muted);padding:7px 11px;border-radius:999px;background:var(--surface-2);border:1px solid var(--line);white-space:nowrap;font-variant-numeric:tabular-nums}
.siba-count .dot{width:6px;height:6px;border-radius:50%;background:var(--good);box-shadow:0 0 0 3px color-mix(in srgb,var(--good) 16%,transparent)}
.siba-iconbtn{width:36px;height:36px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;color:var(--ink-2);background:var(--surface);border:1px solid var(--line)!important;transition:.18s;flex:none}
.siba-iconbtn:hover{color:var(--ink);border-color:var(--line-strong)!important;transform:translateY(-1px);box-shadow:var(--shadow)}
.siba-iconbtn .spin{animation:siba-spin 1s linear infinite}
.siba-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border-radius:12px;padding:8px 14px;font-size:.83em;font-weight:680;line-height:1.4;white-space:nowrap;transition:.18s;border:1px solid transparent}
.siba-btn.primary{color:#fff;background:linear-gradient(135deg,#4b74ff,#4263ea);box-shadow:0 6px 18px rgba(68,103,240,.28)}
.siba-app[data-theme=dark] .siba-btn.primary{background:linear-gradient(135deg,#7e9dff,#6584f4);color:#0c1329;box-shadow:0 6px 20px rgba(100,132,255,.22)}
.siba-btn.primary:hover{transform:translateY(-1px);filter:brightness(1.05)}
.siba-btn.ghost{background:var(--surface);border-color:var(--line);color:var(--ink-2)}
.siba-btn.ghost:hover{border-color:var(--line-strong);color:var(--ink);transform:translateY(-1px)}
.siba-btn.soft{background:var(--pill);color:var(--accent)}
.siba-btn.soft:hover{filter:brightness(1.05)}
.siba-count .muted-strong{color:var(--ink-2)}
.siba-appearance-wrap{position:relative}
.siba-pop{position:absolute;right:0;top:46px;width:276px;padding:18px;border-radius:18px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow-lg);z-index:60;animation:siba-pop .16s ease-out}
.siba-pop-title{display:flex;align-items:center;gap:7px;font-weight:760;font-size:.86em;margin-bottom:14px;color:var(--ink)}
.siba-pop-label{font-size:.72em;color:var(--muted);font-weight:600;margin:13px 0 7px;letter-spacing:.04em}
.siba-seg{display:flex;gap:6px}
.siba-seg button{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;padding:7px 4px;border-radius:10px;border:1px solid var(--line)!important;font-size:.75em;font-weight:600;color:var(--muted);transition:.16s}
.siba-seg button:hover{color:var(--ink);border-color:var(--line-strong)!important}
.siba-seg button[aria-pressed=true]{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 42%,transparent)!important;background:var(--pill);font-weight:700}
.siba-fontsize{display:flex;align-items:center;gap:6px}
.siba-step{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;color:var(--muted);border:1px solid var(--line)!important;background:var(--surface-2);flex:none}
.siba-step:hover:not(:disabled){color:var(--accent);border-color:var(--line-strong)!important}
.siba-fontsize input{flex:1;min-width:0;accent-color:var(--accent);cursor:pointer;height:22px}
.siba-px{font-size:.72em;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink-2);min-width:42px;text-align:right}
.siba-fontchips{display:flex;gap:6px;flex-wrap:wrap}
.siba-fontchips button{padding:4px 9px;border-radius:9px;font-size:.73em;color:var(--muted);border:1px solid transparent!important;transition:.15s}
.siba-fontchips button:hover{color:var(--ink);background:var(--surface-2)}
.siba-fontchips button[aria-pressed=true]{color:var(--accent);background:var(--pill);font-weight:700}
.siba-pop-foot{display:flex;justify-content:space-between;align-items:center;margin-top:15px;padding-top:11px;border-top:1px solid var(--line);font-size:.69em;color:var(--faint)}
.siba-linkbtn{color:var(--accent);font-weight:650;font-size:1em!important;padding:0!important}
.siba-main{max-width:1180px;margin:0 auto;padding:26px 30px 54px}
.siba-hero{position:relative;overflow:hidden;border-radius:28px;padding:34px 36px;min-height:252px;display:flex;align-items:stretch;gap:24px;background:linear-gradient(120deg,#fbfcff 0%,#eef3ff 52%,#e7f8f5 100%);color:var(--hero-ink);border:1px solid rgba(255,255,255,.72);box-shadow:0 1px 2px rgba(24,39,75,.04),0 18px 48px rgba(44,78,160,.09);animation:siba-fade .35s ease-out}
.siba-app[data-theme=dark] .siba-hero{background:linear-gradient(118deg,#10182e 0%,#142445 48%,#102d36 100%);border-color:rgba(160,190,255,.14);box-shadow:0 18px 58px rgba(0,0,0,.32)}
.siba-hero:before{content:"";position:absolute;width:420px;height:420px;right:-130px;top:-240px;border-radius:50%;background:radial-gradient(circle,rgba(92,124,255,.34),transparent 66%);pointer-events:none}
.siba-hero:after{content:"";position:absolute;width:340px;height:340px;right:10px;bottom:-250px;border-radius:50%;background:radial-gradient(circle,rgba(40,204,180,.28),transparent 67%);pointer-events:none}
.siba-hero-left{position:relative;z-index:1;flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}
.siba-eyebrow{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:5px 10px;border-radius:999px;background:rgba(65,105,246,.1);color:#3c5fdc;font-size:.7em;font-weight:720;letter-spacing:.03em;margin-bottom:14px}
.siba-app[data-theme=dark] .siba-eyebrow{background:rgba(124,156,255,.14);color:#a9c0ff}
.siba-hero h1{margin:0 0 9px;font-size:2.08em;font-weight:800;letter-spacing:-.035em;line-height:1.25;color:var(--hero-ink)}
.siba-hero p{margin:0;color:var(--hero-sub);font-size:.94em;max-width:510px;line-height:1.75}
.siba-stats{display:flex;gap:22px;flex-wrap:wrap;margin-top:24px}
.siba-stat{display:flex;align-items:baseline;gap:6px}
.siba-stat strong{font-size:1.36em;font-weight:780;letter-spacing:-.02em;color:var(--hero-ink);font-variant-numeric:tabular-nums}
.siba-stat span{font-size:.73em;color:var(--hero-sub)}
.siba-spot{position:relative;z-index:1;width:304px;flex:none;align-self:center;padding:20px 20px 18px;border-radius:20px;background:rgba(255,255,255,.64);border:1px solid rgba(255,255,255,.8);backdrop-filter:blur(14px);box-shadow:0 8px 28px rgba(39,63,127,.08);display:flex;flex-direction:column;gap:8px;color:inherit;text-decoration:none;transition:.2s}
.siba-app[data-theme=dark] .siba-spot{background:rgba(21,31,55,.55);border-color:rgba(180,205,255,.14);box-shadow:0 8px 28px rgba(0,0,0,.18)}
.siba-spot:hover{transform:translateY(-3px);box-shadow:0 14px 34px rgba(39,63,127,.15)}
.siba-spot-label{display:flex;align-items:center;gap:6px;font-size:.69em;letter-spacing:.08em;font-weight:700;color:#e7614c}
.siba-app[data-theme=dark] .siba-spot-label{color:#ffab8d}
.siba-spot-title{font-size:1.12em;font-weight:730;line-height:1.48;color:var(--hero-ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.siba-spot-sum{font-size:.77em;line-height:1.65;color:var(--hero-sub);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.siba-spot-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;font-size:.72em;color:var(--hero-sub)}
.siba-spot-idol{display:flex;align-items:center;gap:6px;font-weight:650;color:var(--hero-ink)}
.siba-spot-idol img{width:22px;height:22px;border-radius:50%;object-fit:cover;background:var(--surface-2)}
.siba-notice{display:flex;align-items:center;gap:9px;padding:11px 15px;margin-top:16px;border-radius:14px;background:color-mix(in srgb,var(--danger) 8%,var(--surface));border:1px solid color-mix(in srgb,var(--danger) 24%,transparent);color:var(--danger);font-size:.8em;line-height:1.55}
.siba-notice.info{background:var(--surface);border-color:var(--line);color:var(--muted)}
.siba-notice strong{font-weight:700}
.siba-sourcebar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px}
.siba-sourcechip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:var(--surface);border:1px solid var(--line);font-size:.71em;color:var(--muted);font-weight:570}
.siba-sourcechip i{width:6px;height:6px;border-radius:50%;background:var(--good);display:inline-block}
.siba-sourcechip.bad i{background:var(--danger)}
.siba-sourcechip.idle i{background:var(--faint);animation:siba-pulse 1.2s ease-in-out infinite}
.siba-sourcebar-note{margin-left:auto;font-size:.71em;color:var(--faint);display:flex;align-items:center;gap:5px}
.siba-toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:26px 0 6px}
.siba-tabs{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--surface-2);border:1px solid var(--line)}
.siba-tabs button{padding:6px 12px;border-radius:10px;font-size:.79em;font-weight:620;color:var(--muted);transition:.16s;white-space:nowrap}
.siba-tabs button:hover{color:var(--ink)}
.siba-tabs button[aria-pressed=true]{background:var(--surface);color:var(--ink);box-shadow:0 1px 4px rgba(20,30,60,.09);font-weight:720}
.siba-tabs button span{font-size:.82em;color:var(--faint);margin-left:4px;font-variant-numeric:tabular-nums}
.siba-tabs button[aria-pressed=true] span{color:var(--accent)}
.siba-search{margin-left:auto;position:relative;min-width:238px;flex:0 1 290px}
.siba-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--faint);pointer-events:none}
.siba-search input{width:100%;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--surface);padding:0 30px 0 36px;font-size:.8em;color:var(--ink);outline:none;transition:.18s}
.siba-search input::placeholder{color:var(--faint)}
.siba-search input:focus{border-color:color-mix(in srgb,var(--accent) 55%,transparent);box-shadow:0 0 0 3px var(--ring)}
.siba-search .clear{position:absolute;right:7px;top:50%;transform:translateY(-50%);width:24px;height:24px;border-radius:8px;color:var(--muted);display:flex;align-items:center;justify-content:center}
.siba-search .clear:hover{background:var(--surface-2);color:var(--ink)}
.siba-groupbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:13px 0 8px}
.siba-groupbar button{padding:5px 11px;border-radius:999px;font-size:.74em;font-weight:620;color:var(--muted);border:1px solid transparent!important;transition:.15s}
.siba-groupbar button:hover{color:var(--ink);background:var(--surface)}
.siba-groupbar button[aria-pressed=true]{color:var(--accent);background:var(--pill);border-color:color-mix(in srgb,var(--accent) 25%,transparent)!important}
.siba-resultmeta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:15px 0 4px;color:var(--faint);font-size:.73em}
.siba-resultmeta strong{color:var(--ink-2);font-weight:680}
.siba-groups{display:flex;flex-direction:column;gap:4px}
.siba-idol{padding:22px 0 16px;border-bottom:1px solid var(--line);animation:siba-fade .3s ease-out}
.siba-idol:last-child{border-bottom:0}
.siba-idolhead{display:flex;align-items:center;gap:12px;margin-bottom:14px;min-width:0}
.siba-avatar{width:46px;height:46px;border-radius:15px;object-fit:cover;background:linear-gradient(135deg,#dce6ff,#c5f1e8);flex:none;border:1px solid var(--line);box-shadow:0 3px 10px rgba(24,45,100,.08)}
.siba-avatar-fallback{display:inline-flex;align-items:center;justify-content:center;font-weight:760;color:#3b60dc;font-size:.95em;background:linear-gradient(135deg,#dce6ff,#c5f1e8)}
.siba-idolname{font-size:1.13em;font-weight:760;letter-spacing:-.01em;line-height:1.35;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.siba-rank{font-size:.58em;font-weight:700;color:var(--warm);background:color-mix(in srgb,var(--warm) 11%,transparent);border-radius:6px;padding:1px 6px;letter-spacing:.02em;vertical-align:middle}
.siba-idolteam{font-size:.72em;color:var(--muted);margin-top:2px;line-height:1.5}
.siba-idolmeta{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex:none;max-width:52%}
.siba-perf{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:8px;background:color-mix(in srgb,var(--accent-2) 10%,transparent);color:var(--good);font-size:.69em;font-weight:680;white-space:nowrap}
.siba-perf.personal{background:color-mix(in srgb,var(--warm) 11%,transparent);color:var(--warm)}
.siba-perf-title{font-size:.72em;color:var(--ink-2);font-weight:580;text-align:right;line-height:1.45;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;max-width:100%}
.siba-perf-time{font-size:.67em;color:var(--faint);white-space:nowrap}
.siba-stories{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.siba-story{position:relative;display:flex;flex-direction:column;min-width:0;padding:17px 18px 14px;border-radius:17px;background:var(--surface);border:1px solid var(--line);box-shadow:0 1px 2px rgba(24,39,75,.025);transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease;overflow:hidden}
.siba-story:hover{transform:translateY(-2px);border-color:var(--line-strong);box-shadow:var(--shadow)}
.siba-story-top{display:flex;align-items:center;gap:7px;margin-bottom:9px;flex-wrap:wrap}
.siba-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:6px;font-size:.66em;font-weight:700;letter-spacing:.02em;line-height:1.6;white-space:nowrap}
.siba-badge.pink{color:#e05587;background:rgba(236,95,143,.1)}
.siba-badge.red{color:#e05a55;background:rgba(236,95,85,.1)}
.siba-badge.teal{color:#14918b;background:rgba(20,170,160,.1)}
.siba-badge.orange{color:#e17e2a;background:rgba(238,145,58,.12)}
.siba-badge.ink{color:var(--ink-2);background:var(--surface-2)}
.siba-story-time{font-size:.67em;color:var(--faint);white-space:nowrap}
.siba-story-metric{margin-left:auto;font-size:.67em;color:var(--faint);white-space:nowrap;display:inline-flex;align-items:center;gap:3px}
.siba-story h4{margin:0 0 6px;font-size:.96em;line-height:1.58;font-weight:700;color:var(--ink);letter-spacing:-.005em;overflow-wrap:anywhere}
.siba-story-sum{margin:0 0 13px;font-size:.795em;line-height:1.78;color:var(--muted);overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.siba-story-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:3px}
.siba-ai-tag{display:inline-flex;align-items:center;gap:4px;font-size:.66em;color:var(--faint);font-weight:560}
.siba-origin{display:inline-flex;align-items:center;gap:4px;color:var(--accent);font-size:.72em;font-weight:680;text-decoration:none;white-space:nowrap;border-radius:6px;padding:2px 0}
.siba-origin:hover{text-decoration:underline;text-underline-offset:3px}
.siba-more{display:flex;justify-content:center;padding:22px 0 0}
.siba-more button{padding:9px 20px;border-radius:999px;background:var(--surface);border:1px solid var(--line)!important;color:var(--ink-2);font-size:.8em;font-weight:660;box-shadow:var(--shadow);transition:.18s}
.siba-more button:hover{transform:translateY(-1px);border-color:var(--line-strong)!important;color:var(--ink)}
.siba-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:62px 20px;margin-top:18px;border-radius:22px;background:var(--surface);border:1px dashed var(--line-strong);color:var(--muted)}
.siba-empty-icon{width:54px;height:54px;border-radius:18px;background:var(--pill);color:var(--accent);display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.siba-empty h3{margin:0 0 5px;font-size:1em;color:var(--ink);font-weight:720}
.siba-empty p{margin:0;font-size:.8em;max-width:380px;line-height:1.7}
.siba-foot{margin-top:34px;padding-top:18px;border-top:1px solid var(--line);color:var(--faint);font-size:.7em;line-height:1.8;display:flex;flex-direction:column;gap:4px}
.siba-foot strong{color:var(--muted);font-weight:650}
.siba-loading{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:var(--muted);font-size:.86em}
.siba-loader{display:inline-block;animation:siba-spin 1s linear infinite}
.siba-skeleton{height:236px;border-radius:28px;background:linear-gradient(100deg,var(--surface-2) 20%,var(--surface) 40%,var(--surface-2) 60%);background-size:200% 100%;animation:siba-shimmer 1.4s linear infinite}
@keyframes siba-shimmer{to{background-position:-200% 0}}
.siba-overlay{position:fixed;inset:0;z-index:9000;background:rgba(14,20,38,.42);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);display:flex;align-items:center;justify-content:center;padding:22px;animation:siba-fade .18s ease-out}
.siba-app[data-theme=dark] .siba-overlay{background:rgba(3,6,14,.68)}
.siba-modal{width:min(760px,100%);max-height:88vh;display:flex;flex-direction:column;border-radius:24px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow-lg);overflow:hidden;animation:siba-fade .22s ease-out}
.siba-modalhead{display:flex;align-items:flex-start;gap:14px;padding:24px 28px 0}
.siba-modalhead .siba-modalbody-title{flex:1;min-width:0}
.siba-modaleyebrow{display:inline-flex;align-items:center;gap:5px;color:var(--accent);font-size:.7em;font-weight:720;letter-spacing:.05em;margin-bottom:7px}
.siba-modal h2{margin:0;font-size:1.4em;line-height:1.45;font-weight:780;letter-spacing:-.015em;color:var(--ink)}
.siba-modalclose{width:34px;height:34px;border-radius:11px;color:var(--muted);display:inline-flex;align-items:center;justify-content:center;flex:none;background:var(--surface-2)!important}
.siba-modalclose:hover{color:var(--ink)}
.siba-modalsub{padding:8px 28px 0;color:var(--muted);font-size:.72em;display:flex;align-items:center;gap:7px}
.siba-modalbody{overflow-y:auto;padding:18px 28px 10px;line-height:1.8;background:var(--surface);scrollbar-width:thin}
.siba-draft-lead{padding:15px 18px;border-radius:15px;background:linear-gradient(118deg,color-mix(in srgb,var(--accent) 7%,var(--surface)),color-mix(in srgb,var(--accent-2) 8%,var(--surface)));border:1px solid color-mix(in srgb,var(--accent) 16%,var(--line));font-size:.86em;line-height:1.85;color:var(--ink-2)}
.siba-draft-notice{margin-bottom:12px;font-size:.73em;color:var(--muted);background:var(--surface-2);padding:8px 12px;border-radius:10px;line-height:1.6}
.siba-draft-sec{margin-top:22px}
.siba-draft-sechead{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-weight:760;font-size:.98em;color:var(--ink)}
.siba-draft-sechead img{width:28px;height:28px;border-radius:9px;object-fit:cover;border:1px solid var(--line);background:var(--surface-2)}
.siba-draft-sechead small{font-size:.68em;color:var(--muted);font-weight:550;margin-left:2px}
.siba-draft-leadline{margin:0 0 9px 36px;font-size:.79em;color:var(--muted);line-height:1.75}
.siba-draft-story{margin:0 0 8px 36px;padding:11px 13px;border-radius:12px;background:var(--surface-2);border:1px solid transparent}
.siba-draft-story b{display:block;font-size:.83em;font-weight:690;color:var(--ink);margin-bottom:2px}
.siba-draft-story p{margin:0;font-size:.78em;color:var(--muted);line-height:1.72}
.siba-draft-story small{display:block;font-size:.67em;color:var(--faint);margin-top:4px}
.siba-modalfoot{display:flex;align-items:center;gap:10px;padding:13px 24px;border-top:1px solid var(--line);background:var(--surface)}
.siba-modalfoot .count{font-size:.72em;color:var(--faint);margin-right:auto;font-variant-numeric:tabular-nums}
.siba-modal .siba-btn{padding:8px 14px;font-size:.79em}
.siba-modal .siba-btn.primary.copied{background:var(--good);color:#041b14;box-shadow:none}
.siba-draft-state{min-height:360px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 24px;gap:8px}
.siba-draft-state .penorb{width:58px;height:58px;border-radius:19px;background:var(--pill);color:var(--accent);display:flex;align-items:center;justify-content:center;margin-bottom:6px;animation:siba-glow 2.1s ease-in-out infinite}
.siba-draft-state h3{margin:0;font-size:1em;font-weight:730;color:var(--ink)}
.siba-draft-state p{margin:0;max-width:380px;color:var(--muted);font-size:.79em;line-height:1.8}
.siba-draft-state.error .penorb{background:color-mix(in srgb,var(--danger) 10%,transparent);color:var(--danger);animation:none}
.siba-draft-disclaimer{font-size:.7em;color:var(--faint);line-height:1.7;margin:22px 0 8px;padding-top:12px;border-top:1px solid var(--line)}
.siba-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9500;padding:9px 16px;border-radius:999px;background:#1c2438;color:#f3f6ff;font-size:.78em;font-weight:600;box-shadow:0 12px 32px rgba(0,0,0,.25);animation:siba-fade .2s ease-out;white-space:nowrap}
.siba-app[data-theme=dark] .siba-toast{background:#eaf0ff;color:#11192e}
.siba-roster-short{display:none}
.siba-roster-overlay{position:fixed;inset:0;z-index:9100;background:rgba(14,20,38,.46);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:24px;animation:siba-fade .18s ease-out}
.siba-app[data-theme=dark] .siba-roster-overlay{background:rgba(3,6,14,.72)}
.siba-roster{width:min(1120px,100%);height:min(90vh,930px);display:flex;flex-direction:column;border-radius:26px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow-lg);overflow:hidden;animation:siba-fade .22s ease-out;color:var(--ink)}
.siba-roster-head{flex:none;padding:24px 28px 18px;background:linear-gradient(122deg,color-mix(in srgb,var(--accent) 10%,var(--surface)),var(--surface) 52%,color-mix(in srgb,var(--accent-2) 10%,var(--surface)));border-bottom:1px solid var(--line)}
.siba-app[data-theme=dark] .siba-roster-head{background:linear-gradient(122deg,#111b35,var(--surface) 55%,#102a30)}
.siba-roster-top{display:flex;align-items:flex-start;gap:14px}
.siba-roster-badge{width:46px;height:46px;border-radius:15px;background:var(--pill);color:var(--accent);display:flex;align-items:center;justify-content:center;flex:none}
.siba-roster-title{flex:1;min-width:0}
.siba-roster-kicker{display:inline-flex;align-items:center;gap:5px;font-size:.68em;font-weight:720;color:var(--accent);letter-spacing:.07em;text-transform:uppercase;margin-bottom:3px}
.siba-roster-title h2{margin:0;font-size:1.48em;line-height:1.35;letter-spacing:-.02em;font-weight:800;color:var(--ink)}
.siba-roster-sub{margin:5px 0 0;font-size:.79em;color:var(--muted);line-height:1.65}
.siba-roster-counts{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:13px}
.siba-roster-total{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;background:var(--pill);color:var(--accent);font-size:.7em;font-weight:700;font-variant-numeric:tabular-nums}
.siba-roster-controls{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:15px}
.siba-roster-tabs{display:flex;gap:4px;padding:4px;border-radius:13px;background:var(--surface);border:1px solid var(--line);flex:none}
.siba-roster-tabs button{padding:6px 12px;border-radius:9px;color:var(--muted);font-size:.77em;font-weight:650;white-space:nowrap;transition:.16s}
.siba-roster-tabs button:hover{color:var(--ink)}
.siba-roster-tabs button[aria-pressed=true]{color:var(--accent);background:var(--pill);font-weight:760}
.siba-roster-tabs button span{margin-left:4px;font-size:.86em;opacity:.8;font-variant-numeric:tabular-nums}
.siba-roster-search{position:relative;flex:1 1 260px;min-width:210px}
.siba-roster-search>svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--faint);pointer-events:none}
.siba-roster-search input{width:100%;height:42px;border-radius:13px;border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:0 66px 0 38px;font-size:.82em;outline:none;transition:.18s}
.siba-roster-search input::placeholder{color:var(--faint)}
.siba-roster-search input:focus{border-color:color-mix(in srgb,var(--accent) 55%,transparent);box-shadow:0 0 0 3px var(--ring)}
.siba-roster-search .clear{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:9px;display:flex;align-items:center;justify-content:center;color:var(--muted)}
.siba-roster-search .clear:hover{background:var(--surface-2);color:var(--ink)}
.siba-roster-search .hint{position:absolute;right:42px;top:50%;transform:translateY(-50%);font-size:.64em;color:var(--faint);pointer-events:none}
.siba-roster-body{flex:1;min-height:0;overflow-y:auto;padding:8px 28px 26px;background:var(--surface);scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent}
.siba-roster-group{padding-top:20px}
.siba-roster-group+.siba-roster-group{border-top:1px solid var(--line);margin-top:20px}
.siba-roster-grouphd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.siba-roster-grouphd h3{margin:0;font-size:.98em;font-weight:790;letter-spacing:-.01em;color:var(--ink)}
.siba-roster-groupdot{width:8px;height:8px;border-radius:50%;background:var(--good);box-shadow:0 0 0 3px color-mix(in srgb,var(--good) 14%,transparent)}
.siba-roster-group.graduated .siba-roster-groupdot{background:var(--warm);box-shadow:0 0 0 3px color-mix(in srgb,var(--warm) 14%,transparent)}
.siba-roster-groupcount{padding:2px 7px;border-radius:999px;background:var(--surface-2);color:var(--ink-2);font-size:.67em;font-weight:700;font-variant-numeric:tabular-nums}
.siba-roster-groupnote{margin-left:auto;color:var(--faint);font-size:.68em}
.siba-roster-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(294px,1fr));gap:12px}
.siba-roster-card{display:flex;flex-direction:column;min-width:0;width:100%;text-align:left;padding:17px;border-radius:18px;background:var(--surface);border:1px solid var(--line)!important;box-shadow:0 1px 2px rgba(24,39,75,.03);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease;color:var(--ink);animation:siba-fade .26s ease-out}
.siba-roster-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--accent) 38%,var(--line))!important;box-shadow:var(--shadow)}
.siba-roster-card:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.siba-roster-cardtop{display:flex;align-items:center;gap:12px;min-width:0}
.siba-avatar.roster-avatar{width:60px;height:60px;border-radius:18px;object-fit:cover;box-shadow:0 5px 14px rgba(24,45,100,.12);font-size:1.2em}
.siba-roster-who{min-width:0;flex:1}
.siba-roster-name{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:1.06em;font-weight:790;letter-spacing:-.01em;line-height:1.4}
.siba-roster-nick{display:block;margin-top:3px;font-size:.72em;color:var(--muted);line-height:1.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.siba-ribbon{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:999px;font-size:.57em;font-weight:720;letter-spacing:.02em;white-space:nowrap;line-height:1.65}
.siba-ribbon.active{color:var(--good);background:color-mix(in srgb,var(--good) 11%,transparent)}
.siba-ribbon.graduated{color:#c97125;background:rgba(238,145,58,.13)}
.siba-app[data-theme=dark] .siba-ribbon.graduated{color:#ffb079}
.siba-ribbon.prep{color:var(--accent);background:var(--pill)}
.siba-roster-affil{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:10px;font-size:.74em;color:var(--ink-2);font-weight:650;line-height:1.55}
.siba-roster-affil small{font-size:.93em;color:var(--muted);font-weight:550}
.siba-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:13px}
.siba-fact{min-width:0;padding:8px 10px;border-radius:11px;background:var(--surface-2);border:1px solid transparent}
.siba-fact-label{display:flex;align-items:center;gap:4px;font-size:.62em;color:var(--faint);font-weight:600;letter-spacing:.03em;margin-bottom:1px}
.siba-fact-value{font-size:.77em;color:var(--ink-2);font-weight:650;font-variant-numeric:tabular-nums;line-height:1.5;overflow-wrap:anywhere}
.siba-fact-value.na{color:var(--faint);font-weight:550}
.siba-roster-teams{margin-top:12px;padding-top:10px;border-top:1px dashed var(--line)}
.siba-roster-teams-label{display:flex;align-items:center;gap:5px;font-size:.64em;color:var(--faint);font-weight:620;margin-bottom:5px}
.siba-chip-list{display:flex;flex-wrap:wrap;gap:5px}
.siba-team-chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:3px 7px;border-radius:8px;background:var(--surface-2);color:var(--ink-2);font-size:.67em;font-weight:600;line-height:1.55}
.siba-team-chip small{font-size:.9em;color:var(--faint);font-weight:500}
.siba-team-chip.current{color:var(--accent);background:var(--pill)}
.siba-teamchip-empty{font-size:.69em;color:var(--faint)}
.siba-roster-cta{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:13px;padding-top:11px;border-top:1px solid var(--line);color:var(--accent);font-size:.73em;font-weight:700}
.siba-roster-cta span:last-child{display:inline-flex;align-items:center;gap:4px}
.siba-roster-cta .siba-roster-live{color:var(--muted);font-weight:550}
.siba-roster-more{display:flex;justify-content:center;padding-top:14px}
.siba-roster-more button{padding:7px 16px;border-radius:999px;border:1px solid var(--line)!important;background:var(--surface-2);color:var(--ink-2);font-size:.75em;font-weight:660}
.siba-roster-more button:hover{border-color:var(--line-strong)!important;color:var(--ink)}
.siba-roster-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:52px 20px 38px;gap:7px}
.siba-roster-empty-icon{width:54px;height:54px;border-radius:18px;background:var(--pill);color:var(--accent);display:flex;align-items:center;justify-content:center;margin-bottom:5px}
.siba-roster-empty h3{margin:0;font-size:.98em;font-weight:740;color:var(--ink)}
.siba-roster-empty p{margin:0;font-size:.79em;line-height:1.75;color:var(--muted);max-width:430px}
.siba-roster-empty p strong{color:var(--ink-2);font-weight:700}
.siba-roster-empty .siba-btn{margin-top:11px}
.siba-roster-foot{flex:none;padding:10px 28px;border-top:1px solid var(--line);background:var(--surface-2);color:var(--faint);font-size:.67em;line-height:1.65}
.siba-member-back{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;background:var(--surface);border:1px solid var(--line)!important;color:var(--ink-2);font-size:.75em;font-weight:660;margin-bottom:16px;transition:.16s}
.siba-member-back:hover{color:var(--ink);border-color:var(--line-strong)!important;transform:translateX(-1px)}
.siba-member-back svg{transform:rotate(180deg)}
.siba-member-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:24px;padding:28px 30px;border-radius:26px;background:linear-gradient(120deg,#fbfcff,#eef3ff 52%,#e7f8f5);border:1px solid rgba(255,255,255,.75);box-shadow:0 1px 2px rgba(24,39,75,.04),0 18px 48px rgba(44,78,160,.09);animation:siba-fade .3s ease-out}
.siba-app[data-theme=dark] .siba-member-hero{background:linear-gradient(120deg,#11182e,#152548 55%,#102d36);border-color:rgba(160,190,255,.14);box-shadow:0 18px 54px rgba(0,0,0,.28)}
.siba-member-hero:after{content:"";position:absolute;width:330px;height:330px;right:-110px;top:-190px;border-radius:50%;background:radial-gradient(circle,rgba(92,124,255,.24),transparent 66%);pointer-events:none}
.siba-avatar.member-big{width:112px;height:112px;border-radius:30px;object-fit:cover;border:3px solid color-mix(in srgb,var(--surface) 78%,transparent);box-shadow:0 14px 34px rgba(24,45,100,.2);font-size:2em;flex:none;position:relative;z-index:1}
.siba-member-info{flex:1;min-width:0;position:relative;z-index:1}
.siba-member-kicker{display:inline-flex;align-items:center;gap:5px;color:var(--accent);font-size:.69em;font-weight:720;letter-spacing:.05em;margin-bottom:4px}
.siba-member-name{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;margin:0;font-size:1.82em;line-height:1.35;letter-spacing:-.025em;font-weight:820;color:var(--hero-ink)}
.siba-member-name small{font-size:.43em;color:var(--hero-sub);font-weight:550;letter-spacing:0}
.siba-member-affil{margin-top:5px;font-size:.8em;color:var(--hero-sub);line-height:1.7}
.siba-member-tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:11px}
.siba-member-tag{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;background:color-mix(in srgb,var(--surface) 58%,transparent);border:1px solid var(--line);color:var(--ink-2);font-size:.69em;font-weight:600}
.siba-member-tag.warn{color:#b96a21;border-color:rgba(238,145,58,.25);background:rgba(238,145,58,.1)}
.siba-app[data-theme=dark] .siba-member-tag.warn{color:#ffb079}
.siba-member-history{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:11px;font-size:.72em;color:var(--hero-sub)}
.siba-member-history .siba-team-chip{background:color-mix(in srgb,var(--surface) 52%,transparent);color:var(--ink-2)}
.siba-member-actions{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex:none;position:relative;z-index:1}
.siba-member-updated{font-size:.68em;color:var(--hero-sub);white-space:nowrap}
.siba-member-loading{min-height:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;margin-top:18px;border-radius:22px;border:1px dashed var(--line-strong);color:var(--muted);font-size:.84em;text-align:center;padding:30px}
.siba-member-loading strong{color:var(--ink);font-weight:730;font-size:1.08em}
.siba-member-loading p{margin:0;max-width:430px;line-height:1.8;font-size:.93em}
.siba-member-sources{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:16px}
.siba-member-sourcenote{margin-left:auto;font-size:.7em;color:var(--faint)}
.siba-member-sectionhead{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:24px 0 12px}
.siba-member-sectionhead h3{margin:0;font-size:1.08em;font-weight:770;letter-spacing:-.01em;color:var(--ink)}
.siba-member-sectionhead h3 small{font-weight:550;font-size:.72em;color:var(--muted);margin-left:7px}
.siba-member-sectionhead .siba-btn{padding:7px 12px;font-size:.76em}
.siba-member-notice{margin-top:14px;display:flex;align-items:flex-start;gap:9px;padding:12px 15px;border-radius:14px;background:color-mix(in srgb,var(--warm) 8%,var(--surface));border:1px solid color-mix(in srgb,var(--warm) 23%,transparent);color:var(--ink-2);font-size:.78em;line-height:1.7}
.siba-member-notice svg{flex:none;margin-top:3px;color:var(--warm)}
.siba-member-notice strong{color:var(--ink);font-weight:720}
.siba-member-empty{min-height:280px}
.siba-crash{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:48px 24px}
.siba-crash-orb{width:64px;height:64px;border-radius:20px;display:grid;place-items:center;background:color-mix(in srgb,var(--danger,#e5484d) 12%,transparent);color:var(--danger,#e5484d);margin-bottom:4px}
.siba-crash h2{margin:0;font-size:1.35em;color:var(--ink);font-weight:750;letter-spacing:-.01em}
.siba-crash p{margin:0;max-width:460px;color:var(--muted);line-height:1.8;font-size:.88em}
.siba-crash code{max-width:min(92vw,620px);padding:8px 13px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line);color:var(--ink-2);font:12px/1.6 ui-monospace,Consolas,monospace;word-break:break-word;white-space:pre-wrap}
.siba-crash-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px}
@media(max-width:1040px){.siba-spot{width:270px}.siba-hero{padding:28px}.siba-count .hide-md{display:none}}
@media(max-width:860px){.siba-hero{flex-direction:column;gap:20px}.siba-spot{width:100%;align-self:stretch}.siba-stories{grid-template-columns:1fr}.siba-idolmeta{max-width:46%}.siba-brandsub{display:none}.siba-main{padding:20px 20px 44px}.siba-topin{padding:12px 20px}.siba-roster-overlay{padding:16px}.siba-roster-head{padding:20px 20px 16px}.siba-roster-body{padding:6px 20px 22px}.siba-roster-foot{padding:9px 20px}.siba-member-hero{align-items:flex-start;padding:24px 22px}.siba-member-actions{align-items:flex-end}.siba-roster-groupnote{display:none}}
@media(max-width:680px){.siba-actions{gap:6px}.siba-brand{gap:8px}.siba-count{display:none}.siba-btn.primary.gen{padding:8px 10px}.siba-main{padding:16px 14px 38px}.siba-hero{padding:24px 20px;border-radius:22px}.siba-hero h1{font-size:1.65em}.siba-stats{gap:14px}.siba-toolbar{gap:8px}.siba-search{flex:1 1 100%;min-width:0;margin-left:0}.siba-resultmeta{display:none}.siba-idolmeta{display:none}.siba-stories{gap:10px}.siba-story{padding:15px}.siba-modalhead{padding:20px 18px 0}.siba-modalsub{padding:7px 18px 0}.siba-modalbody{padding:14px 18px 8px}.siba-draft-leadline,.siba-draft-story{margin-left:0}.siba-modalfoot{padding:11px 14px}.siba-pop{right:-76px;width:262px}.siba-top{position:sticky}.siba-roster-long{display:none}.siba-roster-short{display:inline}.siba-btn.roster-entry{padding:8px 10px}.siba-roster-overlay{padding:0}.siba-roster{width:100%;height:100vh;max-height:none;border-radius:0;border:0}.siba-roster-head{padding:18px 16px 14px}.siba-roster-title h2{font-size:1.3em}.siba-roster-badge{width:40px;height:40px;border-radius:13px}.siba-roster-controls{gap:7px;margin-top:13px}.siba-roster-tabs{width:100%}.siba-roster-tabs button{flex:1;padding:7px 5px}.siba-roster-search{flex:1 1 100%;min-width:0}.siba-roster-body{padding:4px 14px 18px}.siba-roster-grid{grid-template-columns:1fr}.siba-roster-card{padding:15px}.siba-roster-foot{padding:8px 14px;font-size:.64em}.siba-member-hero{flex-direction:column;gap:14px;padding:20px 18px;border-radius:22px}.siba-avatar.member-big{width:88px;height:88px;border-radius:24px}.siba-member-name{font-size:1.55em}.siba-member-actions{flex-direction:row;align-items:center;width:100%;justify-content:space-between}.siba-member-sectionhead{margin-top:20px}.siba-member-sourcenote{margin-left:0;width:100%}}
@media(prefers-reduced-motion:reduce){.siba-app *,.siba-app *:before,.siba-app *:after{animation:none!important;transition:none!important}}
`;

    /* ------------------------------ helpers ------------------------------ */
    const pad2 = (n) => String(n).padStart(2, "0");
    function shDate(ts) { return new Date(Number(ts || Date.now()) + 8 * 3600e3); }
    function formatDateTime(ts) {
      if (!ts) return "—";
      const d = shDate(ts);
      return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
    }
    function formatShort(ts) {
      if (!ts) return "";
      const d = shDate(ts);
      return `${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
    }
    function relativeTime(ts, now) {
      if (!ts) return "";
      const diff = Math.max(0, now - Number(ts));
      if (diff < 60e3) return "刚刚";
      if (diff < 3600e3) return `${Math.floor(diff / 60e3)} 分钟前`;
      if (diff < 86400e3) return `${Math.floor(diff / 3600e3)} 小时前`;
      if (diff < 7 * 86400e3) return `${Math.floor(diff / 86400e3)} 天前`;
      const d = shDate(ts);
      return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
    }
    function countdown(ts, now) {
      if (!ts) return "--:--:--";
      const s = Math.max(0, Math.floor((Number(ts) - now) / 1000));
      return `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
    }
    function compactNumber(n) {
      const v = Number(n) || 0;
      if (v >= 1e8) return `${(v / 1e8).toFixed(v >= 1e9 ? 0 : 1)}亿`;
      if (v >= 1e4) return `${(v / 1e4).toFixed(v >= 1e5 ? 0 : 1)}万`;
      return String(v);
    }
    function greeting(now) {
      const hour = shDate(now).getUTCHours();
      if (hour < 6) return "夜深了";
      if (hour < 11) return "上午好";
      if (hour < 14) return "中午好";
      if (hour < 18) return "下午好";
      return "晚上好";
    }
    function sourceTone(id) { return SOURCE_TONE[id] || "ink"; }
    function sourceName(s) {
      const id = s?.sourceId || s?.id || "";
      return s?.sourceName || { bilibili: "B站", toutiao: "今日头条", so360: "360资讯", weibo: "微博", douyin: "抖音" }[id] || s?.name || id;
    }
    async function request(path, options) {
      const res = await fetch(API + path, { credentials: "same-origin", ...options });
      let json = null;
      try { json = await res.json(); } catch { /* non-json */ }
      if (!res.ok || json?.ok === false) throw new Error(json?.error || `请求失败（HTTP ${res.status}）`);
      return json;
    }
    async function postJson(path, body) {
      return request(path, { method: "POST", headers: { "content-type": "application/json", "x-dsh-siba-news": "1" }, body: JSON.stringify(body || {}) });
    }
    async function copyToClipboard(text) {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; }
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove();
      if (!ok) throw new Error("浏览器未允许复制，请检查剪贴板权限");
    }

    /* ---------------------------- components ---------------------------- */
    function Avatar({ idol, className = "siba-avatar" }) {
      const [failed, setFailed] = useState(false);
      if (!idol || failed || !idol.avatar) return h("span", { className: `${className} siba-avatar-fallback`, "aria-hidden": "true" }, String(idol?.name || "?").slice(0, 1));
      return h("img", { className, src: idol.avatar, alt: "", loading: "lazy", referrerPolicy: "no-referrer", onError: () => setFailed(true) });
    }

    function AppearancePanel({ appearance, onChange, onClose }) {
      const set = (patch) => onChange({ ...appearance, ...patch });
      return h("div", { className: "siba-pop", role: "dialog", "aria-label": "外观设置" },
        h("div", { className: "siba-pop-title" }, h(Icon, { name: "sparkles", size: 15 }), "外观设置"),
        h("div", { className: "siba-pop-label" }, "主题"),
        h("div", { className: "siba-seg", role: "group", "aria-label": "主题" },
          THEMES.map((t) => h("button", { key: t.id, type: "button", "aria-pressed": appearance.theme === t.id, onClick: () => set({ theme: t.id }) }, h(Icon, { name: t.icon, size: 14 }), t.label))),
        h("div", { className: "siba-pop-label" }, "字号"),
        h("div", { className: "siba-fontsize" },
          h("button", { type: "button", className: "siba-step", "aria-label": "减小字号", disabled: appearance.fontSize <= 13, onClick: () => set({ fontSize: Math.max(13, appearance.fontSize - 1) }) }, h(Icon, { name: "minus", size: 14 })),
          h("input", { type: "range", min: 13, max: 20, step: 1, value: appearance.fontSize, "aria-label": "界面字号", onChange: (e) => set({ fontSize: Number(e.target.value) || 16 }) }),
          h("span", { className: "siba-px" }, `${appearance.fontSize} px`),
          h("button", { type: "button", className: "siba-step", "aria-label": "增大字号", disabled: appearance.fontSize >= 20, onClick: () => set({ fontSize: Math.min(20, appearance.fontSize + 1) }) }, h(Icon, { name: "plus", size: 14 }))),
        h("div", { className: "siba-pop-label" }, "字体"),
        h("div", { className: "siba-fontchips", role: "group", "aria-label": "字体" },
          FONTS.map((f) => h("button", { key: f.id, type: "button", "aria-pressed": appearance.font === f.id, style: { fontFamily: f.stack }, onClick: () => set({ font: f.id }) }, f.label))),
        h("div", { className: "siba-pop-foot" },
          h("span", null, "设置仅保存在此浏览器"),
          h("button", { type: "button", className: "siba-linkbtn", onClick: () => onChange({ ...DEFAULT_APPEARANCE }) }, "恢复默认")));
    }

    function TopBar({ snap, now, appearance, setAppearance, appearanceOpen, setAppearanceOpen, onRefresh, onDraft, onRoster, memberMode = false }) {
      const wrapRef = useRef(null);
      useEffect(() => {
        if (!appearanceOpen) return undefined;
        const away = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setAppearanceOpen(false); };
        document.addEventListener("pointerdown", away, true);
        return () => document.removeEventListener("pointerdown", away, true);
      }, [appearanceOpen]);
      const refreshing = !memberMode && !!snap?.refreshing;
      const draftWorking = snap?.draftStatus === "working";
      const hasDraft = !!snap?.draft || draftWorking;
      const canDraft = memberMode ? snap?.status === "ready" && (snap?.items?.length || 0) > 0 : (snap?.groups?.length || 0) > 0;
      return h("header", { className: "siba-top" },
        h("div", { className: "siba-topin" },
          h("div", { className: "siba-brand" }, h(BrandMark, { size: 34 }),
            h("div", { className: "siba-brandtext" }, h("div", { className: "siba-brandname" }, "丝芭星闻"), h("div", { className: "siba-brandsub" }, "SIBA NEWS · 偶像动态编辑台"))),
          h("div", { className: "siba-actions" },
            memberMode
              ? h("span", { className: "siba-count", title: "正在按人物实时检索公开来源" }, h("span", { className: "dot" }), "实时人物追踪")
              : h("span", { className: "siba-count", title: "每 12 小时自动更新一轮" }, h("span", { className: "dot" }), h("span", { className: "hide-md" }, refreshing ? (snap?.refreshMessage || "正在刷新…") : "下次更新"), !refreshing && h("span", { className: "muted-strong" }, countdown(snap?.nextRefreshAt, now))),
            !memberMode ? h("button", { type: "button", className: "siba-iconbtn", title: refreshing ? "正在刷新" : "立即刷新", "aria-label": "立即刷新", disabled: refreshing, onClick: onRefresh }, h("span", { className: refreshing ? "siba-loader" : "", style: { display: "inline-flex" } }, h(Icon, { name: "refresh", size: 17 }))) : null,
            h("button", { type: "button", className: "siba-btn ghost roster-entry", title: "打开官方名册，查看全部成员", onClick: onRoster },
              h(Icon, { name: "users", size: 15 }), h("span", { className: "siba-roster-long" }, "官方名册"), h("span", { className: "siba-roster-short" }, "名册")),
            h("div", { className: "siba-appearance-wrap", ref: wrapRef },
              h("button", { type: "button", className: "siba-iconbtn", title: "外观设置", "aria-label": "外观设置：主题、字体与字号", "aria-expanded": appearanceOpen, onClick: () => setAppearanceOpen((v) => !v) }, h("span", { style: { fontWeight: 750, fontSize: "0.9em", letterSpacing: "-0.02em" } }, "Aa")),
              appearanceOpen && h(AppearancePanel, { appearance, onChange: setAppearance, onClose: () => setAppearanceOpen(false) })),
            h("button", { type: "button", className: "siba-btn primary gen", disabled: draftWorking || !canDraft, title: draftWorking ? "正在生成新闻稿" : memberMode ? (hasDraft ? "查看人物新闻稿" : "基于实时检索生成人物新闻稿") : hasDraft ? "查看本轮新闻稿" : "基于本轮动态生成新闻稿", onClick: onDraft },
              h(Icon, { name: draftWorking ? "refresh" : hasDraft ? "news" : "pen", size: 15, style: draftWorking ? { animation: "siba-spin 1s linear infinite" } : undefined }), draftWorking ? "正在撰稿…" : memberMode ? (hasDraft ? "查看人物稿" : "生成人物稿") : hasDraft ? "查看新闻稿" : "生成新闻稿"))),
        refreshing && h("div", { className: "siba-progress", "aria-hidden": "true" }));
    }

    function Hero({ snap, now }) {
      const groups = snap?.groups || [];
      const stats = snap?.stats || {};
      const top = groups[0];
      const story = top?.items?.[0];
      const stories = groups.reduce((n, g) => n + (g.items?.length || 0), 0);
      const aiReady = snap?.ai?.status === "ready" || snap?.ai?.status === "partial";
      return h("section", { className: "siba-hero", "aria-label": "本期概览" },
        h("div", { className: "siba-hero-left" },
          h("span", { className: "siba-eyebrow" }, h(Icon, { name: "sparkles", size: 13 }), `${aiReady ? "AI 编辑梳理" : "持续追踪"} · 每 12 小时更新一轮`),
          h("h1", null, `${greeting(now)}，来看看谁有了新动态。`),
          h("p", null, "把 SNH48 GROUP 的舞台、作品与讨论，收进每位偶像的一页。只整理公开信息，每条都附原帖。"),
          h("div", { className: "siba-stats" },
            h("div", { className: "siba-stat" }, h("strong", null, groups.length), h("span", null, "位偶像有新动态")),
            h("div", { className: "siba-stat" }, h("strong", null, stories), h("span", null, "条精选内容")),
            h("div", { className: "siba-stat" }, h("strong", null, stats.sessionsCount || 0), h("span", null, "场官方近期日程")),
            h("div", { className: "siba-stat" }, h("strong", null, snap?.round ? `#${snap.round}` : "—"), h("span", null, "追踪轮次")))),
        story ? h("a", { className: "siba-spot", href: story.url, target: "_blank", rel: "noopener noreferrer", title: "查看本期焦点原帖" },
          h("span", { className: "siba-spot-label" }, h(Icon, { name: "flame", size: 13 }), "此刻焦点"),
          h("strong", { className: "siba-spot-title" }, story.title),
          h("span", { className: "siba-spot-sum" }, story.summary),
          h("span", { className: "siba-spot-foot" },
            h("span", { className: "siba-spot-idol" }, h(Avatar, { idol: top.idol, className: "" }), top.idol?.name, top.performance ? ` · ${top.performance.label}` : ""),
            h(Icon, { name: "arrow", size: 14 }))) : null);
    }

    function StoryCard({ story, now }) {
      const tone = sourceTone(story.sourceId);
      const m = story.metrics || {};
      const metric = story.sourceId === "bilibili" && Number(m.play) > 0 ? `${compactNumber(m.play)} 播放` : (story.sourceId === "toutiao" && Number(m.read) > 0 ? `${compactNumber(m.read)} 阅读` : "");
      return h("article", { className: "siba-story" },
        h("div", { className: "siba-story-top" },
          h("span", { className: `siba-badge ${tone}` }, h(Icon, { name: SOURCE_ICON[story.sourceId] || "news", size: 11 }), sourceName(story)),
          h("span", { className: "siba-story-time", title: formatDateTime(story.publishedAt) }, relativeTime(story.publishedAt, now)),
          metric && h("span", { className: "siba-story-metric" }, metric)),
        h("h4", null, story.title),
        h("p", { className: "siba-story-sum" }, story.summary || story.excerpt || "打开原帖查看详情。"),
        h("div", { className: "siba-story-foot" },
          h("span", { className: "siba-ai-tag" }, h(Icon, { name: story.summaryMode === "ai" ? "sparkles" : "news", size: 12 }), story.summaryMode === "ai" ? "AI 摘要 · 以原帖为准" : "依据原文整理"),
          h("a", { className: "siba-origin", href: story.url, target: "_blank", rel: "noopener noreferrer", title: "打开来源原帖" }, "查看原帖", h(Icon, { name: "arrow", size: 12 }))));
    }

    function IdolSection({ group, now }) {
      const idol = group.idol || {};
      const perf = group.performance;
      const teamText = idol.bucket === "honor"
        ? `${idol.group} · 荣誉毕业生`
        : idol.bucket === "alumni"
          ? [idol.group, idol.team].filter(Boolean).join(" · ")
          : idol.isPrep
            ? [idol.group, idol.team || "预备生"].filter(Boolean).join(" · ")
            : [idol.group, idol.team ? `Team ${idol.team}` : ""].filter(Boolean).join(" · ");
      return h("section", { className: "siba-idol", "aria-label": `${idol.name}的动态` },
        h("div", { className: "siba-idolhead" },
          h(Avatar, { idol }),
          h("div", { style: { minWidth: 0 } },
            h("div", { className: "siba-idolname" }, idol.name, idol.ranking ? h("span", { className: "siba-rank" }, `总选 #${idol.ranking}`) : null),
            h("div", { className: "siba-idolteam" }, teamText, idol.alsoIn?.length ? ` · 兼任 ${idol.alsoIn.join("、")}` : "")),
          perf ? h("div", { className: "siba-idolmeta", title: `${perf.label}：${perf.title}` },
            h("span", { className: `siba-perf ${perf.kind === "personal" ? "personal" : ""}` }, h(Icon, { name: "calendar", size: 12 }), perf.label, " · ", perf.timeText),
            h("span", { className: "siba-perf-title" }, perf.title)) : null),
        h("div", { className: "siba-stories" }, (group.items || []).map((it) => h(StoryCard, { key: it.id, story: it, now }))));
    }

    function DraftModal({ snap, open, onClose, onRegenerate, copied, onCopy, copyError, memberMode = false, subjectName = "" }) {
      const status = snap?.draftStatus || "idle";
      const draft = snap?.draft;
      const working = status === "working";
      useEffect(() => {
        if (!open) return undefined;
        const key = (e) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", key);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { document.removeEventListener("keydown", key); document.body.style.overflow = prev; };
      }, [open]);
      if (!open) return null;
      return h("div", { className: "siba-overlay", onMouseDown: (e) => { if (e.target === e.currentTarget) onClose(); } },
        h("section", { className: "siba-modal", role: "dialog", "aria-modal": "true", "aria-label": memberMode ? "人物新闻稿" : "新闻稿", style: { color: "var(--ink)" } },
          h("div", { className: "siba-modalhead" },
            h("div", { style: { flex: 1, minWidth: 0 } },
              h("div", { className: "siba-modaleyebrow" }, h(Icon, { name: "pen", size: 13 }), working ? "AI 撰稿中" : draft ? (draft.mode === "ai" ? "AI 新闻稿" : "基础版新闻稿") : "新闻稿"),
              h("h2", null, working ? (memberMode ? `正在为${subjectName || " TA "}撰写最新新闻稿…` : "正在为你撰写新闻稿…") : draft ? draft.title : "新闻稿暂不可用")),
            h("button", { type: "button", className: "siba-modalclose", "aria-label": "关闭新闻稿", onClick: onClose }, h(Icon, { name: "close", size: 18 }))),
          working ? h("div", { className: "siba-draft-state" },
            h("div", { className: "penorb" }, h(Icon, { name: "pen", size: 25 })),
            h("h3", null, memberMode ? "正在实时梳理公开动态" : "正在梳理本轮动态"),
            h("p", null, memberMode ? "正在检索各平台的最新相关报道，提炼标题、组织导语并按事实边界成稿，通常会花几十秒。关闭窗口不会中断，写完后可以回来查看。" : "正在提炼标题、组织导语并按偶像成稿，通常会花几十秒。关闭窗口不会中断，写完后可以回来查看。"))
            : !draft ? h("div", { className: "siba-draft-state error" },
              h("div", { className: "penorb" }, h(Icon, { name: "alert", size: 25 })),
              h("h3", null, "这次没有生成成功"),
              h("p", null, snap?.draftError || "请稍后重试，或先刷新一轮动态。"),
              h("button", { type: "button", className: "siba-btn primary", style: { marginTop: 10 }, onClick: onRegenerate }, h(Icon, { name: "refresh", size: 14 }), "再试一次"))
            : h(React.Fragment, null,
              h("div", { className: "siba-modalsub" },
                h(Icon, { name: "clock", size: 12 }),
                h("span", null, formatDateTime(draft.generatedAt), " · ", draft.mode === "ai" ? "AI 辅助撰写" : "规则整理", draft.model ? ` · ${draft.model}` : "", memberMode ? " · 实时人物专题" : ` · 第 ${draft.round} 轮`),
                h("span", null)),
              h("div", { className: "siba-modalbody", style: { lineHeight: 1.85 } },
                draft.notice ? h("div", { className: "siba-draft-notice" }, draft.notice) : null,
                h("div", { className: "siba-draft-lead" }, draft.intro),
                (draft.sections || []).map((sec) => h("div", { key: sec.sid, className: "siba-draft-sec" },
                  h("div", { className: "siba-draft-sechead" }, h(Avatar, { idol: { name: sec.name, avatar: sec.avatar }, className: "siba-avatar" }), h("span", null, sec.name, " ", h("small", null, sec.teamLabel))),
                  sec.lead ? h("p", { className: "siba-draft-leadline" }, sec.lead) : null,
                  (sec.stories || []).map((st) => h("div", { key: st.id, className: "siba-draft-story" },
                    h("b", null, st.title), h("p", null, st.summary), h("small", null, "来源：", st.sources))))),
                h("div", { className: "siba-draft-disclaimer" }, draft.disclaimer)),
              h("div", { className: "siba-modalfoot" },
                h("span", { className: "count" }, `约 ${String(draft.plainText || "").replace(/\s+/g, "").length} 字`),
                h("button", { type: "button", className: "siba-btn ghost", disabled: working, onClick: onRegenerate }, h(Icon, { name: "reset", size: 14 }), "重新生成"),
                h("button", { type: "button", className: `siba-btn primary ${copied ? "copied" : ""}`, onClick: onCopy }, h(Icon, { name: copied ? "check" : "copy", size: 14 }), copied ? "已复制全文" : "复制全文")),
              copyError ? h("div", { style: { padding: "0 24px 10px", color: "var(--danger)", fontSize: "0.74em" } }, copyError) : null)));
    }

    function EmptyState({ title, text, action }) {
      return h("div", { className: "siba-empty" },
        h("span", { className: "siba-empty-icon" }, h(Icon, { name: "inbox", size: 25 })),
        h("h3", null, title), h("p", null, text), action || null);
    }

    const ROSTER_PAGE = 18;
    const ROSTER_TABS = [
      { id: "all", label: "全部" },
      { id: "active", label: "现役" },
      { id: "graduated", label: "毕业" },
    ];
    const GROUP_ORDER = { SNH48: 0, GNZ48: 1, BEJ48: 2, CKG48: 3, CGT48: 4, SHY48: 5, IDFT: 6 };

    function rosterAffiliation(idol) {
      if (idol.bucket === "active") {
        const labels = (idol.currentTeams || []).map((t) => t.label);
        if (labels.length) return labels.join(" / ");
        return [idol.group, idol.team && idol.team !== idol.group ? (idol.team.startsWith("Team") ? idol.team : `Team ${idol.team}`) : ""].filter(Boolean).join(" · ");
      }
      if (idol.bucket === "honor") return `${idol.group || "SNH48 GROUP"} · 荣誉毕业生`;
      return [idol.group, idol.team && idol.team !== "历届成员档案" ? (idol.team.startsWith("Team") ? idol.team : `Team ${idol.team}`) : ""].filter(Boolean).join(" · ") || idol.bucketLabel || "历届成员档案";
    }

    function TeamChips({ idol }) {
      const former = idol.formerTeams || [];
      if (!former.length) return h("span", { className: "siba-teamchip-empty" }, idol.bucket === "active" ? "暂无转组记录" : "官方经历未载明");
      return former.map((t, i) => h("span", { key: `${t.group}-${t.team}-${i}`, className: "siba-team-chip", title: t.date ? `${t.date} ${t.action || ""}` : t.label },
        t.label, t.date ? h("small", null, `${t.date} ${t.action || ""}`) : null));
    }

    function RosterCard({ idol, onSelect }) {
      const graduated = idol.bucket !== "active";
      const ribbonClass = graduated ? "graduated" : idol.isPrep ? "prep" : "active";
      const ribbonText = graduated ? (idol.bucket === "honor" ? "荣誉毕业生" : "已毕业") : idol.isPrep ? "预备生" : "现役";
      const na = "官方未载明";
      const facts = [
        { label: "生日", value: idol.birthday || na, icon: "calendar" },
        { label: "出道时间", value: idol.joinDay || na, icon: "star" },
        graduated
          ? { label: "毕业时间", value: idol.graduationDay || na, icon: "clock" }
          : { label: "星座", value: idol.zodiac || na, icon: "sparkles" },
        { label: "所属期数", value: idol.pname || na, icon: "users" },
      ];
      return h("button", { type: "button", className: "siba-roster-card", onClick: () => onSelect(idol), "aria-label": `${idol.name}，${ribbonText}，点击查看实时动态与新闻稿`, title: `查看${idol.name}的最新动态` },
        h("div", { className: "siba-roster-cardtop" },
          h(Avatar, { idol, className: "siba-avatar roster-avatar" }),
          h("div", { className: "siba-roster-who" },
            h("div", { className: "siba-roster-name" }, idol.name, h("span", { className: `siba-ribbon ${ribbonClass}` }, ribbonText)),
            h("span", { className: "siba-roster-nick" }, "昵称：", idol.nickname || "官方未载明")),
          ),
        h("div", { className: "siba-roster-affil" }, h(Icon, { name: "pin", size: 12 }), rosterAffiliation(idol), idol.sid ? h("small", null, `No.${idol.sid}`) : null),
        h("div", { className: "siba-facts" }, facts.map((f) => h("div", { key: f.label, className: "siba-fact" },
          h("div", { className: "siba-fact-label" }, h(Icon, { name: f.icon, size: 11 }), f.label),
          h("div", { className: `siba-fact-value ${f.value === na ? "na" : ""}` }, f.value)))),
        h("div", { className: "siba-roster-teams" },
          h("div", { className: "siba-roster-teams-label" }, h(Icon, { name: "users", size: 11 }), "曾经的队伍"),
          h("div", { className: "siba-chip-list" }, h(TeamChips, { idol }))),
        h("div", { className: "siba-roster-cta" },
          h("span", { className: "siba-roster-live" }, h(Icon, { name: "sparkles", size: 12 }), "实时人物追踪"),
          h("span", null, "最新动态与新闻稿", h(Icon, { name: "arrow", size: 12 }))));
    }

    function RosterExplorer({ open, roster, loading = false, error = "", onRetry, onClose, onMember, onPublic }) {
      const [q, setQ] = useState("");
      const [tab, setTab] = useState("all");
      const [limits, setLimits] = useState({ active: ROSTER_PAGE, graduated: ROSTER_PAGE });
      const searchRef = useRef(null);
      useEffect(() => {
        if (!open) return undefined;
        setQ("");
        setTab("all");
        setLimits({ active: ROSTER_PAGE, graduated: ROSTER_PAGE });
        const key = (e) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", key);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const timer = setTimeout(() => { try { searchRef.current?.focus(); } catch { /* ignore */ } }, 60);
        return () => { clearTimeout(timer); document.removeEventListener("keydown", key); document.body.style.overflow = prev; };
      }, [open]);
      useEffect(() => { setLimits({ active: ROSTER_PAGE, graduated: ROSTER_PAGE }); }, [q, tab]);

      const groups = useMemo(() => {
        const order = (idol) => [GROUP_ORDER[idol.group] ?? 9, String(idol.pinyin || idol.name || "")];
        const sorted = (roster || []).slice().sort((a, b) => {
          const A = order(a), B = order(b);
          return A[0] - B[0] || A[1].localeCompare(B[1], "zh-Hans-CN");
        });
        return { active: sorted.filter((m) => m.bucket === "active"), graduated: sorted.filter((m) => m.bucket !== "active"), all: sorted };
      }, [roster]);
      const term = q.trim().toLowerCase();
      const tokens = term ? term.split(/\s+/).filter(Boolean) : [];
      const matched = useMemo(() => {
        if (!tokens.length) return groups;
        const match = (idol) => {
          const hay = [
            idol.name, idol.nickname, idol.pinyin, idol.abbr, idol.sid, idol.group, idol.team, idol.teamLabel, idol.pname,
            idol.birthday, idol.joinDay, idol.graduationDay, idol.birthplace,
            ...(idol.currentTeams || []).map((t) => t.label),
            ...(idol.formerTeams || []).map((t) => `${t.label} ${t.date} ${t.action}`),
          ].join(" ").toLowerCase();
          const compact = hay.replace(/\s+/g, "");
          return tokens.every((t) => hay.includes(t) || compact.includes(t));
        };
        return { active: groups.active.filter(match), graduated: groups.graduated.filter(match), all: [] };
      }, [groups, term]);

      if (!open) return null;
      const counts = { all: groups.all.length, active: groups.active.length, graduated: groups.graduated.length };
      const hitCount = matched.active.length + matched.graduated.length;
      const showActive = tab !== "graduated";
      const showGraduated = tab !== "active";
      const noHits = (!showActive || !matched.active.length) && (!showGraduated || !matched.graduated.length);
      const totalAll = groups.all.length;
      const prepCount = groups.active.filter((m) => m.isPrep).length;
      const honorCount = groups.graduated.filter((m) => m.bucket === "honor").length;
      const alumniCount = groups.graduated.filter((m) => m.bucket === "alumni").length;
      const loadingRoster = (loading || !roster) && !totalAll;
      const renderGroup = (kind, list, title, note) => {
        if (!list.length) return null;
        const shown = list.slice(0, limits[kind]);
        return h("section", { key: kind, className: `siba-roster-group ${kind === "graduated" ? "graduated" : ""}`, "aria-label": title },
          h("div", { className: "siba-roster-grouphd" }, h("span", { className: "siba-roster-groupdot" }), h("h3", null, title), h("span", { className: "siba-roster-groupcount" }, `${list.length} 位`), h("span", { className: "siba-roster-groupnote" }, note)),
          h("div", { className: "siba-roster-grid" }, shown.map((m) => h(RosterCard, { key: m.sid || m.name, idol: m, onSelect: onMember }))),
          list.length > shown.length ? h("div", { className: "siba-roster-more" }, h("button", { type: "button", onClick: () => setLimits((v) => ({ ...v, [kind]: v[kind] + ROSTER_PAGE })) }, `展开更多${kind === "active" ? "现役" : "毕业"}成员（还有 ${list.length - shown.length} 位）`)) : null);
      };
      return h("div", { className: "siba-roster-overlay", onMouseDown: (e) => { if (e.target === e.currentTarget) onClose(); } },
        h("section", { className: "siba-roster", role: "dialog", "aria-modal": "true", "aria-label": "丝芭官方名册" },
          h("div", { className: "siba-roster-head" },
            h("div", { className: "siba-roster-top" },
              h("span", { className: "siba-roster-badge" }, h(Icon, { name: "users", size: 23 })),
              h("div", { className: "siba-roster-title" },
                h("div", { className: "siba-roster-kicker" }, h(Icon, { name: "star", size: 11 }), "OFFICIAL ROSTER · 官方名册"),
                h("h2", null, "丝芭官方名册"),
                h("p", { className: "siba-roster-sub" }, "按现役与毕业分组浏览全部在册成员。点击任意成员卡片，即可实时追踪 TA 的最新公开动态并生成人物新闻稿。")),
              h("button", { type: "button", className: "siba-iconbtn", "aria-label": "关闭官方名册", title: "关闭（Esc）", onClick: onClose }, h(Icon, { name: "close", size: 18 }))),
            h("div", { className: "siba-roster-counts" },
              loadingRoster ? h("span", { className: "siba-roster-total" }, h(Icon, { name: "users", size: 12 }), "正在读取官方名册…")
                : h(React.Fragment, null,
                  h("span", { className: "siba-roster-total" }, h(Icon, { name: "users", size: 12 }), `官方在册 ${totalAll} 位`),
                  h("span", { className: "siba-roster-total" }, `现役 ${counts.active} 位${prepCount ? ` · 含预备生 ${prepCount} 位` : ""}`),
                  h("span", { className: "siba-roster-total" }, `毕业 ${counts.graduated} 位 · 荣誉毕业 ${honorCount} · 历届档案 ${alumniCount}`))),
            h("div", { className: "siba-roster-controls" },
              h("div", { className: "siba-roster-tabs", role: "group", "aria-label": "按成员状态查看名册" },
                ROSTER_TABS.map((t) => h("button", { key: t.id, type: "button", "aria-pressed": tab === t.id, onClick: () => setTab(t.id) }, t.label, h("span", null, loadingRoster ? "…" : counts[t.id])))),
              h("div", { className: "siba-roster-search" }, h(Icon, { name: "search", size: 17 }),
                h("input", { ref: searchRef, type: "search", value: q, placeholder: "搜索姓名、昵称、拼音、期数或曾属队伍…", "aria-label": "搜索官方名册", onChange: (e) => setQ(e.target.value) }),
                !q ? h("span", { className: "hint" }, "支持拼音") : null,
                q ? h("button", { type: "button", className: "clear", "aria-label": "清空名册搜索", onClick: () => { setQ(""); try { searchRef.current?.focus(); } catch { /* ignore */ } } }, h(Icon, { name: "close", size: 14 })) : null))),
          h("div", { className: "siba-roster-body" },
            term ? h("div", { className: "siba-roster-counts", style: { marginTop: 10 } }, h("span", { className: "siba-roster-total" }, `“${q.trim()}” 匹配到 ${hitCount} 位成员`)) : null,
            loadingRoster ? h("div", { className: "siba-roster-empty", role: "status" },
              h("span", { className: "siba-roster-empty-icon" }, h(Icon, { name: "users", size: 25 })),
              h("h3", null, "正在读取丝芭官方名册"),
              h("p", null, "正在载入全部在册成员的头像与官方资料，请稍候…"))
              : error && !totalAll ? h("div", { className: "siba-roster-empty", role: "alert" },
                h("span", { className: "siba-roster-empty-icon" }, h(Icon, { name: "users", size: 25 })),
                h("h3", null, "官方名册暂时无法读取"),
                h("p", null, error),
                h("button", { type: "button", className: "siba-btn primary", style: { marginTop: 14 }, onClick: onRetry }, "重新载入官方名册"))
              : noHits ? h("div", { className: "siba-roster-empty" },
              h("span", { className: "siba-roster-empty-icon" }, h(Icon, { name: "search", size: 25 })),
              h("h3", null, q.trim() ? `官方名册中暂未找到「${q.trim()}」` : "这个分组暂时没有成员"),
              h("p", null, q.trim() ? "可以尝试姓名、昵称、拼音或曾属队伍。若 TA 是已离团的前辈或公开人物，也可以直接按姓名检索各平台的最新公开资讯。" : "切换其他状态分组，或清空搜索条件后再看看。"),
              q.trim().length >= 2 ? h("button", { type: "button", className: "siba-btn primary", onClick: () => onPublic(q.trim()) }, h(Icon, { name: "sparkles", size: 14 }), `检索「${q.trim()}」的最新公开资讯`) : null,
              q ? h("button", { type: "button", className: "siba-btn ghost", onClick: () => { setQ(""); setTab("all"); } }, "清空搜索，查看全部名册") : null)
              : h(React.Fragment, null,
                showActive ? renderGroup("active", matched.active, "现役成员", `官方在册 ${groups.active.length} 位${prepCount ? ` · 其中预备生 ${prepCount} 位` : ""}`) : null,
                showGraduated ? renderGroup("graduated", matched.graduated, "毕业成员", `荣誉毕业生 ${honorCount} 位 · 历届成员档案 ${alumniCount} 位`) : null)),
          h("div", { className: "siba-roster-foot" }, "名册、头像、生日、出道时间与队伍履历均来自丝芭官方公开成员资料；部分成员的毕业日期官方未载明，以官方最新发布为准。"),
        ));
    }

    function MemberNewsView({ target, record, now, onBack, onRefresh, onDraft, onRoster }) {
      const idol = record?.profile || target || {};
      const working = !record || record.status === "working";
      const items = record?.items || [];
      const ready = record?.status === "ready" && items.length > 0;
      const graduated = idol.bucket && idol.bucket !== "active";
      const ribbonClass = graduated ? "graduated" : idol.isPrep ? "prep" : "active";
      const ribbonText = !idol.official ? "公开人物检索" : graduated ? (idol.bucket === "honor" ? "荣誉毕业生" : "已毕业") : idol.isPrep ? "预备生" : "官方在册 · 现役";
      const draft = record?.draft;
      return h(React.Fragment, null,
        h("button", { type: "button", className: "siba-member-back", onClick: onBack }, h(Icon, { name: "arrow", size: 13 }), "返回星闻首页"),
        h("section", { className: "siba-member-hero", "aria-label": `${idol.name || ""}人物专题` },
          h(Avatar, { idol, className: "siba-avatar member-big" }),
          h("div", { className: "siba-member-info" },
            h("div", { className: "siba-member-kicker" }, h(Icon, { name: "sparkles", size: 12 }), "人物实时专题 · FOCUS"),
            h("h1", { className: "siba-member-name" }, idol.name || "正在读取人物资料", idol.nickname ? h("small", null, "昵称 · ", idol.nickname) : null),
            h("div", { className: "siba-member-affil" }, idol.official ? rosterAffiliation(idol) : "公开资讯关键词检索 · 未收录于官方在册名册", idol.pname && idol.official ? ` · ${idol.pname}` : ""),
            h("div", { className: "siba-member-tags" },
              h("span", { className: `siba-ribbon ${idol.official ? ribbonClass : "graduated"}` }, ribbonText),
              idol.official && idol.birthday ? h("span", { className: "siba-member-tag" }, h(Icon, { name: "calendar", size: 11 }), "生日 ", idol.birthday) : null,
              idol.official && idol.joinDay ? h("span", { className: "siba-member-tag" }, h(Icon, { name: "star", size: 11 }), "出道 ", idol.joinDay) : null,
              idol.official && graduated && idol.graduationDay ? h("span", { className: "siba-member-tag" }, h(Icon, { name: "clock", size: 11 }), "毕业 ", idol.graduationDay) : null,
              idol.official && graduated && !idol.graduationDay ? h("span", { className: "siba-member-tag warn" }, "毕业日期官方未载明") : null),
            idol.official && (idol.formerTeams || []).length ? h("div", { className: "siba-member-history" }, h("span", null, "曾属队伍"), h("div", { className: "siba-chip-list" }, h(TeamChips, { idol }))) : null),
          h("div", { className: "siba-member-actions" },
            record?.readyAt ? h("span", { className: "siba-member-updated" }, `检索于 ${formatShort(record.readyAt)}` ) : null,
            h("button", { type: "button", className: "siba-btn ghost", disabled: working, title: "重新实时抓取各平台最新公开内容", onClick: onRefresh },
              h(Icon, { name: "refresh", size: 14, style: working ? { animation: "siba-spin 1s linear infinite" } : undefined }), working ? "正在检索…" : "刷新最新动态"))),
        record?.official === false ? h("div", { className: "siba-member-notice" }, h(Icon, { name: "alert", size: 16 }),
          h("span", null, h("strong", null, record.notice || "未在官方名册中找到该姓名。"), " 以下内容按公开关键词实时检索，同名人物可能存在误匹配，不代表身份确认或官方资料；请以原帖为准。")) : null,
        record?.sourceReports?.length ? h("div", { className: "siba-member-sources", "aria-label": "实时检索来源状态" },
          record.sourceReports.map((s) => h("span", { key: s.id, className: `siba-sourcechip ${s.status === "error" ? "bad" : s.status === "working" || s.status === "idle" ? "idle" : ""}`, title: s.message || s.name }, h("i"), s.name, s.scanned > 0 ? ` · 扫描 ${s.scanned}` : "", s.kept > 0 ? ` · 保留 ${s.kept}` : s.status === "error" ? " · 暂不可用" : s.status === "degraded" ? " · 暂无结果" : "")),
          h("span", { className: "siba-member-sourcenote" }, h(Icon, { name: "clock", size: 12 }), " 实时检索 · 结果留存 10 分钟")) : null,
        record?.ai && record.ai.status !== "ready" && record.ai.status !== "working" && record.ai.message ? h("div", { className: "siba-member-notice" }, h(Icon, { name: "alert", size: 16 }), h("span", null, h("strong", null, "AI 摘要未完全启用："), record.ai.message, " 已保留原始公开信息供你核对。")) : null,
        working ? h("div", { className: "siba-member-loading" },
          h("span", { className: "siba-siba-loader siba-loader" }, h(Icon, { name: "refresh", size: 24 })),
          h("strong", null, record ? `正在实时检索「${idol.name}」的最新动态…` : `正在连接「${idol.name}」的实时检索…`),
          h("p", null, "正在并行查询 B站、今日头条与 360资讯，并按人物相关性、时效与内容质量筛选。若模型可用，还会逐条提炼摘要；请稍等片刻。"))
          : record?.status === "error" ? h("div", { className: "siba-member-loading" },
            h("span", { className: "siba-empty-icon", style: { marginBottom: 0 } }, h(Icon, { name: "alert", size: 24 })),
            h("strong", null, "这次实时检索没有完成"),
            h("p", null, record.error || "公开来源暂时不可用，请稍后重试。"),
            h("button", { type: "button", className: "siba-btn primary", style: { marginTop: 8 }, onClick: onRefresh }, h(Icon, { name: "refresh", size: 14 }), "重新检索"))
          : !ready ? h("div", { className: "siba-member-loading" },
            h("strong", null, `暂未找到「${idol.name}」的最新相关动态`),
            h("p", null, "已实时检索各公开来源，但最近一轮没有符合条件的内容。可以稍后刷新动态，或检查姓名是否准确。"),
            h("button", { type: "button", className: "siba-btn primary", style: { marginTop: 8 }, onClick: onRefresh }, h(Icon, { name: "refresh", size: 14 }), "重新检索"))
          : h(React.Fragment, null,
            h("div", { className: "siba-member-sectionhead" },
              h("h3", null, "最新相关动态", h("small", null, `${items.length} 条 · 按发布时间由新到旧`)),
              h("button", { type: "button", className: "siba-btn primary", disabled: record.draftStatus === "working", onClick: onDraft },
                h(Icon, { name: draft ? "news" : "pen", size: 14 }), record.draftStatus === "working" ? "正在撰写人物稿…" : draft ? "查看人物新闻稿" : "一键生成人物新闻稿")),
            h("div", { className: "siba-stories" }, items.map((it) => h(StoryCard, { key: it.id, story: it, now })))),
        h("footer", { className: "siba-foot" },
          h("span", null, h("strong", null, "关于人物检索："), "动态由公开平台按人物姓名实时检索并筛选，可能包含粉丝创作、旧闻转载或同名信息，不代表身份确认、偶像或平台立场；请以官方发布及原帖为准。"),
          h("span", null, h("strong", null, "关于新闻稿："), "人物新闻稿由 AI 或规则根据本轮检索结果整理，可能存在遗漏或偏差，发布前请核对原帖。")));
    }

    /* ------------------------------- app ------------------------------- */
    function SibaNewsPage() {
      const [snap, setSnap] = useState(null);
      const [bootError, setBootError] = useState("");
      const [netError, setNetError] = useState("");
      const [appearance, setAppearance] = useState(readAppearance);
      const [appearanceOpen, setAppearanceOpen] = useState(false);
      const [systemDark, setSystemDark] = useState(() => { try { return !!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches; } catch { return true; } });
      const [now, setNow] = useState(Date.now);
      const [bucket, setBucket] = useState("all");
      const [team, setTeam] = useState("all");
      const [query, setQuery] = useState("");
      const [visible, setVisible] = useState(PAGE_SIZE);
      const [draftOpen, setDraftOpen] = useState(false);
      const [copied, setCopied] = useState(false);
      const [copyError, setCopyError] = useState("");
      const [rosterOpen, setRosterOpen] = useState(false);
      const [rosterData, setRosterData] = useState([]);
      const [rosterLoading, setRosterLoading] = useState(false);
      const [rosterError, setRosterError] = useState("");
      const [rosterNonce, setRosterNonce] = useState(0);
      const [memberTarget, setMemberTarget] = useState(null);
      const [memberRecord, setMemberRecord] = useState(null);
      const [memberDraftOpen, setMemberDraftOpen] = useState(false);
      const [memberCopied, setMemberCopied] = useState(false);
      const [memberCopyError, setMemberCopyError] = useState("");
      const [toast, setToast] = useState("");
      const toastTimer = useRef(null);
      const aliveRef = useRef(true);
      const loadedRef = useRef(false);
      const snapRef = useRef(null);
      const memberRef = useRef(null);
      const memberReqRef = useRef(0);
      snapRef.current = snap;

      const notify = (msg) => { setToast(msg); if (toastTimer.current) clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 2600); };
      useEffect(() => { aliveRef.current = true; return () => { aliveRef.current = false; if (toastTimer.current) clearTimeout(toastTimer.current); }; }, []);

      const fetchSnapshot = async () => {
        try {
          const j = await request("/state", { headers: { accept: "application/json" } });
          if (!aliveRef.current) return;
          setSnap(j.state); loadedRef.current = true; setBootError(""); setNetError("");
        } catch (err) {
          if (!aliveRef.current) return;
          const msg = err instanceof Error ? err.message : String(err);
          if (loadedRef.current) setNetError(msg); else setBootError(msg);
        }
      };
      useEffect(() => {
        fetchSnapshot();
        const id = setInterval(fetchSnapshot, 2800);
        return () => clearInterval(id);
      }, []);
      useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
      useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance)); } catch { /* ignore */ }
      }, [appearance]);
      useEffect(() => {
        let mq;
        try { mq = window.matchMedia("(prefers-color-scheme: dark)"); } catch { return undefined; }
        const fn = (e) => setSystemDark(!!e.matches);
        if (mq.addEventListener) mq.addEventListener("change", fn); else mq.addListener?.(fn);
        return () => { if (mq.removeEventListener) mq.removeEventListener("change", fn); else mq.removeListener?.(fn); };
      }, []);
      useEffect(() => { setVisible(PAGE_SIZE); }, [bucket, team, query]);
      useEffect(() => { setCopied(false); setCopyError(""); }, [snap?.draft?.generatedAt]);
      useEffect(() => { setMemberCopied(false); setMemberCopyError(""); }, [memberRecord?.draft?.generatedAt]);
      useEffect(() => {
        if (!rosterOpen) return undefined;
        let stopped = false;
        if (!rosterData.length) setRosterLoading(true);
        setRosterError("");
        request("/roster", { headers: { accept: "application/json" } }).then((j) => {
          if (stopped || !aliveRef.current) return;
          setRosterData(Array.isArray(j.roster) ? j.roster : []);
          setRosterLoading(false);
        }).catch((err) => {
          if (stopped || !aliveRef.current) return;
          setRosterLoading(false);
          setRosterError(err instanceof Error ? err.message : String(err));
        });
        return () => { stopped = true; };
      }, [rosterOpen, rosterNonce]);
      useEffect(() => {
        const key = memberRecord?.key;
        const pending = memberRecord?.status === "working" || memberRecord?.draftStatus === "working";
        if (!memberTarget || !key || !pending) return undefined;
        let stopped = false;
        const poll = async () => {
          try {
            const j = await request(`/member-news?key=${encodeURIComponent(key)}`, { headers: { accept: "application/json" } });
            if (!stopped && aliveRef.current && j.record && memberRef.current?.key === key) {
              memberRef.current = j.record;
              setMemberRecord(j.record);
            }
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            if (!stopped && aliveRef.current && memberRef.current?.key === key && (msg.includes("过期") || msg.includes("不存在"))) {
              const cur = memberRef.current;
              const next = { ...cur, status: cur.status === "working" ? "error" : cur.status, error: cur.status === "working" ? msg : cur.error, draftStatus: cur.draftStatus === "working" ? "error" : cur.draftStatus, draftError: cur.draftStatus === "working" ? msg : cur.draftError };
              memberRef.current = next;
              setMemberRecord(next);
            }
          }
        };
        poll();
        const id = setInterval(poll, 1600);
        return () => { stopped = true; clearInterval(id); };
      }, [memberTarget?.name, memberRecord?.key, memberRecord?.status, memberRecord?.draftStatus]);

      const resolvedTheme = appearance.theme === "auto" ? (systemDark ? "dark" : "light") : appearance.theme;
      const fontStack = FONTS.find((f) => f.id === appearance.font)?.stack || FONTS[0].stack;
      const groups = snap?.groups || [];

      const counts = useMemo(() => {
        const c = { all: groups.length, active: 0, honor: 0, alumni: 0, teams: {} };
        for (const g of groups) { const b = g.idol?.bucket; if (b in c) c[b]++; const code = g.idol?.group || ""; c.teams[code] = (c.teams[code] || 0) + 1; }
        return c;
      }, [groups]);
      useEffect(() => { if (team !== "all" && !counts.teams[team]) setTeam("all"); }, [counts, team]);

      const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return groups.filter((g) => {
          const idol = g.idol || {};
          if (bucket !== "all" && idol.bucket !== bucket) return false;
          if (team !== "all" && idol.group !== team) return false;
          if (!q) return true;
          if (`${idol.name} ${idol.group} ${idol.team} ${idol.pinyin || ""}`.toLowerCase().includes(q)) return true;
          return (g.items || []).some((it) => `${it.title} ${it.summary} ${it.excerpt || ""} ${(it.sources || []).map((s) => s.name).join(" ")}`.toLowerCase().includes(q));
        });
      }, [groups, bucket, team, query]);
      const shown = filtered.slice(0, visible);

      const handleRefresh = async () => {
        if (snapRef.current?.refreshing) return;
        try { const j = await postJson("/refresh", {}); if (j.state) setSnap(j.state); notify("已开始刷新，稍候呈现新动态"); }
        catch (err) { notify(`刷新失败：${err.message}`); }
      };
      const openDraft = async () => {
        const cur = snapRef.current;
        if (cur?.draftStatus === "working") { setDraftOpen(true); return; }
        setDraftOpen(true);
        if (cur?.draft && cur.draftStatus === "ready" && cur.draft.round === cur.round) return;
        try { const j = await postJson("/draft", { force: false }); if (j.state) setSnap(j.state); }
        catch (err) { notify(`生成失败：${err.message}`); }
      };
      const regenerate = async () => {
        setCopied(false); setCopyError("");
        try { const j = await postJson("/draft", { force: true }); if (j.state) setSnap(j.state); }
        catch (err) { notify(`生成失败：${err.message}`); }
      };
      const doCopy = async () => {
        const text = snapRef.current?.draft?.plainText;
        if (!text) return;
        try { await copyToClipboard(text); setCopied(true); setCopyError(""); notify("已复制全文，可直接粘贴"); }
        catch (err) { setCopied(false); setCopyError(err.message || "复制失败，请重试"); notify("复制失败，请检查剪贴板权限"); }
      };

      const putMember = (record) => {
        memberRef.current = record;
        if (aliveRef.current) setMemberRecord(record);
      };
      const leaveMember = () => {
        memberReqRef.current++;
        memberRef.current = null;
        setMemberTarget(null); setMemberRecord(null); setMemberDraftOpen(false);
        setMemberCopied(false); setMemberCopyError("");
      };
      const openMember = async (profile) => {
        if (!profile?.name) return;
        const seq = ++memberReqRef.current;
        setRosterOpen(false); setDraftOpen(false); setMemberDraftOpen(false);
        setMemberCopied(false); setMemberCopyError("");
        setMemberTarget(profile); memberRef.current = null; setMemberRecord(null);
        try {
          const j = await postJson("/member-news", { name: profile.name, sid: profile.official && profile.sid ? profile.sid : undefined, force: false });
          if (!aliveRef.current || seq !== memberReqRef.current) return;
          if (j.record) putMember(j.record);
        } catch (err) {
          if (!aliveRef.current || seq !== memberReqRef.current) return;
          const msg = err instanceof Error ? err.message : String(err);
          putMember({ profile, official: profile.official === true, status: "error", error: msg, items: [], sourceReports: [], draftStatus: "idle", draft: null, draftError: null });
          notify(`人物检索失败：${msg}`);
        }
      };
      const openPublicMember = async (name) => {
        const clean = String(name || "").trim();
        if (clean.length < 2) { notify("请输入至少两个字符的姓名再检索"); return; }
        const seq = ++memberReqRef.current;
        const placeholder = { name: clean, official: false, group: "公开人物", team: "公开资讯检索", teamLabel: "公开资讯检索" };
        await openMember(placeholder);
        // openMember owns the request sequence; a placeholder marked official:false is always resolved by name.
      };
      const refreshMember = async () => {
        const cur = memberRef.current;
        if (!cur?.key || cur.status === "working") return;
        const seq = ++memberReqRef.current;
        setMemberCopied(false); setMemberCopyError("");
        try {
          const j = await postJson("/member-news", { name: cur.profile?.name || memberTarget?.name, sid: cur.profile?.official && cur.profile?.sid ? cur.profile.sid : undefined, force: true });
          if (!aliveRef.current || seq !== memberReqRef.current) return;
          if (j.record) { putMember(j.record); notify("已开始重新实时检索，稍候呈现最新动态"); }
        } catch (err) {
          if (!aliveRef.current || seq !== memberReqRef.current) return;
          notify(`刷新人物动态失败：${err.message}`);
        }
      };
      const openMemberDraft = async () => {
        const cur = memberRef.current;
        if (!cur?.key) return;
        if (cur.status === "working") { notify("正在实时检索动态，完成后即可生成人物稿"); return; }
        if (cur.status !== "ready" || !(cur.items || []).length) { notify("本次检索没有可用于成稿的动态，请重新检索"); return; }
        if (cur.draftStatus === "working") { setMemberDraftOpen(true); return; }
        setMemberDraftOpen(true);
        try {
          const j = await postJson("/member-news/draft", { key: cur.key, force: false });
          if (!aliveRef.current || memberRef.current?.key !== cur.key) return;
          if (j.record) putMember(j.record);
        } catch (err) {
          if (!aliveRef.current || memberRef.current?.key !== cur.key) return;
          const msg = err instanceof Error ? err.message : String(err);
          putMember({ ...memberRef.current, draftStatus: "error", draftError: msg });
          notify(`生成人物稿失败：${msg}`);
        }
      };
      const regenerateMember = async () => {
        const cur = memberRef.current;
        if (!cur?.key || cur.draftStatus === "working" || cur.status !== "ready") return;
        setMemberCopied(false); setMemberCopyError("");
        try {
          const j = await postJson("/member-news/draft", { key: cur.key, force: true });
          if (!aliveRef.current || memberRef.current?.key !== cur.key) return;
          if (j.record) putMember(j.record);
        } catch (err) {
          if (!aliveRef.current || memberRef.current?.key !== cur.key) return;
          const msg = err instanceof Error ? err.message : String(err);
          putMember({ ...memberRef.current, draftStatus: "error", draftError: msg });
          notify(`生成人物稿失败：${msg}`);
        }
      };
      const doMemberCopy = async () => {
        const text = memberRef.current?.draft?.plainText;
        if (!text) return;
        try { await copyToClipboard(text); setMemberCopied(true); setMemberCopyError(""); notify("已复制人物稿全文，可直接粘贴"); }
        catch (err) { setMemberCopied(false); setMemberCopyError(err.message || "复制失败，请重试"); notify("复制失败，请检查剪贴板权限"); }
      };

      if (!snap) {
        return h("div", { className: "siba-app", "data-theme": resolvedTheme, style: { fontFamily: fontStack, fontSize: `${appearance.fontSize}px` } }, h("style", null, CSS),
          h("div", { className: "siba-loading", style: { minHeight: "100vh" } },
            bootError ? h(React.Fragment, null,
              h("span", { className: "siba-empty-icon" }, h(Icon, { name: "alert", size: 25 })),
              h("strong", { style: { color: "var(--ink)", fontSize: "1.15em" } }, "暂时无法连接丝芭星闻服务"),
              h("span", { style: { maxWidth: 420, textAlign: "center", fontSize: "0.9em" } }, bootError),
              h("button", { type: "button", className: "siba-btn primary", onClick: () => { setBootError(""); fetchSnapshot(); } }, h(Icon, { name: "refresh", size: 15 }), "重新连接"))
            : h(React.Fragment, null, h(BrandMark, { size: 48 }), h("span", { className: "siba-loader" }, h(Icon, { name: "refresh", size: 20 })), "正在同步丝芭星闻…")));
      }

      const stats = snap.stats || {};
      const noData = !groups.length;
      return h("div", { className: "siba-app", "data-theme": resolvedTheme, style: { fontFamily: fontStack, fontSize: `${appearance.fontSize}px` } },
        h("style", null, CSS),
        h(TopBar, { snap: memberTarget ? memberRecord : snap, now, resolvedTheme, appearance, setAppearance, appearanceOpen, setAppearanceOpen, onRefresh: handleRefresh, onDraft: memberTarget ? openMemberDraft : openDraft, onRoster: () => setRosterOpen(true), memberMode: !!memberTarget }),
        h("main", { className: "siba-main" },
          memberTarget ? h(MemberNewsView, { target: memberTarget, record: memberRecord, now, onBack: leaveMember, onRefresh: refreshMember, onDraft: openMemberDraft, onRoster: () => setRosterOpen(true) }) : h(React.Fragment, null,
          h(Hero, { snap, now }),
          netError ? h("div", { className: "siba-notice" }, h(Icon, { name: "alert", size: 16 }), h("span", null, h("strong", null, "连接暂时中断："), netError, "。页面会在恢复后自动更新。")) : null,
          snap.lastError && !snap.refreshing ? h("div", { className: "siba-notice" }, h(Icon, { name: "alert", size: 16 }), h("span", null, h("strong", null, "上一轮刷新没有完成："), snap.lastError)) : null,
          snap.refreshing ? h("div", { className: "siba-notice info" }, h("span", { className: "siba-loader", style: { display: "inline-flex" } }, h(Icon, { name: "refresh", size: 15 })), h("span", null, h("strong", null, "正在更新本轮内容："), snap.refreshMessage || "正在获取最新动态…", " 完成后会自动呈现。")) : null,
          noData ? (snap.refreshing || !loadedRef.current ? h("div", { style: { marginTop: 22 } }, h("div", { className: "siba-skeleton" }), h("div", { className: "siba-empty", style: { marginTop: 18, border: "0", background: "transparent" } }, h("span", { className: "siba-loader" }, h(Icon, { name: "refresh", size: 22 })), h("h3", { style: { marginTop: 8 } }, "正在整理第一份星闻"), h("p", null, "首次同步会获取官方名册与近期日程，并检索公开内容，通常需要几十秒到一分钟。"))) :
            h(EmptyState, { title: "本轮暂无可展示的动态", text: snap.lastError ? "可稍后重试刷新，或检查网络与公开来源是否可用。" : "下一轮会自动重试；也可以手动刷新获取最新内容。", action: h("button", { type: "button", className: "siba-btn primary", style: { marginTop: 12 }, disabled: snap.refreshing, onClick: handleRefresh }, h(Icon, { name: "refresh", size: 15 }), "立即刷新") })) : h(React.Fragment, null,
            h("div", { className: "siba-sourcebar", "aria-label": "数据来源状态" },
              (snap.sources || []).map((s) => h("span", { key: s.id, className: `siba-sourcechip ${s.status === "error" ? "bad" : s.status === "idle" || s.status === "working" ? "idle" : ""}`, title: s.message || s.detail }, h("i"), sourceName(s), s.hits > 0 ? ` · ${s.hits}` : "")),
              snap.calendar?.status !== "idle" ? h("span", { className: `siba-sourcechip ${snap.calendar?.status === "error" ? "bad" : ""}`, title: snap.calendar?.message || "官方日程" }, h("i"), "官方日程", snap.calendar?.sessions ? ` · ${snap.calendar.sessions}` : "") : null,
              h("span", { className: "siba-sourcebar-note" }, h(Icon, { name: "clock", size: 12 }), `更新于 ${formatShort(snap.lastUpdatedAt)}`)),
            h("div", { className: "siba-toolbar" },
              h("div", { className: "siba-tabs", role: "group", "aria-label": "按成员状态筛选" }, BUCKETS.map((b) => h("button", { key: b.id, type: "button", "aria-pressed": bucket === b.id, onClick: () => setBucket(b.id) }, b.label, h("span", null, counts[b.id] || 0)))),
              h("div", { className: "siba-search" }, h(Icon, { name: "search", size: 16 }),
                h("input", { type: "search", value: query, placeholder: "搜索偶像、标题或摘要…", "aria-label": "搜索偶像、标题或摘要", onChange: (e) => setQuery(e.target.value) }),
                query ? h("button", { type: "button", className: "clear", "aria-label": "清空搜索", onClick: () => setQuery("") }, h(Icon, { name: "close", size: 14 })) : null)),
            h("div", { className: "siba-groupbar", role: "group", "aria-label": "按团体筛选" },
              h("button", { type: "button", "aria-pressed": team === "all", onClick: () => setTeam("all") }, "全部团体"),
              ["SNH48", "GNZ48", "BEJ48", "CKG48", "CGT48"].filter((t) => counts.teams[t]).map((t) => h("button", { key: t, type: "button", "aria-pressed": team === t, onClick: () => setTeam(t) }, t, ` ${counts.teams[t]}`))),
            h("div", { className: "siba-resultmeta" }, h("span", null, "共 ", h("strong", null, filtered.length), " 位偶像符合条件", filtered.length > shown.length ? `，已展示 ${shown.length} 位` : ""), h("span", null, "按本期热度排序")),
            shown.length ? h(React.Fragment, null,
              h("div", { className: "siba-groups" }, shown.map((g) => h(IdolSection, { key: g.sid, group: g, now }))),
              filtered.length > shown.length ? h("div", { className: "siba-more" }, h("button", { type: "button", onClick: () => setVisible((v) => v + PAGE_SIZE) }, `展开更多偶像（还有 ${filtered.length - shown.length} 位）`, h("span", { style: { marginLeft: 5, display: "inline-block", transform: "rotate(90deg)" } }, h(Icon, { name: "arrow", size: 12 })))) : null)
              : h(EmptyState, { title: "没有找到匹配的偶像动态", text: query || bucket !== "all" || team !== "all" ? "换一个关键词，或清除筛选条件再看看。" : "本期暂时没有内容。", action: (query || bucket !== "all" || team !== "all") ? h("button", { type: "button", className: "siba-btn ghost", style: { marginTop: 12 }, onClick: () => { setQuery(""); setBucket("all"); setTeam("all"); } }, "清除筛选") : null }),
            h("footer", { className: "siba-foot" },
              h("span", null, h("strong", null, "关于内容："), "丝芭星闻整理公开来源的标题与摘要，不代表偶像或平台立场。AI 摘要与新闻稿可能存在偏差，请以官方发布及原帖为准。"),
              h("span", null, h("strong", null, "关于行程："), "仅展示官方近期日程中明确点名成员或队伍的安排；未列出不代表没有行程。荣誉毕业生与历届成员不分配现役队伍日程。"),
              h("span", null, h("strong", null, "数据说明："), `官方名册 ${stats.rosterCount || 0} 位（现役 ${Math.max(0, (stats.activeCount || 0) - (stats.prepCount || 0))} · 预备生 ${stats.prepCount || 0} · 荣誉毕业 ${stats.honorCount || 0} · 毕业档案 ${stats.alumniCount || 0}）；` , snap.ai?.status === "ready" ? `AI 梳理 ${stats.aiSummaryCount || 0}/${stats.itemCount || 0} 条` : `规则整理（${snap.ai?.message || "AI 摘要暂不可用"}）`))))),
        h(RosterExplorer, { open: rosterOpen, roster: rosterData, loading: rosterLoading, error: rosterError, onRetry: () => setRosterNonce((v) => v + 1), onClose: () => setRosterOpen(false), onMember: openMember, onPublic: (name) => { setRosterOpen(false); void openPublicMember(name); } }),
        h(DraftModal, { snap, open: !memberTarget && draftOpen, onClose: () => setDraftOpen(false), onRegenerate: regenerate, copied, onCopy: doCopy, copyError }),
        memberTarget && memberRecord ? h(DraftModal, {
          snap: { draftStatus: memberRecord.draftStatus || "idle", draft: memberRecord.draft || null, draftError: memberRecord.draftError || null },
          open: memberDraftOpen, onClose: () => setMemberDraftOpen(false), onRegenerate: regenerateMember,
          copied: memberCopied, onCopy: doMemberCopy, copyError: memberCopyError,
          memberMode: true, subjectName: memberRecord.profile?.name || memberTarget.name || "",
        }) : null,
        toast ? h("div", { className: "siba-toast", role: "status" }, toast) : null);
    }

    function SidebarIcon() {
      return h(BrandMark, { size: 18 });
    }

    class SibaErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null, epoch: 0 };
        this.retry = this.retry.bind(this);
      }

      static getDerivedStateFromError(error) {
        return { error: error instanceof Error ? error : new Error(String(error || "界面发生未知错误")) };
      }

      componentDidCatch(error, info) {
        try { console.error("[dsh-siba-news] panel render failed:", error, info?.componentStack || ""); } catch { /* logging must never break the fallback */ }
      }

      retry() {
        this.setState((state) => ({ error: null, epoch: state.epoch + 1 }));
      }

      render() {
        if (!this.state.error) return h(React.Fragment, { key: this.state.epoch }, this.props.children);
        let theme = "light";
        try {
          const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
          if (saved.theme === "light" || saved.theme === "dark") theme = saved.theme;
          else if (window.matchMedia?.("(prefers-color-scheme: dark)")?.matches) theme = "dark";
        } catch { /* use the light fallback */ }
        const detail = String(this.state.error?.message || this.state.error || "未知错误").slice(0, 260);
        return h("div", { className: "siba-app", "data-theme": theme },
          h("style", null, CSS),
          h("div", { className: "siba-crash", role: "alert" },
            h("div", { className: "siba-crash-orb" }, h(Icon, { name: "alert", size: 28 })),
            h("h2", null, "丝芭星闻暂时无法显示"),
            h("p", null, "界面遇到了一点问题，已为你保护当前页面。请先尝试重新加载面板；若仍无法恢复，可以切换到其他页面后再回来。"),
            h("code", null, "诊断信息：", detail),
            h("div", { className: "siba-crash-actions" },
              h("button", { type: "button", className: "siba-btn primary", onClick: this.retry }, h(Icon, { name: "refresh", size: 15 }), "重新加载面板"),
              h("button", { type: "button", className: "siba-btn ghost", onClick: () => { try { window.location.reload(); } catch { /* ignore */ } } }, "刷新应用"))));
      }
    }

    function SibaPanel() {
      return h(SibaErrorBoundary, null, h(SibaNewsPage));
    }

    function registerPanels(ctx) {
      const slots = ctx.slots;
      const disposers = [];
      disposers.push(slots.inject("sidebar.panellist", () => slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 42, label: () => "丝芭星闻" }, SidebarIcon)));
      disposers.push(slots.inject("main", () => slots.register({ name: "main", key: PANEL_ID }, SibaPanel)));
      return () => { for (const d of disposers.splice(0)) { try { if (typeof d === "function") d(); } catch { /* ignore */ } } };
    }
    const inject = ["slots", "layout", "locale"];
    function apply(ctx) {
      ctx.effect(() => {
        let dispose;
        try { dispose = registerPanels(ctx); } catch (err) { console.warn("[dsh-siba-news] panel registration failed:", err); }
        return () => { try { if (dispose) dispose(); } catch { /* ignore */ } };
      }, "dsh-siba-news: ui mounts");
    }
    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  },
  meta: () => ({ stylesheets: {} }),
});
