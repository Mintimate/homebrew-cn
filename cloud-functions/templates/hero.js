// 啤酒 Cheers 双杯碰杯插画（全站唯一一份，右杯通过 <use> 镜像复用左杯路径）
export function getCheersArtwork(idPrefix = 'cheers') {
  const beerId = `${idPrefix}-beer`, foamId = `${idPrefix}-foam`, mugId = `${idPrefix}-mug`;
  return `<svg class="cheers-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${beerId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="55%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b43c0a"/></linearGradient>
      <linearGradient id="${foamId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffdf8"/><stop offset="100%" stop-color="#fde8c8"/></linearGradient>
      <g id="${mugId}">
        <path d="M24 46 H18 A7 7 0 0 0 11 53 V63 A7 7 0 0 0 18 70 H24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="26" y="45" width="30" height="33" rx="4.5" fill="url(#${beerId})"/>
        <path d="M24 40 V74 A6 6 0 0 0 30 80 H52 A6 6 0 0 0 58 74 V40" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M35 51 V71" stroke="#fff7ed" stroke-opacity=".48" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M46 51 V71" stroke="#fff7ed" stroke-opacity=".32" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M23 41 C18 41 18 32 24 31 C25 25 32 23 38 25 C43 22 52 24 54 31 C60 32 60 41 55 41 H45 C43 41 42.5 46 39.5 46 C36.5 46 36 41 34 41 Z" fill="url(#${foamId})" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
      </g>
    </defs>
    <g class="cheers-burst">
      <path class="cheers-ray ray-1" d="M70 16 V7" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round"/>
      <path class="cheers-ray ray-2" d="M59 20 L53 13" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>
      <path class="cheers-ray ray-3" d="M81 20 L87 13" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>
      <circle class="cheers-bubble b-1" cx="65" cy="24" r="2.2" fill="#fbbf24"/>
      <circle class="cheers-bubble b-2" cx="76" cy="22" r="1.8" fill="var(--accent)"/>
      <circle class="cheers-bubble b-3" cx="70" cy="28" r="1.6" fill="#fde68a"/>
    </g>
    <g class="cheers-mug cheers-mug-left"><use href="#${mugId}"/></g>
    <g class="cheers-mug cheers-mug-right"><use href="#${mugId}" transform="translate(140 0) scale(-1 1)"/></g>
  </svg>`;
}

// 空杯告别插画（展开「卸载 Homebrew」时复用的局部「See you」彩蛋）
export function getFarewellMugArtwork(idPrefix = 'farewell') {
  const dregId = `${idPrefix}-dreg`;
  return `<svg class="cheers-svg farewell-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" fill="none" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${dregId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b" stop-opacity=".75"/><stop offset="100%" stop-color="#b43c0a" stop-opacity=".9"/></linearGradient></defs>
    <path d="M40 85 H100" stroke="currentColor" stroke-opacity=".28" stroke-width="2.4" stroke-linecap="round"/>
    <g class="farewell-wisps">
      <circle class="farewell-wisp w-1" cx="63" cy="24" r="2.1" fill="#fbbf24"/>
      <circle class="farewell-wisp w-2" cx="76" cy="20" r="1.7" fill="var(--text-muted)"/>
      <path class="farewell-wisp w-3" d="M69 27 C67 22 72 19 70 14" stroke="currentColor" stroke-opacity=".42" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <g class="farewell-mug">
      <path d="M88 45 H95 A7 7 0 0 1 102 52 V63 A7 7 0 0 1 95 70 H88" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect class="farewell-dreg" x="52" y="69" width="34" height="9" rx="3.5" fill="url(#${dregId})"/>
      <path d="M54 69 Q62 66 69 69 Q76 71 84 69" stroke="#fde8c8" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M48 34 H90" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M50 34 V74 A6 6 0 0 0 56 80 H82 A6 6 0 0 0 88 74 V34" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M60 44 V63" stroke="currentColor" stroke-opacity=".18" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M75 46 V61" stroke="currentColor" stroke-opacity=".14" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="58" cy="40" r="2" fill="#fde8c8" fill-opacity=".7"/><circle cx="66" cy="44" r="1.5" fill="#fde8c8" fill-opacity=".55"/><circle cx="79" cy="41" r="1.8" fill="#fde8c8" fill-opacity=".65"/>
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
      ${getFarewellMugArtwork('local')}
      <p class="local-motion-caption farewell-caption"><span>See you</span><span class="cheers-sep" aria-hidden="true">·</span><span class="local-motion-target">卸载</span></p>
    </div>
  </div>`;
}

