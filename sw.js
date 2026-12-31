// 앱 파일 보관소: 인터넷이 되면 매번 서버에 새 버전이 있는지 확인(no-cache)하고, 안 되면 보관본을 쓴다.
const C='manga-nihongo-v8';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='mn-img2').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.pathname.endsWith('version.json'))return; // 버전 확인은 항상 서버로
  const own=u.origin===location.origin;let font=/fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if(!own&&!font)return;
  if(own&&/\/pc\/[^/]+\.jpg$/.test(u.pathname))font=true; // 만화 그림은 한 번 받으면 보관본 사용
  if(font){e.respondWith(caches.open('mn-img2').then(c=>c.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok){c.put(r,res.clone())}return res}))));return}
  e.respondWith(fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok&&res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r.mode==='navigate'?'./index.html':r,cp))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
