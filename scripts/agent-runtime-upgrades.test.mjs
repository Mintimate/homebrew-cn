import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequestPost as stopPost } from '../agents/stop/index.ts';
import { onRequestPost as chatPost } from '../agents/chat/index.ts';
import { HOMEBREW_MIRROR_TARGETS } from '../agents/chat/_tools.ts';
import { createSSEResponse, sseEvent } from '../agents/_shared.ts';

const baseEnv = {
  AI_GATEWAY_API_KEY: 'test-only-key',
  AI_GATEWAY_BASE_URL: 'https://example.invalid/v1',
  AI_GATEWAY_MODEL: '@makers/deepseek-v4-flash',
};

function parseEvents(text) {
  return text
    .split('\n')
    .filter(line => line.startsWith('data: ') && !line.includes('[DONE]'))
    .map(line => JSON.parse(line.slice(6)));
}

function sseChunks(chunks) {
  const payload = chunks.map(c => `data: ${JSON.stringify(c)}\n\n`).join('') + 'data: [DONE]\n\n';
  return new Response(payload, { headers: { 'Content-Type': 'text/event-stream' } });
}

test('POST /stop validates conversation_id, supports body-only Makers convention, and rejects mismatched header', async () => {
  const invalid = await stopPost({ request: { body: { conversation_id: 'bad' } } });
  assert.equal(invalid.status, 400);

  const mismatched = await stopPost({
    conversation_id: 'conv-other-1234',
    request: { body: { conversation_id: 'conv-valid-1234' } },
  });
  assert.equal(mismatched.status, 400);

  let abortedId = null;
  const ok = await stopPost({
    request: { body: { conversation_id: 'conv-valid-1234' } },
    utils: {
      async abortActiveRun(id) {
        abortedId = id;
        return { aborted: true };
      },
    },
  });
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.equal(abortedId, 'conv-valid-1234');
  assert.equal(body.status, 'aborting');
  assert.equal(body.aborted, true);

  const idle = await stopPost({
    request: { body: { conversation_id: 'conv-idle-5678' } },
    utils: { async abortActiveRun() { return { aborted: false }; } },
  });
  assert.equal((await idle.json()).status, 'idle');
});

test('POST /chat returns 413 for oversized payloads and 503 when gateway configuration is unavailable', async () => {
  const oversized = await chatPost({
    request: {
      body: { message: 'x'.repeat(24_001) },
      headers: { 'makers-conversation-id': 'conv-oversize-01' },
    },
    env: baseEnv,
  });
  assert.equal(oversized.status, 413);

  const missingEnv = await chatPost({
    request: {
      body: { message: 'Homebrew 怎么安装？' },
      headers: { 'makers-conversation-id': 'conv-missing-env' },
    },
    env: {},
  });
  assert.equal(missingEnv.status, 503);
});

test('POST /chat streams ordinary questions in a single pass with no blocking classifier or pre-model thinking noise', async (t) => {
  const requests = [];
  const chunk = (delta, finish_reason = null, usage = undefined) => ({
    id: 'resp-direct-1',
    object: 'chat.completion.chunk',
    created: 1,
    model: '@makers/deepseek-v4-flash',
    choices: [{ index: 0, delta, finish_reason }],
    ...(usage ? { usage } : {}),
  });

  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const req = JSON.parse(init.body);
    requests.push(req);
    return sseChunks([
      chunk({ role: 'assistant', content: '恢复官方源' }),
      chunk({ content: '可以重新运行配置脚本。' }),
      chunk({}, 'stop', { prompt_tokens: 120, completion_tokens: 18, total_tokens: 138 }),
    ]);
  });

  const response = await chatPost({
    request: {
      body: { message: '如何恢复官方源？' },
      headers: { 'makers-conversation-id': 'conv-restore-stream-1' },
    },
    env: baseEnv,
  });

  assert.equal(response.status, 200);
  const events = parseEvents(await response.text());
  assert.equal(requests.length, 1, 'must complete in a single streaming LLM pass');
  assert.equal(requests[0].stream, true);
  assert.deepEqual(requests[0].thinking, { type: 'disabled' }, 'ordinary prompt disables slow thinking mode for fast TTFT');

  assert.equal(events.some(e => e.type === 'thinking'), false, 'no noisy pre-model thinking banner');
  assert.equal(events.some(e => e.name === 'intent_classify'), false, 'no internal intent_classify event');
  const answers = events.filter(e => e.type === 'ai_response');
  assert.equal(answers.length, 2, 'tokens arrive incrementally');
  assert.equal(answers.map(e => e.content).join(''), '恢复官方源可以重新运行配置脚本。');
  const usage = events.find(e => e.type === 'usage');
  assert.equal(usage?.total_tokens, 138);
});

