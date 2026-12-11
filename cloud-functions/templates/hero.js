// 啤酒 Cheers 双杯碰杯插画（与 /favicon.svg 同源红杯金柄 + 闪电微光，左右杯镜像复用同一路径）
export function getCheersArtwork(idPrefix = 'cheers') {
  const cupId = `${idPrefix}-cup`, handleId = `${idPrefix}-handle`, foamId = `${idPrefix}-foam`, mugId = `${idPrefix}-mug`;
  return `<svg class="cheers-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${cupId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e1584a"/><stop offset="52%" stop-color="#d43325"/><stop offset="100%" stop-color="#a9221b"/></linearGradient>
      <linearGradient id="${handleId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e4b653"/><stop offset="100%" stop-color="#c28a22"/></linearGradient>
      <linearGradient id="${foamId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffdf8"/><stop offset="100%" stop-color="#fde8c8"/></linearGradient>
      <g id="${mugId}">
        <path d="M25 47 H19 A6.5 6.5 0 0 0 12.5 53.5 V62.5 A6.5 6.5 0 0 0 19 69 H25" stroke="url(#${handleId})" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="26" y="42" width="30" height="36" rx="5" fill="url(#${cupId})"/>
        <path d="M25 40 V74 A5.5 5.5 0 0 0 30.5 79.5 H51.5 A5.5 5.5 0 0 0 57 74 V40" stroke="currentColor" stroke-opacity=".78" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M43.5 48 L36.5 59.5 H42 L38.5 71 L47.5 57.5 H42 Z" fill="#fed740"/>
        <path d="M24 41 C19.5 41 19.5 33 25 32 C26.5 26.5 33 24.5 38.5 26.5 C43.5 23.5 51.5 25.5 53.5 32 C58.5 33 58.5 41 54 41 H45 C43.2 41 42.6 45 40 45 C37.4 45 36.8 41 35 41 Z" fill="url(#${foamId})" stroke="currentColor" stroke-opacity=".72" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
    </defs>
    <g class="cheers-burst">
      <path class="cheers-ray ray-1" d="M70 16 V7" stroke="#fed740" stroke-width="2.4" stroke-linecap="round"/>
      <path class="cheers-ray ray-2" d="M59 20 L53 13" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"/>
      <path class="cheers-ray ray-3" d="M81 20 L87 13" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"/>
      <circle class="cheers-bubble b-1" cx="65" cy="24" r="2" fill="#fed740"/>
      <circle class="cheers-bubble b-2" cx="76" cy="22" r="1.7" fill="#e4b653"/>
      <circle class="cheers-bubble b-3" cx="70" cy="28" r="1.5" fill="#fde68a"/>
    </g>
    <g class="cheers-mug cheers-mug-left"><use href="#${mugId}"/></g>
    <g class="cheers-mug cheers-mug-right"><use href="#${mugId}" transform="translate(140 0) scale(-1 1)"/></g>
  </svg>`;
}

// 空杯告别插画（与 Cheers 同一杯型，仅保留杯底余沫，用于展开「卸载 Homebrew」）
export function getFarewellMugArtwork(idPrefix = 'farewell') {
  const dregId = `${idPrefix}-dreg`, handleId = `${idPrefix}-handle`;
  return `<svg class="cheers-svg farewell-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${dregId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d43325" stop-opacity=".75"/><stop offset="100%" stop-color="#a9221b" stop-opacity=".9"/></linearGradient>
      <linearGradient id="${handleId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e4b653"/><stop offset="100%" stop-color="#c28a22"/></linearGradient>
    </defs>
    <path d="M42 84 H98" stroke="currentColor" stroke-opacity=".24" stroke-width="2.2" stroke-linecap="round"/>
    <g class="farewell-wisps">
      <circle class="farewell-wisp w-1" cx="64" cy="25" r="1.9" fill="#fed740"/>
      <circle class="farewell-wisp w-2" cx="76" cy="21" r="1.6" fill="var(--text-muted)"/>
      <path class="farewell-wisp w-3" d="M70 28 C68 23 73 20 71 15" stroke="currentColor" stroke-opacity=".38" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <g class="farewell-mug">
      <path d="M86 47 H92 A6.5 6.5 0 0 1 98.5 53.5 V62.5 A6.5 6.5 0 0 1 92 69 H86" stroke="url(#${handleId})" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect class="farewell-dreg" x="55" y="69" width="30" height="9" rx="3.5" fill="url(#${dregId})"/>
      <path d="M56 69 Q63 66.5 70 69 Q77 71 84 69" stroke="#fde8c8" stroke-opacity=".82" stroke-width="2" stroke-linecap="round"/>
      <path d="M52 38 H88" stroke="currentColor" stroke-opacity=".78" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M54 38 V74 A5.5 5.5 0 0 0 59.5 79.5 H80.5 A5.5 5.5 0 0 0 86 74 V38" stroke="currentColor" stroke-opacity=".78" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M63 47 V63" stroke="currentColor" stroke-opacity=".16" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M76 49 V62" stroke="currentColor" stroke-opacity=".12" stroke-width="2" stroke-linecap="round"/>
    </g>
  </svg>`;
}

