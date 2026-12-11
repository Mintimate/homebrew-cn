const installUrl = 'https://brew-cn.mintimate.cn/install';
const icon = (paths, extra = '') => `<svg class="icon ${extra}" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const copyIcon = icon('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>');
const arrowIcon = icon('<path d="M7 7h10v10M7 17 17 7"/>');
const shieldIcon = icon('<path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6c3 0 6-1.5 8-4 2 2.5 5 4 8 4z"/><path d="m9 12 2 2 4-4"/>');
const trashIcon = icon('<path d="M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>');
const chevronIcon = icon('<path d="m6 9 6 6 6-6"/>', 'disclosure-icon');
const pulseIcon = icon('<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>');
const folderIcon = icon('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>');
const fileCodeIcon = icon('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>');
const rotateIcon = icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>');
const monitorIcon = icon('<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>');
const terminalIcon = icon('<path d="M12 19h8"/><path d="m4 17 6-6-6-6"/>');

function factCard(symbol, title, body, action = '') {
  return `<div class="install-fact">
    <div class="install-fact-head"><span class="install-fact-title"><span class="install-fact-icon" aria-hidden="true">${symbol}</span><strong>${title}</strong></span>${action}</div>
    <p class="install-fact-body">${body}</p>
  </div>`;
}

function command(id, label, value, shell, primary = true) {
  return `<div class="command-block${primary ? ' primary-command' : ''}">
    <div class="cmd-header"><span class="cmd-label">${label}</span><span class="code-language">${shell}</span></div>
    <div class="command-line"><pre class="cmd-box-modern"><span class="prompt" aria-hidden="true">$ </span><code id="${id}">${value}</code></pre>
      <button class="icon-btn copy-btn-modern" type="button" onclick="copyCommand('${id}', this)" aria-label="复制${label}" data-tooltip="复制命令">${copyIcon}</button>
    </div>
  </div>`;
}

function management(os, shell) {
  return `<details class="uninstall-details management-details">
    <summary>${trashIcon}卸载 Homebrew${chevronIcon}</summary>
    <p class="danger-note">将移除 Homebrew 及已安装的软件包。仅需换源时，请使用「配置镜像」；自定义目录安装可追加 <code>--path &lt;目录&gt;</code>，卸载自定义路径时仅清理 Homebrew 文件（若含其他文件将保留目录）。</p>
    ${command('uninstall-command-' + os, '卸载命令', `/bin/${shell} -c "$(curl -fsSL ${installUrl})" -- --uninstall`, shell, false)}
  </details>`;
}

function platformPanel(os, shell) {
  const isMac = os === 'macos';
  const customPathCmd = isMac
    ? command('custom-install-command-macos', '自定义短路径安装', `/bin/zsh -c "$(curl -fsSL ${installUrl})" -- --path /opt/brew`, shell, false)
    : command('custom-install-command-linux', '免 sudo 自定义路径安装', `/bin/bash -c "$(curl -fsSL ${installUrl})" -- --path "$HOME/.brew"`, shell, false);
  const customPathCopy = isMac
    ? '目标目录已归当前账号且可写时免 <code>sudo</code>。也支持 <code>-p / --path</code> 指定不存在或为空的专用目录（已有安装请改用 <code>--configure</code>）；Homebrew 7 要求新安装路径 UTF-8 字节长度不超过默认前缀（Apple Silicon <code>13</code> 字节、Intel <code>10</code> 字节），否则预编译包（bottles）会退化为源码编译：'
    : '无管理员权限（如共享服务器）可通过 <code>-p / --path</code> 安装到不存在或为空的个人可写目录，全程免 <code>sudo</code>（已有安装请改用 <code>--configure</code>）。Homebrew 7 要求新安装路径 UTF-8 字节长度不超过默认路径（<code>26</code> 字节），以保证预编译包（bottles）正常重定位：';
  const mirrorProbeAction = `<button type="button" class="fact-action" data-run-mirror>在线检测 ${arrowIcon}</button>`;
  const installFacts = isMac
    ? `<div class="install-facts">
        ${factCard(pulseIcon, '内置国内镜像', '安装时交互选择 <strong>中科大 USTC</strong>、<strong>阿里云</strong>、<strong>清华 TUNA</strong> 或官方源。', mirrorProbeAction)}
        ${factCard(folderIcon, '默认安装目录', 'Apple Silicon <code>/opt/homebrew</code> · Intel <code>/usr/local</code>，完成后运行 <code>brew --version</code> 验证。')}
      </div>`
    : `<div class="install-facts">
        ${factCard(pulseIcon, '内置国内镜像', '安装时交互选择 <strong>中科大 USTC</strong>、<strong>阿里云</strong>、<strong>清华 TUNA</strong> 或官方源。', mirrorProbeAction)}
        ${factCard(folderIcon, '默认安装目录', '默认安装至 <code>/home/linuxbrew/.linuxbrew</code>；无 sudo 权限可用 <code>--path</code> 免提权安装。')}
      </div>`;
  const configureFacts = `<div class="install-facts">
      ${factCard(fileCodeIcon, '统一写入位置', `写入 <code>$(brew --prefix)/etc/homebrew/brew.env</code>（<code>NAME=value</code> 格式，不加 <code>export</code>）。`)}
      ${factCard(rotateIcon, '支持恢复官方源', '运行换源命令后选择 <code>4) 官方源</code>，即可清理镜像变量并恢复 Homebrew 上游源。')}
    </div>`;
  const desktopFacts = isMac
    ? `<div class="install-facts">
        ${factCard(monitorIcon, '终端与桌面共享', 'BrewUI 读取 <code>brew.env</code> 而非 <code>.zshrc</code>，与命令行共用同一份镜像设置。')}
        ${factCard(pulseIcon, '修改后核对生效', '更换镜像后退出并重启应用，在 <strong>Configuration</strong> 页面确认已生效地址。')}
      </div>`
    : `<div class="install-facts">
        ${factCard(terminalIcon, '命令行完整支持', 'Linux 环境继续使用完整 Homebrew CLI、国内镜像加速与配置自动备份。')}
        ${factCard(pulseIcon, '需要环境排障？', '切换到「AI 排障」即可在线检测镜像、排查 <code>PATH</code> 或诊断终端报错。')}
      </div>`;
  return `<div class="os-panel" id="os-${os}" role="tabpanel" aria-labelledby="os-tab-${os}"${isMac ? '' : ' hidden'}>
    <div class="onboarding-content" data-onboarding-panel="install">
      ${command('install-command-' + os, '安装命令', `/bin/${shell} -c "$(curl -fsSL ${installUrl})"`, shell)}
      <p class="panel-hint">${isMac ? '需要 Xcode Command Line Tools，脚本会检测并提示安装；仅在目录权限不足时按需请求 sudo。' : '需要 Git、curl 及构建依赖，脚本会检测并提示安装；仅在目录权限不足时按需请求 sudo。'}</p>
      ${installFacts}
      <details class="configuration-details custom-path-details"><summary><span>无 sudo 权限或自定义安装目录？（<code>--path</code>）</span>${chevronIcon}</summary>
        <div class="configuration-details-body">
          <p>${customPathCopy}</p>
          ${customPathCmd}
        </div>
      </details>
    </div>
    <div class="onboarding-content" data-onboarding-panel="configure" hidden>
      ${command('configure-command-' + os, '换源命令', `/bin/${shell} -c "$(curl -fsSL ${installUrl})" -- --configure`, shell)}
      <p class="panel-hint">仅配置已有 Homebrew，备份并迁移旧镜像设置，不重新安装或升级软件。${isMac ? '完成后重新打开终端和 BrewUI。' : '完成后重新打开终端。'}</p>
      ${configureFacts}
      <details class="configuration-details"><summary><span>镜像配置写入哪里？</span>${chevronIcon}</summary>
        <div class="configuration-details-body">
          <p>写入 <code>$(brew --prefix)/etc/homebrew/brew.env</code>，使用 <code>NAME=value</code>，不加 <code>export</code>。脚本会检查用户级与 XDG 配置中的覆盖设置；若安装在未加入 PATH 的自定义目录，可追加 <code>--path &lt;目录&gt;</code> 指定。${isMac ? 'BrewUI 不读取 .zshrc；修改后重启应用，在 Configuration 中核对生效地址。' : ''}</p>
        </div>
      </details>
    </div>
    <div class="onboarding-content" data-onboarding-panel="desktop"${isMac ? ' id="desktop-guide"' : ''} hidden>
      ${isMac ? `<div class="desktop-heading"><h3>Homebrew 官方桌面版</h3><span class="compatibility-tag">macOS 26+</span></div>
      <p class="panel-hint">先完成 Homebrew 安装与镜像配置，再安装 BrewUI：</p>
      ${command('desktop-install-command', '桌面版安装命令', 'brew install --cask homebrew-app', shell)}
      <p class="panel-hint">桌面版和终端可共用下载设置；修改后重新打开应用，在「配置」页面确认。</p>
      ${desktopFacts}
      <div class="desktop-actions"><button type="button" class="text-action" onclick="switchOnboardingTask('configure')">先配置镜像 ${arrowIcon}</button><button type="button" class="text-action" onclick="openDesktopHelp()">桌面版下载慢？跟着检查 ${arrowIcon}</button><a href="https://github.com/Homebrew/BrewUI" target="_blank" rel="noopener noreferrer">官方说明 ${arrowIcon}</a></div>`
      : `<div class="desktop-heading"><h3>BrewUI 当前仅支持 macOS 26+</h3><span class="compatibility-tag">仅限 macOS</span></div>
      <p class="panel-hint">Linux 可继续使用 Homebrew 命令行、镜像配置与 AI 排障。</p>
      ${desktopFacts}
      <div class="desktop-actions"><button type="button" class="text-action" onclick="switchOnboardingTask('configure')">配置 Linux 镜像 ${arrowIcon}</button><button type="button" class="text-action" onclick="switchTerminalTab('ai-chat')">打开 AI 排障 ${arrowIcon}</button></div>`}
    </div>
    <div class="install-footer">
      <div class="install-meta"><span>${shieldIcon}修改已有配置前自动备份</span><a href="https://github.com/Mintimate/homebrew-cn/blob/main/install.sh" target="_blank" rel="noopener noreferrer">查看脚本源码 ${arrowIcon}</a></div>
      ${management(os, shell)}
    </div>
  </div>`;
}

export function getOnboardingPanel() {
  return `<div class="terminal-panel active" id="panel-install" role="tabpanel" aria-labelledby="tab-install">
    <div class="onboarding-toolbar">
      <div class="os-selector-wrapper"><span class="selector-label">系统</span>
        <div class="os-segmented-control" role="tablist" aria-label="操作系统">
          <button id="os-tab-macos" class="os-segment active" data-os="macos" role="tab" aria-controls="os-macos" aria-selected="true" onclick="switchOS('macos')">macOS</button>
          <button id="os-tab-linux" class="os-segment" data-os="linux" role="tab" aria-controls="os-linux" aria-selected="false" tabindex="-1" onclick="switchOS('linux')">Linux</button>
        </div>
      </div>
      <div class="onboarding-tasks" role="group" aria-label="选择操作">
        <button type="button" class="onboarding-task active" data-onboarding-task="install" aria-pressed="true" onclick="switchOnboardingTask('install')">安装</button>
        <button type="button" class="onboarding-task" data-onboarding-task="configure" aria-pressed="false" onclick="switchOnboardingTask('configure')">配置镜像</button>
        <button type="button" class="onboarding-task" data-onboarding-task="desktop" aria-pressed="false" onclick="switchOnboardingTask('desktop')">桌面版</button>
      </div>
    </div>
    <div class="os-panel-stage" id="os-panel-stage">
      ${platformPanel('macos', 'zsh')}
      ${platformPanel('linux', 'bash')}
    </div>
  </div>`;
}
