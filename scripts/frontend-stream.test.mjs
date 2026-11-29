import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { getClientScript } from '../cloud-functions/templates/client-script.js';
import { getSseClientSource } from '../cloud-functions/templates/ai-chat/sse-client.js';
import { getMarkdownClientSource } from '../cloud-functions/templates/ai-chat/markdown.js';
import { getMetricsClientSource } from '../cloud-functions/templates/ai-chat/metrics.js';
import { getRichCardsClientSource } from '../cloud-functions/templates/ai-chat/rich-cards.js';
import { getConversationClientLines } from '../cloud-functions/templates/conversation.js';

const script = getClientScript().replace(/^\s*<script>/, '').replace(/<\/script>\s*$/, '');
const sseCode = getSseClientSource();
const markdownCode = getMarkdownClientSource();
const metricsCode = getMetricsClientSource();
const richCardsCode = getRichCardsClientSource();
const conversationCode = getConversationClientLines().join('\n');

const updateSendStateCode = script.slice(script.indexOf('function updateSendState('), script.indexOf('function resizeChatInput('));
const inlineErrorCode = script.slice(script.indexOf('function renderInlineError('), script.indexOf('function formatBytes('));
const keydownAndStopCode = script.slice(script.indexOf('// Enter sends immediately;'), script.indexOf('window.sendQuickAction ='));
const traceAndReasoningCode = script.slice(script.indexOf('const TRACE_ICON_OK ='), script.indexOf('let activeAssistantMessage ='))
  + '\n' + script.slice(script.indexOf('function setTraceOpen('), script.indexOf('function createAgentSkeleton('))
  + '\n' + script.slice(script.indexOf('function ensureTraceVisible('), script.indexOf('function handleToolCallEvent('));
const sendMessageCode = script.slice(script.indexOf('async function sendMessage('), script.indexOf('function loadHtml2Canvas('));
const newConversationCode = conversationCode.slice(conversationCode.indexOf('function startNewConversation('));

function element() {
  const classes = new Set();
  const el = {
    innerHTML: '',
    style: {},
    dataset: {},
    disabled: false,
    hidden: false,
    title: '',
    children: [],
    listeners: {},
    scrollTop: 0,
    scrollHeight: 100,
    clientHeight: 100,
    classList: {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      contains: name => classes.has(name),
      toggle: (name, force) => (force ?? !classes.has(name)) ? classes.add(name) : classes.delete(name),
    },
    appendChild(child) { this.children.push(child); },
    setAttribute(name, value) { this[name] = value; },
    addEventListener(type, listener) { this.listeners[type] = listener; },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    set textContent(value) { this.innerHTML = String(value); },
    get textContent() { return this.innerHTML; },
  };
  return el;
}

