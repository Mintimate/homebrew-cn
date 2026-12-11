import { getAiChatStyles } from './ai-chat/styles.js';

// 暖琥珀精酿 + 网格画布视觉系统：首屏聚焦安装命令，开屏啤酒 Cheers 过渡，下滑展开明细。
export function getStyles() {
  return `<style>
    :root {
      color-scheme: light;
      --bg: #faf7f2; --surface: #ffffff; --surface-elevated: #fffdf9; --surface-muted: #f3ede4;
      --grid-line: rgba(120, 82, 42, .052);
      --border: #e4dbd0; --border-subtle: color-mix(in srgb, var(--border) 68%, transparent);
      --text: #27231e; --text-muted: #6c6359;
      --accent: #c2410c; --accent-hover: #9a3412; --accent-warm: #ea580c; --on-accent: #ffffff;
      --accent-soft: #fff1e6; --accent-glow: rgba(194, 65, 12, .10);
      --green: #1f7a4c; --green-soft: #eaf7f0;
      --gold: #916208; --gold-soft: #fff5d6;
      --danger: #b8323e; --danger-soft: #fdecef;
      --link: var(--accent); --code-bg: #f5f0e8; --code-header-bg: #eee7dc;
      --shadow-sm: 0 1px 2px rgba(39, 35, 30, .05), 0 1px 1px rgba(39, 35, 30, .03);
      --shadow-card: inset 0 1px 0 rgba(255, 255, 255, .75), 0 14px 36px -18px rgba(84, 52, 24, .12), 0 1px 2px rgba(39, 35, 30, .04);
      --shadow-dialog: 0 24px 64px -12px rgba(28, 22, 16, .28), inset 0 1px 0 rgba(255, 255, 255, .45);
      --font-mono: "SF Mono", "Fira Code", "JetBrains Mono", Consolas, monospace;
      --radius: 16px; --radius-sm: 8px;
      --ease-out: cubic-bezier(.22, 1, .36, 1); --ease-spring: cubic-bezier(.34, 1.56, .64, 1);
    }
    :root[data-theme="dark"] {
      color-scheme: dark;
      --bg: #151311; --surface: #1e1b18; --surface-elevated: #26221e; --surface-muted: #28231f;
      --grid-line: rgba(255, 240, 220, .038);
      --border: #3a332c; --border-subtle: color-mix(in srgb, var(--border) 62%, transparent);
      --text: #f4efe8; --text-muted: #aba094;
      --accent: #fb923c; --accent-hover: #fdba74; --accent-warm: #f97316; --on-accent: #1a1613;
      --accent-soft: #33241a; --accent-glow: rgba(251, 146, 60, .13);
      --green: #6ee09e; --green-soft: #1b3125;
      --gold: #eccb6b; --gold-soft: #342e1d;
      --danger: #ff8e99; --danger-soft: #3a2026;
      --code-bg: #13110f; --code-header-bg: #1a1714;
      --shadow-sm: 0 1px 2px rgba(0, 0, 0, .28);
      --shadow-card: inset 0 1px 0 rgba(255, 245, 232, .06), 0 18px 44px -18px rgba(0, 0, 0, .62);
      --shadow-dialog: 0 28px 72px -12px rgba(0, 0, 0, .72), inset 0 1px 0 rgba(255, 245, 232, .06);
    }
    :root.theme-transitioning,
    :root.theme-transitioning *,
    :root.theme-transitioning *::before,
    :root.theme-transitioning *::after {
      transition: background-color .22s ease, border-color .22s ease, color .18s ease, box-shadow .22s ease !important;
    }
    ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 220ms; animation-timing-function: var(--ease-out); }
    * { box-sizing: border-box; letter-spacing: 0; }
    [hidden] { display: none !important; }
    ::selection { background: var(--accent-soft); color: var(--accent); }
    html { scroll-behavior: smooth; scrollbar-gutter: stable; }
    body { margin: 0; min-height: 100dvh; font: 16px/1.65 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; color: var(--text); }
    .app-grid-background, .local-motion-overlay.is-splash { background-color: var(--bg); background-image: radial-gradient(ellipse 68% 420px at 50% -40px, var(--accent-glow), transparent 72%), linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px); background-size: 100% 100%, 32px 32px, 32px 32px; background-position: 0 0, -1px -1px, -1px -1px; }
    button, textarea { font: inherit; }
    button, summary, a { -webkit-tap-highlight-color: transparent; }
    button { cursor: pointer; }
    button:disabled { cursor: not-allowed; opacity: .5; }
    button, a, summary { touch-action: manipulation; }
    button, a { color: inherit; }
    :focus-visible { outline: 2px solid color-mix(in srgb, var(--accent) 78%, transparent); outline-offset: 3px; }
    a { color: var(--link); text-decoration: none; text-underline-offset: 4px; transition: color .16s ease, opacity .16s ease; }
    a:hover { text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--link) 48%, transparent); }
    h1, h2, h3, p { margin: 0; }
    h1 { font-size: clamp(1.85rem, 2.7vw, 2.35rem); line-height: 1.24; font-weight: 760; letter-spacing: -.028em; overflow-wrap: anywhere; }
    h2 { font-size: 1.125rem; line-height: 1.5; font-weight: 660; letter-spacing: -.01em; }
    h3 { font-size: 1rem; font-weight: 640; }
    code, pre { font-family: var(--font-mono); }
    code { font-size: .875em; overflow-wrap: anywhere; }
    p code, summary code { color: var(--accent); padding: 1px 5px; border-radius: 5px; background: color-mix(in srgb, var(--accent-soft) 68%, var(--code-bg)); }
    svg { vertical-align: middle; }
    .icon { width: 18px; height: 18px; flex-shrink: 0; }

    /* 双杯碰杯基础原点（开屏与局部共用，左右杯共用一份 @keyframes cheers-clink） */
    .cheers-sep { opacity: .45; }
    .cheers-mug-left { --dir: -1; transform-origin: 48px 78px; will-change: transform; }
    .cheers-mug-right { --dir: 1; transform-origin: 92px 78px; will-change: transform; }
    .cheers-ray, .cheers-bubble, .farewell-wisp { opacity: 0; transform-box: fill-box; transform-origin: center; }

    /* ===== 顶栏（吸顶毛玻璃） ===== */
    .site-header { position: sticky; top: 0; z-index: 40; background: color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-bottom: 1px solid var(--border-subtle); }
    .header-inner, .container { width: min(100%, 1080px); margin: auto; padding: 0 28px; }
    .header-inner { min-height: 58px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .wordmark { display: inline-flex; align-items: center; gap: 10px; color: var(--text); font-size: 1.06rem; font-weight: 700; letter-spacing: -.018em; white-space: nowrap; transition: opacity .16s ease; }
    .wordmark strong { color: var(--accent); }
    .wordmark-badge { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 30px; height: 30px; padding: 2px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--border) 92%, transparent); background: linear-gradient(150deg, var(--surface) 0%, color-mix(in srgb, var(--surface-muted) 72%, var(--surface)) 100%); box-shadow: 0 4px 12px -6px rgba(84, 52, 24, .28), 0 1px 2px rgba(39, 35, 30, .08), inset 0 1px 0 rgba(255, 255, 255, .88); transition: transform .24s var(--ease-spring), border-color .2s ease, box-shadow .2s ease; }
    :root[data-theme="dark"] .wordmark-badge { background: linear-gradient(150deg, #2b2621 0%, #1d1a17 100%); box-shadow: 0 6px 14px -6px rgba(0, 0, 0, .68), inset 0 1px 0 rgba(255, 245, 232, .12); }
    .brand-favicon-img { display: block; width: 100%; height: 100%; border-radius: 50%; object-fit: cover; background: #242424; pointer-events: none; transform: scale(1.03); clip-path: circle(50%); }
    .wordmark:hover { text-decoration: none; }
    .wordmark:hover .wordmark-badge { transform: scale(1.06) rotate(-4deg); border-color: color-mix(in srgb, var(--accent) 48%, var(--border)); box-shadow: 0 6px 16px -6px color-mix(in srgb, var(--accent) 36%, transparent); }
    .header-actions, .header-source { display: flex; align-items: center; gap: 14px; }
    .header-source { gap: 6px; padding: 6px 10px; border-radius: var(--radius-sm); font-size: .875rem; color: var(--text-muted); transition: color .16s ease, background-color .16s ease; }
    .header-source:hover { color: var(--text); background: color-mix(in srgb, var(--surface-muted) 80%, transparent); text-decoration: none; }
    .header-support, .support-save { border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--border)); background: linear-gradient(135deg, var(--accent-soft), color-mix(in srgb, var(--accent) 10%, var(--surface))); color: var(--accent); font-size: .875rem; font-weight: 620; transition: border-color .18s ease, transform .2s var(--ease-spring), box-shadow .18s ease; }
    .header-support:hover, .support-save:hover { border-color: color-mix(in srgb, var(--accent) 56%, transparent); transform: translateY(-1px); box-shadow: 0 6px 16px -8px color-mix(in srgb, var(--accent) 30%, transparent); text-decoration: none; }
    .header-support:active, .support-save:active { transform: translateY(1px) scale(.97); }
    .header-support { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 6px 13px; white-space: nowrap; border-radius: 9px; box-shadow: var(--shadow-sm); }
    .header-support .icon { transition: transform .24s var(--ease-spring); }
    .header-support:hover .icon { transform: rotate(-12deg) scale(1.06); }

    /* ===== 赞赏弹窗 ===== */
    body.support-open { overflow: hidden; }
    .support-dialog { width: min(420px, calc(100% - 24px)); max-height: calc(100dvh - 24px); overflow-y: auto; padding: 22px; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); color: var(--text); box-shadow: var(--shadow-dialog); }
    .support-dialog[open] { animation: dialog-pop .22s var(--ease-out); }
    .support-dialog::backdrop { background: rgba(24, 18, 12, .56); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); animation: backdrop-fade .2s ease-out; }
    .support-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .support-heading h2 { font-size: 1.125rem; font-weight: 660; }
    .support-dialog #support-close { color: var(--text-muted); width: 40px; height: 40px; border-radius: 9px; }
    .support-description { margin: 8px 0 0; font-size: .8125rem; color: var(--text-muted); line-height: 1.7; }
    .support-description strong { color: var(--text); font-weight: 600; }
    .support-artwork { width: min(100%, 352px); margin: 16px auto 12px; border: 1px solid var(--border-subtle); border-radius: 12px; overflow: hidden; background: #fff; box-shadow: var(--shadow-sm); }
    .support-code { display: block; width: 100%; height: auto; margin: 0; background: #fff; object-fit: contain; }
    .support-scan-hint { text-align: center; color: var(--text-muted); font-size: .75rem; }
    .support-save { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 14px; padding: 10px 14px; min-height: 44px; border-radius: 10px; }

    /* ===== 通用图标按钮、主题选择与分段控件（统一胶囊与按压样式） ===== */
    .theme-picker, .os-segmented-control { padding: 3px; border: 0; background: color-mix(in srgb, var(--surface-muted) 88%, var(--border)); }
    .theme-picker { position: relative; display: flex; gap: 2px; border-radius: 10px; }
    :root[data-theme="dark"] .theme-picker, :root[data-theme="dark"] .os-segmented-control { background: color-mix(in srgb, #000 34%, var(--surface)); }
    .icon-btn { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 38px; height: 38px; padding: 0; border: 1px solid transparent; border-radius: var(--radius-sm); background: transparent; color: var(--text-muted); position: relative; transition: color .16s ease, background-color .16s ease, border-color .16s ease, transform .18s var(--ease-spring), box-shadow .18s ease; }
    .icon-btn:hover:not(:disabled) { background: var(--surface-muted); color: var(--text); }
    .icon-btn:active:not(:disabled) { transform: scale(.94); }
    .theme-option { width: 32px; height: 32px; border: 0; border-radius: 7px; z-index: 1; }
    .theme-option:hover:not(:disabled) { background: transparent; }
    [data-tooltip]::after { content: attr(data-tooltip); position: absolute; z-index: 20; top: calc(100% + 8px); right: 0; width: max-content; max-width: 200px; padding: 5px 9px; font: 12px/1.45 -apple-system, BlinkMacSystemFont, sans-serif; background: var(--text); color: var(--bg); border-radius: 6px; box-shadow: 0 6px 18px rgba(0, 0, 0, .18); opacity: 0; transform: translateY(-3px) scale(.97); pointer-events: none; transition: opacity .16s var(--ease-out), transform .16s var(--ease-out); }
    [data-tooltip]:hover::after, [data-tooltip]:focus-visible::after { opacity: 1; transform: translateY(0) scale(1); }

    .has-pill-indicator { position: relative; }
    .theme-option[aria-pressed="true"], .has-pill-indicator > .seg-indicator, .terminal-tab.active, .os-segment.active { background: var(--surface); box-shadow: 0 1px 3px rgba(39, 35, 30, .10), 0 1px 1px rgba(39, 35, 30, .04); }
    :root[data-theme="dark"] .theme-option[aria-pressed="true"], :root[data-theme="dark"] .has-pill-indicator > .seg-indicator, :root[data-theme="dark"] .terminal-tab.active, :root[data-theme="dark"] .os-segment.active { background: #2e2924; box-shadow: 0 1px 4px rgba(0, 0, 0, .46), inset 0 1px 0 rgba(255, 245, 232, .08); }
    .theme-option[aria-pressed="true"] { color: var(--accent); }
    .has-pill-indicator > .seg-indicator { position: absolute; top: 0; left: 0; z-index: 0; pointer-events: none; border: 0; border-radius: 7px; transition: transform .24s var(--ease-out), width .24s var(--ease-out), height .24s var(--ease-out), opacity .16s ease; }
    .has-pill-indicator.onboarding-tasks > .seg-indicator { border-radius: 8px; background: var(--accent-soft); box-shadow: none; }
    .has-pill-indicator > :not(.seg-indicator) { position: relative; z-index: 1; }
    .has-pill-indicator > .active, .has-pill-indicator > [aria-pressed="true"] { background: transparent !important; box-shadow: none !important; border-color: transparent !important; }

    /* ===== 首屏单焦舞台（顶部锚定 + 工作区同高，切换安装 / AI 排障零抖动） ===== */
    .first-screen { min-height: calc(100dvh - 58px); display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding: clamp(24px, 4.2dvh, 46px) 0 18px; gap: 18px; }
    .hero { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; max-width: 700px; }
    .hero-copy { display: flex; flex-direction: column; align-items: center; gap: 5px; }
    .hero h1 { color: var(--text); }
    .hero-accent { background: linear-gradient(118deg, var(--accent) 12%, var(--accent-warm) 92%); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .hero p { color: var(--text-muted); margin-top: 0; font-size: .95rem; }
    .hero-note { padding: 4px 12px; border: 1px solid var(--border-subtle); border-radius: 999px; background: color-mix(in srgb, var(--surface) 84%, transparent); display: inline-flex; gap: 6px; align-items: center; white-space: nowrap; font-size: .8rem; font-weight: 540; color: var(--text-muted); }
    .hero-note svg { color: var(--green); }

    /* ===== 主工作区终端卡片（安装与 AI 排障共享等高舞台） ===== */
    .terminal-dashboard { --workspace-body-h: clamp(548px, calc(100dvh - 344px), 576px); width: min(100%, 880px); border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow-card); transition: border-color .2s ease, box-shadow .2s ease; }
    .terminal-header { min-height: 58px; padding: 8px 16px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; border-bottom: 1px solid var(--border-subtle); border-radius: calc(var(--radius) - 1px) calc(var(--radius) - 1px) 0 0; background: linear-gradient(180deg, color-mix(in srgb, var(--surface-muted) 90%, var(--surface)), color-mix(in srgb, var(--surface-muted) 64%, var(--surface))); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .48); }
    :root[data-theme="dark"] .terminal-header { box-shadow: inset 0 1px 0 rgba(255, 245, 232, .05); }
    .terminal-header > .icon-btn { justify-self: end; }
    .terminal-identity { display: flex; gap: 7px; align-items: center; }
    .terminal-dot { width: 10px; height: 10px; border-radius: 50%; box-shadow: inset 0 1px 1px rgba(255, 255, 255, .35), 0 0 0 1px rgba(0, 0, 0, .06); transition: filter .18s ease; }
    .terminal-header:hover .terminal-dot { filter: saturate(1.15); }
    .terminal-dot.red { background: #e1695f; }
    .terminal-dot.yellow { background: #deb54f; }
    .terminal-dot.green { background: #5eb07b; }
    .terminal-tabs, .os-segmented-control { display: flex; align-items: stretch; gap: 3px; }
    .terminal-tabs { padding: 3px; border: 0; border-radius: 10px; background: color-mix(in srgb, var(--border) 42%, transparent); }
    :root[data-theme="dark"] .terminal-tabs { background: color-mix(in srgb, var(--bg) 52%, transparent); }
    .terminal-tab, .os-segment, .onboarding-task { border: 0; background: transparent; color: var(--text-muted); font-weight: 540; transition: color .18s ease, background-color .18s ease, box-shadow .18s ease, transform .14s var(--ease-out); }
    .terminal-tab:hover:not(.active), .os-segment:hover:not(.active), .onboarding-task:hover:not(.active) { color: var(--text); }
    .terminal-tab.active, .os-segment.active, .onboarding-task.active { color: var(--accent); font-weight: 650; }
    .terminal-tab:active, .os-segment:active, .onboarding-task:active { transform: scale(.97); }
    .terminal-tab { display: flex; gap: 8px; align-items: center; justify-content: center; min-height: 36px; padding: 5px 18px; font-size: .875rem; border-radius: 7px; }
    .terminal-body { position: relative; padding: 24px; min-height: var(--workspace-body-h); display: flex; flex-direction: column; }
    .terminal-panel.active { flex: 1; display: flex; flex-direction: column; animation: panel-enter .2s ease-out; }

    /* ===== 系统选择与操作模式工具栏 ===== */
    .os-selector-wrapper { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 20px; }
    .selector-label { font-size: .84rem; font-weight: 540; color: var(--text-muted); }
    .os-segmented-control { border-radius: 9px; }
    .os-segment { border-radius: 6px; padding: 5px 16px; min-height: 32px; font-size: .85rem; }
    .architecture-note { margin-left: auto; color: var(--text-muted); font: 12px/1.5 var(--font-mono); }
    .onboarding-toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px 20px; margin-bottom: 20px; }
    .onboarding-toolbar .os-selector-wrapper { margin-bottom: 0; }
    .onboarding-tasks { display: flex; align-items: center; gap: 4px; padding: 0; border: 0; background: transparent; }
    .onboarding-task { border-radius: 8px; font-size: .85rem; min-height: 32px; padding: 5px 13px; }
    .onboarding-task:hover:not(.active) { background: color-mix(in srgb, var(--surface-muted) 68%, transparent); }
    .onboarding-task.active { background: var(--accent-soft); }
    .os-panel-stage { position: relative; flex: 1; display: flex; flex-direction: column; min-height: 240px; }
    .os-panel:not([hidden]) { flex: 1; display: flex; flex-direction: column; }
    .motion-host { position: relative; }
    .local-motion-overlay { --cheers-dur: .46s; --cheers-delay: .14s; --overlay-tint: var(--accent); position: absolute; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; border-radius: 12px; background: radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--overlay-tint) 10%, transparent) 0%, transparent 62%), color-mix(in srgb, var(--surface) 88%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .22s ease-out, visibility .22s ease-out; }
    .local-motion-overlay[hidden] { display: none; }
    .local-motion-overlay.is-active { opacity: 1; visibility: visible; transition: opacity .12s ease-out, visibility 0s; }
    .local-motion-overlay.is-splash { --cheers-dur: .86s; --cheers-delay: .32s; position: fixed; inset: 0; z-index: 300; border-radius: 0; cursor: pointer; pointer-events: auto; backdrop-filter: none; -webkit-backdrop-filter: none; transition: opacity .3s ease-out, transform .3s ease-out, visibility .3s ease-out; animation: splash-failsafe 1.6s forwards; }
    .local-motion-overlay.is-splash:not(.is-active) { transform: scale(1.02); pointer-events: none; }
    .local-motion-overlay.is-splash .cheers-svg { width: 152px; height: 108px; }
    .local-motion-overlay.is-splash .local-motion-stage { gap: 10px; }
    .local-motion-overlay.is-splash .local-motion-caption { font-size: .85rem; animation: panel-enter .45s var(--ease-out) .16s both; }
    .terminal-body > .local-motion-overlay { border-radius: 0 0 calc(var(--radius) - 1px) calc(var(--radius) - 1px); }
    .os-panel-stage > .local-motion-overlay { inset: -6px; border-radius: 14px; }
    .support-details > .local-motion-overlay { top: 52px; inset-inline: 12px; bottom: 12px; }
    .local-motion-stage { display: flex; flex-direction: column; align-items: center; gap: 4px; user-select: none; }
    .local-motion-overlay .cheers-svg { width: 108px; height: 76px; color: var(--text); overflow: visible; }
    .local-motion-caption { display: inline-flex; align-items: center; gap: 6px; font: 600 .78rem/1 var(--font-mono); letter-spacing: .03em; color: var(--text-muted); }
    .local-motion-caption span:first-child { color: var(--accent); font-weight: 700; }
    .local-motion-caption:has(.local-motion-target:empty) .cheers-sep,
    .local-motion-caption:has(.local-motion-target:empty) .local-motion-target { display: none; }
    .local-motion-overlay.is-compact { border-radius: 8px; }
    .local-motion-overlay.is-compact .local-motion-stage { flex-direction: row; gap: 8px; }
    .local-motion-overlay.is-compact .cheers-svg { width: 48px; height: 34px; }
    .local-motion-overlay.is-compact .local-motion-caption { font-size: .74rem; }
    .local-motion-overlay.is-active .cheers-mug { animation: cheers-clink var(--cheers-dur) var(--ease-out) both; }
    .local-motion-overlay.is-active .cheers-ray { animation: cheers-spark calc(var(--cheers-dur) * .72) var(--ease-out) var(--cheers-delay) both; }
    .local-motion-overlay.is-active .cheers-bubble { animation: float-up calc(var(--cheers-dur) * .82) var(--ease-out) calc(var(--cheers-delay) + .02s) both; }
    .local-motion-overlay.is-active .cheers-bubble.b-2 { animation-delay: calc(var(--cheers-delay) + .06s); }
    .local-motion-overlay.is-active .cheers-bubble.b-3 { animation-delay: calc(var(--cheers-delay) + .1s); }
    .local-farewell-overlay { --overlay-tint: var(--danger); }
    .local-motion-caption.farewell-caption span:first-child { color: color-mix(in srgb, var(--danger) 74%, var(--accent)); }
    .farewell-mug { transform-origin: 70px 80px; will-change: transform; }
    .farewell-dreg { transform-origin: 69px 78px; will-change: transform, opacity; }
    .local-farewell-overlay.is-active .farewell-mug { animation: farewell-setdown .54s var(--ease-out) both; }
    .local-farewell-overlay.is-active .farewell-dreg { animation: farewell-drain .52s var(--ease-out) both; }
    .local-farewell-overlay.is-active .farewell-wisp { animation: float-up .54s var(--ease-out) .12s both; }
    .local-farewell-overlay.is-active .farewell-wisp.w-2 { animation-delay: .18s; }
    .local-farewell-overlay.is-active .farewell-wisp.w-3 { animation-delay: .08s; }
    .os-panel:not([hidden]), .onboarding-content:not([hidden]) { animation: panel-enter .22s ease-out; }

    .install-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 14px 0 14px; }
    .install-fact { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--border) 78%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--surface-muted) 40%, var(--surface)); transition: border-color .18s ease, background-color .18s ease; }
    .install-fact:hover { border-color: color-mix(in srgb, var(--accent) 30%, var(--border)); background: color-mix(in srgb, var(--accent-soft) 22%, var(--surface)); }
    .install-fact-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .install-fact-title { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: .84rem; color: var(--text); }
    .install-fact-title strong { font-weight: 630; }
    .install-fact-icon { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; flex-shrink: 0; border-radius: 6px; background: color-mix(in srgb, var(--accent-soft) 84%, transparent); color: var(--accent); }
    .install-fact-icon .icon { width: 13px; height: 13px; }
    .install-fact-body { font-size: .8rem; line-height: 1.55; color: var(--text-muted); }
    .install-fact-body strong { color: var(--text); font-weight: 600; }
    .fact-action { display: inline-flex; align-items: center; gap: 3px; flex-shrink: 0; padding: 2px 8px; border: 1px solid color-mix(in srgb, var(--accent) 26%, var(--border)); border-radius: 99px; background: var(--surface); color: var(--accent); font-size: 11.5px; font-weight: 560; transition: border-color .16s ease, background-color .16s ease, transform .15s ease; }
    .fact-action .icon { width: 12px; height: 12px; }
    .fact-action:hover:not(:disabled) { border-color: color-mix(in srgb, var(--accent) 52%, transparent); background: var(--accent-soft); transform: translateY(-1px); }

    .configuration-details { margin: 0 0 14px; font-size: .84rem; color: var(--text-muted); border: 1px solid var(--border-subtle); border-radius: 11px; background: color-mix(in srgb, var(--surface-muted) 32%, var(--surface)); transition: border-color .18s ease, background-color .18s ease; }
    .configuration-details:hover { border-color: var(--border); }
    .configuration-details > summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; font-size: .84rem; color: var(--text-muted); transition: color .16s ease; }
    .configuration-details > summary::-webkit-details-marker { display: none; }
    .configuration-details > summary:hover { color: var(--text); }
    .configuration-details-body { padding: 0 14px 14px; border-top: 1px solid var(--border-subtle); }
    .configuration-details p { padding: 10px 0 4px; overflow-wrap: anywhere; line-height: 1.65; }
    .configuration-details .command-block { margin-top: 8px; }
    .desktop-heading { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .compatibility-tag { font-size: 12px; font-weight: 620; color: var(--accent); background: var(--accent-soft); border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent); padding: 2px 9px; border-radius: 999px; }
    .desktop-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px 24px; margin: 2px 0 14px; font-size: .875rem; }
    .install-footer { margin-top: auto; padding-top: 12px; }

    /* ===== 命令块与复制反馈 ===== */
    .command-block { border: 1px solid var(--border); border-radius: 12px; background: var(--code-bg); min-width: 0; overflow: hidden; transition: border-color .18s ease, box-shadow .18s ease; }
    .command-block:hover { border-color: color-mix(in srgb, var(--accent) 36%, var(--border)); }
    .primary-command { border-left: 3px solid var(--accent); box-shadow: 0 2px 10px -4px color-mix(in srgb, var(--accent) 14%, transparent); }
    .primary-command:hover { border-color: color-mix(in srgb, var(--accent) 46%, var(--border)); border-left-color: var(--accent); box-shadow: 0 8px 22px -12px color-mix(in srgb, var(--accent) 28%, transparent); }
    .cmd-header { display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; gap: 16px; border-bottom: 1px solid var(--border-subtle); background: var(--code-header-bg); color: var(--text-muted); font-size: 12px; font-weight: 520; }
    .code-language { font-family: var(--font-mono); padding: 1px 7px; border-radius: 99px; background: color-mix(in srgb, var(--surface) 64%, transparent); border: 1px solid var(--border-subtle); font-size: 11px; }
    .command-line { display: flex; align-items: center; gap: 12px; padding: 12px 12px 14px 16px; }
    .cmd-box-modern { margin: 0; min-width: 0; flex: 1; overflow-x: auto; padding: 3px 0 5px; font-size: .9rem; line-height: 1.8; white-space: pre; scrollbar-width: thin; }
    .cmd-box-modern code { font-size: inherit; overflow-wrap: normal; color: var(--text); }
    .prompt { color: var(--green); font-weight: 700; user-select: none; }
    .copy-btn-modern { border-color: color-mix(in srgb, var(--accent) 24%, var(--border)); background: var(--surface); color: var(--accent); border-radius: 9px; box-shadow: var(--shadow-sm); }
    .copy-btn-modern:hover:not(:disabled) { border-color: color-mix(in srgb, var(--accent) 56%, transparent); background: var(--accent-soft); color: var(--accent-hover); transform: translateY(-1px); }
    .icon-btn.copied { color: var(--green); border-color: color-mix(in srgb, var(--green) 50%, transparent); background: var(--green-soft); animation: copy-pop .3s var(--ease-spring); }
    .icon-btn.copy-failed { color: var(--danger); border-color: color-mix(in srgb, var(--danger) 50%, transparent); background: var(--danger-soft); }
    .panel-hint { margin: 12px 0 0; color: var(--text-muted); font-size: .86rem; }
    .install-meta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px 24px; font-size: .85rem; padding-bottom: 14px; }
    .install-meta span, .install-meta a { display: inline-flex; align-items: center; gap: 6px; }
    .install-meta span { color: var(--text-muted); }
    .install-meta span svg { color: var(--green); }

    /* ===== 首屏底部下滑提示 ===== */
    .scroll-cue { display: inline-flex; align-items: center; gap: 6px; margin-top: 4px; padding: 7px 14px; border: 1px solid transparent; border-radius: 999px; background: transparent; color: var(--text-muted); font-size: .8125rem; font-weight: 520; transition: color .18s ease, background-color .18s ease, border-color .18s ease, transform .18s var(--ease-spring); }
    .scroll-cue:hover { color: var(--accent); background: color-mix(in srgb, var(--surface) 82%, transparent); border-color: var(--border-subtle); }
    .scroll-cue:active { transform: translateY(1px) scale(.98); }
    .scroll-cue .icon { width: 15px; height: 15px; animation: cue-bob 2.2s ease-in-out infinite; }

    /* ===== 折叠与卸载详情 ===== */
    summary { cursor: pointer; font-size: .875rem; padding: 14px 0; transition: color .16s ease; }
    details[open] > *:not(summary):not(.local-motion-overlay) { animation: disclosure-open .2s ease-out; }
    .uninstall-details > summary, .quick-help-panel > summary, .support-details > summary { list-style: none; display: flex; align-items: center; gap: 12px; }
    .uninstall-details > summary::-webkit-details-marker, .quick-help-panel > summary::-webkit-details-marker, .support-details > summary::-webkit-details-marker { display: none; }
    .uninstall-details { border-top: 1px solid var(--border-subtle); }
    .uninstall-details > summary { gap: 8px; color: var(--text-muted); padding-bottom: 0; }
    .uninstall-details > summary:hover, .support-details > summary:hover { color: var(--text); }
    .uninstall-details[open] > summary { padding-bottom: 14px; }
    .disclosure-icon { margin-left: auto; transition: transform .22s var(--ease-out), color .16s ease; }
    details[open] > summary .disclosure-icon { transform: rotate(180deg); }
    .danger-note { font-size: .875rem; color: var(--danger); margin-bottom: 12px; }

    /* ===== 展开工作区 ===== */
    body.workspace-expanded { overflow: hidden; }
    .terminal-dashboard.expanded { position: fixed; inset: 16px; width: auto; z-index: 100; display: flex; flex-direction: column; box-shadow: 0 0 0 100vmax rgba(20, 16, 12, .62), 0 28px 80px -16px rgba(0, 0, 0, .45); animation: workspace-expand-in .2s ease-out; }
    .expanded .terminal-header { flex-shrink: 0; }
    .expanded .terminal-body { flex: 1; min-height: 0; overflow: auto; }
    .expanded #panel-ai-chat, .expanded .ai-chat-container { height: 100%; }
    .expanded #panel-install { width: 100%; max-width: 880px; margin: 0 auto; }
${getAiChatStyles()}

    /* ===== 下滑明细区（第二屏起） ===== */
    .details-section { padding: 20px 0 16px; scroll-margin-top: 76px; }
    .details-divider { display: flex; align-items: center; gap: 14px; margin-bottom: 24px; color: var(--text-muted); font-size: 12px; font-weight: 560; letter-spacing: .04em; }
    .details-divider::before, .details-divider::after { content: ''; flex: 1; height: 1px; background: var(--border-subtle); }
    .section { padding: 28px 0; border-bottom: 1px solid var(--border-subtle); }
    /* Pending ads need measurable width, but no decorated empty placeholder. */
    .installation-ad { width: 100%; min-width: 0; }
    .installation-ad iframe { border: 0; }
    .installation-ad .ad-label { display: none; margin-bottom: 8px; font-size: 11px; line-height: 1.5; color: var(--text-muted); }
    .installation-ad[data-ad-state="filled"] { margin-bottom: 24px; }
    .installation-ad[data-ad-state="filled"] .ad-label { display: block; }
    .installation-ad[data-ad-state="unavailable"] { display: none; }

    /* ===== 项目数据与视频教程（明细首行双栏卡片） ===== */
    .project-overview { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: stretch; }
    .project-stats, .video-direct-link, .quick-help-panel, .support-details { border: 1px solid var(--border-subtle); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow-sm); }
    .project-stats { min-width: 0; padding: 20px 22px; }
    .project-stats h2 { display: inline-flex; align-items: center; gap: 8px; font-size: .92rem; color: var(--text); }
    .project-stats h2::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--green); box-shadow: 0 0 0 3px color-mix(in srgb, var(--green) 20%, transparent); animation: live-pulse 2.4s ease-in-out infinite; }
    .video-direct-link { display: flex; align-items: center; gap: 16px; min-width: 0; padding: 18px 20px; font-size: .875rem; transition: border-color .18s ease, transform .2s var(--ease-spring), box-shadow .18s ease; }
    .video-direct-link:hover { text-decoration: none; border-color: color-mix(in srgb, var(--accent) 42%, var(--border)); transform: translateY(-2px); box-shadow: var(--shadow-card); }
    .video-cover { display: block; position: relative; width: 156px; flex-shrink: 0; aspect-ratio: 16 / 9; border: 1px solid var(--border-subtle); border-radius: 10px; overflow: hidden; background: #fff; }
    .video-cover::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 48%, rgba(20, 16, 12, .22) 100%); pointer-events: none; }
    .video-description { display: block; color: var(--text-muted); font-size: 12.5px; margin-top: 4px; }
    .video-direct-link > span { min-width: 0; }
    .video-direct-link strong { display: inline-flex; align-items: center; gap: 4px; font-weight: 640; font-size: .95rem; color: var(--text); }
    .video-direct-link strong .icon { color: var(--accent); width: 15px; height: 15px; transition: transform .18s ease; }
    .video-direct-link:hover strong .icon { transform: translate(2px, -2px); }
    .video-address { display: block; color: var(--text-muted); font-size: 11.5px; overflow-wrap: anywhere; margin-top: 3px; opacity: .82; }
    .video-sidebar-preview { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .32s var(--ease-out); }
    .video-direct-link:hover .video-sidebar-preview { transform: scale(1.04); }
    .video-play { position: absolute; z-index: 1; right: 8px; bottom: 8px; background: linear-gradient(135deg, var(--accent), var(--accent-warm)); color: var(--on-accent); display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; box-shadow: 0 4px 12px rgba(194, 65, 12, .38); transition: transform .22s var(--ease-spring), box-shadow .2s ease; }
    .video-direct-link:hover .video-play { transform: scale(1.1); box-shadow: 0 6px 16px rgba(194, 65, 12, .48); }
    .video-play .icon { width: 13px; height: 13px; margin-left: 1px; }

    /* ===== 核心特性 4 宫格 ===== */
    .feature-highlights { margin-top: 22px; padding: 16px 0; border-block: 1px solid var(--border-subtle); }
    .feature-highlights ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; list-style: none; margin: 0; padding: 0; }
    .feature-highlights li { display: flex; align-items: flex-start; gap: 12px; min-width: 0; padding: 12px; border-radius: 12px; border: 1px solid transparent; transition: background-color .18s ease, border-color .18s ease, transform .2s var(--ease-spring), box-shadow .18s ease; }
    .feature-highlights li:hover { background: var(--surface); border-color: var(--border-subtle); box-shadow: var(--shadow-sm); transform: translateY(-2px); }
    .feature-symbol { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 36px; height: 36px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--accent) 20%, transparent); background: linear-gradient(135deg, var(--accent-soft), color-mix(in srgb, var(--accent) 12%, var(--surface))); color: var(--accent); transition: transform .22s var(--ease-spring); }
    .feature-highlights li:hover .feature-symbol { transform: scale(1.06) rotate(-3deg); }
    .feature-highlights h2 { font-size: .875rem; font-weight: 640; }
    .feature-highlights p { margin-top: 3px; color: var(--text-muted); font-size: .8125rem; line-height: 1.55; overflow-wrap: anywhere; }

    /* ===== 指引与 FAQ ===== */
    .quick-help-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; margin-top: 22px; }
    .quick-help-panel, .support-details { min-width: 0; padding: 0 22px; transition: border-color .18s ease; }
    .quick-help-panel:hover, .support-details:hover { border-color: var(--border); }
    .quick-help-panel > summary { min-height: 58px; }
    .quick-help-panel > summary .icon { color: var(--text-muted); }
    .quick-help-content { padding: 4px 0 22px; border-top: 1px solid var(--border-subtle); }
    .quick-help-action { margin-top: 14px; }

    /* ===== 折叠参考区 ===== */
    .support-details { margin-top: 20px; }
    .support-details > summary { min-height: 52px; color: var(--text-muted); font-weight: 560; }
    .support-details > .section:first-of-type { border-top: 1px solid var(--border-subtle); }
    .support-details > .section:last-child { border-bottom: 0; }

    .section-heading { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
    .section-heading a, .section-heading button { font-size: .875rem; }
    .text-action { display: inline-flex; align-items: center; gap: 6px; background: transparent; border: 0; color: var(--link); font-weight: 560; padding: 4px 0; transition: color .16s ease; }
    .text-action .icon { transition: transform .18s ease; }
    .text-action:hover { color: var(--accent-hover); }
    .text-action:hover .icon { transform: translate(2px, -1px); }

    .steps-grid { display: grid; gap: 20px; list-style: none; padding: 14px 0 0; margin: 0; }
    .steps-grid li { position: relative; display: grid; grid-template-columns: 34px minmax(0, 1fr); column-gap: 14px; row-gap: 5px; }
    .steps-grid li:not(:last-child)::after { content: ''; position: absolute; left: 16px; top: 38px; bottom: -14px; width: 1px; background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 34%, var(--border)), var(--border-subtle)); }
    .steps-grid h3, .steps-grid p, .verify-command { grid-column: 2; }
    .step-number { grid-column: 1; grid-row: 1 / 3; align-self: start; width: 34px; height: 34px; border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--border)); border-radius: 50%; text-align: center; background: var(--accent-soft); color: var(--accent); font: 600 12px/32px var(--font-mono); transition: transform .2s var(--ease-spring), border-color .2s ease; }
    .steps-grid li:hover .step-number { transform: scale(1.06); border-color: color-mix(in srgb, var(--accent) 60%, transparent); }
    .steps-grid p { color: var(--text-muted); font-size: .875rem; }
    .verify-command { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 4px 0; padding: 4px 6px 4px 12px; border: 1px solid var(--border-subtle); border-radius: 9px; background: var(--code-bg); max-width: 360px; transition: border-color .18s ease; }
    .verify-command:hover { border-color: color-mix(in srgb, var(--accent) 40%, var(--border)); }
    .verify-command code { min-width: 0; color: var(--text); }
    .verify-command .icon-btn { width: 30px; height: 30px; }

    .faq-list { padding-top: 6px; }
    .faq-list > details { border-top: 1px solid var(--border-subtle); }
    .faq-list > details:first-child { border-top: 0; }
    .faq-list summary { font-size: .95rem; font-weight: 540; padding: 13px 0; }
    .faq-list summary:hover { color: var(--accent); }
    .faq-list p { padding: 0 0 15px; color: var(--text-muted); font-size: .875rem; line-height: 1.7; }

    .table-wrap { overflow-x: auto; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--surface-elevated); }
    table { width: 100%; border-collapse: collapse; font-size: .875rem; text-align: left; }
    thead { background: color-mix(in srgb, var(--surface-muted) 72%, transparent); }
    th { color: var(--text-muted); font-weight: 560; font-size: .8125rem; }
    th, td { padding: 12px 16px; border-bottom: 1px solid var(--border-subtle); }
    tbody tr { transition: background-color .15s ease; }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover { background: color-mix(in srgb, var(--accent-soft) 42%, transparent); }
    .td-name { font-weight: 650; white-space: nowrap; }
    .mirror-note { font-size: .875rem; color: var(--text-muted); margin-top: 12px; }
    .path-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 20px; }
    .path-item { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--surface-muted); font-size: .85rem; }
    .path-item span { font-weight: 600; color: var(--text); }
    .path-item code { color: var(--text-muted); }
    .technical-details > h2 { margin-bottom: 20px; }
    .merged-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 36px; }
    .env-list { margin: 0; }
    .env-list dt { font: 600 12.5px/1.7 var(--font-mono); color: var(--accent); overflow-wrap: anywhere; }
    .env-list dd { margin: 4px 0 18px; color: var(--text-muted); font-size: .875rem; }
    .resources-list { list-style: none; margin: 12px 0 0; padding: 0; }
    .resources-list li { padding: 8px 0; font-size: .875rem; border-bottom: 1px solid var(--border-subtle); }
    .resources-list li:last-child { border-bottom: 0; }

    .stats-grid { display: flex; gap: 10px 18px; margin: 12px 0 0; flex-wrap: wrap; }
    .stats-grid > div { display: flex; gap: 6px; align-items: baseline; padding: 7px 12px; border-radius: 9px; background: color-mix(in srgb, var(--surface-muted) 64%, transparent); }
    .stat-value { font-size: 1.18rem; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -.015em; color: var(--accent); }
    .stat-value.stat-updated { animation: panel-enter .28s ease-out; }
    .stat-label { font-size: .82rem; color: var(--text-muted); }
    .recent-installs { margin-top: 12px; border-top: 1px solid var(--border-subtle); padding-top: 8px; }
    .recent-installs > summary { color: var(--text-muted); padding: 4px 0; font-size: 12px; }
    .recent-installs > summary:hover { color: var(--text); }
    .recent-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; font-size: 12px; padding: 6px 0; border-bottom: 1px dashed var(--border-subtle); }
    .recent-item:last-child { border-bottom: 0; }
    .ri-location { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .ri-time, .recent-placeholder { color: var(--text-muted); }
    .recent-toggle-btn { font-size: 12px; font-weight: 560; background: transparent; color: var(--link); border: 0; padding: 8px 0 2px; }

    /* ===== 页脚与 Toast ===== */
    .footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-top: 24px; padding: 20px 0 28px; border-top: 1px solid var(--border-subtle); font-size: .875rem; color: var(--text-muted); }
    .footer-sub { font-size: 12px; margin-top: 6px; opacity: .85; }
    .footer-links { display: flex; flex-wrap: wrap; gap: 18px; align-items: center; }
    .footer-links a { display: inline-flex; align-items: center; gap: 5px; }
    .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 200; background: var(--text); color: var(--bg); border-radius: 999px; font-size: .84rem; font-weight: 540; max-width: calc(100% - 32px); width: max-content; pointer-events: none; }
    .toast:not(:empty) { padding: 9px 18px; box-shadow: 0 12px 28px -6px rgba(0, 0, 0, .28); animation: toast-in .22s var(--ease-spring); }
    .skip-link { position: fixed; z-index: 200; top: -100px; left: 16px; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 8px 16px; box-shadow: var(--shadow-sm); }
    .skip-link:focus { top: 8px; }
    #mirror-egg { display: none; }
    #mirror-egg.egg-show { display: table-row; animation: panel-enter .22s ease-out; }

    /* ===== 关键帧动效 ===== */
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { to { opacity: .35; } }
    @keyframes live-pulse { 0%, 100% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--green) 22%, transparent); } 50% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--green) 6%, transparent); } }
    @keyframes cue-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
    @keyframes cheers-clink {
      0% { transform: translate(calc(var(--dir) * 10px), 4px) rotate(calc(var(--dir) * 10deg)); opacity: .2; }
      28% { transform: translate(calc(var(--dir) * 12px), -3px) rotate(calc(var(--dir) * 14deg)); opacity: 1; }
      52% { transform: translate(calc(var(--dir) * -3px), -5px) rotate(calc(var(--dir) * -12deg)); }
      68% { transform: translate(calc(var(--dir) * 3px), 0) rotate(calc(var(--dir) * 3deg)); }
      84% { transform: translate(calc(var(--dir) * -1px), 0) rotate(calc(var(--dir) * -1.5deg)); }
      100% { transform: translate(0, 0) rotate(0deg); }
    }
    @keyframes cheers-spark { 0% { opacity: 0; transform: scale(.35) translateY(5px); } 35% { opacity: 1; transform: scale(1.12) translateY(-2px); } 100% { opacity: 0; transform: scale(.85) translateY(-7px); } }
    @keyframes float-up { 0% { opacity: 0; transform: translateY(7px) scale(.6); } 40% { opacity: .9; transform: translateY(-2px) scale(1.03); } 100% { opacity: 0; transform: translateY(-13px) scale(.75); } }
    @keyframes farewell-setdown { 0% { transform: translate(-4px, -9px) rotate(-13deg); opacity: .25; } 42% { transform: translate(0, -1px) rotate(2deg); opacity: 1; } 70% { transform: translate(0, 1px) rotate(-1deg); } 100% { transform: translate(0, 0) rotate(0deg); opacity: 1; } }
    @keyframes farewell-drain { 0% { transform: scaleY(1.85); opacity: .95; } 65% { transform: scaleY(.85); opacity: .82; } 100% { transform: scaleY(.72); opacity: .75; } }
    @keyframes splash-failsafe { 0%, 82% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; pointer-events: none; } }
    @keyframes message-arrive { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes panel-enter { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes disclosure-open { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes copy-pop { 0%, 100% { transform: scale(1); } 55% { transform: scale(1.1); } }
    @keyframes toast-in { from { opacity: 0; transform: translate(-50%, 10px) scale(.94); } to { opacity: 1; transform: translate(-50%, 0) scale(1); } }
    @keyframes dialog-pop { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @keyframes backdrop-fade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes workspace-expand-in { from { opacity: .9; transform: scale(.988); } to { opacity: 1; transform: scale(1); } }

    /* ===== 响应式布局 ===== */
    @media (max-width: 960px) {
      .feature-highlights ul { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      .project-overview { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 800px) {
      .hero-note, .architecture-note { display: none; }
      .steps-grid { gap: 16px; }
      .merged-grid { gap: 24px; }
      .quick-help-grid { grid-template-columns: minmax(0, 1fr); gap: 14px; margin-top: 16px; }
      .quick-help-panel, .support-details { padding: 0 16px; }
      .quick-help-panel > summary { min-height: 50px; }
    }
    @media (max-width: 640px) {
      .header-inner, .container { padding: 0 16px; }
      .header-inner { min-height: 60px; gap: 8px; }
      .first-screen { min-height: calc(100dvh - 60px); padding: 18px 0 16px; gap: 18px; }
      .header-actions { gap: 8px; }
      .header-support { padding: 6px 10px; gap: 4px; }
      .support-long-label, .header-source span, .terminal-identity, [data-tooltip]::after { display: none; }
      .header-source { padding: 8px; }
      .wordmark { font-size: 1rem; gap: 7px; }
      .wordmark-badge { width: 26px; height: 26px; padding: 1.5px; }
      h1 { font-size: 1.55rem; }
      .hero p { font-size: .875rem; }
      .theme-option { width: 30px; height: 32px; }
      .terminal-dashboard { --workspace-body-h: auto; }
      .terminal-header { grid-template-columns: 1fr auto; padding: 8px; gap: 8px; }
      .terminal-tabs { min-width: 0; }
      .terminal-tab { flex: 1; padding-inline: 10px; }
      .terminal-body { padding: 16px; min-height: 0; }
      .install-facts { grid-template-columns: 1fr; }
      .os-selector-wrapper { gap: 10px; margin-bottom: 16px; }
      .os-segment { min-height: 34px; }
      .install-meta { align-items: flex-start; flex-direction: column; gap: 12px; }
      .command-line { gap: 8px; padding-left: 12px; }
      .cmd-header { padding-inline: 12px; }
      .cmd-box-modern { font-size: 13px; }
      .copy-btn-modern { width: 40px; height: 40px; }
      .steps-grid, .merged-grid, .path-grid { grid-template-columns: 1fr; gap: 20px; }
      .feature-highlights { margin-top: 18px; padding-block: 14px; }
      .feature-highlights ul { gap: 10px; }
      .feature-highlights li { gap: 10px; padding: 10px; }
      .feature-symbol { width: 32px; height: 32px; border-radius: 9px; }
      .feature-symbol .icon { width: 16px; height: 16px; }
      .video-direct-link { flex-direction: column; align-items: stretch; gap: 12px; }
      .video-cover { width: 100%; }
      .section { padding: 22px 0; }
      .path-grid { gap: 10px; }
      .path-item { flex-direction: row; justify-content: space-between; align-items: center; gap: 12px; }
      .path-item code { text-align: right; min-width: 0; }
      .terminal-dashboard.expanded { inset: 0; height: 100dvh; border-radius: 0; }
      .expanded .terminal-header { border-radius: 0; }
      .expanded .terminal-body { padding-bottom: max(12px, env(safe-area-inset-bottom)); }
      .footer { flex-direction: column; }
      th, td { padding: 11px 10px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .local-motion-overlay { display: none !important; }
      *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
    }
    @media (max-width: 520px) {
      .header-source { display: none; }
      .support-dialog { padding: 18px 16px 16px; }
    }
    @media (max-width: 380px) {
      .header-inner, .container { padding-inline: 12px; }
      .terminal-body { padding: 12px; }
    }
  </style>`;
}
