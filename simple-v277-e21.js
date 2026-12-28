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
    const destino=document.getElementById("e18ObjetivoTotal"),objetivo=Number(estado.preferencias?.objetivoMensualMinutos)||0;
    if(destino){const t=objetivo>0?"de "+formatearTiempo(objetivo):"Sin objetivo definido";if(destino.textContent!==t)destino.textContent=t;}

    const raw=estado.agendaSalidas?.[hoy];
    const p=raw?normalizarAgendaDia(raw):null;
    const plan=p&&window.MiServicioE08?.estadoPlan(hoy,p,estado.registros||[],hoy)!=="registrada"?p:null;
    const subtitulo=document.querySelector("#botonCalendarioInicio .inicio-mini-subtitulo:not(#lemaFechaV27683)");
    const minutos=sumarMinutos((estado.registros||[]).filter(r=>r && r.fecha===hoy));
    const crono=document.body.classList.contains("cronometro-activo-v264") ? (document.body.classList.contains("cronometro-pausado-v27642")?"pausa":"marcha") : "";
    const texto=evoResumenDiaV277(ahora,plan,minutos,crono);
    if(subtitulo&&subtitulo.textContent!==texto)subtitulo.textContent=texto;
    const descanso=document.getElementById("progresoPersonaje")?.classList.contains("ritmo-pausa")||false;
    document.getElementById("vista-inicio")?.toggleAttribute("data-descanso-v260",descanso);
    window.MiServicioE08?.pintarInicio();
}
function instalarEvolutionV277(){
    const modo=document.getElementById("evoModo"), info=document.getElementById("evoModoInfo");
    const clave="miServicio.vistaClaraE07";
    const root=document.documentElement;
    const desplegables=["evoDesgloseE07","evoMetaAgendaE07"];
    const grupos=[
        ["evoAnalisisE07","vista-estadisticas","data-evo-analisis-abierto"],
        ["evoHoyE07","vista-registrar","data-evo-hoy-abierto"]
    ];
    function abrirGrupo(grupo,abierto){
        const [id,vista,attr]=grupo, boton=document.getElementById(id);
        document.getElementById(vista)?.toggleAttribute(attr,abierto);
        boton?.setAttribute("aria-expanded",String(abierto));
    }
    function aplicar(valor){
        const clara=valor!=="completo";
        root.toggleAttribute("data-evo-clara",clara);
        root.removeAttribute("data-evo-esencial");
        modo?.querySelectorAll("[data-evo-modo]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.evoModo===(clara?"clara":"completo"))));
        if(info)info.textContent=clara?"Clara: solo lo esencial para el día a día.":"Completa: incluye atajos, selección múltiple y análisis avanzados.";
        desplegables.forEach(id=>{const d=document.getElementById(id);if(d)d.open=!clara});
        grupos.forEach(g=>{const b=document.getElementById(g[0]);if(b)b.hidden=!clara;abrirGrupo(g,false)});
        window.dispatchEvent(new Event("miServicio:modoClaraE07"));
        if(typeof programarEncajeV260==="function")programarEncajeV260(true);
    }
    grupos.forEach(g=>{const b=document.getElementById(g[0]);b?.addEventListener("click",()=>abrirGrupo(g,b.getAttribute("aria-expanded")!=="true"))});
    // Una sola experiencia. No se sobrescribe la preferencia histórica.
    aplicar("clara");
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
    document.getElementById("estadoConexionV190")?.addEventListener("click",()=>{
        seleccionarVista("ajustes");
        document.querySelector('#e08Ajustes [data-e08-aj="ayuda"]')?.click();
    });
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