// 全站唯一动效遮罩单例：Cheers 初始即作全屏开屏，淡出后直接复用于所有局部切换与展开；Farewell 用于卸载告别
export function getMotionOverlays() {
  return `<div id="local-cheers-overlay" class="local-motion-overlay is-splash is-active" aria-hidden="true">
    <div class="local-motion-stage">
      ${getCheersArtwork('local')}
      <p class="local-motion-caption"><span>Cheers</span><span class="cheers-sep" aria-hidden="true">·</span><span class="local-motion-target">Homebrew CN</span></p>
    </div>
  </div>
  <div id="local-farewell-overlay" class="local-motion-overlay local-farewell-overlay" aria-hidden="true" hidden>
    <div class="local-motion-stage">
      ${getFarewellMugArtwork('farewell')}
      <p class="local-motion-caption farewell-caption"><span>See you</span><span class="cheers-sep" aria-hidden="true">·</span><span class="local-motion-target">卸载</span></p>
    </div>
  </div>`;
}

// 顶栏（吸顶毛玻璃：左上角统一使用 /favicon.svg 品牌徽章，赞赏按钮采用简洁爱心图标避免多套啤酒变体）
export function getSiteHeader() {
  return `<header class="site-header">
    <div class="header-inner">
      <a class="wordmark" href="/" aria-label="Homebrew CN 首页"><span class="wordmark-badge" aria-hidden="true"><img class="brand-favicon-img" src="/favicon.svg" alt="" width="24" height="24" decoding="async"></span><span>Homebrew <strong>CN</strong></span></a>
      <div class="header-actions">
        <a class="header-source" href="https://github.com/Mintimate/homebrew-cn" target="_blank" rel="noopener noreferrer"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"></path><path d="m8 6-6 6 6 6"></path></svg><span>源码</span></a>
        <button id="support-open" class="header-support" type="button" aria-label="赞赏支持" aria-haspopup="dialog" aria-controls="support-dialog" aria-expanded="false"><svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg><span>赞赏<span class="support-long-label">支持</span></span></button>
        <div class="theme-picker" role="group" aria-label="主题">
          <button class="icon-btn theme-option" type="button" data-theme-mode="light" aria-label="亮色" aria-pressed="false" data-tooltip="亮色"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg></button><button class="icon-btn theme-option" type="button" data-theme-mode="system" aria-label="跟随系统" aria-pressed="true" data-tooltip="跟随系统"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg></button><button class="icon-btn theme-option" type="button" data-theme-mode="dark" aria-label="暗色" aria-pressed="false" data-tooltip="暗色"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"></path></svg></button>
        </div>
      </div>
    </div>
  </header>`;
}

// 首屏居中 Hero：保持纯净标题排版，品牌徽章已收敛至顶栏左上角
export function getHero() {
  return `<div class="hero">
    <div class="hero-copy">
      <h1>Homebrew <span class="hero-accent">国内镜像安装</span></h1>
      <p>macOS 与 Linux，一条命令完成安装与镜像配置。</p>
    </div>
    <span class="hero-note"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>开源 · 免费</span>
  </div>`;
}