test('POST /chat answers a missing brew symptom without tools or access to the sandbox', async (t) => {
  let requests = 0;
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const request = JSON.parse(init.body);
    requests++;
    assert.deepEqual(request.tools ?? [], []);
    return sseChunks([{
      id: 'resp-brew-missing',
      object: 'chat.completion.chunk',
      created: 1,
      model: '@makers/deepseek-v4-flash',
      choices: [{ index: 0, delta: { role: 'assistant', content: '你用的是 macOS 还是 Linux？' }, finish_reason: 'stop' }],
    }]);
  });

  for (const message of ['找不到 brew 命令，应该如何排查？', 'zsh: command not found: brew']) {
    const response = await chatPost({
      conversation_id: 'conv-brew-missing',
      request: { body: { message } },
      env: baseEnv,
      get sandbox() { throw new Error('Brew troubleshooting must not access the sandbox'); },
    });
    const events = parseEvents(await response.text());
    assert.deepEqual(events.map(event => event.type).filter(type => type !== 'usage'), ['ai_response'], message);
  }
  assert.equal(requests, 2);
});

test('POST /chat enables and forwards streaming reasoning deltas separately for multi-line error logs', async (t) => {
  const requests = [];
  const chunk = (delta, finish_reason = null) => ({
    id: 'resp-reason-1',
    object: 'chat.completion.chunk',
    created: 1,
    model: '@makers/deepseek-v4-flash',
    choices: [{ index: 0, delta, finish_reason }],
  });

  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const req = JSON.parse(init.body);
    requests.push(req);
    return sseChunks([
      chunk({ role: 'assistant', reasoning_content: '先分析 SSL 错误原因。' }),
      chunk({ content: '建议检查系统证书与代理设置。' }),
      chunk({}, 'stop'),
    ]);
  });

  const multiLineError = [
    '$ brew update',
    'fatal: unable to access https://github.com/Homebrew/brew/:',
    'SSL_ERROR_SYSCALL in connection to github.com:443',
    'Error: Failure while executing; git pull exited with 128.',
  ].join('\n');

  const response = await chatPost({
    request: {
      body: { message: multiLineError },
      headers: { 'makers-conversation-id': 'conv-reasoning-1' },
    },
    env: baseEnv,
  });

  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Type') || '', /text\/event-stream; charset=utf-8/);
  assert.match(response.headers.get('Cache-Control') || '', /no-transform/);
  const events = parseEvents(await response.text());
  assert.equal(requests.length, 1);
  assert.equal(requests[0].stream, true);
  assert.deepEqual(requests[0].thinking, { type: 'enabled' });

  const reasoning = events.filter(e => e.type === 'reasoning');
  const answers = events.filter(e => e.type === 'ai_response');
  assert.equal(reasoning.length, 1);
  assert.equal(reasoning[0].content, '先分析 SSL 错误原因。');
  assert.equal(reasoning[0].response_id, 'resp-reason-1');
  assert.equal(answers.map(e => e.content).join(''), '建议检查系统证书与代理设置。');
});

