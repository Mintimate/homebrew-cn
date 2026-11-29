export function getAiChatStyles() {
  return `
    /* ===== AI 排障现代面板（保留双 Tab 容器，视觉对齐 vector-mcp-edge） ===== */
    .ai-chat-container {
      --chat-height: clamp(460px, calc(100dvh - 420px), 960px);
      display: flex;
      flex-direction: column;
      min-height: 0;
      height: var(--chat-height);
    }
    .ai-chat-container:has(.chat-empty:not([hidden])) { height: auto; min-height: var(--chat-height); }
    .expanded .ai-chat-container:has(.chat-empty:not([hidden])) { min-height: 100%; }

    /* 顶部紧凑状态栏 */
    .chat-top-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px 12px;
      padding: 0 2px 12px;
      margin-bottom: 12px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 75%, transparent);
    }
    .chat-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1 1 200px;
    }
    .chat-brand-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, var(--accent) 22%, var(--border));
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--accent-soft) 95%, transparent),
        color-mix(in srgb, var(--accent) 10%, var(--surface))
      );
      color: var(--accent);
      box-shadow: 0 3px 10px color-mix(in srgb, var(--accent) 12%, transparent);
    }
    .chat-brand-badge .icon { width: 20px; height: 20px; }
    .chat-brand-copy { min-width: 0; }
    .chat-brand-title {
      display: block;
      font-size: .9375rem;
      font-weight: 650;
      line-height: 1.3;
      color: var(--text);
    }
    .chat-status-line {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
      margin-top: 1px;
      font-size: 12px;
      line-height: 1.35;
      color: var(--text-muted);
      overflow-wrap: anywhere;
    }
    .chat-status-line.running { color: var(--accent); }
    .chat-status-line.running::before {
      content: '';
      width: 6px;
      height: 6px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 24%, transparent);
      animation: chat-pulse 1.3s ease-in-out infinite alternate;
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
      height: 32px;
      padding: 0 11px;
      border: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
      border-radius: 9px;
      background: color-mix(in srgb, var(--surface-muted) 65%, var(--surface));
      color: var(--text-muted);
      font-size: 12.5px;
      font-weight: 550;
      white-space: nowrap;
      transition: color .18s ease, border-color .18s ease, background-color .18s ease;
    }
    .chat-pill-action .icon { width: 14px; height: 14px; }
    .chat-pill-action:hover:not(:disabled) {
      color: var(--text);
      border-color: color-mix(in srgb, var(--accent) 40%, var(--border));
      background: color-mix(in srgb, var(--accent-soft) 55%, var(--surface));
    }
    .chat-header-controls .chat-share-btn {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      border: 1px solid transparent;
    }
    .chat-header-controls .chat-share-btn:hover:not(:disabled) {
      border-color: color-mix(in srgb, var(--border) 90%, transparent);
    }

    /* 消息主体与滚动区 */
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
      padding: 18px 20px 26px;
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
      border-radius: 16px;
      background: color-mix(in srgb, var(--bg) 52%, var(--surface));
      scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--text-muted) 32%, transparent) transparent;
    }
    .chat-messages::-webkit-scrollbar { width: 6px; }
    .chat-messages::-webkit-scrollbar-thumb {
      border-radius: 99px;
      background: color-mix(in srgb, var(--text-muted) 28%, transparent);
    }
    .chat-messages::-webkit-scrollbar-thumb:hover {
      background: color-mix(in srgb, var(--text-muted) 46%, transparent);
    }
    .chat-messages:has(.chat-empty:not([hidden])) { display: flex; flex: 1 0 auto; }

    /* 欢迎空状态 */
    .chat-empty {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      max-width: 620px;
      margin: 0 auto;
      padding: 18px 6px;
      text-align: center;
    }
    .chat-empty > * { flex-shrink: 0; }
    .chat-empty-emblem {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      margin-bottom: 14px;
      border-radius: 19px;
      border: 1px solid color-mix(in srgb, var(--accent) 24%, var(--border));
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--accent-soft) 95%, transparent),
        color-mix(in srgb, var(--accent) 10%, var(--surface))
      );
      color: var(--accent);
      box-shadow:
        0 10px 26px -8px color-mix(in srgb, var(--accent) 22%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, .45);
    }
    :root[data-theme="dark"] .chat-empty-emblem {
      box-shadow:
        0 12px 28px -8px color-mix(in srgb, var(--accent) 24%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, .08);
    }
    .empty-icon { width: 38px; height: 38px; }
    .chat-empty h2 {
      font-size: 1.2rem;
      font-weight: 680;
      letter-spacing: -.01em;
      color: var(--text);
    }
    .chat-empty-desc {
      margin-top: 6px;
      max-width: 460px;
      font-size: 13.5px;
      line-height: 1.65;
      color: var(--text-muted);
      text-wrap: balance;
    }
    .chat-quick-flags {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      width: 100%;
      margin-top: 20px;
    }
    .flag-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      padding: 11px 14px;
      min-height: 44px;
      border: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
      border-radius: 13px;
      background: var(--surface);
      color: var(--text);
      font-size: 13.5px;
      font-weight: 530;
      text-align: left;
      transition: border-color .2s ease, background-color .2s ease, transform .2s cubic-bezier(.22, 1, .36, 1), box-shadow .2s ease;
    }
    .flag-main {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }
    .flag-main .icon { color: var(--accent); opacity: .88; }
    .suggestion-arrow {
      flex-shrink: 0;
      color: var(--text-muted);
      opacity: .65;
      transition: transform .2s ease, color .2s ease, opacity .2s ease;
    }
    .flag-btn:hover:not(:disabled) {
      border-color: color-mix(in srgb, var(--accent) 48%, transparent);
      background: color-mix(in srgb, var(--accent-soft) 58%, var(--surface));
      transform: translateY(-1px);
      box-shadow: 0 6px 16px -6px color-mix(in srgb, var(--accent) 22%, transparent);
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
      gap: 10px;
      margin-top: 10px;
    }
    .help-scenario {
      align-items: flex-start;
      flex-direction: column;
      justify-content: flex-start;
      gap: 5px;
      padding: 14px 15px;
    }
    .help-scenario strong { font-size: .9rem; font-weight: 650; color: var(--text); }
    .help-scenario span { color: var(--text-muted); font-size: 12.5px; line-height: 1.55; }
    .help-scenario .help-scenario-link { color: var(--accent); font-weight: 560; margin-top: 4px; }

    /* 诊断引导表单 */
    .help-guide { max-width: 700px; margin: 0 auto; padding: 8px 4px; font-size: .875rem; }
    .help-guide-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
    .help-guide h2 { font-size: 1.125rem; }
    .help-guide p { margin: 12px 0; line-height: 1.7; }
    .help-guide-purpose { color: var(--text-muted); }
    .help-guide-note { color: var(--text-muted); font-size: .8125rem; }
    .help-source { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; }
    .help-source button { min-height: 40px; padding: 8px 14px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); color: var(--text); transition: border-color .18s ease, background-color .18s ease; }
    .help-source button[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); font-weight: 600; }
    .help-guide label { display: block; margin: 16px 0 8px; font-weight: 600; }
    .help-guide textarea { display: block; width: 100%; min-height: 120px; max-height: 360px; resize: vertical; padding: 12px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); color: var(--text); font: inherit; line-height: 1.6; }
    .help-guide textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }
    .help-primary { margin-top: 12px; min-height: 40px; padding: 9px 16px; border: 1px solid var(--accent); border-radius: 10px; background: var(--accent); color: var(--on-accent); font: inherit; font-weight: 600; }
    .help-primary:disabled { opacity: .45; cursor: not-allowed; }
    .help-step { font-weight: 650; color: var(--text); }
    .help-command { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 12px 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--code-bg); }
    .help-command code { font-size: .9375rem; }
    .help-guide-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .help-terminal-how summary { cursor: pointer; color: var(--link); }
    .ai-chat-container:has(.help-guide:not([hidden])) { height: auto; }
    .chat-messages:has(.help-guide:not([hidden])) { display: block; flex: 1 0 auto; }

    /* ===== 消息项：用户柔光气泡 + 助手无框流式排版 ===== */
    .message {
      min-width: 0;
      margin: 0 0 22px;
      overflow-wrap: anywhere;
    }
    .message.user {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      margin-left: auto;
      max-width: 82%;
      width: fit-content;
      padding: 10px 15px;
      border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent);
      border-radius: 18px 18px 5px 18px;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--accent-soft) 96%, transparent),
        color-mix(in srgb, var(--accent-soft) 62%, var(--surface-muted))
      );
      color: var(--text);
      font-size: 14px;
      line-height: 1.62;
      white-space: pre-wrap;
      animation: message-arrive 160ms ease-out;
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
      margin-bottom: 24px;
      animation: message-arrive 180ms ease-out;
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
      flex-shrink: 0;
      border-radius: 7px;
      border: 1px solid color-mix(in srgb, var(--accent) 24%, var(--border));
      background: var(--accent-soft);
      color: var(--accent);
    }
    .agent-avatar svg { width: 16px; height: 16px; }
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
    }

    /* ===== 自定义思考与工具轨迹胶囊（替代原生 <details>） ===== */
    .chat-trace {
      min-width: 0;
    }
    .trace-toggle {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      max-width: 100%;
      padding: 6px 11px;
      border: 1px solid color-mix(in srgb, var(--border) 88%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, var(--surface-muted) 72%, var(--surface));
      color: var(--text-muted);
      font-size: 12.5px;
      line-height: 1.4;
      text-align: left;
      transition: border-color .18s ease, background-color .18s ease, color .18s ease;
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
      animation: chat-pulse 1.3s ease-in-out infinite alternate;
    }
    .trace-icon-ok { color: var(--green); }
    .trace-icon-warn { color: var(--danger); }
    .trace-summary {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .progress-elapsed {
      flex-shrink: 0;
      color: var(--text-muted);
      opacity: .78;
      font: 11.5px var(--font-mono);
      font-variant-numeric: tabular-nums;
    }
    .trace-chevron {
      flex-shrink: 0;
      color: var(--text-muted);
      transition: transform .2s ease;
    }
    .chat-trace.is-open .trace-chevron { transform: rotate(180deg); }

    .trace-panel {
      margin-top: 8px;
      padding: 11px 14px;
      border: 1px solid color-mix(in srgb, var(--border) 78%, transparent);
      border-radius: 12px;
      background: color-mix(in srgb, var(--surface-muted) 48%, var(--surface));
    }
    .trace-timeline {
      display: grid;
      gap: 9px;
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
      bottom: -12px;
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
      animation: chat-pulse 1.3s ease-in-out infinite alternate;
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
    .step-detail.ok {
      color: var(--green);
      background: var(--green-soft);
    }
    .step-detail.error, .step-detail.interrupted {
      color: var(--danger);
      background: var(--danger-soft);
    }
    .tool-time {
      margin-left: auto;
      font: 11px var(--font-mono);
      color: var(--text-muted);
      opacity: .75;
    }
    .tool-call-args { margin-top: 2px; }
    .tool-call-args summary {
      padding: 2px 0;
      font-size: 11.5px;
      color: var(--text-muted);
    }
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
    .model-reasoning {
      margin-bottom: 10px;
      min-width: 0;
    }
    .model-reasoning:last-child { margin-bottom: 0; }
    .model-reasoning h3 {
      margin: 0 0 6px;
      font-size: 12px;
      font-weight: 600;
      color: var(--accent);
    }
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
      background: color-mix(in srgb, var(--surface) 60%, transparent);
      color: var(--text-muted);
      font-size: 12.5px;
      line-height: 1.7;
    }

    /* 连接中加载动画 */
    .connecting-indicator {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 2px;
      color: var(--text-muted);
      font-size: 13px;
    }
    .typing-dots {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .typing-dots span {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
      animation: dot-bounce 1.2s ease-in-out infinite;
    }
    .typing-dots span:nth-child(2) { animation-delay: .16s; }
    .typing-dots span:nth-child(3) { animation-delay: .32s; }

    /* ===== 专属富工具结果卡片（镜像测速表 / Doctor 评估 / 配置对照 / 修复脚本） ===== */
    .tool-rich-stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .tool-rich-card {
      border: 1px solid color-mix(in srgb, var(--border) 88%, transparent);
      border-radius: 14px;
      background: var(--surface);
      overflow: hidden;
      min-width: 0;
    }
    .tool-rich-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 14px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 75%, transparent);
      background: color-mix(in srgb, var(--surface-muted) 68%, var(--surface));
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text);
    }
    .tool-rich-card-head .tool-rich-sub {
      font-weight: 450;
      color: var(--text-muted);
      font-size: 12px;
    }
    .tool-rich-body {
      padding: 12px 14px;
      min-width: 0;
    }
    .tool-grid-head, .tool-row {
      display: grid;
      grid-template-columns: minmax(140px, 2fr) 74px 92px 48px 90px;
      gap: 10px;
      align-items: center;
      padding: 9px 10px;
      font-size: 13px;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 68%, transparent);
    }
    .tool-grid-head {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      background: color-mix(in srgb, var(--surface-muted) 70%, transparent);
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
    .issue-card {
      padding: 11px 0;
      border-bottom: 1px solid color-mix(in srgb, var(--border) 70%, transparent);
      font-size: 13px;
    }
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
      line-height: 1.72;
      overflow-wrap: anywhere;
    }
    .agent-text-content > :first-child { margin-top: 0; }
    .agent-text-content > :last-child { margin-bottom: 0; }
    .agent-text-content.is-revealing::after {
      content: '';
      display: inline-block;
      width: 6px;
      height: 15px;
      margin-left: 2px;
      background: var(--accent);
      border-radius: 1.5px;
      vertical-align: -2px;
      animation: chat-pulse 680ms ease-in-out infinite alternate;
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
    .agent-text-content h1 { font-size: 1.16em; }
    .agent-text-content h2 { font-size: 1.09em; }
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
      background: color-mix(in srgb, var(--surface-muted) 68%, transparent);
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
      border: 1px solid color-mix(in srgb, var(--border) 85%, transparent);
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
    .agent-text-content .md-table-wrap thead {
      background: color-mix(in srgb, var(--surface-muted) 88%, transparent);
    }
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
    .agent-text-content .md-table-wrap tbody tr:hover {
      background: color-mix(in srgb, var(--accent-soft) 32%, transparent);
    }

    /* 代码块（带语言角标与一键复制） */
    .code-snippet {
      position: relative;
      margin: 10px 0;
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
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
      border-bottom: 1px solid color-mix(in srgb, var(--border) 60%, transparent);
      background: color-mix(in srgb, var(--surface-muted) 55%, var(--code-bg));
    }
    .code-snippet-lang {
      font: 11.5px var(--font-mono);
      color: var(--text-muted);
      text-transform: lowercase;
    }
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
    .message-status {
      margin: 2px 0 0;
      color: var(--text-muted);
      font-size: 12px;
      line-height: 1.5;
    }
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

    .answer-followups {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 2px;
    }
    .answer-followup {
      padding: 7px 12px;
      min-height: 36px;
      border: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
      border-radius: 10px;
      background: var(--surface);
      color: var(--accent);
      font-size: 13px;
      font-weight: 520;
      text-align: left;
      transition: border-color .18s ease, background-color .18s ease, transform .16s ease;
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
      border-top: 1px dashed color-mix(in srgb, var(--border) 78%, transparent);
      color: var(--text-muted);
      font-size: 11.5px;
      line-height: 1.45;
      font-variant-numeric: tabular-nums;
      opacity: .85;
      transition: opacity .18s ease;
    }
    .message-metrics:hover { opacity: 1; }
    .metric-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      white-space: nowrap;
    }
    .metric-speed svg { color: var(--accent); opacity: .9; }

    /* ===== 悬浮回到底部圆形按钮 ===== */
    .scroll-bottom-btn {
      position: absolute;
      left: 50%;
      bottom: 14px;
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
      box-shadow: 0 6px 18px rgba(0, 0, 0, .12);
      transition: transform .18s ease, border-color .18s ease, color .18s ease;
    }
    .scroll-bottom-btn:hover {
      color: var(--accent);
      border-color: color-mix(in srgb, var(--accent) 48%, transparent);
      transform: translateX(-50%) translateY(-2px);
    }

    /* ===== 现代一体式输入区（Composer Card） ===== */
    .chat-footer {
      position: relative;
      padding-top: 12px;
      flex-shrink: 0;
    }
    .chat-feedback { color: var(--text-muted); font-size: 12.5px; }
    .chat-feedback:not(:empty) { padding: 0 4px 8px; }
    .composer-card {
      display: flex;
      flex-direction: column;
      min-width: 0;
      padding: 11px 12px 9px 15px;
      border: 1px solid color-mix(in srgb, var(--border) 95%, transparent);
      border-radius: 16px;
      background: color-mix(in srgb, var(--surface-muted) 45%, var(--surface));
      box-shadow: 0 2px 10px -4px rgba(15, 23, 42, .06);
      transition: border-color .2s ease, box-shadow .2s ease, background-color .2s ease;
    }
    .composer-card:focus-within {
      border-color: color-mix(in srgb, var(--accent) 62%, transparent);
      background: var(--surface);
      box-shadow:
        0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent),
        0 6px 20px -8px color-mix(in srgb, var(--accent) 20%, transparent);
    }
    .composer-context-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .composer-context-bar:has(> :not([hidden]):not(:empty)) {
      margin-bottom: 8px;
    }
    .package-query-mode {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 6px 2px 10px;
      border-radius: 99px;
      border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent);
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 12px;
      font-weight: 600;
    }
    .package-query-mode .icon-btn { width: 22px; height: 22px; color: var(--accent); border-radius: 50%; }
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
    #chat-input::placeholder { color: var(--text-muted); opacity: .78; }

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
      opacity: .8;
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
      border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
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
    .composer-metrics:hover {
      color: var(--text);
      border-color: color-mix(in srgb, var(--accent) 32%, var(--border));
    }
    .composer-metric-speed {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }
    .composer-metric-speed svg { color: var(--accent); }
    .composer-metric-tokens {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .composer-metric-speed + .composer-metric-tokens::before {
      content: '·';
      margin-right: 7px;
      opacity: .6;
    }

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
      box-shadow: 0 5px 14px color-mix(in srgb, var(--accent) 36%, transparent);
    }
    .action-submit:active:not(:disabled) { transform: translateY(0); }
    .action-submit:disabled { opacity: .35; box-shadow: none; cursor: not-allowed; }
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
      .ai-chat-container { --chat-height: clamp(430px, calc(100dvh - 330px), 620px); }
      .expanded .ai-chat-container { min-height: 0; }
      .chat-messages { padding: 14px 12px 20px; border-radius: 12px; }
      .chat-empty { padding: 8px 0; }
      .chat-empty-emblem { width: 48px; height: 48px; border-radius: 14px; margin-bottom: 10px; }
      .chat-empty .empty-icon { width: 30px; height: 30px; }
      .chat-empty h2 { font-size: 1.08rem; }
      .chat-quick-flags, .help-scenarios { grid-template-columns: 1fr; }
      .help-guide-heading { align-items: flex-start; flex-direction: column; gap: 8px; }
      .message.user { max-width: 92%; }
      .composer-hint { display: none; }
      .composer-right { width: 100%; justify-content: flex-end; }
      .composer-metrics { margin-right: auto; }
      .tool-grid-head, .tool-row { grid-template-columns: minmax(0, 1fr) 58px 78px; }
    }
  `;
}
