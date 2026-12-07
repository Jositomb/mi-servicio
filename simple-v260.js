/* V260 · Navegación sencilla y contexto en su lugar. */
function actualizarInicioSimpleV260(){
    const hoy=fechaLocalISO(new Date());
    const raw=estado.agendaSalidas?.[hoy];
    const plan=raw?normalizarAgendaDia(raw):null;
    const subtitulo=document.querySelector("#botonCalendarioInicio .inicio-mini-subtitulo");
    const texto=plan?`Hoy: ${nombreActividad(plan.tipo)}${plan.companero?` con ${plan.companero}`:""}`:"Ver y planificar actividad";
    if(subtitulo&&subtitulo.textContent!==texto)subtitulo.textContent=texto;
    const descanso=document.getElementById("progresoPersonaje")?.classList.contains("ritmo-pausa")||false;
    document.getElementById("vista-inicio")?.toggleAttribute("data-descanso-v260",descanso);
}
function instalarSimpleV260(){
    document.getElementById("abrirAjustesV260")?.addEventListener("click",()=>seleccionarVista("ajustes"));
    document.getElementById("volverAjustesV260")?.addEventListener("click",()=>seleccionarVista(estado.ultimaVistaPrincipalV260||"inicio"));
    document.getElementById("metaDetalleV260")?.addEventListener("toggle",e=>{
        if(e.target.open){actualizarMeta();sincronizarMetaVisualV152();}
    });
    const inicio=document.getElementById("vista-inicio");
    if(inicio)new MutationObserver(m=>{if(m.every(x=>{const n=x.target.nodeType===3?x.target.parentNode:x.target;return n&&n.closest&&n.closest("#rapidoV27675")}))return;actualizarInicioSimpleV260()}).observe(inicio,{childList:true,subtree:true});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)actualizarInicioSimpleV260();});
    actualizarInicioSimpleV260();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarSimpleV260);else instalarSimpleV260();
