const version="bd29d92028e64285", shell=["./Camera-DnokDbAv.js","./History-OPC4EIxR.js","./Learn-BzHBIXfo.js","./NOTICES.txt","./Personal-DC49RjPs.js","./Settings-BYCH8wz3.js","./Translate-CPDz8hRY.js","./app.webmanifest","./check-B8zudxOt.js","./classifier-Bxs484h8.js","./copy-D4ToUxk3.js","./dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2","./dm-sans-latin-wght-normal-Xz1IZZA0.woff2","./download-ub8Br85_.js","./icon-192.png","./icon-512.png","./index-BJ4ncfMH.css","./index-D4IR4yOQ.js","./index.html","./inference.worker-BMg6G_W9.js","./logo.svg","./trash-2-duuRe676.js","./vision-B-YnTpgE.js","./welcome.webp","./offline.json"];
const scope = new URL(self.registration.scope);
const prefix = "sign-ai-" + scope.pathname + "-";
const name = prefix + version;
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(name).then((cache) => cache.addAll(shell))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(scope.href)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(name);
      const url = new URL(request.url);
      const key =
        request.mode === "navigate" && url.pathname === scope.pathname
          ? new URL("index.html", scope).href
          : request.url;
      const cached = await cache.match(key);
      if (cached) {
        if (cached.headers.get("X-Sign-Compressed") === "gzip") {
          return new Response(
            cached.body.pipeThrough(new DecompressionStream("gzip")),
            {
              headers: {
                "Content-Type":
                  cached.headers.get("Content-Type") ||
                  "application/octet-stream",
              },
            },
          );
        }
        const range = request.headers
          .get("Range")
          ?.match(/^bytes=(\d+)-(\d*)$/);
        if (range) {
          const blob = await cached.blob(),
            start = Number(range[1]),
            end = range[2]
              ? Math.min(Number(range[2]), blob.size - 1)
              : blob.size - 1;
          if (end < start) return new Response(null, { status: 416 });
          return new Response(blob.slice(start, end + 1), {
            status: 206,
            headers: {
              "Content-Type": blob.type,
              "Content-Range": "bytes " + start + "-" + end + "/" + blob.size,
              "Content-Length": String(end - start + 1),
              "Accept-Ranges": "bytes",
            },
          });
        }
        return cached;
      }
      return fetch(request);
    })(),
  );
});
