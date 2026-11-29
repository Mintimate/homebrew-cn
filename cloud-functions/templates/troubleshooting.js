export function getTroubleshootingGuide() {
  return '';
}

// Included inside the chat controller, sharing its request/busy/composer state.
export function getTroubleshootingClientLines() {
  return `
        const DEFAULT_CHAT_PLACEHOLDER = "问问 Homebrew 安装、镜像配置，或直接粘贴终端报错日志…";
        const guideModeEl = document.getElementById("guide-composer-mode");
        const guideModeLabel = document.getElementById("guide-mode-label");
        const guideModeCancel = document.getElementById("guide-mode-cancel");
        let guideMode = null; // null | "doctor" | "config"
        let guideSource = "terminal"; // 默认终端优先，用户可随时切换为桌面版
        let sentConfigSides = new Set();

        function getActivePlaceholder() {
            if (packageQueryMode) return "输入软件包或应用名，如 git、vscode…";
            if (guideMode === "doctor") {
                return guideSource === "terminal"
                    ? "粘贴终端运行 brew doctor 的警告内容，Enter 发送…"
                    : "粘贴 BrewUI 桌面版复制的 brew doctor 输出，Enter 发送…";
            }
            if (guideMode === "config") {
                return guideSource === "terminal"
                    ? "粘贴终端运行 brew config 的输出，Enter 发送…"
                    : "粘贴 BrewUI 桌面版「配置」报告，Enter 发送…";
            }
            return DEFAULT_CHAT_PLACEHOLDER;
        }

        function syncGuideSourceUI() {
            document.querySelectorAll("[data-guide-source]").forEach(btn => {
                const active = btn.dataset.guideSource === guideSource;
                btn.setAttribute("aria-pressed", String(active));
                btn.classList.toggle("active", active);
            });
            document.querySelectorAll("[data-help-source]").forEach(btn => {
                const active = btn.dataset.helpSource === guideSource;
                btn.setAttribute("aria-pressed", String(active));
                btn.classList.toggle("active", active);
            });
            document.querySelectorAll("[data-guide-pane]").forEach(pane => {
                pane.hidden = pane.dataset.guidePane !== guideSource;
            });
            document.querySelectorAll("[data-config-step]").forEach(stepEl => {
                const side = stepEl.dataset.configStep;
                const isActive = guideMode === "config" && side === guideSource;
                const isSent = sentConfigSides.has(side);
                stepEl.classList.toggle("is-active", isActive);
                stepEl.classList.toggle("is-sent", isSent);
                stepEl.setAttribute("aria-pressed", String(isActive));
                const pick = stepEl.querySelector("[data-pick-config]");
                if (pick) {
                    pick.textContent = isActive ? "✓ 当前粘贴目标" : (isSent ? "✓ 已发送（可重发）" : "点此切换");
                }
            });
            chatInput.placeholder = getActivePlaceholder();
        }

        function setGuideMode(mode, source) {
            if (mode && packageQueryMode) setPackageQueryMode(false);
            guideMode = mode || null;
            if (source === "desktop" || source === "terminal") guideSource = source;
            if (guideModeEl) guideModeEl.hidden = !guideMode;
            if (guideModeLabel) guideModeLabel.textContent = guideMode === "config" ? "配置对照" : "自检警告";
            syncGuideSourceUI();
            updateSendState();
        }

        function resetGuideTracking() {
            sentConfigSides = new Set();
        }

        if (guideModeCancel) {
            guideModeCancel.addEventListener("click", () => {
                setGuideMode(null);
                chatInput.focus();
            });
        }
        document.querySelectorAll("[data-guide-source]").forEach(btn => {
            btn.addEventListener("click", () => {
                guideSource = btn.dataset.guideSource;
                syncGuideSourceUI();
                chatInput.focus();
            });
        });

        async function copyGuideCommand(command, button) {
            try {
                await navigator.clipboard.writeText(command);
                chatFeedback.textContent = "已复制「" + command + "」，在终端粘贴回车运行后，把输出粘贴到下方即可。";
                if (button) {
                    const prev = button.textContent;
                    button.textContent = "已复制";
                    button.classList.add("copied");
                    setTimeout(() => {
                        button.textContent = prev;
                        button.classList.remove("copied");
                    }, 1800);
                }
            } catch (_) {
                chatFeedback.textContent = "复制失败，请手动选中命令「" + command + "」复制。";
            }
        }

        function makeInlineCommandRow(command, copyId) {
            const box = document.createElement("div");
            box.className = "inline-cmd-row";
            const code = document.createElement("code");
            code.textContent = command;
            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "inline-cmd-copy";
            copyBtn.dataset.helpCopy = copyId;
            copyBtn.textContent = "复制命令";
            copyBtn.addEventListener("click", (event) => {
                if (event && typeof event.stopPropagation === "function") event.stopPropagation();
                if (copyId === "config") setGuideMode("config", "terminal");
                return copyGuideCommand(command, copyBtn);
            });
            box.appendChild(code);
            box.appendChild(copyBtn);
            return box;
        }

        function makeGuideQuickButton(label, promptText) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "answer-followup";
            btn.textContent = label;
            btn.addEventListener("click", () => {
                if (isGenerating || isStopping) return;
                setGuideMode(null);
                sendMessage(promptText, []);
            });
            return btn;
        }

        function makeSelectableConfigStep({ side, num, title, desc, withCommand }) {
            const step = document.createElement("div");
            step.className = "inline-config-step";
            step.dataset.configStep = side;
            step.setAttribute("role", "button");
            step.setAttribute("tabindex", "0");
            step.setAttribute("aria-pressed", String(guideSource === side));

            const selectSide = () => {
                setGuideMode("config", side);
                chatInput.focus();
            };
            step.addEventListener("click", selectSide);
            step.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectSide();
                }
            });

            const top = document.createElement("div");
            top.className = "inline-config-step-top";
            const titleEl = document.createElement("span");
            titleEl.className = "inline-config-step-title";
            titleEl.innerHTML = '<span class="step-radio" aria-hidden="true"></span><strong>' + num + ". " + title + "</strong>";
            const pick = document.createElement("span");
            pick.className = "inline-step-pick";
            pick.dataset.pickConfig = side;
            pick.textContent = guideSource === side ? "✓ 当前粘贴目标" : "点此切换";
            top.appendChild(titleEl);
            top.appendChild(pick);

            const descEl = document.createElement("p");
            descEl.textContent = desc;

            step.appendChild(top);
            step.appendChild(descEl);
            if (withCommand) {
                step.appendChild(makeInlineCommandRow("brew config", "config"));
            }
            return step;
        }

        function createInlineGuideRow(task) {
            const row = document.createElement("article");
            row.className = "agent-message-row guide-message-row";
            row.dataset.guideTask = task;

            const header = document.createElement("div");
            header.className = "assistant-header";
            const avatar = document.createElement("span");
            avatar.className = "agent-avatar";
            avatar.setAttribute("aria-hidden", "true");
            avatar.innerHTML = UI_ICONS.Assistant;
            const author = document.createElement("span");
            author.className = "message-author";
            author.textContent = "Homebrew 助手";
            header.appendChild(avatar);
            header.appendChild(author);

            const bubble = document.createElement("div");
            bubble.className = "agent-bubble";

            const intro = document.createElement("p");
            intro.className = "guide-intro";
            intro.textContent = task === "doctor"
                ? "出现警告不等于 Homebrew 不能安装软件。把提示直接粘贴到下方输入框发给我，我会先说明影响范围、能否继续安装以及现在是否需要处理；没有报告时不会盲目下结论。"
                : "桌面版（BrewUI）不读取 .zshrc，常与终端使用不同的镜像源。把「终端」和「桌面版」两份配置分别发给我，我会自动对照差异：";
            bubble.appendChild(intro);

            const card = document.createElement("div");
            card.className = "inline-guide-card";

            if (task === "doctor") {
                const head = document.createElement("div");
                head.className = "inline-guide-head";
                const title = document.createElement("span");
                title.className = "inline-guide-title";
                title.textContent = "选择报错来源（点击可切换）";
                const switcher = document.createElement("div");
                switcher.className = "inline-source-tabs";
                switcher.setAttribute("role", "group");
                switcher.setAttribute("aria-label", "选择自检报告来源");

                [
                    { id: "terminal", label: "终端 / iTerm" },
                    { id: "desktop", label: "Homebrew 桌面版" }
                ].forEach(item => {
                    const tab = document.createElement("button");
                    tab.type = "button";
                    tab.className = "inline-source-tab";
                    tab.dataset.helpSource = item.id;
                    tab.setAttribute("aria-pressed", String(guideSource === item.id));
                    tab.textContent = item.label;
                    tab.addEventListener("click", () => {
                        guideSource = item.id;
                        syncGuideSourceUI();
                        chatInput.focus();
                    });
                    switcher.appendChild(tab);
                });
                head.appendChild(title);
                head.appendChild(switcher);
                card.appendChild(head);

                const terminalPane = document.createElement("div");
                terminalPane.className = "inline-guide-pane";
                terminalPane.dataset.guidePane = "terminal";
                terminalPane.hidden = guideSource !== "terminal";
                const terminalText = document.createElement("p");
                terminalText.textContent = "1. 在终端运行下方命令并复制输出；2. 直接粘贴到下方输入框，按 Enter 发送：";
                terminalPane.appendChild(terminalText);
                terminalPane.appendChild(makeInlineCommandRow("brew doctor", "doctor"));

                const desktopPane = document.createElement("div");
                desktopPane.className = "inline-guide-pane";
                desktopPane.dataset.guidePane = "desktop";
                desktopPane.hidden = guideSource !== "desktop";
                const desktopText = document.createElement("p");
                desktopText.textContent = "1. 打开 Homebrew 桌面版 → 左侧「诊断」→「复制 brew doctor 输出」；2. 粘贴到下方输入框，按 Enter 发送。";
                desktopPane.appendChild(desktopText);

                card.appendChild(terminalPane);
                card.appendChild(desktopPane);
            } else {
                const hintBar = document.createElement("div");
                hintBar.className = "inline-guide-head";
                const hintTitle = document.createElement("span");
                hintTitle.className = "inline-guide-title";
                hintTitle.textContent = "点击下方卡片可切换当前要粘贴的配置（默认先发终端，发完自动切到另一份）";
                hintBar.appendChild(hintTitle);
                card.appendChild(hintBar);

                const steps = document.createElement("div");
                steps.className = "inline-config-steps";
                steps.appendChild(makeSelectableConfigStep({
                    side: "terminal",
                    num: 1,
                    title: "终端配置",
                    desc: "在终端运行下面命令并复制输出，直接粘贴到下方输入框按 Enter 发送：",
                    withCommand: true
                }));
                steps.appendChild(makeSelectableConfigStep({
                    side: "desktop",
                    num: 2,
                    title: "桌面版配置（BrewUI）",
                    desc: "打开 Homebrew 桌面版 → 左侧点「配置」→ 点「复制报告」，直接粘贴到下方输入框按 Enter 发送。",
                    withCommand: false
                }));
                card.appendChild(steps);
            }

            const privacy = document.createElement("p");
            privacy.className = "inline-guide-note";
            privacy.textContent = "仅基于你粘贴的文本分析，不会自动修改电脑；发送前请留意去除密码或个人令牌。";
            card.appendChild(privacy);
            bubble.appendChild(card);

            const followups = document.createElement("div");
            followups.className = "answer-followups";
            if (task === "doctor") {
                followups.appendChild(makeGuideQuickButton("找不到输出，一步一步教我", "我找不到 Homebrew 自检（brew doctor）的输出，请一步一步教我。"));
            } else {
                followups.appendChild(makeGuideQuickButton("不会开终端 / 找不到配置", "我想排查 BrewUI 桌面版下载慢，但找不到配置报告或不知道怎么打开终端，请一步一步教我。"));
                followups.appendChild(makeGuideQuickButton("先测一下国内镜像速度", "BrewUI 很慢，帮我在线检测镜像"));
            }
            bubble.appendChild(followups);

            row.appendChild(header);
            row.appendChild(bubble);
            return row;
        }

        function prepareGuidedSubmission(rawText) {
            if (!guideMode) return null;
            if (guideMode === "doctor") {
                const sourceName = guideSource === "desktop" ? "Homebrew 桌面版" : "终端";
                return {
                    payload: "请帮我解释 Homebrew 自检报告。请先直接说明：影响范围是什么，是否影响 Homebrew 安装软件，现在是否需要处理。再用新手能理解的话解释每条警告，并只给当前最需要做的一个下一步；证据不足时说明还缺什么。报告来自" + sourceName + "。\\n\\n" + rawText,
                    displayTag: "自检警告 · " + (guideSource === "desktop" ? "桌面版" : "终端"),
                    nextMode: null,
                    nextSource: guideSource,
                    feedback: ""
                };
            }
            if (guideMode === "config") {
                const hasDesktop = /\\[desktop\\]|^\\s*(?:桌面端|BrewUI)[:：]/im.test(rawText);
                const hasTerminal = /\\[terminal\\]|^\\s*(?:终端|Terminal)[:：]/im.test(rawText);
                if (hasDesktop && hasTerminal) {
                    sentConfigSides.add("terminal");
                    sentConfigSides.add("desktop");
                    return {
                        payload: "我想检查 Homebrew 桌面版的下载设置。请帮我对照这两份信息，用简单的话说明下载设置是否不同，并先给一个下一步。\\n\\n" + rawText,
                        displayTag: "配置对照 · 双端报告",
                        nextMode: null,
                        nextSource: "terminal",
                        feedback: ""
                    };
                }
                const currentSide = guideSource === "desktop" ? "desktop" : "terminal";
                const otherSide = currentSide === "terminal" ? "desktop" : "terminal";
                sentConfigSides.add(currentSide);
                const alreadyHaveOther = sentConfigSides.has(otherSide);
                const labeled = currentSide === "terminal"
                    ? (hasTerminal ? rawText : "[terminal]\\n" + rawText)
                    : (hasDesktop ? rawText : "[desktop]\\n" + rawText);
                const isFirstSide = !alreadyHaveOther;
                const payload = currentSide === "terminal"
                    ? (isFirstSide
                        ? "我想检查 Homebrew 桌面版的下载设置，先提供终端配置信息：\\n\\n" + labeled
                        : "补充终端配置信息，请帮我对照两端下载设置：\\n\\n" + labeled)
                    : (isFirstSide
                        ? "我想检查 Homebrew 桌面版的下载设置，先提供桌面版配置信息：\\n\\n" + labeled
                        : "补充桌面版配置信息，请帮我对照两端下载设置：\\n\\n" + labeled);
                const otherLabel = otherSide === "desktop" ? "桌面版（BrewUI）" : "终端（brew config）";
                return {
                    payload,
                    displayTag: currentSide === "terminal" ? "终端配置" : "桌面版配置",
                    nextMode: alreadyHaveOther ? null : "config",
                    nextSource: alreadyHaveOther ? "terminal" : otherSide,
                    feedback: alreadyHaveOther
                        ? ""
                        : ("已发送" + (currentSide === "terminal" ? "终端" : "桌面版") + "配置，已自动切到「" + otherLabel + "」，接着粘贴第二份即可对照。")
                };
            }
            return null;
        }

        window.openTroubleshootingGuide = function(task) {
            if (isGenerating || isStopping || !["doctor", "desktop"].includes(task)) return;
            switchTerminalTab("ai-chat");
            setPackageQueryMode(false);
            const empty = document.getElementById("chat-empty");
            if (empty) empty.hidden = true;
            chatFeedback.textContent = "";

            const hasConversation = Boolean(messagesContainer.querySelector(".message.user"));
            const existingGuides = Array.from(messagesContainer.querySelectorAll(".guide-message-row"));
            if (!hasConversation) {
                existingGuides.forEach(el => el.remove());
            } else {
                const lastChild = messagesContainer.children[messagesContainer.children.length - 1];
                if (lastChild && lastChild.classList && lastChild.classList.contains("guide-message-row") && lastChild.dataset.guideTask === task) {
                    setGuideMode(task === "desktop" ? "config" : "doctor", guideSource);
                    scrollToLatest(true, true);
                    chatInput.focus({ preventScroll: true });
                    return;
                }
            }

            if (task === "desktop") resetGuideTracking();
            guideSource = "terminal";
            const guideRow = createInlineGuideRow(task);
            messagesContainer.appendChild(guideRow);
            setGuideMode(task === "desktop" ? "config" : "doctor", "terminal");
            scrollToLatest(true, true);
            chatInput.focus({ preventScroll: true });
        };

        syncGuideSourceUI();
  `.split('\n');
}