async function runStream(events, {
  close = true,
  sentinel = true,
  split = false,
  stop = false,
  images = [],
  httpStatus = 200,
  contentType = 'text/event-stream; charset=utf-8',
  rawFrames = null,
  viewport = null,
  following = true,
} = {}) {
  let cancelled = false;
  let requestPayload;
  const requestPayloads = [];
  const fetchCalls = [];
  const toolCalls = [];
  const toolResults = [];
  const statuses = [];

  const encoded = rawFrames !== null
    ? rawFrames
    : (events.map(e => `data: ${JSON.stringify(e)}\n\n`).join('') + (sentinel ? 'data: [DONE]\n\n' : ''));
  const bytes = new TextEncoder().encode(encoded);
  const body = new ReadableStream({
    start(controller) {
      if (split) {
        for (let i = 0; i < bytes.length; i += 7) controller.enqueue(bytes.slice(i, i + 7));
      } else {
        controller.enqueue(bytes);
      }
      if (close) controller.close();
    },
    cancel() { cancelled = true; },
  });

  const textContent = element();
  textContent.hidden = true;
  const connectingEl = element();
  const statusNotice = element();
  statusNotice.hidden = true;
  const errorBox = element();
  errorBox.hidden = true;
  const usageEl = element();
  usageEl.hidden = true;
  const traceRoot = element();
  traceRoot.hidden = true;
  const traceToggle = element();
  const tracePanel = element();
  tracePanel.hidden = true;
  const timelineEl = element();
  const reasoningSection = element();
  reasoningSection.hidden = true;
  const reasoningContent = element();
  const richStack = element();
  richStack.hidden = true;

  const skeleton = {
    row: element(),
    bubble: element(),
    traceRoot,
    traceToggle,
    tracePanel,
    traceIndicator: element(),
    traceSummary: element(),
    timelineEl,
    richStack,
    connectingEl,
    textContent,
    statusNotice,
    errorBox,
    usageEl,
    reasoningSection,
    reasoningContent,
    reasoningText: '',
    reasoningResponseId: null,
    traceOpen: false,
    traceToggled: false,
    steps: [],
    startedAt: Date.now(),
    finishedAt: null,
    metrics: {
      startedAt: 1000,
      firstTokenAt: null,
      lastTokenAt: null,
      finishedAt: null,
      chunks: 0,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      reasoningTokens: 0,
      cachedTokens: 0,
    },
  };

  const empty = element();
  const sessionMetricsEl = element();
  sessionMetricsEl.hidden = true;
  const messagesContainer = element();
  const jumpLatest = element();
  if (viewport) {
    Object.assign(messagesContainer, { scrollTop: 960, scrollHeight: 1200, clientHeight: 240, clientTop: 1, ...viewport });
    messagesContainer.getBoundingClientRect = () => ({ top: 100 });
    textContent.getBoundingClientRect = () => {
      textContent.actionsAtMeasurement = skeleton.bubble.children.filter(child => child.className === 'answer-followups').length;
      return { top: 100 + 1 + 480 - messagesContainer.scrollTop };
    };
  }

  let clock = 1000;
  const chatInput = Object.assign(element(), { value: '检测镜像', disabled: false });
  const sendBtn = element();
  const context = vm.createContext({
    window: {},
    performance: { now: () => (clock += 200) },
    isGenerating: false,
    isStopping: false,
    pendingImages: images,
    packageQueryMode: false,
    activeRequest: null,
    sessionTurnStats: [],
    chatInput,
    sendBtn,
    chatFeedback: element(),
    agentToolPanel: element(),
    document: {
      createElement: element,
      querySelectorAll: () => [],
      getElementById: id => id === 'chat-empty' ? empty : id === 'chat-session-metrics' ? sessionMetricsEl : null,
      addEventListener() {},
    },
    messagesContainer,
    followLatest: following,
    jumpLatest,
    createAgentSkeleton: () => skeleton,
    activeToolCards: new Map(),
    convId: 'test-ui-001',
    currentToolName: '',
    thinkingText: '',
    toolStepCounter: 0,
    diagnosticState: { analysis: null, fix: '' },
    fetch: async (url, options = {}) => {
      fetchCalls.push({ url, options });
      if (url === '/stop') {
        return Response.json({ status: 'aborting', aborted: true, conversation_id: JSON.parse(options.body).conversation_id });
      }
      requestPayload = JSON.parse(options.body);
      requestPayloads.push({ payload: requestPayload, headers: options.headers });
      const resBody = requestPayloads.length === 1
        ? body
        : 'data: {"type":"ai_response","content":"继续回答"}\n\ndata: [DONE]\n\n';
      return new Response(resBody, { status: httpStatus, headers: { 'Content-Type': contentType } });
    },
    TextDecoder,
    AbortController,
    AbortSignal,
    Intl,
    setInterval,
    clearInterval,
    console,
    formatToolSummary: () => '',
    toolLabel: s => s,
    readImageAsBase64: async image => ({ ...image, base64: 'test-image' }),
    renderAttachments() {},
    resetThinking() { context.thinkingText = ''; context.toolStepCounter = 0; },
    resetGlobalToolPanel() {},
    setStatus(text) { statuses.push(text); },
    handleToolCallEvent(skel, name) { toolCalls.push(name); },
    handleToolResultEvent(skel, name) { toolResults.push(name); },
    renderRichToolContent() {},
    updateSendState() {},
    setPackageQueryMode() {},
    resizeChatInput() {},
    scrollToLatest() {},
    finishProgress() {},
    UI_ICONS: { RotateCcw: '', Square: 'stop', ArrowUp: 'send' },
  });

  const actionHandlers = conversationCode.slice(0, conversationCode.indexOf('function startNewConversation('));
  vm.runInContext(
    sseCode + '\n' +
    markdownCode + '\n' +
    metricsCode + '\n' +
    inlineErrorCode + '\n' +
    traceAndReasoningCode + '\n' +
    actionHandlers + '\n' +
    sendMessageCode + '\n' +
    keydownAndStopCode,
    context,
  );

  // Use mock parseMarkdown and escapeHtml that match simple text expectations cleanly,
  // and wrap the real setStatus so tests verify both DOM updates and recorded status transitions.
  context.parseMarkdown = s => s;
  context.escapeHtml = s => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const realSetStatus = context.setStatus;
  context.setStatus = (text, skel) => {
    statuses.push(text);
    return realSetStatus(text, skel);
  };

  const stopTimer = stop ? setTimeout(() => context.sendBtn.listeners.click(), 5) : null;
  await context.sendMessage();
  if (stopTimer) clearTimeout(stopTimer);
  return {
    skeleton,
    context,
    cancelled,
    requestPayload,
    requestPayloads,
    fetchCalls,
    toolCalls,
    toolResults,
    statuses,
    empty,
    sessionMetricsEl,
  };
}

