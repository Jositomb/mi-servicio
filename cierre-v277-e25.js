/* Evolution 09 · review assistant. No changes to activity, agenda or sync data.
   Review marks are device-local and can be reopened; a fingerprint detects edits. */
(function(root){
"use strict";
const CLAVE="miServicio.revisionMensualE09";
const mesValido=m=>typeof m==="string"&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const fechaValida=f=>{if(typeof f!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(f))return false;const d=new Date(f+"T12:00:00");return Number.isFinite(d.getTime())&&d.getFullYear()===Number(f.slice(0,4))&&d.getMonth()+1===Number(f.slice(5,7))&&d.getDate()===Number(f.slice(8,10))};
const dia=r=>String(r?.fecha||"").slice(0,10);
const min=r=>{const n=Number(r?.minutosTotales??r?.minutos);return Number.isFinite(n)?Math.max(0,Math.round(n)):0};
function firma(t){
 const s=typeof t==="string"?t:JSON.stringify(t);let a=2166136261,b=0x9e3779b9;
 for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),2246822519)}
 return (a>>>0).toString(16).padStart(8,"0")+(b>>>0).toString(16).padStart(8,"0");
}
function normalPlan(p){
 if(typeof p==="string")return {tipo:"ministerio",companero:p.trim(),minutosPrevistos:0,hora:""};
 if(!p||typeof p!=="object")return null;
 return {tipo:["ministerio","ldc","asambleas","otras"].includes(p.tipo)?p.tipo:"ministerio",companero:String(p.companero||p.nombre||"").trim(),minutosPrevistos:Math.max(0,Number(p.minutosPrevistos)||0),hora:String(p.hora||"")};
}
const firmaPlan=(f,p)=>firma([f,p.tipo,p.companero,p.minutosPrevistos,p.hora]);
function resumen({mes,hoy,registros=[],agenda={},incidencias=[],marcas={}}){
 if(!mesValido(mes)||!fechaValida(hoy)||mes>hoy.slice(0,7))return null;
 const rs=registros.filter(r=>r&&dia(r).startsWith(mes+"-"));
 const planes=Object.entries(agenda).filter(([f,p])=>fechaValida(f)&&f.startsWith(mes+"-")&&p).sort(([a],[b])=>a.localeCompare(b)).map(([f,p])=>({fecha:f,plan:normalPlan(p)})).filter(x=>x.plan);
 const regFirmas=rs.map(r=>JSON.stringify([String(r.id??""),dia(r),r.tipo,min(r),String(r.companero??r.acompanante??""),String(r.notas??""),Number(r.cursosBiblicos)||0])).sort();
 const huella=firma([regFirmas,planes.map(x=>firmaPlan(x.fecha,x.plan))]);
 const registro=marcas[mes]||{},vistos=registro.planes||{};
 const pendientes=planes.filter(({fecha,plan})=>fecha<hoy&&!rs.some(r=>dia(r)===fecha&&r.tipo===plan.tipo&&min(r)>0)).map(x=>({...x,firma:firmaPlan(x.fecha,x.plan),revisada:vistos[x.fecha]===firmaPlan(x.fecha,x.plan)}));
 const avisos=incidencias.filter(i=>i&&i.r&&dia(i.r).startsWith(mes+"-"));
 const abiertas=pendientes.filter(p=>!p.revisada);
 const provisional=mes===hoy.slice(0,7);
 const revisado=Boolean(registro.revisado&&registro.huella===huella&&!abiertas.length&&!avisos.length&&(!registro.provisional||provisional));
 const cambio=Boolean(registro.revisado&&!revisado);
 return {mes,huella,provisional,revisado,cambio,pendientes,abiertas,avisos,puedeMarcar:!abiertas.length&&!avisos.length,total:rs.reduce((s,r)=>s+min(r),0),registros:rs.length};
}
function cambiarPlan(datos,mes,fecha,huella,valor){
 const anterior=datos[mes]||{},planes={...(anterior.planes||{})};
 if(valor)planes[fecha]=huella;else delete planes[fecha];
 return {...datos,[mes]:{...anterior,planes}};
}
function marcar(datos,r,ahora){
 if(!r||!r.puedeMarcar)return null;
 return {...datos,[r.mes]:{...(datos[r.mes]||{}),huella:r.huella,revisado:ahora,provisional:r.provisional}};
}
function reabrir(datos,mes){
 const anterior=datos[mes]||{};return {...datos,[mes]:{planes:{...(anterior.planes||{})}}};
}
const api={resumen,cambiarPlan,marcar,reabrir,firma,normalPlan,mesValido};
if(typeof module!=="undefined"&&module.exports){module.exports=api;return}
const $=id=>document.getElementById(id);
let seleccionado="",origen=null;
const hoy=()=>fechaLocalISO(new Date());
function leer(){
 try{const a=JSON.parse(localStorage.getItem(CLAVE)||"{}");return a&&typeof a==="object"&&!Array.isArray(a)?a:{}}catch(e){return {}}
}
function guardar(a){
 try{localStorage.setItem(CLAVE,JSON.stringify(a));return true}catch(e){return false}
}
function analizar(mes){
 if(!mesValido(mes))return null;
 const registros=estado.registros||[],agenda=estado.agendaSalidas||{};
 let incidencias=[],auditoria=false;
 try{const auditor=root.MiServicioV27633?.rvAnalizar;if(auditor){incidencias=auditor(registros.filter(r=>dia(r).startsWith(mes+"-")),hoy());auditoria=true}}catch(e){}
 const r=resumen({mes,hoy:hoy(),registros,agenda,incidencias,marcas:leer()});
 if(r&&!auditoria){r.puedeMarcar=false;r.revisado=false;r.auditoriaNoDisponible=true}
 return r;
}
function titulo(mes){return new Date(mes+"-01T12:00:00").toLocaleDateString("es-ES",{month:"long",year:"numeric"})}
function texto(r){
 if(!r)return "Revisar mes";
 if(r.revisado)return r.provisional?"✓ Revisión provisional":"✓ Mes revisado";
 if(r.cambio)return "Revisar cambios";
 return "Revisar mes";
}
function mensaje(t){$("e09Estado").textContent=t}
function planRevisado(f,p){const plan=normalPlan(p);return !!plan&&fechaValida(f)&&leer()[f.slice(0,7)]?.planes?.[f]===firmaPlan(f,plan)}
function actualizarAccesos(){
 const input=$("mesResumenV143"),b=$("e09AbrirRevision");
 const m=input?.value,r=b&&m?analizar(m):null;
 if(b&&input){const t=texto(r),st=r?.revisado?"ok":r?.cambio?"cambios":"pendiente";if(b.disabled!==!r)b.disabled=!r;if(b.firstElementChild.textContent!==t)b.firstElementChild.textContent=t;if(b.dataset.estado!==st)b.dataset.estado=st}
 const card=$("cierreMesInicioV260"),bc=$("revisarCierreMesV260");
 if(card)card.toggleAttribute("data-e10-repetido",!!m&&card.dataset.mes===m);
 if(card&&!card.hidden&&bc){const x=card.dataset.mes===m&&r?r:analizar(card.dataset.mes),t=texto(x);if(bc.textContent!==t)bc.textContent=t}
}
function crear(tag,t,clase=""){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(clase)e.className=clase;return e}
function pintar(){
 const r=analizar(seleccionado);if(!r)return;
 $("e09Titulo").textContent="Revisar "+titulo(r.mes);
 $("e09EstadoMes").textContent=r.revisado?(r.provisional?"Revisión provisional guardada":"Mes revisado"):(r.cambio?"Hay cambios desde la revisión":r.provisional?"Mes en curso":"Mes finalizado");
 $("e09EstadoMes").dataset.estado=r.revisado?"ok":r.cambio?"cambios":"normal";
 $("e09Resumen").textContent=formatearTiempo(r.total)+" registrados · "+r.registros+(r.registros===1?" registro":" registros");
 $("e09PlanesTitulo").textContent=r.abiertas.length?r.abiertas.length+(r.abiertas.length===1?" salida por revisar":" salidas por revisar"):"✓ Sin salidas pendientes de revisión";
 const detalle=$("e09PlanesLista");detalle.replaceChildren();
 r.pendientes.forEach(x=>{
  const fila=crear("div",undefined,"e09-plan");
  const f=new Date(x.fecha+"T12:00:00").toLocaleDateString("es-ES",{day:"numeric",month:"short"});
  const info=crear("div",undefined,"e09-plan-info");
  info.append(crear("strong",f+" · "+nombreActividad(x.plan.tipo)),crear("small",[x.plan.hora,x.plan.minutosPrevistos?formatearTiempo(x.plan.minutosPrevistos):"",x.plan.companero].filter(Boolean).join(" · ")||"Sin duración prevista"));
  const acciones=crear("div",undefined,"e09-plan-acciones");
  const revisar=crear("button",x.revisada?"Deshacer revisión":"Registrar salida","boton-secundario");
  revisar.type="button";revisar.onclick=()=>{
   const actual=analizar(seleccionado)?.pendientes.find(p=>p.fecha===x.fecha&&p.firma===x.firma);if(!actual){pintar();mensaje("El plan cambió. Vuelve a revisar la lista.");return}
   if(x.revisada){if(guardar(cambiarPlan(leer(),seleccionado,x.fecha,x.firma,false))){pintar();actualizarAccesos();mensaje("Revisión deshecha.")}else mensaje("No se pudo guardar la revisión.");return}
   cerrar();root.MiServicioE08?.abrirPlan(x.fecha);
  };
  acciones.append(revisar);
  if(!x.revisada){
   const omitir=crear("button","Revisada sin registro","boton-secundario");omitir.type="button";
   omitir.onclick=()=>{const a=analizar(seleccionado)?.pendientes.find(p=>p.fecha===x.fecha&&p.firma===x.firma);if(!a){pintar();return}if(!window.confirm("¿Dar por revisada esta salida sin crear un registro? El plan se conserva."))return;if(guardar(cambiarPlan(leer(),seleccionado,x.fecha,x.firma,true))){pintar();actualizarAccesos();mensaje("Salida revisada sin modificar el plan.")}else mensaje("No se pudo guardar la revisión.");};
   acciones.append(omitir);
  }else info.append(crear("small","✓ Revisada sin registro","e09-ok"));
  fila.append(info,acciones);detalle.append(fila);
 });
 $("e09Planes").hidden=r.pendientes.length===0;
 $("e09Incidencias").textContent=r.auditoriaNoDisponible?"Revisión de registros todavía no disponible":r.avisos.length?r.avisos.length+(r.avisos.length===1?" registro merece revisión":" registros merecen revisión"):"✓ No se detectaron registros dudosos";
 $("e09RevisarIncidencias").hidden=!r.avisos.length;
 const copia=typeof leerUltimaCopiaSeguridad==="function"?leerUltimaCopiaSeguridad():null;
 $("e09CopiaInfo").textContent=copia?"Última exportación: "+copia.toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"}):"No hay una exportación de copia registrada";
 $("e09Marcar").textContent=r.provisional?"Marcar revisión provisional":"Marcar mes revisado";
 $("e09Marcar").hidden=r.revisado;$("e09Marcar").disabled=!r.puedeMarcar;
 $("e09Reabrir").hidden=!r.revisado;
 $("e09Ayuda").textContent=r.puedeMarcar?"La revisión no bloquea registros. Si modificas el mes, se señalará el cambio.":"Resuelve las salidas y los avisos antes de marcar la revisión.";
}
function abrir(mes){
 if(!analizar(mes))return false;
 seleccionado=mes;origen=document.activeElement;mensaje("");pintar();
 const d=$("e09RevisionDialog");if(!d.open)d.showModal();
 return true;
}
function cerrar(){const d=$("e09RevisionDialog");if(d?.open)d.close()}
function abrirResumen(mes){
 if(!mesValido(mes))return false;
 seleccionarVista("estadisticas");
 document.querySelector('#segmentoStatsV264 [data-seg-v264="resumen"]')?.click();
 document.querySelector('#e08Periodos [data-periodo-e08="mes"]')?.click();
 const input=$("mesResumenV143");if(!input)return false;
 input.value=mes;
 pintarResumenMensualV143(new Date(mes+"-01T12:00:00"));actualizarAccesos();
 return true;
}
function instalar(){
 $("e09AbrirRevision")?.addEventListener("click",()=>abrir($("mesResumenV143")?.value));
 $("e09Cerrar")?.addEventListener("click",cerrar);
 $("e09RevisionDialog")?.addEventListener("close",()=>{actualizarAccesos();if(origen?.isConnected&&document.contains(origen)&&origen.offsetParent!==null)origen.focus({preventScroll:true});origen=null});
 $("e09Marcar")?.addEventListener("click",()=>{const r=analizar(seleccionado);const nuevo=marcar(leer(),r,new Date().toISOString());if(!nuevo){pintar();mensaje("Quedan elementos por revisar.");return}if(guardar(nuevo)){pintar();actualizarAccesos();mensaje("Revisión guardada en este dispositivo.")}else mensaje("No se pudo guardar la revisión.");});
 $("e09Reabrir")?.addEventListener("click",()=>{if(guardar(reabrir(leer(),seleccionado))){pintar();actualizarAccesos();mensaje("Mes reabierto para revisión.")}else mensaje("No se pudo guardar el cambio.")});
 $("e09RevisarIncidencias")?.addEventListener("click",()=>{const m=seleccionado;cerrar();root.MiServicioV27633?.rvAbrir(m)});
 $("e09ResumenBtn")?.addEventListener("click",()=>{const m=seleccionado;cerrar();if(abrirResumen(m))$("resumenMensualV143")?.scrollIntoView({block:"start",behavior:"auto"})});
 $("e09Historial")?.addEventListener("click",()=>{const m=seleccionado;cerrar();mesFiltroHistorialV260=m;const q=$("buscarHistorialV260");if(q)q.value="";seleccionarFiltroHistorial("todos");seleccionarVista("historial");pintarContextoHistorialV260()});
 $("e09Compartir")?.addEventListener("click",()=>{const m=seleccionado;cerrar();if(abrirResumen(m))compartirResumenV260()});
 $("e09Copia")?.addEventListener("click",()=>{const ok=exportarCopiaSeguridad();pintar();mensaje(ok?"Copia preparada. Comprueba que has guardado el archivo.":"No se pudo preparar la copia.")});
 ["miServicio:interfazListaV201","miServicio:revisionIncidenciaE09","miServicio:vistaE08","miServicio:estadoSyncV190"].forEach(e=>window.addEventListener(e,()=>{actualizarAccesos();if($("e09RevisionDialog")?.open)pintar()}));
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){actualizarAccesos();if($("e09RevisionDialog")?.open)pintar()}});
 window.addEventListener("storage",e=>{if(e.key===CLAVE||e.key===null){actualizarAccesos();if($("e09RevisionDialog")?.open)pintar()}});
 actualizarAccesos();
}
Object.assign(api,{abrir,abrirResumen,actualizarAccesos,planRevisado});root.MiServicioE09=api;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalar);else instalar();
})(typeof window!=="undefined"?window:globalThis);
