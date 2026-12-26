/* V277 Evolution 03 · Tareas visuales cooperativas.
   No sustituye setInterval global ni controla copias, sincronización o guardado. */
(function(root){
  "use strict";
  function crearPlanificador({programar,cancelar,visible,vista,informar=()=>{}}){
    const filas=new Map();
    function apto(j){try{return visible()&&(!j.vista||vista(j.vista))&&(!j.cuando||j.cuando())}catch(e){return false}}
    function parar(j){if(j.timer!==null){cancelar(j.timer);j.timer=null}j.activo=false}
    function ejecutar(j){try{j.fn()}catch(e){informar(e,j.nombre)}}
    function poner(j){
      if(j.timer!==null||!j.activo)return;
      j.timer=programar(()=>{
        j.timer=null;
        if(!apto(j)){parar(j);return}
        ejecutar(j);
        if(apto(j)&&j.activo)poner(j);else parar(j);
      },j.intervalo);
    }
    function revisarUno(j){
      if(!apto(j)){parar(j);return}
      if(!j.activo){j.activo=true;if(j.alActivar)ejecutar(j)}
      if(apto(j)&&j.activo)poner(j);else parar(j);
    }
    function cada(nombre,fn,intervalo,{vista=null,cuando=null,alActivar=true}={}){
      if(filas.has(nombre))parar(filas.get(nombre));
      const j={nombre,fn,intervalo:Math.max(100,Number(intervalo)||1000),vista,cuando,alActivar,activo:false,timer:null};
      filas.set(nombre,j);revisarUno(j);
      return {
        reiniciar(){if(filas.get(nombre)!==j)return;if(j.timer!==null){cancelar(j.timer);j.timer=null}revisarUno(j)},
        cancelar(){if(filas.get(nombre)!==j)return;parar(j);filas.delete(nombre)}
      };
    }
    function revisar(){filas.forEach(revisarUno)}
    function estado(){return [...filas.values()].map(j=>({nombre:j.nombre,activo:j.activo,programado:j.timer!==null}))}
    return {cada,revisar,estado};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={crearPlanificador};return}
  let enPagina=true;
  const ver=id=>!!document.getElementById("vista-"+id)?.classList.contains("activa");
  const plan=crearPlanificador({
    programar:(fn,ms)=>setTimeout(fn,ms),cancelar:id=>clearTimeout(id),
    visible:()=>enPagina&&!document.hidden,vista:ver,
    informar:(e,n)=>console.warn("[Rendimiento]",n,e)
  });
  const doc=document.documentElement;
  let ultimo=Date.now(), reposoT=null;
  function auto(){try{return !["si","no"].includes(localStorage.getItem("miServicio.ahorroV27670"))}catch(e){return true}}
  function actualizarReposo(){
    clearTimeout(reposoT);reposoT=null;
    const apto=enPagina&&!document.hidden&&ver("inicio")&&auto()&&!doc.hasAttribute("data-ahorro-v27670");
    const queda=45000-(Date.now()-ultimo);
    const reposo=apto&&queda<=0;
    if(doc.hasAttribute("data-evo-reposo")!==reposo){doc.toggleAttribute("data-evo-reposo",reposo);plan.revisar()}
    if(apto&&queda>0)reposoT=setTimeout(actualizarReposo,queda);
  }
  function tocar(){ultimo=Date.now();actualizarReposo()}
  function cambio(){plan.revisar();actualizarReposo()}
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)ultimo=Date.now();cambio()});
  root.addEventListener("pagehide",()=>{enPagina=false;cambio()});
  root.addEventListener("pageshow",()=>{enPagina=true;ultimo=Date.now();cambio()});
  document.addEventListener("pointerdown",tocar,{passive:true,capture:true});
  document.addEventListener("keydown",tocar,true);
  document.addEventListener("change",e=>{if(e.target?.id==="ahorroSelV27670")setTimeout(cambio,0)});
  root.addEventListener("storage",e=>{if(e.key==="miServicio.ahorroV27670"||e.key===null)cambio()});
  let vistaActual=document.querySelector(".vista.activa")?.id;
  const obs=new MutationObserver(()=>{const v=document.querySelector(".vista.activa")?.id;if(v!==vistaActual){vistaActual=v;ultimo=Date.now();cambio()}});
  document.querySelectorAll(".vista").forEach(v=>obs.observe(v,{attributes:true,attributeFilter:["class"]}));
  new MutationObserver(cambio).observe(doc,{attributes:true,attributeFilter:["data-ahorro-v27670","data-evo-esencial","data-concentracion-v27645"]});
  try{const m=matchMedia("(prefers-reduced-motion: reduce)");if(m.addEventListener)m.addEventListener("change",cambio);else m.addListener?.(cambio)}catch(e){}
  root.MiServicioRendimiento={...plan,cambio,visible:()=>enPagina&&!document.hidden,ver};
  actualizarReposo();
})(typeof window!=="undefined"?window:globalThis);
