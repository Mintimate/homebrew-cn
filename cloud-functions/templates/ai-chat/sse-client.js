export function getSseClientSource() {
  return String.raw`
        function createConversationId() {
            if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
            return ("conv_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)).slice(0, 36);
        }

        async function requestStopAgent(conversationId) {
            if (!conversationId) return;
            try {
                const init = {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ conversation_id: conversationId })
                };
                if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
                    init.signal = AbortSignal.timeout(5000);
                }
                const response = await fetch("/stop", init);
                if (response && response.body && typeof response.body.cancel === "function") {
                    await response.body.cancel().catch(() => {});
                }
            } catch (_) {
                // Aborting the client stream already signals cancellation as fallback.
            }
        }

        async function readAgentStream(response, signal, onEvent, onActivity) {
            const rawContentType = response && response.headers && typeof response.headers.get === "function"
                ? (response.headers.get("Content-Type") || "")
                : "";
            const mediaType = rawContentType.split(";", 1)[0].trim().toLowerCase();

            if (!response.ok) {
                let errorText = "";
                try {
                    const payload = await response.json();
                    errorText = payload && (payload.error || payload.message) ? String(payload.error || payload.message) : "";
                } catch (_) {
                    try { errorText = (await response.text()).trim(); } catch (__) {}
                }
                if (response.status === 413) throw new Error("消息或日志内容过长，请精简后重试。");
                if (response.status === 429) throw new Error("Agent 当前繁忙，请稍后重试。");
                if (response.status === 503) throw new Error("Agent 服务暂不可用，请稍后重试。");
                throw new Error(errorText || ("Agent 暂时无法响应（HTTP " + response.status + "）。"));
            }

            if ((mediaType && mediaType !== "text/event-stream" && mediaType !== "text/plain") || !response.body) {
                if (response.body && typeof response.body.cancel === "function") {
                    response.body.cancel().catch(() => {});
                }
                throw new Error("Agent 未返回有效的回答流，请确认站点从 Makers 代理访问。");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            const cancel = () => { reader.cancel().catch(() => {}); };
            if (signal && typeof signal.addEventListener === "function") {
                signal.addEventListener("abort", cancel, { once: true });
            }

            let buffer = "";
            let previousCR = false;
            let data = [];
            let finished = false;

            function flushFrame() {
                if (!data.length) return false;
                const frame = data.join("\n");
                data = [];
                if (!frame) return false;
                if (frame === "[DONE]") {
                    finished = true;
                    return true;
                }
                let event;
                try {
                    event = JSON.parse(frame);
                } catch (_) {
                    return false;
                }
                if (!event || typeof event.type !== "string") return false;
                onEvent(event);
                return false;
            }

            try {
                if (signal && typeof signal.throwIfAborted === "function") signal.throwIfAborted();
                while (!finished) {
                    let readResult;
                    try {
                        readResult = await reader.read();
                    } catch (readErr) {
                        if (signal && typeof signal.throwIfAborted === "function") signal.throwIfAborted();
                        throw new Error("回答连接已中断，请重试。");
                    }
                    if (signal && typeof signal.throwIfAborted === "function") signal.throwIfAborted();
                    const done = readResult.done;
                    const value = readResult.value;
                    if (onActivity) onActivity();

                    let chunk = done ? decoder.decode() : decoder.decode(value, { stream: true });
                    if (chunk) {
                        if (previousCR && chunk.startsWith("\n")) chunk = chunk.slice(1);
                        previousCR = chunk.endsWith("\r");
                        buffer += chunk;
                    }

                    const lines = buffer.split(/\r\n|\r|\n/);
                    buffer = done ? "" : (lines.pop() || "");
                    for (let i = 0; i < lines.length; i++) {
                        const line = lines[i];
                        if (line.startsWith(":")) continue;
                        if (line === "data") {
                            data.push("");
                            continue;
                        }
                        if (line.startsWith("data:")) {
                            data.push(line.slice(5).replace(/^ /, ""));
                            continue;
                        }
                        if (line === "") {
                            if (flushFrame()) break;
                        }
                    }

                    if (done) {
                        flushFrame();
                        break;
                    }
                }
                return { finished };
            } finally {
                if (signal && typeof signal.removeEventListener === "function") {
                    signal.removeEventListener("abort", cancel);
                }
                cancel();
                if (typeof reader.releaseLock === "function") {
                    try { reader.releaseLock(); } catch (_) {}
                }
            }
        }
  `;
}