test('generated inline client JavaScript parses', () => {
  new vm.Script(script);
});

test('mirror summary containing 检测 is rendered across chunk boundaries with metrics', async () => {
  const { skeleton, context, sessionMetricsEl } = await runStream([
    { type: 'tool_result', name: 'mirror_probe_deep', content: '{}' },
    { type: 'ai_response', content: '在线镜像源诊断完成。' },
    { type: 'ai_response', content: '官方源检测受限。' },
    { type: 'usage', input_tokens: 400, output_tokens: 221, total_tokens: 621, cached_tokens: 100 },
  ], { split: true });
  assert.match(skeleton.textContent.innerHTML, /官方源检测受限/);
  assert.equal(skeleton.connectingEl.hidden, true);
  assert.equal(skeleton.usageEl.hidden, false);
  assert.match(skeleton.usageEl.innerHTML, /tok\/s/);
  assert.match(skeleton.usageEl.innerHTML, /621 tokens \(↑400 ↓221\)/);
  assert.match(skeleton.usageEl.title, /首字/);
  assert.match(skeleton.usageEl.title, /缓存 100/);
  assert.equal(sessionMetricsEl.hidden, false);
  assert.match(sessionMetricsEl.innerHTML, /621 tok/);
  assert.equal(context.isGenerating, false);
  assert.equal(context.chatInput.disabled, false);
});

test('[DONE] completes and cancels even if server keeps HTTP stream open', { timeout: 2000 }, async () => {
  const { cancelled, skeleton } = await runStream([{ type: 'ai_response', content: '完成' }], { close: false });
  assert.equal(cancelled, true);
  assert.equal(skeleton.textContent.innerHTML, '完成');
});

test('strict SSE framing supports CRLF and multi-line data frames', async () => {
  const raw = 'data: {"type":"ai_response",\r\ndata: "content":"多行帧正常"}\r\n\r\ndata: [DONE]\r\n\r\n';
  const { skeleton } = await runStream([], { rawFrames: raw, split: true });
  assert.equal(skeleton.textContent.innerHTML, '多行帧正常');
});

