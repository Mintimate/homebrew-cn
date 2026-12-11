import { getTroubleshootingClientLines } from '../troubleshooting.js';
import { getConversationClientLines } from '../conversation.js';
import { getSseClientSource } from './sse-client.js';
import { getMarkdownClientSource } from './markdown.js';
import { getMetricsClientSource } from './metrics.js';
import { getRichCardsClientSource } from './rich-cards.js';

export function getAiChatClientSource() {
  const troubleshootingCode = getTroubleshootingClientLines().join('\n');
  const conversationCode = getConversationClientLines().join('\n');

  return String.raw`
    // === AI Chat Agent Client Logic ===
    (function() {
        const chatWindow = document.getElementById("ai-chat-window");
        const chatInput = document.getElementById("chat-input");
        const sendBtn = document.getElementById("chat-send-btn");
        const messagesContainer = document.getElementById("chat-messages");
        const agentToolPanel = document.getElementById("agent-tool-panel");
        const attachmentsEl = document.getElementById("chat-attachments");
        const MAX_PASTED_IMAGES = 3;
        const MAX_PASTED_IMAGE_BYTES = 2 * 1024 * 1024;
        let pendingImages = [];
        let isGenerating = false;
        let isStopping = false;
        let activeRequest = null;
        let followLatest = true;
        let packageQueryMode = false;
        let sessionTurnStats = [];
        const jumpLatest = document.getElementById("chat-jump-latest");
        const chatFeedback = document.getElementById("chat-feedback");

        if (!chatWindow) return;

${getSseClientSource()}
${getMarkdownClientSource()}
${getMetricsClientSource()}

        // One page lifecycle = one chat session; do not persist this in localStorage.
        let convId = createConversationId();

        chatInput.addEventListener("input", () => {
            resizeChatInput();
            updateSendState();
        });

        function updateSendState() {
            const busy = isGenerating || isStopping;
            sendBtn.disabled = isStopping || (!isGenerating && !chatInput.value.trim() && pendingImages.length === 0);
            sendBtn.innerHTML = UI_ICONS[busy ? "Square" : "ArrowUp"];
            sendBtn.classList.toggle("generating", busy);
            const label = isStopping ? "停止中…" : isGenerating ? "停止生成" : "发送消息";
            sendBtn.setAttribute("aria-label", label);
            sendBtn.dataset.tooltip = label;
            document.querySelectorAll(".answer-followup,#chat-new-conversation").forEach(button => {
                button.disabled = busy;
            });
        }

        function resizeChatInput() {
            chatInput.style.height = "auto";
            const style = getComputedStyle(chatInput);
            const min = parseFloat(style.minHeight) || 24;
            const max = parseFloat(style.maxHeight) || 180;
            chatInput.style.height = Math.min(max, Math.max(min, chatInput.scrollHeight)) + "px";
        }
        window.addEventListener("resize", resizeChatInput);

        function setPackageQueryMode(active) {
            if (active && typeof setGuideMode === "function") setGuideMode(null);
            packageQueryMode = active;
            const pkgEl = document.getElementById("package-query-mode");
            if (pkgEl) pkgEl.hidden = !active;
            chatInput.placeholder = typeof getActivePlaceholder === "function"
                ? getActivePlaceholder()
                : (active ? "输入软件包或应用名，如 git、vscode…" : "问问 Homebrew 安装、镜像配置，或直接粘贴终端报错日志…");
            updateSendState();
        }
        document.getElementById("package-query-cancel").addEventListener("click", () => {
            setPackageQueryMode(false);
            chatInput.focus();
        });

        function scrollToLatest(force = false, smooth = false) {
            if (force) followLatest = true;
            if (followLatest) {
                if (smooth && typeof messagesContainer.scrollTo === "function") {
                    messagesContainer.scrollTo({ top: messagesContainer.scrollHeight, behavior: "smooth" });
                } else {
                    messagesContainer.scrollTop = messagesContainer.scrollHeight;
                }
            }
            jumpLatest.hidden = followLatest;
        }

        messagesContainer.addEventListener("scroll", () => {
            const distance = messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight;
            followLatest = distance < 64;
            jumpLatest.hidden = distance <= 110;
        });
        jumpLatest.addEventListener("click", () => scrollToLatest(true, true));

        function openChat() {
            switchTerminalTab("ai-chat");
            chatWindow.scrollIntoView({ block: "start" });
            resizeChatInput();
            chatInput.focus({ preventScroll: true });
        }

${troubleshootingCode}
${conversationCode}

        document.querySelectorAll("[data-open-chat]").forEach(btn => btn.addEventListener("click", openChat));
        document.querySelectorAll("[data-run-mirror]").forEach(btn => btn.addEventListener("click", () => {
            openChat();
            sendMessage("运行在线镜像检测");
        }));
        document.querySelectorAll("[data-quick-action]").forEach(btn => btn.addEventListener("click", () => {
            if (isGenerating || isStopping) return;
            if (btn.dataset.quickAction === "search") {
                setPackageQueryMode(true);
                chatInput.focus();
                return;
            }
            if (["doctor", "desktop"].includes(btn.dataset.quickAction)) {
                window.openTroubleshootingGuide(btn.dataset.quickAction);
                return;
            }
            const prompts = {
                mirror: "运行在线镜像检测",
                missing: "找不到 brew 命令，应该如何排查？",
                restore: "如何恢复官方源？"
            };
            sendMessage(prompts[btn.dataset.quickAction]);
        }));

        function renderInlineError(skeleton, message, retryText, retryImages) {
            if (!skeleton || !skeleton.errorBox) return;
            skeleton.errorBox.innerHTML = "";
            const textEl = document.createElement("p");
            textEl.textContent = String(message || "本次请求未能完成，请重试。");
            const retry = document.createElement("button");
            retry.type = "button";
            retry.className = "retry-btn";
            retry.innerHTML = UI_ICONS.RotateCcw + "重试";
            retry.addEventListener("click", () => {
                if (!isGenerating && !isStopping) sendMessage(retryText, retryImages);
            });
            skeleton.errorBox.appendChild(textEl);
            skeleton.errorBox.appendChild(retry);
            skeleton.errorBox.hidden = false;
            scrollToLatest();
        }

        function formatBytes(size) {
            if (size < 1024) return size + " B";
            if (size < 1024 * 1024) return (size / 1024).toFixed(1) + " KB";
            return (size / 1024 / 1024).toFixed(1) + " MB";
        }

        function renderAttachments() {
            if (!attachmentsEl) return;
            if (!pendingImages.length) { attachmentsEl.innerHTML = ""; return; }
            attachmentsEl.innerHTML = pendingImages.map(function(image, index) {
                return '<span class="attachment-chip image-chip" title="粘贴的截图"><span>粘贴的截图</span><small>' + formatBytes(image.size) + '</small><button type="button" aria-label="移除截图" onclick="removeChatAttachment(' + index + ')">&times;</button></span>';
            }).join("");
        }

        window.removeChatAttachment = function(index) {
            pendingImages.splice(index, 1);
            renderAttachments();
            updateSendState();
        };

        function readImageAsBase64(file) {
            return new Promise(function(resolve, reject) {
                const reader = new FileReader();
                reader.onload = function() {
                    const value = String(reader.result || "");
                    resolve({ name: file.name, type: file.type || "", size: file.size, base64: value.includes(",") ? value.split(",").pop() : value });
                };
                reader.onerror = function() { reject(reader.error || new Error("读取文件失败")); };
                reader.readAsDataURL(file);
            });
        }

        chatInput.addEventListener("paste", function(event) {
            const items = Array.from(event.clipboardData && event.clipboardData.items ? event.clipboardData.items : []);
            const images = items.map(function(item) { return item.kind === "file" && item.type.indexOf("image/") === 0 ? item.getAsFile() : null; }).filter(Boolean);
            if (!images.length) return;
            event.preventDefault();
            images.forEach(function(file) {
                if (pendingImages.length >= MAX_PASTED_IMAGES) { chatFeedback.textContent = "最多可添加 3 张截图。"; return; }
                if (file.size > MAX_PASTED_IMAGE_BYTES) { chatFeedback.textContent = "截图过大，单张不能超过 2 MB。"; return; }
                pendingImages.push(file);
            });
            renderAttachments();
            updateSendState();
        });

        // Enter sends immediately; Shift + Enter inserts a newline.
        chatInput.addEventListener("keydown", (e) => {
            if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.keyCode === 229) return;
            e.preventDefault();
            sendMessage();
        });

        async function stopActiveRequest() {
            const request = activeRequest;
            if (!isGenerating || !request || isStopping) return;
            isStopping = true;
            request.stopped = true;
            updateSendState();
            request.controller.abort();
            if (request.presenter) {
                request.presenter.flush();
                request.presenter.cancel();
            }
            try {
                await requestStopAgent(request.conversationId);
            } finally {
                isStopping = false;
                updateSendState();
            }
        }

        sendBtn.addEventListener("click", () => {
            if (isGenerating && activeRequest) {
                stopActiveRequest();
                return;
            }
            sendMessage();
        });

        window.sendQuickAction = function(text, images) {
            sendMessage(text, images);
        };

        window.quickDiagnose = function(text) {
            window.sendQuickAction(text);
        };

        messagesContainer.addEventListener("click", function(e) {
            const btn = e.target.closest(".code-copy-btn");
            if (btn) {
                const pre = btn.closest("pre");
                const codeEl = pre ? pre.querySelector("code") : null;
                if (codeEl) {
                    copyText(codeEl.textContent, btn);
                }
            }
        });

        // ═══ Agent 消息结构与轨迹时间线 ═══
        const TRACE_ICON_OK = '<svg class="trace-icon-ok" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
        const TRACE_ICON_WARN = '<svg class="trace-icon-warn" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
        const TRACE_CHEVRON = '<svg class="trace-chevron" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

        let activeAssistantMessage = null;
        let activeTextContent = null;
        let activeUsageElement = null;
        let currentToolName = "";
        let activeToolCards = new Map();
        let toolStepCounter = 0;
        let diagnosticState = { analysis: null, fix: "" };
        let thinkingText = "";

        function setTraceOpen(skeleton, open) {
            if (!skeleton || !skeleton.traceRoot) return;
            skeleton.traceOpen = Boolean(open);
            skeleton.traceRoot.classList.toggle("is-open", skeleton.traceOpen);
            if (skeleton.traceToggle) skeleton.traceToggle.setAttribute("aria-expanded", String(skeleton.traceOpen));
            if (skeleton.tracePanel) skeleton.tracePanel.hidden = !skeleton.traceOpen;
        }

        function createAgentSkeleton() {
            const row = document.createElement("article");
            row.className = "agent-message-row";
            row.setAttribute("aria-busy", "true");
            row.innerHTML =
                '<div class="assistant-header">' +
                '<span class="agent-avatar" aria-hidden="true">' + UI_ICONS.Assistant + '</span>' +
                '<span class="message-author">Homebrew 助手</span>' +
                '</div>' +
                '<div class="agent-bubble"></div>';
            messagesContainer.appendChild(row);
            const bubble = row.querySelector(".agent-bubble");

            // 紧凑可折叠轨迹胶囊（仅在工具调用或模型思考时展示）
            const traceRoot = document.createElement("div");
            traceRoot.className = "chat-trace";
            traceRoot.hidden = true;
            traceRoot.innerHTML =
                '<button type="button" class="trace-toggle" aria-expanded="false">' +
                '<span class="trace-indicator" aria-hidden="true"><span class="activity-dot"></span></span>' +
                '<span class="trace-summary">处理过程</span>' +
                TRACE_CHEVRON +
                '</button>' +
                '<div class="trace-panel" hidden>' +
                '<section class="model-reasoning" aria-label="模型思考" hidden><h3>模型思考</h3><div class="reasoning-content"></div></section>' +
                '<ul class="trace-timeline"></ul>' +
                '</div>';

            const traceToggle = traceRoot.querySelector(".trace-toggle");
            const tracePanel = traceRoot.querySelector(".trace-panel");
            const traceIndicator = traceRoot.querySelector(".trace-indicator");
            const traceSummary = traceRoot.querySelector(".trace-summary");
            const timelineEl = traceRoot.querySelector(".trace-timeline");
            const reasoningSection = traceRoot.querySelector(".model-reasoning");
            const reasoningContent = traceRoot.querySelector(".reasoning-content");

            // 专属富工具卡片容器（镜像测速表 / Doctor 评估 / 配置对照 / 修复脚本）
            const richStack = document.createElement("div");
            richStack.className = "tool-rich-stack";
            richStack.hidden = true;

            // 首包前的轻盈呼吸提示
            const connectingEl = document.createElement("div");
            connectingEl.className = "connecting-indicator";
            connectingEl.setAttribute("role", "status");
            connectingEl.innerHTML = '<span class="typing-dots" aria-hidden="true"><span></span><span></span><span></span></span><span>思考中…</span>';

            // 助手正文 Markdown 区
            const textContent = document.createElement("div");
            textContent.className = "agent-text-content";
            textContent.hidden = true;

            // 停止提示、错误卡片、指标栏
            const statusNotice = document.createElement("p");
            statusNotice.className = "message-status";
            statusNotice.setAttribute("role", "status");
            statusNotice.hidden = true;

            const errorBox = document.createElement("div");
            errorBox.className = "message-error";
            errorBox.setAttribute("role", "status");
            errorBox.hidden = true;

            const usageEl = document.createElement("div");
            usageEl.className = "message-metrics";
            usageEl.hidden = true;

            bubble.appendChild(traceRoot);
            bubble.appendChild(richStack);
            bubble.appendChild(connectingEl);
            bubble.appendChild(textContent);
            bubble.appendChild(statusNotice);
            bubble.appendChild(errorBox);
            bubble.appendChild(usageEl);

            const skeleton = {
                row,
                bubble,
                traceRoot,
                traceToggle,
                tracePanel,
                traceIndicator,
                traceSummary,
                timelineEl,
                richStack,
                connectingEl,
                textContent,
                statusNotice,
                errorBox,
                usageEl,
                reasoningSection,
                reasoningContent,
                reasoningText: "",
                reasoningResponseId: null,
                traceOpen: false,
                traceToggled: false,
                steps: [],
                startedAt: Date.now(),
                finishedAt: null,
                metrics: {
                    startedAt: nowMs(),
                    firstTokenAt: null,
                    lastTokenAt: null,
                    finishedAt: null,
                    chunks: 0,
                    inputTokens: 0,
                    outputTokens: 0,
                    totalTokens: 0,
                    reasoningTokens: 0,
                    cachedTokens: 0
                }
            };

            traceToggle.addEventListener("click", () => {
                skeleton.traceToggled = true;
                setTraceOpen(skeleton, !skeleton.traceOpen);
            });

            return skeleton;
        }

        function ensureTraceVisible(skeleton, openByDefault) {
            if (!skeleton || !skeleton.traceRoot) return;
            if (skeleton.connectingEl) skeleton.connectingEl.hidden = true;
            skeleton.traceRoot.hidden = false;
            if (openByDefault && !skeleton.traceToggled) {
                setTraceOpen(skeleton, true);
            }
        }

        function renderTraceTimeline(skeleton) {
            if (!skeleton || !skeleton.timelineEl) return;
            skeleton.timelineEl.innerHTML = skeleton.steps.map(step => {
                const status = step.status || "done";
                const detailHtml = step.detail
                    ? '<span class="step-detail ' + escapeHtml(status) + '">' + escapeHtml(step.detail) + '</span>'
                    : "";
                const argsHtml = step.argsText
                    ? '<details class="tool-call-args"><summary>工具入参</summary><pre class="tool-call-args-code">' + escapeHtml(step.argsText) + '</pre></details>'
                    : "";
                return '<li class="trace-step">' +
                    '<span class="step-dot ' + escapeHtml(status) + '" aria-hidden="true"></span>' +
                    '<div class="trace-step-main"><span class="step-label">' + escapeHtml(step.label) + '</span>' + detailHtml + '</div>' +
                    argsHtml +
                '</li>';
            }).join("");
        }

        function computeTraceLabel(skeleton, { streaming = false, stopped = false, failed = false, hasAnswer = false } = {}) {
            if (streaming) {
                if (hasAnswer) return "正在生成回答…";
                for (let i = skeleton.steps.length - 1; i >= 0; i--) {
                    if (skeleton.steps[i].status === "active") return skeleton.steps[i].label + "…";
                }
                if (skeleton.reasoningText) return "正在思考…";
                const last = skeleton.steps[skeleton.steps.length - 1];
                return last ? last.label : "处理中…";
            }
            if (stopped) return "已停止处理";
            if (failed) return "处理未完成";
            for (let i = skeleton.steps.length - 1; i >= 0; i--) {
                if (skeleton.steps[i].detail) {
                    return skeleton.steps[i].label + " · " + skeleton.steps[i].detail;
                }
            }
            if (skeleton.reasoningText && !skeleton.steps.length) return "已完成思考";
            return "已完成处理" + (skeleton.steps.length ? "（" + skeleton.steps.length + " 步）" : "");
        }

        function finishProgress(skeleton, { stopped = false, failed = false, keepOpen = false } = {}) {
            if (skeleton.connectingEl) skeleton.connectingEl.hidden = true;

            for (let i = 0; i < skeleton.steps.length; i++) {
                if (skeleton.steps[i].status === "active") {
                    skeleton.steps[i].status = "interrupted";
                    skeleton.steps[i].detail = stopped ? "已中断" : "未完成";
                }
            }
            renderTraceTimeline(skeleton);

            const hasTraceContent = skeleton.steps.length > 0 || Boolean(skeleton.reasoningText);
            if (skeleton.traceRoot) {
                if (hasTraceContent) {
                    skeleton.traceRoot.hidden = false;
                    const hasErr = stopped || failed || skeleton.steps.some(s => s.status === "error" || s.status === "interrupted");
                    if (skeleton.traceIndicator) {
                        skeleton.traceIndicator.innerHTML = hasErr ? TRACE_ICON_WARN : TRACE_ICON_OK;
                    }
                    const summary = computeTraceLabel(skeleton, { stopped, failed });
                    if (skeleton.traceSummary) skeleton.traceSummary.textContent = summary;
                    if (!skeleton.traceToggled) {
                        setTraceOpen(skeleton, Boolean(keepOpen || failed));
                    }
                } else {
                    skeleton.traceRoot.hidden = true;
                }
            }

            if (agentToolPanel) {
                agentToolPanel.classList.remove("running");
                agentToolPanel.textContent = stopped ? "已停止生成" : failed ? "上次请求未完成" : "Homebrew 助手 · 流式对话";
            }
            skeleton.row.setAttribute("aria-busy", "false");
        }

        function renderGlobalToolPanel() {
            if (!agentToolPanel) return;
            agentToolPanel.textContent = "Homebrew 助手 · 流式对话";
            agentToolPanel.classList.remove("running");
        }

        function resetGlobalToolPanel() {
            if (!agentToolPanel) return;
            agentToolPanel.classList.remove("running");
        }

        function setStatus(text) {
            if (!agentToolPanel) return;
            agentToolPanel.textContent = text || (isGenerating ? "正在回复…" : "Homebrew 助手 · 流式对话");
            agentToolPanel.classList.toggle("running", isGenerating);
        }

        function resetThinking() {
            thinkingText = "";
            toolStepCounter = 0;
        }

        function formatToolArguments(rawArgs) {
            if (rawArgs === null || rawArgs === undefined || rawArgs === "") return "{}";
            if (typeof rawArgs === "object") return JSON.stringify(rawArgs, null, 2);
            const text = String(rawArgs);
            try { return JSON.stringify(JSON.parse(text), null, 2); } catch (_) { return text; }
        }

        function handleThinkingEvent(skeleton, content) {
            if (!skeleton) return;
            const summary = String(content || "").trim();
            if (!summary || summary === thinkingText) return;
            thinkingText = summary;
            ensureTraceVisible(skeleton, true);
            skeleton.steps.push({ label: summary, status: "done" });
            renderTraceTimeline(skeleton);
            if (skeleton.traceSummary) skeleton.traceSummary.textContent = summary.length < 48 ? summary : "处理中…";
            scrollToLatest();
        }

        function handleReasoningEvent(skeleton, event) {
            if (!skeleton || typeof event.content !== "string" || !event.content.length) return;
            const content = skeleton.reasoningContent;
            const position = content.scrollTop;
            const follow = content.scrollHeight - position - content.clientHeight < 32;
            if (event.response_id && skeleton.reasoningResponseId && event.response_id !== skeleton.reasoningResponseId) {
                skeleton.reasoningText += "\n\n";
            }
            if (event.response_id) skeleton.reasoningResponseId = event.response_id;
            skeleton.reasoningText += event.content;
            content.textContent = skeleton.reasoningText;
            skeleton.reasoningSection.hidden = false;
            if (skeleton.tracePanel) skeleton.tracePanel.classList.add("has-reasoning");
            ensureTraceVisible(skeleton, true);
            if (skeleton.traceSummary) skeleton.traceSummary.textContent = "正在思考…";
            setStatus("正在思考…");
            content.scrollTop = follow ? content.scrollHeight : position;
            scrollToLatest();
        }

        function handleToolCallEvent(skeleton, toolName, toolArgs) {
            if (!skeleton) return null;
            toolStepCounter += 1;
            const formattedArgs = formatToolArguments(toolArgs);
            const showArgs = formattedArgs !== "{}";
            const label = toolLabel(toolName);
            const step = {
                id: "tool-" + toolName.replace(/:/g, "-") + "-" + Date.now() + "-" + toolStepCounter,
                name: toolName,
                label,
                status: "active",
                detail: "执行中…",
                argsText: showArgs ? formattedArgs : ""
            };
            skeleton.steps.push(step);
            activeToolCards.set(step.id, step);
            ensureTraceVisible(skeleton, true);
            renderTraceTimeline(skeleton);
            if (skeleton.traceSummary) skeleton.traceSummary.textContent = label + "…";
            setStatus("正在执行：" + label);
            scrollToLatest();
            return step.id;
        }

        function handleToolResultEvent(skeleton, toolName, resultText, partial) {
            if (!skeleton) return;
            let matched = null;
            for (let i = skeleton.steps.length - 1; i >= 0; i--) {
                if (skeleton.steps[i].name === toolName && skeleton.steps[i].status === "active") {
                    matched = skeleton.steps[i];
                    break;
                }
            }
            const status = partial ? "active" : "ok";
            if (matched) {
                matched.status = status;
                matched.detail = resultText || (partial ? "执行中…" : "已完成");
            } else {
                skeleton.steps.push({
                    name: toolName,
                    label: toolLabel(toolName),
                    status,
                    detail: resultText || (partial ? "执行中…" : "已完成")
                });
            }
            ensureTraceVisible(skeleton, true);
            renderTraceTimeline(skeleton);
            if (skeleton.traceSummary) {
                skeleton.traceSummary.textContent = partial
                    ? toolLabel(toolName) + "…"
                    : computeTraceLabel(skeleton, { streaming: true, hasAnswer: false });
            }
            scrollToLatest();
        }

${getRichCardsClientSource()}

        renderGlobalToolPanel();

        async function sendMessage(overrideText, retryImages) {
            if (isGenerating || isStopping) return;
            const imagesToSend = retryImages || pendingImages.slice();
            const rawText = (overrideText || chatInput.value).trim();
            if (packageQueryMode && !overrideText && !rawText) {
                chatFeedback.textContent = "请先输入软件包或应用名称。";
                return;
            }
            const guided = !overrideText && rawText && typeof prepareGuidedSubmission === "function"
                ? prepareGuidedSubmission(rawText)
                : null;
            const text = guided
                ? guided.payload
                : packageQueryMode && !overrideText
                    ? "查询软件包 " + rawText
                    : rawText || (imagesToSend.length ? "请根据我粘贴的截图判断 Homebrew/BrewUI 问题" : "");
            if (!text) return;
            const displayText = guided ? rawText : text;
            const displayTag = guided ? guided.displayTag : "";

            isGenerating = true;
            const request = {
                controller: new AbortController(),
                conversationId: convId,
                presenter: null,
                stopped: false,
                timedOut: false
            };
            activeRequest = request;
            updateSendState();
            document.querySelectorAll(".flag-btn,.retry-btn,[data-run-mirror]").forEach(btn => { btn.disabled = true; });
            const empty = document.getElementById("chat-empty");
            if (empty) empty.hidden = true;
            chatFeedback.textContent = guided && guided.feedback ? guided.feedback : "";

            if (!overrideText) {
                chatInput.value = "";
                setPackageQueryMode(false);
                if (guided && typeof setGuideMode === "function") {
                    setGuideMode(guided.nextMode, guided.nextSource);
                }
                resizeChatInput();
            }
            if (!retryImages) pendingImages = [];
            renderAttachments();

            // Append user bubble
            const userMsgDiv = document.createElement("div");
            userMsgDiv.className = "message user";
            const modeTagHtml = displayTag
                ? '<span class="user-mode-tag">' + escapeHtml(displayTag) + '</span>'
                : "";
            const attachmentHtml = imagesToSend.length
                ? '<div class="message-attachments">' + imagesToSend.map(() => "<span>粘贴的截图</span>").join("") + '</div>'
                : "";
            userMsgDiv.innerHTML = '<div class="user-bubble">' + modeTagHtml + escapeHtml(displayText) + attachmentHtml + '</div>';
            messagesContainer.appendChild(userMsgDiv);
            scrollToLatest(true);

            // Create assistant response skeleton
            const skeleton = createAgentSkeleton();
            const presenter = createAnswerPresenter(skeleton.textContent, parseMarkdown, () => scrollToLatest());
            request.presenter = presenter;
            scrollToLatest();

            activeAssistantMessage = skeleton.row;
            activeTextContent = skeleton.textContent;
            activeUsageElement = skeleton.usageEl;
            activeToolCards.clear();
            resetThinking();
            resetGlobalToolPanel();
            diagnosticState = { analysis: null, fix: "" };

            let responseText = "";
            let streamFinished = false;
            let hasFinalToolResult = false;
            let hasAnalysisResult = false;
            let hasStreamError = false;
            let streamErrorMessage = "";
            let suggestedActions = [];
            let lastEventTime = Date.now();
            let requestTimeout = null;

            setStatus("正在回复…");
            requestTimeout = setInterval(function() {
                const idleMs = Date.now() - lastEventTime;
                if (idleMs > 12000) setStatus("仍在等待响应…");
                if (idleMs > 45000) {
                    request.timedOut = true;
                    request.controller.abort();
                }
            }, 1000);

            try {
                const images = await Promise.all(imagesToSend.map(readImageAsBase64));
                if (typeof request.controller.signal.throwIfAborted === "function") {
                    request.controller.signal.throwIfAborted();
                }
                const response = await fetch("/chat", {
                    method: "POST",
                    headers: {
                        "Accept": "text/event-stream",
                        "Content-Type": "application/json",
                        "makers-conversation-id": convId
                    },
                    body: JSON.stringify({ message: text, images: images }),
                    signal: request.controller.signal
                });

                const streamResult = await readAgentStream(
                    response,
                    request.controller.signal,
                    function(event) {
                        if (event.type === "ping") return;

                        if (event.type === "reasoning") {
                            handleReasoningEvent(skeleton, event);
                            return;
                        }

                        if (event.type === "thinking" || event.type === "thinking_summary") {
                            if (event.content === null || event.content === undefined) return;
                            const rawThinkingContent = String(event.content).trim();
                            if (!rawThinkingContent || /意图识别|intent_classify/.test(rawThinkingContent)) return;
                            setStatus(rawThinkingContent.length < 48 ? rawThinkingContent : "处理中…");
                            handleThinkingEvent(skeleton, rawThinkingContent);
                            currentToolName = "";
                            return;
                        }

                        if (event.type === "tool_call") {
                            if (event.name === "intent_classify") {
                                currentToolName = event.name;
                                return;
                            }
                            currentToolName = event.name;
                            handleToolCallEvent(skeleton, event.name, event.arguments);
                            return;
                        }

                        if (event.type === "tool_result") {
                            const resultName = event.name || currentToolName || "tool";
                            if (resultName === "intent_classify") {
                                currentToolName = "";
                                return;
                            }
                            if (!event.partial) hasFinalToolResult = true;
                            if (!event.partial && resultName === "analyze") hasAnalysisResult = true;
                            const summaryText = formatToolSummary(resultName, event.content);
                            handleToolResultEvent(skeleton, resultName, summaryText, !!event.partial);
                            if (resultName === "diagnose" || resultName === "mirror_probe_deep" || resultName === "analyze" || resultName === "fix") {
                                renderRichToolContent(skeleton, resultName, event.content, event.partial);
                            }
                            if (!event.partial) {
                                setStatus("正在整理回复…");
                                currentToolName = "";
                            }
                            return;
                        }

                        if (event.type === "ai_response") {
                            if (hasStreamError) return;
                            if (skeleton.connectingEl) skeleton.connectingEl.hidden = true;
                            const delta = typeof event.content === "string" ? event.content : "";
                            if (delta) {
                                const wasEmpty = !responseText;
                                const now = nowMs();
                                if (skeleton.metrics.firstTokenAt === null) skeleton.metrics.firstTokenAt = now;
                                skeleton.metrics.lastTokenAt = now;
                                skeleton.metrics.chunks += 1;
                                responseText += delta;
                                if (wasEmpty) {
                                    if (!skeleton.traceToggled) setTraceOpen(skeleton, false);
                                    if (skeleton.traceRoot && !skeleton.traceRoot.hidden && skeleton.traceSummary) {
                                        skeleton.traceSummary.textContent = computeTraceLabel(skeleton, { streaming: true, hasAnswer: true });
                                    }
                                    setStatus("正在回复…");
                                }
                                presenter.append(delta);
                            }
                            return;
                        }

                        if (event.type === "suggest_actions") {
                            if (!hasStreamError) suggestedActions = normalizeSuggestedActions(event.actions);
                            return;
                        }

                        if (event.type === "usage") {
                            const input = asNumber(event.input_tokens || event.prompt_tokens || event.inputTokens);
                            const output = asNumber(event.output_tokens || event.completion_tokens || event.outputTokens);
                            const total = asNumber(event.total_tokens || event.totalTokens || (input + output));
                            const reasoning = asNumber(event.reasoning_tokens || event.reasoningTokens);
                            const cached = asNumber(event.cached_tokens || event.cachedTokens);
                            if (total > 0 || input > 0 || output > 0) {
                                skeleton.metrics.inputTokens = input;
                                skeleton.metrics.outputTokens = output;
                                skeleton.metrics.totalTokens = total || (input + output);
                                skeleton.metrics.reasoningTokens = reasoning;
                                skeleton.metrics.cachedTokens = cached;
                            }
                            return;
                        }

                        if (event.type === "error_message") {
                            hasStreamError = true;
                            streamErrorMessage = String(event.content || "服务异常");
                            presenter.cancel();
                            if (skeleton.connectingEl) skeleton.connectingEl.hidden = true;
                            skeleton.steps.push({
                                label: "请求失败",
                                status: "error",
                                detail: streamErrorMessage
                            });
                            ensureTraceVisible(skeleton, true);
                            renderTraceTimeline(skeleton);
                            setStatus(null);
                        }
                    },
                    function() {
                        lastEventTime = Date.now();
                    }
                );

                streamFinished = Boolean(streamResult && streamResult.finished);
            } catch (err) {
                if (requestTimeout) { clearInterval(requestTimeout); requestTimeout = null; }
                setStatus(null);
                if (!request.stopped) {
                    presenter.cancel();
                    hasStreamError = true;
                    streamErrorMessage = request.timedOut
                        ? "请求超时，请重试。"
                        : (err && err.message ? err.message : "连接失败，请重试。");
                }
            } finally {
                if (requestTimeout) { clearInterval(requestTimeout); requestTimeout = null; }
                skeleton.finishedAt = Date.now();
                skeleton.metrics.finishedAt = nowMs();
                if (skeleton.connectingEl) skeleton.connectingEl.hidden = true;

                if (hasStreamError) {
                    presenter.cancel();
                } else if (request.stopped) {
                    presenter.flush();
                    presenter.cancel();
                } else {
                    await presenter.finish();
                }

                const hasText = Boolean(responseText.trim());
                if (request.stopped) {
                    if (skeleton.statusNotice) {
                        skeleton.statusNotice.textContent = "已停止生成";
                        skeleton.statusNotice.hidden = false;
                    }
                    chatFeedback.textContent = "已停止生成，已收到的内容已保留。";
                } else if (hasStreamError) {
                    const msg = hasText
                        ? "已保留收到的部分回答。本次请求未能完成：" + streamErrorMessage
                        : "本次请求未能完成：" + streamErrorMessage;
                    renderInlineError(skeleton, msg, text, imagesToSend);
                } else if (!hasText) {
                    if (hasFinalToolResult) {
                        skeleton.textContent.textContent = "已完成处理，详情请查看上方结果卡片。";
                        skeleton.textContent.hidden = false;
                    } else {
                        hasStreamError = true;
                        renderInlineError(skeleton, "服务已结束，但未返回回复，请重试。", text, imagesToSend);
                    }
                }

                const completedStats = (!hasStreamError || hasText)
                    ? renderMessageMetrics(skeleton, hasText)
                    : null;
                if (completedStats) {
                    sessionTurnStats.push(completedStats);
                    renderSessionMetricsBar(sessionTurnStats);
                }

                isGenerating = false;
                activeRequest = null;
                chatInput.disabled = false;
                finishProgress(skeleton, {
                    stopped: request.stopped,
                    failed: hasStreamError && !request.stopped,
                    keepOpen: hasStreamError && !request.stopped
                });

                if (streamFinished && !request.stopped && !hasStreamError && (hasText || hasFinalToolResult)) {
                    renderSuggestedActions(skeleton, suggestedActions);
                }
                if (streamFinished && !request.stopped && !hasStreamError && hasAnalysisResult && hasText) {
                    revealDiagnosticAnswer(skeleton);
                }
                updateSendState();
                document.querySelectorAll(".flag-btn,.retry-btn,[data-run-mirror]").forEach(btn => { btn.disabled = false; });
                scrollToLatest();
            }
        }

        function loadHtml2Canvas() {
            return new Promise((resolve, reject) => {
                if (window.html2canvas) { resolve(window.html2canvas); return; }
                const script = document.createElement("script");
                script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
                script.onload = () => resolve(window.html2canvas);
                script.onerror = () => reject(new Error("Failed to load html2canvas"));
                document.head.appendChild(script);
            });
        }

        window.shareConversation = async function() {
            const btn = document.querySelector(".chat-share-btn");
            let shareWrapper;
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<span class="spin-loader"></span>';
            }
            try {
                const isLight = document.documentElement.getAttribute("data-theme") === "light";
                const html2canvas = await loadHtml2Canvas();
                shareWrapper = document.createElement("div");
                shareWrapper.className = isLight ? "share-export-light" : "share-export-dark";
                shareWrapper.style.position = "absolute";
                shareWrapper.style.left = "-9999px";
                shareWrapper.style.width = "740px";
                shareWrapper.style.background = isLight ? "#fbf8f3" : "#161412";
                shareWrapper.style.padding = "36px";
                shareWrapper.style.boxSizing = "border-box";

                const exportStyle = document.createElement("style");
                exportStyle.textContent = isLight
                    ? ".share-export-light,.share-export-light *{opacity:1!important;text-shadow:none!important}.share-export-light .user-bubble{background:#fff1e6!important;border-color:#f0cbb8!important;color:#27231e!important}.share-export-light .agent-text-content,.share-export-light .tool-rich-card,.share-export-light .trace-panel{color:#27231e!important}.share-export-light .tool-rich-card{background:#ffffff!important;border-color:#e4dbd0!important}.share-export-light .code-snippet,.share-export-light .tool-command-box{background:#f5f0e8!important;border-color:#e4dbd0!important}.share-export-light .message-metrics{color:#6c6359!important;border-top-color:#e4dbd0!important}"
                    : ".share-export-dark,.share-export-dark *{opacity:1!important;text-shadow:none!important}.share-export-dark .user-bubble{background:#33241a!important;border-color:#5a3c2c!important;color:#f4efe8!important}.share-export-dark .agent-text-content,.share-export-dark .tool-rich-card,.share-export-dark .trace-panel{color:#f4efe8!important}.share-export-dark .tool-rich-card{background:#1e1b18!important;border-color:#3a332c!important}.share-export-dark .code-snippet,.share-export-dark .tool-command-box{background:#141210!important;border-color:#3a332c!important}";
                shareWrapper.appendChild(exportStyle);

                const terminalCard = document.createElement("div");
                terminalCard.style.background = isLight ? "#ffffff" : "#1e1b18";
                terminalCard.style.border = isLight ? "1px solid #e4dbd0" : "1px solid #3a332c";
                terminalCard.style.borderRadius = "14px";
                terminalCard.style.boxShadow = isLight ? "0 24px 60px rgba(39,35,30,0.08)" : "0 24px 60px rgba(0,0,0,0.55)";
                terminalCard.style.overflow = "hidden";
                terminalCard.style.display = "flex";
                terminalCard.style.flexDirection = "column";

                const header = document.createElement("div");
                header.style.background = isLight ? "#f3ede4" : "#28231f";
                header.style.borderBottom = isLight ? "1px solid #e4dbd0" : "1px solid #3a332c";
                header.style.padding = "14px 24px";
                header.style.display = "flex";
                header.style.alignItems = "center";
                const headerTextColor = isLight ? "#27231e" : "#f4efe8";
                header.innerHTML = '<div style="display:flex;gap:6px"><span style="width:10px;height:10px;background:#e1695f;border-radius:50%"></span><span style="width:10px;height:10px;background:#deb54f;border-radius:50%"></span><span style="width:10px;height:10px;background:#5eb07b;border-radius:50%"></span></div><div style="margin:0 auto;color:' + headerTextColor + ';font-size:0.85rem;font-family:var(--font-mono);font-weight:700">brew-ai @ homebrew-cn</div>';
                terminalCard.appendChild(header);

                const messagesClone = messagesContainer.cloneNode(true);
                messagesClone.removeAttribute("id");
                messagesClone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
                messagesClone.querySelectorAll(".chat-empty,.guide-message-row,.answer-followups,.retry-btn,.code-copy-btn,.tool-copy-btn,.connecting-indicator").forEach(el => el.remove());
                messagesClone.querySelectorAll(".chat-trace:not(.is-open)").forEach(el => el.remove());
                messagesClone.querySelectorAll("pre,pre code,.reasoning-content,.tool-call-output,.tool-raw-output").forEach(el => {
                    el.style.maxHeight = "none";
                    el.style.whiteSpace = "pre-wrap";
                    el.style.overflowWrap = "anywhere";
                    el.style.overflow = "visible";
                });
                messagesClone.style.height = "auto";
                messagesClone.style.maxHeight = "none";
                messagesClone.style.overflow = "visible";
                messagesClone.style.border = "none";
                messagesClone.style.borderRadius = "0";
                messagesClone.style.background = "transparent";
                messagesClone.style.padding = "28px";
                terminalCard.appendChild(messagesClone);

                const footer = document.createElement("div");
                footer.style.background = isLight ? "#f3ede4" : "#28231f";
                footer.style.borderTop = isLight ? "1px solid #e4dbd0" : "1px solid #3a332c";
                footer.style.padding = "18px 28px";
                footer.style.display = "flex";
                footer.style.justifyContent = "space-between";
                footer.style.alignItems = "center";
                const titleColor = isLight ? "#27231e" : "#f4efe8";
                const subColor = isLight ? "#6c6359" : "#aba094";
                footer.innerHTML = '<div style="display:flex;align-items:center;gap:12px"><img src="/favicon.svg" alt="" style="width:28px;height:28px;border-radius:50%;background:#242424;display:block;flex-shrink:0"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-weight:700;font-size:0.85rem;color:' + titleColor + '">Homebrew CN 智能助手</span><span style="font-size:0.72rem;color:' + subColor + '">极速安装 · 镜像检测 · 环境诊断</span></div></div><div style="font-family:var(--font-mono);font-weight:700;font-size:0.85rem;color:var(--accent)">brew-cn.mintimate.cn</div>';
                terminalCard.appendChild(footer);

                shareWrapper.appendChild(terminalCard);
                document.body.appendChild(shareWrapper);

                const canvas = await html2canvas(shareWrapper, {
                    backgroundColor: isLight ? "#fbf8f3" : "#161412",
                    scale: 2,
                    useCORS: true,
                    logging: false
                });
                const link = document.createElement("a");
                link.download = "brew-ai-share-" + Date.now() + ".png";
                link.href = canvas.toDataURL("image/png");
                link.click();
            } catch (e) {
                console.error("生成分享图片失败:", e);
                chatFeedback.textContent = "生成分享图片失败，请重试。";
            } finally {
                if (shareWrapper) shareWrapper.remove();
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = UI_ICONS.Download;
                }
            }
        };
    })();
  `;
}
