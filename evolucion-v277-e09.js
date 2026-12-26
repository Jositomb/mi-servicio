/* Evolution 08: read-only suggestions, common periods, plan-to-form and settings.
   All saves use the existing validated registration workflow. */
(function(root){
"use strict";
const tipos=["ministerio","ldc","asambleas","otras"];
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const fecha=s=>new Date(s+"T12:00:00");
const min=r=>{const n=Number(r?.minutosTotales??r?.minutos);return Number.isFinite(n)?Math.max(0,Math.round(n)):0};
const dia=r=>String(r?.fecha||"").slice(0,10);
function aprender(regs,hoy,visibles=tipos,guardados=[]){
 const desde=fecha(hoy);desde.setDate(desde.getDate()-60);
 const grupos=new Map(), existentes=new Set(guardados.map(h=>h.tipo+":"+h.min));
 for(const r of regs||[]){
  const f=dia(r),m=min(r),t=r?.tipo;
  if(f<iso(desde)||f>hoy||!visibles.includes(t)||m<1||m>1440||!/^\d{4}-\d{2}-\d{2}$/.test(f))continue;
  const k=t+":"+m;if(existentes.has(k))continue;
  const g=grupos.get(k)||{tipo:t,min:m,dias:new Set(),ultima:""};g.dias.add(f);if(f>g.ultima)g.ultima=f;grupos.set(k,g);
 }
 return [...grupos.values()].filter(g=>g.dias.size>=2).sort((a,b)=>b.dias.size-a.dias.size||b.ultima.localeCompare(a.ultima)||a.tipo.localeCompare(b.tipo)||a.min-b.min).slice(0,3).map(g=>({id:"e08:"+g.tipo+":"+g.min,tipo:g.tipo,min:g.min,companero:"",aprendido:true,frecuencia:g.dias.size}));
}
function estadoPlan(f,p,regs,hoy){
 if(!p)return "";
 if((regs||[]).some(r=>dia(r)===f&&r.tipo===p.tipo&&min(r)>0))return "registrada";
 return f<hoy?"pendiente":f===hoy?"hoy":"prevista";
}
function contexto({hoy,hora,agenda,registros,crono,borrador,visibles,habituales}){
 if(crono)return {accion:"crono"};
 if(borrador)return {accion:"borrador"};
 const plan=agenda[hoy];
 if(plan&&visibles.includes(plan.tipo)&&estadoPlan(hoy,plan,registros,hoy)==="hoy"){const [h,m]=String(plan.hora||"").split(":").map(Number);const prevista=Number.isFinite(h)&&plan.hora?h+(m||0)/60:12;return {accion:hora<prevista?"verplan":"plan",fecha:hoy,plan};}
 const d=fecha(hoy);d.setDate(d.getDate()-7);
 const pendiente=Object.keys(agenda).filter(f=>f<hoy&&f>=iso(d)&&visibles.includes(agenda[f]?.tipo)&&estadoPlan(f,agenda[f],registros,hoy)==="pendiente").sort().pop();
 // Past plans are reminders, never automatic records.
 if(pendiente)return {accion:"pendiente",fecha:pendiente,plan:agenda[pendiente]};
 if((registros||[]).some(r=>dia(r)===hoy&&min(r)>0))return {accion:hora>=19?"historial":"ninguna",fecha:hoy};
 if(habituales?.length)return {accion:"habitual",habitual:habituales[0]};
 return {accion:"ninguna"};
}
function limites(periodo,ref,delta=0){
 const d=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate(),12);let inicio,fin;
 if(periodo==="semana"){
  d.setDate(d.getDate()-((d.getDay()+6)%7)+delta*7);inicio=d;fin=new Date(d);fin.setDate(fin.getDate()+7);
 }else if(periodo==="anio"){
  const y=d.getFullYear()-(d.getMonth()<8?1:0)+delta;inicio=new Date(y,8,1,12);fin=new Date(y+1,8,1,12);
 }else{
  inicio=new Date(d.getFullYear(),d.getMonth()+delta,1,12);fin=new Date(inicio.getFullYear(),inicio.getMonth()+1,1,12);
 }
 return {inicio:iso(inicio),fin:iso(fin)};
}
function totales(regs,rango){
 const dias=new Set(),actividades=Object.fromEntries(tipos.map(t=>[t,0]));let total=0,n=0;
 for(const r of regs||[]){
  const f=dia(r),m=min(r);if(f<rango.inicio||f>=rango.fin||!/^\d{4}-\d{2}-\d{2}$/.test(f))continue;
  total+=m;n++;dias.add(f);const t=tipos.includes(r.tipo)?r.tipo:"otras";actividades[t]+=m;
 }
 return {total,dias:dias.size,registros:n,actividades};
}
const api={aprender,estadoPlan,contexto,limites,totales};
if(typeof module!=="undefined"&&module.exports){module.exports=api;return}
const $=id=>document.getElementById(id);
const fmt=m=>formatearTiempo(m);
const visibles=()=>tipos.filter(t=>actividadVisible(t));
const hoy=()=>fechaLocalISO(new Date());
function habituales(){return aprender(estado.registros||[],hoy(),visibles(),root.MiServicioV27633?.hbLeer()||[])}
function hayBorrador(){
 const d=typeof datosBorradorV260==="function"?datosBorradorV260():null;
 return Boolean((d&&(Number(d.horas)||Number(d.minutos)||d.companero?.trim()||d.notas?.trim()||d.cursos))||(typeof leerBorradorV260==="function"&&leerBorradorV260()));
}
function continuarBorrador(){seleccionarVista("registrar");avisoV202("Tienes un borrador. Guárdalo o descártalo antes de registrar otra actividad.");return false;}
function guardarRapido(h){
 if(!h||!visibles().includes(h.tipo)||h.min<1||h.min>1440)return false;
 if(hayBorrador())return continuarBorrador();
 const texto=nombreActividad(h.tipo)+" · "+fmt(h.min)+(h.companero?" · "+h.companero:"");
 if(!window.confirm("¿Registrar hoy "+texto+"?\nConfirma solo si ya has realizado esta actividad."))return false;
 return root.MiServicioV27633?.qrGuardar(h.tipo,h.min,h.companero||"",hoy())||false;
}
function abrirPlan(f){
 const raw=estado.agendaSalidas?.[f];if(!raw||f>hoy())return false;
 const p=normalizarAgendaDia(raw);if(!visibles().includes(p.tipo))return false;
 if(estadoPlan(f,p,estado.registros,hoy())==="registrada"){verDia(f,p.tipo);return false}
 // A prefilled plan must never overwrite an existing draft (even hidden).
 if(hayBorrador())return continuarBorrador();
 seleccionarVista("registrar");
 seleccionarActividad(p.tipo);$("fechaRegistro").value=f;
 const m=Math.min(1440,Math.max(0,Math.round(p.minutosPrevistos)||0));
 $("horasRegistro").value=String(Math.floor(m/60));$("minutosRegistro").value=String(m%60);
 $("companeroRegistro").value=p.companero||"";
 $("detallesRegistroV203").open=!!p.companero;
 $("confirmacionRegistroV203").hidden=true;
 $("mensajeFormulario").textContent=m?"Tiempo previsto cargado. Comprueba el tiempo real antes de guardar.":"Añade el tiempo real y guarda.";
 actualizarRegistrarV203();guardarBorradorV260();mostrarTiempoExactoE05(true);
 $("horasRegistro").focus();return true;
}
function verDia(f,tipo="todos"){
 mesFiltroHistorialV260="";
 seleccionarFiltroHistorial(tipo&&visibles().includes(tipo)?tipo:"todos");
 seleccionarVista("historial");
 const q=$("buscarHistorialV260");if(q){q.value=f;q.dispatchEvent(new Event("input",{bubbles:true}))}
 pintarContextoHistorialV260();
}
function pintarInicio(){
 const b=$("e08InicioAccion");if(!b)return;
 const ahora=new Date(),f=hoy(),ag={};
 Object.entries(estado.agendaSalidas||{}).forEach(([k,p])=>{if(p&&!(k<f&&root.MiServicioE09?.planRevisado(k,p)))ag[k]=normalizarAgendaDia(p)});
 const c=contexto({hoy:f,hora:ahora.getHours()+ahora.getMinutes()/60,agenda:ag,registros:estado.registros||[],crono:document.body.classList.contains("cronometro-activo-v264"),borrador:hayBorrador(),visibles:visibles(),habituales:habituales()});
 b.hidden=c.accion==="ninguna";b._contexto=c;
 const texto={crono:"Ver cronómetro",borrador:"Continuar borrador",verplan:"Ver salida de hoy",plan:"Registrar salida de hoy",pendiente:"Revisar salida pendiente · "+(c.fecha?fecha(c.fecha).toLocaleDateString("es-ES",{day:"numeric",month:"short"}):""),historial:"Ver actividad de hoy",habitual:c.habitual?"Registrar "+nombreActividad(c.habitual.tipo)+" · "+fmt(c.habitual.min):""}[c.accion]||"";
 if(b.firstChild.textContent!==texto)b.firstChild.textContent=texto;
}
let periodo="mes",offset=0;
function pintarDatos(){
 const host=$("e08ResumenAlterno"),mensual=$("e08Mensual");if(!host||!mensual)return;
 mensual.hidden=periodo!=="mes";host.hidden=periodo==="mes";
 $("e08Periodos").querySelectorAll("[data-periodo-e08]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.periodoE08===periodo)));
 if(periodo==="mes")return;
 const r=limites(periodo,new Date(),offset),t=totales(estado.registros||[],r),a=fecha(r.inicio),b=fecha(r.fin);b.setDate(b.getDate()-1);
 const etiqueta=periodo==="anio"?"Año de servicio "+a.getFullYear()+"–"+b.getFullYear():a.toLocaleDateString("es-ES",{day:"numeric",month:"short"})+" – "+b.toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"});
 $("e08PeriodoTitulo").textContent=etiqueta;$("e08Total").textContent=fmt(t.total);$("e08Dias").textContent=t.dias;$("e08Registros").textContent=t.registros;
 $("e08PeriodoSiguiente").disabled=offset>=0;
 const filas=$("e08Distribucion");filas.replaceChildren();
 tipos.filter(k=>t.actividades[k]>0).forEach(k=>{
  const linea=document.createElement("div");linea.className="e08-actividad";linea.dataset.tipo=k;
  const n=document.createElement("span"),v=document.createElement("strong"),p=document.createElement("div"),i=document.createElement("i");
  n.textContent=nombreActividad(k);v.textContent=fmt(t.actividades[k]);p.className="e08-pista";i.style.width=(100*t.actividades[k]/Math.max(1,t.total))+"%";p.append(i);linea.append(n,v,p);filas.append(linea);
 });
 $("e08PeriodoVacio").hidden=t.registros>0;
}
function instalar(){
 $("e08InicioAccion")?.addEventListener("click",()=>{
  pintarInicio();const c=$("e08InicioAccion")._contexto;if(!c)return;
  if(c.accion==="crono"||c.accion==="borrador")seleccionarVista("registrar");
  else if(c.accion==="plan")abrirPlan(c.fecha);
  else if(c.accion==="pendiente"||c.accion==="verplan"){
   seleccionarVista("plan");const d=fecha(c.fecha);referenciaCalendarioV260=new Date(d.getFullYear(),d.getMonth(),1,12);actualizarCalendarioInicio();abrirDetalleDiaV260(d.getDate(),d.getMonth(),d.getFullYear(),(estado.registros||[]).filter(r=>dia(r)===c.fecha));
  }else if(c.accion==="historial")verDia(c.fecha);
  else if(c.accion==="habitual")guardarRapido(c.habitual);
 });
 $("e08Periodos")?.addEventListener("click",e=>{const b=e.target.closest("[data-periodo-e08]");if(!b)return;periodo=b.dataset.periodoE08;offset=0;pintarDatos()});
 $("e08PeriodoAnterior")?.addEventListener("click",()=>{offset--;pintarDatos()});
 $("e08PeriodoSiguiente")?.addEventListener("click",()=>{offset=Math.min(0,offset+1);pintarDatos()});
 $("e08PeriodoActual")?.addEventListener("click",()=>{offset=0;pintarDatos()});
 window.addEventListener("miServicio:interfazListaV201",()=>{pintarInicio();if(estado.vistaActual==="estadisticas")pintarDatos()});
 window.addEventListener("miServicio:vistaE08",()=>{if(estado.vistaActual==="inicio")pintarInicio();if(estado.vistaActual==="estadisticas")pintarDatos()});
 pintarInicio();pintarDatos();
}
Object.assign(api,{habituales,guardarRapido,abrirPlan,verDia,pintarInicio,pintarDatos});root.MiServicioE08=api;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalar);else instalar();
})(typeof window!=="undefined"?window:globalThis);