test('invalid non-SSE 200 response and HTTP 413/429/503 surface clear Chinese errors', async () => {
  const htmlRes = await runStream([], { contentType: 'text/html; charset=utf-8', rawFrames: '<html></html>' });
  assert.equal(htmlRes.skeleton.errorBox.hidden, false);
  assert.match(htmlRes.skeleton.errorBox.children[0].textContent, /Makers 代理/);

  for (const [status, pattern] of [[413, /过长/], [429, /繁忙/], [503, /暂不可用/]]) {
    const res = await runStream([], { httpStatus: status, contentType: 'application/json', rawFrames: '{}' });
    assert.equal(res.skeleton.errorBox.hidden, false);
    assert.match(res.skeleton.errorBox.children[0].textContent, pattern);
  }
});

test('tool-only completion removes the connecting indicator', async () => {
  const { skeleton } = await runStream([{ type: 'tool_result', name: 'mirror_probe_deep', content: '{}' }]);
  assert.equal(skeleton.connectingEl.hidden, true);
  assert.match(skeleton.textContent.innerHTML, /已完成/);
});

test('server error renders inline error card with retry and does not claim success', async () => {
  const { skeleton } = await runStream([{ type: 'error_message', content: 'Probe failed' }]);
  assert.equal(skeleton.connectingEl.hidden, true);
  assert.equal(skeleton.errorBox.hidden, false);
  assert.match(skeleton.errorBox.children[0].textContent, /未能完成.*Probe failed/);
});

test('mid-stream failure preserves partial answer alongside inline error card', async () => {
  const { skeleton } = await runStream([
    { type: 'ai_response', content: '已收到的前半段回答' },
    { type: 'error_message', content: 'Upstream dropped' },
  ]);
  assert.equal(skeleton.textContent.textContent, '已收到的前半段回答');
  assert.equal(skeleton.errorBox.hidden, false);
  assert.match(skeleton.errorBox.children[0].textContent, /已保留收到的部分回答.*Upstream dropped/);
});

test('EOF without final text or substantive results offers a retry error without leaving spinner', async () => {
  const { skeleton } = await runStream([{ type: 'tool_result', name: 'intent_classify', content: '{}' }], { sentinel: false });
  assert.equal(skeleton.connectingEl.hidden, true);
  assert.equal(skeleton.errorBox.hidden, false);
  assert.match(skeleton.errorBox.children[0].textContent, /未返回回复/);
});

test('stop cancels open stream, calls POST /stop without conversation header, and keeps received answer', { timeout: 2000 }, async () => {
  const { cancelled, skeleton, context, fetchCalls } = await runStream(
    [{ type: 'ai_response', content: '保留已经收到的回答' }],
    { close: false, sentinel: false, stop: true },
  );
  assert.equal(cancelled, true);
  assert.equal(skeleton.textContent.textContent, '保留已经收到的回答');
  assert.equal(skeleton.statusNotice.hidden, false);
  assert.equal(skeleton.statusNotice.textContent, '已停止生成');
  assert.match(context.chatFeedback.textContent, /已停止生成/);
  assert.equal(skeleton.errorBox.hidden, true, 'a user-requested stop does not offer a failure retry');
  assert.equal(context.activeRequest, null);
  assert.equal(context.isGenerating, false);
  const stopCall = fetchCalls.find(call => call.url === '/stop');
  assert.ok(stopCall, 'stop must notify POST /stop');
  assert.equal(stopCall.options.headers['makers-conversation-id'], undefined, '/stop must not carry makers-conversation-id header');
  assert.equal(JSON.parse(stopCall.options.body).conversation_id, 'test-ui-001');
});

test('server failure cannot be overwritten by a later answer event', async () => {
  const { skeleton } = await runStream([
    { type: 'error_message', content: 'Probe failed' },
    { type: 'ai_response', content: '错误的成功答案' },
  ]);
  assert.equal(skeleton.errorBox.hidden, false);
  assert.match(skeleton.errorBox.children[0].textContent, /未能完成/);
  assert.doesNotMatch(skeleton.textContent.textContent, /错误的成功答案/);
});

