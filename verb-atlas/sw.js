const VERSION = "02fbb51d9ea5080e2123c0d6";
const URLS = ["./app.js", "./audio/forget-ing.mp3", "./audio/forget-to.mp3", "./audio/go-on-ing.mp3", "./audio/go-on-to.mp3", "./audio/mean-ing.mp3", "./audio/mean-to.mp3", "./audio/regret-ing.mp3", "./audio/regret-to.mp3", "./audio/remember-ing.mp3", "./audio/remember-to.mp3", "./audio/stop-ing.mp3", "./audio/stop-to.mp3", "./audio/try-ing.mp3", "./audio/try-to.mp3", "./cassette.webp", "./data.js", "./fonts/instrument-serif-italic.woff2", "./fonts/instrument-serif-license.txt", "./fonts/inter-license.txt", "./fonts/inter.woff2", "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./index.html", "./manifest.webmanifest", "./motion.css", "./practice.css", "./practice.js", "./pwa.js", "./style.css"];

const PREFIX = "verb-atlas:" + self.registration.scope + ":";
const CACHE = PREFIX + VERSION;
const INDEX = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      const requests = URLS.map(url => new Request(new URL(url, self.registration.scope), {cache: "reload"}));
      await cache.addAll(requests);
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// Safari and other media clients request byte ranges when playing a local MP3.
async function mediaRange(response, header) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return response;
  const content = await response.arrayBuffer();
  const length = content.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, length - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), length - 1) : length - 1;
  if (start > end || start >= length) {
    return new Response(null, {status: 416, headers: {"Content-Range": "bytes */" + length}});
  }
  return new Response(content.slice(start, end + 1), {status: 206, headers: {
    "Content-Type": response.headers.get("Content-Type") || "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Content-Range": "bytes " + start + "-" + end + "/" + length,
    "Content-Length": String(end - start + 1)
  }});
}

self.addEventListener("fetch", event => {
  const {request} = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(request, {ignoreSearch: true, ignoreVary: true});
    if (response) {
      const range = request.headers.get("Range");
      return range ? mediaRange(response, range) : response;
    }
    const current = new URL(request.url);
    if (request.mode === "navigate" && current.pathname === new URL(self.registration.scope).pathname) {
      const index = await cache.match(INDEX);
      if (index) return index;
    }
    return fetch(request);
  })());
});
