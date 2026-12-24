// Edge guard: turns away AI crawlers, scrapers and hotlinkers before they reach the site.
// If anything in here throws, the request is let through so the site never goes down.
const BLOCKED_AGENTS = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|Claude-User|Claude-SearchBot|anthropic-ai|CCBot|Google-Extended|GoogleOther|PerplexityBot|Perplexity-User|Bytespider|Amazonbot|Applebot-Extended|cohere-ai|cohere-training|Diffbot|ImagesiftBot|FacebookBot|Meta-ExternalAgent|Meta-ExternalFetcher|omgili|Timpibot|YouBot|AI2Bot|Ai2Bot|DuckAssistBot|MistralAI|PetalBot|img2dataset|magpie-crawler|SemrushBot|AhrefsBot|MJ12bot|DataForSeoBot|Scrapy|HTTrack|python-requests|python-urllib|aiohttp|httpx|Go-http-client|node-fetch|axios|okhttp|libwww-perl|Wget|curl\//i;
const MEDIA = /\.(jpe?g|png|webp|gif|svg|mp3|mp4)$/i;

export default async (request, context) => {
  try {
    const url = new URL(request.url);
    // Everyone may read robots.txt so well-behaved bots can see the rules.
    if (url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml") return context.next();

    const ua = request.headers.get("user-agent") || "";
    if (ua === "" || BLOCKED_AGENTS.test(ua)) {
      return new Response("Automated access is not permitted on this site.", {
        status: 403,
        headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, noai, noimageai" },
      });
    }

    // Hotlink protection: media may only be loaded by this site or by a visitor with no referrer.
    if (url.pathname.startsWith("/media/") && MEDIA.test(url.pathname)) {
      const ref = request.headers.get("referer");
      if (ref) {
        let host = "";
        try { host = new URL(ref).hostname; } catch (_) { host = ""; }
        const ok = host === url.hostname || host === "redemptionsevenfold.band" || host === "www.redemptionsevenfold.band" || host.endsWith(".netlify.app");
        if (!ok) return new Response("Hotlinking is not permitted.", { status: 403 });
      }
    }
    return context.next();
  } catch (_) {
    return context.next();
  }
};
