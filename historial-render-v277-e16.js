/* V260 · Meses plegables, estado solo durante esta sesión. */
const mesesAbiertosHistorialV260=new Map();
let mesActualHistorialV260="";
let contextoMesE16="";
const mesesFiltroE16=new Map();
function abrirMesHistorialV260(mes,buscando,actual){
    if(buscando)return true;
    return mesesAbiertosHistorialV260.has(mes)?mesesAbiertosHistorialV260.get(mes):mes>=actual;
}

function abrirMesFiltradoE16(mes,buscando,actual,contexto,primero){
    if(buscando)return true;
    if(!contexto)return abrirMesHistorialV260(mes,false,actual);
    return mesesFiltroE16.has(mes)?mesesFiltroE16.get(mes):mes===primero;
}

/* Mi Servicio · historial-render.js · V105
   Renderizado real de Historial extraído de app-v27.js.
   Se mantiene como script clásico durante esta fase porque utiliza
   utilidades y estado globales ya existentes en la aplicación.
*/

function renderizarHistorial() {
    pintarContextoHistorialV260();

    const lista =
        document.getElementById(
            "listaHistorial"
        );

    const vacio =
        document.getElementById(
            "historialVacio"
        );

    const contador =
        document.getElementById(
            "contadorHistorial"
        );

    const tituloVacio =
        document.getElementById(
            "tituloHistorialVacio"
        );

    const textoVacio =
        document.getElementById(
            "textoHistorialVacio"
        );


    if (
        !lista ||
        !vacio ||
        !contador
    ) {

        return;
    }


    // -----------------------------------------
    // Filtrar y ordenar
    // -----------------------------------------

    const registros =
        obtenerRegistrosFiltrados()
            .sort(
                compararRegistrosPorFecha
            );


    contador.textContent =
        textoCantidadRegistros(
            registros.length
        );


    // -----------------------------------------
    // Estado vacío
    // -----------------------------------------

    if (
        registros.length === 0
    ) {

        lista.innerHTML =
            "";

        vacio.classList.remove(
            "oculto"
        );

        actualizarEstadoVacioHistorial(
            tituloVacio,
            textoVacio
        );

        return;
    }


    vacio.classList.add(
        "oculto"
    );


    lista.innerHTML =
        "";


    // -----------------------------------------
    // Agrupar por fecha
    // -----------------------------------------

    const grupos =
        agruparRegistrosPorFecha(
            registros
        );


    const meses=new Map();
    registros.forEach(r=>{const mes=String(r.fecha).slice(0,7);if(!meses.has(mes))meses.set(mes,[]);meses.get(mes).push(r);});
    let ultimoMes="",contenidoMes=null,estadoMesV262=null;
    const hoy=new Date(),actual=`${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,"0")}`;
    if(mesActualHistorialV260!==actual){mesesAbiertosHistorialV260.clear();mesActualHistorialV260=actual;}
    const buscando=Boolean(document.getElementById("buscarHistorialV260")?.value.trim());
    const contexto=(estado.filtroHistorial==="todos"?"":estado.filtroHistorial)+(mesFiltroHistorialV260?"|"+mesFiltroHistorialV260:"");
    if(contexto!==contextoMesE16){mesesFiltroE16.clear();contextoMesE16=contexto;}
    const primero=meses.keys().next().value||"";

    grupos.forEach(
        grupo => {
            const mes=String(grupo.fecha).slice(0,7);
            if(mes!==ultimoMes){
                const desplegable=document.createElement("details");desplegable.className="historial-mes-desplegable-v260";
                desplegable.dataset.mes=mes;desplegable.open=abrirMesFiltradoE16(mes,buscando,actual,contexto,primero);
                const cabeceraMes=document.createElement("summary");cabeceraMes.className="historial-mes-v260";
                const nombreMes=document.createElement("h3");
                const nombre=fechaDesdeISO(mes+"-01").toLocaleDateString("es-ES",{month:"long",year:"numeric"});
                nombreMes.textContent=nombre.replace(/^./,letra=>letra.toUpperCase());
                const totalMes=document.createElement("span");totalMes.textContent=formatearTiempo(sumarMinutos(meses.get(mes)||[]));
                totalMes.setAttribute("aria-label",`Total de registros mostrados en ${nombre}: ${totalMes.textContent}`);
                totalMes.title="Total de los registros mostrados";
                const flecha=document.createElement("span");flecha.className="historial-mes-flecha-v260";flecha.textContent="›";flecha.setAttribute("aria-hidden","true");
                cabeceraMes.append(nombreMes,totalMes,flecha);
                contenidoMes=document.createElement("div");contenidoMes.className="historial-mes-contenido-v260";
                desplegable.append(cabeceraMes,contenidoMes);lista.appendChild(desplegable);ultimoMes=mes;
                desplegable.addEventListener("toggle",()=>{
                    if(desplegable.isConnected&&!buscando)(contexto?mesesFiltroE16:mesesAbiertosHistorialV260).set(mes,desplegable.open);
                });
                const primerMesV262=estadoMesV262===null,em={contenedor:contenidoMes,cola:[],construido:false};
                em.construir=()=>{if(em.construido)return;em.construido=true;const c=em.cola;em.cola=[];c.forEach(f=>f());};
                estadoMesV262=em;
                // El primer mes (el más reciente) siempre se construye: otras funciones buscan en él.
                if(desplegable.open||primerMesV262)em.construir();
                desplegable.addEventListener("toggle",()=>{if(desplegable.open)em.construir();});
            }

            /* V262 · Los días de un mes se construyen solo cuando el mes está abierto. */
            const mesDelGrupo=estadoMesV262;
            const construirGrupo=()=>{
            const seccion =
                document.createElement(
                    "section"
                );

            seccion.className =
                "grupo-historial";


            // ---------------------------------
            // Cabecera del día
            // ---------------------------------

            const encabezado =
                document.createElement(
                    "div"
                );

            encabezado.className =
                "grupo-historial-cabecera";


            const titulo =
                document.createElement(
                    "h4"
                );

            titulo.className =
                "grupo-historial-titulo";

            titulo.textContent =
                tituloFechaHistorial(
                    grupo.fecha
                );


            const total =
                document.createElement(
                    "span"
                );

            total.className =
                "grupo-historial-total";

            total.textContent =
                formatearTiempo(
                    sumarMinutos(
                        grupo.registros
                    )
                );


            encabezado.append(
                titulo,
                total
            );


            // ---------------------------------
            // Registros del día
            // ---------------------------------

            const contenido =
                document.createElement(
                    "div"
                );

            contenido.className =
                "grupo-historial-registros";


            grupo.registros.forEach(
                registro => {

                    contenido.appendChild(
                        crearTarjetaHistorial(
                            registro
                        )
                    );
                }
            );


            seccion.append(
                encabezado,
                contenido
            );


            mesDelGrupo.contenedor.appendChild(seccion);
            };
            if(mesDelGrupo.construido)construirGrupo();else mesDelGrupo.cola.push(construirGrupo);
        }
    );
}

