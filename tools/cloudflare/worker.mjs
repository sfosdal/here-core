export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const tries = url.pathname.endsWith('/') ? [url.pathname + 'index.html'] : [url.pathname + '.html', url.pathname + '/index.html'];
    for (const path of tries) {
      const res = await env.ASSETS.fetch(new Request(new URL(path, url), request));
      if (res.status === 200) {
        if (!url.pathname.endsWith('/') && path.endsWith('/index.html')) return Response.redirect(new URL(url.pathname + '/' + url.search, url), 301);
        return res;
      }
    }
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};
