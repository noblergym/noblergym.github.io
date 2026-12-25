/* UPSET service worker: the app opens without a connection. Records are not kept here (they stay in localStorage). */
const APP = 'upset-app-v15-095ecd2e', PIC = 'upset-img-258332fe', FONT = 'upset-font-1';
const FILES = ["app-98cc8190.1.css","app-2e347fb1.2.css","app-463dfc0e.1.js","app-caff7084.2.js","app-aee979e5.3.js","app-74bf31a2.4.js","app-0180dc19.5.js","app-60950ebe.6.js","app-7abd6ac0.7.js","app-6b9be2fb.8.js","app-7349b556.9.js","app-0508bb79.10.js","app-0a17d21d.11.js","app-f134befa.12.js"];
const PICS = ["ek0003a.svg","ek0003b.svg","ek0004a.svg","ek0004b.svg","ek0005a.svg","ek0005b.svg","ek0006a.svg","ek0006b.svg","ek0014a.svg","ek0014b.svg","ek0018a.svg","ek0018b.svg","ek0021a.svg","ek0021b.svg","ek0024a.svg","ek0024b.svg","ek0025a.svg","ek0025b.svg","ek0026a.svg","ek0026b.svg","ek0029a.svg","ek0029b.svg","ek0030a.svg","ek0030b.svg","ek0031a.svg","ek0031b.svg","ek0032a.svg","ek0032b.svg","ek0033a.svg","ek0033b.svg","ek0035a.svg","ek0035b.svg","ek0042a.svg","ek0042b.svg","ek0043a.svg","ek0043b.svg","ek0047a.svg","ek0047b.svg","ek0048a.svg","ek0048b.svg","ek0049a.svg","ek0049b.svg","ek0051a.svg","ek0051b.svg","ek0052a.svg","ek0052b.svg","ek0054a.svg","ek0054b.svg","ek0055a.svg","ek0055b.svg","ek0056a.svg","ek0056b.svg","ek0061a.svg","ek0061b.svg","ek0062a.svg","ek0062b.svg","ek0066a.svg","ek0066b.svg","ek0077a.svg","ek0077b.svg","ek0078a.svg","ek0078b.svg","ek0079a.svg","ek0079b.svg","ek0081a.svg","ek0081b.svg","ek0084a.svg","ek0084b.svg","ek0086a.svg","ek0086b.svg","ek0087a.svg","ek0087b.svg","ek0090a.svg","ek0090b.svg","ek0092a.svg","ek0092b.svg","ek0093a.svg","ek0093b.svg","ek0099a.svg","ek0099b.svg","ek0101a.svg","ek0101b.svg","ek0103a.svg","ek0103b.svg","ek0105a.svg","ek0105b.svg","ek0107a.svg","ek0107b.svg","ek0109a.svg","ek0109b.svg","ek0112a.svg","ek0112b.svg","ek0113a.svg","ek0113b.svg","ek0117a.svg","ek0117b.svg","ek0118a.svg","ek0118b.svg","ek0119a.svg","ek0119b.svg","ek0120a.svg","ek0120b.svg","ek0121a.svg","ek0121b.svg","ek0122a.svg","ek0122b.svg","ek0123a.svg","ek0123b.svg","ek0124a.svg","ek0124b.svg","ek0127a.svg","ek0127b.svg","ek0129a.svg","ek0129b.svg","ek0130a.svg","ek0130b.svg","ek0135a.svg","ek0135b.svg","ek0137a.svg","ek0137b.svg","ek0138a.svg","ek0138b.svg","ek0142a.svg","ek0142b.svg","ek0156a.svg","ek0156b.svg","ek0157a.svg","ek0157b.svg","ek0158a.svg","ek0158b.svg","ek0162a.svg","ek0162b.svg","ek0166a.svg","ek0166b.svg","ek0171a.svg","ek0171b.svg","ek0177a.svg","ek0177b.svg","ek0183a.svg","ek0183b.svg","ek0194a.svg","ek0194b.svg","ek0204a.svg","ek0204b.svg","ek0205a.svg","ek0205b.svg","ek0211a.svg","ek0211b.svg","ek0212a.svg","ek0212b.svg","ek0214a.svg","ek0214b.svg","ek0216a.svg","ek0216b.svg","ek0220a.svg","ek0220b.svg","ek0224a.svg","ek0224b.svg","ek0226a.svg","ek0226b.svg","ek0227a.svg","ek0227b.svg","ek0236a.svg","ek0236b.svg","ek0245a.svg","ek0245b.svg","ek0253a.svg","ek0253b.svg","ek0257a.svg","ek0257b.svg","ek0273a.svg","ek0273b.svg","ek0279a.svg","ek0279b.svg","ek0282a.svg","ek0282b.svg","ek0284a.svg","ek0284b.svg","ek0286a.svg","ek0286b.svg","ek0287a.svg","ek0287b.svg","ek0288a.svg","ek0288b.svg","ek0291a.svg","ek0291b.svg","ek0292a.svg","ek0292b.svg","ek0294a.svg","ek0294b.svg","ekm01a.svg","ekm01b.svg","ekm02a.svg","ekm02b.svg","ekm03a.svg","ekm03b.svg","ekm04a.svg","ekm04b.svg","ekm05a.svg","ekm05b.svg","ekm06a.svg","ekm06b.svg","ekm07a.svg","ekm07b.svg","ekm08a.svg","ekm08b.svg","ekm09a.svg","ekm09b.svg","ekm10a.svg","ekm10b.svg","ekm11a.svg","ekm11b.svg","ekm12a.svg","ekm12b.svg","ekm13a.svg","ekm13b.svg","ekm14a.svg","ekm14b.svg","ekm15a.svg","ekm15b.svg","ekm16a.svg","ekm16b.svg","ekm17a.svg","ekm17b.svg","ekm18a.svg","ekm18b.svg","ekm19a.svg","ekm19b.svg","ekm20a.svg","ekm20b.svg","ekm21a.svg","ekm21b.svg","ekm22a.svg","ekm22b.svg","ekm23a.svg","ekm23b.svg","ekm24a.svg","ekm24b.svg","ekm25a.svg","ekm25b.svg","ekm26a.svg","ekm26b.svg","ekm27a.svg","ekm27b.svg","ekm28a.svg","ekm28b.svg","ekm29a.svg","ekm29b.svg"];
const ROOT = new URL('./', self.location).href, WAIT = 2000;

