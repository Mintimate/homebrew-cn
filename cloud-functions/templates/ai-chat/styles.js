export function getAiChatStyles() {
  return `
    /* ===== AI 排障现代面板：去多余框线 + 居中阅读列 + 自然流式节奏 ===== */
    .terminal-body:has(#panel-ai-chat.active) { padding: 14px 20px 18px; }
    #panel-ai-chat.active { min-height: 0; }
    .ai-chat-container {
      --chat-column: 760px;
      --chat-height: calc(var(--workspace-body-h) - 32px);
      display: flex;
      flex-direction: column;
      flex: 0 0 auto;
      min-height: 0;
      height: var(--chat-height);
      max-height: var(--chat-height);
    }
    .ai-chat-container:has(.chat-empty:not([hidden])) {
      height: auto;
      min-height: var(--chat-height);
      max-height: none;
    }
    .expanded .terminal-body:has(#panel-ai-chat.active) { overflow: hidden; }
    .expanded #panel-ai-chat { height: 100%; min-height: 0; }
    .expanded .ai-chat-container,
    .expanded .ai-chat-container:has(.chat-empty:not([hidden])) {
      flex: 1 1 0%;
      height: 100%;
      min-height: 0;
      max-height: none;
    }

    /* 轻量顶栏：不重复品牌大块头，仅保留安静的状态与操作 */
    .chat-top-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-shrink: 0;
      width: 100%;
      max-width: var(--chat-column);
      margin: 0 auto 8px;
      padding: 0 2px 8px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 55%, transparent);
    }
    .chat-status-line {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      font-size: 12.5px;
      line-height: 1.4;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .chat-status-line.running { color: var(--accent); }
    .chat-status-line.running::before {
      content: '';
      width: 6px;
      height: 6px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
      animation: chat-pulse 1.2s ease-in-out infinite alternate;
    }
    .chat-header-controls {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .chat-pill-action {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 30px;
      padding: 0 10px;
      border: 1px solid color-mix(in srgb, var(--border) 78%, transparent);
      border-radius: 8px;
      background: transparent;
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 540;
      white-space: nowrap;
      transition: color .16s ease, border-color .16s ease, background-color .16s ease;
    }
    .chat-pill-action .icon { width: 13px; height: 13px; }
    .chat-pill-action:hover:not(:disabled) {
      color: var(--text);
      border-color: color-mix(in srgb, var(--accent) 42%, var(--border));
      background: color-mix(in srgb, var(--accent-soft) 45%, transparent);
    }
    .chat-header-controls .chat-share-btn {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      border: 1px solid transparent;
    }
    .chat-header-controls .chat-share-btn:hover:not(:disabled) {
      border-color: color-mix(in srgb, var(--border) 78%, transparent);
    }

    /* 消息主体：无外层多余边框，居中阅读列自然舒展 */
    .ai-chat-body {
      position: relative;
      flex: 1;
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .chat-messages {
      flex: 1;
      min-width: 0;
      min-height: 0;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 14px 4px 24px;
      border: none;
      background: transparent;
      scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--text-muted) 26%, transparent) transparent;
    }
    .chat-messages::-webkit-scrollbar { width: 6px; }
    .chat-messages::-webkit-scrollbar-thumb {
      border-radius: 99px;
      background: color-mix(in srgb, var(--text-muted) 24%, transparent);
    }
    .chat-messages::-webkit-scrollbar-thumb:hover {
      background: color-mix(in srgb, var(--text-muted) 42%, transparent);
    }
    .chat-messages:has(.chat-empty:not([hidden])) { display: flex; flex: 1 0 auto; padding: 6px 4px 10px; }

    /* 居中阅读列约束：所有消息共享同一视觉中轴 */
    .chat-messages > .message,
    .chat-messages > .agent-message-row {
      width: 100%;
      max-width: var(--chat-column);
      margin-left: auto;
      margin-right: auto;
    }

    /* 欢迎空状态 */
    .chat-empty {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      max-width: 660px;
      margin: 0 auto;
      padding: 4px 4px 6px;
      text-align: center;
    }
    .chat-empty > * { flex-shrink: 0; }
    .chat-empty-emblem {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      padding: 3px;
      margin-bottom: 10px;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--border) 92%, transparent);
      background: linear-gradient(150deg, var(--surface) 0%, color-mix(in srgb, var(--surface-muted) 72%, var(--surface)) 100%);
      box-shadow:
        0 8px 20px -10px rgba(84, 52, 24, .28),
        0 1px 3px rgba(39, 35, 30, .08),
        inset 0 1px 0 rgba(255, 255, 255, .9);
      animation: panel-enter .32s var(--ease-out) backwards;
    }
    :root[data-theme="dark"] .chat-empty-emblem {
      background: linear-gradient(150deg, #2b2621 0%, #1d1a17 100%);
      box-shadow:
        0 10px 24px -10px rgba(0, 0, 0, .68),
        inset 0 1px 0 rgba(255, 245, 232, .12);
    }
    .empty-icon { width: 100%; height: 100%; }
    .chat-empty h2 {
      font-size: 1.18rem;
      font-weight: 680;
      letter-spacing: -.015em;
      color: var(--text);
      animation: panel-enter .34s var(--ease-out) 40ms backwards;
    }
    .chat-empty-desc {
      margin-top: 4px;
      max-width: 480px;
      font-size: 13px;
      line-height: 1.58;
      color: var(--text-muted);
      text-wrap: balance;
      animation: panel-enter .36s var(--ease-out) 70ms backwards;
    }
    .chat-quick-flags {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      width: 100%;
      margin-top: 14px;
      animation: panel-enter .38s var(--ease-out) 100ms backwards;
    }
    .flag-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      padding: 9px 13px;
      min-height: 40px;
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
      border-radius: 12px;
      background: color-mix(in srgb, var(--surface-muted) 42%, var(--surface));
      color: var(--text);
      font-size: 13.5px;
      font-weight: 530;
      text-align: left;
      transition: border-color .18s ease, background-color .18s ease, transform .18s cubic-bezier(.22, 1, .36, 1), box-shadow .18s ease;
    }
    .flag-btn:active:not(:disabled) { transform: translateY(0) scale(.985); }
    .flag-main {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }
    .flag-main .icon { color: var(--accent); opacity: .9; }
    .suggestion-arrow {
      flex-shrink: 0;
      color: var(--text-muted);
      opacity: .55;
      transition: transform .18s ease, color .18s ease, opacity .18s ease;
    }
    .flag-btn:hover:not(:disabled) {
      border-color: color-mix(in srgb, var(--accent) 46%, transparent);
      background: color-mix(in srgb, var(--accent-soft) 55%, var(--surface));
      transform: translateY(-1.5px);
      box-shadow: 0 8px 18px -10px color-mix(in srgb, var(--accent) 26%, transparent);
    }
    .flag-btn:hover:not(:disabled) .suggestion-arrow {
      color: var(--accent);
      opacity: 1;
      transform: translateX(3px);
    }
    .help-scenarios {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin-top: 8px;
      animation: panel-enter .4s var(--ease-out) 135ms backwards;
    }
    .help-scenario {
      align-items: flex-start;
      flex-direction: column;
      justify-content: space-between;
      gap: 5px;
      padding: 11px 14px;
    }
    .help-scenario-head {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: 100%;
    }
    .help-scenario-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      flex-shrink: 0;
      border-radius: 7px;
      background: color-mix(in srgb, var(--accent-soft) 78%, transparent);
      color: var(--accent);
    }
    .help-scenario strong { font-size: .9rem; font-weight: 640; color: var(--text); }
    .help-scenario-desc { color: var(--text-muted); font-size: 12.5px; line-height: 1.55; }
    .help-scenario-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--accent);
      font-size: 12.5px;
      font-weight: 560;
      margin-top: 4px;
    }
    .help-scenario-link .suggestion-arrow {
      width: 14px;
      height: 14px;
      color: var(--accent);
      opacity: .78;
    }

    /* 对话内联诊断引导卡片（不跳离聊天流，不隐藏输入框） */
    .guide-intro {
      margin: 0;
      font-size: 14px;
      line-height: 1.7;
      color: var(--text);
    }
    .inline-guide-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 13px 15px;
      border: 1px solid color-mix(in srgb, var(--border) 84%, transparent);
      border-radius: 14px;
      background: color-mix(in srgb, var(--surface-muted) 42%, var(--surface));
    }
    .inline-guide-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .inline-guide-title {
      font-size: 12.5px;
      font-weight: 620;
      color: var(--text);
    }
    .inline-source-tabs {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, var(--border) 80%, transparent);
      background: color-mix(in srgb, var(--surface) 75%, transparent);
    }
    .inline-source-tab {
      padding: 4px 11px;
      border: 0;
      border-radius: 7px;
      background: transparent;
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 550;
      cursor: pointer;
      transition: background-color .16s ease, color .16s ease;
    }
    .inline-source-tab:hover { color: var(--text); }
    .inline-source-tab[aria-pressed="true"] {
      background: var(--accent);
      color: var(--on-accent);
      font-weight: 630;
    }
    .inline-guide-pane p,
    .inline-config-step p {
      margin: 0;
      font-size: 13px;
      line-height: 1.62;
      color: var(--text-muted);
    }
    .inline-cmd-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 8px;
      padding: 7px 8px 7px 12px;
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
      border-radius: 10px;
      background: var(--code-bg);
    }
    .inline-cmd-row code {
      font-family: var(--font-mono);
      font-size: 13px;
      color: var(--text);
    }
    .inline-cmd-copy {
      padding: 4px 10px;
      border: 1px solid color-mix(in srgb, var(--border) 85%, transparent);
      border-radius: 7px;
      background: var(--surface);
      color: var(--accent);
      font-size: 12px;
      font-weight: 560;
      transition: border-color .15s ease, background-color .15s ease, color .15s ease;
    }
    .inline-cmd-copy:hover {
      border-color: color-mix(in srgb, var(--accent) 45%, transparent);
      background: var(--accent-soft);
    }
    .inline-cmd-copy.copied {
      color: var(--green);
      border-color: color-mix(in srgb, var(--green) 42%, transparent);
      background: var(--green-soft);
    }
    .inline-config-steps {
      display: grid;
      gap: 10px;
    }
    .inline-config-step {
      padding: 11px 13px;
      border: 1px solid color-mix(in srgb, var(--border) 78%, transparent);
      border-radius: 12px;
      background: color-mix(in srgb, var(--surface) 64%, transparent);
      cursor: pointer;
      transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease, transform .15s ease;
    }
    .inline-config-step:hover {
      border-color: color-mix(in srgb, var(--accent) 42%, var(--border));
      background: color-mix(in srgb, var(--accent-soft) 18%, var(--surface));
    }
    .inline-config-step:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .inline-config-step.is-active {
      border-color: color-mix(in srgb, var(--accent) 62%, var(--border));
      background: color-mix(in srgb, var(--accent-soft) 34%, var(--surface));
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent);
    }
    .inline-config-step.is-sent:not(.is-active) {
      border-color: color-mix(in srgb, var(--green) 36%, var(--border));
    }
    .inline-config-step-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 5px;
    }
    .inline-config-step-title {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text);
    }
    .step-radio {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      border-radius: 50%;
      border: 1.8px solid color-mix(in srgb, var(--text-muted) 55%, transparent);
      background: transparent;
      transition: border-color .16s ease, background-color .16s ease;
    }
    .inline-config-step:hover .step-radio {
      border-color: var(--accent);
    }
    .inline-config-step.is-active .step-radio {
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 16%, transparent);
    }
    .inline-config-step.is-active .step-radio::after {
      content: '';
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent);
    }
    .inline-config-step.is-sent:not(.is-active) .step-radio {
      border-color: var(--green);
      background: var(--green-soft);
    }
    .inline-config-step.is-sent:not(.is-active) .step-radio::after {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--green);
    }
    .inline-step-pick {
      padding: 3px 10px;
      border: 1px solid color-mix(in srgb, var(--border) 86%, transparent);
      border-radius: 99px;
      background: color-mix(in srgb, var(--surface) 80%, transparent);
      color: var(--text-muted);
      font-size: 11.5px;
      font-weight: 560;
      transition: color .15s ease, border-color .15s ease, background-color .15s ease;
    }
    .inline-config-step:hover .inline-step-pick {
      color: var(--accent);
      border-color: color-mix(in srgb, var(--accent) 48%, transparent);
      background: var(--accent-soft);
    }
    .inline-config-step.is-active .inline-step-pick {
      color: var(--on-accent);
      border-color: var(--accent);
      background: var(--accent);
      font-weight: 620;
    }
    .inline-config-step.is-sent:not(.is-active) .inline-step-pick {
      color: var(--green);
      border-color: color-mix(in srgb, var(--green) 40%, transparent);
      background: var(--green-soft);
    }
    .inline-guide-note {
      margin: 0;
      font-size: 11.5px;
      line-height: 1.5;
      color: var(--text-muted);
      opacity: .82;
    }

    /* ===== 消息流：在 760px 阅读列内右对齐用户气泡 + 左对齐流式助手正文 ===== */
    .message {
      min-width: 0;
      margin-top: 0;
      margin-bottom: 18px;
      overflow-wrap: anywhere;
    }
    .message.user {
      display: flex;
      justify-content: flex-end;
      padding: 0;
      border: none;
      background: transparent;
      animation: message-arrive 160ms ease-out;
    }
    .user-bubble {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      max-width: 82%;
      padding: 10px 15px;
      border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent);
      border-radius: 18px 18px 5px 18px;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--accent-soft) 96%, transparent),
        color-mix(in srgb, var(--accent-soft) 58%, var(--surface-muted))
      );
      color: var(--text);
      font-size: 14px;
      line-height: 1.62;
      white-space: pre-wrap;
    }
    .user-mode-tag {
      align-self: flex-start;
      padding: 1px 8px;
      border-radius: 99px;
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      color: var(--accent);
      font-size: 11px;
      font-weight: 620;
      letter-spacing: .01em;
    }
    .message-attachments {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 12px;
      color: var(--text-muted);
    }
    .message-attachments span {
      padding: 2px 8px;
      border-radius: 99px;
      background: color-mix(in srgb, var(--surface) 75%, transparent);
      border: 1px solid color-mix(in srgb, var(--border) 80%, transparent);
    }

    .agent-message-row {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
      margin-bottom: 26px;
      animation: message-arrive 160ms ease-out;
    }
    .agent-message-row:last-child { margin-bottom: 0; }
    .assistant-header {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .agent-avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      padding: 1.5px;
      flex-shrink: 0;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
      background: var(--surface);
      box-shadow: var(--shadow-sm);
    }
    :root[data-theme="dark"] .agent-avatar { background: #26221e; }
    .agent-avatar img { width: 100%; height: 100%; }
    .message-author {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-muted);
    }
    .agent-bubble {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
      padding-left: 31px;
    }

    /* ===== 紧凑轨迹胶囊（仅真实工具调用或模型思考时展示） ===== */
    .chat-trace { min-width: 0; }
    .trace-toggle {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      max-width: 100%;
      padding: 5px 11px;
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, var(--surface-muted) 65%, transparent);
      color: var(--text-muted);
      font-size: 12.5px;
      line-height: 1.4;
      text-align: left;
      transition: border-color .16s ease, background-color .16s ease, color .16s ease;
    }
    .trace-toggle:hover {
      color: var(--text);
      border-color: color-mix(in srgb, var(--accent) 36%, var(--border));
      background: var(--surface-muted);
    }
    .trace-indicator {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 14px;
      height: 14px;
      flex-shrink: 0;
    }
    .activity-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 24%, transparent);
      animation: chat-pulse 1.2s ease-in-out infinite alternate;
    }
    .trace-icon-ok { color: var(--green); }
    .trace-icon-warn { color: var(--danger); }
    .trace-summary {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .trace-chevron {
      flex-shrink: 0;
      color: var(--text-muted);
      transition: transform .2s ease;
    }
    .chat-trace.is-open .trace-chevron { transform: rotate(180deg); }

    .trace-panel {
      margin-top: 8px;
      padding: 10px 14px;
      width: fit-content;
      min-width: min(260px, 100%);
      max-width: 100%;
      border: 1px solid color-mix(in srgb, var(--border) 72%, transparent);
      border-radius: 12px;
      background: color-mix(in srgb, var(--surface-muted) 42%, transparent);
      animation: disclosure-open .2s var(--ease-out);
    }
    .trace-panel.has-reasoning { width: 100%; }
    .trace-timeline {
      display: grid;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .trace-step {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-left: 16px;
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--text-muted);
    }
    .trace-step:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 3.5px;
      top: 13px;
      bottom: -11px;
      width: 1px;
      background: var(--border);
    }
    .trace-step-main {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px 8px;
    }
    .step-dot {
      position: absolute;
      left: 0;
      top: 5px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: color-mix(in srgb, var(--text-muted) 65%, transparent);
    }
    .step-dot.active {
      background: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 24%, transparent);
      animation: chat-pulse 1.2s ease-in-out infinite alternate;
    }
    .step-dot.ok { background: var(--green); }
    .step-dot.error, .step-dot.interrupted { background: var(--danger); }
    .step-label { color: var(--text); font-weight: 500; }
    .step-detail {
      padding: 1px 8px;
      border-radius: 99px;
      font-size: 11.5px;
      font-weight: 500;
      background: var(--surface-muted);
      color: var(--text-muted);
    }
    .step-detail.ok { color: var(--green); background: var(--green-soft); }
    .step-detail.error, .step-detail.interrupted { color: var(--danger); background: var(--danger-soft); }
    .tool-call-args { margin-top: 2px; }
    .tool-call-args summary { padding: 2px 0; font-size: 11.5px; color: var(--text-muted); }
    .tool-call-args-code {
      margin: 4px 0 0;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid color-mix(in srgb, var(--border) 75%, transparent);
      background: var(--code-bg);
      color: var(--text-muted);
      font: 12px/1.5 var(--font-mono);
      max-height: 150px;
      overflow: auto;
      white-space: pre-wrap;
    }

    /* 模型思考流 */
    .model-reasoning { margin-bottom: 10px; min-width: 0; }
    .model-reasoning:last-child { margin-bottom: 0; }
    .model-reasoning h3 { margin: 0 0 6px; font-size: 12px; font-weight: 600; color: var(--accent); }
    .reasoning-content {
      max-height: 220px;
      overflow: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      padding: 6px 12px;
      border-left: 2px solid color-mix(in srgb, var(--accent) 45%, var(--border));
      border-radius: 0 8px 8px 0;
      background: color-mix(in srgb, var(--surface) 55%, transparent);
      color: var(--text-muted);
      font-size: 12.5px;
      line-height: 1.7;
    }

    /* 首包前的轻盈呼吸等待（无巨型边框） */
    .connecting-indicator {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 0;
      color: var(--text-muted);
      font-size: 13px;
    }
    .typing-dots { display: inline-flex; align-items: center; gap: 4px; }
    .typing-dots span {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
      animation: dot-bounce 1.15s ease-in-out infinite;
    }
    .typing-dots span:nth-child(2) { animation-delay: .15s; }
    .typing-dots span:nth-child(3) { animation-delay: .3s; }

    /* ===== 专属富工具结果卡片（镜像测速表 / Doctor 评估 / 配置对照 / 修复脚本） ===== */
    .tool-rich-stack { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    .tool-rich-card {
      border: 1px solid color-mix(in srgb, var(--border) 84%, transparent);
      border-radius: 14px;
      background: color-mix(in srgb, var(--surface-muted) 26%, var(--surface));
      overflow: hidden;
      min-width: 0;
      animation: panel-enter .24s var(--ease-out);
    }
    .tool-rich-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 14px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 72%, transparent);
      background: color-mix(in srgb, var(--surface-muted) 68%, transparent);
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text);
    }
    .tool-rich-card-head .tool-rich-sub { font-weight: 450; color: var(--text-muted); font-size: 12px; }
    .tool-rich-body { padding: 12px 14px; min-width: 0; }
    .tool-grid-head, .tool-row {
      display: grid;
      grid-template-columns: minmax(140px, 2fr) 74px 92px 48px 90px;
      gap: 10px;
      align-items: center;
      padding: 9px 10px;
      font-size: 13px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 65%, transparent);
    }
    .tool-grid-head {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      background: color-mix(in srgb, var(--surface-muted) 72%, transparent);
      border-radius: 8px 8px 0 0;
    }
    .tool-row:last-of-type { border-bottom: none; }
    .tool-main { display: flex; flex-direction: column; min-width: 0; overflow-wrap: anywhere; }
    .tool-main span { font-size: 11.5px; color: var(--text-muted); line-height: 1.45; margin-top: 2px; }
    .tool-mono { font: 12px var(--font-mono); color: var(--text-muted); font-variant-numeric: tabular-nums; }
    .tool-badge { width: fit-content; max-width: 100%; padding: 2px 7px; font-size: 11.5px; font-weight: 550; border-radius: 99px; }
    .tool-badge.ok { color: var(--green); background: var(--green-soft); }
    .tool-badge.warn { color: var(--gold); background: var(--gold-soft); }
    .tool-badge.bad { color: var(--danger); background: var(--danger-soft); }
    .tool-badge.info { color: var(--accent); background: var(--accent-soft); }
    .tool-empty { font-size: 13px; color: var(--text-muted); padding: 6px 0; }
    .tool-copy-btn {
      display: inline-flex;
      gap: 6px;
      align-items: center;
      padding: 5px 11px;
      min-height: 32px;
      border-radius: 8px;
      border: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
      background: var(--surface);
      color: var(--accent);
      font-size: 12.5px;
      font-weight: 550;
      margin-top: 10px;
      transition: border-color .16s ease, background-color .16s ease;
    }
    .tool-copy-btn:hover:not(:disabled) {
      border-color: color-mix(in srgb, var(--accent) 45%, transparent);
      background: var(--accent-soft);
    }
    .tool-raw-details { margin-top: 8px; }
    .tool-raw-details summary { padding: 4px 0; font-size: 12px; color: var(--text-muted); }
    .tool-raw-output, .tool-call-output {
      margin: 6px 0 0;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, var(--border) 75%, transparent);
      font: 12.5px/1.6 var(--font-mono);
      background: var(--code-bg);
      color: var(--text-muted);
      max-height: 220px;
      overflow: auto;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    /* Doctor 评估与问题卡片 */
    .doctor-assessment {
      padding: 12px 14px;
      border: 1px solid color-mix(in srgb, var(--accent) 20%, var(--border));
      border-radius: 11px;
      background: color-mix(in srgb, var(--accent-soft) 36%, var(--surface));
      margin-bottom: 10px;
    }
    .doctor-assessment strong { font-size: 13.5px; color: var(--text); }
    .impact-summary { margin: 8px 0 0; line-height: 1.65; font-size: 13px; }
    .impact-summary dt { font-weight: 600; color: var(--text); }
    .impact-summary dd { margin: 0 0 6px; color: var(--text-muted); overflow-wrap: anywhere; }
    .impact-summary dd:last-child { margin-bottom: 0; }
    .issue-card { padding: 11px 0; border-bottom: 1px solid color-mix(in srgb, var(--border) 70%, transparent); font-size: 13px; }
    .issue-card:last-child { border-bottom: none; padding-bottom: 0; }
    .issue-title { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 6px; }
    .issue-suggest { color: var(--text-muted); margin-top: 6px; }
    .issue-details { margin-top: 6px; }
    .issue-details summary, details.diagnostic-section > summary {
      padding: 4px 0;
      cursor: pointer;
      color: var(--accent);
      font-size: 12.5px;
      font-weight: 550;
    }
    .diagnostic-section-title { font-weight: 650; font-size: 13px; margin: 10px 0 6px; color: var(--text); }
    .config-comparison {
      max-width: 100%;
      overflow-x: auto;
      margin-top: 8px;
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
      border-radius: 10px;
    }
    .config-comparison table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    .config-comparison thead { background: color-mix(in srgb, var(--surface-muted) 80%, transparent); }
    .config-comparison th, .config-comparison td {
      min-width: 130px;
      max-width: 260px;
      padding: 8px 10px;
      text-align: left;
      vertical-align: top;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 65%, transparent);
      overflow-wrap: anywhere;
    }
    .config-comparison tbody tr:last-child td,
    .config-comparison tbody tr:last-child th { border-bottom: none; }
    .tool-command-box {
      overflow-x: auto;
      margin: 6px 0 0;
      font-size: 12.5px;
      padding: 11px 13px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, var(--border) 78%, transparent);
      background: var(--code-bg);
    }

    /* ===== 助手 Markdown 正文精修排版 ===== */
    .agent-text-content {
      min-width: 0;
      max-width: 100%;
      color: var(--text);
      font-size: 14.5px;
      line-height: 1.74;
      overflow-wrap: anywhere;
    }
    .agent-text-content > :first-child { margin-top: 0; }
    .agent-text-content > :last-child { margin-bottom: 0; }
    .agent-text-content.is-revealing::after {
      content: '';
      display: inline-block;
      width: 6px;
      height: 15px;
      margin-left: 3px;
      background: var(--accent);
      border-radius: 1.5px;
      vertical-align: -2px;
      animation: chat-pulse 600ms ease-in-out infinite alternate;
    }
    .agent-text-content p,
    .agent-text-content ul,
    .agent-text-content ol,
    .agent-text-content blockquote,
    .agent-text-content pre,
    .agent-text-content .md-table-wrap { margin: 10px 0; }
    .agent-text-content h1,
    .agent-text-content h2,
    .agent-text-content h3,
    .agent-text-content h4 {
      margin: 16px 0 8px;
      color: var(--text);
      font-weight: 650;
      line-height: 1.4;
      letter-spacing: -.01em;
    }
    .agent-text-content h1 { font-size: 1.15em; }
    .agent-text-content h2 { font-size: 1.08em; }
    .agent-text-content h3 { font-size: 1.03em; }
    .agent-text-content h4 { font-size: 1em; }
    .agent-text-content ul, .agent-text-content ol { padding-left: 1.45em; }
    .agent-text-content li + li { margin-top: 4px; }
    .agent-text-content hr { margin: 14px 0; border: none; border-top: 1px solid var(--border); }
    .agent-text-content a {
      color: var(--accent);
      font-weight: 500;
      text-decoration: underline;
      text-decoration-color: color-mix(in srgb, var(--accent) 42%, transparent);
      text-underline-offset: 3px;
    }
    .agent-text-content a:hover { text-decoration-color: currentColor; }
    .agent-text-content a[data-external-link="true"]::after {
      content: ' ↗';
      display: inline-block;
      font-size: .8em;
      opacity: .72;
    }
    .agent-text-content blockquote {
      padding: 6px 12px;
      border-left: 3px solid color-mix(in srgb, var(--accent) 55%, transparent);
      border-radius: 0 8px 8px 0;
      background: color-mix(in srgb, var(--surface-muted) 65%, transparent);
      color: var(--text-muted);
    }
    .agent-text-content :not(pre) > code {
      padding: 2px 6px;
      border-radius: 6px;
      background: color-mix(in srgb, var(--accent-soft) 55%, var(--code-bg));
      color: var(--accent);
      font-family: var(--font-mono);
      font-size: .88em;
      word-break: break-word;
    }
    .agent-text-content img { max-width: 100%; height: auto; border-radius: 8px; }

    /* Markdown 表格圆角滚动容器 */
    .agent-text-content .md-table-wrap {
      width: 100%;
      max-width: 100%;
      overflow-x: auto;
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
      border-radius: 12px;
      background: var(--surface);
      scrollbar-width: thin;
    }
    .agent-text-content .md-table-wrap table {
      width: 100%;
      margin: 0;
      border-collapse: collapse;
      font-size: 13px;
      line-height: 1.55;
    }
    .agent-text-content .md-table-wrap thead { background: color-mix(in srgb, var(--surface-muted) 88%, transparent); }
    .agent-text-content .md-table-wrap th,
    .agent-text-content .md-table-wrap td {
      padding: 9px 12px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 68%, transparent);
      border-right: 1px solid color-mix(in srgb, var(--border) 48%, transparent);
      text-align: left;
      vertical-align: top;
    }
    .agent-text-content .md-table-wrap th:first-child,
    .agent-text-content .md-table-wrap td:first-child { padding-left: 12px; }
    .agent-text-content .md-table-wrap th:last-child,
    .agent-text-content .md-table-wrap td:last-child { border-right: none; }
    .agent-text-content .md-table-wrap tbody tr:last-child td { border-bottom: none; }
    .agent-text-content .md-table-wrap th { color: var(--text); font-weight: 600; white-space: nowrap; }
    .agent-text-content .md-table-wrap tbody tr:hover { background: color-mix(in srgb, var(--accent-soft) 30%, transparent); }

    /* 代码块（带语言角标与一键复制） */
    .code-snippet {
      position: relative;
      margin: 10px 0;
      border: 1px solid color-mix(in srgb, var(--border) 80%, transparent);
      border-radius: 12px;
      padding: 0;
      overflow: hidden;
      background: var(--code-bg);
      font-size: 12.5px;
      line-height: 1.6;
      white-space: pre;
    }
    .code-snippet-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 8px 5px 13px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 58%, transparent);
      background: color-mix(in srgb, var(--surface-muted) 55%, var(--code-bg));
    }
    .code-snippet-lang { font: 11.5px var(--font-mono); color: var(--text-muted); text-transform: lowercase; }
    .code-snippet > code {
      display: block;
      overflow-x: auto;
      max-width: 100%;
      padding: 12px 14px;
      font-size: inherit;
      color: var(--text);
      scrollbar-width: thin;
    }
    .code-copy-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-height: 26px;
      padding: 2px 9px;
      color: var(--text-muted);
      border: 1px solid transparent;
      background: transparent;
      border-radius: 7px;
      font-size: 11.5px;
      transition: color .15s ease, background-color .15s ease, border-color .15s ease;
    }
    .code-copy-btn:hover:not(:disabled) {
      color: var(--text);
      background: var(--surface);
      border-color: color-mix(in srgb, var(--border) 85%, transparent);
    }
    .code-copy-btn svg { width: 13px; height: 13px; }
    .code-copy-btn.copied { color: var(--green); }

    /* ===== 状态、错误卡片、追问胶囊与 Token/速度指标栏 ===== */
    .message-status { margin: 2px 0 0; color: var(--text-muted); font-size: 12px; line-height: 1.5; }
    .message-error {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 13px;
      border: 1px solid color-mix(in srgb, var(--danger) 32%, transparent);
      border-radius: 12px;
      background: color-mix(in srgb, var(--danger-soft) 72%, transparent);
      color: var(--danger);
      font-size: 12.5px;
      line-height: 1.5;
    }
    .message-error p { margin: 0; }
    .retry-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
      padding: 5px 11px;
      border: 1px solid color-mix(in srgb, var(--danger) 38%, transparent);
      border-radius: 8px;
      color: var(--danger);
      background: var(--surface);
      font-size: 12px;
      font-weight: 600;
      transition: background-color .15s ease;
    }
    .retry-btn .icon { width: 13px; height: 13px; }
    .retry-btn:hover:not(:disabled) { background: var(--danger-soft); }

    .answer-followups { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 2px; }
    .answer-followup {
      padding: 7px 12px;
      min-height: 36px;
      border: 1px solid color-mix(in srgb, var(--border) 88%, transparent);
      border-radius: 10px;
      background: var(--surface);
      color: var(--accent);
      font-size: 13px;
      font-weight: 520;
      text-align: left;
      transition: border-color .16s ease, background-color .16s ease, transform .15s ease;
    }
    .answer-followup:hover:not(:disabled) {
      border-color: color-mix(in srgb, var(--accent) 48%, transparent);
      background: var(--accent-soft);
      transform: translateY(-1px);
    }

    .message-metrics {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 12px;
      margin-top: 2px;
      padding-top: 8px;
      border-top: 1px dashed color-mix(in srgb, var(--border) 72%, transparent);
      color: var(--text-muted);
      font-size: 11.5px;
      line-height: 1.45;
      font-variant-numeric: tabular-nums;
      opacity: .8;
      transition: opacity .16s ease;
    }
    .message-metrics:hover { opacity: 1; }
    .metric-item { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
    .metric-speed svg { color: var(--accent); opacity: .9; }

    /* ===== 悬浮回到底部圆形按钮 ===== */
    .scroll-bottom-btn {
      position: absolute;
      left: 50%;
      bottom: 12px;
      transform: translateX(-50%);
      z-index: 5;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      padding: 0;
      border: 1px solid color-mix(in srgb, var(--border) 92%, transparent);
      border-radius: 50%;
      color: var(--text);
      background: color-mix(in srgb, var(--surface) 92%, transparent);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 6px 18px rgba(0, 0, 0, .14);
      transition: transform .18s ease, border-color .18s ease, color .18s ease;
    }
    .scroll-bottom-btn:hover {
      color: var(--accent);
      border-color: color-mix(in srgb, var(--accent) 48%, transparent);
      transform: translateX(-50%) translateY(-2px);
    }

    /* ===== 现代一体式输入区：与 760px 消息列完全对齐 ===== */
    .chat-footer {
      position: relative;
      width: 100%;
      max-width: var(--chat-column);
      margin: 0 auto;
      padding-top: 8px;
      flex-shrink: 0;
    }
    .chat-feedback { color: var(--text-muted); font-size: 12.5px; }
    .chat-feedback:not(:empty) { padding: 0 4px 8px; }
    .composer-card {
      display: flex;
      flex-direction: column;
      min-width: 0;
      padding: 10px 12px 9px 14px;
      border: 1px solid color-mix(in srgb, var(--border) 95%, transparent);
      border-radius: 15px;
      background: color-mix(in srgb, var(--surface-muted) 52%, var(--surface));
      box-shadow: 0 4px 16px -6px rgba(15, 23, 42, .08);
      transition: border-color .18s ease, box-shadow .18s ease, background-color .18s ease;
    }
    .composer-card:focus-within {
      border-color: color-mix(in srgb, var(--accent) 62%, transparent);
      background: var(--surface);
      box-shadow:
        0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent),
        0 8px 24px -10px color-mix(in srgb, var(--accent) 22%, transparent);
    }
    .composer-context-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .composer-context-bar:has(> :not([hidden]):not(:empty)) { margin-bottom: 8px; }
    .package-query-mode {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 6px 3px 10px;
      border-radius: 99px;
      border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent);
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 12px;
      font-weight: 600;
      animation: message-arrive 150ms ease-out;
    }
    .package-query-mode .icon-btn { width: 20px; height: 20px; color: var(--accent); border-radius: 50%; }
    .guide-mode-switch {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 2px;
      border-radius: 99px;
      background: color-mix(in srgb, var(--surface) 65%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 20%, transparent);
    }
    .guide-mode-opt {
      padding: 1px 8px;
      border: 0;
      border-radius: 99px;
      background: transparent;
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 560;
      line-height: 1.5;
      transition: background-color .15s ease, color .15s ease;
    }
    .guide-mode-opt:hover { color: var(--text); }
    .guide-mode-opt[aria-pressed="true"] {
      background: var(--accent);
      color: var(--on-accent);
      font-weight: 620;
    }
    .chat-attachments { display: flex; flex-wrap: wrap; gap: 6px; }
    .attachment-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 6px 3px 10px;
      border: 1px solid var(--border);
      border-radius: 99px;
      background: var(--surface);
      font-size: 12px;
    }
    .attachment-chip small { color: var(--text-muted); }
    .attachment-chip button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--text-muted);
    }
    .attachment-chip button:hover { background: var(--surface-muted); color: var(--text); }

    #chat-input {
      width: 100%;
      min-width: 0;
      min-height: 24px;
      max-height: 180px;
      overflow-y: auto;
      padding: 0;
      border: 0;
      outline: 0;
      resize: none;
      background: transparent;
      color: var(--text);
      font: inherit;
      font-size: 14px;
      line-height: 1.6;
      scrollbar-width: thin;
    }
    #chat-input::placeholder { color: var(--text-muted); opacity: .75; }

    .composer-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      min-width: 0;
      margin-top: 8px;
    }
    .composer-hint {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 11.5px;
      color: var(--text-muted);
      opacity: .72;
      user-select: none;
    }
    .composer-right {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      max-width: 100%;
      margin-left: auto;
      flex-shrink: 0;
    }
    .composer-metrics {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      max-width: 100%;
      overflow: hidden;
      padding: 3px 9px;
      border: 1px solid color-mix(in srgb, var(--border) 80%, transparent);
      border-radius: 99px;
      background: color-mix(in srgb, var(--surface-muted) 72%, transparent);
      color: var(--text-muted);
      font-size: 11.5px;
      line-height: 1.35;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      user-select: none;
      transition: color .18s ease, border-color .18s ease;
    }
    .composer-metrics:hover { color: var(--text); border-color: color-mix(in srgb, var(--accent) 32%, var(--border)); }
    .composer-metric-speed { display: inline-flex; align-items: center; gap: 3px; flex-shrink: 0; }
    .composer-metric-speed svg { color: var(--accent); }
    .composer-metric-tokens { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .composer-metric-speed + .composer-metric-tokens::before { content: '·'; margin-right: 7px; opacity: .6; }

    .action-submit {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      padding: 0;
      border: none;
      border-radius: 10px;
      color: var(--on-accent);
      background: linear-gradient(135deg, var(--accent), var(--accent-hover));
      box-shadow: 0 3px 10px color-mix(in srgb, var(--accent) 28%, transparent);
      position: relative;
      transition: transform .15s ease, box-shadow .18s ease, opacity .18s ease, background .18s ease;
    }
    .action-submit:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 5px 14px color-mix(in srgb, var(--accent) 38%, transparent);
    }
    .action-submit:active:not(:disabled) { transform: translateY(0); }
    .action-submit:disabled { opacity: .32; box-shadow: none; cursor: not-allowed; }
    .action-submit.generating {
      color: var(--text);
      background: var(--surface-muted);
      border: 1px solid var(--border);
      box-shadow: none;
    }
    .action-submit.generating:hover:not(:disabled) {
      color: var(--danger);
      border-color: color-mix(in srgb, var(--danger) 42%, transparent);
      background: var(--danger-soft);
      box-shadow: none;
    }

    .spin-svg, .spin-loader { animation: spin 1.2s linear infinite; }
    .spin-loader { width: 15px; height: 15px; border: 2px solid var(--border); border-top-color: var(--accent); border-radius: 50%; }
    @keyframes chat-pulse { from { opacity: .45; transform: scale(.92); } to { opacity: 1; transform: scale(1.06); } }
    @keyframes dot-bounce { 0%, 80%, 100% { opacity: .35; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }

    @media (max-width: 800px) {
      .tool-grid-head, .tool-row { grid-template-columns: minmax(100px, 1fr) 68px 84px; gap: 6px; padding-inline: 4px; }
      .tool-hide-sm { display: none; }
    }
    @media (max-width: 640px) {
      .terminal-body:has(#panel-ai-chat.active) { padding: 12px 12px 14px; }
      .ai-chat-container { --chat-height: clamp(430px, calc(100dvh - 320px), 640px); }
      .expanded .ai-chat-container { min-height: 0; }
      .chat-messages { padding: 10px 2px 18px; }
      .chat-empty { padding: 8px 0; }
      .chat-empty-emblem { width: 42px; height: 42px; padding: 2.5px; margin-bottom: 8px; }
      .chat-empty .empty-icon { width: 100%; height: 100%; }
      .chat-empty h2 { font-size: 1.08rem; }
      .chat-quick-flags, .help-scenarios { grid-template-columns: 1fr; }
      .inline-guide-head { align-items: flex-start; flex-direction: column; gap: 6px; }
      .user-bubble { max-width: 92%; }
      .agent-bubble { padding-left: 0; }
      .composer-hint { display: none; }
      .composer-right { width: 100%; justify-content: flex-end; }
      .composer-metrics { margin-right: auto; }
      .tool-grid-head, .tool-row { grid-template-columns: minmax(0, 1fr) 58px 78px; }
    }
  `;
}
