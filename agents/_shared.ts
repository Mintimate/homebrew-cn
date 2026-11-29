export function createLogger(name: string) {
  return {
    log(...args: unknown[]) {
      console.log(`[${name}][${new Date().toISOString()}]`, ...args);
    },
    error(...args: unknown[]) {
      console.error(`[${name}][${new Date().toISOString()}]`, ...args);
    },
  };
}

export function sseEvent(data: Record<string, unknown>): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
  });
}

export function createSSEResponse(
  generator: (signal: AbortSignal) => AsyncGenerator<string>,
  requestSignal?: AbortSignal,
): Response {
  const encoder = new TextEncoder();
  const cancellation = new AbortController();
  const signal = requestSignal
    ? AbortSignal.any([requestSignal, cancellation.signal])
    : cancellation.signal;

  const readableStream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const closeStream = () => {
        if (closed) return;
        closed = true;
        try {
          controller.close();
        } catch {
          // Stream may already be closed or cancelled.
        }
      };
      const send = (chunk: string) => {
        if (!signal.aborted && !closed) {
          controller.enqueue(encoder.encode(chunk));
        }
      };
      const heartbeat = setInterval(() => {
        try {
          send(sseEvent({ type: 'ping', ts: Date.now() }));
        } catch {
          clearInterval(heartbeat);
        }
      }, 5_000);
      const onAbort = () => {
        clearInterval(heartbeat);
        if (!cancellation.signal.aborted) {
          closeStream();
        }
      };
      signal.addEventListener('abort', onAbort, { once: true });

      try {
        if (signal.aborted) {
          onAbort();
          return;
        }
        for await (const chunk of generator(signal)) {
          if (signal.aborted) break;
          send(chunk);
        }
      } catch (error) {
        const err = error as Error;
        if (!signal.aborted && err.name !== 'AbortError' && !err.message?.includes('terminated')) {
          send(sseEvent({ type: 'error_message', content: err.message }));
        }
      } finally {
        clearInterval(heartbeat);
        signal.removeEventListener('abort', onAbort);
        if (!signal.aborted) {
          send('data: [DONE]\n\n');
          closeStream();
        }
      }
    },
    cancel(reason) {
      cancellation.abort(reason);
    },
  });

  return new Response(readableStream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
      'X-Homebrew-CN-Agent-Runtime': 'skill-v1',
    },
  });
}

export function truncateText(value: unknown, maxLength: number): string {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (!text) return '';
  return text.length <= maxLength ? text : `${text.slice(0, maxLength)}...`;
}
