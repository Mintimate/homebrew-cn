import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTracingDisabled } from '@openai/agents';
import { __agentTestHooks as hooks, onRequestPost } from '../agents/chat/index.ts';
import { analyzeHomebrewText, combineConfigurationReports } from '../agents/chat/_tools.ts';

setTracingDisabled(true);
const env = {
  AI_GATEWAY_API_KEY: 'test-only-key',
  AI_GATEWAY_BASE_URL: 'https://example.invalid/v1',
  AI_GATEWAY_MODEL: 'test-model',
};
const report = 'brew doctor\nWarning: The following taps are not trusted:\n  vendor/tap';
const originReport = 'Warning: The current git origin is:\n  https://mirrors.ustc.edu.cn/brew.git';
const history = [
  { role: 'user', content: report },
  { role: 'assistant', content: '只影响这个第三方仓库的软件。' },
];

function sessionFixture(initial = []) {
  const items = [...initial];
  return {
    items,
    async getSessionId() { return 'conversation-fixture'; },
    async getItems(limit) { return limit ? items.slice(-limit) : [...items]; },
    async addItems(next) { items.push(...next); },
    async popItem() { return items.pop(); },
    async clearSession() { items.length = 0; },
  };
}

function parseStream(text) {
  return text
    .split('\n')
    .filter(line => line.startsWith('data: ') && !line.includes('[DONE]'))
    .map(line => JSON.parse(line.slice(6)));
}

function sseResponse(deltas, finishReason = 'stop') {
  const chunk = (delta, finish_reason = null) => ({
    id: 'test-stream',
    object: 'chat.completion.chunk',
    created: 1,
    model: 'test-model',
    choices: [{ index: 0, delta, finish_reason }],
  });
  const body = [...deltas.map(d => chunk(d)), chunk({}, finishReason)]
    .map(item => `data: ${JSON.stringify(item)}\n\n`)
    .join('') + 'data: [DONE]\n\n';
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } });
}

async function request(message, session, extra = {}) {
  const response = await onRequestPost({
    request: {
      body: { message, ...extra },
      headers: { 'makers-conversation-id': 'test-conversation' },
    },
    env,
    store: { openaiSession: () => session },
    sandbox: { runCode() { throw new Error('No cloud probe expected'); } },
  });
  return parseStream(await response.text());
}

test('every known Doctor warning exposes scope, installation impact and action timing; unknown and errors do not reassure', () => {
  for (const heading of [
    'The current git origin is:',
    "Your Homebrew's prefix is not /opt/homebrew.",
    'Some installed casks are deprecated or disabled.',
    'Some installed kegs have no formulae!',
    'Some installed formulae are deprecated or disabled.',
    'Unbrewed dylibs were found in /usr/local/lib.',
    'The following taps are not trusted:',
  ]) {
    const result = analyzeHomebrewText(`brew doctor\nWarning: ${heading}\n  example`);
    const issue = result.issues[0];
    assert.ok(issue.impact_scope && issue.installation_impact && issue.action_required, heading);
    assert.ok(result.doctor.assessment.installation_impact);
  }
  const unknown = analyzeHomebrewText('brew doctor\nWarning: new diagnostic type');
  assert.match(unknown.doctor.assessment.installation_impact, /不能|尚未/);
  assert.doesNotMatch(unknown.doctor.assessment.installation_impact, /可以继续安装/);
  const error = analyzeHomebrewText(`${originReport}\nError: failed to complete checks`);
  assert.match(error.doctor.assessment.action_required, /优先.*错误/);
  for (const text of [
    'Your system is ready to brew.\ncommand not found: brew',
    `${originReport}\nfatal: unable to access remote`,
    'Your system is ready to brew.\nerror: download failed',
  ]) {
    const mixed = analyzeHomebrewText(text);
    assert.equal(mixed.doctor.ready, false);
    assert.ok(mixed.issues.some(issue => issue.severity === 'error'));
    assert.doesNotMatch(mixed.doctor.assessment.installation_impact, /可以继续安装/);
  }
});

test('session history reader extracts compact SDK messages and ignores tool items', async () => {
  const session = sessionFixture([
    { role: 'user', content: report },
    { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: '已解释' }] },
    { type: 'function_call', name: 'ignored' },
  ]);
  const messages = await hooks.sessionItemsToMessages(session);
  assert.equal(messages.length, 2);
  assert.match(messages[0].content, /vendor\/tap/);
  assert.equal(messages[1].content, '已解释');
});

test('separately supplied configuration reports are compared with source labels and provenance', () => {
  const previous = '[desktop]\nHOMEBREW_PREFIX: /opt/homebrew\nHOMEBREW_API_DOMAIN: https://desktop.example/api';
  const current = '[terminal]\nHOMEBREW_PREFIX: /opt/homebrew\nHOMEBREW_API_DOMAIN: https://terminal.example/api';
  const combined = analyzeHomebrewText(combineConfigurationReports(current, previous));
  assert.equal(combined.configuration.rows.find(row => row.key === 'HOMEBREW_API_DOMAIN').status, 'different');
  assert.equal(combineConfigurationReports('Your system is ready to brew.', report), 'Your system is ready to brew.');
  assert.equal(hooks.findPreviousReport([...history, { role: 'user', content: '换个问题，安装 Git' }]), undefined);
  assert.equal(hooks.findPreviousReport([...history, { role: 'user', content: '好了' }]), undefined);
  assert.equal(hooks.findPreviousReport([...history, { role: 'user', content: '好的' }]), report);
  const withFile = previous + '\n[/opt/homebrew/etc/homebrew/brew.env]\nHOMEBREW_API_DOMAIN=https://desktop.example/api';
  const provenance = analyzeHomebrewText(combineConfigurationReports(current, withFile));
  assert.deepEqual(
    provenance.configuration.rows.find(row => row.key === 'HOMEBREW_API_DOMAIN').candidate_sources,
    ['/opt/homebrew/etc/homebrew/brew.env'],
  );
});

