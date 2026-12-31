const BUILD = "V277-Evolution-38-27757";
const CACHE = "mi-servicio-v27757-beta";
const CACHE_PREFIX = "mi-servicio-";
const HTML_PUBLICADO = "./index-beta.html";
const CODIGO = {
  "./index.html": "3a3fb10cbbe8d6d3cb24ef360c71a3a78054b015e31cf7943ba622fcea1cd89f",
  "./personaje-corazon-v277-e22.png": "72a920ea69e038d0205faca42cc404f3c6aeb7202cd672e651a550e676994610",
  "./personaje-pantera-v277-e22.png": "b7fcc148a290737fcfccfdde1f5eaf9f955e4cf3d949be5cbc6fd97f4007e48d",
  "./seguridad-v277-e26.js": "049a58b4f1c7fceb0cad3febb26e82eb9f60af5964441a95c14ddcb186e89cf8",
  "./barra-registro-v277-e29.js": "70b9daa29c7a1964900a69ab18cf8c6254a38344964b0fca5b047a4ddd49d6ca",
  "./claridad-v277-e15.js": "44118775f23c9bd73c6180c0854bf6b7a4ca4411627fcba6946155b934ee045b",
  "./cierre-v277-e25.js": "96c004422681b803d576d1e5bfbe6dc3f4cbecaa3b1c3252792bbc268c919fc4",
  "./evolucion-v277-e26.js": "d18d9c567aa452375be651aa19c46abaa032315545587ec8df8baf570f2f0695",
  "./rendimiento-v277.js": "3a9abfc2a836f5cbe9038c927b817772fe57e4202b8af0c36918339c91ec7a21",
  "./plan-inteligente-v277.js": "103a5eb12158a29f57d68cce9721b79100acaaa2d345a889a23d94515d695591",
  "./app-v277-e38.js": "7efd9f5a8dc8ace0bc5a90cbc0444e81d25240077c3a0ec671f9dc65261370e3",
  "./config-v260.js": "2ef83ae552bfdf5e1e998fffe9f39f1cc6f999826b9229396280337ed5612b5d",
  "./estadisticas-render-v260.js": "d4b50491234def73bc1f3636c97c18c7c21fb8fd5e596cd5cbb82b5caa3d62e9",
  "./estadisticas-v260.js": "32989862e03bd33c2f2f0974355b569887283d1f21535995538ecd79912533bc",
  "./eventos-calendario-v263.js": "99dae0a51f52636111f9cfb3b59fcfe319df58006d5d1173e5c3b6ea4b1a22b0",
  "./historial-edicion-v260.js": "c49ee5d23ac98a86d0b7796bfcb6f8aba223c477c5c6515cd9b31ec0b3baea7e",
  "./historial-render-v277-e16.js": "73dfba1e10afd45984ceb45fae1ffd2f1550ba5ec527b4efaec2bc4c1523f6ce",
  "./historial-v262.js": "74149a065f9546991970eb9f87e2ac44235405e2d82a8ebe46dbc799c2b0c7f0",
  "./legacy-bridge-v260.js": "7a9f294149fecaa1bc9941ae6d87a97d47955de70b3a53e90b2258be6618f9c0",
  "./mejoras-v277-e06.js": "8d5c0ebd8fab9c01aabcc6075488e64eea7db4f4c4b7ac74d2d9c97029612503",
  "./planificacion-v277-e30.js": "e8194dfe4c6866647c5fd44cc8eb740225a351e0ab42eb8c951bc0fd97be6592",
  "./registrar-ui-v277-e34.js": "98998a24a7d7386e95d965d516df4f3672791e5ebcbd31b2c48137b86a0cf6af",
  "./registrar-v277-e28.js": "2686c9cc2827f12f9636e03420dc38928dfb351e613b380b2e0ec33363b7da73",
  "./solidez-v277-e25.js": "299f08082c7418ceb2f65ea24edb60ebf7f7a65da133b030ea6543903b88d372",
  "./simple-v277-e27.js": "db148abf7ba7899c415a5c63476019ca6ddbc6f504ca2a8c07b4ed6e1fc36cb9",
  "./storage-v260.js": "c8dc9a3b4b440181b69dabf206319026d8f3057cccf63c57ae8585cd4bdfdca9",
  "./styles-v277-e37.css": "45506aaf915d7c0f2ffeb0c37edbc13455e1f199fc57316393190fed43faddfd",
  "./tiempo-v262.js": "5e75178e6ba21dc2e3b136144dcaf1b1642193c1236f0ea7730b99581e39ff54",
  "./v277-e38.js": "cc09427895cf40df6dc1f54f476dcea1c2ff27717bcf270e938520d60b331feb",
  "./lib-qrgen.js": "79ec86f82856005b1c887905cfccfcfbec3821ca61c7fd5a952faa5f778f791c",
  "./lib-jsqr.js": "3325b0888fa4745c4e6940897d8c4f426fbaae76901fcbfe1871a04e90a51655",
  "./v268-e32.js": "d2c7507893db88b17ec9100d852a0bb990f7729f12cba2ad26e964c3ce9af8b4",
  "./v267-e32.js": "084744899e75600df781907347a548ceef7384e325a3734f5d7da9cbbe9de9b6",
  "./v264-e03.js": "022d59c4633aaaea43c0fbbd6bf92b40b7fc42a1d2c0cf73887cf5a47147e98c",
  "./visual-v277-e32.js": "e9100062c42dc2542629976b3042f06189c12335369bddcb3b5b095869a5a63d"
};
const APP_SHELL = [
  "./seguridad-v277-e26.js",
  "./barra-registro-v277-e29.js",
  "./claridad-v277-e15.js",
  "./cierre-v277-e25.js",
  "./evolucion-v277-e26.js",
  "./rendimiento-v277.js",
  "./plan-inteligente-v277.js",
  "./escena-corazon-v260.webp",
  "./escena-registrar-v260.webp",
  "./index.html",
  "./",
  "./app-v277-e38.js",
  "./solidez-v277-e25.js",
  "./config-v260.js",
  "./estadisticas-render-v260.js",
  "./estadisticas-v260.js",
  "./eventos-calendario-v263.js",
  "./historial-edicion-v260.js",
  "./historial-render-v277-e16.js",
  "./historial-v262.js",
  "./legacy-bridge-v260.js",
  "./mejoras-v277-e06.js",
  "./planificacion-v277-e30.js",
  "./registrar-ui-v277-e34.js",
  "./registrar-v277-e28.js",
  "./simple-v277-e27.js",
  "./v264-e03.js",
  "./v267-e32.js",
  "./v268-e32.js",
  "./v277-e38.js",
  "./lib-qrgen.js",
  "./lib-jsqr.js",
  "./storage-v260.js",
  "./styles-v277-e37.css",
  "./tiempo-v262.js",
  "./visual-v277-e32.js",
  "./manifest.webmanifest",
  "./icon-apple.png",
  "./personaje-51219b70e7f1.png",
  "./personaje-5638b822e9ec.png",
  "./personaje-56dd433b1692.png",
  "./personaje-635d3bce67f2.png",
  "./personaje-pantera-v277-e22.png",
  "./personaje-corazon-v277-e22.png",
  "./personaje-95d7b35c957c.png",
  "./personaje-e4168da17cdf.png",
  "./personaje-e524cff3980b.png",
  "./personaje-ff4383d3590d.png"
];

