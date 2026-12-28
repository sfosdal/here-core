const SHARED = { 'access-control-allow-origin': '*', 'cache-control': 'max-age=600' };

function withShared(res) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(SHARED)) out.headers.set(k, v);
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      url.protocol = 'https:';
      return withShared(new Response(null, { status: 301, headers: { location: url.href } }));
    }
    const tries = url.pathname.endsWith('/') ? [url.pathname + 'index.html'] : [url.pathname + '.html', url.pathname + '/index.html'];
    for (const path of tries) {
      const res = await env.ASSETS.fetch(new Request(new URL(path, url), request));
      if (res.status === 200) {
        if (!url.pathname.endsWith('/') && path.endsWith('/index.html')) return withShared(Response.redirect(new URL(url.pathname + '/' + url.search, url), 301));
        return withShared(res);
      }
    }
    const own = await env.ASSETS.fetch(new Request(new URL('/404.html', url)));
    if (own.status === 200) return withShared(new Response(own.body, { status: 404, headers: own.headers }));
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' } });
  },
};
