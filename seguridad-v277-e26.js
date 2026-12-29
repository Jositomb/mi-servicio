/* Evolution 15: validación, escritura verificada y reversión de restauraciones.
   Mantiene las tres claves y su formato. No añade acciones ni usa la red. */
(function(root){
"use strict";
const claves=Object.freeze({registros:"miServicio.registros",preferencias:"miServicio.preferencias",agenda:"miServicio.agendaSalidas"});
function objeto(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
function valido(k,raw){
 try{const v=JSON.parse(raw);
  if(k===claves.registros)return Array.isArray(v)&&v.every(r=>objeto(r));
  return objeto(v);
 }catch(e){return false}
}
function preparar(datos){
 if(!objeto(datos))return null;
 const pares=Object.entries(claves).map(([k,clave])=>[clave,datos[k]]);
 if(typeof datos.registros!=="string"||!valido(claves.registros,datos.registros))return null;
 // Copias antiguas pueden no incluir preferencias o agenda: conservar las actuales.
 const escritura=pares.filter(([k,v])=>v!==null&&v!==undefined);
 return escritura.every(([k,v])=>typeof v==="string"&&valido(k,v))?escritura:null;
}
function restaurar(almacen,datos){
 const pares=preparar(datos);if(!pares)return {ok:false,revertido:true,motivo:"invalida"};
 let previos;
 try{previos=pares.map(([k])=>[k,almacen.getItem(k)])}catch(e){return {ok:false,revertido:true,motivo:"lectura"}}
 try{
  // Primero los valores que reducen espacio; mitiga los fallos por cuota.
  const prev=new Map(previos);
  const orden=pares.slice().sort((a,b)=>(a[1].length-(prev.get(a[0])||"").length)-(b[1].length-(prev.get(b[0])||"").length));
  for(const [k,v] of orden)if(almacen.getItem(k)!==v)almacen.setItem(k,v);
  if(!pares.every(([k,v])=>almacen.getItem(k)===v))throw Error("verificacion");
  return {ok:true,revertido:false};
 }catch(e){
  // Quitar primero lo que creció, liberar espacio y recuperar el estado previo exacto.
  const orden=previos.slice().sort((a,b)=>{try{return ((a[1]||"").length-(almacen.getItem(a[0])||"").length)-((b[1]||"").length-(almacen.getItem(b[0])||"").length)}catch(e){return 0}});
  for(const [k,v] of orden)try{if(almacen.getItem(k)!==v){if(v===null)almacen.removeItem(k);else almacen.setItem(k,v)}}catch(e){}
  let revertido=false;try{revertido=previos.every(([k,v])=>almacen.getItem(k)===v)}catch(e){}
  return {ok:false,revertido,motivo:"escritura"};
 }
}
function guardarCambioLocal(almacen,clave,valor){
 let raw,previo,marca;
 const k="miServicio.onedriveCambioLocalPendiente";
 try{
  raw=JSON.stringify(valor);if(!Object.values(claves).includes(clave)||!valido(clave,raw))return false;
  previo=almacen.getItem(clave);marca=almacen.getItem(k);
 }catch(e){return false}
 try{
  if(marca!=="true")almacen.setItem(k,"true");
  if(almacen.getItem(k)!=="true")throw Error("marca");
  if(previo!==raw)almacen.setItem(clave,raw);
  if(almacen.getItem(clave)!==raw)throw Error("verificacion");
  return true;
 }catch(e){
  // If verification or quota fails, keep the previous data and restore the old pending flag only after verification.
  try{
   if(almacen.getItem(clave)!==previo){if(previo===null)almacen.removeItem(clave);else almacen.setItem(clave,previo)}
   if(almacen.getItem(clave)===previo){if(marca===null)almacen.removeItem(k);else if(almacen.getItem(k)!==marca)almacen.setItem(k,marca)}
  }catch(e){}
  return false;
 }
}
function restaurarLocal(almacen,datos){
 if(!preparar(datos))return {ok:false,revertido:true,motivo:"invalida"};
 const k="miServicio.onedriveCambioLocalPendiente";
 let previo;
 try{previo=almacen.getItem(k);almacen.setItem(k,"true");if(almacen.getItem(k)!=="true")throw Error("marca")}
 catch(e){return {ok:false,revertido:true,motivo:"marca"}}
 const r=restaurar(almacen,datos);
 if(!r.ok&&r.revertido)try{if(previo===null)almacen.removeItem(k);else almacen.setItem(k,previo)}catch(e){}
 return r;
}
function mensaje(r){
 if(r.motivo==="marca")return "No se pudo proteger la restauración frente a la sincronización. No se ha cambiado ningún registro.";
 if(r.motivo==="invalida")return "La copia no es válida. No se ha cambiado ningún dato.";
 return r.revertido?"No se pudo completar la restauración. Se mantienen los datos anteriores.":"No se pudo completar ni verificar la recuperación. Conserva tus copias y no sincronices hasta revisar los datos.";
}
const api={claves,valido,preparar,restaurar,restaurarLocal,guardarCambioLocal,mensaje};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.MiServicioE15Seguridad=api;
})(typeof window!=="undefined"?window:globalThis);
