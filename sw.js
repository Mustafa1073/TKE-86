const V='m86-f60b1a32e1';
/* V is written by "npm run build": it changes whenever a published file changes, and that is what makes browsers fetch the update. */
/* The files of one version. They are all downloaded together and stay together, so an open page never gets a file of another version. */
const MAIN=['./','index.html','styles.css','core.js','edu.js','asm.js','lab.js'];
/* Also needed offline, but the version works without them. The other icons and splash pictures are used only by the system when the app
   is installed (online), so they are not downloaded for every visitor. */
const EXTRA=['manifest.webmanifest','splash/splash-title.svg','splash/icon-512.webp',
'icons/favicon.ico','icons/favicon-16.png','icons/favicon-32.png','icons/icon-192.png','icons/apple-touch-icon.png',
'fonts/cairo-arabic.woff2','fonts/cairo-latin.woff2','fonts/jetbrains-mono.woff2','fonts/orbitron.woff2'];

const put=(c,u)=>fetch(new Request(u,{cache:'reload',mode:u.startsWith('http')?'no-cors':'same-origin'})).then(r=>{
  if(r.ok||r.type==='opaque')return c.put(u,r);
  throw new Error(u+' '+r.status);
});

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await Promise.all(MAIN.map(u=>put(c,u)));   // one missing file cancels the update; the browser tries again later
    await Promise.allSettled(EXTRA.map(u=>put(c,u)));
    /* pages opened with the first versions (m86-v1, m86-v2, ...) have no "Update now" button, so there the new version starts by itself */
    if((await caches.keys()).some(k=>/^m86-v\d+$/.test(k)))await self.skipWaiting();
  })());
});

self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith('http'))return;
  e.respondWith((async()=>{
    const c=await caches.open(V),hit=await c.match(r,{ignoreSearch:true});
    if(hit)return hit;
    try{
      const s=await fetch(r);
      if(s&&(s.ok||s.type==='opaque'))c.put(r,s.clone());
      return s;
    }catch(x){
      return (r.mode==='navigate'&&(await c.match('index.html')))||Response.error();
    }
  })());
});
