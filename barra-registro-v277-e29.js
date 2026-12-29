/* One aligned action row, using the existing form and notebook. */
(function(){
"use strict";
function espacioEscena(navTop,campoBottom,tam=44,gap=8){return Math.max(0,Math.floor(navTop-campoBottom-tam-3*gap))}
if(typeof module!=="undefined"&&module.exports){module.exports={espacioEscena};return}
const $=id=>document.getElementById(id);
function instalar(){
 const v=$("vista-registrar"),b=$("e12Detalles"),d=$("detallesRegistroV203"),f=$("formRegistro");
 if(!v||!b||!d||!f)return;
 const sync=()=>{b.setAttribute("aria-expanded",String(d.open));};
 b.addEventListener("click",()=>{d.open=!d.open;sync()});
 d.addEventListener("toggle",sync);sync();
 window.addEventListener("miServicio:registroGuardadoV188",()=>{if(v.classList.contains("activa")){d.open=false;sync()}});
 d.addEventListener("keydown",e=>{if(e.key==="Escape"&&d.open){e.preventDefault();d.open=false;b.focus()}});
 let raf=0;
 function medir(){
  raf=0;if(!v.classList.contains("activa"))return;
  const campo=f.querySelector(".grupo-tiempo"),nav=document.querySelector(".barra-navegacion");
  if(!campo||!nav)return;
  const c=campo.getBoundingClientRect(),n=nav.getBoundingClientRect();
  if(n.top<=0||c.bottom<=0)return;
  const tam=parseFloat(getComputedStyle(document.body).getPropertyValue("--e12-tam"))||52;
  const h=espacioEscena(n.top,c.bottom+Math.max(0,window.scrollY||0),tam);
  const x=h+"px";if(v.style.getPropertyValue("--e12-escena-alto")!==x)v.style.setProperty("--e12-escena-alto",x);
 }
 const pedir=()=>{if(!raf)raf=requestAnimationFrame(medir)};
 document.documentElement.setAttribute("data-e12-barra","");
 window.addEventListener("resize",pedir);window.visualViewport?.addEventListener("resize",pedir);
 ["miServicio:interfazListaV201","miServicio:vistaE08","miServicio:modoClaraE07","miServicio:registroGuardadoV188"].forEach(e=>window.addEventListener(e,pedir));
 try{
  new MutationObserver(pedir).observe(v,{attributes:true,attributeFilter:["class"]});
  if(typeof ResizeObserver!=="undefined"){
   const ro=new ResizeObserver(pedir);[f,f.querySelector(".grupo-tiempo"),document.querySelector(".barra-navegacion")].filter(Boolean).forEach(n=>ro.observe(n));
  }
 }catch(e){}
 pedir();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instalar);else instalar();
})();
