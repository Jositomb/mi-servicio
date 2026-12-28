/* Mi Servicio · V269
   1. Temas completos + color personalizado + letra redondeada
   2. Anillos de progreso en Inicio
   3. Papelera de registros (30 días)
   No cambia claves ni estructuras existentes.
   Claves nuevas: miServicio.firmaPersonalV269, miServicio.tipografiaV269, miServicio.anillosInicioV269 (apariencia, van en la copia JSON)
                  miServicio.papeleraV269 (solo este dispositivo, no va en la copia)
*/
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const K_PERSONAL = "miServicio.firmaPersonalV269", K_TIPO = "miServicio.tipografiaV269", K_ANILLOS = "miServicio.anillosInicioV269", K_PAPELERA = "miServicio.papeleraV269";
  const TIPOS = ["ministerio", "ldc", "asambleas", "otras"];
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function fmt(min) { min = Math.round(Math.max(0, min)); const h = Math.floor(min / 60), m = min % 60; return h && m ? h + " h " + m + " min" : h ? h + " h" : m + " min"; }
  function fechaISO(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function nombreTipo(t) { try { return typeof nombreActividad === "function" ? nombreActividad(t) : t; } catch (e) { return t; } }
  function registros() { try { return (estado.registros || []).filter(r => r && /^\d{4}-\d{2}-\d{2}/.test(String(r.fecha))); } catch (e) { return []; } }
  function objetivo() { try { return Number(estado.preferencias && estado.preferencias.objetivoMensualMinutos) || 0; } catch (e) { return 0; } }
  const HB_K = "miServicio.habitualesV27641", INI_K = "miServicio.inicioV27636", RV_K = "miServicio.revisionOkV27636", RV_TIPOS = ["ministerio", "ldc", "asambleas", "otras"], TX_K = "miServicio.textoV27645", CO_K = "miServicio.concentracionV27645"; /* arriba para que existan cuando arranca la app */
  function movReducido() { try { return window.matchMedia("(prefers-reduced-motion:reduce)").matches || document.documentElement.hasAttribute("data-ahorro-v27670"); } catch (e) { return false; } }
  const visualCada=(nombre,fn,ms,opciones)=>window.MiServicioRendimiento.cada(nombre,fn,ms,opciones);

  /* ================= 1. TEMAS, COLOR PERSONAL, LETRA ================= */
  const TEMAS = [
    { id: "oceano", nombre: "Océano", amb: "metal", firma: "oceano", metal: "plata", oled: false, cols: ["#80b3ff", "#2864d7"] },
    { id: "bosque", nombre: "Bosque", amb: "escena", firma: "salvia", metal: "plata", oled: false, cols: ["#8dccaa", "#357451"] },
    { id: "atardecer", nombre: "Atardecer", amb: "metal", firma: "ambar", metal: "champan", oled: false, cols: ["#f1c47d", "#9a651b"] },
    { id: "lavanda", nombre: "Lavanda", amb: "cielo", firma: "lavanda", metal: "plata", oled: false, cols: ["#c2a8f3", "#7752b9"] },
    { id: "rosa", nombre: "Rosa", amb: "cristal", firma: "rosa", metal: "plata", oled: false, cols: ["#efa7c7", "#b64c79"] },
    { id: "medianoche", nombre: "Medianoche", amb: "metal", firma: "oceano", metal: "titanio", oled: true, cols: ["#5a6a8a", "#0b1020"] },
    { id: "esmeralda", nombre: "Esmeralda", amb: "escena", firma: "oceano", hex: "#0f8f6b", metal: "plata", oled: false, cols: ["#7ee0c0", "#0f8f6b"] },
    { id: "coral", nombre: "Coral", amb: "cristal", firma: "oceano", hex: "#d6584a", metal: "champan", oled: false, cols: ["#ffb3a6", "#d6584a"] },
    { id: "turquesa", nombre: "Turquesa", amb: "cielo", firma: "oceano", hex: "#0e8fa0", metal: "titanio", oled: false, cols: ["#7fe0ee", "#0e8fa0"] },
    { id: "grafito", nombre: "Grafito", amb: "metal", firma: "oceano", hex: "#5b6572", metal: "titanio", oled: true, cols: ["#9aa5b4", "#2b313a"] }
  ];
  function hexValido(h) { return /^#[0-9a-f]{6}$/i.test(String(h || "")); }
  function hexARgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
  function aHex(r) { return "#" + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""); }
  function mezcla(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); }
  function luminancia(c) { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }
  function derivarFirma(hex) {
    let base = hexARgb(hex);
    while (luminancia(base) > 0.18) base = mezcla(base, [0, 0, 0], .12); // texto blanco legible (contraste ≥ 4,5)
    const luz = mezcla(base, [255, 255, 255], .45);
    return { base: aHex(base), luz: aHex(luz), rgb: base.map(Math.round).join(",") };
  }
  function aplicarPersonal(hex) {
    if (!hexValido(hex)) return false;
    const f = derivarFirma(hex), s = document.body.style;
    s.setProperty("--firma-base", f.base); s.setProperty("--firma-luz", f.luz); s.setProperty("--firma-rgb", f.rgb);
    document.body.dataset.firma = "personal";
    document.querySelectorAll("#firmasColorV260 button").forEach(b => b.setAttribute("aria-pressed", "false"));
    const sel = $("colorPersonalV269"); if (sel && sel.value.toLowerCase() !== hex.toLowerCase()) sel.value = hex;
    return true;
  }
  function personalActivo() { const h = ls(K_PERSONAL); return hexValido(h) ? h : null; }
  function aplicarTipografia() {
    const on = ls(K_TIPO) === "redondeada"; document.body.classList.toggle("tipo-redondeada-v269", on);
    const c = $("tipografiaV269"); if (c) c.checked = on;
  }
  function temaActual() {
    const ph = personalActivo();
    const t = { amb: ls("miServicio.ambienteVisual"), firma: ls("miServicio.firmaColor") || "oceano", metal: ls("miServicio.acabadoMetal") || "plata", oled: ls("miServicio.fondoOledV264") === "si" };
    return (TEMAS.find(x => x.amb === t.amb && x.metal === t.metal && x.oled === t.oled && (x.hex ? !!ph && ph.toLowerCase() === x.hex : !ph && x.firma === t.firma)) || {}).id || null;
  }
  function marcarTema() {
    const act = temaActual();
    document.querySelectorAll("#temasV269 [data-tema]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tema === act)));
    const p = $("personalEstadoV269"); if (p) p.textContent = personalActivo() ? "Usando tu color personalizado." : "";
  }
  function aplicarTema(t) {
    lsDel(K_PERSONAL);
    try { guardarAmbienteVisualV260(t.amb); guardarFirmaColorV260(t.firma); guardarMetalV260(t.metal); } catch (e) { console.warn("[V269] tema", e); }
    document.querySelector('[data-estilo-v264="cristal"]')?.click();
    if (t.hex) { lsSet(K_PERSONAL, t.hex); aplicarPersonal(t.hex); }
    const o = $("fondoOledV264"); if (o && o.checked !== t.oled) { o.checked = t.oled; o.dispatchEvent(new Event("change", { bubbles: true })); }
    marcarTema();
  }
  function instalarTemas() {
    if ($("temasV269")) return;
    const ancla = document.querySelector(".selector-ambiente-v260"); if (!ancla) return;
    const f = document.createElement("fieldset"); f.id = "temasV269"; f.className = "selector-grafico-v260 temas-v269";
    f.innerHTML = '<legend class="titulo-campo">Temas</legend><div class="rejilla-temas-v269" role="group" aria-label="Elegir un tema completo"></div>' +
      '<div class="color-personal-v269" data-e18-retirado hidden inert><label for="colorPersonalV269">Tu color</label><input id="colorPersonalV269" type="color" value="#2864d7" aria-label="Elegir un color personalizado"><button type="button" id="usarColorV269" class="boton-secundario">Usar mi color</button></div>' +
      '<p id="personalEstadoV269" class="ayuda-fondo-clima-v260" role="status" data-e18-retirado hidden inert></p>' +
      '<label class="fondo-clima-opcion-v260" data-e18-retirado hidden inert><input id="tipografiaV269" type="checkbox"><span>Letra redondeada (estilo Apple)</span></label>' +
      '<label class="fondo-clima-opcion-v260" data-e18-retirado hidden inert><input id="anillosV269check" type="checkbox"><span>Mostrar los anillos de progreso en Estadísticas</span></label>' +
      '<p class="ayuda-fondo-clima-v260">Elige el tema que prefieras.</p>';
    const rej = f.querySelector(".rejilla-temas-v269");
    TEMAS.forEach(t => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.tema = t.id; b.setAttribute("aria-pressed", "false");
      b.style.setProperty("--c1", t.cols[0]); b.style.setProperty("--c2", t.cols[1]);
      b.innerHTML = '<i aria-hidden="true"></i><span></span>'; b.querySelector("span").textContent = t.nombre;
      b.addEventListener("click", () => aplicarTema(t)); rej.appendChild(b);
    });
    ancla.insertAdjacentElement("beforebegin", f);
    const p = personalActivo(); if (p) $("colorPersonalV269").value = p;
    $("usarColorV269").addEventListener("click", () => { const h = $("colorPersonalV269").value; if (hexValido(h)) { lsSet(K_PERSONAL, h); aplicarPersonal(h); marcarTema(); } });
    $("tipografiaV269").addEventListener("change", e => { lsSet(K_TIPO, e.target.checked ? "redondeada" : "sistema"); aplicarTipografia(); });
    const an = $("anillosV269check"); an.checked = ls(K_ANILLOS) !== "no";
    an.addEventListener("change", () => { lsSet(K_ANILLOS, an.checked ? "si" : "no"); pintarAnillos(); });
    // Elegir un color de la paleta de siempre quita el color personal
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#firmasColorV260 button") && personalActivo()) { lsDel(K_PERSONAL); setTimeout(marcarTema, 0); } }, true);
    ["ambientesVisualesV260", "acabadosMetalV260"].forEach(id => $(id)?.addEventListener("click", () => setTimeout(marcarTema, 0)));
    $("fondoOledV264")?.addEventListener("change", () => setTimeout(marcarTema, 0));
    aplicarTipografia(); marcarTema();
  }
  function envolverFirma() {
    const orig = window.aplicarFirmaColorV260;
    if (typeof orig !== "function" || orig.v269) return;
    const nueva = function () { const r = orig.apply(this, arguments); const h = personalActivo(); if (h) aplicarPersonal(h); return r; };
    nueva.v269 = true; window.aplicarFirmaColorV260 = nueva;
    const h = personalActivo(); if (h) aplicarPersonal(h);
  }

  /* ================= 2. ANILLOS ================= */
  function computable(rs) { try { return calcularComputoMesMeta(rs).computable; } catch (e) { return rs.reduce((a, r) => a + Math.max(0, Number(r.minutos) || 0), 0); } }
  function datosAnillos() {
    const hoy = new Date(), mes = hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0"), regs = registros();
    const delMes = regs.filter(r => String(r.fecha).startsWith(mes + "-")), obj = objetivo();
    const comp = computable(delMes), dias = new Set(delMes.filter(r => (Number(r.minutos) || 0) > 0).map(r => String(r.fecha).slice(0, 10)));
    const w = (hoy.getDay() + 6) % 7, lunes = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - w, 12), l = fechaISO(lunes), hasta = fechaISO(new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + 6, 12));
    const semana = regs.filter(r => { const f = String(r.fecha).slice(0, 10); return f >= l && f <= hasta; }).reduce((a, r) => a + Math.max(0, Number(r.minutos) || 0), 0);
    const objSem = obj > 0 ? Math.round(obj * 7 / 30.4) : 0;
    return { obj, comp, activos: dias.size, trans: hoy.getDate(), semana, objSem,
      p1: obj > 0 ? comp / obj : 0, p2: hoy.getDate() > 0 ? dias.size / hoy.getDate() : 0, p3: objSem > 0 ? semana / objSem : 0 };
  }
  const R = [50, 38, 26], SW = 9;
  function anilloSVG(d) {
    const cols = [["var(--firma-luz,#80b3ff)", "var(--firma-base,#2864d7)"], ["#7ff0a0", "#1f9d55"], ["#ffd27a", "#e8890c"]], ps = [d.p1, d.p2, d.p3];
    let defs = "", cuerpo = "";
    R.forEach((r, i) => {
      const c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, ps[i]));
      defs += '<linearGradient id="gAn' + i + 'V269" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + cols[i][0] + '"/><stop offset="1" stop-color="' + cols[i][1] + '"/></linearGradient>';
      cuerpo += '<circle class="pista-an" cx="60" cy="60" r="' + r + '" stroke-width="' + SW + '"/>' +
        '<circle class="prog-an" data-i="' + i + '" cx="60" cy="60" r="' + r + '" stroke-width="' + SW + '" stroke="url(#gAn' + i + 'V269)" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + c.toFixed(2) + '" data-final="' + (c * (1 - p)).toFixed(2) + '" ' + (p <= 0 ? 'style="opacity:0"' : "") + '/>';
    });
    return '<svg viewBox="0 0 120 120" width="124" height="124" role="img" aria-label="Anillos de progreso"><defs>' + defs + '</defs>' + cuerpo + '</svg>';
  }
  function pintarAnillos() {
    const ant = $("seccionAnillosV269"), ancla = $("semanaVisualV193");
    if (ls(K_ANILLOS) === "no") { if (ant) ant.hidden = true; return; }
    if (!ancla) return;
    const d = datosAnillos(); let s = ant;
    if (!s) { s = document.createElement("section"); s.id = "seccionAnillosV269"; s.className = "seccion anillos-v269"; ancla.insertAdjacentElement("beforebegin", s); }
    s.hidden = false;
    const pct = Math.round(d.p1 * 100), hecho = d.obj > 0 && d.p1 >= 1;
    const filas = [
      ["Objetivo del mes", d.obj > 0 ? fmt(d.comp) : "Sin objetivo", d.obj > 0 ? " de " + fmt(d.obj) : "", "a1"],
      ["Constancia", d.activos + (d.activos === 1 ? " día" : " días"), " de " + d.trans, "a2"],
      ["Esta semana", fmt(d.semana), d.objSem > 0 ? " de " + fmt(d.objSem) : "", "a3"]
    ].map(f => '<li class="' + f[3] + '" title="' + f[0] + ': ' + f[1] + f[2] + '"><i aria-hidden="true"></i><span><small>' + f[0] + '</small><strong>' + f[1] + '<span class="de-v269">' + f[2] + '</span></strong></span></li>').join("");
    const firma = [d.obj, d.comp, d.activos, d.trans, d.semana].join("|");
    if (s.dataset.firma === firma && s.querySelector("svg")) return;
    s.dataset.firma = firma;
    s.innerHTML = '<article class="tarjeta anillos-tarjeta-v269"><div class="anillos-svg-v269">' + anilloSVG(d) + '<b class="centro-anillos">' + (d.obj > 0 ? (hecho ? "✓" : pct + "%") : "—") + '</b></div><ul class="anillos-leyenda-v269">' + filas + '</ul></article>';
    const circulos = s.querySelectorAll(".prog-an");
    const poner = () => circulos.forEach(c => { c.style.strokeDashoffset = c.dataset.final; });
    if (movReducido()) { circulos.forEach(c => { c.style.transition = "none"; }); poner(); }
    else requestAnimationFrame(() => requestAnimationFrame(poner));
    if (d.obj <= 0) { const p = document.createElement("p"); p.className = "anillos-nota-v269"; p.textContent = "Pon un objetivo mensual en Ajustes para llenar los anillos."; s.firstChild.appendChild(p); }
  }
  function animarAnillos() {
    const c = document.querySelectorAll("#seccionAnillosV269 .prog-an"); if (!c.length || movReducido()) return;
    c.forEach(x => { x.style.transition = "none"; x.style.strokeDashoffset = x.getAttribute("stroke-dasharray"); });
    void document.body.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => c.forEach(x => { x.style.transition = ""; x.style.strokeDashoffset = x.dataset.final; })));
  }
  function instalarAnillos() {
    pintarAnillos();
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(pintarAnillos, 200));
  }

  /* ================= 3. PAPELERA ================= */
  const DIAS_PAPELERA = 30, MAX_ENTRADAS = 300, MAX_CARACTERES = 600000;
  function leerPapelera() { try { const v = JSON.parse(ls(K_PAPELERA) || "[]"); return Array.isArray(v) ? v.filter(e => e && e.r && e.r.id && e.b) : []; } catch (e) { return []; } }
  function guardarPapelera(l) {
    l = l.slice(0, MAX_ENTRADAS);
    while (l.length) { const t = JSON.stringify(l); if (t.length <= MAX_CARACTERES && lsSet(K_PAPELERA, t)) return true; l = l.slice(0, -1); }
    lsDel(K_PAPELERA); return false;
  }
  function limpiarPapelera() {
    const ids = new Set(registros().map(r => r.id)), lim = Date.now() - DIAS_PAPELERA * 86400000;
    const l = leerPapelera().filter(e => !ids.has(e.r.id) && new Date(e.b).getTime() > lim);
    return l;
  }
  function enviarAPapelera(eliminados) {
    try {
      if (!Array.isArray(eliminados) || !eliminados.length) return;
      const ahora = new Date().toISOString(), l = limpiarPapelera(), existentes = new Set(l.map(e => e.r.id));
      eliminados.forEach(r => { if (r && r.id && !existentes.has(r.id)) l.unshift({ b: ahora, r: JSON.parse(JSON.stringify(r)) }); });
      guardarPapelera(l); pintarPapelera();
    } catch (e) { console.warn("[V269] papelera", e); }
  }
  function envolverDeshacer() {
    const orig = window.ofrecerDeshacerV202;
    if (typeof orig !== "function" || orig.v269) return;
    const nueva = function (eliminados) { enviarAPapelera(eliminados); return orig.apply(this, arguments); };
    nueva.v269 = true; window.ofrecerDeshacerV202 = nueva;
  }
  function textoHace(iso) { const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000); return d <= 0 ? "hoy" : d === 1 ? "ayer" : "hace " + d + " días"; }
  function pintarPapelera() {
    const det = $("papeleraV269"); if (!det) return;
    const l = limpiarPapelera();
    det.querySelector("summary").textContent = "Papelera" + (l.length ? " (" + l.length + ")" : "");
    const lista = det.querySelector(".lista-papelera-v269"); lista.textContent = "";
    if (!l.length) { const p = document.createElement("p"); p.className = "nota-v266"; p.textContent = "La papelera está vacía. Los registros que borres se guardan aquí " + DIAS_PAPELERA + " días."; lista.appendChild(p); }
    l.forEach((e, i) => {
      const f = document.createElement("div"); f.className = "fila-copia-v266";
      const s = document.createElement("span"); const r = e.r;
      s.textContent = nombreTipo(r.tipo) + " · " + fmt(Number(r.minutos) || 0) + " · " + String(r.fecha).slice(0, 10) + " · borrado " + textoHace(e.b);
      const b = document.createElement("button"); b.type = "button"; b.className = "boton-secundario"; b.textContent = "Restaurar"; b.dataset.id = r.id;
      f.append(s, b); lista.appendChild(f);
    });
    det.querySelector(".vaciar-papelera-v269").hidden = !l.length;
  }
  function restaurar(id) {
    const l = limpiarPapelera(), e = l.find(x => x.r.id === id); if (!e) return;
    if (registros().some(r => r.id === id)) { guardarPapelera(l.filter(x => x.r.id !== id)); pintarPapelera(); return; }
    const anteriores = estado.registros;
    estado.registros = [...anteriores, { ...e.r, modificadoEn: new Date().toISOString(), sincronizacion: { estado: "pendiente", ultimaSincronizacion: (e.r.sincronizacion && e.r.sincronizacion.ultimaSincronizacion) || null } }];
    let ok = false; try { ok = guardarRegistros(); } catch (err) {}
    if (!ok) { estado.registros = anteriores; const m = $("estadoPapeleraV269"); if (m) m.textContent = "No se pudo restaurar. Inténtalo de nuevo."; return; }
    guardarPapelera(l.filter(x => x.r.id !== id)); pintarPapelera();
    try { actualizarTodaLaInterfaz(); } catch (err) {}
    const m = $("estadoPapeleraV269"); if (m) m.textContent = "Registro restaurado ✓";
  }
  function instalarPapelera() {
    if ($("papeleraV269")) { pintarPapelera(); return; }
    const ancla = $("atajosV268") || $("copiasInternasV266") || $("ultimaCopiaAjustes"); if (!ancla) return;
    const d = document.createElement("details"); d.id = "papeleraV269"; d.className = "copias-internas-v266 papelera-v269";
    d.innerHTML = '<summary>Papelera</summary><p class="nota-v266">Los registros que borras se guardan aquí ' + DIAS_PAPELERA + ' días y se pueden restaurar. Solo existe en este dispositivo y no va en las copias de seguridad.</p><div class="lista-papelera-v269"></div><button type="button" class="boton-secundario vaciar-papelera-v269" hidden>Vaciar papelera</button><p id="estadoPapeleraV269" class="nota-v266" role="status"></p>';
    ancla.insertAdjacentElement("afterend", d);
    d.addEventListener("toggle", () => { if (d.open) pintarPapelera(); });
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.id) restaurar(b.dataset.id);
      else if (b.classList.contains("vaciar-papelera-v269")) { if (window.confirm("Se borrarán definitivamente los registros de la papelera. ¿Continuar?")) { lsDel(K_PAPELERA); pintarPapelera(); $("estadoPapeleraV269").textContent = "Papelera vaciada."; } }
    });
    pintarPapelera();
  }

  /* ================= 4. META ANUAL PLEGADA CON RESUMEN ================= */
  const K_META = "miServicio.metaAbiertaV272";
  function textoMeta() {
    const t = x => ($(x)?.textContent || "").trim(), tot = t("metaTotal"), obj = t("metaObjetivoTexto"), pct = t("metaPorcentaje");
    return tot ? (obj || "") + (pct ? (obj ? " · " : "") + pct : "") : ""; /* V27638: sin el total, que ya se ve arriba */
  }
  function pintarResumenMeta() {
    const det = $("metaDetalleV260"); if (!det) return;
    const sum = det.querySelector(":scope > summary"); if (!sum) return;
    let r = sum.querySelector(".meta-resumen-v272");
    if (!r) { r = document.createElement("small"); r.className = "meta-resumen-v272"; const spans = sum.querySelectorAll(":scope > span"); (spans[1] || sum).appendChild(r); }
    r.textContent = textoMeta();
  }
  function instalarMeta() {
    const det = $("metaDetalleV260"); if (!det || det.dataset.v272) return; det.dataset.v272 = "1";
    det.open = true;
    // En ambos modos, la meta es una pantalla abierta, no una sección plegable.
    det.addEventListener("toggle", () => { if (!det.open) det.open = true; });
    pintarResumenMeta();
    ["metaTotal", "metaObjetivoTexto", "metaPorcentaje"].forEach(id => { const e = $(id); if (e) new MutationObserver(pintarResumenMeta).observe(e, { childList: true, characterData: true, subtree: true }); });
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(pintarResumenMeta, 300));
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".nav-item,[data-seg-v264]")) setTimeout(pintarResumenMeta, 200); });
  }

  /* ================= 5. DIAGNÓSTICO ================= */
  const K_ERR = "miServicio.erroresV273";
  function errores() { try { const v = JSON.parse(ls(K_ERR) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function buildInstalada() { return (document.querySelector('meta[name="mi-servicio-build"]') || {}).content || "?"; }
  function bytesLS() { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += (k.length + (localStorage.getItem(k) || "").length) * 2; } } catch (e) {} return n; }
  function tam(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  async function sha256(buf) { const d = await crypto.subtle.digest("SHA-256", buf); return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, "0")).join(""); }
  let informeV273 = "";
  async function reunirDiagnostico(profundo) {
    const f = [];
    const inst = buildInstalada(); f.push(["Versión instalada", inst, "ok"]);
    let pub = null, textoSw = "";
    try { const r = await fetch("./sw.js?v=" + Date.now(), { cache: "no-store" }); if (r.ok) { textoSw = await r.text(); pub = (textoSw.match(/const BUILD\s*=\s*"([^"]+)"/) || [])[1] || null; } } catch (e) {}
    if (!navigator.onLine) f.push(["Versión publicada", "sin conexión", "aviso"]);
    else if (!pub) f.push(["Versión publicada", "no se pudo comprobar", "aviso"]);
    else f.push(["Versión publicada", pub + (pub === inst ? " · igual que la instalada" : " · DISTINTA de la instalada"), pub === inst ? "ok" : "aviso"]);
    let reg = null; try { reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null; } catch (e) {}
    if (!navigator.serviceWorker) f.push(["Servicio sin conexión", "no disponible en este navegador", "aviso"]);
    else if (!reg) f.push(["Servicio sin conexión", "sin registrar", "aviso"]);
    else f.push(["Servicio sin conexión", [reg.active ? "activo" : "no activo", reg.waiting ? "actualización esperando" : "", reg.installing ? "instalando" : "", navigator.serviceWorker.controller ? "controla la página" : "no controla la página"].filter(Boolean).join(" · "), reg.active ? "ok" : "aviso"]);
    if (reg && reg.update) { try { await reg.update(); f.push(["Buscar actualización", reg.installing || reg.waiting ? "hay una nueva versión descargándose" : "sin novedades", "ok"]); } catch (e) { f.push(["Buscar actualización", "falló: " + String((e && e.message) || e).slice(0, 120), "error"]); } }
    try { const n = await caches.keys(); f.push(["Cachés", n.join(", ") || "ninguna", "ok"]); } catch (e) { f.push(["Cachés", "no disponible", "aviso"]); }
    try {
      const est=await (await caches.open("ms-estado-actualizacion")).match(new URL("./__estado_actualizacion__",location.href).href);
      if(est){const d=await est.json();f.push(["Último intento de actualización",d.version+" · "+d.fase+" · "+d.detalle,d.fase==="error"?"error":d.fase==="activa"?"ok":"aviso"]);}
    }catch(e){}
    const b = bytesLS(); let extra = "";
    try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e.quota) extra = " · total del navegador " + tam(e.usage || 0) + " de " + tam(e.quota); } } catch (e) {}
    f.push(["Datos de la app", tam(b) + " de unos 5 MB" + extra, b > 4194304 ? "aviso" : "ok"]);
    try { if (navigator.storage && navigator.storage.persisted) f.push(["Almacenamiento protegido", (await navigator.storage.persisted()) ? "sí" : "no (el sistema podría borrarlo si falta espacio)", "ok"]); } catch (e) {}
    f.push(["Registros guardados", String(registros().length), "ok"]);
    const pe = pendientes(); f.push(["Cambios sin sincronizar", pe ? (pe.n ? pe.n + " registro(s)" : "hay cambios pendientes") : "ninguno", pe ? "aviso" : "ok"]);
    const er = errores(); f.push(["Errores recientes", er.length ? er.length + " (ver abajo)" : "ninguno", er.length ? "aviso" : "ok"]);
    if (profundo && textoSw) {
      const re = /"\.\/([^"]+)":\s*"([0-9a-f]{64})"/g; let m, ok = 0; const mal = [];
      const lista = []; while ((m = re.exec(textoSw))) lista.push([m[1], m[2]]);
      for (const [ruta, hash] of lista) {
        try { const r = await fetch("./" + ruta + "?v=" + Date.now(), { cache: "no-store" }); if (!r.ok) { mal.push(ruta + " (no se encuentra)"); continue; } const h = await sha256(await r.arrayBuffer()); if (h === hash) ok++; else mal.push(ruta + " (no coincide)"); } catch (e) { mal.push(ruta + " (no se pudo leer)"); }
      }
      f.push(["Archivos publicados", (lista.length ? ok + " de " + lista.length + " correctos" : "sin lista de archivos") + (mal.length ? " · fallan: " + mal.join(", ") : ""), mal.length ? "error" : "ok"]);
    }
    return { f, er };
  }
  function pintarDiagnostico(res, cont) {
    cont.textContent = "";
    res.f.forEach(([k, v, st]) => { const fila = document.createElement("div"); fila.className = "fila-diag-v273 " + st; const a = document.createElement("small"), b = document.createElement("strong"); a.textContent = k; b.textContent = v; fila.append(a, b); cont.appendChild(fila); });
    if (res.er.length) { const h = document.createElement("p"); h.className = "nota-v266"; h.textContent = "Últimos errores:"; cont.appendChild(h); res.er.slice(0, 6).forEach(e => { const li = document.createElement("div"); li.className = "fila-diag-v273 error"; const a = document.createElement("small"), b = document.createElement("strong"); a.textContent = String(e.t || "").replace("T", " ").slice(0, 16); b.textContent = (e.m || "") + (e.s ? " · " + e.s : ""); li.append(a, b); cont.appendChild(li); }); }
    informeV273 = "Mi Servicio · informe de diagnóstico\n" + new Date().toISOString() + "\n" + (navigator.userAgent || "") + "\n\n" + res.f.map(x => x[0] + ": " + x[1]).join("\n") + (res.er.length ? "\n\nErrores:\n" + res.er.map(e => (e.t || "") + " " + (e.m || "") + " " + (e.s || "")).join("\n") : "");
  }
  function instalarDiagnostico() {
    if ($("diagnosticoV273")) return;
    const ancla = $("papeleraV269") || $("copiasInternasV266"); if (!ancla) return;
    const d = document.createElement("details"); d.id = "diagnosticoV273"; d.className = "copias-internas-v266 diagnostico-v273";
    d.innerHTML = '<summary>Diagnóstico</summary><p class="nota-v266">Sirve para saber qué versión tienes, si se ha podido actualizar y si hay errores. Si algo falla, pulsa «Copiar informe» y envíalo.</p><div class="lista-diag-v273" role="status"></div><div class="botones-diag-v273"><button type="button" class="boton-secundario" data-d="comprobar">Comprobar ahora</button><button type="button" class="boton-secundario" data-d="archivos">Comprobar archivos publicados</button><button type="button" class="boton-secundario" data-d="copiar">Copiar informe</button><button type="button" class="boton-secundario" data-d="recargar">Recargar la app</button><button type="button" class="boton-secundario" data-d="limpiar">Limpiar versiones antiguas</button><button type="button" class="boton-secundario" data-d="borrar">Borrar errores</button></div><p id="estadoDiagV273" class="nota-v266" role="status"></p>';
    ancla.insertAdjacentElement("afterend", d);
    const lista = d.querySelector(".lista-diag-v273"), msg = d.querySelector("#estadoDiagV273");
    let ocupado = false;
    async function correr(profundo) { if (ocupado) return; ocupado = true; msg.textContent = profundo ? "Comprobando archivos… (unos segundos)" : "Comprobando…"; try { pintarDiagnostico(await reunirDiagnostico(profundo), lista); msg.textContent = "Comprobado " + new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) + "."; } catch (e) { msg.textContent = "No se pudo completar la comprobación."; } ocupado = false; }
    d.addEventListener("toggle", () => { if (d.open) correr(false); });
    d.addEventListener("click", async e => {
      const b = e.target.closest("button[data-d]"); if (!b) return; const a = b.dataset.d;
      if (a === "comprobar") correr(false); else if (a === "archivos") correr(true);
      else if (a === "recargar") location.reload();
      else if (a === "limpiar") { msg.textContent = "Limpiando…"; const r = await limpiarCaches(true); const txt = r.borradas ? "Se borraron " + r.borradas + " versiones antiguas de la app. Tus datos no se tocan." : (r.motivo ? "No se limpió: aún no hay una versión actual completa en caché." : "No había versiones antiguas que borrar."); await correr(false); msg.textContent = txt; }
      else if (a === "borrar") { lsDel(K_ERR); correr(false); }
      else if (a === "copiar") {
        if (!informeV273) await correr(false);
        try { await navigator.clipboard.writeText(informeV273); msg.textContent = "Informe copiado. Pégalo en un mensaje."; }
        catch (err) { const t = document.createElement("textarea"); t.value = informeV273; t.className = "informe-diag-v273"; t.readOnly = true; d.appendChild(t); t.focus(); t.select(); msg.textContent = "Copia el texto de abajo (mantén pulsado y elige Copiar)."; }
      }
    });
  }

  /* ================= 5b. LIMPIEZA DE VERSIONES ANTIGUAS ================= */
  function numCache(n) { const m = /^mi-servicio-v(\d+)$/.exec(n); return m ? parseInt(m[1], 10) : null; }
  async function limpiarCaches(forzar) {
    try {
      if (!window.caches) return { borradas: 0, quedan: 0 };
      const build = buildInstalada(), m = /-(\d+)$/.exec(build); if (!m) return { borradas: 0, quedan: 0 };
      const actual = "mi-servicio-v" + m[1], nombres = await caches.keys();
      if (!nombres.includes(actual)) return { borradas: 0, quedan: nombres.length, motivo: "sin caché actual" };
      const numActual = parseInt(m[1], 10);
      const propias = nombres.map(n => [n, numCache(n)]).filter(x => x[1] !== null);
      const anteriores = propias.filter(x => x[1] < numActual).sort((a, b) => b[1] - a[1]);
      const conservar = new Set([actual]);
      propias.filter(x => x[1] > numActual).forEach(x => conservar.add(x[0]));
      if (anteriores[0]) conservar.add(anteriores[0][0]);
      let borradas = 0;
      for (const [n] of propias) { if (!conservar.has(n)) { try { if (await caches.delete(n)) borradas++; } catch (e) {} } }
      return { borradas, quedan: nombres.length - borradas };
    } catch (e) { return { borradas: 0, quedan: 0 }; }
  }
  function programarLimpieza() { setTimeout(() => { limpiarCaches(false); }, 6000); }

  /* ================= 5c. PRÓXIMO EVENTO EN EL GRÁFICO DE INICIO ================= */
  const ICONOS_EV = { personal: "🗓️", vacaciones: "🏖️", trabajo: "💼", cita: "📍", viaje: "✈️", otro: "•" };
  const DIAS_VISTA_EV = 14;
  function iso2(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function candidatosEventos() {
    const ahora = new Date(), hoy = iso2(ahora), hh = String(ahora.getHours()).padStart(2, "0") + ":" + String(ahora.getMinutes()).padStart(2, "0");
    const lim = iso2(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + DIAS_VISTA_EV, 12));
    const l = [];
    const vale = (f, todo, hora) => f >= hoy && f <= lim && !(f === hoy && !todo && hora && hora < hh);
    try { const ev = (window.MiServicioEventosCalendario && window.MiServicioEventosCalendario.listar()) || []; ev.forEach(e => { if (vale(e.fecha, e.todoElDia, e.hora)) l.push({ fecha: e.fecha, todo: !!e.todoElDia, hora: e.todoElDia ? "" : (e.hora || ""), titulo: e.titulo, icono: ICONOS_EV[e.tipo] || "🗓️" }); }); } catch (e) {}
    try { const ag = (typeof estado !== "undefined" && estado.agendaSalidas) || {}; Object.keys(ag).forEach(f => { const v = ag[f] || {}; const hora = /^\d{2}:\d{2}$/.test(String(v.hora || "")) ? v.hora : ""; if (/^\d{4}-\d{2}-\d{2}$/.test(f) && vale(f, !hora, hora)) l.push({ fecha: f, todo: !hora, hora, titulo: v.companero ? "Salida con " + v.companero : "Salida planificada", icono: "🚶", origen: "plan" }); }); } catch (e) {}
    l.sort((x, y) => x.fecha.localeCompare(y.fecha) || (x.todo === y.todo ? (x.hora || "").localeCompare(y.hora || "") : (x.todo ? -1 : 1)));
    return l;
  }
  function etiquetaDia(f) {
    const hoy = new Date(), h = iso2(hoy), m = iso2(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1, 12));
    if (f === h) return "Hoy"; if (f === m) return "Mañana";
    const d = new Date(f + "T12:00:00"); return d.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
  }
  function pintarEventoChip() {
    const art = document.querySelector("#vista-inicio .inicio-resumen-grid"); if (!art) return;
    let chip = art.querySelector(".evento-chip-v276");
    const accion = document.getElementById("e08InicioAccion");
    const contexto = accion && !accion.hidden ? accion._contexto : null;
    // La salida de hoy ya tiene su propio acceso y los datos en el calendario.
    // Los eventos personales/Apple Calendar nunca se excluyen por compartir fecha.
    const l = candidatosEventos().filter(e => !(e.origen === "plan" && contexto && ["plan","verplan"].includes(contexto.accion) && e.fecha === contexto.fecha));
    if (!l.length) { if (chip) chip.remove(); return; }
    const e = l[0], mismos = l.filter(x => x.fecha === e.fecha).length - 1;
    if (!chip) {
      chip = document.createElement("button"); chip.type = "button"; chip.className = "evento-chip-v276";
      chip.innerHTML = '<span class="ico-ev-v276" aria-hidden="true"></span><span class="txt-ev-v276"><small></small><strong></strong></span><b class="mas-ev-v276" hidden></b>';
      chip.addEventListener("click", () => {
        const f=chip.dataset.fecha;
        seleccionarVista("plan");
        if(!/^\d{4}-\d{2}-\d{2}$/.test(f||""))return;
        const d=new Date(f+"T12:00:00");
        if(!Number.isFinite(d.getTime()))return;
        referenciaCalendarioV260=new Date(d.getFullYear(),d.getMonth(),1,12);
        actualizarCalendarioInicio();
        abrirDetalleDiaV260(d.getDate(),d.getMonth(),d.getFullYear(),registros().filter(r=>String(r.fecha).slice(0,10)===f));
      });
      art.appendChild(chip);
    }
    const cuando = etiquetaDia(e.fecha) + " · " + (e.todo ? "Todo el día" : e.hora);
    const poner = (sel, t) => { const n=chip.querySelector(sel); if(n.textContent!==t)n.textContent=t; };
    poner(".ico-ev-v276",e.icono); poner("small",cuando); poner("strong",e.titulo);
    const mas = chip.querySelector(".mas-ev-v276"); mas.hidden = mismos <= 0; poner(".mas-ev-v276",mismos > 0 ? "+" + mismos : "");
    chip.setAttribute("aria-label", "Próximo evento: " + e.titulo + ", " + cuando + (mismos > 0 ? ", y " + mismos + " más ese día" : "") + ". Abrir calendario");
    chip.dataset.fecha = e.fecha;
  }
  function instalarEventoChip() {
    pintarEventoChip();
    ["miServicio:eventosCalendarioActualizados", "miServicio:registroGuardadoV188"].forEach(ev => window.addEventListener(ev, () => setTimeout(pintarEventoChip, 150)));
    visualCada("evento-proximo",pintarEventoChip,60000,{vista:"inicio",alActivar:true});
    document.addEventListener("visibilitychange", () => { if (!document.hidden) pintarEventoChip(); });
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".nav-item")) setTimeout(pintarEventoChip, 150); });
  }


  /* ================= 5d. COMPROBACIÓN DE LOS NÚMEROS DE LOS GLOBOS ================= */
  /* Algunas versiones de iOS (p. ej. betas) han dejado sin pintar horas y porcentajes. Se comprueba sin avisar:
     1) ¿tienen tamaño, color y opacidad visibles y nada los tapa?  2) si no, se fuerza un repintado.
     3) si sigue mal, se activa un aspecto simplificado (sin animaciones ni sombras) y se anota en el diagnóstico. */
  function registrarFallo(m) {
    try { const l = errores(); l.unshift({ t: new Date().toISOString(), k: "globos", m: String(m).slice(0, 300), s: "v276.js" }); localStorage.setItem(K_ERR, JSON.stringify(l.slice(0, 20))); } catch (e) {}
  }
  function globosFallan() {
    const vista = $("vista-inicio"); if (!vista || !vista.classList.contains("activa")) return null;
    const nodos = [...document.querySelectorAll("#graficoInicio .orbita-actividad")]; if (!nodos.length) return null;
    const malos = [];
    nodos.forEach(n => {
      n.querySelectorAll(":scope>span:not(.sector-icono),:scope>b").forEach(s => {
        if (!/\d/.test(s.textContent)) return;
        const c = getComputedStyle(s), r = s.getBoundingClientRect();
        let ok = r.width > 2 && r.height > 2 && c.visibility === "visible" && c.display !== "none" && parseFloat(c.opacity) > 0.05 && !/rgba?\(\s*\d+,\s*\d+,\s*\d+,\s*0\s*\)|transparent/.test(c.color + c.webkitTextFillColor) && parseFloat(c.fontSize) >= 5;
        if (ok) { const x = r.left + r.width / 2, y = r.top + r.height / 2, el = document.elementFromPoint(x, y); if (el && !(s === el || s.contains(el) || n.contains(el)) && el.closest("#graficoInicio")) ok = false; }
        if (!ok) malos.push(s.textContent.trim());
      });
    });
    return malos.length ? malos : false;
  }
  function comprobarGlobos() {
    let m = globosFallan(); if (!m) return;
    document.querySelectorAll("#graficoInicio .orbita-actividad>span,#graficoInicio .orbita-actividad>b").forEach(s => { const d = s.style.display; s.style.display = "none"; void s.offsetHeight; s.style.display = d; });
    setTimeout(() => {
      m = globosFallan(); if (!m) return;
      document.body.classList.add("globos-seguros-v276");
      registrarFallo("Números de los globos no visibles (" + m.join(", ") + "): aspecto simplificado activado");
    }, 400);
  }
  function instalarComprobacionGlobos() {
    setTimeout(comprobarGlobos, 3500);
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest('.nav-item[data-vista="inicio"]')) setTimeout(comprobarGlobos, 900); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(comprobarGlobos, 900); });
  }


  /* ================= 8. PERSONAJE QUE EVOLUCIONA + GLOBOS CON VIDA ================= */
  /* Todo se calcula con tus registros; no se guarda nada nuevo. */
  const ACC_RANGO = { h50: "🧢", h100: "🎒", h250: "🌟", h500: "👑" };
  const NOMBRE_RANGO = { h50: "gorra por 50 horas", h100: "mochila por 100 horas", h250: "estrella por 250 horas", h500: "corona por 500 horas" };
  let evoCache = { t: 0, v: null };
  function evolucion() {
    const ahora = Date.now(); if (evoCache.v && ahora - evoCache.t < 20000) return evoCache.v;
    let racha = 0, g = {};
    try { const L = window.MiServicioV267 && window.MiServicioV267.calcularLogros; if (L) { const i = L(); racha = i.rachaActual || 0; g = i.ganados || {}; } } catch (e) {}
    const rango = g.h500 ? "h500" : g.h250 ? "h250" : g.h100 ? "h100" : g.h50 ? "h50" : "";
    evoCache = { t: ahora, v: { racha: racha >= 14 ? 14 : racha >= 7 ? 7 : racha >= 3 ? 3 : 0, rango } };
    return evoCache.v;
  }
  function franjaDia() { const h = new Date().getHours(); return (h >= 21 || h < 7) ? "noche" : (h >= 19 ? "tarde" : "dia"); }
  function estacionAnio() { const m = new Date().getMonth(); return m >= 2 && m <= 4 ? "primavera" : m <= 7 && m >= 5 ? "verano" : m >= 8 && m <= 10 ? "otono" : "invierno"; }
  function envolverContextoPersonaje() {
    const orig = window.obtenerContextoVisualPersonajeV186; if (typeof orig !== "function" || orig.__v276) return;
    const nuevo = function () {
      let r = null; try { r = orig.apply(this, arguments); } catch (e) {}
      try {
        const p = $("animalProgreso"), ev = evolucion();
        if (p) { p.dataset.rachaV276 = String(ev.racha); p.dataset.rangoV276 = ev.rango; p.dataset.franjaV276 = franjaDia(); p.dataset.estacionV276 = estacionAnio(); }
        if (!r && ev.rango) r = { tipo: "normal", accesorio: ACC_RANGO[ev.rango], descripcion: "Lleva " + NOMBRE_RANGO[ev.rango] + (ev.racha >= 3 ? " · racha de " + ev.racha + " días" : ""), tono: "normal" };
        const eqA = ar110Equipado(); if (eqA) r = Object.assign({ tipo: "normal", descripcion: "Luce su complemento favorito", tono: "normal" }, r || {}, { accesorio: eqA });
      } catch (e) {}
      return r;
    };
    nuevo.__v276 = true; window.obtenerContextoVisualPersonajeV186 = nuevo;
  }
  function progresoMes() { const e = $("porcentajeObjetivo"); const n = e ? parseFloat((e.textContent.match(/[\d.,]+/) || ["0"])[0].replace(",", ".")) : 0; return isNaN(n) ? 0 : n; }
  function marcarMeta() {
    const g = $("graficoInicio"); if (!g) return;
    const lograda = progresoMes() >= 100;
    if (g.classList.contains("meta-lograda-v276") !== lograda) g.classList.toggle("meta-lograda-v276", lograda);
  }
  function instalarVida() {
    envolverContextoPersonaje();
    marcarMeta(); visualCada("meta-globos",marcarMeta,60000,{vista:"inicio",alActivar:true});
    const pct=$("porcentajeObjetivo"); if(pct)new MutationObserver(marcarMeta).observe(pct,{childList:true,characterData:true,subtree:true});
    document.addEventListener("touchstart", function () {}, { passive: true }); /* activa :active en iOS */
    window.addEventListener("miServicio:registroGuardadoV188", () => { evoCache.t = 0; setTimeout(marcarMeta, 400); });
    try { if (typeof window.actualizarPersonajeProgreso === "function") window.actualizarPersonajeProgreso(progresoMes()); } catch (e) {}
  }


  /* ================= 9. COMPAÑEROS + AÑO DE SERVICIO (Estadísticas) ================= */
  /* Todo se calcula con tus registros; no se guarda nada nuevo. */
  const MESES_L = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function sinAcentos(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function deISO(s) { const p = String(s).slice(0, 10).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }
  function hoyRelativo(f) {
    const d = Math.round((new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 12) - deISO(f)) / 86400000);
    if (d <= 0) return "hoy"; if (d === 1) return "ayer"; if (d < 14) return "hace " + d + " días";
    if (d < 60) return "hace " + Math.round(d / 7) + " semanas"; return "hace " + Math.round(d / 30.4) + " meses";
  }
  function calcularCompaneros() {
    const mapa = new Map(), limite = fechaISO(new Date(new Date().getFullYear() - 1, new Date().getMonth(), new Date().getDate()));
    registros().forEach(r => {
      const f = String(r.fecha).slice(0, 10), min = Math.max(0, Number(r.minutos) || 0), nom = String(r.companero || "").trim();
      if (!nom || min <= 0 || f < limite) return;
      nom.split(/\s*(?:,|;|\sy\s|\se\s|&)\s*/i).map(x => x.trim()).filter(Boolean).forEach(n => {
        const k = sinAcentos(n); if (!k) return;
        let c = mapa.get(k); if (!c) { c = { nombres: {}, min: 0, n: 0, dias: new Set(), ultima: "" }; mapa.set(k, c); }
        c.nombres[n] = (c.nombres[n] || 0) + 1; c.min += min; c.dias.add(f); if (f > c.ultima) c.ultima = f;
      });
    });
    return Array.from(mapa.values()).map(c => { const nombre = Object.keys(c.nombres).sort((a, b) => c.nombres[b] - c.nombres[a])[0]; return { nombre, min: c.min, salidas: c.dias.size, ultima: c.ultima }; })
      .sort((a, b) => b.min - a.min).slice(0, 6);
  }
  function tonoNombre(n) { let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return h; }
  function pintarCompaneros() {
    const s = $("companerosV276"); if (!s) return;
    const lista = calcularCompaneros(), ol = s.querySelector(".comp-lista-v276");
    s.hidden = !lista.length; if (!lista.length) { ol.textContent = ""; return; }
    s.querySelector(".comp-sub-v276").textContent = "Últimos 12 meses · con quién más sales";
    const mx = Math.max(1, ...lista.map(c => c.min)); ol.textContent = "";
    lista.forEach((c, i) => {
      const li = document.createElement("li"); li.style.setProperty("--i", String(i)); li.style.setProperty("--h", String(tonoNombre(c.nombre)));
      const av = document.createElement("span"); av.className = "comp-avatar-v276"; av.setAttribute("aria-hidden", "true"); av.textContent = c.nombre.trim().charAt(0).toUpperCase();
      if (i < 3) { const m = document.createElement("i"); m.className = "comp-medalla-v276"; m.textContent = ["🥇", "🥈", "🥉"][i]; av.appendChild(m); }
      const cu = document.createElement("div"); cu.className = "comp-cuerpo-v276";
      const st = document.createElement("strong"); st.textContent = c.nombre.charAt(0).toUpperCase() + c.nombre.slice(1);
      const sm = document.createElement("small"); sm.textContent = fmt(c.min) + " · " + c.salidas + (c.salidas === 1 ? " salida" : " salidas") + " · última " + hoyRelativo(c.ultima);
      const br = document.createElement("span"); br.className = "comp-barra-v276"; br.setAttribute("aria-hidden", "true"); const b = document.createElement("b"); b.style.width = Math.max(6, Math.round(c.min / mx * 100)) + "%"; br.appendChild(b);
      cu.append(st, sm, br); li.append(av, cu); ol.appendChild(li);
    });
  }
  function instalarCompaneros() {
    if ($("companerosV276")) { pintarCompaneros(); return; }
    const ancla = $("segmentoStatsV264"); if (!ancla) return;
    const s = document.createElement("section"); s.id = "companerosV276"; s.className = "tarjeta companeros-v276"; s.hidden = true;
    s.innerHTML = '<h2 class="titulo-bloque-v267">Compañeros</h2><p class="comp-sub-v276"></p><ol class="comp-lista-v276"></ol>';
    ancla.insertAdjacentElement("afterend", s); pintarCompaneros();
  }

  /* ---- Año de servicio (septiembre – agosto) ---- */
  let anioV276 = null;
  function anioServicioHoy() { const h = new Date(); return h.getMonth() >= 8 ? h.getFullYear() + 1 : h.getFullYear(); }
  function calcularAnio(anio) {
    const meses = [], porDia = new Map(), tipos = {}; TIPOS.forEach(x => tipos[x] = 0);
    for (let i = 0; i < 12; i++) { const b = new Date(anio - 1, 8 + i, 1, 12); meses.push({ y: b.getFullYear(), m: b.getMonth(), min: 0 }); }
    const ini = anio - 1 + "-09-01", fin = anio + "-08-31";
    registros().forEach(r => {
      const f = String(r.fecha).slice(0, 10), min = Math.max(0, Number(r.minutos) || 0); if (f < ini || f > fin || min <= 0) return;
      const y = +f.slice(0, 4), m = +f.slice(5, 7) - 1, mm = meses.find(x => x.y === y && x.m === m); if (mm) mm.min += min;
      porDia.set(f, (porDia.get(f) || 0) + min); if (tipos[r.tipo] !== undefined) tipos[r.tipo] += min;
    });
    const total = meses.reduce((a, x) => a + x.min, 0), dias = Array.from(porDia.keys()).sort();
    let racha = 0, cur = 0, prev = null; dias.forEach(f => { const d = deISO(f); cur = prev && Math.round((d - prev) / 86400000) === 1 ? cur + 1 : 1; racha = Math.max(racha, cur); prev = d; });
    const mejor = meses.reduce((a, x) => x.min > a.min ? x : a, meses[0]), activos = meses.filter(x => x.min > 0).length;
    return { anio, meses, total, diasActivos: dias.length, racha, mejor, tipos, promedio: activos ? Math.round(total / activos) : 0 };
  }
  function cuentaArribaV276(el, destino, formateo) {
    if (movReducido() || destino <= 0) { el.textContent = formateo(destino); return; }
    const t0 = performance.now(), dur = 900; cancelAnimationFrame(el.__raf || 0);
    const paso = ahora => { const k = Math.min(1, (ahora - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = formateo(destino * e); if (k < 1) el.__raf = requestAnimationFrame(paso); else el.textContent = formateo(destino); };
    el.__raf = requestAnimationFrame(paso);
  }
  function pintarAnio(animar) {
    const s = $("anioServicioV276"); if (!s) return;
    if (anioV276 === null) anioV276 = anioServicioHoy();
    const d = calcularAnio(anioV276);
    s.querySelector(".anio-titulo-v276").textContent = "Tu año en cifras · " + d.anio;
    s.querySelector(".anio-sub-v276").textContent = "septiembre " + (d.anio - 1) + " – agosto " + d.anio;
    const mx = Math.max(1, ...d.meses.map(x => x.min)), barras = s.querySelector(".anio-barras-v276"); barras.textContent = "";
    d.meses.forEach((x, i) => {
      const c = document.createElement("div"); c.className = "anio-mes-v276" + (x === d.mejor && x.min > 0 ? " mejor" : ""); c.style.setProperty("--i", String(i)); c.title = MESES_L[x.m] + ": " + (x.min ? fmt(x.min) : "sin actividad");
      const b = document.createElement("i"); b.style.height = Math.max(x.min ? 8 : 3, Math.round(x.min / mx * 100)) + "%"; if (!x.min) b.className = "vacio";
      const l = document.createElement("small"); l.textContent = MESES_L[x.m].charAt(0).toUpperCase(); c.append(b, l); barras.appendChild(c);
    });
    const total = s.querySelector(".anio-total-v276"); total.setAttribute("aria-label", "Total del año de servicio: " + fmt(d.total));
    if (animar) cuentaArribaV276(total, d.total, fmt); else total.textContent = fmt(d.total);
    const horasEl = s.querySelector(".anio-datos-v276"); horasEl.textContent = ""; horasEl.dataset.n = ixE07Clara()||d.promedio !== d.total ? "4" : "3";
    [[String(d.diasActivos), d.diasActivos === 1 ? "día activo" : "días activos"], [String(d.racha), "racha máxima"], [d.total ? MESES_L[d.mejor.m].charAt(0).toUpperCase() + MESES_L[d.mejor.m].slice(1) : "—", "mejor mes"], [ixE07Clara()?String(window.MiServicioE08?.cursosPeriodo(registros(),{inicio:(d.anio-1)+"-09-01",fin:d.anio+"-09-01"})||0):fmt(d.promedio), ixE07Clara()?"cursos bíblicos":"media al mes"]].filter((p, i) => !(i === 3 && !ixE07Clara() && d.promedio === d.total)).forEach(p => {
      const e = document.createElement("div"); const b = document.createElement("strong"); b.textContent = p[0]; const sm = document.createElement("small"); sm.textContent = p[1]; e.append(b, sm); horasEl.appendChild(e);
    });
    s.querySelector(".anio-compartir-v276").disabled = !d.total;
    s.classList.toggle("sin-datos-v276", !d.total);
    try { vtPintar(); } catch (e) {}
  }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function imagenAnio(d) {
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920; const c = cv.getContext("2d"), fam = '-apple-system, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif';
    const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, "#0a1a44"); g.addColorStop(.5, "#1c47a3"); g.addColorStop(1, "#08102a"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const rg = c.createRadialGradient(880, 240, 20, 880, 240, 640); rg.addColorStop(0, "rgba(140,185,255,.5)"); rg.addColorStop(1, "rgba(140,185,255,0)"); c.fillStyle = rg; c.fillRect(0, 0, 1080, 1100);
    c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,.72)"; c.font = "600 40px " + fam; c.fillText("MI AÑO DE SERVICIO", 540, 170);
    c.fillStyle = "#fff"; c.font = "800 150px " + fam; c.fillText(String(d.anio), 540, 330);
    c.fillStyle = "rgba(255,255,255,.6)"; c.font = "500 42px " + fam; c.fillText("septiembre " + (d.anio - 1) + " – agosto " + d.anio, 540, 400);
    c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 24; c.fillStyle = "#fff"; c.font = "800 190px " + fam;
    const horas = Math.floor(d.total / 60), mins = d.total % 60; c.fillText(String(horas), 540, 700); c.shadowBlur = 0;
    c.fillStyle = "rgba(255,255,255,.85)"; c.font = "600 54px " + fam; c.fillText("horas" + (mins ? " y " + mins + " min" : ""), 540, 775);
    const mx = Math.max(1, ...d.meses.map(x => x.min)), x0 = 90, bw = 56, gap = 18, base = 1240, alto = 330;
    d.meses.forEach((m, i) => {
      const x = x0 + i * (bw + gap), h = Math.max(m.min ? 18 : 6, m.min / mx * alto), y = base - h, mejor = m === d.mejor && m.min > 0;
      const gr = c.createLinearGradient(0, y, 0, base); if (mejor) { gr.addColorStop(0, "#ffe08a"); gr.addColorStop(1, "#e79a1d"); } else { gr.addColorStop(0, "#9ec7ff"); gr.addColorStop(1, "#2f6fe0"); }
      c.fillStyle = m.min ? gr : "rgba(255,255,255,.14)"; rrect(c, x, y, bw, h, Math.min(16, h / 2)); c.fill();
      c.fillStyle = "rgba(255,255,255,.7)"; c.font = "600 30px " + fam; c.fillText(MESES_L[m.m].charAt(0).toUpperCase(), x + bw / 2, base + 46);
    });
    const datos = [[String(d.diasActivos), d.diasActivos === 1 ? "día activo" : "días activos"], [String(d.racha), "racha máxima"], [d.total ? MESES_L[d.mejor.m] : "—", "mejor mes"]];
    datos.forEach((p, i) => { const x = 210 + i * 330; c.fillStyle = "#fff"; c.font = "800 62px " + fam; c.fillText(p[0], x, 1500); c.fillStyle = "rgba(255,255,255,.65)"; c.font = "500 34px " + fam; c.fillText(p[1], x, 1550); });
    c.fillStyle = "rgba(255,255,255,.7)"; c.font = "600 38px " + fam; c.fillText("Media: " + fmt(d.promedio) + " al mes", 540, 1650);
    c.fillStyle = "rgba(255,255,255,.45)"; c.font = "600 34px " + fam; c.fillText("Mi Servicio", 540, 1860);
    return cv;
  }
  async function compartirAnio(btn) {
    const msg = $("anioServicioV276").querySelector(".anio-estado-v276"); const d = calcularAnio(anioV276 === null ? anioServicioHoy() : anioV276);
    try {
      const cv = imagenAnio(d), blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error("sin imagen")), "image/png"));
      const nombre = "MiServicio-anio-" + d.anio + ".png", file = new File([blob], nombre, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        try { await navigator.share({ files: [file], title: "Mi año de servicio " + d.anio }); msg.textContent = "Imagen compartida ✓"; return; } catch (e) { if (e && e.name === "AbortError") return; }
      }
      const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); msg.textContent = "Imagen descargada ✓";
    } catch (e) { msg.textContent = "No se pudo crear la imagen."; }
  }
  function fusionarCalor() {
    const host = $("anioServicioV276"), c = $("calorAnualV267"); if (!host || !c || host.contains(c)) return !!(host && c);
    host.insertBefore(c, host.querySelector(".anio-compartir-v276")); c.classList.add("calor-fusionado-v276"); return true;
  }
  function esperarCalor(n) { if (fusionarCalor() || n <= 0) return; setTimeout(() => esperarCalor(n - 1), 700); }
  function instalarAnio() {
    if ($("anioServicioV276")) { pintarAnio(false); fusionarCalor(); return; }
    const ancla = $("segmentoStatsV264"); if (!ancla) return;
    const s = document.createElement("section"); s.id = "anioServicioV276"; s.className = "tarjeta anio-v276";
    s.innerHTML = '<div class="anio-cab-v276"><button type="button" class="boton-periodo" data-a="-1" aria-label="Año de servicio anterior">‹</button><div><h2 class="anio-titulo-v276"></h2><p class="anio-sub-v276"></p></div><button type="button" class="boton-periodo" data-a="1" aria-label="Año de servicio siguiente">›</button></div>' +
      '<div class="anio-total-v276" role="img"></div><div class="anio-barras-v276" aria-hidden="true"></div><div class="anio-datos-v276"></div>' +
      '<button type="button" class="boton-secundario anio-compartir-v276">✨ Compartir tarjeta del año</button><p class="anio-estado-v276" role="status"></p>';
    ancla.insertAdjacentElement("afterend", s);
    s.addEventListener("click", e => {
      if (e.target.closest("#calorAnualV267")) return; /* el calendario gestiona sus propios clics */
      const a = e.target.closest(".anio-cab-v276 [data-a]");
      if (a) { anioV276 += Number(a.dataset.a); pintarAnio(true); const c = $("calorAnualV267"), nav = c && c.querySelector('[data-a="' + a.dataset.a + '"]'); if (nav) nav.click(); return; }
      const b = e.target.closest(".anio-compartir-v276"); if (b) compartirAnio(b);
    });
    pintarAnio(true); esperarCalor(8);
  }
  function instalarEstadisticasNuevas() {
    const todo = () => { try { instalarCompaneros(); instalarAnio(); } catch (e) { console.warn("[V276 estadísticas]", e); } };
    todo();
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(() => { try { pintarCompaneros(); pintarAnio(false); } catch (e) {} }, 450));
    document.addEventListener("click", e => {
      if (e.target.closest && e.target.closest('.nav-item[data-vista="estadisticas"]')) setTimeout(() => { try { pintarCompaneros(); pintarAnio(true); } catch (er) {} }, 150);
      if (e.target.closest && e.target.closest("[data-seg-v264]")) setTimeout(() => { try { pintarAnio(true); } catch (er) {} }, 60);
    });
  }

  /* ================= 6. CAMBIOS SIN SINCRONIZAR ================= */
  function pendientes() {
    let base = 0; const crudo = ls("miServicio.ultimaSyncOneDrive");
    if (crudo) { let v = crudo; try { v = JSON.parse(crudo); } catch (e) {} base = Date.parse(v) || 0; }
    let flag = false; try { flag = JSON.parse(ls("miServicio.onedriveCambioLocalPendiente") || "false") === true; } catch (e) {}
    if (!base && !flag) return null;
    const n = registros().filter(r => (Date.parse(r.modificadoEn || r.creadoEn || 0) || 0) > base + 1000).length;
    return (n || flag) ? { n, flag } : null;
  }
  function pintarPendientes() {
    const box = $("estadoConexionV190"); if (!box) return;
    let b = box.querySelector(".pendientes-v273"); const p = pendientes();
    if (!p) { if (b) b.remove(); box.removeAttribute("data-pendientes-v273");
      if(box.dataset.e15Pendiente){delete box.dataset.e15Pendiente;try{const e=JSON.parse(ls("miServicio.estadoSyncV134")||"null");pintarEstadoConexionV190(e?.texto,e?.tipo||"ok")}catch(e){}}
      return;
    }
    if(!box.classList.contains("estado-sync-v190")&&!box.classList.contains("estado-offline-v190")){
      const label=$("estadoConexionTextoV190");
      if(label&&/^(Al día|Local|Pendiente)$/.test(label.textContent.trim())){
        if(label.textContent!=="Pendiente")label.textContent="Pendiente";
        box.classList.remove("estado-online-v190","estado-local-v190");box.classList.add("estado-pendiente-v190");box.dataset.e15Pendiente="1";
      }
    }
    if (!b) { b = document.createElement("span"); b.className = "pendientes-v273"; box.appendChild(b); }
    const texto=p.n?String(p.n):"•";if(b.textContent!==texto)b.textContent=texto;
    const t = p.n ? p.n + (p.n === 1 ? " cambio sin sincronizar con OneDrive" : " cambios sin sincronizar con OneDrive") : "Hay cambios sin sincronizar con OneDrive";
    b.title = t; b.setAttribute("aria-label", t); box.setAttribute("data-pendientes-v273", "1");
  }
  function instalarPendientes() {
    pintarPendientes();
    ["miServicio:estadoSyncV190", "miServicio:registroGuardadoV188"].forEach(ev => window.addEventListener(ev, () => setTimeout(pintarPendientes, 250)));
    visualCada("indicador-pendientes",pintarPendientes,30000,{alActivar:false});
    document.addEventListener("visibilitychange", () => { if (!document.hidden) pintarPendientes(); });
  }

  /* ================= 7. ACCESIBILIDAD ================= */
  function etiquetarAccesibilidad() {
    try {
      document.querySelectorAll("#graficoInicio .orbita-actividad").forEach(n => {
        const nombre = ((n.querySelector(":scope > span:not(.sector-icono)") || {}).textContent || n.dataset.actividadInicio || "Actividad").trim();
        const texto = (n.innerText || "").replace(/\s+/g, " ").trim();
        n.setAttribute("role", "img"); n.setAttribute("aria-label", texto && texto !== nombre ? texto : nombre);
      });
      const c = document.querySelector("#graficoInicio .orbita-centro");
      if (c) { c.setAttribute("role", "img"); c.setAttribute("aria-label", "Total del mes: " + (c.innerText || "").replace(/\s+/g, " ").trim()); }
      const an = document.querySelector("#seccionAnillosV269 .anillos-svg-v269 svg");
      if (an) { const t = Array.from(document.querySelectorAll("#seccionAnillosV269 .anillos-leyenda-v269 li")).map(li => (li.getAttribute("title") || "")).filter(Boolean).join(". "); an.setAttribute("aria-label", "Anillos de progreso. " + t); }
      const barra = document.querySelector("#seccionObjetivoInicioV260 .barra-progreso, #seccionObjetivoInicioV260 [class*=barra]");
      const pct = document.querySelector("#seccionObjetivoInicioV260 [class*=porcentaje], #porcentajeObjetivoInicio");
      if (barra && pct && !barra.getAttribute("role")) { const v = parseInt(pct.textContent, 10); if (!Number.isNaN(v)) { barra.setAttribute("role", "progressbar"); barra.setAttribute("aria-valuemin", "0"); barra.setAttribute("aria-valuemax", "100"); barra.setAttribute("aria-valuenow", String(Math.min(100, v))); barra.setAttribute("aria-label", "Progreso del objetivo mensual"); } }
      document.querySelectorAll("button:not([aria-label])").forEach(b => { if (!(b.textContent || "").trim() && !b.querySelector("img[alt]") && b.title) b.setAttribute("aria-label", b.title); });
    } catch (e) {}
  }
  function instalarAccesibilidad() {
    etiquetarAccesibilidad(); let pend = false;
    const g = $("graficoInicio"); if (g) new MutationObserver(() => { if (pend) return; pend = true; setTimeout(() => { pend = false; etiquetarAccesibilidad(); }, 200); }).observe(g, { childList: true, subtree: true, characterData: true });
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(etiquetarAccesibilidad, 500));
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".nav-item")) setTimeout(etiquetarAccesibilidad, 300); });
  }

  /* ================= 10. PERSONAS INTERESADAS (discreto, dentro de "Detalles opcionales" de Registrar) =================
     Clave nueva: miServicio.interesadosV276 = [{id,nombre,nota,fecha}] · va en la copia JSON (ajustesLocales). */
  const K_INT = "miServicio.interesadosV276", MAX_INT = 200;
  /* V27674 · campos opcionales por persona: prox (próxima visita AAAA-MM-DD) y vis (fechas de visitas, máx. 30). Los datos antiguos no los tienen y siguen valiendo. */
  const IT_RE = /^\d{4}-\d{2}-\d{2}$/;
  function itLimpia(p) { const q = Object.assign({}, p); q.prox = typeof p.prox === "string" && IT_RE.test(p.prox) ? p.prox : ""; q.vis = Array.isArray(p.vis) ? p.vis.filter(x => typeof x === "string" && IT_RE.test(x)).sort().slice(-30) : []; return q; }
  function leerInteresados() {
    try { const a = JSON.parse(ls(K_INT) || "[]"); return Array.isArray(a) ? a.filter(x => x && typeof x.nombre === "string" && x.nombre).slice(0, MAX_INT).map(itLimpia) : []; } catch (e) { return []; }
  }
  function guardarInteresados(a) { return lsSet(K_INT, JSON.stringify(a.slice(0, MAX_INT))); }
  const itDias = (a, b) => Math.round((deISO(b) - deISO(a)) / 864e5);
  const itBase = p => (p.vis.length ? p.vis[p.vis.length - 1] : (IT_RE.test(String(p.fecha)) ? p.fecha : ""));
  function itOrdenar(a, hoy) {
    const g = p => p.prox && p.prox <= hoy ? 0 : p.prox ? 1 : 2;
    return a.slice().sort((x, y) => g(x) - g(y) || (g(x) === 2 ? (itBase(x) < itBase(y) ? -1 : itBase(x) > itBase(y) ? 1 : 0) : (x.prox < y.prox ? -1 : x.prox > y.prox ? 1 : 0)));
  }
  function itPendientes(hoy) { hoy = hoy || fechaISO(new Date()); return leerInteresados().filter(p => p.prox && p.prox <= hoy).length; }
  function itEstado(p, hoy) {
    if (p.prox && p.prox <= hoy) { const d = itDias(p.prox, hoy); return { k: "toca", t: d === 0 ? "Toca visitar hoy" : "Visita atrasada · " + (d === 1 ? "desde ayer" : "hace " + d + " días") }; }
    if (p.prox) { const d = itDias(hoy, p.prox), f = deISO(p.prox); return { k: "prox", t: "Próxima visita: " + SY_DIAS3(f) + " " + f.getDate() + (d === 1 ? " (mañana)" : " (en " + d + " días)") }; }
    const b = itBase(p); if (!b) return { k: "", t: "" }; const d = Math.max(0, itDias(b, hoy));
    return { k: "", t: (p.vis.length ? "Última visita: " : "Apuntado ") + (d === 0 ? "hoy" : d === 1 ? "ayer" : "hace " + d + " días") };
  }
  function itVisitar(id) {
    const a = leerInteresados(), p = a.find(x => x.id === id); if (!p) return false; const h = fechaISO(new Date());
    if (!p.vis.includes(h)) p.vis = p.vis.concat(h).slice(-30); if (p.prox && p.prox <= h) p.prox = "";
    return guardarInteresados(a);
  }
  function itProgramar(id, iso) {
    const a = leerInteresados(), p = a.find(x => x.id === id); if (!p) return false; p.prox = IT_RE.test(String(iso)) ? iso : "";
    return guardarInteresados(a);
  }
  function pintarInteresados() {
    const r = $("interesadosV276"); if (!r) return;
    const lista = r.querySelector(".int-lista-v276"), cont = r.querySelector(".int-cuenta-v276"), msg = r.querySelector(".int-msg-v276");
    const hoy = fechaISO(new Date()), todos = leerInteresados(), a = itOrdenar(todos, hoy); lista.textContent = "";
    a.forEach(p => {
      const li = document.createElement("li");
      const t = document.createElement("span"); t.className = "int-texto-v276";
      const n = document.createElement("b"); n.textContent = p.nombre; t.appendChild(n);
      if (p.nota) { const s = document.createElement("small"); s.textContent = p.nota; t.appendChild(s); }
      const e = itEstado(p, hoy); if (e.t) { const s = document.createElement("small"); s.className = "int-est-v27674" + (e.k ? " " + e.k : ""); s.textContent = e.t; t.appendChild(s); }
      const acc = document.createElement("span"); acc.className = "int-acc-v27674";
      const v = document.createElement("button"); v.type = "button"; v.className = "int-visita-v27674"; v.textContent = "✓ Visitado"; v.setAttribute("aria-label", "Anotar visita de hoy a " + p.nombre);
      v.addEventListener("click", () => { if (itVisitar(p.id)) { pintarInteresados(); const m = r.querySelector(".int-msg-v276"); if (m) m.textContent = "Visita anotada"; } });
      const f = document.createElement("input"); f.type = "date"; f.className = "int-fecha-v27674"; f.value = p.prox; f.setAttribute("aria-label", "Próxima visita a " + p.nombre);
      f.addEventListener("change", () => { itProgramar(p.id, f.value); pintarInteresados(); });
      acc.append(v, f);
      const b = document.createElement("button"); b.type = "button"; b.className = "int-borrar-v276"; b.textContent = "✕"; b.setAttribute("aria-label", "Borrar a " + p.nombre);
      let armado = 0;
      b.addEventListener("click", () => {
        if (!armado) { armado = 1; b.textContent = "¿Borrar?"; b.classList.add("armado"); setTimeout(() => { armado = 0; b.textContent = "✕"; b.classList.remove("armado"); }, 3000); return; }
        guardarInteresados(leerInteresados().filter(x => x.id !== p.id)); pintarInteresados();
      });
      li.append(t, acc, b); lista.appendChild(li);
    });
    cont.textContent = a.length ? String(a.length) : "";
    const lc = document.querySelector("#libretaV276 .libreta-cuenta-v276"); if (lc) lc.textContent = a.length ? String(a.length) : "";
    const lb = $("libretaV276"); if (lb) lb.classList.toggle("pend", itPendientes(hoy) > 0);
  }
  function apuntarInteresado() {
    const r = $("interesadosV276"); if (!r) return;
    const n = r.querySelector(".int-nombre-v276"), no = r.querySelector(".int-nota-v276"), px = r.querySelector(".int-prox-v27674"), m = r.querySelector(".int-msg-v276");
    const nombre = n.value.replace(/\s+/g, " ").trim().slice(0, 60);
    if (!nombre) { m.textContent = "Escribe un nombre"; n.focus(); return; }
    const a = leerInteresados();
    if (a.length >= MAX_INT) { m.textContent = "Lista llena (200)"; return; }
    a.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nombre, nota: no.value.replace(/\s+/g, " ").trim().slice(0, 200), fecha: fechaISO(new Date()), prox: px && IT_RE.test(px.value) ? px.value : "", vis: [] });
    if (!guardarInteresados(a)) { m.textContent = "No se pudo guardar"; return; }
    n.value = ""; no.value = ""; if (px) px.value = ""; m.textContent = "Apuntado"; setTimeout(() => { if (m.textContent === "Apuntado") m.textContent = ""; }, 1800);
    pintarInteresados(); n.focus();
  }
  function instalarInteresados() {
    if ($("interesadosV276")) return;
    const btn = document.createElement("button"); btn.type = "button"; btn.id = "libretaV276"; btn.className = "libreta-v276";
    btn.setAttribute("aria-label", "Interesados: abrir libreta"); btn.setAttribute("aria-expanded", "false"); btn.hidden = true;
    btn.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="3.5" width="19" height="25" rx="3" fill="currentColor" opacity=".16"/><rect x="7" y="3.5" width="19" height="25" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11.5 3.5v25" stroke="currentColor" stroke-width="1.8"/><path d="M15 10h7M15 14h7M15 18h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 8h5M4 13h5M4 18h5M4 23h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="libreta-cuenta-v276"></span>';
    const d = document.createElement("div"); d.id = "interesadosV276"; d.className = "interesados-v276"; d.hidden = true;
    d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Personas interesadas");
    d.innerHTML = '<div class="int-fondo-v276"></div><div class="int-hoja-v276"><div class="int-cab-v276"><b>Interesados</b><span class="int-cuenta-v276"></span><button type="button" class="int-cerrar-v276" aria-label="Cerrar">Listo</button></div>' +
      '<div class="int-cuerpo-v276"><div class="int-fila-v276"><input class="int-nombre-v276" type="text" maxlength="60" placeholder="Nombre" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Nombre de la persona interesada">' +
      '<button type="button" class="int-ok-v276">Apuntar</button></div>' +
      '<input class="int-nota-v276" type="text" maxlength="200" placeholder="Nota (opcional)" autocomplete="off" aria-label="Nota sobre la persona">' +
      '<label class="int-proxlab-v27674">Próxima visita (opcional) <input class="int-prox-v27674" type="date" aria-label="Fecha de la próxima visita"></label>' +
      '<p class="int-msg-v276" role="status" aria-live="polite"></p><ul class="int-lista-v276"></ul></div></div>';
    document.body.append(btn, d);
    const abrir = () => { d.hidden = false; btn.setAttribute("aria-expanded", "true"); requestAnimationFrame(() => d.classList.add("abierto")); setTimeout(() => { try { d.querySelector(".int-nombre-v276").focus({ preventScroll: true }); } catch (e) {} }, 120); };
    const cerrar = () => { d.classList.remove("abierto"); btn.setAttribute("aria-expanded", "false"); d.querySelector(".int-msg-v276").textContent = ""; setTimeout(() => { if (!d.classList.contains("abierto")) d.hidden = true; }, movReducido() ? 0 : 220); try { document.activeElement && document.activeElement.blur(); } catch (e) {} };
    btn.addEventListener("click", () => (d.hidden ? abrir() : cerrar()));
    d.querySelector(".int-cerrar-v276").addEventListener("click", cerrar);
    d.querySelector(".int-fondo-v276").addEventListener("click", cerrar);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !d.hidden) cerrar(); });
    d.querySelector(".int-ok-v276").addEventListener("click", apuntarInteresado);
    d.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); apuntarInteresado(); } }));
    const vis = () => { const v = $("vista-registrar"); const on = !!(v && v.classList.contains("activa")); btn.hidden = !on; if (!on && !d.hidden) cerrar(); };
    const v = $("vista-registrar"); if (v) new MutationObserver(vis).observe(v, { attributes: true, attributeFilter: ["class"] });
    vis(); pintarInteresados();
  }

  /* ================= 11. INICIO ENCAJADO: recuperación tras tocar la pantalla (iOS) =================
     En el iPhone, tocar/arrastrar puede mover el visor o el documento unos píxeles y dejar el ajuste de Inicio descolocado
     hasta cambiar de pestaña. Aquí se vuelve a medir al soltar el dedo y se evita que el bloqueo sea permanente. */
  function instalarRecuperacionEncaje() {
    if (typeof programarEncajeV260 !== "function") return;
    let t = 0, tb = 0;
    const activo = () => { const v = $("vista-inicio"); return !!(v && v.classList.contains("activa")); };
    const rehacer = () => { if (activo()) programarEncajeV260(true); };
    const luego = (ms) => { clearTimeout(t); t = setTimeout(rehacer, ms); };
    document.addEventListener("touchend", () => luego(380), { passive: true });
    document.addEventListener("touchcancel", () => luego(380), { passive: true });
    window.addEventListener("orientationchange", () => luego(450));
    window.addEventListener("pageshow", () => luego(100));
    window.addEventListener("scroll", () => {
      if (!document.body.classList.contains("inicio-encajado-v260")) return;
      if ((window.scrollY || 0) > 0 || (window.scrollX || 0) > 0) { try { window.scrollTo(0, 0); } catch (e) {} luego(250); }
    }, { passive: true });
    if (window.visualViewport) window.visualViewport.addEventListener("scroll", () => luego(250), { passive: true });
    /* El bloqueo por falta de espacio no debe ser eterno: un fallo transitorio se vuelve a medir pasados 1,2 s. */
    let claveReint = "", reint = 0;
    setInterval(() => {
      if (!activo() || document.hidden) return;
      if (!document.body.classList.contains("inicio-encajado-v260") && typeof bloqueoEncajeV260 !== "undefined" && bloqueoEncajeV260) {
        if (claveReint !== bloqueoEncajeV260) { claveReint = bloqueoEncajeV260; reint = 0; }
        if (reint >= 2) return; /* tamaño sin espacio real: no insistir ni repetir mediciones */
        reint++; clearTimeout(tb); tb = setTimeout(rehacer, 0);
      }
    }, 1200);
  }

  /* ================= 12. COLOR DE LA APP EN TODAS LAS PANTALLAS =================
     A partir del color elegido (--firma-base) se calculan variantes con contraste suficiente (≥ 4,5:1) para
     rellenos con texto blanco y para texto sobre botones grises, en claro y en oscuro. Las usa el estilo iOS. */
  function contraste(a, b) { const x = luminancia(a) + .05, y = luminancia(b) + .05; return Math.max(x, y) / Math.min(x, y); }
  function ajustarContraste(rgb, fondo, objetivo, haciaOscuro) {
    let c = rgb.slice(), n = 0;
    while (contraste(c, fondo) < objetivo && n++ < 40) c = mezcla(c, haciaOscuro ? [0, 0, 0] : [255, 255, 255], .08);
    return c;
  }
  function sincronizarAcento() {
    try {
      const raw = (getComputedStyle(document.body).getPropertyValue("--firma-base") || "").trim();
      if (!hexValido(raw)) return;
      const base = hexARgb(raw), s = document.body.style;
      const fuerte = ajustarContraste(base, [255, 255, 255], 4.6, true);       /* relleno con texto blanco */
      const txtClaro = ajustarContraste(base, [229, 229, 234], 4.8, true);     /* texto sobre botón gris claro */
      const txtOscuro = ajustarContraste(base, [58, 58, 60], 4.8, false);      /* texto sobre botón gris oscuro */
      const nuevo = [aHex(fuerte), aHex(txtClaro), aHex(txtOscuro), fuerte.map(Math.round).join(",")];
      if (s.getPropertyValue("--app-fuerte") === nuevo[0] && s.getPropertyValue("--app-texto-oscuro") === nuevo[2]) return;
      s.setProperty("--app-fuerte", nuevo[0]); s.setProperty("--app-texto-claro", nuevo[1]);
      s.setProperty("--app-texto-oscuro", nuevo[2]); s.setProperty("--app-fuerte-rgb", nuevo[3]);
    } catch (e) { console.warn("[V276] acento", e); }
  }
  function instalarAcento() {
    sincronizarAcento();
    try { new MutationObserver(sincronizarAcento).observe(document.body, { attributes: true, attributeFilter: ["style", "data-firma"] }); } catch (e) {}
    window.addEventListener("storage", () => setTimeout(sincronizarAcento, 0));
  }

  /* ================= 13. TÍTULO COMPACTO AL DESPLAZAR (Historial, Ajustes, Estadísticas) =================
     Cuando el título grande sale de la pantalla, aparece una barra fina translúcida con el título, como en iOS.
     Solo es visual (no recibe toques) y no cambia el diseño de las pantallas. */
  function instalarTituloCompacto() {
    if ($("tituloCompactoV276")) return;
    const b = document.createElement("div"); b.id = "tituloCompactoV276"; b.setAttribute("aria-hidden", "true");
    b.innerHTML = "<span></span>"; document.body.appendChild(b);
    const texto = b.firstChild; let pend = 0, visible = false;
    const aplica = () => ["vista-historial", "vista-ajustes", "vista-estadisticas"].some(id => { const v = $(id); return v && v.classList.contains("activa"); });
    function revisar() {
      pend = 0;
      let on = false;
      if (aplica()) {
        const t = $("tituloVista"); const r = t && t.getBoundingClientRect();
        on = !!(r && r.height > 0 && r.bottom < 34);
        if (on) { const s = (t.textContent || "").replace(/\s+/g, " ").trim(); if (texto.textContent !== s) texto.textContent = s; }
      }
      if (on !== visible) { visible = on; b.classList.toggle("visible", on); }
    }
    const pedir = () => { if (!pend) pend = requestAnimationFrame(revisar); };
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    document.addEventListener("click", () => setTimeout(pedir, 60), true);
    new MutationObserver(pedir).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
    revisar();
  }

  /* ================= 14. INICIO VIVO: anillos de progreso, cristal, entrada suave y cielo por hora =================
     Todo es decorativo: se añade al lado de lo que ya existe, no cambia cifras, posiciones ni datos. */
  const NS_SVG = "http://www.w3.org/2000/svg";
  const sinMovimiento = () => document.hidden || movReducido();
  const minDeTexto = t => { const h = /(\d+)\s*h/.exec(t), m = /(\d+)\s*min/.exec(t); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); };
  const textoDeMin = n => { n = Math.max(0, Math.round(n)); const h = Math.floor(n / 60), m = n % 60; return h === 0 ? m + " min" : m === 0 ? h + " h" : h + " h " + m + " min"; };
  let ivUltima = 0;
  const IV_D1 = 'M50 -4.5A54.5 54.5 0 0 1 50 104.5A54.5 54.5 0 0 1 50 -4.5', IV_D2 = 'M50 -5A55 55 0 0 1 50 105A55 55 0 0 1 50 -5';

  function ivDefs() {
    if ($("ivDefsV276")) return;
    const s = document.createElementNS(NS_SVG, "svg");
    s.id = "ivDefsV276"; s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.setAttribute("aria-hidden", "true");
    s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    s.innerHTML = '<defs>'
      + '<radialGradient id="ivSpec" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="ivScrim" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#0a1432" stop-opacity=".54"/><stop offset=".62" stop-color="#0a1432" stop-opacity=".42"/><stop offset="1" stop-color="#0a1432" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="ivCaus" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="ivRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".38"/></linearGradient>'
      + '</defs>';
    document.body.appendChild(s);
  }
  function ivSvgBurbuja(pct) {
    return '<svg class="orb-anillo-v276" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
      + '<ellipse cx="50" cy="54" rx="43" ry="35" fill="url(#ivScrim)"/>'
      + '<ellipse cx="35" cy="24" rx="21" ry="11" transform="rotate(-30 35 24)" fill="url(#ivSpec)"/>'
      + '<ellipse cx="60" cy="85" rx="21" ry="6.5" fill="url(#ivCaus)"/>'
      + '<circle cx="50" cy="50" r="49.3" fill="none" stroke="url(#ivRim)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>'
      + '<path class="orb-pista" d="' + IV_D1 + '" pathLength="100" fill="none"/>'
      + '<path class="orb-base" d="' + IV_D1 + '" pathLength="100" fill="none" style="--p:0" data-p="' + pct + '"/>'
      + '<path class="orb-arco" d="' + IV_D1 + '" pathLength="100" fill="none" style="--p:0" data-p="' + pct + '"/></svg>';
  }
  function ivSvgCentro(pct) {
    return '<svg class="orb-anillo-v276 orb-anillo-centro" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><title>Objetivo del mes: ' + pct + ' %</title>'
      + '<path class="orb-pista" d="' + IV_D2 + '" pathLength="100" fill="none"/>'
      + '<path class="orb-base" d="' + IV_D2 + '" pathLength="100" fill="none" style="--p:0" data-p="' + pct + '"/>'
      + '<path class="orb-arco" d="' + IV_D2 + '" pathLength="100" fill="none" style="--p:0" data-p="' + pct + '"/></svg>';
  }
  function ivPctObjetivo() { const e = $("porcentajeObjetivo"); const n = e ? parseInt((e.textContent || "").replace(/[^\d]/g, ""), 10) : NaN; return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0; }

  function ivPintarAnillos() {
    const g = $("graficoInicio"); if (!g) return;
    ivDefs();
    g.querySelectorAll(".orbita-actividad").forEach(n => {
      const pct = parseInt(((n.querySelector(":scope>b") || {}).textContent || "").replace(/[^\d]/g, ""), 10) || 0;
      const v = n.querySelector(":scope>.orb-anillo-v276");
      if (v) { v.querySelectorAll("[data-p]").forEach(c => c.dataset.p = pct); return; }
      n.insertAdjacentHTML("afterbegin", ivSvgBurbuja(pct));
    });
    const c = g.querySelector(".orbita-centro");
    if (c) {
      const pct = ivPctObjetivo(), v = c.querySelector(":scope>.orb-anillo-v276");
      if (v) { v.querySelectorAll("[data-p]").forEach(x => x.dataset.p = pct); const t = v.querySelector("title"); if (t) t.textContent = "Objetivo del mes: " + pct + " %"; }
      else c.insertAdjacentHTML("afterbegin", ivSvgCentro(pct));
    }
    ivAjustarArcos(false);
  }
  /* animar=true: los arcos parten de 0 y se dibujan; false: se colocan sin más (cambios de datos o movimiento reducido). */
  function ivAjustarArcos(animar) {
    const g = $("graficoInicio"); if (!g) return;
    const arcos = [...g.querySelectorAll(".orb-arco,.orb-base")];
    if (!animar || sinMovimiento()) { arcos.forEach(a => a.style.setProperty("--p", a.dataset.p || 0)); return; }
    g.classList.add("iv-sin-trans"); arcos.forEach(a => a.style.setProperty("--p", 0)); void g.offsetWidth; g.classList.remove("iv-sin-trans");
    requestAnimationFrame(() => requestAnimationFrame(() => arcos.forEach(a => a.style.setProperty("--p", a.dataset.p || 0))));
  }
  /* Solo cuenta las cifras de las burbujas. El total central NO se toca: visual-v260.js lanza una animación de opacidad cada vez que cambia su texto y, apiladas, dejaban el total invisible en iPhone. */
  function ivCompletarCuenta() {
    document.querySelectorAll("#graficoInicio .orbita-actividad>span[data-fin-v276]").forEach(e => { const f = e.getAttribute("data-fin-v276"); if (e.textContent !== f) e.textContent = f; e.removeAttribute("data-fin-v276"); });
  }
  let ivCuentaId = 0;
  function ivContar() {
    ivCompletarCuenta();
    if (sinMovimiento()) return;
    const g = $("graficoInicio"); if (!g) return;
    const objetivos = [...g.querySelectorAll(".orbita-actividad>span:not(.sector-icono)")].filter(e => /\d/.test(e.textContent)).map(e => ({ e, fin: e.textContent, m: minDeTexto(e.textContent) }));
    if (!objetivos.length) return;
    const id = ++ivCuentaId, t0 = performance.now(), dur = 900; let ultimo=0;
    objetivos.forEach(o => o.e.setAttribute("data-fin-v276", o.fin));
    const fin = () => { if (id === ivCuentaId) ivCompletarCuenta(); };
    const paso = ahora => {
      if (id !== ivCuentaId) return;
      const k = Math.min(1, (ahora - t0) / dur), f = 1 - Math.pow(1 - k, 3);
      if (sinMovimiento() || !$("vista-inicio")?.classList.contains("activa") || k >= 1) { fin(); return; }
      if(ahora-ultimo>=33){ultimo=ahora;objetivos.forEach(o=>{if(o.e.isConnected&&o.e.hasAttribute("data-fin-v276")){const t=textoDeMin(o.m*f);if(o.e.textContent!==t)o.e.textContent=t}});}
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
    /* Red de seguridad: si el navegador detiene los fotogramas (app en segundo plano, arranque desde el icono), las cifras acaban siempre en su valor real. */
    setTimeout(fin, dur + 250);
  }
  function ivEntrada() {
    const g = $("graficoInicio"); if (!g || !g.querySelector(".orbita-grafico")) return;
    const ahora = Date.now(); if (ahora - ivUltima < 1500) return; ivUltima = ahora;
    ivPintarAnillos();
    if (sinMovimiento()) return;
    const og = g.querySelector(".orbita-grafico");
    og.classList.remove("iv-entrada"); void og.offsetWidth; og.classList.add("iv-entrada");
    setTimeout(() => og.classList.remove("iv-entrada"), 1200);
    ivAjustarArcos(true); ivContar();
  }

  /* Cielo por hora: amanecer, día, atardecer y noche (usa si es de día según el tiempo real cuando se conoce). */
  /* Salida y puesta de sol aproximadas (España peninsular) con la hora local real del dispositivo, incluido el cambio horario. */
  function ivSol(d) {
    const rad = Math.PI / 180, lat = 40.4 * rad, lon = -3.7, off = -d.getTimezoneOffset() / 60;
    const doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), B = 2 * Math.PI * (doy - 81) / 364;
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const dec = 23.44 * rad * Math.sin(2 * Math.PI * (doy - 81) / 365);
    const c = (Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
    const H = Math.acos(Math.max(-1, Math.min(1, c))) / rad / 15, noon = 12 - lon / 15 + off - eot / 60;
    return [noon - H, noon + H];
  }
  function ivFase() {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, [sale, pone] = ivSol(d);
    let noche = h < sale - 0.5 || h > pone + 0.5;
    try { const c = window.datosClimaVisualV260; if (c && (c.esDia === 0 || c.esDia === "0")) noche = true; else if (c && (c.esDia === 1 || c.esDia === "1")) noche = false; } catch (e) {}
    if (noche) return "noche";
    if (h < sale + 1) return "amanecer";
    if (h > pone - 1) return "atardecer";
    return "dia";
  }
  function ivCielo() {
    const f = ivFase(); if (document.body.dataset.faseV276 !== f) document.body.dataset.faseV276 = f;
    const t = document.querySelector("#vista-inicio .tarjeta-grafico-inicio"); if (!t) return;
    if (!t.querySelector(":scope>.cielo-hora-v276")) {
      const i = document.createElement("i"); i.className = "cielo-hora-v276"; i.setAttribute("aria-hidden", "true");
      const ref = t.querySelector(":scope>.escena-3d-v260"); if (ref && ref.nextSibling) t.insertBefore(i, ref.nextSibling); else t.insertBefore(i, t.firstChild);
    }
  }
  function instalarInicioVivo() {
    ivDefs(); ivCielo();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) ivCompletarCuenta(); });
    window.addEventListener("pageshow", ivCompletarCuenta); window.addEventListener("focus", ivCompletarCuenta);
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".nav-item")) { if (!e.target.closest('.nav-item[data-vista="inicio"]')) ivCompletarCuenta(); } }, true);
    visualCada("luz-inicio",ivCielo,60000,{vista:"inicio",alActivar:false});
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { ivCielo(); const v = $("vista-inicio"); if (v && v.classList.contains("activa")) { ivUltima = 0; ivEntrada(); } } });
    const g = $("graficoInicio");
    if (g) new MutationObserver(() => { ivPintarAnillos(); if (Date.now() - ivUltima > 8000 && $("vista-inicio") && $("vista-inicio").classList.contains("activa")) ivEntrada(); }).observe(g, { childList: true });
    const pe = $("porcentajeObjetivo"); if (pe) new MutationObserver(() => ivPintarAnillos()).observe(pe, { childList: true, characterData: true, subtree: true });
    const vi = $("vista-inicio");
    if (vi) { let activa = vi.classList.contains("activa"); new MutationObserver(() => { const a = vi.classList.contains("activa"); if (a && !activa) { ivCielo(); setTimeout(() => { ivUltima = 0; ivEntrada(); }, 120); } activa = a; }).observe(vi, { attributes: true, attributeFilter: ["class"] }); }
    ivPintarAnillos(); if (vi && vi.classList.contains("activa")) ivEntrada();
  }

  /* ================= 15. AZULEJOS 3D EN TODOS LOS BOTONES (V27626) =================
     Mismo aspecto que las pestañas: cuadrado redondeado con degradado, brillo, sombra y símbolo blanco.
     No cambia ni los textos ni las funciones: añade un <i class="bt-v276"> al principio y oculta (solo a la vista) el símbolo antiguo.
     Si el código antiguo reescribe un botón, un observador vuelve a colocar el azulejo. */
  const BT_COLORES = {
    azul: ["#62a8ff", "#1f5fe6"], verde: ["#63e38c", "#14a047"], naranja: ["#ffc15a", "#ee7508"], violeta: ["#c692ff", "#7a38de"],
    rosa: ["#ffa6c6", "#e0457e"], rojo: ["#ff8a80", "#d92b20"], turquesa: ["#62e3e0", "#0e98a6"], gris: ["#b9bdc9", "#6c7183"],
    indigo: ["#98a4ff", "#4a4fe0"], cielo: ["#74d3ff", "#1e8ee0"], dorado: ["#ffd95e", "#e08a00"]
  };
  BT_COLORES.tmin = BT_COLORES.azul.slice(); BT_COLORES.tldc = BT_COLORES.rosa.slice(); BT_COLORES.tasa = BT_COLORES.naranja.slice(); BT_COLORES.totr = BT_COLORES.violeta.slice(); /* V27715: azulejos de actividad personalizables */
  const BT_G = {
    play: '<path d="M9.2 6.6v10.8c0 .8.9 1.3 1.5.9l8.2-5.4c.6-.4.6-1.3 0-1.8l-8.2-5.4c-.6-.4-1.5.1-1.5.9z" fill="#fff" stroke="none"/>',
    stop: '<rect x="7.2" y="7.2" width="9.6" height="9.6" rx="2.4" fill="#fff" stroke="none"/>',
    check: '<path d="M6.6 12.6l3.7 3.7 7.2-8" fill="none" stroke="#fff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M12 6.5v11M6.5 12h11" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>',
    minus: '<path d="M6.5 12h11" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>',
    calendar: '<rect x="5.5" y="6.5" width="13" height="12" rx="2.6" fill="none" stroke="#fff" stroke-width="1.9"/><path d="M5.5 10.6h13M9 4.8v3M15 4.8v3" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
    calcheck: '<rect x="5.5" y="6.5" width="13" height="12" rx="2.6" fill="none" stroke="#fff" stroke-width="1.9"/><path d="M9 4.8v3M15 4.8v3M9.4 13.4l2 2 3.3-3.6" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    undo: '<path d="M9.5 8.2 6 11.7l3.5 3.5M6.4 11.7h7.3a3.9 3.9 0 0 1 0 7.8h-1.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -2)"/>',
    clock: '<circle cx="12" cy="12" r="6.3" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 8.7V12l2.4 1.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    cloud: '<path d="M8.2 17.6h8.1a3.6 3.6 0 0 0 .6-7.2 5 5 0 0 0-9.6 1.3A3 3 0 0 0 8.2 17.6z" fill="#fff" stroke="none"/>',
    sun: '<circle cx="12" cy="12" r="3.6" fill="#fff" stroke="none"/><path d="M12 5.2v1.6M12 17.2v1.6M5.2 12h1.6M17.2 12h1.6M7.2 7.2l1.1 1.1M15.7 15.7l1.1 1.1M16.8 7.2l-1.1 1.1M8.3 15.7l-1.1 1.1" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
    refresh: '<path d="M17.4 9.4A6 6 0 1 0 18 13.6M17.6 5.6v4h-4" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    share: '<path d="M12 14.6V5.6M8.6 8.9 12 5.5l3.4 3.4M7.2 12.2v4.4c0 .8.6 1.4 1.4 1.4h6.8c.8 0 1.4-.6 1.4-1.4v-4.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    down: '<path d="M12 5.4v9.2M8.6 11.3 12 14.7l3.4-3.4M7 18h10" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    up: '<path d="M12 15.6V6.4M8.6 9.7 12 6.3l3.4 3.4M7 18h10" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    doc: '<path d="M8.2 5.6h5.4l3.2 3.2v8.8a1 1 0 0 1-1 1H8.2a1 1 0 0 1-1-1V6.6a1 1 0 0 1 1-1zM9.6 12.2h4.8M9.6 15h4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    sparkle: '<path d="M11.2 5.4l1.5 4.2 4.2 1.5-4.2 1.5-1.5 4.2-1.5-4.2-4.2-1.5 4.2-1.5z" fill="#fff" stroke="none"/><path d="M17.4 5.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" fill="#fff" stroke="none"/>',
    target: '<circle cx="12" cy="12" r="6.4" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="12" cy="12" r="2.5" fill="#fff" stroke="none"/>',
    compare: '<path d="M6.6 9h10.2M14.3 6.2 17.1 9l-2.8 2.8M17.4 15H7.2M9.7 12.2 6.9 15l2.8 2.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    trend: '<path d="M5.6 16.6l4.2-4.5 3 2.8 5.4-6.3M14.6 8.6h3.6v3.6" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    bars: '<rect x="6.1" y="12" width="3" height="6.2" rx="1" fill="#fff" stroke="none"/><rect x="10.5" y="6.6" width="3" height="11.6" rx="1" fill="#fff" stroke="none"/><rect x="14.9" y="9.6" width="3" height="8.6" rx="1" fill="#fff" stroke="none"/>',
    user: '<circle cx="12" cy="9.2" r="3.1" fill="#fff" stroke="none"/><path d="M6.3 18.2c.5-3.2 2.9-4.8 5.7-4.8s5.2 1.6 5.7 4.8z" fill="#fff" stroke="none"/>',
    sliders: '<path d="M6 8.6h12M6 15.4h12" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><circle cx="9.2" cy="8.6" r="2.3" fill="#fff" stroke="none"/><circle cx="14.8" cy="15.4" r="2.3" fill="#fff" stroke="none"/>',
    help: '<path d="M9.5 9.5a2.6 2.6 0 1 1 3.8 2.3c-.9.5-1.3 1-1.3 1.9" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="17" r="1.25" fill="#fff" stroke="none"/>',
    pencil: '<path d="M7.6 16.4l.7-3 6-6a1.7 1.7 0 0 1 2.4 0 1.7 1.7 0 0 1 0 2.4l-6 6z" fill="#fff" stroke="none"/><path d="M6.8 18.2h10.4" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
    trash: '<path d="M8 9h8l-.7 7.8c-.1.7-.6 1.2-1.3 1.2h-4c-.7 0-1.2-.5-1.3-1.2z" fill="#fff" stroke="none"/><path d="M6.8 7.2h10.4M10.2 7.2V5.9h3.6v1.3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    repeat: '<path d="M7 11.4v-1.2a2.3 2.3 0 0 1 2.3-2.3H17M14.6 5.4 17.4 8l-2.8 2.6M17 12.6v1.2a2.3 2.3 0 0 1-2.3 2.3H7M9.4 18.6 6.6 16l2.8-2.6" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    book: '<path d="M5.6 7.3c2.4-.8 4.4-.5 6.4 1 2-1.5 4-1.8 6.4-1v9.4c-2.4-.8-4.4-.5-6.4 1-2-1.5-4-1.8-6.4-1zM12 8.4v9.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    tools: '<path d="M14.8 6a3.5 3.5 0 0 0-3.4 4.5l-4.8 4.8a1.5 1.5 0 0 0 2.1 2.1l4.8-4.8a3.5 3.5 0 0 0 4.5-3.4l-2.1 2.1-1.8-.4-.4-1.8z" fill="#fff" stroke="none"/>',
    mic: '<rect x="9.6" y="5.4" width="4.8" height="8.2" rx="2.4" fill="#fff" stroke="none"/><path d="M7.6 11.6a4.4 4.4 0 0 0 8.8 0M12 16.2v2.3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
    restore: '<path d="M6.6 12.4a5.4 5.4 0 1 0 1.7-4M6.4 5.6v3.9h3.9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    pulse: '<path d="M5 12.2h3.2l1.7-4 3 8 2-4h5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    phone: '<rect x="8.2" y="5" width="7.6" height="14" rx="2.2" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="12" cy="16.7" r=".9" fill="#fff" stroke="none"/>',
    note: '<path d="M7 8.4h10M7 12h10M7 15.6h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    trophy: '<path d="M8.4 6.4h7.2v3.6a3.6 3.6 0 0 1-7.2 0zM8.4 7.6H6.2c0 2 .9 3 2.4 3.3M15.6 7.6h2.2c0 2-.9 3-2.4 3.3M12 13.6v2.6M9.4 18h5.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    copy: '<rect x="8.6" y="8.6" width="9" height="9" rx="2" fill="none" stroke="#fff" stroke-width="1.9"/><path d="M15.4 8.4V7.6a1.9 1.9 0 0 0-1.9-1.9H7.6a1.9 1.9 0 0 0-1.9 1.9v5.9a1.9 1.9 0 0 0 1.9 1.9h.8" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
    tag: '<path d="M6.2 6.2h5l7 7-5 5-7-7z" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"/><circle cx="9.3" cy="9.3" r="1.2" fill="#fff" stroke="none"/>'
  };
  // [selector CSS | null, texto (RegExp) | null, símbolo, color]. La primera regla que coincide, gana.
  const BT_REGLAS = [
    [".resumen-actividad-v198[data-tipo=ministerio]>span", null, "book", "tmin"], [".resumen-actividad-v198[data-tipo=ldc]>span", null, "tools", "tldc"], [".resumen-actividad-v198[data-tipo=asambleas]>span", null, "mic", "tasa"], [".resumen-actividad-v198[data-tipo=otras]>span", null, "sparkle", "totr"],
    [".registro-icono.ministerio", null, "book", "tmin"], [".registro-icono.ldc", null, "tools", "tldc"], [".registro-icono.asambleas", null, "mic", "tasa"], [".registro-icono.otras", null, "sparkle", "totr"],
    ["#cronIniciarV264", null, "play", "verde"], ["#cronTerminarV264", null, "stop", "rojo"], ["#cronDescartarV264", null, "trash", "gris"],
    ["#guardarRegistroV203", null, "check", "verde"], ["#guardarAjustes", null, "check", "verde"],
    [".actividad-boton[data-tipo=ministerio]", null, "book", "tmin"], [".actividad-boton[data-tipo=ldc]", null, "tools", "tldc"],
    [".actividad-boton[data-tipo=asambleas]", null, "mic", "tasa"], [".actividad-boton[data-tipo=otras]", null, "sparkle", "totr"],
    ["[data-dia-v203=hoy]", null, "calcheck", "verde"], ["[data-dia-v203=ayer]", null, "undo", "naranja"], ["[data-dia-v203=otra]", null, "calendar", "azul"],
    ["#restarCurso", null, "minus", "rojo"], ["#sumarCurso", null, "plus", "verde"], [".atajo-tiempo", null, "clock", "cielo"],
    [".detalles-registro-v203>summary", null, "note", "indigo"],
    ["#historialHoyV260", null, "calcheck", "verde"],
    [".filtro-historial[data-filtro=ministerio],.filtro-historial[data-tipo=ministerio]", null, "book", "tmin"], [".filtro-historial[data-filtro=ldc],.filtro-historial[data-tipo=ldc]", null, "tools", "tldc"],
    [".filtro-historial[data-filtro=asambleas],.filtro-historial[data-tipo=asambleas]", null, "mic", "tasa"], [".filtro-historial[data-filtro=otras],.filtro-historial[data-tipo=otras]", null, "sparkle", "totr"],
    [".filtro-historial", /^todos$/i, "bars", "indigo"],
    [".boton-repetir-v260", null, "repeat", "azul"], [".boton-editar-registro", null, "pencil", "naranja"], [".boton-borrar", null, "trash", "rojo"],
    ["#hacerCopiaDesdeInicio", null, "cloud", "azul"], ["#actualizarTiempoInicio", null, "refresh", "turquesa"],
    ["#climaDetalleV260>summary", null, "sun", "dorado"],
    ["#wrappedBotonV267,#wrappedSemanaBotonV269", null, "sparkle", "violeta"], ["#compartirMesV260", null, "share", "azul"], ["#tarjetaMesV27629", null, "sparkle", "violeta"], ["#csvMesV264,#csvTodoV264", null, "doc", "verde"],
    [null, /compartir tarjeta/i, "sparkle", "violeta"], [null, /ver calendario/i, "calendar", "azul"], [null, /meta anual/i, "target", "rojo"],
    [null, /m[aá]s detalle/i, "bars", "indigo"], [null, /comparar/i, "compare", "turquesa"], [null, /evoluci[oó]n/i, "trend", "verde"],
    ["#copiaRapidaV260,#exportarDatos", null, "cloud", "azul"], ["#conectarOneDrive", null, "cloud", "cielo"], ["#importarDatos", null, "down", "naranja"],
    ["#prepararAccesoInicio", null, "phone", "indigo"], ["#guardarProxyCalendarioV176", null, "check", "verde"], ["#sincronizarCalendarioV176", null, "refresh", "turquesa"],
    ["#importarCalendarioAppleV173", null, "down", "naranja"], ["#pegarCalendarioAtajoV174", null, "copy", "gris"], ["#quitarCalendarioAppleV173", null, "trash", "rojo"],
    [null, /^restaurar/i, "restore", "naranja"], [null, /^comprobar/i, "pulse", "verde"], [null, /copiar informe/i, "copy", "gris"],
    [null, /^recargar/i, "refresh", "azul"], [null, /^limpiar/i, "trash", "naranja"], [null, /^borrar/i, "trash", "rojo"],
    [null, /perfil, actividades/i, "user", "violeta"], [null, /^sincronizaci[oó]n y copias/i, "refresh", "turquesa"], [null, /^personalizar/i, "sliders", "indigo"],
    [null, /ayuda r[aá]pida/i, "help", "azul"], [null, /^papelera/i, "trash", "gris"], [null, /^diagn[oó]stico/i, "pulse", "verde"], [null, /^copias internas/i, "cloud", "cielo"]
  ];
  const BT_ALCANCE = "#vista-inicio,#vista-registrar,#vista-historial,#vista-estadisticas,#vista-ajustes";
  const BT_CANDIDATOS = "button,summary,.ajustes-acordeon-icono,.registro-icono,.resumen-actividad-v198>span";
  const BT_EXCLUIR = ".nav-item,#segmentoStatsV264 button,.v191-boton-flotante,.orbita-actividad,.logro-v267,.historial-mes-v260,.bt-v276,#perfilCabV27629,[data-bt-no]";
  function btDefs() {
    if ($("btDefsV276")) return;
    const s = document.createElementNS(NS_SVG, "svg");
    s.id = "btDefsV276"; s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.setAttribute("aria-hidden", "true");
    s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    let d = '<defs><linearGradient id="btgV276" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>';
    Object.keys(BT_COLORES).forEach(k => { d += '<linearGradient id="btc' + k + 'V276" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + BT_COLORES[k][0] + '"/><stop offset="1" stop-color="' + BT_COLORES[k][1] + '"/></linearGradient>'; });
    s.innerHTML = d + "</defs>";
    document.body.insertBefore(s, document.body.firstChild);
  }
  function btSvg(g, c) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="1" y="1.6" width="22" height="22" rx="6.6" fill="#000" opacity=".16"/><rect x="1" y="1" width="22" height="22" rx="6.6" fill="url(#btc' + c + 'V276)"/><rect x="1" y="1" width="22" height="11.5" rx="6.6" fill="url(#btgV276)"/><rect x=".5" y=".5" width="23" height="23" rx="7" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width=".8"/>'
      + '<g transform="translate(0 .7)" opacity=".22" style="filter:brightness(0)">' + BT_G[g] + '</g>' + BT_G[g] + '</svg>';
  }
  function btRegla(el) {
    const t = (el.textContent || "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+/g, " ").trim();
    for (let i = 0; i < BT_REGLAS.length; i++) {
      const r = BT_REGLAS[i];
      if (r[0]) { let ok = false; try { ok = el.matches(r[0]); } catch (e) {} if (!ok) continue; if (r[1] && !r[1].test(t)) continue; return r; }
      if (r[1] && r[1].test(t)) return r;
    }
    return null;
  }
  const BT_SIMBOLO = /^\s*(?:[■▶✨↗⇩↻◐◎☀✓−+‹›↔↓↑]|\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*)\s*/u;
  function btDecorar(el, r) {
    if (el.querySelector(":scope > .bt-v276")) return;
    el.classList.add("bt-host-v276");
    // 1) ocultar solo a la vista el símbolo antiguo (el texto queda para lectores de pantalla y para el código antiguo)
    Array.prototype.forEach.call(el.children, h => {
      if (h.classList.contains("bt-sim-v276")) return;
      const esSvg = h.tagName.toLowerCase() === "svg";
      const esIcono = h.matches && h.matches(".actividad-icono,.ajustes-acordeon-icono,.v191-icono,[class*='icono'],[aria-hidden='true']") && (h.textContent || "").trim().length <= 4;
      if (esSvg || esIcono) h.classList.add("bt-sim-v276");
    });
    if (el.matches(".registro-icono")) {
      Array.prototype.slice.call(el.childNodes).forEach(n => { if (n.nodeType === 3 && n.nodeValue.trim()) { const sp = document.createElement("span"); sp.className = "bt-sim-v276"; sp.textContent = n.nodeValue; el.replaceChild(sp, n); } });
    }
    const n = el.firstChild;
    if (n && n.nodeType === 3) {
      const m = BT_SIMBOLO.exec(n.nodeValue);
      if (m && m[0].trim()) { const sp = document.createElement("span"); sp.className = "bt-sim-v276"; sp.textContent = m[0]; n.nodeValue = n.nodeValue.slice(m[0].length); el.insertBefore(sp, n); }
    }
    const solo = !(el.textContent || "").replace(/[\s−+↻]/g, "") || el.matches(".boton-editar-registro,.boton-borrar");
    el.classList.toggle("bt-solo-v276", !!solo);
    const i = document.createElement("i"); i.className = "bt-v276"; i.setAttribute("aria-hidden", "true");
    i.innerHTML = btSvg(r[2], r[3]);
    el.insertBefore(i, el.firstChild);
  }
  const BT_TITULOS = [
    [/noviembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|diciembre/i, "calendar", "azul"], [/tu a[nñ]o en cifras/i, "sparkle", "violeta"],
    [/a[nñ]o de servicio/i, "target", "rojo"], [/c[oó]mo vas/i, "trend", "verde"], [/^logros/i, "trophy", "dorado"], [/^actividad/i, "bars", "indigo"], [/[uú]ltimos 6 meses/i, "trend", "turquesa"]
  ];
  let btPend = 0, btEn = false, btPendienteVisible=false;
  function btPasar() {
    btPend = 0; if(document.hidden){btPendienteVisible=true;return} if (btEn) return; btEn = true;
    try {
      btDefs(); btBuscador(); btDias(); btResumenBarras(); anPintar(); calAsegurar(); calPintar(); esAsegurar(); v9Pasar();
      document.querySelectorAll(BT_ALCANCE).forEach(v => {
        v.querySelectorAll(BT_CANDIDATOS).forEach(el => {
          if (el.matches(BT_EXCLUIR) || el.closest(".nav-item,.orbita-actividad,.logro-v267") || el.querySelector(":scope > .bt-v276")) return;
          if (el.matches(".ajustes-acordeon-icono")) { const s = el.closest("summary"); if (s) return; }
          const r = btRegla(el); if (r) btDecorar(el, r);
        });
      });
      document.querySelectorAll("#vista-estadisticas h2,#vista-estadisticas h3").forEach(h => {
        if (h.querySelector(":scope > .bt-v276") || h.closest(".logro-v267")) return;
        const t = (h.textContent || "").trim();
        for (let i = 0; i < BT_TITULOS.length; i++) if (BT_TITULOS[i][0].test(t)) { h.classList.add("bt-titulo-v276"); const x = document.createElement("i"); x.className = "bt-v276"; x.setAttribute("aria-hidden", "true"); x.innerHTML = btSvg(BT_TITULOS[i][1], BT_TITULOS[i][2]); h.insertBefore(x, h.firstChild); break; }
      });
    } catch (e) { console.warn("[V27626 azulejos]", e); }
    btEn = false;
  }
  function btProgramar() { if(document.hidden){btPendienteVisible=true;return} if (btPend) return; btPend = setTimeout(btPasar, 120); }
  /* Rebote al pulsar + celebración al guardar */
  function btPulsar(ev) {
    const b = ev.target.closest && ev.target.closest(".bt-host-v276"); if (!b) return;
    const t = b.querySelector(":scope > .bt-v276"); if (!t || movReducido()) return;
    t.classList.remove("bt-rebote-v276"); void t.offsetWidth; t.classList.add("bt-rebote-v276");
    try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.isActive)) navigator.vibrate(8); } catch (e) {}
  }
  function btConfeti(b, grande) {
    if (movReducido()) return;
    const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const cols = Object.keys(BT_COLORES).map(k => BT_COLORES[k][0]);
    const caja = document.createElement("div"); caja.className = "bt-confeti-v276"; caja.setAttribute("aria-hidden", "true");
    const n = grande ? 46 : 20;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i"), a = Math.random() * Math.PI * 2, d = (grande ? 90 : 56) + Math.random() * (grande ? 150 : 70);
      p.style.cssText = "left:" + cx + "px;top:" + cy + "px;background:" + cols[i % cols.length] + ";--dx:" + Math.cos(a) * d + "px;--dy:" + (Math.sin(a) * d - (grande ? 40 : 18)) + "px;--r:" + Math.round(Math.random() * 540 - 270) + "deg;animation-delay:" + Math.round(Math.random() * 70) + "ms";
      caja.appendChild(p);
    }
    document.body.appendChild(caja); setTimeout(() => caja.remove(), 1700);
  }
  function btGuardar(ev) {
    const b = ev.target.closest && ev.target.closest("#guardarRegistroV203"); if (!b) return;
    let antes = 0, pct = 0; try { antes = (estado.registros || []).length; } catch (e) {} try { pct = ivPctObjetivo() || 0; } catch (e) {}
    const mes0 = mesTotalCompu();
    setTimeout(() => {
      let ahora = antes; try { ahora = (estado.registros || []).length; } catch (e) {}
      if (ahora <= antes) return;
      let p2 = pct; try { p2 = ivPctObjetivo() || pct; } catch (e) {}
      const t = b.querySelector(":scope > .bt-v276"); if (t && !movReducido()) { t.classList.remove("bt-pop-v276"); void t.offsetWidth; t.classList.add("bt-pop-v276"); }
      const cruza = pct < 100 && p2 >= 100; btConfeti(b, cruza); if (cruza) setTimeout(celMostrar, 700);
      try { const mes1 = mesTotalCompu(), delta = mes1.total - mes0.total, ob = objetivo(); if (!cruza && delta > 0 && ob > 0) ruedaMostrar(pct, p2, delta, Math.max(0, ob - mes1.comp)); } catch (e) {}
    }, 450);
  }

  /* Historial: "Hoy" junto al buscador y color del día (el deslizar ya existía desde V264) */
  const BT_COL_TIPO = { ministerio: "#3478f6", ldc: "#e0457e", asambleas: "#ff9500", otras: "#8a5be0" };
  function btBuscador() {
    const bus = document.querySelector(".buscar-historial-v260"), hoy = $("historialHoyV260"), inp = $("buscarHistorialV260");
    if (!bus || !hoy || !inp || bus.querySelector(":scope > .hist-fila-v276")) return;
    const fila = document.createElement("div"); fila.className = "hist-fila-v276";
    const caja = document.createElement("div"); caja.className = "hist-campo-v276";
    caja.appendChild(inp); fila.appendChild(caja); fila.appendChild(hoy);
    const lab = bus.querySelector("label"); if (lab) { lab.classList.add("bt-sim-v276"); bus.insertBefore(fila, lab.nextSibling); } else bus.insertBefore(fila, bus.firstChild);
    const ac = document.querySelector(".accesos-historial-v260"); if (ac) ac.classList.add("hist-accesos-v276");
  }
  function btMinTxt(t) { const h = /(\d+)\s*h/.exec(t || ""), m = /(\d+)\s*min/.exec(t || ""); return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0); }
  function btResumenBarras() {
    document.querySelectorAll(".v143-rm-dist").forEach(d => {
      const filas = Array.prototype.slice.call(d.querySelectorAll(".resumen-actividad-v198")); if (!filas.length) return;
      const mins = filas.map(f => btMinTxt((f.querySelector("b") || {}).textContent)), tot = mins.reduce((a, b) => a + b, 0);
      filas.forEach((f, i) => { const p = tot > 0 ? Math.round(mins[i] / tot * 100) : 0; if (f.style.getPropertyValue("--p") !== String(p)) f.style.setProperty("--p", String(p)); });
    });
  }
  function btDias() {
    document.querySelectorAll("#vista-historial .grupo-historial").forEach(g => {
      const c = g.querySelector(".grupo-historial-cabecera"); if (!c) return;
      const cuenta = {}; g.querySelectorAll(".registro-card").forEach(r => { const m = /registro-card-(\w+)/.exec(r.className); if (m && BT_COL_TIPO[m[1]]) cuenta[m[1]] = (cuenta[m[1]] || 0) + 1; });
      let mejor = "", n = 0; Object.keys(cuenta).forEach(k => { if (cuenta[k] > n) { n = cuenta[k]; mejor = k; } });
      if ((c.dataset.domV276 || "") !== mejor) { if (mejor) { c.dataset.domV276 = mejor; c.style.setProperty("--dia-col", BT_COL_TIPO[mejor]); } else { delete c.dataset.domV276; c.style.removeProperty("--dia-col"); } }
    });
  }
  /* ================= 18-21. ANILLOS, CALENDARIO, CELEBRACIÓN Y ESTACIÓN (V27628) ================= */
  const V8_TIPOS = [["ministerio", "#3478f6", "#7ab6ff"], ["ldc", "#e0457e", "#ff9fc2"], ["asambleas", "#ff9500", "#ffc15a"], ["otras", "#8a5be0", "#c692ff"]];
  const V8_NOMBRE = { ministerio: "Ministerio", ldc: "LDC", asambleas: "Asambleas", otras: "Otras" };
  const V8_MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function v8Hm(min) { min = Math.round(min || 0); const h = Math.floor(min / 60), m = min % 60; return h && m ? h + " h " + m + " min" : h ? h + " h" : m + " min"; }
  function v8Regs() { try { return Array.isArray(estado.registros) ? estado.registros : []; } catch (e) { return []; } }

  /* 18 · Anillos de actividad en el Resumen mensual */
  function anPintar() {
    const d = document.querySelector("#vista-estadisticas .v143-rm-dist"); if (!d || !d.parentElement) return;
    const filas = Array.prototype.slice.call(d.querySelectorAll(".resumen-actividad-v198")); if (!filas.length) return;
    const datos = []; let tot = 0;
    filas.forEach(f => { const t = f.getAttribute("data-tipo"), m = btMinTxt((f.querySelector("b") || {}).textContent); if (m > 0 && V8_NOMBRE[t]) { datos.push({ t: t, m: m }); tot += m; } });
    let el = d.parentElement.querySelector(":scope>#anillosActV27628");
    if (!tot) { if (el) el.remove(); return; }
    const sig = datos.map(x => x.t + x.m).join("|");
    if (el && el.dataset.sig === sig) return;
    const nuevo = !el;
    if (!el) { el = document.createElement("div"); el.id = "anillosActV27628"; el.className = "anillos-act-v27628"; el.setAttribute("role", "img"); d.parentElement.insertBefore(el, d); }
    el.dataset.sig = sig;
    el.setAttribute("aria-label", "Reparto del mes: " + datos.map(x => V8_NOMBRE[x.t] + " " + Math.round(x.m / tot * 100) + " %").join(", "));
    const orden = V8_TIPOS.filter(x => datos.some(d2 => d2.t === x[0]));
    let s = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><defs>';
    orden.forEach((x, i) => { s += '<linearGradient id="anG' + i + 'V27628" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + x[2] + '"/><stop offset="1" stop-color="' + x[1] + '"/></linearGradient>'; });
    s += "</defs>";
    orden.forEach((x, i) => {
      const r = 52 - i * 12.5, dd = "M60 " + (60 - r) + "a" + r + " " + r + " 0 1 1 0 " + (2 * r) + "a" + r + " " + r + " 0 1 1 0 " + (-2 * r);
      const pct = Math.max(1.5, datos.find(q => q.t === x[0]).m / tot * 100);
      s += '<path d="' + dd + '" class="an-pista" fill="none" stroke-width="9.5" pathLength="100"/><path d="' + dd + '" class="an-arco" fill="none" stroke="url(#anG' + i + 'V27628)" stroke-width="9.5" stroke-linecap="round" pathLength="100" data-pct="' + pct.toFixed(1) + '" style="stroke-dasharray:' + (nuevo ? "0.01" : pct.toFixed(1)) + ' 100"/>';
    });
    s += '</svg><div class="an-centro"><strong>' + v8Hm(tot) + "</strong><span>este mes</span></div>";
    el.innerHTML = s;
    const arcos = el.querySelectorAll(".an-arco");
    if (nuevo && !movReducido()) requestAnimationFrame(() => requestAnimationFrame(() => arcos.forEach(a => { a.style.strokeDasharray = a.getAttribute("data-pct") + " 100"; })));
    else arcos.forEach(a => { a.style.strokeDasharray = a.getAttribute("data-pct") + " 100"; });
  }

  /* 19 · Calendario del mes en Historial */
  let calY = 0, calM = -1, calSig = "";
  function calAsegurar() {
    if ($("calHistorialV27628")) return;
    const f = document.querySelector("#vista-historial .filtros-historial"); if (!f) return;
    const hoy = new Date(); if (calM < 0) { calY = hoy.getFullYear(); calM = hoy.getMonth(); }
    const d = document.createElement("details"); d.id = "calHistorialV27628"; d.className = "cal-hist-v27628";
    try { d.open = localStorage.getItem("miServicio.calHistorialV27628") === "1"; } catch (e) {}
    d.innerHTML = '<summary><i class="bt-v276" aria-hidden="true">' + btSvg("calendar", "azul") + '</i><span class="cal-tit">Calendario</span><span class="cal-res"></span></summary><div class="cal-cuerpo"></div>';
    f.parentNode.insertBefore(d, f.nextSibling);
    d.addEventListener("toggle", () => { try { localStorage.setItem("miServicio.calHistorialV27628", d.open ? "1" : "0"); } catch (e) {} });
    d.addEventListener("click", e => {
      const n = e.target.closest("[data-cal-nav]"); if (n) { e.preventDefault(); calM += parseInt(n.getAttribute("data-cal-nav"), 10); if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } calSig = ""; calPintar(); return; }
      const b = e.target.closest("[data-f]"); if (!b) return;
      const inp = $("buscarHistorialV260"); if (!inp) return;
      const ya = inp.value === b.getAttribute("data-f"); inp.value = ya ? "" : b.getAttribute("data-f");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      calSig = ""; calPintar();
      if (!ya) setTimeout(() => { const g = document.querySelector("#vista-historial .grupo-historial, #vista-historial #historialVacio"); if (g && g.scrollIntoView) g.scrollIntoView({ behavior: movReducido() ? "auto" : "smooth", block: "center" }); }, 160);
    });
    const inp = $("buscarHistorialV260"); if (inp) inp.addEventListener("input", () => { calSig = ""; calPintar(); });
  }
  function calPintar() {
    const d = $("calHistorialV27628"); if (!d) return;
    const regs = v8Regs(), inp = $("buscarHistorialV260"), sel = inp ? inp.value.trim() : "";
    let h = regs.length | 0; regs.forEach(r => { const f = String(r.fecha || ""); h = (h * 31 + (f.charCodeAt(9) || 0) + (f.charCodeAt(8) || 0) * 7 + (f.charCodeAt(6) || 0) * 3 + (Number(r.minutos) || 0)) | 0; });
    const sig = calY + "-" + calM + "-" + h + "-" + sel + "-" + new Date().getDate(); if (sig === calSig) return; calSig = sig;
    const mes = {}, pref = calY + "-" + String(calM + 1).padStart(2, "0") + "-"; let totMes = 0;
    regs.forEach(r => { const f = String(r.fecha || "").slice(0, 10); if (f.indexOf(pref) !== 0) return; const o = mes[f] || (mes[f] = { m: 0, t: {} }), mi = Number(r.minutos) || 0; o.m += mi; o.t[r.tipo] = (o.t[r.tipo] || 0) + mi; totMes += mi; });
    d.querySelector(".cal-res").textContent = V8_MESES[calM] + " " + calY;
    const prim = new Date(calY, calM, 1), desp = (prim.getDay() + 6) % 7, dias = new Date(calY, calM + 1, 0).getDate(), hoy = new Date();
    const esHoy = hoy.getFullYear() === calY && hoy.getMonth() === calM ? hoy.getDate() : -1;
    let s = '<div class="cal-nav"><button type="button" class="cal-flecha" data-cal-nav="-1" aria-label="Mes anterior">‹</button><strong>' + V8_MESES[calM] + " " + calY + '</strong><button type="button" class="cal-flecha" data-cal-nav="1" aria-label="Mes siguiente">›</button></div>';
    s += '<div class="cal-sem" aria-hidden="true">' + ["L", "M", "X", "J", "V", "S", "D"].map(x => "<span>" + x + "</span>").join("") + '</div><div class="cal-grid">';
    for (let i = 0; i < desp; i++) s += '<span class="cal-vacio"></span>';
    for (let n = 1; n <= dias; n++) {
      const f = pref + String(n).padStart(2, "0"), o = mes[f];
      let pts = "", etq = n + " de " + V8_MESES[calM];
      if (o) { V8_TIPOS.forEach(x => { if (o.t[x[0]]) pts += '<i style="background:' + x[1] + '"></i>'; }); etq += ", " + v8Hm(o.m); }
      s += '<button type="button" class="cal-dia' + (o ? " con" : "") + (n === esHoy ? " hoy" : "") + (sel === f ? " sel" : "") + '" data-f="' + f + '" style="--i:' + (o ? Math.min(1, o.m / 240).toFixed(2) : 0) + '" aria-label="' + etq + '" aria-pressed="' + (sel === f ? "true" : "false") + '"><b>' + n + '</b><span class="cal-pts">' + pts + "</span></button>";
    }
    d.querySelector(".cal-cuerpo").innerHTML = s + "</div>";
  }

  /* 20 · Celebración de la meta mensual */
  function celMostrar() {
    const hoy = new Date(), clave = hoy.getFullYear() + "-" + (hoy.getMonth() + 1);
    try { if (localStorage.getItem("miServicio.celebracionMesV27628") === clave) return; localStorage.setItem("miServicio.celebracionMesV27628", clave); } catch (e) {}
    if ($("celebraV27628")) return;
    const pref = hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0") + "-"; let tot = 0;
    v8Regs().forEach(r => { if (String(r.fecha || "").indexOf(pref) === 0) tot += Number(r.minutos) || 0; });
    const o = document.createElement("div"); o.id = "celebraV27628"; o.className = "celebra-v27628"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Objetivo del mes cumplido");
    o.innerHTML = '<div class="cel-caja"><svg class="cel-medalla" viewBox="0 0 160 190" aria-hidden="true"><defs><linearGradient id="celO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".55" stop-color="#ffc233"/><stop offset="1" stop-color="#d98400"/></linearGradient><linearGradient id="celI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd25a"/><stop offset="1" stop-color="#f0a014"/></linearGradient><linearGradient id="celR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7d70"/><stop offset="1" stop-color="#d92b20"/></linearGradient><linearGradient id="celB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb0ff"/><stop offset="1" stop-color="#1f5fe6"/></linearGradient><linearGradient id="celG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M52 8h26l16 58-30 12z" fill="url(#celB)"/><path d="M108 8H82L66 66l30 12z" fill="url(#celR)"/><ellipse cx="80" cy="172" rx="46" ry="7" fill="#000" opacity=".16"/><circle cx="80" cy="114" r="56" fill="url(#celO)"/><circle cx="80" cy="114" r="45" fill="url(#celI)" stroke="#fff" stroke-opacity=".55" stroke-width="2"/><path d="M80.0 85.0L87.3 103.9L107.6 105.0L91.9 117.9L97.0 137.5L80.0 126.5L63.0 137.5L68.1 117.9L52.4 105.0L72.7 103.9z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><ellipse cx="66" cy="84" rx="30" ry="22" fill="url(#celG)" opacity=".65" transform="rotate(-24 66 84)"/><rect class="cel-brillo" x="-60" y="50" width="26" height="130" fill="#fff" opacity=".55" transform="rotate(20 80 114)"/></svg><h2>¡Objetivo cumplido!</h2><p class="cel-sub">Has llegado al 100 % de tu objetivo de ' + V8_MESES[hoy.getMonth()] + '.</p><p class="cel-tot"><strong>' + v8Hm(tot) + '</strong> este mes</p><button type="button" class="cel-ok">Genial</button></div>';
    document.body.appendChild(o);
    const cerrar = () => { o.classList.add("cel-sale"); setTimeout(() => { if (o.parentNode) o.remove(); }, 260); document.removeEventListener("keydown", tecla); };
    const tecla = e => { if (e.key === "Escape") cerrar(); };
    o.querySelector(".cel-ok").addEventListener("click", cerrar); o.addEventListener("click", e => { if (e.target === o) cerrar(); }); document.addEventListener("keydown", tecla);
    const m = o.querySelector(".cel-medalla"); btConfeti({ getBoundingClientRect: () => { const r = m.getBoundingClientRect(); return { left: r.left, top: r.top + 10, width: r.width, height: r.height }; } }, true);
    setTimeout(() => { if ($("celebraV27628")) btConfeti({ getBoundingClientRect: () => ({ left: innerWidth / 2, top: innerHeight * 0.25, width: 0, height: 0 }) }, true); }, 900);
  }

  /* 21 · Fondo vivo de estación en Inicio */
  const ES_K = "miServicio.estacionVivaV27628";
  function esActiva() { try { return localStorage.getItem(ES_K) !== "0"; } catch (e) { return true; } }
  function esEstacion() { const m = new Date().getMonth(); return m === 11 || m <= 1 ? "invierno" : m <= 4 ? "primavera" : m <= 7 ? "verano" : "otono"; }
  const ES_PART = { otono: ["🍂", "🍁", "🍂", "🍁", "🍃"], invierno: ["❄️", "❄️", "✦", "❄️"], primavera: ["🌸", "🌸", "🌼", "🌸", "🍃"], verano: ["✦", "✨", "✦", "☀️"] };
  function esAsegurar() {
    const t = document.querySelector("#vista-inicio .tarjeta-grafico-inicio"); if (!t) return;
    let l = t.querySelector(":scope>.estacion-v27628");
    if (!esActiva()) { if (l) l.remove(); return; }
    const est = esEstacion();
    if (l && l.dataset.est === est) return;
    if (l) l.remove();
    l = document.createElement("i"); l.className = "estacion-v27628"; l.dataset.est = est; l.setAttribute("aria-hidden", "true");
    const lista = ES_PART[est]; let s = "";
    for (let i = 0; i < 14; i++) {
      const x = (i * 7.3 + (i % 3) * 5) % 100, dur = est === "verano" ? 4 + (i % 5) * 1.3 : 13 + (i * 1.9) % 12, del = -((i * 2.7) % dur), tam = 16 + (i * 5) % 14, dx = ((i % 2) ? 1 : -1) * (14 + (i * 7) % 34), rot = ((i % 2) ? 1 : -1) * (120 + (i * 37) % 240);
      s += '<b style="left:' + x.toFixed(1) + "%;top:" + (est === "verano" ? (8 + (i * 13) % 80) + "%" : "-8%") + ";font-size:" + tam + "px;animation-duration:" + dur.toFixed(1) + "s;animation-delay:" + del.toFixed(1) + "s;--dx:" + dx + "px;--rot:" + rot + 'deg">' + lista[i % lista.length] + "</b>";
    }
    l.innerHTML = s;
    const ref = t.querySelector(":scope>.cielo-hora-v276") || t.querySelector(":scope>.escena-3d-v260");
    if (ref && ref.nextSibling) t.insertBefore(l, ref.nextSibling); else t.insertBefore(l, t.firstChild);
  }
  function instalarEstacion() {
    const g = $("estacionVivaV27628"); if (g) {
      const pintar = () => g.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.estV27628 === "si") === esActiva() ? "true" : "false"));
      g.addEventListener("click", e => { const b = e.target.closest("button[data-est-v27628]"); if (!b) return; try { localStorage.setItem(ES_K, b.dataset.estV27628 === "si" ? "1" : "0"); } catch (er) {} esAsegurar(); pintar(); });
      pintar();
    }
    esAsegurar();
  }

  /* ================= 22. V27629 · AJUSTES iOS, «HOY LLEVAS», EVOLUCIÓN APILADA, RUEDA AL GUARDAR Y TARJETA ================= */
  const V9_CLAVES = ["Ministerio", "LDC", "Asambleas", "Otras"];
  function v9Min(r) { try { return typeof minutosRegistroV143 === "function" ? minutosRegistroV143(r) : (Number(r.minutos) || 0); } catch (e) { return 0; } }
  function v9Tipo(r) { const raw = String((r && (r.tipo || r.actividad)) || "ministerio").toLowerCase(); return raw === "asamblea" ? "asambleas" : (raw === "ministerio" || raw === "ldc" || raw === "asambleas") ? raw : "otras"; }
  
  function v9Txt(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function v9Corto(min) { min = Math.round(min || 0); const h = Math.floor(min / 60), m = min % 60; return h && m ? h + " h " + m : h ? h + " h" : m + " min"; }

  /* 22a · Ajustes estilo iOS */
  function ajIniciales(n) { const p = n.split(/\s+/).filter(Boolean); if (!p.length) return "MS"; return ((p[0][0] || "") + (p.length > 1 ? (p[p.length - 1][0] || "") : (p[0][1] || ""))).toUpperCase(); }
  function ajResumenes() {
    const s = $("tipoPublicador"), tipo = s && s.selectedOptions && s.selectedOptions[0] ? s.selectedOptions[0].textContent.trim() : "", ob = objetivo();
    const modo = window.leerModoColorV276 ? window.leerModoColorV276() : "auto";
    let copia = "Sin copia de seguridad aún";
    try { const f = typeof leerUltimaCopiaSeguridad === "function" ? leerUltimaCopiaSeguridad() : null; if (f) { const d = new Date(f); if (!isNaN(d)) copia = "Última copia: " + d.toLocaleDateString("es-ES", { day: "numeric", month: "short" }).replace(".", ""); } } catch (e) {}
    const con = $("estadoConexionTextoV190");
    return { tipo, copia, perfil: ob ? "Objetivo " + v8Hm(ob) + " al mes" : "Nombre, actividades y objetivo", sync: [con ? (con.textContent || "").trim() : ""].filter(Boolean).join(" · "), apar: "Modo " + (modo === "claro" ? "claro" : modo === "oscuro" ? "oscuro" : "automático"), ayuda: "Guía rápida y consejos" };
  }
  function ajPonResumen(det, txt) {
    if (!det || !txt) return; const s = det.querySelector(":scope>summary"); if (!s) return;
    let c = s.querySelector(":scope>.aj-resumen-v27629");
    if (!c) { c = document.createElement("small"); c.className = "aj-resumen-v27629"; const t = s.querySelector(".ajustes-acordeon-titulo"); if (t && t.nextSibling) s.insertBefore(c, t.nextSibling); else s.appendChild(c); }
    v9Txt(c, txt);
  }
  function ajPintar() {
    const vista = $("vista-ajustes"); if (!vista) return;
    let cab = $("perfilCabV27629");
    if (!cab) {
      cab = document.createElement("button"); cab.type = "button"; cab.id = "perfilCabV27629"; cab.className = "aj-perfil-v27629"; cab.setAttribute("aria-label", "Editar perfil");
      cab.innerHTML = '<span class="aj-avatar-v27629" aria-hidden="true"></span><span class="aj-textos-v27629"><b></b><small></small></span><span class="aj-flecha-v27629" aria-hidden="true">›</span>';
      vista.insertBefore(cab, vista.firstChild);
      cab.addEventListener("click", () => {
        const d = vista.querySelector("details.ajustes-acordeon-v179:not([id])"); if (!d) return;
        if (!d.open) d.open = true;
        setTimeout(() => { try { d.scrollIntoView({ behavior: movReducido() ? "auto" : "smooth", block: "start" }); } catch (e) { d.scrollIntoView(); } const i = $("nombreSaludoV260"); if (i) { try { i.focus({ preventScroll: true }); } catch (e) { i.focus(); } } }, 60);
      });
    }
    const i = $("nombreSaludoV260"), nombre = i ? i.value.trim() : "", r = ajResumenes(), ob0 = /^Objetivo /.test(r.perfil || "");
    v9Txt(cab.querySelector(".aj-avatar-v27629"), ajIniciales(nombre));
    v9Txt(cab.querySelector("b"), nombre || "Mi Servicio");
    v9Txt(cab.querySelector("small"), (r.tipo || "Publicador") + (ob0 ? " · " + r.perfil.replace(/^Objetivo /, "") : ""));
    ajPonResumen(vista.querySelector("details.ajustes-acordeon-v179:not([id])"), r.perfil);
    ajPonResumen($("sincronizacionDetalleV260"), r.copia);
    ajPonResumen($("aparienciaV201"), r.apar);
    ajPonResumen($("ayudaBreveV260"), r.ayuda);
  }

  /* 22b · «Hoy llevas…» en Registrar */
  let hlFirma = "";
  function hlPintar() {
    const vista = $("vista-registrar"), cron = $("cronometroV264"); if (!vista || !cron) return;
    let s = $("hoyLlevasV27629");
    if (!s) {
      s = document.createElement("section"); s.id = "hoyLlevasV27629"; s.className = "hoy-llevas-v27629"; s.setAttribute("aria-live", "polite");
      s.innerHTML = '<div class="hl-anillo" aria-hidden="true"><i class="hl-aro"></i><b></b></div><div class="hl-cuerpo"><div class="hl-cab"><span class="hl-tit">Hoy llevas</span><b class="hl-total">0 min</b><span class="hl-falta"></span></div><div class="hl-barra" aria-hidden="true"></div></div><div class="hl-chips"></div>';
      cron.parentNode.insertBefore(s, cron);
    }
    const hoy = fechaISO(new Date()), t = { ministerio: 0, ldc: 0, asambleas: 0, otras: 0 }; let tot = 0;
    v8Regs().forEach(r => { if (String(r.fecha || "").slice(0, 10) !== hoy) return; const m = v9Min(r); t[v9Tipo(r)] += m; tot += m; });
    const plan = dnPlan(tot);
    const firma = hoy + "|" + V8_TIPOS.map(x => t[x[0]]).join(",") + "|" + (plan ? plan.need + "," + plan.pct + "," + plan.mes : "-");
    if (firma === hlFirma && s.dataset.listo === "1") return;
    const primera = s.dataset.listo !== "1", previo = hlFirma ? hlFirma.split("|")[1].split(",").reduce((a, b) => a + Number(b), 0) : 0, subio = !primera && firma.split("|")[0] === hlFirma.split("|")[0] && tot > previo;
    hlFirma = firma; s.dataset.listo = "1"; s.classList.toggle("hl-vacio", tot === 0 && !plan); s.classList.toggle("hl-cero", tot === 0); s.classList.toggle("hl-sin-meta", !plan);
    v9Txt(s.querySelector(".hl-total"), v8Hm(tot));
    const falta = s.querySelector(".hl-falta");
    let txt = "", cumplido = false;
    if (plan) { if (plan.mes) { txt = "¡Meta del mes cumplida!"; cumplido = true; } else if (plan.falta > 0) txt = "faltan " + v8Hm(plan.falta); else { txt = "¡Vas al día!"; cumplido = true; } }
    v9Txt(falta, txt); falta.classList.toggle("hl-ok", cumplido);
    if (plan) falta.title = plan.mes ? "" : "Para ir al día con tu meta del mes: " + v8Hm(plan.need) + " hoy";
    const an = s.querySelector(".hl-anillo");
    if (an) {
      const antes = Number(an.dataset.pct || 0), nuevo = plan ? plan.pct : 0; an.dataset.pct = String(nuevo); an.classList.toggle("hl-ok", cumplido);
      v9Txt(an.querySelector("b"), cumplido ? "✓" : nuevo + "%");
      if (movReducido() || primera) an.style.setProperty("--pr", String(nuevo)); else { an.style.setProperty("--pr", String(antes)); requestAnimationFrame(() => requestAnimationFrame(() => an.style.setProperty("--pr", String(nuevo)))); }
    }
    const barra = s.querySelector(".hl-barra"), ref = Math.max(240, tot);
    let seg = "", chips = "";
    V8_TIPOS.forEach(x => { const m = t[x[0]]; if (!m) return; seg += '<i style="--c1:' + x[2] + ";--c2:" + x[1] + ';" data-w="' + (m / ref * 100).toFixed(2) + '"></i>'; chips += '<span><u style="background:' + x[1] + '"></u>' + (V8_NOMBRE[x[0]] || x[0]) + " " + v8Hm(m) + "</span>"; });
    barra.innerHTML = seg; s.querySelector(".hl-chips").innerHTML = chips;
    const pon = () => barra.querySelectorAll("i").forEach(e => { e.style.width = e.dataset.w + "%"; });
    if (movReducido() || !primera && !subio) pon(); else { barra.querySelectorAll("i").forEach(e => { e.style.width = "0%"; }); requestAnimationFrame(() => requestAnimationFrame(pon)); }
    if (subio && !movReducido()) { const b = s.querySelector(".hl-total"); b.classList.remove("hl-sube"); void b.offsetWidth; b.classList.add("hl-sube"); }
    s.setAttribute("aria-label", "Hoy llevas " + v8Hm(tot) + (txt ? ". " + txt : ""));
  }

  /* 22c · Evolución con barras apiladas por actividad y corona al mejor mes */
  const V9_CORONA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 8.2l4.6 4 4.4-7.4 4.4 7.4 4.6-4-1.9 10.6H4.9z" fill="#ffc233" stroke="#c97a00" stroke-width="1.2" stroke-linejoin="round"/><path d="M5.2 16.4h13.6" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/><circle cx="3" cy="8" r="1.4" fill="#ffd966" stroke="#c97a00" stroke-width=".8"/><circle cx="12" cy="5" r="1.4" fill="#ffd966" stroke="#c97a00" stroke-width=".8"/><circle cx="21" cy="8" r="1.4" fill="#ffd966" stroke="#c97a00" stroke-width=".8"/></svg>';
  function evoPintar() {
    const host = $("tendenciaV144"); if (!host || typeof resumenMesV143 !== "function") return;
    const cont = host.querySelector("[data-v144-barras]"); if (!cont) return;
    const cols = cont.querySelectorAll(".v144-col"); if (cols.length !== 6) return;
    const hoy = new Date(), datos = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1); let r = null; try { r = resumenMesV143(d); } catch (e) {} datos.push({ d, total: r ? r.total : 0, tipos: r ? r.tipos : {} }); }
    const firma = datos.map(x => V9_CLAVES.map(k => x.tipos[k] || 0).join(",")).join("|");
    if (cont.dataset.evo === firma && cont.querySelector(".evo-seg-v27629")) return;
    cont.dataset.evo = firma;
    let mejor = -1, mt = 0; datos.forEach((x, i) => { if (x.total > 0 && x.total >= mt) { mt = x.total; mejor = i; } });
    cols.forEach((col, i) => {
      const bar = col.querySelector(".v144-bar"), x = datos[i]; if (!bar) return;
      bar.querySelectorAll(".evo-seg-v27629").forEach(e => e.remove());
      const suma = V9_CLAVES.reduce((a, k) => a + (x.tipos[k] || 0), 0);
      bar.classList.toggle("evo-apilada-v27629", suma > 0);
      if (suma > 0) V9_CLAVES.forEach((k, j) => { const m = x.tipos[k] || 0; if (!m) return; const e = document.createElement("i"); e.className = "evo-seg-v27629"; e.style.flexGrow = String(m); e.style.setProperty("--c1", V8_TIPOS[j][2]); e.style.setProperty("--c2", V8_TIPOS[j][1]); e.title = k + " " + v8Hm(m); bar.appendChild(e); });
      col.classList.toggle("evo-mejor-v27629", i === mejor);
      const vv = col.querySelector(".v144-valor"); let co = col.querySelector(":scope>.evo-corona-v27629");
      if (i === mejor) { if (!co) { co = document.createElement("span"); co.className = "evo-corona-v27629"; co.setAttribute("aria-hidden", "true"); co.innerHTML = V9_CORONA; col.insertBefore(co, col.firstChild); } } else if (co) co.remove();
      const nom = x.d.toLocaleDateString("es-ES", { month: "long" });
      col.setAttribute("aria-label", nom + ": " + (x.total ? v8Hm(x.total) + " (" + V9_CLAVES.filter(k => x.tipos[k]).map(k => k + " " + v8Hm(x.tipos[k])).join(", ") + ")" : "sin actividad") + (i === mejor ? ", mejor mes" : ""));
    });
    let lg = host.querySelector(".evo-leyenda-v27629");
    if (!lg) { lg = document.createElement("div"); lg.className = "evo-leyenda-v27629"; cont.parentNode.insertBefore(lg, cont.nextSibling); }
    const usados = V9_CLAVES.map((k, j) => datos.some(x => x.tipos[k] > 0) ? '<span><u style="background:linear-gradient(145deg,' + V8_TIPOS[j][2] + "," + V8_TIPOS[j][1] + ')"></u>' + k + "</span>" : "").join("") + (mejor >= 0 ? '<span class="evo-leg-corona">' + V9_CORONA + "Mejor mes</span>" : "");
    if (lg.innerHTML !== usados) lg.innerHTML = usados;
  }

  /* 22d · Rueda de la meta al guardar */
  function mesTotalCompu() { try { const r = resumenMesV143(new Date()); return { total: r.total, comp: typeof r.computable === "number" ? r.computable : r.total }; } catch (e) { return { total: 0, comp: 0 }; } }
  function ruedaMostrar(antes, despues, delta, falta) {
    const viejo = $("ruedaV27629"); if (viejo) viejo.remove();
    const o = document.createElement("div"); o.id = "ruedaV27629"; o.className = "rueda-v27629"; o.setAttribute("role", "status");
    o.innerHTML = '<div class="rd-anillo" aria-hidden="true"><b class="rd-pct">' + antes + '%</b></div><div class="rd-txt"><strong>+' + v8Hm(delta) + '</strong><span>' + (falta > 0 ? "Te faltan " + v8Hm(falta) + " para tu meta" : "¡Meta del mes cumplida!") + "</span></div>";
    document.body.appendChild(o);
    const pct = o.querySelector(".rd-pct"), reducido = movReducido();
    o.style.setProperty("--pr", String(reducido ? despues : antes));
    requestAnimationFrame(() => requestAnimationFrame(() => { o.classList.add("rd-entra"); o.style.setProperty("--pr", String(despues)); }));
    if (reducido) pct.textContent = despues + "%"; else { const t0 = performance.now(), dur = 1000; const paso = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); pct.textContent = Math.round(antes + (despues - antes) * e) + "%"; if (k < 1 && o.isConnected) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
    const quitar = () => { o.classList.remove("rd-entra"); o.classList.add("rd-sale"); setTimeout(() => { if (o.parentNode) o.remove(); }, 320); };
    o.addEventListener("click", quitar); setTimeout(quitar, 3400);
  }

  /* 22e · Tarjeta del mes como imagen para compartir */
  function tjRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function tjDibujar(ref) {
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
    const css = getComputedStyle(document.documentElement), base = (css.getPropertyValue("--firma-base") || "").trim() || "#2864d7", luz = (css.getPropertyValue("--firma-luz") || "").trim() || "#6aa6ff";
    const r = resumenMesV143(ref), ob = omObjetivoDe(fechaISO(ref).slice(0, 7)), comp = typeof r.computable === "number" ? r.computable : r.total, pct = ob ? Math.min(100, Math.round(comp / ob * 100)) : 0;
    const F = '-apple-system,"SF Pro Display","Helvetica Neue",Arial,sans-serif';
    let g = c.createLinearGradient(0, 0, W * 0.6, H); g.addColorStop(0, "#0d1426"); g.addColorStop(0.55, "#111c3a"); g.addColorStop(1, "#0a0f1f"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    let rg = c.createRadialGradient(W * 0.85, H * 0.12, 20, W * 0.85, H * 0.12, 620); rg.addColorStop(0, base); rg.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha = 0.5; c.fillStyle = rg; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    rg = c.createRadialGradient(W * 0.05, H * 0.95, 20, W * 0.05, H * 0.95, 560); rg.addColorStop(0, "#8a5be0"); rg.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha = 0.32; c.fillStyle = rg; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.textBaseline = "alphabetic";
    g = c.createLinearGradient(80, 80, 160, 160); g.addColorStop(0, luz); g.addColorStop(1, base); c.fillStyle = g; tjRect(c, 80, 78, 78, 78, 22); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 6; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(119, 104); c.lineTo(119, 138); c.moveTo(98, 100); c.quadraticCurveTo(108, 98, 119, 106); c.quadraticCurveTo(130, 98, 140, 100); c.lineTo(140, 134); c.quadraticCurveTo(130, 132, 119, 140); c.quadraticCurveTo(108, 132, 98, 134); c.closePath(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.72)"; c.font = "700 34px " + F; c.fillText("MI SERVICIO", 180, 112); c.font = "500 30px " + F; c.fillStyle = "rgba(255,255,255,.5)"; c.fillText("Resumen mensual", 180, 150);
    let mes = ref.toLocaleDateString("es-ES", { month: "long", year: "numeric" }); mes = mes.charAt(0).toUpperCase() + mes.slice(1);
    c.fillStyle = "#fff"; c.font = "800 96px " + F; c.fillText(mes, 80, 300);
    const cx = W / 2, cy = 640, R = 205, grosor = 54;
    c.lineWidth = grosor; c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
    if (ob && pct > 0) { g = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, luz); g.addColorStop(1, base); c.strokeStyle = g; c.shadowColor = base; c.shadowBlur = 36; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct / 100); c.stroke(); c.shadowBlur = 0; }
    c.textAlign = "center"; c.fillStyle = "#fff";
    if (ob) { c.font = "800 128px " + F; c.fillText(pct + "%", cx, cy + 34); c.font = "500 34px " + F; c.fillStyle = "rgba(255,255,255,.62)"; c.fillText("de " + v8Hm(ob), cx, cy + 90); }
    else { c.font = "800 100px " + F; c.fillText(v9Corto(r.total), cx, cy + 30); }
    c.font = "700 46px " + F; c.fillStyle = "#fff"; c.fillText(v8Hm(r.total) + " registradas", cx, 940);
    c.textAlign = "left";
    const filas = V8_TIPOS.map((x, j) => [V9_CLAVES[j], x, r.tipos[V9_CLAVES[j]] || 0]).filter(f => f[2] > 0), max = Math.max.apply(null, filas.map(f => f[2]).concat([1]));
    let y = 1000; const paso = 62;
    filas.forEach(f => {
      c.fillStyle = "rgba(255,255,255,.86)"; c.font = "600 30px " + F; c.fillText(f[0], 80, y + 8);
      const x0 = 300, ancho = 520; c.fillStyle = "rgba(255,255,255,.1)"; tjRect(c, x0, y - 18, ancho, 30, 15); c.fill();
      const w = Math.max(30, ancho * f[2] / max); g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, f[1][2]); g.addColorStop(1, f[1][1]); c.fillStyle = g; tjRect(c, x0, y - 18, w, 30, 15); c.fill();
      c.textAlign = "right"; c.fillStyle = "#fff"; c.font = "700 30px " + F; c.fillText(v8Hm(f[2]), W - 80, y + 8); c.textAlign = "left"; y += paso;
    });
    const yb = 1250; c.fillStyle = "rgba(255,255,255,.08)"; tjRect(c, 80, yb - 60, W - 160, 96, 28); c.fill();
    c.fillStyle = "rgba(255,255,255,.62)"; c.font = "500 26px " + F; c.fillText("Días activos", 116, yb - 18); c.fillText("Mejor semana", 560, yb - 18);
    c.fillStyle = "#fff"; c.font = "800 34px " + F; c.fillText(String(r.dias), 300, yb - 14); c.fillText(v8Hm(r.mejor), 800, yb - 14);
    return cv;
  }
  function tjAbrir() {
    const input = $("mesResumenV143"); let ref = null; try { ref = typeof fechaMesV202 === "function" ? fechaMesV202(input && input.value) : null; } catch (e) {} if (!ref) ref = new Date();
    let cv; try { cv = tjDibujar(ref); } catch (e) { console.warn("[V27629 tarjeta]", e); return; }
    const viejo = $("tarjetaV27629"); if (viejo) viejo.remove();
    cv.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob), nombre = "mi-servicio-" + ref.getFullYear() + "-" + String(ref.getMonth() + 1).padStart(2, "0") + ".png";
      const o = document.createElement("div"); o.id = "tarjetaV27629"; o.className = "tarjeta-mes-v27629"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Tarjeta del mes");
      o.innerHTML = '<div class="tj-caja"><img alt="Resumen del mes en imagen" src="' + url + '"><div class="tj-acc"><button type="button" class="tj-comp">Compartir</button><a class="tj-guardar" download="' + nombre + '" href="' + url + '">Guardar imagen</a><button type="button" class="tj-cerrar">Cerrar</button></div><p class="tj-msg" aria-live="polite"></p></div>';
      document.body.appendChild(o);
      const msg = o.querySelector(".tj-msg"), cerrar = () => { URL.revokeObjectURL(url); o.remove(); document.removeEventListener("keydown", tecla); }, tecla = e => { if (e.key === "Escape") cerrar(); };
      document.addEventListener("keydown", tecla);
      o.querySelector(".tj-cerrar").addEventListener("click", cerrar); o.addEventListener("click", e => { if (e.target === o) cerrar(); });
      const file = (() => { try { return new File([blob], nombre, { type: "image/png" }); } catch (e) { return null; } })();
      const puede = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
      const bc = o.querySelector(".tj-comp"); if (!puede) bc.hidden = true;
      bc.addEventListener("click", async () => { try { await navigator.share({ files: [file], title: "Mi Servicio · Resumen mensual" }); } catch (e) { if (!e || e.name !== "AbortError") msg.textContent = "No se pudo abrir Compartir. Usa «Guardar imagen»."; } });
      o.querySelector(".tj-guardar").addEventListener("click", () => { msg.textContent = "Si no se descarga, mantén pulsada la imagen y elige «Guardar»."; });
      window.__tarjetaV27629 = { ancho: cv.width, alto: cv.height, bytes: blob.size, nombre };
    }, "image/png");
  }
  function tjInstalar() {
    const comp = $("compartirMesV260"); if (!comp || $("tarjetaMesV27629")) return;
    const b = document.createElement("button"); b.type = "button"; b.id = "tarjetaMesV27629"; b.className = "boton-secundario"; b.textContent = "Tarjeta del mes";
    comp.parentNode.insertBefore(b, comp.nextSibling); b.addEventListener("click", tjAbrir);
  }

  function v9Pasar() { try { ajPintar(); hlPintar(); evoPintar(); tjInstalar(); srPintar(); vtPintar(); v33Pasar(); } catch (e) { console.warn("[V27629]", e); } }
  function instalarV9() {
    v9Pasar();
    document.addEventListener("input", e => { if (e.target && (e.target.id === "nombreSaludoV260" || e.target.id === "objetivoMensual")) setTimeout(ajPintar, 0); }, true);
    document.addEventListener("change", e => { if (e.target && /^(tipoPublicador|nombreSaludoV260|objetivoMensual)$/.test(e.target.id)) setTimeout(ajPintar, 0); }, true);
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#abrirAjustesV260,#modoColorV27627")) setTimeout(ajPintar, 80); }, true);
    rcInstalar(); gsInstalar(); omInstalar(); iniInstalar(); rpInstalar(); dsInstalar(); hbInstalar(); acInstalar(); txInstalar(); plInstalar(); scInstalar(); ajInstalar(); ajxInstalar(); mrInstalar(); rbInstalar(); rdInstalar(); etInstalar(); cdInstalar(); hsInstalar(); lfInstalar(); cuInstalar(); egCrear(); tdInstalar(); nvInstalar(); esInstalar(); wowInstalar();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(cpPintar, 300); });
    setTimeout(() => srProgramar(100), 1100); window.addEventListener("resize", () => srProgramar(1200)); window.addEventListener("orientationchange", () => srProgramar(1500));
    window.MiServicioV27629 = { ajPintar, hlPintar, evoPintar, ruedaMostrar, tjDibujar, tjAbrir, ajResumenes, srPintar, vtPintar, dnPlan, rcEvaluar, rcMensaje };
  }

  /* ================= 23. V27631 · SEMANA CON RACHA, OBJETIVO DIARIO, RECORDATORIO CÁLIDO Y VITRINA DEL AÑO ================= */
  const SR_LETRAS = ["L", "M", "X", "J", "V", "S", "D"], SR_DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
  const SR_LLAMA = '<svg viewBox="0 0 24 28" aria-hidden="true" focusable="false"><defs><linearGradient id="srLlamaG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3b30"/><stop offset=".55" stop-color="#ff9500"/><stop offset="1" stop-color="#ffd54a"/></linearGradient></defs><path class="sr-ll-ext" d="M12.6 1.2c.6 4.4 6.9 7.2 6.9 14.1A7.5 7.5 0 0 1 12 23a7.5 7.5 0 0 1-7.5-7.7c0-3 1.7-4.9 3.2-6.4.2 2 1.1 3.3 2.4 3.9-.6-4.1.2-8 2.5-11.6z" fill="url(#srLlamaG)"/><path class="sr-ll-int" d="M12.2 12.5c.3 2.4 3.4 3.5 3.4 6.5a3.7 3.7 0 0 1-7.4 0c0-1.7 1-2.7 1.8-3.6.2 1 .6 1.6 1.3 1.9-.3-2 .1-3.6.9-4.8z" fill="#fff3b0" opacity=".92"/></svg>';
  const SR_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 12.8l4.2 4.2 8.8-9.2" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function srRacha() { try { const L = window.MiServicioV267 && window.MiServicioV267.calcularLogros; return L ? (L().rachaActual || 0) : 0; } catch (e) { return 0; } }
  function srNivel(n) { return n >= 14 ? 4 : n >= 7 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; }
  function srPintar() {
    const obj = $("seccionObjetivoInicioV260"); if (!obj) return;
    let s = $("semanaRachaV27631");
    if (!s) {
      s = document.createElement("section"); s.id = "semanaRachaV27631"; s.className = "seccion semana-racha-v27631";
      s.innerHTML = '<div class="sr-tarjeta"><div class="sr-dias" role="group" aria-label="Esta semana"></div><div class="sr-llama" role="img"><span class="sr-ico">' + SR_LLAMA + '</span><b></b><small></small></div></div>';
      obj.parentNode.insertBefore(s, obj);
    }
    const hoy = new Date(), dow = (hoy.getDay() + 6) % 7, lunes = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - dow), hoyIso = fechaISO(hoy), racha = srRacha();
    const mapa = {}; v8Regs().forEach(r => { const f = String(r.fecha).slice(0, 10); (mapa[f] = mapa[f] || { total: 0, t: {} }); const m = v9Min(r), k = v9Tipo(r); mapa[f].total += m; mapa[f].t[k] = (mapa[f].t[k] || 0) + m; });
    const dias = [];
    for (let i = 0; i < 7; i++) { const d = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + i), f = fechaISO(d), x = mapa[f], hecho = !!(x && x.total > 0); let dom = "ministerio"; if (hecho) dom = Object.keys(x.t).sort((a, b) => x.t[b] - x.t[a])[0]; dias.push({ i, f, hecho, total: hecho ? x.total : 0, dom, estado: hecho ? "hecho" : f === hoyIso ? "hoy" : f > hoyIso ? "futuro" : "vacio" }); }
    const firma = dias.map(d => d.estado + d.total + d.dom).join("|") + "#" + racha + "#" + hoyIso;
    if (s.dataset.firma === firma) return; s.dataset.firma = firma;
    const cont = s.querySelector(".sr-dias"); cont.textContent = "";
    dias.forEach(d => {
      const e = document.createElement("button"); e.type = "button"; e.className = "sr-dia"; e.dataset.estado = d.estado; e.dataset.iso = d.f;
      const col = V8_TIPOS.find(x => x[0] === d.dom) || V8_TIPOS[0]; e.style.setProperty("--c1", col[2]); e.style.setProperty("--c2", col[1]); e.style.setProperty("--i", String(d.i));
      e.setAttribute("aria-label", SR_DIAS[d.i] + (d.hecho ? ": " + v8Hm(d.total) : d.estado === "hoy" ? ": hoy, sin registrar" : d.estado === "futuro" ? ": pendiente" : ": sin actividad"));
      e.innerHTML = '<i class="sr-circ">' + (d.hecho ? SR_CHECK : "") + "</i><small>" + SR_LETRAS[d.i] + "</small>";
      cont.appendChild(e);
    });
    const ll = s.querySelector(".sr-llama"); ll.dataset.nivel = String(srNivel(racha));
    v9Txt(ll.querySelector("b"), racha ? String(racha) : "0");
    v9Txt(ll.querySelector("small"), racha === 1 ? "día seguido" : racha ? "días seguidos" : "empieza hoy");
    ll.setAttribute("aria-label", racha ? "Racha de " + racha + (racha === 1 ? " día" : " días") : "Sin racha todavía");
  }

  /* Si la franja de la semana impidiera que Inicio quepa entera en pantalla, se oculta sola (se prueba una vez por tamaño de pantalla). */
  let srClave = "";
  function srAjustar() {
    const s = $("semanaRachaV27631"), vi = $("vista-inicio"); if (!s || !vi || !vi.classList.contains("activa") || document.hidden) return;
    const clave = innerWidth + "x" + innerHeight; if (clave === srClave) return; srClave = clave;
    const encaja = () => document.body.classList.contains("inicio-encajado-v260") || document.documentElement.scrollHeight <= innerHeight + 2;
    s.classList.remove("sr-oculta-v27631");
    setTimeout(() => { try { programarEncajeV260(true); } catch (e) {} setTimeout(decidir, 800); }, 1200);
    const decidir = () => {
      if (encaja()) return;
      const cu = $("curiosidadV27655"), ocultarSemana = () => {
        s.classList.add("sr-oculta-v27631"); try { programarEncajeV260(true); } catch (e) {}
        setTimeout(() => { if (!encaja()) { s.classList.remove("sr-oculta-v27631"); try { programarEncajeV260(true); } catch (e) {} } }, 1500);
      };
      /* La curiosidad es un extra: cede primero su sitio; la semana solo se oculta si aun asi no cabe */
      if (cu && !cu.classList.contains("cu-sinsitio-v27657")) {
        cu.classList.add("cu-sinsitio-v27657"); try { programarEncajeV260(true); } catch (e) {}
        setTimeout(() => { if (!encaja()) { cu.classList.remove("cu-sinsitio-v27657"); ocultarSemana(); } }, 1800);
      } else ocultarSemana();
    };
  }
  let srT = 0; function srProgramar(ms) { clearTimeout(srT); srT = setTimeout(srAjustar, ms); }

  /* 23b · Objetivo diario inteligente (aro dentro de «Hoy llevas…») */
  function dnPlan(hoyMin) {
    const ob = objetivo(); if (!ob) return null;
    const m = mesTotalCompu(), ahora = new Date(), ultimo = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0).getDate();
    if (m.comp >= ob) return { mes: true, pct: 100, falta: 0, need: 0 };
    const antes = Math.max(0, m.comp - hoyMin), rest = ob - antes, dias = Math.max(1, ultimo - ahora.getDate() + 1), need = Math.max(1, Math.ceil(rest / dias));
    return { mes: false, need, pct: Math.min(100, Math.round(hoyMin / need * 100)), falta: Math.max(0, need - hoyMin) };
  }

  /* 23c · Recordatorio cálido dentro de la app */
  const RC_K = "miServicio.recordatorioV27631", RC_E = "miServicio.recordatorioEstadoV27631";
  function rcActivo() { try { return localStorage.getItem(RC_K) !== "0"; } catch (e) { return true; } }
  function rcEstado() { try { const o = JSON.parse(localStorage.getItem(RC_E) || "null"); return o && o.f === fechaISO(new Date()) ? o : { f: fechaISO(new Date()), ts: 0, no: false }; } catch (e) { return { f: fechaISO(new Date()), ts: 0, no: false }; } }
  function rcGuardar(o) { try { localStorage.setItem(RC_E, JSON.stringify(o)); } catch (e) {} }
  function rcQuitar(rapido) { const o = $("recuerdoV27631"); if (!o) return; o.classList.remove("rc-entra"); o.classList.add("rc-sale"); setTimeout(() => { if (o.parentNode) o.remove(); }, rapido ? 0 : 380); }
  function rcMensaje() {
    const h = new Date().getHours(), racha = srRacha(); let n = ""; try { n = nombreSaludoV260() || ""; } catch (e) {}
    const saludo = (h >= 20 ? "Buenas noches" : "Buenas tardes") + (n ? ", " + n : "");
    if (racha >= 2) return [saludo, "Hoy aún no has registrado nada. No pierdas tu racha de " + racha + " días 🔥"];
    return [saludo, "Hoy todavía no has registrado nada. ¿Lo anotamos antes de que acabe el día?"];
  }
  function rcEvaluar() {
    try {
      if (!rcActivo() || $("recuerdoV27631")) return;
      const vi = $("vista-inicio"); if (!vi || !vi.classList.contains("activa") || document.hidden) return;
      if (document.querySelector("dialog[open],.celebracion-v267,.tarjeta-mes-v27629,.celebracion-mes-v27628")) return;
      const ahora = new Date(), h = ahora.getHours(); if (h < 18 || h >= 23) return;
      const regs = v8Regs(); if (!regs.length) return;
      const hoy = fechaISO(ahora); if (regs.some(r => String(r.fecha).slice(0, 10) === hoy && v9Min(r) > 0)) return;
      const e = rcEstado(); if (e.no || (e.ts && Date.now() - e.ts < 2 * 3600e3)) return;
      e.ts = Date.now(); rcGuardar(e);
      const m = rcMensaje(), o = document.createElement("div"); o.id = "recuerdoV27631"; o.className = "recuerdo-v27631"; o.setAttribute("role", "status");
      o.innerHTML = '<span class="rc-gesto" aria-hidden="true">👋</span><div class="rc-txt"><strong></strong><span></span></div><div class="rc-acc"><button type="button" class="rc-si">Registrar</button><button type="button" class="rc-no">Hoy no</button></div>';
      o.querySelector("strong").textContent = m[0]; o.querySelector(".rc-txt span").textContent = m[1];
      o.querySelector(".rc-si").addEventListener("click", () => { rcQuitar(); const n = document.querySelector('.nav-item[data-vista="registrar"]'); if (n) n.click(); });
      o.querySelector(".rc-no").addEventListener("click", () => { const x = rcEstado(); x.no = true; rcGuardar(x); rcQuitar(); });
      document.body.appendChild(o); requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("rc-entra")));
    } catch (er) { console.warn("[V27631 recordatorio]", er); }
  }
  function rcVigilar() {
    const o = $("recuerdoV27631"); if (!o) return;
    const vi = $("vista-inicio"), hoy = fechaISO(new Date());
    if (!vi || !vi.classList.contains("activa") || v8Regs().some(r => String(r.fecha).slice(0, 10) === hoy && v9Min(r) > 0)) rcQuitar(true);
  }
  function rcInstalar() {
    const g = $("recordatorioV27631"); if (g) {
      const pintar = () => g.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.rcV27631 === "si") === rcActivo() ? "true" : "false"));
      g.addEventListener("click", e => { const b = e.target.closest("button[data-rc-v27631]"); if (!b) return; try { localStorage.setItem(RC_K, b.dataset.rcV27631 === "si" ? "1" : "0"); } catch (er) {} if (!rcActivo()) rcQuitar(true); pintar(); });
      pintar();
    }
    setTimeout(rcEvaluar, 3000);
    setInterval(() => { rcVigilar(); rcEvaluar(); }, 300000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(rcEvaluar, 1200); });
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".nav-item")) { setTimeout(rcVigilar, 200); if (e.target.closest('.nav-item[data-vista="inicio"]')) setTimeout(rcEvaluar, 1500); } });
  }

  /* 23d · Vitrina de insignias del año de servicio */
  const VT_ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="1" stroke-linejoin="round"/></svg>';
  const VT_MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function vtPintar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    const host = $("anioServicioV276"); if (!host || typeof resumenMesV143 !== "function") return;
    let s = $("vitrinaV27631");
    if (!s) { s = document.createElement("section"); s.id = "vitrinaV27631"; s.className = "tarjeta vitrina-v27631"; s.innerHTML = '<h2 class="titulo-bloque-v267 vt-titulo"></h2><p class="vt-sub"></p><div class="vt-rejilla"></div><div class="vt-datos"></div>'; host.insertAdjacentElement("afterend", s); }
    const anio = anioV276 === null ? anioServicioHoy() : anioV276, d = calcularAnio(anio), ob = objetivo(), hoy = new Date(), clave = fechaISO(hoy).slice(0, 7);
    const lista = d.meses.map(x => { const ini = new Date(x.y, x.m, 1); let comp = 0; try { const r = resumenMesV143(ini); comp = typeof r.computable === "number" ? r.computable : r.total; } catch (e) {} const claveM = x.y + "-" + String(x.m + 1).padStart(2, "0"), futuro = claveM > clave, obM = omObjetivoDe(claveM), pct = obM ? Math.round(comp / obM * 100) : 0; return { x, comp, pct, futuro, obM, nivel: !obM || futuro ? 0 : pct >= 100 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0 }; });
    const firma = anio + "|" + ob + "|" + lista.map(l => l.comp + ":" + l.obM).join(",") + "|" + clave + "|" + d.racha + "|" + d.total;
    if (s.dataset.firma === firma) return; s.dataset.firma = firma;
    v9Txt(s.querySelector(".vt-titulo"), "Vitrina de insignias"); /* V27640: el año ya está en «Tu año en cifras» */
    const oros = lista.filter(l => l.nivel === 3).length;
    v9Txt(s.querySelector(".vt-sub"), ob ? "Oro: meta cumplida · Plata: 75 % · Bronce: 50 %" : "Define tu objetivo mensual en Ajustes para ganar insignias.");
    const rej = s.querySelector(".vt-rejilla"); rej.textContent = "";
    const TONO = ["", "naranja", "plata", "oro"], NOM = ["sin insignia", "bronce", "plata", "oro"];
    lista.forEach((l, i) => {
      const c = document.createElement("div"); c.className = "vt-mes"; c.style.setProperty("--i", String(i)); c.dataset.nivel = String(l.nivel);
      c.setAttribute("role", "img"); c.setAttribute("aria-label", MESES_L[l.x.m] + ": " + (l.futuro ? "pendiente" : l.obM ? l.pct + " % de la meta, " + NOM[l.nivel] : "sin objetivo"));
      c.innerHTML = '<span class="medalla-v267' + (l.nivel ? "" : " bloqueada") + '"' + (l.nivel ? ' data-tono="' + TONO[l.nivel] + '"' : "") + '><i class="canto"></i><i class="cara"><b></b></i><i class="brillo"></i></span><strong></strong><small></small>';
      c.querySelector("b").innerHTML = l.nivel ? VT_ESTRELLA : ""; c.querySelector("strong").textContent = MESES_L[l.x.m].charAt(0).toUpperCase() + MESES_L[l.x.m].slice(1, 3);
      c.querySelector("small").textContent = l.futuro ? "—" : ob ? l.pct + " %" : "—";
      rej.appendChild(c);
    });
    try { mdDesbloqueos(lista, rej); } catch (e) {}
    const dat = s.querySelector(".vt-datos"); dat.textContent = "";
    [[oros + "/12", "meses de oro"]].forEach(p => { const e = document.createElement("div"); const b = document.createElement("strong"); b.textContent = p[0]; const sm = document.createElement("small"); sm.textContent = p[1]; e.append(b, sm); dat.appendChild(e); });
  }

  /* ================= 24. V27633 · PROYECCIÓN DE CIERRE, ESTADO DE LA COPIA Y GESTOS ================= */
  /* 24a · Proyección de cierre de mes (solo lectura: no guarda nada) */
  function pyPintar() {
    const cab = document.querySelector("#seccionObjetivoInicioV260 .objetivo-cabecera > div"); if (!cab) return;
    let p = $("proyeccionV27633");
    if (!p) { p = document.createElement("small"); p.id = "proyeccionV27633"; p.className = "py-v27633"; p.hidden = true; cab.appendChild(p); }
    let txt = "", cls = "", aria = "";
    try {
      const ob = objetivo(), hoy = new Date(), d = hoy.getDate(), ultimo = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate(), m = mesTotalCompu().comp;
      if (ob > 0 && m > 0 && m < ob && d >= 3) {
        const proy = Math.round(m / d * ultimo), ok = proy >= ob;
        txt = "Cierre previsto: " + v8Hm(proy); cls = ok ? "py-ok" : "py-bajo";
        aria = "A este ritmo cerrarías el mes con " + v8Hm(proy) + (ok ? ", por encima de tu objetivo." : ", " + v8Hm(ob - proy) + " por debajo de tu objetivo.");
      }
    } catch (e) {}
    const firma = txt + "|" + cls; if (p.dataset.firma === firma) return; p.dataset.firma = firma;
    p.hidden = !txt; p.className = "py-v27633" + (cls ? " " + cls : ""); v9Txt(p, txt);
    if (aria) p.setAttribute("aria-label", aria); else p.removeAttribute("aria-label");
  }

  /* 24b · Estado de la copia de seguridad */
  function cpDias() { try { const f = typeof leerUltimaCopiaSeguridad === "function" ? leerUltimaCopiaSeguridad() : null; if (!f) return null; const d = Math.floor((Date.now() - new Date(f).getTime()) / 86400000); return isNaN(d) ? null : Math.max(0, d); } catch (e) { return null; } }
  function cpNivel(d) { return d === null ? "rojo" : d <= 7 ? "verde" : d <= 30 ? "naranja" : "rojo"; }
  function cpTexto(d) { return d === null ? "Sin copia todavía" : d === 0 ? "Hoy" : d === 1 ? "Ayer" : "Hace " + d + " días"; }
  function cpFecha() { try { const f = typeof leerUltimaCopiaSeguridad === "function" ? leerUltimaCopiaSeguridad() : null; if (!f) return ""; const x = new Date(f); return isNaN(x) ? "" : x.toLocaleDateString("es-ES", { day: "numeric", month: "short" }).replace(".", ""); } catch (e) { return ""; } }
  function cpPintar() {
    const d = cpDias(), nivel = cpNivel(d), txt = cpTexto(d);
    const av = $("abrirAjustesV260");
    if (av) {
      let pt = av.querySelector(":scope > .cp-punto-v27633");
      if (!pt) { pt = document.createElement("i"); pt.className = "cp-punto-v27633"; pt.setAttribute("aria-hidden", "true"); av.appendChild(pt); }
      if (pt.dataset.nivel !== nivel) pt.dataset.nivel = nivel;
      const et = "Abrir ajustes · copia de seguridad: " + txt.toLowerCase(); if (av.getAttribute("aria-label") !== et) av.setAttribute("aria-label", et);
    }
    const cab = $("perfilCabV27629"); if (!cab) return;
    let fila = $("copiaFilaV27633");
    if (!fila) {
      fila = document.createElement("div"); fila.id = "copiaFilaV27633"; fila.className = "cp-fila-v27633";
      fila.innerHTML = '<span class="cp-dot" aria-hidden="true"></span><span class="cp-txt"><b>Copia de seguridad</b><small></small></span><button type="button" class="cp-btn">Guardar ahora</button>';
      fila.querySelector(".cp-btn").addEventListener("click", () => { try { exportarCopiaSeguridad(); } catch (e) { console.warn("[V27633]", e); } setTimeout(cpPintar, 600); setTimeout(cpPintar, 2500); });
    }
    { const refD = $("seguridadDatosV260"); if (refD && refD.parentNode === cab.parentNode) { if (refD.previousElementSibling !== fila) refD.parentNode.insertBefore(fila, refD); } else if (cab.nextElementSibling !== fila) cab.parentNode.insertBefore(fila, cab.nextSibling); }
    if (fila.dataset.nivel !== nivel) fila.dataset.nivel = nivel;
    v9Txt(fila.querySelector("small"), txt + (d !== null && cpFecha() ? " · " + cpFecha() : ""));
  }

  /* 24c · Gestos: pulsación larga en un globo y deslizar entre pestañas */
  const GS_K = "miServicio.gestosV27633", GS_VISTAS = ["inicio", "plan", "registrar", "historial", "estadisticas"], QR_MINS = [60, 120, 180, 240, 300, 360];
  function gsActivo() { try { return localStorage.getItem(GS_K) !== "0"; } catch (e) { return true; } }
  let qrTs = 0;
  function qrCerrar() { const o = $("qrV27633"); if (!o) return; o.classList.remove("qr-entra"); setTimeout(() => { if (o.parentNode) o.remove(); }, movReducido() ? 0 : 200); }
  function qrColor(tipo) { const f = V8_TIPOS.find(x => x[0] === tipo); return f ? f : V8_TIPOS[0]; }
  function qrGuardar(tipo, min, companero) {
    companero = String(companero || "");
    if (!V8_NOMBRE[tipo] || !(min > 0)) return false;
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(String(arguments[3] || "")) ? String(arguments[3]) : fechaISO(new Date()), ahora = new Date().toISOString();
    if (typeof posibleDuplicadoV260 === "function" && posibleDuplicadoV260(estado.registros, { fecha, tipo, minutos: min, companero, notas: "", cursosBiblicos: 0 }) &&
      !window.confirm("Ya hay un registro idéntico de " + V8_NOMBRE[tipo] + " (" + v8Hm(min) + ") hoy. ¿Guardar otro igual?")) return false;
    const reg = { id: crearID(), fecha, tipo, minutos: min, notas: "", companero, cursosBiblicos: 0, creadoEn: ahora, modificadoEn: ahora, sincronizacion: { estado: "pendiente", ultimaSincronizacion: null } };
    let pct = 0; try { pct = ivPctObjetivo() || 0; } catch (e) {}
    estado.registros.push(reg);
    if (!guardarRegistros()) { estado.registros.pop(); avisoV202("No se pudo guardar el registro."); return false; }
    try { window.dispatchEvent(new CustomEvent("miServicio:registroGuardadoV188", { detail: { registro: reg } })); } catch (e) {}
    actualizarTodaLaInterfaz();
    let p2 = pct; try { p2 = ivPctObjetivo() || pct; } catch (e) {}
    avisoV202("✓ " + V8_NOMBRE[tipo] + " · " + v8Hm(min) + " guardado", () => {
      const antes = estado.registros;
      estado.registros = antes.filter(r => r.id !== reg.id);
      if (!guardarRegistros()) { estado.registros = antes; avisoV202("No se pudo deshacer."); return; }
      actualizarTodaLaInterfaz(); avisoV202("Registro deshecho");
    });
    if (pct < 100 && p2 >= 100) setTimeout(celMostrar, 700);
    return reg.id;
  }
  function qrAbrir(tipo) {
    if (!V8_NOMBRE[tipo] || ($("qrV27633"))) return;
    try { if (typeof actividadVisible === "function" && !actividadVisible(tipo)) return; } catch (e) {}
    const c = qrColor(tipo), oscuro = document.documentElement.dataset.modoV276 === "oscuro" || (document.documentElement.dataset.modoV276 !== "claro" && window.matchMedia("(prefers-color-scheme:dark)").matches);
    const o = document.createElement("div"); o.id = "qrV27633"; o.className = "qr-fondo"; qrTs = Date.now();
    o.style.setProperty("--qr-c", oscuro ? c[2] : c[1]);
    o.innerHTML = '<div class="qr-hoja" role="dialog" aria-modal="true" aria-label="Registro rápido de ' + V8_NOMBRE[tipo] + '"><span class="qr-agarre" aria-hidden="true"></span><h3><i aria-hidden="true"></i>' + V8_NOMBRE[tipo] + ' · hoy</h3><p class="qr-sub">Toca un tiempo para guardarlo ahora</p><div class="qr-chips">' +
      QR_MINS.map(m => '<button type="button" class="qr-chip" data-min="' + m + '">' + v8Hm(m) + '</button>').join("") + '</div><div class="qr-pie"><button type="button" class="qr-mas">Más opciones</button><button type="button" class="qr-cancelar">Cancelar</button></div></div>';
    document.body.appendChild(o);
    o.addEventListener("click", e => {
      if (e.target === o) { if (Date.now() - qrTs > 600) qrCerrar(); return; }
      const ch = e.target.closest(".qr-chip"), mas = e.target.closest(".qr-mas"), ca = e.target.closest(".qr-cancelar");
      if (ch) { if (Date.now() - qrTs < 250) return; const ok = qrGuardar(tipo, parseInt(ch.dataset.min, 10)); if (ok !== false) qrCerrar(); else qrCerrar(); }
      else if (mas) { qrCerrar(); const n = document.querySelector('.nav-item[data-vista="registrar"]'); if (n) n.click(); setTimeout(() => { const b = document.querySelector('.actividad-boton[data-tipo="' + tipo + '"]'); if (b) b.click(); }, 350); }
      else if (ca) qrCerrar();
    });
    document.addEventListener("keydown", function esc(e) { if (!$("qrV27633")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { qrCerrar(); document.removeEventListener("keydown", esc); } });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("qr-entra")));
    const hoja = o.querySelector(".qr-hoja"); if (hoja) { hoja.tabIndex = -1; try { hoja.focus({ preventScroll: true }); } catch (e) {} }
  }
  function gsInstalar() {
    const g = $("gestosV27633"); if (g) {
      const pintar = () => g.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.gsV27633 === "si") === gsActivo() ? "true" : "false"));
      g.addEventListener("click", e => { const b = e.target.closest("button[data-gs-v27633]"); if (!b) return; try { localStorage.setItem(GS_K, b.dataset.gsV27633 === "si" ? "1" : "0"); } catch (er) {} pintar(); });
      pintar();
    }
    /* Pulsación larga en cualquier figura de una actividad: globos de Inicio, barras de Estadísticas y filtros del Historial */
    const GS_SEL = "#graficoInicio [data-actividad-inicio],#vista-estadisticas .barra-actividad-item,#vista-historial .filtro-historial[data-filtro]";
    const gsTipo = el => {
      if (el.dataset.actividadInicio) return el.dataset.actividadInicio;
      if (el.dataset.filtro) return el.dataset.filtro;
      return ["ministerio", "ldc", "asambleas", "otras"].find(t => el.classList.contains(t)) || "";
    };
    let tm = null, x0 = 0, y0 = 0;
    const cancelar = () => { if (tm) { clearTimeout(tm); tm = null; } };
    document.addEventListener("pointerdown", e => {
      cancelar(); if (!gsActivo() || e.button > 0) return;
      const pieza = e.target.closest && e.target.closest(GS_SEL); if (!pieza) return;
      const tipo = gsTipo(pieza); if (!tipo) return; x0 = e.clientX; y0 = e.clientY;
      tm = setTimeout(() => { tm = null; qrAbrir(tipo); }, 520);
    }, true);
    document.addEventListener("pointermove", e => { if (tm && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancelar(); }, true);
    ["pointerup", "pointercancel", "scroll"].forEach(n => document.addEventListener(n, cancelar, true));
    document.addEventListener("click", e => { if ($("qrV27633") && Date.now() - qrTs < 900 && e.target.closest && e.target.closest(GS_SEL)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    document.addEventListener("contextmenu", e => { if (gsActivo() && e.target.closest && e.target.closest(GS_SEL) && gsTipo(e.target.closest(GS_SEL))) e.preventDefault(); }, true);
    /* Deslizar de lado para cambiar de pestaña */
    let s = null;
    const bloqueado = el => {
      if (!el || !el.closest) return true;
      if (el.closest('input,textarea,select,[contenteditable="true"],.registro-card,[role="dialog"],[aria-modal="true"],.qr-fondo,#curiosidadV27655,#calendarioInicio,.calendario-semana,#semanaResumenV27700,#vista-ajustes,#segmentoStatsV264,.barra-navegacion,details[open] > .ajustes-cuerpo')) return true;
      for (let n = el; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && n.scrollWidth > n.clientWidth + 4) return true; if (cs.position === "fixed") return true; }
      return false;
    };
    document.addEventListener("touchstart", e => {
      s = null; if (!gsActivo() || e.touches.length !== 1) return;
      const t = e.touches[0]; if (t.clientX < 28 || t.clientX > window.innerWidth - 28 || bloqueado(e.target)) return;
      s = { x: t.clientX, y: t.clientY, t: Date.now() };
    }, { passive: true });
    document.addEventListener("touchend", e => {
      if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y, dt = Date.now() - s.t; s = null;
      if (dt > 650 || Math.abs(dx) < 80 || Math.abs(dy) > Math.abs(dx) / 2.5) return;
      const act = document.querySelector(".nav-item.activo"), i = act ? GS_VISTAS.indexOf(act.dataset.vista) : -1; if (i < 0) return;
      const j = i + (dx < 0 ? 1 : -1); if (j < 0 || j >= GS_VISTAS.length) return;
      const nav = document.querySelector('.nav-item[data-vista="' + GS_VISTAS[j] + '"]'); if (nav) nav.click();
    }, { passive: true });
    document.addEventListener("touchcancel", () => { s = null; }, { passive: true });
    window.MiServicioV27633 = { omObjetivoDe, omTrasGuardar, cmAbrir, cmCerrar, pyPintar, cpPintar, cpDias, cpNivel, qrAbrir, qrCerrar, qrGuardar, gsActivo, iniLeer, iniAplicar, rvAnalizar, rvAbrir, rvCerrar, rvPintar, rpPintar, hbLeer, hbPintar, acICS, acHora, cnNombres, dfDatos, dfPintar, cnPintar, txLeer, coLeer, txAplicar, plMes, scLeer, scAplicar, SC_LISTA, ajValor, acBuscarAct, ajxNorm, scRestablecer, ajxFiltrar, cdEstacion, wowFrase: frAnalizar };
  }
  /* 28 · V27636 · Personalizar Inicio: mostrar u ocultar tarjetas (solo apariencia, no entra en las copias) */
  function iniLeer() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(INI_K) || "{}") || {}; } catch (e) { o = {}; }
    return { semana: false, tiempo: false, frase: false, rapido: false };
  }
  function iniAplicar() {
    const c = iniLeer(), r = document.documentElement;
    r.toggleAttribute("data-ini-sin-semana-v27636", !c.semana);
    r.toggleAttribute("data-ini-sin-tiempo-v27636", !c.tiempo);
    r.toggleAttribute("data-ini-sin-frase-v27636", !c.frase);
    r.toggleAttribute("data-ini-sin-pie-v27636", !c.tiempo && !c.frase);
    r.toggleAttribute("data-ini-sin-rapido-v27675", !c.rapido);
    if (typeof programarEncajeV260 === "function") programarEncajeV260(true);
  }
  function iniInstalar() {
    iniAplicar();
    const g = $("inicioV27636"); if (!g) return;
    const c = iniLeer();
    g.querySelectorAll("input[data-ini-v27636]").forEach(i => { i.checked = c[i.dataset.iniV27636] !== false; });
    g.addEventListener("change", e => {
      const i = e.target.closest("input[data-ini-v27636]"); if (!i) return;
      const n = iniLeer(); n[i.dataset.iniV27636] = i.checked;
      try { localStorage.setItem(INI_K, JSON.stringify(n)); } catch (x) {}
      iniAplicar();
      if (i.checked && typeof scSalirConcentracion === "function") scSalirConcentracion();
    });
  }

  /* 29 · V27636 · Revisión de datos: busca registros dudosos y deja corregirlos con un toque (nada cambia sin pulsar) */
  const rvEsc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function rvFirma(r) { return [r.fecha, r.tipo, r.minutos ?? r.minutosTotales].join("|"); }
  function rvOk() { try { return JSON.parse(localStorage.getItem(RV_K) || "{}") || {}; } catch (e) { return {}; } }
  function rvFechaValida(f) {
    if (typeof f !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(f)) return false;
    const [y, m, d] = f.split("-").map(Number), dt = new Date(y, m - 1, d, 12);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }
  function rvAnalizar(registros, hoyISO) {
    const lista = Array.isArray(registros) ? registros : [], hoy = hoyISO || fechaISO(new Date()), porId = new Map();
    const marca = (r, txt) => { const a = porId.get(r) || []; if (!a.includes(txt)) a.push(txt); porId.set(r, a); };
    const vistos = new Map(), dias = new Map(), norm = v => String(v == null ? "" : v).trim().replace(/\s+/g, " ").toLocaleLowerCase("es");
    lista.forEach(r => {
      if (!r || typeof r !== "object") return;
      const min = Number(r.minutos ?? r.minutosTotales), valida = rvFechaValida(r.fecha);
      if (!valida) marca(r, "Fecha no válida");
      if (!RV_TIPOS.includes(r.tipo)) marca(r, "Tipo de actividad desconocido");
      if (!Number.isFinite(min) || min <= 0) marca(r, "Sin tiempo (0 minutos)");
      else if (min > 1440) marca(r, "Más de 24 h en un solo registro");
      if (valida && r.fecha > hoy) marca(r, "Fecha futura");
      if (valida && Number.isFinite(min) && min > 0) {
        const k = [r.fecha, r.tipo, min, norm(r.companero ?? r.acompanante), norm(r.notas), Number(r.cursosBiblicos)||0].join("|");
        if (vistos.has(k)) marca(r, "Posible duplicado"); else vistos.set(k, r);
        const d = dias.get(r.fecha) || { t: 0, rs: [] }; d.t += min; d.rs.push(r); dias.set(r.fecha, d);
      }
    });
    dias.forEach(d => { if (d.t > 1440) d.rs.forEach(r => marca(r, "El día suma más de 24 h")); });
    const ok = rvOk();
    return lista.filter(r => porId.has(r)).map(r => ({ r, motivos: porId.get(r) })).filter(x => ok[x.r.id] !== rvFirma(x.r))
      .sort((a, b) => String(b.r.fecha).localeCompare(String(a.r.fecha)));
  }
  function rvDatos() { try { return rvAnalizar(typeof estado !== "undefined" ? estado.registros : []); } catch (e) { return []; } }
  function rvFecha(f) { return rvFechaValida(f) ? f.split("-").reverse().join("/") : String(f || "sin fecha"); }
  function rvCerrar() { const o = $("rvV27636"); if (!o) return; o.classList.remove("qr-entra"); setTimeout(() => o.remove(), 220); }
  function rvAbrir(mes) {
    if ($("rvV27636")) return;
    const o = document.createElement("div"); o.id = "rvV27636"; o.className = "qr-fondo";
    const items = /^\d{4}-\d{2}$/.test(typeof mes==="string"?mes:"")?rvDatos().filter(x=>String(x.r.fecha||"").startsWith(mes+"-")):rvDatos();
    const filas = items.map(x => '<div class="rv-fila" data-id="' + rvEsc(x.r.id) + '"><div class="rv-info"><b>' + rvEsc(rvFecha(x.r.fecha)) + ' · ' + rvEsc(nombreTipo(x.r.tipo)) + ' · ' + rvEsc(v8Hm(Number(x.r.minutos ?? x.r.minutosTotales) || 0)) + '</b><small>' + x.motivos.map(rvEsc).join(" · ") + '</small></div><div class="rv-acciones"><button type="button" data-rv="editar">Revisar</button><button type="button" data-rv="ok">Está bien</button><button type="button" data-rv="borrar" class="rv-borrar">Eliminar</button></div></div>').join("");
    o.innerHTML = '<div class="qr-hoja" role="dialog" aria-modal="true" aria-label="Revisión de datos"><span class="qr-agarre" aria-hidden="true"></span><h3>Revisión de datos</h3>' + (items.length ? '<p class="rv-ayuda">Estos registros parecen dudosos. No se cambia nada hasta que tú lo decidas.</p><div class="rv-lista">' + filas + '</div>' : '<p class="rv-vacio">✓ Todo en orden. No hay registros dudosos.</p>') + '<button type="button" class="qr-cancelar">Cerrar</button></div>';
    document.body.appendChild(o); const t0 = Date.now();
    o.addEventListener("click", e => {
      if (e.target === o) { if (Date.now() - t0 > 400) rvCerrar(); return; }
      if (e.target.closest(".qr-cancelar")) { rvCerrar(); return; }
      const b = e.target.closest("button[data-rv]"); if (!b) return;
      const fila = b.closest(".rv-fila"), id = fila && fila.dataset.id, reg = estado.registros.find(r => String(r.id) === String(id)); if (!reg) return;
      if (b.dataset.rv === "ok") {
        const ok = rvOk(); ok[reg.id] = rvFirma(reg); try { localStorage.setItem(RV_K, JSON.stringify(ok)); } catch (x) {}
        fila.remove(); if (!o.querySelector(".rv-fila")) { rvCerrar(); } rvPintar(); window.dispatchEvent(new Event("miServicio:revisionIncidenciaE09"));
      } else if (b.dataset.rv === "editar") { rvCerrar(); if (typeof abrirModalEdicion === "function") abrirModalEdicion(reg.id); }
      else if (b.dataset.rv === "borrar") { rvCerrar(); if (typeof abrirModalBorrado === "function") abrirModalBorrado(reg.id); }
    });
    document.addEventListener("keydown", function esc(e) { if (!$("rvV27636")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { rvCerrar(); document.removeEventListener("keydown", esc); } });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("qr-entra")));
    const h = o.querySelector(".qr-hoja"); if (h) { h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function rvPintar() {
    const art = $("seguridadDatosV260"); if (!art) return;
    let b = $("revisionDatosV27636");
    if (!b) {
      b = document.createElement("button"); b.type = "button"; b.id = "revisionDatosV27636"; b.className = "boton-secundario";
      b.addEventListener("click", rvAbrir); art.appendChild(b);
    }
    const n = rvDatos().length, txt = n ? "Revisar datos (" + n + ")" : "Revisar datos · todo en orden";
    if (b.textContent !== txt) b.textContent = txt;
    b.classList.toggle("rv-aviso", n > 0);
  }

  /* 30 · V27637 · Menos repetición: se oculta en pantalla lo que ya se ve en otro sitio (los datos siguen en el DOM) */
  const RP_C = "rp-oculto-v27637";
  function rpAlt(el, oculto) { if (el && el.classList.contains(RP_C) !== oculto) { el.classList.toggle(RP_C, oculto); return true; } return false; }
  function rpPintar() {
    try {
      const R = document.documentElement; let cambio = false;
      const ea = $("estadoAnimal"), fc = document.querySelector(".frase-animo-card");
      if (ea) {
        const generico = /^(¡Meta conseguida|¡Vas lanzado|Paso a paso|¡Buen ritmo)/.test((ea.textContent || "").trim());
        const frase = !!fc && !R.hasAttribute("data-ini-sin-frase-v27636") && !R.hasAttribute("data-ini-sin-pie-v27636");
        cambio = rpAlt(ea, generico && frase) || cambio;
      }
      const fr = $("fechaRegistro"), rd = $("resumenDiaV264");
      if (fr && rd) rpAlt(rd, fr.value === fechaISO(new Date()));
      document.querySelectorAll(".grupo-historial-cabecera").forEach(c => {
        const t = c.querySelector(".grupo-historial-total"), p = c.parentElement;
        if (t && p) rpAlt(t, p.querySelectorAll(".registro-card").length === 1);
      });
      rpAlt(document.querySelector(".cal-hist-v27628 .cal-res"), true);
      /* V27638 */
      /* V27640: el estado de la copia solo en Inicio; si hay aviso (sin conexión, sincronizando, cambios pendientes…) se ve en todas partes */
      const pill = $("estadoConexionV190"), vi = $("vista-inicio");
      if (pill) rpAlt(pill, !!vi && !vi.classList.contains("activa") && pill.classList.contains("estado-online-v190") && !pill.hasAttribute("data-pendientes-v273"));
      const nb = $("seguridadNubeV260"); if (nb) rpAlt(nb, /^OneDrive no conectado\.?$/.test((nb.textContent || "").trim()));
      const av = $("avisoInstalacionV264"), pe = $("estadoPersistenciaV264");
      if (av && pe) rpAlt(pe, !av.hidden && getComputedStyle(av).display !== "none");
      rpAlt($("semanaVisualTituloV193"), true);
      const cm = document.querySelector(".v143-rm-compara"); if (cm) rpAlt(cm, /^\s*Sin comparaci/i.test(cm.textContent || ""));
      if (cambio && typeof programarEncajeV260 === "function") programarEncajeV260(true);
    } catch (e) { console.warn("[V27637]", e); }
  }
  let rpTm = null;
  function rpProgramar() { if (rpTm) return; rpTm = setTimeout(() => { rpTm = null; rpPintar(); }, 120); }
  function rpInstalar() {
    rpPintar();
    new MutationObserver(m => { if (m.every(x => { const n = x.target.nodeType === 3 ? x.target.parentNode : x.target; return n && n.closest && n.closest("#rapidoV27675"); })) return; rpProgramar(); }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
    ["input", "change", "click"].forEach(n => document.addEventListener(n, rpProgramar, true));
  }

  /* 31 · V27641 · Deshacer tras guardar desde el formulario (el registro rápido ya tenía el suyo) */
  function dsInstalar() {
    window.addEventListener("miServicio:registroGuardadoV188", ev => {
      const reg = ev && ev.detail && ev.detail.registro; if (!reg || !reg.id) return;
      setTimeout(() => {
        try {
          if ($("avisoV202")) return;                                   /* otro flujo ya mostró su aviso */
          if (reg.creadoEn !== reg.modificadoEn) return;                /* una edición no es un alta: no se puede «deshacer» borrando */
          if (Date.now() - (Date.parse(reg.creadoEn) || 0) > 8000) return;
          if (!estado.registros.some(r => r.id === reg.id)) return;
          avisoV202("✓ " + nombreTipo(reg.tipo) + " · " + v8Hm(Number(reg.minutos) || 0) + " guardado", () => {
            const antes = estado.registros;
            if (!antes.some(r => r.id === reg.id)) return;
            estado.registros = antes.filter(r => r.id !== reg.id);
            if (!guardarRegistros()) { estado.registros = antes; avisoV202("No se pudo deshacer."); return; }
            const c = $("confirmacionRegistroV203"); if (c) c.hidden = true;
            actualizarTodaLaInterfaz(); avisoV202("Registro deshecho");
          });
        } catch (e) { console.warn("[V27641] deshacer", e); }
      }, 60);
    });
  }

  /* 32 · V27641 · Habituales: salidas típicas que se registran con un toque (ajuste del dispositivo, no entra en las copias) */
  function hbLeer() {
    let a = []; try { a = JSON.parse(localStorage.getItem(HB_K) || "[]"); } catch (e) { a = []; }
    return (Array.isArray(a) ? a : []).filter(h => h && RV_TIPOS.includes(h.tipo) && Number(h.min) > 0 && Number(h.min) <= 1440).slice(0, 6)
      .map(h => ({ id: String(h.id || h.tipo + h.min), tipo: h.tipo, min: Math.round(Number(h.min)), companero: String(h.companero || "").slice(0, 60) }));
  }
  function hbGuardar(a) { try { localStorage.setItem(HB_K, JSON.stringify(a.slice(0, 6))); } catch (e) {} }
  function hbEtiqueta(h) { return nombreTipo(h.tipo) + " · " + v8Hm(h.min) + (h.companero ? " · " + h.companero : ""); }
  let hbEditando = false, hbUltimo = null;
  function hbPintar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    const vista = $("vista-registrar"); if (!vista) return;
    let s = $("habitualesV27641");
    if (!s) {
      s = document.createElement("section"); s.id = "habitualesV27641"; s.className = "habituales-v27641"; s.setAttribute("aria-label", "Habituales");
      const ref = $("avisoBorradorV260") || $("planRegistroV203"); if (!ref) return; ref.parentNode.insertBefore(s, ref);
      s.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.hbEditar) { hbEditando = !hbEditando; hbPintar(); return; }
        const h = [...hbLeer(),...(window.MiServicioE08?.habituales()||[])].find(x => x.id === b.dataset.hbId); if (!h||!actividadVisible(h.tipo)) return;
        if (b.dataset.hbQuitar) { hbGuardar(hbLeer().filter(x => x.id !== h.id)); hbPintar(); avisoV202("Habitual quitado: " + hbEtiqueta(h), () => { hbGuardar([...hbLeer(), h]); hbPintar(); }); return; }
        if (hbEditando) return;
        window.MiServicioE08?.guardarRapido(h);
      });
    }
    const manuales=hbLeer().filter(h=>actividadVisible(h.tipo));
    const a=hbEditando?manuales:[...manuales,...(window.MiServicioE08?.habituales()||[])].slice(0,6); s.hidden = !a.length; if (!a.length) { s.textContent = ""; hbEditando = false; return; }
    const html = '<div class="hb-cab"><b>Habituales y sugeridos</b>'+(manuales.length?'<button type="button" data-hb-editar="1">'+(hbEditando?'Listo':'Editar')+'</button>':'')+'</div><div class="hb-lista">' +
      a.map(h => '<span class="hb-item" data-tipo="' + rvEsc(h.tipo) + '"><button type="button" class="hb-chip" data-hb-id="' + rvEsc(h.id) + '"' + (hbEditando ? ' tabindex="-1"' : '') + '>' + rvEsc(hbEtiqueta(h)) + (h.aprendido?' <small class="e08-sugerido">Sugerido</small>':'') + '</button>' + (hbEditando ? '<button type="button" class="hb-x" data-hb-quitar="1" data-hb-id="' + rvEsc(h.id) + '" aria-label="Quitar ' + rvEsc(hbEtiqueta(h)) + '">×</button>' : '') + '</span>').join("") + '</div>';
    if (s.__html !== html) { s.innerHTML = html; s.__html = html; }
  }
  function hbInstalar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    hbPintar();
    window.addEventListener("miServicio:interfazListaV201",hbPintar);
    window.addEventListener("miServicio:vistaE08",()=>{if(estado.vistaActual==="registrar")hbPintar()});
    window.addEventListener("miServicio:registroGuardadoV188", ev => {
      const r = ev && ev.detail && ev.detail.registro; if (!r || r.creadoEn !== r.modificadoEn) return; hbUltimo = r;
      const c = $("confirmacionRegistroV203"); if (!c) return;
      let b = $("hbGuardarV27641");
      if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "hbGuardarV27641"; b.className = "boton-secundario"; c.appendChild(b);
        b.addEventListener("click", () => {
          const r2 = hbUltimo; if (!r2) return; const a = hbLeer(), min = Math.round(Number(r2.minutos)), comp = String(r2.companero || "").trim().slice(0, 60);
          if (a.some(x => x.tipo === r2.tipo && x.min === min && x.companero === comp)) { avisoV202("Ya está en Habituales"); return; }
          if (a.length >= 6) { avisoV202("Ya tienes 6 habituales. Quita alguno para añadir otro."); return; }
          a.push({ id: "h" + Date.now().toString(36), tipo: r2.tipo, min, companero: comp }); hbGuardar(a); hbPintar();
          b.textContent = "✓ Guardado en Habituales"; b.disabled = true;
        });
      }
      const min = Math.round(Number(r.minutos)), comp = String(r.companero || "").trim();
      const ya = hbLeer().some(x => x.tipo === r.tipo && x.min === min && x.companero === comp);
      b.disabled = ya; b.textContent = ya ? "✓ Ya está en Habituales" : "☆ Guardar como habitual";
    });
  }

  /* 34 · V27643 · Aviso diario con la app cerrada: un evento repetido con alarma para la app Calendario (.ics) */
  function acHora(v) { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(v || "").trim()); return m ? m[0] : "21:30"; }
  function acEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function acPlegar(l) { const o = []; while (l.length > 73) { o.push(l.slice(0, 73)); l = " " + l.slice(73); } o.push(l); return o.join("\r\n"); }
  function acICS(hora, ahora) {
    const d = ahora || new Date(), p = n => String(n).padStart(2, "0"), [hh, mm] = acHora(hora).split(":").map(Number);
    const dia = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()), ini = dia + "T" + p(hh) + p(mm) + "00";
    const sello = d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + "T" + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + "Z";
    const url = location.origin + location.pathname.replace(/[^/]*$/, "");
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mi Servicio//Aviso diario//ES", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:aviso-diario-mi-servicio-v27643@" + (location.hostname || "mi-servicio"), "DTSTAMP:" + sello, "DTSTART:" + ini, "DURATION:PT5M", "RRULE:FREQ=DAILY",
      "SUMMARY:" + acEsc("¿Registraste hoy tu servicio?"), "DESCRIPTION:" + acEsc("Abre Mi Servicio y anota lo de hoy. " + url), "URL:" + url, "TRANSP:TRANSPARENT",
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + acEsc("¿Registraste hoy tu servicio?"), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
    return L.map(acPlegar).join("\r\n") + "\r\n";
  }
  async function acEntregar(texto) {
    const blob = new Blob([texto], { type: "text/calendar;charset=utf-8" }), nombre = "aviso-mi-servicio.ics";
    try {
      const f = new File([blob], nombre, { type: "text/calendar" });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|iPod/.test(navigator.userAgent)) { await navigator.share({ files: [f], title: "Aviso diario" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = nombre; a.style.display = "none"; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 1500);
  }
  function acInstalar() {
    const i = $("acHoraV27643"), b = $("acBotonV27643"); if (!i || !b) return;
    try { i.value = acHora(localStorage.getItem("miServicio.avisoCalV27643") || i.value); } catch (e) {}
    i.addEventListener("change", () => { i.value = acHora(i.value); try { localStorage.setItem("miServicio.avisoCalV27643", i.value); } catch (e) {} });
    b.addEventListener("click", () => { i.value = acHora(i.value); try { localStorage.setItem("miServicio.avisoCalV27643", i.value); } catch (e) {} acEntregar(acICS(i.value)); avisoV202("Abre el archivo y pulsa «Añadir a Calendario»."); });
  }

  /* 35 · V27644 · Compañeros sugeridos (datalist) y «Tus días fuertes» (Estadísticas › Más) */
  function cnNombres(regs) {
    const mapa = new Map(), lista = (Array.isArray(regs) ? regs : []).filter(r => r && typeof r.companero === "string" && r.companero.trim())
      .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || String(b.creadoEn || "").localeCompare(String(a.creadoEn || "")));
    lista.forEach(r => {
      const txt = r.companero.trim().replace(/\s+/g, " "), k = txt.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("es");
      const e = mapa.get(k); if (e) e.n++; else mapa.set(k, { txt, n: 1, orden: mapa.size });
    });
    return [...mapa.values()].sort((a, b) => (b.n >= 2) - (a.n >= 2) || a.orden - b.orden).slice(0, 15).map(x => x.txt);
  }
  function cnPintar() {
    let dl = $("companerosV27644");
    if (!dl) {
      dl = document.createElement("datalist"); dl.id = "companerosV27644"; document.body.appendChild(dl);
      ["companeroRegistro", "editarCompanero"].forEach(id => { const i = $(id); if (i) i.setAttribute("list", "companerosV27644"); });
    }
    const n = cnNombres(typeof estado !== "undefined" ? estado.registros : []), firma = n.join("\u0001");
    if (dl.__f === firma) return; dl.__f = firma; dl.textContent = "";
    n.forEach(x => { const o = document.createElement("option"); o.value = x; dl.appendChild(o); });
  }
  const DF_DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  function dfDatos(regs, hoy) {
    const fin = new Date((hoy || new Date()).getFullYear(), (hoy || new Date()).getMonth(), (hoy || new Date()).getDate(), 12), ini = new Date(fin); ini.setDate(ini.getDate() - 83);
    const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"), a = iso(ini), b = iso(fin);
    const tot = Array(7).fill(0), ocurr = Array(7).fill(0), activos = new Set();
    for (let d = new Date(ini); d <= fin; d.setDate(d.getDate() + 1)) ocurr[(d.getDay() + 6) % 7]++;
    (Array.isArray(regs) ? regs : []).forEach(r => {
      const f = String(r && r.fecha || "").slice(0, 10), m = Number(r && (r.minutos ?? r.minutosTotales)); if (f < a || f > b || !(m > 0) || !rvFechaValida(f)) return;
      const [y, mo, d] = f.split("-").map(Number); tot[(new Date(y, mo - 1, d, 12).getDay() + 6) % 7] += m; activos.add(f);
    });
    const media = tot.map((t, i) => ocurr[i] ? t / ocurr[i] : 0), mx = Math.max(...media), mejor = mx > 0 ? media.indexOf(mx) : -1;
    return { media, mejor, activos: activos.size, mx };
  }
  function dfPintar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    const vista = $("vista-estadisticas"); if (!vista || !vista.classList.contains("activa")) return;
    let d = $("diasFuertesV27644");
    if (!d) {
      const ref = $("statsPeriodoV183"); if (!ref) return;
      d = document.createElement("details"); d.id = "diasFuertesV27644"; d.className = "stats-accordion-v183";
      d.innerHTML = '<summary><span class="stats-accordion-icono-v183">📅</span><span>Tus días fuertes</span><span class="stats-accordion-flecha-v183">›</span></summary><div class="stats-accordion-cuerpo-v183"><p class="df-resumen"></p><div class="df-barras"></div><p class="df-nota">Media por día de la semana en las últimas 12 semanas.</p></div>';
      ref.parentNode.insertBefore(d, ref.nextSibling); d.addEventListener("toggle", dfPintar);
    }
    const r = dfDatos(typeof estado !== "undefined" ? estado.registros : []), firma = JSON.stringify([r.media.map(x => Math.round(x)), r.mejor, r.activos]);
    if (d.__f === firma) return; d.__f = firma;
    d.querySelector(".df-resumen").textContent = r.activos < 3 ? "Registra unos días más y verás aquí tu patrón de la semana." : "Tu día más fuerte: " + DF_DIAS[r.mejor].toLowerCase() + " · media " + v8Hm(Math.round(r.media[r.mejor])) + ".";
    const cont = d.querySelector(".df-barras"); cont.textContent = "";
    r.media.forEach((m, i) => {
      const f = document.createElement("div"); f.className = "df-fila" + (i === r.mejor && r.activos >= 3 ? " df-mejor" : "");
      const l = document.createElement("span"); l.className = "df-dia"; l.textContent = DF_DIAS[i].slice(0, 3); l.title = DF_DIAS[i];
      const p = document.createElement("span"); p.className = "df-pista"; const i2 = document.createElement("i"); i2.style.width = (r.mx > 0 ? Math.max(m > 0 ? 4 : 0, Math.round(m / r.mx * 100)) : 0) + "%"; p.appendChild(i2);
      const v = document.createElement("span"); v.className = "df-valor"; v.textContent = m > 0 ? v8Hm(Math.round(m)) : "—";
      f.append(l, p, v); cont.appendChild(f);
    });
  }

  /* 36 · V27645 · Tamaño del texto (pequeño/normal/grande) y Modo concentración (Inicio mínimo). Solo preferencias de este dispositivo */
  const TX_OPC = { peq: 1, normal: 1, gra: 1 };
  function txLeer() { let v = "normal"; try { v = localStorage.getItem(TX_K) || "normal"; } catch (e) {} return TX_OPC[v] ? v : "normal"; }
  function coLeer() { return false; }
  function txAplicar() {
    const r = document.documentElement, v = txLeer();
    if (v === "normal") r.removeAttribute("data-texto-v27645"); else r.setAttribute("data-texto-v27645", v);
    r.toggleAttribute("data-concentracion-v27645", coLeer());
    if (typeof programarEncajeV260 === "function") programarEncajeV260(true);
  }
  function txInstalar() {
    txAplicar();
    const g = $("textoV27645"), c = $("concentracionV27645");
    const pintar = () => {
      if (g) g.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.txV27645 === txLeer())));
      if (c) c.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.coV27645 === "si") === coLeer())));
    };
    if (g) g.addEventListener("click", e => { const b = e.target.closest("button[data-tx-v27645]"); if (!b || !TX_OPC[b.dataset.txV27645]) return; try { localStorage.setItem(TX_K, b.dataset.txV27645); } catch (x) {} txAplicar(); pintar(); });
    if (c) c.addEventListener("click", e => { const b = e.target.closest("button[data-co-v27645]"); if (!b) return; try { localStorage.setItem(CO_K, b.dataset.coV27645 === "si" ? "1" : "0"); } catch (x) {} txAplicar(); pintar(); });
    pintar();
  }

  /* 37 · V27646 · Pulido de Inicio (chip de sincronización corto, tarjeta del tiempo con dato real) y atajos en «Comparar dos meses» */
  function plPill() {
    const t = $("estadoConexionTextoV190"); if (!t) return;
    const s = t.textContent || ""; if (/^Al día · /.test(s)) t.textContent = s.replace(/^Al día · /, ""); else if (/^Sincronizando[^·]*· Sincronizado/.test(s)) t.textContent = s.replace(/^(Sincronizando[^·]*?)\s*· .*$/, "$1");
  }
  function plTiempo() {
    const tt = document.querySelector("#climaDetalleV260 .clima-titulo-v260"); if (!tt) return;
    const T = $("tiempoTemperatura"), D = $("tiempoDescripcion"), I = $("tiempoIcono"), sum = tt.parentNode, ico = sum && sum.querySelector("span[aria-hidden]");
    const temp = T && /\d/.test(T.textContent) ? T.textContent.trim() : "", desc = D ? D.textContent.trim() : "", ok = !!temp && !!desc && !/Consultando|Preparando/.test(desc);
    const txt = ok ? temp + " · " + desc : "El tiempo para salir";
    if (tt.textContent !== txt) tt.textContent = txt;
    const e = ok && I && I.textContent.trim() ? I.textContent.trim() : "☀";
    if (ico && ico.textContent !== e) ico.textContent = e;
  }
  function plMes(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
  function cmAtajos() {
    const sel = document.querySelector("#compararMesesV202 .comparar-selectores-v202"); if (!sel || $("compararAtajosV27646")) return;
    const bar = document.createElement("div"); bar.id = "compararAtajosV27646"; bar.className = "comparar-atajos-v27646";
    bar.innerHTML = '<button type="button" data-cm="mes">Con el mes anterior</button><button type="button" data-cm="anio">Con el mismo mes del año pasado</button>';
    sel.parentNode.insertBefore(bar, sel);
    bar.addEventListener("click", e => {
      const b = e.target.closest("button[data-cm]"); if (!b) return;
      const A = $("compararMesAV202"), B = $("compararMesBV202"); if (!A || !B) return;
      const hoy = new Date(), act = new Date(hoy.getFullYear(), hoy.getMonth(), 1), ant = new Date(act);
      if (b.dataset.cm === "mes") ant.setMonth(ant.getMonth() - 1); else ant.setFullYear(ant.getFullYear() - 1);
      A.value = plMes(ant); B.value = plMes(act);
      A.dispatchEvent(new Event("change", { bubbles: true })); B.dispatchEvent(new Event("change", { bubbles: true }));
      bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    });
  }
  function plInstalar() {
    plPill(); plTiempo(); cmAtajos();
    const t = $("estadoConexionTextoV190"); if (t) new MutationObserver(plPill).observe(t, { childList: true, characterData: true, subtree: true });
    ["tiempoTemperatura", "tiempoDescripcion", "tiempoIcono"].forEach(id => { const e = $(id); if (e) new MutationObserver(plTiempo).observe(e, { childList: true, characterData: true, subtree: true }); });
    visualCada("cabecera-y-tiempo",()=>{plPill();plTiempo()},30000,{alActivar:true});
  }

  /* 38 · V27647 · Secciones de la app que se pueden mostrar u ocultar (solo apariencia, no entra en las copias) y salida visible del modo concentración */
  const SC_K = "miServicio.seccionesV27647";
  const SC_LISTA = [
    { g: "Inicio", id: "fecha", t: "Barra de fecha", s: "#vista-inicio .inicio-resumen-grid, #vista-inicio .inicio-calendario-panel-wrap" },
    { g: "Inicio", id: "globos", t: "Globos de actividad", s: "#seccionGraficoInicio" },
    { g: "Inicio", id: "evento", t: "Próximo evento", s: ".evento-chip-v276" },
    { g: "Inicio", id: "objetivo", t: "Objetivo del mes", s: "#seccionObjetivoInicioV260" },
    { g: "Inicio", id: "personaje", t: "Personaje del objetivo", s: "#progresoPersonaje" },
    { g: "Inicio", id: "curiosidad", t: "Curiosidad del día", s: "#curiosidadV27655" },
    { g: "Inicio", id: "cierre", t: "Cierre previsto del mes", s: "#proyeccionV27633" },
    { g: "Inicio", id: "copia", t: "Recordatorio de copia", s: "#recordatorioCopiaInicio" },
    { g: "Inicio", id: "conexion", t: "Estado de conexión", s: "#estadoConexionV190" },
    { g: "Registrar", id: "hoy", t: "Resumen «Hoy llevas»", s: "#hoyLlevasV27629" },
    { g: "Registrar", id: "cronometro", t: "Cronómetro", s: "#cronometroV264" },
    { g: "Registrar", id: "frase", t: "Escríbelo o díctalo", s: "#frasesV27655" },
    { g: "Registrar", id: "habituales", t: "Registros habituales", s: "#habitualesV27641, #igualAyerV27664" },
    { g: "Historial", id: "calhist", t: "Calendario de actividad", s: "#calHistorialV27628" },
    { g: "Datos", id: "anillos", t: "Anillos del resumen", s: "#seccionAnillosV269" },
    { g: "Datos", id: "semanavis", t: "Esta semana", s: "#semanaVisualV193" },
    { g: "Datos", id: "resmensual", t: "Resumen mensual", s: "#historialResumenV153" },
    { g: "Datos", id: "anio", t: "Tu año en cifras", s: "#anioServicioV276" },
    { g: "Datos", id: "vitrina", t: "Vitrina de insignias", s: "#vitrinaV27631" },
    { g: "Datos", id: "logros", t: "Logros", s: "#logrosV267" },
    { g: "Datos", id: "masdetalle", t: "Más detalle", s: "#statsPeriodoV183" },
    { g: "Datos", id: "diasfuertes", t: "Tus días fuertes", s: "#diasFuertesV27644" },
    { g: "Datos", id: "comparar", t: "Comparar dos meses", s: "#compararMesesV202" },
    { g: "Datos", id: "evolucion", t: "Evolución", s: "#statsEvolucionV183" },
    { g: "Meta", id: "metaanual", t: "Meta anual", s: "#metaDetalleV260" },
  ];
  function scLeer() {
    let o = []; try { o = JSON.parse(localStorage.getItem(SC_K) || "[]"); } catch (e) { o = []; }
    return Array.isArray(o) ? o.filter(x => SC_LISTA.some(i => i.id === x)) : [];
  }
  function scGuardar(l) { try { localStorage.setItem(SC_K, JSON.stringify(l)); } catch (e) {} }
  /* V27679 · «Simplificar»: una sola vez se ocultan estas secciones (se pueden volver a mostrar en Personalizar) */
  function scSimplificar() {
    try {
      if (localStorage.getItem("miServicio.simplificarV27679")) return;
      const nuevos = [];
      const l = scLeer(); nuevos.forEach(i => { if (!l.includes(i)) l.push(i); }); scGuardar(l);
      let ini = {}; try { ini = JSON.parse(localStorage.getItem(INI_K) || "{}") || {}; } catch (e) { ini = {}; }
      ini.rapido = false; localStorage.setItem(INI_K, JSON.stringify(ini));
      localStorage.setItem("miServicio.simplificarV27679", "1"); iniAplicar();
    } catch (e) {}
  }
  function scAplicar() {
    // Las preferencias antiguas permanecen almacenadas; ya no ocultan la interfaz esencial.
    const st = $("seccionesEstiloV27647"); if(st)st.textContent="";
    if (typeof programarEncajeV260 === "function") programarEncajeV260(true);
  }
  function scSalirConcentracion() {
    if (!coLeer()) return;
    const b = document.querySelector('#concentracionV27645 [data-co-v27645="no"]');
    if (b) b.click(); else { try { localStorage.setItem(CO_K, "0"); } catch (e) {} txAplicar(); }
  }
  function scInstalar() {
    scAplicar();
    const cont = $("seccionesV27647");
    if (cont && !cont.children.length) {
      let g = "";
      SC_LISTA.forEach(i => {
        if (i.g !== g) { g = i.g; const h = document.createElement("p"); h.className = "sec-grupo-v27647"; h.textContent = g; cont.appendChild(h); }
        const l = document.createElement("label"); l.className = "fondo-clima-opcion-v260"; l.dataset.secE17=i.id;
        const c = document.createElement("input"); c.type = "checkbox"; c.dataset.secV27647 = i.id;
        const s = document.createElement("span"); s.textContent = i.t; l.append(c, s); cont.appendChild(l);
      });
      const pintar = () => { const o = scLeer(); cont.querySelectorAll("input[data-sec-v27647]").forEach(c => { c.checked = !o.includes(c.dataset.secV27647); }); };
      pintar();
      cont.addEventListener("change", e => {
        const c = e.target.closest("input[data-sec-v27647]"); if (!c) return;
        const o = scLeer().filter(x => x !== c.dataset.secV27647); if (!c.checked) o.push(c.dataset.secV27647);
        scGuardar(o); scAplicar(); if (c.checked) scSalirConcentracion();
      });
      window.addEventListener("miServicio:modoClaraE07",()=>{const f=cont.closest("fieldset");if(f)ajPintarValor(f);});
      const todo = $("seccionesTodoV27647");
      if (todo) todo.addEventListener("click", () => { scRestablecer(false); });
    }
    const vi = $("vista-inicio");
    if (vi && !$("concentracionAvisoV27647")) {
      const b = document.createElement("button"); b.type = "button"; b.id = "concentracionAvisoV27647"; b.className = "concentracion-aviso-v27647";
      b.textContent = "Modo concentración activo · Mostrar todo";
      b.addEventListener("click", () => { scSalirConcentracion(); });
      const dlg = vi.querySelector("dialog"); if (dlg) vi.insertBefore(b, dlg); else vi.appendChild(b);
    }
  }

  /* 39 · V27648 · Ajustes › Personalizar compacto: cada bloque es una fila plegable con su valor actual; solo uno abierto a la vez */
  function ajValor(f) {
    const seg = f.querySelectorAll('.segmento-v264 button[aria-pressed="true"]');
    if (seg.length === 1) return seg[0].textContent.trim();
    const cb = [...f.querySelectorAll('input[type="checkbox"][data-ini-v27636],input[type="checkbox"][data-sec-v27647]')].filter(c=>!document.documentElement.hasAttribute("data-evo-clara")||!["frase","habituales","hoy","curiosidad","logros","diasfuertes","comparar","masdetalle","anio","vitrina","anillos","semanavis"].includes(c.dataset.secV27647));
    if (cb.length) return cb.filter(c => c.checked).length + " de " + cb.length;
    const a = f.querySelector('[aria-pressed="true"],[aria-checked="true"],input[type="radio"]:checked,.activo,.activa,.seleccionado');
    if (a) { const x = (a.getAttribute("aria-label") || a.textContent || a.value || "").replace(/\s+/g, " ").replace(/^Elegir /, "").trim(); if (x && x.length <= 26) return x; }
    return "";
  }
  function ajPintarValor(f) {
    const lg = f.querySelector(":scope > legend"); if (!lg) return;
    let v = lg.querySelector(".aj-valor-v27648"); if (!v) { v = document.createElement("span"); v.className = "aj-valor-v27648"; lg.appendChild(v); }
    const t = ajValor(f); if (v.textContent !== t) v.textContent = t;
  }
  function ajAlternar(f, abrir) {
    const lg = f.querySelector(":scope > legend"); if (!lg) return;
    if (abrir) [...(f.parentElement ? f.parentElement.children : [])].forEach(h => { if (h !== f && h.classList && h.classList.contains("aj-abierto-v27648")) { h.classList.remove("aj-abierto-v27648"); const l = h.querySelector(":scope > legend"); if (l) l.setAttribute("aria-expanded", "false"); } });
    f.classList.toggle("aj-abierto-v27648", abrir); lg.setAttribute("aria-expanded", String(abrir));
    if (abrir) ajPintarValor(f);
  }
  function ajInstalar() {
    return; // Tres controles directos, sin plegados adicionales.
    const raiz = $("aparienciaV201"); if (!raiz) return;
    const todos = [...raiz.querySelectorAll("fieldset.selector-grafico-v260")];
    todos.forEach(f => {
      const lg = f.querySelector(":scope > legend"); if (!lg || f.classList.contains("aj-sub-v27648")) return;
      f.classList.add("aj-sub-v27648"); lg.setAttribute("role", "button"); lg.setAttribute("tabindex", "0"); lg.setAttribute("aria-expanded", "false");
      const alt = () => ajAlternar(f, !f.classList.contains("aj-abierto-v27648"));
      lg.addEventListener("click", alt);
      lg.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alt(); } });
      const refrescar = () => setTimeout(() => ajPintarValor(f), 60);
      f.addEventListener("click", refrescar); f.addEventListener("change", refrescar);
      ajPintarValor(f);
    });
    raiz.addEventListener("toggle", () => todos.forEach(ajPintarValor));
  }

  /* 40 · V27649 · Ajustes: orden por grupos, sin repeticiones, buscador, «Acerca de» y «Restablecer apariencia» */
  const AJX_G = [["cuenta", "Mi perfil"], ["aspecto", "Apariencia"], ["ayuda", "Sincronización"], ["datos", "Seguridad"]];
  function ajxNorm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function ajxPerfilDet() { const v = $("vista-ajustes"); return v ? v.querySelector("details.ajustes-acordeon-v179:not([id])") : null; }
  function ajxCrear() {
    const v = $("vista-ajustes"); if (!v) return;
    if (!$("buscarAjustesV27649")) {
      const d = document.createElement("div"); d.className = "aj-buscar-v27649";
      d.innerHTML = '<input type="search" id="buscarAjustesV27649" class="campo" placeholder="Buscar en Ajustes…" aria-label="Buscar en Ajustes" autocomplete="off" autocapitalize="off" spellcheck="false">';
      v.appendChild(d); d.querySelector("input").addEventListener("input", ajxFiltrar);
      const s = document.createElement("p"); s.id = "ajSinResultadosV27649"; s.className = "aj-sin-resultados-v27649"; s.hidden = true; s.textContent = "Nada coincide con esa búsqueda."; v.appendChild(s);
    }
    AJX_G.forEach(g => { if (!$("ajGrupo" + g[0] + "V27649")) { const p = document.createElement("p"); p.id = "ajGrupo" + g[0] + "V27649"; p.className = "aj-grupo-v27649"; p.textContent = g[1]; v.appendChild(p); } });
    if (!$("acercaV27649")) {
      const d = document.createElement("details"); d.id = "acercaV27649"; d.className = "ajustes-acordeon-v179 acerca-v27649";
      d.innerHTML = '<summary><span class="ajustes-acordeon-icono" aria-hidden="true">i</span><span class="ajustes-acordeon-titulo">Acerca de</span><small class="aj-resumen-v27629"></small><span class="ajustes-acordeon-flecha" aria-hidden="true">›</span></summary><div class="acerca-cuerpo-v27649"><p>Versión instalada: <b id="acercaVersionV27649"></b></p><button type="button" id="acercaBuscarV27649" class="boton-secundario">Buscar actualización</button><button type="button" id="acercaRecargarV27649" class="boton-guardar" hidden>Actualizar ahora</button><p id="acercaEstadoV27649" role="status" aria-live="polite"></p><small>El diagnóstico detallado está en «Sincronización y copias».</small></div>';
      v.appendChild(d);
      const ver = buildInstalada(); $("acercaVersionV27649").textContent = ver; d.querySelector(".aj-resumen-v27629").textContent = ver;
      $("acercaBuscarV27649").addEventListener("click", acBuscarAct);
      $("acercaRecargarV27649").addEventListener("click", () => { try { location.reload(); } catch (e) {} });
    }
    const cuerpo = document.querySelector("#aparienciaV201 .apariencia-cuerpo-v201");
    if (cuerpo && !$("restablecerAparienciaV27649")) {
      const d = document.createElement("div"); d.className = "aj-restablecer-v27649";
      d.innerHTML = '<button type="button" id="restablecerAparienciaV27649" class="boton-secundario">Restablecer apariencia</button><p class="ayuda-fondo-clima-v260">Devuelve el tamaño del texto, las secciones, las tarjetas de Inicio y el modo concentración a su valor original. No toca tus datos ni el tema de color.</p>';
      cuerpo.appendChild(d);
      $("restablecerAparienciaV27649").addEventListener("click", () => { if (window.confirm("¿Restablecer la apariencia? No borra ningún dato.")) scRestablecer(true); });
    }
    const od = $("oneDriveSeccionV260");
    if (od && !od.classList.contains("aj-compacto-v27649")) {
      od.classList.add("aj-compacto-v27649");
      const cab = od.querySelector(".onedrive-cabecera");
      if (cab) { cab.setAttribute("role", "button"); cab.setAttribute("tabindex", "0"); cab.setAttribute("aria-expanded", "false");
        const alt = () => { const ab = od.classList.toggle("aj-abierto-v27649"); cab.setAttribute("aria-expanded", String(ab)); };
        cab.addEventListener("click", alt); cab.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alt(); } }); }
    }
    const sd = $("seguridadDatosV260");
    if (sd && !sd.classList.contains("aj-compacto-v27649")) {
      sd.classList.add("aj-compacto-v27649", "aj-datos-v27679");
      const h = sd.querySelector("h2,h3");
      if (h) { h.setAttribute("role", "button"); h.setAttribute("tabindex", "0"); h.setAttribute("aria-expanded", "false");
        const alt = () => { const ab = sd.classList.toggle("aj-abierto-v27649"); h.setAttribute("aria-expanded", String(ab)); };
        h.addEventListener("click", alt); h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alt(); } }); }
    }
    const cab = $("perfilCabV27629");
    if (cab && !cab.dataset.ajx) {
      cab.dataset.ajx = "1";
      cab.addEventListener("click", e => { const d = ajxPerfilDet(); if (d && d.open) { e.stopImmediatePropagation(); d.open = false; cab.setAttribute("aria-expanded", "false"); } else cab.setAttribute("aria-expanded", "true"); }, true);
      cab.setAttribute("aria-expanded", "false");
    }
  }
  function ajxBloques() {
    const g = id => $(id), l = a => a.filter(Boolean);
    return [l([g("perfilCabV27629"), ajxPerfilDet()]), l([g("capsulaAjV27667")]), l([g("aparienciaV201")]), l([g("copiaFilaV27633"), g("seguridadDatosV260")]), l([g("etiquetasAjV27654")]), l([g("transferenciaAjV27655")]), l([g("atajosAjV27657")]), l([g("visitaAjV27659")]), l([g("sincronizacionDetalleV260")]), l([g("oneDriveSeccionV260")]), l([g("ayudaBreveV260")]), l([g("acercaV27649")])].filter(b => b.length);
  }
  function ajxOrdenar() {
    const v = $("vista-ajustes"); if (!v) return; ajxCrear();
    const G = id => $("ajGrupo" + id + "V27649");
    const grupos=[
      ["cuenta",G("cuenta"),$("perfilCabV27629"),ajxPerfilDet(),$("etiquetasAjV27654"),$("capsulaAjV27667"),$("ayudaBreveV260")],
      ["aspecto",G("aspecto"),$("aparienciaV201")],
      ["ayuda",G("ayuda"),$("oneDriveSeccionV260"),$("calendarioDetalleE18"),$("transferenciaAjV27655")],
      ["datos",G("datos"),$("seguridadDatosV260"),$("sincronizacionDetalleV260"),$("bloqueoCardV27710"),$("acercaV27649"),$("copiaFilaV27633"),$("visitaAjV27659"),$("atajosAjV27657")]
    ];
    grupos.forEach(([g,...es])=>es.filter(Boolean).forEach(e=>{if(e.dataset.e08Grupo!==g)e.dataset.e08Grupo=g}));
    const tabs=$("e08Ajustes");
    if(tabs&&!tabs.dataset.instalado){
      tabs.dataset.instalado="1";v.dataset.e08Ajuste="cuenta";
      tabs.addEventListener("click",e=>{const b=e.target.closest("[data-e08-aj]");if(!b)return;v.dataset.e08Ajuste=b.dataset.e08Aj;if(b.dataset.e08Aj==="aspecto"&&$("aparienciaV201"))$("aparienciaV201").open=true;tabs.querySelectorAll("button").forEach(k=>k.setAttribute("aria-pressed",String(k===b)));});
    }
    const esp = [$("volverAjustesV260"),$("buscarAjustesV27649")?.parentNode,tabs,...grupos.flatMap(g=>g.slice(1)),$("ajSinResultadosV27649")].filter(e => e && e.parentNode === v);
    const actual = [...v.children].filter(e => esp.includes(e));
    if (esp.every((e, i) => actual[i] === e)) return;
    esp.forEach(e => v.appendChild(e));
  }
  let ajxAbiertos = new Set();
  function ajxFiltrar() {
    const q = ajxNorm(($("buscarAjustesV27649") || {}).value), v = $("vista-ajustes"); if (!v) return;
    const FIL = "aj-filtrado-v27649", activo = q.length > 0;
    v.classList.toggle("aj-buscando-v27649", activo);
    let algo = false;
    ajxBloques().forEach(b => {
      const coincide = !activo || b.some(e => ajxNorm(e.textContent).includes(q));
      b.forEach(e => e.classList.toggle(FIL, !coincide));
      if (coincide) algo = true;
      b.forEach(e => { if (e.tagName === "DETAILS" && e.id !== "aparienciaV201") { if (activo && coincide) { if (!e.open) { e.open = true; ajxAbiertos.add(e); } } else if (ajxAbiertos.has(e)) { e.open = false; ajxAbiertos.delete(e); } } });
    });
    const ap = $("aparienciaV201");
    if (ap) {
      const fs = [...ap.querySelectorAll("fieldset.aj-sub-v27648")];
      fs.forEach(f => { const c = !activo || ajxNorm(f.textContent).includes(q); f.classList.toggle(FIL, !c); f.classList.toggle("aj-abierto-v27648", activo && c); const lg = f.querySelector(":scope > legend"); if (lg) lg.setAttribute("aria-expanded", String(activo && c)); });
      ap.querySelectorAll("details").forEach(d => { const hay = [...d.querySelectorAll("fieldset.aj-sub-v27648")].some(f => !f.classList.contains(FIL)); if (activo) { d.classList.toggle(FIL, !hay); if (hay && !d.open) { d.open = true; ajxAbiertos.add(d); } } else { d.classList.remove(FIL); if (ajxAbiertos.has(d)) { d.open = false; ajxAbiertos.delete(d); } } });
      if (activo) { const hay = fs.some(f => !f.classList.contains(FIL)); if (hay && !ap.open) { ap.open = true; ajxAbiertos.add(ap); } }
      else if (ajxAbiertos.has(ap)) { ap.open = false; ajxAbiertos.delete(ap); }
    }
    const pd = ajxPerfilDet(); if (pd && !activo && ajxAbiertos.has(pd)) { pd.open = false; ajxAbiertos.delete(pd); }
    const sr = $("ajSinResultadosV27649"); if (sr) sr.hidden = !(activo && !algo);
  }
  async function acBuscarAct() {
    const est = $("acercaEstadoV27649"), rec = $("acercaRecargarV27649"), inst = buildInstalada(); if (!est) return "sin-panel";
    if (rec) rec.hidden = true;
    est.textContent = "Comprobando…";
    if (!navigator.onLine) { est.textContent = "Sin conexión: no se puede comprobar ahora."; return "offline"; }
    let pub = null;
    try { const r = await fetch("./sw.js?v=" + Date.now(), { cache: "no-store" }); if (r.ok) { const t = await r.text(); pub = (t.match(/const BUILD\s*=\s*"([^"]+)"/) || [])[1] || null; } } catch (e) {}
    if (!pub) { est.textContent = "No se pudo comprobar. Inténtalo de nuevo con conexión."; return "error"; }
    if (pub === inst) { est.textContent = "Tienes la última versión (" + inst + ")."; return "igual"; }
    est.textContent = "Hay una versión nueva (" + pub + "). Descargándola…";
    try { const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null; if (reg && reg.update) await reg.update(); } catch (e) {}
    est.textContent = "Hay una versión nueva (" + pub + "). Pulsa «Actualizar ahora»; si sigue la anterior, cierra la app y ábrela de nuevo.";
    if (rec) rec.hidden = false;
    return "nueva";
  }
  function scRestablecer(tambienTexto) {
    scGuardar([]); try { localStorage.setItem(INI_K, JSON.stringify({ semana: true, tiempo: true, frase: true })); } catch (e) {}
    if (tambienTexto) { try { localStorage.setItem(TX_K, "normal"); } catch (e) {} }
    scAplicar(); iniAplicar(); txAplicar();
    const g = $("inicioV27636"); if (g) g.querySelectorAll("input[data-ini-v27636]").forEach(i => { i.checked = true; });
    const c = $("seccionesV27647"); if (c) c.querySelectorAll("input[data-sec-v27647]").forEach(i => { i.checked = true; });
    if (tambienTexto) { const b = document.querySelector('#textoV27645 [data-tx-v27645="normal"]'); if (b) b.click(); }
    scSalirConcentracion();
    document.querySelectorAll("#aparienciaV201 fieldset.aj-sub-v27648").forEach(ajPintarValor);
  }
  function ajxInstalar() {
    ajxOrdenar();
    const v = $("vista-ajustes"); if (v) new MutationObserver(() => { ajxOrdenar(); }).observe(v, { childList: true });
    let n = 0; const t = setInterval(() => { ajxOrdenar(); if (++n > 12) clearInterval(t); }, 500);
  }

  /* 41 · V27650 · Historial: un solo botón «⋯» por registro (los botones reales siguen en el DOM y se activan desde el menú) */
  function mrMenu() { return document.getElementById("menuRegV27650"); }
  function mrCerrar() {
    const m = mrMenu();
    if (!m) return;
    const b = m._origen;
    m.remove();
    if (b) { b.setAttribute("aria-expanded", "false"); }
  }
  function mrAbrir(btn) {
    mrCerrar();
    const acc = btn.parentElement;
    const orig = {
      rep: acc.querySelector(".boton-repetir-v260"),
      edi: acc.querySelector(".boton-editar-registro"),
      bor: acc.querySelector(".boton-borrar")
    };
    const m = document.createElement("div");
    m.id = "menuRegV27650";
    m.setAttribute("role", "menu");
    m._origen = btn;
    const items = [["rep", "Repetir hoy", "↻"], ["edi", "Editar", "✎"], ["bor", "Eliminar", "🗑"]];
    items.forEach(([k, t, ic]) => {
      if (!orig[k]) return;
      const i = document.createElement("button");
      i.type = "button";
      i.setAttribute("role", "menuitem");
      i.dataset.mr = k;
      i.innerHTML = '<span aria-hidden="true">' + ic + "</span>" + t;
      i.addEventListener("click", (e) => {
        e.stopPropagation();
        mrCerrar();
        orig[k].click();
      });
      m.appendChild(i);
    });
    document.body.appendChild(m);
    btn.setAttribute("aria-expanded", "true");
    const r = btn.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    let top = r.bottom + 6;
    if (top + h > vh - 12) top = Math.max(12, r.top - h - 6);
    m.style.top = Math.round(top) + "px";
    m.style.left = Math.round(Math.min(Math.max(12, r.right - w), vw - w - 12)) + "px";
    const p = m.querySelector("button");
    if (p) p.focus({ preventScroll: true });
  }
  let mrPend = false;
  function mrInyectar() {
    mrPend = false;
    etNotas();
    document.querySelectorAll("#vista-historial .registro-acciones").forEach((a) => {
      if (a.querySelector(".mas-v27650")) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mas-v27650";
      b.setAttribute("aria-haspopup", "menu");
      b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-label", "Más acciones");
      b.textContent = "⋯";
      a.appendChild(b);
    });
  }
  function mrInstalar() {
    const v = document.getElementById("vista-historial");
    if (!v || v.dataset.mrV27650) return;
    v.dataset.mrV27650 = "1";
    const pedir = () => { if (!mrPend) { mrPend = true; requestAnimationFrame(mrInyectar); } };
    new MutationObserver(pedir).observe(v, { childList: true, subtree: true });
    mrInyectar();
    document.addEventListener("click", (e) => {
      const b = e.target.closest?.(".mas-v27650");
      if (b) { e.preventDefault(); e.stopPropagation(); if (mrMenu() && mrMenu()._origen === b) mrCerrar(); else mrAbrir(b); return; }
      if (mrMenu() && !e.target.closest("#menuRegV27650")) mrCerrar();
    }, true);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && mrMenu()) { const o = mrMenu()._origen; mrCerrar(); o?.focus(); } });
    window.addEventListener("scroll", mrCerrar, true);
    window.addEventListener("resize", mrCerrar);
  }

  /* 42 · V27651 · Respaldo en IndexedDB, día de descanso de la racha y etiquetas en notas */
  const RB_N = "miServicioRespaldoV27651", RB_S = "copia", RB_IGN = "miServicio.idbIgnoradoV27651";
  const RB_CLAVES = { registros: "miServicio.registros", preferencias: "miServicio.preferencias", agenda: "miServicio.agendaSalidas" };
  function rbAbrir() {
    return new Promise((res, rej) => {
      try {
        if (!window.indexedDB) return rej(new Error("sin indexedDB"));
        const r = indexedDB.open(RB_N, 2);
        r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains(RB_S)) d.createObjectStore(RB_S); if (!d.objectStoreNames.contains("dias")) d.createObjectStore("dias"); };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  }
  function rbLeer() {
    return rbAbrir().then((db) => new Promise((res, rej) => {
      const q = db.transaction(RB_S, "readonly").objectStore(RB_S).get("ultima");
      q.onsuccess = () => { db.close(); res(q.result || null); };
      q.onerror = () => { db.close(); rej(q.error); };
    }));
  }
  function rbEscribir(v) {
    return rbAbrir().then((db) => new Promise((res, rej) => {
      const tx = db.transaction(RB_S, "readwrite");
      tx.objectStore(RB_S).put(v, "ultima");
      tx.oncomplete = () => { db.close(); res(true); };
      tx.onerror = () => { db.close(); rej(tx.error); };
    }));
  }
  function rbNumRegs(raw) { try { const a = JSON.parse(raw); return Array.isArray(a) ? a.length : 0; } catch (e) { return -1; } }
  let rbSig = "",rbEnCurso=Promise.resolve(false);
  function rbCopiar() {
    rbEnCurso=rbEnCurso.catch(()=>false).then(rbCopiarAhora);return rbEnCurso;
  }
  function rbCopiarAhora() {
    let raw;
    try { raw = { registros: localStorage.getItem(RB_CLAVES.registros), preferencias: localStorage.getItem(RB_CLAVES.preferencias), agenda: localStorage.getItem(RB_CLAVES.agenda) }; } catch (e) { return Promise.resolve(false); }
    if(!window.MiServicioE15Seguridad.preparar(raw))return Promise.resolve(false);
    const n = rbNumRegs(raw.registros);
    if (n < 1) return Promise.resolve(false); /* una copia vacía o ilegible nunca sustituye a la buena */
    const sig = (raw.registros || "") + "|" + (raw.preferencias || "") + "|" + (raw.agenda || "");
    if (sig === rbSig) return Promise.resolve(false);
    return rbEscribir({ t: new Date().toISOString(), n: n, d: raw }).then(() => { rbSig = sig; rbEstado(); try { hd104Anotar(n, raw); } catch (e) {} return true; }).catch(() => false);
  }
  function rbFecha(t) { try { return new Date(t).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function rbEstado() {
    const lista = $("listaCopiasInternasV266"); if (!lista || !lista.parentNode) return;
    let p = $("idbEstadoV27651");
    if (!p) { p = document.createElement("p"); p.id = "idbEstadoV27651"; p.className = "nota-v266"; lista.parentNode.insertBefore(p, lista.nextSibling); }
    rbLeer().then((c) => { p.textContent = c ? "Respaldo extra en el navegador: " + c.n + " registros · " + rbFecha(c.t) : "Respaldo extra en el navegador: aún sin crear."; }).catch(() => { p.textContent = "Respaldo extra en el navegador: no disponible en este modo."; });
  }
  function rbRestaurar(c) {
    const seguridad=window.MiServicioE15Seguridad;
    if(!seguridad.preparar(c?.d)){window.alert("La copia no es válida. No se ha cambiado ningún dato.");return;}
    // Crear una copia previa visible en las copias internas existentes.
    if(!window.MiServicioE15GuardarPrevia()){window.alert("No se pudo crear una copia previa. Restauración cancelada.");return;}
    const r=seguridad.restaurar(localStorage,c.d);
    if(!r.ok){window.alert(seguridad.mensaje(r));return;}
    location.reload();
  }
  function rbAviso() {
    let ls = null, mal = false;
    try { ls = localStorage.getItem(RB_CLAVES.registros); } catch (e) { mal = true; }
    const n = mal ? -1 : (ls === null ? 0 : rbNumRegs(ls));
    if (n > 0) return;
    rbLeer().then((c) => {
      if (!c || c.n < 1 || $("avisoIntegridadV266") || $("avisoIdbV27651")) return;
      let ign = ""; try { ign = localStorage.getItem(RB_IGN) || ""; } catch (e) {}
      if (ign === c.t) return;
      const caja = document.createElement("div");
      caja.id = "avisoIdbV27651"; caja.setAttribute("role", "alert");
      caja.innerHTML = '<strong>⚠️ No hay registros en este dispositivo, pero hay un respaldo del navegador.</strong><p>Respaldo del ' + rbFecha(c.t) + ' con ' + c.n + ' registros.</p><div class="acciones-v266"><button type="button" data-a="restaurar">Restaurar ese respaldo</button><button type="button" data-a="ignorar">Ignorar</button></div>';
      caja.addEventListener("click", (e) => {
        const a = e.target.closest("[data-a]"); if (!a) return;
        if (a.dataset.a === "restaurar") { if (window.confirm("Se restaurarán " + c.n + " registros del respaldo del " + rbFecha(c.t) + ". ¿Continuar?")) rbRestaurar(c); }
        else { try { localStorage.setItem(RB_IGN, c.t); } catch (er) {} caja.remove(); }
      });
      document.body.appendChild(caja);
    }).catch(() => {});
  }
  function rbInstalar() {
    setTimeout(rbAviso, 2500);
    setTimeout(() => { rbCopiar(); rbEstado(); }, 4000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") rbCopiar(); });
    window.addEventListener("pagehide", () => { rbCopiar(); });
    setInterval(rbCopiar, 60000);
    let copiaE15=0;window.addEventListener("miServicio:datosGuardadosE15",()=>{clearTimeout(copiaE15);copiaE15=setTimeout(rbCopiar,550)});
    const v = $("vista-ajustes"); if (v) new MutationObserver(() => { if (!$("idbEstadoV27651")) rbEstado(); }).observe(v, { childList: true, subtree: true });
  }

  /* Día de descanso de la racha (clave de interfaz; no entra en las copias JSON) */
  const RD_K = "miServicio.descansoV27651";
  function rdLeer() { return []; }
  function rdPintar() {
    const g = $("descansoV27651"); if (!g) return;
    const s = rdLeer();
    g.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(s.includes(Number(b.dataset.rd)))));
    const n = $("descansoNotaV27651"); if (n) n.textContent = s.length >= 2 ? "Máximo 2 días de descanso a la semana." : "Un día marcado no rompe la racha si no registras actividad. Solo en este dispositivo.";
  }
  function rdInstalar() {
    return; // Preferencia histórica conservada, sin opción activa.
    const g = $("descansoV27651"); if (!g) return;
    g.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-rd]"); if (!b) return;
      const d = Number(b.dataset.rd); let s = rdLeer();
      if (s.includes(d)) s = s.filter((x) => x !== d); else if (s.length < 2) s.push(d); else { rdPintar(); return; }
      try { if (s.length) localStorage.setItem(RD_K, JSON.stringify(s)); else localStorage.removeItem(RD_K); } catch (er) {}
      rdPintar();
    });
    rdPintar();
  }

  /* Etiquetas #así en las notas: chips en Historial, filtro rápido y sugerencias en Registrar */
  const ET_RE = /#([\p{L}\p{N}_-]{2,24})/gu;
  function etNorm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function etTop(max) {
    let regs = []; try { regs = JSON.parse(localStorage.getItem("miServicio.registros") || "[]"); } catch (e) {}
    const m = new Map();
    (Array.isArray(regs) ? regs : []).forEach((r) => { String((r && r.notas) || "").replace(ET_RE, (_, t) => { const k = etNorm(t); const o = m.get(k) || { t: t, n: 0 }; o.n++; m.set(k, o); return _; }); });
    return Array.from(m.values()).sort((a, b) => b.n - a.n || a.t.localeCompare(b.t)).slice(0, max);
  }
  function etBuscar(tag) {
    const i = $("buscarHistorialV260"); if (!i) return;
    i.value = "#" + tag; i.dispatchEvent(new Event("input", { bubbles: true }));
    const v = $("vista-historial"); if (v) v.scrollIntoView({ block: "start" });
  }
  function etNotas() {
    document.querySelectorAll("#vista-historial .registro-notas:not([data-et-v27651])").forEach((p) => {
      p.dataset.etV27651 = "1";
      const txt = p.textContent; if (!/#[\p{L}\p{N}_-]{2,24}/u.test(txt)) return;
      const f = document.createDocumentFragment(); let ult = 0;
      txt.replace(ET_RE, (m, t, off) => {
        if (off > ult) f.appendChild(document.createTextNode(txt.slice(ult, off)));
        const b = document.createElement("button"); b.type = "button"; b.className = "etq-v27651"; b.dataset.etq = t; b.textContent = "#" + t; b.setAttribute("aria-label", "Filtrar por " + t);
        f.appendChild(b); ult = off + m.length; return m;
      });
      if (ult < txt.length) f.appendChild(document.createTextNode(txt.slice(ult)));
      p.textContent = ""; p.appendChild(f);
    });
    const caja = $("etiquetasHistV27651"), ref = document.querySelector("#vista-historial .buscar-historial-v260");
    const top = etTop(8);
    if (!top.length) { if (caja) caja.remove(); }
    else if (ref) {
      const firma = top.map((x) => x.t + x.n).join("|");
      let c = caja;
      if (!c) { c = document.createElement("div"); c.id = "etiquetasHistV27651"; c.className = "etq-fila-v27651"; c.setAttribute("role", "group"); c.setAttribute("aria-label", "Etiquetas de tus notas"); ref.parentNode.insertBefore(c, ref.nextSibling); }
      if (c.dataset.f !== firma) { c.dataset.f = firma; c.textContent = ""; top.forEach((x) => { const b = document.createElement("button"); b.type = "button"; b.className = "etq-v27651"; b.dataset.etq = x.t; b.textContent = "#" + x.t; c.appendChild(b); }); }
    }
  }
  function etSugerencias() {
    const ta = $("notasRegistro"); if (!ta) return;
    let c = $("etiquetasRegV27651");
    const top = etTop(6);
    if (!top.length) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement("div"); c.id = "etiquetasRegV27651"; c.className = "etq-fila-v27651"; c.setAttribute("role", "group"); c.setAttribute("aria-label", "Añadir etiqueta a la nota"); ta.parentNode.insertBefore(c, ta.nextSibling); }
    c.textContent = "";
    top.forEach((x) => { const b = document.createElement("button"); b.type = "button"; b.className = "etq-v27651"; b.dataset.add = x.t; b.textContent = "#" + x.t; c.appendChild(b); });
  }
  function etInstalar() {
    document.addEventListener("click", (e) => {
      const b = e.target.closest?.(".etq-v27651"); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      if (b.dataset.add) {
        const ta = $("notasRegistro"); if (!ta) return;
        const tag = "#" + b.dataset.add;
        if (!new RegExp("(^|\\s)" + tag.replace(/[-]/g, "\\-") + "(\\s|$)", "i").test(ta.value)) { ta.value = (ta.value && !/\s$/.test(ta.value) ? ta.value + " " : ta.value) + tag + " "; ta.dispatchEvent(new Event("input", { bubbles: true })); }
        ta.focus();
      } else if (b.dataset.etq) etBuscar(b.dataset.etq);
    }, true);
    const ta = $("notasRegistro"); if (ta) ta.addEventListener("focus", etSugerencias);
    const vr = $("vista-registrar"); if (vr) new MutationObserver(() => { if (vr.classList.contains("activa") && !$("etiquetasRegV27651")) etSugerencias(); }).observe(vr, { attributes: true, attributeFilter: ["class"] });
    etSugerencias(); etNotas();
  }

  /* 43 · V27652 · El cielo de la tarjeta del personaje sigue el curso del día (sol/luna según la hora real) */
  function cdPintar() {
    const pp = $("progresoPersonaje"); if (!pp) return;
    let cielo = pp.querySelector(":scope>.cielo-dia-v27652");
    if (!cielo) {
      cielo = document.createElement("i"); cielo.className = "cielo-dia-v27652"; cielo.setAttribute("aria-hidden", "true");
      cielo.innerHTML = '<b class="cd-astro"></b><b class="cd-nube cd-n1"></b><b class="cd-nube cd-n2"></b>';
      pp.insertBefore(cielo, pp.firstChild);
    }
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, s = ivSol(d), sale = s[0], pone = s[1];
    const f = ivFase();
    let p; /* 0..1 a lo largo del tramo en que el astro está sobre el horizonte */
    if (f === "noche") {
      const dur = 24 - pone + sale; p = (h >= pone ? h - pone : h + 24 - pone) / dur;
    } else { p = (h - sale) / (pone - sale); }
    p = Math.min(1, Math.max(0, p));
    const x = 8 + 84 * p, y = 78 - Math.sin(Math.PI * p) * 56; /* % de ancho y de alto */
    pp.dataset.cieloV27652 = f;
    pp.dataset.estacionV27652 = cdEstacion(d);
    if (!cielo.querySelector(".cd-est")) cielo.insertAdjacentHTML("beforeend", '<b class="cd-est cd-e1"></b><b class="cd-est cd-e2"></b><b class="cd-est cd-e3"></b>');
    cielo.style.setProperty("--cd-x", x.toFixed(1) + "%");
    cielo.style.setProperty("--cd-y", y.toFixed(1) + "%");
  }
  function cdInstalar() {
    cdPintar();
    visualCada("cielo-personaje",cdPintar,300000,{vista:"inicio",alActivar:true});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") cdPintar(); });
    const v = $("vista-inicio"); if (v) new MutationObserver(() => { const pp = $("progresoPersonaje"); if (pp && !pp.querySelector(":scope>.cielo-dia-v27652")) cdPintar(); }).observe(v, { childList: true, subtree: true });
  }

  /* 44 · V27653 · Historial: selección múltiple y agrupar por semana · botones flotantes · números animados · estaciones */
  const AG_K = "miServicio.agrupHistV27653", LF_K = "miServicio.ladoFabV27653";
  const HS = { on: false, sel: new Set() };
  function agLeer() { if(document.documentElement.hasAttribute("data-evo-clara"))return "dia"; try { return localStorage.getItem(AG_K) === "semana" ? "semana" : "dia"; } catch (e) { return "dia"; } }
  function agAplicar(m) {
    const v = $("vista-historial"); if (v) v.dataset.agrupV27653 = m;
    document.querySelectorAll("#herramientasHistV27653 [data-agr]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.agr === m)));
  }
  function hsNombres() {
    const o = document.querySelector("[data-nombre-otras-v260]");
    return { ministerio: "Ministerio", ldc: "LDC", asambleas: "Asambleas", otras: (o && o.textContent.trim()) || "Otras" };
  }
  function hsBarra() { return $("barraSelV27653"); }
  // Solo registros de meses abiertos y del filtro actual, no tarjetas ocultas
  // que se hayan construido anticipadamente ni elementos de un filtro anterior.
  function hsIdsVisibles(){
    const v=$("vista-historial");if(!v)return new Set();
    const permitidos=new Set(obtenerRegistrosFiltrados().map(r=>String(r.id)));
    return new Set([...v.querySelectorAll(".registro-card[data-registro-id]")].filter(c=>{
      const mes=c.closest("details.historial-mes-desplegable-v260");
      return (!mes||mes.open)&&!c.closest("[hidden],.oculto")&&permitidos.has(c.dataset.registroId);
    }).map(c=>c.dataset.registroId));
  }
  function hsLimitar(){
    const visibles=hsIdsVisibles();
    for(const id of HS.sel)if(!visibles.has(id))HS.sel.delete(id);
    return visibles;
  }
  // Deshacer solo revierte los registros tocados, si no se han editado después.
  function hsRevertirTipo(actuales,anteriores,tipo,marca,fecha){
    let n=0;
    const registros=actuales.map(r=>{
      const previo=anteriores.get(String(r.id));
      if(!previo||r.tipo!==tipo||r.modificadoEn!==marca)return r;
      n++;return {...r,tipo:previo.tipo,modificadoEn:fecha,sincronizacion:{estado:"pendiente",ultimaSincronizacion:r.sincronizacion?.ultimaSincronizacion||null}};
    });
    return {registros,n};
  }
  function hsContar() {
    const b = hsBarra(); if (!b) return;
    const visibles=hsLimitar(),n = HS.sel.size;
    b.querySelector(".hs-cuenta").textContent = n === 0 ? "Toca los registros" : n === 1 ? "1 seleccionado" : n + " seleccionados";
    b.querySelectorAll('[data-hs="act"],[data-hs="del"]').forEach((x) => { x.disabled = n === 0; });
    const todo=b.querySelector('[data-hs="todo"]');if(todo)todo.disabled=visibles.size===0;
  }
  function hsPintar() {
    const v = $("vista-historial"); if (!v) return;
    if(HS.on)hsLimitar();
    v.querySelectorAll(".registro-card").forEach((c) => {
      let k = c.querySelector(":scope>.sel-v27653");
      if (!HS.on) { if (k) k.remove(); c.classList.remove("sel-marcado-v27653"); return; }
      if (!k) { k = document.createElement("span"); k.className = "sel-v27653"; k.setAttribute("aria-hidden", "true"); c.insertBefore(k, c.firstChild); }
      c.classList.toggle("sel-marcado-v27653", HS.sel.has(c.dataset.registroId));
    });
  }
  function hsCerrarMenu() { const m = $("menuActV27653"); if (m) m.remove(); }
  function hsSalir() {
    HS.on = false; HS.sel.clear(); hsCerrarMenu();
    const v = $("vista-historial"); if (v) v.removeAttribute("data-sel-v27653");
    const b = hsBarra(); if (b) b.remove();
    const s = $("selBtnV27653"); if (s) { s.setAttribute("aria-pressed", "false"); s.textContent = "Seleccionar"; }
    hsPintar();
  }
  function hsEntrar() {
    if(document.documentElement.hasAttribute("data-evo-clara"))return;
    HS.on = true; HS.sel.clear();
    const v = $("vista-historial"); if (v) v.setAttribute("data-sel-v27653", "1");
    const s = $("selBtnV27653"); if (s) { s.setAttribute("aria-pressed", "true"); s.textContent = "Listo"; }
    const b = document.createElement("div"); b.id = "barraSelV27653"; b.setAttribute("role", "toolbar"); b.setAttribute("aria-label", "Acciones sobre los registros seleccionados");
    b.innerHTML = '<span class="hs-cuenta" aria-live="polite"></span><button type="button" data-hs="todo" aria-label="Seleccionar todos los registros visibles">Visibles</button><button type="button" data-hs="act">Actividad</button><button type="button" data-hs="del" class="hs-peligro">Eliminar</button>';
    document.body.appendChild(b); hsContar(); hsPintar();
  }
  function hsActividad(btn) {
    hsCerrarMenu();hsLimitar();hsContar();
    if (!HS.sel.size) return;
    const nom = hsNombres();
    const m = document.createElement("div"); m.id = "menuActV27653"; m.setAttribute("role", "menu");
    Object.keys(nom).forEach((k) => { const i = document.createElement("button"); i.type = "button"; i.setAttribute("role", "menuitem"); i.dataset.tipo = k; i.textContent = nom[k]; m.appendChild(i); });
    document.body.appendChild(m);
    const r = btn.getBoundingClientRect();
    m.style.left = Math.round(Math.min(Math.max(12, r.left), window.innerWidth - m.offsetWidth - 12)) + "px";
    m.style.top = Math.round(Math.max(12, r.top - m.offsetHeight - 8)) + "px";
    m.querySelector("button").focus({ preventScroll: true });
  }
  function hsCambiarTipo(tipo) {
    hsCerrarMenu();hsLimitar();hsContar();
    const ids = new Set(HS.sel); if (!ids.size||!Object.prototype.hasOwnProperty.call(hsNombres(),tipo)) return;
    const antes = estado.registros, ahora = new Date().toISOString(),tocados=new Map();
    let n = 0;
    estado.registros = antes.map((r) => {
      if (!ids.has(String(r.id)) || r.tipo === tipo) return r;
      tocados.set(String(r.id),r);
      n++; return { ...r, tipo: tipo, modificadoEn: ahora, sincronizacion: { estado: "pendiente", ultimaSincronizacion: (r.sincronizacion && r.sincronizacion.ultimaSincronizacion) || null } };
    });
    if (!n) { estado.registros = antes; hsSalir(); return; }
    let ok = false; try { ok = guardarRegistros(); } catch (e) {}
    if (!ok) { estado.registros = antes; avisoV202("No se pudo cambiar la actividad. Los registros se conservan."); return; }
    hsSalir(); actualizarTodaLaInterfaz();
    avisoV202(n + (n === 1 ? " registro cambiado a " : " registros cambiados a ") + hsNombres()[tipo], () => {
      const act=estado.registros,resultado=hsRevertirTipo(act,tocados,tipo,ahora,new Date().toISOString());
      if(!resultado.n){avisoV202("No se deshizo: los registros ya se modificaron o eliminaron.");return;}
      estado.registros=resultado.registros;
      let ok=false;try{ok=guardarRegistros()}catch(e){}
      if(!ok){estado.registros=act;avisoV202("No se pudo deshacer.");return;}
      actualizarTodaLaInterfaz();avisoV202(resultado.n===tocados.size?"Cambio deshecho":resultado.n+" registros recuperados; se respetaron los cambios posteriores.");
    });
  }
  function hsEliminar() {
    hsLimitar();hsContar();
    const ids = new Set(HS.sel); if (!ids.size) return;
    if (!window.confirm("¿Eliminar " + ids.size + (ids.size === 1 ? " registro?" : " registros?") + " Podrás deshacerlo unos segundos y recuperarlos desde la papelera.")) return;
    const antes = estado.registros, eliminados = antes.filter((r) => ids.has(String(r.id)));
    estado.registros = antes.filter((r) => !ids.has(String(r.id)));
    let ok = false; try { ok = guardarRegistros(); } catch (e) {}
    if (!ok) { estado.registros = antes; avisoV202("No se pudo eliminar. Los registros se conservan."); return; }
    hsSalir(); ofrecerDeshacerV202(eliminados); actualizarTodaLaInterfaz();
  }
  /* Cabeceras de semana (solo se ven en la agrupación por semanas) */
  function agIso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function agSemana(f) { const d = new Date(f + "T12:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return agIso(d); }
  function agCorta(f) { const d = new Date(f + "T12:00:00"); return d.getDate() + " " + d.toLocaleDateString("es-ES", { month: "short" }).replace(".", ""); }
  function agPasada() {
    const mins = new Map(); (estado.registros || []).forEach((r) => mins.set(r.id, Number(r.minutos) || 0));
    document.querySelectorAll("#vista-historial .historial-mes-contenido-v260").forEach((cont) => {
      const sec = [...cont.querySelectorAll(":scope>section.grupo-historial")], grupos = new Map();
      sec.forEach((s) => {
        const c = s.querySelector(".registro-card"); if (!c) return;
        const f = c.dataset.registroFecha, k = agSemana(f), g = grupos.get(k) || { first: s, fechas: new Set(), min: 0 };
        g.fechas.add(f); s.querySelectorAll(".registro-card").forEach((x) => { g.min += mins.get(x.dataset.registroId) || 0; });
        grupos.set(k, g);
      });
      cont.querySelectorAll(":scope>.sem-cab-v27653").forEach((h) => { if (!grupos.has(h.dataset.k)) h.remove(); });
      grupos.forEach((g, k) => {
        let h = g.first.previousElementSibling;
        if (!h || !h.classList.contains("sem-cab-v27653") || h.dataset.k !== k) {
          h = document.createElement("div"); h.className = "sem-cab-v27653"; h.dataset.k = k; h.innerHTML = "<strong></strong><span></span>";
          g.first.parentNode.insertBefore(h, g.first);
        }
        const fs = [...g.fechas].sort(), t1 = fs.length === 1 ? agCorta(fs[0]) : agCorta(fs[0]) + " – " + agCorta(fs[fs.length - 1]);
        const t2 = formatearTiempo(g.min) + " · " + fs.length + (fs.length === 1 ? " día" : " días");
        const a = h.firstChild, b = h.lastChild;
        if (a.textContent !== "Semana " + t1) a.textContent = "Semana " + t1;
        if (b.textContent !== t2) b.textContent = t2;
      });
    });
  }
  let hsPend = false;
  function hsMut() { hsPend = false; hsPintar(); if(HS.on)hsContar(); if (agLeer() === "semana") agPasada(); }
  function hsInstalar() {
    const v = $("vista-historial"), ref = v && v.querySelector(".accesos-historial-v260");
    if (!v || !ref || $("herramientasHistV27653")) return;
    const h = document.createElement("div"); h.id = "herramientasHistV27653"; h.className = "herr-hist-v27653";
    h.innerHTML = '<div class="agr-v27653" role="group" aria-label="Agrupar por"><button type="button" data-agr="dia" aria-pressed="true">Día</button><button type="button" data-agr="semana" aria-pressed="false">Semana</button></div><button type="button" id="selBtnV27653" aria-pressed="false">Seleccionar</button>';
    ref.insertAdjacentElement("afterend", h);
    agAplicar(agLeer());
    window.addEventListener("miServicio:modoClaraE07",()=>{
      if(document.documentElement.hasAttribute("data-evo-clara")&&HS.on)hsSalir();
      agAplicar(agLeer());hsMut();hs112Pintar();
    });
    h.addEventListener("click", (e) => {
      if(document.documentElement.hasAttribute("data-evo-clara"))return;
      const a = e.target.closest("[data-agr]");
      if (a) { try { localStorage.setItem(AG_K, a.dataset.agr); } catch (er) {} agAplicar(a.dataset.agr); if (a.dataset.agr === "semana") agPasada(); return; }
      if (e.target.closest("#selBtnV27653")) { if (HS.on) hsSalir(); else hsEntrar(); }
    });
    new MutationObserver(() => { if (!hsPend) { hsPend = true; requestAnimationFrame(hsMut); } }).observe(v, { childList: true, subtree: true });
    new MutationObserver(() => { if (!v.classList.contains("activa") && HS.on) hsSalir(); }).observe(v, { attributes: true, attributeFilter: ["class"] });
    v.addEventListener("toggle",e=>{if(HS.on&&e.target.matches?.("details.historial-mes-desplegable-v260")){hsPintar();hsContar();}},true);
    document.addEventListener("click", (e) => {
      if (!HS.on) return;
      const m = e.target.closest("#menuActV27653 [data-tipo]");
      if (m) { e.stopPropagation(); hsCambiarTipo(m.dataset.tipo); return; }
      const b = e.target.closest("#barraSelV27653 [data-hs]");
      if (b) {
        e.stopPropagation();
        if (b.dataset.hs === "todo") { hsLimitar().forEach(id=>HS.sel.add(id)); hsPintar(); hsContar(); }
        else if (b.dataset.hs === "act") hsActividad(b);
        else if (b.dataset.hs === "del") hsEliminar();
        return;
      }
      if (!e.target.closest("#menuActV27653")) hsCerrarMenu();
      const c = e.target.closest("#vista-historial .registro-card");
      if (c) { e.preventDefault(); e.stopPropagation(); const id = c.dataset.registroId; if (HS.sel.has(id)) HS.sel.delete(id); else HS.sel.add(id); hsPintar(); hsContar(); }
    }, true);
    ["touchstart", "touchmove", "touchend"].forEach((ev) => document.addEventListener(ev, (e) => { if (HS.on && e.target.closest && e.target.closest("#vista-historial .registro-card")) e.stopPropagation(); }, { capture: true, passive: true }));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && HS.on) { if ($("menuActV27653")) hsCerrarMenu(); else hsSalir(); } });
    hsMut();
  }

  /* Botones flotantes de Registrar: lado elegido y aspecto translúcido */
  function lfLeer() { try { return localStorage.getItem(LF_K) === "izq" ? "izq" : "der"; } catch (e) { return "der"; } }
  function lfAplicar() {
    const l = lfLeer(); document.documentElement.setAttribute("data-lado-fab-v27653", l);
    document.querySelectorAll("#ladoFabV27653 [data-lado]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lado === l)));
  }
  function lfInstalar() {
    lfAplicar();
    const g = $("ladoFabV27653");
    if (g) g.addEventListener("click", (e) => { const b = e.target.closest("[data-lado]"); if (!b) return; try { if (b.dataset.lado === "izq") localStorage.setItem(LF_K, "izq"); else localStorage.removeItem(LF_K); } catch (er) {} lfAplicar(); });
    let t = 0;
    window.addEventListener("scroll", () => { document.documentElement.setAttribute("data-desplaza-v27653", "1"); clearTimeout(t); t = setTimeout(() => document.documentElement.removeAttribute("data-desplaza-v27653"), 450); }, { passive: true, capture: true });
  }

  /* Números que cuentan hasta su valor al abrir Inicio (una vez por sesión) */
  let cuHecho = false;
  function cuAnimar() {
    if (cuHecho) return; cuHecho = true;
    try { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) {}
    const els = [...document.querySelectorAll("#vista-inicio .tarjeta-grafico-inicio span, #vista-inicio .tarjeta-grafico-inicio b, #vista-inicio .tarjeta-grafico-inicio strong, #porcentajeObjetivo")]
      .filter((e) => e.children.length === 0 && /^\s*\d+(\s*(h|min|%))?(\s+\d+\s*min)?\s*$/.test(e.textContent) && Number(e.textContent.replace(/\D+/g, " ").trim().split(" ")[0]) > 0);
    if (!els.length) { cuHecho = false; return; }
    const info = els.map((e) => ({ e: e, fin: e.textContent, last: null }));
    const cero = (s, f) => s.replace(/\d+/g, (m) => String(Math.round(Number(m) * f)));
    const D = 700; let t0 = null;
    info.forEach((o) => { o.last = cero(o.fin, 0); o.e.textContent = o.last; });
    function paso(ts) {
      if (t0 === null) t0 = ts;
      const p = Math.min(1, (ts - t0) / D), f = 1 - Math.pow(1 - p, 3);
      info.forEach((o) => {
        if (o.parado) return;
        if (o.e.textContent !== o.last) { o.parado = true; return; } /* la app lo ha cambiado: no se toca más */
        o.last = p >= 1 ? o.fin : cero(o.fin, f); o.e.textContent = o.last;
      });
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  function cuInstalar() {
    const v = $("vista-inicio"); if (!v) return;
    const ir = () => { if (v.classList.contains("activa")) setTimeout(cuAnimar, 350); };
    ir(); new MutationObserver(ir).observe(v, { attributes: true, attributeFilter: ["class"] });
  }

  /* Estación del año en el cielo del personaje */
  function cdEstacion(d) {
    const m = d.getMonth() + 1, dia = d.getDate(), n = m * 100 + dia;
    return n >= 1221 || n < 320 ? "invierno" : n < 621 ? "primavera" : n < 922 ? "verano" : "otono";
  }

  /* 45 · V27654 · Gestor de etiquetas · tendencia de 12 meses · novedades · aviso de espacio */
  /* --- Gestor de etiquetas (Ajustes › Datos) --- */
  const EG_OK = /^[\p{L}\p{N}_-]{2,24}$/u;
  function egCrear() { return; /* V27682: función quitada */ }
  
  
  
  
  

  /* --- Tendencia de 12 meses (Estadísticas › Más) --- */
  const TD_M = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  function tdDatos() {
    const hoy = new Date(), out = [];
    for (let i = 11; i >= 0; i--) {
      const ref = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1); let min = 0;
      try { const r = resumenMesV143(ref); min = Number(r.computable != null ? r.computable : r.total) || 0; } catch (e) {}
      let ob = 0; try { ob = Number(omObjetivoDe(fechaISO(ref).slice(0, 7))) || 0; } catch (e) { ob = objetivo(); }
      out.push({ ref: ref, min: min, obj: ob, mes: ref.getMonth(), anio: ref.getFullYear() });
    }
    return out;
  }
  function tdCurva(P) {
    if (P.length < 2) return "";
    let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d;
  }
  function tdNombre(x) { return MESES_L[x.mes].charAt(0).toUpperCase() + MESES_L[x.mes].slice(1) + " " + x.anio; }
  function tdPintar() {
    const c = $("tendencia12V27654"); if (!c) return;
    const D = tdDatos(), obj = D[11].obj, mx = Math.max(1, ...D.map((x) => x.obj), ...D.map((x) => x.min)) * 1.12;
    const W = 340, H = 150, pl = 10, pr = 10, pt = 14, pb = 24, aw = W - pl - pr, ah = H - pt - pb;
    const X = (i) => pl + (aw * i) / 11, Y = (m) => pt + ah - (ah * Math.min(m, mx)) / mx;
    const P = D.map((x, i) => [X(i), Y(x.min)]);
    const cv = tdCurva(P), area = cv + "L" + P[11][0].toFixed(1) + " " + (pt + ah) + "L" + P[0][0].toFixed(1) + " " + (pt + ah) + "Z";
    const total = D.reduce((a, x) => a + x.min, 0), activos = D.filter((x) => x.min > 0), media = activos.length ? total / activos.length : 0;
    const mejor = D.reduce((a, x) => (x.min > a.min ? x : a), D[0]);
    let s = '<svg viewBox="0 0 ' + W + " " + H + '" class="td-svg" aria-hidden="true" focusable="false"><defs><linearGradient id="tdGrad27654" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="td-s1"/><stop offset="1" class="td-s2"/></linearGradient></defs>';
    [0, .5, 1].forEach((f) => { const y = (pt + ah - ah * f).toFixed(1); s += '<line class="td-rej" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '"/>'; });
    if (D.some((x) => x.obj > 0)) {
      const hw = aw / 11 / 2; let dd = "", prev = null;
      D.forEach((x, i) => { if (!(x.obj > 0)) { prev = null; return; } const y = Y(x.obj).toFixed(1), x0 = Math.max(pl, X(i) - hw).toFixed(1), x1 = Math.min(W - pr, X(i) + hw).toFixed(1); dd += (prev === null ? "M" + x0 + " " + y : "L" + x0 + " " + y) + "L" + x1 + " " + y; prev = y; });
      s += '<path class="td-obj" d="' + dd + '" fill="none"/>';
      if (obj > 0) s += '<text class="td-etq td-etq-obj" x="' + (W - pr) + '" y="' + (Y(obj) - 4).toFixed(1) + '" text-anchor="end">objetivo ' + formatearTiempo(obj) + "</text>";
    }
    s += '<path class="td-area" d="' + area + '" fill="url(#tdGrad27654)"/><path class="td-linea" d="' + cv + '" fill="none"/>';
    D.forEach((x, i) => { s += '<text class="td-mes" x="' + X(i).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">' + TD_M[x.mes] + "</text>"; });
    D.forEach((x, i) => { s += '<circle class="td-punto' + (i === 11 ? " td-actual" : "") + '" cx="' + P[i][0].toFixed(1) + '" cy="' + P[i][1].toFixed(1) + '" r="' + (i === 11 ? 4.5 : 3) + '"/>'; });
    s += "</svg>";
    const puntos = D.map((x, i) => '<button type="button" class="td-toque" data-td="' + i + '" style="left:' + ((X(i) / W) * 100).toFixed(2) + '%" aria-label="' + tdNombre(x) + ": " + formatearTiempo(x.min) + '"></button>').join("");
    c.querySelector(".td-grafico").innerHTML = s + puntos;
    c.querySelector(".td-grafico").dataset.sel = "11";
    c.dataset.datos = JSON.stringify(D.map((x) => [tdNombre(x), x.min]));
    const resumen = total === 0 ? "Aún no hay horas registradas en los últimos 12 meses." : "Media " + formatearTiempo(Math.round(media)) + " al mes · mejor mes: " + MESES_L[mejor.mes] + " (" + formatearTiempo(mejor.min) + ")";
    c.querySelector(".td-resumen").textContent = resumen;
    c.querySelector(".td-detalle").textContent = tdNombre(D[11]) + " · " + formatearTiempo(D[11].min);
    c.querySelector(".td-grafico").setAttribute("role", "img");
    c.querySelector(".td-grafico").setAttribute("aria-label", "Horas que computan en los últimos 12 meses. " + D.map((x) => tdNombre(x) + " " + formatearTiempo(x.min)).join(", ") + (obj > 0 ? ". Objetivo mensual " + formatearTiempo(obj) : ""));
  }
  function tdInstalar() {
    const ref = $("statsEvolucionV183"); if (!ref || $("tendencia12V27654")) return;
    const d = document.createElement("details"); d.id = "tendencia12V27654"; d.className = "stats-accordion-v183 td-v27654"; d.open = true;
    d.innerHTML = '<summary><span class="stats-accordion-icono-v183">📈</span><span>Tendencia · 12 meses</span><span class="stats-accordion-flecha-v183">›</span></summary><div class="stats-accordion-cuerpo-v183"><article class="td-cuerpo"><p class="td-detalle" aria-live="polite"></p><div class="td-grafico"></div><p class="td-resumen"></p><small class="td-nota">Horas que computan cada mes. La línea discontinua es el objetivo que tenías cada mes.</small></article></div>';
    ref.insertAdjacentElement("afterend", d);
    d.addEventListener("click", (e) => { const b = e.target.closest(".td-toque"); if (!b) return; const D = JSON.parse(d.dataset.datos || "[]"), x = D[Number(b.dataset.td)]; if (x) d.querySelector(".td-detalle").textContent = x[0] + " · " + formatearTiempo(x[1]); });
    tdPintar();
    let pend = false; const re = () => { if (!pend) { pend = true; setTimeout(() => { pend = false; if (!d.contains(document.activeElement)) tdPintar(); }, 250); } };
    const v = $("vista-estadisticas"); if (v) { new MutationObserver((m) => { if (m.some((x) => x.type === "attributes" && x.attributeName === "data-seg-v264")) re(); }).observe(v, { attributes: true, attributeFilter: ["data-seg-v264"] }); }
    const rm = $("resumenMensualV143"); if (rm) new MutationObserver(re).observe(rm, { childList: true, subtree: true, characterData: true });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") re(); });
  }

  /* --- Novedades tras actualizar --- */
  const NV_K = "miServicio.novedadesVistoV27654";
  const NV_LINEAS = [
    ["⚡","Más fluidez","Menos repintados y tareas visuales sólo cuando hacen falta."],
    ["🌙","Reposo adaptativo","En Automático, tras 45 segundos sin interacción descansan los efectos decorativos; vuelven al tocar."],
    ["⏱️","Cronómetro intacto","Sin repintar en segundo plano o pausa; al regresar recupera el tiempo transcurrido."]
  ];
  function nvCerrar(marcar) { const c = $("novedadesV27654"); if (c) c.remove(); if (marcar) { try { localStorage.setItem(NV_K, buildInstalada()); } catch (e) {} } }
  function nvMostrar(manual) {
    if ($("novedadesV27654")) return;
    const c = document.createElement("div"); c.id = "novedadesV27654"; c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "Novedades de esta actualización");
    c.innerHTML = '<h3>Novedades de esta actualización</h3><ul>' + NV_LINEAS.map((l) => '<li><span aria-hidden="true">' + l[0] + '</span><div><b>' + l[1] + "</b><br>" + l[2] + "</div></li>").join("") + '</ul><button type="button" class="nv-ok boton-guardar">Entendido</button>';
    c.querySelector(".nv-ok").addEventListener("click", () => nvCerrar(true));
    c.addEventListener("keydown", (e) => { if (e.key === "Escape") nvCerrar(true); });
    document.body.appendChild(c); c.querySelector(".nv-ok").focus({ preventScroll: true });
  }
  function nvInstalar() {
    const verBtn = () => { const b = $("acercaNovedadesV27654"); if (b) return; const cuerpo = document.querySelector("#acercaV27649 .acerca-cuerpo-v27649"); if (!cuerpo) return; const n = document.createElement("button"); n.type = "button"; n.id = "acercaNovedadesV27654"; n.className = "boton-secundario"; n.textContent = "Ver novedades"; n.addEventListener("click", () => nvMostrar(true)); const ref = $("acercaBuscarV27649"); if (ref) ref.insertAdjacentElement("afterend", n); else cuerpo.appendChild(n); };
    verBtn(); const v = $("vista-ajustes"); if (v) new MutationObserver(verBtn).observe(v, { childList: true, subtree: true });
    setTimeout(() => {
      let visto = null; try { visto = localStorage.getItem(NV_K); } catch (e) {}
      const b = buildInstalada(); if (visto === b) return;
      if (!registros().length) { try { localStorage.setItem(NV_K, b); } catch (e) {} return; } /* instalación nueva: sin novedades que contar */
      if (navigator.webdriver && !window.__novedadesForzarV27654) return; /* los navegadores automatizados no ven cartas de novedades */
      if ($("avisoIdbV27651") || $("avisoIntegridadV266") || $("avisoEspacioV27654")) { setTimeout(() => nvMostrar(false), 6000); return; }
      nvMostrar(false);
    }, 3200);
  }

  /* --- Espacio de almacenamiento --- */
  const ES_LIM = 5 * 1024 * 1024;
  function esBytes() { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += (k.length + (localStorage.getItem(k) || "").length) * 2; } } catch (e) {} return n; }
  function esMB(b) { return (b / 1048576).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " MB"; }
  function esTexto() { const b = esBytes(), p = Math.min(100, Math.round((b / ES_LIM) * 100)); return { b: b, p: p, t: "Espacio de datos: " + esMB(b) + " de unos 5 MB (" + p + " %)" + (p >= 80 ? " · casi lleno: haz una copia y limpia la papelera" : p >= 60 ? " · empieza a llenarse" : "") }; }
  function esEstado() {
    const lista = $("listaCopiasInternasV266"); if (!lista || !lista.parentNode) return;
    let p = $("espacioV27654");
    if (!p) { p = document.createElement("p"); p.id = "espacioV27654"; p.className = "nota-v266"; const ref = $("idbEstadoV27651") || lista; ref.parentNode.insertBefore(p, ref.nextSibling); }
    const e = esTexto(); p.textContent = e.t; p.dataset.nivel = e.p >= 80 ? "alto" : e.p >= 60 ? "medio" : "ok";
    if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then((x) => { if (x && x.usage) p.textContent = e.t + " · el navegador guarda en total " + esMB(x.usage); }).catch(() => {});
  }
  function esAviso() {
    const e = esTexto(); if (e.p < 80 || $("avisoEspacioV27654")) return;
    try { if (sessionStorage.getItem("miServicio.espacioAvisadoV27654")) return; } catch (er) {}
    const c = document.createElement("div"); c.id = "avisoEspacioV27654"; c.setAttribute("role", "alert");
    c.innerHTML = "<strong>El espacio de datos está al " + e.p + " %</strong><p>Haz una copia JSON y vacía la papelera para evitar que el navegador deje de guardar.</p><button type=\"button\">Entendido</button>";
    c.querySelector("button").addEventListener("click", () => { try { sessionStorage.setItem("miServicio.espacioAvisadoV27654", "1"); } catch (er) {} c.remove(); });
    document.body.appendChild(c);
  }
  function esInstalar() {
    setTimeout(() => { esEstado(); esAviso(); }, 3600);
    const v = $("vista-ajustes"); if (v) new MutationObserver(() => { if (!$("espacioV27654")) esEstado(); }).observe(v, { childList: true, subtree: true });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") esEstado(); });
  }

  /* 46 · V27655 · Registro por frase · cronómetro inmersivo · curiosidades · traspaso por QR animado */
  const FR_NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
  const FR_DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
  const FR_MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function frSin(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function frTitulo(s) { return s.split(/\s+/).map((w) => (w.toLowerCase() === "y" ? "y" : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join(" "); }
  function frTipos() {
    const out = { ministerio: ["ministerio", "predicar", "predicacion", "salida", "casa en casa", "puerta en puerta", "revisita", "revisitas", "testimonio"], ldc: ["ldc"], asambleas: ["asamblea", "asambleas", "congreso"], otras: ["otra", "otras"] };
    try { if (typeof nombreActividad === "function") ["ministerio", "ldc", "asambleas", "otras"].forEach((t) => { const n = frSin(nombreActividad(t) || "").trim(); if (n && n.length > 1 && !out[t].includes(n)) out[t].push(n); }); } catch (e) {}
    return out;
  }
  /* Analiza una frase («ayer 1 h 30 ministerio con Marta #revisita») y devuelve lo que ha entendido; no toca nada. */
  function frAnalizar(texto, ahora) {
    const hoy = ahora instanceof Date ? ahora : new Date(), orig = String(texto || "").trim().replace(/\s+/g, " ");
    const r = { ok: false, fecha: null, fechaTxt: "", tipo: null, minutos: 0, companero: "", etiquetas: [], nota: "", futura: false, entendido: [] };
    if (!orig) return r;
    let t = " " + frSin(orig) + " ", resto = " " + orig + " ";
    const quitar = (re) => { const m = t.match(re); if (!m) return null; const i = m.index, n = m[0].length; t = t.slice(0, i) + " ".repeat(n) + t.slice(i + n); resto = resto.slice(0, i) + " ".repeat(n) + resto.slice(i + n); return m; };
    /* etiquetas */
    let m; const tagRe = /#[\p{L}\p{N}_]+/gu; (orig.match(tagRe) || []).forEach((x) => { if (!r.etiquetas.includes(x)) r.etiquetas.push(x); });
    while ((m = quitar(/#[a-z0-9_]+/))) { /* quitadas */ }
    /* fecha */
    let f = null, d0 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12);
    const sumar = (n) => { const x = new Date(d0); x.setDate(x.getDate() + n); return x; };
    if ((m = quitar(/ (?:antes de ayer|anteayer|antier) /))) f = sumar(-2);
    else if ((m = quitar(/ ayer /))) f = sumar(-1);
    else if ((m = quitar(/ (?:manana|pasado manana) /))) f = sumar(m[0].includes("pasado") ? 2 : 1);
    else if ((m = quitar(/ hoy /))) f = sumar(0);
    else if ((m = quitar(/ (\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))? /))) { const dd = +m[1], mm = +m[2]; let yy = m[3] ? +m[3] : hoy.getFullYear(); if (yy < 100) yy += 2000; f = new Date(yy, mm - 1, dd, 12); if (f.getMonth() !== mm - 1) f = null; else if (!m[3] && f > d0) f = new Date(yy - 1, mm - 1, dd, 12); }
    else if ((m = quitar(new RegExp(" (?:el )?(\\d{1,2}) de (" + FR_MESES.join("|") + ")(?: de (\\d{4}))? ")))) { const dd = +m[1], mm = FR_MESES.indexOf(m[2]); let yy = m[3] ? +m[3] : hoy.getFullYear(); f = new Date(yy, mm, dd, 12); if (f.getMonth() !== mm) f = null; else if (!m[3] && f > d0) f = new Date(yy - 1, mm, dd, 12); }
    else if ((m = quitar(new RegExp(" (?:el |este |el pasado )?(" + FR_DIAS.join("|") + ") ")))) { const w = FR_DIAS.indexOf(m[1]); let dif = (d0.getDay() - w + 7) % 7; if (dif === 0) dif = 7; f = sumar(-dif); }
    if (f) { r.fecha = f; r.entendido.push("fecha"); } else { r.fecha = d0; }
    r.futura = r.fecha > d0;
    /* tiempo */
    let min = 0, hall = false;
    const nuevo = (re, fn) => { if (hall) return; const x = quitar(re); if (x) { min = fn(x); hall = true; } };
    const num = (s) => { s = String(s).replace(",", "."); return FR_NUM[s] !== undefined ? FR_NUM[s] : parseFloat(s); };
    const NW = "(\\d+(?:[.,]\\d+)?|" + Object.keys(FR_NUM).join("|") + ")";
    nuevo(new RegExp(" " + NW + " ?(?:h|hs|hr|hrs|hora|horas) ?(?:y )?(\\d{1,2}) ?(?:m|min|mins|minutos?)? "), (x) => Math.round(num(x[1]) * 60 + (+x[2])));
    nuevo(new RegExp(" " + NW + " (?:horas? )?y (media|cuarto) "), (x) => Math.round(num(x[1]) * 60 + (x[2] === "media" ? 30 : 15)));
    nuevo(/ (?:una )?hora y media /, () => 90);
    nuevo(/ (?:una )?hora y cuarto /, () => 75);
    nuevo(/ tres cuartos de hora /, () => 45);
    nuevo(/ media hora /, () => 30);
    nuevo(/ (?:un )?cuarto de hora /, () => 15);
    nuevo(/ (\d{1,2}):(\d{2}) /, (x) => (+x[1]) * 60 + (+x[2]));
    nuevo(new RegExp(" " + NW + " ?(?:h|hs|hr|hrs|hora|horas) "), (x) => Math.round(num(x[1]) * 60));
    nuevo(new RegExp(" " + NW + " ?(?:m|min|mins|minuto|minutos) "), (x) => Math.round(num(x[1])));
    if (hall && min > 0) { r.minutos = Math.min(24 * 60, min); r.entendido.push("tiempo"); }
    /* actividad */
    const tp = frTipos();
    for (const tipo of ["ldc", "asambleas", "otras", "ministerio"]) {
      if (r.tipo) break;
      for (const k of tp[tipo]) { const re = new RegExp(" " + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " "); if (re.test(t)) { quitar(re); r.tipo = tipo; r.entendido.push("actividad"); break; } }
    }
    /* acompañante: «con Marta», «con Marta y Luis» */
    if ((m = t.match(/ con ((?:[a-zñ]+)(?: (?:y )?[a-zñ]+){0,2}) /))) {
      const ini = m.index, palabras = m[1].split(" "), stop = /^(ayer|hoy|anteayer|antier|\d+|h|hs|hora|horas|min|minutos?|ldc|ministerio|asamblea|asambleas|otra|otras|el|la|los|las|de|del|un|una|por|en|a|y)$/;
      let n = 0, rawIni = ini + 5; const out = [];
      for (let i = 0; i < palabras.length; i++) { const w = palabras[i]; if (w === "y") { if (i + 1 < palabras.length && !stop.test(palabras[i + 1]) && out.length) { out.push("y"); continue; } break; } if (stop.test(w) || FR_NUM[w] !== undefined) break; out.push(w); }
      while (out.length && out[out.length - 1] === "y") out.pop();
      if (out.length) { const largo = out.join(" ").length, ini2 = ini + 5; const crudo = resto.slice(ini2, ini2 + largo).trim(); r.companero = frTitulo(crudo || out.join(" ")); const lenTot = 5 + largo; t = t.slice(0, ini) + " ".repeat(lenTot) + t.slice(ini + lenTot); resto = resto.slice(0, ini) + " ".repeat(lenTot) + resto.slice(ini + lenTot); r.entendido.push("companero"); }
    }
    /* nota: lo que sobra, sin muletillas, + etiquetas */
    const relleno = new Set(["de", "el", "la", "los", "las", "un", "una", "y", "a", "al", "en", "con", "fui", "estuve", "hice", "sali", "salimos", "hicimos", "registra", "registrar", "apunta", "anota", "durante", "por", "me", "mi", "se"]);
    const sobra = resto.split(/\s+/).filter((w) => w && !relleno.has(frSin(w)) && /[\p{L}\p{N}]/u.test(w)).join(" ");
    r.nota = [sobra, r.etiquetas.join(" ")].filter(Boolean).join(" ").trim();
    r.ok = r.minutos > 0 && !r.futura;
    return r;
  }
  function frFechaTxt(d) { return DIAS_L[d.getDay()] + " " + d.getDate() + " de " + MESES_L[d.getMonth()]; }
  const DIAS_L = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  function frNombreTipo(t) { try { return typeof nombreActividad === "function" ? nombreActividad(t) : t; } catch (e) { return t; } }
  let FR_ULTIMO = null;
  function frPintar() {
    const inp = $("fraseCampoV27655"), vista = $("fraseVistaV27655"), btn = $("fraseRellenarV27655"); if (!inp || !vista) return;
    const txt = inp.value.trim();
    if (!txt) { vista.hidden = true; btn.disabled = true; FR_ULTIMO = null; return; }
    const r = frAnalizar(txt); FR_ULTIMO = r; vista.hidden = false;
    const actual = ($("tipoRegistro") && $("tipoRegistro").value) || "ministerio", tipo = r.tipo || actual;
    const fila = (k, v, ok) => '<li class="' + (ok ? "fr-ok" : "fr-falta") + '"><span>' + k + "</span><b>" + v + "</b></li>";
    let h = fila("Fecha", frFechaTxt(r.fecha) + (r.futura ? " · es futura" : r.entendido.includes("fecha") ? "" : " · hoy"), !r.futura);
    h += fila("Actividad", frNombreTipo(tipo) + (r.tipo ? "" : " · la que está elegida"), true);
    h += fila("Tiempo", r.minutos > 0 ? formatearTiempo(r.minutos) : "No he entendido el tiempo (ej. «1 h 30» o «90 min»)", r.minutos > 0);
    if (r.companero) h += fila("Con", r.companero, true);
    if (r.nota) h += fila("Nota", r.nota, true);
    vista.querySelector("ul").innerHTML = h; btn.disabled = !r.ok;
  }
  function frRellenar(rr) {
    const r = rr || FR_ULTIMO; if (!r || !r.ok) return;
    const tipo = r.tipo || ($("tipoRegistro") && $("tipoRegistro").value) || "ministerio";
    const b = document.querySelector('#formRegistro .actividad-boton[data-tipo="' + tipo + '"]'); if (b) b.click();
    const hoy = fechaISO(new Date()), ayer = (() => { const x = new Date(); x.setDate(x.getDate() - 1); return fechaISO(x); })(), f = fechaISO(r.fecha);
    const dia = f === hoy ? "hoy" : f === ayer ? "ayer" : "otra", bd = document.querySelector('#formRegistro [data-dia-v203="' + dia + '"]'); if (bd) bd.click();
    if (dia === "otra" && $("fechaRegistro")) { $("fechaRegistro").value = f; $("fechaRegistro").dispatchEvent(new Event("input", { bubbles: true })); $("fechaRegistro").dispatchEvent(new Event("change", { bubbles: true })); }
    $("horasRegistro").value = String(Math.floor(r.minutos / 60)); $("minutosRegistro").value = String(r.minutos % 60);
    $("minutosRegistro").dispatchEvent(new Event("input", { bubbles: true }));
    const det = $("detallesRegistroV203");
    if (r.companero && $("companeroRegistro")) { $("companeroRegistro").value = r.companero; $("companeroRegistro").dispatchEvent(new Event("input", { bubbles: true })); }
    if (r.nota && $("notasRegistro")) { $("notasRegistro").value = r.nota; $("notasRegistro").dispatchEvent(new Event("input", { bubbles: true })); }
    if (det && (r.companero || r.nota)) det.open = true;
    avisoV202("Registro preparado: " + formatearTiempo(r.minutos) + ". Revisa y guarda.");
    try { $("guardarRegistroV203").scrollIntoView({ block: "center", behavior: movReducido() ? "auto" : "smooth" }); } catch (e) {}
    $("fraseCampoV27655").value = ""; frPintar();
  }
  function frInstalar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    const ref = $("cronometroV264"); if (!ref || $("frasesV27655")) return;
    const s = document.createElement("section"); s.id = "frasesV27655"; s.className = "frase-v27655"; s.setAttribute("aria-label", "Registrar con una frase");
    s.innerHTML = '<label for="fraseCampoV27655"><span aria-hidden="true">💬</span> Escríbelo o díctalo</label><div class="fr-fila"><input id="fraseCampoV27655" type="text" inputmode="text" enterkeyhint="done" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Ej.: ayer 1 h 30 ministerio con Marta #revisita"></div><div id="fraseVistaV27655" class="fr-vista" hidden><ul></ul><button id="fraseRellenarV27655" type="button" class="boton-guardar" disabled>Rellenar el registro</button></div><small class="fr-ayuda">Pulsa el micrófono del teclado del iPhone para dictar. Se rellena el formulario y tú revisas y guardas.</small>';
    ref.insertAdjacentElement("afterend", s);
    $("fraseCampoV27655").addEventListener("input", frPintar);
    $("fraseCampoV27655").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); if (FR_ULTIMO && FR_ULTIMO.ok) frRellenar(); } });
    $("fraseRellenarV27655").addEventListener("click", () => frRellenar());
  }

  /* --- Pantalla pegada (wake lock) --- */
  const WL = { s: null, quiere: false };
  async function wlPedir() { WL.quiere = true; try { if (navigator.wakeLock && navigator.wakeLock.request && document.visibilityState === "visible" && !WL.s) { WL.s = await navigator.wakeLock.request("screen"); WL.s.addEventListener("release", () => { WL.s = null; wlEtq(); }); } } catch (e) { WL.s = null; } wlEtq(); }
  function wlSoltar() { WL.quiere = false; try { if (WL.s) WL.s.release(); } catch (e) {} WL.s = null; wlEtq(); }
  function wlEtq() { document.querySelectorAll("[data-wl-v27655]").forEach((el) => { const t=WL.s?"☀️ Pantalla encendida":"";if(el.textContent!==t)el.textContent=t; }); }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && WL.quiere && !WL.s) wlPedir(); });

  /* --- Cronómetro inmersivo --- */
  const CI = { t: 0 };
  function ciEstado() { try { const o = JSON.parse(localStorage.getItem("miServicio.cronometroV264") || "null"); return o && o.inicio > 0 ? o : null; } catch (e) { return null; } }
  function ciPos() {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, s = ivSol(d), f = ivFase(); let p;
    if (f === "noche") { const dur = 24 - s[1] + s[0]; p = (h >= s[1] ? h - s[1] : h + 24 - s[1]) / dur; } else p = (h - s[0]) / (s[1] - s[0]);
    p = Math.min(1, Math.max(0, p)); return { f, x: 8 + 84 * p, y: 78 - Math.sin(Math.PI * p) * 56 };
  }
  function ciPintar() {
    const o = $("cronInmersivoV27655"); if (!o) return;
    const e = ciEstado(), P = ciPos(); o.dataset.fase = P.f; o.style.setProperty("--ci-x", P.x.toFixed(1) + "%"); o.style.setProperty("--ci-y", P.y.toFixed(1) + "%");
    const digitos=o.querySelector(".ci-digitos"),titulo=o.querySelector(".ci-titulo");
    const tiempo=e?isFmt((e.pausado||Date.now())-e.inicio-(Number(e.pausas)||0)):"0:00:00";
    if(digitos.textContent!==tiempo)digitos.textContent=tiempo;
    let frac = 0, nom = "Cronómetro"; if (e) { const ms = Math.max(0, (e.pausado || Date.now()) - e.inicio - (Number(e.pausas) || 0)); frac = (ms % 3600000) / 3600000; try { nom = frNombreTipo(e.tipo); } catch (x) {} nom = (e.pausado ? "En pausa · " : "En curso · ") + nom; }
    if(titulo.textContent!==nom)titulo.textContent=nom; o.classList.toggle("ci-pausa", !!(e && e.pausado)); o.classList.toggle("ci-marcha", !!e);
    const C = 2 * Math.PI * 120; o.querySelector(".ci-arco").style.strokeDasharray = (C * frac).toFixed(1) + " " + C.toFixed(1);
    [["iniciar",!!e],["pausa",!e],["terminar",!e]].forEach(([a,h])=>{const b=o.querySelector('[data-ci="'+a+'"]');if(b.hidden!==h)b.hidden=h});
    const pausa=o.querySelector('[data-ci="pausa"]'),pt=e&&e.pausado?"▶ Reanudar":"⏸ Pausar";if(pausa.textContent!==pt)pausa.textContent=pt;
    if (e && !e.pausado) { if (!WL.s) wlPedir(); } else wlSoltar();
  }
  function ciCerrar() { const o = $("cronInmersivoV27655"); if (o) o.remove(); document.body.classList.remove("ci-abierto-v27655"); CI.t?.cancelar?.(); CI.t = 0; wlSoltar(); }
  function ciAbrir() {
    if ($("cronInmersivoV27655")) return;
    const o = document.createElement("div"); o.id = "cronInmersivoV27655"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Cronómetro a pantalla completa");
    const animal = $("animalProgreso"), pj = animal ? animal.textContent.trim() : "🚶";
    o.innerHTML = '<i class="ci-astro" aria-hidden="true"></i><i class="ci-nube ci-n1" aria-hidden="true"></i><i class="ci-nube ci-n2" aria-hidden="true"></i><button type="button" class="ci-x" data-ci="cerrar" aria-label="Cerrar">✕</button><p class="ci-titulo"></p><div class="ci-anillo"><svg viewBox="0 0 260 260" aria-hidden="true"><circle class="ci-pista" cx="130" cy="130" r="120"/><circle class="ci-arco" cx="130" cy="130" r="120" transform="rotate(-90 130 130)"/></svg><div class="ci-centro"><span class="ci-pj" aria-hidden="true"></span><output class="ci-digitos" aria-live="off">0:00:00</output></div></div><small class="ci-wl" data-wl-v27655></small><div class="ci-acciones"><button type="button" data-ci="iniciar" class="boton-guardar">▶ Iniciar</button><button type="button" data-ci="pausa" class="boton-secundario" hidden>⏸ Pausar</button><button type="button" data-ci="terminar" class="boton-guardar ci-terminar" hidden>■ Terminar</button></div>';
    o.querySelector(".ci-pj").textContent = pj;
    document.body.appendChild(o); document.body.classList.add("ci-abierto-v27655");
    const clic = (id) => { const b = $(id); if (b) b.click(); };
    o.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-ci]"); if (!b) return; const a = b.dataset.ci;
      if (a === "cerrar") ciCerrar();
      else if (a === "iniciar") { clic("cronIniciarV264"); setTimeout(ciPintar, 30); }
      else if (a === "pausa") { clic("cronPausaV264"); setTimeout(ciPintar, 30); }
      else if (a === "terminar") { clic("cronTerminarV264"); ciCerrar(); }
    });
    o.addEventListener("keydown", (ev) => { if (ev.key === "Escape") ciCerrar(); });
    o.tabIndex = -1; o.focus({ preventScroll: true }); ciPintar(); CI.t=visualCada("cron-inmersivo",ciPintar,1000,{alActivar:true,cuando:()=>!!$("cronInmersivoV27655")});
  }
  function ciInstalar() {
    const o = $("cronTiempoV264"); if (!o || o.dataset.ciV27655) return; o.dataset.ciV27655 = "1";
    o.setAttribute("role", "button"); o.tabIndex = 0; o.setAttribute("aria-label", "Cronómetro a pantalla completa"); o.classList.add("cron-pantalla-v27655");
    o.addEventListener("click", ciAbrir); o.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ciAbrir(); } });
  }

  /* --- Curiosidades de Inicio --- */
  function cuObservaciones() {
    const regs = registros(), hoy = new Date(), hoyS = fechaISO(hoy), out = [];
    const min = (r) => Math.max(0, Number(r.minutos) || 0), porDia = new Map();
    regs.forEach((r) => { const f = String(r.fecha).slice(0, 10); porDia.set(f, (porDia.get(f) || 0) + min(r)); });
    if (!porDia.size) return [["🌱", "Cuando registres tu primera actividad, aquí verás curiosidades sobre tu servicio."]];
    const total = [...porDia.values()].reduce((a, b) => a + b, 0), dias = [...porDia.keys()].sort(), ult = dias[dias.length - 1];
    const mesAct = hoyS.slice(0, 7), dd = hoy.getDate(), pm = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1, 12), mesPrev = fechaISO(pm).slice(0, 7);
    let a = 0, b = 0; porDia.forEach((v, f) => { if (f.startsWith(mesAct)) a += v; else if (f.startsWith(mesPrev) && +f.slice(8, 10) <= dd) b += v; });
    if (a > 0 && b > 0) out.push([a >= b ? "📈" : "📉", "Este mes llevas " + formatearTiempo(a) + (a > b ? ", " + formatearTiempo(a - b) + " más que el mes pasado a estas alturas." : a < b ? ", " + formatearTiempo(b - a) + " menos que el mes pasado a estas alturas." : ", justo lo mismo que el mes pasado a estas alturas.")]);
    const sem = [0, 0, 0, 0, 0, 0, 0], nsem = [0, 0, 0, 0, 0, 0, 0]; porDia.forEach((v, f) => { const w = deISO(f).getDay(); sem[w] += v; nsem[w]++; });
    if (porDia.size >= 8) { let w = 0; sem.forEach((v, i) => { if (v / Math.max(1, nsem[i]) > sem[w] / Math.max(1, nsem[w])) w = i; }); out.push(["⭐", "Tu día más fuerte es el " + DIAS_L[w] + ": de media " + formatearTiempo(Math.round(sem[w] / nsem[w])) + " ese día."]); }
    let racha = 0; { const c = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12); if (!porDia.has(fechaISO(c))) c.setDate(c.getDate() - 1); while (porDia.has(fechaISO(c))) { racha++; c.setDate(c.getDate() - 1); } }
    if (racha >= 2) out.push(["🔥", "Llevas " + racha + " días seguidos con actividad."]);
    const sin = Math.round((deISO(hoyS) - deISO(ult)) / 86400000); if (sin >= 3) out.push(["🌤️", "Hace " + sin + " días que no registras. Un ratito también cuenta."]);
    out.push(["⏳", "En total has registrado " + formatearTiempo(total) + " en " + porDia.size + (porDia.size === 1 ? " día." : " días.")]);
    let mj = null; porDia.forEach((v, f) => { if (!mj || v > mj[1]) mj = [f, v]; }); if (mj && porDia.size >= 5) { const d = deISO(mj[0]); out.push(["🏆", "Tu mejor día fue el " + d.getDate() + " de " + MESES_L[d.getMonth()] + " de " + d.getFullYear() + ": " + formatearTiempo(mj[1]) + "."]); }
    const cm = new Map(); regs.forEach((r) => { const n = String(r.companero || "").trim(); if (n) { const k = n.toLowerCase(); const x = cm.get(k) || { n, c: 0 }; x.c++; cm.set(k, x); } });
    let top = null; cm.forEach((x) => { if (!top || x.c > top.c) top = x; }); if (top && top.c >= 3) out.push(["🤝", "Has salido " + top.c + " veces con " + top.n + "."]);
    const lun = (() => { const x = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; })(), l0 = fechaISO(lun), l1 = (() => { const x = new Date(lun); x.setDate(x.getDate() - 7); return fechaISO(x); })();
    let sa = 0, sp = 0; porDia.forEach((v, f) => { if (f >= l0) sa += v; else if (f >= l1) sp += v; });
    if (sa > 0 && sp > 0) out.push(["🗓️", "Esta semana llevas " + formatearTiempo(sa) + "; la semana pasada fueron " + formatearTiempo(sp) + "."]);
    const delMes = [...porDia.entries()].filter(([f]) => f.startsWith(mesAct)); if (delMes.length >= 3) out.push(["⚖️", "Este mes, " + formatearTiempo(Math.round(a / delMes.length)) + " por día activo."]);
    { const rs = rrResumenSemana(porDia, hoy), rc = rrRecuerdo(hoy); if (rc) out.unshift(["🕰️", rc, 1]); if (rs) out.unshift(["🗓️", rs, 1]); }
    { const rr0 = rmRecordatorios(hoy); for (let i = rr0.length - 1; i >= 0; i--) out.unshift(rr0[i]); }
    return out;
  }
  const CU = { i: 0, t: null, lista: [] };
  function cuReiniciar(){CU.t?.reiniciar()}
  function cuPintar(avanzar) {
    const c = $("curiosidadV27655"); if (!c) return;
    if (!CU.lista.length || avanzar === "recalcular") { CU.lista = cuObservaciones(); const dia = Math.floor(Date.now() / 86400000); { const pr = CU.lista.findIndex(x => x[2]); CU.i = CU.lista.length ? (pr >= 0 ? pr : dia % CU.lista.length) : 0; } }
    else if (avanzar) CU.i = (CU.i + 1) % CU.lista.length;
    const o = CU.lista[CU.i] || ["✨", ""]; const tx = c.querySelector(".cu-texto");
    const ico=c.querySelector(".cu-ico");
    if(ico.textContent===o[0]&&tx.textContent===o[1])return;
    c.classList.remove("cu-entra");
    const animar=!movReducido()&&!document.hidden&&$("vista-inicio")?.classList.contains("activa")&&!document.documentElement.hasAttribute("data-evo-reposo")&&!document.documentElement.hasAttribute("data-evo-esencial");
    if(animar)void c.offsetWidth;
    if(ico.textContent!==o[0])ico.textContent=o[0];if(tx.textContent!==o[1])tx.textContent=o[1];
    if(animar)c.classList.add("cu-entra");
  }
  const CU_PRUEBA = {};
  function cuEncaje() {
    const c = $("curiosidadV27655"), ini = $("vista-inicio"); if (!c || !ini || !ini.classList.contains("activa")) return;
    const clave = Math.round(innerWidth) + "x" + Math.round(innerHeight);
    if (document.body.classList.contains("inicio-encajado-v260")) return;
    if (typeof bloqueoEncajeV260 === "undefined" || bloqueoEncajeV260 !== clave || CU_PRUEBA[clave]) return;
    CU_PRUEBA[clave] = 1; c.classList.add("cu-sinsitio-v27657"); programarEncajeV260(true);
    setTimeout(() => { if (!document.body.classList.contains("inicio-encajado-v260")) { c.classList.remove("cu-sinsitio-v27657"); } }, 900);
  }
  function cuInstalarCuriosidad() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    const ref = $("seccionObjetivoInicioV260"); if (!ref || $("curiosidadV27655")) return;
    const s = document.createElement("section"); s.id = "curiosidadV27655"; s.className = "seccion curiosidad-v27655"; s.setAttribute("aria-label", "Curiosidad sobre tu servicio");
    s.innerHTML = '<button type="button" class="cu-boton" aria-label="Otra curiosidad"><span class="cu-ico" aria-hidden="true"></span><span class="cu-texto" aria-live="off"></span></button>';
    ref.insertAdjacentElement("afterend", s);
    s.querySelector(".cu-boton").addEventListener("click", () => { cuPintar(true); cuReiniciar(); });
    { let p = 0; const q = () => { if (!p) { p = 1; setTimeout(() => { p = 0; cuEncaje(); }, 450); } }; new MutationObserver(q).observe(document.body, { attributes: true, attributeFilter: ["class"] }); window.addEventListener("resize", q); }
    cuPintar("recalcular"); CU.t=visualCada("curiosidades",()=>cuPintar(true),9000,{vista:"inicio",alActivar:false,cuando:()=>!movReducido()&&!document.documentElement.hasAttribute("data-evo-reposo")&&!document.documentElement.hasAttribute("data-evo-esencial")&&!!$("curiosidadV27655")?.offsetParent});
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(() => cuPintar("recalcular"), 500));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") cuPintar("recalcular"); });
  }

  /* --- Traspaso por QR animado (sin nube) --- */
  const QR = { gen: null, lector: null, frames: [], i: 0, t: 0, flujo: null, recib: null, raf: 0, video: null };
  function qrCargar(src, prueba) {
    if (prueba()) return Promise.resolve();
    return new Promise((ok, mal) => { const s = document.createElement("script"); s.src = src; s.onload = () => (prueba() ? ok() : mal(new Error("lib"))); s.onerror = () => mal(new Error("lib")); document.head.appendChild(s); });
  }
  const qrGenListo = () => qrCargar("./lib-qrgen.js", () => typeof window.qrcode === "function");
  const qrLecListo = () => qrCargar("./lib-jsqr.js", () => typeof window.jsQR === "function");
  const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0"); }
  function b64de(u8) { let s = ""; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); }
  function b64a(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  async function qrFlujo(entrada, modo) {
    const C = modo === "c" ? CompressionStream : DecompressionStream; if (typeof C === "undefined") throw new Error("sin compresion");
    const s = new C("deflate-raw"), w = s.writable.getWriter(); w.write(entrada); w.close();
    return new Uint8Array(await new Response(s.readable).arrayBuffer());
  }
  const QR_CH = 230;
  async function qrFramesDe(json) {
    let datos = new TextEncoder().encode(json), flag = "r";
    try { const z = await qrFlujo(datos, "c"); if (z.length < datos.length) { datos = z; flag = "z"; } } catch (e) {}
    const b64 = b64de(datos), crc = crc32(datos), id = Math.random().toString(36).slice(2, 6), n = Math.max(1, Math.ceil(b64.length / QR_CH)), fr = [];
    for (let i = 0; i < n; i++) fr.push(["MS1", id, i + 1, n, flag, crc, b64.slice(i * QR_CH, (i + 1) * QR_CH)].join("|"));
    return fr;
  }
  function qrDibujar(canvas, texto) {
    const q = window.qrcode(0, "L"); q.addData(texto); q.make();
    const n = q.getModuleCount(), quiet = 4, px = Math.max(3, Math.floor(Math.min(canvas.clientWidth || 300, 360) * (window.devicePixelRatio || 1) / (n + quiet * 2))), W = (n + quiet * 2) * px;
    canvas.width = W; canvas.height = W; const c = canvas.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, W, W); c.fillStyle = "#000";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect((k + quiet) * px, (r + quiet) * px, px, px);
  }
  function qrPanel(html, clase) {
    qtCerrar(); const o = document.createElement("div"); o.id = "qrTransV27655"; o.className = clase || ""; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    o.innerHTML = '<div class="qt-caja"><button type="button" class="qt-x" data-qt="cerrar" aria-label="Cerrar">✕</button>' + html + "</div>";
    document.body.appendChild(o); document.body.classList.add("qt-abierto-v27655");
    o.addEventListener("click", (e) => { const b = e.target.closest("[data-qt]"); if (!b) return; const a = b.dataset.qt; if (a === "cerrar") qtCerrar(); else if (a === "rapido") qrVel(-80); else if (a === "lento") qrVel(80); else if (a === "pausa") qrPausa(b); });
    o.addEventListener("keydown", (e) => { if (e.key === "Escape") qtCerrar(); });
    o.tabIndex = -1; o.focus({ preventScroll: true }); return o;
  }
  function qtCerrar() {
    clearInterval(QR.t); QR.t = 0; cancelAnimationFrame(QR.raf); QR.raf = 0; QR.frames = []; QR.recib = null; QR.pausado = false;
    if (QR.video && QR.video.srcObject) { try { QR.video.srcObject.getTracks().forEach((t) => t.stop()); } catch (e) {} QR.video.srcObject = null; }
    QR.video = null; const o = $("qrTransV27655"); if (o) o.remove(); document.body.classList.remove("qt-abierto-v27655"); wlSoltar();
  }
  QR.vel = 300;
  function qrVel(d) { QR.vel = Math.min(900, Math.max(120, QR.vel + d)); qrArrancarCiclo(); const e = document.querySelector("#qrTransV27655 .qt-vel"); if (e) e.textContent = (1000 / QR.vel).toFixed(1).replace(".", ",") + " imágenes/s"; }
  function qrPausa(b) { QR.pausado = !QR.pausado; b.textContent = QR.pausado ? "▶ Seguir" : "⏸ Pausar"; }
  function qrArrancarCiclo() {
    clearInterval(QR.t); const cv = document.querySelector("#qrTransV27655 canvas"), et = document.querySelector("#qrTransV27655 .qt-prog"); if (!cv) return;
    const paso = () => { if (QR.pausado || !QR.frames.length) return; qrDibujar(cv, QR.frames[QR.i]); if (et) et.textContent = "Imagen " + (QR.i + 1) + " de " + QR.frames.length; QR.i = (QR.i + 1) % QR.frames.length; };
    paso(); QR.t = setInterval(paso, QR.vel);
  }
  async function qrEnviar() {
    const o = qrPanel('<h3>Enviar mis datos</h3><p class="qt-ayuda">En el otro dispositivo abre <b>Ajustes › Pasar datos › Recibir</b> y apunta la cámara a esta pantalla. No hace falta internet.</p><canvas class="qt-canvas" aria-label="Código QR animado"></canvas><p class="qt-prog" role="status">Preparando…</p><div class="qt-fila"><button type="button" class="boton-secundario" data-qt="lento">Más lento</button><button type="button" class="boton-secundario" data-qt="pausa">⏸ Pausar</button><button type="button" class="boton-secundario" data-qt="rapido">Más rápido</button></div><small class="qt-vel">3,3 imágenes/s</small><small class="qt-wl" data-wl-v27655></small>', "qt-enviar");
    try {
      await qrGenListo();
      const json = JSON.stringify(crearDatosCopiaSeguridad()); QR.frames = await qrFramesDe(json); QR.i = 0; QR.pausado = false;
      if (!$("qrTransV27655")) return;
      const nt = o.querySelector(".qt-ayuda"); if (QR.frames.length > 400) nt.insertAdjacentHTML("afterend", '<p class="qt-aviso">Hay muchos datos (' + QR.frames.length + " imágenes). Tardará unos minutos; para un traspaso rápido usa la copia JSON.</p>");
      qrArrancarCiclo(); wlPedir();
    } catch (e) { const p = o.querySelector(".qt-prog"); if (p) p.textContent = "No se pudo preparar el código. Usa la copia de seguridad JSON."; }
  }
  /* Recibe un fotograma ya leído; devuelve {n, hay, listo, error}. Se usa desde la cámara y desde las pruebas. */
  function qrRecibirTexto(txt) {
    const p = String(txt).split("|"); if (p[0] !== "MS1" || p.length < 7) return null;
    const id = p[1], i = +p[2], n = +p[3]; if (!(i >= 1 && n >= 1 && i <= n && n < 5000)) return null;
    let R = QR.recib; if (!R || R.id !== id) { R = QR.recib = { id, n, flag: p[4], crc: p[5], partes: new Map(), fin: false }; }
    if (!R.partes.has(i)) R.partes.set(i, p.slice(6).join("|"));
    return { n: R.n, hay: R.partes.size, listo: R.partes.size === R.n };
  }
  async function qrTerminarRecepcion() {
    const R = QR.recib; if (!R || R.fin) return; R.fin = true;
    try {
      let s = ""; for (let i = 1; i <= R.n; i++) s += R.partes.get(i);
      let datos = b64a(s); if (crc32(datos) !== R.crc) throw new Error("crc");
      if (R.flag === "z") datos = await qrFlujo(datos, "d");
      const json = new TextDecoder().decode(datos), o = JSON.parse(json); if (!o || o.formato !== "mi-servicio-backup") throw new Error("formato");
      qtCerrar(); avisoV202("Datos recibidos. Revisa y confirma.");
      await importarCopiaSeguridad(new File([json], "Traspaso-QR.json", { type: "application/json" }));
    } catch (e) { const p = document.querySelector("#qrTransV27655 .qt-prog"); if (p) p.textContent = "Los datos recibidos no son válidos. Vuelve a intentarlo."; QR.recib = null; }
  }
  async function qrRecibir() {
    const o = qrPanel('<h3>Recibir datos</h3><p class="qt-ayuda">En el otro dispositivo abre <b>Ajustes › Pasar datos › Enviar</b> y apunta la cámara al código.</p><div class="qt-visor"><video playsinline muted></video><i class="qt-marco" aria-hidden="true"></i></div><div class="qt-barra"><i style="width:0%"></i></div><p class="qt-prog" role="status">Abriendo la cámara…</p>', "qt-recibir");
    try {
      await qrLecListo();
      const flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false });
      if (!$("qrTransV27655")) { flujo.getTracks().forEach((t) => t.stop()); return; }
      const v = o.querySelector("video"); QR.video = v; v.srcObject = flujo; await v.play().catch(() => {});
      const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true }), prog = o.querySelector(".qt-prog"), barra = o.querySelector(".qt-barra i"); let ult = 0;
      prog.textContent = "Apunta al código…";
      const bucle = (ts) => {
        if (!$("qrTransV27655") || !QR.video) return;
        QR.raf = requestAnimationFrame(bucle);
        if (ts - ult < 80 || v.readyState < 2 || !v.videoWidth) return; ult = ts;
        const w = Math.min(720, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth); cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h);
        let r; try { r = window.jsQR(cx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" }); } catch (e) { r = null; }
        if (!r || !r.data) return; const x = qrRecibirTexto(r.data); if (!x) return;
        prog.textContent = "Recibidas " + x.hay + " de " + x.n; barra.style.width = Math.round(x.hay / x.n * 100) + "%";
        if (x.listo) { cancelAnimationFrame(QR.raf); qrTerminarRecepcion(); }
      };
      QR.raf = requestAnimationFrame(bucle); wlPedir();
    } catch (e) { const p = o.querySelector(".qt-prog"); if (p) p.textContent = "No se pudo abrir la cámara. Revisa el permiso de la cámara para esta página en los ajustes del dispositivo."; }
  }
  function qrCrearAjustes() { return; /* V27682: función quitada */ }

  function escInstalar() {
    const K = "miServicio.escenaTamanoV27656", sel = $("escenaTamanoV27656"); let v = "fondo"; try { v = localStorage.getItem(K) === "pequena" ? "pequena" : "fondo"; } catch (e) {}
    document.documentElement.dataset.escenaTamV27656 = v; if (!sel) return; sel.value = v;
    sel.addEventListener("change", () => { const n = sel.value === "pequena" ? "pequena" : "fondo"; document.documentElement.dataset.escenaTamV27656 = n; try { localStorage.setItem(K, n); } catch (e) {} });
  }
  function navMedir() { const n = document.querySelector("nav.barra-navegacion"); if (n) { const h = Math.round(n.getBoundingClientRect().height); if (h > 30) document.documentElement.style.setProperty("--nav-real-v27656", h + "px"); } }
  function wowInstalar() {
    escInstalar(); atCrearAjustes(); caInstalar(); esgInstalar(); setTimeout(atEjecutar, 900); navMedir(); window.addEventListener("resize", navMedir); window.addEventListener("orientationchange", () => setTimeout(navMedir, 300));
    frInstalar(); ciInstalar(); cuInstalarCuriosidad(); qrCrearAjustes(); vsCrearAjustes(); mdInstalar(); mcInstalar(); edInstalar(); v64Instalar(); v65Instalar(); v66Instalar(); v67Instalar(); v68Instalar(); v69Instalar(); v70Instalar(); v71Instalar(); v72Instalar(); v73Instalar(); v74Instalar(); s85Instalar();
    const re = () => { frInstalar(); ciInstalar(); cuInstalarCuriosidad(); qrCrearAjustes(); atCrearAjustes(); caInstalar(); vsCrearAjustes(); mcInstalar(); v64Instalar(); v65Instalar(); v66Instalar(); v67Instalar(); v68Instalar(); v69Instalar(); v70Instalar(); v71Instalar(); v72Instalar(); v73Instalar(); v74Instalar(); s85Instalar(); };
    let pend = false; new MutationObserver(l => { if (l.every(m => { const n = m.target.nodeType === 3 ? m.target.parentNode : m.target; return n && n.closest && n.closest("#rapidoV27675"); })) return; if (!pend) { pend = true; setTimeout(() => { pend = false; re(); }, 200); } }).observe(document.body, { childList: true, subtree: true });
  }
  window.MiServicioV27655 = { atAnalizar, atEjecutar, caDatos, caSvg, esgPintar, frAnalizar, qrFramesDe, qrRecibirTexto, qrTerminarRecepcion, crc32, cuObservaciones, ciAbrir, ciCerrar, qrEnviar, qrRecibir, qtCerrar };

  /* 47 · V27657 · Atajos de iPhone/Siri por enlace · camino del año de servicio · escena grande para cada personaje */
  const AT_BASE = () => location.origin + location.pathname;
  function atIr(vista) { const b = document.querySelector('.nav-item[data-vista="' + vista + '"]'); if (b) b.click(); }
  function atFecha(txt, ahora) {
    const hoy = ahora || new Date(), d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12); txt = String(txt || "hoy").toLowerCase();
    if (txt === "ayer") d.setDate(d.getDate() - 1); else if (txt === "anteayer") d.setDate(d.getDate() - 2);
    else if (/^\d{4}-\d{2}-\d{2}$/.test(txt)) { const x = new Date(txt + "T12:00:00"); if (!isNaN(x)) return x; }
    return d;
  }
  /* Convierte los parámetros del enlace en un registro propuesto; nunca guarda por sí solo. */
  function atAnalizar(qs, ahora) {
    const p = qs instanceof URLSearchParams ? qs : new URLSearchParams(qs), accion = (p.get("accion") || "").toLowerCase();
    if (accion === "frase") { const r = frAnalizar(p.get("texto") || "", ahora); r.accion = accion; r.guardar = p.get("guardar") === "1"; return r; }
    if (accion !== "registrar") return { accion, ok: false };
    let min = Number(p.get("min")); if (!(min > 0)) min = (Number(p.get("h")) || 0) * 60 + (Number(p.get("m")) || 0);
    min = Math.min(24 * 60, Math.round(min));
    const tipos = ["ministerio", "ldc", "asambleas", "otras"], tp = (p.get("tipo") || "").toLowerCase(), f = atFecha(p.get("fecha"), ahora), hoy = ahora || new Date();
    const r = { accion, ok: false, minutos: min, tipo: tipos.includes(tp) ? tp : null, fecha: f, companero: String(p.get("con") || "").slice(0, 80), nota: String(p.get("nota") || "").slice(0, 400), etiquetas: [], futura: f > new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12), guardar: p.get("guardar") === "1", entendido: [] };
    r.ok = min > 0 && !r.futura; return r;
  }
  function atResumen(r) { return formatearTiempo(r.minutos) + " de " + frNombreTipo(r.tipo || ($("tipoRegistro") && $("tipoRegistro").value) || "ministerio") + " · " + frFechaTxt(r.fecha) + (r.companero ? " · con " + r.companero : ""); }
  function atHoja(r) {
    const old = $("atajoV27657"); if (old) old.remove();
    const o = document.createElement("div"); o.id = "atajoV27657"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Confirmar registro del atajo");
    o.innerHTML = '<div class="at-caja"><h3>¿Guardar este registro?</h3><p class="at-res"></p><div class="at-fila"><button type="button" data-at="guardar" class="boton-guardar">Guardar</button><button type="button" data-at="revisar" class="boton-secundario">Revisar</button><button type="button" data-at="cancelar" class="boton-secundario">Cancelar</button></div></div>';
    o.querySelector(".at-res").textContent = atResumen(r); document.body.appendChild(o);
    const cerrar = () => o.remove();
    o.addEventListener("click", (e) => { const b = e.target.closest("[data-at]"); if (!b) return; const a = b.dataset.at; cerrar(); if (a === "guardar") { frRellenar(r); setTimeout(() => { const g = $("guardarRegistroV203"); if (g) g.click(); }, 350); } else if (a === "revisar") frRellenar(r); });
    setTimeout(() => { const g = o.querySelector('[data-at="guardar"]'); if (g) g.focus(); }, 50);
  }
  function atEjecutar(ahora) {
    let p; try { p = new URLSearchParams(location.search); } catch (e) { return false; }
    const accion = (p.get("accion") || "").toLowerCase(); if (!accion) return false;
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
    if (accion === "visita" || accion === "widget") { atIr("inicio"); setTimeout(() => vsAbrir(accion), 400); return true; }
    if (accion === "cronometro") { atIr("registrar"); setTimeout(() => { if (!ciEstado()) { const b = $("cronIniciarV264"); if (b) b.click(); } if (p.get("pantalla") === "1") setTimeout(ciAbrir, 250); }, 500); return true; }
    if (["inicio", "historial", "estadisticas", "registrar"].includes(accion) && !p.get("min") && !p.get("h")) { atIr(accion); return true; }
    const r = atAnalizar(p, ahora); if (!r.ok) { atIr("registrar"); avisoV202("El enlace no traía un tiempo válido."); return true; }
    atIr("registrar");
    setTimeout(() => { if (r.guardar) atHoja(r); else frRellenar(r); }, 450); return true;
  }
  function atCrearAjustes() { return; /* V27682: función quitada */ }

  /* --- Camino del año de servicio --- */
  const CA_X = [60, 170, 280];
  function caPos(i) { const fila = Math.floor(i / 3), c = i % 3; return [fila % 2 === 0 ? CA_X[c] : CA_X[2 - c], 78 + fila * 100]; }
  function caSeg(i) { // tramo del mes i al i+1 como curva cúbica
    const a = caPos(i), b = caPos(i + 1);
    if (Math.floor(i / 3) === Math.floor((i + 1) / 3)) return [a, [a[0] + (b[0] - a[0]) / 3, a[1]], [a[0] + 2 * (b[0] - a[0]) / 3, b[1]], b];
    const lado = Math.floor(i / 3) % 2 === 0 ? 1 : -1; return [a, [a[0] + 62 * lado, a[1]], [b[0] + 62 * lado, b[1]], b];
  }
  function caBez(S, t) { const u = 1 - t; return [0, 1].map((k) => u * u * u * S[0][k] + 3 * u * u * t * S[1][k] + 3 * u * t * t * S[2][k] + t * t * t * S[3][k]); }
  function caDatos(hoy) {
    hoy = hoy || new Date(); const fin = hoy.getMonth() >= 8 ? hoy.getFullYear() + 1 : hoy.getFullYear(), out = [];
    for (let i = 0; i < 12; i++) {
      const ref = new Date(fin - 1, 8 + i, 1, 12); let min = 0, obj = 0;
      try { const r = resumenMesV143(ref); min = Number(r.computable != null ? r.computable : r.total) || 0; } catch (e) {}
      try { obj = Number(omObjetivoDe(fechaISO(ref).slice(0, 7))) || 0; } catch (e) { obj = objetivo(); }
      const futuro = ref > new Date(hoy.getFullYear(), hoy.getMonth(), 1, 23), actual = ref.getFullYear() === hoy.getFullYear() && ref.getMonth() === hoy.getMonth();
      out.push({ ref, min, obj, futuro, actual, mes: ref.getMonth() });
    }
    return { fin, meses: out };
  }
  function caPersonajeSrc() { const i = document.querySelector("#progresoPersonaje img.personaje-cuerpo-img"); return i ? i.getAttribute("src") : ""; }
  function caSvg(D, hoy) {
    hoy = hoy || new Date(); const idxAct = D.meses.findIndex((m) => m.actual);
    const frac = idxAct < 0 ? (D.meses[0].futuro ? 0 : 11) : idxAct + (hoy.getDate() - 1) / new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
    const bandas = [["🍂", "#f2c48d", "#e8a35a"], ["❄️", "#cfe6fb", "#9cc4ee"], ["🌷", "#f9d3e3", "#f0a3c2"], ["☀️", "#fde9a6", "#f6cf55"]];
    let s = '<svg class="ca-svg" viewBox="0 0 340 450" role="img" aria-label="Camino del año de servicio">';
    bandas.forEach((b, f) => { s += '<rect x="0" y="' + (28 + f * 100) + '" width="340" height="100" fill="' + b[1] + '" class="ca-banda ca-b' + f + '"/><text x="' + (f % 2 === 0 ? 316 : 24) + '" y="' + (50 + f * 100) + '" class="ca-est" text-anchor="middle">' + b[0] + "</text>"; });
    for (let i = 0; i < 11; i++) { const S = caSeg(i), d = "M" + S[0] + " C" + S[1] + " " + S[2] + " " + S[3]; const hecho = i < Math.floor(frac) || (D.meses[i].min > 0 && !D.meses[i + 1].futuro); s += '<path d="' + d + '" pathLength="1" class="ca-seg ' + (i + 1 <= frac || hecho && i < Math.floor(frac) ? "ca-hecho" : "ca-fut") + '" style="--i:' + i + '"/>'; }
    D.meses.forEach((m, i) => {
      const p = caPos(i), r = m.obj > 0 ? Math.min(1, m.min / m.obj) : (m.min > 0 ? 1 : 0), C = 2 * Math.PI * 19, ok = r >= 1 && !m.futuro;
      s += '<g class="ca-parada' + (m.actual ? " ca-actual" : "") + (m.futuro ? " ca-futura" : "") + (ok ? " ca-ok" : "") + '" data-ca="' + i + '" tabindex="0" role="button" aria-label="' + MESES_L[m.mes] + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="24" class="ca-disco"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" class="ca-pista" fill="none"/>';
      if (!m.futuro) s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" class="ca-arco" fill="none" transform="rotate(-90 ' + p[0] + " " + p[1] + ')" style="stroke-dasharray:' + (C * r).toFixed(1) + " " + C.toFixed(1) + '"/>';
      s += '<text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" class="ca-mes">' + (ok ? "✓" : MESES_L[m.mes].slice(0, 3)) + '</text><text x="' + p[0] + '" y="' + (p[1] + 42) + '" text-anchor="middle" class="ca-h">' + (m.futuro ? "" : formatearTiempo(m.min)) + "</text></g>";
    });
    const fin = caPos(11); s += '<text x="' + (fin[0] - 44) + '" y="' + (fin[1] + 8) + '" class="ca-bandera" text-anchor="middle">🏁</text>';
    const ini = caPos(0); s += '<text x="' + (ini[0] - 44) + '" y="' + (ini[1] + 8) + '" class="ca-bandera" text-anchor="middle">🚩</text>';
    const i0 = Math.min(10, Math.floor(frac)), pt = caBez(caSeg(i0), Math.min(1, frac - i0)), src = caPersonajeSrc();
    s += '<g class="ca-pj" transform="translate(' + (pt[0] - 21).toFixed(1) + " " + (pt[1] - 74).toFixed(1) + ')"><g class="ca-pj-bob">' + (src ? '<image href="' + src.replace(/"/g, "") + '" width="42" height="60" preserveAspectRatio="xMidYMax meet"/>' : '<text x="21" y="46" font-size="40" text-anchor="middle">🚶</text>') + "</g></g></svg>";
    return { svg: s, frac };
  }
  function caPintar() {
    const c = $("caminoAnioV27657"); if (!c) return; const D = caDatos(), R = caSvg(D), cuerpo = c.querySelector(".ca-cuerpo");
    const cumplidos = D.meses.filter((m) => !m.futuro && m.obj > 0 && m.min >= m.obj).length, total = D.meses.reduce((a, m) => a + m.min, 0), pasados = D.meses.filter((m) => !m.futuro).length;
    cuerpo.innerHTML = '<p class="ca-tit">Septiembre ' + (D.fin - 1) + " → Agosto " + D.fin + '</p><div class="ca-lienzo">' + R.svg + '</div><p class="ca-detalle" role="status">' + cumplidos + " de " + pasados + (pasados === 1 ? " mes" : " meses") + " con el objetivo cumplido · " + formatearTiempo(total) + " en el año. Toca un mes para ver su detalle.</p>";
    c.dataset.datos = JSON.stringify(D.meses.map((m) => [MESES_L[m.mes], m.min, m.obj, m.futuro ? 1 : 0]));
  }
  function caInstalar() {
    const ref = $("anioServicioV276") || $("calorAnualV267"); if (!ref || $("caminoAnioV27657")) return;
    const d = document.createElement("details"); d.id = "caminoAnioV27657"; d.className = "stats-accordion-v183 ca-v27657"; d.open = true;
    d.innerHTML = '<summary><span class="stats-accordion-icono-v183">🗺️</span><span>Camino del año de servicio</span><span class="stats-accordion-flecha-v183">›</span></summary><div class="stats-accordion-cuerpo-v183"><article class="ca-cuerpo"></article></div>';
    /* V27658: el camino vive dentro de «Tu año en cifras», antes del boton de compartir */
    { const bc = ref.id === "anioServicioV276" ? ref.querySelector(".anio-compartir-v276") : null; if (bc) ref.insertBefore(d, bc); else ref.insertAdjacentElement("afterend", d); }
    const mostrar = (g) => { const D = JSON.parse(d.dataset.datos || "[]"), x = D[Number(g.dataset.ca)]; if (!x) return; d.querySelector(".ca-detalle").textContent = x[0].charAt(0).toUpperCase() + x[0].slice(1) + ": " + (x[3] ? "todavía no ha llegado." : formatearTiempo(x[1]) + (x[2] > 0 ? " de " + formatearTiempo(x[2]) + " (" + Math.min(999, Math.round(x[1] / x[2] * 100)) + " %)" : "")); };
    d.addEventListener("click", (e) => { const g = e.target.closest(".ca-parada"); if (g) mostrar(g); });
    d.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { const g = e.target.closest(".ca-parada"); if (g) { e.preventDefault(); mostrar(g); } } });
    caPintar();
    let pend = false; const re = () => { if (!pend) { pend = true; setTimeout(() => { pend = false; if (!d.contains(document.activeElement)) caPintar(); }, 300); } };
    const v = $("vista-estadisticas"); if (v) new MutationObserver((m) => { if (m.some((x) => x.type === "attributes" && x.attributeName === "data-seg-v264")) re(); }).observe(v, { attributes: true, attributeFilter: ["data-seg-v264"] });
    const rm = $("resumenMensualV143"); if (rm) new MutationObserver(re).observe(rm, { childList: true, subtree: true, characterData: true });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") re(); });
    window.addEventListener("miServicio:interfazListaV201", re);
  }

  /* --- Escena grande para cada personaje (pantera y corazón conservan su ilustración) --- */
  const ESG = {
    hombre: { cielo: ["#bfe3ff", "#eaf6ff"], suelo: ["#7cc576", "#4f9f58"], props: [["🌳", 4, 10, 74], ["🌼", 70, 6, 30], ["☀️", 82, 66, 44]] },
    mujer: { cielo: ["#ffd9ec", "#fff0f7"], suelo: ["#8fd18a", "#5fae63"], props: [["🌸", 4, 12, 62], ["🌳", 76, 10, 70], ["☀️", 80, 66, 44]] },
    koala: { cielo: ["#d6efe0", "#f0faf4"], suelo: ["#86bf86", "#5a9a68"], props: [["🌿", 70, 8, 52], ["🌳", 3, 12, 88], ["🌙", 82, 66, 38]] },
    mariposa: { cielo: ["#e0d6ff", "#f7f1ff"], suelo: ["#9ad59b", "#68b574"], props: [["🌷", 6, 6, 40], ["🌻", 74, 6, 54], ["🌼", 60, 4, 30], ["🦋", 62, 52, 28]] },
    tortuga: { cielo: ["#c7ecff", "#eefaff"], suelo: ["#f3dca5", "#e2c071"], props: [["🌴", 76, 12, 80], ["🐚", 6, 5, 30], ["🌊", 52, 4, 40], ["☀️", 12, 68, 44]] },
    liebre: { cielo: ["#d2ecff", "#f2f9ff"], suelo: ["#9bd38d", "#6bb164"], props: [["🥕", 74, 6, 40], ["🌾", 4, 8, 52], ["🌳", 82, 14, 62], ["☁️", 54, 70, 40]] },
    pajarito: { cielo: ["#cfeaff", "#f4fbff"], suelo: ["#a4d9a0", "#74b86e"], props: [["🍃", 70, 12, 46], ["🌸", 6, 10, 46], ["☁️", 60, 70, 44], ["☁️", 14, 74, 32]] },
    gatito: { cielo: ["#ffe7d1", "#fff6ec"], suelo: ["#f1c6a2", "#dba579"], props: [["🧶", 70, 6, 38], ["🪴", 4, 8, 64], ["🌙", 80, 68, 38]] }
  };
  function esgSrc(p) { const i = document.querySelector('#galeriaPersonajes [data-personaje="' + p + '"] img'); return i ? i.getAttribute("src") : ""; }
  function esgPintar() {
    const e = $("escenaRegistrarV260"); if (!e) return; const p = estado.preferencias && estado.preferencias.personajeProgreso, T = ESG[p];
    let g = e.querySelector(".escena-gen-v27657");
    if (!T) { if (g) g.remove(); delete e.dataset.genV27657; return; }
    const src = esgSrc(p); if (!src) { if (g) g.remove(); delete e.dataset.genV27657; return; }
    const firma = p + "|" + src; if (g && g.dataset.firma === firma) { e.dataset.genV27657 = "1"; return; }
    if (g) g.remove(); g = document.createElement("div"); g.className = "escena-gen-v27657"; g.dataset.firma = firma; g.setAttribute("aria-hidden", "true");
    g.style.setProperty("--eg-c1", T.cielo[0]); g.style.setProperty("--eg-c2", T.cielo[1]); g.style.setProperty("--eg-s1", T.suelo[0]); g.style.setProperty("--eg-s2", T.suelo[1]);
    g.innerHTML = '<svg class="eg-colinas" viewBox="0 0 400 140" preserveAspectRatio="none"><path d="M0 70 C80 20 160 30 230 62 C300 94 350 40 400 50 L400 140 L0 140Z" class="eg-c-a"/><path d="M0 100 C90 60 190 110 270 84 C330 66 370 84 400 76 L400 140 L0 140Z" class="eg-c-b"/></svg>' +
      T.props.map((q, i) => '<span class="eg-prop" style="left:' + q[1] + '%;bottom:' + q[2] + "%;font-size:" + q[3] + 'px;animation-delay:' + (i * 0.4) + 's">' + q[0] + "</span>").join("") + '<i class="eg-sombra"></i><img class="eg-pj" alt="" decoding="async" draggable="false">';
    g.querySelector(".eg-pj").src = src; e.appendChild(g); e.dataset.genV27657 = "1";
  }
  function esgInstalar() {
    esgPintar(); window.addEventListener("miServicio:interfazListaV201", esgPintar);
    const s = $("personajeProgreso"); if (s) s.addEventListener("change", () => setTimeout(esgPintar, 120));
    const g = $("galeriaPersonajes"); if (g) g.addEventListener("click", () => setTimeout(esgPintar, 250));
    window.addEventListener("storage", () => setTimeout(esgPintar, 100));
  }
  /* 48 · V27659 · Modo Visita, vista rápida («widget»), medallas con volumen e imagen del mapa de calor del año */
  const VS_TONO = { ministerio: ["#7cc0ff", "#2468dc"], ldc: ["#86efb4", "#1c9d5b"], asambleas: ["#d2b8ff", "#7a4de0"], otras: ["#ffd09a", "#e4741f"] };
  const VS = { t: 0, modo: "" };
  function vsFranja(h) { return h < 6 ? "noche" : h < 12 ? "manana" : h < 18 ? "tarde" : h < 21 ? "atardecer" : "noche"; }
  function vsDatos(ahora) {
    ahora = ahora || new Date(); const f = fechaISO(ahora), tipos = {}; TIPOS.forEach((t) => { tipos[t] = 0; }); let total = 0;
    registros().forEach((r) => { if (String(r.fecha).slice(0, 10) !== f) return; const m = Math.max(0, Number(r.minutos) || 0); if (m <= 0) return; total += m; if (tipos[r.tipo] !== undefined) tipos[r.tipo] += m; });
    const ob = objetivo(), mes = mesTotalCompu(); let plan = null; try { plan = dnPlan(total); } catch (e) {}
    return { f, total, tipos, racha: srRacha(), ob, comp: mes.comp, pctMes: ob ? Math.min(100, Math.round(mes.comp / ob * 100)) : 0, plan, franja: vsFranja(ahora.getHours()) };
  }
  function vsPintar() {
    const o = $("visitaV27659"); if (!o) return; const D = vsDatos(), w = o.dataset.modo === "widget";
    o.dataset.franja = D.franja;
    const fh = new Date(); { const tf = fh.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }); o.querySelector(".vs-fecha").textContent = tf.charAt(0).toUpperCase() + tf.slice(1); }
    const tot = o.querySelector(".vs-total"); tot.textContent = D.total ? fmt(D.total) : "0 min";
    o.querySelector(".vs-sub").textContent = D.total ? "de actividad hoy" : "Hoy aún no hay actividad";
    const frac = D.plan && !D.plan.mes ? Math.min(1, D.plan.pct / 100) : D.plan && D.plan.mes ? 1 : D.total ? 1 : 0, C = 2 * Math.PI * 52;
    const arco = o.querySelector(".vs-arco"); arco.style.strokeDasharray = (C * frac).toFixed(1) + " " + C.toFixed(1);
    o.querySelector(".vs-aro-txt").textContent = D.plan ? (D.plan.mes ? "Objetivo del mes cumplido ✓" : D.plan.falta > 0 ? "Faltan " + fmt(D.plan.falta) + " para el ritmo de hoy" : "Ritmo de hoy cumplido ✓") : "";
    const gl = o.querySelector(".vs-globos"); gl.textContent = "";
    const mx = Math.max(1, ...TIPOS.map((t) => D.tipos[t]));
    TIPOS.filter((t) => D.tipos[t] > 0).forEach((t, i) => {
      const g = document.createElement("div"); g.className = "vs-g"; g.style.setProperty("--c1", VS_TONO[t][0]); g.style.setProperty("--c2", VS_TONO[t][1]); g.style.setProperty("--i", String(i));
      if (!w) { const d = Math.round((78 + 82 * Math.sqrt(D.tipos[t] / mx)) * (innerHeight < 680 ? .68 : 1)); g.style.width = g.style.height = d + "px"; }
      const n = document.createElement("small"), v = document.createElement("strong"); n.textContent = nombreTipo(t); v.textContent = fmt(D.tipos[t]); g.append(v, n); gl.appendChild(g);
    });
    o.querySelector(".vs-racha").textContent = "🔥 " + D.racha + (D.racha === 1 ? " día seguido" : " días seguidos");
    o.querySelector(".vs-mes").textContent = D.ob ? "Mes: " + D.pctMes + " % del objetivo" : "Mes: " + fmt(D.comp);
    const barra = o.querySelector(".vs-barra i"); barra.style.width = (D.ob ? D.pctMes : 0) + "%"; o.querySelector(".vs-barra").hidden = !D.ob;
  }
  function vsCerrar() { const o = $("visitaV27659"); if (!o) return; clearInterval(VS.t); if (VS.modo === "visita") wlSoltar(); VS.modo = ""; o.classList.add("vs-sale"); setTimeout(() => o.remove(), 260); document.removeEventListener("keydown", vsTecla); }
  function vsTecla(e) { if (e.key === "Escape") vsCerrar(); }
  function vsAbrir(modo) {
    modo = modo === "widget" ? "widget" : "visita"; const viejo = $("visitaV27659"); if (viejo) viejo.remove(); clearInterval(VS.t);
    const o = document.createElement("div"); o.id = "visitaV27659"; o.dataset.modo = modo; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", modo === "widget" ? "Vista rápida de hoy" : "Modo visita");
    o.innerHTML = '<button type="button" class="vs-cerrar" aria-label="Cerrar">✕</button><div class="vs-caja"><p class="vs-fecha"></p><div class="vs-centro"><svg class="vs-aro" viewBox="0 0 120 120" aria-hidden="true"><circle class="vs-pista" cx="60" cy="60" r="52"/><circle class="vs-arco" cx="60" cy="60" r="52" transform="rotate(-90 60 60)"/></svg><div class="vs-num"><strong class="vs-total"></strong><small class="vs-sub"></small></div></div><p class="vs-aro-txt"></p><div class="vs-globos"></div><div class="vs-pie"><span class="vs-racha"></span><span class="vs-mes"></span></div><div class="vs-barra" hidden><i></i></div></div>';
    document.body.appendChild(o); VS.modo = modo; vsPintar();
    o.querySelector(".vs-cerrar").addEventListener("click", vsCerrar); document.addEventListener("keydown", vsTecla);
    if (modo === "visita") { o.addEventListener("dblclick", vsCerrar); wlPedir(); }
    VS.t = setInterval(() => { if (!document.hidden) vsPintar(); }, 30000);
    setTimeout(() => { const b = o.querySelector(".vs-cerrar"); if (b) b.focus(); }, 60);
  }
  function vsCrearAjustes() { return; /* V27682: función quitada */ }

  /* Medallas con volumen: se inclinan con el dedo o el cursor, giran al tocarlas y brillan al ganar una nueva */
  function mdInstalar() {
    if (window.__mdV27659) return; window.__mdV27659 = 1;
    const sel = ".medalla-v267:not(.bloqueada)", med = (e) => { const t = e.target && e.target.closest ? e.target.closest(sel) : null; return t && t.closest(".vitrina-v27631,.logros-rejilla-v267") ? t : null; };
    const limpiar = (x) => { x.classList.remove("md-inclinada"); ["--rx", "--ry", "--lx", "--ly"].forEach((k) => x.style.removeProperty(k)); };
    document.addEventListener("pointermove", (e) => {
      const m = med(e); document.querySelectorAll(".medalla-v267.md-inclinada").forEach((x) => { if (x !== m) limpiar(x); }); if (!m) return;
      const r = m.getBoundingClientRect(), px = Math.max(-.5, Math.min(.5, (e.clientX - r.left) / r.width - .5)), py = Math.max(-.5, Math.min(.5, (e.clientY - r.top) / r.height - .5));
      m.classList.add("md-inclinada"); m.style.setProperty("--ry", (px * 42).toFixed(1) + "deg"); m.style.setProperty("--rx", (-py * 42).toFixed(1) + "deg"); m.style.setProperty("--lx", (50 + px * 70).toFixed(0) + "%"); m.style.setProperty("--ly", (50 + py * 70).toFixed(0) + "%");
    }, { passive: true });
    const fin = () => setTimeout(() => document.querySelectorAll(".medalla-v267.md-inclinada").forEach(limpiar), 260);
    document.addEventListener("pointerup", fin); document.addEventListener("pointercancel", fin);
    document.addEventListener("click", (e) => { const m = med(e); if (!m || m.classList.contains("md-gira")) return; m.classList.add("md-gira"); setTimeout(() => m.classList.remove("md-gira"), 1100); });
  }
  const MD_K = "miServicio.medallasVistasV27659";
  function mdDesbloqueos(lista, rej) {
    let g = null; try { g = JSON.parse(localStorage.getItem(MD_K) || "null"); } catch (e) {} const primera = !g || typeof g !== "object"; if (primera) g = {};
    const nuevas = []; lista.forEach((l, i) => { const k = l.x.y + "-" + (l.x.m + 1), ant = g[k] || 0; if (l.nivel > ant && !primera) nuevas.push(i); g[k] = l.nivel; });
    try { localStorage.setItem(MD_K, JSON.stringify(g)); } catch (e) {}
    nuevas.forEach((i) => { const m = rej.children[i] && rej.children[i].querySelector(".medalla-v267"); if (m) { m.classList.add("md-nueva"); setTimeout(() => m.classList.remove("md-nueva"), 1800); } });
    if (nuevas.length) { const l = lista[nuevas[nuevas.length - 1]]; try { avisoV202("🏅 Medalla nueva: " + ["", "bronce", "plata", "oro"][l.nivel] + " de " + MESES_L[l.x.m]); } catch (e) {} }
    return nuevas;
  }

  /* Imagen del año completo (mapa de calor) para compartir */
  function mcNivel(min) { return min <= 0 ? 0 : min < 60 ? 1 : min < 120 ? 2 : min < 180 ? 3 : 4; }
  function mcImagen(anio) {
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920; const c = cv.getContext("2d"), fam = '-apple-system, "SF Pro Display", system-ui, sans-serif';
    const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#0e1a3d"); g.addColorStop(1, "#1d3f8f"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const dias = new Map(); registros().forEach((r) => { const f = String(r.fecha).slice(0, 10), m = Math.max(0, Number(r.minutos) || 0); if (m > 0) dias.set(f, (dias.get(f) || 0) + m); });
    c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,.72)"; c.font = "600 38px " + fam; c.fillText("MI AÑO DE SERVICIO", 540, 140);
    c.fillStyle = "#fff"; c.font = "800 130px " + fam; c.fillText(String(anio), 540, 270);
    const COL = ["rgba(255,255,255,.12)", "#8cc4ff", "#4f9bff", "#2f6fe0", "#ffd35c"], hoy = fechaISO(new Date()); let total = 0, activos = 0;
    const cel = 38, sep = 6, paso = cel + sep, ancho = 6 * paso - sep, mx0 = (1080 - 3 * ancho) / 4;
    for (let i = 0; i < 12; i++) {
      const b = new Date(anio - 1, 8 + i, 1, 12), y = b.getFullYear(), m = b.getMonth(), col = i % 3, fila = Math.floor(i / 3);
      const x0 = mx0 + col * (ancho + mx0), y0 = 400 + fila * 340, prim = (b.getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
      c.fillStyle = "rgba(255,255,255,.8)"; c.font = "700 32px " + fam; c.textAlign = "left"; c.fillText(MESES_L[m].charAt(0).toUpperCase() + MESES_L[m].slice(1, 3), x0, y0 - 14);
      for (let d = 1; d <= nd; d++) {
        const f = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0"), min = dias.get(f) || 0, k = prim + d - 1, cx = x0 + Math.floor(k / 7) * paso, cy = y0 + (k % 7) * paso;
        if (min > 0) { total += min; activos++; }
        c.fillStyle = f > hoy ? "rgba(255,255,255,.06)" : COL[mcNivel(min)]; rrect(c, cx, cy, cel, cel, 10); c.fill();
      }
    }
    c.textAlign = "center"; c.fillStyle = "#fff"; c.font = "800 84px " + fam; c.fillText(fmt(total), 540, 1700);
    c.fillStyle = "rgba(255,255,255,.7)"; c.font = "500 38px " + fam; c.fillText(activos + (activos === 1 ? " día activo" : " días activos") + " · septiembre " + (anio - 1) + " – agosto " + anio, 540, 1760);
    const lx = 540 - 5 * 46 / 2 - 90; c.font = "500 28px " + fam; c.fillStyle = "rgba(255,255,255,.6)"; c.textAlign = "right"; c.fillText("Menos", lx + 70, 1820);
    for (let k = 0; k < 5; k++) { c.fillStyle = COL[k]; rrect(c, lx + 90 + k * 46, 1795, 34, 34, 9); c.fill(); }
    c.textAlign = "left"; c.fillStyle = "rgba(255,255,255,.6)"; c.fillText("Más", lx + 90 + 5 * 46 + 10, 1820);
    c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,.4)"; c.font = "600 30px " + fam; c.fillText("Mi Servicio", 540, 1890);
    return cv;
  }
  async function mcCompartir(btn) {
    const msg = $("anioServicioV276") && $("anioServicioV276").querySelector(".anio-estado-v276"), anio = anioV276 === null ? anioServicioHoy() : anioV276;
    try {
      const cv = mcImagen(anio), blob = await new Promise((res, rej) => cv.toBlob((b) => b ? res(b) : rej(new Error("sin imagen")), "image/png"));
      const nombre = "MiServicio-calor-" + anio + ".png", file = new File([blob], nombre, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) { try { await navigator.share({ files: [file], title: "Mi año de servicio " + anio }); if (msg) msg.textContent = "Imagen compartida ✓"; return; } catch (e) { if (e && e.name === "AbortError") return; } }
      const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); if (msg) msg.textContent = "Imagen descargada ✓";
    } catch (e) { if (msg) msg.textContent = "No se pudo crear la imagen."; }
  }
  function mcInstalar() {
    const host = $("anioServicioV276"); if (!host || host.querySelector(".anio-calor-compartir-v27659")) return;
    const ref = host.querySelector(".anio-compartir-v276:not(.anio-calor-compartir-v27659)"); if (!ref) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "boton-secundario anio-compartir-v276 anio-calor-compartir-v27659"; b.textContent = "🗓️ Compartir mapa de calor del año";
    b.addEventListener("click", () => mcCompartir(b)); ref.insertAdjacentElement("afterend", b);
  }
  window.MiServicioV27659 = { vsDatos, vsAbrir, vsCerrar, vsFranja, mcImagen, mcNivel, mdDesbloqueos };

  /* 49 · V27660 · Escena de fondo en Historial y Estadísticas (tu personaje con elementos de estadísticas) */
  const ED_K = "miServicio.escenaDatosV27660", ED_TK = "miServicio.escenaTamanoDatosV27660";
  function edTam() { try { return localStorage.getItem(ED_TK) === "pequena" ? "pequena" : "fondo"; } catch (e) { return "fondo"; } }
  const ED_EXTRA = { pantera: { suelo: ["#f4b0cd", "#d9779f"] }, corazon: { suelo: ["#ffb8c4", "#ff7a93"] } };
  function edActiva() { try { return localStorage.getItem(ED_K) === "si"; } catch (e) { return false; } }
  function edVista() { return document.querySelector("#vista-estadisticas.activa") ? "estadisticas" : document.querySelector("#vista-historial.activa") ? "historial" : ""; }
  function edHtml(T, v, src) {
    const barras = v === "estadisticas"
      ? '<svg class="ed-barras" viewBox="0 0 120 90" aria-hidden="true"><defs><linearGradient id="edG27660" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd35c"/><stop offset="1" stop-color="#f0922b"/></linearGradient><linearGradient id="edB27660" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc4ff"/><stop offset="1" stop-color="#2f6fe0"/></linearGradient></defs><rect class="ed-b b1" x="8" y="52" width="24" height="38" rx="6" fill="url(#edB27660)"/><rect class="ed-b b2" x="40" y="30" width="24" height="60" rx="6" fill="url(#edB27660)"/><rect class="ed-b b3" x="72" y="8" width="24" height="82" rx="6" fill="url(#edG27660)"/></svg>'
      : '<svg class="ed-barras ed-cal" viewBox="0 0 120 90" aria-hidden="true"><rect x="10" y="12" width="100" height="72" rx="14" fill="#fff" opacity=".92"/><rect x="10" y="12" width="100" height="22" rx="14" fill="#e5534b"/>' + [0, 1, 2, 3, 4, 5].map((i) => '<rect x="' + (20 + (i % 3) * 30) + '" y="' + (44 + Math.floor(i / 3) * 18) + '" width="20" height="12" rx="4" fill="' + (i === 1 || i === 4 || i === 5 ? "#34c759" : "#cfd6e4") + '"/>').join("") + "</svg>";
    const props = v === "estadisticas" ? [["🏆", 40, 70], ["📈", 32, 120]] : [["✅", 40, 66], ["📖", 32, 118]];
    return '<div class="ed-suelo"></div>' + barras + props.map((q, i) => '<span class="ed-prop" style="font-size:' + q[1] + 'px;left:' + q[2] + 'px;animation-delay:' + (i * .5) + 's">' + q[0] + "</span>").join("") + '<img class="ed-pj" alt="" decoding="async" draggable="false" src="' + src.replace(/"/g, "") + '">';
  }
  function edPintar() {
    let e = $("escenaDatosV27660"); const v = edVista(), p = estado.preferencias && estado.preferencias.personajeProgreso, T = ESG[p] || ED_EXTRA[p], src = T ? esgSrc(p) : "";
    const foto = ftModo();
    /* V27691: sin escena del personaje en Historial/Datos (solo la foto de fondo, si el usuario la eligió) */
    if (!foto) { if (e) e.hidden = true; document.documentElement.removeAttribute("data-escena-datos-v27660"); document.documentElement.removeAttribute("data-escena-datos-tam"); document.documentElement.removeAttribute("data-escena-foto-v27665"); return; }
    if (!edActiva() || !v || (!foto && (!T || !src))) { if (e) e.hidden = true; document.documentElement.removeAttribute("data-escena-datos-v27660"); document.documentElement.removeAttribute("data-escena-datos-tam"); document.documentElement.removeAttribute("data-escena-foto-v27665"); return; }
    if (!e) { e = document.createElement("div"); e.id = "escenaDatosV27660"; e.setAttribute("aria-hidden", "true"); document.body.appendChild(e); }
    e.dataset.tam = edTam();
    const fv = foto ? fotoLeer(FT_K) : "", firma = foto ? "foto|" + fv.length + "|" + fv.slice(-24) + "|" + v : p + "|" + src + "|" + v;
    if (e.dataset.firma !== firma) {
      e.dataset.firma = firma; e.dataset.vista = v;
      if (foto) { e.setAttribute("data-foto", "1"); e.style.backgroundImage = 'url("' + fv + '")'; e.innerHTML = ""; }
      else { e.removeAttribute("data-foto"); e.style.backgroundImage = ""; e.style.setProperty("--ed-s1", T.suelo[0]); e.style.setProperty("--ed-s2", T.suelo[1]); e.innerHTML = edHtml(T, v, src); }
    }
    if (foto) e.style.setProperty("--ed-velo", String(ftVelo() / 100));
    if (foto) document.documentElement.dataset.escenaFotoV27665 = "1"; else document.documentElement.removeAttribute("data-escena-foto-v27665");
    e.hidden = false; document.documentElement.dataset.escenaDatosV27660 = "1"; document.documentElement.dataset.escenaDatosTam = e.dataset.tam; navMedir();
  }
  function edInstalar() {
    const z = $("escenaTamanoDatosV27660"); if (z && !z.dataset.edListo) { z.dataset.edListo = "1"; z.value = edTam(); z.addEventListener("change", () => { try { localStorage.setItem(ED_TK, z.value === "pequena" ? "pequena" : "fondo"); } catch (e) {} edPintar(); }); }
    const c = $("activarEscenaDatosV27660"); if (c && !c.dataset.edListo) { c.dataset.edListo = "1"; c.checked = edActiva(); c.addEventListener("change", () => { try { localStorage.setItem(ED_K, c.checked ? "si" : "no"); } catch (e) {} edPintar(); }); }
    if (window.__edV27660) return; window.__edV27660 = 1;
    const o = new MutationObserver(() => edPintar()); ["vista-historial", "vista-estadisticas"].forEach((id) => { const n = $(id); if (n) o.observe(n, { attributes: true, attributeFilter: ["class"] }); });
    window.addEventListener("miServicio:interfazListaV201", edPintar); window.addEventListener("storage", (ev) => { if (ev.key === ED_K || ev.key === null) edPintar(); });
    const s = $("personajeProgreso"); if (s) s.addEventListener("change", () => setTimeout(edPintar, 150));
    setTimeout(edPintar, 300);
  }
  window.MiServicioV27660 = { edPintar, edActiva };

  /* 50 · V27664 · Sonido en hitos · oscuro por hora · mismo mes del año pasado · resumen del domingo y recuerdos · duración sugerida · «igual que ayer» · informe PDF · importar CSV
     Claves nuevas (solo apariencia/ajustes de este dispositivo): miServicio.sonidoV27664, miServicio.oscuroHoraV27664. No cambian registros, preferencias ni copias JSON. */
  const SD_K = "miServicio.sonidoV27664", OH_K = "miServicio.oscuroHoraV27664";

  /* --- Sonido suave (y vibración si está activada) al guardar y al llegar a un hito --- */
  let sdCtx = null, sdPct = null;
  function sdActivo() { return ls(SD_K) === "si"; }
  function sdTono(freqs, dur) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      sdCtx = sdCtx || new AC(); if (sdCtx.state === "suspended" && sdCtx.resume) sdCtx.resume();
      const t0 = sdCtx.currentTime + .02;
      freqs.forEach((f, i) => {
        const o = sdCtx.createOscillator(), g = sdCtx.createGain(), t = t0 + i * dur;
        o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur * 1.7);
        o.connect(g); g.connect(sdCtx.destination); o.start(t); o.stop(t + dur * 1.8);
      });
      return true;
    } catch (e) { return false; }
  }
  function sdVibrar(p) { try { if (ls("miServicio.hapticaV266") === "si" && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function sdPctAhora() { try { return ivPctObjetivo() || 0; } catch (e) { return 0; } }
  function sdAlGuardar(ev) {
    const r = ev && ev.detail && ev.detail.registro; if (!r || r.creadoEn !== r.modificadoEn) return;
    const antes = sdPct == null ? 0 : sdPct;
    setTimeout(() => {
      const p = sdPctAhora(); sdPct = p;
      if (!sdActivo()) return;
      const cruza = [25, 50, 75, 100].filter(h => antes < h && p >= h);
      if (cruza.includes(100)) { sdTono([523, 659, 784, 1047], .16); sdVibrar([40, 60, 40, 60, 90]); }
      else if (cruza.length) { sdTono([523, 784], .14); sdVibrar([30, 50, 30]); }
      else sdTono([660], .12);
    }, 350);
  }
  function sdInstalar() {
    if (sdPct == null) sdPct = sdPctAhora();
    if (!window.__sdV27664) { window.__sdV27664 = 1; window.addEventListener("miServicio:registroGuardadoV188", sdAlGuardar); }
    if ($("sonidoV27664")) return;
    const ref = $("hapticaV266"), fila = ref && ref.closest("label"); if (!fila) return;
    const l = document.createElement("label"); l.className = fila.className; l.innerHTML = '<input type="checkbox" id="sonidoV27664"> Sonido suave al guardar y al llegar a un hito';
    fila.insertAdjacentElement("afterend", l);
    const c = l.querySelector("input"); c.checked = sdActivo();
    c.addEventListener("change", () => { lsSet(SD_K, c.checked ? "si" : "no"); if (c.checked) sdTono([660, 880], .12); });
  }

  /* --- Oscuro automático por hora --- */
  function ohLeer() {
    let o = {}; try { o = JSON.parse(ls(OH_K) || "{}") || {}; } catch (e) { o = {}; }
    const h = x => (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(x)) ? String(x) : null);
    return { on: o.on === true, desde: h(o.desde) || "21:00", hasta: h(o.hasta) || "07:00" };
  }
  function ohGuardar(c) { lsSet(OH_K, JSON.stringify({ on: !!c.on, desde: c.desde, hasta: c.hasta })); }
  function ohModo(ahora) {
    const c = ohLeer(), a = ahora || new Date(), m = x => { const p = x.split(":").map(Number); return p[0] * 60 + p[1]; };
    const n = a.getHours() * 60 + a.getMinutes(), d = m(c.desde), h = m(c.hasta);
    const oscuro = d === h ? false : d < h ? n >= d && n < h : n >= d || n < h;
    return oscuro ? "oscuro" : "claro";
  }
  let ohOrig = null, ohUltimo = null;
  function ohAplicar(forzar) {
    if (!ohOrig && typeof window.leerModoColorV276 === "function") { ohOrig = window.leerModoColorV276; window.leerModoColorV276 = function () { return ohLeer().on ? ohModo() : ohOrig(); }; }
    if (!window.aplicarModoColorV276) return;
    const on = ohLeer().on;
    if (!on && ohUltimo === null && !forzar) return;      // nunca se ha usado: no tocar nada (evita bucles con el observador)
    const deseado = on ? ohModo() : (ohOrig ? ohOrig() : "auto");
    if (!forzar && deseado === ohUltimo) return;           // sin cambios: no volver a escribir en la página
    ohUltimo = on ? deseado : null;
    try { window.aplicarModoColorV276(deseado); } catch (e) {}
  }
  function ohInstalar() {
    ohAplicar();
    if (!window.__ohV27664) { window.__ohV27664 = 1; setInterval(() => { if (ohLeer().on) ohAplicar(); }, 60000); document.addEventListener("visibilitychange", () => { if (!document.hidden && ohLeer().on) ohAplicar(); }); }
    const grupo = $("modoColorV27627"), fs = grupo && grupo.closest("fieldset"); if (!fs || $("oscuroHoraV27664")) return;
    const d = document.createElement("div"); d.className = "oh-v27664";
    d.innerHTML = '<label class="fila-haptica-v266"><input type="checkbox" id="oscuroHoraV27664"> Oscuro automático por hora</label><div id="oscuroHoraRangoV27664" class="oh-rango-v27664" hidden><label>Desde <input type="time" id="ohDesdeV27664" class="campo"></label><label>Hasta <input type="time" id="ohHastaV27664" class="campo"></label></div>';
    fs.appendChild(d);
    const c = $("oscuroHoraV27664"), a = $("ohDesdeV27664"), b = $("ohHastaV27664"), rg = $("oscuroHoraRangoV27664");
    const pintar = () => { const o = ohLeer(); c.checked = o.on; a.value = o.desde; b.value = o.hasta; rg.hidden = !o.on; };
    const cambiar = () => { const o = ohLeer(); o.on = c.checked; if (/^\d\d:\d\d$/.test(a.value)) o.desde = a.value; if (/^\d\d:\d\d$/.test(b.value)) o.hasta = b.value; ohGuardar(o); ohAplicar(true); pintar(); };
    c.addEventListener("change", cambiar); a.addEventListener("change", cambiar); b.addEventListener("change", cambiar);
    grupo.addEventListener("click", () => { const o = ohLeer(); if (o.on) { o.on = false; ohGuardar(o); ohUltimo = null; pintar(); } }, true);
    pintar();
  }

  /* --- Este mes frente al mismo mes del año pasado (dentro de «Comparar dos meses») --- */
  function yoDatos(ahora) {
    const hoy = ahora || new Date(), y = hoy.getFullYear(), m = hoy.getMonth(), dd = hoy.getDate();
    const clave = yy => yy + "-" + String(m + 1).padStart(2, "0");
    const a = clave(y), b = clave(y - 1); let ta = 0, tb = 0, tbMes = 0, da = new Set(), db = new Set();
    registros().forEach(r => {
      const f = String(r.fecha).slice(0, 10), mi = Math.max(0, Number(r.minutos) || 0);
      if (f.startsWith(a)) { ta += mi; da.add(f); } else if (f.startsWith(b)) { tbMes += mi; if (+f.slice(8, 10) <= dd) { tb += mi; db.add(f); } }
    });
    return { y, m, dd, ta, tb, tbMes, da: da.size, db: db.size };
  }
  function yoPintar() {
    if($("modoComparacionE06"))return; // Evolution 06: comparador común para ambos periodos
    const cuerpo = document.querySelector("#compararMesesV202 .stats-accordion-cuerpo-v183"); if (!cuerpo) return;
    let s = $("interanualV27664");
    if (!s) { s = document.createElement("div"); s.id = "interanualV27664"; s.className = "interanual-v27664"; cuerpo.appendChild(s); }
    const d = yoDatos(), mes = MESES_L[d.m], mx = Math.max(d.ta, d.tb, 1);
    let msg;
    if (!d.tb && !d.tbMes) msg = "Aún no hay registros de " + mes + " de " + (d.y - 1) + " para comparar.";
    else if (d.ta === d.tb) msg = "Justo lo mismo que a estas alturas de " + mes + " de " + (d.y - 1) + ".";
    else msg = (d.ta > d.tb ? "+" : "−") + v8Hm(Math.abs(d.ta - d.tb)) + (d.ta > d.tb ? " más" : " menos") + " que a estas alturas de " + mes + " de " + (d.y - 1) + ".";
    const firma = [d.ta, d.tb, d.tbMes, d.y, d.m, d.dd].join("|"); if (s.dataset.firma === firma) return; s.dataset.firma = firma;
    s.innerHTML = '<h4>Mismo mes, un año antes</h4>' +
      '<div class="yo-fila"><span>' + rvEsc(mes + " " + d.y) + '</span><i class="yo-barra"><b class="yo-a" style="width:' + Math.round(d.ta / mx * 100) + '%"></b></i><em>' + rvEsc(v8Hm(d.ta)) + '</em></div>' +
      '<div class="yo-fila"><span>' + rvEsc(mes + " " + (d.y - 1)) + '</span><i class="yo-barra"><b class="yo-b" style="width:' + Math.round(d.tb / mx * 100) + '%"></b></i><em>' + rvEsc(v8Hm(d.tb)) + '</em></div>' +
      '<p class="yo-msg">' + rvEsc(msg) + (d.tbMes > d.tb ? " El mes completo de " + (d.y - 1) + " fue de " + rvEsc(v8Hm(d.tbMes)) + "." : "") + '</p>';
  }
  function yoInstalar() {
    if($("modoComparacionE06"))return;
    yoPintar();
    if (window.__yoV27664) return; window.__yoV27664 = 1;
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(yoPintar, 400));
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".nav-item,#compararMesesV202 summary")) setTimeout(yoPintar, 250); });
  }

  /* --- Resumen del domingo y recuerdos «hace un año» (se muestran como primera curiosidad de Inicio) --- */
  function rrResumenSemana(porDia, hoy) {
    if (hoy.getDay() !== 0) return null;
    const lun = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 6, 12), ant = new Date(lun.getFullYear(), lun.getMonth(), lun.getDate() - 7, 12);
    let t = 0, p = 0, dias = 0, mj = null;
    for (let i = 0; i < 7; i++) {
      const f = new Date(lun.getFullYear(), lun.getMonth(), lun.getDate() + i, 12), g = new Date(ant.getFullYear(), ant.getMonth(), ant.getDate() + i, 12);
      const v = porDia.get(fechaISO(f)) || 0, w = porDia.get(fechaISO(g)) || 0; t += v; p += w; if (v > 0) { dias++; if (!mj || v > mj[1]) mj = [f.getDay(), v]; }
    }
    if (t <= 0) return null;
    let tx = "Tu semana: " + formatearTiempo(t) + " en " + dias + (dias === 1 ? " día" : " días") + (mj ? "; el mejor, el " + DIAS_L[mj[0]] + " (" + formatearTiempo(mj[1]) + ")" : "");
    if (p > 0) tx += t >= p ? ", " + formatearTiempo(t - p) + " más que la anterior." : ", " + formatearTiempo(p - t) + " menos que la anterior."; else tx += ".";
    return tx;
  }
  function rrRecuerdo(hoy) {
    const f = fechaISO(new Date(hoy.getFullYear() - 1, hoy.getMonth(), hoy.getDate(), 12));
    const l = registros().filter(r => String(r.fecha).slice(0, 10) === f && Number(r.minutos) > 0).sort((a, b) => Number(b.minutos) - Number(a.minutos));
    if (!l.length) return null;
    const r = l[0], tot = l.reduce((s, x) => s + Number(x.minutos), 0), n = (r.companero || "").trim();
    return "Hace un año, un " + DIAS_L[deISO(f).getDay()] + " como hoy: " + nombreTipo(r.tipo) + " · " + formatearTiempo(tot) + (n ? " con " + n : "") + ".";
  }

  /* --- Duración sugerida al registrar --- */
  function sgDatos() {
    const tipo = ($("tipoRegistro") || {}).value; if (!V8_NOMBRE[tipo]) return null;
    const fe = ($("fechaRegistro") || {}).value, wd = fe && /^\d{4}-\d{2}-\d{2}/.test(fe) ? deISO(fe).getDay() : new Date().getDay();
    const l = registros().filter(r => r.tipo === tipo && Number(r.minutos) > 0 && Number(r.minutos) <= 1440).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    if (l.length < 3) return null;
    const med = a => { const s = a.map(r => Number(r.minutos)).sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const mismo = l.filter(r => deISO(r.fecha).getDay() === wd).slice(0, 8), base = mismo.length >= 3 ? mismo : l.slice(0, 12);
    return { tipo, min: Math.max(15, Math.round(med(base) / 15) * 15), dia: mismo.length >= 3 ? DIAS_L[wd] : null };
  }
  function sgPintar() {
    const g = document.querySelector("#vista-registrar .grupo-tiempo"), at = g && g.querySelector(".atajos-tiempo"); if (!g || !at) return;
    let b = $("sugeridaV27664");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "sugeridaV27664"; b.className = "sugerida-v27664"; at.parentNode.insertBefore(b, at);
      b.addEventListener("click", () => {
        const d = sgDatos(); if (!d) return; const h = $("horasRegistro"), m = $("minutosRegistro"); if (!h || !m) return;
        h.value = String(Math.floor(d.min / 60)); m.value = String(d.min % 60);
        [h, m].forEach(x => { x.dispatchEvent(new Event("input", { bubbles: true })); x.dispatchEvent(new Event("change", { bubbles: true })); });
        b.hidden = true;
      }); }
    const d = sgDatos(), act = (parseInt(($("horasRegistro") || {}).value, 10) || 0) * 60 + (parseInt(($("minutosRegistro") || {}).value, 10) || 0);
    if (!d || act === d.min) { if(!b.hidden)b.hidden = true; return; }
    const tx = "💡 Sueles dedicar " + v8Hm(d.min) + (d.dia ? " los " + d.dia + "s" : "") + " a " + V8_NOMBRE[d.tipo] + " · Usar";
    if (b.textContent !== tx) b.textContent = tx; if(b.hidden)b.hidden = false;
  }

  /* --- «Igual que ayer»: repite el registro principal de ayer con un toque --- */
  function ayDatos() {
    const a = new Date(); a.setDate(a.getDate() - 1); const f = fechaISO(a);
    const l = registros().filter(r => String(r.fecha).slice(0, 10) === f && V8_NOMBRE[r.tipo] && Number(r.minutos) > 0 && Number(r.minutos) <= 1440).sort((x, y) => Number(y.minutos) - Number(x.minutos));
    if (!l.length) return null; const r = l[0];
    return { tipo: r.tipo, min: Math.round(Number(r.minutos)), comp: String(r.companero || "").trim().slice(0, 60) };
  }
  function ayPintar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    const vista = $("vista-registrar"); if (!vista) return;
    let s = $("igualAyerV27664");
    if (!s) {
      const ref = $("avisoBorradorV260") || $("planRegistroV203"); if (!ref) return;
      s = document.createElement("section"); s.id = "igualAyerV27664"; s.className = "igual-ayer-v27664"; s.setAttribute("aria-label", "Igual que ayer");
      ref.parentNode.insertBefore(s, ref);
      s.addEventListener("click", e => { const b = e.target.closest("button"); const d = b && ayDatos(); if (d) qrGuardar(d.tipo, d.min, d.comp); });
    }
    const d = ayDatos(); if(s.hidden!==!d)s.hidden=!d; if (!d) { if(s.textContent){s.textContent="";s.__html=""} return; }
    const html = '<button type="button" class="ay-boton" data-tipo="' + rvEsc(d.tipo) + '"><span aria-hidden="true">↺</span><b>Igual que ayer</b><small>' + rvEsc(V8_NOMBRE[d.tipo] + " · " + v8Hm(d.min) + (d.comp ? " · " + d.comp : "")) + '</small></button>';
    if (s.__html !== html) { s.innerHTML = html; s.__html = html; }
  }
  function sgAyInstalar() {
    sgPintar(); ayPintar();
    if (window.__sgV27664) return; window.__sgV27664 = 1;
    visualCada("sugerencias-registro",()=>{sgPintar();ayPintar()},5000,{vista:"registrar",alActivar:true});
    let sgT=0;const pedir=()=>{clearTimeout(sgT);sgT=setTimeout(()=>{if(!document.hidden&&$("vista-registrar")?.classList.contains("activa")){sgPintar();ayPintar()}},80)};
    ["input","change"].forEach(ev=>document.addEventListener(ev,e=>{if(/^(tipoRegistro|fechaRegistro|horasRegistro|minutosRegistro)$/.test(e.target?.id||""))pedir()},true));
    document.addEventListener("click",e=>{if(e.target.closest?.("#vista-registrar .actividad-boton,#vista-registrar .atajos-tiempo,#vista-registrar .fecha-rapida-v203"))pedir()},true);
    window.addEventListener("miServicio:interfazListaV201",pedir);
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(() => { sgPintar(); ayPintar(); }, 400));
  }

  /* --- Informe mensual para imprimir o guardar en PDF --- */
  function infFecha(f) { const p = String(f).slice(0, 10).split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function infMesActual() { const i = $("mesResumenV143"); return i && /^\d{4}-\d{2}$/.test(i.value) ? i.value : fechaISO(new Date()).slice(0, 7); }
  function infHTML(mes) {
    const regs = registros().filter(r => String(r.fecha).startsWith(mes) && Number(r.minutos) > 0).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)) || String(a.creadoEn || "").localeCompare(String(b.creadoEn || "")));
    const p = mes.split("-").map(Number), nombreMes = MESES_L[p[1] - 1].charAt(0).toUpperCase() + MESES_L[p[1] - 1].slice(1) + " de " + p[0];
    const porTipo = {}, dias = new Set(); let total = 0, cursos = 0;
    regs.forEach(r => { const m = Number(r.minutos) || 0; porTipo[r.tipo] = (porTipo[r.tipo] || 0) + m; total += m; dias.add(String(r.fecha).slice(0, 10)); cursos += Number(r.cursosBiblicos) || 0; });
    let obj = 0; try { obj = omObjetivoDe(mes) || 0; } catch (e) { obj = objetivo(); }
    const nombre = (ls("miServicio.nombreSaludo") || "").trim().slice(0, 60);
    const filas = regs.map(r => '<tr><td>' + infFecha(r.fecha) + '</td><td>' + rvEsc(nombreTipo(r.tipo)) + '</td><td class="inf-num">' + rvEsc(fmt(Number(r.minutos))) + '</td><td>' + rvEsc(r.companero || "") + '</td><td class="inf-num">' + (Number(r.cursosBiblicos) || "") + '</td><td>' + rvEsc(String(r.notas || "").slice(0, 160)) + '</td></tr>').join("");
    const resumen = Object.keys(porTipo).map(t => '<li><span>' + rvEsc(nombreTipo(t)) + '</span><b>' + rvEsc(fmt(porTipo[t])) + '</b></li>').join("");
    return '<h1>Informe de servicio</h1><p class="inf-sub">' + rvEsc(nombreMes) + (nombre ? " · " + rvEsc(nombre) : "") + '</p>' +
      '<div class="inf-cifras"><div><small>Total</small><b>' + rvEsc(fmt(total)) + '</b></div><div><small>Días con actividad</small><b>' + dias.size + '</b></div>' +
      (obj > 0 ? '<div><small>Objetivo</small><b>' + rvEsc(fmt(obj)) + ' · ' + Math.round(total / obj * 100) + '%</b></div>' : '') + (cursos ? '<div><small>Cursos bíblicos</small><b>' + cursos + '</b></div>' : '') + '</div>' +
      (resumen ? '<ul class="inf-resumen">' + resumen + '</ul>' : '') +
      (regs.length ? '<div class="inf-tabla-wrap"><table class="inf-tabla"><thead><tr><th>Fecha</th><th>Actividad</th><th class="inf-num">Tiempo</th><th>Acompañante</th><th class="inf-num">Cursos</th><th>Notas</th></tr></thead><tbody>' + filas + '</tbody></table></div>' : '<p class="inf-vacio">No hay registros en este mes.</p>') +
      '<p class="inf-pie">Generado con Mi Servicio el ' + infFecha(fechaISO(new Date())) + '</p>';
  }
  function infCerrar() { const o = $("informeV27664"); if (o) o.remove(); }
  function infAbrir() {
    if ($("informeV27664")) return;
    const o = document.createElement("div"); o.id = "informeV27664"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Informe mensual");
    const mes = infMesActual();
    o.innerHTML = '<div class="inf-barra no-imprimir"><button type="button" class="inf-cerrar boton-secundario">Cerrar</button><input type="month" class="inf-mes campo" aria-label="Mes del informe" value="' + mes + '"><button type="button" class="inf-imprimir boton-guardar">Imprimir / PDF</button></div><div class="inf-hoja">' + infHTML(mes) + '</div>';
    document.body.appendChild(o);
    o.querySelector(".inf-cerrar").addEventListener("click", infCerrar);
    o.querySelector(".inf-mes").addEventListener("change", e => { if (/^\d{4}-\d{2}$/.test(e.target.value)) o.querySelector(".inf-hoja").innerHTML = infHTML(e.target.value); });
    o.querySelector(".inf-imprimir").addEventListener("click", () => { try { window.print(); } catch (e) { avisoV202("No se pudo abrir la impresión en este navegador."); } });
    const h = o.querySelector(".inf-cerrar"); try { h.focus({ preventScroll: true }); } catch (e) {}
    document.addEventListener("keydown", function esc(e) { if (!$("informeV27664")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { infCerrar(); document.removeEventListener("keydown", esc); } });
  }
  function infInstalar() {
    const cont = document.querySelector(".compartir-mes-v260"); if (!cont || $("informePdfV27664")) return;
    const b = document.createElement("button"); b.type = "button"; b.id = "informePdfV27664"; b.className = "boton-secundario"; b.textContent = "Informe mensual (PDF)";
    b.addEventListener("click", infAbrir); cont.appendChild(b);
  }

  /* --- Importar desde CSV (el mismo formato que «Exportar todo (CSV)») --- */
  function cvParsear(texto) {
    texto = String(texto || "").replace(/^\uFEFF/, "");
    const pri = texto.split(/\r?\n/, 1)[0] || "", cnt = c => pri.split(c).length - 1;
    const d = cnt(";") >= cnt(",") && cnt(";") >= cnt("\t") ? ";" : cnt("\t") > cnt(",") ? "\t" : ",";
    const filas = []; let f = [], c = "", q = false;
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (q) { if (ch === '"') { if (texto[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === d) { f.push(c); c = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && texto[i + 1] === "\n") i++; f.push(c); c = ""; if (f.some(x => x.trim() !== "")) filas.push(f); f = []; }
      else c += ch;
    }
    f.push(c); if (f.some(x => x.trim() !== "")) filas.push(f);
    return filas;
  }
  function cvFecha(s) {
    s = String(s || "").trim(); let y, m, d, x;
    if ((x = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) { y = +x[1]; m = +x[2]; d = +x[3]; }
    else if ((x = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/.exec(s))) { d = +x[1]; m = +x[2]; y = +x[3]; if (y < 100) y += 2000; }
    else return null;
    const t = new Date(y, m - 1, d, 12); if (y < 2000 || y > 2100 || t.getFullYear() !== y || t.getMonth() !== m - 1 || t.getDate() !== d) return null;
    return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  }
  function cvPreparar(texto) {
    if (String(texto || "").length > 5000000) return { error: "El archivo es demasiado grande." };
    const filas = cvParsear(texto); if (filas.length < 2) return { error: "El archivo no tiene filas de datos." };
    const cab = filas[0].map(x => frSin(x).trim()), ix = fn => cab.findIndex(fn);
    const iF = ix(x => x.startsWith("fecha")), iA = ix(x => x.startsWith("actividad") || x === "tipo"), iH = ix(x => x === "horas"), iM = ix(x => x === "minutos"), iT = ix(x => x.startsWith("tiempo total")),
      iC = ix(x => x.startsWith("acompan") || x.startsWith("companero")), iCu = ix(x => x.startsWith("curso")), iN = ix(x => x.startsWith("nota"));
    if (iF < 0 || iA < 0 || (iM < 0 && iT < 0)) return { error: "No reconozco las columnas. Necesito al menos: Fecha, Actividad y Minutos (o Tiempo total en horas)." };
    const tipos = frTipos(), tipoDe = n => { n = frSin(n).trim(); return Object.keys(tipos).find(t => tipos[t].includes(n)) || null; };
    const existentes = new Set(registros().map(r => [String(r.fecha).slice(0, 10), r.tipo, Math.round(Number(r.minutos) || 0), String(r.companero || "").trim()].join("|")));
    const nuevos = []; let dup = 0, inval = 0; const ahora = new Date().toISOString();
    filas.slice(1).forEach(f => {
      const fecha = cvFecha(f[iF]), tipo = tipoDe(f[iA] || "");
      let min = 0;
      if (iM >= 0) min = (iH >= 0 ? (parseInt(f[iH], 10) || 0) * 60 : 0) + (parseInt(f[iM], 10) || 0);
      if (!min && iT >= 0) min = Math.round((parseFloat(String(f[iT] || "").replace(",", ".")) || 0) * 60);
      if (!fecha || !tipo || !(min > 0) || min > 1440) { inval++; return; }
      const comp = String(iC >= 0 ? f[iC] || "" : "").trim().slice(0, 80), k = [fecha, tipo, min, comp].join("|");
      if (existentes.has(k)) { dup++; return; } existentes.add(k);
      nuevos.push({ id: crearID(), fecha, tipo, minutos: min, notas: String(iN >= 0 ? f[iN] || "" : "").slice(0, 2000), companero: comp, cursosBiblicos: Math.max(0, Math.min(99, iCu >= 0 ? parseInt(f[iCu], 10) || 0 : 0)), creadoEn: ahora, modificadoEn: ahora, sincronizacion: { estado: "pendiente", ultimaSincronizacion: null } });
    });
    return { nuevos, dup, inval, total: filas.length - 1 };
  }
  function cvAplicar(p) {
    const antes = estado.registros, ids = new Set(p.nuevos.map(r => r.id));
    estado.registros = [...antes, ...p.nuevos];
    let ok = false; try { ok = guardarRegistros(); } catch (e) {}
    if (!ok) { estado.registros = antes; return false; }
    try { actualizarTodaLaInterfaz(); } catch (e) {}
    avisoV202("✓ " + p.nuevos.length + (p.nuevos.length === 1 ? " registro importado" : " registros importados"), () => {
      const a2 = estado.registros; estado.registros = a2.filter(r => !ids.has(r.id));
      let g = false; try { g = guardarRegistros(); } catch (e) {}
      if (!g) { estado.registros = a2; avisoV202("No se pudo deshacer."); return; }
      try { actualizarTodaLaInterfaz(); } catch (e) {} avisoV202("Importación deshecha");
    });
    return true;
  }
  async function cvArchivo(file) {
    const est = $("estadoCsvV27664"), dec = m => { if (est) est.textContent = m; };
    try {
      const p = cvPreparar(await file.text());
      if (p.error) { dec(p.error); return; }
      if (!p.nuevos.length) { dec("No hay nada nuevo: " + p.dup + " ya estaban y " + p.inval + " filas no válidas."); return; }
      const msg = "Se van a añadir " + p.nuevos.length + " registros nuevos" + (p.dup ? " (" + p.dup + " ya existían y se omiten)" : "") + (p.inval ? " (" + p.inval + " filas no válidas se omiten)" : "") + ". No se borra ni se cambia nada de lo que ya tienes y podrás deshacerlo. ¿Importar?";
      if (!window.confirm(msg)) { dec("Importación cancelada. No se ha cambiado nada."); return; }
      dec(cvAplicar(p) ? p.nuevos.length + " registros importados ✓" : "No se pudo guardar. No se ha cambiado nada.");
    } catch (e) { dec("No se pudo leer el archivo."); }
  }
  function cvInstalar() {
    if ($("importarCsvV27664")) return;
    const ref = $("csvTodoV264"); if (!ref) return;
    const b = document.createElement("button"); b.type = "button"; b.id = "importarCsvV27664"; b.className = "boton-secundario"; b.textContent = "Importar desde CSV";
    const i = document.createElement("input"); i.type = "file"; i.id = "archivoCsvV27664"; i.accept = ".csv,text/csv,text/plain"; i.hidden = true;
    const p = document.createElement("p"); p.id = "estadoCsvV27664"; p.className = "ayuda-v203"; p.setAttribute("role", "status");
    ref.insertAdjacentElement("afterend", b); b.insertAdjacentElement("afterend", i); i.insertAdjacentElement("afterend", p);
    b.addEventListener("click", () => i.click());
    i.addEventListener("change", () => { const f = i.files && i.files[0]; if (f) cvArchivo(f); i.value = ""; });
  }

  function v64Instalar() { try { sdInstalar(); ohInstalar(); yoInstalar(); sgAyInstalar(); infInstalar(); cvInstalar(); } catch (e) { console.warn("[V27664]", e); } }
  window.MiServicioV27664 = { ohModo, ohLeer, yoDatos, rrResumenSemana, rrRecuerdo, sgDatos, ayDatos, infHTML, cvParsear, cvPreparar, cvAplicar, sdTono };

  /* 51 · V27665 · Foto propia de fondo · foto de perfil · nombre y lema de la app · pantalla de bienvenida
     Claves nuevas (solo de este dispositivo, NO van en las copias JSON): miServicio.fotoFondoV27665, miServicio.usarFotoFondoV27665, miServicio.avatarV27665,
     miServicio.nombreAppV27665, miServicio.lemaV27665, miServicio.bienvenidaV27665. Las fotos se reducen y se guardan como JPEG pequeño. */
  const FV_K = "miServicio.fotoVeloV27665", FT_K = "miServicio.fotoFondoV27665", FU_K = "miServicio.usarFotoFondoV27665", AV_K = "miServicio.avatarV27665", NA_K = "miServicio.nombreAppV27665", LE_K = "miServicio.lemaV27665", BV_K = "miServicio.bienvenidaV27665";
  const DATAURL_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
  function limpiarTxt(s, max) { return String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max); }
  function fotoLeer(k) { const v = ls(k); return v && v.length < 1500000 && DATAURL_RE.test(v) ? v : null; }
  function fotoGuardar(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function fotoProcesar(file, lado, cuadrada) {
    return new Promise((res, rej) => {
      if (!file || !/^image\//.test(file.type || "")) return rej(new Error("Ese archivo no es una imagen."));
      if (file.size > 30 * 1024 * 1024) return rej(new Error("La imagen es demasiado grande."));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        try {
          const sw = img.naturalWidth, sh = img.naturalHeight; if (!sw || !sh) throw new Error("Imagen vacía.");
          let sx = 0, sy = 0, cw = sw, ch = sh, w, h;
          if (cuadrada) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; cw = ch = m; w = h = Math.min(lado, m); }
          else { const k = Math.min(1, lado / Math.max(sw, sh)); w = Math.max(1, Math.round(sw * k)); h = Math.max(1, Math.round(sh * k)); }
          const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.drawImage(img, sx, sy, cw, ch, 0, 0, w, h);
          let out = ""; for (const q of [.82, .68, .5]) { out = cv.toDataURL("image/jpeg", q); if (out.length < (cuadrada ? 110000 : 420000)) break; }
          res(out);
        } catch (e) { rej(e); } finally { URL.revokeObjectURL(url); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("No se pudo leer la imagen.")); };
      img.src = url;
    });
  }

  /* --- Foto de perfil en el círculo de la cabecera --- */
  let avUlt = "\u0000";
  function avAplicar() {
    const b = $("abrirAjustesV260"), v = fotoLeer(AV_K);
    const marca = (v ? v.length + v.slice(-20) : "") + "|" + (b ? 1 : 0) + "|" + (!!$("previaAvatarV27665")); if (marca === avUlt) return; avUlt = marca;
    if (b) {
      b.classList.toggle("avatar-foto-v27665", !!v);
      if (v) { b.style.setProperty("background-image", 'url("' + v + '")', "important"); b.style.setProperty("background-size", "cover", "important"); b.style.setProperty("background-position", "center", "important"); b.style.setProperty("background-repeat", "no-repeat", "important"); }
      else ["background-image", "background-size", "background-position", "background-repeat"].forEach(k => b.style.removeProperty(k));
    }
    const p = $("previaAvatarV27665"); if (p) { p.style.backgroundImage = v ? 'url("' + v + '")' : ""; p.classList.toggle("tiene", !!v); }
    const q = $("quitarAvatarV27665"); if (q && q.hidden !== !v) q.hidden = !v;
  }

  /* --- Nombre y lema --- */
  function nlAplicar() {
    const n = limpiarTxt(ls(NA_K), 20), l = limpiarTxt(ls(LE_K), 120);
    const nom = n || "Mi Servicio";
    if (document.title !== nom) document.title = nom;
    const m = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m && m.getAttribute("content") !== nom) m.setAttribute("content", nom);
    const c = document.querySelector("#cargaV201 strong"); if (c && c.textContent !== nom) c.textContent = nom;
    const s = $("saludoDinamicoV195"); if (s) { if (l) { if (s.getAttribute("data-lema") !== l) s.setAttribute("data-lema", l); } else if (s.hasAttribute("data-lema")) s.removeAttribute("data-lema"); }
  }

  /* --- Foto propia como fondo de Historial y Estadísticas --- */
  function ftVelo() { const n = parseInt(ls(FV_K), 10); return Number.isFinite(n) ? Math.max(0, Math.min(70, n)) : 30; }
  function ftModo() { return ls(FU_K) === "si" && !!fotoLeer(FT_K); }
  function ftPintarAjustes() {
    const v = fotoLeer(FT_K), u = $("usarFotoEscenaV27665"), p = $("previaFotoEscenaV27665"), q = $("quitarFotoEscenaV27665");
    if (u) { if (u.disabled !== !v) u.disabled = !v; const ch = !!v && ls(FU_K) === "si"; if (u.checked !== ch) u.checked = ch; }
    if (p) { const bg = v ? 'url("' + v + '")' : ""; if (p.style.backgroundImage !== bg) p.style.backgroundImage = bg; p.classList.toggle("tiene", !!v); }
    if (q && q.hidden !== !v) q.hidden = !v;
    const r = $("veloFotoV27665"), t = $("veloValV27665"); if (r) { if (r.value !== String(ftVelo())) r.value = String(ftVelo()); if (r.disabled !== !v) r.disabled = !v; } if (t && t.textContent !== ftVelo() + " %") t.textContent = ftVelo() + " %";
  }

  /* --- Pantalla de bienvenida --- */
  function bvActiva() { return ls(BV_K) !== "no"; }
  function bvCerrar() {
    const o = $("bienvenidaV27665"); if (!o || o.classList.contains("bv-sale")) return;
    o.classList.add("bv-sale"); setTimeout(() => { try { o.remove(); } catch (e) {} }, movReducido() ? 60 : 520);
  }
  function bvMostrar(forzar) {
    if ($("bienvenidaV27665")) return;
    if (!forzar) {
      if (!bvActiva() || /[?&]accion=/.test(location.search)) return;
      try { if (sessionStorage.getItem("miServicio.bvVistaV27665")) return; sessionStorage.setItem("miServicio.bvVistaV27665", "1"); } catch (e) {}
    }
    const h = new Date().getHours(), n = nombreSaludoV260(), app = limpiarTxt(ls(NA_K), 20) || "Mi Servicio", lema = limpiarTxt(ls(LE_K), 120), av = fotoLeer(AV_K);
    const pj = estado.preferencias && estado.preferencias.personajeProgreso, src = !av && ESG[pj] ? esgSrc(pj) : "";
    const o = document.createElement("div"); o.id = "bienvenidaV27665"; o.dataset.franja = vsFranja(h); o.setAttribute("role", "status"); o.setAttribute("aria-label", "Bienvenida");
    o.innerHTML = '<div class="bv-aro"><i class="bv-luz"></i><div class="bv-foto"></div></div><p class="bv-saludo"></p><h2 class="bv-app"></h2><p class="bv-lema"></p>';
    o.querySelector(".bv-saludo").textContent = (h < 12 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches") + (n ? ", " + n : "");
    o.querySelector(".bv-app").textContent = app; const L = o.querySelector(".bv-lema"); if (lema) L.textContent = lema; else L.remove();
    const f = o.querySelector(".bv-foto");
    if (av) f.style.backgroundImage = 'url("' + av + '")';
    else { const i = document.createElement("img"); i.alt = ""; i.decoding = "async"; i.draggable = false; i.src = src || "./icon-apple.png"; f.appendChild(i); }
    document.body.appendChild(o);
    const fin = () => { window.removeEventListener("pointerdown", fin, true); window.removeEventListener("keydown", fin, true); bvCerrar(); };
    window.addEventListener("pointerdown", fin, true); window.addEventListener("keydown", fin, true);
    setTimeout(fin, movReducido() ? 1100 : 2000);
  }

  /* --- Ajustes: crea los controles --- */
  function v65Ajustes() {
    const ref = $("nombreSaludoV260"), g = ref && ref.closest(".grupo-formulario");
    if (g && !$("personalV27665")) {
      const d = document.createElement("div"); d.id = "personalV27665"; d.className = "grupo-formulario personal-v27665";
      d.innerHTML =
        '<span class="titulo-campo">Tu foto</span><div class="av-fila-v27665"><i id="previaAvatarV27665" class="av-previa-v27665" aria-hidden="true">MS</i><div class="av-botones-v27665"><button type="button" id="elegirAvatarV27665" class="boton-secundario">Elegir foto…</button><button type="button" id="quitarAvatarV27665" class="boton-secundario" hidden>Quitar</button></div></div>' +
        '<input id="archivoAvatarV27665" type="file" accept="image/*" hidden><p id="estadoAvatarV27665" class="ayuda-fondo-clima-v260" role="status">Sustituye las iniciales «MS» de la cabecera. Se guarda solo en este dispositivo.</p>' +
        '<label class="titulo-campo" for="nombreAppV27665">Nombre de tu app (opcional)</label><input id="nombreAppV27665" type="text" class="campo" maxlength="20" autocomplete="off" placeholder="Mi Servicio">' +
        '<label class="titulo-campo" for="lemaV27665">Tu lema (opcional)</label><input id="lemaV27665" type="text" class="campo" maxlength="120" autocomplete="off" placeholder="Una frase tuya">' +
        '<p class="ayuda-fondo-clima-v260">El nombre sale en la pestaña, en la bienvenida y al cargar; el lema, junto al saludo de Inicio. El nombre del icono en la pantalla de inicio solo cambia si vuelves a añadir la app.</p>' +
        '<label class="fondo-clima-opcion-v260"><input id="bienvenidaCheckV27665" type="checkbox"><span>Pantalla de bienvenida al abrir la app</span></label>' +
        '<button type="button" id="verBienvenidaV27665" class="boton-secundario">Ver la bienvenida ahora</button>';
      g.insertAdjacentElement("afterend", d);
      const est = $("estadoAvatarV27665"), msg = t => { est.textContent = t; };
      $("elegirAvatarV27665").addEventListener("click", () => $("archivoAvatarV27665").click());
      $("archivoAvatarV27665").addEventListener("change", async e => {
        const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
        try { const v = await fotoProcesar(f, 256, true); if (!fotoGuardar(AV_K, v)) return msg("No se pudo guardar la foto (poco espacio). Prueba con otra."); avAplicar(); msg("Foto de perfil guardada ✓"); }
        catch (er) { msg((er && er.message) || "No se pudo usar esa imagen."); }
      });
      $("quitarAvatarV27665").addEventListener("click", () => { lsDel(AV_K); avAplicar(); msg("Foto quitada."); });
      const na = $("nombreAppV27665"), le = $("lemaV27665"); na.value = limpiarTxt(ls(NA_K), 20); le.value = limpiarTxt(ls(LE_K), 120);
      na.addEventListener("input", () => { const v = limpiarTxt(na.value, 20); if (v) lsSet(NA_K, v); else lsDel(NA_K); nlAplicar(); });
      le.addEventListener("input", () => { const v = limpiarTxt(le.value, 120); if (v) lsSet(LE_K, v); else lsDel(LE_K); nlAplicar(); });
      const bc = $("bienvenidaCheckV27665"); bc.checked = bvActiva(); bc.addEventListener("change", () => lsSet(BV_K, bc.checked ? "si" : "no"));
      $("verBienvenidaV27665").addEventListener("click", () => bvMostrar(true));
      avAplicar();
    }
    const z = $("escenaTamanoDatosV27660");
    if (z && !$("fotoEscenaV27665")) {
      const d = document.createElement("div"); d.id = "fotoEscenaV27665"; d.className = "foto-escena-v27665";
      d.innerHTML =
        '<span class="titulo-campo">Tu foto como fondo</span><div class="av-fila-v27665"><i id="previaFotoEscenaV27665" class="foto-previa-v27665" aria-hidden="true"></i><div class="av-botones-v27665"><button type="button" id="elegirFotoEscenaV27665" class="boton-secundario">Elegir foto…</button><button type="button" id="quitarFotoEscenaV27665" class="boton-secundario" hidden>Quitar</button></div></div>' +
        '<input id="archivoFotoEscenaV27665" type="file" accept="image/*" hidden>' +
        '<label class="titulo-campo" for="veloFotoV27665">Suavizar la foto para leer mejor: <span id="veloValV27665">30 %</span></label><input id="veloFotoV27665" type="range" min="0" max="70" step="5" value="30" disabled>' +
        '<label class="fondo-clima-opcion-v260"><input id="usarFotoEscenaV27665" type="checkbox" disabled><span>Usar mi foto en lugar del personaje</span></label>' +
        '<p id="estadoFotoEscenaV27665" class="ayuda-fondo-clima-v260" role="status">Se ve con «Escena en Historial y Estadísticas» activada, en grande o en pequeño. Se guarda solo en este dispositivo.</p>';
      z.insertAdjacentElement("afterend", d);
      const est = $("estadoFotoEscenaV27665"), msg = t => { est.textContent = t; };
      $("elegirFotoEscenaV27665").addEventListener("click", () => $("archivoFotoEscenaV27665").click());
      $("archivoFotoEscenaV27665").addEventListener("change", async e => {
        const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
        try {
          const v = await fotoProcesar(f, 1100, false); if (!fotoGuardar(FT_K, v)) return msg("No se pudo guardar la foto (poco espacio). Prueba con otra más pequeña.");
          lsSet(FU_K, "si"); lsSet(ED_K, "si"); const c = $("activarEscenaDatosV27660"); if (c) c.checked = true;
          ftPintarAjustes(); edPintar(); msg("Foto guardada ✓ Ya la verás en Historial y Estadísticas.");
        } catch (er) { msg((er && er.message) || "No se pudo usar esa imagen."); }
      });
      $("quitarFotoEscenaV27665").addEventListener("click", () => { lsDel(FT_K); lsDel(FU_K); ftPintarAjustes(); edPintar(); msg("Foto quitada. Vuelve tu personaje."); });
      $("veloFotoV27665").addEventListener("input", e => { lsSet(FV_K, String(e.target.value)); $("veloValV27665").textContent = e.target.value + " %"; edPintar(); });
      $("usarFotoEscenaV27665").addEventListener("change", e => { lsSet(FU_K, e.target.checked ? "si" : "no"); edPintar(); });
      ftPintarAjustes();
    }
  }
  function v65Instalar() {
    try { v65Ajustes(); avAplicar(); nlAplicar(); rzInstalar(); } catch (e) { console.warn("[V27665]", e); }
    if (window.__v65) return; window.__v65 = 1;
    setTimeout(() => { try { bvMostrar(false); } catch (e) { console.warn("[V27665 bienvenida]", e); } }, 60);
  }
  /* --- Reposo: pausa las animaciones decorativas tras 45 s sin tocar la pantalla (ahorra batería); se reanudan al tocar --- */
  const RZ = { t: 0, ms: 45000, ult: 0 };
  function rzReposo() { document.documentElement.classList.add("reposo-v27665"); }
  function rzDespertar() {
    const ahora = Date.now(), h = document.documentElement;
    if (ahora - RZ.ult < 700 && !h.classList.contains("reposo-v27665")) return; RZ.ult = ahora;
    if (h.classList.contains("reposo-v27665")) h.classList.remove("reposo-v27665");
    clearTimeout(RZ.t); RZ.t = setTimeout(rzReposo, RZ.ms);
  }
  function rzInstalar() {
    if (window.__rzV27665) return; window.__rzV27665 = 1;
    ["pointerdown", "touchstart", "keydown", "scroll", "wheel", "mousemove"].forEach(ev => window.addEventListener(ev, rzDespertar, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) rzDespertar(); });
    rzDespertar();
  }
  window.MiServicioV27665 = { rpReposo: rzReposo, rpDespertar: rzDespertar, rpConfig: ms => { RZ.ms = ms; rzDespertar(); }, fotoProcesar, fotoLeer, ftModo, bvMostrar, bvCerrar, nlAplicar, avAplicar };

  /* 52 · V27666 · Ajustes: «Personalizar» ordenado en subgrupos con título (solo mueve y rotula; no toca ids, claves ni datos) */
  const SG_GRUPOS = [
    ["aspecto", "Aspecto", [".modo-color-v27627", ".estilo-superficies-v264", "#temasV269", ".selector-ambiente-v260", ".aj-sub-v27648:not([class*=modo-color]):not([class*=estilo-superficies]):not(#temasV269):not([class*=selector-ambiente]):not([class*=estacion-viva]):not([class*=recordatorio]):not([class*=aviso-cal]):not([class*=gestos]):not([class*=inicio-]):not([class*=secciones]):not([class*=texto-]):not([class*=concentracion]):not([class*=lado-fab]):not([class*=descanso])", ".texto-v27645", ".estacion-viva-v27628"]],
    ["inicio", "Inicio y Registrar", [".inicio-v27636", ".secciones-v27647", ".concentracion-v27645", ".lado-fab-v27653", ".descanso-v27651"]],
    ["avisos", "Avisos, sonido y gestos", [".recordatorio-v27631", ".aviso-cal-v27643", ".gestos-v27633"]],
    ["personal", "Gráficos y personal", ["details.personalizar-grupo-v260", ".aj-restablecer-v27649"]]
  ];
  function sgOrdenarAjustes() {
    return; // Sin subcategorías de personalización.
    const cuerpo = document.querySelector("#aparienciaV201 .apariencia-cuerpo-v201"); if (!cuerpo) return;
    const deseado = [], usados = new Set();
    SG_GRUPOS.forEach(g => {
      const cabId = "ajSub" + g[0] + "V27666";
      let cab = $(cabId);
      if (!cab) { cab = document.createElement("p"); cab.id = cabId; cab.className = "aj-subgrupo-v27666"; cab.textContent = g[1]; }
      const items = [];
      g[2].forEach(sel => cuerpo.querySelectorAll(":scope > " + sel).forEach(e => { if (!usados.has(e)) { usados.add(e); items.push(e); } }));
      if (items.length) deseado.push(cab, ...items);
    });
    [...cuerpo.children].forEach(e => { if (!usados.has(e) && !e.classList.contains("aj-subgrupo-v27666")) deseado.push(e); });
    const actual = [...cuerpo.children];
    if (actual.length === deseado.length && deseado.every((e, i) => actual[i] === e)) return;
    deseado.forEach(e => cuerpo.appendChild(e));
  }
  function v66Instalar() { try { sgOrdenarAjustes(); } catch (e) {} }
  window.MiServicioV27666 = { sgOrdenarAjustes };

  /* 53 · V27667 · Cápsula del tiempo: nota sellada para tu yo del futuro (solo en este dispositivo; no entra en las copias JSON) */
  const TC_K = "miServicio.capsulasV27667", TC_MAX = 20, TC_TXT = 600;
  function tcLeer() {
    let a = []; try { a = JSON.parse(ls(TC_K) || "[]"); } catch (e) { a = []; }
    if (!Array.isArray(a)) return [];
    return a.filter(c => c && typeof c.id === "string" && /^\d{4}-\d{2}-\d{2}$/.test(String(c.creada)) && /^\d{4}-\d{2}-\d{2}$/.test(String(c.abre)) && typeof c.texto === "string")
      .map(c => ({ id: c.id, creada: c.creada, abre: c.abre, texto: c.texto.slice(0, TC_TXT), abierta: /^\d{4}-\d{2}-\d{2}$/.test(String(c.abierta || "")) ? c.abierta : "" })).slice(0, TC_MAX);
  }
  function tcGuardar(a) { return lsSet(TC_K, JSON.stringify(a.slice(0, TC_MAX))); }
  function tcFechaLarga(iso) { const d = deISO(iso); return d.getDate() + " de " + MESES_L[d.getMonth()] + " de " + d.getFullYear(); }
  function tcDiasHasta(iso, hoy) { const a = deISO(fechaISO(hoy || new Date())), b = deISO(iso); return Math.round((b - a) / 86400000); }
  function tcSumar(iso, n, tipo) { const d = deISO(iso); if (tipo === "d") d.setDate(d.getDate() + n); else { const dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const ult = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(dia, ult)); } return fechaISO(d); }
  function tcSellar(texto, abre, hoy) {
    texto = String(texto || "").replace(/\s+/g, " ").trim().slice(0, TC_TXT);
    const creada = fechaISO(hoy || new Date()), a = tcLeer();
    if (!texto) return { ok: false, motivo: "texto" };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(abre)) || abre <= creada) return { ok: false, motivo: "fecha" };
    if (a.length >= TC_MAX) return { ok: false, motivo: "lleno" };
    a.push({ id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), creada, abre, texto, abierta: "" });
    return tcGuardar(a) ? { ok: true } : { ok: false, motivo: "guardar" };
  }
  function tcCifras(c, hoy) {
    const fin = fechaISO(hoy || new Date()); let t = 0, n = 0; const dias = new Map();
    registros().forEach(r => { const f = String(r.fecha).slice(0, 10), m = Math.max(0, Number(r.minutos) || 0); if (f >= c.creada && f <= fin && m > 0) { t += m; n++; dias.set(f, (dias.get(f) || 0) + m); } });
    let mj = null; dias.forEach((v, f) => { if (!mj || v > mj[1]) mj = [f, v]; });
    return { total: t, regs: n, dias: dias.size, mejor: mj };
  }
  function tcPendientes(hoy) { const h = fechaISO(hoy || new Date()); return tcLeer().filter(c => !c.abierta && c.abre <= h); }
  function tcCerrar(marcarId) {
    const o = $("capsulaV27667"); if (!o) return;
    if (marcarId) { const a = tcLeer(), c = a.find(x => x.id === marcarId); if (c && !c.abierta) { c.abierta = fechaISO(new Date()); tcGuardar(a); } }
    o.classList.add("tc-sale"); setTimeout(() => { o.remove(); tcPintar(); tcMostrar(); }, movReducido() ? 150 : 450);
  }
  function tcAbrir(c, releer) {
    if ($("capsulaV27667")) return;
    const cif = tcCifras(c), dias = Math.max(1, Math.round((deISO(fechaISO(new Date())) - deISO(c.creada)) / 86400000));
    const lapso = dias >= 60 ? "hace " + Math.round(dias / 30.4) + " meses" : "hace " + dias + (dias === 1 ? " día" : " días");
    const o = document.createElement("div"); o.id = "capsulaV27667"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Cápsula del tiempo");
    let cifras = "";
    if (cif.total > 0) {
      cifras = '<div class="tc-cifras"><div><b>' + rvEsc(v8Hm(cif.total)) + '</b><span>de servicio desde entonces</span></div><div><b>' + cif.dias + '</b><span>' + (cif.dias === 1 ? "día con actividad" : "días con actividad") + '</span></div>' +
        (cif.mejor ? '<div><b>' + rvEsc(v8Hm(cif.mejor[1])) + '</b><span>tu mejor día · ' + rvEsc(tcFechaLarga(cif.mejor[0]).replace(/ de \d{4}$/, "")) + '</span></div>' : "") + '</div>';
    } else cifras = '<p class="tc-vacio">Aún no hay registros desde que la sellaste.</p>';
    o.innerHTML = '<div class="tc-sello" aria-hidden="true"><i class="tc-aro"></i><span>⏳</span></div><p class="tc-pre">Te escribiste esto ' + rvEsc(lapso) + '</p><blockquote class="tc-nota"></blockquote><p class="tc-fecha">Sellada el ' + rvEsc(tcFechaLarga(c.creada)) + '</p>' + cifras + '<button type="button" class="tc-cerrar boton-guardar" id="cerrarCapsulaV27667">' + (releer ? "Cerrar" : "Guardar y cerrar") + '</button>';
    o.querySelector(".tc-nota").textContent = c.texto;
    document.body.appendChild(o);
    const b = $("cerrarCapsulaV27667"); b.addEventListener("click", () => tcCerrar(releer ? null : c.id)); try { b.focus({ preventScroll: true }); } catch (e) {}
  }
  function tcMostrar() {
    if ($("capsulaV27667") || /[?&]accion=/.test(location.search)) return;
    if ($("bienvenidaV27665")) { setTimeout(tcMostrar, 800); return; }
    const p = tcPendientes(); if (p.length) tcAbrir(p[0], false);
  }
  function tcPintar() {
    const d = $("capsulaAjV27667"); if (!d) return;
    const a = tcLeer(), hoy = fechaISO(new Date()), firma = JSON.stringify(a) + hoy;
    const res = d.querySelector(".aj-resumen-v27629"); const sel = a.filter(c => !c.abierta).length;
    const rt = !a.length ? "ninguna" : sel + (sel === 1 ? " sellada" : " selladas"); if (res && res.textContent !== rt) res.textContent = rt;
    const l = $("listaCapsulasV27667"); if (!l || l.dataset.firma === firma) return; l.dataset.firma = firma;
    l.textContent = "";
    a.slice().sort((x, y) => x.abre < y.abre ? -1 : 1).forEach(c => {
      const f = document.createElement("div"); f.className = "tc-fila"; f.dataset.id = c.id;
      const dd = tcDiasHasta(c.abre), txt = c.abierta ? "Abierta el " + tcFechaLarga(c.abierta) : dd <= 0 ? "Lista para abrir" : "Se abre el " + tcFechaLarga(c.abre) + " (" + (dd === 1 ? "mañana" : "faltan " + dd + " días") + ")";
      const s = document.createElement("span"); s.className = "tc-estado"; s.textContent = (c.abierta ? "📖 " : dd <= 0 ? "✉️ " : "🔒 ") + txt; f.appendChild(s);
      const bs = document.createElement("div"); bs.className = "tc-botones";
      if (c.abierta || dd <= 0) { const r = document.createElement("button"); r.type = "button"; r.className = "boton-secundario"; r.textContent = c.abierta ? "Releer" : "Abrir"; r.addEventListener("click", () => tcAbrir(c, !!c.abierta)); bs.appendChild(r); }
      const x = document.createElement("button"); x.type = "button"; x.className = "boton-secundario"; x.textContent = "Eliminar";
      x.addEventListener("click", () => { if (!window.confirm(c.abierta ? "¿Eliminar esta cápsula?" : "¿Eliminar esta cápsula sin abrirla? No se puede recuperar.")) return; tcGuardar(tcLeer().filter(z => z.id !== c.id)); tcPintar(); });
      bs.appendChild(x); f.appendChild(bs); l.appendChild(f);
    });
  }
  function tcAjustes() {
    return; /* V27690: la Cápsula del tiempo ya no aparece en Ajustes (las ya selladas siguen abriéndose en su fecha) */
    const v = $("vista-ajustes"); if (!v || $("capsulaAjV27667")) return;
    const d = document.createElement("details"); d.id = "capsulaAjV27667"; d.className = "ajustes-acordeon-v179 tc-aj";
    d.innerHTML = '<summary><span class="ajustes-acordeon-icono" aria-hidden="true">⏳</span><span class="ajustes-acordeon-titulo">Cápsula del tiempo</span><small class="aj-resumen-v27629"></small><span class="ajustes-acordeon-flecha" aria-hidden="true">›</span></summary>' +
      '<div class="tc-cuerpo"><p class="ayuda-fondo-clima-v260">Escribe una nota para tu yo del futuro. Queda sellada y no se puede leer hasta el día elegido; entonces se abre con tus cifras de ese tiempo. Se guarda solo en este dispositivo y no entra en las copias de seguridad.</p>' +
      '<label class="titulo-campo" for="textoCapsulaV27667">Tu nota</label><textarea id="textoCapsulaV27667" class="campo" rows="4" maxlength="' + TC_TXT + '" placeholder="Hoy me siento… Dentro de un tiempo quiero recordar…"></textarea>' +
      '<small id="contadorCapsulaV27667" class="ayuda-fondo-clima-v260">0 / ' + TC_TXT + '</small>' +
      '<label class="titulo-campo" for="plazoCapsulaV27667">Se abrirá</label><select id="plazoCapsulaV27667" class="campo"><option value="1m">Dentro de 1 mes</option><option value="3m">Dentro de 3 meses</option><option value="6m" selected>Dentro de 6 meses</option><option value="12m">Dentro de 1 año</option><option value="otra">Elegir una fecha…</option></select>' +
      '<input type="date" id="fechaCapsulaV27667" class="campo" hidden aria-label="Fecha de apertura">' +
      '<button type="button" id="sellarCapsulaV27667" class="boton-guardar">Sellar cápsula</button><p id="estadoCapsulaV27667" class="ayuda-fondo-clima-v260" role="status" aria-live="polite"></p>' +
      '<div id="listaCapsulasV27667" class="tc-lista"></div></div>';
    const ref = $("etiquetasAjV27654") || $("sincronizacionDetalleV260"); if (ref) v.insertBefore(d, ref); else v.appendChild(d);
    const ta = $("textoCapsulaV27667"), sl = $("plazoCapsulaV27667"), fe = $("fechaCapsulaV27667"), es = $("estadoCapsulaV27667");
    ta.addEventListener("input", () => { $("contadorCapsulaV27667").textContent = ta.value.length + " / " + TC_TXT; });
    sl.addEventListener("change", () => { fe.hidden = sl.value !== "otra"; if (!fe.hidden) fe.min = tcSumar(fechaISO(new Date()), 1, "d"); });
    $("sellarCapsulaV27667").addEventListener("click", () => {
      const hoy = fechaISO(new Date()); let abre;
      if (sl.value === "otra") abre = fe.value; else abre = tcSumar(hoy, parseInt(sl.value, 10), "m");
      const r = tcSellar(ta.value, abre);
      if (!r.ok) { es.textContent = r.motivo === "texto" ? "Escribe primero tu nota." : r.motivo === "fecha" ? "Elige una fecha posterior a hoy." : r.motivo === "lleno" ? "Ya tienes " + TC_MAX + " cápsulas; elimina alguna." : "No se pudo guardar en este dispositivo."; return; }
      es.textContent = "Cápsula sellada. Se abrirá el " + tcFechaLarga(abre) + "."; ta.value = ""; $("contadorCapsulaV27667").textContent = "0 / " + TC_TXT; tcPintar();
    });
    tcPintar();
  }
  function v67Instalar() {
    try { tcAjustes(); tcPintar(); } catch (e) {}
    if (window.__tcV27667) return; window.__tcV27667 = 1;
    setTimeout(tcMostrar, 1200);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(tcMostrar, 600); });
  }
  window.MiServicioV27667 = { tcLeer, tcSellar, tcPendientes, tcCifras, tcAbrir, tcMostrar };

  /* 54 · V27668 · Plan automático del objetivo (hoja desde Inicio) y «Pregúntale a tu app» (Estadísticas). Todo se calcula en el dispositivo con tus registros; no guarda nada. */
  const PA_TOPE = 360;
  function paCalcular(hoy, regs) {
    hoy = hoy || new Date();
    const ob = Math.round(objetivo()); if (!(ob > 0)) return { estado: "sinObjetivo" };
    const comp = Math.round(mesTotalCompu().comp), falta = ob - comp;
    if (falta <= 0) return { estado: "cumplido", ob, comp };
    const y = hoy.getFullYear(), m = hoy.getMonth(), ult = new Date(y, m + 1, 0).getDate(), desc = rdLeer(), dias = [];
    for (let d = hoy.getDate(); d <= ult; d++) { const f = new Date(y, m, d, 12); if (!desc.includes(f.getDay())) dias.push({ iso: fechaISO(f), wd: (f.getDay() + 6) % 7, d }); }
    if (!dias.length) return { estado: "sinDias", ob, comp, falta };
    const df = dfDatos(regs || registros(), hoy), patron = df.activos >= 6 && df.mx > 0;
    const intentos = patron ? [0.5, 0.01, 0] : [0];
    let bruto = null, tope = false;
    for (let ix = 0; ix < intentos.length; ix++) {
      const thr = intentos[ix], ultimo = ix === intentos.length - 1;
      const cand = dias.filter(x => !patron || thr === 0 || df.media[x.wd] >= thr * df.mx).map(x => ({ x, w: patron ? Math.max(df.media[x.wd], thr === 0 ? df.mx * 0.25 : 0) : 1 }));
      if (!cand.length) continue;
      let libres = cand.slice(), resto = falta; const fijo = [];
      for (let it = 0; it < 40 && libres.length && resto > 0.5; it++) {
        const sw = libres.reduce((a, c) => a + c.w, 0), sobre = libres.filter(c => resto * c.w / sw > PA_TOPE);
        if (!sobre.length) { libres.forEach(c => fijo.push({ x: c.x, v: resto * c.w / sw })); resto = 0; libres = []; break; }
        if (!ultimo) break;
        sobre.forEach(c => { fijo.push({ x: c.x, v: PA_TOPE }); resto -= PA_TOPE; }); libres = libres.filter(c => !sobre.includes(c));
      }
      if (resto > 0.5 && !ultimo) continue;
      if (resto > 0.5) tope = true;
      bruto = fijo; break;
    }
    const obj = Math.max(5, Math.round(Math.min(falta, PA_TOPE * bruto.length) / 5) * 5);
    const base = bruto.map(a => ({ x: a.x, k: Math.floor(a.v / 5), r: a.v / 5 - Math.floor(a.v / 5) }));
    let resto = Math.round(obj / 5) - base.reduce((a, b) => a + b.k, 0);
    base.slice().sort((a, b) => b.r - a.r).forEach(b => { if (resto > 0) { b.k++; resto--; } });
    const filas = base.filter(b => b.k > 0).map(b => ({ iso: b.x.iso, min: b.k * 5, hoy: b.x.d === hoy.getDate() }));
    filas.sort((a, b) => a.iso < b.iso ? -1 : 1);
    if (!filas.length) filas.push({ iso: dias[0].iso, min: 5, hoy: dias[0].d === hoy.getDate() });
    return { estado: "plan", ob, comp, falta, filas, patron, tope, total: filas.reduce((a, b) => a + b.min, 0) };
  }
  function paCerrar() { const o = $("planV27668"); if (!o) return; o.classList.remove("qr-entra"); setTimeout(() => { if (o.parentNode) o.remove(); }, movReducido() ? 0 : 200); }
  function paAbrir() {
    if ($("planV27668")) return;
    const P = paCalcular(), o = document.createElement("div"); o.id = "planV27668"; o.className = "qr-fondo";
    const h = document.createElement("div"); h.className = "qr-hoja"; h.setAttribute("role", "dialog"); h.setAttribute("aria-modal", "true"); h.setAttribute("aria-label", "Plan para tu objetivo");
    const ag = document.createElement("span"); ag.className = "qr-agarre"; ag.setAttribute("aria-hidden", "true"); const t = document.createElement("h3"); t.textContent = "Plan para tu objetivo"; h.append(ag, t);
    const dec = document.createElement("p"); dec.className = "pa-intro";
    const lista = document.createElement("div"); lista.className = "pa-lista";
    if (P.estado === "sinObjetivo") dec.textContent = "Aún no has fijado un objetivo mensual. Puedes hacerlo en Ajustes.";
    else if (P.estado === "cumplido") dec.textContent = "¡Objetivo del mes cumplido! Llevas " + v8Hm(P.comp) + " de " + v8Hm(P.ob) + ".";
    else if (P.estado === "sinDias") dec.textContent = "Te faltan " + v8Hm(P.falta) + ", pero ya no quedan días este mes fuera de tus días de descanso.";
    else {
      dec.textContent = "Te faltan " + v8Hm(P.falta) + " de " + v8Hm(P.ob) + ". Un reparto posible en " + P.filas.length + (P.filas.length === 1 ? " día" : " días") + (P.patron ? ", según los días en que sueles salir:" : " (todavía tengo pocos datos tuyos, así que reparto parejo):");
      let sem = "";
      P.filas.forEach(f => {
        const d = deISO(f.iso), lun = new Date(d); lun.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const k = fechaISO(lun);
        if (k !== sem) { sem = k; const c = document.createElement("p"); c.className = "pa-sem"; const hoyLun = new Date(); hoyLun.setDate(hoyLun.getDate() - ((hoyLun.getDay() + 6) % 7)); c.textContent = k === fechaISO(hoyLun) ? "Esta semana" : "Semana del " + lun.getDate() + " de " + MESES_L[lun.getMonth()]; lista.appendChild(c); }
        const r = document.createElement("div"); r.className = "pa-fila" + (f.hoy ? " pa-hoy" : "");
        const n = document.createElement("span"); n.textContent = (f.hoy ? "Hoy · " : "") + DIAS_L[d.getDay()] + " " + d.getDate(); const v = document.createElement("b"); v.textContent = v8Hm(f.min); r.append(n, v); lista.appendChild(r);
      });
      if (P.tope) { const a = document.createElement("p"); a.className = "pa-aviso"; a.textContent = "Ojo: con los días que quedan harían falta jornadas muy largas, así que el plan no llega a cubrirlo todo (" + v8Hm(P.total) + " de " + v8Hm(P.falta) + "). Quizá convenga ajustar el objetivo de este mes."; lista.appendChild(a); }
    }
    const nota = document.createElement("p"); nota.className = "pa-nota"; nota.textContent = "Es una sugerencia, no una obligación. Se recalcula cada vez que lo abres con lo que ya has registrado y respeta tus días de descanso.";
    const cb = document.createElement("button"); cb.type = "button"; cb.className = "qr-cancelar"; cb.textContent = "Cerrar";
    const sb = document.createElement("button"); sb.type = "button"; sb.className = "pa-boton-v27668 pa-sim-v27674"; sb.textContent = "¿Y si…? Probar escenarios ›"; sb.addEventListener("click", () => { paCerrar(); setTimeout(syAbrir, movReducido() ? 0 : 220); });
    h.append(dec, lista, nota, sb, cb); o.appendChild(h); document.body.appendChild(o); const t0 = Date.now();
    o.addEventListener("click", e => { if (e.target === o) { if (Date.now() - t0 > 400) paCerrar(); } else if (e.target.closest(".qr-cancelar")) paCerrar(); });
    document.addEventListener("keydown", function esc(e) { if (!$("planV27668")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { paCerrar(); document.removeEventListener("keydown", esc); } });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("qr-entra"))); h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {}
  }
  function paPintar() {
    const cab = document.querySelector("#seccionObjetivoInicioV260 .objetivo-cabecera > div"); if (!cab) return;
    let b = $("planObjetivoV27668");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "planObjetivoV27668"; b.className = "pa-boton-v27668"; b.hidden = true; b.textContent = "Ver plan para llegar ›"; b.addEventListener("click", () => window.MiServicioPlanEvolution ? window.MiServicioPlanEvolution.abrir() : paAbrir()); cab.appendChild(b); }
    const ver = (() => { try { const P = window.MiServicioPlanEvolution?.resumen(); if (P) return P.objetivo > 0 && P.actual < P.objetivo; const A = paCalcular(); return A.estado === "plan" || A.estado === "sinDias"; } catch (e) { return false; } })();
    if (b.hidden === ver) b.hidden = !ver;
  }

  /* --- Pregúntale a tu app --- */
  const PQ_MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const PQ_DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
  const pqN = x => String(x == null ? "" : x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[¿?¡!.,;:]/g, " ").replace(/\s+/g, " ").trim();
  const pqE = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function pqFmtFecha(iso) { const d = deISO(iso); return DIAS_L[d.getDay()] + " " + d.getDate() + " de " + MESES_L[d.getMonth()] + " de " + d.getFullYear(); }
  function pqPeriodo(q, hoy) {
    const y = hoy.getFullYear(), m = hoy.getMonth(), iso = (a, b, c) => fechaISO(new Date(a, b, c, 12)), mes = (a, b) => ({ desde: iso(a, b, 1), hasta: iso(a, b + 1, 0), et: MESES_L[new Date(a, b, 1).getMonth()] + " de " + new Date(a, b, 1).getFullYear() });
    let r;
    if (/\bhoy\b/.test(q)) return { desde: fechaISO(hoy), hasta: fechaISO(hoy), et: "hoy" };
    if (/\bayer\b/.test(q)) { const a = iso(y, m, hoy.getDate() - 1); return { desde: a, hasta: a, et: "ayer" }; }
    if (/semana pasada|semana anterior/.test(q)) { const l = new Date(y, m, hoy.getDate() - ((hoy.getDay() + 6) % 7) - 7, 12); return { desde: fechaISO(l), hasta: iso(l.getFullYear(), l.getMonth(), l.getDate() + 6), et: "la semana pasada" }; }
    if (/\besta semana\b/.test(q)) { const l = new Date(y, m, hoy.getDate() - ((hoy.getDay() + 6) % 7), 12); return { desde: fechaISO(l), hasta: fechaISO(hoy), et: "esta semana" }; }
    if (/mes pasado|mes anterior/.test(q)) return mes(y, m - 1);
    if (/(este|en el) mes|\bel mes\b/.test(q) && !/mejor mes/.test(q)) return { desde: iso(y, m, 1), hasta: fechaISO(hoy), et: "este mes" };
    if (/ano de servicio/.test(q)) { const a = /pasado|anterior/.test(q) ? (m >= 8 ? y - 1 : y - 2) : (m >= 8 ? y : y - 1); return { desde: iso(a, 8, 1), hasta: /pasado|anterior/.test(q) ? iso(a + 1, 7, 31) : fechaISO(hoy), et: "el año de servicio " + (a + 1) }; }
    if (/ano pasado|ano anterior/.test(q)) return { desde: iso(y - 1, 0, 1), hasta: iso(y - 1, 11, 31), et: "el año " + (y - 1) };
    if (/(este|en el) ano|\bel ano\b/.test(q) && !/mejor ano/.test(q)) return { desde: iso(y, 0, 1), hasta: fechaISO(hoy), et: "este año" };
    if ((r = q.match(/ultim[oa]s? (\d{1,3}) (dias|semanas|meses)/))) { const n = +r[1], d = new Date(y, m, hoy.getDate(), 12); if (r[2] === "dias") d.setDate(d.getDate() - n + 1); else if (r[2] === "semanas") d.setDate(d.getDate() - n * 7 + 1); else d.setMonth(d.getMonth() - n); return { desde: fechaISO(d), hasta: fechaISO(hoy), et: "los últimos " + n + " " + r[2] }; }
    const rm = q.match(new RegExp("\\b(" + PQ_MESES.concat(["setiembre"]).join("|") + ")(?: (?:de|del) (\\d{4}))?\\b"));
    if (rm) { const mi = rm[1] === "setiembre" ? 8 : PQ_MESES.indexOf(rm[1]); let a = rm[2] ? +rm[2] : (mi > m ? y - 1 : y); return mes(a, mi); }
    if ((r = q.match(/\b(20\d\d)\b/))) return { desde: r[1] + "-01-01", hasta: r[1] + "-12-31", et: "el año " + r[1] };
    return null;
  }
  function pqResponder(texto, hoy) {
    hoy = hoy || new Date();
    const q = pqN(texto); if (!q) return { ok: false, msg: "Escribe tu pregunta, por ejemplo: «¿cuántas horas llevo este año?»" };
    const todos = registros().filter(r => Number(r.minutos) > 0), per = pqPeriodo(q, hoy), et = [];
    let L = todos;
    if (per) { L = L.filter(r => { const f = String(r.fecha).slice(0, 10); return f >= per.desde && f <= per.hasta; }); et.push("Periodo: " + per.et); } else et.push("Periodo: todo el historial");
    const tipos = [...new Set(todos.map(r => r.tipo))];
    const ta = tipos.filter(t => { const n = pqN(nombreTipo(t)); return n && new RegExp("(^| )" + pqE(n) + "( |$)").test(q); });
    if (ta.length) { L = L.filter(r => ta.includes(r.tipo)); et.push("Actividad: " + ta.map(nombreTipo).join(", ")); }
    const comps = [...new Set(todos.map(r => String(r.companero || "").trim()).filter(Boolean))].sort((a, b) => b.length - a.length);
    const cm = comps.filter(c => new RegExp("(^| )" + pqE(pqN(c)) + "( |$)").test(q))[0];
    if (cm) { L = L.filter(r => pqN(r.companero) === pqN(cm)); et.push("Con: " + cm); }
    const mejorD = /mejor dia de la semana|que dia de la semana|dia de la semana/.test(q);
    const rd = !mejorD && q.match(/\b(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\b/);
    if (rd) { const w = PQ_DIAS.indexOf(rd[1].replace(/s$/, "")); if (w >= 0) { L = L.filter(r => deISO(r.fecha).getDay() === w); et.push("Solo " + rd[1].replace(/s?$/, "s")); } }
    const entendido = "Entendido como: " + et.join(" · ") + ".";
    const tot = L.reduce((a, r) => a + Number(r.minutos), 0), dias = new Set(L.map(r => String(r.fecha).slice(0, 10)));
    const vacio = () => ({ ok: true, msg: "No encuentro registros con esas condiciones.", extra: entendido });
    const grp = f => { const m = new Map(); L.forEach(r => { const k = f(r); m.set(k, (m.get(k) || 0) + Number(r.minutos)); }); let b = null; m.forEach((v, k) => { if (!b || v > b[1]) b = [k, v]; }); return b; };
    let mt;
    if (/con quien (mas|salgo|he salido|suelo)|companero mas|mas con quien/.test(q)) {
      const lc = L.filter(r => String(r.companero || "").trim()); if (!lc.length) return { ok: true, msg: "No hay registros con compañero en ese periodo.", extra: entendido };
      const m = new Map(); lc.forEach(r => { const k = String(r.companero).trim(); m.set(k, (m.get(k) || 0) + Number(r.minutos)); }); let b = null; m.forEach((v, k) => { if (!b || v > b[1]) b = [k, v]; });
      return { ok: true, msg: "Con quien más: " + b[0] + " (" + v8Hm(b[1]) + ").", extra: entendido };
    }
    if (/mejor mes/.test(q)) { if (!L.length) return vacio(); const b = grp(r => String(r.fecha).slice(0, 7)); const [a, mo] = b[0].split("-"); return { ok: true, msg: "Tu mejor mes fue " + MESES_L[+mo - 1] + " de " + a + " con " + v8Hm(b[1]) + ".", extra: entendido }; }
    if (mejorD) { if (!L.length) return vacio(); const b = grp(r => deISO(r.fecha).getDay()); const nombres = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]; return { ok: true, msg: "El día de la semana en que más registras es el " + nombres[b[0]] + " (" + v8Hm(b[1]) + " en total).", extra: entendido }; }
    if (/mejor dia/.test(q)) { if (!L.length) return vacio(); const b = grp(r => String(r.fecha).slice(0, 10)); return { ok: true, msg: "Tu mejor día fue el " + pqFmtFecha(b[0]) + " con " + v8Hm(b[1]) + ".", extra: entendido }; }
    if (/mejor semana/.test(q)) { if (!L.length) return vacio(); const b = grp(r => { const d = deISO(r.fecha); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fechaISO(d); }); return { ok: true, msg: "Tu mejor semana empezó el " + pqFmtFecha(b[0]) + " con " + v8Hm(b[1]) + ".", extra: entendido }; }
    if (/primer(o|a)? (registro|vez)|cuando empece/.test(q)) { if (!L.length) return vacio(); const f = L.map(r => String(r.fecha).slice(0, 10)).sort()[0]; return { ok: true, msg: "El primer registro es del " + pqFmtFecha(f) + ".", extra: entendido }; }
    if (/ultim(o|a) (registro|vez)/.test(q)) { if (!L.length) return vacio(); const f = L.map(r => String(r.fecha).slice(0, 10)).sort().pop(); return { ok: true, msg: "El último registro es del " + pqFmtFecha(f) + ".", extra: entendido }; }
    if (/cuantos dias|cuantas dias|dias (salgo|sali|he salido|con actividad|registr)|numero de dias/.test(q)) return { ok: true, msg: L.length ? dias.size + (dias.size === 1 ? " día con actividad." : " días con actividad.") : "0 días con actividad.", extra: entendido };
    if (/cuantos registros|cuantas veces|cuantas salidas|cuantas sesiones|cuantos servicios|cuantas actividades/.test(q)) return { ok: true, msg: L.length + (L.length === 1 ? " registro." : " registros."), extra: entendido };
    if (/media|promedio|por dia/.test(q)) { if (!L.length) return vacio(); return { ok: true, msg: "Media de " + v8Hm(Math.round(tot / dias.size)) + " por día con actividad (" + dias.size + (dias.size === 1 ? " día" : " días") + ").", extra: entendido }; }
    if (/cuantas horas|cuanto tiempo|cuantos minutos|horas|tiempo|minutos|total|llevo|he hecho|hice|acumul/.test(q)) return { ok: true, msg: L.length ? v8Hm(tot) + " en " + dias.size + (dias.size === 1 ? " día." : " días.") : "0 min: no hay registros con esas condiciones.", extra: entendido };
    return { ok: false, msg: "No he entendido esa pregunta. Puedo contestar sobre horas, días con actividad, número de registros, medias, mejor mes/día/semana, con quién sales más y primer o último registro, con periodos como «este mes», «el año pasado» u «octubre», y filtros por actividad, compañero o día de la semana." };
  }
  function pqPintar() { return; /* V27682: función quitada */ }
  function v68Instalar() { try { paPintar(); pqPintar(); } catch (e) { console.warn("[V27668]", e); } }
  window.MiServicioV27668 = { paCalcular, paAbrir, pqResponder };

  /* 55 · V27669 · Isla de actividad (píldora flotante: cronómetro en vivo y confirmación al guardar) y Mi cielo (tus días como estrellas). Solo lee datos; no guarda nada salvo el interruptor de la isla. */
  const IS_K = "miServicio.islaV27669", IS = { toast: null, t: 0, abierto: false };
  function isActiva() { return ls(IS_K) !== "0"; }
  function isCron() { try { const o = JSON.parse(ls("miServicio.cronometroV264") || "null"); return o && o.inicio > 0 ? o : null; } catch (e) { return null; } }
  function isFmt(ms) { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), x = t % 60; return h + ":" + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); }
  function isPon(el, prop, val) { if (el && el[prop] !== val) el[prop] = val; }
  function isIr(vista) { const b = document.querySelector('.nav-item[data-vista="' + vista + '"]'); if (b) b.click(); }
  function isCrear() {
    let e = $("islaV27669"); if (e) return e;
    e = document.createElement("div"); e.id = "islaV27669"; e.hidden = true;
    e.innerHTML = '<div class="is-caja"><button type="button" class="is-pildora" aria-expanded="false" aria-label="Actividad en curso"><span class="is-punto" aria-hidden="true"></span><span class="is-texto"></span><span class="is-tiempo"></span></button><div class="is-panel" hidden><p class="is-nombre"></p><div class="is-acciones"><button type="button" data-is="pausa" class="is-btn">⏸ Pausar</button><button type="button" data-is="terminar" class="is-btn is-fin">■ Terminar</button><button type="button" data-is="abrir" class="is-btn">Abrir</button></div></div></div><span class="is-anuncio" role="status" aria-live="polite"></span>';
    document.body.appendChild(e);
    e.querySelector(".is-pildora").addEventListener("click", () => { if (e.dataset.modo === "toast") { IS.toast = null; isPintar(); return; } IS.abierto = !IS.abierto; isPintar(); });
    e.querySelector(".is-acciones").addEventListener("click", ev => {
      const b = ev.target.closest("[data-is]"); if (!b) return; const a = b.dataset.is;
      if (a === "pausa") { const x = $("cronPausaV264"); if (x) x.click(); }
      else if (a === "terminar") { const x = $("cronTerminarV264"); if (x) x.click(); IS.abierto = false; isIr("registrar"); }
      else if (a === "abrir") { IS.abierto = false; isIr("registrar"); }
      setTimeout(isPintar, 120);
    });
    return e;
  }
  function isPintar() {
    const e = isCrear(), cr = isCron(), ahora = Date.now();
    if (IS.toast && IS.toast.hasta < ahora) IS.toast = null;
    const vr = $("vista-registrar"), enReg = !!vr && vr.classList.contains("activa");
    const tapado = !!document.querySelector("#cronInmersivoV27655,#capsulaV27667,#bienvenidaV27665,#cieloV27669,#wrappedV267") || document.body.classList.contains("ci-abierto-v27655");
    const modo = !isActiva() || tapado ? "" : IS.toast ? "toast" : (cr && !enReg) ? (cr.pausado ? "pausa" : "cron") : "";
    if (!modo) { if (!e.hidden) { e.hidden = true; e.dataset.modo = ""; } IS.abierto = false; return; }
    const nuevo = e.hidden; if (nuevo) { e.hidden = false; e.classList.remove("is-entra"); void e.offsetWidth; e.classList.add("is-entra"); }
    if (e.dataset.modo !== modo) e.dataset.modo = modo;
    const pil = e.querySelector(".is-pildora"), pan = e.querySelector(".is-panel");
    if (modo === "toast") { isPon(e.querySelector(".is-texto"), "textContent", IS.toast.txt); isPon(e.querySelector(".is-tiempo"), "textContent", IS.toast.sub || ""); IS.abierto = false; }
    else {
      let nom = "Cronómetro"; try { nom = frNombreTipo(cr.tipo); } catch (x) {}
      isPon(e.querySelector(".is-texto"), "textContent", nom); isPon(e.querySelector(".is-tiempo"), "textContent", isFmt((cr.pausado || ahora) - cr.inicio - (Number(cr.pausas) || 0)));
      isPon(e.querySelector(".is-nombre"), "textContent", (cr.pausado ? "En pausa · " : "En curso · ") + nom);
      isPon(e.querySelector('[data-is="pausa"]'), "textContent", cr.pausado ? "▶ Reanudar" : "⏸ Pausar");
    }
    const ab = IS.abierto && modo !== "toast"; if (pan.hidden === ab) pan.hidden = !ab;
    const ex = String(ab); if (pil.getAttribute("aria-expanded") !== ex) pil.setAttribute("aria-expanded", ex);
  }
  function isAvisar(txt, sub) {
    if (!isActiva()) return; IS.toast = { txt, sub, hasta: Date.now() + 3800 }; isPintar();
    const an = document.querySelector("#islaV27669 .is-anuncio"); if (an) an.textContent = txt + (sub ? ". " + sub : "");
    clearTimeout(IS.t); IS.t = setTimeout(isPintar, 3900);
  }
  function isAlGuardar(ev) {
    const r = ev && ev.detail && ev.detail.registro; if (!r || r.creadoEn !== r.modificadoEn) return;
    setTimeout(() => { let sub = ""; try { const p = Math.round(ivPctObjetivo() || 0); if (objetivo() > 0) sub = "Objetivo " + Math.min(p, 999) + "%"; } catch (e) {} isAvisar("✓ " + v8Hm(r.minutos) + " guardados", sub); }, 450);
  }
  function isAjuste() {
    if ($("islaActivaV27669")) return; const ref = $("sonidoV27664"), fila = ref && ref.closest("label"); if (!fila) return;
    const l = document.createElement("label"); l.className = fila.className; l.innerHTML = '<input type="checkbox" id="islaActivaV27669"> Isla de actividad: cronómetro y avisos flotantes arriba';
    fila.insertAdjacentElement("afterend", l); const c = l.querySelector("input"); c.checked = isActiva();
    c.addEventListener("change", () => { lsSet(IS_K, c.checked ? "1" : "0"); isPintar(); window.MiServicioRendimiento.revisar(); });
  }
  function isInstalar() {
    isAjuste(); isPintar();
    if (window.__isV27669) return; window.__isV27669 = 1;
    window.addEventListener("miServicio:registroGuardadoV188", isAlGuardar);
    visualCada("isla-cronometro",isPintar,1000,{alActivar:false,cuando:()=>isActiva()&&document.body.classList.contains("cronometro-activo-v264")&&!document.body.classList.contains("cronometro-pausado-v27642")&&!$("vista-registrar")?.classList.contains("activa")});
    const refrescar=()=>{if(!document.hidden){isPintar();window.MiServicioRendimiento.revisar()}};
    window.addEventListener("miServicio:cronometroVisualV277",refrescar);
    document.addEventListener("visibilitychange",refrescar);
    window.addEventListener("pageshow",refrescar);
    document.addEventListener("click",e=>{if(e.target.closest?.(".nav-item,#abrirAjustesV260"))setTimeout(refrescar,0)});
    let vistaIsla=document.querySelector(".vista.activa")?.id;
    const obsIsla=new MutationObserver(()=>{const v=document.querySelector(".vista.activa")?.id;if(v!==vistaIsla){vistaIsla=v;refrescar()}});
    document.querySelectorAll(".vista").forEach(v=>obsIsla.observe(v,{attributes:true,attributeFilter:["class"]}));
    // Preserve visibility when a full-screen overlay opens or closes.
    const modales="#cronInmersivoV27655,#capsulaV27667,#bienvenidaV27665,#cieloV27669,#wrappedV267";
    new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&n.matches?.(modales))))refrescar()}).observe(document.body,{childList:true});
  }

  /* --- Mi cielo --- */
  const CZ = { raf: 0, cv: null, w: 0, h: 0, dpr: 1, rango: "ano", datos: null, glow: {}, sel: null, t0: 0 };
  const CZ_COL = { ministerio: [138, 184, 255], ldc: [255, 143, 184], asambleas: [255, 211, 122], otras: [196, 163, 255] };
  function czRng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function czDatos(rango, hoy, regs) {
    hoy = hoy || new Date(); const y = hoy.getFullYear(), m = hoy.getMonth(), hasta0 = fechaISO(hoy);
    const todos = (regs || registros()).filter(r => Number(r.minutos) > 0 && /^\d{4}-\d{2}-\d{2}/.test(String(r.fecha)));
    let desde, hasta, et;
    if (rango === "mes") { desde = fechaISO(new Date(y, m, 1, 12)); hasta = fechaISO(new Date(y, m + 1, 0, 12)); et = MESES_L[m] + " de " + y; }
    else if (rango === "todo") { const f = todos.map(r => String(r.fecha).slice(0, 10)).sort()[0]; desde = f && f < hasta0 ? f : hasta0; hasta = hasta0; et = "todo tu historial"; }
    else { desde = y + "-01-01"; hasta = y + "-12-31"; et = String(y); }
    const mp = new Map();
    todos.forEach(r => { const f = String(r.fecha).slice(0, 10); if (f < desde || f > hasta) return; let d = mp.get(f); if (!d) { d = { f, min: 0, n: 0, tp: {} }; mp.set(f, d); } const mi = Number(r.minutos); d.min += mi; d.n++; d.tp[r.tipo] = (d.tp[r.tipo] || 0) + mi; });
    const dias = [...mp.values()].sort((a, b) => a.f < b.f ? -1 : 1); let tot = 0, maxMin = 0;
    dias.forEach(d => { d.tipo = Object.keys(d.tp).sort((a, b) => d.tp[b] - d.tp[a])[0]; tot += d.min; if (d.min > maxMin) maxMin = d.min; });
    let racha = 0, cur = 0;
    dias.forEach((d, i) => { cur = i && Math.round((deISO(d.f) - deISO(dias[i - 1].f)) / 86400000) === 1 ? cur + 1 : 1; if (cur > racha) racha = cur; });
    let x0 = desde, x1 = hasta; if (rango !== "mes" && dias.length >= 2) { x0 = dias[0].f; x1 = dias[dias.length - 1].f; }
    return { rango, desde, hasta, x0, x1, et, dias, tot, maxMin, racha };
  }
  function czAurora() { try { const o = objetivo(); return o > 0 && mesTotalCompu().comp >= o; } catch (e) { return false; } }
  function czSprite(col) { const k = col.join(","); if (CZ.glow[k]) return CZ.glow[k]; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.16, "rgba(" + col.join(",") + ",.95)"); r.addColorStop(.45, "rgba(" + col.join(",") + ",.28)"); r.addColorStop(1, "rgba(" + col.join(",") + ",0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return CZ.glow[k] = c; }
  function czPos(D) {
    const W = CZ.w, H = CZ.h, top = 130, bot = 96, a = deISO(D.x0).getTime(), b = deISO(D.x1).getTime(), span = Math.max(1, b - a);
    return D.dias.map(d => { const rg = czRng(parseInt(d.f.replace(/-/g, ""), 10)), t = (deISO(d.f).getTime() - a) / span; const x = W * (0.07 + 0.86 * t) + (rg() - .5) * 8, y = top + 18 + (H - top - bot - 36) * rg(); d.x = x; d.y = y; d.r = 1.7 + 3.8 * Math.sqrt(d.min / Math.max(1, D.maxMin)); d.ph = rg() * 6.28; return d; });
  }
  function czDibujar(t) {
    const c = CZ.cv; if (!c || !CZ.datos) return; const g = c.getContext("2d"), W = CZ.w, H = CZ.h, D = CZ.datos, red = movReducido();
    g.setTransform(CZ.dpr, 0, 0, CZ.dpr, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#040817"); bg.addColorStop(.55, "#0a1140"); bg.addColorStop(1, "#1b1650"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W * .5, H * .52); g.rotate(-.55); const lg = g.createLinearGradient(0, -H * .16, 0, H * .16); lg.addColorStop(0, "rgba(120,130,255,0)"); lg.addColorStop(.5, "rgba(160,150,255,.14)"); lg.addColorStop(1, "rgba(120,130,255,0)"); g.fillStyle = lg; g.fillRect(-W * 1.2, -H * .16, W * 2.4, H * .32); g.restore();
    const rb = czRng(7); for (let i = 0; i < 130; i++) { const x = rb() * W, y = rb() * H, r = .4 + rb() * 1.0, ph = rb() * 6.28; g.globalAlpha = (.25 + .3 * rb()) * (red ? 1 : .8 + .2 * Math.sin(t / 900 + ph)); g.fillStyle = "#cfd8ff"; g.fillRect(x, y, r, r); }
    g.globalAlpha = 1;
    if (czAurora()) {
      g.save(); g.globalCompositeOperation = "lighter"; const tt = red ? 3000 : t;
      for (let x = 0; x < W; x += 5) {
        const u = x / W, y0 = H * .16 + 20 * Math.sin(x / 85 + tt / 2200) + 10 * Math.sin(x / 31 + tt / 1300), hh = 90 + 70 * (Math.sin(x / 57 + tt / 1700) * .6 + Math.sin(x / 23 + tt / 900) * .4 + 1) / 2 * 1.4;
        const cr = Math.round(60 + 130 * Math.max(0, u - .55) * 2), cg = Math.round(255 - 90 * u), cb = Math.round(160 + 90 * u);
        const gr = g.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, "rgba(" + cr + "," + cg + "," + cb + ",0)"); gr.addColorStop(.35, "rgba(" + cr + "," + cg + "," + cb + ",.30)"); gr.addColorStop(1, "rgba(" + cr + "," + cg + "," + cb + ",0)");
        g.fillStyle = gr; g.fillRect(x, y0, 5, hh);
      }
      g.restore();
    }
    const P = D.dias;
    g.lineWidth = 1; for (let i = 1; i < P.length; i++) { if (Math.round((deISO(P[i].f) - deISO(P[i - 1].f)) / 86400000) !== 1) continue; g.strokeStyle = "rgba(190,205,255,.28)"; g.beginPath(); g.moveTo(P[i - 1].x, P[i - 1].y); g.lineTo(P[i].x, P[i].y); g.stroke(); }
    P.forEach(d => { const col = CZ_COL[d.tipo] || [235, 240, 255], sp = czSprite(col), tw = red ? 1 : .78 + .22 * Math.sin(t / 700 + d.ph), sz = d.r * 7 * (CZ.sel === d ? 1.5 : 1); g.globalAlpha = Math.min(1, tw); g.drawImage(sp, d.x - sz / 2, d.y - sz / 2, sz, sz); });
    g.globalAlpha = 1;
    if (!red) { const ciclo = 9000, k = (t % ciclo) / ciclo; if (k < .09) { const rg = czRng(Math.floor(t / ciclo) + 3), x0 = W * (.3 + .6 * rg()), y0 = H * (.12 + .2 * rg()), q = k / .09, L = 90; const x = x0 - q * 220, y = y0 + q * 110; const sg = g.createLinearGradient(x, y, x + L, y - L / 2); sg.addColorStop(0, "rgba(255,255,255," + (1 - q) + ")"); sg.addColorStop(1, "rgba(255,255,255,0)"); g.strokeStyle = sg; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y - L / 2); g.stroke(); } }
    if (CZ.sel) { const d = CZ.sel; g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 1; g.beginPath(); g.arc(d.x, d.y, d.r * 3.6 + 4, 0, 6.283); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,.62)"; g.font = "600 13px -apple-system,system-ui,sans-serif"; g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillText("Mi cielo · " + D.et + " · " + D.dias.length + (D.dias.length === 1 ? " estrella" : " estrellas") + (czAurora() ? " · aurora: objetivo cumplido" : ""), 16, H - 18);
  }
  function czBucle(t) { CZ.raf = 0; if (!$("cieloV27669")) return; if (!document.hidden && t - (CZ.ult || 0) >= 30) { CZ.ult = t; czDibujar(t); } if (!movReducido()) CZ.raf = requestAnimationFrame(czBucle); }
  function czResumen() {
    const D = CZ.datos, o = $("cieloV27669"); if (!o) return; const h = o.querySelector(".cz-sub");
    h.textContent = D.dias.length ? D.dias.length + (D.dias.length === 1 ? " estrella" : " estrellas") + " · " + v8Hm(D.tot) + " · racha más larga " + D.racha + (D.racha === 1 ? " día" : " días") : "Aún no hay estrellas en este periodo. Cada día que registres brillará aquí.";
    o.querySelector("canvas").setAttribute("aria-label", "Cielo con " + D.dias.length + " estrellas, una por cada día con actividad de " + D.et + ". " + h.textContent);
  }
  function czTamano() { const o = $("cieloV27669"); if (!o) return; const c = CZ.cv; CZ.dpr = Math.min(2, window.devicePixelRatio || 1); CZ.w = o.clientWidth; CZ.h = o.clientHeight; c.width = Math.round(CZ.w * CZ.dpr); c.height = Math.round(CZ.h * CZ.dpr); c.style.width = CZ.w + "px"; c.style.height = CZ.h + "px"; if (CZ.datos) czPos(CZ.datos); }
  function czRango(r) {
    CZ.rango = r; CZ.sel = null; CZ.datos = czDatos(r); czTamano(); czResumen(); const tip = $("cieloTipV27669"); if (tip) tip.hidden = true;
    document.querySelectorAll("#cieloV27669 [data-cz]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cz === r)));
    { const l = $("cieloListaV27669"); if (l && !l.hidden) czListaPintar(); }
    czDibujar(performance.now());
  }
  function czCerrar() { const o = $("cieloV27669"); if (!o) return; cancelAnimationFrame(CZ.raf); CZ.raf = 0; o.classList.add("cz-sale"); setTimeout(() => { if (o.parentNode) o.remove(); document.body.classList.remove("cz-abierto-v27669"); isPintar(); }, movReducido() ? 0 : 320); window.removeEventListener("resize", czTamanoEv); document.removeEventListener("keydown", czTecla); }
  function czTamanoEv() { czTamano(); czDibujar(performance.now()); }
  function czTecla(e) { if (e.key === "Escape") czCerrar(); }
  function czToque(ev) {
    const r = CZ.cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; let b = null, bd = 30 * 30;
    CZ.datos.dias.forEach(d => { const q = (d.x - x) ** 2 + (d.y - y) ** 2; if (q < bd) { bd = q; b = d; } });
    const tip = $("cieloTipV27669"); CZ.sel = b;
    if (!b) { tip.hidden = true; if (movReducido()) czDibujar(performance.now()); return; }
    const dt = deISO(b.f); tip.textContent = DIAS_L[dt.getDay()] + " " + dt.getDate() + " de " + MESES_L[dt.getMonth()] + " · " + v8Hm(b.min) + " · " + nombreTipo(b.tipo);
    tip.hidden = false; const w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(CZ.w - w - 8, b.x - w / 2)) + "px"; tip.style.top = Math.max(60, b.y - 46) + "px"; if (movReducido()) czDibujar(performance.now());
  }
  function czListaPintar() {
    const l = $("cieloListaV27669"); if (!l || !CZ.datos) return; l.textContent = "";
    const D = CZ.datos; if (!D.dias.length) { const p = document.createElement("p"); p.textContent = "Aún no hay días con actividad en este periodo."; l.appendChild(p); return; }
    const ul = document.createElement("ul"); D.dias.slice().reverse().forEach(d => { const li = document.createElement("li"), b = document.createElement("button"), dt = deISO(d.f); b.type = "button"; b.textContent = DIAS_L[dt.getDay()] + " " + dt.getDate() + " de " + MESES_L[dt.getMonth()] + " de " + dt.getFullYear() + " · " + v8Hm(d.min) + " · " + nombreTipo(d.tipo); b.addEventListener("click", () => { CZ.sel = d; czListaAlt(false); const tip = $("cieloTipV27669"); tip.textContent = b.textContent; tip.hidden = false; tip.style.left = Math.max(8, Math.min(CZ.w - tip.offsetWidth - 8, d.x - tip.offsetWidth / 2)) + "px"; tip.style.top = Math.max(60, d.y - 46) + "px"; czDibujar(performance.now()); }); li.appendChild(b); ul.appendChild(li); }); l.appendChild(ul);
  }
  function czListaAlt(forzar) {
    const l = $("cieloListaV27669"), b = document.querySelector("#cieloV27669 .cz-lista-btn"); if (!l || !b) return;
    const abrir = typeof forzar === "boolean" ? forzar : l.hidden; if (abrir) czListaPintar();
    l.hidden = !abrir; b.setAttribute("aria-expanded", String(abrir)); b.textContent = abrir ? "Ver cielo" : "Lista";
    if (abrir) { const f = l.querySelector("button"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }
  }
  function czCompartir() {
    const c = CZ.cv; if (!c) return; czDibujar(performance.now());
    c.toBlob(async bl => {
      if (!bl) return; const f = new File([bl], "mi-cielo.png", { type: "image/png" });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: "Mi cielo" }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "mi-cielo.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
  }
  function czAbrir(rango) {
    if ($("cieloV27669")) return; const o = document.createElement("div"); o.id = "cieloV27669"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Mi cielo");
    o.innerHTML = '<canvas></canvas><div class="cz-cab"><div><h2>Mi cielo</h2><p class="cz-sub"></p></div><div class="cz-botones"><button type="button" class="cz-lista-btn" aria-expanded="false" aria-controls="cieloListaV27669">Lista</button><button type="button" class="cz-x" aria-label="Cerrar">✕</button></div></div><div id="cieloListaV27669" class="cz-lista" role="region" aria-label="Días con actividad" hidden></div><div class="cz-seg" role="group" aria-label="Periodo"><button type="button" data-cz="mes" aria-pressed="false">Este mes</button><button type="button" data-cz="ano" aria-pressed="false">Este año</button><button type="button" data-cz="todo" aria-pressed="false">Todo</button></div><div id="cieloTipV27669" class="cz-tip" hidden></div><div class="cz-pie"><span class="cz-leyenda"><i style="--c:#8ab8ff"></i>Ministerio<i style="--c:#ff8fb8"></i>LDC<i style="--c:#ffd37a"></i>Asambleas<i style="--c:#c4a3ff"></i>Otras</span><button type="button" class="cz-compartir">Compartir imagen</button></div>';
    document.body.appendChild(o); document.body.classList.add("cz-abierto-v27669"); CZ.cv = o.querySelector("canvas"); CZ.t0 = performance.now();
    o.querySelector(".cz-x").addEventListener("click", czCerrar); o.querySelector(".cz-lista-btn").addEventListener("click", czListaAlt); o.querySelector(".cz-compartir").addEventListener("click", czCompartir);
    o.querySelector(".cz-seg").addEventListener("click", e => { const b = e.target.closest("[data-cz]"); if (b) czRango(b.dataset.cz); });
    CZ.cv.addEventListener("click", czToque); window.addEventListener("resize", czTamanoEv); document.addEventListener("keydown", czTecla);
    czRango(rango || "ano"); if (!movReducido()) CZ.raf = requestAnimationFrame(czBucle); try { o.querySelector(".cz-x").focus({ preventScroll: true }); } catch (e) {}
    isPintar();
  }
  function czAcceso() { return; /* V27682: función quitada */ }
  function v69Instalar() { try { isInstalar(); czAcceso(); } catch (e) { console.warn("[V27669]", e); } }
  window.MiServicioV27669 = { czDatos, czAbrir, czCerrar, isAvisar, isCron, isFmt };

  /* 56 · V27670 · Modo ahorro automático · recordatorios suaves de cápsula y plan */
  const AH_K = "miServicio.ahorroV27670", AH = { mal: 0, bien: 0, activo: false, midiendo: false, fps: 0, raf: 0 };
  function ahModo() { const v = ls(AH_K); return v === "si" || v === "no" ? v : "auto"; }
  function ahActivo() { const m = ahModo(); return m === "si" || (m === "auto" && AH.activo); }
  function ahAplicar() {
    const on = ahActivo(), h = document.documentElement; if (h.hasAttribute("data-ahorro-v27670") !== on) { if (on) h.setAttribute("data-ahorro-v27670", "1"); else h.removeAttribute("data-ahorro-v27670"); }
    const e = $("ahorroEstadoV27670"); if (e) { const t = ahModo() === "auto" ? (on ? "Animaciones reducidas por baja fluidez." : "Animaciones 3D activas; las decorativas descansan tras 45 s sin interacción.") : (on?"Movimiento reducido. El cronómetro y la sincronización siguen funcionando.":"Animaciones completas."); if (e.textContent !== t) e.textContent = t; }
  }
  function ahDecidir(fps) {
    AH.fps = Math.round(fps);
    if (fps <= 34) { AH.mal++; AH.bien = 0; } else if (fps >= 50) { AH.bien++; AH.mal = 0; }
    if (AH.mal >= 2) AH.activo = true; if (AH.bien >= 3) AH.activo = false; ahAplicar();
  }
  function ahCancelar(){if(AH.raf)cancelAnimationFrame(AH.raf);AH.raf=0;AH.midiendo=false}
  function ahMedir() {
    if (AH.midiendo || document.hidden || ahModo() !== "auto" || !$("vista-inicio")?.classList.contains("activa") || document.documentElement.hasAttribute("data-evo-reposo")) return;
    AH.midiendo=true;let n=0,t0=null;
    const f=t=>{
      AH.raf=0;
      if(document.hidden||ahModo()!=="auto"||!$("vista-inicio")?.classList.contains("activa")||document.documentElement.hasAttribute("data-evo-reposo")){ahCancelar();return}
      if(t0===null)t0=t;n++;
      if(t-t0<1500){AH.raf=requestAnimationFrame(f);return}
      AH.midiendo=false;if(n>10&&t-t0>0)ahDecidir((n-1)/((t-t0)/1000));
    };AH.raf=requestAnimationFrame(f);
  }
  function ahAjuste() {
    if ($("ahorroSelV27670")) return; const ref = $("islaActivaV27669") || $("sonidoV27664"), fila = ref && ref.closest("label"); if (!fila) return;
    const l = document.createElement("label"); l.className = fila.className; l.innerHTML = 'Modo ahorro de animaciones <select id="ahorroSelV27670" class="campo"><option value="auto">Automático</option><option value="si">Siempre</option><option value="no">Nunca</option></select> <small id="ahorroEstadoV27670" class="ayuda-fondo-clima-v260"></small>';
    fila.insertAdjacentElement("afterend", l); const sel = l.querySelector("select"); sel.value = ahModo();
    sel.addEventListener("change", () => { lsSet(AH_K, sel.value); ahCancelar(); AH.mal = AH.bien = 0; if (sel.value !== "auto") AH.activo = false; ahAplicar(); if (sel.value === "auto") ahMedir(); });
  }
  function rmRecordatorios(hoy) {
    const out = [];
    try {
      const h = fechaISO(hoy), cs = tcLeer().filter(c => !c.abierta && c.abre > h).sort((a, b) => a.abre < b.abre ? -1 : 1)[0];
      if (cs) { const dd = tcDiasHasta(cs.abre, hoy); if (dd <= 7) out.push(["⏳", "Tu cápsula del tiempo se abre " + (dd === 1 ? "mañana" : "dentro de " + dd + " días") + ".", 1]); }
    } catch (e) {}
    try {
      const P = paCalcular(hoy);
      if (P.estado === "plan") {
        const hs = fechaISO(hoy), hf = P.filas.find(f => f.iso === hs), nx = P.filas.find(f => f.iso > hs);
        if (hf) out.push(["🗓️", "Según tu plan, hoy te tocan " + v8Hm(hf.min) + " para llegar al objetivo.", 1]);
        else if (nx) { const d = deISO(nx.iso); out.push(["🗓️", "Próxima salida de tu plan: " + DIAS_L[d.getDay()] + " " + d.getDate() + " (" + v8Hm(nx.min) + ").", 1]); }
      }
    } catch (e) {}
    try { const n = itPendientes(fechaISO(hoy)); if (n > 0) out.push(["📒", n === 1 ? "Tienes 1 visita pendiente en tu libreta de interesados." : "Tienes " + n + " visitas pendientes en tu libreta de interesados.", 1]); } catch (e) {}
    return out;
  }
  function v70Instalar() {
    try { ahAjuste(); ahAplicar(); } catch (e) {}
    if (window.__ahV27670) return; window.__ahV27670 = 1;
    setTimeout(ahMedir, 3000); setTimeout(ahMedir, 14000);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)ahCancelar();else setTimeout(ahMedir,2500)});
    window.addEventListener("pagehide",ahCancelar);
    document.addEventListener("click",e=>{if(e.target.closest?.(".nav-item[data-vista='inicio']"))setTimeout(ahMedir,2500)});
    visualCada("medir-fluidez",ahMedir,300000,{vista:"inicio",alActivar:false});
  }
  window.MiServicioV27670 = { ahDecidir, ahActivo, ahModo, rmRecordatorios };

  /* 57 · V27671 · Reloj de tus horas · agitar para deshacer
     Los registros solo guardan la fecha, así que las horas salen de dos sitios reales:
     la hora de la agenda (días con registro) y las sesiones del cronómetro (miServicio.horasV27671, local y en la copia de ajustes). */
  const RH_K = "miServicio.horasV27671", RH_MAX = 400;
  const RH_HUE = [250, 250, 250, 252, 255, 262, 20, 28, 36, 44, 48, 50, 50, 48, 44, 38, 30, 18, 350, 320, 290, 275, 265, 255];
  function rhLeer() {
    try { const v = JSON.parse(ls(RH_K) || "[]"); return Array.isArray(v) ? v.filter(s => s && /^\d{4}-\d{2}-\d{2}$/.test(s.f) && Number.isInteger(s.i) && s.i >= 0 && s.i < 1440 && Number(s.m) > 0 && Number(s.m) <= 1440) : []; } catch (e) { return []; }
  }
  function rhAnotar(inicioMs, minutos, tipo) {
    try {
      const d = new Date(inicioMs); if (isNaN(d) || !(minutos > 0)) return false;
      const l = rhLeer(); l.push({ f: fechaISO(d), i: d.getHours() * 60 + d.getMinutes(), m: Math.min(1440, Math.round(minutos)), t: String(tipo || "").slice(0, 30) });
      return lsSet(RH_K, JSON.stringify(l.slice(-RH_MAX)));
    } catch (e) { return false; }
  }
  const RH_EST_K = "miServicio.horasEstimadasV27673";
  function rhEstimadas() { return ls(RH_EST_K) !== "0"; }
  /* Hora estimada de un registro: si se creó el mismo día de la actividad se supone que terminaste entonces (inicio = creación − duración).
     Se descartan las marcas en bloque (4 o más registros creados en el mismo minuto: migraciones o importaciones) y los días que ya tienen hora exacta o de agenda. */
  function rhEstimar(regs, ocupados) {
    const grupos = {}; regs.forEach(r => { const c = String(r.creadoEn || "").slice(0, 16); if (c) grupos[c] = (grupos[c] || 0) + 1; });
    const out = [];
    regs.forEach(r => {
      const f = String(r.fecha).slice(0, 10), m = Math.round(Number(r.minutos) || 0), c = String(r.creadoEn || "");
      if (ocupados.has(f) || m <= 0 || m > 720 || !c || grupos[c.slice(0, 16)] >= 4) return;
      const d = new Date(c); if (isNaN(d) || fechaISO(d) !== f) return;
      out.push({ f: f, i: (((d.getHours() * 60 + d.getMinutes() - m) % 1440) + 1440) % 1440, m: m, o: "estim" });
    });
    return out;
  }
  function rhSesiones(opt) {
    const porDia = {}; registros().forEach(r => { const f = String(r.fecha).slice(0, 10); porDia[f] = (porDia[f] || 0) + (Number(r.minutos) || 0); });
    const out = [], conCron = new Set();
    rhLeer().forEach(s => { if (porDia[s.f]) { out.push({ f: s.f, i: s.i, m: s.m, o: "cron" }); conCron.add(s.f); } });
    let ag = {}; try { const v = JSON.parse(ls("miServicio.agendaSalidas") || "{}"); if (v && typeof v === "object" && !Array.isArray(v)) ag = v; } catch (e) {}
    Object.keys(ag).forEach(f => {
      const a = ag[f]; if (!a || conCron.has(f) || !porDia[f]) return;
      const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(a.hora || "")); if (!m) return;
      out.push({ f: f, i: Number(m[1]) * 60 + Number(m[2]), m: Math.min(720, Math.round(porDia[f])), o: "agenda" });
    });
    if (opt && opt.estimadas !== undefined ? opt.estimadas : rhEstimadas()) { const oc = new Set(out.map(x => x.f)); rhEstimar(registros(), oc).forEach(x => out.push(x)); }
    return out;
  }
  function rhCalcular(ses) {
    const bins = new Array(24).fill(0); let total = 0;
    ses.forEach(s => { let t = s.i, rest = s.m; while (rest > 0) { const h = Math.floor(t / 60) % 24, paso = Math.min(rest, (Math.floor(t / 60) + 1) * 60 - t); bins[h] += paso; total += paso; t += paso; rest -= paso; } });
    let mejor = null;
    if (total > 0) { let bh = 0, bs = -1; for (let h = 0; h < 24; h++) { const s = bins[h] + bins[(h + 1) % 24]; if (s > bs) { bs = s; bh = h; } } mejor = { h: bh, fin: (bh + 2) % 24, pct: Math.round(100 * bs / total) }; }
    const suma = (a, b) => { let s = 0; for (let h = a; h <= b; h++) s += bins[h]; return s; };
    const man = suma(5, 11), tar = suma(12, 18), noc = total - man - tar, pc = x => total ? Math.round(100 * x / total) : 0;
    return { bins: bins, total: total, n: ses.length, dias: new Set(ses.map(s => s.f)).size, cron: ses.filter(s => s.o === "cron").length, agenda: ses.filter(s => s.o === "agenda").length, estim: ses.filter(s => s.o === "estim").length, mejor: mejor, franjas: { man: pc(man), tar: pc(tar), noc: pc(noc) }, max: Math.max.apply(null, bins) };
  }
  function rhSector(h, r0, r1) {
    const a0 = ((h - 12) * 15 - 90 + 1.2) * Math.PI / 180, a1 = ((h - 12) * 15 - 90 + 13.8) * Math.PI / 180, p = (r, a) => (160 + r * Math.cos(a)).toFixed(2) + " " + (160 + r * Math.sin(a)).toFixed(2);
    return "M" + p(r1, a0) + "A" + r1 + " " + r1 + " 0 0 1 " + p(r1, a1) + "L" + p(r0, a1) + "A" + r0 + " " + r0 + " 0 0 0 " + p(r0, a0) + "Z";
  }
  function rhSvg(c, ahoraH) {
    const R0 = 52, LM = 80; let s = '<svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs><radialGradient id="rhFondoV27671" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="160" cy="160" r="150" fill="url(#rhFondoV27671)"/>';
    for (let h = 0; h < 24; h++) s += '<path d="' + rhSector(h, R0, R0 + LM) + '" fill="#fff" opacity=".07"/>';
    s += '<g class="rh-barras">';
    for (let h = 0; h < 24; h++) {
      const v = c.bins[h], len = v > 0 ? 7 + (v / (c.max || 1)) * (LM - 7) : 0; if (!len) continue;
      const col = "hsl(" + RH_HUE[h] + " 88% " + (h >= 6 && h <= 17 ? 60 : 64) + "%)";
      s += '<path class="rh-barra" style="--i:' + h + '" d="' + rhSector(h, R0, R0 + len) + '" fill="' + col + '" stroke="rgba(255,255,255,.55)" stroke-width=".9" data-h="' + h + '"/>';
    }
    s += '</g>';
    [[12, "12"], [18, "18"], [0, "0"], [6, "6"]].forEach(([h, t]) => { const a = ((h - 12) * 15 + 7.5 - 90) * Math.PI / 180; s += '<text x="' + (160 + 144 * Math.cos(a)).toFixed(1) + '" y="' + (160 + 144 * Math.sin(a) + 4).toFixed(1) + '" text-anchor="middle" class="rh-hora">' + t + '</text>'; });
    if (typeof ahoraH === "number") { const a = ((ahoraH - 12) * 15 + 7.5 - 90) * Math.PI / 180; s += '<circle cx="' + (160 + (R0 - 9) * Math.cos(a)).toFixed(1) + '" cy="' + (160 + (R0 - 9) * Math.sin(a)).toFixed(1) + '" r="3.6" fill="#fff"/>'; }
    s += '<text x="160" y="153" text-anchor="middle" class="rh-c1">' + (c.mejor ? "Tu franja" : "Sin datos") + '</text><text x="160" y="176" text-anchor="middle" class="rh-c2">' + (c.mejor ? c.mejor.h + "–" + c.mejor.fin + " h" : "aún") + '</text></svg>';
    return s;
  }
  function rhTextos(c) {
    const o = {};
    o.sub = c.n ? c.n + (c.n === 1 ? " salida con hora" : " salidas con hora") + " · " + c.dias + (c.dias === 1 ? " día" : " días") : "Todavía no hay horas guardadas";
    o.mejor = c.mejor ? "Tu franja más fuerte: de " + c.mejor.h + ":00 a " + c.mejor.fin + ":00 (" + c.mejor.pct + " % de tu tiempo)" + (c.n < 3 ? " · orientativo, hay pocos datos" : "") : "Cuando haya horas, aquí verás a qué hora del día sirves más.";
    o.base = "Los registros guardan el día, no la hora de la actividad. De dónde sale cada hora: cronómetro, exacta (" + c.cron + "); agenda, la hora prevista (" + c.agenda + "); registros, estimada (" + c.estim + "), suponiendo que terminaste cuando lo registraste, solo si fue el mismo día. Para afinarlo: usa el cronómetro o pon la hora en la agenda.";
    return o;
  }
  function rhCerrar() { const o = $("relojV27671"); if (!o) return; o.classList.add("rh-sale"); setTimeout(() => { if (o.parentNode) o.remove(); document.body.classList.remove("rh-abierto-v27671"); }, movReducido() ? 0 : 280); document.removeEventListener("keydown", rhTecla); }
  function rhTecla(e) { if (e.key === "Escape") rhCerrar(); }
  function rhRellenar(o) {
    const c = rhCalcular(rhSesiones()), tx = rhTextos(c);
    o.querySelector(".rh-sub").textContent = tx.sub; o.querySelector(".rh-mejor").textContent = tx.mejor; o.querySelector(".rh-base").textContent = tx.base;
    const rel = o.querySelector(".rh-reloj"); rel.innerHTML = rhSvg(c, new Date().getHours()); rel.setAttribute("aria-label", tx.mejor);
    const T = o.querySelector(".rh-tramos"); T.textContent = "";
    [["☀️", "Mañana", c.franjas.man], ["🌤️", "Tarde", c.franjas.tar], ["🌙", "Noche", c.franjas.noc]].forEach(([i, n, p]) => { const d = document.createElement("div"); d.className = "rh-tramo"; d.innerHTML = '<span aria-hidden="true"></span><b></b><small></small>'; d.children[0].textContent = i; d.children[1].textContent = c.total ? p + " %" : "–"; d.children[2].textContent = n; T.appendChild(d); });
    const U = o.querySelector(".rh-lista ul"); U.textContent = ""; c.bins.forEach((v, h) => { if (!v) return; const li = document.createElement("li"); li.textContent = h + ":00 – " + (h + 1) + ":00 · " + v8Hm(v); U.appendChild(li); });
    o.querySelector(".rh-lista").hidden = !U.children.length;
    const ch = o.querySelector(".rh-est"); ch.setAttribute("aria-pressed", rhEstimadas() ? "true" : "false"); ch.textContent = (rhEstimadas() ? "✓ " : "") + "Incluir horas estimadas de los registros";
  }
  function rhAbrir() {
    if ($("relojV27671")) return;
    const o = document.createElement("div"); o.id = "relojV27671"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Reloj de tus horas");
    if (movReducido()) o.classList.add("rh-quieto");
    o.innerHTML = '<div class="rh-cab"><div><h2>Reloj de tus horas</h2><p class="rh-sub"></p></div><button type="button" class="rh-x" aria-label="Cerrar">✕</button></div><div class="rh-reloj" role="img"></div><p class="rh-mejor"></p><div class="rh-tramos"></div><button type="button" class="rh-est" aria-pressed="true"></button><p class="rh-base"></p><details class="rh-lista"><summary>Ver las horas en lista</summary><ul></ul></details>';
    rhRellenar(o);
    o.querySelector(".rh-x").addEventListener("click", rhCerrar);
    o.querySelector(".rh-est").addEventListener("click", () => { lsSet(RH_EST_K, rhEstimadas() ? "0" : "1"); o.classList.add("rh-quieto"); rhRellenar(o); });
    document.addEventListener("keydown", rhTecla);
    document.body.appendChild(o); document.body.classList.add("rh-abierto-v27671"); try { o.querySelector(".rh-x").focus({ preventScroll: true }); } catch (e) {}
  }
  function rhAcceso() { return; /* V27682: función quitada */ }

  /* Agitar para deshacer: el aviso con «Deshacer» o, si ya pasó, el último registro borrado hace menos de 5 minutos */
  const SK_K = "miServicio.agitarV27671", SK_UMBRAL = 15, SK_GOLPES = 4, SK = { on: false, golpes: [], ultGolpe: 0, ultAccion: 0, pedido: false };
  function skMuestra(t, mag) {
    if (mag >= SK_UMBRAL && t - SK.ultGolpe >= 90) { SK.ultGolpe = t; SK.golpes.push(t); }
    SK.golpes = SK.golpes.filter(x => t - x <= 1000);
    if (SK.golpes.length >= SK_GOLPES && t - SK.ultAccion > 2500) { SK.golpes = []; SK.ultAccion = t; return true; }
    return false;
  }
  function skPapeleraReciente() {
    const ids = new Set(registros().map(r => r.id));
    return limpiarPapelera().filter(e => Date.now() - new Date(e.b).getTime() <= 300000 && !ids.has(e.r.id)).sort((a, b) => a.b < b.b ? 1 : -1)[0] || null;
  }
  function skAccion() {
    if (document.hidden) return false;
    const t = document.querySelector("#avisoV202 button"); if (t) { t.click(); try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {} return true; }
    const e = skPapeleraReciente();
    if (e) { restaurar(e.r.id); avisoV202("↩︎ Recuperado: " + nombreTipo(e.r.tipo) + " · " + fmt(Number(e.r.minutos) || 0)); try { if (navigator.vibrate) navigator.vibrate(30); } catch (x) {} return true; }
    return false;
  }
  function skEvento(ev) {
    const a = ev.acceleration, g = ev.accelerationIncludingGravity; let mag;
    if (a && a.x != null && a.y != null && a.z != null) mag = Math.hypot(a.x, a.y, a.z);
    else if (g && g.x != null && g.y != null && g.z != null) mag = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81); else return;
    if (skMuestra(performance.now(), mag)) skAccion();
  }
  function skPermiso() {
    try {
      if (typeof DeviceMotionEvent === "undefined") return Promise.resolve("nosensor");
      if (typeof DeviceMotionEvent.requestPermission === "function") return DeviceMotionEvent.requestPermission().catch(() => "denied");
      return Promise.resolve("granted");
    } catch (e) { return Promise.resolve("denied"); }
  }
  function skActivar() { if (SK.on) return; SK.on = true; window.addEventListener("devicemotion", skEvento); }
  function skDesactivar() { SK.on = false; SK.golpes = []; window.removeEventListener("devicemotion", skEvento); }
  function skActiva() { return ls(SK_K) === "1"; }
  function skAjuste() {
    if ($("agitarV27671")) return; const ref = $("ahorroSelV27670") || $("islaActivaV27669") || $("sonidoV27664"), fila = ref && ref.closest("label"); if (!fila) return;
    const l = document.createElement("label"); l.className = fila.className; l.innerHTML = '<input type="checkbox" id="agitarV27671"> Agitar para deshacer: recupera lo último que borraste <small id="agitarEstadoV27671" class="ayuda-fondo-clima-v260" role="status"></small>';
    fila.insertAdjacentElement("afterend", l); const c = l.querySelector("input"), st = l.querySelector("small"); c.checked = skActiva();
    const msg = (t) => { if (st.textContent !== t) st.textContent = t; };
    if (c.checked) msg("Activado. Prueba: borra un registro y agita el teléfono.");
    c.addEventListener("change", () => {
      if (!c.checked) { lsSet(SK_K, "0"); skDesactivar(); msg(""); return; }
      skPermiso().then(r => {
        if (r === "granted") { lsSet(SK_K, "1"); SK.pedido = true; skActivar(); msg("Activado. Prueba: borra un registro y agita el teléfono."); }
        else { c.checked = false; lsSet(SK_K, "0"); msg(r === "nosensor" ? "Este dispositivo no tiene sensor de movimiento." : "No hay permiso para el movimiento. En iPhone: Ajustes › Apps › Safari › Movimiento y orientación."); }
      });
    });
  }
  function v72Instalar() {
    try { syPintar(); } catch (e) { console.warn("[V27674]", e); }
    if (window.__v72) return; window.__v72 = 1;
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { try { const d = $("interesadosV276"); if (d && d.hidden) pintarInteresados(); } catch (e) {} } });
  }
  function v71Instalar() {
    try { rhAcceso(); skAjuste(); } catch (e) { console.warn("[V27671]", e); }
    if (window.__v71) return; window.__v71 = 1;
    if (skActiva()) {
      skActivar();
      try {
        if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
          document.addEventListener("pointerup", function pedir() { document.removeEventListener("pointerup", pedir, true); if (SK.pedido) return; SK.pedido = true; DeviceMotionEvent.requestPermission().catch(() => {}); }, true);
        }
      } catch (e) {}
    }
  }
  window.MiServicioV27674 = { syCalcular, syContexto, syRitmo, syTextos, syAbrir, syCerrar, leerInteresados, itVisitar, itProgramar, itPendientes, itEstado, itOrdenar };
  window.MiServicioV27671 = { rhAnotar, rhLeer, rhSesiones, rhEstimar, rhCalcular, rhAbrir, rhCerrar, skMuestra, skAccion, skActiva, skReiniciar: () => { SK.golpes = []; SK.ultGolpe = 0; SK.ultAccion = 0; } };

  /* 58 · V27674 · Simulador «¿Y si…?» del objetivo mensual (solo lectura: no guarda nada) */
  const SY_DIAS3 = d => DIAS_L[d.getDay()].slice(0, 3);
  function syRitmo(regs, hoy) {
    const d0 = new Date(hoy); d0.setDate(d0.getDate() - 55); const a = fechaISO(d0), b = fechaISO(hoy), dia = {};
    regs.forEach(r => { const f = String(r.fecha).slice(0, 10), m = Number(r.minutos) || 0; if (f >= a && f <= b && m > 0) dia[f] = (dia[f] || 0) + m; });
    const k = Object.keys(dia), n = k.length, maxDias = Math.max(1, 7 - rdLeer().length);
    if (n < 3) return { min: 60, dias: Math.min(3, maxDias), datos: false, maxDias };
    const tot = k.reduce((s, f) => s + dia[f], 0);
    return { min: Math.min(PA_TOPE, Math.max(5, Math.round(tot / n / 5) * 5)), dias: Math.min(maxDias, Math.max(1, Math.round(n / 8))), datos: true, maxDias };
  }
  function syContexto(hoy, regs) {
    hoy = hoy || new Date(); regs = regs || registros();
    const lun = new Date(hoy); lun.setDate(lun.getDate() - ((hoy.getDay() + 6) % 7)); const l = fechaISO(lun), h = fechaISO(hoy), dias = new Set(); let hoyHecho = false;
    regs.forEach(r => { const f = String(r.fecha).slice(0, 10); if (f >= l && f <= h && Number(r.minutos) > 0) { dias.add(f); if (f === h) hoyHecho = true; } });
    const df = dfDatos(regs, hoy);
    return { hoy: hoy, ob: Math.round(objetivo()), comp: Math.round(mesTotalCompu().comp), desc: rdLeer(), media: df.media || [0, 0, 0, 0, 0, 0, 0], hechosSemana: dias.size, hoyHecho: hoyHecho };
  }
  function syCalcular(c, min, dias) {
    const hoy = c.hoy, y = hoy.getFullYear(), m = hoy.getMonth(), ult = new Date(y, m + 1, 0).getDate(), semHoy = (() => { const l = new Date(hoy); l.setDate(l.getDate() - ((hoy.getDay() + 6) % 7)); return fechaISO(l); })();
    const grupos = {}, todos = [];
    for (let d = hoy.getDate(); d <= ult; d++) {
      const f = new Date(y, m, d, 12), wd = (f.getDay() + 6) % 7, l = new Date(f); l.setDate(l.getDate() - wd); const k = fechaISO(l), it = { iso: fechaISO(f), wd: wd, d: d, libre: !c.desc.includes(f.getDay()) && !(d === hoy.getDate() && c.hoyHecho) };
      todos.push(it); if (it.libre) (grupos[k] = grupos[k] || []).push(it);
    }
    const elegidos = new Set();
    Object.keys(grupos).forEach(k => {
      const slots = k === semHoy ? Math.max(0, dias - c.hechosSemana) : dias;
      grupos[k].slice().sort((a, b) => (c.media[b.wd] || 0) - (c.media[a.wd] || 0) || (a.iso < b.iso ? -1 : 1)).slice(0, slots).forEach(x => elegidos.add(x.iso));
    });
    let acum = c.comp, llega = c.ob > 0 && c.comp >= c.ob ? "ya" : "", salidas = 0; const serie = [];
    todos.forEach(x => { if (elegidos.has(x.iso)) { acum += min; salidas++; if (!llega && c.ob > 0 && acum >= c.ob) llega = x.iso; } serie.push({ iso: x.iso, d: x.d, acum: acum }); });
    const falta = Math.max(0, c.ob - acum);
    return { fin: acum, pct: c.ob > 0 ? Math.round(100 * acum / c.ob) : 0, llega: llega, salidas: salidas, falta: falta, necesario: c.ob > c.comp && salidas > 0 ? Math.ceil((c.ob - c.comp) / salidas / 5) * 5 : 0, serie: serie };
  }
  function syTextos(c, r, min, dias) {
    if (!(c.ob > 0)) return { t: "Fija un objetivo mensual en Ajustes para probar escenarios.", s: "" };
    let t, s = "";
    if (!r.salidas) t = "Sin más salidas este mes cerrarías con " + v8Hm(r.fin) + " (" + r.pct + " % del objetivo).";
    else if (r.llega === "ya") t = "Ya has cumplido el objetivo del mes. Con este ritmo lo cerrarías con " + v8Hm(r.fin) + " (" + r.pct + " %).";
    else if (r.llega) { const d = deISO(r.llega); t = "Llegarías al objetivo el " + DIAS_L[d.getDay()] + " " + d.getDate() + " y cerrarías el mes con " + v8Hm(r.fin) + " (" + r.pct + " %)."; }
    else t = "Con este ritmo no llegarías: cerrarías con " + v8Hm(r.fin) + " (" + r.pct + " %) y te faltarían " + v8Hm(r.falta) + ".";
    if (r.necesario > 0 && dias > 0) s = r.necesario > PA_TOPE ? "Con " + dias + (dias === 1 ? " día" : " días") + " a la semana no se llega ni con jornadas de 6 h: prueba con un día más." : "Para llegar justo con " + dias + (dias === 1 ? " día" : " días") + " a la semana haría falta salir " + v8Hm(r.necesario) + " cada vez.";
    return { t: t, s: s };
  }
  function sySvg(c, r) {
    const W = 320, H = 130, L = 8, B = 16, T = 8, n = r.serie.length, top = Math.max(c.ob, r.fin, 1) * 1.08, X = i => L + (n > 1 ? i * (W - L - 8) / (n - 1) : 0), Y = v => T + (H - T - B) * (1 - v / top);
    let p = "M" + X(0).toFixed(1) + " " + Y(r.serie[0].acum).toFixed(1); for (let i = 1; i < n; i++) p += "L" + X(i).toFixed(1) + " " + Y(r.serie[i].acum).toFixed(1);
    const area = p + "L" + X(n - 1).toFixed(1) + " " + (H - B) + "L" + X(0).toFixed(1) + " " + (H - B) + "Z", ok = c.ob > 0 && r.fin >= c.ob, col = ok ? "#30d158" : "#ff9f0a";
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false"><defs><linearGradient id="syGV27674" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".55"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>';
    if (c.ob > 0) s += '<line x1="' + L + '" x2="' + (W - 8) + '" y1="' + Y(c.ob).toFixed(1) + '" y2="' + Y(c.ob).toFixed(1) + '" stroke="currentColor" stroke-opacity=".45" stroke-dasharray="4 4"/><text x="' + L + '" y="' + (Y(c.ob) - 4).toFixed(1) + '" class="sy-et">objetivo</text>';
    s += '<path d="' + area + '" fill="url(#syGV27674)"/><path d="' + p + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(r.fin).toFixed(1) + '" r="4.5" fill="' + col + '" stroke="#fff" stroke-width="1.5"/>';
    s += '<text x="' + L + '" y="' + (H - 3) + '" class="sy-et">hoy</text><text x="' + (W - 8) + '" y="' + (H - 3) + '" text-anchor="end" class="sy-et">fin de mes</text></svg>';
    return s;
  }
  function syCerrar() { const o = $("simuladorV27674"); if (!o) return; o.classList.remove("qr-entra"); setTimeout(() => { if (o.parentNode) o.remove(); }, movReducido() ? 0 : 200); }
  function syAbrir() {
    if ($("simuladorV27674")) return;
    const c = syContexto(), rit = syRitmo(registros(), c.hoy), maxD = rit.maxDias; let min = rit.min, dias = Math.min(rit.dias, maxD);
    const o = document.createElement("div"); o.id = "simuladorV27674"; o.className = "qr-fondo";
    const h = document.createElement("div"); h.className = "qr-hoja sy-hoja"; h.setAttribute("role", "dialog"); h.setAttribute("aria-modal", "true"); h.setAttribute("aria-label", "¿Y si…? Simulador del objetivo");
    h.innerHTML = '<span class="qr-agarre" aria-hidden="true"></span><h3>¿Y si…?</h3><p class="sy-t" role="status" aria-live="polite"></p><p class="sy-s"></p><div class="sy-graf"></div>' +
      '<label class="sy-ctl"><span>Cada vez que salgo: <b class="sy-vm"></b></span><input type="range" class="sy-min" min="0" max="' + PA_TOPE + '" step="5" aria-label="Minutos por salida"></label>' +
      '<label class="sy-ctl"><span>Días a la semana que salgo: <b class="sy-vd"></b></span><input type="range" class="sy-dias" min="1" max="' + maxD + '" step="1" aria-label="Días de salida por semana"></label>' +
      '<div class="sy-chips"><button type="button" data-sy="ritmo">Mi ritmo</button><button type="button" data-sy="justo">Lo justo para llegar</button><button type="button" data-sy="menos">Un día menos</button></div>' +
      '<p class="pa-nota"></p><button type="button" class="qr-cancelar">Cerrar</button>';
    const q = s => h.querySelector(s), sm = q(".sy-min"), sd = q(".sy-dias"), put = (el, v) => { if (el.textContent !== v) el.textContent = v; };
    q(".pa-nota").textContent = rit.datos ? "Simulación con tu ritmo de las últimas 8 semanas, tus días de descanso y los días en que sueles salir. No guarda nada." : "Todavía tengo pocos datos tuyos: parto de 1 h tres días a la semana. No guarda nada.";
    const pintar = () => {
      const r = syCalcular(c, min, dias), tx = syTextos(c, r, min, dias);
      put(q(".sy-t"), tx.t); put(q(".sy-s"), tx.s); q(".sy-s").hidden = !tx.s; put(q(".sy-vm"), min ? v8Hm(min) : "no salgo"); put(q(".sy-vd"), String(dias));
      sm.value = String(min); sd.value = String(dias); q(".sy-graf").innerHTML = sySvg(c, r);
    };
    sm.addEventListener("input", () => { min = Number(sm.value) || 0; pintar(); }); sd.addEventListener("input", () => { dias = Math.max(1, Number(sd.value) || 1); pintar(); });
    h.querySelectorAll(".sy-chips button").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.sy;
      if (k === "ritmo") { min = rit.min; dias = Math.min(rit.dias, maxD); }
      else if (k === "menos") dias = Math.max(1, dias - 1);
      else { const r = syCalcular(c, min, dias); if (r.necesario > 0) min = Math.min(PA_TOPE, Math.max(5, r.necesario)); }
      pintar();
    }));
    o.appendChild(h); document.body.appendChild(o); pintar(); const t0 = Date.now();
    o.addEventListener("click", e => { if (e.target === o) { if (Date.now() - t0 > 400) syCerrar(); } else if (e.target.closest(".qr-cancelar")) syCerrar(); });
    document.addEventListener("keydown", function esc(e) { if (!$("simuladorV27674")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { syCerrar(); document.removeEventListener("keydown", esc); } });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("qr-entra"))); h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {}
  }
  function syPintar() {
    const cab = document.querySelector("#seccionObjetivoInicioV260 .objetivo-cabecera > div"); if (!cab) return;
    let b = $("simuladorBtnV27674");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "simuladorBtnV27674"; b.className = "pa-boton-v27668"; b.hidden = true; b.textContent = "¿Y si…? Probar escenarios ›"; b.addEventListener("click", syAbrir); cab.appendChild(b); }
    const ver = objetivo() > 0; if (b.hidden === ver) b.hidden = !ver;
  }

  /* 59 · V27675 · Inicio más vivo: tiempo y frase dentro del desplegable de la fecha, barra de acciones rápidas, celebración al registrar,
     semana tocable, periodos en el globo central, personaje con consejos y curiosidad deslizable. Solo interfaz; no cambia datos. */
  const VV_K = "miServicio.rapidoTipoV27675", VV_IC = { ministerio: "📖", ldc: "🛠️", asambleas: "🎤", otras: "✨" };
  const VV = { per: "mes", pend: null, hab: -1, habT: 0 }, VV_PER = ["mes", "hoy", "semana", "anio"];
  const vvSet = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };
  const vvAttr = (el, k, v) => { if (el && el.getAttribute(k) !== v) el.setAttribute(k, v); };
  const vvInicio = () => { const v = $("vista-inicio"); return !!(v && v.classList.contains("activa")); };
  function vvTipo() {
    const t = ls(VV_K); if (V8_NOMBRE[t]) return t;
    try { const u = v8Regs().slice().sort((a, b) => String(b.creadoEn || "") < String(a.creadoEn || "") ? -1 : 1)[0]; if (u && V8_NOMBRE[v9Tipo(u)]) return v9Tipo(u); } catch (e) {}
    return "ministerio";
  }
  /* --- tiempo y frase → desplegable de la fecha --- */
  function vvResumen() {
    const cab = document.querySelector("#botonCalendarioInicio .inicio-mini-cabecera"); if (!cab) return;
    let r = $("vidaResumenV27675");
    if (!r) { r = document.createElement("span"); r.id = "vidaResumenV27675"; r.className = "vida-resumen-v27675"; r.setAttribute("aria-hidden", "true"); cab.insertBefore(r, $("iconoCalendarioInicio")); }
    const ic = $("tiempoIcono"), t = $("tiempoTemperatura"), tx = t && /\d/.test(t.textContent) && !/--/.test(t.textContent) ? (ic ? ic.textContent.trim() + " " : "") + t.textContent.trim() : "";
    vvSet(r, tx);
  }
  function vvMover() {
    const panel = $("panelCalendarioInicio"); if (!panel) return;
    let host = $("vidaDiaV27675");
    if (!host) { host = document.createElement("div"); host.id = "vidaDiaV27675"; host.className = "vida-dia-v27675"; panel.insertBefore(host, panel.firstChild); }
    const clima = $("climaDetalleV260"), frase = document.querySelector(".seccion-frase-animo");
    if (clima && clima.parentNode !== host) host.appendChild(clima);
    /* V27683: la frase animadora va arriba de todo en Plan; el lema (si lo hay) se ve entero junto a la fecha */
    const pl = $("vista-plan");
    if (frase && pl && pl.firstElementChild !== frase) pl.insertBefore(frase, pl.firstChild);
    const btn = $("botonCalendarioInicio"), sal = $("saludoDinamicoV195"), lema = (sal && sal.getAttribute("data-lema")) || "";
    if (btn) { if (btn.getAttribute("tabindex") !== "-1") btn.setAttribute("tabindex", "-1"); if (btn.getAttribute("aria-disabled") !== "true") btn.setAttribute("aria-disabled", "true"); }
    const dv = btn && btn.querySelector(".inicio-mini-cabecera > div");
    if (dv) {
      let lp = $("lemaFechaV27683");
      if (lema) {
        if (!lp) { lp = document.createElement("p"); lp.id = "lemaFechaV27683"; lp.className = "inicio-mini-subtitulo lema-fecha-v27683"; dv.appendChild(lp); }
        if (lp.textContent !== lema) lp.textContent = lema;
        if (!btn.hasAttribute("data-lema-v27683")) btn.setAttribute("data-lema-v27683", "1");
      } else {
        if (lp) lp.remove();
        if (btn.hasAttribute("data-lema-v27683")) btn.removeAttribute("data-lema-v27683");
      }
    }
    vvResumen();
  }
  /* --- barra de acciones rápidas (ocupa el sitio del pie) --- */
  
  function vvPintarBarra() {
    const b = $("rapidoV27675"); if (!b) return; const t = vvTipo();
    vvSet(b.querySelector(".rp-tipo .rp-ic"), VV_IC[t]); vvSet(b.querySelector(".rp-tipo b"), V8_NOMBRE[t]);
    vvAttr(b.querySelector(".rp-tipo"), "aria-label", "Actividad: " + V8_NOMBRE[t] + ". Toca para cambiarla");
    b.style.setProperty("--rp-c1", (V8_TIPOS.find(x => x[0] === t) || V8_TIPOS[0])[2]); b.style.setProperty("--rp-c2", (V8_TIPOS.find(x => x[0] === t) || V8_TIPOS[0])[1]);
  }
  function vvCron() {
    if (ciEstado()) { ciAbrir(); return; }
    const t = vvTipo(), bt = document.querySelector('.actividad-boton[data-tipo="' + t + '"]'); if (bt) bt.click();
    const b = $("cronIniciarV264"); if (b) b.click();
    setTimeout(() => { vvPintarBarra(); if (ciEstado()) ciAbrir(); }, 250);
  }
  function vvBarra() { return; /* V27682: función quitada */ }
  /* --- confirmar antes de registrar desde la barra rápida (evita registros sin querer) --- */
  function vvCerrarConf() { const o = $("confV27676"); if (!o) return; o.classList.remove("qr-entra"); setTimeout(() => { if (o.parentNode) o.remove(); }, movReducido() ? 0 : 200); }
  function vvConfirmar(tipo, min) {
    if ($("confV27676") || !V8_NOMBRE[tipo] || !(min > 0)) return;
    const hoyD = new Date(), ayerD = new Date(hoyD.getFullYear(), hoyD.getMonth(), hoyD.getDate() - 1), isoH = fechaISO(hoyD), isoA = fechaISO(ayerD);
    let dia = isoH;
    const o = document.createElement("div"); o.id = "confV27676"; o.className = "qr-fondo";
    const h = document.createElement("div"); h.className = "qr-hoja vv-conf-hoja"; h.setAttribute("role", "dialog"); h.setAttribute("aria-modal", "true");
    const ag = document.createElement("span"); ag.className = "qr-agarre"; ag.setAttribute("aria-hidden", "true");
    const t = document.createElement("h3"); t.textContent = "¿Registrar " + v8Hm(min) + "?"; h.setAttribute("aria-label", t.textContent);
    const sub = document.createElement("p"); sub.className = "pa-intro"; sub.textContent = V8_NOMBRE[tipo];
    const seg = document.createElement("div"); seg.className = "vv-conf-dias"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Día del registro");
    const bH = document.createElement("button"), bA = document.createElement("button");
    [[bH, "Hoy", isoH], [bA, "Ayer", isoA]].forEach(([b, tx, iso]) => { b.type = "button"; b.textContent = tx; b.dataset.iso = iso; seg.appendChild(b); });
    const efecto = document.createElement("p"); efecto.className = "vv-conf-efecto";
    const pinta = () => {
      [bH, bA].forEach(b => b.setAttribute("aria-pressed", b.dataset.iso === dia ? "true" : "false"));
      let tx = ""; try { if (dia.slice(0, 7) === isoH.slice(0, 7)) { const m0 = mesTotalCompu().total, ob = objetivo(); tx = "Total del mes: " + v8Hm(m0) + " → " + v8Hm(m0 + min) + (ob > 0 ? " · objetivo " + v8Hm(ob) : ""); } else tx = "Se guardará en el mes anterior."; } catch (e) {}
      if (efecto.textContent !== tx) efecto.textContent = tx;
    };
    seg.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { dia = b.dataset.iso; pinta(); } });
    const ok = document.createElement("button"); ok.type = "button"; ok.className = "pa-boton-v27668 vv-conf-ok"; ok.textContent = "Registrar";
    const cb = document.createElement("button"); cb.type = "button"; cb.className = "qr-cancelar"; cb.textContent = "Cancelar";
    h.append(ag, t, sub, seg, efecto, ok, cb); o.appendChild(h); document.body.appendChild(o); pinta(); const t0 = Date.now();
    ok.addEventListener("click", () => { vvCerrarConf(); if (qrGuardar(tipo, min, "", dia)) vvPintarBarra(); });
    o.addEventListener("click", e => { if (e.target === o) { if (Date.now() - t0 > 400) vvCerrarConf(); } else if (e.target.closest(".qr-cancelar")) vvCerrarConf(); });
    document.addEventListener("keydown", function esc(e) { if (!$("confV27676")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { vvCerrarConf(); document.removeEventListener("keydown", esc); } });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("qr-entra"))); h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {}
  }
  /* --- celebración al registrar (se reproduce al ver Inicio, una vez) --- */
  function vvAnimar(el, kf, ms) { try { if (el && el.animate) el.animate(kf, { duration: ms, easing: "cubic-bezier(.2,.9,.3,1.2)" }); } catch (e) {} }
  function vvCelebrar(p) {
    if (!vvInicio()) return; const quieto = movReducido(), c = document.querySelector(".orbita-centro, .aurora-centro-v297");
    if (c) {
      const r = c.getBoundingClientRect(), s = document.createElement("div"); s.className = "vv-sube-v27675" + (quieto ? " vv-quieto" : ""); s.setAttribute("aria-hidden", "true");
      s.textContent = "+" + v8Hm(p.min) + (V8_NOMBRE[p.tipo] ? " · " + V8_NOMBRE[p.tipo] : ""); s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height / 2) + "px";
      document.body.appendChild(s); setTimeout(() => { if (s.parentNode) s.remove(); }, 2000);
      /* V27714: sin animar la escala del globo con el total (en iPhone podía dejar su texto sin pintar); basta el «+1 h» flotante */
    }
    if (!quieto) {
      vvAnimar($("animalProgreso"), [{ translate: "0 0" }, { translate: "0 -18px" }, { translate: "0 0" }], 750);
      const ll = document.querySelector(".sr-llama .sr-ico"); vvAnimar(ll, [{ scale: "1" }, { scale: "1.35" }, { scale: "1" }], 800);
    }
  }
  function vvSiInicio() {
    const p = VV.pend; if (!p || document.hidden || !vvInicio()) return; VV.pend = null;
    if (Date.now() - p.t < 180000) setTimeout(() => vvCelebrar(p), 450);
  }
  /* --- semana tocable: hoja del día --- */
  function vvCerrarDia() { const o = $("diaV27675"); if (!o) return; o.classList.remove("qr-entra"); setTimeout(() => { if (o.parentNode) o.remove(); }, movReducido() ? 0 : 200); }
  function vvDia(iso) {
    if ($("diaV27675") || !/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return;
    const d = deISO(iso), hoy = fechaISO(new Date()), regs = v8Regs().filter(r => String(r.fecha).slice(0, 10) === iso), total = regs.reduce((a, r) => a + (v9Min(r) || 0), 0);
    const o = document.createElement("div"); o.id = "diaV27675"; o.className = "qr-fondo";
    const h = document.createElement("div"); h.className = "qr-hoja vv-dia-hoja"; h.setAttribute("role", "dialog"); h.setAttribute("aria-modal", "true");
    const t = document.createElement("h3"); t.textContent = DIAS_L[d.getDay()] + " " + d.getDate() + " de " + MESES_L[d.getMonth()]; h.setAttribute("aria-label", t.textContent);
    const ag = document.createElement("span"); ag.className = "qr-agarre"; ag.setAttribute("aria-hidden", "true");
    const sub = document.createElement("p"); sub.className = "pa-intro"; sub.textContent = regs.length ? v8Hm(total) + " en total" : (iso > hoy ? "Día pendiente." : "Sin actividad registrada este día.");
    const L = document.createElement("div"); L.className = "vv-dia-lista";
    regs.forEach(r => {
      const k = v9Tipo(r), col = V8_TIPOS.find(x => x[0] === k) || V8_TIPOS[0], f = document.createElement("div"); f.className = "vv-dia-fila"; f.style.setProperty("--c1", col[2]); f.style.setProperty("--c2", col[1]);
      const i = document.createElement("i"); i.setAttribute("aria-hidden", "true"); const n = document.createElement("span"); n.textContent = V8_NOMBRE[k] || nombreTipo(k); const m = document.createElement("b"); m.textContent = v8Hm(v9Min(r) || 0); f.append(i, n, m);
      if (r.notas) { const q = document.createElement("small"); q.textContent = String(r.notas).slice(0, 90); f.appendChild(q); } L.appendChild(f);
    });
    h.append(ag, t, sub, L);
    if (iso <= hoy) { const a = document.createElement("button"); a.type = "button"; a.className = "pa-boton-v27668 vv-dia-add"; a.textContent = "+ Añadir a este día"; a.addEventListener("click", () => { vvCerrarDia(); atIr("registrar"); setTimeout(() => { const fr = $("fechaRegistro"); if (fr) { fr.value = iso; fr.dispatchEvent(new Event("input", { bubbles: true })); fr.dispatchEvent(new Event("change", { bubbles: true })); } }, 350); }); h.appendChild(a); }
    const cb = document.createElement("button"); cb.type = "button"; cb.className = "qr-cancelar"; cb.textContent = "Cerrar"; h.appendChild(cb);
    o.appendChild(h); document.body.appendChild(o); const t0 = Date.now();
    o.addEventListener("click", e => { if (e.target === o) { if (Date.now() - t0 > 400) vvCerrarDia(); } else if (e.target.closest(".qr-cancelar")) vvCerrarDia(); });
    document.addEventListener("keydown", function esc(e) { if (!$("diaV27675")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { vvCerrarDia(); document.removeEventListener("keydown", esc); } });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("qr-entra"))); h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {}
  }
  /* --- globo central con periodos --- */
  function vvSuma(a, b) { let t = 0; v8Regs().forEach(r => { const f = String(r.fecha).slice(0, 10); if (f >= a && f <= b) t += v9Min(r) || 0; }); return t; }
  function vvPeriodo(per, hoy) {
    const y = hoy.getFullYear(), m = hoy.getMonth(), d = hoy.getDate(), h = fechaISO(hoy);
    if (per === "hoy") { const ay = fechaISO(new Date(y, m, d - 1)); return { total: vvSuma(h, h), et: "hoy", prev: vvSuma(ay, ay), vs: "ayer" }; }
    if (per === "semana") { const dow = (hoy.getDay() + 6) % 7, l = fechaISO(new Date(y, m, d - dow)), l2 = fechaISO(new Date(y, m, d - dow - 7)), h2 = fechaISO(new Date(y, m, d - 7)); return { total: vvSuma(l, h), et: "semana", prev: vvSuma(l2, h2), vs: "sem. ant." }; }
    if (per === "anio") { const ys = m >= 8 ? y : y - 1; return { total: vvSuma(ys + "-09-01", h), et: "año servicio", prev: vvSuma((ys - 1) + "-09-01", fechaISO(new Date(y - 1, m, d))), vs: "año ant." }; }
    return null;
  }
  function vvDelta(x, corto) { const d = x.total - x.prev; if (!x.prev && !x.total) return ""; const t = !d ? "= que " + x.vs : (d > 0 ? "▲ " : "▼ ") + v8Hm(Math.abs(d)) + " vs " + x.vs; return corto && t.length > 17 ? t.split(" vs ")[0] : t; }
  /* Cambia el texto del propio globo (sin capas encima: más seguro en Safari). Guarda el original para volver al mes. */
  function vvAplicarPeriodo() {
    const c = document.querySelector(".orbita-centro, .aurora-centro-v297"); if (!c) return;
    const st = c.querySelector(":scope > strong"), sp = c.querySelector(":scope > span");
    if (VV.per === "mes") {
      if (c.hasAttribute("data-vv-per")) {
        if (st && c.dataset.vvS !== undefined) vvSet(st, c.dataset.vvS); if (sp && c.dataset.vvP !== undefined) vvSet(sp, c.dataset.vvP);
        if (sp) { sp.style.removeProperty("white-space"); sp.style.removeProperty("text-align"); } c.removeAttribute("data-vv-per"); delete c.dataset.vvS; delete c.dataset.vvP;
        if (c.dataset.vvEt !== undefined) { c.setAttribute("aria-label", c.dataset.vvEt); delete c.dataset.vvEt; }
      }
      const w0 = c.querySelector(".vv-per-v27675"); if (w0) w0.remove(); return;
    }
    if (!st || !sp) return; const x = vvPeriodo(VV.per, new Date()); if (!x) return;
    if (!c.hasAttribute("data-vv-per")) { c.dataset.vvS = st.textContent; c.dataset.vvP = sp.textContent; c.dataset.vvEt = c.getAttribute("aria-label") || ""; }
    const old = c.querySelector(".vv-per-v27675"); if (old) old.remove();
    const d = vvDelta(x, true).split(" vs ")[0];
    if (c.getAttribute("data-vv-per") !== VV.per) c.setAttribute("data-vv-per", VV.per); vvSet(st, v8Hm(x.total)); vvSet(sp, x.et + (d ? "\n" + d : "")); sp.style.setProperty("white-space", "pre", "important"); sp.style.setProperty("text-align", "center", "important");
    vvAttr(c, "aria-label", "Total " + x.et + ": " + v8Hm(x.total) + (vvDelta(x) ? ", " + vvDelta(x) : ""));
  }
  function vvCiclo() { VV.per = VV_PER[(VV_PER.indexOf(VV.per) + 1) % VV_PER.length]; vvAplicarPeriodo(); }
  /* --- personaje con consejos --- */
  function vvHabla() {
    const pj = $("progresoPersonaje"); if (!pj) return;
    const L = ["estadoAnimal", "desgloseObjetivo", "mensajeObjetivo"].map(i => { const e = $(i); return e ? e.textContent.trim() : ""; }).filter((x, i, a) => x && a.indexOf(x) === i); if (!L.length) return;
    VV.hab = (VV.hab + 1) % L.length; let g = pj.querySelector(".vv-habla-v27675");
    if (!g) { g = document.createElement("div"); g.className = "vv-habla-v27675"; g.setAttribute("role", "status"); pj.appendChild(g); }
    g.textContent = L[VV.hab]; const a = $("animalProgreso"), pr = pj.getBoundingClientRect(), ar = a ? a.getBoundingClientRect() : pr; g.style.left = "0px";
    const w = g.offsetWidth, x = Math.min(Math.max(4, ar.left - pr.left + ar.width / 2 - w / 2), Math.max(4, pr.width - w - 4)); g.style.left = x + "px";
    vvAnimar(a, [{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], 600);
    clearTimeout(VV.habT); VV.habT = setTimeout(() => { const q = pj.querySelector(".vv-habla-v27675"); if (q) q.remove(); }, 4200);
  }
  /* --- curiosidad: deslizar a los lados --- */
  function vvCuriosidad() {
    const cu = $("curiosidadV27655"); if (!cu || cu.dataset.vv) return; cu.dataset.vv = "1"; let s = null;
    cu.addEventListener("touchstart", e => { const t = e.touches[0]; s = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
    cu.addEventListener("touchend", e => {
      if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; s = null;
      if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return;
      if (CU.lista.length > 1) { CU.i = (CU.i + (dx < 0 ? 1 : CU.lista.length - 1)) % CU.lista.length; cuPintar(0); cuReiniciar(); }
      e.preventDefault();
    });
  }
  function v73Instalar() {
    try {
      vvMover(); vvBarra();
      const pj = $("progresoPersonaje"); if (pj) { vvAttr(pj, "role", "button"); vvAttr(pj, "tabindex", "0"); vvAttr(pj, "aria-label", "Personaje del objetivo: toca para ver un consejo"); }
      vvCuriosidad(); vvAplicarPeriodo();
    } catch (e) { console.warn("[V27675]", e); }
    if (window.__v73) return; window.__v73 = 1;
    document.addEventListener("click", e => {
      const c = e.target.closest && e.target.closest(".orbita-centro, .aurora-centro-v297"); if (c && c.closest("#graficoInicio")) { vvCiclo(); return; }
      const d = e.target.closest && e.target.closest(".sr-dia[data-iso]"); if (d) { vvDia(d.dataset.iso); return; }
      const p = e.target.closest && e.target.closest("#progresoPersonaje"); if (p) vvHabla();
    });
    document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target && e.target.id === "progresoPersonaje") { e.preventDefault(); vvHabla(); } });
    const cl = $("climaDetalleV260"); if (cl) new MutationObserver(vvResumen).observe(cl, { childList: true, characterData: true, subtree: true });
    const g = $("graficoInicio"); if (g) { let pr = false; new MutationObserver(() => { if (VV.per === "mes" || pr) return; pr = true; requestAnimationFrame(() => { pr = false; if (VV.per !== "mes") vvAplicarPeriodo(); }); }).observe(g, { childList: true, subtree: true, characterData: true }); }
    visualCada("periodo-globos",()=>{if(VV.per!=="mes")vvAplicarPeriodo()},15000,{vista:"inicio",alActivar:false});
    const vi = $("vista-inicio"); if (vi) new MutationObserver(() => { if (!vvInicio() && VV.per !== "mes") { VV.per = "mes"; vvAplicarPeriodo(); } vvSiInicio(); }).observe(vi, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { vvSiInicio(); vvPintarBarra(); } });
    window.addEventListener("miServicio:registroGuardadoV188", ev => {
      const reg = ev && ev.detail && ev.detail.registro; if (!reg || !reg.id) return;
      if (reg.creadoEn !== reg.modificadoEn || Date.now() - (Date.parse(reg.creadoEn) || 0) > 8000) return;
      VV.pend = { min: Number(reg.minutos) || 0, tipo: v9Tipo(reg), t: Date.now() }; vvSiInicio(); setTimeout(vvPintarBarra, 100);
    });
    window.MiServicioV27678 = { v74Instalar };
  window.MiServicioV27675 = { vvConfirmar, vvMover, vvBarra, vvCron, vvCelebrar, vvDia, vvPeriodo, vvDelta, vvCiclo, vvHabla, vvTipo, vvPer: () => VV.per };
  }

  /* 60 · V27678 · Pestañas «Plan» (calendario) y «Meta» (meta anual); la barra tiene 6 */
  function plPanel() { return $("panelCalendarioInicio"); }
  function v74Instalar() {
    const p = plPanel(), b = $("botonCalendarioInicio");
    if (p && !p.classList.contains("oculto")) p.classList.add("oculto"); /* en Inicio nunca «expandido»: así Inicio sigue encajando */
    if (b && b.getAttribute("aria-expanded") !== "false") b.setAttribute("aria-expanded", "false");
    const d = $("metaDetalleV260"); if (d && !d.open) d.open = true;
    if (window.__v74) return; window.__v74 = true;
    try { if (typeof guardarInicioCompactoV191 === "function") guardarInicioCompactoV191({ calendario: false }); } catch (e) {}
    document.addEventListener("click", e => {
      const x = e.target.closest && e.target.closest("#botonCalendarioInicio"); if (!x) return;
      e.stopImmediatePropagation(); e.preventDefault(); atIr("plan");
    }, true);
    const vp = $("vista-plan");
    if (vp) new MutationObserver(() => { if (vp.classList.contains("activa")) setTimeout(() => { try { if (typeof actualizarCalendarioInicio === "function") actualizarCalendarioInicio(); } catch (e) {} }, 30); }).observe(vp, { attributes: true, attributeFilter: ["class"] });
  }
  /* 61 · V27685 · Simplificar: frases plegadas (Registrar) y calendario por semana (Plan) */
  const S85_K = "miServicio.planMesCompletoV27685";
  function s85Frases() {
    const f = $("frasesV27655"); if (!f) return;
    if (!f.hasAttribute("data-s85")) {
      f.setAttribute("data-s85", "1"); f.setAttribute("data-plegado-s85", "1");
      f.addEventListener("click", (e) => {
        if (!f.hasAttribute("data-plegado-s85")) return;
        e.preventDefault(); f.removeAttribute("data-plegado-s85");
        const i = $("fraseCampoV27655"); if (i) setTimeout(() => { try { i.focus(); } catch (x) {} }, 30);
      });
    }
  }
  function s85Calendario() {
    const art = document.querySelector("#panelCalendarioInicio .tarjeta-calendario-inicio"), cal = $("calendarioInicio"); if (!art || !cal) return;
    let b = $("semanaMesV27685");
    if (!b) {
      b = document.createElement("button"); b.type = "button"; b.id = "semanaMesV27685"; b.className = "sm-boton-v27685";
      b.addEventListener("click", () => {
        const completo = ls(S85_K) === "1";
        if (completo) { lsDel(S85_K); CL.off = 0; const a = $("mesActualCalendarioV260"); if (a) a.click(); }
        else lsSet(S85_K, "1");
        s85Calendario();
      });
      const ref = art.querySelector(".calendario-cabecera"); if (ref) ref.insertAdjacentElement("afterend", b); else art.insertBefore(b, art.firstChild);
    }
    const completo = ls(S85_K) === "1";
    const kids = [...cal.children].filter(e => !e.classList.contains("cal-semtot-v27706")), hoy = kids.findIndex(e => e.classList.contains("hoy") && !e.classList.contains("calendario-otro-mes-v260"));
    const semana = !completo && (hoy >= 0 || CL.off !== 0); let fila = hoy >= 0 ? Math.floor(hoy / 7) : 0;
    if (semana && CL.off !== 0) { const r = cl106Fila(kids); if (r === -2) return; if (r >= 0) fila = r; }
    if (!semana || CL.off === 0) CL.nav = 0;
    if (semana) { if (art.getAttribute("data-sem-v27685") !== "1") art.setAttribute("data-sem-v27685", "1"); } else if (art.hasAttribute("data-sem-v27685")) art.removeAttribute("data-sem-v27685");
    kids.forEach((e, i) => { const ocultar = semana && Math.floor(i / 7) !== fila; if (e.classList.contains("fila-oc-v27685") !== ocultar) e.classList.toggle("fila-oc-v27685", ocultar); });
    const txt = completo ? "Ver solo esta semana" : "Ver mes completo ›";
    if (b.textContent !== txt) b.textContent = txt;
    if (!cal.hasAttribute("data-obs-s85")) {
      cal.setAttribute("data-obs-s85", "1");
      new MutationObserver(() => { clearTimeout(window.__s85t); window.__s85t = setTimeout(s85Calendario, 60); }).observe(cal, { childList: true });
    }
  }
  function s85Instalar() { s85Frases(); s85Calendario(); try { s89Insights(); } catch (e) {} try { aj91Instalar(); } catch (e) {} try { fr94Instalar(); } catch (e) {} try { cu95Instalar(); } catch (e) {} try { ra97Instalar(); } catch (e) {} try { no98Instalar(); } catch (e) {} try { ca100Instalar(); } catch (e) {} try { me102Instalar(); } catch (e) {} try { pm103Instalar(); } catch (e) {} try { vz103Instalar(); } catch (e) {} try { hd104Instalar(); } catch (e) {} try { vd104Instalar(); } catch (e) {} try { an105Instalar(); } catch (e) {} try { st105Instalar(); } catch (e) {} try { bg105Instalar(); } catch (e) {} try { cl106Gestos(); cl106Instalar(); cl106Titulo(); } catch (e) {} try { rm108Instalar(); } catch (e) {} try { px109Instalar(); } catch (e) {} try { v110Instalar(); } catch (e) {} try { tq111Instalar(); } catch (e) {} try { ix112Instalar(); hs112Instalar(); } catch (e) {} try { gc114Instalar(); } catch (e) {} try { cx115Instalar(); } catch (e) {} try { tc116Instalar(); } catch (e) {} try { pt117Instalar(); } catch (e) {} try { x118Instalar(); } catch (e) {} }

  /* 62 · V27689 · Datos: tarjeta «Lo que dicen tus datos» (ritmo, día fuerte, racha) */
  function s89Textos() {
    const regs = registros().filter(r => Number(r.minutos) > 0), out = [];
    if (!regs.length) return out;
    const hoy = new Date(), mes = fechaISO(hoy).slice(0, 7), dia = hoy.getDate(), dm = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
    const mm = regs.filter(r => String(r.fecha).startsWith(mes)).reduce((a, r) => a + Number(r.minutos), 0), ob = objetivo();
    if (ob > 0) {
      const dif = mm - ob * dia / dm;
      out.push(["🎯", Math.abs(dif) < 15 ? "Vas justo al ritmo del mes" : dif > 0 ? "Vas " + fmt(dif) + " por encima del ritmo del mes" : "Te faltan " + fmt(-dif) + " para ir al ritmo del mes"]);
    } else out.push(["🎯", "Este mes llevas " + fmt(mm)]);
    const desde = new Date(hoy.getTime() - 90 * 864e5), dsd = fechaISO(desde), porDia = {}, fechas = {};
    regs.forEach(r => { const f = String(r.fecha).slice(0, 10); if (f < dsd) return; porDia[f] = (porDia[f] || 0) + Number(r.minutos); });
    const acum = [0, 0, 0, 0, 0, 0, 0], cont = [0, 0, 0, 0, 0, 0, 0];
    Object.keys(porDia).forEach(f => { const d = new Date(f + "T12:00:00").getDay(); acum[d] += porDia[f]; cont[d]++; });
    const total = cont.reduce((a, b) => a + b, 0);
    if (total >= 6) {
      let mejor = -1, med = 0;
      for (let d = 0; d < 7; d++) if (cont[d] >= 2 && acum[d] / cont[d] > med) { med = acum[d] / cont[d]; mejor = d; }
      if (mejor >= 0) out.push(["📅", "Tu día más fuerte: " + ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][mejor] + " (media " + fmt(med) + ")"]);
    }
    let n = 0, d = new Date(hoy.getTime()); if (!porDia[fechaISO(d)]) d = new Date(d.getTime() - 864e5);
    const todas = {}; regs.forEach(r => { todas[String(r.fecha).slice(0, 10)] = 1; });
    while (todas[fechaISO(d)]) { n++; d = new Date(d.getTime() - 864e5); }
    if (n >= 2) out.push(["🔥", "Racha de " + n + " días seguidos registrando"]);
    return out;
  }
  function s89Insights() {
    const ancla = $("segmentoStatsV264"); if (!ancla) return;
    let c = $("insightsV27689");
    if (!c) { c = document.createElement("section"); c.id = "insightsV27689"; c.className = "tarjeta insights-v27689"; c.innerHTML = '<h2 class="titulo-bloque-v267">Lo que dicen tus datos</h2><ul></ul>'; ancla.insertAdjacentElement("afterend", c); }
    const t = s89Textos(), firma = t.map(x => x[1]).join("|");
    if (c.getAttribute("data-f") === firma) return;
    c.setAttribute("data-f", firma); c.hidden = !t.length;
    const ul = c.querySelector("ul"); ul.textContent = "";
    t.forEach(x => { const li = document.createElement("li"); const i = document.createElement("span"); i.setAttribute("aria-hidden", "true"); i.textContent = x[0]; li.appendChild(i); li.appendChild(document.createTextNode(" " + x[1])); ul.appendChild(li); });
  }

  /* 63 · V27691 · Ajustes organizado: menú de 4 secciones (Apariencia, Mis datos, Sincronización, Ayuda) que abren su pantalla */
  const AJ91 = [
    { id: "apariencia", ico: "🎨", tit: "Apariencia", els: ["aparienciaV201"], sub: () => { const e = document.querySelector("#aparienciaV201 .aj-resumen-v27629"); return e ? e.textContent.trim() : "Modo, tema y qué se ve"; } },
    { id: "datos", ico: "💾", tit: "Mis datos", els: ["copiaFilaV27633", "seguridadDatosV260"], sub: () => { const c = document.querySelector("#copiaFilaV27633 .cp-txt"); const t = c && c.lastElementChild ? c.lastElementChild.textContent.trim() : ""; return t || "Copia de seguridad y registros"; } },
    { id: "sync", ico: "☁️", tit: "Sincronización y copias", els: ["sincronizacionDetalleV260", "oneDriveSeccionV260"], sub: () => { const e = document.querySelector("#sincronizacionDetalleV260 .aj-resumen-v27629, #sincronizacionDetalleV260 summary small"); return e && e.textContent.trim() ? e.textContent.trim() : "OneDrive y calendario"; } },
    { id: "ayuda", ico: "❓", tit: "Ayuda y versión", els: ["ayudaBreveV260", "acercaV27649"], sub: () => { const e = document.querySelector("#acercaV27649 summary small, #acercaV27649 .aj-resumen-v27629"); return "Guía rápida · " + (e && e.textContent.trim() ? e.textContent.trim() : "versión"); } }
  ];
  function aj91Poner(id) {
    const v = $("vista-ajustes"); if (!v) return;
    if (!id) { v.removeAttribute("data-aj-sub"); } else {
      v.setAttribute("data-aj-sub", id);
      AJ91.find(g => g.id === id).els.forEach(i => { const d = $(i); if (d && d.tagName === "DETAILS" && (id !== "ayuda") && !d.open) d.open = true; });
      const t = $("ajSubTitV27691"); if (t) t.textContent = AJ91.find(g => g.id === id).ico + " " + AJ91.find(g => g.id === id).tit;
    }
    try { window.scrollTo({ top: 0, behavior: "auto" }); } catch (e) {}
  }
  function aj91Instalar() {
    if($("e08Ajustes"))return; // Evolution 08 replaces the old settings menu.
    const v = $("vista-ajustes"); if (!v) return;
    AJ91.forEach(g => g.els.forEach(i => { const e = $(i); if (e && e.getAttribute("data-ajg") !== g.id) e.setAttribute("data-ajg", g.id); }));
    let m = $("ajMenuV27691");
    if (!m) {
      m = document.createElement("nav"); m.id = "ajMenuV27691"; m.className = "aj-menu-v27691"; m.setAttribute("aria-label", "Secciones de Ajustes");
      AJ91.forEach(g => { const b = document.createElement("button"); b.type = "button"; b.className = "aj-fila-v27691"; b.setAttribute("data-g", g.id); b.innerHTML = '<span class="aj-ico-v27691" aria-hidden="true"></span><span class="aj-tx-v27691"><b></b><small></small></span><span class="aj-fl-v27691" aria-hidden="true">›</span>'; b.querySelector(".aj-ico-v27691").textContent = g.ico; b.querySelector("b").textContent = g.tit; b.addEventListener("click", () => aj91Poner(g.id)); m.appendChild(b); });
      const cab = document.createElement("div"); cab.id = "ajSubCabV27691"; cab.className = "aj-subcab-v27691";
      cab.innerHTML = '<button type="button" class="aj-atras-v27691">‹ Ajustes</button><h2 id="ajSubTitV27691"></h2>'; cab.querySelector("button").addEventListener("click", () => aj91Poner(""));
      v.insertBefore(cab, v.firstChild);
      const bu = $("buscarAjustesV27649"); bu && bu.addEventListener("input", () => { if (bu.value.trim() && v.hasAttribute("data-aj-sub")) v.removeAttribute("data-aj-sub"); });
      new MutationObserver(() => { const a = v.classList.contains("activa"); if (a !== !!v.__aj91a) { v.__aj91a = a; if (a) v.removeAttribute("data-aj-sub"); } }).observe(v, { attributes: true, attributeFilter: ["class"] });
    }
    const ref = ($("perfilCabV27629") && (typeof ajxPerfilDet === "function" && ajxPerfilDet() || $("perfilCabV27629")));
    if (ref && m.previousElementSibling !== ref) ref.insertAdjacentElement("afterend", m);
    AJ91.forEach(g => { const b = m.querySelector('[data-g="' + g.id + '"] small'); if (b) { const t = g.sub(); if (b.textContent !== t) b.textContent = t; } });
  }

  /* 64 · V27694 · Franja del día para el fondo de Inicio (solo un atributo; se escribe si cambia) */
  function fr94Instalar() {
    const h = new Date().getHours();
    const f = h >= 6 && h < 12 ? "manana" : (h >= 12 && h < 20 ? "tarde" : "noche");
    const r = document.documentElement;
    if (r.getAttribute("data-franja-v27694") !== f) r.setAttribute("data-franja-v27694", f);
    if (!window.__fr94T) window.__fr94T = setInterval(() => { try { fr94Instalar(); } catch (e) {} }, 600000);
  }

  /* 65 · V27695 · Las cifras clave cuentan desde 0 al abrir una pestaña, y la pantera responde al toque */
  const CU95_RE = /^\d+(?:[.,]\d+)?(?:\s?(?:h|min|%))?(?:\s\d+(?:[.,]\d+)?\s?(?:min|h))?$/;
  const CU95_SEL = ["#graficoInicio .orbita-actividad > span:not(.sector-icono)", "#graficoInicio .orbita-actividad > b", "#porcentajeObjetivo",
    "#vista-metaanual strong", "#vista-metaanual output", "#vista-estadisticas strong", "#vista-estadisticas output", "#vista-plan strong"];
  let cu95Ult = 0;
  function cu95Contar(el) {
    if (!el || el.children.length || el.offsetHeight === 0) return;
    if (el.closest && el.closest(".orbita-centro")) return; /* el globo central guarda y restaura su texto (periodos): no se anima */
    const fin = el.textContent;
    if (!/\d/.test(fin) || !/(h|min|%)/.test(fin) || !CU95_RE.test(fin.trim()) || fin.length > 16) return;
    if (parseFloat(getComputedStyle(el).fontSize) < 13) return;
    const partes = fin.split(/(\d+(?:[.,]\d+)?)/);
    const t0 = performance.now(), dur = 650;
    let ultimo = null;
    function pinta(f) {
      const txt = partes.map((p, i) => {
        if (i % 2 === 0) return p;
        const dec = (p.split(/[.,]/)[1] || "").length;
        const v = parseFloat(p.replace(",", ".")) * f;
        return (dec ? v.toFixed(dec) : String(Math.round(v))).replace(".", p.includes(",") ? "," : ".");
      }).join("");
      ultimo = txt; el.textContent = txt;
    }
    function paso(now) {
      if (ultimo !== null && el.textContent !== ultimo) return; /* otro código ha cambiado el texto: no se pisa */
      const x = Math.max(0, Math.min(1, (now - t0) / dur));
      const f = 1 - Math.pow(1 - x, 3);
      if (x >= 1) { el.textContent = fin; return; }
      pinta(f); requestAnimationFrame(paso);
    }
    pinta(0); requestAnimationFrame(paso);
  }
  function cu95Vista() {
    try {
      if (movReducido() || document.documentElement.hasAttribute("data-ahorro-v27670")) return;
      const ahora = Date.now(); if (ahora - cu95Ult < 700) return; cu95Ult = ahora;
      const v = document.querySelector(".vista.activa"); if (!v) return;
      CU95_SEL.forEach((sel) => document.querySelectorAll(sel).forEach((el) => { if (v.contains(el)) cu95Contar(el); }));
    } catch (e) {}
  }
  function cu95Instalar() {
    if (window.__cu95) return; window.__cu95 = true;
    // Las cifras se presentan directamente, sin simular datos intermedios.
    // Se conserva la animación del personaje al tocarlo.
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("#progresoPersonaje");
      const an = a && document.getElementById("animalProgreso");
      if (!an || movReducido()) return;
      an.classList.remove("salto-v27695"); void an.offsetWidth; an.classList.add("salto-v27695");
      setTimeout(() => an.classList.remove("salto-v27695"), 900);
    });
  }

  /* 66 · V27697 · Destellos al subir la racha y accesorio de la pantera según la hora y el tiempo */
  const RA97_K = "miServicio.rachaVistaV27697";
  function ra97Racha() {
    try {
      const ll = document.querySelector(".sr-llama b"); if (!ll) return;
      const n = parseInt(ll.textContent, 10); if (!isFinite(n)) return;
      const ant = ls(RA97_K); const previo = ant === null || ant === "" ? null : parseInt(ant, 10);
      if (previo === n) return;
      lsSet(RA97_K, String(n));
      if (previo === null || n < previo) return;
      if (!vvInicio() || document.hidden || movReducido() || document.documentElement.hasAttribute("data-ahorro-v27670")) return;
      const caja = document.querySelector(".sr-llama"), ico = caja.querySelector(".sr-ico"); if (!caja || !ico) return;
      vvAnimar(ico, [{ scale: "1", rotate: "0deg" }, { scale: "1.6", rotate: "-12deg" }, { scale: "1", rotate: "0deg" }], 900);
      vvAnimar(ll, [{ scale: "1" }, { scale: "1.5" }, { scale: "1" }], 800);
      const hito = n % 7 === 0, cuantos = hito ? 14 : 7, r0 = caja.getBoundingClientRect(), i0 = ico.getBoundingClientRect();
      const cx = i0.left - r0.left + i0.width / 2, cy = i0.top - r0.top + i0.height / 2;
      if (getComputedStyle(caja).position === "static") caja.style.position = "relative";
      for (let k = 0; k < cuantos; k++) {
        const e = document.createElement("i"); e.className = "chispa-racha-v297"; e.setAttribute("aria-hidden", "true");
        e.textContent = k % 2 ? "✦" : "✧"; e.style.left = cx + "px"; e.style.top = cy + "px"; caja.appendChild(e);
        const a = (k / cuantos) * Math.PI * 2, d = 22 + (k % 3) * 9;
        if (e.animate) e.animate([{ translate: "0 0", opacity: 1, scale: ".6" }, { translate: Math.cos(a) * d + "px " + Math.sin(a) * d + "px", opacity: 0, scale: "1.3" }], { duration: 900 + (k % 3) * 120, easing: "cubic-bezier(.2,.8,.3,1)" });
        setTimeout(() => { if (e.parentNode) e.remove(); }, 1200);
      }
    } catch (e) {}
  }
  function ge97Gesto() {
    try {
      const an = $("animalProgreso"); if (!an) return;
      const T = $("tiempoTemperatura"), D = $("tiempoDescripcion");
      const temp = T && /-?\d/.test(T.textContent) ? parseInt(T.textContent.replace("−", "-"), 10) : null;
      const desc = D ? D.textContent.toLowerCase() : "", h = new Date().getHours();
      const hayTiempo = temp !== null && !/no disponible|consultando|preparando/.test(desc);
      let e = "";
      /* V27702 · Si el cronómetro está en marcha, la pantera «hace» la actividad */
      let cr = null; try { cr = ciEstado(); } catch (x) {}
      const EMO_ACT = { ministerio: "📖", ldc: "🎧", asambleas: "🎤", otras: "✨" };
      const hoyIso = fechaISO(new Date());
      let minHoy = 0; try { registros().forEach((r) => { if (String(r.fecha).slice(0, 10) === hoyIso) minHoy += Math.max(0, Number(r.minutos) || 0); }); } catch (x) {}
      if (an.classList.contains("activo-v27702") !== !!cr) an.classList.toggle("activo-v27702", !!cr);
      if (cr) e = EMO_ACT[cr.tipo] || "⏱️";
      else if (hayTiempo && /lluv|llovizn|tormenta|chubasc/.test(desc)) e = "☂️";
      else if (hayTiempo && (/nieve|nevad/.test(desc) || temp <= 3)) e = "🧣";
      else if (h >= 22 || h < 6) e = "💤";
      else if (hayTiempo && temp >= 29) e = "🕶️";
      else if (hayTiempo && temp <= 8) e = "🧣";
      else if (minHoy > 0 && h >= 6 && h < 22) e = "⭐";
      else if (h >= 6 && h < 10) e = "☕";
      let g = an.querySelector(":scope > .gesto-v297");
      if (!e) { if (g) g.remove(); return; }
      if (!g) { g = document.createElement("span"); g.className = "gesto-v297"; g.setAttribute("aria-hidden", "true"); an.appendChild(g); }
      if (g.textContent !== e) g.textContent = e;
    } catch (e) {}
  }
  function ra97Instalar() { ra97Racha(); ge97Gesto(); }

  /* 67 · V27698 · «Te faltan…» pasa a una pastilla dentro de la escena y la pantera se acuesta de noche */
  function no98Instalar() {
    try {
      const pp = $("progresoPersonaje"), msg = $("mensajeObjetivo");
      if (pp && msg && msg.parentNode !== pp) pp.appendChild(msg);
      const an = $("animalProgreso"); if (!an) return;
      const noche = franjaDia() === "noche";
      if (an.classList.contains("dormida-v298") !== noche) an.classList.toggle("dormida-v298", noche);
      let z = an.querySelector(":scope > .zzz-v298"), m = an.querySelector(":scope > .manta-v298");
      if (noche && !z) {
        z = document.createElement("span"); z.className = "zzz-v298"; z.setAttribute("aria-hidden", "true"); z.innerHTML = "<i>z</i><i>z</i><i>z</i>"; an.appendChild(z);
        m = document.createElement("span"); m.className = "manta-v298"; m.setAttribute("aria-hidden", "true");
        m.innerHTML = '<svg viewBox="0 0 100 52" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="mantaG98" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9d8cff"/><stop offset="1" stop-color="#5f4cd0"/></linearGradient></defs><path d="M2 52C1 36 8 26 22 27C31 19 42 17 54 21C66 15 82 18 91 27C98 33 99 43 97 52Z" fill="url(#mantaG98)"/><path d="M10 31C20 28 26 36 24 52M38 24C46 30 46 40 42 52M62 23C70 29 72 40 68 52M82 27C88 33 90 42 88 52" fill="none" stroke="#3c2aa0" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/><path d="M14 30C26 24 40 21 54 24C68 20 80 22 90 29" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M84 28C92 34 94 42 93 52L98 52C99 43 98 33 91 27Z" fill="#fff" fill-opacity=".22"/></svg>'; an.appendChild(m);
        const al = document.createElement("span"); al.className = "almohada-v298"; al.setAttribute("aria-hidden", "true"); an.appendChild(al);
      } else if (!noche && z) { z.remove(); if (m) m.remove(); const al = an.querySelector(":scope > .almohada-v298"); if (al) al.remove(); }
    } catch (e) {}
  }

  /* 68 · V27700 · Calendario: nivel de color de cada día y resumen de la semana */
  function ca100Instalar() {
    try {
      const mes = $("calendarioInicio"); if (!mes) return;
      const dias = [...mes.querySelectorAll(".calendario-dia[data-fecha-v260]")]; if (!dias.length) return;
      dias.forEach((b) => {
        const m = /(?:(\d+) h)?\s*(?:(\d+) min)?\s+de actividad/.exec(b.getAttribute("aria-label") || "");
        const min = m ? (parseInt(m[1] || "0", 10) * 60 + parseInt(m[2] || "0", 10)) : 0;
        const n = !b.classList.contains("con-actividad") || !min ? "0" : (min < 60 ? "1" : (min < 150 ? "2" : "3"));
        if (b.getAttribute("data-nivel-v27700") !== n) b.setAttribute("data-nivel-v27700", n);
      });
      const modoSemana = dias.filter((b) => b.offsetParent !== null).length <= 7;
      let r = $("semanaResumenV27700");
      const visibles = dias.filter((b) => b.offsetParent !== null);
      if (!modoSemana || !visibles.length) { if (r) r.hidden = true; return; }
      const f0 = visibles[0].getAttribute("data-fecha-v260"), f1 = visibles[visibles.length - 1].getAttribute("data-fecha-v260");
      const tot = registros().filter((x) => String(x.fecha).slice(0, 10) >= f0 && String(x.fecha).slice(0, 10) <= f1).reduce((a, x) => a + (Number(x.minutos) || 0), 0);
      const meta = Math.round(objetivo() * 7 / 30);
      if (!r) {
        r = document.createElement("div"); r.id = "semanaResumenV27700"; r.className = "semana-resumen-v27700"; r.innerHTML = '<span class="srv-texto"></span><span class="srv-barra"><i></i></span>';
        const fila = document.querySelector(".tarjeta-calendario-inicio .calendario-semana"); if (!fila) return; fila.parentNode.insertBefore(r, fila);
      }
      if (r.hidden) r.hidden = false;
      const txt = (CL.off === 0 ? "Esta semana" : cl106Rango(f0, f1)) + " · " + fmt(tot) + (meta ? " de " + fmt(meta) : "");
      const t = r.querySelector(".srv-texto"); if (t.textContent !== txt) t.textContent = txt;
      const w = meta ? Math.min(100, Math.round(tot * 100 / meta)) : (tot ? 100 : 0);
      const i = r.querySelector(".srv-barra i"); if (i.style.width !== w + "%") i.style.width = w + "%";
    } catch (e) {}
  }

  /* 69 · V27702 · Meta anual vacía con tu personaje */
  function me102Instalar() {
    try {
      const c = $("metaSinObjetivo"); if (!c || c.querySelector(".msv-img-v27702")) return;
      const src = (document.querySelector("#animalProgreso img") || {}).src; if (!src) return;
      const ic = c.querySelector(":scope > span"); if (!ic) return;
      const im = document.createElement("img"); im.className = "msv-img-v27702"; im.alt = ""; im.setAttribute("aria-hidden", "true"); im.src = src;
      ic.textContent = ""; ic.appendChild(im);
      const p = c.querySelector("p"); if (p && !c.querySelector(".msv-nota-v27702")) { const n = document.createElement("small"); n.className = "msv-nota-v27702"; n.textContent = "Mientras tanto, tu objetivo del mes sigue contando en Inicio."; p.insertAdjacentElement("afterend", n); }
    } catch (e) {}
  }

  /* 70 · V27703 · La pantera te habla · Próxima medalla · Cronómetro olvidado */
  function hz103(min) {
    min = Math.round(Math.max(0, min)); const h = Math.floor(min / 60), m = min % 60;
    const a = h ? h + (h === 1 ? " hora" : " horas") : "", b = m ? m + (m === 1 ? " minuto" : " minutos") : "";
    return a && b ? a + " y " + b : (a || b || "cero minutos");
  }
  function pm103Datos() {
    const regs = registros(), hoy = new Date(), hoyIso = fechaISO(hoy), clave = hoyIso.slice(0, 7);
    let minHoy = 0, minSem = 0; const lun = new Date(hoy); lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7)); const lunIso = fechaISO(lun);
    regs.forEach((r) => { const f = String(r.fecha).slice(0, 10), m = Math.max(0, Number(r.minutos) || 0); if (f === hoyIso) minHoy += m; if (f >= lunIso && f <= hoyIso) minSem += m; });
    const mes = regs.filter((r) => String(r.fecha).startsWith(clave + "-"));
    let cm = 0; try { cm = calcularComputoMesMeta(mes).computable; } catch (e) { cm = mes.reduce((a, r) => a + Math.max(0, Number(r.minutos) || 0), 0); }
    let info = null; try { info = window.MiServicioV267.calcularLogros(regs); } catch (e) {}
    return { minHoy, minSem, cm, obj: objetivo(), info };
  }
  function pm103Proxima(d) {
    const info = d.info; if (!info) return null; const g = info.ganados || {}, c = [];
    [[3, "racha3", "🔥", "En marcha"], [7, "racha7", "⚡", "Semana de constancia"], [14, "racha14", "🚀", "Imparable"]].forEach(([n, id, ic, nom]) => {
      if (!g[id]) c.push({ id, ic, nom, frac: Math.min(0.999, info.rachaActual / n), falta: (n - info.rachaActual) + ((n - info.rachaActual) === 1 ? " día seguido" : " días seguidos"), habla: (n - info.rachaActual) + ((n - info.rachaActual) === 1 ? " día seguido" : " días seguidos") });
    });
    [[50, "h50", "⏳"], [100, "h100", "⌛"], [250, "h250", "💎"], [500, "h500", "👑"]].forEach(([h, id, ic]) => {
      if (!g[id]) { const f = Math.max(0, h * 60 - info.horasTotales); c.push({ id, ic, nom: h + " horas", frac: Math.min(0.999, info.horasTotales / (h * 60)), falta: fmt(f), habla: hz103(f) }); }
    });
    if (!g.objetivo && d.obj > 0) { const f = Math.max(0, d.obj - d.cm); c.push({ id: "objetivo", ic: "🎯", nom: "Objetivo cumplido", frac: Math.min(0.999, d.cm / d.obj), falta: fmt(f), habla: hz103(f) }); }
    c.sort((a, b) => b.frac - a.frac); return c[0] || null;
  }
  let pm103Clave = "";
  function pm103Instalar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    try {
      const ref = $("semanaRachaV27631"); if (!ref) return;
      const regs = registros(), ult = regs.length ? String(regs[regs.length - 1].fecha) : "", clave = regs.length + "|" + ult + "|" + fechaISO(new Date()) + "|" + objetivo();
      let sec = $("proxMedallaV27703");
      if (sec && clave === pm103Clave) return;
      const d = pm103Datos(), p = pm103Proxima(d);
      if (!p) { if (sec) sec.remove(); pm103Clave = clave; return; }
      if (!sec) {
        sec = document.createElement("div"); sec.id = "proxMedallaV27703"; sec.className = "pm-sec-v27703";
        sec.innerHTML = '<button type="button" class="pm-v27703" aria-label="Ver tus medallas"><span class="pm-anillo-v27703"><b class="pm-ico-v27703"></b></span><span class="pm-txt-v27703"><small>Próxima medalla</small><strong class="pm-nom-v27703"></strong><em class="pm-falta-v27703"></em></span><span class="pm-flecha-v27703" aria-hidden="true">›</span></button>';
        ref.appendChild(sec);
        sec.querySelector("button").addEventListener("click", () => {
          const n = document.querySelector('.nav-item[data-vista="estadisticas"]'); if (n) n.click();
          setTimeout(() => { const t = [...document.querySelectorAll("#vista-estadisticas button")].find((b) => b.textContent.trim() === "Más" && b.offsetParent); if (t) t.click(); setTimeout(() => { try { ix112Ir("logrosV267"); } catch (e) {} const l = $("logrosV267"); if (l && l.scrollIntoView) l.scrollIntoView({ block: "start", behavior: movReducido() ? "auto" : "smooth" }); }, 350); }, 350);
        });
      }
      const set = (sel, v) => { const e = sec.querySelector(sel); if (e && e.textContent !== v) e.textContent = v; };
      set(".pm-ico-v27703", p.ic); set(".pm-nom-v27703", p.nom); set(".pm-falta-v27703", "Te faltan " + p.falta);
      const pc = Math.round(p.frac * 100) + "%"; const an = sec.querySelector(".pm-anillo-v27703"); if (an.style.getPropertyValue("--p") !== pc) an.style.setProperty("--p", pc);
      pm103Clave = clave;
    } catch (e) {}
  }

  /* La pantera te habla (voz del sistema, sin conexión) */
  const VZ = { hablando: false };
  function vz103Texto() {
    const d = pm103Datos(), h = new Date().getHours(), t = [];
    t.push(h < 13 ? "Buenos días." : h < 21 ? "Buenas tardes." : "Buenas noches.");
    t.push(d.minHoy > 0 ? "Hoy llevas " + hz103(d.minHoy) + "." : "Hoy todavía no has registrado actividad.");
    if (d.minSem > 0) t.push("Esta semana llevas " + hz103(d.minSem) + ".");
    let pc = 0;
    if (d.obj > 0) {
      pc = Math.round(d.cm * 100 / d.obj);
      t.push("En el mes llevas " + hz103(d.cm) + " de " + hz103(d.obj) + ", el " + pc + " por ciento." + (d.cm >= d.obj ? " ¡Objetivo cumplido!" : " Te faltan " + hz103(d.obj - d.cm) + "."));
    }
    if (d.info && d.info.rachaActual >= 2) t.push("Llevas " + d.info.rachaActual + " días seguidos.");
    const p = pm103Proxima(d); if (p) t.push("Tu próxima medalla es " + p.nom + ": te faltan " + p.habla + ".");
    t.push(pc >= 100 ? "¡Enhorabuena, lo has conseguido!" : pc >= 60 ? "Vas a muy buen ritmo." : "Poco a poco, tú puedes.");
    return t.join(" ");
  }
  function vz103Voz() {
    try { const vs = window.speechSynthesis.getVoices() || []; return vs.find((v) => /^es[-_]ES/i.test(v.lang)) || vs.find((v) => /^es/i.test(v.lang)) || null; } catch (e) { return null; }
  }
  function vz103Parar() {
    VZ.hablando = false;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    const an = $("animalProgreso"); if (an) an.classList.remove("habla-v27703");
    const b = $("vozPanteraV27703"); if (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }
    const bu = $("hablaBurbujaV27703"); if (bu) bu.hidden = true;
  }
  function vz103Hablar() {
    if (VZ.hablando) { vz103Parar(); return; }
    const texto = vz103Texto(), b = $("vozPanteraV27703"), an = $("animalProgreso");
    let bu = $("hablaBurbujaV27703");
    if (!bu) { bu = document.createElement("div"); bu.id = "hablaBurbujaV27703"; bu.className = "habla-burbuja-v27703"; bu.setAttribute("role", "status"); const pp = $("progresoPersonaje"); if (pp) pp.appendChild(bu); }
    bu.textContent = texto; bu.hidden = false;
    VZ.hablando = true; if (b) { b.classList.add("on"); b.setAttribute("aria-pressed", "true"); } if (an) an.classList.add("habla-v27703");
    const fin = () => { if (VZ.hablando) vz103Parar(); };
    try {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") { setTimeout(fin, Math.min(15000, 3000 + texto.length * 45)); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto); u.lang = "es-ES"; u.rate = 1; u.pitch = 1.05;
      const v = vz103Voz(); if (v) u.voice = v;
      u.onend = fin; u.onerror = fin; window.speechSynthesis.speak(u);
      setTimeout(fin, Math.min(60000, 6000 + texto.length * 90));
    } catch (e) { setTimeout(fin, 4000); }
  }
  function vz103Instalar() {
    try {
      const pp = $("progresoPersonaje"); if (!pp || $("vozPanteraV27703")) return;
      const b = document.createElement("button"); b.type = "button"; b.id = "vozPanteraV27703"; b.className = "voz-pantera-v27703";
      b.setAttribute("aria-label", "Escuchar cómo vas"); b.setAttribute("aria-pressed", "false"); b.title = "Escuchar cómo vas";
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5H4z" fill="currentColor"/><path d="M15.2 9a4 4 0 0 1 0 6M17.6 6.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      b.addEventListener("click", (ev) => { ev.stopPropagation(); vz103Hablar(); });
      pp.appendChild(b);
      document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible" && VZ.hablando) vz103Parar(); });
    } catch (e) {}
  }

  /* Cronómetro olvidado: si lleva muchas horas en marcha, pregunta a qué hora terminaste */
  const OL = { K: "miServicio.olvidoPosponeV27703", UMBRAL: 5 * 3600000 };
  function ol103Cerrar() { const o = $("olvidoCronV27703"); if (o) o.remove(); }
  function ol103Comprobar() {
    try {
      if ($("olvidoCronV27703")) return;
      let e = null; try { e = JSON.parse(localStorage.getItem("miServicio.cronometroV264") || "null"); } catch (x) {}
      if (!e || !(e.inicio > 0) || e.pausado) return;
      const ahora = Date.now(), trans = ahora - e.inicio - (Number(e.pausas) || 0);
      if (trans < OL.UMBRAL) return;
      let pos = 0; try { pos = Number(sessionStorage.getItem(OL.K)) || 0; } catch (x) {}
      if (pos > ahora) return;
      const ini = new Date(e.inicio), hhmm = (d) => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      const sug = new Date(Math.min(ahora, e.inicio + 2 * 3600000));
      const nombre = nombreTipo(e.tipo) || "actividad";
      const ov = document.createElement("div"); ov.id = "olvidoCronV27703"; ov.className = "olvido-v27703"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Cronómetro olvidado");
      ov.innerHTML = '<div class="olvido-hoja-v27703"><h3>¿Sigues con el cronómetro?</h3><p>Tu cronómetro de <b></b> lleva <b class="ol-dur"></b> en marcha, desde las <b class="ol-ini"></b>.</p><label>¿A qué hora terminaste?<input type="time" class="ol-hora" required></label><p class="ol-error" hidden></p><div class="olvido-botones-v27703"><button type="button" class="ol-ok">Terminar a esa hora</button><button type="button" class="ol-sigo">Sigo en marcha</button></div><small>Se cargará en el formulario para que lo revises antes de guardar.</small></div>';
      const bs = ov.querySelectorAll("b"); bs[0].textContent = nombre; bs[1].textContent = fmt(trans / 60000); bs[2].textContent = hhmm(ini);
      ov.querySelector(".ol-hora").value = hhmm(sug);
      ov.querySelector(".ol-sigo").addEventListener("click", () => { try { sessionStorage.setItem(OL.K, String(Date.now() + 3 * 3600000)); } catch (x) {} ol103Cerrar(); });
      ov.querySelector(".ol-ok").addEventListener("click", () => {
        const v = ov.querySelector(".ol-hora").value, er = ov.querySelector(".ol-error"), m = /^(\d{2}):(\d{2})$/.exec(v);
        const mal = (t) => { er.textContent = t; er.hidden = false; };
        if (!m) return mal("Elige la hora a la que terminaste.");
        const fin = new Date(e.inicio); fin.setHours(+m[1], +m[2], 0, 0); if (fin.getTime() <= e.inicio) fin.setDate(fin.getDate() + 1);
        if (fin.getTime() <= e.inicio || fin.getTime() > Date.now() + 60000) return mal("Esa hora no es posible: debe ser después de las " + hhmm(ini) + " y no futura.");
        let act = null; try { act = JSON.parse(localStorage.getItem("miServicio.cronometroV264") || "null"); } catch (x) {}
        if (!act || act.inicio !== e.inicio) { ol103Cerrar(); return; }
        act.pausado = Math.min(fin.getTime(), Date.now());
        try { localStorage.setItem("miServicio.cronometroV264", JSON.stringify(act)); } catch (x) { return mal("No se pudo guardar (sin espacio)."); }
        ol103Cerrar();
        const n = document.querySelector('.nav-item[data-vista="registrar"]'); if (n) n.click();
        setTimeout(() => { const t = $("cronTerminarV264"); if (t) t.click(); }, 400);
      });
      document.body.appendChild(ov);
    } catch (x) {}
  }
  function ol103Instalar() {
    setTimeout(ol103Comprobar, 2500);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(ol103Comprobar, 800); });
    setInterval(ol103Comprobar, 300000);
  }
  window.MiServicioV27703 = { hz103, vz103Texto, pm103Proxima, pm103Datos, ol103Comprobar };
  ol103Instalar();

  /* 71 · V27704 · Historial de 14 días (IndexedDB) y «Registrar varios días» */
  const HD = { MAX: 14 };
  function hd104Anotar(n, raw) {
    const dia = fechaISO(new Date());
    return rbAbrir().then((db) => new Promise((res) => {
      try {
        const tx = db.transaction("dias", "readwrite"), st = tx.objectStore("dias");
        st.put({ t: new Date().toISOString(), n: n, d: raw }, dia);
        const rq = st.getAllKeys();
        rq.onsuccess = () => { const ks = (rq.result || []).slice().sort(); while (ks.length > HD.MAX) st.delete(ks.shift()); };
        tx.oncomplete = () => { db.close(); res(true); }; tx.onerror = () => { db.close(); res(false); }; tx.onabort = () => { db.close(); res(false); };
      } catch (e) { try { db.close(); } catch (x) {} res(false); }
    })).catch(() => false);
  }
  function hd104Listar() {
    return rbAbrir().then((db) => new Promise((res) => {
      try {
        const out = [], q = db.transaction("dias", "readonly").objectStore("dias").openCursor(null, "prev");
        q.onsuccess = () => { const c = q.result; if (c) { out.push({ k: c.key, v: c.value }); c.continue(); } else { db.close(); res(out); } };
        q.onerror = () => { db.close(); res([]); };
      } catch (e) { try { db.close(); } catch (x) {} res([]); }
    })).catch(() => []);
  }
  function hd104Fecha(k) { try { const p = k.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return k; } }
  function hd104Pintar(det) {
    const lista = det.querySelector(".hd-lista-v27704"); if (!lista) return;
    hd104Listar().then((arr) => {
      lista.textContent = "";
      if (!arr.length) { const p = document.createElement("p"); p.className = "nota-v266"; p.textContent = "Todavía no hay días guardados. Se van creando solos mientras usas la app."; lista.appendChild(p); return; }
      arr.forEach((it) => {
        const f = document.createElement("div"); f.className = "fila-copia-v266";
        const t = document.createElement("span"); t.textContent = hd104Fecha(it.k) + " · " + it.v.n + (it.v.n === 1 ? " registro" : " registros");
        const b = document.createElement("button"); b.type = "button"; b.className = "boton-secundario"; b.textContent = "Restaurar"; b.dataset.k = it.k;
        f.append(t, b); lista.appendChild(f);
      });
    });
  }
  function hd104Instalar() {
    try {
      const ref = $("idbEstadoV27651"); if (!ref || $("historia14V27704")) return;
      const det = document.createElement("details"); det.id = "historia14V27704"; det.className = "copias-internas-v266";
      det.innerHTML = '<summary>Historial de los últimos 14 días</summary><p class="nota-v266">Una imagen de tus datos por cada día de uso, guardada dentro de este dispositivo. Útil para «volver a como estaba el lunes». No sustituye a la copia JSON.</p><div class="hd-lista-v27704"></div>';
      ref.insertAdjacentElement("afterend", det);
      det.addEventListener("toggle", () => { if (det.open) hd104Pintar(det); });
      det.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-k]"); if (!b) return;
        hd104Listar().then((arr) => {
          const it = arr.find((x) => x.k === b.dataset.k); if (!it) return;
          if (!window.confirm("Se sustituirán tus datos actuales por cómo estaban el " + hd104Fecha(it.k) + " (" + it.v.n + " registros).\n\nTus datos actuales se guardan antes por seguridad. ¿Continuar?")) return;
          try { const act = localStorage.getItem(RB_CLAVES.registros); if (act !== null && act.length < 2000000) localStorage.setItem("miServicio.respaldoPrevioV266", act); } catch (x) {}
          rbRestaurar(it.v);
        });
      });
    } catch (e) {}
  }

  const VD = { sel: new Set(), mes: null, tipo: "", min: 0 };
  function vd104Cerrar() { const o = $("variosDiasV27704"); if (o) o.remove(); }
  function vd104Resumen(o) {
    const n = VD.sel.size, b = o.querySelector(".vd-ok"), r = o.querySelector(".vd-resumen");
    const ok = n > 0 && VD.tipo && VD.min > 0;
    b.disabled = !ok; b.textContent = n ? "Registrar " + n + (n === 1 ? " día" : " días") : "Registrar";
    r.textContent = n && VD.min ? n + (n === 1 ? " día" : " días") + " × " + fmt(VD.min) + " = " + fmt(n * VD.min) : (n ? n + (n === 1 ? " día elegido" : " días elegidos") : "Toca los días en el calendario");
  }
  function vd104Pintar(o) {
    const ym = VD.mes, g = o.querySelector(".vd-grid"), hoy = fechaISO(new Date());
    o.querySelector(".vd-mes").textContent = new Date(ym[0], ym[1], 1, 12).toLocaleDateString("es-ES", { month: "long", year: "numeric" });
    const hay = new Set(); registros().forEach((r) => hay.add(String(r.fecha).slice(0, 10)));
    g.textContent = "";
    const prim = (new Date(ym[0], ym[1], 1, 12).getDay() + 6) % 7, nd = new Date(ym[0], ym[1] + 1, 0).getDate();
    for (let i = 0; i < prim; i++) g.appendChild(document.createElement("i"));
    for (let d = 1; d <= nd; d++) {
      const f = ym[0] + "-" + String(ym[1] + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
      const b = document.createElement("button"); b.type = "button"; b.textContent = String(d); b.dataset.f = f;
      if (f > hoy) b.disabled = true;
      if (f === hoy) b.classList.add("hoy");
      if (hay.has(f)) b.classList.add("hay");
      if (VD.sel.has(f)) b.classList.add("sel");
      b.setAttribute("aria-pressed", VD.sel.has(f) ? "true" : "false");
      g.appendChild(b);
    }
    const hm = new Date(), ahoraYM = hm.getFullYear() * 12 + hm.getMonth();
    o.querySelector(".vd-sig").disabled = ym[0] * 12 + ym[1] >= ahoraYM;
  }
  function vd104Guardar(o) {
    const fechas = Array.from(VD.sel).sort(), tipo = VD.tipo, min = VD.min;
    if (!fechas.length || !V8_NOMBRE[tipo] || !(min > 0)) return;
    const dup = fechas.filter((f) => typeof posibleDuplicadoV260 === "function" && posibleDuplicadoV260(estado.registros, { fecha: f, tipo, minutos: min, companero: "", notas: "", cursosBiblicos: 0 }));
    if (dup.length && !window.confirm(dup.length + (dup.length === 1 ? " de esos días ya tiene" : " de esos días ya tienen") + " un registro idéntico de " + V8_NOMBRE[tipo] + " (" + fmt(min) + "). ¿Añadir igualmente?")) return;
    const ahora = new Date().toISOString(), nuevos = fechas.map((fecha) => ({ id: crearID(), fecha, tipo, minutos: min, notas: "", companero: "", cursosBiblicos: 0, creadoEn: ahora, modificadoEn: ahora, sincronizacion: { estado: "pendiente", ultimaSincronizacion: null } }));
    const antes = estado.registros.slice();
    estado.registros.push(...nuevos);
    if (!guardarRegistros()) { estado.registros = antes; avisoV202("No se pudo guardar. No se ha añadido nada."); return; }
    vd104Cerrar();
    try { nuevos.forEach((reg) => window.dispatchEvent(new CustomEvent("miServicio:registroGuardadoV188", { detail: { registro: reg, lote: true } }))); } catch (e) {}
    actualizarTodaLaInterfaz();
    const ids = new Set(nuevos.map((r) => r.id));
    avisoV202("✓ " + nuevos.length + (nuevos.length === 1 ? " día" : " días") + " de " + V8_NOMBRE[tipo] + " · " + fmt(min * nuevos.length) + " en total", () => {
      const ant = estado.registros;
      estado.registros = ant.filter((r) => !ids.has(r.id));
      if (!guardarRegistros()) { estado.registros = ant; avisoV202("No se pudo deshacer."); return; }
      actualizarTodaLaInterfaz(); avisoV202("Registros deshechos");
    });
  }
  function vd104Abrir() {
    if ($("variosDiasV27704")) return;
    const h = new Date(); VD.sel = new Set(); VD.mes = [h.getFullYear(), h.getMonth()]; VD.tipo = ""; VD.min = 0;
    const tipos = V8_TIPOS.filter((t) => { try { return typeof actividadVisible !== "function" || actividadVisible(t[0]); } catch (e) { return true; } });
    const o = document.createElement("div"); o.id = "variosDiasV27704"; o.className = "vd-fondo-v27704";
    o.innerHTML = '<div class="vd-hoja" role="dialog" aria-modal="true" aria-label="Registrar varios días"><span class="qr-agarre" aria-hidden="true"></span><h3>Registrar varios días</h3>' +
      '<div class="vd-cab"><button type="button" class="vd-ant" aria-label="Mes anterior">‹</button><strong class="vd-mes"></strong><button type="button" class="vd-sig" aria-label="Mes siguiente">›</button></div>' +
      '<div class="vd-sem" aria-hidden="true"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="vd-grid"></div>' +
      '<div class="vd-atajos"><button type="button" class="vd-semana">Semana pasada</button><button type="button" class="vd-limpiar">Limpiar</button></div>' +
      '<div class="vd-tipos">' + tipos.map((t) => '<button type="button" class="vd-tipo" data-t="' + t[0] + '">' + V8_NOMBRE[t[0]] + '</button>').join("") + '</div>' +
      '<div class="vd-mins">' + [30, 60, 90, 120, 180, 240].map((m) => '<button type="button" class="vd-min" data-m="' + m + '">' + fmt(m) + '</button>').join("") + '</div>' +
      '<p class="vd-resumen" aria-live="polite"></p><div class="vd-pie"><button type="button" class="vd-cancel">Cancelar</button><button type="button" class="vd-ok" disabled>Registrar</button></div></div>';
    document.body.appendChild(o);
    vd104Pintar(o); vd104Resumen(o);
    o.addEventListener("click", (e) => {
      if (e.target === o) return vd104Cerrar();
      const t = e.target.closest("button"); if (!t || t.disabled) return;
      if (t.dataset.f) { if (VD.sel.has(t.dataset.f)) VD.sel.delete(t.dataset.f); else VD.sel.add(t.dataset.f); t.classList.toggle("sel"); t.setAttribute("aria-pressed", VD.sel.has(t.dataset.f) ? "true" : "false"); vd104Resumen(o); }
      else if (t.classList.contains("vd-ant")) { VD.mes = [new Date(VD.mes[0], VD.mes[1] - 1, 1).getFullYear(), new Date(VD.mes[0], VD.mes[1] - 1, 1).getMonth()]; vd104Pintar(o); }
      else if (t.classList.contains("vd-sig")) { const n = new Date(VD.mes[0], VD.mes[1] + 1, 1); VD.mes = [n.getFullYear(), n.getMonth()]; vd104Pintar(o); }
      else if (t.classList.contains("vd-limpiar")) { VD.sel = new Set(); vd104Pintar(o); vd104Resumen(o); }
      else if (t.classList.contains("vd-semana")) {
        const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7); const hoy = fechaISO(new Date());
        for (let i = 0; i < 7; i++) { const f = fechaISO(d); if (f <= hoy) VD.sel.add(f); d.setDate(d.getDate() + 1); }
        const dd = new Date(); dd.setDate(dd.getDate() - ((dd.getDay() + 6) % 7) - 7); VD.mes = [dd.getFullYear(), dd.getMonth()]; vd104Pintar(o); vd104Resumen(o);
      }
      else if (t.classList.contains("vd-tipo")) { VD.tipo = t.dataset.t; o.querySelectorAll(".vd-tipo").forEach((b) => b.classList.toggle("sel", b === t)); vd104Resumen(o); }
      else if (t.classList.contains("vd-min")) { VD.min = Number(t.dataset.m); o.querySelectorAll(".vd-min").forEach((b) => b.classList.toggle("sel", b === t)); vd104Resumen(o); }
      else if (t.classList.contains("vd-cancel")) vd104Cerrar();
      else if (t.classList.contains("vd-ok")) vd104Guardar(o);
    });
  }
  function vd104Instalar() {
    try {
      const ref = $("fechaTextoV203"); if (!ref || $("variosDiasBtnV27704")) return;
      const b = document.createElement("button"); b.type = "button"; b.id = "variosDiasBtnV27704"; b.className = "vd-enlace-v27704"; b.textContent = "📅 Registrar varios días a la vez";
      b.addEventListener("click", vd104Abrir);
      ref.insertAdjacentElement("afterend", b);
    } catch (e) {}
  }
  window.MiServicioV27704 = { hd104Anotar, hd104Listar, vd104Abrir };

  /* 72 · V27705 · Cómo te sentiste · Semana tipo · Búsqueda global */
  const AN = { K: "miServicio.animoV27705", KA: "miServicio.animoActivoV27705", EMO: ["", "😟", "🙁", "😐", "🙂", "😄"], NOM: ["", "Muy mal", "Mal", "Normal", "Bien", "Muy bien"], t: 0 };
  function an105Leer() { try { const a = JSON.parse(localStorage.getItem(AN.K) || "[]"); return Array.isArray(a) ? a.filter((x) => Array.isArray(x) && typeof x[0] === "string" && x[1] >= 1 && x[1] <= 5) : []; } catch (e) { return []; } }
  function an105Anotar(id, n) { const a = an105Leer().filter((x) => x[0] !== id); a.push([id, n]); try { localStorage.setItem(AN.K, JSON.stringify(a.slice(-5000))); return true; } catch (e) { return false; } }
  function an105Activo() { try { return localStorage.getItem(AN.KA) !== "0"; } catch (e) { return true; } }
  function an105Cerrar() { clearTimeout(AN.t); const p = $("animoPreguntaV27705"); if (p) p.remove(); }
  function an105Preguntar(id) {
    an105Cerrar();
    const p = document.createElement("div"); p.id = "animoPreguntaV27705"; p.className = "an-pill-v27705"; p.setAttribute("role", "group"); p.setAttribute("aria-label", "¿Cómo te sentiste?");
    p.innerHTML = '<span class="an-txt">¿Cómo te sentiste?</span>' + [1, 2, 3, 4, 5].map((n) => '<button type="button" data-n="' + n + '" aria-label="' + AN.NOM[n] + '">' + AN.EMO[n] + '</button>').join("") + '<button type="button" class="an-x" aria-label="Ahora no">✕</button>';
    p.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("an-x")) return an105Cerrar();
      const n = Number(b.dataset.n); if (!(n >= 1)) return;
      const ok = an105Anotar(id, n); p.innerHTML = '<span class="an-txt">' + (ok ? AN.EMO[n] + " Anotado" : "No se pudo anotar") + '</span>'; clearTimeout(AN.t); AN.t = setTimeout(an105Cerrar, 1100);
      try { an105Pintar(true); } catch (x) {}
    });
    document.body.appendChild(p); AN.t = setTimeout(an105Cerrar, 10000);
  }
  function an105Media(a) { return a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0; }
  function an105Num(x) { return (Math.round(x * 10) / 10).toString().replace(".", ","); }
  let an105Firma = "";
  function an105Pintar(forzar) {
    const vista = $("vista-estadisticas"); if (!vista || !vista.classList.contains("activa")) return;
    let d = $("animoV27705");
    if (!d) {
      const ref = $("diasFuertesV27644") || $("statsPeriodoV183"); if (!ref) return;
      d = document.createElement("details"); d.id = "animoV27705"; d.className = "stats-accordion-v183";
      d.innerHTML = '<summary><span class="stats-accordion-icono-v183">🙂</span><span>Cómo te sientes</span><span class="stats-accordion-flecha-v183">›</span></summary><div class="stats-accordion-cuerpo-v183"><p class="an-resumen"></p><div class="an-barras"></div><p class="an-extra"></p><label class="an-pref"><input type="checkbox" class="an-chk"> Preguntarme cómo me sentí al guardar</label></div>';
      ref.parentNode.insertBefore(d, ref.nextSibling);
      const c = d.querySelector(".an-chk"); c.checked = an105Activo(); c.addEventListener("change", () => { try { localStorage.setItem(AN.KA, c.checked ? "1" : "0"); } catch (e) {} });
    }
    const regs = registros(), por = new Map(regs.map((r) => [r.id, r])), val = an105Leer().map((x) => [por.get(x[0]), x[1]]).filter((x) => x[0]);
    const firma = val.length + "|" + val.map((x) => x[1]).join("");
    if (!forzar && firma === an105Firma) return; an105Firma = firma;
    const res = d.querySelector(".an-resumen"), bar = d.querySelector(".an-barras"), ex = d.querySelector(".an-extra"); bar.textContent = ""; ex.textContent = "";
    if (val.length < 5) { res.textContent = "Valora al menos 5 salidas (llevas " + val.length + ") y verás aquí tus patrones. Te preguntaré con un toque al guardar."; return; }
    const dias = Array.from({ length: 7 }, () => []), tipos = {}, comp = {};
    val.forEach(([r, n]) => {
      const p = String(r.fecha).slice(0, 10).split("-").map(Number); dias[(new Date(p[0], p[1] - 1, p[2], 12).getDay() + 6) % 7].push(n);
      (tipos[r.tipo] = tipos[r.tipo] || []).push(n);
      const c = String(r.companero || "").trim(); if (c) (comp[c.toLowerCase()] = comp[c.toLowerCase()] || { n: c, a: [] }).a.push(n);
    });
    const med = an105Media(val.map((x) => x[1])), emo = (m) => AN.EMO[Math.max(1, Math.min(5, Math.round(m)))];
    let mejor = -1, mm = 0; dias.forEach((a, i) => { if (a.length >= 2 && an105Media(a) > mm) { mm = an105Media(a); mejor = i; } });
    res.textContent = "Media: " + emo(med) + " " + an105Num(med) + " de 5 (" + val.length + " valoradas)" + (mejor >= 0 ? " · Tus mejores salidas: " + DF_DIAS[mejor].toLowerCase() + "s " + emo(mm) + " " + an105Num(mm) : "");
    dias.forEach((a, i) => {
      const f = document.createElement("div"); f.className = "df-fila" + (i === mejor ? " df-mejor" : "");
      const l = document.createElement("span"); l.className = "df-dia"; l.textContent = DF_DIAS[i].slice(0, 3);
      const pst = document.createElement("span"); pst.className = "df-pista"; const it = document.createElement("i"); it.style.width = a.length ? Math.max(6, Math.round(an105Media(a) / 5 * 100)) + "%" : "0%"; pst.appendChild(it);
      const v = document.createElement("span"); v.className = "df-valor"; v.textContent = a.length ? emo(an105Media(a)) + " " + an105Num(an105Media(a)) : "—";
      f.append(l, pst, v); bar.appendChild(f);
    });
    const partes = [];
    let bt = "", bm = 0; Object.keys(tipos).forEach((t) => { if (tipos[t].length >= 2 && an105Media(tipos[t]) > bm) { bm = an105Media(tipos[t]); bt = t; } });
    if (bt) partes.push("La actividad que más te anima: " + nombreTipo(bt) + " (" + an105Num(bm) + ").");
    let bc = null; Object.values(comp).forEach((c) => { if (c.a.length >= 2 && (!bc || an105Media(c.a) > an105Media(bc.a))) bc = c; });
    if (bc) partes.push("Con quien mejor te sientes: " + bc.n + " (" + an105Num(an105Media(bc.a)) + ").");
    ex.textContent = partes.join(" ");
  }
  function an105Instalar() {
    try {
      if (!window.__an105) { window.__an105 = 1; window.addEventListener("miServicio:registroGuardadoV188", (ev) => { try { if (!an105Activo()) return; const d = ev.detail || {}; if (!d.registro || d.lote) return; const id = d.registro.id; setTimeout(() => an105Preguntar(id), 900); } catch (e) {} }); }
      an105Pintar(false);
    } catch (e) {}
  }

  /* Semana tipo */
  const ST = { K: "miServicio.semanaTipoV27705" };
  const ST_DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  function st105Leer() { try { const a = JSON.parse(localStorage.getItem(ST.K) || "[]"); return Array.isArray(a) ? a.filter((x) => x && Number.isInteger(x.d) && x.d >= 0 && x.d < 7 && V8_NOMBRE[x.t] && x.m > 0) : []; } catch (e) { return []; } }
  function st105Cerrar() { const o = $("semanaTipoV27705"); if (o) o.remove(); }
  function st105Recoger(o) {
    const out = [];
    o.querySelectorAll(".st-fila").forEach((f) => {
      const t = f.querySelector(".st-act").value; if (!t) return;
      const h = f.querySelector(".st-hora").value; out.push({ d: Number(f.dataset.d), t, m: Number(f.querySelector(".st-dur").value) || 60, h: /^([01]\d|2[0-3]):[0-5]\d$/.test(h) ? h : "" });
    });
    return out;
  }
  function st105Guardar(lista) { try { localStorage.setItem(ST.K, JSON.stringify(lista)); return true; } catch (e) { return false; } }
  function st105Aplicar(lista, semana) {
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0); const lun = new Date(hoy); lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7) + (semana === "proxima" ? 7 : 0));
    const anteriores = Object.assign({}, estado.agendaSalidas), nueva = Object.assign({}, estado.agendaSalidas); let puestos = 0, ocupados = 0;
    const hoyIso = fechaISO(hoy);
    lista.forEach((x) => {
      const d = new Date(lun); d.setDate(d.getDate() + x.d); const f = fechaISO(d);
      if (f < hoyIso) return; if (nueva[f]) { ocupados++; return; }
      nueva[f] = { tipo: x.t, companero: "", minutosPrevistos: x.m, hora: x.h || "" }; puestos++;
    });
    if (!puestos) { avisoV202(ocupados ? "Esos días ya tienen plan: no he cambiado nada." : "No hay días por planificar en esa semana."); return false; }
    estado.agendaSalidas = nueva;
    if (!guardarAgendaSalidas()) { estado.agendaSalidas = anteriores; avisoV202("No se pudo guardar el plan."); return false; }
    actualizarTodaLaInterfaz();
    avisoV202("✓ " + puestos + (puestos === 1 ? " día planificado" : " días planificados") + (ocupados ? " · " + ocupados + " ya tenían plan" : ""), () => {
      estado.agendaSalidas = anteriores; if (!guardarAgendaSalidas()) { avisoV202("No se pudo deshacer."); return; } actualizarTodaLaInterfaz(); avisoV202("Plan deshecho");
    });
    return true;
  }
  function st105Abrir() {
    if ($("semanaTipoV27705")) return;
    const ex = st105Leer(), o = document.createElement("div"); o.id = "semanaTipoV27705"; o.className = "vd-fondo-v27704 st-fondo-v27705";
    const durs = [30, 60, 90, 120, 180, 240];
    o.innerHTML = '<div class="vd-hoja" role="dialog" aria-modal="true" aria-label="Semana tipo"><span class="qr-agarre" aria-hidden="true"></span><h3>Semana tipo</h3><p class="st-sub">Cómo suele ser tu semana. Después la aplicas con un toque.</p><button type="button" class="st-sugerir-v27708">✨ Sugerir según mis últimas 8 semanas</button>' +
      ST_DIAS.map((n, i) => { const e = ex.find((x) => x.d === i); return '<div class="st-fila" data-d="' + i + '"><b>' + n.slice(0, 3) + '</b><select class="st-act" aria-label="Actividad del ' + n.toLowerCase() + '"><option value="">—</option>' + Object.keys(V8_NOMBRE).map((t) => '<option value="' + t + '"' + (e && e.t === t ? " selected" : "") + '>' + V8_NOMBRE[t] + '</option>').join("") + '</select><input class="st-hora" type="time" aria-label="Hora del ' + n.toLowerCase() + '" value="' + (e && e.h || "") + '"><select class="st-dur" aria-label="Duración del ' + n.toLowerCase() + '">' + durs.map((m) => '<option value="' + m + '"' + ((e ? e.m : 120) === m ? " selected" : "") + '>' + fmt(m) + '</option>').join("") + '</select></div>'; }).join("") +
      '<div class="st-botones"><button type="button" class="st-esta">Guardar y aplicar a esta semana</button><button type="button" class="st-prox">Guardar y aplicar a la próxima</button><button type="button" class="st-solo">Solo guardar</button><button type="button" class="st-cerrar">Cerrar</button></div><p class="st-nota">Solo se planifican los días que aún no tienen plan. Se puede deshacer.</p></div>';
    document.body.appendChild(o);
    const sg = o.querySelector(".st-sugerir-v27708");
    if (sg) sg.addEventListener("click", (e) => {
      e.stopPropagation(); const r = st108Sugerir(registros(), fechaISO(new Date())), sub = o.querySelector(".st-sub");
      if (!r) { sub.textContent = "Aún hay pocos datos: necesito al menos 3 días con actividad en tus últimas semanas."; return; }
      o.querySelectorAll(".st-fila").forEach((f) => {
        const x = r.lista.find((y) => y.d === Number(f.dataset.d)), a = f.querySelector(".st-act"), d = f.querySelector(".st-dur"), h = f.querySelector(".st-hora");
        a.value = x ? x.t : ""; if (x) d.value = String(x.m); h.value = "";
      });
      sub.textContent = "Sugerencia según " + r.semanas + " semanas de tu historial. Revísala, cámbiala si quieres y guarda.";
    });
    o.addEventListener("click", (e) => {
      if (e.target === o) return st105Cerrar();
      const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("st-cerrar")) return st105Cerrar();
      const lista = st105Recoger(o);
      if (!st105Guardar(lista)) { avisoV202("No se pudo guardar la semana tipo."); return; }
      st105Cerrar();
      if (b.classList.contains("st-esta")) st105Aplicar(lista, "esta"); else if (b.classList.contains("st-prox")) st105Aplicar(lista, "proxima"); else avisoV202("✓ Semana tipo guardada");
    });
  }
  function st105Instalar() {
    try {
      const ref = $("semanaMesV27685"); if (!ref || $("semanaTipoBtnV27705")) return;
      const b = document.createElement("button"); b.type = "button"; b.id = "semanaTipoBtnV27705"; b.className = "sm-boton-v27685 st-boton-v27705"; b.textContent = "🗓️ Semana tipo";
      b.addEventListener("click", st105Abrir); ref.insertAdjacentElement("afterend", b);
    } catch (e) {}
  }

  /* Búsqueda global */
  function bg105Norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function bg105Fecha(f) { try { const p = f.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); } catch (e) { return f; } }
  function bg105Buscar(q) {
    const t = bg105Norm(q).split(/\s+/).filter(Boolean); if (!t.length) return null;
    const ok = (h) => { const n = bg105Norm(h); return t.every((x) => n.includes(x)); };
    const regs = registros().filter((r) => ok(bg105Fecha(String(r.fecha).slice(0, 10)) + " " + r.fecha + " " + nombreTipo(r.tipo) + " " + (r.companero || "") + " " + (r.notas || "") + " " + fmt(Number(r.minutos) || 0))).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    let ints = []; try { ints = JSON.parse(localStorage.getItem("miServicio.interesadosV276") || "[]"); if (!Array.isArray(ints)) ints = []; } catch (e) { ints = []; }
    ints = ints.filter((p) => p && ok((p.nombre || "") + " " + (p.nota || "")));
    let evs = []; try { evs = JSON.parse(localStorage.getItem("miServicio.eventosCalendarioV172") || "[]"); if (!Array.isArray(evs)) evs = []; } catch (e) { evs = []; }
    evs = evs.filter((x) => x && /^\d{4}-\d{2}-\d{2}/.test(String(x.fecha)) && ok((x.titulo || x.title || "") + " " + bg105Fecha(String(x.fecha).slice(0, 10)))).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    const ag = estado.agendaSalidas || {}, planes = Object.keys(ag).filter((f) => /^\d{4}-\d{2}-\d{2}$/.test(f) && ag[f] && ok("plan " + bg105Fecha(f) + " " + (ag[f].companero || "") + " " + nombreTipo(ag[f].tipo) + " " + (ag[f].hora || ""))).sort().reverse();
    return { regs, ints, evs, planes, ag };
  }
  function bg105Cerrar() { const o = $("busquedaV27705"); if (o) o.remove(); }
  function bg105Ir(vista) { const n = document.querySelector('.nav-item[data-vista="' + vista + '"]'); if (n) n.click(); }
  function bg105Pintar(o, q) {
    const cont = o.querySelector(".bg-res"), r = bg105Buscar(q); cont.textContent = "";
    if (!r) { const p = document.createElement("p"); p.className = "bg-vacio"; p.textContent = "Busca por nombre, nota, actividad, fecha («octubre», «sábado»)…"; cont.appendChild(p); return; }
    const total = r.regs.length + r.ints.length + r.evs.length + r.planes.length;
    if (!total) { const p = document.createElement("p"); p.className = "bg-vacio"; p.textContent = "Nada encontrado para «" + q.trim() + "»."; cont.appendChild(p); return; }
    const grupo = (titulo, items, fn) => {
      if (!items.length) return;
      const h = document.createElement("h4"); h.textContent = titulo + " (" + items.length + ")"; cont.appendChild(h);
      items.slice(0, 20).forEach((it) => { const b = document.createElement("button"); b.type = "button"; b.className = "bg-item"; const x = fn(it); b.innerHTML = "<b></b><small></small>"; b.firstChild.textContent = x[0]; b.lastChild.textContent = x[1]; b.addEventListener("click", x[2]); cont.appendChild(b); });
      if (items.length > 20) { const p = document.createElement("p"); p.className = "bg-mas"; p.textContent = "…y " + (items.length - 20) + " más. Afina la búsqueda."; cont.appendChild(p); }
    };
    grupo("Registros", r.regs, (x) => [nombreTipo(x.tipo) + " · " + fmt(Number(x.minutos) || 0), bg105Fecha(String(x.fecha).slice(0, 10)) + (x.companero ? " · con " + x.companero : "") + (x.notas ? " · " + String(x.notas).slice(0, 50) : ""), () => { bg105Cerrar(); bg105Ir("historial"); setTimeout(() => { const i = $("buscarHistorialV260"); if (i) { i.value = q.trim(); i.dispatchEvent(new Event("input", { bubbles: true })); } }, 450); }]);
    grupo("Interesados", r.ints, (x) => [x.nombre || "(sin nombre)", x.nota || "", () => { bg105Cerrar(); bg105Ir("registrar"); setTimeout(() => { const b = $("libretaV276"); if (b) b.click(); }, 500); }]);
    grupo("Planes", r.planes, (f) => [nombreTipo(r.ag[f].tipo) + (r.ag[f].hora ? " · " + r.ag[f].hora : "") + (r.ag[f].companero ? " · con " + r.ag[f].companero : ""), bg105Fecha(f), () => { bg105Cerrar(); bg105Ir("plan"); }]);
    grupo("Eventos", r.evs, (x) => [x.titulo || x.title, bg105Fecha(String(x.fecha).slice(0, 10)), () => { bg105Cerrar(); bg105Ir("plan"); setTimeout(() => { const i = $("buscarCalendarioV260"); if (i) { i.value = q.trim(); i.dispatchEvent(new Event("input", { bubbles: true })); } }, 450); }]);
  }
  function bg105Abrir() {
    if ($("busquedaV27705")) return;
    const o = document.createElement("div"); o.id = "busquedaV27705"; o.className = "bg-fondo-v27705"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Buscar");
    o.innerHTML = '<div class="bg-hoja"><div class="bg-cab"><input class="bg-q" type="search" placeholder="Buscar en toda la app" enterkeyhint="search" autocomplete="off" autocapitalize="off" aria-label="Buscar en toda la app"><button type="button" class="bg-cerrar">Cerrar</button></div><div class="bg-res" aria-live="polite"></div></div>';
    document.body.appendChild(o);
    const i = o.querySelector(".bg-q"); let t = 0;
    i.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => bg105Pintar(o, i.value), 120); });
    o.querySelector(".bg-cerrar").addEventListener("click", bg105Cerrar);
    o.addEventListener("click", (e) => { if (e.target === o) bg105Cerrar(); });
    o.addEventListener("keydown", (e) => { if (e.key === "Escape") bg105Cerrar(); });
    bg105Pintar(o, ""); i.focus();
  }
  function bg105Instalar() {
    try {
      const av = $("abrirAjustesV260"); if (!av || $("buscarGlobalV27705")) return;
      const b = document.createElement("button"); b.type = "button"; b.id = "buscarGlobalV27705"; b.className = "bg-boton-v27705"; b.setAttribute("aria-label", "Buscar en toda la app"); b.title = "Buscar";
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.2 15.2L20 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
      b.addEventListener("click", bg105Abrir); av.parentNode.insertBefore(b, av);
    } catch (e) {}
  }
  window.MiServicioV27705 = { an105Leer, an105Anotar, an105Pintar, st105Leer, st105Aplicar, bg105Buscar };

  /* 73 · V27706 · Calendario de Plan: semanas deslizables · total semanal · previsto/hecho · tiempo por día · plan con pulsación larga */
  const CL = { off: 0, nav: 0, lp: 0, lpT: 0, K: "miServicio.previsionDiasV27706", cargando: false };
  function cl106Lunes(d) { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function cl106Iso(f) { const p = f.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }
  function cl106Rango(f0, f1) {
    const a = cl106Iso(f0), b = cl106Iso(f1), m = (d) => d.toLocaleDateString("es-ES", { month: "short" }).replace(".", "");
    if (f0 === f1) return a.getDate() + " " + m(a);
    return a.getMonth() === b.getMonth() ? a.getDate() + "–" + b.getDate() + " " + m(b) : a.getDate() + " " + m(a) + " – " + b.getDate() + " " + m(b);
  }
  function cl106Fila(kids) {
    const lun = cl106Lunes(new Date()); lun.setDate(lun.getDate() + 7 * CL.off);
    const f0 = fechaISO(lun), dom = new Date(lun); dom.setDate(dom.getDate() + 6); const f1 = fechaISO(dom);
    const i = kids.findIndex((e) => { const f = e.dataset && e.dataset.fechaV260; return f && f >= f0 && f <= f1; });
    if (i >= 0) return Math.floor(i / 7);
    const vis = kids.find((e) => e.dataset && e.dataset.fechaV260); if (!vis || CL.nav >= 3) return -1;
    const mostrado = vis.dataset.fechaV260.slice(0, 7), jue = new Date(lun); jue.setDate(jue.getDate() + 3); const obj = fechaISO(jue).slice(0, 7);
    const b = $(obj > mostrado ? "mesSiguienteCalendarioV260" : "mesAnteriorCalendarioV260"); if (!b) return -1;
    CL.nav++; b.click(); return -2;
  }
  function cl106Mover(dir) {
    const art = document.querySelector("#panelCalendarioInicio .tarjeta-calendario-inicio"), cal = $("calendarioInicio"); if (!art || !cal) return;
    if (art.getAttribute("data-sem-v27685") === "1") {
      const n = Math.max(-52, Math.min(52, CL.off + dir)); if (n === CL.off) return; CL.off = n; CL.nav = 0;
      if (!movReducido()) { cal.classList.remove("sw-sig-v27706", "sw-ant-v27706"); void cal.offsetWidth; cal.classList.add(dir > 0 ? "sw-sig-v27706" : "sw-ant-v27706"); clearTimeout(CL.lpT); CL.lpT = setTimeout(() => cal.classList.remove("sw-sig-v27706", "sw-ant-v27706"), 400); }
      s85Calendario(); try { ca100Instalar(); cl106Instalar(); } catch (e) {}
    } else { const b = $(dir > 0 ? "mesSiguienteCalendarioV260" : "mesAnteriorCalendarioV260"); if (b) b.click(); }
  }
  function cl106Previsiones() { try { const o = JSON.parse(localStorage.getItem(CL.K) || "null"); return o && o.d ? o : null; } catch (e) { return null; } }
  function cl106Cargar() {
    if (CL.cargando || !navigator.onLine || Date.now() < (CL.espera || 0)) return;
    const c = cl106Previsiones(), loc = (function () { try { return localStorage.getItem("miServicio.localidadTiempo") || "Arteixo"; } catch (e) { return "Arteixo"; } })();
    if (c && c.loc === loc && Date.now() - c.t < 3 * 3600000 && c.lat) return;
    CL.cargando = true;
    const fin = (fallo) => { CL.cargando = false; if (fallo !== undefined) CL.espera = Date.now() + 10 * 60000; };
    const geo = (c && c.loc === loc && c.lat) ? Promise.resolve({ latitude: c.lat, longitude: c.lon })
      : fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(loc) + "&count=1&language=es&format=json").then((r) => r.json()).then((g) => { if (!g.results || !g.results[0]) throw 0; return g.results[0]; });
    geo.then((g) => fetch("https://api.open-meteo.com/v1/forecast?latitude=" + g.latitude + "&longitude=" + g.longitude + "&daily=weather_code,temperature_2m_max,precipitation_probability_max&forecast_days=7&timezone=auto").then((r) => r.json()).then((d) => {
      if (!d.daily || !d.daily.time) throw 0; const m = {};
      d.daily.time.forEach((f, i) => { m[f] = [d.daily.weather_code[i], Math.round(d.daily.temperature_2m_max[i]), Math.round(d.daily.precipitation_probability_max[i] || 0)]; });
      try { localStorage.setItem(CL.K, JSON.stringify({ t: Date.now(), loc, lat: g.latitude, lon: g.longitude, d: m })); } catch (e) {}
      fin(); try { cl106Instalar(); } catch (e) {}
    })).catch(() => fin(1));
  }
  function cl106Emoji(code) { try { return window.MiServicioTiempo.describirCodigo(code); } catch (e) { return ["🌤️", "Tiempo variable"]; } }
  function cl106Instalar() {
    try {
      const cal = $("calendarioInicio"); if (!cal) return;
      const art = cal.closest(".tarjeta-calendario-inicio"); if (!art) return;
      const dias = [...cal.querySelectorAll("button.calendario-dia[data-fecha-v260]")]; if (!dias.length) return;
      const hoy = fechaISO(new Date()), ag = estado.agendaSalidas || {}, porDia = new Map();
      registros().forEach((r) => { const f = String(r.fecha).slice(0, 10); porDia.set(f, (porDia.get(f) || 0) + Math.max(0, Number(r.minutos) || 0)); });
      const prev = cl106Previsiones(), dd = prev ? prev.d : {};
      dias.forEach((b) => {
        const f = b.dataset.fechaV260, p = ag[f];
        const ep=p?window.MiServicioE08?.estadoPlan(f,normalizarAgendaDia(p),registros(),hoy):""; const st=ep==="registrada"?"hecho":ep==="pendiente"?"pendiente":ep?"futuro":"";
        if ((b.getAttribute("data-plan-v27706") || "") !== st) { if (st) b.setAttribute("data-plan-v27706", st); else b.removeAttribute("data-plan-v27706"); }
        let w = b.querySelector(":scope > .cal-clima-v27706"); const c = dd[f];
        if (!c) { if (w) w.remove(); }
        else {
          const [ic, desc] = cl106Emoji(c[0]), tit = desc + " · " + c[1] + "° · lluvia " + c[2] + "%";
          if (!w) { w = document.createElement("span"); w.className = "cal-clima-v27706"; w.setAttribute("aria-hidden", "true"); b.appendChild(w); }
          if (w.textContent !== ic) w.textContent = ic; if (w.title !== tit) w.title = tit;
        }
      });
      const modoMes = art.getAttribute("data-sem-v27685") !== "1";
      if (art.classList.contains("con-semtot-v27706") !== modoMes) art.classList.toggle("con-semtot-v27706", modoMes);
      cl106Cargar();
      let hb = $("hoyBtnV27706");
      if (!hb) { hb = document.createElement("button"); hb.type = "button"; hb.id = "hoyBtnV27706"; hb.className = "hoy-btn-v27706"; hb.textContent = "↩︎ Volver a hoy"; hb.hidden = true;
        hb.addEventListener("click", () => { CL.off = 0; CL.nav = 0; const a = $("mesActualCalendarioV260"); if (a) a.click(); s85Calendario(); try { cl106Instalar(); cl106Titulo(); } catch (e) {} });
        const ref = $("semanaMesV27685"); if (ref) ref.insertAdjacentElement("afterend", hb); else art.insertBefore(hb, art.firstChild); }
      const ver = art.getAttribute("data-sem-v27685") === "1" && CL.off !== 0; if (hb.hidden === ver) hb.hidden = !ver;
      dias.forEach((b) => { const on = (porDia.get(b.dataset.fechaV260) || 0) >= 120; if (b.hasAttribute("data-redondo-v27711") !== on) { if (on) b.setAttribute("data-redondo-v27711", "1"); else b.removeAttribute("data-redondo-v27711"); } });
      const kids = [...cal.children].filter((e) => !e.classList.contains("cal-semtot-v27706")), tots = [...cal.querySelectorAll(":scope > .cal-semtot-v27706")];
      if (!modoMes || kids.length % 7 !== 0) { tots.forEach((t) => t.remove()); return; }
      const filas = kids.length / 7, meta = Math.round(objetivo() * 7 / 30);
      for (let i = 0; i < filas; i++) {
        const ult = kids[i * 7 + 6]; let t = ult.nextElementSibling; if (!t || !t.classList.contains("cal-semtot-v27706")) { t = document.createElement("div"); t.className = "cal-semtot-v27706"; t.setAttribute("aria-hidden", "true"); t.innerHTML = "<b></b><i><u></u></i>"; ult.insertAdjacentElement("afterend", t); }
        let tot = 0, f0 = "", f1 = "", nd = 0, activos = 0;
        for (let c = 0; c < 7; c++) { const f = kids[i * 7 + c].dataset && kids[i * 7 + c].dataset.fechaV260; if (!f) continue; if (!f0) f0 = f; f1 = f; nd++; const mm = porDia.get(f) || 0; tot += mm; if (mm > 0) activos++; }
        const metaF = meta ? Math.max(1, Math.round(meta * nd / 7)) : 0;
        const h = Math.floor(tot / 60), m = tot % 60, txt = tot ? h + "h" + (m ? String(m).padStart(2, "0") : "") : "·";
        const bt = t.querySelector("b"); if (bt.textContent !== txt) bt.textContent = txt;
        let em = t.querySelector("em"); if (!em) { em = document.createElement("em"); t.insertBefore(em, t.firstChild); }
        const nom = f1 && f1 < hoy ? cl111Semana(tot, activos, metaF) : null;
        if (em.textContent !== (nom ? nom[0] : "")) em.textContent = nom ? nom[0] : "";
        const pc = metaF ? Math.min(100, Math.round(tot * 100 / metaF)) + "%" : (tot ? "100%" : "0%"), u = t.querySelector("u"); if (u.style.width !== pc) u.style.width = pc;
        const ti = f0 ? (nd < 7 ? "Solo los días de este mes (" + cl106Rango(f0, f1) + "): " : "Semana " + cl106Rango(f0, f1) + ": ") + fmt(tot) + (nom ? " · " + nom[1] : "") : ""; if (t.title !== ti) t.title = ti;
        const oc = ult.classList.contains("fila-oc-v27685"); if (t.classList.contains("fila-oc-v27685") !== oc) t.classList.toggle("fila-oc-v27685", oc);
      }
      tots.forEach((t) => { if (t.previousElementSibling && t.previousElementSibling.classList.contains("cal-semtot-v27706")) t.remove(); });
      const sem = art.querySelector(".calendario-nav-v260"); if (sem) { const sp = art.getAttribute("data-sem-v27685") === "1"; const a = $("mesAnteriorCalendarioV260"), n = $("mesSiguienteCalendarioV260"); if (a && n) { const la = sp ? "Semana anterior" : "Mes anterior", ln = sp ? "Semana siguiente" : "Mes siguiente"; if (a.getAttribute("aria-label") !== la) a.setAttribute("aria-label", la); if (n.getAttribute("aria-label") !== ln) n.setAttribute("aria-label", ln); } }
    } catch (e) {}
  }
  function cl106Titulo() {
    try {
      const art = document.querySelector("#panelCalendarioInicio .tarjeta-calendario-inicio"), t = $("tituloCalendarioInicio"); if (!art || !t) return;
      if (art.getAttribute("data-sem-v27685") === "1" && CL.off !== 0) { const vis = [...document.querySelectorAll("#calendarioInicio button.calendario-dia[data-fecha-v260]")].filter((b) => b.offsetParent !== null); if (vis.length) { const txt = cl106Rango(vis[0].dataset.fechaV260, vis[vis.length - 1].dataset.fechaV260); if (t.textContent !== txt) t.textContent = txt; } }
    } catch (e) {}
  }
  /* Hoja de plan de un día (pulsación larga) */
  function pd106Cerrar() { const o = $("planDiaV27706"); if (o) o.remove(); }
  function pd106Fecha(f) { return cl106Iso(f).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }); }
  function pd106Guardar(fecha, plan, msg) {
    const anteriores = Object.assign({}, estado.agendaSalidas), nueva = Object.assign({}, anteriores);
    if (plan) nueva[fecha] = plan; else delete nueva[fecha];
    estado.agendaSalidas = nueva;
    if (!guardarAgendaSalidas()) { estado.agendaSalidas = anteriores; avisoV202("No se pudo guardar el plan."); return false; }
    actualizarTodaLaInterfaz();
    avisoV202(msg, () => { estado.agendaSalidas = anteriores; if (!guardarAgendaSalidas()) { avisoV202("No se pudo deshacer."); return; } actualizarTodaLaInterfaz(); avisoV202("Cambio deshecho"); });
    return true;
  }
  function pd106Abrir(fecha) {
    if ($("planDiaV27706")) return;
    const hoy = fechaISO(new Date()), raw = (estado.agendaSalidas || {})[fecha], plan = raw ? normalizarAgendaDia(raw) : null;
    const pendiente = !!plan && fecha <= hoy && window.MiServicioE08?.estadoPlan(fecha,plan,registros(),hoy)!=="registrada";
    const sel = { t: plan ? plan.tipo : "", m: plan && plan.minutosPrevistos ? plan.minutosPrevistos : 0 };
    const tipos = V8_TIPOS.filter((t) => { try { return typeof actividadVisible !== "function" || actividadVisible(t[0]); } catch (e) { return true; } });
    const o = document.createElement("div"); o.id = "planDiaV27706"; o.className = "vd-fondo-v27704 pd-fondo-v27706";
    o.innerHTML = '<div class="vd-hoja" role="dialog" aria-modal="true" aria-label="Plan del día"><span class="qr-agarre" aria-hidden="true"></span><h3></h3>' +
      (pendiente ? '<div class="pd-pend"><b>Salida pendiente · sin registro</b><div class="pd-pend-b"><button type="button" class="pd-reg">Registrar salida</button>' + (!(estado.agendaSalidas || {})[hoy] && fecha !== hoy ? '<button type="button" class="pd-hoy">Pasar a hoy</button>' : "") + '</div></div>' : "") +
      '<div class="vd-tipos">' + tipos.map((t) => '<button type="button" class="vd-tipo' + (sel.t === t[0] ? " sel" : "") + '" data-t="' + t[0] + '">' + V8_NOMBRE[t[0]] + '</button>').join("") + '</div>' +
      '<div class="vd-mins">' + [30, 60, 90, 120, 180, 240].map((m) => '<button type="button" class="vd-min' + (sel.m === m ? " sel" : "") + '" data-m="' + m + '">' + fmt(m) + '</button>').join("") + '</div>' +
      '<div class="pd-campos"><label>Hora<input class="pd-hora" type="time" value="' + (plan && plan.hora || "") + '"></label><label>Con<input class="pd-comp" type="text" maxlength="60" list="companerosV27644" autocomplete="off" placeholder="Compañero (opcional)"></label></div>' +
      '<div class="vd-pie"><button type="button" class="vd-cancel">Cancelar</button><button type="button" class="vd-ok">Guardar plan</button></div>' + (plan ? '<button type="button" class="pd-mover-v27709">↔︎ Mover a otro día</button><button type="button" class="pd-quitar">Quitar plan</button>' : "") + '</div>';
    o.querySelector("h3").textContent = pd106Fecha(fecha).replace(/^./, (c) => c.toUpperCase());
    o.querySelector(".pd-comp").value = plan ? plan.companero : "";
    document.body.appendChild(o);
    const ok = o.querySelector(".vd-ok"), act = () => { ok.disabled = !(sel.t && sel.m > 0); }; act();
    o.addEventListener("click", (e) => {
      if (e.target === o) return pd106Cerrar();
      const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("vd-tipo")) { sel.t = b.dataset.t; o.querySelectorAll(".vd-tipo").forEach((x) => x.classList.toggle("sel", x === b)); act(); }
      else if (b.classList.contains("vd-min")) { sel.m = Number(b.dataset.m); o.querySelectorAll(".vd-min").forEach((x) => x.classList.toggle("sel", x === b)); act(); }
      else if (b.classList.contains("vd-cancel")) pd106Cerrar();
      else if (b.classList.contains("pd-mover-v27709")) { pd106Cerrar(); mv109Iniciar(fecha); }
      else if (b.classList.contains("pd-quitar")) { pd106Cerrar(); pd106Guardar(fecha, null, "Plan quitado"); }
      else if (b.classList.contains("pd-hoy")) { const p = plan; pd106Cerrar(); const anteriores = Object.assign({}, estado.agendaSalidas), nueva = Object.assign({}, anteriores); delete nueva[fecha]; nueva[hoy] = { tipo: p.tipo, companero: p.companero, minutosPrevistos: p.minutosPrevistos, hora: p.hora || "" }; estado.agendaSalidas = nueva; if (!guardarAgendaSalidas()) { estado.agendaSalidas = anteriores; avisoV202("No se pudo mover el plan."); return; } actualizarTodaLaInterfaz(); avisoV202("✓ Plan pasado a hoy", () => { estado.agendaSalidas = anteriores; guardarAgendaSalidas(); actualizarTodaLaInterfaz(); avisoV202("Cambio deshecho"); }); }
      else if (b.classList.contains("pd-reg")) { pd106Cerrar(); window.MiServicioE08.abrirPlan(fecha); }
      else if (b.classList.contains("vd-ok") && sel.t && sel.m > 0) {
        const h = o.querySelector(".pd-hora").value, c = o.querySelector(".pd-comp").value.replace(/\s+/g, " ").trim().slice(0, 60);
        pd106Cerrar(); pd106Guardar(fecha, { tipo: sel.t, companero: c, minutosPrevistos: sel.m, hora: /^([01]\d|2[0-3]):[0-5]\d$/.test(h) ? h : "" }, "✓ Plan guardado · " + pd106Fecha(fecha));
      }
    });
  }
  function cl106Gestos() {
    if (window.__cl106) return; window.__cl106 = 1;
    let x0 = 0, y0 = 0, tm = 0;
    const cancelar = () => { if (tm) { clearTimeout(tm); tm = 0; } };
    document.addEventListener("pointerdown", (e) => {
      cancelar(); if (e.button > 0) return;
      const b = e.target.closest && e.target.closest("#calendarioInicio button.calendario-dia[data-fecha-v260]"); if (!b) return;
      const f = b.dataset.fechaV260, hoy = fechaISO(new Date()), hayPlan = !!(estado.agendaSalidas || {})[f];
      if (f < hoy && !hayPlan) return;
      x0 = e.clientX; y0 = e.clientY;
      tm = setTimeout(() => { tm = 0; CL.lp = Date.now(); pd106Abrir(f); }, 520);
    }, true);
    document.addEventListener("pointermove", (e) => { if (tm && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancelar(); }, true);
    ["pointerup", "pointercancel", "scroll"].forEach((n) => document.addEventListener(n, cancelar, true));
    document.addEventListener("click", (e) => { if (Date.now() - CL.lp < 900 && e.target.closest && e.target.closest("#calendarioInicio .calendario-dia")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest("#calendarioInicio .calendario-dia")) e.preventDefault(); }, true);
    /* Deslizar para cambiar de semana (o de mes) */
    let s = null;
    const zona = (el) => el && el.closest && el.closest("#calendarioInicio,.calendario-semana,#semanaResumenV27700");
    document.addEventListener("touchstart", (e) => { s = null; if (e.touches.length !== 1 || !zona(e.target)) return; const t = e.touches[0]; s = { x: t.clientX, y: t.clientY, t: Date.now() }; }, { passive: true });
    document.addEventListener("touchend", (e) => {
      if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y, dt = Date.now() - s.t; s = null;
      if (dt > 700 || Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
      cl106Mover(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener("touchcancel", () => { s = null; }, { passive: true });
    /* Flechas: en la vista de semana mueven de semana */
    document.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest("#mesAnteriorCalendarioV260,#mesSiguienteCalendarioV260,#mesActualCalendarioV260"); if (!b) return;
      const art = document.querySelector("#panelCalendarioInicio .tarjeta-calendario-inicio"); if (!art || art.getAttribute("data-sem-v27685") !== "1") return;
      if (b.id === "mesActualCalendarioV260") { CL.off = 0; CL.nav = 0; return; }
      if (CL.nav > 0 && !e.isTrusted && !e.__cl) return;
      e.stopImmediatePropagation(); e.preventDefault(); cl106Mover(b.id === "mesSiguienteCalendarioV260" ? 1 : -1);
    }, true);
    const cal = $("calendarioInicio"); if (cal) new MutationObserver(() => { clearTimeout(window.__cl106t); window.__cl106t = setTimeout(() => { cl106Instalar(); cl106Titulo(); try { px109Instalar(); } catch (e) {} }, 80); }).observe(cal, { childList: true });
  }
  window.MiServicioV27706 = { cl106Mover, cl106Instalar, pd106Abrir, CL };

  /* 74 · V27708 · Sugerir semana tipo desde el historial · línea de ritmo del mes */
  function st108Sugerir(regs, hoyIso) {
    const DURS = [30, 60, 90, 120, 180, 240], hoy = cl106Iso(hoyIso), ini = new Date(hoy); ini.setDate(ini.getDate() - 55); const fi = fechaISO(ini);
    const dias = new Map();
    regs.forEach((r) => { const f = String(r.fecha).slice(0, 10), m = Number(r.minutos) || 0; if (f < fi || f > hoyIso || m <= 0 || !V8_NOMBRE[r.tipo]) return; const d = dias.get(f) || { m: 0, t: {} }; d.m += m; d.t[r.tipo] = (d.t[r.tipo] || 0) + m; dias.set(f, d); });
    if (dias.size < 3) return null;
    const primera = [...dias.keys()].sort()[0], semanas = Math.max(3, Math.min(8, Math.ceil((hoy - cl106Iso(primera)) / 604800000) || 1));
    const porDia = [[], [], [], [], [], [], []];
    dias.forEach((v, f) => { porDia[(cl106Iso(f).getDay() + 6) % 7].push(v); });
    const lista = [], minimo = Math.max(2, Math.ceil(semanas * 0.35));
    porDia.forEach((arr, d) => {
      if (arr.length < minimo) return;
      const tt = {}; arr.forEach((v) => { Object.keys(v.t).forEach((k) => { tt[k] = (tt[k] || 0) + v.t[k]; }); });
      const tipo = Object.keys(tt).sort((a, b) => tt[b] - tt[a])[0], ms = arr.map((v) => v.m).sort((a, b) => a - b), med = ms[Math.floor(ms.length / 2)];
      const m = DURS.reduce((p, c) => Math.abs(c - med) < Math.abs(p - med) ? c : p, DURS[0]);
      lista.push({ d, t: tipo, m, h: "" });
    });
    return lista.length ? { lista, semanas } : null;
  }
  const RM = { firma: "" };
  function rm108Datos(ym) {
    const p = ym.split("-").map(Number), y = p[0], mes = p[1], N = new Date(y, mes, 0).getDate(), h = new Date();
    const act = h.getFullYear() === y && h.getMonth() + 1 === mes, pasado = y < h.getFullYear() || (y === h.getFullYear() && mes < h.getMonth() + 1);
    const hasta = act ? h.getDate() : pasado ? N : 0, dia = new Array(N + 1).fill(0), pre = ym + "-";
    registros().forEach((r) => { const f = String(r.fecha).slice(0, 10); if (f.startsWith(pre)) dia[Number(f.slice(8, 10))] += Math.max(0, Number(r.minutos) || 0); });
    const acum = []; let t = 0; for (let d = 1; d <= hasta; d++) { t += dia[d]; acum.push(t); }
    return { N, hasta, acum, total: t, meta: objetivo(), act, y, mes };
  }
  function rm108Svg(D) {
    const W = 320, H = 150, L = 10, R = 12, T = 14, B = 20, top = Math.max(D.meta, D.total, 60) * 1.1;
    const X = (d) => L + (D.N > 1 ? (d - 1) / (D.N - 1) : 0) * (W - L - R), Y = (v) => T + (1 - v / top) * (H - T - B);
    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="rmGradV27708" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".38"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></linearGradient></defs>';
    [0.25, 0.5, 0.75, 1].forEach((g) => { const yy = T + (1 - g * 0.9091) * (H - T - B); svg += '<line class="rm-rej" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '"/>'; });
    if (D.meta > 0) {
      svg += '<line class="rm-ideal" x1="' + X(1).toFixed(1) + '" y1="' + Y(D.meta / D.N).toFixed(1) + '" x2="' + X(D.N).toFixed(1) + '" y2="' + Y(D.meta).toFixed(1) + '"/>';
      svg += '<text class="rm-etq" x="' + (W - R) + '" y="' + (Y(D.meta) - 4).toFixed(1) + '" text-anchor="end">Objetivo ' + fmt(D.meta) + '</text>';
    }
    if (D.hasta > 0) {
      let ln = ""; D.acum.forEach((v, i) => { ln += (i ? "L" : "M") + X(i + 1).toFixed(1) + " " + Y(v).toFixed(1); });
      const ux = X(D.hasta).toFixed(1), uy = Y(D.total).toFixed(1);
      svg += '<path class="rm-area" d="' + ln + "L" + ux + " " + Y(0).toFixed(1) + "L" + X(1).toFixed(1) + " " + Y(0).toFixed(1) + 'Z" fill="url(#rmGradV27708)"/>';
      svg += '<path class="rm-linea" pathLength="100" d="' + ln + '"/><circle class="rm-punto" cx="' + ux + '" cy="' + uy + '" r="4.5"/>';
    }
    [1, 8, 15, 22, D.N].forEach((d) => { svg += '<text class="rm-eje" x="' + X(d).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle">' + d + "</text>"; });
    return svg + "</svg>";
  }
  function rm108Texto(D) {
    if (!D.hasta) return D.y * 12 + D.mes > new Date().getFullYear() * 12 + new Date().getMonth() + 1 ? "Este mes aún no ha empezado." : "Sin actividad este mes.";
    if (!D.meta) return "Llevas " + fmt(D.total) + ". Pon un objetivo mensual en Ajustes para ver tu ritmo ideal.";
    if (D.total >= D.meta) return "🎉 Objetivo cumplido: " + fmt(D.total) + " de " + fmt(D.meta) + ".";
    const ideal = D.meta * D.hasta / D.N, dif = D.total - ideal, tol = D.meta * 0.03;
    let t = "Llevas " + fmt(D.total) + ". ";
    t += Math.abs(dif) <= tol ? "Vas justo al ritmo. " : dif > 0 ? "Vas " + fmt(dif) + " por delante. " : "Vas " + fmt(-dif) + " por detrás. ";
    if (D.act) { const q = D.N - D.hasta + 1; t += "Para llegar: " + fmt((D.meta - D.total) / q) + " al día."; }
    else t += "Te faltaron " + fmt(D.meta - D.total) + ".";
    return t;
  }
  function rm108Pintar() {
    try {
      const vista = $("vista-estadisticas"), ref = $("resumenMensualV143"); if (!vista || !ref || !vista.classList.contains("activa")) return;
      let c = $("ritmoMesV27708");
      if (!c) { c = document.createElement("article"); c.id = "ritmoMesV27708"; c.className = "rm-card-v27708"; c.innerHTML = '<h3>Ritmo del mes</h3><p class="rm-sub"></p><div class="rm-grafico"></div><p class="rm-texto" aria-live="polite"></p><div class="rm-leyenda"><span class="rm-l1">Tu avance</span><span class="rm-l2">Ritmo ideal</span></div>'; ref.insertAdjacentElement("afterend", c); }
      const inp = $("mesResumenV143"), hoy = new Date(), ym = inp && /^\d{4}-\d{2}$/.test(inp.value) ? inp.value : hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0");
      const D = rm108Datos(ym), firma = ym + "|" + D.acum.join(",") + "|" + D.meta + "|" + D.hasta; if (firma === RM.firma && c.querySelector("svg")) return; RM.firma = firma;
      const nombre = new Date(D.y, D.mes - 1, 1).toLocaleDateString("es-ES", { month: "long", year: "numeric" }); c.querySelector(".rm-sub").textContent = nombre.charAt(0).toUpperCase() + nombre.slice(1);
      c.querySelector(".rm-grafico").innerHTML = rm108Svg(D); c.querySelector(".rm-texto").textContent = rm108Texto(D);
      c.classList.remove("rm-dibuja"); void c.offsetWidth; c.classList.add("rm-dibuja");
    } catch (e) {}
  }
  function rm108Instalar() {
    try {
      if (!window.__rm108) { window.__rm108 = 1; document.addEventListener("change", (e) => { if (e.target && e.target.id === "mesResumenV143") setTimeout(rm108Pintar, 50); }, true); document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".nav-item,[data-seg-v264]")) setTimeout(rm108Pintar, 250); }, true); window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(rm108Pintar, 120)); }
      rm108Pintar();
    } catch (e) {}
  }
  window.MiServicioV27708 = { st108Sugerir, rm108Datos, rm108Texto, rm108Pintar };

  /* 75 · V27709 · Huecos recomendados · mover plan · reto de la semana */
  const PX = { K: "miServicio.retosV27709", mv: null };
  function px109Dias(hoyIso) {
    const hoy = cl106Iso(hoyIso), ini = new Date(hoy); ini.setDate(ini.getDate() - 55); const fi = fechaISO(ini), dias = new Map();
    registros().forEach((r) => { const f = String(r.fecha).slice(0, 10), m = Number(r.minutos) || 0; if (f < fi || f > hoyIso || m <= 0) return; const d = dias.get(f) || { m: 0, t: {} }; d.m += m; d.t[r.tipo] = (d.t[r.tipo] || 0) + m; dias.set(f, d); });
    return dias;
  }
  function hu109Calcular(hoyIso) {
    const P = window.MiServicioPlanEvolution?.resumen(hoyIso);
    if (!P || !P.objetivo) return null;
    return { listo: P.actual >= P.objetivo, cubierto: P.faltan === 0, total: P.actual, meta: P.objetivo, previsto: P.previsto, faltan: P.faltan, dias: P.propuesta.map(d => ({ f:d.fecha,t:d.tipo,m:d.minutos })), nuevo:P.nuevo, pendiente:P.pendiente };
  }
  /* Retos de la semana */
  const RETOS = [
    { id: "dias3", t: "Actividad 3 días distintos", meta: 3, f: (S) => S.dias },
    { id: "dias4", t: "Actividad 4 días distintos", meta: 4, f: (S) => S.dias },
    { id: "horas5", t: "Sumar 5 horas", meta: 300, f: (S) => S.min, u: "min" },
    { id: "horas8", t: "Sumar 8 horas", meta: 480, f: (S) => S.min, u: "min" },
    { id: "seguidos2", t: "2 días seguidos con actividad", meta: 2, f: (S) => S.seg },
    { id: "variar", t: "Probar 2 tipos de actividad", meta: 2, f: (S) => S.tipos },
    { id: "comp", t: "Una salida acompañado", meta: 1, f: (S) => S.comp },
    { id: "larga", t: "Un día de 2 h o más", meta: 1, f: (S) => (S.max >= 120 ? 1 : 0) }
  ];
  function rt109Semana(lunesIso, hoyIso) {
    const d0 = cl106Iso(lunesIso), ds = new Map(), tipos = new Set(); let comp = 0;
    for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d.getDate() + i); ds.set(fechaISO(d), 0); }
    registros().forEach((r) => { const f = String(r.fecha).slice(0, 10); if (!ds.has(f) || f > hoyIso) return; const m = Math.max(0, Number(r.minutos) || 0); if (m <= 0) return; ds.set(f, ds.get(f) + m); tipos.add(r.tipo); if (r.companero) comp = 1; });
    const v = [...ds.values()]; let seg = 0, cur = 0; v.forEach((m) => { if (m > 0) { cur++; seg = Math.max(seg, cur); } else cur = 0; });
    return { dias: v.filter((m) => m > 0).length, min: v.reduce((a, b) => a + b, 0), seg: Math.min(seg, 2), tipos: Math.min(tipos.size, 2), comp, max: Math.max(...v) };
  }
  function rt109Elegir(lunesIso) { let h = 0; for (const c of lunesIso) h = (h * 31 + c.charCodeAt(0)) >>> 0; return RETOS[h % RETOS.length]; }
  function rt109Hechos() { try { const a = JSON.parse(localStorage.getItem(PX.K) || "[]"); return Array.isArray(a) ? a.filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x))) : []; } catch (e) { return []; } }
  function rt109Estado(hoyIso) {
    const lun = fechaISO(cl106Lunes(cl106Iso(hoyIso))), r = rt109Elegir(lun), S = rt109Semana(lun, hoyIso), v = Math.min(r.meta, Math.round(r.f(S)));
    return { lun, r, v, hecho: v >= r.meta };
  }
  function rt109Celebrar(E) {
    const h = rt109Hechos(); if (h.includes(E.lun)) return;
    h.push(E.lun); try { localStorage.setItem(PX.K, JSON.stringify(h.slice(-60))); } catch (e) { return; }
    avisoV202("🎯 ¡Reto de la semana cumplido! " + E.r.t);
  }
  /* Mover plan */
  function mv109Fin() { const b = $("moverPlanV27709"); if (b) b.remove(); document.body.classList.remove("moviendo-plan-v27709"); PX.mv = null; }
  function mv109Iniciar(origen) {
    mv109Fin(); PX.mv = origen; document.body.classList.add("moviendo-plan-v27709");
    const b = document.createElement("div"); b.id = "moverPlanV27709"; b.setAttribute("role", "status");
    b.innerHTML = '<span></span><button type="button">Cancelar</button>'; b.firstChild.textContent = "Toca el día al que quieres mover el plan del " + pd106Fecha(origen);
    b.lastChild.addEventListener("click", mv109Fin); document.body.appendChild(b);
  }
  function mv109Destino(f) {
    const o = PX.mv, hoy = fechaISO(new Date()); if (!o) return;
    if (f === o) { mv109Fin(); return; }
    if (f < hoy) { avisoV202("Elige hoy o un día futuro."); return; }
    const ag = estado.agendaSalidas || {}; if (ag[f]) { avisoV202("Ese día ya tiene un plan. Elige otro."); return; }
    if (!ag[o]) { mv109Fin(); return; }
    const antes = Object.assign({}, ag), nueva = Object.assign({}, ag); nueva[f] = nueva[o]; delete nueva[o];
    estado.agendaSalidas = nueva; mv109Fin();
    if (!guardarAgendaSalidas()) { estado.agendaSalidas = antes; avisoV202("No se pudo mover el plan."); return; }
    actualizarTodaLaInterfaz();
    avisoV202("✓ Plan movido al " + pd106Fecha(f), () => { estado.agendaSalidas = antes; if (!guardarAgendaSalidas()) { avisoV202("No se pudo deshacer."); return; } actualizarTodaLaInterfaz(); avisoV202("Cambio deshecho"); });
  }
  function px109Instalar() {
    try {
      if (!window.__px109) {
        window.__px109 = 1;
        document.addEventListener("click", (e) => { if (!PX.mv) return; const b = e.target.closest && e.target.closest("#calendarioInicio button.calendario-dia[data-fecha-v260]"); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); mv109Destino(b.dataset.fechaV260); }, true);
        document.addEventListener("keydown", (e) => { if (e.key === "Escape" && PX.mv) mv109Fin(); });
        document.addEventListener("click", (e) => { if (PX.mv && e.target.closest && e.target.closest(".nav-item") && !(document.querySelector("#vista-plan.activa"))) mv109Fin(); }, true);
      }
      const res = $("semanaResumenV27700"), art = res && res.closest(".tarjeta-calendario-inicio"); if (!res) return;
      let c = $("planExtrasV27709");
      if (!c) { c = document.createElement("div"); c.id = "planExtrasV27709"; c.innerHTML = '<div class="px-reto"><span class="px-t"></span><span class="px-barra"><i></i></span></div><div class="px-huecos" hidden><span class="px-h"></span><button type="button" class="px-plan">Planificar</button></div>'; res.insertAdjacentElement("afterend", c);
        c.querySelector(".px-plan").addEventListener("click", () => window.MiServicioPlanEvolution?.abrir()); }
      const hoyIso = fechaISO(new Date());
      /* reto */
      const E = rt109Estado(hoyIso), rt = c.querySelector(".px-reto"), tx = (E.hecho ? "✅ " : "🎯 ") + "Reto: " + E.r.t + " · " + (E.r.u === "min" ? fmt(E.v) + " de " + fmt(E.r.meta) : E.v + "/" + E.r.meta);
      const st = rt.querySelector(".px-t"); if (st.textContent !== tx) st.textContent = tx;
      const pc = Math.round(E.v * 100 / E.r.meta) + "%", bi = rt.querySelector("i"); if (bi.style.width !== pc) bi.style.width = pc;
      if (rt.classList.contains("hecho") !== E.hecho) rt.classList.toggle("hecho", E.hecho);
      if (E.hecho) rt109Celebrar(E);
      /* huecos */
      const H = hu109Calcular(hoyIso), hb = c.querySelector(".px-huecos"), sug = new Set(H && H.dias ? H.dias.map((x) => x.f) : []);
      document.querySelectorAll("#calendarioInicio button.calendario-dia[data-fecha-v260]").forEach((b) => { const on = sug.has(b.dataset.fechaV260); if (b.hasAttribute("data-hueco-v27709") !== on) { if (on) b.setAttribute("data-hueco-v27709", "1"); else b.removeAttribute("data-hueco-v27709"); } });
      let ht = "Organiza lo que queda del mes";
      if (H && H.listo) ht = "✓ Objetivo mensual cumplido";
      else if (H && H.cubierto) ht = "✓ Tus planes cubren el objetivo";
      else if (H && H.dias.length) ht = "✦ Sugerencia: " + fmt(H.nuevo) + " en " + H.dias.length + (H.dias.length === 1 ? " día" : " días") + (H.pendiente ? " · parcial" : "");
      else if (H) ht = "Faltan " + fmt(H.faltan) + " · revisar disponibilidad";
      if (hb.hidden) hb.hidden = false;
      const sh = hb.querySelector(".px-h"); if (sh.textContent !== ht) sh.textContent = ht;
      const bp = hb.querySelector(".px-plan"); if (bp.hidden) bp.hidden = false;
      if (bp.textContent !== "Ajustar plan") bp.textContent = "Ajustar plan";
    } catch (e) {}
  }
  window.MiServicioV27709 = { rt109Semana, hu109Calcular, rt109Estado, rt109Elegir, RETOS, mv109Iniciar, mv109Destino, px109Instalar };

  /* 76 · V27710 · Fechas especiales · armario de la pantera · bloqueo con código */
  const F110 = { K: "miServicio.fechasV27710", ic: ["🎂", "💍", "⭐"] };
  function fe110Leer() { try { const a = JSON.parse(localStorage.getItem(F110.K) || "[]"); return Array.isArray(a) ? a.filter((x) => x && typeof x.n === "string" && x.n && x.m >= 1 && x.m <= 12 && x.d >= 1 && x.d <= 31 && F110.ic.includes(x.i)) : []; } catch (e) { return []; } }
  function fe110Guardar(l) { try { localStorage.setItem(F110.K, JSON.stringify(l)); return true; } catch (e) { return false; } }
  function fe110Proximas(hoyIso, dias) {
    const h = cl106Iso(hoyIso), out = [];
    fe110Leer().forEach((x) => {
      let f = new Date(h.getFullYear(), x.m - 1, x.d, 12); if (f.getMonth() !== x.m - 1) return;
      if (f < h) { f = new Date(h.getFullYear() + 1, x.m - 1, x.d, 12); if (f.getMonth() !== x.m - 1) return; }
      const n = Math.round((f - h) / 86400000); if (n <= dias) out.push({ x, n });
    });
    return out.sort((a, b) => a.n - b.n);
  }
  function fe110Etiqueta(o) { return o.x.i + " " + o.x.n + " · " + (o.n === 0 ? "hoy" : o.n === 1 ? "mañana" : "en " + o.n + " días"); }
  function fe110Chip() {
    try {
      const c = $("planExtrasV27709"); if (!c) return;
      let ch = c.querySelector(".px-fechas"); const pr = fe110Proximas(fechaISO(new Date()), 7).slice(0, 2);
      if (!pr.length) { if (ch) ch.remove(); return; }
      if (!ch) { ch = document.createElement("div"); ch.className = "px-fechas"; c.appendChild(ch); }
      const t = pr.map(fe110Etiqueta).join("  ·  "); if (ch.textContent !== t) ch.textContent = t;
    } catch (e) {}
  }
  const MES110 = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function fe110Pintar() {
    const lista = $("fechasListaV27710"); if (!lista) return; const l = fe110Leer(); lista.textContent = "";
    l.sort((a, b) => a.m - b.m || a.d - b.d).forEach((x) => {
      const f = document.createElement("div"); f.className = "fe-fila"; f.innerHTML = "<span></span><button type=\"button\" aria-label=\"Quitar\">✕</button>"; f.firstChild.textContent = x.i + " " + x.n + " · " + x.d + " " + MES110[x.m - 1];
      f.lastChild.addEventListener("click", () => { fe110Guardar(fe110Leer().filter((y) => y.id !== x.id)); fe110Pintar(); fe110Chip(); });
      lista.appendChild(f);
    });
    if (!l.length) { const p = document.createElement("p"); p.className = "fe-vacio"; p.textContent = "Aún no hay fechas. Añade cumpleaños o aniversarios y te avisaré en Plan la semana antes."; lista.appendChild(p); }
  }
  function fe110Tarjeta(ref) {
    let d = $("fechasV27710"); if (d) return d;
    d = document.createElement("details"); d.id = "fechasV27710"; d.className = "stats-accordion-v183";
    d.innerHTML = '<summary><span class="stats-accordion-icono-v183">🎂</span><span>Fechas especiales</span><span class="stats-accordion-flecha-v183">›</span></summary><div class="stats-accordion-cuerpo-v183"><div id="fechasListaV27710"></div><div class="fe-form"><select class="fe-i" aria-label="Tipo">' + F110.ic.map((i) => "<option>" + i + "</option>").join("") + '</select><input class="fe-n" type="text" maxlength="40" placeholder="Nombre" aria-label="Nombre"><select class="fe-d" aria-label="Día">' + Array.from({ length: 31 }, (_, i) => "<option>" + (i + 1) + "</option>").join("") + '</select><select class="fe-m" aria-label="Mes">' + MES110.map((m, i) => '<option value="' + (i + 1) + '">' + m + "</option>").join("") + '</select><button type="button" class="fe-add">Añadir</button></div></div>';
    ref.parentNode.insertBefore(d, ref.nextSibling);
    d.querySelector(".fe-add").addEventListener("click", () => {
      const n = d.querySelector(".fe-n").value.replace(/\s+/g, " ").trim().slice(0, 40), dd = Number(d.querySelector(".fe-d").value), mm = Number(d.querySelector(".fe-m").value);
      if (!n) { avisoV202("Escribe un nombre."); return; }
      if (new Date(2024, mm - 1, dd).getMonth() !== mm - 1) { avisoV202("Esa fecha no existe."); return; }
      const l = fe110Leer(); l.push({ id: crearID(), n, m: mm, d: dd, i: d.querySelector(".fe-i").value }); if (!fe110Guardar(l)) { avisoV202("No se pudo guardar."); return; }
      d.querySelector(".fe-n").value = ""; fe110Pintar(); fe110Chip(); avisoV202("✓ Fecha añadida");
    });
    fe110Pintar(); return d;
  }
  /* Armario */
  const AR = { K: "miServicio.armarioV27710" };
  const AR_LISTA = [
    { id: "h50", e: "🧢", n: "Gorra", req: "50 horas en total", ok: (S) => S.h >= 50 }, { id: "h100", e: "🎒", n: "Mochila", req: "100 horas en total", ok: (S) => S.h >= 100 },
    { id: "h250", e: "🌟", n: "Estrella", req: "250 horas en total", ok: (S) => S.h >= 250 }, { id: "h500", e: "👑", n: "Corona", req: "500 horas en total", ok: (S) => S.h >= 500 },
    { id: "r7", e: "🎧", n: "Auriculares", req: "Racha de 7 días", ok: (S) => S.racha >= 7 }, { id: "r14", e: "🕶️", n: "Gafas de sol", req: "Racha de 14 días", ok: (S) => S.racha >= 14 },
    { id: "d100", e: "🥾", n: "Botas", req: "100 días con actividad", ok: (S) => S.dias >= 100 }, { id: "m3", e: "🎓", n: "Birrete", req: "3 meses cumpliendo tu objetivo", ok: (S) => S.meses >= 3 }
  ];
  function ar110Stats() {
    const regs = registros(), pd = new Map(), pm = new Map(); let min = 0;
    regs.forEach((r) => { const m = Math.max(0, Number(r.minutos) || 0); if (m <= 0) return; min += m; const f = String(r.fecha).slice(0, 10); pd.set(f, (pd.get(f) || 0) + m); pm.set(f.slice(0, 7), (pm.get(f.slice(0, 7)) || 0) + m); });
    const fs = [...pd.keys()].sort(); let racha = 0, cur = 0, prev = null;
    fs.forEach((f) => { const d = cl106Iso(f); cur = prev && Math.round((d - prev) / 86400000) === 1 ? cur + 1 : 1; racha = Math.max(racha, cur); prev = d; });
    const ob = objetivo(); let meses = 0; if (ob) pm.forEach((v) => { if (v >= ob) meses++; });
    return { h: min / 60, racha, dias: fs.length, meses };
  }
  function ar110Desbloqueados() { const S = ar110Stats(); return AR_LISTA.filter((x) => x.ok(S)).map((x) => x.id); }
  function ar110Equipado() { try { const id = localStorage.getItem(AR.K); if (!id) return ""; const x = AR_LISTA.find((y) => y.id === id); return x && ar110Desbloqueados().includes(id) ? x.e : ""; } catch (e) { return ""; } }
  function ar110Abrir() {
    if ($("armarioSheetV27710")) return;
    const S = ar110Stats(), eq = (() => { try { return localStorage.getItem(AR.K) || ""; } catch (e) { return ""; } })();
    const o = document.createElement("div"); o.id = "armarioSheetV27710"; o.className = "vd-fondo-v27704";
    o.innerHTML = '<div class="vd-hoja" role="dialog" aria-modal="true" aria-label="Armario de la pantera"><span class="qr-agarre" aria-hidden="true"></span><h3>Armario de la pantera</h3><p class="st-sub">Los complementos se ganan con tu constancia. Toca uno para que lo luzca.</p><div class="ar-rejilla"></div><button type="button" class="vd-cancel ar-auto">Automático (según tu rango)</button><button type="button" class="vd-cancel ar-cerrar">Cerrar</button></div>';
    const g = o.querySelector(".ar-rejilla");
    AR_LISTA.forEach((x) => {
      const ok = x.ok(S), b = document.createElement("button"); b.type = "button"; b.className = "ar-item" + (ok ? "" : " bloq") + (eq === x.id ? " sel" : ""); b.dataset.id = x.id; b.disabled = !ok;
      b.innerHTML = '<i></i><b></b><small></small>'; b.querySelector("i").textContent = ok ? x.e : "🔒"; b.querySelector("b").textContent = x.n; b.querySelector("small").textContent = ok ? (eq === x.id ? "Puesto" : "Desbloqueado") : x.req; g.appendChild(b);
    });
    document.body.appendChild(o);
    o.addEventListener("click", (e) => {
      if (e.target === o || e.target.closest(".ar-cerrar")) { o.remove(); return; }
      const a = e.target.closest(".ar-auto"), b = e.target.closest(".ar-item"); if (!a && !(b && !b.disabled)) return;
      try { if (a) localStorage.removeItem(AR.K); else localStorage.setItem(AR.K, b.dataset.id); } catch (er) {}
      try { evoCache = { t: 0, v: null }; actualizarTodaLaInterfaz(); } catch (er) {}
      o.remove(); avisoV202(a ? "✓ Complemento automático" : "✓ La pantera ya lo luce");
    });
  }
  function ar110Tarjeta(ref) {
    let d = $("armarioV27710"); if (d) return d;
    d = document.createElement("details"); d.id = "armarioV27710"; d.className = "stats-accordion-v183";
    d.innerHTML = '<summary><span class="stats-accordion-icono-v183">🎩</span><span>Armario de la pantera</span><span class="stats-accordion-flecha-v183">›</span></summary><div class="stats-accordion-cuerpo-v183"><p class="ar-res"></p><button type="button" class="ar-abrir">Abrir armario</button></div>';
    ref.parentNode.insertBefore(d, ref.nextSibling); d.querySelector(".ar-abrir").addEventListener("click", ar110Abrir); return d;
  }
  /* Bloqueo */
  const BL = { K: "miServicio.bloqueoV27710", ok: false, oculto: 0 };
  function bl110Cfg() { try { const o = JSON.parse(localStorage.getItem(BL.K) || "null"); return o && o.s && o.h ? o : null; } catch (e) { return null; } }
  function bl110Guardar(o) { try { if (o) localStorage.setItem(BL.K, JSON.stringify(o)); else localStorage.removeItem(BL.K); return true; } catch (e) { return false; } }
  function bl110Hash(pin, sal) {
    const txt = "ms27710|" + sal + "|" + pin;
    if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)).then((b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""));
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < txt.length; i++) { const c = txt.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    return Promise.resolve("x" + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16));
  }
  function bl110B64(buf) { let s = ""; new Uint8Array(buf).forEach((b) => { s += String.fromCharCode(b); }); return btoa(s); }
  function bl110Bin(b64) { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function bl110BioRegistrar() {
    if (!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create)) return Promise.reject(new Error("no"));
    const ch = crypto.getRandomValues(new Uint8Array(32)), uid = crypto.getRandomValues(new Uint8Array(16));
    return navigator.credentials.create({ publicKey: { challenge: ch, rp: { name: "Mi Servicio" }, user: { id: uid, name: "mi-servicio", displayName: "Mi Servicio" }, pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" }, timeout: 60000 } }).then((c) => bl110B64(c.rawId));
  }
  function bl110BioVerificar(id) {
    if (!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.get)) return Promise.resolve(false);
    return navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: "public-key", id: bl110Bin(id) }], userVerification: "required", timeout: 60000 } }).then(() => true).catch(() => false);
  }
  function bl110Pedir(titulo, sub, op) {
    op = op || {};
    return new Promise((res) => {
      const o = document.createElement("div"); o.className = "bl-fondo-v27710"; o.id = op.bloqueo ? "bloqueoV27710" : "pinPedirV27710"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", titulo);
      o.innerHTML = '<div class="bl-caja"><div class="bl-logo" aria-hidden="true">🔒</div><h2></h2><p class="bl-sub"></p><div class="bl-puntos" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="bl-msg" aria-live="polite"></p><div class="bl-teclas">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<button type="button" data-k="' + n + '">' + n + "</button>").join("") + '<button type="button" class="bl-ex" data-k="bio"' + (op.bio ? "" : " disabled") + ' aria-label="Usar Face ID">' + (op.bio ? "🙂" : "") + '</button><button type="button" data-k="0">0</button><button type="button" class="bl-ex" data-k="del" aria-label="Borrar">⌫</button></div><div class="bl-pie"></div></div>';
      o.querySelector("h2").textContent = titulo; o.querySelector(".bl-sub").textContent = sub || "";
      const pie = o.querySelector(".bl-pie"), msg = o.querySelector(".bl-msg"); let pin = "", fin = false;
      const puntos = () => o.querySelectorAll(".bl-puntos i").forEach((p, i) => p.classList.toggle("on", i < pin.length));
      const cerrar = (v) => { if (fin) return; fin = true; document.removeEventListener("keydown", tecla, true); o.remove(); res(v); };
      const enviar = () => { const p = pin; pin = ""; puntos(); if (op.verificar) op.verificar(p, msg, o, cerrar); else cerrar(p); };
      const poner = (d) => { if (fin || o.classList.contains("bl-espera")) return; if (pin.length < 4) { pin += d; puntos(); if (pin.length === 4) setTimeout(enviar, 120); } };
      const tecla = (e) => { if (/^\d$/.test(e.key)) { poner(e.key); e.preventDefault(); } else if (e.key === "Backspace") { pin = pin.slice(0, -1); puntos(); e.preventDefault(); } else if (e.key === "Escape" && op.cancelar) cerrar(null); };
      document.addEventListener("keydown", tecla, true);
      o.addEventListener("click", (e) => { const b = e.target.closest("button[data-k]"); if (!b || b.disabled) return; const k = b.dataset.k; if (k === "del") { pin = pin.slice(0, -1); puntos(); } else if (k === "bio") { if (op.bioFn) op.bioFn(msg, cerrar); } else poner(k); });
      if (op.cancelar) { const c = document.createElement("button"); c.type = "button"; c.className = "bl-enlace"; c.textContent = "Cancelar"; c.addEventListener("click", () => cerrar(null)); pie.appendChild(c); }
      if (op.pie) op.pie(pie, msg, o, cerrar);
      document.body.appendChild(o); if (op.autoBio && op.bioFn) setTimeout(() => op.bioFn(msg, cerrar), 350);
    });
  }
  function bl110Bloquear() {
    const cfg = bl110Cfg(); if (!cfg || $("bloqueoV27710")) return; BL.ok = false;
    const bio = !!cfg.b; let fallos = 0;
    const abrirOlvido = (pie, msg, o, cerrar) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "bl-enlace"; b.textContent = "He olvidado el código";
      b.addEventListener("click", () => {
        const c = bl110Cfg(); if (!c) { cerrar("ok"); return; }
        if (!c.o) { c.o = Date.now(); bl110Guardar(c); }
        const falta = c.o + 600000 - Date.now();
        if (falta <= 0) { bl110Guardar(null); BL.ok = true; avisoV202("Bloqueo quitado. Tus datos siguen intactos."); cerrar("ok"); return; }
        msg.textContent = "Podrás quitar el bloqueo dentro de " + Math.ceil(falta / 60000) + " min. Tus datos no se pierden.";
      });
      pie.appendChild(b);
    };
    const verificar = (p, msg, o, cerrar) => {
      const c = bl110Cfg(); if (!c) { cerrar("ok"); return; }
      bl110Hash(p, c.s).then((h) => {
        if (h === c.h) { if (c.o) { c.o = 0; bl110Guardar(c); } cerrar("ok"); return; }
        fallos++; o.classList.remove("bl-error"); void o.offsetWidth; o.classList.add("bl-error");
        if (fallos >= 5) { fallos = 0; o.classList.add("bl-espera"); let n = 30; msg.textContent = "Demasiados intentos. Espera " + n + " s."; const t = setInterval(() => { n--; if (n <= 0) { clearInterval(t); o.classList.remove("bl-espera"); msg.textContent = ""; } else msg.textContent = "Demasiados intentos. Espera " + n + " s."; }, 1000); }
        else msg.textContent = "Código incorrecto";
      });
    };
    const bioFn = (msg, cerrar) => { bl110BioVerificar(cfg.b).then((ok) => { if (ok) cerrar("ok"); else msg.textContent = "No se pudo usar Face ID. Usa tu código."; }); };
    bl110Pedir("Mi Servicio", "Introduce tu código", { bloqueo: true, bio, bioFn, autoBio: bio, verificar, pie: abrirOlvido }).then((v) => { if (v === "ok") BL.ok = true; });
  }
  function bl110Pintar() {
    const d = $("bloqueoCardV27710"); if (!d) return; const c = bl110Cfg(), st = d.querySelector(".bl-estado"), cont = d.querySelector(".bl-acciones");
    const t = c ? "Activado" + (c.b ? " · con Face ID" : "") : "Desactivado"; if (st.textContent !== t) st.textContent = t;
    cont.textContent = "";
    const bt = (txt, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.addEventListener("click", fn); cont.appendChild(b); };
    const pedirNuevo = () => bl110Pedir("Nuevo código", "Elige 4 cifras", { cancelar: true }).then((a) => { if (!a) return null; return bl110Pedir("Repite el código", "Para confirmar", { cancelar: true }).then((b) => { if (!b) return null; if (a !== b) { avisoV202("Los códigos no coinciden."); return null; } return a; }); });
    const comprobar = (c) => bl110Pedir("Tu código actual", "", { cancelar: true, verificar: (p, msg, o, cerrar) => { bl110Hash(p, c.s).then((h) => { if (h === c.h) cerrar(p); else { msg.textContent = "Código incorrecto"; } }); } });
    if (!c) bt("Activar código", () => { pedirNuevo().then((p) => { if (!p) return; const sal = [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16)).join(""); bl110Hash(p, sal).then((h) => { bl110Guardar({ s: sal, h, b: "", o: 0 }); BL.ok = true; bl110Pintar(); avisoV202("🔒 Bloqueo activado. Se pedirá al abrir la app."); }); }); });
    else {
      bt("Cambiar código", () => { comprobar(c).then((ok) => { if (!ok) return; pedirNuevo().then((p) => { if (!p) return; bl110Hash(p, c.s).then((h) => { const n = bl110Cfg(); n.h = h; n.o = 0; bl110Guardar(n); avisoV202("✓ Código cambiado"); }); }); }); });
      if (window.PublicKeyCredential) bt(c.b ? "Quitar Face ID" : "Activar Face ID", () => { if (c.b) { c.b = ""; bl110Guardar(c); bl110Pintar(); return; } bl110BioRegistrar().then((id) => { const n = bl110Cfg(); n.b = id; bl110Guardar(n); bl110Pintar(); avisoV202("✓ Face ID activado"); }).catch(() => avisoV202("Este dispositivo no permitió usar Face ID. Seguirás usando el código.")); });
      bt("Quitar bloqueo", () => { comprobar(c).then((ok) => { if (!ok) return; bl110Guardar(null); bl110Pintar(); avisoV202("Bloqueo quitado"); }); });
    }
  }
  function bl110Tarjeta(ref) {
    let d = $("bloqueoCardV27710"); if (d) return d;
    d = document.createElement("details"); d.id = "bloqueoCardV27710"; d.className = "stats-accordion-v183";
    d.innerHTML = '<summary><span class="stats-accordion-icono-v183">🔒</span><span>Bloqueo de la app</span><span class="stats-accordion-flecha-v183">›</span></summary><div class="stats-accordion-cuerpo-v183"><p class="bl-estado"></p><div class="bl-acciones"></div><p class="bl-nota">Protege la pantalla con un código de 4 cifras. No cifra tus datos ni cambia tus copias de seguridad, y el código no viaja con ellas. Si lo olvidas, puedes quitar el bloqueo tras 10 minutos de espera sin perder nada.</p></div>';
    ref.parentNode.insertBefore(d, ref.nextSibling); bl110Pintar(); return d;
  }
  function v110Tarjetas() {
    const seguridad=$("seguridadDatosV260");
    if(seguridad){
      const lock=bl110Tarjeta(seguridad);
      if(lock){lock.dataset.e08Grupo="datos";lock.classList.remove("mas-oculta-v27713");}
    }
    const vista = $("vista-estadisticas"); if (!vista || !vista.classList.contains("activa")) return;
    const ref = $("animoV27705"); if (!ref) return;
    const a = fe110Tarjeta(ref); ar110Tarjeta(a);
    const ar = $("armarioV27710"); if (ar) { const S = ar110Stats(), n = AR_LISTA.filter((x) => x.ok(S)).length, t = n + " de " + AR_LISTA.length + " complementos desbloqueados", r = ar.querySelector(".ar-res"); if (r.textContent !== t) r.textContent = t; }
  }
  function v110Instalar() {
    try {
      if (!window.__v110) {
        window.__v110 = 1;
        document.addEventListener("visibilitychange", () => { if (document.hidden) BL.oculto = Date.now(); else if (bl110Cfg() && BL.oculto && Date.now() - BL.oculto > 30000) { BL.oculto = 0; bl110Bloquear(); } });
        document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".nav-item")) setTimeout(v110Tarjetas, 300); }, true);
        if (bl110Cfg()) bl110Bloquear();
      }
      v110Tarjetas(); fe110Chip();
    } catch (e) {}
  }
  window.MiServicioV27710 = { fe110Proximas, fe110Leer, ar110Stats, ar110Desbloqueados, ar110Equipado, bl110Cfg, bl110Bloquear, bl110Hash, v110Instalar };

  /* 77 · V27711 · Nombre de cada semana · la pantera reacciona al toque */
  function cl111Semana(tot, activos, metaF) {
    if (tot <= 0) return ["🌙", "Semana de descanso"];
    if (metaF && tot >= metaF) return ["🏆", "Semana de objetivo"];
    if (activos >= 5) return ["🔥", "Semana constante"];
    if (activos <= 2 && metaF && tot >= metaF * 0.6) return ["⚡", "Semana relámpago"];
    return ["🌱", "Semana tranquila"];
  }
  const TQ = { t: 0, f: [
    "¡Qué bien que me visites! 🐾", "Un paso cada día, y llegamos lejos.", "Hoy también cuenta, aunque sea poco.", "Me gusta cuando vienes a verme 😺",
    "Tranquilo, sin prisa y sin pausa.", "¡Qué buena pinta tiene esta semana!", "Estoy orgullosa de tu constancia.", "¿Qué tal si planificamos algo bonito?"
  ] };
  function tq111Frase() {
    const h = new Date().getHours(); let racha = 0; try { racha = evolucion().racha; } catch (e) {}
    const hoyMin = registros().filter((r) => String(r.fecha).slice(0, 10) === fechaISO(new Date())).reduce((a, r) => a + (Number(r.minutos) || 0), 0);
    const ctx = [];
    if (h >= 22 || h < 6) ctx.push("Ya es tarde… descansa, mañana seguimos 🌙");
    if (racha >= 3) ctx.push("¡" + racha + " días o más seguidos! Así se hace 🔥");
    if (hoyMin >= 120) ctx.push("¡Qué día tan redondo llevas hoy! ⭐");
    else if (hoyMin > 0) ctx.push("Hoy ya has sumado " + fmt(hoyMin) + ". ¡Muy bien!");
    const pool = ctx.length && Math.random() < 0.6 ? ctx : TQ.f;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function tq111Instalar() {
    if (window.__tq111) return; window.__tq111 = 1;
    document.addEventListener("click", (e) => {
      const an = e.target.closest && e.target.closest("#animalProgreso"); if (!an || e.target.closest("button,a,.gesto-v297")) return;
      if (Date.now() - TQ.t < 2400) return; TQ.t = Date.now();
      const r = an.getBoundingClientRect(); if (r.width < 8) return;
      an.classList.remove("toque-v27711"); void an.offsetWidth; an.classList.add("toque-v27711"); setTimeout(() => an.classList.remove("toque-v27711"), 600);
      let b = $("toquePanteraV27711"); if (b) b.remove();
      b = document.createElement("div"); b.id = "toquePanteraV27711"; b.setAttribute("role", "status"); b.textContent = tq111Frase(); document.body.appendChild(b);
      const bw = b.getBoundingClientRect().width, left = Math.max(10, Math.min(innerWidth - bw - 10, r.left + r.width / 2 - bw / 2));
      b.style.left = left + "px"; b.style.top = Math.max(8, r.top - b.getBoundingClientRect().height - 6) + "px";
      setTimeout(() => { b.classList.add("fuera"); setTimeout(() => b.remove(), 300); }, 2100);
    });
  }
  window.MiServicioV27711 = { cl111Semana, tq111Frase };

  /* 78 · V27712 · Índice de «Más» · Historial agrupado por semanas */
  const IX = [["logrosV267", "🏆", "Logros"], ["companerosV276", "👥", "Compañeros"], ["diasFuertesV27644", "📅", "Días fuertes"], ["animoV27705", "🙂", "Cómo te sientes"], ["fechasV27710", "🎂", "Fechas especiales"], ["armarioV27710", "🎩", "Armario de la pantera"], ["bloqueoCardV27710", "🔒", "Bloqueo de la app"], ["compararMesesV202", "↔️", "Meses"], ["statsEvolucionV183", "📉", "Progreso"], ["tendencia12V27654", "📈", "Tendencia"], ["statsPeriodoV183", "📊", "Detalle"], ["insightsV27689","✧","Análisis"]];
  const IXS = { sel: "", modo: null };
  const ixE07Rangos = ["statsEvolucionV183","tendencia12V27654"];
  function ixE07Clara(){ return document.documentElement.hasAttribute("data-evo-clara"); }
  function ixE07Entradas(clara){
    const esenciales=["statsEvolucionV183","companerosV276","animoV27705","fechasV27710","armarioV27710"];
    const entradas=esenciales.map(id=>IX.find(x=>x[0]===id)).filter(Boolean);
    return entradas.map(x=>x[0]===ixE07Rangos[0]?[x[0],x[1],"Evolución"]:x);
  }

  function ix112Ir(id) {
    const el = $(id); if (!el || !ixE07Entradas(true).some(x=>x[0]===id)&&!ixE07Rangos.includes(id)) return; IXS.sel = id;
    if (el.tagName === "DETAILS") el.open = true;
    ix112Aplicar();
    try { const v = $("vista-estadisticas"); if (v) v.scrollIntoView({ block: "start" }); window.scrollTo(0, 0); } catch (e) {}
  }
  function ix112Volver() { IXS.sel = ""; ix112Aplicar(); try { window.scrollTo(0, 0); } catch (e) {} }
  function ix112Aplicar() {
    try {
      const vista = $("vista-estadisticas"); if (!vista) return;
      const mas = vista.getAttribute("data-seg-v264") === "mas", g = $("indiceMasV27712"), vb = $("masVolverV27713");
      IX.forEach((x) => { const e = $(x[0]); if (!e || !vista.contains(e)) return; const oc = mas ? x[0] !== IXS.sel : (ixE07Clara() || ["animoV27705","fechasV27710","armarioV27710","bloqueoCardV27710"].includes(x[0])); if (e.classList.contains("mas-oculta-v27713") !== oc) e.classList.toggle("mas-oculta-v27713", oc); });
      if (g) { const ocg = !mas || !!IXS.sel; if (g.classList.contains("mas-oculta-v27713") !== ocg) g.classList.toggle("mas-oculta-v27713", ocg); }
      if (vb) { const ocv = !mas || !IXS.sel; if (vb.hidden !== ocv) vb.hidden = ocv; const nm = ixE07Rangos.includes(IXS.sel)?"Evolución":(IX.find((x) => x[0] === IXS.sel) || [])[2] || ""; const t = "‹ Más" + (nm ? " · " + nm : ""); if (vb.textContent !== t) vb.textContent = t; }
      const r=$("evoRangoE07");if(r){const oc=!mas||!ixE07Rangos.includes(IXS.sel);if(r.hidden!==oc)r.hidden=oc;r.querySelectorAll("[data-e07-rango]").forEach(b=>{const v=String(b.dataset.e07Rango===IXS.sel);if(b.getAttribute("aria-pressed")!==v)b.setAttribute("aria-pressed",v)});}
    } catch (e) {}
  }
  function ix112Instalar() {
    try {
      const vista = $("vista-estadisticas"), lg = $("statsPeriodoV183"); if (!vista || !lg || !lg.parentNode) return;
      let g = $("indiceMasV27712");
      if (!g) {
        g = document.createElement("nav"); g.id = "indiceMasV27712"; g.setAttribute("aria-label", "Secciones de Más"); lg.parentNode.insertBefore(g, lg);
        g.addEventListener("click", (e) => { const b = e.target.closest("button[data-ix]"); if (b) ix112Ir(b.dataset.ix); });
      }
      let vb = $("masVolverV27713");
      if (!vb) { vb = document.createElement("button"); vb.type = "button"; vb.id = "masVolverV27713"; vb.hidden = true; vb.addEventListener("click", ix112Volver); g.insertAdjacentElement("beforebegin", vb); }
      const modo=ixE07Clara(), entradas=ixE07Entradas(modo);
      if(IXS.modo!==modo){
        if(IXS.sel&&!entradas.some(x=>x[0]===IXS.sel)&&!ixE07Rangos.includes(IXS.sel))IXS.sel="";
        IXS.modo=modo;
      }
      const ids = entradas.filter((x) => $(x[0])).map((x) => x[0]+":"+x[2]).join(",");
      if (g.dataset.ids !== ids) {
        g.dataset.ids = ids; g.textContent = "";
        entradas.forEach((x) => { if (!$(x[0])) return; const b = document.createElement("button"); b.type = "button"; b.dataset.ix = x[0]; b.innerHTML = "<i></i><span></span>"; b.firstChild.textContent = x[1]; b.lastChild.textContent = x[2]; g.appendChild(b); });
      }
      if (lg.previousElementSibling !== g) lg.parentNode.insertBefore(g, lg);
      if (g.previousElementSibling !== vb) g.insertAdjacentElement("beforebegin", vb);
      if (!window.__ix113) { window.__ix113 = 1; $("evoRangoE07")?.addEventListener("click",e=>{const id=e.target.closest("[data-e07-rango]")?.dataset.e07Rango;if(ixE07Rangos.includes(id))ix112Ir(id)}); window.addEventListener("miServicio:modoClaraE07",()=>{ix112Instalar();dpPintar();pintarAnio(false)}); new MutationObserver(m => {if(m.some(x=>x.type==="attributes")&&vista.dataset.segV264!=="mas")IXS.sel="";ix112Aplicar()}).observe(vista, { attributes: true, attributeFilter: ["data-seg-v264"], childList: true }); }
      ix112Aplicar();
    } catch (e) {}
  }
  /* Historial por semanas */
  function hs112Pintar() {
    try {
      const lista = $("listaHistorial"); if (!lista) return;
      const regs = new Map(); registros().forEach((r) => regs.set(String(r.id), r));
      const hoy = fechaISO(new Date()), meta = Math.round(objetivo() * 7 / 30);
      lista.querySelectorAll(".historial-mes-contenido-v260").forEach((cont) => {
        const det = cont.closest("details"), mes = det && det.dataset.mes; if (!mes) return;
        const grupos = [...cont.children].filter((e) => e.classList.contains("grupo-historial")), semanas = new Map(), orden = [];
        grupos.forEach((gr) => {
          const art = gr.querySelector(".registro-card[data-registro-fecha]"); if (!art) return;
          const f = art.dataset.registroFecha, lun = fechaISO(cl106Lunes(cl106Iso(f)));
          if (!semanas.has(lun)) { semanas.set(lun, { primero: gr, tot: 0, dias: new Set() }); orden.push(lun); }
          const S = semanas.get(lun); gr.querySelectorAll(".registro-card[data-registro-id]").forEach((a) => { const r = regs.get(a.dataset.registroId), m = r ? Math.max(0, Number(r.minutos) || 0) : 0; S.tot += m; if (m > 0) S.dias.add(a.dataset.registroFecha); });
        });
        const deseadas = new Map();
        orden.forEach((lun) => {
          const S = semanas.get(lun), d0 = cl106Iso(lun), dom = new Date(d0); dom.setDate(dom.getDate() + 6);
          let f0 = lun, f1 = fechaISO(dom); if (f0.slice(0, 7) < mes) f0 = mes + "-01"; if (f1.slice(0, 7) > mes) { const u = new Date(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0); f1 = fechaISO(u); }
          const nd = Math.round((cl106Iso(f1) - cl106Iso(f0)) / 86400000) + 1, nom = f1 < hoy ? cl111Semana(S.tot, S.dias.size, meta ? Math.max(1, Math.round(meta * nd / 7)) : 0) : null;
          deseadas.set(S.primero, { clave: lun, izq: "Semana " + cl106Rango(f0, f1), der: fmt(S.tot) + (nom ? " " + nom[0] : ""), tit: nom ? nom[1] : "" });
        });
        cont.querySelectorAll(":scope > .hs-semana-v27712").forEach((h) => { const sig = h.nextElementSibling; if (!deseadas.has(sig) || deseadas.get(sig).clave !== h.dataset.clave) h.remove(); });
        deseadas.forEach((v, gr) => {
          let h = gr.previousElementSibling; if (!h || !h.classList.contains("hs-semana-v27712")) { h = document.createElement("div"); h.className = "hs-semana-v27712"; h.innerHTML = "<span></span><b></b>"; gr.parentNode.insertBefore(h, gr); }
          if (h.dataset.clave !== v.clave) h.dataset.clave = v.clave;
          if (h.firstChild.textContent !== v.izq) h.firstChild.textContent = v.izq;
          if (h.lastChild.textContent !== v.der) h.lastChild.textContent = v.der;
          if (h.title !== v.tit) h.title = v.tit;
        });
      });
    } catch (e) {}
  }
  function hs112Instalar() {
    try {
      const lista = $("listaHistorial"); if (!lista) return;
      if (!window.__hs112) { window.__hs112 = 1; new MutationObserver(() => { clearTimeout(window.__hs112t); window.__hs112t = setTimeout(hs112Pintar, 80); }).observe(lista, { childList: true, subtree: true }); }
      hs112Pintar();
    } catch (e) {}
  }
  window.MiServicioV27712 = { ix112Ir, ix112Volver, ix112Instalar, hs112Pintar };

  /* 79 · V27714 · El globo central no debe quedarse en blanco tras registrar */
  function gc114Repintar() {
    try {
      document.querySelectorAll("#graficoInicio .orbita-centro, #graficoInicio .aurora-centro-v297").forEach((c) => {
        if (!c.offsetParent && getComputedStyle(c).position !== "fixed") return;
        const d = c.style.display; c.style.display = "none"; void c.offsetHeight; c.style.display = d;
        c.querySelectorAll("strong,span").forEach((e) => { const t = e.style.transform; e.style.transform = "translateZ(0)"; void e.offsetHeight; e.style.transform = t; });
      });
    } catch (e) {}
  }
  function gc114Instalar() {
    if (window.__gc114) return; window.__gc114 = 1;
    window.addEventListener("miServicio:registroGuardadoV188", () => { [150, 700, 1600, 2800].forEach((ms) => setTimeout(gc114Repintar, ms)); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(gc114Repintar, 200); });
  }
  window.MiServicioV27714 = { gc114Repintar };

  /* 80 · V27715 · Colores de actividad a tu gusto + ajuste a pantallas grandes (CSS)
     Se guarda un array [ministerio, ldc, asambleas, otras] con "" = color original (clave miServicio.coloresActV27715, va en la copia).
     Sin personalización no se inyecta nada: el aspecto es exactamente el de siempre. */
  const CX115_CLAVE = "miServicio.coloresActV27715";
  const CX115_TIPOS = ["ministerio", "ldc", "asambleas", "otras"];
  const CX115_PALETA = [["Azul", "#3478f6"], ["Rosa", "#ed5a9b"], ["Naranja", "#ff9500"], ["Violeta", "#8a5be0"], ["Verde", "#34c759"], ["Turquesa", "#1fb5c9"], ["Rojo", "#e5483c"], ["Amarillo", "#e6b800"], ["Índigo", "#5856d6"], ["Grafito", "#7b8190"]];
  const CX115_ORIG = {}; /* registros de mapas de color JS: [objeto, copia original] */
  let cx115Registros = [];
  function cx115Leer() { try { const a = JSON.parse(localStorage.getItem(CX115_CLAVE) || "[]"); return CX115_TIPOS.map((t, i) => (Array.isArray(a) && /^#[0-9a-f]{6}$/i.test(String(a[i] || ""))) ? String(a[i]).toLowerCase() : ""); } catch (e) { return ["", "", "", ""]; } }
  function cx115Guardar(a) { try { if (a.every(x => !x)) localStorage.removeItem(CX115_CLAVE); else localStorage.setItem(CX115_CLAVE, JSON.stringify(a)); } catch (e) {} }
  function cx115Hsl(hex) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function cx115Hex(h, s, l) { s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l)); const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return "#" + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); }
  function cx115Tonos(hex) { const [h, s, l] = cx115Hsl(hex); return { c: hex, claro: cx115Hex(h, s, Math.min(.82, l + .14)), claro2: cx115Hex(h, s, Math.min(.88, l + .26)), osc: cx115Hex(h, s, Math.max(.2, l - .12)), texto: cx115Hex(h, Math.min(1, s), Math.min(l, .34)), textoOsc: cx115Hex(h, s, Math.max(l, .72)), rgb: (() => { const n = parseInt(hex.slice(1), 16); return (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255); })() }; }
  window.caMapa27715 = function (def) { const a = cx115Leer(), o = {}; CX115_TIPOS.forEach((t, i) => { o[t] = a[i] || def[t]; }); return o; };
  window.caReg27715 = function (obj) { if (obj && typeof obj === "object") { cx115Registros.push([obj, Object.assign({}, obj)]); } return obj; };
  function cx115Css(a) {
    let css = "";
    const P = "html body:not(#caa):not(#cab) ";
    CX115_TIPOS.forEach((t, i) => {
      if (!a[i]) return; const k = cx115Tonos(a[i]);
      css += P + "#vista-inicio #graficoInicio .orbita-" + t + "{background:radial-gradient(circle at 34% 25%," + k.claro2 + " 0," + k.c + " 48%," + k.osc + " 100%)!important;--esfera-color:" + k.c + "!important}" +
        P + "#vista-inicio #graficoInicio .orbita-" + t + " .orb-arco{stroke:" + k.claro + "!important}" +
        P + "#vista-inicio .rueda-" + t + "{background:linear-gradient(145deg," + k.claro + "," + k.osc + ")!important}" +
        P + "#vista-inicio .grafico-color-" + t + "{background:" + k.c + "!important}" +
        P + ".barra-actividad-item." + t + " small{color:" + k.c + "!important}" +
        P + ".registro-icono." + t + ",#vista-registrar .actividad-boton[data-tipo=\"" + t + "\"] .actividad-icono,#vista-historial .registro-icono." + t + "{background:rgba(" + k.rgb + ",.14)!important;color:" + k.c + "!important}" +
        P + "#vista-registrar .actividad-boton[data-tipo=\"" + t + "\"].seleccionada{border-color:" + k.c + "!important;background:rgba(" + k.rgb + ",.12)!important}" +
        P + "#vista-historial .registro-card-" + t + " .registro-tiempo{background:rgba(" + k.rgb + ",.14)!important;color:" + k.texto + "!important}" +
        "@media (prefers-color-scheme:dark){" + P + ":root:not([data-modo-v276=claro]) #vista-historial .registro-card-" + t + " .registro-tiempo{color:" + k.textoOsc + "!important}}" +
        ":root[data-modo-v276=oscuro] #vista-historial .registro-card-" + t + " .registro-tiempo{color:" + k.textoOsc + "!important}" +
        P + ".resumen-actividad-v198[data-tipo=" + t + "]{--bar-c:" + k.c + "!important}" + P + ".marca-" + t + "{--marca:" + k.c + "!important}" + P + ".hb-item[data-tipo=" + t + "] .hb-chip{background:linear-gradient(180deg," + k.c + "," + k.osc + ")!important;box-shadow:0 3px 8px rgba(" + k.rgb + ",.35)!important}" +
        P + "[data-tipo=\"" + t + "\"].punto-actividad,.cal-punto-" + t + ",.leyenda-punto-" + t + "{background:" + k.c + "!important}";
    });
    return css;
  }
  function cx115Aplicar() {
    const a = cx115Leer(), r = document.documentElement;
    /* variables globales de color */
    [["ministerio", "--ministry"], ["ldc", "--ldc"], ["asambleas", "--assembly"], ["otras", "--other"]].forEach(([t, v], i) => { if (a[i]) r.style.setProperty(v, a[i]); else r.style.removeProperty(v); });
    /* mapas de color de JS */
    CX115_TIPOS.forEach((t, i) => { BT_COL_TIPO[t] = a[i] || CX115_ORIG.bt[t]; });
    V8_TIPOS.forEach((f, j) => { const i = CX115_TIPOS.indexOf(f[0]); f[1] = a[i] || CX115_ORIG.v8[j][1]; f[2] = a[i] ? cx115Tonos(a[i]).claro : CX115_ORIG.v8[j][2]; });
    cx115Registros.forEach(([o, orig]) => { CX115_TIPOS.forEach((t, i) => { if (t in orig) o[t] = a[i] || orig[t]; }); });
    [["ministerio", "tmin", "azul"], ["ldc", "tldc", "rosa"], ["asambleas", "tasa", "naranja"], ["otras", "totr", "violeta"]].forEach(([t, k, o]) => { const i = CX115_TIPOS.indexOf(t); const par = a[i] ? [cx115Tonos(a[i]).claro, cx115Tonos(a[i]).osc] : BT_COLORES[o]; BT_COLORES[k] = par; const g = document.getElementById("btc" + k + "V276"); if (g) { const s = g.querySelectorAll("stop"); if (s[0] && s[0].getAttribute("stop-color") !== par[0]) s[0].setAttribute("stop-color", par[0]); if (s[1] && s[1].getAttribute("stop-color") !== par[1]) s[1].setAttribute("stop-color", par[1]); } });
    let st = document.getElementById("coloresActV27715"); const css = cx115Css(a);
    if (!css) { if (st) st.remove(); } else { if (!st) { st = document.createElement("style"); st.id = "coloresActV27715"; document.head.appendChild(st); } if (st.textContent !== css) st.textContent = css; }
  }
  function cx115Panel() {
    const host = document.getElementById("coloresActV27715Host"); if (!host) return;
    const a = cx115Leer(); let h = "";
    CX115_TIPOS.forEach((t, i) => {
      const cur = a[i] || BT_COL_TIPO_ORIG(t);
      h += '<div class="ca-fila" data-t="' + t + '"><span class="ca-nombre"><i class="ca-punto" style="background:' + cur + '"></i>' + V8_NOMBRE[t] + '</span><span class="ca-paleta" role="group" aria-label="Color de ' + V8_NOMBRE[t] + '">' +
        CX115_PALETA.map(([n, c]) => '<button type="button" class="ca-muestra" data-c="' + c + '" style="background:' + c + '" aria-label="' + n + '" aria-pressed="' + (a[i] === c ? "true" : "false") + '"></button>').join("") +
        '<label class="ca-libre" aria-label="Otro color">＋<input type="color" value="' + cur + '"></label>' +
        '<button type="button" class="ca-reset" aria-label="Color original de ' + V8_NOMBRE[t] + '"' + (a[i] ? "" : " hidden") + '>↺</button></span></div>';
    });
    if (host.__h !== h) { host.__h = h; host.innerHTML = h; }
  }
  function BT_COL_TIPO_ORIG(t) { return CX115_ORIG.bt[t]; }
  function cx115Cambiar(t, c) { const a = cx115Leer(), i = CX115_TIPOS.indexOf(t); if (i < 0) return; a[i] = c && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : ""; cx115Guardar(a); cx115Aplicar(); cx115Panel(); try { actualizarTodaLaInterfaz(); } catch (e) {} }
  function cx115Instalar() {
    if (window.__ca115) return; window.__ca115 = 1;
    CX115_ORIG.bt = Object.assign({}, BT_COL_TIPO); CX115_ORIG.v8 = V8_TIPOS.map(f => f.slice());
    cx115Aplicar(); cx115Panel();
    const host = document.getElementById("coloresActV27715Host");
    if (host) {
      host.addEventListener("click", e => { const f = e.target.closest(".ca-fila"); if (!f) return; const m = e.target.closest(".ca-muestra"), r = e.target.closest(".ca-reset"); if (m) cx115Cambiar(f.dataset.t, m.dataset.c); else if (r) cx115Cambiar(f.dataset.t, ""); });
      host.addEventListener("change", e => { const f = e.target.closest(".ca-fila"); if (f && e.target.type === "color") cx115Cambiar(f.dataset.t, e.target.value); });
    }
    const ar = document.getElementById("coloresActV27715Reset"); if (ar) ar.addEventListener("click", () => { cx115Guardar(["", "", "", ""]); cx115Aplicar(); cx115Panel(); try { actualizarTodaLaInterfaz(); } catch (e) {} });
  }
  function cx115Todos(arr) { const a = CX115_TIPOS.map((t, i) => /^#[0-9a-f]{6}$/i.test(String(arr && arr[i] || "")) ? String(arr[i]).toLowerCase() : ""); cx115Guardar(a); cx115Aplicar(); cx115Panel(); try { actualizarTodaLaInterfaz(); } catch (e) {} }
  window.MiServicioV27715 = { cx115Cambiar, cx115Aplicar, cx115Leer, cx115Todos };

  /* 81 · V27716 · Hitos del mes (50 % y 75 %) y temas con sus colores de actividad.
     El 100 % ya lo celebra celMostrar (medalla). Los hitos se guardan en un array «AAAA-M:50» para no repetirse (va en la copia). */
  const H116_K = "miServicio.hitosV27716", T116_K = "miServicio.temaColoresV27716";
  const T116_PAL = {
    oceano: ["", "", "", ""], bosque: ["#2e9e5b", "#8a9a2a", "#1fb5c9", "#7b8190"], atardecer: ["#e8890c", "#e5483c", "#e6b800", "#8a5be0"],
    lavanda: ["#7752b9", "#ed5a9b", "#5856d6", "#1fb5c9"], rosa: ["#d6457f", "#ff7a45", "#8a5be0", "#e6b800"], medianoche: ["#5a8ae6", "#8a5be0", "#1fb5c9", "#7b8190"],
    esmeralda: ["#0f8f6b", "#34c759", "#1fb5c9", "#e6b800"], coral: ["#d6584a", "#ff9500", "#ed5a9b", "#8a5be0"], turquesa: ["#0e8fa0", "#3478f6", "#34c759", "#5856d6"], grafito: ["#7b8190", "#3478f6", "#ff9500", "#8a5be0"]
  };
  function hi116Leer() { try { const a = JSON.parse(localStorage.getItem(H116_K) || "[]"); return Array.isArray(a) ? a.filter(x => /^\d{4}-\d{1,2}:(50|75)$/.test(String(x))) : []; } catch (e) { return []; } }
  function hi116Guardar(a) { try { localStorage.setItem(H116_K, JSON.stringify(a.slice(-24))); } catch (e) {} }
  function hi116Pct() { const o = objetivo(); if (!(o > 0)) return -1; const m = mesTotalCompu(); return Math.floor((m.comp || 0) * 100 / o); }
  function hi116Revisar(celebrar) {
    const p = hi116Pct(); if (p < 0) return; const h = new Date(), ym = h.getFullYear() + "-" + (h.getMonth() + 1);
    const hechos = hi116Leer(), nuevos = [50, 75].filter(m => p >= m && hechos.indexOf(ym + ":" + m) < 0);
    if (!nuevos.length) return; hi116Guardar(hechos.concat(nuevos.map(m => ym + ":" + m)));
    if (celebrar && p < 100) hi116Mostrar(nuevos[nuevos.length - 1], p);
  }
  function hi116Mostrar(m, p) {
    if (document.getElementById("hitoV27716")) return; const quieto = movReducido();
    const d = document.createElement("div"); d.id = "hitoV27716"; d.setAttribute("role", "status");
    d.innerHTML = '<span class="hi-ico">' + (m === 75 ? "🔥" : "🎯") + '</span><span class="hi-txt"><strong>' + (m === 75 ? "¡Tres cuartas partes!" : "¡Mitad del objetivo!") + '</strong><small>' + p + " % del mes · sigue así</small></span>";
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add("hi-entra"));
    const cerrar = () => { d.classList.remove("hi-entra"); setTimeout(() => { if (d.parentNode) d.remove(); }, quieto ? 0 : 320); };
    d.addEventListener("click", cerrar); setTimeout(cerrar, 4200);
    const c = document.querySelector("#graficoInicio .orbita-centro");
    if (c && !quieto && vvInicio()) { const r = c.getBoundingClientRect(); for (let i = 0; i < 2; i++) { const a = document.createElement("div"); a.className = "hi-anillo"; a.style.left = (r.left + r.width / 2) + "px"; a.style.top = (r.top + r.height / 2) + "px"; a.style.animationDelay = (i * 280) + "ms"; document.body.appendChild(a); setTimeout(() => { if (a.parentNode) a.remove(); }, 1800); } vvAnimar($("animalProgreso"), [{ translate: "0 0" }, { translate: "0 -18px" }, { translate: "0 0" }], 750); }
    try { if (navigator.vibrate && !quieto) navigator.vibrate(18); } catch (e) {}
  }
  function tc116Activo() { try { return localStorage.getItem(T116_K) !== "0"; } catch (e) { return true; } }
  function tc116Instalar() {
    if (window.__tc116) return; window.__tc116 = 1;
    hi116Revisar(false);
    window.addEventListener("miServicio:registroGuardadoV188", () => setTimeout(() => hi116Revisar(true), 1100));
    const sw = document.getElementById("temaColoresV27716"); if (sw) { sw.checked = tc116Activo(); sw.addEventListener("change", () => { try { localStorage.setItem(T116_K, sw.checked ? "1" : "0"); } catch (e) {} }); }
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#temasV269 [data-tema]"); if (!b || !tc116Activo()) return; const pal = T116_PAL[b.dataset.tema]; if (pal) setTimeout(() => window.MiServicioV27715.cx115Todos(pal), 60); });
  }
  window.MiServicioV27716 = { hi116Revisar, hi116Pct, tc116Instalar };

  /* 82 · V27717 · Totales del plan: planificado, real y previsto de cierre (semana o mes en pantalla).
     Un día planificado que ya pasó sin registro se considera ANULADO (no saliste): no cuenta como planificado pendiente.
     Si registras más o menos que lo planificado, manda lo real. No se borra ni cambia ningún dato. */
  function pt117Datos(dias, hoy) {
    const ag = estado.agendaSalidas || {}, porDia = new Map();
    registros().forEach((r) => { const f = String(r.fecha).slice(0, 10); porDia.set(f, (porDia.get(f) || 0) + Math.max(0, Number(r.minutos) || 0)); });
    let plan = 0, real = 0, prev = 0, anulados = 0, planes = 0;
    dias.forEach((f) => {
      const p = ag[f] ? normalizarAgendaDia(ag[f]) : null, r = porDia.get(f) || 0, pm = p ? (Number(p.minutosPrevistos) || 0) : 0;
      real += r;
      const hecho=p&&window.MiServicioE08?.estadoPlan(f,p,registros(),hoy)==="registrada";
      if (p) { planes++; if (f < hoy && !hecho) anulados++; else plan += pm; }
      prev += r + (p && !hecho && f >= hoy ? pm : 0);
    });
    return { plan, real, prev, anulados, planes };
  }
  function pt117Pintar() {
    try {
      const cal = $("calendarioInicio"); if (!cal || !cal.parentNode) return;
      const vis = [...cal.querySelectorAll("button.calendario-dia[data-fecha-v260]")].filter((b) => b.offsetParent !== null);
      let row = $("planTotalesV27716");
      if (!vis.length) { if (row) row.hidden = true; return; }
      const dias = vis.map((b) => b.getAttribute("data-fecha-v260")), hoy = fechaISO(new Date()), D = pt117Datos(dias, hoy);
      if (!D.planes) { if (row) row.hidden = true; return; }
      const dest = cal.parentNode.querySelector(":scope > .calendario-semana") || cal;
      if (!row) { row = document.createElement("div"); row.id = "planTotalesV27716"; row.className = "pt-fila-v27717"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "Totales del plan"); dest.parentNode.insertBefore(row, dest); }
      else if (row.nextElementSibling !== dest) dest.parentNode.insertBefore(row, dest);
      if (row.hidden) row.hidden = false;
      const sem = vis.length <= 7, tit = sem ? "Total de la semana" : "Total del mes";
      const html = '<span class="pt-t">' + tit + '</span><div class="pt-celdas"><div class="pt-c pt-plan"><small>Planificado</small><b>' + fmt(D.plan) + '</b></div><div class="pt-c pt-real"><small>Real</small><b>' + fmt(D.real) + '</b></div><div class="pt-c pt-prev"><small>Previsto</small><b>' + fmt(D.prev) + '</b></div></div>' +
        (D.anulados ? '<span class="pt-nota">' + D.anulados + (D.anulados === 1 ? " plan pasado sin registro (fuera de previsión)" : " planes pasados sin registro (fuera de previsión)") + "</span>" : "");
      if (row.__h !== html) { row.__h = html; row.innerHTML = html; }
    } catch (e) {}
  }
  function pt117Instalar() {
    if (window.__pt117) return; window.__pt117 = 1; let t = 0; const agenda = () => { clearTimeout(t); t = setTimeout(pt117Pintar, 80); };
    const cal = $("calendarioInicio"); if (cal) { try { new MutationObserver(agenda).observe(cal, { childList: true }); } catch (e) {} }
    ["miServicio:registroGuardadoV188", "miServicio:eventosCalendarioActualizados"].forEach((ev) => window.addEventListener(ev, agenda));
    document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".nav-item,.cal-flecha,#hoyBtnV27706,#planDiaV27706")) agenda(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) agenda(); });
    agenda();
  }
  window.MiServicioV27717 = { pt117Datos, pt117Pintar };

  /* 83 · V27718 · Lista «Antes de salir», efecto de inclinación y orden de las tarjetas de Datos › Resumen.
     Lista: array de textos (va en la copia); las marcas del día son solo de este dispositivo. Inclinación: opcional, pide permiso en iPhone. */
  const L118_K = "miServicio.listaSalidaV27718", M118_K = "miServicio.listaMarcasV27718", I118_K = "miServicio.inclinacionV27718", O118_K = "miServicio.ordenDatosV27718";
  const L118_SUG = ["Publicaciones", "Tableta o móvil", "Agua", "Paraguas o gorra", "Cargador"];
  function l118Items() { try { const a = JSON.parse(localStorage.getItem(L118_K) || "[]"); return Array.isArray(a) ? a.filter(x => typeof x === "string" && x.trim()).map(x => x.trim().slice(0, 60)).slice(0, 30) : []; } catch (e) { return []; } }
  function l118Guardar(a) { try { if (a.length) localStorage.setItem(L118_K, JSON.stringify(a.slice(0, 30))); else localStorage.removeItem(L118_K); } catch (e) {} }
  function l118Marcas() { try { const m = JSON.parse(localStorage.getItem(M118_K) || "{}"); return m && m.f === fechaISO(new Date()) && Array.isArray(m.i) ? new Set(m.i.filter(Number.isInteger)) : new Set(); } catch (e) { return new Set(); } }
  function l118GuardarMarcas(s) { try { localStorage.setItem(M118_K, JSON.stringify({ f: fechaISO(new Date()), i: [...s] })); } catch (e) {} }
  function l118HayPlanHoy() { try { return !!(estado.agendaSalidas || {})[fechaISO(new Date())]; } catch (e) { return false; } }
  function l118Pintar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    try {
      const host = document.querySelector(".cabecera-estado-v190"); if (!host) return;
      const items = l118Items(), mostrar = items.length > 0 && l118HayPlanHoy();
      let b = $("listaBtnV27718");
      if (!mostrar) { if (b) b.hidden = true; return; }
      if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "listaBtnV27718"; b.className = "lista-btn-v27718"; b.addEventListener("click", () => l118Abrir(false)); host.insertBefore(b, host.firstChild); }
      if (b.hidden) b.hidden = false;
      const m = l118Marcas(), hechos = items.filter((x, i) => m.has(i)).length, txt = "🎒 " + hechos + "/" + items.length;
      if (b.textContent !== txt) b.textContent = txt;
      const lab = "Antes de salir: " + hechos + " de " + items.length + " cosas listas"; if (b.getAttribute("aria-label") !== lab) b.setAttribute("aria-label", lab);
      b.classList.toggle("lista-ok", hechos === items.length);
    } catch (e) {}
  }
  function l118Cerrar() { const o = $("listaV27718"); if (!o) return; o.remove(); l118Pintar(); }
  function l118Abrir(editar) {
    if ($("listaV27718")) return;
    const o = document.createElement("div"); o.id = "listaV27718"; o.className = "vd-fondo-v27704";
    let edit = !!editar;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const dib = () => {
      const it = l118Items(), m = l118Marcas(), h = it.filter((x, i) => m.has(i)).length;
      o.innerHTML = '<div class="vd-hoja" role="dialog" aria-modal="true" aria-label="Antes de salir"><span class="qr-agarre" aria-hidden="true"></span><h3>🎒 Antes de salir' + (it.length ? ' <small>' + h + "/" + it.length + "</small>" : "") + "</h3>" +
        (it.length ? '<ul class="l118-lista">' + it.map((x, i) => '<li><button type="button" class="l118-fila' + (m.has(i) && !edit ? " hecho" : "") + '" data-i="' + i + '" aria-pressed="' + (m.has(i) ? "true" : "false") + '"><span class="l118-caja">' + (edit ? "✕" : (m.has(i) ? "✓" : "")) + "</span><span>" + esc(x) + "</span></button></li>").join("") + "</ul>" : '<p class="l118-vacia">Aún no tienes lista. Añade lo que sueles llevar o usa la sugerida.</p>') +
        (it.length && h === it.length && !edit ? '<p class="l118-ok">¡Todo listo para salir! 🌟</p>' : "") +
        '<div class="l118-nuevo"><input type="text" maxlength="60" placeholder="Añadir (Enter)" aria-label="Añadir cosa a la lista"><button type="button" class="l118-add">＋</button></div>' +
        '<div class="vd-pie">' + (it.length ? '<button type="button" class="l118-edit">' + (edit ? "Hecho" : "Editar") + "</button>" : '<button type="button" class="l118-sug">Usar lista sugerida</button>') + (it.length && !edit ? '<button type="button" class="l118-reset">Desmarcar todo</button>' : "") + '<button type="button" class="vd-ok l118-cerrar">Cerrar</button></div></div>';
    };
    dib(); document.body.appendChild(o);
    o.addEventListener("click", e => {
      if (e.target === o || e.target.closest(".l118-cerrar")) { l118Cerrar(); return; }
      const f = e.target.closest(".l118-fila");
      if (f) { const i = Number(f.dataset.i), it = l118Items(); if (edit) { it.splice(i, 1); l118Guardar(it); const m = new Set(); l118GuardarMarcas(m); } else { const m = l118Marcas(); if (m.has(i)) m.delete(i); else { m.add(i); try { if (navigator.vibrate && !movReducido()) navigator.vibrate(8); } catch (x) {} } l118GuardarMarcas(m); } dib(); return; }
      if (e.target.closest(".l118-edit")) { edit = !edit; dib(); return; }
      if (e.target.closest(".l118-sug")) { l118Guardar(L118_SUG.slice()); dib(); return; }
      if (e.target.closest(".l118-reset")) { l118GuardarMarcas(new Set()); dib(); return; }
      if (e.target.closest(".l118-add")) { const inp = o.querySelector(".l118-nuevo input"), t = (inp.value || "").trim().slice(0, 60); if (t) { const it = l118Items(); if (!it.includes(t)) { it.push(t); l118Guardar(it); } dib(); const n = o.querySelector(".l118-nuevo input"); if (n) n.focus(); } }
    });
    o.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest && e.target.closest(".l118-nuevo")) { e.preventDefault(); o.querySelector(".l118-add").click(); } else if (e.key === "Escape") l118Cerrar(); });
  }
  /* --- efecto de inclinación --- */
  const TI = { gx: 0, gy: 0, x: 0, y: 0, raf: 0, ult: 0, escucha: false };
  function ti118Activo() { return false; }
  function ti118Limpiar() { const g = document.querySelector("#graficoInicio .orbita-grafico"), p = $("animalProgreso"); if (g && g.style.translate) g.style.translate = ""; if (p && p.style.translate) p.style.translate = ""; }
  function ti118Marco(t) {
    TI.raf = 0;
    if (!ti118Activo() || document.hidden || !vvInicio() || movReducido()) { TI.x = TI.y = 0; ti118Limpiar(); return; }
    if (t - TI.ult < 33) { TI.raf = requestAnimationFrame(ti118Marco); return; }
    TI.ult = t; TI.x += (TI.gx - TI.x) * .16; TI.y += (TI.gy - TI.y) * .16;
    const g = document.querySelector("#graficoInicio .orbita-grafico"), p = $("animalProgreso");
    const a = (TI.x * 8).toFixed(1) + "px " + (TI.y * 8).toFixed(1) + "px", b = (TI.x * -5).toFixed(1) + "px " + (TI.y * -4).toFixed(1) + "px";
    if (g && g.style.translate !== a) g.style.translate = a; if (p && p.style.translate !== b) p.style.translate = b;
    if (Math.abs(TI.gx - TI.x) > .004 || Math.abs(TI.gy - TI.y) > .004) TI.raf = requestAnimationFrame(ti118Marco);
  }
  function ti118Evento(e) {
    if (e.gamma == null || e.beta == null || document.hidden || !vvInicio() || movReducido() || document.documentElement.hasAttribute("data-evo-reposo")) return;
    TI.gx = Math.max(-1, Math.min(1, e.gamma / 30)); TI.gy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    if (!TI.raf && ti118Activo()) TI.raf = requestAnimationFrame(ti118Marco);
  }
  function ti118Escuchar(on) { if (on && !TI.escucha) { window.addEventListener("deviceorientation", ti118Evento, { passive: true }); TI.escucha = true; } else if (!on && TI.escucha) { window.removeEventListener("deviceorientation", ti118Evento); TI.escucha = false; if(TI.raf){cancelAnimationFrame(TI.raf);TI.raf=0} TI.gx = TI.gy = TI.x = TI.y = 0; ti118Limpiar(); } }
  function ti118Revisar(){ti118Escuchar(ti118Activo()&&!document.hidden&&vvInicio()&&!movReducido()&&!document.documentElement.hasAttribute("data-evo-reposo"))}
  async function ti118Activar() {
    try { if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") { const r = await DeviceOrientationEvent.requestPermission(); if (r !== "granted") return false; } } catch (e) { return false; }
    try { localStorage.setItem(I118_K, "1"); } catch (e) {} ti118Revisar(); return true;
  }
  /* --- orden de las tarjetas de Datos › Resumen --- */
  const OD118 = [["insightsV27689", "Lo que dicen tus datos"], ["seccionAnillosV269", "Anillos del mes"], ["semanaVisualV193", "Esta semana"], ["historialResumenV153", "Resumen mensual"]];
  function od118Leer() { try { const a = JSON.parse(localStorage.getItem(O118_K) || "[]"), ids = OD118.map(x => x[0]); if (Array.isArray(a) && a.length === ids.length && ids.every(i => a.includes(i))) return a; } catch (e) {} return OD118.map(x => x[0]); }
  function od118Aplicar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    try {
      const v = $("vista-estadisticas"); if (!v) return; const o = od118Leer(), def = OD118.map(x => x[0]), custom = o.join() !== def.join();
      v.classList.toggle("orden-datos-v27718", custom); const kids = [...v.children];
      if (!custom) { kids.forEach(k => { if (k.style.order) k.style.order = ""; }); return; }
      const slots = def.map(id => kids.indexOf($(id))).filter(i => i >= 0).sort((a, b) => a - b); if (slots.length !== def.length) return;
      kids.forEach((k, i) => { const j = o.indexOf(k.id), val = String(j >= 0 ? slots[j] : i); if (k.style.order !== val) k.style.order = val; });
    } catch (e) {}
  }
  function od118Panel() {
    const h = $("ordenDatosV27718Host"); if (!h) return; const o = od118Leer(), nom = Object.fromEntries(OD118);
    const html = o.map((id, i) => '<div class="od-fila" data-id="' + id + '"><span>' + nom[id] + '</span><span><button type="button" class="od-sube" aria-label="Subir ' + nom[id] + '"' + (i === 0 ? " disabled" : "") + '>▲</button><button type="button" class="od-baja" aria-label="Bajar ' + nom[id] + '"' + (i === o.length - 1 ? " disabled" : "") + ">▼</button></span></div>").join("");
    if (h.__h !== html) { h.__h = html; h.innerHTML = html; }
  }
  function od118Mover(id, d) { const o = od118Leer(), i = o.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; try { localStorage.setItem(O118_K, JSON.stringify(o)); } catch (e) {} od118Aplicar(); od118Panel(); }
  function x118Instalar() {
    return; // Evolution 18: superficie retirada, datos anteriores conservados.

    if (window.__x118) return; window.__x118 = 1;
    l118Pintar(); visualCada("lista-salida",l118Pintar,20000,{alActivar:false});
    ["miServicio:registroGuardadoV188", "visibilitychange"].forEach(ev => (ev === "visibilitychange" ? document : window).addEventListener(ev, () => setTimeout(l118Pintar, 150)));
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".nav-item,#planDiaV27706,.vd-ok,.pd-mover-v27709")) setTimeout(l118Pintar, 400); });
    const eb = $("listaEditarV27718"); if (eb) eb.addEventListener("click", () => l118Abrir(true));
    const sw = $("inclinacionV27718"); const st = $("inclinacionEstadoV27718");
    if (ti118Activo()) { ti118Revisar(); if (sw) sw.checked = true; }
    document.addEventListener("visibilitychange",ti118Revisar);
    window.addEventListener("pagehide",()=>ti118Escuchar(false));
    window.addEventListener("pageshow",ti118Revisar);
    const vi=$("vista-inicio");if(vi)new MutationObserver(ti118Revisar).observe(vi,{attributes:true,attributeFilter:["class"]});
    new MutationObserver(ti118Revisar).observe(document.documentElement,{attributes:true,attributeFilter:["data-ahorro-v27670","data-evo-reposo"]});
    try{const mq=matchMedia("(prefers-reduced-motion: reduce)");if(mq.addEventListener)mq.addEventListener("change",ti118Revisar);else mq.addListener?.(ti118Revisar)}catch(e){}
    if (sw) sw.addEventListener("change", async () => { if (sw.checked) { const ok = await ti118Activar(); if (!ok) { sw.checked = false; if (st) st.textContent = "No se pudo activar: hace falta permitir el acceso al movimiento."; } else if (st) st.textContent = "Activado. Mueve el teléfono en Inicio."; } else { try { localStorage.removeItem(I118_K); } catch (e) {} ti118Escuchar(false); if (st) st.textContent = ""; } });
    /* en iPhone el permiso puede pedirse otra vez al abrir la app: se solicita con el primer toque */
    if (ti118Activo() && typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") document.addEventListener("pointerup", function f() { document.removeEventListener("pointerup", f); try { DeviceOrientationEvent.requestPermission().catch(() => {}); } catch (e) {} }, { once: true });
    const h = $("ordenDatosV27718Host"); if (h) { h.addEventListener("click", e => { const f = e.target.closest(".od-fila"); if (!f) return; if (e.target.closest(".od-sube")) od118Mover(f.dataset.id, -1); else if (e.target.closest(".od-baja")) od118Mover(f.dataset.id, 1); }); od118Panel(); }
    const r = $("ordenDatosV27718Reset"); if (r) r.addEventListener("click", () => { try { localStorage.removeItem(O118_K); } catch (e) {} od118Aplicar(); od118Panel(); });
    od118Aplicar(); try { const v = $("vista-estadisticas"); if (v) new MutationObserver(() => od118Aplicar()).observe(v, { childList: true }); } catch (e) {}
  }
  window.MiServicioV27718 = { l118Items, l118Abrir, l118Pintar, ti118Evento, od118Leer, od118Mover, od118Aplicar };

  /* 27 · V27636 · Objetivo de cada mes: los meses pasados se comparan con el objetivo que tenían entonces */
  const OM_BASE = "0000-00";
  function omClave(d) { return fechaISO(d || new Date()).slice(0, 7); }
  function omObjetivoDe(clave) {
    try {
      if (!clave || clave >= omClave()) return objetivo();
      const m = estado.preferencias && estado.preferencias.objetivosPorMes; if (!m || typeof m !== "object") return objetivo();
      const ks = Object.keys(m).filter(k => /^(0000-00|\d{4}-(0[1-9]|1[0-2]))$/.test(k)).sort(); let v = null;
      for (const k of ks) { if (k <= clave) v = m[k]; else break; }
      return v === null ? objetivo() : (Number(v) || 0);
    } catch (e) { return objetivo(); }
  }
  window.omObjetivoDeV27636 = omObjetivoDe;
  function omTrasGuardar(antes) {
    const p = estado.preferencias; if (!p) return;
    const ob = Math.round(Number(p.objetivoMensualMinutos) || 0); if (ob === antes) return;
    const m = Object.assign({}, p.objetivosPorMes && typeof p.objetivosPorMes === "object" ? p.objetivosPorMes : {});
    if (!Object.keys(m).length && antes > 0) m[OM_BASE] = antes;
    m[omClave()] = ob; p.objetivosPorMes = m;
    try { guardarPreferencias(); } catch (e) { console.warn("[V27636]", e); }
  }
  function omInstalar() {
    document.addEventListener("click", e => { if (!(e.target.closest && e.target.closest("#guardarAjustes"))) return; const antes = Math.round(objetivo()); setTimeout(() => omTrasGuardar(antes), 0); }, true);
    const inp = $("objetivoMensual"), g = inp && inp.closest(".grupo-formulario");
    if (g && !$("ayudaObjetivoMesV27636")) { const n = document.createElement("p"); n.id = "ayudaObjetivoMesV27636"; n.className = "ayuda-v203"; n.textContent = "Si lo cambias, vale desde este mes: los meses anteriores conservan el objetivo que tenían."; g.appendChild(n); }
  }

  /* 25 · V27634 · Lo repetido se oculta solo de la pantalla (los elementos y sus datos siguen existiendo) */
  function dpPintar() {
    const hoy = new Date(), mesAct = hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0");
    const rm = document.querySelector(".v143-resumen-mensual");
    if (rm) {
      const inp = $("mesResumenV143"), actual = !inp || !inp.value || inp.value === mesAct;
      const st = rm.querySelector(".v143-rm-stats");
      if (st) {
        const cs = st.children, dias = cs[1];
        const ocDias=actual&&!ixE07Clara();
        if (dias) dias.classList.toggle("dp-oculto-v27634", ocDias);
        const n = (cs[2] ? 1 : 0) + (dias && !ocDias ? 1 : 0) + (ixE07Clara()&&cs[0]?1:0); if (st.style.getPropertyValue("--dp-n") !== String(n)) st.style.setProperty("--dp-n", String(n));
      }
      const cmp = rm.querySelector("[data-v143-compara]"), msg = rm.querySelector("[data-v143-mensaje]");
      if (cmp && msg) msg.classList.toggle("dp-oculto-v27634", /^sin comparaci/i.test((cmp.textContent || "").trim()));
    }
    const a = $("seguridadNubeV260"), b = $("estadoSyncV134");
    if (a && b) { const q = x => x.textContent.trim().replace(/^Guardado en este dispositivo · /, ""); b.classList.toggle("dp-oculto-v27634", !!q(a) && q(a) === q(b)); }
  }
  /* 26 · V27635 · Menos elementos: estado único en la cabecera, hoja «Compartir y exportar», hora exacta plegada */
  function ctPintar() {
    const sp = $("estadoConexionTextoV190"), pq = $("ultimaActualizacionV195"); if (!sp || !pq) return;
    const f = (pq.textContent || "").replace(/^\s*Guardado\s*/i, "").trim();
    if (f && sp.dataset.fechaV27635 !== f) sp.dataset.fechaV27635 = f;
    if (!f && sp.dataset.fechaV27635) delete sp.dataset.fechaV27635;
  }
  const CM_FILAS = [["wrappedBotonV267", "Resumen del mes", ""], ["wrappedSemanaBotonV269", "Resumen de la semana", ""], ["compartirMesV260", "Compartir resumen", "Texto con tus cifras"], ["tarjetaMesV27629", "Tarjeta del mes", "Imagen para compartir"], ["csvMesV264", "Exportar mes (CSV)", "Hoja de cálculo"], ["informePdfV27664", "Informe mensual", "Imprimir o guardar en PDF"]];
  function cmCerrar() { const o = $("cmV27635"); if (!o) return; o.classList.remove("qr-entra"); setTimeout(() => { if (o.parentNode) o.remove(); }, movReducido() ? 0 : 200); }
  function cmAbrir() {
    if ($("cmV27635")) return;
    const o = document.createElement("div"); o.id = "cmV27635"; o.className = "qr-fondo";
    const filas = CM_FILAS.filter(f => $(f[0])).map(f => '<button type="button" class="cm-fila" data-id="' + f[0] + '"><span><b>' + f[1] + '</b>' + (f[2] ? '<small>' + f[2] + '</small>' : '') + '</span><i aria-hidden="true">›</i></button>').join("");
    o.innerHTML = '<div class="qr-hoja" role="dialog" aria-modal="true" aria-label="Compartir y exportar"><span class="qr-agarre" aria-hidden="true"></span><h3>Compartir y exportar</h3><div class="cm-lista">' + filas + '</div><div class="qr-pie"><span></span><button type="button" class="qr-cancelar">Cerrar</button></div></div>';
    document.body.appendChild(o); const t0 = Date.now();
    o.addEventListener("click", e => {
      if (e.target === o) { if (Date.now() - t0 > 400) cmCerrar(); return; }
      const f = e.target.closest(".cm-fila"), c = e.target.closest(".qr-cancelar");
      if (f) { const b = $(f.dataset.id); cmCerrar(); if (b) b.click(); } else if (c) cmCerrar();
    });
    document.addEventListener("keydown", function esc(e) { if (!$("cmV27635")) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { cmCerrar(); document.removeEventListener("keydown", esc); } });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("qr-entra")));
    const h = o.querySelector(".qr-hoja"); if (h) { h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function cmPintar() {
    const cont = document.querySelector(".compartir-mes-v260"); if (!cont) return;
    let b = $("menuCompartirV27635");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "menuCompartirV27635"; b.className = "boton-secundario"; b.textContent = "↗ Compartir y exportar"; b.addEventListener("click", cmAbrir); cont.insertBefore(b, cont.firstChild); }
    else if (cont.firstChild !== b) cont.insertBefore(b, cont.firstChild);
  }
  function exPintar() {
    const g = document.querySelector("#vista-registrar .grupo-tiempo"), at = g && g.querySelector(".atajos-tiempo"); if (!g || !at) return;
    let b = $("tiempoExactoV27635");
    if (!b) {
      const fila=document.createElement("div");fila.className="tiempo-herramientas-e05";
      b = document.createElement("button"); b.type = "button"; b.id = "tiempoExactoV27635"; b.className = "ex-boton-v27635"; b.setAttribute("aria-controls","tiempoExactoCamposE05");b.setAttribute("data-bt-no","");
      b.addEventListener("click",()=>mostrarTiempoExactoE05(g.dataset.exactoV27635!=="1"));
      const reset=document.createElement("button");reset.type="button";reset.id="reiniciarTiempoE05";reset.className="ex-boton-v27635";reset.textContent="↺ Poner a cero";reset.setAttribute("data-bt-no","");reset.setAttribute("aria-label","Poner a cero las horas y minutos del formulario");reset.addEventListener("click",reiniciarTiempoE05);reset.disabled=tiempoFormularioV203()===0;
      fila.append(b,reset);at.insertAdjacentElement("afterend",fila);mostrarTiempoExactoE05(g.dataset.exactoV27635==="1");
    }
  }
  function v35Pasar() { try { ctPintar(); cmPintar(); exPintar(); } catch (e) { console.warn("[V27635]", e); } }

  function v33Pasar() { try { pyPintar(); cpPintar(); dpPintar(); v35Pasar(); rvPintar(); cnPintar(); dfPintar(); } catch (e) { console.warn("[V27633]", e); } }

  function instalarAzulejos() {
    btPasar();
    new MutationObserver(m => {
      for(const x of m){const t=x.target.nodeType===3?x.target.parentElement:x.target;
        if(t?.closest?.(".orbita-grafico,#btDefsV276,.bt-confeti-v276,#rapidoV27675,#cronTiempoV264,#cronTituloV264,#cronSubV264,.nav-item[data-vista='registrar']>span:last-child,.is-tiempo,.ci-digitos,.ci-titulo,.cu-texto,.cu-ico"))continue;
        btProgramar();break;
      }
    }).observe(document.body,{childList:true,subtree:true});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden&&btPendienteVisible){btPendienteVisible=false;btProgramar()}});
    document.addEventListener("click",e=>{if(e.target.closest?.(".nav-item,#abrirAjustesV260"))btProgramar()},true);
    document.addEventListener("click", btPulsar, true);
    document.addEventListener("click", btGuardar, true);
    document.addEventListener("touchstart", e => { const b = e.target.closest && e.target.closest(".bt-host-v276"); if (b) b.classList.add("bt-toque-v276"); }, { passive: true });
    ["touchend", "touchcancel"].forEach(n => document.addEventListener(n, () => document.querySelectorAll(".bt-toque-v276").forEach(x => x.classList.remove("bt-toque-v276")), { passive: true }));
  }

  /* ================= 16. APARIENCIA CLARA / OSCURA / AUTOMÁTICA (V27627) ================= */
  function instalarModoColor() {
    const grupo = $("modoColorV27627"); if (!grupo) return;
    const K = "miServicio.modoColorV27627";
    const pintar = () => { const m = window.leerModoColorV276 ? window.leerModoColorV276() : "auto"; grupo.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.modoV27627 === m ? "true" : "false")); };
    grupo.addEventListener("click", e => {
      const b = e.target.closest("button[data-modo-v27627]"); if (!b) return;
      try { localStorage.setItem(K, b.dataset.modoV27627); } catch (er) {}
      if (window.aplicarModoColorV276) window.aplicarModoColorV276(b.dataset.modoV27627);
      pintar();
    });
    pintar();
    // hojas de estilo añadidas más tarde por el código antiguo: se les aplica el mismo modo
    try { new MutationObserver(() => { if (window.aplicarModoColorV276 && window.leerModoColorV276() !== "auto") window.aplicarModoColorV276(window.leerModoColorV276()); }).observe(document.head, { childList: true }); } catch (e) {}
    if (window.aplicarModoColorV276 && window.leerModoColorV276() !== "auto") window.aplicarModoColorV276(window.leerModoColorV276());
  }

  /* ================= 17. CRONÓMETRO CON ANILLO (V27627) ================= */
  function instalarAnilloCron() {
    const sec = $("cronometroV264"), out = $("cronTiempoV264"); if (!sec || !out) return;
    const marcar = () => {
      const m = /^(\d+):(\d\d):(\d\d)$/.exec((out.textContent || "").trim()); const marcha = document.body.classList.contains("cronometro-activo-v264");
      const s = m ? parseInt(m[3], 10) : 0;
      sec.style.setProperty("--cron-a", marcha ? (s * 6) + "deg" : "0deg");
      sec.classList.toggle("cron-anillo-marcha-v27627", marcha);
    };
    marcar();
    new MutationObserver(marcar).observe(out, { childList: true, characterData: true, subtree: true });
    new MutationObserver(marcar).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  function arrancar() {
    try { envolverFirma(); envolverDeshacer(); instalarTemas(); instalarAnillos(); instalarPapelera(); instalarMeta(); instalarDiagnostico(); programarLimpieza(); instalarPendientes(); instalarEventoChip(); instalarComprobacionGlobos(); instalarVida(); instalarEstadisticasNuevas(); instalarAcento(); instalarTituloCompacto(); instalarInicioVivo(); instalarInteresados(); instalarRecuperacionEncaje(); instalarAccesibilidad(); aplicarTipografia(); instalarAzulejos(); instalarModoColor(); instalarAnilloCron(); instalarEstacion(); instalarV9(); } catch (e) { console.warn("[V269]", e); }
    document.addEventListener("click", e => { const n = e.target.closest && e.target.closest(".nav-item"); if (n) setTimeout(() => { pintarAnillos(); if (n.dataset.vista === "estadisticas") animarAnillos(); }, 120); });
    window.MiServicioV269 = { faseInicio: ivFase, datosAnillos, aplicarTema, TEMAS, leerPapelera: limpiarPapelera, enviarAPapelera, derivarFirma, pendientes, errores, reunirDiagnostico, limpiarCaches, candidatosEventos, comprobarGlobos, globosFallan, leerInteresados };
  }
  if (document.readyState === "complete") setTimeout(arrancar, 0);
  else window.addEventListener("load", () => setTimeout(arrancar, 0), { once: true });
})();