/* the page and its pieces go in together, so an old page never meets new pieces */
self.addEventListener('install', e => e.waitUntil((async () => {
  const r = await fetch(new Request(ROOT, { cache: 'reload' })), t = r.ok ? await r.clone().text() : '';
  if (!t || FILES.some(f => !t.includes(f))) throw new Error('the page is another version');
  const c = await caches.open(APP);
  await c.addAll([...FILES, 'manifest.webmanifest', 'icon.svg'].map(f => new Request(f, { cache: 'no-cache' })));
  await c.put(ROOT, r);
  await self.skipWaiting();
})()));

/* only this worker's own old caches go; 'upset-share' holds the records for the home screen app */
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if ((k.startsWith('upset-app-') && k !== APP) || (k.startsWith('upset-img-') && k !== PIC)) await caches.delete(k);
  await self.clients.claim();
})()));

/* newest page first; after two seconds, or without a connection, the kept one */
async function page(q) {
  const old = await (await caches.open(APP)).match(ROOT); if (!old) return fetch(q);
  const net = fetch(q); net.catch(() => {});
  try { const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), WAIT))]); return r.status >= 400 ? old : r; } catch (x) { return old; }
}
async function kept(name, q, put) {
  const c = await caches.open(name), h = await c.match(q, { ignoreVary: true }); if (h) return h;
  const r = await fetch(q); if (put && r.ok) c.put(q, r.clone()).catch(() => {}); return r;
}
/* font lists: the kept one now, a fresh one for next time */
async function soon(q, e) {
  const c = await caches.open(FONT), h = await c.match(q, { ignoreVary: true });
  const net = fetch(q).then(r => { if (r.ok) c.put(q, r.clone()).catch(() => {}); return r; });
  if (!h) return net; e.waitUntil(net.catch(() => {})); return h;
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  const u = new URL(q.url);
  if (u.href.startsWith(ROOT)) {
    const f = u.pathname.slice(new URL(ROOT).pathname.length);
    if (q.mode === 'navigate') { if (f === '' || f === 'index.html') e.respondWith(page(q)); return; }
    if (FILES.includes(f) || f === 'manifest.webmanifest' || f === 'icon.svg') e.respondWith(kept(APP, q));
    else if (f.startsWith('img/') && f.endsWith('.svg')) e.respondWith(kept(PIC, q, true));
    return;
  }
  if (u.hostname === 'fonts.gstatic.com' || (u.hostname === 'cdn.jsdelivr.net' && u.pathname.endsWith('.woff2'))) e.respondWith(kept(FONT, q, true));
  else if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'cdn.jsdelivr.net') e.respondWith(soon(q, e));
});

/* the app names the pictures of its routine (or asks for all of them), so they are there in a gym without signal */
self.addEventListener('message', e => {
  const m = e.data || {}; if (m.t !== 'pics') return;
  const want = m.all ? PICS : PICS.filter(f => (m.l || []).includes(f));
  e.waitUntil((async () => {
    const c = await caches.open(PIC);
    for (let i = 0; i < want.length; i += 6) await Promise.all(want.slice(i, i + 6).map(async f => { const u = new URL('img/' + f, ROOT).href; if (!await c.match(u)) { const r = await fetch(u); if (r.ok) await c.put(u, r); } }));
  })().catch(() => {}));
});
