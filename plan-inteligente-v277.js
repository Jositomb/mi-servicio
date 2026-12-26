/* V277 Evolution 02. Reorganización del objetivo: cálculo puro + confirmación.
   No escribe registros ni preferencias; sólo añade huecos a la agenda existente. */
(function(root){
  "use strict";
  const LIMITE = 3300;
  const min = n => Number.isFinite(Number(n)) ? Math.max(0, Math.round(Number(n))) : 0;
  const ISO = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const fecha = s => new Date(s+"T12:00:00");
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  function computable(total, adicional){return adicional>0?Math.min(total,LIMITE):total}
  function calcular(input){
    const hoy=input.hoy, ym=hoy.slice(0,7), objetivo=min(input.objetivo);
    const regs=Array.isArray(input.registros)?input.registros:[], ag=input.agenda||{};
    const descanso=new Set(input.descanso||[]), excluir=new Set(input.excluir||[]);
    const eventos=new Set((input.eventos||[]).map(e=>String(e.fecha||"").slice(0,10)));
    const realDia=new Set(), realTipo=new Set(), historial=[0,0,0,0,0,0,0];
    const fechaHoy=fecha(hoy), desde=new Date(fechaHoy); desde.setDate(desde.getDate()-56);
    const inicioHistorial=ISO(desde), histDias=new Set();
    let real=0, adicional=0, plan=0, adicionalPlan=0, anulados=0;
    for(const r of regs){
      if(!r)continue;
      const f=String(r.fecha||"").slice(0,10), m=min(r.minutos);
      if(!m||!/^\d{4}-\d{2}-\d{2}$/.test(f))continue;
      if(f.startsWith(ym)){real+=m;if(r.tipo!=="ministerio")adicional+=m;realDia.add(f);realTipo.add(f+"|"+r.tipo)}
      if(f>=inicioHistorial && f<hoy && !histDias.has(f)){
        const d=fecha(f).getDay();if(Number.isInteger(d)){historial[d]++;histDias.add(f)}
      }
    }
    for(const f of Object.keys(ag)){
      if(!f.startsWith(ym))continue;
      const p=ag[f]||{}, m=min(p.minutosPrevistos);if(realTipo.has(f+"|"+(p.tipo||"ministerio")))continue;
      if(f<hoy){if(m)anulados++;continue}
      plan+=m;if(p.tipo && p.tipo!=="ministerio")adicionalPlan+=m;
    }
    const actual=computable(real,adicional), previsto=computable(real+plan,adicional+adicionalPlan);
    const faltan=Math.max(0,objetivo-previsto);
    const maxDia=Math.min(360,Math.max(30,min(input.maxDia)||120));
    const ultimo=new Date(fechaHoy.getFullYear(),fechaHoy.getMonth()+1,0).getDate();
    const libres=[], dias=[];
    for(let d=fechaHoy.getDate();d<=ultimo;d++){
      const f=ym+"-"+String(d).padStart(2,"0"), wd=fecha(f).getDay();
      let motivo="";
      if(realDia.has(f))motivo="Registrado";
      else if(own(ag,f))motivo="Ya planificado";
      else if(descanso.has(wd))motivo="Descanso";
      else if(input.evitarEventos!==false && eventos.has(f))motivo="Evento";
      else if(f===hoy&&input.incluirHoy===false)motivo="Hoy excluido";
      const fila={fecha:f,wd,motivo,excluido:excluir.has(f)};
      dias.push(fila);
      if(!motivo&&!fila.excluido)libres.push(fila);
    }
    // El objetivo mensual de Inicio utiliza el mismo cómputo de 55 h
    // cuando hay actividades adicionales. Los nuevos planes son Ministerio.
    const posible=adicional+adicionalPlan>0?Math.max(0,LIMITE-previsto):faltan;
    const repartir=Math.min(faltan,posible,libres.length*maxDia);
    const orden=libres.slice().sort((a,b)=>historial[b.wd]-historial[a.wd]||a.fecha.localeCompare(b.fecha));
    const n=repartir>0?Math.min(orden.length,repartir,input.modo==="repartido"?orden.length:Math.ceil(repartir/maxDia)):0;
    // Reparto entero exacto; sin redondear al alza ni superar el máximo.
    const elegidos=orden.slice(0,n).sort((a,b)=>a.fecha.localeCompare(b.fecha));
    const base=n?Math.floor(repartir/n):0, resto=n?repartir%n:0;
    const propuesta=elegidos.map((d,i)=>({fecha:d.fecha,tipo:"ministerio",minutos:base+(i<resto?1:0)})).filter(d=>d.minutos>0);
    const nuevo=propuesta.reduce((sum,d)=>sum+d.minutos,0);
    const cierre=computable(real+plan+nuevo,adicional+adicionalPlan);
    return {hoy,objetivo,real,actual,plan,previsto,faltan,nuevo,cierre,pendiente:Math.max(0,objetivo-cierre),dias,propuesta,anulados,limite:adicional+adicionalPlan>0&&objetivo>LIMITE, maxDia};
  }
  function agregar(agenda,propuesta){
    const nueva={...agenda};
    for(const d of propuesta){
      if(own(nueva,d.fecha))return null;
      nueva[d.fecha]={tipo:d.tipo,companero:"",minutosPrevistos:d.minutos,hora:""};
    }
    return nueva;
  }
  function revertir(agenda,escritos){
    const nueva={...agenda};let n=0;
    for(const d of escritos)if(own(nueva,d.fecha)&&JSON.stringify(nueva[d.fecha])===JSON.stringify(d.valor)){delete nueva[d.fecha];n++}
    return {agenda:nueva,n};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={calcular,agregar,revertir};return}
  const $=id=>document.getElementById(id);
  const fmt=m=>typeof formatearTiempo==="function"?formatearTiempo(m):min(m)+" min";
  let sesion=null;
  function contexto(opciones={}){
    let descanso=[], eventos=[];
    try{const a=JSON.parse(localStorage.getItem("miServicio.descansoV27651")||"[]");if(Array.isArray(a))descanso=a}catch(e){}
    try{eventos=root.MiServicioEventosCalendario?.listar()||[]}catch(e){}
    return {...opciones,hoy:ISO(new Date()),objetivo:estado.preferencias?.objetivoMensualMinutos,registros:estado.registros||[],agenda:estado.agendaSalidas||{},descanso,eventos};
  }
  function resumen(hoy){const c=contexto({maxDia:120,modo:"habitual",evitarEventos:true,incluirHoy:true});if(typeof hoy==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(hoy))c.hoy=hoy;return calcular(c)}
  const diaTexto=f=>fecha(f).toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short"});
  function actualiza(){
    if(!sesion)return;
    const d=$("evoPlanDialog"), opt=sesion.opt;
    const c=calcular(contexto({...opt,excluir:[...opt.excluir]}));sesion.resultado=c;
    $("evoPlanMes").textContent=fecha(ISO(new Date())).toLocaleDateString("es-ES",{month:"long",year:"numeric"});
    $("evoPlanObjetivo").textContent=c.objetivo?fmt(c.objetivo):"Sin fijar";
    $("evoPlanReal").textContent=fmt(c.actual);
    $("evoPlanPrevisto").textContent=fmt(c.previsto);
    $("evoPlanCierre").textContent=fmt(c.cierre);
    $("evoPlanFalta").textContent=c.objetivo?(c.pendiente?fmt(c.pendiente)+" por cubrir":"Objetivo cubierto con la previsión"):"Fija un objetivo mensual en Ajustes.";
    $("evoPlanBarraActual").style.width=(c.objetivo?Math.min(100,c.actual/c.objetivo*100):0)+"%";
    $("evoPlanBarraPropuesta").style.width=(c.objetivo?Math.min(100,c.cierre/c.objetivo*100):0)+"%";
    $("evoPlanEstado").textContent=!c.objetivo?"Sin objetivo mensual":c.actual>=c.objetivo?"Objetivo ya cumplido":c.faltan===0?"Tus planes actuales son suficientes":c.nuevo?"Añadir "+fmt(c.nuevo)+" en "+c.propuesta.length+(c.propuesta.length===1?" día":" días"):"No quedan huecos compatibles";
    $("evoPlanAviso").textContent=(c.limite?"El cómputo actual de Mi Servicio limita a 55 h si hay actividades adicionales. ":"")+(c.anulados?c.anulados+(c.anulados===1?" plan pasado sin registro no cuenta. ":" planes pasados sin registro no cuentan. "):"")+(c.pendiente&&c.objetivo?"Puedes ajustar las opciones o dejar el objetivo como está. ":"")+"Nunca se modifican los planes existentes.";
    const cont=$("evoPlanLista");cont.replaceChildren();
    for(const p of c.propuesta){
      const r=document.createElement("div");r.className="evo-plan-fila";
      const a=document.createElement("span");a.textContent=diaTexto(p.fecha);
      const b=document.createElement("strong");b.textContent=fmt(p.minutos);r.append(a,b);cont.append(r);
    }
    const grid=$("evoPlanDias");grid.replaceChildren();
    for(const x of c.dias){
      const b=document.createElement("button");b.type="button";b.setAttribute("data-bt-no","");b.className="evo-plan-dia";b.dataset.fecha=x.fecha;
      b.textContent=String(fecha(x.fecha).getDate());
      b.disabled=!!x.motivo;
      b.setAttribute("aria-label",diaTexto(x.fecha)+(x.motivo?", "+x.motivo:""));
      b.title=x.motivo||"Incluir o excluir este día";
      b.setAttribute("aria-pressed",String(!x.motivo&&!x.excluido));
      if(x.motivo)b.classList.add("bloqueado");
      b.addEventListener("click",()=>{if(opt.excluir.has(x.fecha))opt.excluir.delete(x.fecha);else opt.excluir.add(x.fecha); actualiza();$("evoPlanDias").querySelector('[data-fecha="'+x.fecha+'"]')?.focus()});
      grid.append(b);
    }
    $("evoPlanAplicar").disabled=!c.objetivo||!c.propuesta.length;
  }
  function firma(c){return JSON.stringify([c.hoy,c.objetivo,c.actual,c.previsto,c.cierre,c.propuesta])}
  function cerrar(){
    const d=$("evoPlanDialog");if(!d)return;
    const origen=sesion?.origen; sesion=null;
    if(d.open&&typeof d.close==="function")d.close();d.remove();
    try{origen?.focus({preventScroll:true})}catch(e){}
  }
  function guardar(){
    if(!sesion)return;
    const anterior=sesion.resultado, opt=sesion.opt;
    const nuevo=calcular(contexto({...opt,excluir:[...opt.excluir]}));
    if(firma(anterior)!==firma(nuevo)){actualiza();$("evoPlanCambio").textContent="Tus datos han cambiado. Revisa la propuesta actualizada antes de confirmar.";return}
    if(!nuevo.propuesta.length)return;
    const antes=estado.agendaSalidas||{}, agenda=agregar(antes,nuevo.propuesta);
    if(!agenda){actualiza();$("evoPlanCambio").textContent="Un día ya tiene plan. Revisa la nueva propuesta.";return}
    const escritos=nuevo.propuesta.map(d=>({fecha:d.fecha,valor:{...agenda[d.fecha]}}));
    estado.agendaSalidas=agenda;
    if(!guardarAgendaSalidas()){estado.agendaSalidas=antes;$("evoPlanCambio").textContent="No se pudo guardar. No se ha aplicado el plan.";return}
    cerrar(); actualizarTodaLaInterfaz();
    avisoV202("✓ "+escritos.length+" "+(escritos.length===1?"día añadido":"días añadidos")+" al plan",()=>{
      const anterior=estado.agendaSalidas||{}, r=revertir(anterior,escritos);
      if(!r.n){avisoV202("No hay planes nuevos sin modificar para deshacer.");return}
      estado.agendaSalidas=r.agenda;
      if(!guardarAgendaSalidas()){estado.agendaSalidas=anterior;avisoV202("No se pudo deshacer.");return}
      actualizarTodaLaInterfaz();
      avisoV202(r.n===escritos.length?"Plan deshecho":"Se quitaron sólo los planes nuevos que no habían cambiado.");
    });
  }
  function abrir(){
    if($("evoPlanDialog"))return;
    sesion={origen:document.activeElement,opt:{maxDia:120,modo:"habitual",evitarEventos:true,incluirHoy:true,excluir:new Set()}};
    const d=document.createElement("dialog");d.id="evoPlanDialog";d.setAttribute("aria-labelledby","evoPlanTitulo");d.className="evo-plan-dialog";
    d.innerHTML='<header class="evo-plan-head"><div><small id="evoPlanMes"></small><h2 id="evoPlanTitulo">Ajustar mi plan</h2></div><button id="evoPlanCerrar" type="button" aria-label="Cerrar planificación">×</button></header>'+
      '<div class="evo-plan-scroll"><div class="evo-plan-totales"><div><small>Objetivo</small><strong id="evoPlanObjetivo"></strong></div><div><small>Real computable</small><strong id="evoPlanReal"></strong></div><div><small>Previsión actual</small><strong id="evoPlanPrevisto"></strong></div><div><small>Con propuesta</small><strong id="evoPlanCierre"></strong></div></div>'+
      '<div class="evo-plan-barra" aria-hidden="true"><i id="evoPlanBarraPropuesta"></i><b id="evoPlanBarraActual"></b></div><p id="evoPlanFalta" class="evo-plan-falta" aria-live="polite"></p>'+
      '<section class="evo-plan-opciones" aria-label="Opciones de planificación"><label>Máximo por salida<select id="evoPlanMax"><option value="30">30 min</option><option value="60">1 h</option><option value="90">1 h 30 min</option><option value="120" selected>2 h</option><option value="180">3 h</option><option value="240">4 h</option></select></label>'+
      '<label>Reparto<select id="evoPlanModo"><option value="habitual">Menos días · habituales</option><option value="repartido">Más días · menos tiempo</option></select></label>'+
      '<label class="evo-plan-check"><input id="evoPlanEv" type="checkbox" checked> Evitar días con eventos</label><label class="evo-plan-check"><input id="evoPlanHoy" type="checkbox" checked> Incluir hoy si está libre</label>'+
      '<details><summary>Elegir días disponibles</summary><p>Verde: disponible · gris: bloqueado. Toca para excluir o volver a incluir.</p><div id="evoPlanDias" class="evo-plan-dias"></div></details></section>'+
      '<section class="evo-plan-sugerencia"><h3 id="evoPlanEstado" aria-live="polite"></h3><div id="evoPlanLista"></div><p id="evoPlanAviso"></p></section>'+
      '<button class="evo-plan-sec" type="button" id="evoPlanSimular">¿Y si…? Probar escenarios ›</button><p id="evoPlanCambio" role="status"></p></div>'+
      '<footer class="evo-plan-footer"><button id="evoPlanAplicar" type="button">Confirmar y añadir al plan</button><button id="evoPlanCancelar" type="button">Cancelar</button></footer>';
    d.querySelectorAll("button").forEach(b=>b.setAttribute("data-bt-no",""));
    document.body.append(d);
    $("evoPlanCerrar").addEventListener("click",cerrar);$("evoPlanCancelar").addEventListener("click",cerrar);
    d.addEventListener("cancel",e=>{e.preventDefault();cerrar()});
    $("evoPlanMax").addEventListener("change",e=>{sesion.opt.maxDia=Number(e.target.value);actualiza()});
    $("evoPlanModo").addEventListener("change",e=>{sesion.opt.modo=e.target.value;actualiza()});
    $("evoPlanEv").addEventListener("change",e=>{sesion.opt.evitarEventos=e.target.checked;actualiza()});
    $("evoPlanHoy").addEventListener("change",e=>{sesion.opt.incluirHoy=e.target.checked;actualiza()});
    $("evoPlanAplicar").addEventListener("click",guardar);
    $("evoPlanSimular").addEventListener("click",()=>{cerrar();root.MiServicioV27674?.syAbrir()});
    actualiza();
    if(typeof d.showModal==="function")d.showModal();else d.setAttribute("open","");
  }
  root.MiServicioPlanEvolution={calcular,resumen,abrir,agregar,revertir};
})(typeof window!=="undefined"?window:globalThis);
