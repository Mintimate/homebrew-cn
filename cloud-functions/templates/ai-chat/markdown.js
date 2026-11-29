export function getMarkdownClientSource() {
  return String.raw`
        function escapeHtml(text) {
            const div = document.createElement("div");
            div.textContent = String(text === null || text === undefined ? "" : text);
            return div.innerHTML;
        }

        function safeHref(rawHref) {
            const href = String(rawHref || "").trim();
            if (!href || /^(?:javascript|vbscript|data):/i.test(href)) return "";
            return href;
        }

        function renderCodeSnippetHtml(code, lang) {
            const escapedCode = escapeHtml(code || "");
            const escapedLang = escapeHtml(lang || "text");
            return '<pre class="command-box code-snippet" data-lang="' + escapedLang + '">' +
                '<div class="code-snippet-bar">' +
                '<span class="code-snippet-lang">' + escapedLang + '</span>' +
                '<button type="button" class="code-copy-btn" aria-label="复制代码">' +
                '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
                '<span>复制</span>' +
                '</button>' +
                '</div>' +
                '<code>' + escapedCode + '</code></pre>';
        }

        function setupMarkdownRenderer() {
            if (typeof marked === "undefined") return;
            const renderer = new marked.Renderer();
            renderer.html = function(token) {
                const raw = typeof token === "string" ? token : (token && (token.raw || token.text)) || "";
                return escapeHtml(raw);
            };
            renderer.code = function(arg1, arg2) {
                let code = "";
                let lang = "text";
                if (typeof arg1 === "object" && arg1 !== null) {
                    code = arg1.text || arg1.raw || "";
                    lang = arg1.lang || "text";
                } else {
                    code = arg1 || "";
                    lang = arg2 || "text";
                }
                return renderCodeSnippetHtml(code, lang);
            };
            renderer.table = function(arg1, arg2) {
                if (typeof arg1 === "object" && arg1 !== null && Array.isArray(arg1.header)) {
                    const headerCells = arg1.header.map(cell => "<th>" + this.parser.parseInline(cell.tokens || []) + "</th>").join("");
                    const bodyRows = (arg1.rows || []).map(row =>
                        "<tr>" + row.map(cell => "<td>" + this.parser.parseInline(cell.tokens || []) + "</td>").join("") + "</tr>"
                    ).join("");
                    return '<div class="md-table-wrap"><table><thead><tr>' + headerCells + '</tr></thead><tbody>' + bodyRows + '</tbody></table></div>';
                }
                return '<div class="md-table-wrap"><table><thead>' + (arg1 || "") + '</thead><tbody>' + (arg2 || "") + '</tbody></table></div>';
            };
            renderer.link = function(arg1, arg2, arg3) {
                let href = "";
                let title = "";
                let text = "";
                if (typeof arg1 === "object" && arg1 !== null) {
                    href = arg1.href || "";
                    title = arg1.title || "";
                    text = arg1.tokens ? this.parser.parseInline(arg1.tokens) : escapeHtml(arg1.text || href);
                } else {
                    href = arg1 || "";
                    title = arg2 || "";
                    text = arg3 || escapeHtml(href);
                }
                const cleanHref = safeHref(href);
                if (!cleanHref) return text;
                const isExternal = /^(?:https?:)?\/\//i.test(cleanHref);
                const titleAttr = title ? ' title="' + escapeHtml(title) + '"' : "";
                const extra = isExternal ? ' target="_blank" rel="noopener noreferrer" data-external-link="true"' : "";
                return '<a href="' + escapeHtml(cleanHref) + '"' + titleAttr + extra + '>' + text + '</a>';
            };
            marked.use({ renderer, gfm: true, breaks: true });
        }
        document.addEventListener("DOMContentLoaded", setupMarkdownRenderer);

        function parseMarkdown(text) {
            if (typeof marked !== "undefined" && typeof marked.parse === "function") {
                try {
                    return marked.parse(String(text || ""));
                } catch (e) {
                    console.error("marked parse error:", e);
                }
            }
            const codeBlocks = [];
            const source = String(text || "").replace(/^\s+/, "").replace(/\n{3,}/g, "\n\n");
            let html = source.replace(/\x60\x60\x60([\w+-]*)\n?([\s\S]*?)\x60\x60\x60/g, function(_, lang, code) {
                const placeholder = "%%CODE_BLOCK_" + codeBlocks.length + "%%";
                const cleanCode = code.replace(/^\n+|\n+$/g, "");
                codeBlocks.push(renderCodeSnippetHtml(cleanCode, lang || "text"));
                return placeholder;
            });
            html = escapeHtml(html);
            html = html.replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
            html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
            html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" data-external-link="true">$1</a>');
            html = html.replace(/^(#{1,6})\s+(.+)$/gm, function(_, hashes, content) {
                const level = hashes.length;
                return "<h" + level + ">" + content.trim() + "</h" + level + ">";
            });
            html = html.replace(/^\s*[-*+]\s+(.+)$/gm, "<ul><li>$1</li></ul>");
            html = html.replace(/<\/ul>\s*<ul>/g, "");
            html = html.replace(/^\s*(\d+)\.\s+(.+)$/gm, '<ol><li value="$1">$2</li></ol>');
            html = html.replace(/<\/ol>\s*<ol>/g, "");
            html = html.replace(/\n/g, "<br>");
            html = html.replace(/<(h[1-6]|ul|ol|li|pre|code)([^>]*)><br>/g, "<$1$2>");
            html = html.replace(/<br><\/(h[1-6]|ul|ol|li|pre|code)>/g, "</$1>");
            html = html.replace(/<\/(h[1-6]|ul|ol|li|pre|code)><br>/g, "</$1>");
            html = html.replace(/^(<br>)+/g, "");
            html = html.replace(/(<br>\s*){3,}/g, "<br><br>");
            codeBlocks.forEach(function(block, index) {
                html = html.replace("%%CODE_BLOCK_" + index + "%%", block);
            });
            return html;
        }

        const createAnswerPresenter = function createAnswerPresenter(element, renderMarkdown, onUpdate) {
            let fullText = "";
            let shownLength = 0;
            let ended = false;
            let frameId = null;
            let finishResolvers = [];
            const hasRaf = typeof requestAnimationFrame === "function" && typeof cancelAnimationFrame === "function";

            function resolveAll() {
                const list = finishResolvers;
                finishResolvers = [];
                for (let i = 0; i < list.length; i++) list[i]();
            }

            function paint(textToShow, isDone) {
                if (!textToShow) return;
                element.hidden = false;
                element.innerHTML = renderMarkdown(textToShow);
                element.querySelectorAll(".code-copy-btn").forEach((button) => {
                    button.disabled = !isDone;
                });
                onUpdate();
            }

            function stepFrame() {
                frameId = null;
                const remaining = fullText.length - shownLength;
                if (remaining > 0) {
                    // Stream smoothly at 60fps: real LLM token deltas reveal immediately,
                    // while any sudden large block eases in smoothly instead of popping all at once.
                    const step = remaining <= 24 ? remaining : Math.min(remaining, Math.max(18, Math.ceil(remaining / 8)));
                    shownLength += step;
                    paint(fullText.slice(0, shownLength), ended && shownLength >= fullText.length);
                }
                if (shownLength < fullText.length) {
                    frameId = requestAnimationFrame(stepFrame);
                    return;
                }
                if (ended) {
                    element.classList.remove("is-revealing");
                    paint(fullText, true);
                    resolveAll();
                }
            }

            function flushNow() {
                if (frameId !== null && hasRaf) {
                    cancelAnimationFrame(frameId);
                    frameId = null;
                }
                ended = true;
                shownLength = fullText.length;
                element.classList.remove("is-revealing");
                paint(fullText, true);
                resolveAll();
            }

            return {
                append(delta) {
                    if (ended || !delta) return;
                    fullText += delta;
                    element.classList.add("is-revealing");
                    if (!hasRaf) {
                        shownLength = fullText.length;
                        paint(fullText, false);
                        return;
                    }
                    if (frameId === null) {
                        frameId = requestAnimationFrame(stepFrame);
                    }
                },
                finish() {
                    if (ended && shownLength >= fullText.length) return Promise.resolve();
                    ended = true;
                    if (!hasRaf || shownLength >= fullText.length) {
                        flushNow();
                        return Promise.resolve();
                    }
                    return new Promise((resolve) => {
                        finishResolvers.push(resolve);
                        if (frameId === null) {
                            frameId = requestAnimationFrame(stepFrame);
                        }
                    });
                },
                flush: flushNow,
                cancel() {
                    if (frameId !== null && hasRaf) {
                        cancelAnimationFrame(frameId);
                        frameId = null;
                    }
                    ended = true;
                    element.classList.remove("is-revealing");
                    resolveAll();
                }
            };
        };
  `;
}
