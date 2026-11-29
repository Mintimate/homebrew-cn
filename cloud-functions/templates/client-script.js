import { getSupportClientLines } from './support.js';
import { getAiChatClientSource } from './ai-chat/controller.js';

const UI_ICONS = {
  Assistant: `<svg class="icon assistant-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.5 9.5 v8.5 a2 2 0 0 0 2 2 h3 a2 2 0 0 0 2 -2 v-8.5"/><path d="M13.5 11.5 h2 a1.5 1.5 0 0 1 1.5 1.5 v3 a1.5 1.5 0 0 1 -1.5 1.5 h-2"/><path d="M18 3 Q18 7 22 7 Q18 7 18 11 Q18 7 14 7 Q18 7 18 3 Z" fill="currentColor" stroke="none" opacity="0.85"/></svg>`,
  Copy: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>`,
  Check: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>`,
  X: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>`,
  ArrowUp: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>`,
  Square: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3"></rect></svg>`,
  RotateCcw: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>`,
  Download: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path></svg>`,
  Terminal: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19h8"></path><path d="m4 17 6-6-6-6"></path></svg>`,
  ChevronDown: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>`,
  Maximize2: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg>`,
  Minimize2: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg>`,
  LoaderCircle: `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>`,
};

export function getClientScript() {
  const supportCode = getSupportClientLines().join('\n');
  const aiChatCode = getAiChatClientSource();

  return `\n    <script>
${supportCode}
    const UI_ICONS = ${JSON.stringify(UI_ICONS)};
    const { host, protocol } = window.location;
    let baseUrl = 'https://brew-cn.mintimate.cn';
    if (host && !/localhost|127\\.0\\.0\\.1/.test(host) && protocol !== 'file:') baseUrl = protocol + '//' + host;

    // Update macOS commands
    const macInstall = document.getElementById('install-command-macos');
    const macUninstall = document.getElementById('uninstall-command-macos');
    const macConfigure = document.getElementById('configure-command-macos');
    if (macInstall) macInstall.textContent = '/bin/zsh -c "$(curl -fsSL ' + baseUrl + '/install)"';
    if (macUninstall) macUninstall.textContent = '/bin/zsh -c "$(curl -fsSL ' + baseUrl + '/install)" -- --uninstall';
    if (macConfigure) macConfigure.textContent = '/bin/zsh -c "$(curl -fsSL ' + baseUrl + '/install)" -- --configure';

    // Update Linux commands
    const linInstall = document.getElementById('install-command-linux');
    const linUninstall = document.getElementById('uninstall-command-linux');
    const linConfigure = document.getElementById('configure-command-linux');
    if (linInstall) linInstall.textContent = '/bin/bash -c "$(curl -fsSL ' + baseUrl + '/install)"';
    if (linUninstall) linUninstall.textContent = '/bin/bash -c "$(curl -fsSL ' + baseUrl + '/install)" -- --uninstall';
    if (linConfigure) linConfigure.textContent = '/bin/bash -c "$(curl -fsSL ' + baseUrl + '/install)" -- --configure';

    // Installer actions are a button group independent of the operating-system tabs.
    window.switchOnboardingTask = function(task) {
        if (!["install", "configure", "desktop"].includes(task)) return;
        document.querySelectorAll(".onboarding-task").forEach(button => {
            const selected = button.dataset.onboardingTask === task;
            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        document.querySelectorAll(".onboarding-content").forEach(panel => {
            panel.hidden = panel.dataset.onboardingPanel !== task;
        });
    };
    window.openDesktopHelp = function() {
        window.openTroubleshootingGuide("desktop");
    };

    // OS tab switching
    window.switchOS = function(os) {
        document.querySelectorAll('.os-segment').forEach(t => {
            const active = t.dataset.os === os;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
            t.tabIndex = active ? 0 : -1;
        });
        document.querySelectorAll('.os-panel').forEach(p => { p.hidden = p.id !== 'os-' + os; });
    };

    // Terminal tab switching
    window.switchTerminalTab = function(tabId) {
        const quickHelp = document.getElementById("quick-help");
        if (quickHelp) quickHelp.hidden = tabId === "ai-chat";
        const highlights = document.getElementById("feature-highlights");
        if (highlights) highlights.hidden = tabId === "ai-chat";
        document.querySelectorAll('.terminal-tab').forEach(t => {
            const active = t.dataset.tab === tabId;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
            t.tabIndex = active ? 0 : -1;
        });
        document.querySelectorAll('.terminal-panel').forEach(p => {
            if (p.id === 'panel-' + tabId) {
                p.hidden = false;
                p.classList.add('active');
            } else {
                p.hidden = true;
                p.classList.remove('active');
            }
        });
    };

    // Auto-detect OS from User-Agent
    (function() {
        const ua = navigator.userAgent || navigator.platform || '';
        if (/Linux/i.test(ua) && !/Android/i.test(ua)) switchOS('linux');
    })();

    let copyToastTimer;
    async function copyText(text, btn) {
        if (btn.disabled) return;
        const original = btn.innerHTML, label = btn.getAttribute("aria-label"), tooltip = btn.dataset.tooltip;
        btn.disabled = true;
        let copied = false;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                copied = true;
            } else {
                const focused = document.activeElement, field = document.createElement("textarea");
                field.value = text;
                field.style.cssText = "position:fixed;opacity:0";
                document.body.appendChild(field);
                field.select();
                try { copied = Boolean(document.execCommand("copy")); } finally { field.remove(); if (focused) focused.focus(); }
            }
        } catch (e) { copied = false; }
        const message = copied ? "已复制到剪贴板" : "复制失败，请选择命令后手动复制";
        btn.innerHTML = UI_ICONS[copied ? "Check" : "X"];
        btn.setAttribute("aria-label", message);
        btn.dataset.tooltip = message;
        btn.classList.add(copied ? "copied" : "copy-failed");
        const feedback = document.getElementById("copy-feedback");
        clearTimeout(copyToastTimer);
        if (feedback) feedback.textContent = message;
        copyToastTimer = setTimeout(() => { if (feedback) feedback.textContent = ""; }, 3000);
        setTimeout(() => {
            btn.innerHTML = original;
            btn.disabled = false;
            btn.classList.remove("copied", "copy-failed");
            if (label) btn.setAttribute("aria-label", label);
            else btn.removeAttribute("aria-label");
            if (tooltip) btn.dataset.tooltip = tooltip;
            else delete btn.dataset.tooltip;
        }, 1800);
    }
    function copyCommand(id, btn) {
        return copyText(document.getElementById(id).textContent, btn);
    }

    const THEME_KEY = 'brew-cn-theme';
    const mediaDark = window.matchMedia('(prefers-color-scheme: dark)');
    const THEME_MODES = ['light', 'system', 'dark'];
    function getSavedThemeMode() {
        let saved;
        try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
        return THEME_MODES.includes(saved) ? saved : 'system';
    }
    function resolveTheme(mode) {
        return mode === 'system' ? (mediaDark.matches ? 'dark' : 'light') : mode;
    }
    function applyThemeMode(mode, { persist = false } = {}) {
        const resolved = resolveTheme(mode);
        document.documentElement.setAttribute('data-theme', resolved);
        document.querySelectorAll("[data-theme-mode]").forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.themeMode === mode)));
        if (persist) { try { localStorage.setItem(THEME_KEY, mode); } catch (e) {} }
    }
    function setupThemeToggle() {
        applyThemeMode(getSavedThemeMode());
        document.querySelectorAll("[data-theme-mode]").forEach(btn => btn.addEventListener("click", () => applyThemeMode(btn.dataset.themeMode, { persist: true })));
        const handleChange = () => {
            if (getSavedThemeMode() === 'system') applyThemeMode('system');
        };
        if (mediaDark.addEventListener) mediaDark.addEventListener('change', handleChange);
        else if (mediaDark.addListener) mediaDark.addListener(handleChange);
    }

    const fu = v => v && !/unknown/i.test(v) ? v : '';
    function timeAgo(t) {
        const d = new Date(t), ms = Date.now() - d, m = ms / 6e4 | 0, h = ms / 36e5 | 0, dy = ms / 864e5 | 0;
        return m < 1 ? '刚刚' : m < 60 ? m + '分钟前' : h < 24 ? h + '小时前' : dy < 30 ? dy + '天前' : d.toLocaleDateString('zh-CN');
    }
    const INITIAL_SHOW = 3;
    let allInstalls = [];
    function renderRecentInstalls(installs) {
        const c = document.getElementById('recent-installs');
        if (!installs || !installs.length) {
            c.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:.9rem;padding:16px 0">暂无脚本获取记录</div>';
            return;
        }
        allInstalls = installs;
        renderInstallList(INITIAL_SHOW);
    }
    function renderInstallItem(i) {
        const loc = [fu(i.city), fu(i.region), fu(i.country)].filter(Boolean).join(', ') || '未知地区';
        const item = document.createElement('div');
        item.className = 'recent-item';
        const location = document.createElement('span');
        location.className = 'ri-location';
        location.title = loc;
        location.textContent = loc;
        const time = document.createElement('span');
        time.className = 'ri-time';
        time.textContent = timeAgo(i.time);
        item.append(location, time);
        return item.outerHTML;
    }
    function renderInstallList(count) {
        const c = document.getElementById('recent-installs');
        const btnContainer = document.getElementById('recent-toggle-container');
        const showing = allInstalls.slice(0, count);
        c.innerHTML = showing.map(renderInstallItem).join('');
        if (!btnContainer) return;
        if (count < allInstalls.length) {
            btnContainer.innerHTML = '<button class="recent-toggle-btn" onclick="expandInstalls()">展开更多（共 ' + allInstalls.length + ' 条）</button>';
        } else if (allInstalls.length > INITIAL_SHOW) {
            btnContainer.innerHTML = '<button class="recent-toggle-btn" onclick="collapseInstalls()">收起</button>';
        } else {
            btnContainer.innerHTML = '';
        }
    }
    window.expandInstalls = function() { renderInstallList(allInstalls.length); };
    window.collapseInstalls = function() { renderInstallList(INITIAL_SHOW); };

    async function fetchStats() {
        try {
            const r = await (await fetch('/api/stats')).json();
            if (r.code !== 0) throw new Error("Stats unavailable");
            document.getElementById('total-calls').textContent = r.data.totalCalls.toLocaleString();
            const t = r.data.lastCallTime;
            const el = document.getElementById('last-call');
            el.textContent = t ? timeAgo(t) : '暂无记录';
            el.title = t ? new Date(t).toLocaleString('zh-CN') : '';
            renderRecentInstalls(r.data.recentInstalls || []);
        } catch (e) {
            const list = document.getElementById("recent-installs");
            if (!allInstalls.length) list.textContent = "暂时无法获取脚本获取记录";
        }
    }

    (function() {
        setupThemeToggle();
        fetchStats();
        setInterval(fetchStats, 3e4);
        const roomyViewport = window.matchMedia("(min-width: 1000px) and (min-height: 760px)");
        const helpPanels = Array.from(document.querySelectorAll("[data-responsive-help]"));
        function updateHelpLayout() {
            helpPanels.forEach(panel => { if (!panel.dataset.userToggled) panel.open = roomyViewport.matches; });
        }
        helpPanels.forEach(panel => panel.querySelector("summary").addEventListener("click", () => { panel.dataset.userToggled = "true"; }));
        if (roomyViewport.addEventListener) roomyViewport.addEventListener("change", updateHelpLayout);
        else if (roomyViewport.addListener) roomyViewport.addListener(updateHelpLayout);
        updateHelpLayout();

        document.querySelectorAll("[role=tablist]").forEach(list => list.addEventListener("keydown", e => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
            const tabs = Array.from(list.querySelectorAll("[role=tab]")), index = tabs.indexOf(document.activeElement);
            if (index < 0) return;
            e.preventDefault();
            const next = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (index + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
            tabs[next].click();
            tabs[next].focus();
        }));

        const workspace = document.getElementById("ai-chat-window"), expand = document.getElementById("workspace-expand");
        let previousInert = [];
        function resizeWorkspace() {
            if (workspace.classList.contains("expanded") && window.visualViewport) workspace.style.maxHeight = window.visualViewport.height + "px";
        }
        function setExpanded(value) {
            workspace.classList.toggle("expanded", value);
            document.body.classList.toggle("workspace-expanded", value);
            expand.setAttribute("aria-pressed", String(value));
            expand.innerHTML = UI_ICONS[value ? "Minimize2" : "Maximize2"];
            const label = value ? "收起工作区" : "展开工作区";
            expand.setAttribute("aria-label", label);
            expand.dataset.tooltip = label;
            if (value) {
                previousInert = Array.from(document.querySelectorAll(".site-header,.hero,main > :not(#ai-chat-window),.footer")).map(el => [el, el.inert]);
                previousInert.forEach(([el]) => { el.inert = true; });
                resizeWorkspace();
            } else {
                previousInert.forEach(([el, inert]) => { el.inert = inert; });
                workspace.style.maxHeight = "";
                expand.focus();
            }
        }
        expand.addEventListener("click", () => setExpanded(!workspace.classList.contains("expanded")));
        if (window.visualViewport) window.visualViewport.addEventListener("resize", resizeWorkspace);
        document.addEventListener("keydown", e => {
            if (!workspace.classList.contains("expanded")) return;
            if (e.key === "Escape") { setExpanded(false); return; }
            if (e.key !== "Tab") return;
            const items = Array.from(workspace.querySelectorAll('button:not(:disabled),a[href],textarea,summary,[tabindex="0"]')).filter(el => el.getClientRects().length && el.tabIndex >= 0);
            const first = items[0], last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });

        // 隐藏彩蛋：连续输入 brew 显示腾讯云镜像源
        let eggBuf = '', eggTimer = null;
        document.addEventListener('keydown', function(e) {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            clearTimeout(eggTimer);
            eggBuf += e.key.toLowerCase();
            eggTimer = setTimeout(() => { eggBuf = ''; }, 2000);
            if (eggBuf.includes('brew')) {
                eggBuf = '';
                const row = document.getElementById('mirror-egg');
                if (row && !row.classList.contains('egg-show')) {
                    row.classList.add('egg-show');
                    const help = document.getElementById("installation-help");
                    if (help) help.open = true;
                    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    })();
${aiChatCode}
    </script>`;
}
