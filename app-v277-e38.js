/* =========================================================
   MI SERVICIO · ÍNDICE DE MANTENIMIENTO · V93
   =========================================================
   Este archivo sigue siendo único para no arriesgar datos ni comportamiento.
   A partir de aquí las mejoras se localizarán por bloques funcionales:

   01 · Configuración, constantes y almacenamiento
   02 · Navegación y vistas
   03 · Inicio y progreso mensual
   04 · Registro de actividad
   05 · Calendario y planificación
   06 · Historial
   07 · Estadísticas
   08 · Meta / año de servicio
   09 · Ajustes y preferencias
   10 · Copias de seguridad / importación / exportación
   11 · OneDrive
   12 · Tiempo
   13 · Personajes y animaciones
   14 · Inicialización y eventos

   IMPORTANTE:
   V93 NO cambia lógica, datos ni nombres públicos.
   Es una primera fase de organización segura antes de modularizar.
   ========================================================= */

/* V103 · Historial fase 3
   historial.js ya ofrece filtrado por actividad y búsqueda como funciones puras.
   El renderizado, edición y borrado permanecen en este archivo hasta validar filtros.
*/

/* V102 · Historial: utilidades puras disponibles en window.MiServicioHistorial.
   Las implementaciones heredadas permanecen como fallback durante la validación. */

/* V96 · Integración progresiva de storage
   Estos adaptadores usan el módulo core/storage.js cuando está disponible.
   Mantienen exactamente el mismo formato JSON y las mismas claves.
*/
function msStorageLeer(clave, valorPorDefecto = null) {
    if (window.MiServicioStorage) {
        return window.MiServicioStorage.leer(clave, valorPorDefecto);
    }
    try {
        const contenido = localStorage.getItem(clave);
        return contenido === null ? valorPorDefecto : JSON.parse(contenido);
    } catch (error) {
        console.error(`[Mi Servicio] No se pudo leer "${clave}"`, error);
        return valorPorDefecto;
    }
}

function msStorageGuardar(clave, valor) {
    if (window.MiServicioStorage) {
        return window.MiServicioStorage.guardar(clave, valor);
    }
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
        return true;
    } catch (error) {
        console.error(`[Mi Servicio] No se pudo guardar "${clave}"`, error);
        return false;
    }
}


/* V94 · Primer módulo real
   core/config.js se carga como ES6 antes de este archivo.
   Durante esta fase app-v27.js conserva sus constantes originales para garantizar
   compatibilidad exacta; las iremos sustituyendo por MiServicioConfig una a una.
*/

/* V95 · Capa de almacenamiento modular
   core/storage.js expone window.MiServicioStorage.
   En esta fase no se cambian todavía las llamadas antiguas a localStorage:
   primero validamos que el módulo carga correctamente y después migraremos
   cada bloque funcional sin modificar las claves ni el formato de los datos.
*/



// =========================================================
// MI SERVICIO WEB
// app.js
// =========================================================

"use strict";


// =========================================================
// CLAVES DE ALMACENAMIENTO
// =========================================================

const STORAGE_KEYS = {
    registros: "miServicio.registros",
    preferencias: "miServicio.preferencias",
    ultimaCopiaSeguridad: "miServicio.ultimaCopiaSeguridad",
    onedriveConectado: "miServicio.onedriveConectado",
    ultimaSyncOneDrive: "miServicio.ultimaSyncOneDrive",
    ultimaModificacionLocal: "miServicio.ultimaModificacionLocal",
    agendaSalidas: "miServicio.agendaSalidas"
};


// =========================================================
// CAPA DE ALMACENAMIENTO
// =========================================================

const almacenamiento = {

    leer(clave, valorPorDefecto) {

        try {

            const contenido =
                localStorage.getItem(clave);

            if (!contenido) {
                return valorPorDefecto;
            }

            return JSON.parse(contenido);

        } catch (error) {

            console.error(
                `No se pudo leer ${clave}:`,
                error
            );

            return valorPorDefecto;
        }
    },


    guardar(clave, valor) {

        try {

            return msStorageGuardar(clave, valor);

        } catch (error) {

            console.error(
                `No se pudo guardar ${clave}:`,
                error
            );

            return false;
        }
    },


    eliminar(clave) {

        try {

            localStorage.removeItem(clave);

            return true;

        } catch (error) {

            console.error(
                `No se pudo eliminar ${clave}:`,
                error
            );

            return false;
        }
    }
};


// =========================================================
// ESTADO GENERAL
// =========================================================

const estado = {

    vistaActual: "inicio",

    filtroHistorial: "todos",

    registros: [],

    // Planificación del ministerio por fecha:
    // { "2026-09-18": "Marta", ... }
    agendaSalidas: {},

    preferencias: {
        tipoPublicador: "publicador",
        personajeProgreso: "hombre",
        objetivoMensualMinutos: 0,
        mostrarLDC: true,
        mostrarAsambleas: true,
        mostrarOtras: true
    },

    registroPendienteBorrar: null,

    registroPendienteEditar: null,

    estadisticas: {
        periodo: "semana",
        fechaReferencia: new Date()
    }
};


// =========================================================
// INICIO DE LA APLICACIÓN
// =========================================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        importarTransferenciaDesdeURL();

        cargarDatos();

        configurarNavegacion();

        configurarSelectorActividad();

        configurarFormulario();

        configurarHistorial();

        configurarEdicionRegistros();

        configurarFiltrosHistorial();

        configurarEstadisticas();

        configurarAjustes();

        configurarCalendarioInicio();

        configurarRecordatorioCopiaSeguridad();

        configurarSincronizacionIPhone();

        configurarTransferenciaPantallaInicio();

        configurarOneDrive();

        establecerFechaActual();
        
        seleccionarActividad(ultimaActividadV260());

        cargarFormularioAjustes();

        actualizarTodaLaInterfaz();

        actualizarRecordatorioCopiaSeguridad();

        seleccionarVista(
            "inicio"
        );

        console.log(
            "Mi Servicio Web iniciado correctamente"
        );
    }
);


// =========================================================
// CARGAR DATOS
// =========================================================

function cargarDatos() {

    estado.registros =
        leerJSON(
            STORAGE_KEYS.registros,
            []
        );

    estado.agendaSalidas =
        leerJSON(
            STORAGE_KEYS.agendaSalidas,
            {}
        );

    if (
        !estado.agendaSalidas ||
        typeof estado.agendaSalidas !== "object" ||
        Array.isArray(estado.agendaSalidas)
    ) {
        estado.agendaSalidas = {};
    }

    estado.agendaSalidas =
        Object.fromEntries(
            Object.entries(estado.agendaSalidas)
                .map(([fecha, valor]) => [
                    fecha,
                    normalizarAgendaDia(valor),
                    valor
                ])
                .filter(([fecha, valor, original]) => agendaDiaConservableV27672(fecha, valor, original))
                .map(([fecha, valor]) => [fecha, valor])
        );

    estado.preferencias =
        leerJSON(
            STORAGE_KEYS.preferencias,
            {
                tipoPublicador:
                    "publicador",

                personajeProgreso:
                    "hombre",

                objetivoMensualMinutos:
                    0,
                mostrarLDC: true,
                mostrarAsambleas: true,
                mostrarOtras: true
            }
        );


    // -----------------------------------------
    // Comprobar registros
    // -----------------------------------------

    if (
        !Array.isArray(
            estado.registros
        )
    ) {

        estado.registros = [];
    }


    // -----------------------------------------
    // Comprobar preferencias
    // -----------------------------------------

    if (
        !estado.preferencias ||
        typeof estado.preferencias !==
            "object"
    ) {

        estado.preferencias = {

            tipoPublicador:
                "publicador",

            personajeProgreso:
                "hombre",

            objetivoMensualMinutos:
                0,
            mostrarLDC: true,
            mostrarAsambleas: true,
            mostrarOtras: true
        };
    }


    // -----------------------------------------
    // Completar preferencias antiguas
    // -----------------------------------------

    if (
        !estado.preferencias
            .tipoPublicador
    ) {

        estado.preferencias
            .tipoPublicador =
                "publicador";
    }


    if (
        !["hombre","mujer","koala","mariposa","pantera","tortuga","liebre","corazon","pajarito","gatito"].includes(
            estado.preferencias
                .personajeProgreso
        )
    ) {

        estado.preferencias
            .personajeProgreso =
                "hombre";
    }


    if (
        !Number.isFinite(
            Number(
                estado.preferencias
                    .objetivoMensualMinutos
            )
        )
    ) {

        estado.preferencias
            .objetivoMensualMinutos =
                0;
    }

    [
        "mostrarLDC",
        "mostrarAsambleas",
        "mostrarOtras"
    ].forEach(clave => {
        if (typeof estado.preferencias[clave] !== "boolean") {
            estado.preferencias[clave] = true;
        }
    });


    estado.preferencias.nombreOtras=normalizarNombreOtrasV260(estado.preferencias.nombreOtras);
    normalizarRegistros();
}


// =========================================================
// NORMALIZAR REGISTROS
// =========================================================

/* V109: normalizarRegistros → registrar.js */



// =========================================================
// LEER JSON
// =========================================================

function leerJSON(
    clave,
    valorPorDefecto
) {

    return almacenamiento.leer(
        clave,
        valorPorDefecto
    );
}


// =========================================================
// GUARDAR JSON
// =========================================================

function guardarJSON(
    clave,
    valor
) {

    const claveDatos=[STORAGE_KEYS.registros,STORAGE_KEYS.preferencias,STORAGE_KEYS.agendaSalidas].includes(clave);
    const ok = claveDatos&&!aplicandoDatosOneDrive
      ? window.MiServicioE15Seguridad.guardarCambioLocal(localStorage,clave,valor)
      : almacenamiento.guardar(clave, valor);
    if(ok && claveDatos)
        window.dispatchEvent(new Event("miServicio:datosGuardadosE15"));
    return ok;
}


// =========================================================
// GUARDAR REGISTROS
// =========================================================

/* V109: guardarRegistros → registrar.js */



// =========================================================
// GUARDAR PREFERENCIAS
// =========================================================



function estadoSyncV134(texto, tipo="ok") {
    almacenamiento.guardar("miServicio.estadoSyncV134",{texto,tipo,fecha:new Date().toISOString()});
    try{
        window.dispatchEvent(new CustomEvent("miServicio:estadoSyncV190",{detail:{texto,tipo}}));
    }catch(e){}
    const el=document.getElementById("estadoSyncV134"); if(!el)return;
    const icono=tipo==="subiendo"?"↑":tipo==="bajando"?"↓":tipo==="pendiente"?"⚠︎":"✓";
    el.textContent=`${icono} ${texto}`;
}
function guardarSnapshotLocalV134(){
 const snap={formato:"mi-servicio-snapshot-local",version:2,guardadoEn:new Date().toISOString(),
 registros:estado.registros,preferencias:estado.preferencias,agendaSalidas:estado.agendaSalidas};
 almacenamiento.guardar("miServicio.snapshotAnteriorV134",snap);
 const h=almacenamiento.leer("miServicio.historialCopiasV136",[]);
 const l=Array.isArray(h)?h:[]; l.unshift(snap);
 almacenamiento.guardar("miServicio.historialCopiasV136",l.slice(0,5)); return true;
}
function resumenCopiaV140(copia){
 const registros=Array.isArray(copia?.registros)?copia.registros:[];
 const minutos=registros.reduce((sum,r)=>sum+(Number(r.minutosTotales)||((Number(r.horas)||0)*60+(Number(r.minutos)||0))),0);
 const fecha=new Date(copia?.guardadoEn);
 const fechaTexto=Number.isNaN(fecha.getTime())?"Fecha desconocida":fecha.toLocaleString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
 return {registros:registros.length,minutos,fechaTexto};
}
function restaurarCopiaV136(i){
 const l=almacenamiento.leer("miServicio.historialCopiasV136",[]),c=Array.isArray(l)?l[i]:null;if(!c)return;
 const r=resumenCopiaV140(c);
 const detalle=`Copia del ${r.fechaTexto}\n${r.registros} registros · ${formatearTiempo(r.minutos)} acumuladas\n\n¿Quieres restaurarla?\nAntes se guardará el estado actual.`;
 if(!confirm(detalle))return;
 const seguridad=window.MiServicioE15Seguridad;
 if(!Array.isArray(c.registros)){alert("La copia no es válida.");return}
 const registros=normalizarRegistrosImportados(c.registros);
 const preferencias=normalizarPreferenciasImportadas(c.preferencias||{});
 const agenda=c.agendaSalidas&&typeof c.agendaSalidas==="object"&&!Array.isArray(c.agendaSalidas)?c.agendaSalidas:{};
 if(!window.MiServicioE15GuardarPrevia()){alert("No hay espacio para proteger los datos actuales.");return}
 const resultado=seguridad.restaurarLocal(localStorage,{registros:JSON.stringify(registros),preferencias:JSON.stringify(preferencias),agenda:JSON.stringify(agenda)});
 if(!resultado.ok){alert(seguridad.mensaje(resultado));return}
 estado.registros=registros;estado.preferencias=preferencias;estado.agendaSalidas=agenda;
 marcarCambioLocalV133();window.dispatchEvent(new Event("miServicio:datosGuardadosE15"));
 cargarFormularioAjustes({forzar:true});actualizarTodaLaInterfaz();renderHistorialCopiasV136();programarSincronizacionOneDrive();
}
function renderHistorialCopiasV136(){
 const host=document.getElementById("historialCopiasV136");if(!host)return;
 const l=almacenamiento.leer("miServicio.historialCopiasV136",[]);
 if(!Array.isArray(l)||!l.length){host.innerHTML='<div class="v136-empty">Todavía no hay copias anteriores.</div>';return;}
 host.innerHTML=l.map((c,i)=>{
   const r=resumenCopiaV140(c);
   return `<div class="v140-backup-row">
      <div class="v140-backup-info">
        <strong>🕘 ${r.fechaTexto}</strong>
        <small>${r.registros} registros · ${formatearTiempo(r.minutos)} acumuladas</small>
      </div>
      <button type="button" onclick="restaurarCopiaV136(${i})">Restaurar</button>
   </div>`;
 }).join("");
}
function configurarEstadoSyncV134(){
    const a=document.getElementById("versionPublicadaV156");
    if(!a||document.getElementById("estadoSyncV134"))return;
    const el=document.createElement("div"); el.id="estadoSyncV134";
    el.style.cssText="font-size:12px;text-align:center;margin-top:6px;font-weight:600;";
    a.insertAdjacentElement("beforebegin",el);
    const g=almacenamiento.leer("miServicio.estadoSyncV134",null);
    if(!navigator.onLine) estadoSyncV134("Sin conexión · cambios pendientes","pendiente");
    else if(g?.texto) estadoSyncV134(g.texto,g.tipo||"ok");
    else estadoSyncV134("Preparado para sincronizar","ok");
}
window.addEventListener("offline",()=>estadoSyncV134("Sin conexión · cambios pendientes","pendiente"));
window.addEventListener("online",()=>{estadoSyncV134("Conexión recuperada · sincronizando…","subiendo");setTimeout(()=>sincronizarConOneDrive(false),300);});
function obtenerRevisionLocalV133() {
    const n = Number(almacenamiento.leer("miServicio.syncRevision", 0));
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}
function establecerRevisionLocalV133(v) {
    const n = Number(v);
    almacenamiento.guardar("miServicio.syncRevision",
        Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0);
}
function marcarCambioLocalV133() {
    establecerRevisionLocalV133(obtenerRevisionLocalV133() + 1);
    almacenamiento.guardar("miServicio.onedriveCambioLocalPendiente", true);
    almacenamiento.guardar(STORAGE_KEYS.ultimaModificacionLocal, new Date().toISOString());
    estadoSyncV134(navigator.onLine ? "Cambio pendiente de sincronizar" : "Sin conexión · cambio pendiente","pendiente");
}
function guardarPreferencias() {
    const guardado = guardarJSON(STORAGE_KEYS.preferencias, estado.preferencias);
    if (guardado && !aplicandoDatosOneDrive) {
        marcarCambioLocalV133();
        programarSincronizacionOneDrive();
    }
    return guardado;
}


// =========================================================
// NAVEGACIÓN
// =========================================================

const posicionesHarmonyE26=new Map();
const vistasConMemoriaE26=new Set(["plan","historial","estadisticas"]);
function destinoScrollE26(anterior,vista,manual,posiciones){
 return manual&&anterior!==vista&&vistasConMemoriaE26.has(vista)?Math.max(0,Number(posiciones.get(vista))||0):0;
}
function configurarNavegacion() {

    const botones =
        document.querySelectorAll(
            ".nav-item"
        );


    botones.forEach(
        boton => {

            boton.addEventListener(
                "click",
                () => {

                    const vista =
                        boton.dataset.vista;


                    if (!vista) {
                        return;
                    }


                    seleccionarVista(vista,{manual:true});
                }
            );
        }
    );
}


// =========================================================
// SELECCIONAR VISTA
// =========================================================

function seleccionarVista(
    vista, {manual=false}={}
) {
    if(vista === "meta")vista="metaanual";
    if(vista==="metaanual"){
        vista="estadisticas";
        const anual=document.querySelector('#segmentoStatsV264 [data-seg-v264="anio"]');
        if(anual)anual.click();
        if(document.documentElement.hasAttribute("data-evo-clara"))window.MiServicioE08?.seleccionarPeriodo("anio");
    }
    const vistaElemento =
        document.getElementById(
            `vista-${vista}`
        );


    if (!vistaElemento) {

        console.warn(
            `No existe la vista: vista-${vista}`
        );

        return;
    }


    // -----------------------------------------
    // Guardamos la vista activa
    // -----------------------------------------

    if(vista !== "ajustes")estado.ultimaVistaPrincipalV260=vista;
    const avatar=document.getElementById("abrirAjustesV260");
    if(avatar)avatar.setAttribute("aria-pressed",String(vista === "ajustes"));

    const anterior=estado.vistaActual;
    if(vistasConMemoriaE26.has(anterior)&&anterior!==vista)posicionesHarmonyE26.set(anterior,Math.max(0,window.scrollY||0));
    const destino=destinoScrollE26(anterior,vista,manual,posicionesHarmonyE26);
    if(!manual||anterior===vista)posicionesHarmonyE26.delete(vista);
    estado.vistaActual =
        vista;


    // E32: one synchronous visibility change; never hide the selected view.
    if(vista!=="inicio"&&document.body.classList.contains("inicio-encajado-v260")){
        document.body.classList.remove("inicio-encajado-v260");
        limpiarEncajeV260();
    }
    for(const elemento of document.querySelectorAll(".vista")){
        if(elemento===vistaElemento)continue;
        if(elemento.classList.contains("activa"))elemento.classList.remove("activa");
        if(!elemento.hidden)elemento.hidden=true;
        if(elemento.style.getPropertyValue("display")!=="none"||elemento.style.getPropertyPriority("display")!=="important")
            elemento.style.setProperty("display","none","important");
    }
    if(vistaElemento.hidden)vistaElemento.hidden=false;
    if(vistaElemento.style.getPropertyValue("display")==="none")vistaElemento.style.removeProperty("display");
    if(!vistaElemento.classList.contains("activa"))vistaElemento.classList.add("activa");

    // -----------------------------------------
    // Actualizar barra inferior
    // -----------------------------------------

    document
        .querySelectorAll(
            ".nav-item"
        )
        .forEach(
            boton => {

                const activa = boton.dataset.vista === (vista === "metaanual" ? "estadisticas" : vista);
                boton.classList.toggle("activo", activa);
                if (activa) boton.setAttribute("aria-current", "page");
                else boton.removeAttribute("aria-current");
            }
        );


    // -----------------------------------------
    // Título
    // -----------------------------------------

    const titulos = {

        inicio:
            "Inicio",

        registrar:
            "Registrar",

        historial:
            "Historial",

        estadisticas:
            "Datos",

        plan:
            "Plan",

        metaanual:
            "Meta",

        meta:
            "Meta",

        ajustes:
            "Ajustes"
    };


    ponerTexto(
        "tituloVista",
        titulos[vista] ||
            "Mi Servicio"
    );


    // -----------------------------------------
    // Actualizar contenido de la vista
    // -----------------------------------------

    switch (vista) {

        case "inicio":

            actualizarInicio();
            if(anterior!==vista)refrescarFraseAlVolverAInicio();

            break;


        case "registrar":

            prepararPantallaRegistrar();

            break;


        case "historial":

            renderizarHistorial();

            break;


        case "estadisticas":

            actualizarEstadisticas();
            actualizarMeta();
            sincronizarMetaVisualV152();

            break;


        case "meta":
        case "metaanual":

            actualizarMeta();
            sincronizarMetaVisualV152();

            break;


        case "plan":

            if(typeof actualizarCalendarioInicio==="function")actualizarCalendarioInicio();

            break;


        case "ajustes":

            cargarFormularioAjustes({forzar:anterior!=="ajustes"});

            break;
    }


    // -----------------------------------------
    // Volver arriba
    // -----------------------------------------

    window.scrollTo({top:destino,behavior:"instant"});
    if(vista==="inicio")requestAnimationFrame(animarActividadGuardadaV260);
    window.dispatchEvent(new Event("miServicio:vistaE08"));
}


// =========================================================
// SELECTOR DE ACTIVIDAD
// =========================================================

function configurarSelectorActividad() {

    const botones =
        document.querySelectorAll(
            ".actividad-boton"
        );


    botones.forEach(
        boton => {

            boton.addEventListener(
                "click",
                () => {

                    const tipo =
                        boton.dataset.tipo;


                    if (!tipo) {
                        return;
                    }


                    seleccionarActividad(
                        tipo
                    );
                }
            );
        }
    );
}


// =========================================================
// SELECCIONAR ACTIVIDAD
// =========================================================

function seleccionarActividad(
    tipo
) {

    const tiposValidos = [
        "ministerio",
        "ldc",
        "asambleas",
        "otras"
    ];


    if (
        !tiposValidos.includes(
            tipo
        )
    ) {

        tipo =
            "ministerio";
    }


    recordarActividadV260(tipo);

    const campoTipo =
        document.getElementById(
            "tipoRegistro"
        );


    if (campoTipo) {

        campoTipo.value =
            tipo;
    }


    document
        .querySelectorAll(
            ".actividad-boton"
        )
        .forEach(
            boton => {

                boton.classList.toggle(
                    "seleccionada",
                    boton.dataset.tipo ===
                        tipo
                );
            }
        );

    if(typeof actualizarRegistrarV203 === "function") actualizarRegistrarV203();
    const grupoCursos = document.getElementById("grupoCursosBiblicos");
    if (grupoCursos) {
        grupoCursos.classList.toggle("oculto", tipo !== "ministerio");
        if (tipo !== "ministerio") reiniciarCursosBiblicos();
    }

    const grupoCompanero = document.getElementById("grupoCompaneroMinisterio");
    if (grupoCompanero) {
        grupoCompanero.classList.remove("oculto");
    }
}


// =========================================================
// FIN BLOQUE 1
// =========================================================

// =========================================================
// BLOQUE 2
// FORMULARIO + REGISTRO + HISTORIAL + BORRADO
// =========================================================


// =========================================================
// CONFIGURAR FORMULARIO
// =========================================================

function configurarFormulario() {

    const formulario =
        document.getElementById(
            "formRegistro"
        );

    if (!formulario) {
        return;
    }

    configurarCamposTiempoFaciles(
        "horasRegistro",
        "minutosRegistro"
    );

    // V203: los atajos de Registrar añaden tiempo; edición conserva sus presets.

    configurarCursosBiblicos();

    if(formulario.dataset.e23Submit==="1")return;
    formulario.dataset.e23Submit="1";
    let guardando=false,ultimoGuardado=0;
    formulario.addEventListener("submit",evento=>{
        evento.preventDefault();
        if(guardando || (Date.now()-ultimoGuardado<900 && tiempoFormularioV203()===0))return;
        guardando=true;
        const cantidad=estado.registros.length;
        try{
            registrarActividad();
            if(estado.registros.length>cantidad)ultimoGuardado=Date.now();
        }finally{guardando=false;}
    });
}


// =========================================================
// CURSOS BÍBLICOS
// =========================================================
/* V109: configurarCursosBiblicos → registrar.js */


/* V109: obtenerCursosBiblicosFormulario → registrar.js */


/* V109: reiniciarCursosBiblicos → registrar.js */


// =========================================================
// CAMPOS Y ATAJOS DE TIEMPO
// =========================================================

function configurarCamposTiempoFaciles(idHoras, idMinutos) {

    [idHoras, idMinutos].forEach(id => {
        const campo = document.getElementById(id);

        if (!campo || campo.dataset.seleccionFacil === "1") {
            return;
        }

        campo.dataset.seleccionFacil = "1";

        const seleccionarTodo = () => {
            setTimeout(() => {
                try {
                    campo.select();
                } catch (error) {
                    // Algunos navegadores móviles no exponen select()
                    // de forma completa en inputs numéricos.
                }
            }, 0);
        };

        campo.addEventListener("focus", seleccionarTodo);
        campo.addEventListener("click", seleccionarTodo);

        campo.addEventListener("blur", () => {
            if (campo.value === "") {
                campo.value = "0";
            }
        });
    });
}


function configurarAtajosTiempo(selector, idHoras, idMinutos) {

    const horas = document.getElementById(idHoras);
    const minutos = document.getElementById(idMinutos);

    if (!horas || !minutos) {
        return;
    }

    document.querySelectorAll(selector).forEach(boton => {

        if (boton.dataset.atajoConfigurado === "1") {
            return;
        }

        boton.dataset.atajoConfigurado = "1";

        boton.addEventListener("click", () => {
            const total = Math.max(
                0,
                Number(boton.dataset.minutos) || 0
            );

            horas.value = String(Math.floor(total / 60));
            minutos.value = String(total % 60);

            const grupo = boton.closest(".atajos-tiempo");
            if (grupo) {
                grupo.querySelectorAll(".atajo-tiempo").forEach(elemento => {
                    elemento.classList.toggle(
                        "seleccionado",
                        elemento === boton
                    );
                });
            }

            if (typeof vibrar === "function") {
                vibrar(10);
            }
        });
    });
}


// =========================================================
// PREPARAR PANTALLA REGISTRAR
// =========================================================

/* V109: prepararPantallaRegistrar → registrar.js */



// =========================================================
// ESTABLECER FECHA ACTUAL
// =========================================================

function establecerFechaActual() {

    const campoFecha =
        document.getElementById(
            "fechaRegistro"
        );

    if (!campoFecha) {
        return;
    }

    campoFecha.value =
        fechaLocalISO(
            new Date()
        );
}


// =========================================================
// REGISTRAR ACTIVIDAD
// =========================================================

/* V109: registrarActividad → registrar.js */



// =========================================================
// MENSAJES DEL FORMULARIO
// =========================================================

function mostrarMensajeFormulario(
    elemento,
    texto,
    esError
) {

    if (!elemento) {
        return;
    }

    elemento.textContent =
        texto;

    elemento.classList.remove(
        "error",
        "exito",
        "visible"
    );

    elemento.classList.add(
        "visible"
    );

    elemento.classList.add(
        esError
            ? "error"
            : "exito"
    );
}


function limpiarMensajeFormulario(
    elemento
) {

    if (!elemento) {
        return;
    }

    elemento.textContent =
        "";

    elemento.classList.remove(
        "error",
        "exito",
        "visible"
    );
}


// =========================================================
// CONFIGURAR HISTORIAL
// =========================================================

function configurarHistorial() {

    const botonRegistrar =
        document.getElementById(
            "botonRegistrarDesdeHistorial"
        );


    if (botonRegistrar) {

        botonRegistrar.addEventListener(
            "click",
            () => {

                seleccionarVista(
                    "registrar"
                );
            }
        );
    }


    // -----------------------------------------
    // Modal de borrado
    // -----------------------------------------

    const cancelar =
        document.getElementById(
            "cancelarBorrado"
        );

    const confirmar =
        document.getElementById(
            "confirmarBorrado"
        );

    const fondo =
        document.querySelector(
            "#modalBorrar .modal-fondo"
        );


    if (cancelar) {

        cancelar.addEventListener(
            "click",
            cerrarModalBorrado
        );
    }


    if (confirmar) {

        confirmar.addEventListener(
            "click",
            confirmarEliminarRegistro
        );
    }


    if (fondo) {

        fondo.addEventListener(
            "click",
            cerrarModalBorrado
        );
    }


    // -----------------------------------------
    // Escape cierra el modal
    // -----------------------------------------

    document.addEventListener(
        "keydown",
        evento => {

            if (
                evento.key ===
                "Escape"
            ) {

                cerrarModalBorrado();
            }
        }
    );
}


// =========================================================
// CONFIGURAR FILTROS DEL HISTORIAL
// =========================================================

function configurarFiltrosHistorial() {

    document
        .querySelectorAll(
            ".filtro-historial"
        )
        .forEach(
            boton => {

                boton.addEventListener(
                    "click",
                    () => {

                        seleccionarFiltroHistorial(
                            boton.dataset.filtro
                        );
                    }
                );
            }
        );
}


// =========================================================
// SELECCIONAR FILTRO
// =========================================================

function seleccionarFiltroHistorial(
    filtro
) {

    const filtrosValidos = [
        "todos",
        "ministerio",
        "ldc",
        "asambleas",
        "otras"
    ];


    if (
        !filtrosValidos.includes(
            filtro
        )
    ) {

        return;
    }


    estado.filtroHistorial =
        filtro;


    document
        .querySelectorAll(
            ".filtro-historial"
        )
        .forEach(
            boton => {

                boton.classList.toggle(
                    "activo",
                    boton.dataset.filtro ===
                        filtro
                );
                boton.setAttribute("aria-pressed",String(boton.dataset.filtro===filtro));
            }
        );


    renderizarHistorial();
}


// =========================================================
// OBTENER REGISTROS FILTRADOS
// =========================================================

/* V109: obtenerRegistrosFiltrados → registrar.js */



// =========================================================
// RENDERIZAR HISTORIAL
// =========================================================

/* V105: renderizarHistorial trasladada a historial-render.js */



// =========================================================
// AGRUPAR REGISTROS POR FECHA
// =========================================================

/* V105: agruparRegistrosPorFecha trasladada a historial-render.js */



// =========================================================
// TÍTULO DE FECHA DEL HISTORIAL
// =========================================================

/* V105: tituloFechaHistorial trasladada a historial-render.js */



// =========================================================
// ESTADO VACÍO DEL HISTORIAL
// =========================================================

/* V105: actualizarEstadoVacioHistorial trasladada a historial-render.js */



// =========================================================
// CREAR TARJETA DEL HISTORIAL
// =========================================================

/* V105: crearTarjetaHistorial trasladada a historial-render.js */



// =========================================================
// EDICIÓN DE REGISTROS
// =========================================================

/* V106: configurarEdicionRegistros trasladada a historial-edicion.js */



function abrirModalEdicion(id) {

    const registro =
        estado.registros.find(
            elemento => elemento.id === id
        );

    if (!registro) {
        return;
    }

    capturarRetornoEdicionV260(id);
    estado.registroPendienteEditar = id;

    const modal = document.getElementById("modalEditar");
    const fecha = document.getElementById("editarFecha");
    const tipo = document.getElementById("editarTipo");
    const horas = document.getElementById("editarHoras");
    const minutos = document.getElementById("editarMinutos");
    const notas = document.getElementById("editarNotas");
    const companero = document.getElementById("editarCompanero");
    const grupoCompanero = document.getElementById("grupoEditarCompanero");
    const mensaje = document.getElementById("mensajeEditarRegistro");

    if (!modal || !fecha || !tipo || !horas || !minutos || !notas) {
        return;
    }

    fecha.value = registro.fecha;
    tipo.value = registro.tipo;

    const total = Math.max(Number(registro.minutos) || 0, 0);
    horas.value = String(Math.floor(total / 60));
    minutos.value = String(total % 60);
    notas.value = registro.notas || "";
    if (companero) companero.value = registro.companero || "";
    if (grupoCompanero) {
        grupoCompanero.classList.remove("oculto");
    }
    tipo.onchange = () => {
        if (grupoCompanero) grupoCompanero.classList.remove("oculto");
    };

    document
        .querySelectorAll(".atajo-tiempo-edicion")
        .forEach(boton => boton.classList.remove("seleccionado"));

    // Solo ofrecemos actividades que estén visibles en Ajustes,
    // manteniendo siempre disponible el tipo actual del registro.
    Array.from(tipo.options).forEach(
        opcion => {
            opcion.hidden =
                opcion.value !== registro.tipo
                && !actividadVisible(opcion.value);
        }
    );

    if (mensaje) {
        mensaje.textContent = "";
        mensaje.classList.remove("error");
    }

    modal.classList.remove("oculto");
    modal.setAttribute("aria-hidden", "false");

    setTimeout(() => fecha.focus(), 0);
}


function cerrarModalEdicion() {

    estado.registroPendienteEditar = null;

    const modal = document.getElementById("modalEditar");

    if (!modal) {
        return;
    }

    modal.classList.add("oculto");
    modal.setAttribute("aria-hidden", "true");
    requestAnimationFrame(restaurarRetornoEdicionV260);
}


/* V106: guardarEdicionRegistro trasladada a historial-edicion.js */



// =========================================================
// ABRIR MODAL DE BORRADO
// =========================================================

function abrirModalBorrado(
    id
) {

    estado.registroPendienteBorrar =
        id;


    const modal =
        document.getElementById(
            "modalBorrar"
        );


    if (!modal) {
        return;
    }


    modal.classList.remove(
        "oculto"
    );


    modal.setAttribute(
        "aria-hidden",
        "false"
    );
}


// =========================================================
// CERRAR MODAL DE BORRADO
// =========================================================

function cerrarModalBorrado() {

    estado.registroPendienteBorrar =
        null;


    const modal =
        document.getElementById(
            "modalBorrar"
        );


    if (!modal) {
        return;
    }


    modal.classList.add(
        "oculto"
    );


    modal.setAttribute(
        "aria-hidden",
        "true"
    );
}


// =========================================================
// CONFIRMAR BORRADO
// =========================================================

/* V106: confirmarEliminarRegistro trasladada a historial-edicion.js */



// =========================================================
// ORDENAR REGISTROS
// =========================================================

/* V109: compararRegistrosPorFecha → registrar.js */



// =========================================================
// FIN BLOQUE 2
// =========================================================

// =========================================================
// BLOQUE 3
// INICIO + RESUMEN MENSUAL + OBJETIVO
// =========================================================


// =========================================================
// ACTUALIZAR INICIO
// =========================================================

function actualizarInicio() {

    actualizarNombreMes();

    actualizarCalendarioInicio();

    const registrosMes =
        obtenerRegistrosMesActual();


    // -----------------------------------------
    // Total del mes
    // -----------------------------------------

    const total =
        sumarMinutos(
            registrosMes
        );


    // -----------------------------------------
    // Ministerio
    // -----------------------------------------

    const ministerio =
        sumarMinutos(
            registrosMes.filter(
                registro => {

                    return (
                        registro.tipo ===
                        "ministerio"
                    );
                }
            )
        );


    // -----------------------------------------
    // LDC
    // -----------------------------------------

    const ldc =
        sumarMinutos(
            registrosMes.filter(
                registro => {

                    return (
                        registro.tipo ===
                        "ldc"
                    );
                }
            )
        );


    // -----------------------------------------
    // Asambleas
    // -----------------------------------------

    const asambleas =
        sumarMinutos(
            registrosMes.filter(
                registro => {

                    return (
                        registro.tipo ===
                        "asambleas"
                    );
                }
            )
        );


    // -----------------------------------------
    // Otras
    // -----------------------------------------

    const otras =
        sumarMinutos(
            registrosMes.filter(
                registro => {

                    return (
                        registro.tipo ===
                        "otras"
                    );
                }
            )
        );


    const totalVisible =
        ministerio +
        (actividadVisible("ldc") ? ldc : 0) +
        (actividadVisible("asambleas") ? asambleas : 0) +
        (actividadVisible("otras") ? otras : 0);

    // -----------------------------------------
    // Mostrar resultados
    // -----------------------------------------

    ponerTexto(
        "totalMes",
        formatearTiempo(
            totalVisible
        )
    );


    ponerTexto(
        "totalMinisterio",
        formatearTiempo(
            ministerio
        )
    );


    ponerTexto(
        "totalLDC",
        formatearTiempo(
            ldc
        )
    );


    ponerTexto(
        "totalAsambleas",
        formatearTiempo(
            asambleas
        )
    );


    ponerTexto(
        "totalOtras",
        formatearTiempo(
            otras
        )
    );


    // -----------------------------------------
    // Mostrar "Otras" solamente si hay datos
    // -----------------------------------------

    const filaOtras =
        document.getElementById(
            "filaOtras"
        );


    if (filaOtras) {

        filaOtras.classList.toggle(
            "oculto",
            !actividadVisible("otras") || otras === 0
        );
    }


    // -----------------------------------------
    // Gráfico circular del mes
    // -----------------------------------------

    actualizarGraficoInicio({
        total,
        ministerio,
        ldc,
        asambleas,
        otras
    });


    // -----------------------------------------
    // Objetivo mensual
    // -----------------------------------------

    const computoMes=calcularComputoMesMeta(registrosMes);
    pintarComputoMesV260(document.getElementById("computoObjetivoMesV260"),computoMes);
    actualizarObjetivo(computoMes.computable);
    actualizarFraseAnimoInicio(computoMes.computable);
}


// =========================================================
// FRASE DE ÁNIMO DINÁMICA EN INICIO
// =========================================================
function actualizarFraseAnimoInicio(totalMinutos, forzarNueva = false) {
    const elemento = document.getElementById("fraseAnimoInicio");
    if (!elemento) return;

    const objetivo = Number(estado.preferencias?.objetivoMensualMinutos || 0);
    const porcentaje = objetivo > 0 ? Math.max(0, (totalMinutos / objetivo) * 100) : 0;
    const ahora = new Date();
    const diasMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0).getDate();
    const ritmoEsperado = (ahora.getDate() / diasMes) * 100;
    const diferencia = porcentaje - ritmoEsperado;

    let frases;
    if (objetivo > 0 && porcentaje >= 100) {
        frases = [
            "¡Objetivo conseguido! Disfruta de todo lo que has logrado. 🎉",
            "¡Meta alcanzada! Un mes lleno de buenos esfuerzos. 🏁",
            "¡Lo conseguiste! Cada pequeño paso ha contado. ✨"
        ];
    } else if (objetivo > 0 && diferencia >= 5) {
        frases = [
            "¡Muy buen ritmo! Vas por delante y cada esfuerzo suma. 🐇",
            "Vas con margen. Sigue disfrutando de cada paso. ✨",
            "¡Qué buen avance! Mantén ese ritmo sin perder la calma. 🌱"
        ];
    } else if (objetivo > 0 && diferencia <= -5) {
        frases = [
            "Poco a poco. Un buen día puede cambiar el ritmo del mes. 🐢",
            "No hace falta correr: lo importante es seguir avanzando. 🌱",
            "Cada rato cuenta. Hoy puede ser un buen día para sumar. ✨"
        ];
    } else {
        frases = [
            "Vas al ritmo del mes. Sigue así, paso a paso. 🚶",
            "Cada paso cuenta. Sigue avanzando. ✨",
            "Buen ritmo: constancia, calma y a seguir. 🌿"
        ];
    }

    // Si solo estamos refrescando datos de Inicio, mantenemos la frase actual.
    // Se fuerza una frase nueva únicamente al entrar o volver a la app.
    if (!forzarNueva && elemento.dataset.ultimaFrase) return;

    const claveUltimaFrase = "miServicio.ultimaFraseAnimoInicio";
    let ultimaFrase = "";

    try {
        ultimaFrase = localStorage.getItem(claveUltimaFrase) || "";
    } catch (error) {
        ultimaFrase = elemento.dataset.ultimaFrase || "";
    }

    const personal=frasePersonalV260();
    if(personal && ultimaFrase!==personal)frases=[personal];

    const candidatas = frases.filter(frase => frase !== ultimaFrase);
    const disponibles = candidatas.length ? candidatas : frases;
    const indice = Math.floor(Math.random() * disponibles.length);
    const fraseElegida = disponibles[indice];

    elemento.textContent = fraseElegida;
    elemento.dataset.ultimaFrase = fraseElegida;

    try {
        localStorage.setItem(claveUltimaFrase, fraseElegida);
    } catch (error) {
        // Si el navegador bloquea localStorage, seguimos usando dataset.
    }
}

// =========================================================
// CAMBIAR FRASE AL VOLVER A ENTRAR EN LA APP
// =========================================================
let ultimoCambioFraseEntrada = 0;

function refrescarFraseAlVolverAInicio() {
    const ahora = Date.now();
    if (ahora - ultimoCambioFraseEntrada < 900) return;

    const vistaInicio = document.getElementById("vista-inicio");
    if (!vistaInicio || !vistaInicio.classList.contains("activa")) return;

    ultimoCambioFraseEntrada = ahora;

    const total=resumenMesV143(new Date()).total;
    actualizarFraseAnimoInicio(total, true);
}

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
        setTimeout(refrescarFraseAlVolverAInicio, 80);
    }
});

window.addEventListener("pageshow", () => {
    setTimeout(refrescarFraseAlVolverAInicio, 80);
});

window.addEventListener("focus", () => {
    setTimeout(refrescarFraseAlVolverAInicio, 80);
});

// =========================================================
// CALENDARIO DEL MES EN INICIO
// =========================================================

/* V110: configurarCalendarioInicio → planificacion.js */



/* V110: actualizarCalendarioInicio → planificacion.js */



/* V110: formatearTiempoCortoCalendario → planificacion.js */



/* V110: mostrarDetalleDiaCalendario → planificacion.js */





/* V110: normalizarAgendaDia → planificacion.js */



function formatoMinutosPlan(minutos) {
    const n=Math.max(0,Number(minutos)||0), h=Math.floor(n/60), m=n%60;
    return m ? `${h ? h+" h " : ""}${m} min` : (h ? `${h} h` : "");
}
/* V110: minutosPlanificadosMesActual → planificacion.js */

/* V110: claseActividadCalendario → planificacion.js */



// =========================================================
// AGENDA DE SALIDAS DEL MINISTERIO
// =========================================================

/* V110: agendarSalidaCalendario → planificacion.js */



/* V110: asegurarModalAgendaSalida → planificacion.js */



/* V110: abrirModalAgendaSalida → planificacion.js */



/* V110: cerrarModalAgendaSalida → planificacion.js */



function guardarSalidaDesdeModal(fechaForzada = "") {
    const modal = document.getElementById("modalAgendaSalida");
    const input = document.getElementById("nombreAgendaSalida");
    const tipo = document.getElementById("tipoAgendaSalida");
    const mensaje = document.getElementById("mensajeAgendaSalida");
    const guardar = document.getElementById("guardarAgendaSalida");

    if (!modal || !input || !tipo || !guardar) return;

    const fechaISO =
        fechaForzada ||
        modal.dataset.fecha ||
        "";

    const nombre =
        input.value.trim();

    const tipoActividad =
        [
            "ministerio",
            "ldc",
            "asambleas",
            "otras"
        ].includes(tipo.value)
            ? tipo.value
            : "ministerio";

    if (!fechaISO) {
        if (mensaje) {
            mensaje.textContent =
                "No se pudo identificar el día. Cierra y vuelve a abrirlo.";
        }
        return;
    }

    if (!nombre) {
        if (mensaje) {
            mensaje.textContent =
                "Escribe con quién saldrás.";
        }
        input.focus();
        return;
    }

    if (
        !estado.agendaSalidas ||
        typeof estado.agendaSalidas !== "object"
    ) {
        estado.agendaSalidas = {};
    }

    // Guardado optimista: el botón responde inmediatamente.
    guardar.disabled = true;
    guardar.textContent = "Guardando…";

    const anteriores={...estado.agendaSalidas};
    const hora=document.getElementById("horaAgendaV202")?.value||"";
    const cantidad=Number(document.getElementById("repetirAgendaV202")?.value)||1;
    const resultado=prepararSalidasV202(anteriores,fechaISO,{
        tipo:tipoActividad,companero:nombre,
        minutosPrevistos:Number(document.getElementById("duracionAgendaSalida")?.value||0),hora
    },cantidad);
    estado.agendaSalidas=resultado.agenda;
    if(!guardarAgendaSalidas()){
        estado.agendaSalidas=anteriores;
        guardar.disabled=false;guardar.textContent="Guardar";
        if(mensaje)mensaje.textContent="No se pudo guardar la salida. Inténtalo de nuevo.";
        return;
    }
    if(cantidad>1)avisoV202(`${resultado.guardadas} salidas guardadas${resultado.omitidas?` · ${resultado.omitidas} fechas ocupadas conservadas`:""}`);

    if (mensaje) {
        mensaje.textContent = "Guardado ✓";
        mensaje.classList.add("exito");
    }

    // Primero cerramos el modal para que la respuesta visual sea inmediata.
    cerrarModalAgendaSalida();

    actualizarCalendarioInicio();

    const fecha =
        fechaDesdeISO(fechaISO);

    const registrosDia =
        estado.registros.filter(
            registro =>
                registro.fecha === fechaISO
        );

    mostrarDetalleDiaCalendario(
        fecha.getDate(),
        fecha.getMonth(),
        fecha.getFullYear(),
        registrosDia
    );
    actualizarTodaLaInterfaz();
}


/* V110: quitarSalidaAgendada → planificacion.js */



// =========================================================
// GRÁFICO CIRCULAR DEL MES
// =========================================================


// =========================================================
// ÓRBITAS DINÁMICAS · V120
// Separa automáticamente los círculos según su tamaño real.
// =========================================================
function resolverColisionesOrbitasV120() {
    if(document.body.classList.contains("inicio-encajado-v260")){componerInicioEncajadoV260();return;}
    if(document.body.dataset.ambiente==="autor"){componerAutorV260();return;}
    const contenedor = document.querySelector("#vista-inicio .orbita-grafico");
    if (!contenedor) return;

    const nodos = [...contenedor.querySelectorAll(".orbita-actividad")];
    const centroNodo = contenedor.querySelector(".orbita-centro");
    if (nodos.length < 2 || !centroNodo) return;

    const caja = contenedor.getBoundingClientRect();
    if (!caja.width || !caja.height) return;

    const leer = nodo => {
        const r = nodo.getBoundingClientRect();
        return {
            nodo,
            x: r.left - caja.left + r.width / 2,
            y: r.top - caja.top + r.height / 2,
            radio: Math.max(r.width, r.height) / 2
        };
    };

    const items = nodos.map(leer);
    const centro = leer(centroNodo);
    const separacion = 10;
    const borde = 5;

    function separar(a, b, pesoA, pesoB) {
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distancia = Math.hypot(dx, dy);
        if (distancia < 0.1) {
            dx = 1; dy = 0.35;
            distancia = Math.hypot(dx, dy);
        }
        const minima = a.radio + b.radio + separacion;
        if (distancia >= minima) return;

        const falta = minima - distancia;
        const ux = dx / distancia;
        const uy = dy / distancia;
        a.x -= ux * falta * pesoA;
        a.y -= uy * falta * pesoA;
        b.x += ux * falta * pesoB;
        b.y += uy * falta * pesoB;
    }

    for (let vuelta = 0; vuelta < 30; vuelta++) {
        for (let i = 0; i < items.length; i++) {
            for (let j = i + 1; j < items.length; j++) {
                separar(items[i], items[j], 0.5, 0.5);
            }
            separar(items[i], centro, 0.78, 0.22);
        }

        for (const a of items) {
            a.x = Math.max(a.radio + borde, Math.min(caja.width - a.radio - borde, a.x));
            a.y = Math.max(a.radio + borde, Math.min(caja.height - a.radio - borde, a.y));
        }
        centro.x = Math.max(centro.radio + borde, Math.min(caja.width - centro.radio - borde, centro.x));
        centro.y = Math.max(centro.radio + borde, Math.min(caja.height - centro.radio - borde, centro.y));
    }

    for (const a of items) {
        a.nodo.style.setProperty("left", `${(a.x / caja.width) * 100}%`, "important");
        a.nodo.style.setProperty("top", `${(a.y / caja.height) * 100}%`, "important");
    }
    centroNodo.style.setProperty("left", `${(centro.x / caja.width) * 100}%`, "important");
    centroNodo.style.setProperty("top", `${(centro.y / caja.height) * 100}%`, "important");
}

function actualizarGraficoInicio({
    total,
    ministerio,
    ldc,
    asambleas,
    otras
}) {
    const grafico = document.getElementById("graficoInicio");
    const leyenda = document.getElementById("leyendaGraficoInicio");
    const fechaProgreso = document.getElementById("fechaProgresoMes");

    if (fechaProgreso) {
        const hoy = new Date();
        fechaProgreso.textContent =
            `${String(hoy.getDate()).padStart(2, "0")}/` +
            `${String(hoy.getMonth() + 1).padStart(2, "0")}/` +
            `${hoy.getFullYear()}`;
    }
    if (!grafico || !leyenda) return;
    requestAnimationFrame(()=>{actualizarReflejosAutorV260();componerAutorV260();});

    const actividades = [
        {
            tipo:"ministerio", nombre:"Ministerio", minutos:ministerio,
            icono:`<span class="sector-icono sector-libro"><span class="libro-sol">☀</span><small>DISFRUTE</small></span>`
        },
        {
            tipo:"ldc", nombre:"LDC", minutos:ldc,
            icono:`<span class="sector-icono sector-emoji">🛠️</span>`
        },
        {
            tipo:"asambleas", nombre:"Asambleas", minutos:asambleas,
            icono:`<span class="sector-icono sector-auditorio"><i></i><i></i><i></i><i></i><i></i><i></i></span>`
        },
        {
            tipo:"otras", nombre:nombreActividad("otras"), minutos:otras,
            icono:`<span class="sector-icono sector-emoji">✨</span>`
        }
    ];

    datosGraficoPersonalV260={total,ministerio,ldc,asambleas,otras};
    const activas=actividades.filter(a=>Number.isFinite(Number(a.minutos))&&Number(a.minutos)>0).map(a=>({...a,minutos:Number(a.minutos)}));
    const totalVisible=activas.reduce((s,a)=>s+a.minutos,0);
    const estilo=leerEstiloGraficoV260();
    grafico.dataset.estilo=estilo;
    if(estilo!=="burbujas"){
        grafico.innerHTML=crearGraficoPersonalV260(estilo,estilo==="mosaico"?actividades.filter(a=>actividadVisible(a.tipo)):activas);
        leyenda.innerHTML="";leyenda.hidden=true;return;
    }

    if(!activas.length || totalVisible<=0){
        grafico.innerHTML=`
          <div class="orbita-centro orbita-centro-solo">
            <strong>0 min</strong><span>este mes</span>
          </div>`;
        leyenda.innerHTML=""; leyenda.hidden=true; return;
    }

    const posicionesPorCantidad={
      1:[{x:50,y:23}],
      2:[{x:27,y:50},{x:73,y:50}],
      3:[{x:50,y:20},{x:24,y:66},{x:76,y:66}],
      4:[{x:50,y:18},{x:82,y:50},{x:50,y:82},{x:18,y:50}]
    };
    const posiciones=posicionesPorCantidad[activas.length] || posicionesPorCantidad[4];

    const minPct=Math.min(...activas.map(a=>a.minutos/totalVisible*100));
    const maxPct=Math.max(...activas.map(a=>a.minutos/totalVisible*100));

    const circulos=activas.map((a,i)=>{
      const pctExact=a.minutos/totalVisible*100;
      const pct=Math.round(pctExact);
      // Escala visual clara pero controlada: 88–132 px según participación.
      const normalizado=maxPct===minPct ? .5 : (pctExact-minPct)/(maxPct-minPct);
      const tam=Math.round(88 + normalizado*44);
      const pos=posiciones[i];
      return `
        <div class="orbita-actividad orbita-${a.tipo}" role="button" tabindex="0" data-actividad-inicio="${a.tipo}" data-porcentaje-real="${pct}" title="Ver registros del mes"
             style="--orb-x:${pos.x}%;--orb-y:${pos.y}%;--orb-size:${tam}px"
             aria-label="${textoArcosV260(a.nombre)}: ${formatearTiempo(a.minutos)}, ${pct}%">
          ${a.icono}
          <strong>${textoArcosV260(a.nombre)}</strong>
          <span>${formatearTiempo(a.minutos)}</span>
          <b>${pct}%</b>
        </div>`;
    }).join("");

    grafico.innerHTML=`
      <div class="orbita-grafico orbita-cantidad-${activas.length}">
        <div class="orbita-lineas" aria-hidden="true">
          <span class="orbita-trazo orbita-trazo-a"></span>
          <span class="orbita-trazo orbita-trazo-b"></span>
          <i class="orbita-punto orbita-punto-a"></i>
          <i class="orbita-punto orbita-punto-b"></i>
        </div>
        ${circulos}
        <div class="orbita-centro">
          <strong>${formatearTiempo(totalVisible)}</strong>
          <span>este mes</span>
        </div>
      </div>`;

    leyenda.innerHTML="";
    leyenda.hidden=true;
    requestAnimationFrame(resolverColisionesOrbitasV120);
}

// =========================================================
// NOMBRE DEL MES ACTUAL
// =========================================================

function actualizarNombreMes() {

    const hoy =
        new Date();


    const texto =
        new Intl.DateTimeFormat(
            "es-ES",
            {
                month: "long",
                year: "numeric"
            }
        ).format(
            hoy
        );


    ponerTexto(
        "nombreMes",
        capitalizar(
            texto
        )
    );
}


// =========================================================
// OBTENER REGISTROS DEL MES ACTUAL
// =========================================================

/* V109: obtenerRegistrosMesActual → registrar.js */



// =========================================================
// OBJETIVO MENSUAL
// =========================================================
//
// IMPORTANTE:
// Para el objetivo mensual computa TODO el tiempo
// registrado: Ministerio, LDC, Asambleas y Otras.
// =========================================================

function actualizarObjetivo(
    totalComputableMes
) {

    const objetivo =
        Math.max(
            Number(
                estado.preferencias
                    .objetivoMensualMinutos
            ) || 0,
            0
        );


    // -----------------------------------------
    // Porcentaje
    // -----------------------------------------

    document.getElementById("vista-inicio")?.toggleAttribute("data-e35-sin-meta",objetivo<=0);

    const porcentaje =
        objetivo > 0
            ? Math.round(
                (
                    totalComputableMes /
                    objetivo
                ) * 100
            )
            : 0;


    // -----------------------------------------
    // Valor registrado
    // -----------------------------------------

    ponerTexto(
        "valorObjetivo",
        formatearTiempo(
            totalComputableMes
        )
    );


    // -----------------------------------------
    // Porcentaje
    // -----------------------------------------

    ponerTexto(
        "porcentajeObjetivo",
        `${porcentaje}%`
    );


    // -----------------------------------------
    // Barra de progreso
    // -----------------------------------------

    const barra =
        document.getElementById(
            "barraProgreso"
        );


    const pista=document.querySelector("#progresoPersonaje .progreso-pista");
    if(pista){
        if(objetivo>0){
            pista.setAttribute("role","progressbar");pista.setAttribute("aria-label","Meta mensual");
            pista.setAttribute("aria-valuemin","0");pista.setAttribute("aria-valuemax","100");
            pista.setAttribute("aria-valuenow",String(Math.max(0,Math.min(100,porcentaje))));
            pista.setAttribute("aria-valuetext",porcentaje>=100?"Meta alcanzada":porcentaje+"%");
        }else for(const a of ["role","aria-label","aria-valuemin","aria-valuemax","aria-valuenow","aria-valuetext"])pista.removeAttribute(a);
    }
    if (barra) {

        const porcentajeVisual =
            Math.min(
                Math.max(
                    porcentaje,
                    0
                ),
                100
            );


        barra.style.width =
            `${porcentajeVisual}%`;

        // Mantener sincronizado también el personaje
        // con el mismo porcentaje del progreso mensual.
        actualizarPersonajeProgreso(
            porcentajeVisual
        );
    } else {
        actualizarPersonajeProgreso(
            Math.min(
                Math.max(porcentaje, 0),
                100
            )
        );
    }


    // -----------------------------------------
    // Mensaje
    // -----------------------------------------

    const mensaje =
        document.getElementById(
            "mensajeObjetivo"
        );


    if (!mensaje) {
        return;
    }
    mensaje.toggleAttribute("data-e34-avisar",false);

    // -----------------------------------------
    // Sin objetivo configurado
    // -----------------------------------------

    if (objetivo <= 0) {

        reiniciarObjetivoV188(mensaje);
        mensaje.textContent = "";

        return;
    }


    // -----------------------------------------
    // Objetivo alcanzado
    // -----------------------------------------

    if (
        totalComputableMes >=
        objetivo
    ) {

        celebrarObjetivoV188(mensaje);

        if(mensaje.textContent!=="Meta alcanzada")mensaje.textContent="Meta alcanzada";


        return;
    }


    // -----------------------------------------
    // Objetivo pendiente
    // -----------------------------------------

    reiniciarObjetivoV188(mensaje);

    const restante =
        objetivo -
        totalComputableMes;


    // Ritmo diario necesario (días que quedan del mes, contando hoy)
    const ahoraV276 = new Date();
    const diasRestantesV276 = new Date(ahoraV276.getFullYear(), ahoraV276.getMonth() + 1, 0).getDate() - ahoraV276.getDate() + 1;
    const porDiaV276 = diasRestantesV276 > 1 ? Math.ceil(restante / diasRestantesV276) : 0;
    const diasMes=ahoraV276.getDate()+diasRestantesV276-1;
    const esperado=objetivo*(ahoraV276.getDate()-1)/diasMes;
    // Show one useful hint only when behind the proportional pace.
    const texto=totalComputableMes<esperado
        ? (porDiaV276>0?`Te faltan ${formatearTiempo(restante)} · unos ${formatearTiempo(porDiaV276)} al día`:`Te faltan ${formatearTiempo(restante)}`)
        : "";
    if(mensaje.textContent!==texto)mensaje.textContent=texto;
    mensaje.toggleAttribute("data-e34-avisar",!!texto);
}


// =========================================================
// PERSONAJE DEL PROGRESO MENSUAL
// =========================================================

function actualizarPersonajeProgreso(porcentaje) {

    const contenedor =
        document.getElementById(
            "progresoPersonaje"
        );

    const personaje =
        document.getElementById(
            "animalProgreso"
        );

    const estadoPersonaje =
        document.getElementById(
            "estadoAnimal"
        );

    if (!contenedor || !personaje) {
        return;
    }

    const progreso =
        Math.min(
            Math.max(
                Number(porcentaje) || 0,
                0
            ),
            100
        );

    const personajeElegido =
        estado.preferencias?.personajeProgreso || "hombre";

    const iconosPersonaje = {
        hombre: { normal: "🚶‍♂️", rapido: "🏃‍♂️", meta: "🕺" },
        mujer: { normal: "🚶‍♀️", rapido: "🏃‍♀️", meta: "💃" },
        koala: { normal: "🐨", rapido: "🐨", meta: "🐨✨" },
        mariposa: { normal: "🦋", rapido: "🦋", meta: "🦋✨" },
        pantera: { normal: "🐈", rapido: "🐈", meta: "🐈✨" },
        tortuga: { normal: "🐢", rapido: "🐢", meta: "🐢✨" },
        liebre: { normal: "🐇", rapido: "🐇", meta: "🐇✨" },
        corazon: { normal: "❤️", rapido: "❤️", meta: "❤️✨" },
        pajarito: { normal: "🐥", rapido: "🐥", meta: "🐥✨" },
        gatito: { normal: "🐱", rapido: "🐱", meta: "🐱✨" }
    };
    const setIconos = iconosPersonaje[personajeElegido] || iconosPersonaje.hombre;
    // El ritmo se compara con el día actual del mes.
    const hoy = new Date();
    const diasDelMes =
        new Date(
            hoy.getFullYear(),
            hoy.getMonth() + 1,
            0
        ).getDate();

    const ritmoEsperado =
        (hoy.getDate() / diasDelMes) * 100;

    const diferenciaRitmo =
        progreso - ritmoEsperado;

    const margenRitmo = 5;

    let estadoRitmo = "en-ritmo";
    let icono = setIconos.normal;
    let aria = "Vas al ritmo del mes";

    const sinMeta=!(Number(estado.preferencias?.objetivoMensualMinutos)>0);
    if (sinMeta) {
        aria = "Personaje de Inicio, sin meta mensual";
    } else if (progreso >= 100) {

        estadoRitmo = "completado";
        icono = setIconos.meta;
        aria = "Objetivo conseguido";

    } else if (diferenciaRitmo >= margenRitmo) {

        estadoRitmo = "adelantado";
        icono = setIconos.rapido;
        aria = "Vas por delante del ritmo del mes";

    } else if (diferenciaRitmo <= -margenRitmo) {

        estadoRitmo = "atrasado";
        icono = setIconos.normal;
        aria = "Vas por detrás del ritmo del mes";
    }

    const imagenesPersonaje={hombre:"personaje-95d7b35c957c.png",mujer:"personaje-635d3bce67f2.png",koala:"personaje-56dd433b1692.png",mariposa:"personaje-ff4383d3590d.png",pantera:"personaje-pantera-v277-e22.png",tortuga:"personaje-5638b822e9ec.png",liebre:"personaje-e4168da17cdf.png",corazon:"personaje-corazon-v277-e22.png",pajarito:"personaje-e524cff3980b.png",gatito:"personaje-51219b70e7f1.png"};
    const contextoVisual = obtenerContextoVisualPersonajeV186();
    const escenaSencillaE22 = personajeElegido === "pantera" || personajeElegido === "corazon";
    const accesorioVisual = !escenaSencillaE22 && contextoVisual?.accesorio
        ? `<span class="personaje-accesorio-v186" aria-hidden="true">${contextoVisual.accesorio}</span>`
        : "";
    /* V27632 · Dos llamadas idénticas casi seguidas (ocurre al arrancar) repetían dos recálculos de diseño completos. */
    const firmaPersonajeV27632 = [progreso, personajeElegido, estadoRitmo, contextoVisual?.tipo || "", window.matchMedia("(max-width: 430px)").matches, hoy.getDate()].join("|");
    const ahoraPersonajeV27632 = (window.performance && performance.now()) || 0;
    if (personaje.__firmaV27632 === firmaPersonajeV27632 && ahoraPersonajeV27632 - (personaje.__tV27632 || 0) < 400 && personaje.firstElementChild) {
        return;
    }
    personaje.__firmaV27632 = firmaPersonajeV27632;
    personaje.__tV27632 = ahoraPersonajeV27632;
    const htmlPersonajeV27632 = `<span class="personaje-sombra-suelo-v186" aria-hidden="true"></span><img class="personaje-cuerpo-img" src="${imagenesPersonaje[personajeElegido] || imagenesPersonaje.hombre}" alt="">${accesorioVisual}`;
    /* V27632 · Si el dibujo es idéntico no se vuelve a crear: evita decodificar la imagen otra vez. */
    if (personaje.__htmlV27632 !== htmlPersonajeV27632 || !personaje.firstElementChild) {
        personaje.innerHTML = htmlPersonajeV27632;
        personaje.__htmlV27632 = htmlPersonajeV27632;
    }
    personaje.dataset.personaje = personajeElegido;
    personaje.dataset.contexto = contextoVisual?.tipo || "normal";
    personaje.setAttribute(
        "aria-label",
        contextoVisual?.descripcion && (!escenaSencillaE22 || contextoVisual.tipo !== "normal")
            ? `${aria} · ${contextoVisual.descripcion}`
            : aria
    );

    personaje.classList.remove(
        "estado-atrasado",
        "estado-en-ritmo",
        "estado-adelantado",
        "estado-completado",
        "moviendo",
        "contexto-vacaciones-v186",
        "contexto-viaje-v186",
        "contexto-normal-v186"
    );

    personaje.classList.add(
        `estado-${estadoRitmo}`
    );

    personaje.classList.add(
        `contexto-${contextoVisual?.tipo || "normal"}-v186`
    );

    personaje.classList.remove(
        "animacion-vacaciones-v187",
        "animacion-viaje-v187",
        "animacion-normal-v187"
    );
    personaje.classList.add(
        contextoVisual?.tipo === "vacaciones"
            ? "animacion-vacaciones-v187"
            : contextoVisual?.tipo === "viaje"
                ? "animacion-viaje-v187"
                : "animacion-normal-v187"
    );

    contenedor.classList.remove(
        "ritmo-atrasado",
        "ritmo-en-ritmo",
        "ritmo-adelantado",
        "ritmo-completado"
    );
    contenedor.classList.add(`ritmo-${estadoRitmo}`);
    contenedor.style.setProperty("--camino-avance", `${progreso}%`);

    // Medimos el personaje real después de cambiar los emojis.
    // Así nunca se sale de la pista aunque tenga dos o tres símbolos.
    const anchoPersonaje =
        Math.max(
            personaje.offsetWidth || 0,
            window.matchMedia("(max-width: 430px)").matches
                ? 54
                : 62
        );

    const correccionPx =
        (progreso / 100) * anchoPersonaje;

    const posicionE22 = `calc(${progreso}% - ${correccionPx}px)`;
    personaje.style.left = posicionE22;
    personaje.style.setProperty("--e22-posicion", posicionE22);

    const desplazamientoVertical = 0;

    personaje.style.setProperty(
        "--desplazamiento-ritmo",
        `${desplazamientoVertical}px`
    );

    personaje.style.marginLeft = "0";
    personaje.style.transform = "";

    // Reiniciar la animación cada vez que se actualiza el progreso.
    void personaje.offsetWidth;

    if (progreso > 0) {
        personaje.classList.add(
            "moviendo"
        );
    }

    contenedor.classList.toggle(
        "completado",
        progreso >= 100
    );

    if (estadoPersonaje) {

        if (sinMeta) {
            estadoPersonaje.textContent="Sin meta mensual";
        } else if (estadoRitmo === "completado") {

            estadoPersonaje.textContent =
                "¡Meta conseguida! 🎉";

        } else if (estadoRitmo === "adelantado") {

            estadoPersonaje.textContent =
                "¡Vas lanzado! 🐇💨 Vas por delante del ritmo 😄";

        } else if (estadoRitmo === "atrasado") {

            estadoPersonaje.textContent =
                "Paso a paso 🐢. Aún puedes recuperar el ritmo.";

        } else {

            estadoPersonaje.textContent =
                "¡Buen ritmo! Sigue así ✨";
        }
    }

    actualizarHitosProgreso(progreso);
    aplicarContextoCalendarioProgresoV181(
        progreso,
        estadoPersonaje,
        contenedor
    );

}


function actualizarHitosProgreso(progreso) {
    const contenedor = document.getElementById("hitosProgresoMes");
    const celebracion = document.getElementById("celebracionProgreso");
    if (!contenedor) return;

    const valor = Math.max(0, Math.min(100, Number(progreso) || 0));
    const hitos = Array.from(contenedor.querySelectorAll(".hito-mes"));

    hitos.forEach(hito => {
        const limite = Number(hito.dataset.hito) || 0;
        hito.classList.toggle("alcanzado", valor >= limite);
        const pendientes = hitos
            .map(x => Number(x.dataset.hito) || 0)
            .filter(x => x > valor);
        const siguiente = pendientes.length ? Math.min(...pendientes) : -1;
        hito.classList.toggle("siguiente", limite === siguiente);
    });

    if (!celebracion) return;

    let nivel = 0;
    if (valor >= 100) nivel = 100;
    else if (valor >= 75) nivel = 75;
    else if (valor >= 50) nivel = 50;
    else if (valor >= 25) nivel = 25;

    if (nivel > 0 && celebracion.dataset.ultimoNivel !== String(nivel)) {
        const anterior=Number(celebracion.dataset.ultimoNivel)||0;
        celebracion.dataset.ultimoNivel = String(nivel);

        if(nivel>anterior){
            const hitoNuevo=contenedor.querySelector(`[data-hito="${nivel}"]`);
            if(hitoNuevo){
                hitoNuevo.classList.remove("hito-recien-v194");
                void hitoNuevo.offsetWidth;
                hitoNuevo.classList.add("hito-recien-v194");
                setTimeout(()=>hitoNuevo.classList.remove("hito-recien-v194"),900);
            }
            if(typeof hapticoV191==="function"){
                hapticoV191(nivel>=100?10:6);
            }
        }
        celebracion.innerHTML =
            nivel >= 100
                ? "<span>🎉</span><span>🏆</span><span>✨</span><span>🎊</span><span>⭐</span>"
                : "<span>✨</span><span>⭐</span><span>✨</span>";
        celebracion.classList.remove("activo");
        void celebracion.offsetWidth;
        celebracion.classList.add("activo");
        setTimeout(() => celebracion.classList.remove("activo"), nivel >= 100 ? 2200 : 1200);
    }
}


// =========================================================
// FIN BLOQUE 3
// =========================================================

// =========================================================
// BLOQUE 4
// ESTADÍSTICAS + PERIODOS + GRÁFICOS + TRIMESTRES
// =========================================================


// =========================================================
// CONFIGURAR ESTADÍSTICAS
// =========================================================

/* V108: configurarEstadisticas → estadisticas-render.js */



// =========================================================
// SELECCIONAR SEMANA / MES / AÑO
// =========================================================

/* V108: seleccionarPeriodoEstadisticas → estadisticas-render.js */



// =========================================================
// MOVER PERIODO
// =========================================================

/* V108: moverPeriodoEstadisticas → estadisticas-render.js */



// =========================================================
// ACTUALIZAR ESTADÍSTICAS
// =========================================================

/* V108: actualizarEstadisticas → estadisticas-render.js */



// =========================================================
// BARRAS DE ACTIVIDAD DE ESTADÍSTICAS
// =========================================================

/* V108: actualizarBarrasActividadEstadisticas → estadisticas-render.js */



// =========================================================
// OBTENER RANGO ACTUAL
// =========================================================

/* V108: obtenerRangoEstadisticas → estadisticas-render.js */



// =========================================================
// RANGO SEMANAL
// LUNES → DOMINGO
// =========================================================

function rangoSemana(
    fecha
) {

    const inicio =
        copiarFecha(
            fecha
        );


    const diaSemana =
        inicio.getDay();


    const desplazamiento =
        diaSemana === 0
            ? -6
            : 1 - diaSemana;


    inicio.setDate(
        inicio.getDate() +
        desplazamiento
    );


    inicio.setHours(
        0,
        0,
        0,
        0
    );


    const fin =
        copiarFecha(
            inicio
        );


    fin.setDate(
        fin.getDate() + 6
    );


    fin.setHours(
        23,
        59,
        59,
        999
    );


    return {
        inicio,
        fin
    };
}


// =========================================================
// RANGO MENSUAL
// =========================================================

function rangoMes(
    fecha
) {

    const anio =
        fecha.getFullYear();


    const mes =
        fecha.getMonth();


    return {

        inicio:
            new Date(
                anio,
                mes,
                1,
                0,
                0,
                0,
                0
            ),


        fin:
            new Date(
                anio,
                mes + 1,
                0,
                23,
                59,
                59,
                999
            )
    };
}


// =========================================================
// RANGO ANUAL
// =========================================================

function rangoAnio(
    fecha
) {

    const anioNatural =
        fecha.getFullYear();

    const mes =
        fecha.getMonth();


    // El año de servicio comienza el 1 de septiembre
    // y termina el 31 de agosto del año siguiente.
    // Ejemplo: septiembre de 2026 pertenece al
    // año de servicio 2027.

    const anioInicio =
        mes >= 8
            ? anioNatural
            : anioNatural - 1;


    return {

        inicio:
            new Date(
                anioInicio,
                8,
                1,
                0,
                0,
                0,
                0
            ),


        fin:
            new Date(
                anioInicio + 1,
                7,
                31,
                23,
                59,
                59,
                999
            )
    };
}

// =========================================================
// REGISTROS ENTRE DOS FECHAS
// =========================================================

/* V109: obtenerRegistrosEntreFechas → registrar.js */



// =========================================================
// DÍAS ACTIVOS
// =========================================================

function contarDiasActivos(
    registros
) {

    return new Set(
        registros.map(
            registro =>
                registro.fecha
        )
    ).size;
}


// =========================================================
// TEXTO DEL PERIODO
// =========================================================

/* V108: actualizarTextoPeriodoEstadisticas → estadisticas-render.js */



// =========================================================
// FORMATEAR RANGO SEMANAL
// =========================================================

function formatearRangoSemana(
    inicio,
    fin
) {

    const mismoMes =
        inicio.getMonth() ===
            fin.getMonth()
        &&
        inicio.getFullYear() ===
            fin.getFullYear();


    if (mismoMes) {

        const mes =
            new Intl.DateTimeFormat(
                "es-ES",
                {
                    month: "long"
                }
            ).format(
                inicio
            );


        return (
            `${inicio.getDate()}–` +
            `${fin.getDate()} de ` +
            `${mes} de ` +
            `${fin.getFullYear()}`
        );
    }


    const formato =
        new Intl.DateTimeFormat(
            "es-ES",
            {
                day: "numeric",
                month: "short"
            }
        );


    return (
        `${formato.format(inicio)} – ` +
        `${formato.format(fin)} ` +
        `de ${fin.getFullYear()}`
    );
}


// =========================================================
// ¿ES EL PERIODO ACTUAL?
// =========================================================

function esSemanaActual(
    inicio,
    fin
) {

    const hoy =
        new Date();


    return (
        hoy >= inicio &&
        hoy <= fin
    );
}


function esMesActual(
    fecha
) {

    const hoy =
        new Date();


    return (
        hoy.getFullYear() ===
            fecha.getFullYear()
        &&
        hoy.getMonth() ===
            fecha.getMonth()
    );
}


function esAnioActual(
    fechaInicio
) {

    const actual =
        rangoAnio(
            new Date()
        );


    return (
        actual.inicio.getFullYear() ===
            fechaInicio.getFullYear()
        &&
        actual.inicio.getMonth() ===
            fechaInicio.getMonth()
    );
}


// =========================================================
// ACTUALIZAR GRÁFICO
// =========================================================

/* V108: actualizarGraficoEstadisticas → estadisticas-render.js */



// =========================================================
// DATOS GRÁFICO SEMANAL
// =========================================================

function obtenerDatosGraficoSemana(
    inicioSemana
) {

    const nombres = [
        "L",
        "M",
        "X",
        "J",
        "V",
        "S",
        "D"
    ];


    const hoy =
        fechaLocalISO(
            new Date()
        );


    const datos = [];


    for (
        let i = 0;
        i < 7;
        i++
    ) {

        const fecha =
            copiarFecha(
                inicioSemana
            );


        fecha.setDate(
            fecha.getDate() + i
        );


        const fechaISO =
            fechaLocalISO(
                fecha
            );


        const registros =
            estado.registros.filter(
                registro =>
                    registro.fecha ===
                    fechaISO
            );


        datos.push({

            nombre:
                nombres[i],

            minutos:
                sumarMinutos(
                    registros
                ),

            destacado:
                fechaISO === hoy
        });
    }


    return datos;
}


// =========================================================
// DATOS GRÁFICO MENSUAL
//
// S1 = 1–7
// S2 = 8–14
// S3 = 15–21
// S4 = 22–28
// S5 = 29–fin
// =========================================================

function obtenerDatosGraficoMes(
    inicioMes,
    finMes
) {

    const datos = [];


    const ultimoDia =
        finMes.getDate();


    const hoy =
        new Date();


    let numeroSemana = 1;


    for (
        let inicioDia = 1;
        inicioDia <= ultimoDia;
        inicioDia += 7
    ) {

        const finDia =
            Math.min(
                inicioDia + 6,
                ultimoDia
            );


        const inicio =
            new Date(
                inicioMes.getFullYear(),
                inicioMes.getMonth(),
                inicioDia,
                0,
                0,
                0,
                0
            );


        const fin =
            new Date(
                inicioMes.getFullYear(),
                inicioMes.getMonth(),
                finDia,
                23,
                59,
                59,
                999
            );


        const registros =
            obtenerRegistrosEntreFechas(
                inicio,
                fin
            );


        const destacado =
            hoy.getFullYear() ===
                inicioMes.getFullYear()
            &&
            hoy.getMonth() ===
                inicioMes.getMonth()
            &&
            hoy.getDate() >=
                inicioDia
            &&
            hoy.getDate() <=
                finDia;


        datos.push({

            nombre:
                `S${numeroSemana}`,

            minutos:
                sumarMinutos(
                    registros
                ),

            destacado
        });


        numeroSemana++;
    }


    return datos;
}


// =========================================================
// DATOS GRÁFICO ANUAL
// =========================================================

function obtenerDatosGraficoAnio(
    inicioAnio
) {

    const nombres = [
        "S",
        "O",
        "N",
        "D",
        "E",
        "F",
        "M",
        "A",
        "M",
        "J",
        "J",
        "A"
    ];


    const hoy =
        new Date();


    const datos = [];


    for (
        let indice = 0;
        indice < 12;
        indice++
    ) {

        const inicio =
            new Date(
                inicioAnio.getFullYear(),
                inicioAnio.getMonth() + indice,
                1,
                0,
                0,
                0,
                0
            );


        const fin =
            new Date(
                inicio.getFullYear(),
                inicio.getMonth() + 1,
                0,
                23,
                59,
                59,
                999
            );


        const registros =
            obtenerRegistrosEntreFechas(
                inicio,
                fin
            );


        datos.push({

            nombre:
                nombres[indice],

            minutos:
                sumarMinutos(
                    registros
                ),

            destacado:
                hoy.getFullYear() ===
                    inicio.getFullYear()
                &&
                hoy.getMonth() ===
                    inicio.getMonth()
        });
    }


    return datos;
}

// =========================================================
// RENDERIZAR COLUMNAS DEL GRÁFICO
// =========================================================

function renderizarColumnasGrafico(
    grafico,
    datos
) {

    grafico.innerHTML = "";


    const maximo =
        Math.max(
            ...datos.map(
                dato =>
                    dato.minutos
            ),
            1
        );


    datos.forEach(
        dato => {

            const columna =
                document.createElement(
                    "div"
                );


            columna.className =
                "grafico-dia";


            if (
                dato.destacado
            ) {

                columna.classList.add(
                    "hoy"
                );
            }


            if (
                dato.minutos === 0
            ) {

                columna.classList.add(
                    "sin-actividad"
                );
            }


            // ---------------------------------------------
            // Tiempo
            // ---------------------------------------------

            const tiempo =
                document.createElement(
                    "div"
                );


            tiempo.className =
                "grafico-tiempo";


            tiempo.textContent =
                dato.minutos > 0
                    ? formatearTiempoGrafico(
                        dato.minutos
                    )
                    : "";


            // ---------------------------------------------
            // Contenedor
            // ---------------------------------------------

            const contenedor =
                document.createElement(
                    "div"
                );


            contenedor.className =
                "grafico-barra-contenedor";


            // ---------------------------------------------
            // Barra
            // ---------------------------------------------

            const barra =
                document.createElement(
                    "div"
                );


            barra.className =
                "grafico-barra";


            const porcentaje =
                dato.minutos > 0
                    ? (
                        dato.minutos /
                        maximo
                    ) * 100
                    : 0;


            barra.style.height =
                `${porcentaje}%`;


            contenedor.appendChild(
                barra
            );


            // ---------------------------------------------
            // Nombre
            // ---------------------------------------------

            const nombre =
                document.createElement(
                    "div"
                );


            nombre.className =
                "grafico-dia-nombre";


            nombre.textContent =
                dato.nombre;


            columna.append(
                tiempo,
                contenedor,
                nombre
            );


            grafico.appendChild(
                columna
            );
        }
    );
}


// =========================================================
// FORMATO COMPACTO PARA GRÁFICO
// =========================================================

function formatearTiempoGrafico(
    totalMinutos
) {

    const total =
        Math.max(
            Math.round(
                Number(
                    totalMinutos
                ) || 0
            ),
            0
        );


    const horas =
        Math.floor(
            total / 60
        );


    const minutos =
        total % 60;


    if (
        horas === 0
    ) {

        return `${minutos}m`;
    }


    if (
        minutos === 0
    ) {

        return `${horas}h`;
    }


    return (
        `${horas}h${minutos}`
    );
}


// =========================================================
// TRIMESTRES
// =========================================================

function actualizarTrimestres(
    rangoAnual
) {

    const seccion =
        document.getElementById(
            "seccionTrimestres"
        );

    const lista =
        document.getElementById(
            "listaTrimestres"
        );


    if (!seccion || !lista) {
        return;
    }


    const esAnio =
        estado.estadisticas.periodo ===
        "anio";


    seccion.classList.toggle(
        "oculto",
        !esAnio
    );


    if (!esAnio) {
        return;
    }


    const anioServicio =
        rangoAnual.fin
            .getFullYear();


    ponerTexto(
        "anioTrimestres",
        `Año de servicio ${anioServicio}`
    );


    lista.innerHTML = "";


    for (
        let trimestre = 1;
        trimestre <= 4;
        trimestre++
    ) {

        lista.appendChild(
            crearTarjetaTrimestre(
                trimestre,
                rangoAnual.inicio
            )
        );
    }
}


// =========================================================
// CREAR TARJETA DE TRIMESTRE
// =========================================================

function crearTarjetaTrimestre(
    numero,
    inicioAnioServicio
) {

    const inicio =
        new Date(
            inicioAnioServicio.getFullYear(),
            inicioAnioServicio.getMonth() +
                (numero - 1) * 3,
            1,
            0,
            0,
            0,
            0
        );

    const fin =
        new Date(
            inicio.getFullYear(),
            inicio.getMonth() + 3,
            0,
            23,
            59,
            59,
            999
        );


    const registros =
        obtenerRegistrosEntreFechas(
            inicio,
            fin
        );


    const ministerio =
        sumarMinutos(
            registros.filter(
                registro =>
                    registro.tipo ===
                    "ministerio"
            )
        );


    const otrasActividades =
        sumarMinutos(
            registros.filter(
                registro =>
                    registro.tipo !==
                    "ministerio"
            )
        );


    const total =
        ministerio +
        otrasActividades;


    const tarjeta =
        document.createElement(
            "article"
        );

    tarjeta.className =
        "tarjeta trimestre-card";


    const formatoMes =
        new Intl.DateTimeFormat(
            "es-ES",
            {
                month: "short",
                year: "numeric"
            }
        );


    tarjeta.innerHTML = `
        <div class="trimestre-cabecera">
            <div>
                <h3 class="trimestre-titulo">
                    ${numero}.º trimestre
                </h3>
                <p class="trimestre-fechas">
                    ${capitalizar(formatoMes.format(inicio))}
                    –
                    ${capitalizar(formatoMes.format(fin))}
                </p>
            </div>
            <strong class="trimestre-total">
                ${formatearTiempo(total)}
            </strong>
        </div>
        <div class="separador"></div>
        <div class="fila-dato">
            <span>Ministerio</span>
            <strong>${formatearTiempo(ministerio)}</strong>
        </div>
        <div class="fila-dato">
            <span>Otras actividades</span>
            <strong>${formatearTiempo(otrasActividades)}</strong>
        </div>
    `;


    return tarjeta;
}


// =========================================================
// FIN BLOQUE 4
// =========================================================

// =========================================================
// RECORDATORIO MENSUAL DE COPIA DE SEGURIDAD
// =========================================================

function configurarRecordatorioCopiaSeguridad() {

    const boton =
        document.getElementById(
            "hacerCopiaDesdeInicio"
        );

    if (boton) {

        boton.addEventListener(
            "click",
            exportarCopiaSeguridad
        );
    }
}


function leerUltimaCopiaSeguridad() {

    try {

        const valor =
            localStorage.getItem(
                STORAGE_KEYS.ultimaCopiaSeguridad
            );

        if (!valor) {
            return null;
        }

        const fecha = new Date(valor);

        return Number.isNaN(fecha.getTime())
            ? null
            : fecha;

    } catch (error) {

        console.error(
            "No se pudo leer la fecha de la última copia:",
            error
        );

        return null;
    }
}


function guardarUltimaCopiaSeguridad(fecha = new Date()) {

    try {

        localStorage.setItem(
            STORAGE_KEYS.ultimaCopiaSeguridad,
            fecha.toISOString()
        );

        return true;

    } catch (error) {

        console.error(
            "No se pudo guardar la fecha de la última copia:",
            error
        );

        return false;
    }
}


/* V110: sumarUnMesCalendario → planificacion.js */



function formatearFechaCopia(fecha) {

    return new Intl.DateTimeFormat(
        "es-ES",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    ).format(fecha);
}


function actualizarRecordatorioCopiaSeguridad() {

    const aviso =
        document.getElementById(
            "recordatorioCopiaInicio"
        );

    const textoAviso =
        document.getElementById(
            "textoRecordatorioCopia"
        );

    const ultimaCopiaAjustes =
        document.getElementById(
            "ultimaCopiaAjustes"
        );

    const ultimaCopia =
        leerUltimaCopiaSeguridad();

    if (ultimaCopiaAjustes) {

        ultimaCopiaAjustes.textContent =
            ultimaCopia
                ? `Última copia: ${formatearFechaCopia(ultimaCopia)}`
                : "Todavía no hay una copia registrada";
    }

    if (!aviso) {
        return;
    }

    const hoy = new Date();

    const tocaHacerCopia =
        !ultimaCopia ||
        hoy >= sumarUnMesCalendario(ultimaCopia);

    aviso.classList.toggle(
        "oculto",
        !tocaHacerCopia
    );

    if (!tocaHacerCopia || !textoAviso) {
        return;
    }

    if (!ultimaCopia) {

        textoAviso.textContent =
            "Haz una copia ahora. Después te lo recordaremos una vez al mes.";

        return;
    }

    textoAviso.textContent =
        `La última copia fue el ${formatearFechaCopia(ultimaCopia)}.`;
}


// =========================================================
// BLOQUE 5
// AJUSTES + COPIAS DE SEGURIDAD
// =========================================================


// =========================================================
// CONFIGURAR AJUSTES
// =========================================================

function configurarAjustes() {

    const botonGuardar =
        document.getElementById(
            "guardarAjustes"
        );

    if (botonGuardar) {

        botonGuardar.addEventListener(
            "click",
            guardarAjustesDesdeFormulario
        );
    }


    const tipo =
        document.getElementById(
            "tipoPublicador"
        );

    if (tipo) {

        tipo.addEventListener(
            "change",
            aplicarObjetivoSugerido
        );
    }


    configurarSelectorTipoE36();

    // -----------------------------------------------------
    // COPIAS DE SEGURIDAD
    // -----------------------------------------------------

    const botonExportar =
        document.getElementById(
            "exportarDatos"
        );

    const botonImportar =
        document.getElementById(
            "importarDatos"
        );
    
    const archivoImportacion =
        document.getElementById(
            "archivoImportacion"
        );


    if (botonExportar) {

        botonExportar.addEventListener(
            "click",
            exportarCopiaSeguridad
        );
    }


    if (
        botonImportar &&
        archivoImportacion
    ) {

        botonImportar.addEventListener(
            "click",
            () => {

                // Reiniciamos el input.
                // Así permite volver a seleccionar
                // el mismo archivo si fuera necesario.

                archivoImportacion.value = "";

                archivoImportacion.click();
            }
        );


        archivoImportacion.addEventListener(
            "change",
            evento => {

                const archivo =
                    evento.target.files?.[0];

                if (!archivo) {
                    return;
                }

                importarCopiaSeguridad(
                    archivo
                );
            }
        );
    }
}


// =========================================================
// CARGAR AJUSTES EN EL FORMULARIO
// =========================================================

// Los perfiles auxiliares comparten el formato guardado histórico.
function perfilFormularioE35(p) {
    const t=p?.tipoPublicador;
    if(t==="precursorAuxiliar15"||t==="precursorAuxiliar30") return t;
    if(t==="precursorAuxiliar") return Number(p.objetivoMensualMinutos)>=1800?"precursorAuxiliar30":"precursorAuxiliar15";
    return t==="precursorRegular"?t:"publicador";
}
function tipoGuardadoE35(t) {
    return t==="precursorAuxiliar15"||t==="precursorAuxiliar30"?"precursorAuxiliar":t;
}
function cargarFormularioAjustes({forzar=false}={}) {
    const vista=document.getElementById("vista-ajustes");
    if(!forzar&&vista?.classList.contains("activa")&&vista.dataset.e36Editando==="1")return;
    if(vista)delete vista.dataset.e36Editando;

    const tipo =
        document.getElementById(
            "tipoPublicador"
        );


    const objetivo =
        document.getElementById(
            "objetivoMensual"
        );


    const personaje =
        document.getElementById(
            "personajeProgreso"
        );


    if (tipo) {

        const valor=perfilFormularioE35(estado.preferencias);
        if(tipo.value!==valor)tipo.value=valor;
    }


    if (personaje) {

        const valor=estado.preferencias.personajeProgreso || "hombre";
        if(personaje.value!==valor)personaje.value=valor;
    }


    if (objetivo) {

        const minutos =
            Number(
                estado.preferencias
                    .objetivoMensualMinutos
            ) || 0;


        const valor=String(minutos>0?minutos/60:0);
        if(objetivo.value!==valor)objetivo.value=valor;
    }

    const mostrarLDC = document.getElementById("mostrarLDC");
    const mostrarAsambleas = document.getElementById("mostrarAsambleas");
    const mostrarOtras = document.getElementById("mostrarOtras");

    if (mostrarLDC) mostrarLDC.checked = estado.preferencias.mostrarLDC !== false;
    if (mostrarAsambleas) mostrarAsambleas.checked = estado.preferencias.mostrarAsambleas !== false;
    if (mostrarOtras) mostrarOtras.checked = estado.preferencias.mostrarOtras !== false;
    const nombreOtras=document.getElementById("nombreOtrasV260");if(nombreOtras){const valor=normalizarNombreOtrasV260(estado.preferencias.nombreOtras);if(nombreOtras.value!==valor)nombreOtras.value=valor;}
    if(typeof pintarSelectorTipoE36==="function")pintarSelectorTipoE36();
    if(typeof pintarGaleriaPersonajesE36==="function")pintarGaleriaPersonajesE36();
}


// =========================================================
// OBJETIVO SUGERIDO
// =========================================================

function pintarSelectorTipoE36(){
    const tipo=document.getElementById("tipoPublicador"),res=document.getElementById("tipoResumenE36"),panel=document.getElementById("selectorTipoE36");
    if(!tipo||!res||!panel)return;
    const texto=tipo.selectedOptions[0]?.textContent.trim()||"Publicador · sin meta";
    if(res.textContent!==texto)res.textContent=texto;
    panel.querySelectorAll("[data-perfil-e36]").forEach(b=>{
        const activo=String(b.dataset.perfilE36===tipo.value);
        if(b.getAttribute("aria-pressed")!==activo)b.setAttribute("aria-pressed",activo);
    });
}
function configurarSelectorTipoE36(){
    const tipo=document.getElementById("tipoPublicador"),boton=document.getElementById("abrirSelectorTipoE36"),panel=document.getElementById("selectorTipoE36"),vista=document.getElementById("vista-ajustes");
    if(!tipo||!boton||!panel||boton.dataset.e36Listo)return;
    boton.dataset.e36Listo="1";
    const abrir=valor=>{
        if(panel.hidden===valor)panel.hidden=!valor;
        const aria=String(valor);if(boton.getAttribute("aria-expanded")!==aria)boton.setAttribute("aria-expanded",aria);
    };
    boton.addEventListener("click",()=>abrir(panel.hidden));
    panel.addEventListener("click",e=>{
        const ele=e.target.closest("[data-perfil-e36]");if(!ele)return;
        const valor=ele.dataset.perfilE36;
        if(!Array.from(tipo.options).some(op=>op.value===valor))return;
        if(tipo.value!==valor){tipo.value=valor;tipo.dispatchEvent(new Event("change",{bubbles:true}));}
        pintarSelectorTipoE36();abrir(false);
    });
    tipo.addEventListener("change",pintarSelectorTipoE36);
    if(vista){
        const marcar=e=>{if(e.target.closest("#tipoPublicador,#personajeProgreso,#objetivoMensual,#mostrarLDC,#mostrarAsambleas,#mostrarOtras,#nombreOtrasV260,#nombreSaludoV260"))vista.dataset.e36Editando="1";};
        vista.addEventListener("input",marcar);vista.addEventListener("change",marcar);
    }
    tipo.hidden=true;boton.hidden=false;pintarSelectorTipoE36();
}
function aplicarObjetivoSugerido() {

    const tipo =
        document.getElementById(
            "tipoPublicador"
        );


    const objetivo =
        document.getElementById(
            "objetivoMensual"
        );


    if (
        !tipo ||
        !objetivo
    ) {
        return;
    }


    const metas={precursorRegular:50,precursorAuxiliar30:30,precursorAuxiliar15:15,publicador:0};
    if(Object.prototype.hasOwnProperty.call(metas,tipo.value)) objetivo.value=String(metas[tipo.value]);
}


// =========================================================
// GUARDAR AJUSTES
// =========================================================

function guardarAjustesDesdeFormulario() {

    const tipo =
        document.getElementById(
            "tipoPublicador"
        );


    const objetivo =
        document.getElementById(
            "objetivoMensual"
        );


    const personaje =
        document.getElementById(
            "personajeProgreso"
        );


    const mensaje =
        document.getElementById(
            "mensajeAjustes"
        );


    if (
        !tipo ||
        !objetivo ||
        !personaje
    ) {
        return;
    }


    limpiarMensajeFormulario(
        mensaje
    );


    const tiposValidos = [
        "publicador",
        "precursorAuxiliar15",
        "precursorAuxiliar30",
        "precursorRegular"
    ];


    if (
        !tiposValidos.includes(
            tipo.value
        )
    ) {

        mostrarMensajeFormulario(
            mensaje,
            "Selecciona un tipo válido.",
            true
        );

        return;
    }


    const personajesValidos = [
        "hombre","mujer","koala","mariposa","pantera","tortuga","liebre","corazon","pajarito","gatito"
    ];

    if (!["hombre","mujer","koala","mariposa","pantera","tortuga","liebre","corazon","pajarito","gatito"].includes(personaje.value)) {

        mostrarMensajeFormulario(
            mensaje,
            "Selecciona un personaje válido.",
            true
        );

        return;
    }


    const horas =
        Number(
            objetivo.value
        );


    if (
        !Number.isFinite(
            horas
        ) ||
        horas < 0 ||
        horas > 200
    ) {

        mostrarMensajeFormulario(
            mensaje,
            "Introduce un objetivo entre 0 y 200 horas.",
            true
        );

        return;
    }


    const preferenciasAnteriores = {
        ...estado.preferencias
    };


    const mostrarLDC = document.getElementById("mostrarLDC");
    const mostrarAsambleas = document.getElementById("mostrarAsambleas");
    const mostrarOtras = document.getElementById("mostrarOtras");

    estado.preferencias = {

        ...estado.preferencias,

        tipoPublicador:
            tipoGuardadoE35(tipo.value),

        personajeProgreso:
            personaje.value,

        objetivoMensualMinutos:
            Math.round(
                horas * 60
            ),

        mostrarLDC: mostrarLDC ? mostrarLDC.checked : true,
        mostrarAsambleas: mostrarAsambleas ? mostrarAsambleas.checked : true,
        mostrarOtras: mostrarOtras ? mostrarOtras.checked : true,
        nombreOtras: normalizarNombreOtrasV260(document.getElementById("nombreOtrasV260")?.value ?? estado.preferencias.nombreOtras)
    };


    if (
        !guardarPreferencias()
    ) {

        estado.preferencias =
            preferenciasAnteriores;


        mostrarMensajeFormulario(
            mensaje,
            "No se pudieron guardar los ajustes.",
            true
        );

        return;
    }


    const vistaE36=document.getElementById("vista-ajustes");if(vistaE36)delete vistaE36.dataset.e36Editando;
    mostrarMensajeFormulario(
        mensaje,
        "Ajustes guardados ✓",
        false
    );


    aplicarVisibilidadActividades();
    actualizarTodaLaInterfaz();


    // V118: aplicar inmediatamente las preferencias guardadas al resto de vistas.
    if (typeof actualizarInicio === "function") actualizarInicio();
}

/* V263 · Eliminado el paquete de sincronización web→iOS (v3): ninguna pantalla lo usaba. */


// =========================================================
// CREAR COPIA DE SEGURIDAD
// =========================================================

/* V263 · Datos que antes quedaban fuera de la copia: eventos del calendario y ajustes visuales.
   Se guardan en un campo OPCIONAL ("ajustesLocales"); las copias antiguas siguen siendo válidas
   y las versiones antiguas de la app simplemente ignoran este campo.
   Quedan fuera a propósito: borrador, estado de sincronización y la dirección del proxy del calendario. */
const AJUSTES_CALENDARIO_V263 = [
    "miServicio.eventosCalendarioV172",
    "miServicio.calendarioAppleImportV173"
];
const AJUSTES_APARIENCIA_V263 = [
    "miServicio.ambienteVisual",
    "miServicio.firmaColor",
    "miServicio.acabadoMetal",
    "miServicio.acabadoGrafico",
    "miServicio.intensidadLuz",
    "miServicio.estiloGraficoInicio",
    "miServicio.estiloCaminoInicio",
    "miServicio.fondoClimaInicio",
    "miServicio.inicioCompactoV191",
    "miServicio.escenaRegistrar",
    "miServicio.aparienciaEstacionalV201",
    "miServicio.nombreSaludo",
    "miServicio.frasePersonal",
    "miServicio.salidaHabitual",
    "miServicio.localidadTiempo",
    "miServicio.estiloSuperficiesV264",
    "miServicio.fondoOledV264",
    "miServicio.globoLiquidoV267",
    "miServicio.globoInclinaV267",
    "miServicio.firmaPersonalV269",
    "miServicio.tipografiaV269",
    "miServicio.anillosInicioV269",
    /* V27670 · personalización y preferencias de V27627–V27670 (antes solo vivían en cada dispositivo) */
    "miServicio.modoColorV27627",
    "miServicio.textoV27645",
    "miServicio.concentracionV27645",
    "miServicio.ladoFabV27653",
    "miServicio.descansoV27651",
    "miServicio.gestosV27633",
    "miServicio.inicioV27636",
    "miServicio.seccionesV27647",
    "miServicio.escenaDatosV27660",
    "miServicio.escenaTamanoDatosV27660",
    "miServicio.escenaTamanoV27656",
    "miServicio.estacionVivaV27628",
    "miServicio.hapticaV266",
    "miServicio.sonidoV27664",
    "miServicio.oscuroHoraV27664",
    "miServicio.fotoFondoV27665",
    "miServicio.usarFotoFondoV27665",
    "miServicio.fotoVeloV27665",
    "miServicio.avatarV27665",
    "miServicio.nombreAppV27665",
    "miServicio.lemaV27665",
    "miServicio.bienvenidaV27665",
    "miServicio.islaV27669",
    "miServicio.horasEstimadasV27673",
    "miServicio.ahorroV27670"
];
/* V276 · Personas interesadas (datos del usuario; van en la copia). */
const AJUSTES_DATOS_V276 = ["miServicio.interesadosV276", "miServicio.capsulasV27667", "miServicio.horasV27671", "miServicio.animoV27705", "miServicio.semanaTipoV27705", "miServicio.retosV27709", "miServicio.fechasV27710", "miServicio.armarioV27710", "miServicio.coloresActV27715", "miServicio.hitosV27716", "miServicio.listaSalidaV27718", "miServicio.ordenDatosV27718"];

/* V27672 · Un día de agenda se conserva si tiene alguna información real (compañero, hora, tiempo previsto o actividad),
   aunque no tenga compañero. Se descartan las claves que no son fechas y los valores vacíos o basura. */
function agendaDiaConservableV27672(fecha, normalizado, original) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha))) return false;
    if (!normalizado || typeof normalizado !== "object") return false;
    if (normalizado.companero || normalizado.hora || Number(normalizado.minutosPrevistos) > 0) return true;
    return Boolean(original && typeof original === "object" && !Array.isArray(original) && typeof original.tipo === "string" && original.tipo);
}
/* V27670 · fotos: solo se aceptan imágenes JPEG en data URL (se usan dentro de CSS) */
const AJUSTES_FOTOS_V27670 = ["miServicio.fotoFondoV27665", "miServicio.avatarV27665"];
const AJUSTES_LOCALES_V263 = AJUSTES_CALENDARIO_V263.concat(AJUSTES_APARIENCIA_V263, AJUSTES_DATOS_V276);
const LIMITE_VALOR_AJUSTE_V263 = 2000000;

function recogerAjustesLocalesV263() {
    const salida = {};
    AJUSTES_LOCALES_V263.forEach(clave => {
        try {
            const v = localStorage.getItem(clave);
            if (typeof v === "string" && v !== "") salida[clave] = v;
        } catch (e) {}
    });
    return salida;
}

function ajustesLocalesValidosV263(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {};
    const limpio = {};
    Object.keys(obj).forEach(clave => {
        if (!AJUSTES_LOCALES_V263.includes(clave)) return;
        const v = obj[clave];
        if (typeof v !== "string" || v.length > LIMITE_VALOR_AJUSTE_V263) return;
        if (AJUSTES_CALENDARIO_V263.includes(clave) || AJUSTES_DATOS_V276.includes(clave)) {
            try { const j = JSON.parse(v); if (AJUSTES_DATOS_V276.includes(clave) && !Array.isArray(j)) return; } catch (e) { return; }
        }
        if (AJUSTES_FOTOS_V27670.includes(clave) && !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v)) return;
        limpio[clave] = v;
    });
    return limpio;
}

/* Aplica los ajustes; si algo falla, devuelve todo a como estaba.
   opciones.conservarApariencia: no toca la apariencia (se usa en OneDrive cuando el dispositivo ya tiene datos). */
function aplicarAjustesLocalesV263(obj, opciones = {}) {
    const datos = ajustesLocalesValidosV263(obj);
    let claves = Object.keys(datos);
    if (opciones.conservarApariencia) {
        claves = claves.filter(k => !AJUSTES_APARIENCIA_V263.includes(k));
    }
    const anteriores = {};
    let cambiados = 0;
    try {
        claves.forEach(clave => {
            anteriores[clave] = localStorage.getItem(clave);
            if (anteriores[clave] !== datos[clave]) {
                localStorage.setItem(clave, datos[clave]);
                cambiados++;
            }
        });
    } catch (e) {
        Object.keys(anteriores).forEach(clave => {
            try {
                if (anteriores[clave] === null) localStorage.removeItem(clave);
                else localStorage.setItem(clave, anteriores[clave]);
            } catch (e2) {}
        });
        return { ok: false, cambiados: 0 };
    }
    return { ok: true, cambiados };
}

function recargarTrasAjustesV263() {
    window.setTimeout(() => { try { window.location.reload(); } catch (e) {} }, 1600);
}

function crearDatosCopiaSeguridad() {

    return {

        formato:
            "mi-servicio-backup",

        version:
            3,

        exportadoEn:
            new Date().toISOString(),

        registros:
            estado.registros,

        preferencias:
            estado.preferencias,

        agendaSalidas:
            estado.agendaSalidas,

        ajustesLocales:
            recogerAjustesLocalesV263()
    };
}


// =========================================================
// EXPORTAR COPIA DE SEGURIDAD
// =========================================================

function exportarCopiaSeguridad() {

    const mensaje =
        document.getElementById(
            "mensajeDatos"
        );


    limpiarMensajeFormulario(
        mensaje
    );


    try {

        const datos =
            crearDatosCopiaSeguridad();


        const contenido =
            JSON.stringify(
                datos,
                null,
                2
            );


        const blob =
            new Blob(
                [contenido],
                {
                    type:
                        "application/json;charset=utf-8"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const enlace =
            document.createElement(
                "a"
            );


        const fecha =
            fechaLocalISO(
                new Date()
            );


        enlace.href =
            url;


        enlace.download =
            `Mi-Servicio-${fecha}.json`;


        enlace.style.display =
            "none";


        document.body.appendChild(
            enlace
        );


        enlace.click();


        // Dejamos un pequeño margen antes
        // de destruir la URL.
        // Es más fiable en Safari/iPhone.

        window.setTimeout(
            () => {

                URL.revokeObjectURL(
                    url
                );


                enlace.remove();

            },
            1500
        );


        guardarUltimaCopiaSeguridad(
            new Date()
        );

        actualizarRecordatorioCopiaSeguridad();

        mostrarMensajeFormulario(
            mensaje,
            "Copia de seguridad preparada ✓",
            false
        );
        return true;

    } catch (error) {

        console.error(
            "Error al exportar:",
            error
        );


        mostrarMensajeFormulario(
            mensaje,
            "No se pudo crear la copia de seguridad.",
            true
        );
        return false;
    }
}


// =========================================================
// IMPORTAR COPIA DE SEGURIDAD
// =========================================================


// V273 · Hoja de confirmación al restaurar una copia (sustituye al cuadro del sistema).
function confirmarRestauracionV273(i) {
    return new Promise(resolve => {
        try {
            document.getElementById("modalRestaurarV273")?.remove();
            const fondo = document.createElement("div"); fondo.id = "modalRestaurarV273"; fondo.className = "modal-restaurar-v273"; fondo.setAttribute("role", "dialog"); fondo.setAttribute("aria-modal", "true"); fondo.setAttribute("aria-labelledby", "tituloRestaurarV273");
            const hoja = document.createElement("div"); hoja.className = "hoja-restaurar-v273";
            const h = document.createElement("h2"); h.id = "tituloRestaurarV273"; h.textContent = "Restaurar copia de seguridad";
            const sub = document.createElement("p"); sub.className = "sub-restaurar-v273"; sub.textContent = "Copia del " + i.fechaTexto + " · " + i.rangoCopia;
            const rej = document.createElement("div"); rej.className = "cifras-restaurar-v273";
            [["Nuevos", i.nuevos, "se añadirán"], ["Modificados", i.modificados, "cambiarán"], ["Iguales", i.iguales, "sin cambios"], ["Solo aquí", i.soloAqui, i.soloAqui ? "se quitarán" : "se conservan"]].forEach(([t, n, d]) => {
                const c = document.createElement("div"); c.className = "cifra-restaurar-v273" + (t === "Solo aquí" && n ? " alerta" : "");
                const b = document.createElement("strong"); b.textContent = String(n); const a = document.createElement("span"); a.textContent = t; const x = document.createElement("small"); x.textContent = d; c.append(b, a, x); rej.appendChild(c);
            });
            const info = document.createElement("p"); info.className = "info-restaurar-v273";
            info.textContent = "Ahora tienes " + i.actuales + " registros; la copia trae " + i.enCopia + (i.agenda ? " y " + i.agenda + " día(s) de agenda" : "") + ". Antes de restaurar se descarga una copia de tus datos actuales.";
            const bs = document.createElement("div"); bs.className = "botones-restaurar-v273";
            const no = document.createElement("button"); no.type = "button"; no.className = "boton-secundario"; no.textContent = "Cancelar";
            const si = document.createElement("button"); si.type = "button"; si.className = "boton-principal"; si.textContent = "Restaurar";
            bs.append(no, si); hoja.append(h, sub, rej);
            if (i.soloAqui > 0) { const w = document.createElement("p"); w.className = "aviso-restaurar-v273"; w.textContent = "⚠️ " + i.soloAqui + " registro(s) que tienes ahora no están en esta copia y dejarán de estar en la app."; hoja.appendChild(w); }
            hoja.append(info, bs); fondo.appendChild(hoja); document.body.appendChild(fondo);
            const cerrar = v => { fondo.remove(); document.removeEventListener("keydown", tecla, true); resolve(v); };
            const tecla = e => { if (e.key === "Escape") { e.preventDefault(); cerrar(false); } };
            document.addEventListener("keydown", tecla, true);
            no.addEventListener("click", () => cerrar(false)); si.addEventListener("click", () => cerrar(true));
            fondo.addEventListener("click", e => { if (e.target === fondo) cerrar(false); });
            no.focus();
        } catch (e) {
            resolve(window.confirm("Vas a restaurar una copia de Mi Servicio.\n\nRegistros en la copia: " + i.enCopia + "\nRegistros actuales: " + i.actuales + "\nNuevos: " + i.nuevos + "\nModificados: " + i.modificados + (i.avisoPerdida || "") + "\n\n¿Quieres continuar?"));
        }
    });
}

async function importarCopiaSeguridad(
    archivo
) {

    const mensaje =
        document.getElementById(
            "mensajeDatos"
        );

    limpiarMensajeFormulario(
        mensaje
    );

    try {

        const contenido =
            await archivo.text();

        const datos =
            JSON.parse(
                contenido
            );

        if (
            !validarCopiaSeguridad(
                datos
            )
        ) {

            mostrarMensajeFormulario(
                mensaje,
                "El archivo no es una copia válida de Mi Servicio.",
                true
            );

            return;
        }

        const registrosImportados =
            normalizarRegistrosImportados(
                datos.registros
            );

        const preferenciasImportadas =
            normalizarPreferenciasImportadas(
                datos.preferencias
            );

        const agendaImportada =
            (
                datos.agendaSalidas &&
                typeof datos.agendaSalidas === "object" &&
                !Array.isArray(datos.agendaSalidas)
            )
                ? Object.fromEntries(
                    Object.entries(datos.agendaSalidas)
                        .map(([fecha, valor]) => [
                            String(fecha),
                            normalizarAgendaDia(valor),
                            valor
                        ])
                        .filter(([fecha, valor, original]) => agendaDiaConservableV27672(fecha, valor, original))
                        .map(([fecha, valor]) => [fecha, valor])
                )
                : {};

        const fechaCopia =
            datos.exportadoEn
                ? new Date(datos.exportadoEn)
                : null;

        const fechaTexto =
            fechaCopia && !Number.isNaN(fechaCopia.getTime())
                ? formatearFechaCopia(fechaCopia)
                : "fecha desconocida";

        // V266 · Vista previa: qué cambia exactamente al restaurar.
        const idsActuales = new Set((estado.registros || []).map(r => r && r.id));
        const idsCopia = new Set(registrosImportados.map(r => r && r.id));
        const nuevosEnCopia = registrosImportados.filter(r => !idsActuales.has(r.id)).length;
        const soloAqui = (estado.registros || []).filter(r => !idsCopia.has(r && r.id)).length;
        const fechasCopia = registrosImportados.map(r => String(r.fecha || "")).filter(Boolean).sort();
        const rangoCopia = fechasCopia.length ? `${fechasCopia[0]} → ${fechasCopia[fechasCopia.length - 1]}` : "sin fechas";
        const avisoPerdida = soloAqui > 0
            ? `\n⚠️ ${soloAqui} registro(s) que tienes ahora NO están en esta copia y dejarán de estar en la app (quedan en la copia que se descarga antes).\n`
            : "";

        // V273 · Cuántos registros ya existentes cambiarían de contenido.
        const CAMPOS_V273 = ["fecha", "tipo", "minutos", "notas", "companero", "cursosBiblicos"];
        const porId = new Map((estado.registros || []).map(r => [r && r.id, r]));
        const modificados = registrosImportados.filter(r => { const o = porId.get(r.id); return o && CAMPOS_V273.some(k => String(o[k] ?? "") !== String(r[k] ?? "")); }).length;
        const aceptar = await confirmarRestauracionV273({
            fechaTexto, rangoCopia, enCopia: registrosImportados.length, actuales: (estado.registros || []).length,
            nuevos: nuevosEnCopia, modificados, iguales: registrosImportados.length - nuevosEnCopia - modificados, soloAqui,
            agenda: Object.keys(agendaImportada).length, avisoPerdida
        });

        if (!aceptar) {
            mostrarMensajeFormulario(
                mensaje,
                "Restauración cancelada. No se ha cambiado ningún dato.",
                false
            );
            return;
        }

        // Antes de sustituir nada, descargamos una copia de los datos actuales.
        // Esta copia no modifica la fecha del recordatorio mensual.
        descargarCopiaSeguridadActual(
            "Antes-de-restaurar"
        );

        // Comprobar y escribir el lote completo antes de modificar el estado en memoria.
        const seguridad=window.MiServicioE15Seguridad;
        if(!window.MiServicioE15GuardarPrevia()){
            mostrarMensajeFormulario(mensaje,"No hay espacio para proteger tus datos actuales. Restauración cancelada.",true);
            return;
        }
        const resultado=seguridad.restaurarLocal(localStorage,{
            registros:JSON.stringify(registrosImportados),
            preferencias:JSON.stringify(preferenciasImportadas),
            agenda:JSON.stringify(agendaImportada)
        });
        if(!resultado.ok){
            mostrarMensajeFormulario(mensaje,seguridad.mensaje(resultado),true);
            return;
        }
        estado.registros=registrosImportados;
        estado.preferencias=preferenciasImportadas;
        estado.agendaSalidas=agendaImportada;
        marcarCambioLocalV133();
        programarSincronizacionOneDrive();
        window.dispatchEvent(new Event("miServicio:datosGuardadosE15"));

        // V263 · Calendario y ajustes visuales (solo si la copia los incluye).
        const resultadoAjustes = aplicarAjustesLocalesV263(datos.ajustesLocales);

        cargarFormularioAjustes({forzar:true});
        actualizarTodaLaInterfaz();

        let textoAjustes = "";
        if (!resultadoAjustes.ok) {
            textoAjustes = " Los eventos del calendario y los ajustes visuales no se pudieron restaurar.";
        } else if (resultadoAjustes.cambiados > 0) {
            textoAjustes = " Se restauraron también el calendario y los ajustes; la app se recargará.";
            recargarTrasAjustesV263();
        }

        mostrarMensajeFormulario(
            mensaje,
            `Copia restaurada correctamente: ${textoCantidadRegistros(registrosImportados.length)} ✓${textoAjustes}`,
            !resultadoAjustes.ok
        );

    } catch (error) {

        console.error(
            "Error al importar:",
            error
        );

        mostrarMensajeFormulario(
            mensaje,
            "No se pudo leer la copia de seguridad. Tus datos actuales no se han modificado.",
            true
        );
    }
}


// =========================================================
// DESCARGAR COPIA PREVIA A UNA RESTAURACIÓN
// =========================================================

function descargarCopiaSeguridadActual(
    etiqueta = "Copia"
) {

    const datos =
        crearDatosCopiaSeguridad();

    const contenido =
        JSON.stringify(
            datos,
            null,
            2
        );

    const blob =
        new Blob(
            [contenido],
            {
                type:
                    "application/json;charset=utf-8"
            }
        );

    const url =
        URL.createObjectURL(
            blob
        );

    const enlace =
        document.createElement(
            "a"
        );

    enlace.href = url;
    enlace.download =
        `Mi-Servicio-${etiqueta}-${fechaLocalISO(new Date())}.json`;
    enlace.style.display = "none";

    document.body.appendChild(
        enlace
    );

    enlace.click();

    window.setTimeout(
        () => {
            URL.revokeObjectURL(url);
            enlace.remove();
        },
        1500
    );
}


// =========================================================
// VALIDAR COPIA DE SEGURIDAD
// =========================================================

function validarCopiaSeguridad(
    datos
) {

    if (
        !datos ||
        typeof datos !==
            "object"
    ) {

        return false;
    }


    if (
        !Array.isArray(
            datos.registros
        )
    ) {

        return false;
    }


    if (
        !datos.preferencias ||
        typeof datos.preferencias !==
            "object" || Array.isArray(datos.preferencias)
    ) {

        return false;
    }


    // Si es una copia nueva comprobamos
    // también el identificador del formato.
    //
    // Si no existe, permitimos copias antiguas.

    if (
        datos.formato &&
        datos.formato !==
            "mi-servicio-backup"
    ) {

        return false;
    }


    return true;
}


// =========================================================
// NORMALIZAR REGISTROS IMPORTADOS
// =========================================================

/* V109: normalizarRegistrosImportados → registrar.js */



// =========================================================
// NORMALIZAR PREFERENCIAS IMPORTADAS
// =========================================================

function normalizarPreferenciasImportadas(
    preferencias
) {

    const original=preferencias?.tipoPublicador;
    const tipo = ["publicador","precursorAuxiliar","precursorAuxiliar15","precursorAuxiliar30","precursorRegular"].includes(original)?tipoGuardadoE35(original):"publicador";
    const predeterminado=original==="precursorAuxiliar30"?1800:original==="precursorAuxiliar15"?900:0;
    const objetivo=Math.max(Math.round(Number(preferencias?.objetivoMensualMinutos ?? predeterminado)||0),0);

    return {

        tipoPublicador:
            tipo,

        personajeProgreso:
            ["hombre","mujer","koala","mariposa","pantera","tortuga","liebre","corazon","pajarito","gatito"].includes(preferencias?.personajeProgreso)
                ? preferencias.personajeProgreso
                : "hombre",

        objetivoMensualMinutos:
            objetivo,

        mostrarLDC:
            preferencias?.mostrarLDC !== false,

        mostrarAsambleas:
            preferencias?.mostrarAsambleas !== false,

        mostrarOtras:
            preferencias?.mostrarOtras !== false,

        nombreOtras: normalizarNombreOtrasV260(preferencias?.nombreOtras),

        /* V27636: objetivo de cada mes (opcional; las copias antiguas no lo tienen) */
        ...(normalizarObjetivosPorMesV27636(preferencias?.objetivosPorMes) ? { objetivosPorMes: normalizarObjetivosPorMesV27636(preferencias.objetivosPorMes) } : {})
    };
}

function normalizarObjetivosPorMesV27636(m) {
    if (!m || typeof m !== "object" || Array.isArray(m)) return null;
    const out = {};
    Object.keys(m).forEach(k => {
        if (!/^(0000-00|\d{4}-(0[1-9]|1[0-2]))$/.test(k)) return;
        const v = Math.round(Number(m[k]));
        if (Number.isFinite(v) && v >= 0 && v <= 200 * 60) out[k] = v;
    });
    return Object.keys(out).length ? out : null;
}


// =========================================================
// VALIDAR FECHA ISO LOCAL
// YYYY-MM-DD
// =========================================================

function fechaISOValida(
    texto
) {

    if (
        !/^\d{4}-\d{2}-\d{2}$/
            .test(
                texto
            )
    ) {

        return false;
    }


    const fecha =
        fechaDesdeISO(
            texto
        );


    if (
        Number.isNaN(
            fecha.getTime()
        )
    ) {

        return false;
    }


    return (
        fechaLocalISO(
            fecha
        ) === texto
    );
}


// =========================================================
// VISIBILIDAD DE ACTIVIDADES
// =========================================================

function actividadVisible(tipo) {
    switch (tipo) {
        case "ldc": return estado.preferencias.mostrarLDC !== false;
        case "asambleas": return estado.preferencias.mostrarAsambleas !== false;
        case "otras": return estado.preferencias.mostrarOtras !== false;
        default: return true;
    }
}

/* V109: filtrarRegistrosVisibles → registrar.js */


function aplicarVisibilidadActividades() {
    ["ldc", "asambleas", "otras"].forEach(tipo => {
        const visible = actividadVisible(tipo);

        document.querySelectorAll(`.actividad-boton[data-tipo="${tipo}"]`).forEach(el =>
            el.classList.toggle("oculto", !visible)
        );

        document.querySelectorAll(`.filtro-historial[data-filtro="${tipo}"]`).forEach(el =>
            el.classList.toggle("oculto", !visible)
        );
    });

    const pares = [
        ["totalLDC", "ldc"],
        ["totalAsambleas", "asambleas"],
        ["totalOtras", "otras"],
        ["estadisticasLDC", "ldc"],
        ["estadisticasAsambleas", "asambleas"],
        ["estadisticasOtras", "otras"]
    ];

    pares.forEach(([id, tipo]) => {
        const el = document.getElementById(id);
        const fila = el?.closest(".fila-dato");
        if (fila) fila.classList.toggle("oculto", !actividadVisible(tipo));
    });

    if (!actividadVisible(estado.filtroHistorial) && estado.filtroHistorial !== "todos") {
        estado.filtroHistorial = "todos";
        document.querySelectorAll(".filtro-historial").forEach(boton => {
            boton.classList.toggle("activo", boton.dataset.filtro === "todos");
            boton.setAttribute("aria-pressed",String(boton.dataset.filtro==="todos"));
        });
    }

    const tipoActual = document.getElementById("tipoRegistro")?.value;
    if (tipoActual && !actividadVisible(tipoActual)) {
        if(typeof protegerBorradorOcultoE26!=="function"||protegerBorradorOcultoE26())seleccionarActividad("ministerio");
    }
}

// =========================================================
// ACTUALIZACIÓN GENERAL
// =========================================================

function actualizarTodaLaInterfaz() {
    aplicarNombreOtrasV260();

    aplicarVisibilidadActividades();
    actualizarInicio();

    /* V262 · Historial solo se repinta si está a la vista; al entrar en él, seleccionarVista lo pinta. */
    if(estado.vistaActual==="historial")renderizarHistorial();

    actualizarEstadisticas();
    actualizarMeta();
    refrescarResumenMensualV198();
    actualizarSemanaVisualV193();
    if(typeof actualizarComparacionMesesV202==="function")actualizarComparacionMesesV202();
    if(typeof actualizarRegistrarV203==="function")actualizarRegistrarV203();
    if(typeof actualizarInicioSimpleV260==="function")actualizarInicioSimpleV260();
    window.dispatchEvent(new Event("miServicio:interfazListaV201"));
}


// =========================================================
// FIN BLOQUE 5
// =========================================================

// =========================================================
// BLOQUE 6
// UTILIDADES GENERALES
// =========================================================


// =========================================================
// CONVERTIR HORAS + MINUTOS A MINUTOS
// =========================================================

function minutosTotales(
    horas,
    minutos
) {

    const horasValidas =
        Math.max(
            Number(horas) || 0,
            0
        );


    const minutosValidos =
        Math.max(
            Number(minutos) || 0,
            0
        );


    return Math.round(
        horasValidas * 60 +
        minutosValidos
    );
}


// =========================================================
// SUMAR MINUTOS DE REGISTROS
// =========================================================

function sumarMinutos(
    registros
) {

    if (
        !Array.isArray(
            registros
        )
    ) {

        return 0;
    }


    return registros.reduce(
        (
            acumulado,
            registro
        ) => {

            const minutos =
                Math.max(
                    Number(
                        registro?.minutos
                    ) || 0,
                    0
                );


            return (
                acumulado +
                minutos
            );
        },
        0
    );
}


// =========================================================
// FORMATEAR TIEMPO
//
// 0       → 0 min
// 45      → 45 min
// 60      → 1 h
// 135     → 2 h 15 min
// =========================================================

function formatearTiempo(
    totalMinutos
) {

    const total =
        Math.max(
            Math.round(
                Number(
                    totalMinutos
                ) || 0
            ),
            0
        );


    const horas =
        Math.floor(
            total / 60
        );


    const minutos =
        total % 60;


    if (
        horas === 0
    ) {

        return `${minutos} min`;
    }


    if (
        minutos === 0
    ) {

        return `${horas} h`;
    }


    return (
        `${horas} h ${minutos} min`
    );
}


// =========================================================
// FORMATEAR FECHA
// =========================================================

function formatearFecha(
    fechaISO
) {

    const fecha =
        fechaDesdeISO(
            fechaISO
        );


    if (
        Number.isNaN(
            fecha.getTime()
        )
    ) {

        return fechaISO || "";
    }


    return capitalizar(
        new Intl.DateTimeFormat(
            "es-ES",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        ).format(
            fecha
        )
    );
}


// =========================================================
// CONVERTIR YYYY-MM-DD A DATE
//
// Usamos las 12:00 para evitar problemas de zona horaria
// y cambios de horario de verano.
// =========================================================

function fechaDesdeISO(
    fechaISO
) {

    const partes =
        String(
            fechaISO || ""
        )
            .split("-")
            .map(
                Number
            );


    if (
        partes.length !== 3 ||
        partes.some(
            numero =>
                !Number.isFinite(
                    numero
                )
        )
    ) {

        return new Date(
            fechaISO
        );
    }


    const [
        anio,
        mes,
        dia
    ] = partes;


    return new Date(
        anio,
        mes - 1,
        dia,
        12,
        0,
        0,
        0
    );
}


// =========================================================
// CONVERTIR DATE A YYYY-MM-DD
// EN HORA LOCAL
// =========================================================

function fechaLocalISO(
    fecha
) {

    if (
        !(fecha instanceof Date) ||
        Number.isNaN(
            fecha.getTime()
        )
    ) {

        return "";
    }


    const anio =
        fecha.getFullYear();


    const mes =
        String(
            fecha.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const dia =
        String(
            fecha.getDate()
        ).padStart(
            2,
            "0"
        );


    return (
        `${anio}-${mes}-${dia}`
    );
}


// =========================================================
// COPIAR FECHA
// =========================================================

function copiarFecha(
    fecha
) {

    return new Date(
        fecha.getTime()
    );
}


// =========================================================
// NOMBRE DE ACTIVIDAD
// =========================================================

function nombreActividad(
    tipo
) {

    switch (
        tipo
    ) {

        case "ministerio":

            return "Ministerio";


        case "ldc":

            return "LDC";


        case "asambleas":

            return "Asambleas";


        case "otras":

            return normalizarNombreOtrasV260(estado.preferencias?.nombreOtras) || "Otras";


        case "todos":

            return "actividad";


        default:

            return "Actividad";
    }
}


// =========================================================
// ICONO DE ACTIVIDAD
// =========================================================

function iconoActividad(
    tipo
) {

    switch (
        tipo
    ) {

        case "ministerio":

            return "✦";


        case "ldc":

            return "⌂";


        case "asambleas":

            return "◆";


        case "otras":

            return "＋";


        default:

            return "•";
    }
}


// =========================================================
// TEXTO NÚMERO DE REGISTROS
// =========================================================

/* V109: textoCantidadRegistros → registrar.js */



// =========================================================
// PONER TEXTO DE FORMA SEGURA
// =========================================================

function ponerTexto(
    id,
    texto
) {

    const elemento =
        document.getElementById(
            id
        );


    if (!elemento) {
        return;
    }


    const valor=String(texto ?? "");
    if(elemento.textContent!==valor)elemento.textContent=valor;
}


// =========================================================
// CAPITALIZAR PRIMERA LETRA
// =========================================================

function capitalizar(
    texto
) {

    const valor =
        String(
            texto || ""
        );


    if (!valor) {
        return "";
    }


    return (
        valor.charAt(0)
            .toUpperCase()
        +
        valor.slice(1)
    );
}


// =========================================================
// CREAR IDENTIFICADOR ÚNICO
// =========================================================

function crearID() {

    if (
        window.crypto &&
        typeof window.crypto.randomUUID ===
            "function"
    ) {

        return (
            window.crypto.randomUUID()
        );
    }


    return (
        Date.now()
            .toString(36)
        +
        "-"
        +
        Math.random()
            .toString(36)
            .slice(2)
        +
        "-"
        +
        Math.random()
            .toString(36)
            .slice(2)
    );
}


// =========================================================
// COMPROBAR DISPONIBILIDAD DE LOCALSTORAGE
// =========================================================

function almacenamientoDisponible() {

    const clavePrueba =
        "__miServicioPrueba__";


    try {

        localStorage.setItem(
            clavePrueba,
            "1"
        );


        localStorage.removeItem(
            clavePrueba
        );


        return true;

    } catch (error) {

        console.error(
            "localStorage no está disponible:",
            error
        );


        return false;
    }
}


// =========================================================
// INFORMACIÓN DE DIAGNÓSTICO
// =========================================================

function diagnosticoMiServicio() {

    const resultado = {

        almacenamiento:
            almacenamientoDisponible(),

        registros:
            estado.registros.length,

        vista:
            estado.vistaActual,

        periodoEstadisticas:
            estado.estadisticas.periodo,

        objetivoMensualMinutos:
            estado.preferencias
                .objetivoMensualMinutos,

        version:
            "1.0"
    };


    console.table(
        resultado
    );


    return resultado;
}


// =========================================================
// FIN BLOQUE 6
// =========================================================
// =========================================================
// V19 · TRANSFERENCIA SAFARI → PANTALLA DE INICIO
//
// iOS puede aislar el almacenamiento de una web abierta en
// Safari y el de esa misma web instalada en la pantalla de
// inicio. Para no perder los datos, los transportamos UNA VEZ
// dentro del fragmento (#) de la URL. El fragmento no se envía
// al servidor. Al primer arranque desde el icono se importa y
// se limpia de la dirección.
// =========================================================

function configurarTransferenciaPantallaInicio() {

    const boton =
        document.getElementById(
            "prepararAccesoInicio"
        );

    if (!boton) {
        return;
    }

    boton.addEventListener(
        "click",
        prepararTransferenciaPantallaInicio
    );
}


function prepararTransferenciaPantallaInicio() {

    const mensaje =
        document.getElementById(
            "mensajeDatos"
        );

    try {

        const datos =
            crearDatosCopiaSeguridad();

        const json =
            JSON.stringify(datos);

        const codigo =
            textoABase64URL(json);

        // Evitamos crear una dirección desmesuradamente larga.
        // Si algún día hay muchísimos registros, la copia JSON
        // normal sigue siendo el método seguro de transferencia.
        if (codigo.length > 120000) {

            if (mensaje) {
                mensaje.textContent =
                    "Hay demasiados datos para transferirlos en el acceso. Usa Exportar copia de seguridad y después impórtala desde el icono.";
            }

            return;
        }

        const url =
            new URL(window.location.href);

        url.hash =
            `mi-servicio-transfer=${codigo}`;

        history.replaceState(
            null,
            "",
            url.toString()
        );

        if (mensaje) {
            mensaje.textContent =
                "✓ Datos preparados. Ahora pulsa Compartir → Añadir a pantalla de inicio. No cierres ni recargues esta página antes de añadirlo.";
        }

        window.alert(
            "Datos preparados ✓\n\nAhora pulsa Compartir → Añadir a pantalla de inicio.\n\nLa primera vez que abras Mi Servicio desde el nuevo icono, los datos se copiarán automáticamente."
        );

    } catch (error) {

        console.error(
            "No se pudo preparar la transferencia:",
            error
        );

        if (mensaje) {
            mensaje.textContent =
                "No se pudo preparar la transferencia. Haz una copia de seguridad antes de continuar.";
        }
    }
}


function importarTransferenciaDesdeURL() {

    try {

        const prefijo =
            "#mi-servicio-transfer=";

        if (
            !window.location.hash ||
            !window.location.hash.startsWith(prefijo)
        ) {
            return false;
        }

        const codigo =
            window.location.hash.slice(
                prefijo.length
            );

        const json =
            base64URLATexto(codigo);

        const datos =
            JSON.parse(json);

        validarCopiaSeguridad(datos);

        const registros =
            normalizarRegistrosImportados(
                datos.registros
            );

        const preferencias =
            normalizarPreferenciasImportadas(
                datos.preferencias
            );

        msStorageGuardar(STORAGE_KEYS.registros, registros);

        msStorageGuardar(STORAGE_KEYS.preferencias, preferencias);

        // Una vez importados, retiramos los datos de la URL.
        history.replaceState(
            null,
            "",
            window.location.pathname +
                window.location.search
        );

        sessionStorage.setItem(
            "miServicio.transferenciaRecibida",
            String(registros.length)
        );

        window.setTimeout(
            () => {

                const cantidad =
                    sessionStorage.getItem(
                        "miServicio.transferenciaRecibida"
                    );

                if (!cantidad) {
                    return;
                }

                sessionStorage.removeItem(
                    "miServicio.transferenciaRecibida"
                );

                window.alert(
                    `Datos recuperados ✓\n\nMi Servicio ha recibido ${cantidad} registros desde Safari.`
                );
            },
            450
        );

        return true;

    } catch (error) {

        console.error(
            "No se pudo importar la transferencia desde Safari:",
            error
        );

        return false;
    }
}


function textoABase64URL(texto) {

    const bytes =
        new TextEncoder()
            .encode(texto);

    let binario = "";

    for (const byte of bytes) {
        binario += String.fromCharCode(byte);
    }

    return btoa(binario)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/g, "");
}


function base64URLATexto(codigo) {

    let base64 =
        codigo
            .replace(/-/g, "+")
            .replace(/_/g, "/");

    while (base64.length % 4) {
        base64 += "=";
    }

    const binario =
        atob(base64);

    const bytes =
        Uint8Array.from(
            binario,
            caracter =>
                caracter.charCodeAt(0)
        );

    return new TextDecoder()
        .decode(bytes);
}


// =========================================================
// BLOQUE 7
// SINCRONIZACIÓN CON IPHONE
// =========================================================


// =========================================================
// CONFIGURAR SINCRONIZACIÓN IPHONE
// =========================================================

function configurarSincronizacionIPhone() {

    const boton =
        document.getElementById(
            "exportarIPhone"
        );


    if (!boton) {

        console.warn(
            "No se encontró el botón exportarIPhone."
        );

        return;
    }


    boton.addEventListener(
        "click",
        exportarSincronizacionIPhone
    );


    console.log(
        "Exportación para iPhone preparada."
    );
}


// =========================================================
// EXPORTAR PARA IPHONE
// =========================================================

function exportarSincronizacionIPhone() {

    const mensaje =
        document.getElementById(
            "mensajeDatos"
        );


    limpiarMensajeFormulario(
        mensaje
    );


    try {

        const registros =
            estado.registros
                .filter(
                    registro => {

                        return (
                            Number(
                                registro.minutos
                            ) > 0
                        );
                    }
                )
                .map(
                    registro => {

                        const ahora =
                            new Date()
                                .toISOString();


                        const registroSync = {

                            id:
                                String(
                                    registro.id ||
                                    crearID()
                                ),

                            fecha:
                                convertirFechaWebAISO8601(
                                    registro.fecha
                                ),

                            minutos:
                                Math.max(
                                    Math.round(
                                        Number(
                                            registro.minutos
                                        ) || 0
                                    ),
                                    0
                                ),

                            tipo:
                                normalizarTipoSincronizacion(
                                    registro.tipo
                                ),

                            notas:
                                String(
                                    registro.notas ||
                                    ""
                                ),

                            actividadPersonalizadaID:
                                null,

                            nombreActividadPersonalizada:
                                null,

                            creadoEn:
                                normalizarFechaSincronizacion(
                                    registro.creadoEn
                                ) ||
                                ahora,

                            modificadoEn:
                                normalizarFechaSincronizacion(
                                    registro.modificadoEn
                                ) ||
                                normalizarFechaSincronizacion(
                                    registro.creadoEn
                                ) ||
                                ahora,

                            estado:
                                "pendiente"
                        };


                        // -----------------------------------------
                        // OTRAS ACTIVIDADES
                        // -----------------------------------------

                        if (
                            registro.tipo ===
                            "otras"
                        ) {

                            registroSync
                                .actividadPersonalizadaID =
                                    registro
                                        .actividadPersonalizadaID
                                    || null;


                            const nombre =
                                String(
                                    registro
                                        .nombreActividadPersonalizada
                                    ||
                                    registro
                                        .nombreActividad
                                    ||
                                    "Otra actividad"
                                )
                                .trim();


                            registroSync
                                .nombreActividadPersonalizada =
                                    nombre ||
                                    "Otra actividad";
                        }


                        return registroSync;
                    }
                )
                .filter(
                    registro => {

                        return Boolean(
                            registro.fecha
                        );
                    }
                );


        // =====================================================
        // PAQUETE COMPATIBLE CON SyncPackage DE SWIFT
        // =====================================================

        const paquete = {

            version:
                2,

            generadoEn:
                new Date()
                    .toISOString(),

            registros:
                registros
        };


        // =====================================================
        // CONVERTIR A JSON
        // =====================================================

        const contenido =
            JSON.stringify(
                paquete,
                null,
                2
            );


        // =====================================================
        // CREAR ARCHIVO
        // =====================================================

        const blob =
            new Blob(
                [
                    contenido
                ],
                {
                    type:
                        "application/json;charset=utf-8"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const enlace =
            document.createElement(
                "a"
            );


        enlace.href =
            url;


        enlace.download =
            `Mi-Servicio-iPhone-${fechaLocalISO(new Date())}.json`;


        enlace.style.display =
            "none";


        document.body.appendChild(
            enlace
        );


        // =====================================================
        // DESCARGAR
        // =====================================================

        enlace.click();


        // =====================================================
        // LIMPIAR
        // =====================================================

        window.setTimeout(
            () => {

                URL.revokeObjectURL(
                    url
                );


                enlace.remove();

            },
            1500
        );


        // =====================================================
        // CONFIRMACIÓN
        // =====================================================

        mostrarMensajeFormulario(
            mensaje,
            `Archivo para iPhone preparado: ${textoCantidadRegistros(registros.length)} ✓`,
            false
        );


        console.log(
            "Archivo de sincronización creado:",
            paquete
        );


    } catch (error) {

        console.error(
            "Error al exportar para iPhone:",
            error
        );


        mostrarMensajeFormulario(
            mensaje,
            "No se pudo preparar el archivo para iPhone.",
            true
        );
    }
}


// =========================================================
// CONVERTIR FECHA WEB A ISO 8601
//
// Web:
// 2026-08-21
//
// iPhone:
// 2026-08-21T12:00:00.000Z
// =========================================================

function convertirFechaWebAISO8601(
    fechaTexto
) {

    if (
        !fechaISOValida(
            fechaTexto
        )
    ) {

        return null;
    }


    const partes =
        fechaTexto
            .split("-")
            .map(
                Number
            );


    const anio =
        partes[0];


    const mes =
        partes[1];


    const dia =
        partes[2];


    return new Date(
        Date.UTC(
            anio,
            mes - 1,
            dia,
            12,
            0,
            0,
            0
        )
    )
    .toISOString();
}


// =========================================================
// NORMALIZAR FECHAS DE SINCRONIZACIÓN
// =========================================================

function normalizarFechaSincronizacion(
    valor
) {

    if (!valor) {

        return null;
    }


    const fecha =
        new Date(
            valor
        );


    if (
        Number.isNaN(
            fecha.getTime()
        )
    ) {

        return null;
    }


    return fecha
        .toISOString();
}


// =========================================================
// NORMALIZAR TIPO
// =========================================================

function normalizarTipoSincronizacion(
    tipo
) {

    switch (
        tipo
    ) {

        case "ministerio":

            return "ministerio";


        case "ldc":

            return "ldc";


        case "asambleas":

            return "asambleas";


        case "otras":

            return "otras";


        default:

            return "ministerio";
    }
}


// =========================================================
// FIN BLOQUE 7
// =========================================================


// =========================================================
// V20 · SINCRONIZACIÓN CON ONEDRIVE
// =========================================================

const ONEDRIVE_CONFIG = {
    clientId: "ec18d1ba-8036-4acf-bf6e-2cb940acf34b",
    authority: "https://login.microsoftonline.com/common",
    redirectUri: "https://jositomb.github.io/mi-servicio/",
    scopes: ["User.Read", "Files.ReadWrite.AppFolder"],
    archivo: "mi-servicio.json"
};

let clienteMSALOneDrive = null;
let aplicandoDatosOneDrive = false;
let temporizadorSyncOneDrive = null;
let sincronizandoOneDrive = false;

function configurarOneDrive() {
    const conectar = document.getElementById("conectarOneDrive");
    const sincronizar = document.getElementById("sincronizarOneDrive");
    const desconectar = document.getElementById("desconectarOneDrive");

    if (conectar) conectar.addEventListener("click", conectarConOneDrive);
    if (sincronizar) sincronizar.addEventListener("click", () => sincronizarConOneDrive(true));
    if (desconectar) desconectar.addEventListener("click", desconectarOneDrive);

    iniciarOneDrive();
}

async function iniciarOneDrive() {
    if (typeof msal === "undefined") {
        /* V276: mientras se (re)intenta la carga no se muestra un error; solo si se agotan los reintentos. */
        actualizarEstadoOneDrive(window.msalFalloV276 ? "No se pudo cargar el acceso a Microsoft. Toca Conectar para reintentar." : "Cargando acceso a Microsoft…", false);
        return;
    }

    try {
        clienteMSALOneDrive = new msal.PublicClientApplication({
            auth: {
                clientId: ONEDRIVE_CONFIG.clientId,
                authority: ONEDRIVE_CONFIG.authority,
                redirectUri: ONEDRIVE_CONFIG.redirectUri,
                navigateToLoginRequestUrl: false
            },
            cache: {
                cacheLocation: "localStorage",
                storeAuthStateInCookie: false
            }
        });

        const respuesta = await clienteMSALOneDrive.handleRedirectPromise();
        const cuentas = clienteMSALOneDrive.getAllAccounts();
        const cuenta = respuesta?.account || cuentas[0] || null;

        if (cuenta) clienteMSALOneDrive.setActiveAccount(cuenta);

        if (respuesta?.account) {
            almacenamiento.guardar(STORAGE_KEYS.onedriveConectado, true);
        }

        const conectado = almacenamiento.leer(STORAGE_KEYS.onedriveConectado, false) && !!cuenta;
        actualizarInterfazOneDrive(conectado, cuenta);

        // V133: compara local y nube al arrancar.
        if (conectado) setTimeout(() => sincronizarConOneDrive(false), 650);
    } catch (error) {
        console.error("Error iniciando OneDrive:", error);
        actualizarEstadoOneDrive("No se pudo iniciar OneDrive", false);
    }
}

async function conectarConOneDrive() {
    if (typeof msal === "undefined" && typeof window.reintentarMSALV276 === "function") {
        window.reintentarMSALV276();
        mostrarMensajeOneDrive("Cargando el acceso a Microsoft… vuelve a tocar Conectar en unos segundos.", false);
        return;
    }
    if (!clienteMSALOneDrive) {
        await iniciarOneDrive();
        if (!clienteMSALOneDrive) return;
    }

    try {
        await clienteMSALOneDrive.loginRedirect({
            scopes: ONEDRIVE_CONFIG.scopes,
            prompt: "select_account"
        });
    } catch (error) {
        console.error("Error conectando OneDrive:", error);
        mostrarMensajeOneDrive("No se pudo abrir el inicio de sesión de Microsoft.", true);
    }
}

function desconectarOneDrive() {
    almacenamiento.guardar(STORAGE_KEYS.onedriveConectado, false);
    actualizarInterfazOneDrive(false, null);
    mostrarMensajeOneDrive("OneDrive se ha desconectado de Mi Servicio en este dispositivo.", false);
}

function actualizarInterfazOneDrive(conectado, cuenta) {
    const conectar = document.getElementById("conectarOneDrive");
    const sincronizar = document.getElementById("sincronizarOneDrive");
    const desconectar = document.getElementById("desconectarOneDrive");
    const estadoEl = document.getElementById("estadoOneDrive");
    const indicador = document.getElementById("indicadorOneDrive");
    const ultima = document.getElementById("ultimaSyncOneDrive");

    if (conectar) conectar.hidden = conectado;
    if (sincronizar) sincronizar.hidden = !conectado;
    if (desconectar) desconectar.hidden = !conectado;
    const comparar = document.getElementById("compararCopiasE04");
    if (comparar) comparar.hidden = !conectado;
    if (!conectado) limpiarComparadorE04();

    if (estadoEl) {
        estadoEl.textContent = conectado
            ? `Conectado${cuenta?.username ? ` · ${cuenta.username}` : ""}`
            : "No conectado";
    }

    if (indicador) indicador.classList.toggle("conectado", conectado);

    const fecha = almacenamiento.leer(STORAGE_KEYS.ultimaSyncOneDrive, null);
    if (ultima) {
        ultima.hidden = !conectado || !fecha;
        if (fecha) ultima.textContent = `Última sincronización: ${formatearFechaHoraOneDrive(fecha)}`;
    }
    if(typeof actualizarSyncV260==="function")actualizarSyncV260();
}

/* V108: actualizarEstadoOneDrive → estadisticas-render.js */


function mostrarMensajeOneDrive(texto, error = false) {
    const mensaje = document.getElementById("mensajeDatos");
    if (!mensaje) return;
    mensaje.textContent = texto;
    mensaje.classList.toggle("error", error);
    mensaje.classList.toggle("exito", !error);
    mensaje.classList.add("visible");
}

function marcarModificacionLocalOneDrive() {
    // Registros y agenda usan la misma marca persistente que preferencias.
    if (!aplicandoDatosOneDrive) marcarCambioLocalV133();
}

function programarSincronizacionOneDrive() {
    if (aplicandoDatosOneDrive) return;
    if (!almacenamiento.leer(STORAGE_KEYS.onedriveConectado, false)) return;

    clearTimeout(temporizadorSyncOneDrive);
    temporizadorSyncOneDrive = setTimeout(() => sincronizarConOneDrive(false), 350);
}

async function obtenerTokenOneDrive() {
    if (!clienteMSALOneDrive) throw new Error("MSAL no iniciado");

    const cuenta = clienteMSALOneDrive.getActiveAccount() || clienteMSALOneDrive.getAllAccounts()[0];
    if (!cuenta) throw new Error("No hay cuenta Microsoft conectada");

    try {
        const respuesta = await clienteMSALOneDrive.acquireTokenSilent({
            scopes: ONEDRIVE_CONFIG.scopes,
            account: cuenta
        });
        return respuesta.accessToken;
    } catch (error) {
        if (error instanceof msal.InteractionRequiredAuthError) {
            await clienteMSALOneDrive.acquireTokenRedirect({
                scopes: ONEDRIVE_CONFIG.scopes,
                account: cuenta
            });
            return null;
        }
        throw error;
    }
}

function cambioLocalPendienteE23(pendiente,base,fecha,hayDatos) {
    return pendiente===true || (fecha>0 && (base>0 ? fecha>base : hayDatos));
}

async function sincronizarConOneDrive(mostrarResultado = false) {
    if (
        sincronizandoOneDrive ||
        !almacenamiento.leer(STORAGE_KEYS.onedriveConectado,false) ||
        !clienteMSALOneDrive
    ) return;

    sincronizandoOneDrive=true;
    let repetirTrasEnvio = false;

    const indicador=document.getElementById("indicadorOneDrive");
    if(indicador) indicador.classList.add("sincronizando");

    try {
        if(!navigator.onLine){
            estadoSyncV134("Sin conexión · cambios pendientes","pendiente");
            return;
        }

        estadoSyncV134("Comprobando cuál es la copia más reciente…","subiendo");

        const token=await obtenerTokenOneDrive();
        if(!token) return;

        const remoto=await descargarDatosOneDrive(token);
        const pendiente=
            almacenamiento.leer("miServicio.onedriveCambioLocalPendiente",false)===true;

        const ultimaBase=
            almacenamiento.leer(STORAGE_KEYS.ultimaSyncOneDrive,null);

        const ultimaBaseMs=
            ultimaBase ? (Date.parse(ultimaBase)||0) : 0;

        const remotoMs=
            remoto?.updatedAt ? (Date.parse(remoto.updatedAt)||0) : 0;

        if(remoto && (!validarCopiaSeguridad(remoto.copia) || !remotoMs)){
            throw new Error("Por seguridad, la copia de OneDrive tiene un formato o una fecha no válidos.");
        }
        // La marca de cambios pendientes es la autoridad local: dos cambios
        // en el mismo segundo o relojes desajustados no deben ocultarlos.
        const remotoCambioDesdeBase = !!remoto && (!ultimaBaseMs || remotoMs !== ultimaBaseMs);
        const fechaLocalMs=Date.parse(almacenamiento.leer(STORAGE_KEYS.ultimaModificacionLocal,null))||0;
        // Rescate de cambios anteriores a Essence que solo guardaban la fecha.
        const localCambioDesdeBase = cambioLocalPendienteE23(pendiente,ultimaBaseMs,fechaLocalMs,estado.registros.length>0||Object.keys(estado.agendaSalidas||{}).length>0);
        if(localCambioDesdeBase&&!pendiente) almacenamiento.guardar("miServicio.onedriveCambioLocalPendiente",true);

        let accion="al día";

        // No existe copia remota: se crea desde este dispositivo.
        if(!remoto){
            let rev=obtenerRevisionLocalV133();
            if(rev===0){
                establecerRevisionLocalV133(1);
            }

            estadoSyncV134("Guardando la primera copia en OneDrive…","subiendo");
            repetirTrasEnvio = !(await subirDatosOneDrive(token,null));
            accion="subidos";

        // Remoto cambió y local NO: OneDrive gana siempre.
        }else if(remotoCambioDesdeBase && !localCambioDesdeBase){
            estadoSyncV134("OneDrive tiene datos más recientes · actualizando este dispositivo…","bajando");
            aplicarDatosDesdeOneDrive(remoto);
            accion="descargados";

        // Local cambió y remoto NO: podemos subir con seguridad.
        }else if(localCambioDesdeBase && !remotoCambioDesdeBase){
            // La revisión remota es solo informativa; nunca autoriza por sí sola
            // a sobrescribir una copia más reciente.
            const siguiente=Math.max(
                obtenerRevisionLocalV133(),
                Number(remoto?.revision)||0
            )+1;
            establecerRevisionLocalV133(siguiente);

            estadoSyncV134("Guardando tus cambios más recientes en OneDrive…","subiendo");
            repetirTrasEnvio = !(await subirDatosOneDrive(token,remoto));
            accion="subidos";

        // Ambos cambiaron desde la última sincronización: no elegimos a ciegas.
        }else if(localCambioDesdeBase && remotoCambioDesdeBase){
            guardarSnapshotLocalV134();

            throw new Error(
                "Hay cambios nuevos en este dispositivo y también en OneDrive. " +
                "Por seguridad no se ha sobrescrito ninguna copia."
            );

        // Sin base conocida en este dispositivo:
        // una copia remota existente se considera la fuente segura.
        }else if(ultimaBaseMs===0 && remoto){
            if(pendiente){
                guardarSnapshotLocalV134();

                throw new Error(
                    "Este dispositivo no tiene una base de sincronización conocida y OneDrive ya contiene datos. " +
                    "Por seguridad no se ha sobrescrito la copia de OneDrive."
                );
            }

            estadoSyncV134("Recibiendo la copia más reciente de OneDrive…","bajando");
            aplicarDatosDesdeOneDrive(remoto);
            accion="descargados";

        // Nada cambió realmente.
        }else{
            // Si la revisión remota es mayor pero el timestamp no cambió de base,
            // actualizamos local sin usarla para forzar una subida.
            if((Number(remoto?.revision)||0)>obtenerRevisionLocalV133()){
                establecerRevisionLocalV133(Number(remoto.revision)||0);
            }
            registrarSincronizacionOneDrive(
                remoto.updatedAt || ultimaBase || new Date().toISOString()
            );
        }

        const cuenta=
            clienteMSALOneDrive.getActiveAccount() ||
            clienteMSALOneDrive.getAllAccounts()[0] ||
            null;

        const aviso = document.getElementById("avisoConflictoE04");
        if (aviso) aviso.hidden = true;
        almacenamiento.guardar("miServicio.ultimaComprobacionOneDrive",new Date().toISOString());
        actualizarInterfazOneDrive(true,cuenta);

        if(repetirTrasEnvio){
            estadoSyncV134("Copia enviada · quedan cambios locales pendientes","pendiente");
            if(mostrarResultado) mostrarMensajeOneDrive("La primera copia está guardada. Se enviarán los cambios que hiciste durante la sincronización.",false);
            return;
        }

        estadoSyncV134(
            accion==="descargados"
                ? "Sincronizado · se conserva la copia más reciente de OneDrive"
                : accion==="subidos"
                    ? "Sincronizado · OneDrive contiene tus últimos cambios"
                    : "Sincronizado · todo al día",
            "ok"
        );

        if(mostrarResultado){
            mostrarMensajeOneDrive(
                accion==="descargados"
                    ? "✓ Este dispositivo se ha actualizado con la copia más reciente de OneDrive."
                    : accion==="subidos"
                        ? "✓ Tus cambios más recientes están guardados en OneDrive."
                        : "✓ OneDrive está al día.",
                false
            );
        }

    } catch(error){
        console.error("Error sincronizando OneDrive:",error);

        const conflicto=
            /por seguridad|cambios nuevos|base de sincronización|412|precondition/i
            .test(String(error?.message||""));

        const aviso = document.getElementById("avisoConflictoE04");
        if (aviso) aviso.hidden = !conflicto;
        estadoSyncV134(
            conflicto
                ? "Protección activa · OneDrive no se ha sobrescrito"
                : navigator.onLine
                    ? "No se pudo sincronizar · se conserva la copia local"
                    : "Sin conexión · cambios pendientes",
            "pendiente"
        );

        if(mostrarResultado){
            mostrarMensajeOneDrive(
                error?.message || "No se pudo sincronizar con OneDrive.",
                true
            );
        }

    } finally {
        sincronizandoOneDrive=false;
        if(indicador) indicador.classList.remove("sincronizando");
        if(repetirTrasEnvio) programarSincronizacionOneDrive();
    }
}

/* V277 Evolution 04 · Comparación no destructiva de copias.
   No guarda datos, no fusiona, no sincroniza ni restaura. */
function canonicoE04(valor){
    if(Array.isArray(valor)) return ["a",valor.map(canonicoE04)];
    if(valor && typeof valor==="object") return ["o",Object.keys(valor).sort().map(k=>[k,canonicoE04(valor[k])])];
    return ["v",valor];
}
function contenidoCopiaE04(copia){
    const {exportadoEn,...datos}=copia;
    return JSON.stringify(canonicoE04(datos));
}
function compararMapaE04(a,b){
    const claves = new Set([...a.keys(),...b.keys()]);
    const r={local:0,nube:0,distintos:0,iguales:0};
    for(const k of claves){
        if(!a.has(k)) r.nube++;
        else if(!b.has(k)) r.local++;
        else if(JSON.stringify(canonicoE04(a.get(k)))!==JSON.stringify(canonicoE04(b.get(k)))) r.distintos++;
        else r.iguales++;
    }
    return r;
}
function compararCopiasDatosE04(local,nube){
    function indexar(registros){
        const m=new Map(), rep=new Set();let sinId=0;
        for(const r of registros){
            if(!r || r.id===undefined || r.id===null || r.id===""){sinId++;continue;}
            const id=String(r.id);
            if(m.has(id)){rep.add(id);continue;}
            m.set(id,r);
        }
        return {m,rep,sinId};
    }
    const a=indexar(local.registros),b=indexar(nube.registros);
    const ambiguos=new Set([...a.rep,...b.rep]);
    for(const id of ambiguos){a.m.delete(id);b.m.delete(id);}
    const mapa=o=>new Map(Object.entries(o&&typeof o==="object"&&!Array.isArray(o)?o:{}));
    const detalles=[];
    for(const id of new Set([...a.m.keys(),...b.m.keys()])){
        const l=a.m.get(id),n=b.m.get(id);
        if(!l||!n||JSON.stringify(canonicoE04(l))!==JSON.stringify(canonicoE04(n))){
            detalles.push({local:l||null,nube:n||null});
        }
    }
    detalles.sort((x,y)=>String((y.local||y.nube).fecha||"").localeCompare(String((x.local||x.nube).fecha||"")));
    return {
        registros:compararMapaE04(a.m,b.m),detalles,
        noComparables:a.sinId+b.sinId+ambiguos.size,
        agenda:compararMapaE04(mapa(local.agendaSalidas),mapa(nube.agendaSalidas)),
        preferencias:compararMapaE04(mapa(local.preferencias),mapa(nube.preferencias)),
        ajustes:compararMapaE04(mapa(local.ajustesLocales),mapa(nube.ajustesLocales))
    };
}
let revisionComparadorE04=0;
let instantaneasE04=null;
function limpiarComparadorE04(){
    revisionComparadorE04++;
    instantaneasE04=null;
    const caja=document.getElementById("panelCompararE04");
    if(caja)caja.hidden=true;
    const btn=document.getElementById("compararCopiasE04");
    if(btn)btn.disabled=false;
    const acciones=document.getElementById("exportarComparacionE04");
    if(acciones)acciones.hidden=true;
}
function descargarInstantaneaE04(tipo){
    if(!instantaneasE04 || !["local","nube"].includes(tipo))return;
    const a=document.createElement("a");
    const url=URL.createObjectURL(new Blob([JSON.stringify(instantaneasE04[tipo],null,2)],{type:"application/json;charset=utf-8"}));
    a.href=url;
    a.download="MiServicio-"+(tipo==="local"?"dispositivo":"OneDrive")+"-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function abrirComparadorE04(){
    const btn=document.getElementById("compararCopiasE04"),panel=document.getElementById("panelCompararE04");
    const mensaje=document.getElementById("mensajeCompararE04"),tabla=document.getElementById("tablaCompararE04");
    const acciones=document.getElementById("exportarComparacionE04");
    const detalle=document.getElementById("detalleCompararE04"), lista=document.getElementById("listaCompararE04");
    if(!btn||!panel||!mensaje||!tabla||!acciones||!detalle||!lista)return;
    detalle.hidden=true;detalle.open=false;lista.replaceChildren();
    const intento=++revisionComparadorE04;
    panel.hidden=false;acciones.hidden=true;tabla.replaceChildren();instantaneasE04=null;
    if(sincronizandoOneDrive){mensaje.textContent="Espera a que termine la sincronización y vuelve a comparar.";return;}
    if(!navigator.onLine || !almacenamiento.leer(STORAGE_KEYS.onedriveConectado,false)){
        mensaje.textContent="Conéctate a internet y a OneDrive para comparar.";return;
    }
    btn.disabled=true;mensaje.textContent="Leyendo OneDrive, sin modificar ninguna copia…";
    try{
        const token=await obtenerTokenOneDrive();
        if(!token)throw new Error("Vuelve a iniciar sesión y pulsa comparar.");
        const remoto=await descargarDatosOneDrive(token);
        if(intento!==revisionComparadorE04)return;
        if(!remoto)throw new Error("Todavía no hay una copia en OneDrive.");
        if(!validarCopiaSeguridad(remoto.copia))throw new Error("La copia de OneDrive no tiene un formato válido.");
        if(sincronizandoOneDrive)throw new Error("Hay una sincronización en curso. Vuelve a comparar cuando termine.");
        // Congelar ambas copias. Las descargas corresponden exactamente a lo mostrado.
        const local=JSON.parse(JSON.stringify(crearDatosCopiaSeguridad()));
        const nube=JSON.parse(JSON.stringify(remoto.copia));
        const res=compararCopiasDatosE04(local,nube);
        instantaneasE04={local,nube};
        mensaje.textContent="Dispositivo: "+local.registros.length+" registros · OneDrive: "+nube.registros.length+" registros. Comparado a las "+new Date().toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})+".";
        const filas=[["Registros",res.registros],["Planificación",res.agenda],["Preferencias",res.preferencias],["Otros ajustes",res.ajustes]];
        for(const [titulo,r] of filas){
            const tr=document.createElement("tr");
            for(const [i,v] of [titulo,r.local,r.nube,r.distintos].entries()){
                const celda=document.createElement(i===0?"th":"td");
                if(i===0)celda.scope="row";
                celda.textContent=String(v);tr.appendChild(celda);
            }
            tabla.appendChild(tr);
        }
        if(res.noComparables)mensaje.textContent+=" Hay "+res.noComparables+" identificadores ambiguos o registros sin ID; no se han clasificado.";
        function descripcion(r){
            if(!r)return "No figura";
            const min=Number(r.minutosTotales)||((Number(r.horas)||0)*60+(Number(r.minutos)||0));
            const tipo=({ministerio:"Ministerio",ldc:"LDC",asambleas:"Asambleas",otras:"Otras"})[r.tipo]||String(r.tipo||"Actividad");
            return [r.fecha||"Sin fecha",tipo,formatearTiempo(min)].join(" · ");
        }
        for(const d of res.detalles.slice(0,30)){
            const li=document.createElement("li");
            li.textContent=(d.local&&d.nube?"Distinto — Aquí: "+descripcion(d.local)+" / Nube: "+descripcion(d.nube):d.local?"Solo aquí — "+descripcion(d.local):"Solo nube — "+descripcion(d.nube));
            lista.appendChild(li);
        }
        if(res.detalles.length>30){
            const li=document.createElement("li");li.textContent="Y "+(res.detalles.length-30)+" diferencias más. Puedes descargarlas todas en ambas copias.";lista.appendChild(li);
        }
        detalle.hidden=!res.detalles.length;
        acciones.hidden=false;
    }catch(error){
        if(intento===revisionComparadorE04)mensaje.textContent=error?.message||"No se pudo leer OneDrive. No se ha modificado ninguna copia.";
    }finally{
        if(intento===revisionComparadorE04)btn.disabled=false;
    }
}

function obtenerFechaModificacionLocalOneDrive() {
    const guardada = almacenamiento.leer(STORAGE_KEYS.ultimaModificacionLocal, null);
    if (guardada) return Date.parse(guardada) || 0;

    let maximo = 0;
    for (const registro of estado.registros || []) {
        const candidata = registro.modificadoEn || registro.creadoEn || registro.fecha;
        const ms = Date.parse(candidata) || 0;
        if (ms > maximo) maximo = ms;
    }
    return maximo;
}

async function descargarDatosOneDrive(token) {
    const url = `https://graph.microsoft.com/v1.0/me/drive/special/approot:/${encodeURIComponent(ONEDRIVE_CONFIG.archivo)}:/content`;
    const respuesta = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store"
    });

    if (respuesta.status === 404) return null;
    if (!respuesta.ok) throw new Error(`Graph download ${respuesta.status}`);

    const datos = await respuesta.json();
    if (!datos || datos.formato !== "mi-servicio-onedrive" || !datos.copia) {
        throw new Error("Formato de OneDrive no reconocido");
    }

    // V192: se usa como candado optimista al subir.
    // Si otro dispositivo modifica el archivo después de esta lectura,
    // la subida condicional falla en vez de sobrescribirlo.
    datos._etagV192 =
        respuesta.headers.get("ETag") ||
        respuesta.headers.get("etag") ||
        null;

    return datos;
}

async function verificarBaseSubidaE25(token,base,leer=descargarDatosOneDrive){
 if(base?._etagV192)return base;
 const reciente=await leer(token);
 if(Boolean(base)!==Boolean(reciente)||(base&&(base.updatedAt!==reciente.updatedAt||Number(base.revision||0)!==Number(reciente.revision||0)||contenidoCopiaE04(base.copia)!==contenidoCopiaE04(reciente.copia))))throw new Error("OneDrive cambió durante la comprobación. No se ha sobrescrito ninguna copia.");
 return reciente;
}
async function subirDatosOneDrive(token, remotoBase = null) {
    remotoBase=await verificarBaseSubidaE25(token,remotoBase);
    const ahora = new Date().toISOString();
    const paquete = {
        formato: "mi-servicio-onedrive",
        version: 4,
        revision: obtenerRevisionLocalV133(),
        updatedAt: ahora,
        copia: crearDatosCopiaSeguridad()
    };
    const contenidoEnviado = contenidoCopiaE04(paquete.copia);
    const headers={
        Authorization:`Bearer ${token}`,
        "Content-Type":"application/json"
    };

    // Candado de concurrencia: solo se sustituye exactamente la versión
    // remota que acabamos de comparar.
    if(remotoBase?._etagV192){
        headers["If-Match"]=remotoBase._etagV192;
    }

    const respuesta = await fetch(
        `https://graph.microsoft.com/v1.0/me/drive/special/approot:/${encodeURIComponent(ONEDRIVE_CONFIG.archivo)}:/content`,
        {
            method:"PUT",
            headers,
            body:JSON.stringify(paquete)
        }
    );

    if (respuesta.status===409 || respuesta.status===412){
        throw new Error(
            "OneDrive cambió mientras se estaba sincronizando. " +
            "No se ha sobrescrito la copia más reciente (412)."
        );
    }

    if (!respuesta.ok){
        throw new Error(`No se pudo subir la copia a OneDrive (${respuesta.status})`);
    }
    // Reconocemos la base enviada, pero nunca damos por guardada una edición
    // posterior al inicio de la petición. Incluye ajustes y planificación.
    const sigueIgual = obtenerRevisionLocalV133() === paquete.revision &&
        contenidoCopiaE04(crearDatosCopiaSeguridad()) === contenidoEnviado;
    registrarSincronizacionOneDrive(ahora);
    if(!sigueIgual){
        almacenamiento.guardar("miServicio.onedriveCambioLocalPendiente",true);
        return false;
    }
    almacenamiento.guardar(STORAGE_KEYS.ultimaModificacionLocal, ahora);
    almacenamiento.guardar("miServicio.onedriveCambioLocalPendiente", false);
    return true;
}

function aplicarDatosDesdeOneDrive(remoto) {
    const copia = remoto.copia;
    if (!validarCopiaSeguridad(copia)) throw new Error("La copia de OneDrive no es válida");
    const registros = normalizarRegistrosImportados(copia.registros);
    const preferencias = normalizarPreferenciasImportadas(copia.preferencias);
    const agendaSalidas = copia.agendaSalidas && typeof copia.agendaSalidas === "object" &&
        !Array.isArray(copia.agendaSalidas) ? copia.agendaSalidas : {};
    const anteriores={registros:estado.registros,preferencias:estado.preferencias,agendaSalidas:estado.agendaSalidas};
    aplicandoDatosOneDrive = true;
    try {
        const seguridad=window.MiServicioE15Seguridad;
        if(!seguridad || !window.MiServicioE15GuardarPrevia || !window.MiServicioE15GuardarPrevia()){
            throw new Error("Por seguridad, no se pudo proteger la copia local antes de descargar OneDrive.");
        }
        const resultado=seguridad.restaurar(localStorage,{
            registros:JSON.stringify(registros),
            preferencias:JSON.stringify(preferencias),
            agenda:JSON.stringify(agendaSalidas)
        });
        if(!resultado.ok) throw new Error("Por seguridad, "+seguridad.mensaje(resultado));
        // Solo publicar en memoria cuando las tres escrituras se hayan verificado.
        estado.registros=registros; estado.preferencias=preferencias; estado.agendaSalidas=agendaSalidas;
        window.dispatchEvent(new Event("miServicio:datosGuardadosE15"));
        // V263 · Calendario (siempre) y apariencia (solo si este dispositivo aún no tiene una propia).
        // Dispositivo nuevo = sin registros. La app escribe valores por defecto al arrancar, así que
        // no sirve mirar si ya hay claves de apariencia.
        const dispositivoNuevoV263 = !Array.isArray(anteriores.registros) || anteriores.registros.length === 0;
        const resultadoAjustesOD = aplicarAjustesLocalesV263(copia.ajustesLocales, { conservarApariencia: !dispositivoNuevoV263 });
        if (resultadoAjustesOD.ok && resultadoAjustesOD.cambiados > 0) recargarTrasAjustesV263();
        establecerRevisionLocalV133(Number(remoto.revision)||0);
        almacenamiento.guardar("miServicio.onedriveCambioLocalPendiente", false);
        almacenamiento.guardar(STORAGE_KEYS.ultimaModificacionLocal, remoto.updatedAt||new Date().toISOString());
        registrarSincronizacionOneDrive(remoto.updatedAt||new Date().toISOString());
    } finally { aplicandoDatosOneDrive=false; }
    cargarFormularioAjustes(); actualizarTodaLaInterfaz(); actualizarRecordatorioCopiaSeguridad();
}

/* V109: registrarSincronizacionOneDrive → registrar.js */


function formatearFechaHoraOneDrive(fechaISO) {
    const fecha = new Date(fechaISO);
    if (Number.isNaN(fecha.getTime())) return "ahora";
    return new Intl.DateTimeFormat("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(fecha);
}




// =========================================================
// CÓMPUTO PARA LA META ANUAL
// =========================================================
// Regla mensual:
// - Si en el mes solo hay Ministerio, cuenta todo el Ministerio.
// - Si hay LDC, Asambleas u Otras, cuenta la suma total del mes
//   con un máximo de 55 h para la meta anual.
// - La actividad real nunca se pierde: se conserva por separado.

const LIMITE_MENSUAL_META_MINUTOS = 55 * 60;

function calcularComputoMesMeta(registrosMes) {
    const registros = Array.isArray(registrosMes) ? registrosMes : [];

    const ministerio = sumarMinutos(
        registros.filter(registro => registro.tipo === "ministerio")
    );

    const actividadAdicional = sumarMinutos(
        registros.filter(registro => registro.tipo !== "ministerio")
    );

    const actividadTotal = ministerio + actividadAdicional;

    const computable = actividadAdicional > 0
        ? Math.min(actividadTotal, LIMITE_MENSUAL_META_MINUTOS)
        : ministerio;

    return {
        ministerio,
        actividadAdicional,
        actividadTotal,
        computable,
        excedente: Math.max(actividadTotal-computable,0)
    };
}

function calcularComputoAnualMeta(registrosAnio, inicioAnio) {
    const registros = Array.isArray(registrosAnio) ? registrosAnio : [];
    let actividadTotal = 0;
    let computable = 0;

    for (let desplazamiento = 0; desplazamiento < 12; desplazamiento += 1) {
        const inicioMes = new Date(
            inicioAnio.getFullYear(),
            inicioAnio.getMonth() + desplazamiento,
            1, 0, 0, 0, 0
        );

        const finMes = new Date(
            inicioAnio.getFullYear(),
            inicioAnio.getMonth() + desplazamiento + 1,
            0, 23, 59, 59, 999
        );

        const registrosMes = registros.filter(registro => {
            const fecha = fechaDesdeISO(registro.fecha);
            return fecha >= inicioMes && fecha <= finMes;
        });

        const resumenMes = calcularComputoMesMeta(registrosMes);
        actividadTotal += resumenMes.actividadTotal;
        computable += resumenMes.computable;
    }

    return { actividadTotal, computable };
}


// =========================================================
// META DEL AÑO DE SERVICIO
// =========================================================

function actualizarMeta() {
    const contenedor = document.getElementById("vista-meta");
    if (!contenedor) return;

    const esPrecursorRegular =
        estado.preferencias?.tipoPublicador === "precursorRegular";

    contenedor.toggleAttribute("data-e35-sin-meta-anual",!esPrecursorRegular);
    const principal = contenedor.querySelector(".meta-principal");
    const bloques = contenedor.querySelectorAll(".meta-dos-columnas, .meta-ritmo, .meta-restante");
    const sinObjetivo = document.getElementById("metaSinObjetivo");

    if (!esPrecursorRegular) {
        principal?.classList.add("oculto");
        bloques.forEach(elemento => elemento.classList.add("oculto"));
        sinObjetivo?.classList.remove("oculto");
        return;
    }

    principal?.classList.remove("oculto");
    bloques.forEach(elemento => elemento.classList.remove("oculto"));
    sinObjetivo?.classList.add("oculto");

    const ahora = new Date();
    const rango = rangoAnio(ahora);
    const registrosAnio = obtenerRegistrosEntreFechas(rango.inicio, rango.fin);
    const resumenComputo = calcularComputoAnualMeta(registrosAnio, rango.inicio);
    const totalActividad = resumenComputo.actividadTotal;
    const totalComputable = resumenComputo.computable;
    const totalExcedente = Math.max(totalActividad - totalComputable, 0);

    // Resumen específico del mes actual para que quede claro qué
    // parte entra en la meta y qué parte queda como excedente.
    const inicioMesActual = new Date(ahora.getFullYear(), ahora.getMonth(), 1, 0, 0, 0, 0);
    const finMesActual = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59, 999);
    const registrosMesActual = obtenerRegistrosEntreFechas(inicioMesActual, finMesActual);
    const computoMesActual = calcularComputoMesMeta(registrosMesActual);
    const excedenteMesActual = Math.max(
        computoMesActual.actividadTotal - computoMesActual.computable,
        0
    );
    const objetivo = 600 * 60;
    const pendiente = Math.max(objetivo - totalComputable, 0);
    const progreso = objetivo > 0 ? totalComputable / objetivo : 0;
    const progresoLimitado = Math.min(Math.max(progreso, 0), 1);
    const porcentaje = Math.round(progreso * 100);

    const duracionAnio = rango.fin.getTime() - rango.inicio.getTime();
    const transcurrido = Math.min(
        Math.max(ahora.getTime() - rango.inicio.getTime(), 0),
        duracionAnio
    );
    const progresoTiempo = duracionAnio > 0 ? transcurrido / duracionAnio : 0;
    const esperado = Math.round(objetivo * progresoTiempo);
    const diferencia = totalComputable - esperado;

    const finExclusivo = new Date(
        rango.fin.getFullYear(),
        rango.fin.getMonth(),
        rango.fin.getDate() + 1
    );
    const diasRestantes = Math.max(
        Math.ceil((finExclusivo.getTime() - ahora.getTime()) / 86400000),
        0
    );
    const mesesEquivalentes = Math.max(diasRestantes / 30.4375, 1 / 30.4375);
    const ritmoMensual = pendiente > 0
        ? Math.round(pendiente / mesesEquivalentes)
        : 0;

    // V140 · previsión usando exclusivamente horas COMPUTABLES.
    // Respeta por tanto la regla de 55 h cuando hay actividad adicional.
    const diasTranscurridosMeta = Math.max(
        (ahora.getTime() - rango.inicio.getTime()) / 86400000,
        1
    );
    const ritmoDiarioReal = totalComputable / diasTranscurridosMeta;
    let previsionTexto = "Aún no hay datos suficientes";
    let previsionDetalle = "Registra actividad para calcular una previsión.";
    let previsionEstado = "neutral";

    if (pendiente === 0) {
        previsionTexto = "Meta alcanzada ✓";
        previsionDetalle = "Ya has llegado a las 600 h computables.";
        previsionEstado = "positivo";
    } else if (ritmoDiarioReal > 0) {
        const diasNecesarios = Math.ceil(pendiente / ritmoDiarioReal);
        const fechaPrevista = new Date(ahora);
        fechaPrevista.setDate(fechaPrevista.getDate() + diasNecesarios);
        const dentroDelAnio = fechaPrevista <= finExclusivo;
        previsionTexto = fechaPrevista.toLocaleDateString("es-ES", {
            day:"numeric", month:"long", year:"numeric"
        });
        previsionDetalle = dentroDelAnio
            ? `Manteniendo tu ritmo computable actual, alcanzarías las 600 h aproximadamente en esa fecha.`
            : `A tu ritmo computable actual, la previsión queda después del final del año de servicio.`;
        previsionEstado = dentroDelAnio ? "positivo" : "atencion";
    }

    ponerTexto("metaPrevisionFecha", previsionTexto);
    ponerTexto("metaPrevisionDetalle", previsionDetalle);
    const previsionCard = document.getElementById("metaPrevisionV140");
    previsionCard?.classList.toggle("meta-prevision-positiva", previsionEstado === "positivo");
    previsionCard?.classList.toggle("meta-prevision-atencion", previsionEstado === "atencion");

    const anioServicio = rango.fin.getFullYear();
    ponerTexto("metaAnioServicio", document.documentElement.hasAttribute("data-evo-clara")?`Meta anual ${anioServicio}`:`Año de servicio ${anioServicio}`);
    ponerTexto(
        "metaPeriodo",
        `sep ${rango.inicio.getFullYear()} – ago ${anioServicio}`
    );
    ponerTexto("metaPorcentaje", `${porcentaje}%`);
    ponerTexto("metaTotal", formatearTiempo(totalComputable));
    ponerTexto("metaObjetivoTexto", `de ${formatearTiempo(objetivo)}`);
    ponerTexto("metaActividadTotal", formatearTiempo(totalActividad));
    document.getElementById("metaActividadTotal")?.parentElement?.toggleAttribute("data-e11-distinto",totalActividad!==totalComputable);
    ponerTexto("metaComputableClaro", formatearTiempo(totalComputable));
    ponerTexto("metaExcedente", formatearTiempo(totalExcedente));

    ponerTexto(
        "metaMesActividad",
        `${formatearTiempo(computoMesActual.actividadTotal)} de actividad`
    );
    ponerTexto("metaMesComputable", formatearTiempo(computoMesActual.computable));
    ponerTexto("metaMesExcedente", formatearTiempo(excedenteMesActual));

    const tieneAdicionalMes = computoMesActual.actividadAdicional > 0;
    const metaMesEstado = document.getElementById("metaMesEstado");
    if (metaMesEstado) {
        metaMesEstado.textContent = tieneAdicionalMes ? "Límite 55 h" : "Computa todo";
        metaMesEstado.classList.toggle("con-limite", tieneAdicionalMes);
    }

    ponerTexto(
        "metaMesExplicacion",
        tieneAdicionalMes
            ? (excedenteMesActual > 0
                ? `${formatearTiempo(computoMesActual.computable)} suman a las 600 h y ${formatearTiempo(excedenteMesActual)} quedan como actividad adicional sin computar.`
                : `Este mes hay actividad adicional. Hasta 55 h del total pueden computar para la meta anual.`)
            : `Este mes solo hay Ministerio: todas las horas registradas computan para las 600 h.`
    );

    ponerTexto("metaLlevas", formatearTiempo(totalComputable));
    ponerTexto("metaQueda", formatearTiempo(pendiente));
    ponerTexto("metaEsperado", formatearTiempo(esperado));

    const anillo = document.getElementById("metaAnillo");
    if (anillo) {
        anillo.style.setProperty(
            "--meta-progreso",
            `${progresoLimitado * 360}deg`
        );
    }

    const barra = document.getElementById("metaBarraRelleno");
    if (barra) barra.style.width = `${progresoLimitado * 100}%`;

    const vaPorDelante = diferencia >= 0;
    ponerTexto(
        "metaDiferenciaTitulo",
        vaPorDelante ? "Vas por delante" : "Vas por detrás"
    );
    ponerTexto("metaDiferencia", formatearTiempo(Math.abs(diferencia)));

    const diferenciaElemento = document.getElementById("metaDiferencia");
    diferenciaElemento?.classList.toggle("meta-positivo", vaPorDelante);
    diferenciaElemento?.classList.toggle("meta-atencion", !vaPorDelante);

    let mensaje;
    if (pendiente === 0) {
        mensaje = "Ya has alcanzado la meta del año de servicio.";
    } else if (diferencia > 0) {
        mensaje = `Llevas ${formatearTiempo(diferencia)} más de lo necesario para el ritmo de hoy.`;
    } else if (diferencia < 0) {
        mensaje = `Con ${formatearTiempo(Math.abs(diferencia))} recuperarías el ritmo esperado para hoy.`;
    } else {
        mensaje = "Estás exactamente en el ritmo previsto para alcanzar la meta.";
    }
    ponerTexto("metaMensaje", mensaje);

    ponerTexto(
        "metaTiempoRestante",
        textoTiempoRestanteMeta(ahora, finExclusivo)
    );
    ponerTexto(
        "metaRitmoNecesario",
        pendiente === 0 ? "Meta ✓" : `${formatearTiempo(ritmoMensual)}/mes`
    );
}

function textoTiempoRestanteMeta(desde, hasta) {
    if (hasta <= desde) return "0 días";

    let meses =
        (hasta.getFullYear() - desde.getFullYear()) * 12 +
        (hasta.getMonth() - desde.getMonth());

    let ancla = new Date(
        desde.getFullYear(),
        desde.getMonth() + meses,
        desde.getDate()
    );

    if (ancla > hasta) {
        meses -= 1;
        ancla = new Date(
            desde.getFullYear(),
            desde.getMonth() + meses,
            desde.getDate()
        );
    }

    const dias = Math.max(
        Math.round((hasta.getTime() - ancla.getTime()) / 86400000),
        0
    );

    if (meses > 0 && dias > 0) return `${meses} meses y ${dias} días`;
    if (meses > 0) return meses === 1 ? "1 mes" : `${meses} meses`;
    return dias === 1 ? "1 día" : `${dias} días`;
}

function configurarInteraccionAnillosProgreso() {
    const grafico=document.getElementById("graficoInicio");
    const info=document.getElementById("infoAnilloActivo");
    if(!grafico||!info)return;
    const circulos=Array.from(grafico.querySelectorAll("svg circle"));
    circulos.forEach(circulo=>{
        const dash=circulo.getAttribute("stroke-dasharray")||circulo.style.strokeDasharray||"";
        if(dash&&dash!=="none")circulo.classList.add("anillo-con-progreso");
        circulo.onclick=event=>{
            event.stopPropagation();
            circulos.forEach(c=>c.classList.remove("anillo-activo"));
            circulo.classList.add("anillo-activo");
            grafico.classList.add("anillo-enfocado");
            const titulo=circulo.querySelector("title")?.textContent||circulo.getAttribute("aria-label")||"Progreso de actividad";
            info.textContent=titulo;
            info.classList.add("visible");
            clearTimeout(grafico._temporizadorAnillo);
            grafico._temporizadorAnillo=setTimeout(()=>{
                grafico.classList.remove("anillo-enfocado");
                circulos.forEach(c=>c.classList.remove("anillo-activo"));
                info.classList.remove("visible");
            },2600);
        };
    });
}
document.addEventListener("DOMContentLoaded",()=>{
    const grafico=document.getElementById("graficoInicio");
    if(!grafico)return;
    configurarInteraccionAnillosProgreso();
    new MutationObserver(()=>configurarInteraccionAnillosProgreso()).observe(grafico,{childList:true,subtree:true});
});

const CLAVE_LOCALIDAD_TIEMPO="miServicio.localidadTiempo";
function descripcionTiempo(c){if(c===0)return["☀️","Despejado"];if([1,2].includes(c))return["🌤️","Poco nuboso"];if(c===3)return["☁️","Nublado"];if([45,48].includes(c))return["🌫️","Niebla"];if([51,53,55,61,63,65,80,81,82].includes(c))return["🌧️","Lluvia"];if([71,73,75,85,86].includes(c))return["🌨️","Nieve"];if([95,96,99].includes(c))return["⛈️","Tormenta"];return["🌤️","Variable"]}
function consejoRopa(t,l,v){if(l>=55)return t<=12?"🧥☂️ Abrígate y lleva paraguas.":"☂️ Lleva paraguas o impermeable.";if(t<=7)return"🧥 Abrigo y ropa cálida.";if(t<=14)return"🧥 Chaqueta ligera.";if(t>=27)return"👕 Ropa fresca y agua.";if(v>=30)return"💨 Chaqueta ligera para el viento.";return"👕 Ropa cómoda; temperatura agradable."}
async function actualizarTiempoInicio(){
 const lugar=document.getElementById("tiempoLugar"),tempE=document.getElementById("tiempoTemperatura"),desc=document.getElementById("tiempoDescripcion"),ico=document.getElementById("tiempoIcono"),llu=document.getElementById("tiempoLluvia"),vie=document.getElementById("tiempoViento"),con=document.getElementById("tiempoConsejo");if(!lugar)return;
 const ciudad=localStorage.getItem(CLAVE_LOCALIDAD_TIEMPO)||"Arteixo";lugar.textContent=ciudad;desc.textContent="Consultando…";
 try{const g=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`).then(r=>r.json()),s=g.results?.[0];if(!s)throw 0;
 const d=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${s.latitude}&longitude=${s.longitude}&current=temperature_2m,weather_code,is_day,wind_speed_10m&hourly=precipitation_probability&forecast_days=1&timezone=auto`).then(r=>r.json());
 const t=Math.round(d.current?.temperature_2m??0),v=Math.round(d.current?.wind_speed_10m??0),hour=new Date().getHours(),l=Math.round(d.hourly?.precipitation_probability?.[hour]??0),x=descripcionTiempo(d.current?.weather_code);aplicarAmbienteClima(d.current?.weather_code,d.current?.is_day);
 lugar.textContent=s.name;ico.textContent=x[0];tempE.textContent=`${t}°`;desc.textContent=x[1];llu.textContent=`💧 ${l}%`;vie.textContent=`💨 ${v} km/h`;con.textContent=consejoRopa(t,l,v)
 }catch(e){aplicarAmbienteClima(null);desc.textContent="No disponible";con.textContent="Comprueba la conexión."}
}
document.addEventListener("DOMContentLoaded",()=>{document.getElementById("actualizarTiempoInicio")?.addEventListener("click",actualizarTiempoInicio)});/* V262 · La primera consulta del tiempo la hace tareasRedDiferidasV168 (una sola vez). */

function actualizarPlanInteligenteMes(){
 const hoy=new Date(),fin=new Date(hoy.getFullYear(),hoy.getMonth()+1,0);
 const objetivo=Math.max(0,Number(estado.preferencias?.objetivoMensualMinutos)||0);
 if(!objetivo){
   const a=document.getElementById("planHorasRestantes"),b=document.getElementById("planRitmoSugerido"),m=document.getElementById("planMensajeMes");
   if(a)a.textContent="—";if(b)b.textContent="—";if(m)m.textContent="Sin meta mensual";
   return;
 }
 const regs=(estado.registros||[]).filter(r=>{const d=new Date(r.fecha+"T12:00:00");return d.getFullYear()===hoy.getFullYear()&&d.getMonth()===hoy.getMonth()});
 const hecho=calcularComputoMesMeta(regs).computable,resta=Math.max(objetivo-hecho,0),dias=Math.max(fin.getDate()-hoy.getDate()+1,1);
 let salidas=0;Object.keys(estado.agendaSalidas||{}).forEach(f=>{const d=new Date(f+"T12:00:00");if(d>=new Date(hoy.getFullYear(),hoy.getMonth(),hoy.getDate())&&d<=fin)salidas++});
 const planMin=minutosPlanificadosMesActual();
 const base=Math.max(salidas,Math.ceil(dias/3),1),ritmo=Math.ceil(Math.max(resta-planMin,0)/base/15)*15;
 const fmt=n=>{const a=Math.floor(n/60),b=n%60;return b?`${a} h ${b} min`:`${a} h`};
 const a=document.getElementById("planHorasRestantes"),b=document.getElementById("planRitmoSugerido"),m=document.getElementById("planMensajeMes");
 if(a)a.textContent=fmt(resta);if(b)b.textContent=resta?`${fmt(ritmo)} / salida`:"Meta conseguida";
 if(m)m.textContent=resta===0?"🎉 Has alcanzado tu objetivo mensual.":planMin>0?`Tienes ${fmt(planMin)} previstas este mes. Si las completas, quedarían ${fmt(Math.max(resta-planMin,0))} para alcanzar la meta.`:salidas?`Tienes ${salidas} salida${salidas===1?"":"s"} planificada${salidas===1?"":"s"}. Añade el tiempo previsto para calcular mejor tu avance.`:`Te quedan ${dias} días. Si planificas unas ${base} salidas, con aproximadamente ${fmt(ritmo)} cada una mantendrías un ritmo cómodo.`;
}
document.addEventListener("DOMContentLoaded",()=>setTimeout(actualizarPlanInteligenteMes,120));
/* V262 · Antes se recalculaba tras CADA clic. Ahora solo en Estadísticas y agrupado. */
var temporizadorPlanV262=0;
document.addEventListener("click",()=>{if(estado.vistaActual!=="estadisticas")return;clearTimeout(temporizadorPlanV262);temporizadorPlanV262=setTimeout(actualizarPlanInteligenteMes,150);});

function aplicarAmbienteClima(codigo,esDia){
    datosClimaVisualV260={codigo,esDia};
    const t=document.getElementById("vista-inicio");if(!t)return;
    const ambiente=tipoFondoClimaV260(codigo,esDia);
    pintarFondoClimaV260(t,ambiente,esDia);
}


function pintarGaleriaPersonajesE36(){
    const galeria=document.getElementById("galeriaPersonajes"),select=document.getElementById("personajeProgreso");
    if(!galeria||!select)return;
    galeria.querySelectorAll("[data-personaje]").forEach(b=>{
        const activo=b.dataset.personaje===select.value;
        if(b.classList.contains("seleccionado")!==activo)b.classList.toggle("seleccionado",activo);
        if(b.getAttribute("aria-pressed")!==String(activo))b.setAttribute("aria-pressed",String(activo));
    });
    actualizarResumenPersonaje();
}
function configurarGaleriaPersonajes(){
    configurarDesplegablePersonaje();
}
document.addEventListener("DOMContentLoaded",()=>setTimeout(configurarGaleriaPersonajes,100));

const PERSONAJES_UI={
  hombre:{nombre:"Hombre",icono:"🚶‍♂️"},
  mujer:{nombre:"Mujer",icono:"🚶‍♀️"},
  koala:{nombre:"Koala",icono:"🐨"},
  mariposa:{nombre:"Mariposa",icono:"🦋"},
  pantera:{nombre:"Pantera rosa",icono:"🐈"},
  tortuga:{nombre:"Tortuga",icono:"🐢"},
  liebre:{nombre:"Liebre",icono:"🐇"},
  corazon:{nombre:"Corazón",icono:"❤️"},
  pajarito:{nombre:"Pajarito",icono:"🐥"},
  gatito:{nombre:"Gatito",icono:"🐱"}
};
function actualizarResumenPersonaje(){
  const select=document.getElementById("personajeProgreso");
  const nombre=document.getElementById("personajeSeleccionadoResumen");
  const icono=document.getElementById("personajeSeleccionadoIcono");
  if(!select||!nombre||!icono)return;
  const p=PERSONAJES_UI[select.value]||PERSONAJES_UI.hombre;
  if(nombre.textContent!==p.nombre)nombre.textContent=p.nombre;
  const img=document.querySelector(`#galeriaPersonajes [data-personaje="${select.value}"] img`);
  const firma=img?img.src:p.icono;
  if(icono.dataset.e36Firma!==firma){
    if(img){const copia=document.createElement("img");copia.src=img.src;copia.alt="";icono.replaceChildren(copia);}
    else icono.textContent=p.icono;
    icono.dataset.e36Firma=firma;
  }
  if(!icono.classList.contains("es-personaje-imagen"))icono.classList.add("es-personaje-imagen");
}
function configurarDesplegablePersonaje(){
  const boton=document.getElementById("abrirSelectorPersonaje");
  const panel=document.getElementById("selectorPersonajeDesplegable");
  const select=document.getElementById("personajeProgreso");
  const galeria=document.getElementById("galeriaPersonajes");
  if(!boton||!panel||!select||!galeria||boton.dataset.e36Listo)return;
  boton.dataset.e36Listo="1";
  const abrir=valor=>{
    if(panel.hidden===valor)panel.hidden=!valor;
    const aria=String(valor);if(boton.getAttribute("aria-expanded")!==aria)boton.setAttribute("aria-expanded",aria);
  };
  boton.addEventListener("click",()=>abrir(panel.hidden));
  galeria.addEventListener("click",e=>{
    const item=e.target.closest("button[data-personaje]");
    if(!item||!Array.from(select.options).some(op=>op.value===item.dataset.personaje))return;
    if(select.value!==item.dataset.personaje){select.value=item.dataset.personaje;select.dispatchEvent(new Event("change",{bubbles:true}));}
    pintarGaleriaPersonajesE36();abrir(false);
  });
  select.addEventListener("change",pintarGaleriaPersonajesE36);
  pintarGaleriaPersonajesE36();
}
document.addEventListener("DOMContentLoaded",()=>setTimeout(configurarDesplegablePersonaje,130));


/* V104 · Registro del renderizador estable en el módulo Historial.
   No modifica el renderizado actual; únicamente crea el punto de desacoplamiento. */
function conectarRenderizadorHistorialModular(){
    if (window.MiServicioHistorial &&
        typeof window.MiServicioHistorial.registrarRenderizador === "function" &&
        typeof renderizarHistorial === "function") {
        window.MiServicioHistorial.registrarRenderizador(renderizarHistorial);
    }
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", conectarRenderizadorHistorialModular, { once:true });
} else {
    conectarRenderizadorHistorialModular();
}


// V120 · Aplicar la separación después de cada render del gráfico.
document.addEventListener("DOMContentLoaded", () => {
    const grafico = document.querySelector("#vista-inicio .orbita-grafico");
    if (!grafico) return;

    let pendiente = false;
    const aplicar = () => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => {
            pendiente = false;
            resolverColisionesOrbitasV120();
        });
    };

    new MutationObserver(aplicar).observe(grafico, {
        childList: true,
        subtree: true
    });

    aplicar();
});


// =========================================================
// V121 · AJUSTE RESPONSIVE FINAL DE INICIO
// Recalcula las órbitas al rotar/cambiar tamaño y al volver
// a Inicio, sin cambiar datos ni preferencias.
// =========================================================
(function configurarInicioResponsiveV121(){
    let temporizador = 0;

    function reajustar(){
        clearTimeout(temporizador);
        temporizador = setTimeout(() => {
            if (typeof resolverColisionesOrbitasV120 === "function") {
                resolverColisionesOrbitasV120();
            }
        }, 90);
    }

    window.addEventListener("resize", reajustar, {passive:true});
    window.addEventListener("orientationchange", reajustar, {passive:true});

    if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", reajustar, {passive:true});
    }

    document.addEventListener("click", evento => {
        const boton = evento.target.closest?.("[data-vista='inicio'], [data-view='inicio'], [data-target='inicio']");
        if (boton) {
            setTimeout(() => {
                reajustar();
                if (typeof refrescarFraseAlVolverAInicio === "function") {
                    refrescarFraseAlVolverAInicio();
                }
            }, 60);
        }
    });
})();


function mostrarVersionPublicadaV156() {
    const destino =
        document.getElementById("estadoOneDrive") ||
        document.getElementById("mensajeOneDrive") ||
        document.querySelector("[data-onedrive]");

    if (!destino || document.getElementById("versionPublicadaV156")) return;

    const etiqueta = document.createElement("div");
    etiqueta.id = "versionPublicadaV156";
    etiqueta.textContent = "Versión instalada: V277 Evolution 09";
    etiqueta.style.cssText =
        "font-size:11px;opacity:.55;text-align:center;margin-top:8px;";
    destino.insertAdjacentElement("afterend", etiqueta);
}

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => { mostrarVersionPublicadaV156(); configurarEstadoSyncV134(); }, 500);
});



function organizarCopiasV135() {
    const textos = [...document.querySelectorAll("h1,h2,h3,h4,p,div,span")];
    const titulo = textos.find(el =>
        (el.textContent || "").trim().toLowerCase() === "datos y copias de seguridad"
    );
    if (!titulo) return;

    const card =
        titulo.closest(".card, .ajustes-card, section") ||
        titulo.parentElement?.parentElement ||
        titulo.parentElement;
    if (!card || card.dataset.v135Organizado === "1") return;
    card.dataset.v135Organizado = "1";
    card.classList.add("v135-backup-card");

    const botones = [...card.querySelectorAll("button,a")];

    // Con OneDrive activo, "Exportar para iPhone" duplica la finalidad
    // de la copia/exportación general y se oculta visualmente.
    const exportarIphone = botones.find(b =>
        /exportar para iphone/i.test((b.textContent || "").trim())
    );
    if (exportarIphone) exportarIphone.classList.add("v135-hide-redundant");

    // Etiqueta "Otras opciones" antes de acceso a inicio.
    const acceso = botones.find(b =>
        /preparar acceso a pantalla de inicio/i.test((b.textContent || "").trim())
    );
    if (acceso && !card.querySelector(".v135-section-label")) {
        const label=document.createElement("div");
        label.className="v135-section-label";
        label.textContent="Otras opciones";
        acceso.insertAdjacentElement("beforebegin",label);
    }

    // Los botones secundarios quedan uniformes.
    const secundarios = botones.filter(b =>
        /preparar acceso a pantalla de inicio|importar copia de seguridad/i
        .test((b.textContent || "").trim())
    );
    secundarios.forEach(b => b.style.width="100%");

    // Estado visual compacto usando la información real existente.
    const estado=document.getElementById("estadoSyncV134");
    if (estado) {
        estado.style.padding="10px 12px";
        estado.style.borderRadius="14px";
        estado.style.background="rgba(52,199,89,.08)";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(organizarCopiasV135, 650);
});


function montarHistorialCopiasV136(){
 if(document.getElementById("historialCopiasV136"))return;
 const t=[...document.querySelectorAll("h1,h2,h3,h4,p,div,span")].find(e=>(e.textContent||"").trim().toLowerCase()==="datos y copias de seguridad");if(!t)return;
 const card=t.closest(".card,.ajustes-card,section")||t.parentElement?.parentElement||t.parentElement;if(!card)return;
 const b=document.createElement("div");b.className="v136-history";b.innerHTML='<div class="v135-section-label">Copias recuperables</div><div id="historialCopiasV136"></div>';card.appendChild(b);renderHistorialCopiasV136();
}

document.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{montarHistorialCopiasV136();},850));

function resumenComparacionSemanaV260(registros, referencia=new Date()) {
 const inicio=inicioSemanaV193(referencia),anterior=new Date(inicio),siguiente=new Date(inicio);
 anterior.setDate(anterior.getDate()-7);siguiente.setDate(siguiente.getDate()+7);
 const a=fechaLocalISO(anterior),b=fechaLocalISO(inicio),c=fechaLocalISO(siguiente);
 let actual=0,previa=0;
 (Array.isArray(registros)?registros:[]).forEach(r=>{
  const dia=String(r?.fecha||"").slice(0,10),min=Math.max(0,minutosRegistroV143(r));
  if(dia>=b&&dia<c)actual+=min;else if(dia>=a&&dia<b)previa+=min;
 });
 return {actual,previa,diferencia:actual-previa};
}
function actualizarComparacionSemanalV139(){
 const el=document.getElementById("comparacionSemanalV139");if(!el)return;
 const r=resumenComparacionSemanaV260(estado.registros);
 const cambio=r.diferencia>0?`↑ +${formatearTiempo(r.diferencia)}`:r.diferencia<0?`↓ −${formatearTiempo(-r.diferencia)}`:"Igual";
 el.textContent=r.actual===0&&r.previa===0?"Sin actividad registrada en ambas semanas":`${cambio} respecto a la semana anterior`;
}
document.addEventListener("DOMContentLoaded",()=>setTimeout(actualizarComparacionSemanalV139,700));

// V141 · agenda inteligente. Estado realizado se deriva de registros: no altera almacenamiento ni OneDrive.
function minutosPlanificadosV141(p){return p&&typeof p==="object"?(Number(p.minutosPrevistos)||Number(p.minutosTotales)||((Number(p.horas)||0)*60+(Number(p.minutos)||0))):0}
function planRealizadoV141(fecha,p){
 return window.MiServicioE08?.estadoPlan(fecha,normalizarAgendaDia(p),estado.registros,fechaLocalISO(new Date()))==="registrada";
}
function resumenAgendaMesV141(ref=new Date()){
 const a=estado.agendaSalidas&&typeof estado.agendaSalidas==="object"?estado.agendaSalidas:{};
 let previstos=0,realizados=0,pendientes=0,planes=0;
 Object.entries(a).forEach(([fecha,v])=>{
  const f=new Date(`${String(fecha).slice(0,10)}T12:00:00`);
  if(Number.isNaN(f.getTime())||f.getFullYear()!==ref.getFullYear()||f.getMonth()!==ref.getMonth())return;
  (Array.isArray(v)?v:[v]).filter(Boolean).forEach(p=>{planes++;const m=minutosPlanificadosV141(p);previstos+=m;if(planRealizadoV141(String(fecha).slice(0,10),p))realizados+=m;else pendientes+=m;});
 });
 return{previstos,realizados,pendientes,planes};
}
function actualizarAgendaInteligenteV141(){
 const host=document.getElementById("resumenAgendaV141");if(!host)return;
 const r=resumenAgendaMesV141(),fmt=m=>`${Math.floor(m/60)} h${m%60?` ${m%60} min`:""}`;
 host.querySelector("[data-v141-previstas]").textContent=fmt(r.previstos);
 host.querySelector("[data-v141-realizadas]").textContent=fmt(r.realizados);
 host.querySelector("[data-v141-pendientes]").textContent=fmt(r.pendientes);
 host.querySelector("[data-v141-planes]").textContent=`${r.planes} ${r.planes===1?"plan":"planes"}`;
}
function actualizarProyeccionPlanificadaV141(){
 const el=document.getElementById("metaPlanificadoV141");if(!el)return;
 const ahora=new Date(),r=resumenAgendaMesV141(ahora),ini=new Date(ahora.getFullYear(),ahora.getMonth(),1),fin=new Date(ahora.getFullYear(),ahora.getMonth()+1,1);
 let hecho=0;(Array.isArray(estado.registros)?estado.registros:[]).forEach(x=>{const f=new Date(`${String(x.fecha||"").slice(0,10)}T12:00:00`);if(!Number.isNaN(f.getTime())&&f>=ini&&f<fin)hecho+=Number(x.minutosTotales)||((Number(x.horas)||0)*60+(Number(x.minutos)||0));});
 const total=hecho+r.pendientes,fmt=m=>`${Math.floor(m/60)} h${m%60?` ${m%60} min`:""}`;
 el.querySelector("[data-v141-proyectado]").textContent=fmt(total);
 el.querySelector("[data-v141-detalle]").textContent=r.pendientes?`Incluye ${fmt(r.pendientes)} que todavía tienes planificadas este mes.`:"No tienes horas pendientes planificadas este mes.";
}
document.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{actualizarAgendaInteligenteV141();actualizarProyeccionPlanificadaV141();},800));


// =========================================================
// V143 · RESUMEN MENSUAL AUTOMÁTICO
// Solo calcula a partir de los registros existentes.
// =========================================================
function claveMesV143(fecha){
 const d=new Date(fecha); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
}
function nombreMesV143(fecha){
 return fecha.toLocaleDateString("es-ES",{month:"long",year:"numeric"}).replace(/^./,c=>c.toUpperCase());
}
function minutosRegistroV143(r){
 return Number(r?.minutosTotales)||((Number(r?.horas)||0)*60+(Number(r?.minutos)||0));
}
function resumenMesV143(ref,hastaDia=null){
 const ini=new Date(ref.getFullYear(),ref.getMonth(),1),fin=new Date(ref.getFullYear(),ref.getMonth()+1,1);
 const regs=(Array.isArray(estado.registros)?estado.registros:[]).filter(r=>{
  const f=new Date(`${String(r.fecha||"").slice(0,10)}T12:00:00`);
  return !Number.isNaN(f.getTime())&&f>=ini&&f<fin&&(hastaDia===null||f.getDate()<=hastaDia);
 });
 let total=0; const dias=new Set(),tipos={},semanas={};
 regs.forEach(r=>{
  const mins=minutosRegistroV143(r); total+=mins;
  const fecha=String(r.fecha||"").slice(0,10); if(fecha)dias.add(fecha);
  const raw=String(r.tipo||r.actividad||"ministerio").toLowerCase();
  const tipo=({ministerio:"Ministerio",ldc:"LDC",asamblea:"Asambleas",asambleas:"Asambleas",otras:"Otras"})[raw]||"Otras";
  tipos[tipo]=(tipos[tipo]||0)+mins;
  const f=new Date(`${fecha}T12:00:00`);
  if(!Number.isNaN(f.getTime())){
   const lun=new Date(f); lun.setDate(lun.getDate()-((lun.getDay()+6)%7));
   const k=fechaLocalISO(lun); semanas[k]=(semanas[k]||0)+mins;
  }
 });
 const mejor=Math.max(0,...Object.values(semanas));
 const computo=calcularComputoMesMeta(regs);
 const cursos=regs.reduce((m,r)=>r.tipo==="ministerio"?Math.max(m,Number(r.cursosBiblicos)||0):m,0);
 return {total,dias:dias.size,tipos,mejor,registros:regs.length,computable:computo.computable,excedente:computo.excedente,cursos};
}
/* Evolution 06 · comparación de periodos equivalentes, sin modificar registros.
   Auto: meses cerrados completos; si hay un mes en curso, mismo número de días.
   El último día de un mes corto limita ambos periodos, incluso en año bisiesto. */
function periodoComparacionE06(mesA,mesB,modo="auto",hoy=new Date()){
 const maximo=d=>new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 const claveHoy=claveMesV143(hoy),claveA=claveMesV143(mesA),claveB=claveMesV143(mesB);
 const diasA=maximo(mesA),diasB=maximo(mesB);
 const disponibles=(clave,max)=>clave>claveHoy?0:clave===claveHoy?Math.min(max,hoy.getDate()):max;
 const iguales=modo==="mismos"||(modo!=="completo"&&(claveA>=claveHoy||claveB>=claveHoy));
 if(iguales){
  const n=Math.min(disponibles(claveA,diasA),disponibles(claveB,diasB));
  return {iguales:true,diasA:n,diasB:n,hayPeriodo:n>0};
 }
 return {iguales:false,diasA,diasB,hayPeriodo:true};
}
function comparacionDatosE06(mesA,mesB,modo="auto",hoy=new Date()){
 const periodo=periodoComparacionE06(mesA,mesB,modo,hoy);
 const a=resumenMesV143(mesA,periodo.diasA),b=resumenMesV143(mesB,periodo.diasB);
 return {periodo,a,b,diferencia:b.total-a.total,mesA,mesB};
}
function notaPeriodoE06(p){
 if(!p.hayPeriodo)return "No hay días transcurridos comparables.";
 return p.iguales?"Días 1–"+p.diasA+" de ambos meses":"Meses completos · según registros";
}
function diferenciaComparacionE06(c){
 if(!c.periodo.hayPeriodo)return "Sin comparación";
 if(c.a.total===0&&c.b.total===0)return "Sin actividad en ninguno de los periodos";
 if(c.a.total===0)return "Sin registros en el primer periodo";
 const d=c.diferencia;
 if(d===0)return "Mismo tiempo registrado";
 return (d>0?"+":"−")+formatearTiempo(Math.abs(d))+" respecto al primer periodo";
}
function pintarRitmoE06(host,c){
 if(!host)return;
 const firma=JSON.stringify([claveMesV143(c.mesA),claveMesV143(c.mesB),c.periodo,c.a.total,c.a.dias,c.b.total,c.b.dias]);
 if(host.dataset.firmaE06===firma)return;
 host.dataset.firmaE06=firma;
 const nota=host.querySelector("[data-ritmo-periodo-e06]"),grafico=host.querySelector("[data-ritmo-grafico-e06]"),dif=host.querySelector("[data-ritmo-diferencia-e06]");
 if(!nota||!grafico||!dif)return;
 nota.textContent=notaPeriodoE06(c.periodo);
 dif.textContent=diferenciaComparacionE06(c);
 grafico.replaceChildren();grafico.hidden=!c.periodo.hayPeriodo;
 if(!c.periodo.hayPeriodo)return;
 const max=Math.max(1,c.a.total,c.b.total);
 const crear=(tag,clase,texto)=>{const e=document.createElement(tag);e.className=clase;if(texto!==undefined)e.textContent=texto;return e};
 [[c.mesA,c.a,"anterior"],[c.mesB,c.b,"actual"]].forEach(([mes,d,clase])=>{
  const fila=crear("div","ritmo-fila-e06 "+clase),cab=crear("div","ritmo-fila-cab-e06");
  cab.append(crear("span","ritmo-mes-e06",mes.toLocaleDateString("es-ES",{month:"short",year:"numeric"})),crear("strong","ritmo-horas-e06",formatearTiempo(d.total)));
  const pista=crear("div","ritmo-pista-e06");pista.setAttribute("aria-hidden","true");const relleno=crear("i","ritmo-barra-e06");relleno.style.width=Math.max(0,Math.min(100,d.total/max*100))+"%";pista.append(relleno);
  const info=crear("span","ritmo-dias-e06",d.dias+" "+(d.dias===1?"día activo":"días activos")+(d.dias>0?" · "+formatearTiempo(d.total/d.dias)+" por día activo":""));
  fila.append(cab,pista,info);grafico.append(fila);
 });
}
/* Evolution 20 · Vista mensual de conjunto: misma fuente que el detalle, sin guardar datos. */
function mesesServicioE20(ref,hoy=new Date()){
 const y=ref.getFullYear()-(ref.getMonth()<8?1:0),actual=claveMesV143(hoy);
 const meses=Array.from({length:12},(_,i)=>new Date(y,8+i,1,12)).filter(d=>claveMesV143(d)<=actual);
 return {y,meses};
}
function datosMesesE20(ref,hoy=new Date(),resumen=resumenMesV143,visible=actividadVisible,nom=nombreActividad){
 const {y,meses}=mesesServicioE20(ref,hoy);
 const filas=meses.map(d=>({clave:claveMesV143(d),fecha:d,...resumen(d)}));
 const categorias=[["ministerio","Ministerio","Minist.","📖"],["ldc","LDC","LDC","🛠"],["asambleas","Asambleas","Asamb.","🎤"],["otras","Otras",nom("otras"),"✨"]]
  .filter(([tipo,nombre])=>tipo==="ministerio"||visible(tipo)||filas.some(m=>(Number(m.tipos?.[nombre])||0)!==0))
  .map(([tipo,nombre,corta,icono])=>({tipo,nombre,corta,icono,completa:nom(tipo)}));
 return {y,filas,categorias};
}
// Essence 24: una sola tabla, selector del año de servicio y encabezados lineales.
function aniosServicioE24(registros,hoy=new Date(),seleccion=hoy){
 const anio=d=>d.getFullYear()-(d.getMonth()<8?1:0);
 const actual=anio(hoy),anios=new Set([actual]);
 if(seleccion instanceof Date&&!Number.isNaN(seleccion.getTime())&&anio(seleccion)<=actual)anios.add(anio(seleccion));
 for(const r of registros||[]){
  const f=String(r?.fecha||"").slice(0,7);
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(f)||f>claveMesV143(hoy))continue;
  const [y,m]=f.split("-").map(Number);anios.add(y-(m<9?1:0));
 }
 return [...anios].sort((a,b)=>b-a);
}
function pintarSelectorAnioE24(y){
 const selector=document.getElementById("e24AnioServicio");if(!selector)return;
 const anios=aniosServicioE24(estado.registros,new Date(),new Date(y,8,1,12));
 const firma=anios.join(",");
 if(selector.dataset.firma!==firma){
  selector.replaceChildren(...anios.map(a=>{const o=document.createElement("option");o.value=String(a);o.textContent="Sep "+a+" – Ago "+(a+1);return o}));
  selector.dataset.firma=firma;
 }
 selector.value=String(y);
}
function iconoMesE24(tipo){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 const paths={
 ministerio:["M12 7c-3-3-6-3-9-2v14c3-1 6-1 9 2 3-3 6-3 9-2V5c-3-1-6-1-9 2Z","M12 7v14"],
 ldc:["M14.7 6.3a5 5 0 0 0-6.4 6.4L3.7 17.3a2.1 2.1 0 1 0 3 3l4.6-4.6a5 5 0 0 0 6.4-6.4l-3.1 3.1-3-3Z"],
 asambleas:["M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Z","M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6"],
 otras:["M12 3 14.5 9.5 21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"]
 };
 for(const [k,v] of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"1.8","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true",focusable:"false"}))svg.setAttribute(k,v);
 svg.setAttribute("class","e24-icono");
 (paths[tipo]||paths.otras).forEach(d=>{const path=document.createElementNS(ns,"path");path.setAttribute("d",d);svg.append(path)});
 return svg;
}
function crearRepartoHarmonyE26(partes){
 const tramo=document.createElement("span");tramo.className="harmony-reparto";tramo.setAttribute("aria-hidden","true");
 for(const [tipo,minutos] of partes){
  const n=Number(minutos);if(!Number.isFinite(n)||n<=0)continue;
  const i=document.createElement("i");i.dataset.tipo=tipo;i.style.flexGrow=String(n);tramo.append(i);
 }
 return tramo;
}
function pintarMesesE20(ref){
 const host=document.getElementById("e20Meses"),tabla=document.getElementById("e20TablaMeses");
 if(!host||!tabla)return;
 const {y,filas,categorias}=datosMesesE20(ref),hoy=claveMesV143(new Date());
 pintarSelectorAnioE24(y);
 const firma=JSON.stringify([y,hoy,categorias.map(c=>[c.tipo,c.corta,c.completa]),filas.map(f=>[f.clave,f.total,f.tipos])]);
 if(host.dataset.firmaE20===firma)return;
 host.dataset.firmaE20=firma;
 document.getElementById("e20MesesVacio").hidden=filas.length>0;
 tabla.hidden=!filas.length;
 const crear=(tag,txt,clase)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(clase)el.className=clase;return el;};
 const cab=crear("tr");
 ["Mes","Total"].forEach(t=>{const th=crear("th",t);th.scope="col";cab.append(th)});
 categorias.forEach(c=>{const th=crear("th");th.scope="col";th.dataset.tipo=c.tipo;th.title=c.completa;th.setAttribute("aria-label",c.completa);const i=crear("span",undefined,"e24-icono-fondo");i.append(iconoMesE24(c.tipo));th.append(i,crear("span",c.corta,"e20-etiqueta"));cab.append(th)});
 tabla.tHead.replaceChildren(cab);
 const frag=document.createDocumentFragment();
 function celda(min,total=false,tipo=""){
  const n=Math.max(0,Math.round(Number(min)||0)),td=crear("td",undefined,total?"e20-total":"e20-minutos");td.dataset.tipo=total?"total":tipo;
  const contenido=crear("span",undefined,"e24-cifra");
  if(!n){contenido.append(crear("span",total?"0 h":"—","e20-cero"));td.setAttribute("aria-label","0 horas");td.append(contenido);return td}
  const h=Math.floor(n/60),m=n%60;
  td.setAttribute("aria-label",formatearTiempo(n));
  if(h)contenido.append(crear("span",h+" h","e20-horas"));
  if(m)contenido.append(crear("span",m+" min","e20-resto"));
  td.append(contenido);return td;
 }
 filas.forEach(f=>{
  const tr=crear("tr");tr.classList.toggle("e20-actual",f.clave===hoy);
  const th=crear("th");th.scope="row";
  const mes=f.fecha.toLocaleDateString("es-ES",{month:"short"}).replace(".",""),b=crear("span",mes.charAt(0).toUpperCase()+mes.slice(1),"e20-mes");
  th.setAttribute("aria-label",nombreMesV143(f.fecha)+(f.clave===hoy?", mes actual":""));
  if(f.clave===hoy)th.setAttribute("aria-current","date");
  th.append(b);const total=celda(f.total,true);
  tr.append(th,total);
  categorias.forEach(c=>tr.append(celda(f.tipos?.[c.nombre]||0,false,c.tipo)));
  frag.append(tr);
  if(f.total>0){
   const reparto=crearRepartoHarmonyE26(categorias.map(c=>[c.tipo,f.tipos?.[c.nombre]||0]));
   if(reparto.children.length){
    tr.classList.add("e33-con-reparto");
    const filaBarra=crear("tr",undefined,"e33-reparto-fila"),td=crear("td");
    filaBarra.classList.toggle("e20-actual",f.clave===hoy);
    filaBarra.setAttribute("aria-hidden","true");td.colSpan=2+categorias.length;
    td.append(reparto);filaBarra.append(td);frag.append(filaBarra);
   }
  }
 });
 tabla.tBodies[0].replaceChildren(frag);
}
function pintarResumenMensualV143(ref){
 pintarMesesE20(ref);
 window.MiServicioE09?.actualizarAccesos();
}
function iniciarResumenMensualV143(){
 const input=document.getElementById("mesResumenV143");if(!input)return;
 const hoy=new Date(); if(!fechaMesV202(input.value))input.value=claveMesV143(hoy);
 input.max=claveMesV143(hoy);
 input.addEventListener("change",()=>{const ahora=new Date(),elegido=fechaMesV202(input.value)||ahora,ref=claveMesV143(elegido)>claveMesV143(ahora)?ahora:elegido;input.value=claveMesV143(ref);pintarResumenMensualV143(ref);});
 document.getElementById("e24AnioServicio")?.addEventListener("change",e=>{
  const y=Number(e.target.value),ahora=new Date();
  if(!aniosServicioE24(estado.registros,ahora,fechaMesV202(input.value)||ahora).includes(y))return;
  const fin=new Date(y+1,7,1,12),ref=fin>ahora?ahora:fin;
  input.value=claveMesV143(ref);
  input.dispatchEvent(new Event("change",{bubbles:true}));
 });

 pintarResumenMensualV143(fechaMesV202(input.value)||hoy);
}
document.addEventListener("DOMContentLoaded",()=>setTimeout(iniciarResumenMensualV143,850));



// V144 · Tendencia de los últimos 6 meses. Solo lectura de registros.
function actualizarTendenciaV144(){
 const host=document.getElementById("tendenciaV144");if(!host)return;
 const hoy=new Date(), meses=[];
 for(let i=5;i>=0;i--){
  const d=new Date(hoy.getFullYear(),hoy.getMonth()-i,1),r=resumenMesV143(d);
  meses.push({d,total:r.total});
 }
 const max=Math.max(60,...meses.map(x=>x.total));
 const fmt=m=>`${Math.floor(m/60)}h${m%60?` ${m%60}m`:""}`;
 const nom=d=>d.toLocaleDateString("es-ES",{month:"short"}).replace(".","");
 host.querySelector("[data-v144-barras]").innerHTML=meses.map((x,i)=>{
   const alto=x.total?Math.max(8,Math.round(x.total/max*100)):3;
   return `<div class="v144-col ${i===meses.length-1?"actual":""}">
     <div class="v144-valor">${fmt(x.total)}</div>
     <div class="v144-bar-wrap"><div class="v144-bar" style="height:${alto}%"></div></div>
     <small>${nom(x.d)}</small>
   </div>`;
 }).join("");
 const primero=meses[0].total,ultimo=meses[meses.length-1].total;
 const msg=host.querySelector("[data-v144-mensaje]");
 if(!meses.some(x=>x.total)) msg.textContent="La tendencia aparecerá cuando haya actividad registrada.";
 else if(ultimo>primero) msg.textContent="Tu actividad reciente está por encima de la de hace cinco meses.";
 else if(ultimo<primero) msg.textContent="Este mes está por debajo de hace cinco meses; todavía puedes seguir sumando.";
 else msg.textContent="Tu actividad se mantiene estable respecto a hace cinco meses.";
}
document.addEventListener("DOMContentLoaded",()=>setTimeout(actualizarTendenciaV144,900));







// V152 · sincroniza el nuevo diseño de Meta sin tocar los cálculos existentes.
function sincronizarMetaVisualV152(){
  try{
    const pct=document.getElementById("metaPorcentaje")?.textContent||"0%";
    const rp=document.querySelector("[data-v152-ringpct]"); if(rp) rp.textContent=pct;
    const mes=document.getElementById("metaMesActividad")?.textContent||"0 h";
    const total=(mes.match(/[\d.,]+\s*h/)||["0 h"])[0];
    const mt=document.querySelector("[data-v152-mes-total]"); if(mt) mt.textContent=total;
    const n=parseFloat((total.match(/[\d.,]+/)||["0"])[0].replace(",","."))||0;
    const fill=document.querySelector("[data-v152-mes-fill]"); if(fill) fill.style.width=Math.max(0,Math.min(100,n/55*100))+"%";
    const ring=document.querySelector(".meta-v152-mini-ring"); if(ring){
      const p=Math.max(0,Math.min(100,n/55*100));
      ring.style.background=`conic-gradient(#ff4f9a 0 ${p}%, #253044 ${p}% 100%)`;
    }
    const dst=document.querySelector(".meta-v152-personaje");
    const src=document.querySelector("#animalProgreso img, #animalProgreso .personaje-cuerpo-img, #animalProgreso .pantera-personaje-img");
    if(dst && src && !dst.querySelector("img")){
      const img=src.cloneNode(true); img.removeAttribute("id"); img.removeAttribute("style"); dst.appendChild(img);
    }
  }catch(e){console.warn("V152 visual",e)}
}
document.addEventListener("DOMContentLoaded",()=>{setTimeout(sincronizarMetaVisualV152,900);setTimeout(sincronizarMetaVisualV152,1800)});
document.addEventListener("click",e=>{if(e.target.closest?.('[data-vista="meta"],[data-vista="metaanual"],[data-tab="meta"],[href="#meta"]')) setTimeout(sincronizarMetaVisualV152,250)});

// V157 corregida · fecha local del día en la cabecera del calendario
function actualizarFechaCalendarioInicioV157(){
  const el=document.getElementById("fechaCalendarioInicioV157");
  if(!el) return;
  const d=new Date();
  const dd=String(d.getDate()).padStart(2,"0");
  const mm=String(d.getMonth()+1).padStart(2,"0");
  el.textContent=`${dd}/${mm}/${d.getFullYear()}`;
}
document.addEventListener("DOMContentLoaded", actualizarFechaCalendarioInicioV157);

// =========================================================
// V168 · ARRANQUE RÁPIDO / OFFLINE-FIRST
// La interfaz y localStorage mandan al abrir.
// Red, clima y sincronización se despiertan después.
// =========================================================
window.miServicioArranqueRapidoV168 = true;

function tareasRedDiferidasV168(){
  if(document.visibilityState==="hidden"){document.addEventListener("visibilitychange",tareasRedDiferidasV168,{once:true});return;}
  // Clima: si la función existe, refresca después de mostrar ya la app.
  try{
    if(typeof actualizarTiempoInicio==="function"){
      setTimeout(()=>{ try{ actualizarTiempoInicio(); }catch(e){} },350);
    }
  }catch(e){}
  // Sincronización: solo si existe y sin bloquear la primera pintura.
  try{
    const sync =
      (typeof sincronizarConOneDrive==="function" && sincronizarConOneDrive) ||
      (typeof sincronizarOneDrive==="function" && sincronizarOneDrive) ||
      null;
    if(sync) setTimeout(()=>{ try{ sync(); }catch(e){} },900);
  }catch(e){}
}

window.addEventListener("load",()=>{
  if("requestIdleCallback" in window){
    requestIdleCallback(tareasRedDiferidasV168,{timeout:2200});
  }else{
    setTimeout(tareasRedDiferidasV168,1400);
  }
},{once:true});




// =========================================================
// V181 · CONTEXTO DEL CALENDARIO EN EL PROGRESO
// - No modifica horas ni el objetivo mensual.
// - Vacaciones / viajes de día completo ajustan únicamente
//   la interpretación del ritmo.
// - Los eventos se muestran como contexto visual.
// =========================================================

const EVENTOS_CALENDARIO_KEY_V181 = "miServicio.eventosCalendarioV172";

function leerEventosCalendarioV181(){
    try{
        const raw = JSON.parse(localStorage.getItem(EVENTOS_CALENDARIO_KEY_V181) || "[]");
        return Array.isArray(raw) ? raw.filter(Boolean) : [];
    }catch(e){
        return [];
    }
}

function fechaLocalV181(d){
    const y=d.getFullYear();
    const m=String(d.getMonth()+1).padStart(2,"0");
    const dia=String(d.getDate()).padStart(2,"0");
    return `${y}-${m}-${dia}`;
}

function tipoContextoV181(e){
    const tipo=String(e?.tipo||"").toLowerCase();
    const titulo=String(e?.titulo||e?.title||"").toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    const tiene=(re)=>re.test(titulo);

    if(tipo==="vacaciones" || tiene(/\b(vacacion|vacaciones|holiday|descanso|libre|dias libres|dia libre)\b/)){
        return {tipo:"vacaciones",icono:"🌴",nombre:"Vacaciones",tituloHoy:"Vacaciones hoy",bloquea:true};
    }
    if(tipo==="viaje" || tiene(/\b(viaje|vuelo|avion|tren|hotel|aeropuerto|ferry|barco|maleta)\b/)){
        return {tipo:"viaje",icono:"🧳",nombre:"Viaje",tituloHoy:"Viaje hoy",bloquea:Boolean(e?.todoElDia)};
    }
    if(tiene(/\b(cumple|cumpleanos|aniversario|fiesta|celebracion|boda)\b/)){
        return {tipo:"celebracion",icono:"🎉",nombre:"Celebración",tituloHoy:"Celebración hoy",bloquea:false};
    }
    if(tipo==="cita" || tiene(/\b(medico|medica|dentista|hospital|consulta|revision|analisis|cita)\b/)){
        return {tipo:"cita",icono:"🩺",nombre:"Cita",tituloHoy:"Cita hoy",bloquea:false};
    }
    if(tipo==="trabajo" || tiene(/\b(trabajo|oficina|reunion|curso|formacion)\b/)){
        return {tipo:"trabajo",icono:"💼",nombre:"Compromiso",tituloHoy:"Compromiso hoy",bloquea:false};
    }
    if(tipo==="asamblea" || tiene(/\b(asamblea|congreso)\b/)){
        return {tipo:"asamblea",icono:"🎤",nombre:"Asamblea",tituloHoy:"Asamblea hoy",bloquea:false};
    }
    if(tipo==="ldc" || tiene(/\b(ldc|construccion|mantenimiento|obra)\b/)){
        return {tipo:"ldc",icono:"🛠️",nombre:"LDC",tituloHoy:"LDC hoy",bloquea:false};
    }
    if(tipo==="ministerio" || tiene(/\b(predicacion|servicio|ministerio|revisita|curso biblico)\b/)){
        return {tipo:"servicio",icono:"📖",nombre:"Servicio",tituloHoy:"Servicio hoy",bloquea:false};
    }
    if(tiene(/\b(familia|comida|cena|almuerzo|visita|merienda)\b/)){
        return {tipo:"familia",icono:"🍽️",nombre:"Plan familiar",tituloHoy:"Plan familiar hoy",bloquea:false};
    }
    return {tipo:"personal",icono:"✨",nombre:"Evento",tituloHoy:"Evento hoy",bloquea:false};
}

function eventosMesV181(ref=new Date()){
    const y=ref.getFullYear();
    const m=ref.getMonth()+1;
    const pref=`${y}-${String(m).padStart(2,"0")}-`;

    return leerEventosCalendarioV181()
        .filter(e=>String(e?.fecha||"").startsWith(pref))
        .map(e=>({...e,_ctx:tipoContextoV181(e)}))
        .sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)) || String(a.hora||"").localeCompare(String(b.hora||"")));
}

function resumenDisponibilidadV181(ref=new Date()){
    const eventos=eventosMesV181(ref);
    const diasMes=new Date(ref.getFullYear(),ref.getMonth()+1,0).getDate();
    const hoy=Math.min(ref.getDate(),diasMes);

    const bloqueados=new Set(
        eventos
            .filter(e=>e._ctx.bloquea)
            .map(e=>String(e.fecha))
    );

    let disponiblesTotales=0;
    let disponiblesTranscurridos=0;
    let disponiblesRestantes=0;

    for(let dia=1;dia<=diasMes;dia++){
        const d=new Date(ref.getFullYear(),ref.getMonth(),dia,12,0,0);
        const iso=fechaLocalV181(d);
        if(bloqueados.has(iso)) continue;

        disponiblesTotales++;
        if(dia<=hoy) disponiblesTranscurridos++;
        if(dia>=hoy) disponiblesRestantes++;
    }

    const esperado=disponiblesTotales>0
        ? (disponiblesTranscurridos/disponiblesTotales)*100
        : (hoy/diasMes)*100;

    const hoyISO=fechaLocalV181(ref);
    const hoyEventos=eventos.filter(e=>e.fecha===hoyISO);
    const hoyBloqueado=hoyEventos.some(e=>e._ctx.bloquea);

    return {
        eventos,
        bloqueados,
        diasMes,
        esperado,
        disponiblesTotales,
        disponiblesTranscurridos,
        disponiblesRestantes,
        hoyEventos,
        hoyBloqueado
    };
}

function asegurarMarcadoresV181(contenedor){
    let host=contenedor?.querySelector(".progreso-eventos-v181");
    if(!host && contenedor){
        host=document.createElement("div");
        host.className="progreso-eventos-v181";
        host.setAttribute("aria-hidden","true");
        contenedor.appendChild(host);
    }
    return host;
}

function renderMarcadoresV181(contenedor,resumen){
    const host=asegurarMarcadoresV181(contenedor);
    if(!host) return;

    host.innerHTML="";
    const porFecha=new Map();

    resumen.eventos.forEach(e=>{
        // Los eventos genéricos siguen en el calendario; no decoran el camino.
        if(e._ctx.tipo === "personal") return;
        if(!porFecha.has(e.fecha)) porFecha.set(e.fecha,e);
        else if(e._ctx.bloquea && !porFecha.get(e.fecha)._ctx.bloquea) porFecha.set(e.fecha,e);
    });

    [...porFecha.values()].forEach(e=>{
        const dia=Number(String(e.fecha).slice(8,10));
        if(!dia) return;

        const marker=document.createElement("span");
        marker.className=`progreso-evento-marca-v181 tipo-${e._ctx.tipo}`;
        marker.textContent=e._ctx.icono;
        marker.style.left=`${((dia-.5)/resumen.diasMes)*100}%`;
        marker.title=`${dia} · ${e.titulo || e._ctx.nombre}`;
        host.appendChild(marker);
    });
}

function textoContextoV181(resumen){
    const vacas=[...resumen.bloqueados].length;
    const hoyEvt=resumen.hoyEventos[0];

    if(resumen.hoyBloqueado && hoyEvt){
        return {
            icono:hoyEvt._ctx.icono,
            fuerte:"Pausa planificada",
            detalle:`${hoyEvt._ctx.nombre} hoy · el objetivo no cambia`
        };
    }

    if(vacas>0){
        const palabra=vacas===1?"día":"días";
        return {
            icono:"🏖️",
            fuerte:`${vacas} ${palabra} no disponible${vacas===1?"":"s"} este mes`,
            detalle:`${resumen.disponiblesRestantes} días disponibles desde hoy · ritmo ajustado`
        };
    }

    if(hoyEvt){
        return {
            icono:hoyEvt._ctx.icono,
            fuerte:hoyEvt._ctx.tituloHoy || `${hoyEvt._ctx.nombre} hoy`,
            detalle:"Se muestra como contexto; tus horas y objetivo siguen iguales",
            tipo:hoyEvt._ctx.tipo
        };
    }

    const futuro=resumen.eventos.find(e=>e.fecha>fechaLocalV181(new Date()));
    if(futuro){
        const dia=Number(String(futuro.fecha).slice(8,10));
        return {
            icono:futuro._ctx.icono,
            fuerte:`${futuro._ctx.nombre} el ${dia}`,
            detalle:futuro._ctx.tipo === "personal" ? "Consulta los detalles en el calendario" : "Consulta los detalles en el calendario"
        };
    }

    return null;
}

function aplicarContextoCalendarioProgresoV181(progreso, estadoPersonaje, contenedor){
    const box=document.getElementById("contextoCalendarioProgresoV181");
    if(!box || !contenedor) return;

    const resumen=resumenDisponibilidadV181(new Date());
    // El calendario de Plan conserva los eventos; no se repiten sus iconos en la meta.
    contenedor.querySelector(".progreso-eventos-v181")?.remove();

    const contexto=textoContextoV181(resumen);
    if(contexto){
        box.className="contexto-calendario-progreso-v181";
        box.classList.add(`tipo-${contexto.tipo||"personal"}`);
        box.innerHTML=
            `<span class="contexto-icono-v181">${contexto.icono}</span>`+
            `<span><strong>${contexto.fuerte}</strong><small>${contexto.detalle}</small></span>`;
    }else{
        box.innerHTML="";
        box.className="contexto-calendario-progreso-v181 oculto";
    }

    // Si no hay días que afecten al ritmo, respetamos exactamente el cálculo anterior.
    if(!resumen.bloqueados.size) return;

    const valor=Math.max(0,Math.min(100,Number(progreso)||0));
    const diferencia=valor-resumen.esperado;
    const margen=5;

    contenedor.classList.remove(
        "ritmo-atrasado",
        "ritmo-en-ritmo",
        "ritmo-adelantado",
        "ritmo-pausa"
    );

    if(resumen.hoyBloqueado){
        contenedor.classList.add("ritmo-pausa");
        if(estadoPersonaje){
            estadoPersonaje.textContent="🏖️ Pausa planificada. Tu objetivo sigue igual.";
        }
        return;
    }

    if(valor>=100){
        return;
    }

    if(diferencia>=margen){
        contenedor.classList.add("ritmo-adelantado");
        if(estadoPersonaje) estadoPersonaje.textContent="Ritmo ajustado: vas por delante ✨";
    }else if(diferencia<=-margen){
        contenedor.classList.add("ritmo-atrasado");
        if(estadoPersonaje) estadoPersonaje.textContent="Ritmo ajustado: aún puedes recuperar el ritmo.";
    }else{
        contenedor.classList.add("ritmo-en-ritmo");
        if(estadoPersonaje) estadoPersonaje.textContent="Ritmo ajustado: vas bien ✨";
    }
}

function refrescarContextoProgresoV181(){
    try{
        const objetivo=Number(estado?.preferencias?.objetivoMensualMinutos)||0;
        const regs=(typeof obtenerRegistrosMesActual==="function")
            ? obtenerRegistrosMesActual()
            : (Array.isArray(estado?.registros)?estado.registros:[]);
        const total=calcularComputoMesMeta(regs).computable;
        const pct=objetivo>0?Math.min(100,Math.max(0,(total/objetivo)*100)):0;
        const cont=document.getElementById("progresoPersonaje");
        const est=document.getElementById("estadoAnimal");
        if(typeof actualizarPersonajeProgreso === "function") actualizarPersonajeProgreso(pct);
        else aplicarContextoCalendarioProgresoV181(pct,est,cont);
    }catch(e){
        console.warn("Contexto progreso V181",e);
    }
}

window.addEventListener("miServicio:eventosCalendarioActualizados",()=>{
    setTimeout(refrescarContextoProgresoV181,80);
});

document.addEventListener("DOMContentLoaded",()=>{
    setTimeout(refrescarContextoProgresoV181,1100);
});

document.addEventListener("visibilitychange",()=>{
    if(!document.hidden) setTimeout(refrescarContextoProgresoV181,120);
});


// V186 · contexto visual del personaje en Inicio
function obtenerContextoVisualPersonajeV186(){
    try{
        if(typeof resumenDisponibilidadV181 !== "function") return null;
        const resumen = resumenDisponibilidadV181(new Date());
        const hoyEvt = Array.isArray(resumen?.hoyEventos) ? resumen.hoyEventos[0] : null;
        const tipo = hoyEvt?._ctx?.tipo || "";
        if(tipo === "vacaciones"){
            return {
                tipo:"vacaciones",
                accesorio:"😎",
                descripcion:"Contexto del día: vacaciones",
                tono:"relajado"
            };
        }
        if(tipo === "viaje"){
            return {
                tipo:"viaje",
                accesorio:"🧳",
                descripcion:"Contexto del día: viaje",
                tono:"desplazamiento"
            };
        }
        return null;
    }catch(e){
        return null;
    }
}


// =========================================================
// V188 · MICROANIMACIONES DISCRETAS
// =========================================================

function pulsoVisualV188(elemento,clase="micro-pulso-v188"){
    if(!elemento) return;
    elemento.classList.remove(clase);
    void elemento.offsetWidth;
    elemento.classList.add(clase);
    setTimeout(()=>elemento.classList.remove(clase),760);
}

function destelloV188(icono,texto){
    let toast=document.getElementById("microToastV188");
    if(!toast){
        toast=document.createElement("div");
        toast.id="microToastV188";
        toast.className="micro-toast-v188";
        toast.setAttribute("aria-live","polite");
        document.body.appendChild(toast);
    }

    toast.innerHTML=
        `<span class="micro-toast-icono-v188">${icono}</span>`+
        `<span>${texto}</span>`;

    toast.classList.remove("visible");
    void toast.offsetWidth;
    toast.classList.add("visible");

    clearTimeout(destelloV188._t);
    destelloV188._t=setTimeout(()=>{
        toast.classList.remove("visible");
    },1350);
}

function celebrarObjetivoV188(mensaje){
    const tarjeta=mensaje?.closest(".tarjeta");
    if(!tarjeta) return;

    if(tarjeta.dataset.v188ObjetivoAlcanzado==="1") return;
    tarjeta.dataset.v188ObjetivoAlcanzado="1";

    pulsoVisualV188(tarjeta,"micro-objetivo-v188");
    destelloV188("✨","Objetivo conseguido");

    const personaje=document.getElementById("animalProgreso");
    if(personaje) pulsoVisualV188(personaje,"micro-personaje-meta-v188");
}

function reiniciarObjetivoV188(mensaje){
    const tarjeta=mensaje?.closest(".tarjeta");
    if(tarjeta) tarjeta.dataset.v188ObjetivoAlcanzado="0";
}

window.addEventListener("miServicio:registroGuardadoV188",e=>{
    if(e.detail?.origenFormularioE26){
        const boton=document.getElementById("guardarRegistroV203");
        if(boton&&!reducirMovimientoV260()&&typeof boton.animate==="function")boton.animate([{opacity:.72},{opacity:1}],{duration:220,easing:"ease-out"});
    }
});

window.addEventListener("miServicio:calendarioSincronizadoV188",(e)=>{
    const boton=document.getElementById("sincronizarCalendarioV176");
    const estado=document.getElementById("estadoCalendarioAppleV173");

    pulsoVisualV188(boton,"micro-sync-v188");
    if(estado) pulsoVisualV188(estado,"micro-mensaje-v188");

    const total=Number(e?.detail?.total||0);
    destelloV188("↻",total===1?"1 evento sincronizado":`${total} eventos sincronizados`);
});


// =========================================================
// V190 · ESTADO DE CONEXIÓN VISIBLE EN CABECERA
// =========================================================
function pendientesVisualE34(){
    const base=Date.parse(almacenamiento.leer(STORAGE_KEYS.ultimaSyncOneDrive,null))||0;
    const fecha=Date.parse(almacenamiento.leer(STORAGE_KEYS.ultimaModificacionLocal,null))||0;
    const flag=almacenamiento.leer("miServicio.onedriveCambioLocalPendiente",false)===true;
    const regs=Array.isArray(estado.registros)?estado.registros:[];
    const pendiente=cambioLocalPendienteE23(flag,base,fecha,regs.length>0||Object.keys(estado.agendaSalidas||{}).length>0);
    if(!pendiente)return null;
    const n=base?regs.filter(r=>r&&(Date.parse(r.modificadoEn||r.creadoEn||0)||0)>base+1000).length:0;
    return {n,flag};
}
function resumenSyncE34({conectado,online,tipo,texto,fecha,pendiente}){
    if(!online)return {corto:"Sin conexión",clase:"offline",detalle:pendiente&&conectado?"Sin conexión · cambios pendientes de OneDrive":"Sin conexión · trabajando localmente"};
    if(!conectado)return {corto:"Local",clase:"local",detalle:"Guardado en este dispositivo · OneDrive no conectado"};
    if(tipo==="subiendo"||tipo==="bajando")return {corto:"Sincronizando…",clase:"sync",detalle:pendiente?"Sincronizando · quedan cambios pendientes":"Sincronizando con OneDrive…"};
    if(/protección activa/i.test(texto||""))return {corto:"Protegido",clase:"pendiente",detalle:texto};
    if(pendiente||tipo==="pendiente"||/no se pudo|error|fall/i.test(texto||""))return {corto:"Pendiente",clase:"pendiente",detalle:pendiente?"Cambios pendientes de sincronizar con OneDrive":(texto||"Revisa el estado de OneDrive")};
    const hace=fecha&&typeof tiempoSyncV260==="function"?tiempoSyncV260(fecha):"";
    return hace?{corto:"Al día",clase:"online",detalle:"Comprobado "+hace}:{corto:"Conectado",clase:"local",detalle:"Conectado · pendiente de la primera comprobación"};
}
function pintarEstadoConexionV190(texto,tipo){
    const conectado=Boolean(almacenamiento.leer(STORAGE_KEYS.onedriveConectado,false));
    const st=almacenamiento.leer("miServicio.estadoSyncV134",null)||{};
    const p=pendientesVisualE34();
    const tipoActual=tipo??st.tipo;
    const tipoVisual=tipo===undefined&&["subiendo","bajando"].includes(tipoActual)&&!sincronizandoOneDrive?"pendiente":tipoActual;
    const res=resumenSyncE34({conectado,online:navigator.onLine,tipo:tipoVisual,texto:texto??st.texto,fecha:almacenamiento.leer(STORAGE_KEYS.ultimaSyncOneDrive,null)?almacenamiento.leer("miServicio.ultimaComprobacionOneDrive",null):null,pendiente:!!p});
    const box=document.getElementById("estadoConexionV190"),label=document.getElementById("estadoConexionTextoV190");
    if(box&&label){
        for(const c of ["online","offline","local","sync","pendiente"])box.classList.toggle("estado-"+c+"-v190",c===res.clase);
        // Never show a stale green state or duplicate date. Keep the existing button and its focus.
        if(label.textContent!==res.corto)label.textContent=res.corto;
        if(box.title!==res.detalle)box.title=res.detalle;
        let badge=box.querySelector(".pendientes-v273");
        if(conectado&&p){
            if(!badge){badge=document.createElement("span");badge.className="pendientes-v273";box.appendChild(badge)}
            const valor=p.n?String(p.n):"•",detalle=p.n?p.n+" registro(s) con fecha posterior a la última copia":"Hay cambios pendientes de OneDrive";
            if(badge.textContent!==valor)badge.textContent=valor;
            badge.title=detalle;badge.setAttribute("aria-label",detalle);box.setAttribute("data-pendientes-v273","1");
        }else{if(badge)badge.remove();box.removeAttribute("data-pendientes-v273")}
    }
    return res;
}

window.addEventListener("miServicio:estadoSyncV190",e=>{
    pintarEstadoConexionV190(e?.detail?.texto,e?.detail?.tipo);
});
window.addEventListener("offline",()=>pintarEstadoConexionV190("Sin conexión · trabajando localmente","pendiente"));
window.addEventListener("online",()=>{
    pintarEstadoConexionV190("Conexión recuperada · sincronizando…","subiendo");
});

document.addEventListener("DOMContentLoaded",()=>{
    let guardado=null;
    try{ guardado=almacenamiento.leer("miServicio.estadoSyncV134",null); }catch(e){}
    pintarEstadoConexionV190(guardado?.texto,guardado?.tipo||"ok");
    document.body.classList.add("v190-shell-listo");
});


// =========================================================
// V191 · INICIO COMPACTO QUE RECUERDA ESTADO
// =========================================================
const KEY_INICIO_COMPACTO_V191="miServicio.inicioCompactoV191";

function leerInicioCompactoV191(){
    try{
        return JSON.parse(localStorage.getItem(KEY_INICIO_COMPACTO_V191)||"{}")||{};
    }catch(e){ return {}; }
}
function guardarInicioCompactoV191(parcial){
    const actual=leerInicioCompactoV191();
    localStorage.setItem(KEY_INICIO_COMPACTO_V191,JSON.stringify({...actual,...parcial}));
}

function aplicarEstadoCompactoV191(){
    const pref=leerInicioCompactoV191();

    const panel=document.getElementById("panelCalendarioInicio");
    const botonCal=document.getElementById("botonCalendarioInicio");
    const icono=document.getElementById("iconoCalendarioInicio");
    const calAbierto=pref.calendario===true;

    if(panel && botonCal){
        panel.classList.toggle("oculto",!calAbierto);
        botonCal.setAttribute("aria-expanded",String(calAbierto));
        if(icono) icono.textContent=calAbierto?"⌃":"⌄";
        if(calAbierto && typeof actualizarCalendarioInicio==="function"){
            setTimeout(actualizarCalendarioInicio,30);
        }
    }

}

function instalarPersistenciaCompactaV191(){
    const botonCal=document.getElementById("botonCalendarioInicio");
    const panel=document.getElementById("panelCalendarioInicio");
    botonCal?.addEventListener("click",()=>{
        setTimeout(()=>{
            guardarInicioCompactoV191({calendario:!panel?.classList.contains("oculto")});
            hapticoV191(5);
        },0);
    });

}

// =========================================================
// V191 · HÁPTICO PROGRESIVO
// Safari/iPhone puede ignorar navigator.vibrate.
// =========================================================
function hapticoV191(ms=6){
    try{
        if(typeof navigator.vibrate==="function"){
            navigator.vibrate(Math.max(1,Math.min(12,Number(ms)||6)));
            return true;
        }
    }catch(e){}
    return false;
}

window.addEventListener("miServicio:registroGuardadoV188",()=>hapticoV191(8));

document.addEventListener("click",e=>{
    if(e.target.closest?.("[data-personaje]")){
        hapticoV191(5);
    }
});

// =========================================================
// V191 · REGISTRO RÁPIDO DESDE INICIO
// =========================================================
function abrirRegistroRapidoV191(){
    seleccionarVista("registrar");
}

function instalarRegistroRapidoV191(){
    document.getElementById("abrirRegistroRapidoV191")?.addEventListener("click",abrirRegistroRapidoV191);
}

// Haptic al llegar a objetivo, usando la celebración ya existente.
const celebrarObjetivoV188Original=typeof celebrarObjetivoV188==="function" ? celebrarObjetivoV188 : null;
if(celebrarObjetivoV188Original){
    celebrarObjetivoV188=function(mensaje){
        const tarjeta=mensaje?.closest(".tarjeta");
        const ya=tarjeta?.dataset?.v188ObjetivoAlcanzado==="1";
        celebrarObjetivoV188Original(mensaje);
        if(!ya && tarjeta?.dataset?.v188ObjetivoAlcanzado==="1") hapticoV191(10);
    };
}

document.addEventListener("DOMContentLoaded",()=>{
    setTimeout(()=>{
        aplicarEstadoCompactoV191();
        instalarPersistenciaCompactaV191();
        instalarRegistroRapidoV191();
    },120);
});


// =========================================================
// V193 · SEMANA VISUAL
// =========================================================
function inicioSemanaV193(fecha=new Date()){
    const d=new Date(fecha);
    d.setHours(12,0,0,0);
    const dia=(d.getDay()+6)%7;
    d.setDate(d.getDate()-dia);
    return d;
}

function minutosDiaV193(fechaISOTexto){
    return (Array.isArray(estado?.registros)?estado.registros:[])
        .filter(r=>String(r?.fecha||"").slice(0,10)===fechaISOTexto)
        .reduce((s,r)=>s+(Number(r?.minutos)||Number(r?.minutosTotales)||0),0);
}

function actualizarSemanaVisualV193(){
    const host=document.getElementById("semanaVisualDiasV193");
    const totalEl=document.getElementById("semanaVisualTotalV193");
    if(!host||!totalEl)return;

    const inicio=inicioSemanaV193(new Date());
    const hoy=fechaLocalISO(new Date());
    const letras=["L","M","X","J","V","S","D"];
    let total=0;
    host.innerHTML="";

    for(let i=0;i<7;i++){
        const d=new Date(inicio);
        d.setDate(inicio.getDate()+i);
        const iso=fechaLocalISO(d);
        const min=minutosDiaV193(iso);
        total+=min;

        const item=document.createElement("div");
        item.className="v193-dia";
        if(min>0)item.classList.add("con-actividad");
        if(iso===hoy)item.classList.add("hoy");

        const letra=document.createElement("small");
        letra.textContent=letras[i];

        const punto=document.createElement("span");
        punto.className="v193-dia-punto";
        punto.title=min>0?`${letras[i]} · ${formatearTiempo(min)}`:`${letras[i]} · sin actividad`;

        const valor=document.createElement("strong");
        valor.textContent=min>0?formatearTiempo(min):"—";

        item.append(letra,punto,valor);
        host.appendChild(item);
    }

    totalEl.textContent=formatearTiempo(total);
    actualizarComparacionSemanalV139();
}

// =========================================================
// V193 · TRANSICIONES SUAVES ENTRE PESTAÑAS
// =========================================================

window.addEventListener("miServicio:vistaE08",()=>{
    if(estado.vistaActual==="estadisticas")actualizarSemanaVisualV193();
});

window.addEventListener("miServicio:registroGuardadoV188",()=>{
    setTimeout(actualizarSemanaVisualV193,80);
});

document.addEventListener("DOMContentLoaded",()=>{
    setTimeout(()=>{
        actualizarSemanaVisualV193();
    },160);
});


// =========================================================
// V195 · CABECERA DINÁMICA + ÚLTIMA ACTUALIZACIÓN
// =========================================================
function saludoDinamicoV195(){
    const el=document.getElementById("saludoDinamicoV195");
    if(!el)return;

    const hora=new Date().getHours();
    let saludo=hora<12?"Buenos días":hora<20?"Buenas tardes":"Buenas noches";
    const nombre=nombreSaludoV260();if(nombre)saludo+=`, ${nombre}`;

    try{
        if(typeof resumenDisponibilidadV181==="function"){
            const resumen=resumenDisponibilidadV181(new Date());
            const tipo=resumen?.hoyEventos?.[0]?._ctx?.tipo||"";
            if(tipo==="vacaciones") saludo+=" · modo descanso 🌴";
            else if(tipo==="viaje") saludo+=" · día de viaje 🧳";
            else if(tipo==="asamblea") saludo+=" · día especial 🎤";
            else if(tipo==="ldc") saludo+=" · día de LDC 🛠️";
        }
    }catch(e){}

    el.textContent=saludo;
    el.dataset.periodo=hora<12?"manana":hora<20?"tarde":"noche";
    el.dataset.contexto=saludo.includes(" · ")?"especial":"normal";
}

function textoHaceV195(fecha,prefijo="Actualizado"){
    const ms=Math.max(0,Date.now()-fecha.getTime());
    if(ms<60000)return `${prefijo} ahora`;

    const min=Math.floor(ms/60000);
    if(min<60)return `${prefijo} hace ${min} min`;

    const horas=Math.floor(min/60);
    if(horas<24)return `${prefijo} hace ${horas} h`;

    return `${prefijo} ${fecha.toLocaleDateString("es-ES",{day:"numeric",month:"short"})}`;
}

function ultimaActualizacionV195(){
    const el=document.getElementById("ultimaActualizacionV195");
    if(!el)return;

    let fecha=new Date(),prefijo="Actualizado";

    try{
        const sync=almacenamiento.leer(STORAGE_KEYS.ultimaSyncOneDrive,null);

        if(sync){
            const d=new Date(sync);
            if(!Number.isNaN(d.getTime())){fecha=d;prefijo="Sincronizado";}
        }else{
            const regs=Array.isArray(estado?.registros)?estado.registros:[];
            const ultima=regs
                .map(r=>new Date(r?.modificadoEn||r?.creadoEn||r?.fecha||0))
                .filter(d=>!Number.isNaN(d.getTime()))
                .sort((a,b)=>b-a)[0];

            if(ultima){fecha=ultima;prefijo="Guardado";}
        }
    }catch(e){}

    el.textContent=textoHaceV195(fecha,prefijo);
    el.title=prefijo==="Sincronizado"?"Última sincronización con OneDrive":prefijo==="Guardado"?"Último cambio guardado en este dispositivo":"";
}

window.addEventListener("miServicio:estadoSyncV190",()=>{
    setTimeout(ultimaActualizacionV195,120);
});

window.addEventListener("miServicio:registroGuardadoV188",()=>{
    setTimeout(ultimaActualizacionV195,100);
});

// =========================================================
// V195 · ESTADOS VACÍOS MÁS AMABLES
// =========================================================
function aplicarEstadosVaciosV195(){
    const registros=Array.isArray(estado?.registros)?estado.registros:[];

    const historial=document.getElementById("vista-historial");
    if(historial){
        let vacio=historial.querySelector(".estado-vacio-v195");

        if(!registros.length){
            if(!vacio){
                vacio=document.createElement("div");
                vacio.className="estado-vacio-v195";
                vacio.innerHTML=
                    `<span class="estado-vacio-icono-v195">📝</span>`+
                    `<strong>Aún no hay actividad</strong>`+
                    `<small>Cuando registres tiempo, aparecerá aquí.</small>`;
                historial.appendChild(vacio);
            }
        }else{
            vacio?.remove();
        }
    }

    const stats=document.getElementById("vista-estadisticas");
    if(stats){
        let vacio=stats.querySelector(".estado-vacio-v195");

        if(!registros.length){
            if(!vacio){
                vacio=document.createElement("div");
                vacio.className="estado-vacio-v195";
                vacio.innerHTML=
                    `<span class="estado-vacio-icono-v195">📊</span>`+
                    `<strong>Todavía no hay estadísticas</strong>`+
                    `<small>Se irán formando a medida que registres actividad.</small>`;
                stats.appendChild(vacio);
            }
        }else{
            vacio?.remove();
        }
    }
}

document.addEventListener("DOMContentLoaded",()=>{
    setTimeout(()=>{
        saludoDinamicoV195();
        ultimaActualizacionV195();
        aplicarEstadosVaciosV195();
    },180);

    setInterval(ultimaActualizacionV195,60000);
});

window.addEventListener("miServicio:registroGuardadoV188",()=>{
    setTimeout(aplicarEstadosVaciosV195,100);
});

// V197 · Resumen compacto y color por actividad, sin cambiar registros.
function datosHoyCompactoV197(registros=[],planes=[],eventos=[]){
 const activos=registros.length?registros:planes;
 const minutosRegistro=r=>r.minutosTotales!=null?Number(r.minutosTotales)||0:Number(r.minutos)||0;
 const minutos=registros.length?registros.reduce((s,r)=>s+minutosRegistro(r),0):planes.reduce((s,p)=>s+minutosPlanificadosV141(p),0);
 const tipos=[...new Set(activos.map(r=>String(r.tipo||r.actividad||"ministerio").toLowerCase()))];
 const mapa={ministerio:["Ministerio","📖"],ldc:["LDC","🛠️"],asambleas:["Asamblea","🎤"],asamblea:["Asamblea","🎤"],otras:[nombreActividad("otras"),"✨"]};
 const tipo=tipos.length===1?tipos[0]:tipos.length>1?"mixto":"";
 const companeros=[...new Set(activos.map(r=>String(r.companero||r.acompanante||"").trim()).filter(Boolean))];
 const partes=[];
 if(activos.length){
  if(minutos>0)partes.push(formatearTiempo(minutos)+(registros.length?"":" previstas"));
  partes.push(tipos.map(t=>mapa[t]?.[0]||t).join(" + "));
  if(companeros.length===1)partes.push("con "+companeros[0]);
  else if(companeros.length>1)partes.push("con "+companeros.length+" acompañantes");
 }else if(eventos.length){partes.push(eventos[0].titulo||"Evento de hoy");}
 else partes.push("Sin actividad planificada");
 return {texto:"Hoy: "+partes.join(" · "),tipo,icono:mapa[tipo]?.[1]||"📅"};
}

function estadoVacioV197(icono,texto){
 const box=document.createElement("div");box.className="estado-vacio-compacto-v197";
 const imagen=document.createElement("span");imagen.setAttribute("aria-hidden","true");imagen.textContent=icono;
 const mensaje=document.createElement("span");mensaje.textContent=texto;
 box.append(imagen,mensaje);return box;
}

function refrescarResumenMensualV198(){
 const input=document.getElementById("mesResumenV143");
 if(!input)return;
 if(!/^\d{4}-\d{2}$/.test(input.value))input.value=claveMesV143(new Date());
 const [y,m]=input.value.split("-").map(Number);
 pintarResumenMensualV143(new Date(y,m-1,1));
}
document.addEventListener("click",e=>{
 if(e.target.closest?.('[data-vista="estadisticas"]'))setTimeout(refrescarResumenMensualV198,40);
});
window.addEventListener("miServicio:estadoSyncV190",()=>setTimeout(refrescarResumenMensualV198,100));
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&estado.vistaActual==="estadisticas"){refrescarResumenMensualV198();actualizarComparacionMesesV202();}});

// V200 · Mantener el saludo al día al regresar a la app.
document.addEventListener("visibilitychange",()=>{
 if(document.visibilityState==="visible")saludoDinamicoV195();
});
setInterval(saludoDinamicoV195,60000);

// V260 · Preferencia visual local: no cambia registros, objetivos ni cómputos.
var datosGraficoPersonalV260=null;
const ESTILOS_GRAFICO_V260=["mosaico","burbujas","aurora","anillos","donut","barras","corazones","arcos","quesitos"];
function leerEstiloGraficoV260(){
    try{const estilo=localStorage.getItem("miServicio.estiloGraficoInicio");return ESTILOS_GRAFICO_V260.includes(estilo)?estilo:"burbujas";}catch(e){return "burbujas";}
}
/* Evolution 05 · Mosaico. Solo representa los minutos reales del mes. */
function datosMosaicoE05(actividades){
    const tipos=["ministerio","ldc","asambleas","otras"];
    const coloresBase={ministerio:"#3478f6",ldc:"#ed8abb",asambleas:"#f5a623",otras:"#9a80e8"};
    const preferencias=(window.caMapa27715||(x=>x))(coloresBase);
    const filas=actividades.filter(a=>tipos.includes(a.tipo)).map(a=>{
        const m=Number(a.minutos),c=preferencias[a.tipo];
        return {tipo:a.tipo,nombre:String(a.nombre||a.tipo),minutos:Number.isFinite(m)&&m>0?m:0,
          color:/^#[0-9a-f]{6}$/i.test(c)?c:coloresBase[a.tipo]};
    });
    const total=filas.reduce((s,a)=>s+a.minutos,0);
    return {total,filas:filas.map(a=>({...a,porcentaje:total?a.minutos/total*100:0}))};
}
function crearMosaicoE05(actividades){
    const {total,filas}=datosMosaicoE05(actividades);
    const barra=filas.filter(a=>a.minutos>0).map(a=>`<i style="--mc:${a.color};flex:${a.porcentaje}"></i>`).join("");
    const tarjetas=filas.map(a=>{
        const nombre=textoArcosV260(a.nombre),tiempo=formatearTiempo(a.minutos),pct=Math.round(a.porcentaje);
        const acceso=a.minutos>0?`role="button" tabindex="0" data-actividad-inicio="${a.tipo}" aria-label="Ver registros de ${nombre}: ${tiempo}, ${pct}%"`:"";
        return `<div class="mosaico-pieza-e05" style="--mc:${a.color}" ${acceso}><div class="mosaico-fila-e05"><i aria-hidden="true"></i><span>${nombre}</span><small>${pct}%</small></div><strong>${tiempo}</strong><div class="mosaico-pista-e05" aria-hidden="true"><i style="width:${a.porcentaje}%"></i></div></div>`;
    }).join("");
    return `<div class="mosaico-e05" role="group" aria-label="Tiempo registrado este mes: ${formatearTiempo(total)}"><div class="mosaico-total-e05"><div><span>Este mes</span><strong>${formatearTiempo(total)}</strong></div><div class="mosaico-reparto-e05" aria-hidden="true">${barra}</div></div><div class="mosaico-rejilla-e05" data-cantidad="${filas.length}">${tarjetas}</div></div>`;
}
function crearGraficoPersonalV260(estilo,actividades){
    if(estilo==="mosaico")return crearMosaicoE05(actividades);
    if(estilo==="aurora")return crearGraficoAuroraV297(actividades);
    if(estilo==="quesitos")return crearGraficoQuesitosV260(actividades);
    if(estilo==="arcos")return crearGraficoArcosV260(actividades);
    const colores=(window.caMapa27715||(x=>x))({ministerio:"#3478f6",ldc:"#ed8abb",asambleas:"#f5a623",otras:"#9a80e8"});
    const total=actividades.reduce((s,a)=>s+a.minutos,0);
    if(!total&&estilo==="corazones")return `<div class="grafico-personal-v260 corazones-vacios-v260"><div class="corazon-globo-v260" style="--corazon:#c9d2df;--corazon-texto:var(--text-primary)">${svgCorazonV260()}<div class="corazon-datos-v260"><span>este mes</span><strong>0 min</strong></div></div><p>Tu actividad aparecerá aquí</p></div>`;
    if(!total)return '<div class="grafico-personal-v260 grafico-vacio-v260"><div class="grafico-total-v260"><strong>0 min</strong><span>este mes</span></div><p>Tu actividad aparecerá aquí</p></div>';
    const leyenda=actividades.map(a=>`<li style="--actividad:${colores[a.tipo]}"><i aria-hidden="true"></i><span>${textoArcosV260(a.nombre)}</span><strong>${formatearTiempo(a.minutos)}</strong><small>${Math.round(a.minutos/total*100)}%</small></li>`).join("");
    let dibujo="";
    if(estilo==="corazones"){
        const posiciones={1:[[50,17]],2:[[17,50],[83,50]],3:[[50,16],[18,78],[82,78]],4:[[50,16],[83,50],[50,84],[17,50]]}[actividades.length];
        dibujo=`<div class="corazones-orbita-v260"><div class="corazones-orbita-trazo-v260" aria-hidden="true"></div><div class="corazones-total-centro-v260"><strong>${formatearTiempo(total)}</strong><span>este mes</span></div>${actividades.map((a,i)=>`<div class="corazon-posicion-v260" style="--corazon-x:${posiciones[i][0]}%;--corazon-y:${posiciones[i][1]}%;--corazon-diametro:${(tamanoCorazonV260(a.minutos,actividades)*.34).toFixed(2)}%"><div class="corazon-globo-v260" role="button" tabindex="0" data-actividad-inicio="${a.tipo}" title="Ver registros del mes" aria-label="Ver registros de ${textoArcosV260(a.nombre)}: ${formatearTiempo(a.minutos)}" style="--corazon:${colores[a.tipo]};--corazon-texto:${a.tipo==="ministerio"?"#fff":"#182238"};--corazon-duracion:${4.8+i*.55}s;--corazon-retraso:${-i*1.2}s">${svgCorazonV260()}<div class="corazon-datos-v260"><span>${textoArcosV260(a.nombre)}</span><strong>${formatearTiempoCortoCalendario(a.minutos)}</strong><small>${Math.round(a.minutos/total*100)}%</small></div></div></div>`).join("")}</div>`;
    }else if(estilo==="barras"){
        dibujo=`<div class="grafico-total-barras-v260"><strong>${formatearTiempo(total)}</strong><span>este mes</span></div><div class="grafico-barras-v260">${actividades.map(a=>`<div style="--actividad:${colores[a.tipo]}"><div class="grafico-barra-titulo-v260"><span>${textoArcosV260(a.nombre)}</span><strong>${formatearTiempo(a.minutos)}</strong><small>${Math.round(a.minutos/total*100)}%</small></div><div class="grafico-barra-pista-v260"><span style="width:${a.minutos/total*100}%"></span></div></div>`).join("")}</div>`;
    }else{
        let acumulado=0;
        const prefijoTubo=idVolumenV260("tubo");let defsTubo="";
        const circulos=actividades.map((a,i)=>{
            const radio=estilo==="anillos"?100-i*17:92,c=2*Math.PI*radio,parte=a.minutos/total*c;
            const idTubo=prefijoTubo+"-"+i;
            defsTubo+=gradienteTuboV260(idTubo,colores[a.tipo],radio,estilo==="anillos"?12:30,120,120);
            const pista=estilo==="anillos"?`<circle cx="120" cy="120" r="${radio}" class="grafico-pista-v260"/>`:"";
            const offset=estilo==="donut"?-acumulado:0;acumulado+=parte;
            return `${pista}<circle class="acabado-anillo-canto-v260" cx="120" cy="120" r="${radio}" stroke="${colores[a.tipo]}" stroke-dasharray="${parte} ${c-parte}" stroke-dashoffset="${offset}" stroke-linecap="${estilo==="anillos"?"round":"butt"}"/><circle class="volumen-tubo-cara-v260" style="--tubo-material:url(#${idTubo})" cx="120" cy="120" r="${radio}" stroke="${colores[a.tipo]}" stroke-dasharray="${parte} ${c-parte}" stroke-dashoffset="${offset}" stroke-linecap="${estilo==="anillos"?"round":"butt"}"/><circle class="acabado-anillo-brillo-v260" cx="120" cy="120" r="${radio}" stroke="#fff" stroke-dasharray="${parte} ${c-parte}" stroke-dashoffset="${offset}" stroke-linecap="${estilo==="anillos"?"round":"butt"}"/>`;
        }).join("");
        dibujo=`<div class="grafico-rueda-v260"><svg viewBox="0 0 240 240" aria-hidden="true" class="grafico-svg-v260 ${estilo}"><defs>${defsTubo}</defs>${estilo==="donut"?'<circle cx="120" cy="120" r="92" class="grafico-pista-v260"/>':""}${circulos}</svg><div class="grafico-total-v260"><strong>${formatearTiempo(total)}</strong><span>este mes</span></div></div>`;
    }
    return `<div class="grafico-personal-v260" role="group" aria-label="Actividad del mes: ${formatearTiempo(total)}">${dibujo}${!["barras","corazones"].includes(estilo)?`<ul class="grafico-leyenda-v260">${leyenda}</ul>`:""}</div>`;
}
function instalarEstilosGraficoV260(){
    const host=document.getElementById("estilosGraficoInicioV260");if(!host)return;
    const nombres={mosaico:"Mosaico",burbujas:"Burbujas 3D",aurora:"Aurora",anillos:"Anillos",donut:"Donut",barras:"Barras",corazones:"Corazones",arcos:"Arcos 3D",quesitos:"Quesitos 3D"};
    const ejemplos=[{tipo:"ministerio",nombre:"Ministerio",minutos:180},{tipo:"ldc",nombre:"LDC",minutos:120},{tipo:"asambleas",nombre:"Asambleas",minutos:60}];
    ESTILOS_GRAFICO_V260.forEach(estilo=>{
        const boton=document.createElement("button");boton.type="button";boton.dataset.estilo=estilo;
        boton.setAttribute("aria-label",`Elegir ${nombres[estilo]}`);boton.setAttribute("aria-pressed",String(estilo===leerEstiloGraficoV260()));
        const mini=document.createElement("div");mini.className="grafico-preview-v260";mini.setAttribute("aria-hidden","true");
        mini.innerHTML=estilo==="corazones"?`<div class="preview-corazon-v260" style="--corazon:#ed8abb">${svgCorazonV260()}</div>`:estilo==="burbujas"?'<div class="preview-burbujas-v260"><i></i><i></i><i></i><i></i></div>':crearGraficoPersonalV260(estilo,ejemplos);
        mini.querySelectorAll("[tabindex]").forEach(n=>{n.removeAttribute("tabindex");n.removeAttribute("role");n.removeAttribute("data-actividad-inicio");});
        const texto=document.createElement("span");texto.textContent=nombres[estilo];boton.append(mini,texto);
        boton.addEventListener("click",()=>{
            const estado=document.getElementById("estadoEstiloGraficoV260");
            try{localStorage.setItem("miServicio.estiloGraficoInicio",estilo);}catch(e){estado.textContent="No se pudo guardar. Inténtalo de nuevo.";return;}
            host.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===boton)));
            if(datosGraficoPersonalV260)actualizarGraficoInicio(datosGraficoPersonalV260);
            estado.textContent="";
        });host.appendChild(boton);
    });
    document.getElementById("verGraficoInicioE05")?.addEventListener("click",()=>seleccionarVista("inicio"));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarEstilosGraficoV260,{once:true});else instalarEstilosGraficoV260();

function svgCorazonV260(){
    const id=idVolumenV260("corazon");
    return `<svg class="corazon-svg-v260" viewBox="0 0 160 148" aria-hidden="true" focusable="false"><defs><radialGradient id="${id}" cx="28%" cy="23%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".65"/><stop offset=".20" stop-color="#fff" stop-opacity=".18"/><stop offset=".47" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#10223c" stop-opacity=".19"/><stop offset="1" stop-color="#08162d" stop-opacity=".48"/></radialGradient></defs><path class="corazon-cuerda-v260" d="M80 125Q74 137 81 145"/><path class="corazon-forma-v260" d="M80 29C50-5 2 9 8 47C12 70 54 96 80 119C106 96 148 70 152 47C158 9 110-5 80 29Z"/><path class="volumen-corazon-v260" fill="url(#${id})" d="M80 29C50-5 2 9 8 47C12 70 54 96 80 119C106 96 148 70 152 47C158 9 110-5 80 29Z"/><path class="acabado-corazon-autor-v260" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3" d="M91 30C116 12 142 23 145 44"/><path class="acabado-corazon-v260" fill="none" stroke="#fff" stroke-width="3" opacity=".52" d="M16 46C10 16 49 5 77 33M88 29C113 10 143 21 145 43"/><path fill="#fff" opacity=".23" d="M18 40C17 16 47 12 63 27C44 18 28 27 24 45C22 51 18 47 18 40Z"/><path fill="#000" opacity=".08" d="M80 119C106 96 148 70 152 47C143 65 118 90 80 110C48 89 25 71 8 47C12 70 54 96 80 119Z"/><path fill="var(--corazon)" d="M80 119l-4 7h8z"/></svg>`;
}

// Misma escala acotada de las burbujas: más horas, más tamaño sin ocultar las cifras.
function tamanoCorazonV260(minutos,actividades){
    const valores=actividades.map(a=>a.minutos);
    const min=Math.min(...valores),max=Math.max(...valores);
    const proporcion=max===min?.5:(minutos-min)/(max-min);
    return Math.round(78+proporcion*22);
}

// V260 · Estilos de camino, siempre horizontal; preferencia local independiente.
const ESTILOS_CAMINO_V260={sendero:"Sendero suave",luz:"Camino de luz",pasarela:"Pasarela 3D",natural:"Sendero natural"};
function leerEstiloCaminoV260(){
    try{const estilo=localStorage.getItem("miServicio.estiloCaminoInicio");return Object.hasOwn(ESTILOS_CAMINO_V260,estilo)?estilo:"sendero";}catch(e){return "sendero";}
}
function aplicarEstiloCaminoV260(estilo){
    if(!Object.hasOwn(ESTILOS_CAMINO_V260,estilo))estilo="sendero";
    const inicio=document.getElementById("vista-inicio");if(inicio)inicio.dataset.camino=estilo;
}
function instalarEstilosCaminoV260(){
    aplicarEstiloCaminoV260(leerEstiloCaminoV260());
    const host=document.getElementById("estilosCaminoInicioV260");if(!host)return;
    Object.entries(ESTILOS_CAMINO_V260).forEach(([estilo,nombre])=>{
        const boton=document.createElement("button");boton.type="button";boton.dataset.camino=estilo;
        boton.setAttribute("aria-label",`Elegir ${nombre}`);boton.setAttribute("aria-pressed",String(estilo===leerEstiloCaminoV260()));
        const preview=document.createElement("span");preview.className="camino-preview-v260";preview.dataset.camino=estilo;preview.setAttribute("aria-hidden","true");
        const pista=document.createElement("i");pista.className="camino-muestra-v260";preview.appendChild(pista);
        const etiqueta=document.createElement("span");etiqueta.textContent=nombre;boton.append(preview,etiqueta);
        boton.addEventListener("click",()=>{
            const mensaje=document.getElementById("estadoEstiloCaminoV260");
            try{localStorage.setItem("miServicio.estiloCaminoInicio",estilo);}catch(e){mensaje.textContent="No se pudo guardar. Inténtalo de nuevo.";return;}
            aplicarEstiloCaminoV260(estilo);host.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===boton)));
            mensaje.textContent=`${nombre} seleccionado`;
        });host.appendChild(boton);
    });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarEstilosCaminoV260,{once:true});else instalarEstilosCaminoV260();

/* V260 · Volver al registro editado sin perder la posición. */
var retornoEdicionV260=null;
function tarjetaRegistroV260(id){
    return Array.from(document.querySelectorAll("#vista-historial .registro-card")).find(n=>n.dataset.registroId===String(id))||null;
}
function capturarRetornoEdicionV260(id){
    const tarjeta=tarjetaRegistroV260(id);
    retornoEdicionV260=estado.vistaActual==="historial"?{id,y:window.scrollY,arriba:tarjeta?.getBoundingClientRect().top??null,guardado:false}:null;
}
function restaurarRetornoEdicionV260(){
    const retorno=retornoEdicionV260;retornoEdicionV260=null;
    if(!retorno||estado.vistaActual!=="historial")return;
    const tarjeta=tarjetaRegistroV260(retorno.id);
    if(tarjeta){
        const mes=tarjeta.closest("details");if(mes)mes.open=true;
        const top=retorno.arriba===null?retorno.y:window.scrollY+tarjeta.getBoundingClientRect().top-retorno.arriba;
        window.scrollTo({top:Math.max(0,top),behavior:"instant"});
        tarjeta.querySelector(".boton-editar-registro")?.focus({preventScroll:true});
        if(retorno.guardado){tarjeta.classList.add("registro-recien-editado-v260");setTimeout(()=>tarjeta.classList.remove("registro-recien-editado-v260"),2200);}
    }else{window.scrollTo({top:retorno.y,behavior:"instant"});}
    if(retorno.guardado&&typeof avisoV202==="function")avisoV202("✓ Cambios guardados");
}
function limpiarCampoV260(campo){
    if(!campo?.id)return;
    const id=campo.id+"-ayuda-v260";
    document.getElementById(id)?.remove();campo.removeAttribute("aria-invalid");
    const descripciones=(campo.getAttribute("aria-describedby")||"").split(/\s+/).filter(x=>x&&x!==id);
    if(descripciones.length)campo.setAttribute("aria-describedby",descripciones.join(" "));else campo.removeAttribute("aria-describedby");
}
function indicarCampoV260(campo,texto){
    if(!campo?.id)return;
    limpiarCampoV260(campo);
    const ayuda=document.createElement("small");ayuda.id=campo.id+"-ayuda-v260";ayuda.className="error-campo-v260";ayuda.textContent=texto;
    campo.insertAdjacentElement("afterend",ayuda);campo.setAttribute("aria-invalid","true");
    campo.setAttribute("aria-describedby",[campo.getAttribute("aria-describedby"),ayuda.id].filter(Boolean).join(" "));
    if(["horasRegistro","minutosRegistro"].includes(campo.id)&&typeof mostrarTiempoExactoE05==="function")mostrarTiempoExactoE05(true);
    campo.focus();
}
function instalarPulidoV260(){
    for(const id of ["formRegistro","formEditarRegistro"]){
        const form=document.getElementById(id);if(!form)continue;
        form.addEventListener("submit",()=>form.querySelectorAll('[aria-invalid="true"]').forEach(limpiarCampoV260),true);
        form.addEventListener("input",e=>{if(e.target.matches("input,select,textarea"))limpiarCampoV260(e.target);});
        form.addEventListener("change",e=>{if(e.target.matches("input,select,textarea"))limpiarCampoV260(e.target);});
        form.addEventListener("invalid",e=>indicarCampoV260(e.target,e.target.validationMessage),true);
    }
    // Expose actual sync busy state, without creating another sync operation.
    const sync=document.getElementById("sincronizarCalendarioV176");
    if(sync){const estado=()=>sync.setAttribute("aria-busy",String(sync.disabled));new MutationObserver(estado).observe(sync,{attributes:true,attributeFilter:["disabled"]});estado();}
    let resize;
    window.addEventListener("resize",()=>{clearTimeout(resize);resize=setTimeout(resolverColisionesOrbitasV120,120);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarPulidoV260,{once:true});else instalarPulidoV260();

/* V260 · El tiempo real detrás del gráfico, sin tocar sus cifras. */
var datosClimaVisualV260=null;
function tipoFondoClimaV260(codigo,esDia){
    if(codigo===null||codigo===undefined||codigo==="")return "neutro";
    const c=Number(codigo);if(!Number.isInteger(c))return "neutro";
    if([0,1].includes(c))return (esDia===0||esDia==="0")?"noche":"sol";
    if(c===2)return (esDia===0||esDia==="0")?"nubes":"parcial";
    if(c===3)return "nubes";
    if([45,48].includes(c))return "niebla";
    if([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(c))return "lluvia";
    if([71,73,75,77,85,86].includes(c))return "nieve";
    return "neutro";
}
function fondoClimaActivoV260(){try{return localStorage.getItem("miServicio.fondoClimaInicio")!=="no";}catch(e){return true;}}
function pintarFondoClimaV260(t,tipo,esDia){
    let capa=t.querySelector(":scope > .clima-escena-v260");
    // Una sola capa meteorológica. Retirar restos de composiciones antiguas.
    t.querySelectorAll(".clima-escena-v260").forEach(n=>{if(n!==capa)n.remove()});
    if(!capa){
        capa=document.createElement("div");capa.className="clima-escena-v260";capa.setAttribute("aria-hidden","true");
        const rayos=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<line x1="${60+35*Math.cos(a)}" y1="${60+35*Math.sin(a)}" x2="${60+49*Math.cos(a)}" y2="${60+49*Math.sin(a)}"/>`;}).join("");
        capa.innerHTML=`<div class="clima-sol-visual-v260"><svg viewBox="0 0 120 120" focusable="false"><g>${rayos}</g><circle cx="60" cy="60" r="24"/></svg></div><div class="clima-luna-v260"></div><i class="clima-nube-v260 nube-a-v260"></i><i class="clima-nube-v260 nube-b-v260"></i><i class="clima-nube-v260 nube-c-v260"></i><div class="clima-gotas-v260">${Array.from({length:20},(_,i)=>`<i style="--x:${(i*37)%100}%;--y:${(i*53)%93}%;--retraso:${-(i%7)*.29}s;--duracion:${1.3+(i%4)*.28}s"></i>`).join("")}</div>`;
        t.insertBefore(capa,t.firstChild);
    }
    // Con nieve real se mantiene el cielo nublado; sin copos animados.
    capa.dataset.tiempo=tipo==="nieve"?"nubes":tipo;
    capa.toggleAttribute("data-noche",tipo==="noche"||esDia===0||esDia==="0");
    capa.hidden=!fondoClimaActivoV260()||tipo==="neutro";
}
function instalarFondoClimaV260(){
    const control=document.getElementById("fondoClimaInicioV260");if(!control)return;
    control.checked=fondoClimaActivoV260();
    control.addEventListener("change",()=>{
        try{localStorage.setItem("miServicio.fondoClimaInicio",control.checked?"si":"no");}catch(e){control.checked=fondoClimaActivoV260();return;}
        if(datosClimaVisualV260)aplicarAmbienteClima(datosClimaVisualV260.codigo,datosClimaVisualV260.esDia);
    });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarFondoClimaV260,{once:true});else instalarFondoClimaV260();

/* V260 · Accesos desde Inicio, calendario y planificación. */
var mesFiltroHistorialV260="";
function abrirActividadInicioV260(tipo){
    if(!["ministerio","ldc","asambleas","otras"].includes(tipo)||!actividadVisible(tipo))return;
    mesFiltroHistorialV260=claveMesV143(new Date());
    const buscar=document.getElementById("buscarHistorialV260");if(buscar)buscar.value="";
    seleccionarFiltroHistorial(tipo);seleccionarVista("historial");pintarContextoHistorialV260();
    animarOrigenActividadV260(tipo);
}
function pintarContextoHistorialV260(){
    const host=document.getElementById("contextoHistorialV260");if(!host)return;
    host.hidden=!mesFiltroHistorialV260;
    const texto=document.getElementById("textoContextoHistorialV260");
    if(mesFiltroHistorialV260)texto.textContent=`${estado.filtroHistorial==="todos"?"Todas las actividades":nombreActividad(estado.filtroHistorial)} · ${fechaDesdeISO(mesFiltroHistorialV260+"-01").toLocaleDateString("es-ES",{month:"long",year:"numeric"})}`;
}
function volverHistorialRecienteV260(){
    mesFiltroHistorialV260="";document.getElementById("buscarHistorialV260").value="";
    seleccionarFiltroHistorial("todos");pintarContextoHistorialV260();
    requestAnimationFrame(()=>{
        const hoy=fechaLocalISO(new Date());
        const tarjetas=Array.from(document.querySelectorAll("#vista-historial .registro-card"));
        const tarjeta=tarjetas.find(t=>t.dataset.registroFecha===hoy)||tarjetas[0];
        if(!tarjeta){avisoV202("Todavía no hay registros");return;}
        const mes=tarjeta.closest("details");if(mes)mes.open=true;
        tarjeta.scrollIntoView({block:"center",behavior:window.matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
        if(tarjeta.dataset.registroFecha!==hoy)avisoV202("Hoy no hay registros · Te mostramos el más reciente");
    });
}
function actualizarSugerenciaPlanV260(){
    const boton=document.getElementById("sugerenciaCompaneroV260");if(!boton)return;
    const fecha=document.getElementById("fechaRegistro").value;
    const raw=estado.agendaSalidas?.[fecha],plan=raw?normalizarAgendaDia(raw):null;
    const escrito=document.getElementById("companeroRegistro").value.trim();
    const nombre=String(plan?.companero||"").trim().slice(0,80);
    const visible=Boolean(nombre&&!escrito&&plan.tipo===document.getElementById("tipoRegistro").value&&actividadVisible(plan.tipo));
    boton.hidden=!visible;boton.textContent=visible?`Usar acompañante previsto: ${nombre}`:"";
    boton.dataset.nombre=visible?nombre:"";
}
function textoCalendarioV260(texto){return String(texto||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();}
function buscarCalendarioV260(consulta){
    const q=textoCalendarioV260(consulta);if(!q)return [];
    const fechas=new Set();
    (estado.registros||[]).filter(r=>actividadVisible(r.tipo)).forEach(r=>fechas.add(String(r.fecha).slice(0,10)));
    Object.keys(estado.agendaSalidas||{}).forEach(f=>fechas.add(f));
    (window.MiServicioEventosCalendario?.listar()||[]).forEach(e=>fechas.add(e.fecha));
    const resultados=[];
    [...fechas].filter(f=>/^\d{4}-\d{2}-\d{2}$/.test(f)).sort().forEach(fecha=>{
        const etiqueta=fechaDesdeISO(fecha).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
        const filas=entradasAgendaV260(fecha).filter(f=>(f.tipo==="evento"||actividadVisible(f.tipo))&&textoCalendarioV260([fecha,etiqueta,f.titulo,f.detalle,f.hora].join(" ")).includes(q));
        if(filas.length)resultados.push({fecha,etiqueta,filas});
    });return resultados;
}
var limiteBusquedaCalendarioV260=20;
function pintarBusquedaCalendarioV260(){
    const input=document.getElementById("buscarCalendarioV260"),host=document.getElementById("resultadosCalendarioV260");if(!input||!host)return;
    const consulta=input.value.trim();host.replaceChildren();host.hidden=!consulta;if(!consulta)return;
    const resultados=buscarCalendarioV260(consulta);
    const estadoBusqueda=document.createElement("p");estadoBusqueda.className="busqueda-calendario-estado-v260";
    estadoBusqueda.setAttribute("role","status");estadoBusqueda.textContent=resultados.length?`${resultados.length} día${resultados.length===1?"":"s"} con coincidencias`:"No hay coincidencias";host.appendChild(estadoBusqueda);
    resultados.slice(0,limiteBusquedaCalendarioV260).forEach(r=>{
        const boton=document.createElement("button");boton.type="button";boton.className="resultado-calendario-v260";
        const fecha=document.createElement("strong");fecha.textContent=r.etiqueta;
        const detalle=document.createElement("span");detalle.textContent=r.filas.map(f=>[f.hora,f.titulo,f.detalle].filter(Boolean).join(" · ")).join(" / ");boton.append(fecha,detalle);
        boton.addEventListener("click",()=>{
            const d=fechaDesdeISO(r.fecha);referenciaCalendarioV260=new Date(d.getFullYear(),d.getMonth(),1,12);diaSeleccionadoV260=r.fecha;
            actualizarCalendarioInicio();abrirDetalleDiaV260(d.getDate(),d.getMonth(),d.getFullYear(),(estado.registros||[]).filter(reg=>String(reg.fecha).slice(0,10)===r.fecha));
        });host.appendChild(boton);
    });
    if(resultados.length>limiteBusquedaCalendarioV260){const mas=document.createElement("button");mas.type="button";mas.className="boton-secundario";mas.textContent="Ver más resultados";mas.onclick=()=>{limiteBusquedaCalendarioV260+=20;pintarBusquedaCalendarioV260();};host.appendChild(mas);}
}
function instalarAccesosV260(){
    const grafico=document.getElementById("graficoInicio");
    const abrir=e=>{const objetivo=e.target.closest("[data-actividad-inicio]");if(!objetivo)return;if(e.type==="keydown"&&!["Enter"," "].includes(e.key))return;e.preventDefault();abrirActividadInicioV260(objetivo.dataset.actividadInicio);};
    grafico?.addEventListener("click",abrir);grafico?.addEventListener("keydown",abrir);
    document.getElementById("historialHoyV260")?.addEventListener("click",volverHistorialRecienteV260);
    document.getElementById("quitarContextoHistorialV260")?.addEventListener("click",()=>{mesFiltroHistorialV260="";seleccionarFiltroHistorial("todos");pintarContextoHistorialV260();});
    const boton=document.createElement("button");boton.type="button";boton.id="sugerenciaCompaneroV260";boton.className="sugerencia-plan-v260";boton.hidden=true;
    boton.addEventListener("click",()=>{actualizarSugerenciaPlanV260();if(!boton.dataset.nombre)return;document.getElementById("companeroRegistro").value=boton.dataset.nombre;actualizarRegistrarV203();guardarBorradorV260();});
    document.getElementById("companeroRegistro")?.insertAdjacentElement("afterend",boton);actualizarSugerenciaPlanV260();
    document.getElementById("buscarCalendarioV260")?.addEventListener("input",()=>{limiteBusquedaCalendarioV260=20;pintarBusquedaCalendarioV260();});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarAccesosV260,{once:true});else instalarAccesosV260();

/* V260 · Continuidad visual y deshacer una edición concreta. */
var actividadGuardadaPendienteV260=null;
function reducirMovimientoV260(){return window.matchMedia("(prefers-reduced-motion:reduce)").matches;}
function animarOrigenActividadV260(tipo){
    const colores=(window.caMapa27715||(x=>x))({ministerio:"#3478f6",ldc:"#ed8abb",asambleas:"#f5a623",otras:"#9a80e8"});
    const vista=document.getElementById("vista-historial");if(!vista)return;
    vista.style.setProperty("--actividad-origen",colores[tipo]||"#3478f6");
    vista.classList.remove("entrada-actividad-v260");void vista.offsetWidth;
    vista.classList.add("entrada-actividad-v260");
    setTimeout(()=>vista.classList.remove("entrada-actividad-v260"),650);
}
function recordarActividadGuardadaV260(registro){
    if(!registro||!registro.id||!String(registro.fecha).startsWith(claveMesV143(new Date())+"-"))return;
    if(!actividadGuardadaPendienteV260)actividadGuardadaPendienteV260={tipos:new Set(),desde:document.getElementById("animalProgreso")?.style.left||""};
    actividadGuardadaPendienteV260.tipos.add(registro.tipo);
    if(estado.vistaActual==="inicio")requestAnimationFrame(animarActividadGuardadaV260);
}
function animarActividadGuardadaV260(){
    const pendiente=actividadGuardadaPendienteV260;
    if(!pendiente||estado.vistaActual!=="inicio")return;
    actividadGuardadaPendienteV260=null;
    if(reducirMovimientoV260())return;
    const grafico=document.getElementById("graficoInicio");if(!grafico)return;
    let animados=0;
    grafico.querySelectorAll("[data-actividad-inicio]").forEach(n=>{
        if(pendiente.tipos.has(n.dataset.actividadInicio)&&typeof n.animate==="function"){
            n.animate([{scale:".97",filter:"brightness(1.03)"},{scale:"1.015",filter:"brightness(1.01)"},{scale:"1",filter:"brightness(1)"}],{duration:340,easing:"cubic-bezier(.2,.75,.25,1)"});animados++;
        }
    });
    const total=grafico.querySelector(".orbita-centro>strong,.grafico-total-v260>strong,.grafico-total-barras-v260>strong,.corazones-total-centro-v260>strong,.mosaico-total-e05 strong");
    if(total&&typeof total.animate==="function")total.animate([{opacity:.85},{opacity:1}],{duration:260,easing:"ease-out"});
    else if(!animados&&typeof grafico.animate==="function")grafico.animate([{opacity:.85},{opacity:1}],{duration:260,easing:"ease-out"});
    const personaje=document.getElementById("animalProgreso");
    if(personaje&&pendiente.desde&&personaje.style.left!==pendiente.desde&&typeof personaje.animate==="function"){
        personaje.animate([{left:pendiente.desde},{left:personaje.style.left}],{duration:750,easing:"cubic-bezier(.2,.75,.25,1)"});
    }
}
window.addEventListener("miServicio:registroGuardadoV188",e=>recordarActividadGuardadaV260(e.detail?.registro));
function firmaEdicionV260(registro){
    if(!registro)return "";
    return JSON.stringify(Object.fromEntries(Object.entries(registro).filter(([k])=>k!=="sincronizacion").sort(([a],[b])=>a.localeCompare(b))));
}
function deshacerEdicionV260(antes,despues,vence){
    if(Date.now()>vence){avisoV202("El plazo para deshacer ha terminado");return false;}
    const indice=estado.registros.findIndex(r=>r.id===despues.id);
    if(indice<0||firmaEdicionV260(estado.registros[indice])!==firmaEdicionV260(despues)){
        avisoV202("El registro ha cambiado. Se conservan los cambios más recientes.");return false;
    }
    const actual=estado.registros[indice],posicion=window.scrollY;
    estado.registros[indice]={...antes,modificadoEn:new Date().toISOString(),sincronizacion:{estado:"pendiente",ultimaSincronizacion:actual.sincronizacion?.ultimaSincronizacion||null}};
    if(!guardarRegistros()){estado.registros[indice]=actual;avisoV202("No se pudo deshacer. Inténtalo de nuevo.");return false;}
    actualizarTodaLaInterfaz();
    requestAnimationFrame(()=>{window.scrollTo({top:posicion,behavior:"instant"});avisoV202("✓ Edición deshecha");});return true;
}
function ofrecerDeshacerEdicionV260(antes,despues){
    const original=JSON.parse(JSON.stringify(antes)),guardado=JSON.parse(JSON.stringify(despues)),vence=Date.now()+10000;
    avisoV202("✓ Cambios guardados",()=>deshacerEdicionV260(original,guardado,vence));
}

/* V260 · Arcos con relieve y llamadas laterales, como la referencia. */
var secuenciaArcosV260=0;
function textoArcosV260(texto){return String(texto).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function puntoArcoV260(radio,grados){const a=grados*Math.PI/180;return {x:112+radio*Math.cos(a),y:155+radio*Math.sin(a)};}
function rutaArcoV260(radio,inicio,barrido){
    const a=puntoArcoV260(radio,inicio),b=puntoArcoV260(radio,inicio+barrido);
    return `M${a.x.toFixed(3)},${a.y.toFixed(3)} A${radio},${radio} 0 ${barrido>180?1:0} 1 ${b.x.toFixed(3)},${b.y.toFixed(3)}`;
}
function crearGraficoArcosV260(actividades){
    const colores=(window.caMapa27715||(x=>x))({ministerio:"#3478f6",ldc:"#ed8abb",asambleas:"#f5a623",otras:"#9a80e8"});
    const total=actividades.reduce((s,a)=>s+a.minutos,0);
    if(!total)return '<div class="grafico-personal-v260 grafico-vacio-v260"><div class="grafico-total-v260"><strong>0 min</strong><span>este mes</span></div><p>Tu actividad aparecerá aquí</p></div>';
    const prefijo="arcos-v260-"+(++secuenciaArcosV260);
    let defs=`<radialGradient id="${prefijo}-perla" cx=".25" cy=".15" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#edf4fc"/><stop offset="1" stop-color="#cbdff2"/></radialGradient>`,arcos="",llamadas="";
    actividades.forEach((a,i)=>{
        const color=colores[a.tipo],radio=64+i*13;
        const posicion=actividades.length===1?.5:i/(actividades.length-1);
        const angulo=-65+posicion*130,y=46+posicion*224;
        const porcentaje=a.minutos/total,barrido=porcentaje*260;
        const ruta=rutaArcoV260(radio,angulo,barrido),punto=puntoArcoV260(radio,angulo);
        const id=prefijo+"-"+i;
        const rgb=[1,3,5].map(n=>parseInt(color.slice(n,n+2),16));
        const claro="rgb("+rgb.map(v=>Math.round(v+(255-v)*.38)).join(",")+")";
        defs+=`<linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="${color}"/></linearGradient>`;
        defs+=gradienteTuboV260(id+"-material",color,radio,10,112,155);
        arcos+=`<path class="arco-pista-v260" d="${rutaArcoV260(radio,angulo,260)}"/><path class="arco-canto-v260" d="${ruta}" stroke="${color}" transform="translate(0 4)"/><path class="arco-superficie-v260" style="--tubo-material:url(#${id}-material)" d="${ruta}" stroke="url(#${id})"/><path class="arco-reflejo-v260" d="${ruta}" transform="translate(0 -2)"/>`;
        const nombre=textoArcosV260(a.nombre),tiempo=textoArcosV260(formatearTiempo(a.minutos));
        llamadas+=`<path class="arco-conector-v260" stroke="${color}" d="M${punto.x.toFixed(3)},${punto.y.toFixed(3)} L235,${y} H251"/><g role="button" tabindex="0" data-actividad-inicio="${a.tipo}" aria-label="Ver registros de ${nombre}: ${tiempo}" class="arco-llamada-v260"><rect class="arco-panel-v260" x="241" y="${y-27}" width="135" height="58" rx="12"/><ellipse cx="252" cy="${y}" rx="8" ry="8" fill="${color}"/><text class="arco-nombre-v260" x="267" y="${y-10}">${nombre}</text><text class="arco-horas-v260" x="267" y="${y+9}" fill="${color}">${tiempo}</text><text class="arco-porcentaje-v260" x="267" y="${y+25}">${Math.round(porcentaje*100)}%</text></g>`;
    });
    const totalTexto=textoArcosV260(formatearTiempo(total));
    return `<div class="grafico-arcos-v260"><svg class="arcos-svg-v260" viewBox="0 0 380 320" role="group" aria-label="Actividad mensual: ${totalTexto}"><defs>${defs}</defs><g aria-hidden="true">${arcos}<ellipse class="arcos-total-sombra-v260" cx="112" cy="160" rx="47" ry="47"/><ellipse class="arcos-total-v260" style="--total-perla:url(#${prefijo}-perla)" cx="112" cy="155" rx="47" ry="47"/><text class="arcos-total-etiqueta-v260" x="112" y="137">TOTAL</text><text class="arcos-total-horas-v260" x="112" y="159" style="font-size:${totalTexto.length>7?16:22}px">${totalTexto}</text><text class="arcos-total-etiqueta-v260" x="112" y="179">este mes</text></g>${llamadas}</svg></div>`;
}

/* V27697 · Estilo «Aurora»: anillos con degradados sobre un remolino de color. Mismos datos y mismos toques que los demás estilos. */
var secuenciaAuroraV297=0;
function crearGraficoAuroraV297(actividades){
    const colores=(window.caMapa27715||(x=>x))({ministerio:"#3478f6",ldc:"#ed8abb",asambleas:"#f5a623",otras:"#9a80e8"});
    const total=actividades.reduce((s,a)=>s+a.minutos,0);
    if(!total)return '<div class="grafico-personal-v260 grafico-vacio-v260"><div class="grafico-total-v260"><strong>0 min</strong><span>este mes</span></div><p>Tu actividad aparecerá aquí</p></div>';
    const pre="aurora-v297-"+(++secuenciaAuroraV297);
    const claro=c=>{const rgb=[1,3,5].map(n=>parseInt(c.slice(n,n+2),16));return "rgb("+rgb.map(v=>Math.round(v+(255-v)*.5)).join(",")+")";};
    let defs="",anillos="",leyenda="";
    const cs=actividades.map(a=>colores[a.tipo]||"#3478f6");
    actividades.forEach((a,i)=>{
        const color=cs[i],radio=102-i*21,circ=2*Math.PI*radio,parte=a.minutos/total,largo=parte*circ;
        const ang=(-90+parte*360)*Math.PI/180,px=(120+Math.cos(ang)*radio).toFixed(2),py=(120+Math.sin(ang)*radio).toFixed(2);
        const nombre=textoArcosV260(a.nombre),tiempo=textoArcosV260(formatearTiempo(a.minutos)),pct=Math.round(parte*100);
        const siguiente=cs[(i+1)%cs.length];
        defs+=`<linearGradient id="${pre}-${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${claro(color)}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${siguiente}"/></linearGradient>`;
        anillos+=`<g class="aurora-anillo-v297" role="button" tabindex="0" data-actividad-inicio="${a.tipo}" aria-label="Ver registros de ${nombre}: ${tiempo}" style="--i:${i}"><circle class="aurora-pista-v297" cx="120" cy="120" r="${radio}"/><circle class="aurora-arco-v297" cx="120" cy="120" r="${radio}" stroke="url(#${pre}-${i})" stroke-dasharray="${largo.toFixed(2)} ${(circ-largo).toFixed(2)}" transform="rotate(-90 120 120)"/><circle class="aurora-punta-v297" cx="${px}" cy="${py}" r="3.4"/><circle class="aurora-toque-v297" cx="120" cy="120" r="${radio}"/></g>`;
        leyenda+=`<li role="button" tabindex="0" data-actividad-inicio="${a.tipo}" aria-label="Ver registros de ${nombre}: ${tiempo}" style="--actividad:${color}"><i aria-hidden="true"></i><span>${nombre}</span><strong>${tiempo}</strong><small>${pct}%</small></li>`;
    });
    const cono=cs.concat(cs[0]).join(",");
    return `<div class="grafico-personal-v260 aurora-v297" role="group" aria-label="Actividad del mes: ${textoArcosV260(formatearTiempo(total))}"><div class="aurora-disco-v297"><i class="aurora-giro-v297 g1" aria-hidden="true" style="background-image:conic-gradient(from 0deg,${cono})"></i><i class="aurora-giro-v297 g2" aria-hidden="true" style="background-image:conic-gradient(from 90deg,${cs.slice().reverse().concat(cs[cs.length-1]).join(",")})"></i><svg class="aurora-svg-v297" viewBox="0 0 240 240"><defs>${defs}</defs>${anillos}</svg><div class="aurora-centro-v297" role="group" aria-label="Total del mes"><strong>${textoArcosV260(formatearTiempo(total))}</strong><span>este mes</span></div></div><ul class="aurora-leyenda-v297">${leyenda}</ul></div>`;
}

/* V260 · Quesitos escalonados con total delantero, sin porcentajes. */
var secuenciaQuesitosV260=0;
function puntoQuesitoV260(r,angulo,cx,cy){const a=angulo*Math.PI/180;return {x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r*.9};}
function sectorQuesitoV260(r,inicio,fin,cx,cy){
    const a=puntoQuesitoV260(r,inicio,cx,cy),b=puntoQuesitoV260(r,fin,cx,cy);
    return `M${cx.toFixed(3)},${cy.toFixed(3)} L${a.x.toFixed(3)},${a.y.toFixed(3)} A${r},${(r*.9).toFixed(3)} 0 ${fin-inicio>180?1:0} 1 ${b.x.toFixed(3)},${b.y.toFixed(3)} Z`;
}
function crearGraficoQuesitosV260(actividades){
    const total=actividades.reduce((s,a)=>s+a.minutos,0);
    if(!total)return '<div class="grafico-personal-v260 grafico-vacio-v260"><div class="grafico-total-v260"><strong>0 min</strong><span>este mes</span></div><p>Tu actividad aparecerá aquí</p></div>';
    const colores=(window.caMapa27715||(x=>x))({ministerio:"#3478f6",ldc:"#ed8abb",asambleas:"#f5a623",otras:"#9a80e8"});
    const prefijo="quesitos-v260-"+(++secuenciaQuesitosV260),valores=actividades.map(a=>a.minutos),min=Math.min(...valores),max=Math.max(...valores);
    let defs="",piezas="";
    const parte=252/actividades.length;
    actividades.forEach((a,i)=>{
        const inicio=110+i*parte,fin=inicio+parte-3,medio=(inicio+fin)/2,rad=medio*Math.PI/180;
        const radio=Math.round(108+(max===min?.5:(a.minutos-min)/(max-min))*40);
        const cx=180+Math.cos(rad)*4,cy=165+Math.sin(rad)*4;
        const d=sectorQuesitoV260(radio,inicio,fin,cx,cy),color=colores[a.tipo],id=prefijo+"-"+i;
        const rgb=[1,3,5].map(n=>parseInt(color.slice(n,n+2),16));
        const claro="rgb("+rgb.map(v=>Math.round(v+(255-v)*.3)).join(",")+")";
        const oscuro="rgb("+rgb.map(v=>Math.round(v*.62)).join(",")+")";
        defs+=`<linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${color}"/></linearGradient>`;
        defs+=gradienteCaraV260(id+"-material",color);
        const p=puntoQuesitoV260(radio*.67,medio,cx,cy);
        piezas+=`<g class="quesito-actividad-v260" role="button" tabindex="0" data-actividad-inicio="${a.tipo}" aria-label="Ver registros de ${textoArcosV260(a.nombre)}: ${textoArcosV260(formatearTiempo(a.minutos))}"><path class="quesito-canto-v260" d="${d}" fill="${oscuro}" transform="translate(0 11)"/><path class="volumen-pared-v260" d="${paredQuesitoV260(radio,inicio,fin,cx,cy,20)}" fill="${oscuro}"/><path class="quesito-cara-v260" style="--cara-material:url(#${id}-material)" d="${d}" fill="url(#${id})"/><path class="acabado-quesito-v260" d="${d}" fill="none" stroke="#fff" stroke-opacity=".48" stroke-width="2"/><g class="quesito-texto-v260" fill="${a.tipo==="ministerio"?"#fff":"#172638"}"><text x="${p.x.toFixed(3)}" y="${(p.y-7).toFixed(3)}" class="quesito-nombre-v260">${textoArcosV260(a.nombre)}</text><text x="${p.x.toFixed(3)}" y="${(p.y+14).toFixed(3)}" class="quesito-horas-v260">${textoArcosV260(formatearTiempoCortoCalendario(a.minutos))}</text></g></g>`;
    });
    const medio=64,rad=medio*Math.PI/180,cx=180+Math.cos(rad)*9,cy=165+Math.sin(rad)*9;
    const d=sectorQuesitoV260(155,20,108,cx,cy),p=puntoQuesitoV260(102,medio,cx,cy);
    const totalTexto=textoArcosV260(formatearTiempo(total));
    defs+=`<linearGradient id="${prefijo}-total" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d3e7fa"/></linearGradient>`;
    return `<div class="grafico-quesitos-v260"><svg class="quesitos-svg-v260" viewBox="0 0 360 345" role="group" aria-label="Actividad mensual: ${totalTexto}"><defs>${defs}</defs>${piezas}<g class="quesito-total-v260" aria-label="Total del mes: ${totalTexto}"><path class="quesito-total-canto-v260" d="${d}" fill="#8faecb" transform="translate(0 12)"/><path class="volumen-pared-v260" d="${paredQuesitoV260(155,20,108,cx,cy,22)}" fill="#82a5c9"/><path class="quesito-cara-v260" d="${d}" fill="url(#${prefijo}-total)"/><g class="quesito-texto-v260" fill="#172638"><text x="${p.x.toFixed(3)}" y="${(p.y-12).toFixed(3)}" class="quesito-nombre-v260">Total mes</text><text x="${p.x.toFixed(3)}" y="${(p.y+12).toFixed(3)}" class="quesito-total-horas-v260" style="font-size:${totalTexto.length>7?18:23}px">${totalTexto}</text></g></g></svg></div>`;
}

/* V260 · Ambientes completos, independientes del gráfico y del camino. */
const AMBIENTES_VISUALES_V260={esencial:{nombre:"Esencial",detalle:"Fondos limpios, sombras suaves y movimiento mínimo."},cristal:{nombre:"Cristal",detalle:"Tarjetas translúcidas, reflejos suaves y profundidad."},cielo:{nombre:"Cielo vivo",detalle:"Más ambiente en el fondo y protagonismo del tiempo."},escena:{nombre:"Escena 3D",detalle:"Cielo envolvente, base de cristal y luz que cambia con la hora."},autor:{nombre:"Escena de autor",detalle:"Luz coordinada, reflejos de tus actividades y composición equilibrada."},metal:{nombre:"Metal y cristal",detalle:"Todas las pestañas con metal cepillado, tarjetas de cristal y controles con relieve."}};
function leerAmbienteVisualV260(){
    try{const a=localStorage.getItem("miServicio.ambienteVisual");return Object.hasOwn(AMBIENTES_VISUALES_V260,a)?a:"cristal";}catch(e){return "cristal";}
}
function aplicarAmbienteVisualV260(ambiente){
    if(!Object.hasOwn(AMBIENTES_VISUALES_V260,ambiente))ambiente="cristal";
    document.body.dataset.ambiente=ambiente;
    actualizarEscena3DV260();
    const host=document.getElementById("ambientesVisualesV260");
    host?.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ambiente===ambiente)));
    const mensaje=document.getElementById("estadoAmbienteVisualV260");
    if(mensaje)mensaje.textContent=AMBIENTES_VISUALES_V260[ambiente].detalle+" Se guarda en este dispositivo.";
}
function guardarAmbienteVisualV260(ambiente){
    if(!Object.hasOwn(AMBIENTES_VISUALES_V260,ambiente))return false;
    try{localStorage.setItem("miServicio.ambienteVisual",ambiente);}catch(e){const mensaje=document.getElementById("estadoAmbienteVisualV260");if(mensaje)mensaje.textContent="No se pudo guardar. Inténtalo de nuevo.";return false;}
    aplicarAmbienteVisualV260(ambiente);return true;
}
function instalarAmbientesVisualesV260(){
    const host=document.getElementById("ambientesVisualesV260");if(!host)return;
    Object.entries(AMBIENTES_VISUALES_V260).forEach(([id,datos])=>{
        const boton=document.createElement("button");boton.type="button";boton.dataset.ambiente=id;
        boton.setAttribute("aria-label",datos.nombre+". "+datos.detalle);boton.title=datos.detalle;
        const mini=document.createElement("span");mini.className="ambiente-mini-v260 ambiente-mini-"+id+"-v260";mini.setAttribute("aria-hidden","true");
        mini.innerHTML='<i class="ambiente-mini-sol-v260"></i><i class="ambiente-mini-globo-v260"></i><i class="ambiente-mini-globo-v260"></i><i class="ambiente-mini-tarjeta-v260"></i><i class="ambiente-mini-linea-v260"></i>';
        const nombre=document.createElement("span");nombre.textContent=datos.nombre;boton.append(mini,nombre);
        boton.addEventListener("click",()=>guardarAmbienteVisualV260(id));host.appendChild(boton);
    });
    aplicarAmbienteVisualV260(leerAmbienteVisualV260());
}
window.addEventListener("storage",e=>{if(e.key==="miServicio.ambienteVisual")aplicarAmbienteVisualV260(leerAmbienteVisualV260());});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarAmbientesVisualesV260,{once:true});else instalarAmbientesVisualesV260();

const FIRMAS_COLOR_V260={"oceano":{"nombre":"Azul océano","base":"#2864d7","luz":"#80b3ff","rgb":"40,100,215"},"salvia":{"nombre":"Verde salvia","base":"#357451","luz":"#8dccaa","rgb":"53,116,81"},"lavanda":{"nombre":"Lavanda","base":"#7752b9","luz":"#c2a8f3","rgb":"119,82,185"},"rosa":{"nombre":"Rosa suave","base":"#b64c79","luz":"#efa7c7","rgb":"182,76,121"},"ambar":{"nombre":"Ámbar","base":"#9a651b","luz":"#f1c47d","rgb":"154,101,27"}};

function leerFirmaColorV260(){
    try{const id=localStorage.getItem("miServicio.firmaColor");return Object.hasOwn(FIRMAS_COLOR_V260,id)?id:"oceano";}catch(e){return "oceano";}
}
function aplicarFirmaColorV260(id){
    if(!Object.hasOwn(FIRMAS_COLOR_V260,id))id="oceano";
    const firma=FIRMAS_COLOR_V260[id];document.body.dataset.firma=id;
    document.body.style.setProperty("--firma-base",firma.base);document.body.style.setProperty("--firma-luz",firma.luz);document.body.style.setProperty("--firma-rgb",firma.rgb);
    document.getElementById("firmasColorV260")?.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.firma===id)));
    const estado=document.getElementById("estadoFirmaColorV260");if(estado)estado.textContent=firma.nombre+" seleccionado. Los colores de las actividades se conservan.";
}
function guardarFirmaColorV260(id){
    if(!Object.hasOwn(FIRMAS_COLOR_V260,id))return false;
    try{localStorage.setItem("miServicio.firmaColor",id);}catch(e){const estado=document.getElementById("estadoFirmaColorV260");if(estado)estado.textContent="No se pudo guardar. Inténtalo de nuevo.";return false;}
    aplicarFirmaColorV260(id);return true;
}
function instalarFirmaColorV260(){
    const host=document.getElementById("firmasColorV260");if(!host)return;
    Object.entries(FIRMAS_COLOR_V260).forEach(([id,firma])=>{
        const boton=document.createElement("button");boton.type="button";boton.dataset.firma=id;boton.style.setProperty("--muestra-color",firma.base);
        boton.setAttribute("aria-label","Elegir "+firma.nombre);
        const muestra=document.createElement("i");muestra.setAttribute("aria-hidden","true");
        const nombre=document.createElement("span");nombre.textContent=firma.nombre;boton.append(muestra,nombre);
        boton.addEventListener("click",()=>guardarFirmaColorV260(id));host.appendChild(boton);
    });aplicarFirmaColorV260(leerFirmaColorV260());
}
window.addEventListener("storage",e=>{if(e.key==="miServicio.firmaColor")aplicarFirmaColorV260(leerFirmaColorV260());});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarFirmaColorV260,{once:true});else instalarFirmaColorV260();

/* V260 · Acabado independiente del gráfico, el ambiente y la firma. */
function leerAcabadoV260(){
    try{return localStorage.getItem("miServicio.acabadoGrafico")==="cristal"?"cristal":"clasico";}catch(e){return "clasico";}
}
function aplicarAcabadoV260(id){
    id=id==="cristal"?"cristal":"clasico";
    document.body.dataset.acabado=id;
    document.getElementById("acabadosGraficoV260")?.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.acabado===id)));
}
function guardarAcabadoV260(id){
    if(!["clasico","cristal"].includes(id))return false;
    const estado=document.getElementById("estadoAcabadoV260");
    try{localStorage.setItem("miServicio.acabadoGrafico",id);}catch(e){if(estado)estado.textContent="No se pudo guardar. Inténtalo de nuevo.";return false;}
    aplicarAcabadoV260(id);
    if(estado)estado.textContent=id==="cristal"?"Cristal: volumen redondeado, cantos profundos y luz realista.":"Clásico: el aspecto habitual de tus gráficos.";
    return true;
}
function instalarAcabadoV260(){
    const host=document.getElementById("acabadosGraficoV260");if(!host)return;
    host.replaceChildren();
    ["clasico","cristal"].forEach(id=>{
        const boton=document.createElement("button");boton.type="button";boton.dataset.acabado=id;
        boton.innerHTML='<span class="acabado-muestra-v260" aria-hidden="true"><i></i><i></i><i></i></span><strong>'+(id==="cristal"?"Cristal":"Clásico")+'</strong><small>'+(id==="cristal"?"Volumen y reflejos":"Aspecto habitual")+'</small>';
        boton.addEventListener("click",()=>guardarAcabadoV260(id));host.appendChild(boton);
    });
    aplicarAcabadoV260(leerAcabadoV260());
}
window.addEventListener("storage",e=>{if(e.key==="miServicio.acabadoGrafico"||e.key===null)aplicarAcabadoV260(leerAcabadoV260());});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarAcabadoV260,{once:true});else instalarAcabadoV260();

/* V260 · Escenario decorativo, sin sensores ni nuevas peticiones de red. */
function momentoEscenaV260(hora){
    return hora>=6&&hora<12?"manana":hora>=12&&hora<20?"tarde":"noche";
}
function actualizarEscena3DV260(){
    document.body.dataset.luzEscena=momentoEscenaV260(new Date().getHours());
    const tarjeta=document.querySelector("#vista-inicio .tarjeta-grafico-inicio");if(!tarjeta)return;
    tarjeta.querySelector(".escena-3d-v260")?.remove();
    actualizarReflejosAutorV260();
    requestAnimationFrame(componerAutorV260);
}
function realzarPiezaEscenaV260(evento){
    if(!["escena","autor","metal"].includes(document.body.dataset.ambiente)||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const pieza=evento.target.closest?.("#graficoInicio [data-actividad-inicio]");
    if(!pieza||typeof pieza.animate!=="function")return;
    const autor=document.body.dataset.ambiente==="autor";
    const fotogramas=autor?[{filter:"brightness(1)",translate:"0 0"},{filter:"brightness(1.12)",translate:"0 -3px"},{filter:"brightness(1)",translate:"0 0"}]:[{filter:"brightness(1)"},{filter:"brightness(1.18)"},{filter:"brightness(1)"}];
    pieza.animate(fotogramas,{duration:220,easing:"ease-out"});
}
function instalarEscena3DV260(){
    actualizarEscena3DV260();
    // Pointer feedback starts before the existing click opens the matching records.
    document.getElementById("graficoInicio")?.addEventListener("pointerdown",realzarPiezaEscenaV260);
    document.getElementById("graficoInicio")?.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")realzarPiezaEscenaV260(e);});
}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")actualizarEscena3DV260();});
window.MiServicioRendimiento.cada("escena-hora",()=>{if(["escena","autor","metal"].includes(document.body.dataset.ambiente))actualizarEscena3DV260();},60000,{vista:"inicio",alActivar:false});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarEscena3DV260,{once:true});else instalarEscena3DV260();

/* V260 · Geometría acotada: todas las piezas caben y el total conserva el centro. */
function planoAutorV260(ancho,alto,minutos){
    if(!ancho||!alto||!minutos.length)return null;
    const n=minutos.length,m=Math.min(ancho,alto),borde=6,gap=8,rc=Math.min(40,m*.11);
    const mayor=Math.max(...minutos),menor=Math.min(...minutos);
    const maxR=n===1?Math.min(72,m*.22):n===2?Math.min(66,m*.19):(m/2-rc-gap*2-borde)/2;
    const radios=minutos.map(v=>maxR*(mayor===menor?.9:.76+.24*(v-menor)/(mayor-menor)));
    const cx=ancho/2,cy=n===1?alto*.70:alto/2;
    const R=rc+Math.max(...radios)+gap;
    const angulos=n===1?[-90]:n===2?[-135,45]:Array.from({length:n},(_,i)=>-90+i*360/n);
    return {centro:{x:cx,y:cy,r:rc},piezas:radios.map((r,i)=>({x:cx+Math.cos(angulos[i]*Math.PI/180)*R,y:cy+Math.sin(angulos[i]*Math.PI/180)*R,r}))};
}
function actualizarReflejosAutorV260(){
    const tarjeta=document.querySelector("#vista-inicio .tarjeta-grafico-inicio");if(!tarjeta)return;
    const d=datosGraficoPersonalV260||{},tipos=["ministerio","ldc","asambleas","otras"];
    const valores=tipos.map(t=>actividadVisible(t)?Math.max(0,Number(d[t])||0):0),total=valores.reduce((a,b)=>a+b,0);
    tipos.forEach((t,i)=>tarjeta.style.setProperty("--reflejo-"+t,total?String((.10+.27*valores[i]/total)*(valores[i]>0?1:0)):"0"));
}
function componerAutorV260(){
    if(document.body.classList.contains("inicio-encajado-v260")){componerInicioEncajadoV260();return;}
    const grafico=document.getElementById("graficoInicio");if(!grafico)return;
    grafico.querySelectorAll('linearGradient').forEach(g=>{
        if(document.body.dataset.ambiente==="autor"){
            if(!g.hasAttribute('data-luz-autor')){g.setAttribute('data-luz-autor',JSON.stringify([g.getAttribute('x1'),g.getAttribute('x2')]));}
            g.setAttribute('x1','1');g.setAttribute('x2','0');
        }else if(g.hasAttribute('data-luz-autor')){
            const original=JSON.parse(g.getAttribute('data-luz-autor'));['x1','x2'].forEach((a,i)=>{if(original[i]===null)g.removeAttribute(a);else g.setAttribute(a,original[i]);});g.removeAttribute('data-luz-autor');
        }
    });
    if(document.body.dataset.ambiente!=="autor"){
        grafico.querySelectorAll('[data-composicion-autor]').forEach(n=>{
            ["left","top","width","height","min-height","max-width","--autor-horas"].forEach(p=>n.style.removeProperty(p));delete n.dataset.composicionAutor;
        });return;
    }
    const corazones=grafico.dataset.estilo==="corazones";
    const contenedor=grafico.querySelector(corazones?".corazones-orbita-v260":".orbita-grafico");if(!contenedor)return;
    const centro=contenedor.querySelector(corazones?".corazones-total-centro-v260":".orbita-centro");
    const nodos=[...contenedor.querySelectorAll(corazones?".corazon-posicion-v260":".orbita-actividad")];if(!centro||!nodos.length)return;
    const caja=contenedor.getBoundingClientRect();
    const minutos=nodos.map(n=>{const tipo=(corazones?n.querySelector('[data-actividad-inicio]'):n)?.dataset.actividadInicio;return Math.max(0,Number(datosGraficoPersonalV260?.[tipo])||0);});
    const plano=planoAutorV260(caja.width,caja.height,minutos);if(!plano)return;
    const colocar=(n,p)=>{n.dataset.composicionAutor="si";n.style.setProperty("left",p.x+"px","important");n.style.setProperty("top",p.y+"px","important");n.style.setProperty("width",p.r*2+"px","important");n.style.setProperty("max-width","none","important");};
    nodos.forEach((n,i)=>{colocar(n,plano.piezas[i]);if(!corazones){n.style.setProperty("height",plano.piezas[i].r*2+"px","important");const texto=n.querySelector(':scope > span:not(.sector-icono)')?.textContent||'';n.style.setProperty('--autor-horas',Math.max(11,Math.min(20,plano.piezas[i].r*1.7/(Math.max(1,texto.length)*.56)))+'px');}});
    colocar(centro,plano.centro);centro.style.setProperty("height",plano.centro.r*2+"px","important");centro.style.setProperty("min-height","0","important");
}
window.addEventListener("resize",()=>{if(document.body.dataset.ambiente==="autor")requestAnimationFrame(componerAutorV260);});

/* V260 · Materiales SVG locales: no imágenes, red ni cambios en los datos. */
var secuenciaVolumenV260;
function idVolumenV260(nombre){
    secuenciaVolumenV260=(Number(secuenciaVolumenV260)||0)+1;
    return "material-v260-"+nombre+"-"+secuenciaVolumenV260;
}
function tonoVolumenV260(hex,cambio){
    const rgb=[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16));
    return "rgb("+rgb.map(v=>Math.round(cambio>=0?v+(255-v)*cambio:v*(1+cambio))).join(",")+")";
}
function gradienteTuboV260(id,color,radio,ancho,cx,cy){
    const exterior=radio+ancho/2,interior=(radio-ancho/2)/exterior;
    const offset=f=>((interior+(1-interior)*f)*100).toFixed(3)+"%";
    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${exterior}"><stop offset="${offset(0)}" stop-color="${tonoVolumenV260(color,-.40)}"/><stop offset="${offset(.22)}" stop-color="${tonoVolumenV260(color,.42)}"/><stop offset="${offset(.53)}" stop-color="${color}"/><stop offset="${offset(1)}" stop-color="${tonoVolumenV260(color,-.32)}"/></radialGradient>`;
}
function gradienteCaraV260(id,color){
    return `<radialGradient id="${id}" cx="28%" cy="18%" r="96%"><stop offset="0" stop-color="${tonoVolumenV260(color,.47)}"/><stop offset=".42" stop-color="${tonoVolumenV260(color,.12)}"/><stop offset=".76" stop-color="${color}"/><stop offset="1" stop-color="${tonoVolumenV260(color,-.20)}"/></radialGradient>`;
}
function paredQuesitoV260(r,inicio,fin,cx,cy,profundidad){
    const a=puntoQuesitoV260(r,inicio,cx,cy),b=puntoQuesitoV260(r,fin,cx,cy),p=profundidad;
    const f=v=>Number(v).toFixed(3);
    let d=`M${f(cx)},${f(cy)} L${f(a.x)},${f(a.y)} L${f(a.x)},${f(a.y+p)} L${f(cx)},${f(cy+p)} Z M${f(cx)},${f(cy)} L${f(b.x)},${f(b.y)} L${f(b.x)},${f(b.y+p)} L${f(cx)},${f(cy+p)} Z`;
    for(let vuelta=Math.floor(inicio/360);vuelta<=Math.floor(fin/360);vuelta++){
        const i=Math.max(inicio,360*vuelta),j=Math.min(fin,360*vuelta+180);if(j<=i)continue;
        const u=puntoQuesitoV260(r,i,cx,cy),v=puntoQuesitoV260(r,j,cx,cy);
        d+=` M${f(u.x)},${f(u.y)} A${r},${f(r*.9)} 0 0 1 ${f(v.x)},${f(v.y)} L${f(v.x)},${f(v.y+p)} A${r},${f(r*.9)} 0 0 0 ${f(u.x)},${f(u.y+p)} Z`;
    }
    return d;
}

/* V260 · Medir el espacio real, sin recortar contenido ni bloquear el desplazamiento. */
var rafEncajeV260=0,bloqueoEncajeV260="";
function planoEncajeV260(ancho,alto,minutos){
    if(ancho<=0||alto<175||!minutos.length)return null;
    const n=minutos.length,m=Math.min(ancho,alto),rc=Math.max(22,Math.min(36,m*.11)),gap=6;
    const maxR=n===1?Math.min(66,m*.21):n===2?Math.min(58,m*.19):(m/2-rc-gap*2-4)/2;
    const mayor=Math.max(...minutos),menor=Math.min(...minutos),minR=Math.min(maxR,Math.max(22,maxR*.82));
    const radios=minutos.map(v=>menor===mayor?(minR+maxR)/2:minR+(maxR-minR)*(v-menor)/(mayor-menor));
    const cx=ancho/2,cy=n===1?alto*.69:alto/2,R=rc+Math.max(...radios)+gap;
    const angulos=n===1?[-90]:n===2?[-135,45]:Array.from({length:n},(_,i)=>-90+i*360/n);
    const piezas=radios.map((r,i)=>({x:cx+Math.cos(angulos[i]*Math.PI/180)*R,y:cy+Math.sin(angulos[i]*Math.PI/180)*R,r}));
    // Escalar y centrar el conjunto completo aprovecha el espacio libre de cada lado.
    const todos=[{x:cx,y:cy,r:rc},...piezas];
    const izquierda=Math.min(...todos.map(p=>p.x-p.r)),derecha=Math.max(...todos.map(p=>p.x+p.r));
    const arriba=Math.min(...todos.map(p=>p.y-p.r)),abajo=Math.max(...todos.map(p=>p.y+p.r));
    const escala=Math.min(1.42,(ancho-12)/(derecha-izquierda),(alto-12)/(abajo-arriba));
    const medioX=(izquierda+derecha)/2,medioY=(arriba+abajo)/2;
    const transformar=p=>({x:ancho/2+(p.x-medioX)*escala,y:alto/2+(p.y-medioY)*escala,r:p.r*escala});
    return {centro:transformar(todos[0]),piezas:piezas.map(transformar)};
}
function limpiarEncajeV260(){
    document.querySelectorAll('#graficoInicio [data-encaje-inicio]').forEach(n=>{
        ["left","top","width","height","max-width","min-height","--encaje-horas"].forEach(p=>n.style.removeProperty(p));
        delete n.dataset.encajeInicio;delete n.dataset.piezaMini;
    });
}
function componerInicioEncajadoV260(){
    if(!document.body.classList.contains("inicio-encajado-v260"))return;
    const g=document.getElementById("graficoInicio");if(!g)return;
    const corazones=g.dataset.estilo==="corazones";
    const box=g.querySelector(corazones?".corazones-orbita-v260":".orbita-grafico");
    const centro=box?.querySelector(corazones?".corazones-total-centro-v260":".orbita-centro");
    if(!box||!centro)return;
    const nodos=[...box.querySelectorAll(corazones?".corazon-posicion-v260":".orbita-actividad")],caja=box.getBoundingClientRect();
    const set=(n,p)=>{
        n.dataset.encajeInicio="si";
        for(const [k,v] of Object.entries({left:p.x+"px",top:p.y+"px",width:p.r*2+"px","max-width":"none"}))n.style.setProperty(k,v,"important");
    };
    if(!nodos.length){set(centro,{x:caja.width/2,y:caja.height/2,r:Math.min(50,caja.height*.3)});centro.style.setProperty("height",Math.min(100,caja.height*.6)+"px","important");return;}
    const minutos=nodos.map(n=>{const tipo=(corazones?n.querySelector('[data-actividad-inicio]'):n)?.dataset.actividadInicio;return Math.max(0,Number(datosGraficoPersonalV260?.[tipo])||0);});
    const plano=planoEncajeV260(caja.width,caja.height,minutos);if(!plano)return;
    nodos.forEach((n,i)=>{
        const p=plano.piezas[i];set(n,p);n.toggleAttribute("data-pieza-mini",p.r*2<64);
        if(!corazones){n.style.setProperty("height",p.r*2+"px","important");const texto=n.querySelector(':scope > span:not(.sector-icono)')?.textContent||'';n.style.setProperty('--encaje-horas',Math.max(12,Math.min(20,p.r*1.75/(Math.max(1,texto.length)*.55)))+'px');}
    });
    set(centro,plano.centro);centro.style.setProperty("height",plano.centro.r*2+"px","important");centro.style.setProperty("min-height","0","important");
}
function ajustarInicioPantallaV260(){
    rafEncajeV260=0;
    const body=document.body,inicio=document.getElementById("vista-inicio"),panel=document.getElementById("panelCalendarioInicio"),clima=document.getElementById("climaDetalleV260");
    const alto=window.visualViewport?.height||window.innerHeight,ancho=window.visualViewport?.width||window.innerWidth,clave=Math.round(ancho)+"x"+Math.round(alto);
    const editar=document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
    const expandido=panel&&!panel.classList.contains("oculto");
    const apto=inicio?.classList.contains("activa")&&ancho<=600&&alto>=600&&!expandido&&!clima?.open&&!document.getElementById("cierreMesInicioV260")?.open&&!editar&&!document.documentElement.hasAttribute("data-concentracion-v27645");
    const antes=body.classList.contains("inicio-encajado-v260");
    if(!apto||bloqueoEncajeV260===clave){
        body.classList.remove("inicio-encajado-v260");limpiarEncajeV260();if(antes)requestAnimationFrame(resolverColisionesOrbitasV120);return;
    }
    document.documentElement?.style.setProperty("--inicio-alto",alto+"px");body.style.setProperty("--inicio-alto",alto+"px");body.classList.add("inicio-encajado-v260");
    const nav=document.querySelector(".barra-navegacion"),pie=document.querySelector(".inicio-pie-v260");
    const rectNav=nav?.getBoundingClientRect();
    const alturaNav=rectNav?.height||60;
    const bordeNav=Number.isFinite(rectNav?.top)&&rectNav.top>0?Math.min(alto,rectNav.top):alto-alturaNav;
    body.style.setProperty("--inicio-zona-alto",Math.max(0,bordeNav)+"px");
    body.style.setProperty("--inicio-nav-alto",alturaNav+"px");
    body.style.setProperty("--inicio-pie-alto",(pie?pie.getBoundingClientRect().height:44)+"px");
    // Si el texto ampliado o un aviso necesita más altura, se conserva el flujo natural.
    const grafico=document.getElementById("graficoInicio");
    if((grafico?.getBoundingClientRect().height||0)<(grafico?.dataset.estilo==="mosaico"?210:175)||(pie?.getBoundingClientRect().bottom||0)>bordeNav-2||(document.getElementById("seccionObjetivoInicioV260")?.getBoundingClientRect().bottom||0)>bordeNav-2){
        bloqueoEncajeV260=clave;body.classList.remove("inicio-encajado-v260");limpiarEncajeV260();requestAnimationFrame(resolverColisionesOrbitasV120);return;
    }
    componerInicioEncajadoV260();
}
function programarEncajeV260(reintentar=false){
    if(reintentar)bloqueoEncajeV260="";
    if(!rafEncajeV260)rafEncajeV260=requestAnimationFrame(ajustarInicioPantallaV260);
}
function instalarEncajeInicioV260(){
    const inicio=document.getElementById("vista-inicio");if(!inicio)return;
    new MutationObserver(m=>{if(m.every(x=>{const n=x.target.nodeType===3?x.target.parentNode:x.target;return n&&n.closest&&n.closest("#rapidoV27675,[data-fin-v276]")}))return;programarEncajeV260(true)}).observe(inicio,{attributes:true,attributeFilter:["class","hidden","open"],childList:true,subtree:true});
    document.getElementById("climaDetalleV260")?.addEventListener("toggle",()=>programarEncajeV260(true));
    if(typeof ResizeObserver!=="undefined"){
        const ro=new ResizeObserver(()=>programarEncajeV260());
        document.querySelectorAll('.cabecera,.barra-navegacion,.inicio-pie-v260,#seccionObjetivoInicioV260').forEach(n=>ro.observe(n));
    }
    window.addEventListener("resize",()=>programarEncajeV260(true));
    window.visualViewport?.addEventListener("resize",()=>programarEncajeV260(true));
    document.addEventListener("focusin",()=>programarEncajeV260(true));document.addEventListener("focusout",()=>programarEncajeV260(true));
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)programarEncajeV260(true);});
    programarEncajeV260(true);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarEncajeInicioV260,{once:true});else instalarEncajeInicioV260();

/* V260 · Material personal local, independiente de la firma y los registros. */
const METALES_V260={plata:"Plata satinada",titanio:"Titanio",champan:"Champán"};
function leerMetalV260(){
    try{const id=localStorage.getItem("miServicio.acabadoMetal");return Object.hasOwn(METALES_V260,id)?id:"plata";}catch(e){return "plata";}
}
function aplicarMetalV260(id){
    if(!Object.hasOwn(METALES_V260,id))id="plata";
    document.body.dataset.metal=id;
    document.getElementById("acabadosMetalV260")?.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.metal===id)));
    const mensaje=document.getElementById("estadoMetalV260");
    if(mensaje)mensaje.textContent=METALES_V260[id]+" seleccionado. Se aplica al ambiente Metal y cristal; tu firma de color se conserva.";
}
function guardarMetalV260(id){
    if(!Object.hasOwn(METALES_V260,id))return false;
    try{localStorage.setItem("miServicio.acabadoMetal",id);}catch(e){const mensaje=document.getElementById("estadoMetalV260");if(mensaje)mensaje.textContent="No se pudo guardar. Inténtalo de nuevo.";return false;}
    aplicarMetalV260(id);return true;
}
function instalarMetalesV260(){
    const host=document.getElementById("acabadosMetalV260");if(!host)return;host.replaceChildren();
    const descripciones={plata:"Luz suave",titanio:"Gris profundo",champan:"Calidez discreta"};
    Object.entries(METALES_V260).forEach(([id,nombre])=>{
        const boton=document.createElement("button");boton.type="button";boton.dataset.metal=id;boton.setAttribute("aria-label","Elegir "+nombre);
        boton.innerHTML='<span class="metal-muestra-v260" aria-hidden="true"><i></i><i></i><i></i></span><strong>'+nombre+'</strong><small>'+descripciones[id]+'</small>';
        boton.addEventListener("click",()=>guardarMetalV260(id));host.appendChild(boton);
    });aplicarMetalV260(leerMetalV260());
}
window.addEventListener("storage",e=>{if(e.key==="miServicio.acabadoMetal"||e.key===null)aplicarMetalV260(leerMetalV260());});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarMetalesV260,{once:true});else instalarMetalesV260();

/* V260 · Iluminación compartida, sin tocar registros ni preferencias de color. */
const LUCES_V260={suave:"Suave",realzada:"Realzada"};
function leerLuzV260(){
    try{const id=localStorage.getItem("miServicio.intensidadLuz");return Object.hasOwn(LUCES_V260,id)?id:"suave";}catch(e){return "suave";}
}
function aplicarLuzV260(id){
    if(!Object.hasOwn(LUCES_V260,id))id="suave";
    document.body.dataset.luz=id;
    document.getElementById("intensidadLuzV260")?.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.luz===id)));
    const estado=document.getElementById("estadoLuzV260");if(estado)estado.textContent="Iluminación "+LUCES_V260[id].toLowerCase()+" seleccionada. Tus colores se conservan.";
}
function guardarLuzV260(id){
    if(!Object.hasOwn(LUCES_V260,id))return false;
    try{localStorage.setItem("miServicio.intensidadLuz",id);}catch(e){const estado=document.getElementById("estadoLuzV260");if(estado)estado.textContent="No se pudo guardar. Inténtalo de nuevo.";return false;}
    aplicarLuzV260(id);return true;
}
function instalarLuzV260(){
    const host=document.getElementById("intensidadLuzV260");if(!host)return;host.replaceChildren();
    Object.entries(LUCES_V260).forEach(([id,nombre])=>{
        const boton=document.createElement("button");boton.type="button";boton.dataset.luz=id;boton.setAttribute("aria-label","Elegir iluminación "+nombre.toLowerCase());
        boton.innerHTML='<span class="luz-muestra-v260" aria-hidden="true"></span><strong>'+nombre+'</strong><small>'+(id==="suave"?"Reflejo discreto":"Más relieve")+'</small>';
        boton.addEventListener("click",()=>guardarLuzV260(id));host.appendChild(boton);
    });aplicarLuzV260(leerLuzV260());
}
window.addEventListener("storage",e=>{if(e.key==="miServicio.intensidadLuz"||e.key===null)aplicarLuzV260(leerLuzV260());});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalarLuzV260,{once:true});else instalarLuzV260();

/* V260 · Alias de Otras: preferencia global, nunca una categoría nueva. */
function normalizarNombreOtrasV260(valor){
    if(typeof valor!=="string")return "";
    const limpio=valor.normalize("NFC").replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g," ").replace(/\s+/g," ").trim();
    return [...limpio].slice(0,24).join("").trim();
}
function aplicarNombreOtrasV260(){
    const nombre=nombreActividad("otras");
    document.querySelectorAll("[data-nombre-otras-v260]").forEach(n=>{n.textContent=nombre;n.title=nombre;});
}

/* V260 · El mismo cómputo mensual en Inicio, resumen y meta anual. */
function pintarComputoMesV260(host,computo){
    if(!host)return;
    const excedente=Math.max(0,Number(computo.excedente)||0);
    host.hidden=excedente<=0;
    host.querySelector("[data-computo-valor]").textContent=formatearTiempo(computo.computable);
    host.querySelector("[data-excedente-valor]").textContent=formatearTiempo(excedente);
    host.title=`${formatearTiempo(computo.actividadTotal)} registradas: ${formatearTiempo(computo.computable)} computan y ${formatearTiempo(excedente)} quedan como excedente.`;
}
