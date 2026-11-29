import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequestPost as stopPost } from '../agents/stop/index.ts';
import { onRequestPost as chatPost } from '../agents/chat/index.ts';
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

test('POST /chat forwards streaming reasoning deltas separately from answer text', async (t) => {
  const chunk = (delta, finish_reason = null) => ({
    id: 'resp-reason-1',
    object: 'chat.completion.chunk',
    created: 1,
    model: '@makers/deepseek-v4-flash',
    choices: [{ index: 0, delta, finish_reason }],
  });

  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const req = JSON.parse(init.body);
    if (!req.stream) {
      return Response.json({
        id: 'intent',
        object: 'chat.completion',
        choices: [{
          index: 0,
          finish_reason: 'stop',
          message: {
            role: 'assistant',
            content: JSON.stringify({
              is_homebrew_related: true,
              needs_sandbox: false,
              route: 'general_homebrew',
              reason: 'test',
            }),
          },
        }],
      });
    }
    const stream = [
      chunk({ role: 'assistant', reasoning_content: '先分析 SSL 错误原因。' }),
      chunk({ content: '建议检查系统证书与代理设置。' }),
      chunk({}, 'stop'),
    ].map(c => `data: ${JSON.stringify(c)}\n\n`).join('') + 'data: [DONE]\n\n';
    return new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } });
  });

  const response = await chatPost({
    request: {
      body: { message: 'brew update failed with SSL error 为什么？' },
      headers: { 'makers-conversation-id': 'conv-reasoning-1' },
    },
    env: baseEnv,
  });

  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Type') || '', /text\/event-stream; charset=utf-8/);
  assert.match(response.headers.get('Cache-Control') || '', /no-transform/);
  const events = parseEvents(await response.text());
  const reasoning = events.filter(e => e.type === 'reasoning');
  const answers = events.filter(e => e.type === 'ai_response');
  assert.equal(reasoning.length, 1);
  assert.equal(reasoning[0].content, '先分析 SSL 错误原因。');
  assert.equal(reasoning[0].response_id, 'resp-reason-1');
  assert.equal(answers.map(e => e.content).join(''), '建议检查系统证书与代理设置。');
});

test('createSSEResponse propagates reader cancellation to the generator AbortSignal', async () => {
  let generatorAborted = false;
  let resumeWaiter;
  const response = createSSEResponse(async function* (signal) {
    signal.addEventListener('abort', () => {
      generatorAborted = true;
      resumeWaiter?.();
    }, { once: true });
    yield sseEvent({ type: 'thinking', content: 'start' });
    await new Promise(resolve => { resumeWaiter = resolve; });
  });

  const reader = response.body.getReader();
  const first = await reader.read();
  assert.equal(first.done, false);
  await reader.cancel('client-stop');
  assert.equal(generatorAborted, true);
});