test('retry keeps the original question and screenshot attachments', async () => {
  const images = [{ name: 'brew-error.png', type: 'image/png', size: 12 }];
  const { skeleton, context, requestPayload, empty } = await runStream([{ type: 'error_message', content: 'temporary failure' }], { images });
  assert.equal(empty.hidden, true);
  assert.equal(requestPayload.images[0].name, 'brew-error.png');
  let retried;
  context.sendMessage = (text, retryImages) => { retried = { text, retryImages }; };
  skeleton.errorBox.children[1].listeners.click();
  assert.equal(retried.text, '检测镜像');
  assert.equal(retried.retryImages[0], images[0]);
});

test('reasoning remains separate from the streamed final answer and collapses cleanly once text starts', async () => {
  const { skeleton } = await runStream([
    { type: 'reasoning', content: '先检查配置。', response_id: 'first' },
    { type: 'reasoning', content: '再检查下载。', response_id: 'second' },
    { type: 'ai_response', content: '最终建议' },
  ], { split: true });
  assert.equal(skeleton.reasoningContent.textContent, '先检查配置。\n\n再检查下载。');
  assert.equal(skeleton.reasoningSection.hidden, false);
  assert.equal(skeleton.tracePanel.classList.contains('has-reasoning'), true);
  assert.equal(skeleton.traceRoot.hidden, false);
  assert.equal(skeleton.traceOpen, false, 'trace auto-collapses when answer starts streaming');
  assert.equal(skeleton.textContent.textContent, '最终建议');
});

test('direct streaming response keeps trace hidden and wraps user text in a user-bubble', async () => {
  const { skeleton, context } = await runStream([
    { type: 'ai_response', content: '恢复官方源步骤：' },
    { type: 'ai_response', content: '运行配置脚本。' },
  ], { split: true });
  assert.equal(skeleton.traceRoot.hidden, true, 'direct answer must not display an unnecessary trace box');
  assert.equal(skeleton.connectingEl.hidden, true);
  assert.equal(skeleton.textContent.textContent, '恢复官方源步骤：运行配置脚本。');
  const userRow = context.messagesContainer.children.find(child => child.className === 'message user');
  assert.ok(userRow, 'user message row should be appended');
  assert.match(userRow.innerHTML, /^<div class="user-bubble">.*<\/div>$/);
});

test('Enter sends message while Shift+Enter, Ctrl/Meta+Enter, and IME composition do not send', () => {
  let sentCount = 0;
  const chatInput = element();
  const context = vm.createContext({
    chatInput,
    sendBtn: element(),
    isGenerating: false,
    isStopping: false,
    activeRequest: null,
    sendMessage: () => { sentCount += 1; },
    updateSendState() {},
    requestStopAgent: async () => {},
  });
  vm.runInContext(keydownAndStopCode, context);
  const fire = (overrides) => {
    let prevented = false;
    chatInput.listeners.keydown({
      key: 'Enter',
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      isComposing: false,
      keyCode: 13,
      preventDefault() { prevented = true; },
      ...overrides,
    });
    return prevented;
  };

  assert.equal(fire({ shiftKey: true }), false);
  assert.equal(fire({ ctrlKey: true }), false);
  assert.equal(fire({ metaKey: true }), false);
  assert.equal(fire({ isComposing: true }), false);
  assert.equal(fire({ keyCode: 229 }), false);
  assert.equal(sentCount, 0);

  assert.equal(fire({}), true);
  assert.equal(sentCount, 1);
});

