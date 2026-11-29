export function getMetricsClientSource() {
  return String.raw`
        const metricsNumberFormatter = typeof Intl !== "undefined" && Intl.NumberFormat
            ? new Intl.NumberFormat("en-US")
            : { format: v => String(v) };

        function nowMs() {
            return typeof performance !== "undefined" && typeof performance.now === "function"
                ? performance.now()
                : Date.now();
        }

        function asNumber(value) {
            const n = Number(value);
            return Number.isFinite(n) && n >= 0 ? n : 0;
        }

        function formatMetricCount(value) {
            return metricsNumberFormatter.format(Math.round(asNumber(value)));
        }

        function formatSpeedValue(tokPerSec) {
            if (!Number.isFinite(tokPerSec) || tokPerSec <= 0) return "";
            return tokPerSec >= 100 ? Math.round(tokPerSec) + " tok/s" : tokPerSec.toFixed(1) + " tok/s";
        }

        function formatDurationValue(seconds) {
            if (!Number.isFinite(seconds) || seconds <= 0) return "";
            return seconds < 10 ? seconds.toFixed(1) + "s" : Math.round(seconds) + "s";
        }

        function computeMessageStats(metrics, hasText) {
            if (!metrics) return null;
            if (!metrics.totalTokens && !hasText) return null;

            const endTime = metrics.finishedAt != null ? metrics.finishedAt : metrics.lastTokenAt;
            const durationSec = endTime != null && metrics.startedAt != null
                ? Math.max((endTime - metrics.startedAt) / 1000, 0.05)
                : 0;
            const ttftSec = metrics.firstTokenAt != null && metrics.startedAt != null
                ? Math.max((metrics.firstTokenAt - metrics.startedAt) / 1000, 0)
                : null;

            let speedNum = 0;
            if (metrics.outputTokens > 0) {
                const streamWindowMs = metrics.chunks >= 2 && metrics.lastTokenAt != null && metrics.firstTokenAt != null
                    ? (metrics.lastTokenAt - metrics.firstTokenAt)
                    : 0;
                if (streamWindowMs >= 120) {
                    speedNum = metrics.outputTokens / (streamWindowMs / 1000);
                } else if (durationSec >= 0.1) {
                    speedNum = metrics.outputTokens / durationSec;
                }
            }

            return {
                speedNum,
                durationSec,
                ttftSec,
                inputTokens: asNumber(metrics.inputTokens),
                outputTokens: asNumber(metrics.outputTokens),
                totalTokens: asNumber(metrics.totalTokens),
                reasoningTokens: asNumber(metrics.reasoningTokens),
                cachedTokens: asNumber(metrics.cachedTokens)
            };
        }

        function formatMessageMetrics(metrics, hasText) {
            const stats = computeMessageStats(metrics, hasText);
            if (!stats) return null;

            const speed = formatSpeedValue(stats.speedNum);
            const duration = formatDurationValue(stats.durationSec);
            const hasTokens = stats.totalTokens > 0;
            const tokens = hasTokens
                ? formatMetricCount(stats.totalTokens) + " tokens (↑" + formatMetricCount(stats.inputTokens) + " ↓" + formatMetricCount(stats.outputTokens) + ")"
                : "";

            if (!speed && !tokens && !duration) return null;

            const tooltipParts = [];
            if (speed) tooltipParts.push("输出速度 " + speed);
            if (hasTokens) {
                tooltipParts.push("输入 " + formatMetricCount(stats.inputTokens) + " / 输出 " + formatMetricCount(stats.outputTokens) + " / 合计 " + formatMetricCount(stats.totalTokens) + " tokens");
            }
            if (stats.reasoningTokens > 0) tooltipParts.push("思考 " + formatMetricCount(stats.reasoningTokens));
            if (stats.cachedTokens > 0) tooltipParts.push("缓存 " + formatMetricCount(stats.cachedTokens));
            if (stats.ttftSec != null) tooltipParts.push("首字 " + formatDurationValue(stats.ttftSec));
            if (duration) tooltipParts.push("总耗时 " + duration);

            return {
                stats,
                speed,
                tokens,
                duration,
                tooltip: tooltipParts.join(" · ")
            };
        }

        const BOLT_ICON_SVG = '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';

        function renderMessageMetrics(skeleton, hasText) {
            const target = skeleton && skeleton.usageEl ? skeleton.usageEl : null;
            if (!target) return null;
            const formatted = formatMessageMetrics(skeleton.metrics, hasText);
            if (!formatted) {
                target.hidden = true;
                return null;
            }
            const parts = [];
            if (formatted.speed) parts.push('<span class="metric-item metric-speed">' + BOLT_ICON_SVG + escapeHtml(formatted.speed) + '</span>');
            if (formatted.tokens) parts.push('<span class="metric-item">' + escapeHtml(formatted.tokens) + '</span>');
            if (formatted.duration) parts.push('<span class="metric-item">' + escapeHtml(formatted.duration) + '</span>');
            target.innerHTML = parts.join("");
            target.title = formatted.tooltip;
            target.hidden = false;
            return formatted.stats;
        }

        function renderSessionMetricsBar(turns) {
            const el = document.getElementById("chat-session-metrics");
            if (!el) return;
            let totalTokens = 0;
            let inputTokens = 0;
            let outputTokens = 0;
            let latestSpeed = 0;
            let latestDuration = 0;
            let count = 0;

            for (let i = 0; i < turns.length; i++) {
                const stats = turns[i];
                if (!stats) continue;
                count += 1;
                totalTokens += stats.totalTokens;
                inputTokens += stats.inputTokens;
                outputTokens += stats.outputTokens;
                if (stats.speedNum > 0) latestSpeed = stats.speedNum;
                if (stats.durationSec > 0) latestDuration = stats.durationSec;
            }

            if (!count) {
                el.hidden = true;
                el.innerHTML = "";
                el.title = "";
                return;
            }

            const speed = formatSpeedValue(latestSpeed);
            const duration = formatDurationValue(latestDuration);
            const totalText = totalTokens > 0
                ? (count > 1 ? "累计 " + formatMetricCount(totalTokens) + " tok" : formatMetricCount(totalTokens) + " tok")
                : "";

            if (!speed && !totalText && !duration) {
                el.hidden = true;
                return;
            }

            const tooltipParts = ["本会话 " + count + " 轮回答"];
            if (speed) tooltipParts.push("最近速度 " + speed);
            if (totalTokens > 0) {
                tooltipParts.push("累计输入 " + formatMetricCount(inputTokens) + " / 输出 " + formatMetricCount(outputTokens) + " / 总计 " + formatMetricCount(totalTokens) + " tokens");
            } else if (duration) {
                tooltipParts.push("最近耗时 " + duration);
            }

            const chips = [];
            if (speed) chips.push('<span class="composer-metric-speed">' + BOLT_ICON_SVG + escapeHtml(speed) + '</span>');
            if (totalText) chips.push('<span class="composer-metric-tokens">' + escapeHtml(totalText) + '</span>');
            else if (duration) chips.push('<span class="composer-metric-tokens">' + escapeHtml(duration) + '</span>');

            el.innerHTML = chips.join("");
            el.title = tooltipParts.join(" · ");
            el.hidden = false;
        }
  `;
}
