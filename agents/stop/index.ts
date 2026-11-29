import { jsonResponse } from '../_shared';

const CONVERSATION_ID_RE = /^[\w.-]{6,64}$/;

export async function onRequestPost(context: any) {
  const conversationId = context.request?.body?.conversation_id;
  if (typeof conversationId !== 'string' || !CONVERSATION_ID_RE.test(conversationId)) {
    return jsonResponse({ error: "A valid 'conversation_id' is required" }, 400);
  }

  const headerConversationId = typeof context.conversation_id === 'string' && context.conversation_id.trim()
    ? context.conversation_id.trim()
    : undefined;
  if (headerConversationId && headerConversationId !== conversationId) {
    return jsonResponse({ error: 'Conversation ID must match the request header' }, 400);
  }

  const abortActiveRun = context.utils?.abortActiveRun;
  if (typeof abortActiveRun !== 'function') {
    return jsonResponse({
      status: 'idle',
      conversation_id: conversationId,
      aborted: false,
    });
  }

  const result = await abortActiveRun(conversationId);
  return jsonResponse({
    status: result?.aborted ? 'aborting' : 'idle',
    conversation_id: conversationId,
    ...result,
  });
}