test('follow-ups wait for successful completion, reuse the conversation, and preserve drafts', async () => {
  const { skeleton, context, requestPayloads } = await runStream([
    { type: 'ai_response', content: '这条提醒只涉及旧的软件包。' },
    { type: 'suggest_actions', actions: [{ label: '先不处理可以吗？', prompt: '根据刚才的报告，现在不处理会有什么影响？' }] },
  ], { split: true });
  assert.equal(requestPayloads.length, 1, 'rendering actions must not send a message');
  const action = skeleton.bubble.children[0].children[0];
  assert.equal(action.textContent, '先不处理可以吗？');
  context.chatInput.value = '稍后要问的新问题';
  context.pendingImages = [{ name: 'unsent.png', size: 12, type: 'image/png' }];
  context.isGenerating = true;
  action.listeners.click();
  assert.equal(requestPayloads.length, 1, 'a busy conversation cannot send another follow-up');
  context.isGenerating = false;
  await action.listeners.click();
  assert.equal(requestPayloads.length, 2);
  assert.equal(requestPayloads[1].headers['makers-conversation-id'], requestPayloads[0].headers['makers-conversation-id']);
  assert.equal(requestPayloads[1].payload.message, '根据刚才的报告，现在不处理会有什么影响？');
  assert.deepEqual(requestPayloads[1].payload.images, []);
  assert.equal(context.chatInput.value, '稍后要问的新问题');
  assert.equal(context.pendingImages[0].name, 'unsent.png');
});

test('follow-ups validate payloads, bound their size, and use literal button text', async () => {
  const { skeleton } = await runStream([
    { type: 'ai_response', content: '回答' },
    {
      type: 'suggest_actions',
      actions: [
        null,
        { label: 1, prompt: 'x' },
        { label: '空', prompt: '  ' },
        { label: '太长', prompt: 'x'.repeat(401) },
        { label: 'x'.repeat(33), prompt: '过长标签' },
        { label: '<b>解释</b>', prompt: '继续解释' },
        { label: '重复', prompt: '继续解释' },
        { label: '第二项', prompt: '第二个问题' },
        { label: '第三项', prompt: '第三个问题' },
        { label: '第四项', prompt: '第四个问题' },
      ],
    },
  ]);
  const buttons = skeleton.bubble.children[0].children;
  assert.equal(buttons.length, 3);
  assert.equal(buttons[0].textContent, '<b>解释</b>');
  assert.equal(buttons[0].children.length, 0);
  for (const actions of [null, {}, 'invalid']) {
    const result = await runStream([{ type: 'ai_response', content: '回答' }, { type: 'suggest_actions', actions }]);
    assert.equal(result.skeleton.bubble.children.length, 0);
  }
});

test('failed, stopped, and incomplete streams never offer suggested follow-ups', { timeout: 2000 }, async () => {
  const events = [{ type: 'ai_response', content: '收到部分内容' }, { type: 'suggest_actions', actions: [{ label: '继续', prompt: '接着说' }] }];
  for (const [extra, options] of [[[{ type: 'error_message', content: 'failed' }], {}], [[], { stop: true, close: false, sentinel: false }], [[], { sentinel: false }]]) {
    const { skeleton } = await runStream([...events, ...extra], options);
    assert.equal(skeleton.bubble.children.some(child => child.className === 'answer-followups'), false);
  }
});

test('internal intent routing is silently ignored while useful tools remain visible', async () => {
  const { toolCalls, toolResults, statuses, skeleton } = await runStream([
    { type: 'thinking', content: '已收到问题，正在进行意图识别…' },
    { type: 'tool_call', name: 'intent_classify', arguments: '{}' },
    { type: 'tool_result', name: 'intent_classify', content: '{}' },
    { type: 'tool_call', name: 'analyze', arguments: '{}' },
    { type: 'tool_result', name: 'analyze', content: '{}' },
    { type: 'ai_response', content: '结论' },
  ]);
  assert.deepEqual(toolCalls, ['analyze']);
  assert.deepEqual(toolResults, ['analyze']);
  assert.equal(statuses.some(status => /意图|intent_classify|正在阅读你的问题/.test(status || '')), false);
  assert.equal(skeleton.steps.some(step => /正在阅读你的问题|意图/.test(step.label || '')), false);
});

