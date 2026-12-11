import { getSupportClientLines } from './support.js';
import { getAiChatClientSource } from './ai-chat/controller.js';
import { getBeerMugSvg } from './ai-chat/markup.js';

const UI_ICONS = {
  Assistant: getBeerMugSvg(),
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

    // Update macOS & Linux install/configure/uninstall commands
    [['macos', '/bin/zsh', '/opt/brew'], ['linux', '/bin/bash', '"$HOME/.brew"']].forEach(([os, shell, customPath]) => {
        const base = shell + ' -c "$(curl -fsSL ' + baseUrl + '/install)"';
        [['install-command-', ''], ['custom-install-command-', ' -- --path ' + customPath], ['uninstall-command-', ' -- --uninstall'], ['configure-command-', ' -- --configure']].forEach(([prefix, suffix]) => {
            const el = document.getElementById(prefix + os);
            if (el) el.textContent = base + suffix;
        });
    });

    // Progressive sliding pill indicator for segmented controls (graceful no-op in non-layout test VMs).
    const segmentedTrackers = [];
    function syncSegmentedIndicators(instant = false) {
        segmentedTrackers.forEach(fn => fn(instant));
    }
    function setupSegmentedIndicators() {
        const specs = [
            { selector: '.terminal-tabs', activeSelector: '.terminal-tab.active' },
            { selector: '.os-segmented-control', activeSelector: '.os-segment.active' },
            { selector: '.onboarding-tasks', activeSelector: '.onboarding-task.active' },
            { selector: '.theme-picker', activeSelector: '.theme-option[aria-pressed="true"]' }
        ];
        specs.forEach(({ selector, activeSelector }) => {
            const container = document.querySelector(selector);
            if (!container || typeof container.getBoundingClientRect !== 'function') return;
            const rect = container.getBoundingClientRect();
            if (!rect || rect.width <= 0) return;
            const indicator = document.createElement('span');
            indicator.className = 'seg-indicator';
            indicator.setAttribute('aria-hidden', 'true');
            container.prepend(indicator);
            container.classList.add('has-pill-indicator');
            const update = (instant = false) => {
                const active = container.querySelector(activeSelector);
                if (!active || typeof active.getBoundingClientRect !== 'function') {
                    indicator.style.opacity = '0';
                    return;
                }
                const cRect = container.getBoundingClientRect();
                const aRect = active.getBoundingClientRect();
                if (!cRect.width || !aRect.width) return;
                if (instant) indicator.style.transition = 'none';
                indicator.style.opacity = '1';
                indicator.style.width = aRect.width + 'px';
                indicator.style.height = aRect.height + 'px';
                indicator.style.transform = 'translate(' + (aRect.left - cRect.left - (container.clientLeft || 0)) + 'px, ' + (aRect.top - cRect.top - (container.clientTop || 0)) + 'px)';
                if (instant) {
                    indicator.getBoundingClientRect();
                    indicator.style.transition = '';
                }
            };
            segmentedTrackers.push(update);
            update(true);
        });
        window.addEventListener('resize', () => syncSegmentedIndicators(true));
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => syncSegmentedIndicators(true));
        }
    }

    // 全站复用的局部过渡引擎（单例动态挂载到任意面板/折叠容器，支持自动紧凑模式与卸载空杯告别）
    const localMotionTimers = {};
    function playLocalMotion(host, { variant = 'cheers', label = '', duration = 480, compact } = {}) {
        if (mediaReducedMotion.matches || !host || typeof host.appendChild !== 'function') return;
        const overlayId = variant === 'farewell' ? 'local-farewell-overlay' : 'local-cheers-overlay';
        const overlay = document.getElementById(overlayId);
        if (!overlay) return;
        const targetEl = overlay.querySelector('.local-motion-target');
        if (targetEl) targetEl.textContent = label;
        host.classList.add('motion-host');
        const hostHeight = typeof host.getBoundingClientRect === 'function' ? host.getBoundingClientRect().height : 200;
        const isCompact = compact ?? (hostHeight > 0 && hostHeight < 130);
        overlay.hidden = false;
        overlay.classList.remove('is-splash', 'is-active');
        overlay.classList.toggle('is-compact', isCompact);
        host.appendChild(overlay);
        if (typeof overlay.getBoundingClientRect === 'function') overlay.getBoundingClientRect();
        overlay.classList.add('is-active');
        clearTimeout(localMotionTimers[overlayId]);
        clearTimeout(localMotionTimers[overlayId + ':hide']);
        localMotionTimers[overlayId] = setTimeout(() => {
            overlay.classList.remove('is-active');
            localMotionTimers[overlayId + ':hide'] = setTimeout(() => {
                if (!overlay.classList.contains('is-active')) overlay.hidden = true;
            }, 230);
        }, isCompact ? Math.min(duration, 380) : duration);
    }

    function syncControlGroup(selector, isMatch, { attr = 'aria-selected', roving = false } = {}) {
        document.querySelectorAll(selector).forEach(el => {
            const active = isMatch(el);
            el.classList.toggle('active', active);
            el.setAttribute(attr, String(active));
            if (roving) el.tabIndex = active ? 0 : -1;
        });
    }

    // Installer actions / OS tabs / Terminal tabs（统一选中同步与局部 Cheers 过渡）
    const TASK_LABELS = { install: '安装', configure: '配置镜像', desktop: '桌面版' };
    let currentOnboardingTask = 'install', currentOS = 'macos', currentTerminalTab = 'install';
    window.switchOnboardingTask = function(task, options = {}) {
        if (!TASK_LABELS[task]) return;
        const prev = currentOnboardingTask;
        currentOnboardingTask = task;
        syncControlGroup('.onboarding-task', b => b.dataset.onboardingTask === task, { attr: 'aria-pressed' });
        document.querySelectorAll('.onboarding-content').forEach(p => { p.hidden = p.dataset.onboardingPanel !== task; });
        syncSegmentedIndicators();
        if (options.animate !== false && prev && prev !== task) playLocalMotion(document.getElementById('os-panel-stage'), { label: TASK_LABELS[task] });
    };
    window.openDesktopHelp = function() { window.openTroubleshootingGuide("desktop"); };

    window.switchOS = function(os, options = {}) {
        const prev = currentOS;
        currentOS = os;
        syncControlGroup('.os-segment', t => t.dataset.os === os, { roving: true });
        document.querySelectorAll('.os-panel').forEach(p => { p.hidden = p.id !== 'os-' + os; });
        syncSegmentedIndicators();
        if (options.animate !== false && prev && prev !== os) playLocalMotion(document.getElementById('os-panel-stage'), { label: os === 'macos' ? 'macOS' : 'Linux' });
    };

    window.switchTerminalTab = function(tabId, options = {}) {
        const prev = currentTerminalTab;
        currentTerminalTab = tabId;
        ['quick-help', 'feature-highlights'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.hidden = tabId === 'ai-chat';
        });
        syncControlGroup('.terminal-tab', t => t.dataset.tab === tabId, { roving: true });
        document.querySelectorAll('.terminal-panel').forEach(p => {
            const active = p.id === 'panel-' + tabId;
            p.hidden = !active;
            p.classList.toggle('active', active);
        });
        syncSegmentedIndicators();
        if (options.animate !== false && prev && prev !== tabId) playLocalMotion(document.querySelector('.terminal-body'), { label: tabId === 'ai-chat' ? 'AI 排障' : '安装' });
    };

    // Auto-detect OS from User-Agent
    (function() {
        const ua = navigator.userAgent || navigator.platform || '';
        if (/Linux/i.test(ua) && !/Android/i.test(ua)) switchOS('linux', { animate: false });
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
    const mediaReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const THEME_MODES = ['light', 'system', 'dark'];
    let themeTransitionTimer;
    function getSavedThemeMode() {
        let saved;
        try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
        return THEME_MODES.includes(saved) ? saved : 'system';
    }
    function resolveTheme(mode) {
        return mode === 'system' ? (mediaDark.matches ? 'dark' : 'light') : mode;
    }
    function applyThemeMode(mode, { persist = false, animate = false } = {}) {
        const resolved = resolveTheme(mode);
        const current = document.documentElement.getAttribute('data-theme');
        const commit = () => {
            document.documentElement.setAttribute('data-theme', resolved);
            document.querySelectorAll("[data-theme-mode]").forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.themeMode === mode)));
            syncSegmentedIndicators();
        };
        if (persist) { try { localStorage.setItem(THEME_KEY, mode); } catch (e) {} }
        if (animate && current && current !== resolved && !mediaReducedMotion.matches) {
            if (typeof document.startViewTransition === 'function') {
                document.startViewTransition(commit);
                return;
            }
            document.documentElement.classList.add('theme-transitioning');
            commit();
            clearTimeout(themeTransitionTimer);
            themeTransitionTimer = setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 260);
            return;
        }
        commit();
    }
    function setupThemeToggle() {
        applyThemeMode(getSavedThemeMode());
        document.querySelectorAll("[data-theme-mode]").forEach(btn => btn.addEventListener("click", () => applyThemeMode(btn.dataset.themeMode, { persist: true, animate: true })));
        const handleChange = () => {
            if (getSavedThemeMode() === 'system') applyThemeMode('system', { animate: true });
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

    function setStatValue(el, next) {
        if (!el || el.textContent === next) return;
        el.textContent = next;
        el.classList.remove('stat-updated');
        if (typeof el.getBoundingClientRect === 'function') el.getBoundingClientRect();
        el.classList.add('stat-updated');
    }
    async function fetchStats() {
        try {
            const r = await (await fetch('/api/stats')).json();
            if (r.code !== 0) throw new Error("Stats unavailable");
            setStatValue(document.getElementById('total-calls'), r.data.totalCalls.toLocaleString());
            const t = r.data.lastCallTime;
            const el = document.getElementById('last-call');
            if (el) {
                setStatValue(el, t ? timeAgo(t) : '暂无记录');
                el.title = t ? new Date(t).toLocaleString('zh-CN') : '';
            }
            renderRecentInstalls(r.data.recentInstalls || []);
        } catch (e) {
            const list = document.getElementById("recent-installs");
            if (!allInstalls.length) list.textContent = "暂时无法获取脚本获取记录";
        }
    }

    (function() {
        setupThemeToggle();
        setupSegmentedIndicators();
        fetchStats();
        setInterval(fetchStats, 3e4);

        // 开屏啤酒 Cheers 过渡（与局部动效共用 #local-cheers-overlay 与定时器表，避免淡出竞态）
        const cheersSplash = document.getElementById('local-cheers-overlay');
        if (cheersSplash && cheersSplash.classList.contains('is-splash')) {
            let splashDismissed = false;
            const dismissSplash = (immediate = false) => {
                if (splashDismissed) return;
                splashDismissed = true;
                clearTimeout(localMotionTimers['local-cheers-overlay']);
                clearTimeout(localMotionTimers['local-cheers-overlay:hide']);
                cheersSplash.classList.remove('is-active');
                if (immediate) { cheersSplash.classList.remove('is-splash'); cheersSplash.hidden = true; return; }
                localMotionTimers['local-cheers-overlay:hide'] = setTimeout(() => {
                    if (!cheersSplash.classList.contains('is-active')) { cheersSplash.classList.remove('is-splash'); cheersSplash.hidden = true; }
                }, 320);
            };
            if (mediaReducedMotion.matches) dismissSplash(true);
            else {
                localMotionTimers['local-cheers-overlay'] = setTimeout(() => dismissSplash(false), 920);
                const skipSplash = () => dismissSplash(false);
                cheersSplash.addEventListener('click', skipSplash, { once: true });
                document.addEventListener('keydown', skipSplash, { once: true });
            }
        }

        // Hero Favicon 品牌徽章互动（hover 旋轨回正 + 点击 Q 弹果冻动画）
        const heroBrandBtn = document.getElementById('hero-brand-logo');
        if (heroBrandBtn) {
            const jelly = document.getElementById('hero-brand-jelly'), orbit = document.getElementById('hero-brand-orbit');
            let raf = 0, last = 0, angle = 0, vel = 0, hover = false, settling = false, target = 0, jellyTimer;
            const HOVER_SPEED = 165;
            const paint = (deg) => { if (orbit) orbit.style.transform = deg ? 'rotate(' + deg.toFixed(3) + 'deg)' : ''; };
            const reset = () => { angle = vel = 0; settling = false; paint(0); if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = last = 0; };
            const step = (now) => {
                const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
                last = now;
                if (hover) {
                    settling = false;
                    vel += (HOVER_SPEED - vel) * (1 - Math.exp(-9 * dt));
                    angle += vel * dt;
                } else {
                    if (!settling) {
                        settling = true;
                        const rem = ((angle % 360) + 360) % 360;
                        if (rem < 0.5 && Math.abs(vel) < 15) return reset();
                        target = Math.ceil((angle + 8) / 360) * 360 + (vel > 240 ? 360 : 0);
                    }
                    const desired = Math.max(0, Math.min(Math.max(vel, HOVER_SPEED), (target - angle) * 5.2));
                    vel += (desired - vel) * (1 - Math.exp(-8 * dt));
                    angle += vel * dt;
                    if ((target - angle <= 0.25 && vel <= 12) || angle >= target) return reset();
                }
                paint(angle);
                raf = requestAnimationFrame(step);
            };
            const ensure = () => { if (!raf && typeof requestAnimationFrame === 'function') { last = 0; raf = requestAnimationFrame(step); } };
            heroBrandBtn.addEventListener('mouseenter', () => { if (!mediaReducedMotion.matches) { hover = true; settling = false; ensure(); } });
            heroBrandBtn.addEventListener('mouseleave', () => { hover = false; if (angle || vel) { settling = false; ensure(); } });
            heroBrandBtn.addEventListener('click', () => {
                if (mediaReducedMotion.matches) return;
                if (jelly) {
                    jelly.classList.remove('is-jelly-pop');
                    if (typeof jelly.getBoundingClientRect === 'function') jelly.getBoundingClientRect();
                    jelly.classList.add('is-jelly-pop');
                    clearTimeout(jellyTimer);
                    jellyTimer = setTimeout(() => jelly.classList.remove('is-jelly-pop'), 700);
                }
                settling = false;
                vel = Math.max(vel + 180, 240);
                ensure();
            });
        }

        // 首屏底部下滑查看明细提示
        const scrollCue = document.getElementById('scroll-cue'), detailsSection = document.getElementById('details-section');
        if (scrollCue && detailsSection) {
            scrollCue.addEventListener('click', () => detailsSection.scrollIntoView({ behavior: mediaReducedMotion.matches ? 'auto' : 'smooth', block: 'start' }));
        }

        // 帮助区响应式默认展开 + 用户主动展开折叠块时的局部动效（卸载复为空杯告别，其余复用 Cheers）
        const roomyViewport = window.matchMedia("(min-width: 1000px) and (min-height: 760px)");
        const helpPanels = Array.from(document.querySelectorAll("[data-responsive-help]"));
        function updateHelpLayout() {
            helpPanels.forEach(panel => { if (!panel.dataset.userToggled) panel.open = roomyViewport.matches; });
        }
        if (roomyViewport.addEventListener) roomyViewport.addEventListener("change", updateHelpLayout);
        else if (roomyViewport.addListener) roomyViewport.addListener(updateHelpLayout);
        updateHelpLayout();

        document.querySelectorAll('.uninstall-details, .quick-help-panel, #installation-help, .faq-list > details').forEach(details => {
            const summary = details.querySelector('summary');
            if (summary) summary.addEventListener('click', () => {
                if (details.hasAttribute('data-responsive-help')) details.dataset.userToggled = 'true';
                if (!details.open) details.dataset.animateNext = '1';
            });
            details.addEventListener('toggle', () => {
                if (!details.open || details.dataset.animateNext !== '1') return;
                delete details.dataset.animateNext;
                if (details.classList.contains('uninstall-details')) playLocalMotion(document.getElementById('os-panel-stage'), { variant: 'farewell', label: '卸载', duration: 560 });
                else if (details.classList.contains('quick-help-panel')) playLocalMotion(details.querySelector('.quick-help-content') || details, { label: details.querySelector('h2')?.textContent?.trim() || '' });
                else if (details.id === 'installation-help') playLocalMotion(details, { label: '镜像与配置参考' });
                else playLocalMotion(details.querySelector('p') || details, { compact: true, duration: 360 });
            });
        });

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
                previousInert = Array.from(document.querySelectorAll(".site-header,.hero,.scroll-cue,.details-section,.footer")).map(el => [el, el.inert]);
                previousInert.forEach(([el]) => { el.inert = true; });
                resizeWorkspace();
            } else {
                previousInert.forEach(([el, inert]) => { el.inert = inert; });
                workspace.style.maxHeight = "";
                expand.focus();
            }
            syncSegmentedIndicators(true);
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
