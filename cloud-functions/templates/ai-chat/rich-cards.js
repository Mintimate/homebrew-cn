export function getRichCardsClientSource() {
  return String.raw`
        function parseJsonPayload(value) {
            if (!value) return null;
            if (typeof value === "object") return value;
            let cleaned = String(value).trim();
            if (cleaned.startsWith("\x60\x60\x60")) {
                cleaned = cleaned.replace(/^\x60\x60\x60[a-zA-Z]*\n/, "").replace(/\n\x60\x60\x60$/, "").trim();
            }
            try { return JSON.parse(cleaned); } catch (_) { return null; }
        }

        function renderCollapsibleRawOutput(label, content) {
            const text = String(content || "");
            const lines = text ? text.split(/\r?\n/).length : 0;
            const meta = lines > 1 ? " · " + lines + " 行" : "";
            return '<details class="tool-raw-details"><summary>' + escapeHtml(label + meta) + '</summary><pre class="tool-raw-output">' + escapeHtml(text) + '</pre></details>';
        }

        function toolLabel(name) {
            if (name === "intent_classify") return "意图识别";
            if (name === "diagnose" || name === "mirror_probe_deep") return "在线镜像深度检测";
            if (name === "formula_check") return "软件包索引查询";
            if (name === "analyze") return "分析诊断信息";
            if (name === "fix") return "生成处理建议";
            return name || "调用工具";
        }

        function statusBadge(status, hasError) {
            if (status === "network_restricted") return '<span class="tool-badge warn">检测受限</span>';
            if (status === "unverified") return '<span class="tool-badge warn">同步未验证</span>';
            if (hasError || status === "failed") return '<span class="tool-badge bad">检测失败</span>';
            if (status === "lagging" || status === "different") return '<span class="tool-badge warn">与上游不同</span>';
            if (status === "upstream") return '<span class="tool-badge info">官方源</span>';
            return '<span class="tool-badge ok">同步正常</span>';
        }

        function formatToolSummary(toolName, rawContent) {
            if (!rawContent) return "";
            if (toolName === "intent_classify") {
                try {
                    const intent = typeof rawContent === "string" ? JSON.parse(rawContent) : rawContent;
                    const scope = intent.is_homebrew_related ? "Homebrew 相关" : "非 Homebrew 相关";
                    const routeLabels = {
                        model_identity: "身份说明",
                        restore_official: "恢复官方源",
                        mirror_probe_deep: "镜像深度检测",
                        formula_check: "软件包索引查询",
                        brew_missing: "brew PATH 排查",
                        analysis_fix: "终端日志分析",
                        general_homebrew: "常规 Homebrew 回答",
                        reject: "拒答"
                    };
                    return scope + "，下一步: " + (routeLabels[intent.route] || intent.route) + "。";
                } catch (_) { return String(rawContent).slice(0, 200); }
            }
            if (toolName === "diagnose" || toolName === "mirror_probe_deep") {
                try {
                    const data = typeof rawContent === "string" ? JSON.parse(rawContent) : rawContent;
                    const report = data.report || [];
                    const availableMirrors = report.filter(r => !r.error && r.commit_hash && (r.git_ok || (r.http_status >= 200 && r.http_status < 400)) && r.name !== "Official (官方源)");
                    const officialRestricted = report.some(r => r.sync_status === "network_restricted");
                    const best = availableMirrors.slice().sort((a, b) => (a.sync_status === "synced" ? 0 : 1) - (b.sync_status === "synced" ? 0 : 1) || a.latency_ms - b.latency_ms)[0];
                    const parts = ["检测到 " + report.length + " 个源"];
                    if (availableMirrors.length > 0) parts.push(availableMirrors.length + " 个镜像可用");
                    if (officialRestricted) parts.push("官方源访问受限");
                    if (best) parts.push("最佳: " + best.name + " (" + best.latency_ms + "ms)");
                    if (data.duration_ms) parts.push("耗时: " + (data.duration_ms / 1000).toFixed(1) + "s");
                    return parts.join("，") + "。";
                } catch (_) { return String(rawContent).slice(0, 200); }
            }
            if (toolName === "analyze") {
                try {
                    const d = typeof rawContent === "string" ? JSON.parse(rawContent) : rawContent;
                    const issues = d.issues || [];
                    if (d.doctor && d.doctor.assessment) return [d.doctor.assessment.installation_impact, d.doctor.assessment.action_required].filter(Boolean).join(" ");
                    if (d.doctor && d.doctor.ready) return "这份 Doctor 报告未记录警告，尚未验证网络或两端配置。";
                    if (d.configuration && !issues.length) return "已对照 " + (d.configuration.rows || []).length + " 项已提供的值；详情见对照表。";
                    if (!issues.length) return "提供的文本未匹配已知问题，尚未确认本机状态。";
                    return "发现 " + issues.length + " 个问题（" + issues.filter(i => i.severity === "error").length + " 个错误/" + issues.filter(i => i.severity === "warning").length + " 个警告）。";
                } catch (_) { return String(rawContent).slice(0, 200); }
            }
            if (toolName === "fix") {
                return "已生成修复命令。";
            }
            if (toolName === "formula_check") {
                try {
                    const f = typeof rawContent === "string" ? JSON.parse(rawContent) : rawContent;
                    if (f.partial || f.source === "pending") return "正在查询 Homebrew JSON 索引: " + (f.query || "") + "...";
                    const best = f.exact || (f.candidates || [])[0];
                    if (!best) return "未在 Homebrew JSON 索引中找到明确匹配。";
                    return "命中 " + best.type + ": " + best.token + "，命令: " + best.install_command;
                } catch (_) { return String(rawContent).slice(0, 200); }
            }
            const s = String(rawContent);
            return s.length > 200 ? s.slice(0, 200) + "..." : s;
        }

        function renderDiagnoseRichContent(container, data, partial) {
            const report = data && Array.isArray(data.report) ? data.report : [];
            if (!report.length) {
                container.innerHTML = '<div class="tool-empty">正在等待镜像响应…</div>';
                return;
            }
            function timingLabel(label, value) { return typeof value === "number" ? label + value + "ms" : ""; }
            const rows = report.map(r => {
                const latency = typeof r.latency_ms === "number" && r.latency_ms < 9999 ? r.latency_ms + " ms" : "-";
                const shortHash = r.commit_hash ? escapeHtml(String(r.commit_hash).slice(0, 10)) : "-";
                const method = r.method === "sandbox_deep" ? "沙箱深测" : r.method === "sandbox" ? "沙箱" : "边缘";
                const note = r.network_note || (r.sync_status === "network_restricted" ? "当前检测节点无法取得官方基准，不代表官方源故障" : "");
                const details = [
                    note,
                    r.error ? "检测详情: " + r.error : "",
                    r.commit_ref ? "分支 " + r.commit_ref.replace("refs/heads/", "") : "",
                    method,
                    timingLabel("DNS ", r.dns_ms),
                    timingLabel("TCP ", r.tcp_ms),
                    timingLabel("TLS ", r.tls_ms),
                    timingLabel("Git ", r.git_ms),
                    r.ip ? "IP " + r.ip : ""
                ].filter(Boolean).join(" · ");
                return '<div class="tool-row">' +
                    '<span class="tool-main" title="' + escapeHtml(details || r.name || "") + '"><strong>' + escapeHtml(r.name || "Unknown") + '</strong><span>' + escapeHtml(details) + '</span></span>' +
                    '<span class="tool-mono">' + latency + '</span>' +
                    statusBadge(r.sync_status, !!r.error && r.sync_status !== "network_restricted") +
                    '<span class="tool-mono tool-hide-sm">' + (r.http_status || 0) + '</span>' +
                    '<span class="tool-mono tool-hide-sm">' + shortHash + '</span>' +
                '</div>';
            }).join("");
            container.innerHTML =
                '<div class="tool-grid-head"><span>镜像源</span><span>延迟</span><span>状态</span><span class="tool-hide-sm">HTTP</span><span class="tool-hide-sm">Commit</span></div>' +
                rows +
                (partial ? "" : '<button type="button" class="tool-copy-btn" onclick="copyToolCardText(this)">复制报告</button>');
            container._sourceData = data;
        }

        function renderDiagnosticRichContent(container) {
            const data = diagnosticState.analysis;
            const issues = data && Array.isArray(data.issues) ? data.issues : [];
            const parts = [];
            if (data && data.doctor && data.doctor.assessment) {
                const assessment = data.doctor.assessment;
                parts.push('<div class="doctor-assessment"><strong>先看对安装软件的影响</strong><dl class="impact-summary"><dt>能安装软件吗？</dt><dd>' + escapeHtml(assessment.installation_impact || "目前信息不足，需要结合具体警告判断。") + '</dd><dt>现在需要处理吗？</dt><dd>' + escapeHtml(assessment.action_required || "先确认警告涉及的范围，再决定下一步。") + '</dd></dl></div>');
            }
            if (data && data.scope === "provided_text") {
                parts.push('<p class="tool-empty">仅分析已提供的报告，未检查或修改本机。</p>');
            }
            if (data && data.doctor && data.doctor.ready && !data.doctor.assessment) {
                parts.push('<p class="tool-empty">这份自检报告未记录警告，但未验证实际安装、网络或两端配置。</p>');
            }
            if (data && data.configuration) {
                const comparison = data.configuration;
                const configRows = (comparison.rows || []).map(row => {
                    const value = v => escapeHtml(v === null ? "未提供或无法确认" : v === "" ? "空值（报告原值）" : String(v));
                    const status = { same: "已提供值一致", different: "存在差异", incomplete: "证据不足" }[row.status] || "证据不足";
                    return '<tr><th scope="row">' + escapeHtml(row.label || row.key) + '<br><code>' + escapeHtml(row.key) + '</code></th><td>' + value(row.terminal) + '</td><td>' + value(row.desktop) + '</td><td>' + escapeHtml((row.candidate_sources || []).join("、") || "尚未定位") + '</td><td>' + status + '</td></tr>';
                }).join("");
                parts.push('<details class="diagnostic-section"><summary class="diagnostic-section-title">查看下载地址和技术细节</summary><div class="config-comparison"><table><thead><tr><th>设置</th><th>终端报告</th><th>桌面报告</th><th>候选配置来源</th><th>结论</th></tr></thead><tbody>' + configRows + '</tbody></table></div><p class="tool-empty">文件值匹配仅表示候选来源，未确认最终覆盖关系；缺少字段不代表未配置。</p></details>');
            }
            if (!data) {
                parts.push('<div class="tool-empty">正在分析环境信息…</div>');
            } else if (!issues.length && !data.configuration && !(data.doctor && data.doctor.ready)) {
                parts.push('<div class="diagnostic-section"><div class="diagnostic-section-title">结果</div><div class="tool-empty">提供的文本未命中问题规则；这不等于已确认本机正常。</div></div>');
            } else if (issues.length) {
                const issueHtml = issues.map(issue => {
                    const cls = issue.severity === "error" ? "bad" : issue.severity === "warning" ? "warn" : "info";
                    return '<div class="issue-card">' +
                        '<div class="issue-title"><span class="tool-badge ' + cls + '">' + escapeHtml({ error: "需要检查", warning: "提醒", info: "说明" }[issue.severity] || "说明") + '</span><strong>' + escapeHtml(issue.title || "问题") + '</strong></div>' +
                        (issue.impact_scope || issue.installation_impact || issue.action_required
                            ? '<dl class="impact-summary"><dt>影响范围</dt><dd>' + escapeHtml(issue.impact_scope || "尚未确认") + '</dd><dt>安装软件</dt><dd>' + escapeHtml(issue.installation_impact || "尚未确认是否受影响") + '</dd><dt>是否需要处理</dt><dd>' + escapeHtml(issue.action_required || "需要更多信息再判断") + '</dd></dl>'
                            : "") +
                        '<p>' + escapeHtml(issue.message || "") + '</p><details class="issue-details"><summary>查看原始提示与后续步骤</summary><p class="issue-suggest">' + parseMarkdown(issue.suggestion || "") + '</p>' +
                        (Array.isArray(issue.evidence) && issue.evidence.length ? '<p>报告线索：' + issue.evidence.map(escapeHtml).join("；") + '</p>' : "") +
                        (Array.isArray(issue.commands) && issue.commands.length ? '<p>可先执行的查询命令（尚未执行）</p><pre class="command-box tool-command-box"><code>' + escapeHtml(issue.commands.join("\n")) + '</code></pre>' : "") +
                        (issue.verification ? '<p class="issue-suggest">复查：' + escapeHtml(issue.verification) + '</p>' : "") +
                    '</details></div>';
                }).join("");
                parts.push('<div class="diagnostic-section"><div class="diagnostic-section-title">问题</div>' + issueHtml + '</div>');
            }
            if (diagnosticState.fix) {
                parts.push('<div class="diagnostic-section"><div class="diagnostic-section-title">修复命令</div><pre class="command-box tool-command-box"><code>' + escapeHtml(diagnosticState.fix) + '</code></pre></div><button type="button" class="tool-copy-btn" onclick="copyToolCardText(this)">复制修复命令</button>');
            } else if (data) {
                parts.push(renderCollapsibleRawOutput("查看分析 JSON", JSON.stringify(data, null, 2)) + '<button type="button" class="tool-copy-btn" onclick="copyToolCardText(this)">复制分析结果</button>');
            }
            container.innerHTML = parts.join("");
        }

        function ensureRichToolCard(skeleton, cardKey, title, subtitle) {
            const stack = skeleton && skeleton.richStack ? skeleton.richStack : null;
            if (!stack) return null;
            stack.hidden = false;
            let card = stack.querySelector('[data-rich-key="' + cardKey + '"]');
            if (!card) {
                card = document.createElement("div");
                card.className = "tool-rich-card";
                card.dataset.richKey = cardKey;
                card.innerHTML =
                    '<div class="tool-rich-card-head"><span>' + escapeHtml(title) + '</span><span class="tool-rich-sub">' + escapeHtml(subtitle || "") + '</span></div>' +
                    '<div class="tool-rich-body"></div>';
                stack.appendChild(card);
            } else if (subtitle !== undefined) {
                const sub = card.querySelector(".tool-rich-sub");
                if (sub) sub.textContent = subtitle;
            }
            return card.querySelector(".tool-rich-body");
        }

        function renderRichToolContent(skeleton, toolName, content, partial) {
            if (toolName === "diagnose" || toolName === "mirror_probe_deep") {
                const data = parseJsonPayload(content);
                const sub = partial ? "探测中…" : (data && data.duration_ms ? "用时 " + (data.duration_ms / 1000).toFixed(1) + "s" : "云端节点结果");
                const richBody = ensureRichToolCard(skeleton, "mirror", "在线镜像深度检测", sub);
                if (richBody) renderDiagnoseRichContent(richBody, data, !!partial);
                scrollToLatest();
                return;
            }
            if (toolName === "analyze" || toolName === "fix") {
                if (toolName === "analyze") {
                    diagnosticState.analysis = parseJsonPayload(content);
                    diagnosticState.fix = "";
                } else {
                    diagnosticState.fix = String(content || "");
                }
                const richBody = ensureRichToolCard(skeleton, "diagnostic", "诊断与配置详情", "仅基于已提供文本");
                if (richBody) renderDiagnosticRichContent(richBody);
                scrollToLatest();
                return;
            }
        }

        window.copyToolCardText = function(btn) {
            const card = btn.closest(".tool-rich-card") || btn.closest(".tool-call-log") || btn.closest(".tool-panel");
            if (!card) return;
            const sourceEl = card.querySelector(".tool-command-box") || card.querySelector(".tool-raw-output") || card.querySelector(".tool-call-output");
            const richBody = card.querySelector(".tool-rich-body");
            const text = richBody && richBody._sourceData
                ? JSON.stringify(richBody._sourceData, null, 2)
                : (sourceEl ? sourceEl.textContent : "");
            if (!text) return;
            copyText(text, btn);
        };
  `;
}