test('new conversation resets id, guide mode, and session metrics, preserves drafts, and ignores clicks while busy', () => {
  let removals = 0;
  let metricsResetCount = 0;
  let guideResetCount = 0;
  const button = element(), feedback = element(), empty = element(), footer = element();
  const context = vm.createContext({
    isGenerating: true,
    isStopping: false,
    convId: 'old-id',
    sessionTurnStats: [{ totalTokens: 500 }],
    renderSessionMetricsBar(list) { if (list.length === 0) metricsResetCount += 1; },
    createConversationId: () => 'new-id',
    messagesContainer: { querySelectorAll: () => [{ remove() { removals++; } }, { remove() { removals++; } }] },
    activeToolCards: new Map([['old', {}]]),
    activeAssistantMessage: {},
    activeTextContent: {},
    activeUsageElement: {},
    currentToolName: 'analyze',
    diagnosticState: { analysis: { old: true }, fix: 'old' },
    chatFeedback: feedback,
    chatInput: { value: '未发送的问题', focus() {} },
    pendingImages: [{ name: 'unsent.png' }],
    document: { getElementById: id => ({ 'chat-new-conversation': button, 'chat-footer': footer, 'chat-empty': empty }[id]) },
    resetThinking() {},
    resetGlobalToolPanel() {},
    renderGlobalToolPanel() {},
    setPackageQueryMode() {},
    setGuideMode(mode) { if (mode === null) guideResetCount += 1; },
    scrollToLatest() {},
  });
  vm.runInContext(newConversationCode, context);
  button.listeners.click();
  assert.equal(context.convId, 'old-id');
  assert.equal(removals, 0);
  context.isGenerating = false;
  button.listeners.click();
  assert.equal(context.convId, 'new-id');
  assert.equal(removals, 2);
  assert.equal(context.sessionTurnStats.length, 0);
  assert.equal(metricsResetCount, 1);
  assert.equal(guideResetCount, 1);
  assert.equal(context.activeToolCards.size, 0);
  assert.equal(context.diagnosticState.analysis, null);
  assert.equal(context.chatInput.value, '未发送的问题');
  assert.equal(context.pendingImages[0].name, 'unsent.png');
  assert.equal(empty.hidden, false);
  assert.equal(footer.hidden, false);
  assert.match(feedback.textContent, /新对话.*已保留/);
});

test('follow-up and new-conversation buttons reflect the current request busy and stopping state', () => {
  const buttons = [element(), element()];
  const context = vm.createContext({
    isGenerating: true,
    isStopping: false,
    chatInput: { value: '草稿' },
    pendingImages: [],
    sendBtn: element(),
    UI_ICONS: { Square: 'stop', ArrowUp: 'send' },
    document: { querySelectorAll: () => buttons },
  });
  vm.runInContext(updateSendStateCode, context);
  context.updateSendState();
  assert.ok(buttons.every(button => button.disabled));
  assert.equal(context.sendBtn.disabled, false);
  context.isStopping = true;
  context.updateSendState();
  assert.equal(context.sendBtn.disabled, true);
  context.isGenerating = false;
  context.isStopping = false;
  context.updateSendState();
  assert.ok(buttons.every(button => !button.disabled));
});

test('diagnostic cards present impact and action before technical details and escape report content', () => {
  const container = element();
  const context = vm.createContext({
    window: {},
    diagnosticState: {
      fix: '',
      analysis: {
        scope: 'provided_text',
        doctor: { assessment: { installation_impact: '仅影响这个软件的安装', action_required: '安装这个软件前处理' } },
        issues: [{
          title: '旧软件',
          severity: 'warning',
          message: '详情说明',
          impact_scope: '仅 <script>old-tool</script>',
          installation_impact: '其他软件未见直接影响',
          action_required: '暂时不用删除',
          suggestion: '查看详情',
        }],
      },
    },
    escapeHtml: text => String(text).replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
    parseMarkdown: text => text,
    scrollToLatest() {},
  });
  vm.runInContext(richCardsCode, context);
  context.renderDiagnosticRichContent(container);
  assert.ok(container.innerHTML.indexOf('先看对安装软件的影响') < container.innerHTML.indexOf('仅分析已提供'));
  assert.ok(container.innerHTML.indexOf('影响范围') < container.innerHTML.indexOf('查看原始提示'));
  assert.match(container.innerHTML, /能安装软件吗？.*仅影响这个软件的安装/);
  assert.match(container.innerHTML, /现在需要处理吗？.*安装这个软件前处理/);
  assert.match(container.innerHTML, /安装软件.*其他软件未见直接影响/);
  assert.match(container.innerHTML, /是否需要处理.*暂时不用删除/);
  assert.doesNotMatch(container.innerHTML, /<script>/);
});

