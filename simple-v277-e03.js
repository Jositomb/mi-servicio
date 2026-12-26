/* V260 · Navegación sencilla y contexto en su lugar. */
/* V277 Evolution · La información del día cambia sin guardar ni modificar registros. */
function evoResumenDiaV277(ahora, plan, minutos, crono) {
    const hora = ahora.getHours();
    if (crono) return crono === "pausa" ? "Cronómetro en pausa" : "Actividad en curso · Cronómetro";
    if (hora >= 19 && minutos > 0) return "Total de hoy: " + formatearTiempo(minutos);
    if (plan) {
        const detalle = [plan.hora, nombreActividad(plan.tipo), plan.minutosPrevistos ? formatearTiempo(plan.minutosPrevistos) : "", plan.companero ? "con " + plan.companero : ""].filter(Boolean).join(" · ");
        if (hora < 19 || minutos === 0) return (hora >= 19 ? "Plan de hoy: " : "Hoy: ") + detalle;
    }
    if (minutos > 0) return "Hoy llevas " + formatearTiempo(minutos);
    return hora < 12 ? "Organiza tu actividad de hoy" : "Ver y planificar actividad";
}
function actualizarInicioSimpleV260(){
    const ahora=new Date(), hoy=fechaLocalISO(ahora);
    const raw=estado.agendaSalidas?.[hoy];
    const plan=raw?normalizarAgendaDia(raw):null;
    const subtitulo=document.querySelector("#botonCalendarioInicio .inicio-mini-subtitulo:not(#lemaFechaV27683)");
    const minutos=sumarMinutos((estado.registros||[]).filter(r=>r && r.fecha===hoy));
    const crono=document.body.classList.contains("cronometro-activo-v264") ? (document.body.classList.contains("cronometro-pausado-v27642")?"pausa":"marcha") : "";
    const texto=evoResumenDiaV277(ahora,plan,minutos,crono);
    if(subtitulo&&subtitulo.textContent!==texto)subtitulo.textContent=texto;
    const descanso=document.getElementById("progresoPersonaje")?.classList.contains("ritmo-pausa")||false;
    document.getElementById("vista-inicio")?.toggleAttribute("data-descanso-v260",descanso);
}
function instalarEvolutionV277(){
    const modo=document.getElementById("evoModo"), info=document.getElementById("evoModoInfo");
    const clave="miServicio.experienciaV277";
    function aplicar(valor){
        const esencial=valor==="esencial";
        document.documentElement.toggleAttribute("data-evo-esencial",esencial);
        modo?.querySelectorAll("[data-evo-modo]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.evoModo===(esencial?"esencial":"completo"))));
        if(info)info.textContent=esencial?"Esencial: esconde sugerencias y detalles secundarios. Completo los recupera.":"Completo: todas tus opciones habituales.";
        if(typeof programarEncajeV260==="function")programarEncajeV260(true);
    }
    let guardado="completo";try{guardado=localStorage.getItem(clave)||guardado}catch(e){}
    aplicar(guardado);
    modo?.addEventListener("click",e=>{
        const valor=e.target.closest("[data-evo-modo]")?.dataset.evoModo;
        if(!valor)return;
        try{localStorage.setItem(clave,valor)}catch(e){}
        aplicar(valor);
    });
    function ir(vista){
        const boton=document.querySelector('.nav-item[data-vista="'+vista+'"]');
        if(boton)boton.click();else seleccionarVista(vista);
    }
    document.getElementById("evoAbrirMeta")?.addEventListener("click",()=>ir("metaanual"));
    document.getElementById("evoVolverDatos")?.addEventListener("click",()=>ir("estadisticas"));
    window.addEventListener("miServicio:registroGuardadoV188",()=>setTimeout(actualizarInicioSimpleV260,100));
    window.MiServicioRendimiento.cada("resumen-dia",actualizarInicioSimpleV260,15000,{vista:"inicio",alActivar:false});
    window.addEventListener("miServicio:cronometroVisualV277",actualizarInicioSimpleV260);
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
    instalarEvolutionV277();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarSimpleV260);else instalarSimpleV260();