function agruparRegistrosPorFecha(
    registros
) {

    const mapa =
        new Map();


    registros.forEach(
        registro => {

            if (
                !mapa.has(
                    registro.fecha
                )
            ) {

                mapa.set(
                    registro.fecha,
                    []
                );
            }


            mapa
                .get(
                    registro.fecha
                )
                .push(
                    registro
                );
        }
    );


    return Array
        .from(
            mapa.entries()
        )
        .map(
            (
                [
                    fecha,
                    registrosGrupo
                ]
            ) => {

                return {
                    fecha,
                    registros:
                        registrosGrupo
                };
            }
        );
}

function tituloFechaHistorial(
    fechaISO
) {

    const fecha =
        fechaDesdeISO(
            fechaISO
        );

    const hoy =
        new Date();

    const ayer =
        new Date();


    ayer.setDate(
        ayer.getDate() - 1
    );


    // -----------------------------------------
    // Hoy
    // -----------------------------------------

    if (
        fechaLocalISO(fecha) ===
        fechaLocalISO(hoy)
    ) {

        return "Hoy";
    }


    // -----------------------------------------
    // Ayer
    // -----------------------------------------

    if (
        fechaLocalISO(fecha) ===
        fechaLocalISO(ayer)
    ) {

        return "Ayer";
    }


    // -----------------------------------------
    // Fecha normal
    // -----------------------------------------

    const mismoAnio =
        fecha.getFullYear() ===
        hoy.getFullYear();


    const opciones =
        mismoAnio
            ? {
                day: "numeric",
                month: "long"
            }
            : {
                day: "numeric",
                month: "long",
                year: "numeric"
            };


    return capitalizar(
        new Intl.DateTimeFormat(
            "es-ES",
            opciones
        ).format(
            fecha
        )
    );
}