test('markdown fallback escapes raw HTML and opens external links safely', () => {
  const context = vm.createContext({
    document: {
      createElement: () => ({
        _t: '',
        set textContent(v) { this._t = String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); },
        get innerHTML() { return this._t; },
      }),
      addEventListener() {},
    },
    console,
  });
  vm.runInContext(markdownCode, context);
  const rendered = context.parseMarkdown('<script>alert(1)</script>\n\n[Homebrew](https://brew.sh)\n\n```bash\nbrew --version\n```');
  assert.doesNotMatch(rendered, /<script>/);
  assert.match(rendered, /target="_blank" rel="noopener noreferrer" data-external-link="true"/);
  assert.match(rendered, /code-snippet-bar/);
  assert.match(rendered, /code-copy-btn/);
});

test('completed diagnosis reveals the conclusion after follow-up buttons are rendered', async () => {
  const { context, skeleton } = await runStream([
    { type: 'tool_result', name: 'analyze', content: '{"issues":[]}' },
    { type: 'ai_response', content: '能继续安装其他软件。\n\n具体解释和后续步骤。' },
    { type: 'suggest_actions', actions: [{ label: '先不处理可以吗？', prompt: '不处理会有什么影响？' }] },
  ], { viewport: {} });
  assert.equal(skeleton.textContent.actionsAtMeasurement, 1, 'measure after rendering follow-ups');
  assert.equal(context.messagesContainer.scrollTop, 468, 'align the conclusion with 12 px breathing room inside the bordered viewport');
  assert.equal(context.followLatest, false, 'hold the conclusion instead of jumping back to the end');
  assert.equal(context.jumpLatest.hidden, false, 'the user can still jump to the latest content');
});

test('diagnosis completion preserves a manual scroll position and ordinary conversations keep their scroll behavior', async () => {
  const events = [{ type: 'tool_result', name: 'analyze', content: '{}' }, { type: 'ai_response', content: '诊断结论' }];
  const manual = await runStream(events, { viewport: { scrollTop: 210 }, following: false });
  assert.equal(manual.context.messagesContainer.scrollTop, 210);
  assert.equal(manual.skeleton.textContent.actionsAtMeasurement, undefined);
  const ordinary = await runStream([{ type: 'ai_response', content: 'Homebrew 是一个软件包管理器。' }], { viewport: {} });
  assert.equal(ordinary.context.messagesContainer.scrollTop, 960);
  assert.equal(ordinary.context.followLatest, true);
  const short = await runStream(events, { viewport: { scrollHeight: 500, scrollTop: 260 } });
  assert.equal(short.context.messagesContainer.scrollTop, 260, 'do not scroll beyond the available content');
  assert.equal(short.context.jumpLatest.hidden, true);
});

test('unfinished, failed, and stopped diagnostics do not trigger conclusion scrolling', { timeout: 2000 }, async () => {
  const events = [{ type: 'tool_result', name: 'analyze', content: '{}' }, { type: 'ai_response', content: '部分诊断结论' }];
  for (const [extra, options] of [[[{ type: 'error_message', content: 'failed' }], {}], [[], { sentinel: false }], [[], { sentinel: false, close: false, stop: true }]]) {
    const { context, skeleton } = await runStream([...events, ...extra], { viewport: {}, ...options });
    assert.equal(context.messagesContainer.scrollTop, 960);
    assert.equal(skeleton.textContent.actionsAtMeasurement, undefined);
  }
  const partial = await runStream([{ type: 'tool_result', name: 'analyze', partial: true, content: '{}' }, { type: 'ai_response', content: '继续等待' }], { viewport: {} });
  assert.equal(partial.context.messagesContainer.scrollTop, 960);
});
