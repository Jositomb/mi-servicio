/* Evolution 11 · Menos superficies, más intención.
   Sólo presentación: no se crean registros ni se cambian datos/preferencias. */
(function(root){
"use strict";
function cuentaFiltros(texto,tipo){return Number(!!String(texto||"").trim())+Number(!!tipo&&tipo!=="todos")}
function seccionesDisponibles(ocultas,nodos){
 const off=new Set(Array.isArray(ocultas)?ocultas:[]);
 return !!((!off.has("frase")&&nodos.frase)||(!off.has("habituales")&&(nodos.habituales||nodos.ayer)));
}
const api={cuentaFiltros,seccionesDisponibles};
if(typeof module!=="undefined"&&module.exports){module.exports=api;return}
const $=id=>document.getElementById(id);
const clara=()=>document.documentElement.hasAttribute("data-evo-clara");
const visible=n=>!!n&&!n.hidden;
function preferencias(){try{return JSON.parse(localStorage.getItem("miServicio.seccionesV27647")||"[]")}catch(e){return []}}
function poner(b,v,attr,abierto){
 if(!b||!v)return;
 if(v.hasAttribute(attr)!==abierto)v.toggleAttribute(attr,abierto);
 const valor=String(abierto);
 if(b.getAttribute("aria-expanded")!==valor)b.setAttribute("aria-expanded",valor);
}
function alternar(b,v,attr){if(b&&v)b.addEventListener("click",()=>poner(b,v,attr,!v.hasAttribute(attr)))}
function ponerTexto(id,t){const e=$(id);if(e&&e.textContent!==t)e.textContent=t}
function racha(){
 const obj=$("seccionObjetivoInicioV260"),r=$("semanaRachaV27631"),tar=obj?.querySelector("article"),msg=$("mensajeObjetivo");
 if(!obj||!r||!tar)return;
 const off=preferencias(),ocultaObj=Array.isArray(off)&&off.includes("objetivo");
 if(clara()&&!ocultaObj&&r.parentNode!==tar){if(msg?.parentNode===tar)msg.insertAdjacentElement("afterend",r);else tar.appendChild(r)}
 else if((!clara()||ocultaObj)&&r.parentNode!==obj.parentNode)obj.parentNode.insertBefore(r,obj);
}
function colocarMeta(){
 const datos=$("vista-estadisticas"),meta=$("metaDetalleV260"),ant=$("vista-metaanual"),ancla=$("evoAbrirMeta"),volver=$("evoVolverDatos");
 if(!datos||!meta||!ant||!ancla||!volver)return;
 if(clara()&&meta.parentNode!==datos){ancla.insertAdjacentElement("afterend",meta);meta.open=true}
 else if(!clara()&&meta.parentNode!==ant){volver.insertAdjacentElement("afterend",meta);meta.open=true}
}
const observados=new WeakSet();let obsAtajos=null;
function actualizar(){
 const hist=$("vista-historial"),plan=$("vista-plan"),reg=$("vista-registrar");
 const filtro=hist?.querySelector(".filtro-historial.activo")?.dataset.filtro||"todos";
 const n=cuentaFiltros($("buscarHistorialV260")?.value,filtro);
 ponerTexto("e11HistTexto",n?"Buscar y filtrar · "+n+(n===1?" activo":" activos"):"Buscar y filtrar");
 $("e11HistTools")?.toggleAttribute("data-e11-activo",n>0);
 const q=!!$("buscarCalendarioV260")?.value.trim();
 ponerTexto("e11PlanTexto",q?"Buscar · consulta activa":"Buscar");
 $("e11PlanTools")?.toggleAttribute("data-e11-activo",q);
 const b=$("e11RegistroTools");
 if(b){
  const cron=$("cronometroV264");if(cron&&b.previousElementSibling!==cron)cron.insertAdjacentElement("afterend",b);
  if(obsAtajos)["frasesV27655","habitualesV27641","igualAyerV27664"].forEach(id=>{const el=$(id);if(el&&!observados.has(el)){observados.add(el);obsAtajos.observe(el,{attributes:true,attributeFilter:["hidden"]})}});
  const show=seccionesDisponibles(preferencias(),{frase:visible($("frasesV27655")),habituales:visible($("habitualesV27641")),ayer:visible($("igualAyerV27664"))});
  if(b.hidden===show)b.hidden=!show;
 }
 racha();colocarMeta();
}
function instalar(){
 const hist=$("vista-historial"),plan=$("vista-plan"),reg=$("vista-registrar");
 if(!hist||!plan||!reg)return;
 alternar($("e11HistTools"),hist,"data-e11-filtros");
 alternar($("e11PlanTools"),plan,"data-e11-buscar");
 alternar($("e11RegistroTools"),reg,"data-e11-atajos");
 // Añadir acceso desde el buscador activo sin volver a crear los formularios.
 ["buscarHistorialV260","buscarCalendarioV260"].forEach(id=>$(id)?.addEventListener("input",actualizar));
 document.addEventListener("click",e=>{if(e.target.closest?.(".filtro-historial,#historialHoyV260,#quitarContextoHistorialV260,.nav-item,#evoModo,#seccionesV27647"))requestAnimationFrame(actualizar)});
 document.addEventListener("change",e=>{if(e.target.closest?.("#vista-ajustes"))requestAnimationFrame(actualizar)});
 let t=0;const pedir=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;actualizar()})};
 // Los atajos y la racha los crean módulos anteriores. Observar solo sus contenedores,
 // no la animación del reloj ni todo el árbol de la app.
 try{
  new MutationObserver(pedir).observe($("vista-inicio"),{childList:true});
  new MutationObserver(pedir).observe(reg,{childList:true});
  const filtros=hist.querySelector(".filtros-historial");if(filtros)new MutationObserver(pedir).observe(filtros,{attributes:true,attributeFilter:["class"],subtree:true});
  obsAtajos=new MutationObserver(pedir);
 }catch(e){}
 ["miServicio:interfazListaV201","miServicio:modoClaraE07","miServicio:vistaE08","miServicio:registroGuardadoV188"].forEach(e=>window.addEventListener(e,pedir));
 document.documentElement.setAttribute("data-e11-listo","");
 actualizar();
}
root.MiServicioE11=api;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalar);else instalar();
})(typeof window!=="undefined"?window:globalThis);
