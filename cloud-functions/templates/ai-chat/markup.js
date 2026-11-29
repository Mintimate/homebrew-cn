import { getTroubleshootingGuide } from '../troubleshooting.js';

const SUGGESTION_ARROW_SVG = `<svg class="suggestion-arrow" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;

export function getBeerMugSvg(extraClass = '') {
  const cls = ['icon', 'assistant-mark', extraClass].filter(Boolean).join(' ');
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">`
    + `<path d="M5.5 10.5 h9.5 v8.3 a1.7 1.7 0 0 1 -1.7 1.7 h-6.1 a1.7 1.7 0 0 1 -1.7 -1.7 z" fill="currentColor" fill-opacity="0.16" stroke="none"/>`
    + `<path d="M5 10 v8.8 a2.2 2.2 0 0 0 2.2 2.2 h6.1 a2.2 2.2 0 0 0 2.2 -2.2 V10"/>`
    + `<path d="M15.5 11.8 h2.2 a2.3 2.3 0 0 1 2.3 2.3 v1.8 a2.3 2.3 0 0 1 -2.3 2.3 h-2.2"/>`
    + `<path d="M8.5 14 v4.2"/>`
    + `<path d="M12 14 v4.2"/>`
    + `<path d="M5 10 C3 10 2.8 6.8 5 6.4 C5.4 3.6 8.2 2.8 10.25 3.1 C12.4 2.8 15.1 3.7 15.5 6.4 C17.7 6.8 17.5 10 15.5 10 H9.6 C9.1 10 9 12 7.8 12 C6.6 12 6.5 10 6 10 Z" fill="currentColor" fill-opacity="0.22"/>`
    + `</svg>`;
}

export function getAiChatPanel() {
  return `<div class="terminal-panel" id="panel-ai-chat" role="tabpanel" aria-labelledby="tab-ai-chat" hidden>
        <div class="ai-chat-container">
          <div class="chat-top-actions">
            <div id="agent-tool-panel" class="chat-status-line" role="status" aria-live="polite">Homebrew 助手 · 流式对话</div>
            <div class="chat-header-controls">
              <button type="button" class="chat-pill-action" id="chat-new-conversation" title="开始新对话，保留未发送的内容">
                <svg class="icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                <span>新对话</span>
              </button>
              <button type="button" class="icon-btn chat-share-btn" onclick="shareConversation()" aria-label="导出对话图片" data-tooltip="导出对话图片">
                <svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>
              </button>
            </div>
          </div>

          <div class="ai-chat-body">
            <div class="chat-messages" id="chat-messages" role="region" aria-label="对话记录" tabindex="0">
              ${getTroubleshootingGuide()}
              <div class="chat-empty" id="chat-empty">
                <div class="chat-empty-emblem" aria-hidden="true">
                  ${getBeerMugSvg('empty-icon')}
                </div>
                <h2>Homebrew 遇到什么问题？</h2>
                <p class="chat-empty-desc">直接提问或粘贴终端报错，支持实时镜像测速、软件查询与 Doctor / BrewUI 诊断。</p>
                <div class="chat-quick-flags" aria-label="常用快捷操作">
                  <button type="button" class="flag-btn suggestion-card" data-quick-action="mirror">
                    <span class="flag-main"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg><span>检测镜像</span></span>
                    ${SUGGESTION_ARROW_SVG}
                  </button>
                  <button type="button" class="flag-btn suggestion-card" data-quick-action="missing">
                    <span class="flag-main"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></svg><span>找不到 brew</span></span>
                    ${SUGGESTION_ARROW_SVG}
                  </button>
                  <button type="button" class="flag-btn suggestion-card" data-quick-action="search">
                    <span class="flag-main"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg><span>查询软件包</span></span>
                    ${SUGGESTION_ARROW_SVG}
                  </button>
                  <button type="button" class="flag-btn suggestion-card" data-quick-action="restore">
                    <span class="flag-main"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>恢复官方源</span></span>
                    ${SUGGESTION_ARROW_SVG}
                  </button>
                </div>
                <div class="help-scenarios" aria-label="按遇到的问题获取帮助">
                  <button type="button" class="flag-btn help-scenario" data-quick-action="doctor">
                    <span class="help-scenario-head">
                      <span class="help-scenario-icon" aria-hidden="true"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="m10.29 3.86-8.48 14.7A2 2 0 0 0 3.53 21.5h16.94a2 2 0 0 0 1.72-2.94l-8.48-14.7a2 2 0 0 0-3.42 0Z"/></svg></span>
                      <strong>这些警告需要处理吗？</strong>
                    </span>
                    <span class="help-scenario-desc">直接粘贴 brew doctor 警告，先判断影响范围、能否继续安装以及是否需要处理。</span>
                    <span class="help-scenario-link"><span>粘贴提示，帮我判断</span>${SUGGESTION_ARROW_SVG}</span>
                  </button>
                  <button type="button" class="flag-btn help-scenario" data-quick-action="desktop">
                    <span class="help-scenario-head">
                      <span class="help-scenario-icon" aria-hidden="true"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg></span>
                      <strong>桌面版下载慢或失败？</strong>
                    </span>
                    <span class="help-scenario-desc">对照 BrewUI 桌面版与终端的镜像配置，快速找出不一致的原因。</span>
                    <span class="help-scenario-link"><span>对话式逐步对照</span>${SUGGESTION_ARROW_SVG}</span>
                  </button>
                </div>
              </div>
            </div>

            <button id="chat-jump-latest" class="scroll-bottom-btn jump-latest" type="button" aria-label="回到最新回复" title="回到底部" hidden>
              <svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
            </button>
          </div>

          <div class="chat-footer" id="chat-footer">
            <div id="chat-feedback" class="chat-feedback" role="status" aria-live="polite"></div>
            <div class="composer-card chat-input-wrapper">
              <div class="composer-context-bar">
                <div id="package-query-mode" class="package-query-mode" hidden>
                  <span>查询软件包</span>
                  <button id="package-query-cancel" class="icon-btn" type="button" aria-label="取消软件查询" data-tooltip="取消软件查询"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
                </div>
                <div id="guide-composer-mode" class="package-query-mode guide-composer-mode" hidden>
                  <span id="guide-mode-label">自检警告</span>
                  <div id="guide-mode-switch" class="guide-mode-switch" role="group" aria-label="切换信息来源">
                    <button type="button" class="guide-mode-opt" data-guide-source="terminal" aria-pressed="true">终端</button>
                    <button type="button" class="guide-mode-opt" data-guide-source="desktop" aria-pressed="false">桌面版</button>
                  </div>
                  <button id="guide-mode-cancel" class="icon-btn" type="button" aria-label="退出引导模式" data-tooltip="退出引导模式"><svg class="icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
                </div>
                <div id="chat-attachments" class="chat-attachments" aria-label="待发送截图"></div>
              </div>
              <textarea id="chat-input" aria-label="Homebrew 问题" aria-describedby="chat-input-hint" placeholder="问问 Homebrew 安装、镜像配置，或直接粘贴终端报错日志…" maxlength="24000" rows="1"></textarea>
              <div class="composer-toolbar">
                <span class="composer-hint chat-input-hint" id="chat-input-hint">Enter 发送 · Shift + Enter 换行</span>
                <div class="composer-right">
                  <div id="chat-session-metrics" class="composer-metrics" hidden></div>
                  <button id="chat-send-btn" class="action-submit chat-send-btn" type="button" aria-label="发送消息" aria-keyshortcuts="Enter" data-tooltip="发送消息" disabled>
                    <svg class="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
}