test('a long chain of contextual follow-ups retains the active report in bounded model history', () => {
  const old = [
    { type: 'message', role: 'user', content: report },
    { type: 'message', role: 'assistant', content: 'assessment' },
  ];
  for (let i = 0; i < 6; i++) {
    old.push({ role: 'user', content: '解释简单一点' }, { role: 'assistant', content: `explanation ${i}` });
  }
  const retained = hooks.limitSessionHistory(old, [{ role: 'user', content: '那它会影响安装吗？' }]);
  assert.equal(retained[0].content, report);
  assert.ok(retained.length <= 11);
  assert.equal(hooks.limitSessionHistory(old, [{ role: 'user', content: '换个问题' }]).length, 9);
});

test('Doctor diagnosis streams through analyze tool, emits follow-ups, and preserves context on follow-up questions', async (t) => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const body = JSON.parse(init.body);
    assert.equal(body.stream, true, 'every model call must stream');
    requests.push(body);
    if (requests.length === 1) {
      return sseResponse([
        {
          role: 'assistant',
          tool_calls: [{
            index: 0,
            id: 'call_analyze_1',
            type: 'function',
            function: { name: 'analyze', arguments: JSON.stringify({ text: report }) },
          }],
        },
      ], 'tool_calls');
    }
    if (requests.length === 2) {
      return sseResponse([
        { role: 'assistant', content: '**是否影响安装软件：**仅影响 vendor/tap 中的软件，' },
        { content: '其他官方软件一般不受影响。' },
      ]);
    }
    return sseResponse([
      { role: 'assistant', content: '根据上一份报告，这条提示只涉及那个第三方仓库，可以继续安装其他官方软件。' },
    ]);
  });

  const session = sessionFixture();
  const first = await request(report, session);
  const analyzeResult = first.find(event => event.type === 'tool_result' && event.name === 'analyze');
  assert.ok(analyzeResult, 'analyze tool result must be emitted');
  assert.equal(JSON.parse(analyzeResult.content).doctor.warning_count, 1);

  const actions = first.find(event => event.type === 'suggest_actions')?.actions;
  assert.equal(actions?.length, 3);
  assert.ok(actions.every(action => action.label && action.prompt));

  const second = await request('那现在还能安装软件吗？', session);
  assert.equal(requests.length, 3, 'follow-up streams directly in 1 LLM call');
  assert.equal(second.some(event => event.type === 'tool_call'), false);
  assert.match(second.filter(e => e.type === 'ai_response').map(e => e.content).join(''), /根据上一份报告/);
  assert.match(JSON.stringify(requests[2].messages), /vendor\/tap/);
});

test('two-turn desktop then terminal configuration reports merge automatically inside analyze tool', async (t) => {
  const previous = '[desktop]\nHOMEBREW_PREFIX: /opt/homebrew\nHOMEBREW_API_DOMAIN: https://desktop.example/api';
  const current = '[terminal]\nHOMEBREW_PREFIX: /opt/homebrew\nHOMEBREW_API_DOMAIN: https://terminal.example/api';

  const requests = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const body = JSON.parse(init.body);
    requests.push(body);
    if (requests.length === 1) {
      return sseResponse([
        {
          role: 'assistant',
          tool_calls: [{
            index: 0,
            id: 'call_analyze_merge',
            type: 'function',
            function: { name: 'analyze', arguments: JSON.stringify({ text: current }) },
          }],
        },
      ], 'tool_calls');
    }
    return sseResponse([
      { role: 'assistant', content: '已结合两次提供的信息对照完毕，两端的软件目录下载地址不同。' },
    ]);
  });

  const session = sessionFixture([
    { type: 'message', role: 'user', content: previous },
    { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: '收到桌面版信息，请再提供终端信息。' }] },
  ]);

  const events = await request(current, session);
  const analyzeEvent = events.find(event => event.type === 'tool_result' && event.name === 'analyze');
  assert.ok(analyzeEvent);
  const parsed = JSON.parse(analyzeEvent.content);
  assert.equal(parsed.configuration.rows.find(row => row.key === 'HOMEBREW_API_DOMAIN').status, 'different');
  assert.ok(events.some(event => event.type === 'suggest_actions'));
});

test('greetings and casual messages stream directly in a single pass without calling tools', async (t) => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const body = JSON.parse(init.body);
    requests.push(body);
    return sseResponse([{ role: 'assistant', content: '你好！我是 Homebrew 助手，有什么可以帮你的？' }]);
  });

  const session = sessionFixture();
  const events = await request('你好', session);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].stream, true);
  assert.equal(events.some(event => event.type === 'tool_call'), false);
  assert.match(events.filter(e => e.type === 'ai_response').map(e => e.content).join(''), /Homebrew 助手/);
});
