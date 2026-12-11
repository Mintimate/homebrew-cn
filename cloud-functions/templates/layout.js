import { getAdvertisement } from './advertisement.js';
import { getAiChatPanel } from './ai-chat/markup.js';
import { getClientScript } from './client-script.js';
import { getEnvDetails } from './faq.js';
import { getFeatures, getQuickHelp, getStepsAndMirrors, getVideoCard } from './features.js';
import { getFooter } from './footer.js';
import { getHero, getMotionOverlays, getSiteHeader } from './hero.js';
import { getOnboardingPanel } from './onboarding.js';
import { getStatsCard } from './stats-card.js';
import { getStyles } from './styles.js';
import { getSupportDialog } from './support.js';

function renderUmamiScript(scriptUrl, websiteId) {
  const id = websiteId?.trim();
  if (!scriptUrl || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id ?? '')) return '';

  let url;
  try {
    url = new URL(scriptUrl);
  } catch {
    return '';
  }
  if (url.protocol !== 'https:' || url.username || url.password) return '';

  const src = url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  return `\n    <script defer src="${src}" data-website-id="${id}"></script>`;
}

// 首屏聚焦安装命令工作区，向下滑动展开数据、教程与明细。
export function renderPage({ umamiScriptUrl, umamiWebsiteId } = {}) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Homebrew CN 镜像一键安装 — 国内极速安装 Homebrew (macOS/Linux)</title>
    <meta name="description" content="专为国内用户优化的 Homebrew 一键安装脚本，支持 macOS 和 Linux，内置中科大 USTC、阿里云、清华 TUNA 镜像源，告别龟速下载。">
    <meta name="keywords" content="Homebrew,安装,镜像,国内,macOS,Linux,brew,USTC,TUNA,阿里云,linuxbrew">
    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
    <link rel="canonical" href="https://brew-cn.mintimate.cn/">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="zh_CN">
    <meta property="og:site_name" content="Homebrew CN">
    <meta property="og:title" content="Homebrew CN 镜像一键安装 — 国内极速安装 Homebrew">
    <meta property="og:description" content="面向国内网络环境的 Homebrew 一键安装脚本，支持 macOS、Linux 与 USTC、阿里云、清华 TUNA 镜像源。">
    <meta property="og:url" content="https://brew-cn.mintimate.cn/">
    <meta property="og:image" content="https://brew-cn.mintimate.cn/assets/startShell.webp">
    <meta property="og:image:width" content="2382">
    <meta property="og:image:height" content="1056">
    <meta property="og:image:alt" content="Homebrew CN 安装脚本终端界面">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="Homebrew CN 镜像一键安装">
    <meta name="twitter:description" content="面向国内网络环境的 Homebrew 一键安装脚本，支持 macOS、Linux 与多个镜像源。">
    <meta name="twitter:image" content="https://brew-cn.mintimate.cn/assets/startShell.webp">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">
    <link rel="icon" href="/favicon.ico" type="image/x-icon">
    <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite","@id":"https://brew-cn.mintimate.cn/#website","url":"https://brew-cn.mintimate.cn/","name":"Homebrew CN","inLanguage":"zh-CN"},{"@type":"WebPage","@id":"https://brew-cn.mintimate.cn/#webpage","url":"https://brew-cn.mintimate.cn/","name":"Homebrew CN 镜像一键安装","description":"面向国内网络环境的 Homebrew 一键安装脚本，支持 macOS、Linux 与多个镜像源。","inLanguage":"zh-CN","isPartOf":{"@id":"https://brew-cn.mintimate.cn/#website"},"mainEntity":{"@type":"SoftwareApplication","name":"Homebrew CN 安装脚本","applicationCategory":"DeveloperApplication","operatingSystem":"macOS, Linux","downloadUrl":"https://brew-cn.mintimate.cn/install","license":"https://opensource.org/license/mit","isAccessibleForFree":true}}]}</script>
    <script>try{var t=localStorage.getItem('brew-cn-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){}</script>
${getStyles()}
    <script id="adsense-loader" async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8322854923336162" crossorigin="anonymous" onerror="this.dataset.loadFailed='true'"></script>
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js" defer></script>${renderUmamiScript(umamiScriptUrl, umamiWebsiteId)}
</head>
<body class="app-grid-background">
    <a class="skip-link" href="#main">跳到主要内容</a>
    ${getMotionOverlays()}
    ${getSiteHeader()}
    <div class="container">
        <main id="main">
            <section class="first-screen" aria-label="快捷安装工作区">
                ${getHero()}
                <section class="terminal-dashboard" id="ai-chat-window" aria-label="安装与 AI 排障">
                    <div class="terminal-header">
                        <div class="terminal-identity" aria-hidden="true"><span class="terminal-dot red"></span><span class="terminal-dot yellow"></span><span class="terminal-dot green"></span></div>
                        <div class="terminal-tabs" role="tablist" aria-label="工作区">
                            <button id="tab-install" class="terminal-tab active" role="tab" aria-selected="true" aria-controls="panel-install" data-tab="install" onclick="switchTerminalTab('install')"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19h8"></path><path d="m4 17 6-6-6-6"></path></svg>安装</button>
                            <button id="tab-ai-chat" class="terminal-tab" role="tab" aria-selected="false" aria-controls="panel-ai-chat" tabindex="-1" data-tab="ai-chat" onclick="switchTerminalTab('ai-chat')"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"></path></svg>AI 排障</button>
                        </div>
                        <button id="workspace-expand" class="icon-btn" type="button" aria-label="展开工作区" aria-pressed="false" data-tooltip="展开工作区"><svg class="icon " xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg></button>
                    </div>
                    <div class="terminal-body">
                        ${getOnboardingPanel()}
                        ${getAiChatPanel()}
                    </div>
                </section>
                <button type="button" id="scroll-cue" class="scroll-cue" aria-label="向下滑动查看明细与帮助">
                    <span>下滑查看数据、教程与明细</span>
                    <svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                </button>
            </section>

            <div class="details-section" id="details-section">
                <div class="details-divider" aria-hidden="true"><span>更多信息与使用明细</span></div>
                ${getAdvertisement()}
                <section class="project-overview" id="project-overview" aria-label="项目数据与视频教程">
                    ${getStatsCard()}
                    ${getVideoCard()}
                </section>
                ${getFeatures()}
                ${getQuickHelp()}
                <details class="support-details" id="installation-help">
                    <summary>镜像与配置参考 <svg class="icon disclosure-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary>
                    ${getStepsAndMirrors()}
                    ${getEnvDetails()}
                </details>
            </div>
        </main>
        ${getFooter()}
    </div>
    ${getSupportDialog()}
    <div id="copy-feedback" class="toast" role="status" aria-live="polite"></div>
    ${getClientScript()}
</body>
</html>`;
}