// 顶栏（吸顶毛玻璃，简洁克制）
export function getSiteHeader() {
  return `<header class="site-header">
    <div class="header-inner">
      <a class="wordmark" href="/" aria-label="Homebrew CN 首页"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19h8"></path><path d="m4 17 6-6-6-6"></path></svg><span>Homebrew <strong>CN</strong></span></a>
      <div class="header-actions">
        <a class="header-source" href="https://github.com/Mintimate/homebrew-cn" target="_blank" rel="noopener noreferrer"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"></path><path d="m8 6-6 6 6 6"></path></svg><span>源码</span></a>
        <button id="support-open" class="header-support" type="button" aria-label="赞赏支持" aria-haspopup="dialog" aria-controls="support-dialog" aria-expanded="false"><svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9M16 10h2a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-2M9 12v5m4-5v5"/><path d="M5 9a3 3 0 0 1 0-6 3 3 0 0 1 5-1 3 3 0 0 1 5 2 2.5 2.5 0 1 1 2 5H5Z"/></svg><span>赞赏<span class="support-long-label">支持</span></span></button>
        <div class="theme-picker" role="group" aria-label="主题">
          <button class="icon-btn theme-option" type="button" data-theme-mode="light" aria-label="亮色" aria-pressed="false" data-tooltip="亮色"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg></button><button class="icon-btn theme-option" type="button" data-theme-mode="system" aria-label="跟随系统" aria-pressed="true" data-tooltip="跟随系统"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg></button><button class="icon-btn theme-option" type="button" data-theme-mode="dark" aria-label="暗色" aria-pressed="false" data-tooltip="暗色"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"></path></svg></button>
        </div>
      </div>
    </div>
  </header>`;
}

// 首屏居中 Hero：直接复用静态 /favicon.svg（省去 14KB 内联路径）+ 轻量外圈轨道环（hover 旋转回正 + 点击 Q 弹）
export function getHero() {
  return `<div class="hero">
    <button type="button" id="hero-brand-logo" class="hero-brand-btn" aria-label="Homebrew CN 品牌徽章，点击触发 Q 弹动效" title="Homebrew CN">
      <span id="hero-brand-jelly" class="brand-logo-jelly">
        <svg class="brand-orbit-svg" viewBox="0 0 72 72" fill="none" aria-hidden="true" focusable="false">
          <defs><linearGradient id="brand-orbit-grad" x1="8" y1="64" x2="64" y2="8" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="var(--accent)"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#fde047"/></linearGradient></defs>
          <g id="hero-brand-orbit" class="brand-logo-orbit">
            <path d="M58.8 14.8 A31 31 0 1 0 60.4 55.2" stroke="url(#brand-orbit-grad)" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
            <path d="M66.2 30.8 A31 31 0 0 1 66.3 41.2" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" opacity=".7"/>
            <circle cx="58.8" cy="14.8" r="2.2" fill="#f59e0b"/><circle cx="60.4" cy="55.2" r="2" fill="var(--accent)"/>
          </g>
        </svg>
        <img class="brand-favicon-img" src="/favicon.svg" alt="" width="54" height="54" decoding="async">
      </span>
    </button>
    <div class="hero-copy">
      <h1>Homebrew <span class="hero-accent">国内镜像安装</span></h1>
      <p>macOS 与 Linux，一条命令完成安装与镜像配置。</p>
    </div>
    <span class="hero-note"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>开源 · 免费</span>
  </div>`;
}