function esPaginaDeEstaVersion(html) {
  const meta=html.match(/<meta\s+name=["']mi-servicio-build["']\s+content=["']([^"']+)["']/i);
  return Boolean(meta && meta[1]===BUILD);
}
async function hashRespuesta(respuesta) {
  const bytes=await respuesta.clone().arrayBuffer();
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
}
// A failed update must never invalidate a working installation or its data.
const STATUS_CACHE="ms-estado-actualizacion";
const statusKey=()=>new URL("./__estado_actualizacion__",self.registration.scope).href;
async function estado(fase,detalle=""){
  try{const c=await caches.open(STATUS_CACHE);await c.put(statusKey(),new Response(JSON.stringify({version:BUILD,fase,detalle,fecha:new Date().toISOString()}),{headers:{"Content-Type":"application/json"}}));}catch(e){}
}
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
function rutaAbsoluta(r){return new URL(r,self.registration.scope).href}
async function valida(r,res){
  if(!res?.ok)return false;
  try{
    if(r==="./index.html"||r==="./")return esPaginaDeEstaVersion(await res.clone().text())&&await hashRespuesta(res)===CODIGO["./index.html"];
    if(CODIGO[r])return await hashRespuesta(res)===CODIGO[r];
    return !/text\/html/i.test(res.headers.get("content-type")||"");
  }catch(e){return false}
}
async function nucleoCompleto(cache) {
  for(const r of Object.keys(CODIGO)){
    if(!await valida(r,await cache.match(rutaAbsoluta(r))))return false;
  }
  return true;
}
async function anteriores(){
  return (await caches.keys()).filter(n=>n.startsWith(CACHE_PREFIX)&&n!==CACHE).reverse();
}
async function reutilizar(r,previas){
  // Reuse code only if the hash is exactly the one expected by this build.
  for(const n of previas){
    const res=await (await caches.open(n)).match(rutaAbsoluta(r));
    if(await valida(r,res))return res;
  }
  return null;
}
async function descargar(r,intento){
  const u=new URL(r==="./index.html"?HTML_PUBLICADO:r,self.registration.scope);
  u.searchParams.set("ms-build",BUILD);
  u.searchParams.set("ms-intento",String(intento));
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),12000);
  try{
    const res=await fetch(u.href,{cache:"no-store",signal:ac.signal});
    if(!await valida(r,res)){
      throw new Error(!res.ok?"HTTP "+res.status:"contenido distinto de la versión esperada");
    }
    // Consume the body before releasing the timeout: no unbounded cache.put on a slow download.
    const bytes=await res.arrayBuffer();
    return new Response(bytes,{status:res.status,statusText:res.statusText,headers:res.headers});
  }finally{clearTimeout(t)}
}
async function instalarRecurso(cache,r,previas){
  const clave=rutaAbsoluta(r);
  if(await valida(r,await cache.match(clave)))return;
  const copia=await reutilizar(r,previas);
  if(copia){await cache.put(clave,copia);return}
  let error;
  for(let i=1;i<=3;i++){
    try{const res=await descargar(r,i);await cache.put(clave,res);return}
    catch(e){error=e;if(i<3)await pausa(350*i)}
  }
  throw new Error(r+": "+String(error?.message||error));
}
async function porLotes(recursos,limite,funcion){
  const fallos=[];let siguiente=0;
  await Promise.all(Array.from({length:Math.min(limite,recursos.length)},async()=>{
    while(siguiente<recursos.length){
      const r=recursos[siguiente++];
      try{await funcion(r)}catch(e){fallos.push(String(e.message||e))}
    }
  }));
  return fallos;
}
async function buscarExacto(request) {
  const actual=await caches.open(CACHE);
  const respuesta=await actual.match(request);if(respuesta)return respuesta;
  const relativa="./"+new URL(request.url).pathname.slice(new URL(self.registration.scope).pathname.length);
  for(const nombre of await anteriores()){
    const res=await (await caches.open(nombre)).match(request);
    if(res&&(!CODIGO[relativa]||await valida(relativa,res)))return res;
  }
  return null;
}
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE),previas=await anteriores();
    try{
      await estado("descargando","Comprobando archivos de la aplicación.");
      // First finish the essential HTML and code, at most three requests at once.
      const esenciales=Object.keys(CODIGO);
      const fallos=await porLotes(esenciales,3,r=>instalarRecurso(cache,r,previas));
      if(fallos.length)throw new Error(fallos.join(" | "));
      if(!await nucleoCompleto(cache))throw new Error("Verificación final incompleta.");
      // The root is simply an alias of the already verified HTML.
      await cache.put(rutaAbsoluta("./"),await cache.match(rutaAbsoluta("./index.html")));
      // Optional graphics: recover older copies without delaying the core download.
      // Uncached graphics are requested normally when used, then stored for offline use.
      for(const r of APP_SHELL.filter(r=>!esenciales.includes(r)&&r!=="./")){
        try{const copia=await reutilizar(r,previas);if(copia)await cache.put(rutaAbsoluta(r),copia)}catch(e){}
      }
      await estado("lista","Archivos esenciales verificados. Lista para activar.");
      await self.skipWaiting();
    }catch(e){
      await estado("error",String(e.message||e).slice(0,2000));
      // Leave verified staging files for the next retry. Old active cache is untouched.
      throw e;
    }
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    if(await nucleoCompleto(await caches.open(CACHE))){
      await self.clients.claim();await estado("activa","Actualización instalada.");
    }else await estado("error","La verificación de activación no se completó.");
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request;if(req.method!=="GET")return;
  const url=new URL(req.url);if(url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  if(req.mode==="navigate"){
    if(/\/recuperar\.html$/.test(url.pathname))return; /* página de rescate de datos: siempre desde la red, sin tocar nada */
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      const pagina=await cache.match(rutaAbsoluta("./index.html"));
      if(await valida("./index.html",pagina))return pagina;
      // Nunca sustituir una página por HTML de otra versión. La siguiente
      // publicación se activa con su propio worker, solo si está completa.
      try{
        const res=await fetch(rutaAbsoluta(HTML_PUBLICADO)+"?ms-build="+encodeURIComponent(BUILD),{cache:"no-store"});
        if(await valida("./index.html",res)){
          await cache.put(rutaAbsoluta("./index.html"),res.clone());return res;
        }
      }catch(e){}
      return new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Mi Servicio</title><p>La actualización aún no está completa. Vuelve a abrir Mi Servicio cuando termine la publicación.</p>",{status:503,headers:{"Content-Type":"text/html; charset=utf-8"}});
    })());return;
  }
  event.respondWith((async()=>{
    const exacta=await buscarExacto(req);if(exacta)return exacta;
    try{
      const res=await fetch(req);
      const relativa="./"+url.pathname.slice(new URL(self.registration.scope).pathname.length);
      if(res.ok){
        if(CODIGO[relativa] && await hashRespuesta(res)!==CODIGO[relativa])return Response.error();
        if(!url.search && (CODIGO[relativa]||APP_SHELL.includes(relativa)&&await valida(relativa,res)))await (await caches.open(CACHE)).put(req,res.clone());
      }
      return res;
    }catch(e){return Response.error();}
  })());
});