test('POST /chat streams live partial mirror_probe_deep updates during single-pass tool execution', async (t) => {
  let turn = 0;
  let sandboxReads = 0;
  const probedTargets = [];
  const pendingProbe = Promise.withResolvers();
  const chunk = (delta, finish_reason = null) => ({
    id: `resp-mirror-${turn}`,
    object: 'chat.completion.chunk',
    created: 1,
    model: '@makers/deepseek-v4-flash',
    choices: [{ index: 0, delta, finish_reason }],
  });

  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(String(url), `${baseEnv.AI_GATEWAY_BASE_URL}/chat/completions`);
    const req = JSON.parse(init.body);
    assert.equal(req.stream, true);
    turn += 1;
    if (turn === 1) {
      assert.equal(sandboxReads, 0, 'building a mirror request must not read the sandbox');
      assert.deepEqual(req.tools.map(entry => entry.function.name), ['mirror_probe_deep']);
      assert.deepEqual(req.tools[0].function.parameters.properties, {});
      return sseChunks([
        chunk({
          role: 'assistant',
          tool_calls: [{
            index: 0,
            id: 'call_mirror_1',
            type: 'function',
            function: { name: 'mirror_probe_deep', arguments: '{}' },
          }],
        }),
        chunk({}, 'tool_calls'),
      ]);
    }
    return sseChunks([
      chunk({ role: 'assistant', content: '中科大镜像已同步，' }),
      chunk({ content: '建议优先试用，云端延迟不代表本机速度。' }),
      chunk({}, 'stop'),
    ]);
  });

  const response = await chatPost({
    request: {
      body: { message: '运行在线镜像检测' },
      headers: { 'makers-conversation-id': 'conv-mirror-live-1' },
    },
    env: baseEnv,
    get sandbox() {
      sandboxReads++;
      return {
        commands: {
          async run(command) {
            const target = Object.entries(HOMEBREW_MIRROR_TARGETS).find(([, url]) => command.includes(url));
            assert.ok(target, 'sandbox probe must use a built-in mirror');
            const [name, url] = target;
            probedTargets.push(url);
            if (name.startsWith('TUNA')) await pendingProbe.promise;
            return { stdout: JSON.stringify({
              name, git_ok: true, http_status: 200, latency_ms: 42, ssl_ok: true,
              commit_hash: 'a'.repeat(40), commit_ref: 'refs/heads/main', error: null,
            }) };
          },
        },
      };
    },
  });

  assert.equal(response.status, 200);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const events = [];
  try {
    while (!events.some(event => event.partial)) {
      const next = await reader.read();
      assert.equal(next.done, false, 'the stream must publish a partial result before the delayed probe finishes');
      events.push(...parseEvents(decoder.decode(next.value)));
    }
    assert.equal(turn, 1);
    assert.equal(sandboxReads, 1);
  } finally {
    pendingProbe.resolve();
  }
  for (;;) {
    const next = await reader.read();
    if (next.done) break;
    events.push(...parseEvents(decoder.decode(next.value)));
  }
  assert.deepEqual(probedTargets.sort(), Object.values(HOMEBREW_MIRROR_TARGETS).sort());
  const toolCalls = events.filter(e => e.type === 'tool_call');
  const partialResults = events.filter(e => e.type === 'tool_result' && e.partial === true);
  const finalResults = events.filter(e => e.type === 'tool_result' && !e.partial);
  const answers = events.filter(e => e.type === 'ai_response');

  assert.equal(toolCalls.length, 1);
  assert.equal(toolCalls[0].name, 'mirror_probe_deep');
  assert.ok(partialResults.length >= 1, 'live partial mirror results stream before tool completion');
  assert.equal(finalResults.length, 1);
  assert.equal(finalResults[0].name, 'mirror_probe_deep');
  assert.equal(JSON.parse(finalResults[0].content).report.find(entry => entry.name.startsWith('USTC')).sync_status, 'synced');
  assert.equal(answers.map(e => e.content).join(''), '中科大镜像已同步，建议优先试用，云端延迟不代表本机速度。');
});

test('createSSEResponse propagates reader cancellation to the generator AbortSignal', async () => {
  let generatorAborted = false;
  let resumeWaiter;
  const response = createSSEResponse(async function* (signal) {
    signal.addEventListener('abort', () => {
      generatorAborted = true;
      resumeWaiter?.();
    }, { once: true });
    yield sseEvent({ type: 'ai_response', content: 'start' });
    await new Promise(resolve => { resumeWaiter = resolve; });
  });

  const reader = response.body.getReader();
  const first = await reader.read();
  assert.equal(first.done, false);
  await reader.cancel('client-stop');
  assert.equal(generatorAborted, true);
});