function actualizarEstadoVacioHistorial(
    titulo,
    texto
) {

    const busqueda=document.getElementById("buscarHistorialV260")?.value.trim();
    if(busqueda){
        if(titulo)titulo.textContent="No hay coincidencias";
        if(texto)texto.textContent="Prueba otro nombre o quita el filtro de actividad.";
        return;
    }

    if (
        estado.registros.length ===
        0
    ) {

        if (titulo) {

            titulo.textContent =
                "Todavía no hay registros";
        }


        if (texto) {

            texto.textContent =
                "Cuando registres actividad, aparecerá aquí.";
        }


        return;
    }


    const nombre =
        nombreActividad(
            estado.filtroHistorial
        );


    if (titulo) {

        titulo.textContent =
            `No hay registros de ${nombre}`;
    }


    if (texto) {

        texto.textContent =
            "Prueba con otro filtro o registra una nueva actividad.";
    }
}

function crearTarjetaHistorial(
    registro
) {

    const tarjeta =
        document.createElement(
            "article"
        );


    tarjeta.className =
        `registro-card registro-card-${registro.tipo}`;
    tarjeta.dataset.registroId=String(registro.id);
    tarjeta.dataset.registroFecha=String(registro.fecha).slice(0,10);


    // -----------------------------------------
    // Icono
    // -----------------------------------------

    const icono =
        document.createElement(
            "div"
        );


    icono.className =
        `registro-icono ${registro.tipo}`;


    icono.textContent =
        iconoActividad(
            registro.tipo
        );


    // -----------------------------------------
    // Contenido
    // -----------------------------------------

    const contenido =
        document.createElement(
            "div"
        );


    contenido.className =
        "registro-contenido";


    // -----------------------------------------
    // Cabecera
    // -----------------------------------------

    const cabecera =
        document.createElement(
            "div"
        );


    cabecera.className =
        "registro-cabecera";


    const tipo =
        document.createElement(
            "p"
        );


    tipo.className =
        "registro-tipo";


    tipo.textContent =
        nombreActividad(
            registro.tipo
        );


    const tiempo =
        document.createElement(
            "span"
        );


    tiempo.className =
        "registro-tiempo";


    tiempo.textContent =
        formatearTiempo(
            registro.minutos
        );


    cabecera.append(
        tipo,
        tiempo
    );


    // -----------------------------------------
    // Fecha
    // -----------------------------------------

    const fecha =
        document.createElement(
            "p"
        );


    fecha.className =
        "registro-fecha";


    const fechaCompleta = formatearFecha(registro.fecha);
    fecha.title = fechaCompleta;
    fecha.setAttribute("aria-label", fechaCompleta);
    const larga=document.createElement("span");larga.className="historial-fecha-larga-v260";larga.textContent=fechaCompleta;
    const corta=document.createElement("span");corta.className="historial-fecha-corta-v260";
    corta.textContent=fechaDesdeISO(registro.fecha).toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short"});
    corta.setAttribute("aria-hidden","true");fecha.append(larga,corta);


    contenido.append(
        cabecera,
        fecha
    );

    if(registro.companero||registro.acompanante||registro.compañero){
        const persona=document.createElement("p");persona.className="registro-companero-v260";
        persona.textContent=`Con ${registro.companero||registro.acompanante||registro.compañero}`;
        contenido.appendChild(persona);
    }

    // V194 · mini indicador visual de duración
    const duracionVisual=document.createElement("div");
    duracionVisual.className="registro-duracion-v194";

    const duracionRelleno=document.createElement("span");
    duracionRelleno.className="registro-duracion-relleno-v194";

    const minutosRegistro=Math.max(
        0,
        Number(registro.minutos)||Number(registro.minutosTotales)||0
    );

    // 5 h llena la barra; tiempos mayores siguen mostrándose completos en texto.
    duracionRelleno.style.width=
        `${Math.max(7,Math.min(100,(minutosRegistro/300)*100))}%`;

    duracionVisual.appendChild(duracionRelleno);
    contenido.appendChild(duracionVisual);


    // -----------------------------------------
    // Notas
    // -----------------------------------------

    if (
        registro.notas
    ) {

        const notas =
            document.createElement(
                "p"
            );


        notas.className =
            "registro-notas";


        notas.textContent =
            registro.notas;


        contenido.appendChild(
            notas
        );
    }


    // -----------------------------------------
    // Botón borrar
    // -----------------------------------------

    const botonBorrar =
        document.createElement(
            "button"
        );


    botonBorrar.type =
        "button";


    botonBorrar.className =
        "boton-borrar";


    botonBorrar.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/></svg>';


    botonBorrar.setAttribute(
        "aria-label",
        `Eliminar registro de ${nombreActividad(registro.tipo)}`
    );


    botonBorrar.addEventListener(
        "click",
        () => {

            abrirModalBorrado(
                registro.id
            );
        }
    );


    // -----------------------------------------
    // Acciones: editar y borrar
    // -----------------------------------------

    const acciones =
        document.createElement("div");

    acciones.className =
        "registro-acciones";

    const botonEditar =
        document.createElement("button");

    botonEditar.type = "button";
    botonEditar.className =
        "boton-editar-registro";
    botonEditar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m4 16 12-12 4 4-12 12H4zM13 7l4 4"/></svg>';
    botonEditar.setAttribute(
        "aria-label",
        `Editar registro de ${nombreActividad(registro.tipo)}`
    );

    botonEditar.addEventListener(
        "click",
        evento => {
            evento.stopPropagation();
            abrirModalEdicion(registro.id);
        }
    );

    botonBorrar.addEventListener(
        "click",
        evento => {
            evento.stopPropagation();
        },
        { once: false }
    );

    const repetir=document.createElement("button");
    repetir.type="button";
    repetir.className="boton-repetir-v260";
    repetir.innerHTML='<svg class="historial-repetir-icono-v260" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m13 3 4 4-4 4M17 7h-5a7 7 0 1 0 7 7"/></svg><span class="historial-repetir-texto-v260">Repetir</span>';
    repetir.title="Repetir con la fecha de hoy";
    repetir.setAttribute("aria-label",`Repetir ${nombreActividad(registro.tipo)} con la fecha de hoy`);
    repetir.addEventListener("click",evento=>{
        evento.stopPropagation();
        repetirActividadV260(registro.id);
    });
    acciones.append(repetir,botonEditar,botonBorrar);

    tarjeta.append(
        icono,
        contenido,
        acciones
    );

    tarjeta.classList.add("registro-card-editable");
    tarjeta.setAttribute("tabindex", "0");
    tarjeta.setAttribute(
        "aria-label",
        `Editar ${nombreActividad(registro.tipo)}, ${formatearTiempo(registro.minutos)}`
    );

    tarjeta.addEventListener(
        "click",
        evento => {
            if (evento.target.closest("button")) return;
            abrirModalEdicion(registro.id);
        }
    );

    tarjeta.addEventListener(
        "keydown",
        evento => {
            if (evento.target.closest("button")) return;
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                abrirModalEdicion(registro.id);
            }
        }
    );

    return tarjeta;
}
