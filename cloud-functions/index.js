import { renderPage } from './templates/layout.js';

// EdgeOne Pages Node Functions 入口
// 对应路由: /
export function onRequest(context) {
  const html = renderPage({
    umamiScriptUrl: context?.env?.UMAMI_SCRIPT_URL,
    umamiWebsiteId: context?.env?.UMAMI_WEBSITE_ID,
  });

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
