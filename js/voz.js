/* Narración con voz: usa las voces en español que tenga el navegador (Web Speech API).
   Elige por defecto una voz masculina si encuentra una, con el tono un poco más agudo. */
(function(NC){
NC.iniciarVoz=function(){
  const $=NC.$,ok='speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined',sel=$('vozSel'),btn=$('btnVoz'),nota=$('vozNota'),tono=$('vozTono'),vel=$('vozVel');
  let voces=[],voz=null,activa=false,habla=false,vigilante=null;
  const MUJER=/helena|laura|sabina|paulina|m[oó]nica|luc[ií]a|elvira|ramona|dalia|marisol|elena|paloma|camila|sof[ií]a|mar[ií]a|zira|female|mujer|google espa/i;
  const HOMBRE=/pablo|ra[uú]l|jorge|[aá]lvaro|emilio|diego|juan|carlos|miguel|enrique|antonio|manuel|ricardo|andr[eé]s|tom[aá]s|gonzalo|jos[eé]|luis|male|hombre/i;
  const guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},leer=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  if(!ok){btn.disabled=true;sel.disabled=true;tono.disabled=true;vel.disabled=true;$('btnVozProbar').disabled=true;nota.textContent='Este navegador no tiene narración por voz.';return{activa:()=>false,hablando:()=>false,hablar(){},parar(){},soportado:false}}

  function cargar(){
    const orden=['es-DO','es-MX','es-US','es-419','es-ES'];
    voces=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang)).sort((a,b)=>(orden.indexOf(a.lang)<0?9:orden.indexOf(a.lang))-(orden.indexOf(b.lang)<0?9:orden.indexOf(b.lang))||a.name.localeCompare(b.name));
    sel.innerHTML='';voces.forEach(v=>{const o=document.createElement('option');o.value=v.name;o.textContent=v.name.replace(/Microsoft |Online \(Natural\) - /g,'')+' ('+v.lang+')';sel.appendChild(o)});
    if(!voces.length){nota.textContent='No se encontraron voces en español en este navegador.';voz=null;return}
    const guardada=leer('vozNombre');voz=voces.find(v=>v.name==guardada)||voces.find(v=>HOMBRE.test(v.name)&&!MUJER.test(v.name))||voces[0];sel.value=voz.name;aviso()}
  function aviso(){nota.textContent=voz&&HOMBRE.test(voz.name)&&!MUJER.test(voz.name)?'Algunas voces ignoran el tono; si no cambia, prueba otra.':'No se detectó una voz masculina: elige otra de la lista. En Edge hay voces «Natural» en español.'}

  function hablar(txt){
    if(!activa||!voz)return;speechSynthesis.cancel();habla=true;clearTimeout(vigilante);
    const u=new SpeechSynthesisUtterance(txt);u.voice=voz;u.lang=voz.lang;u.pitch=+tono.value;u.rate=+vel.value;
    u.onend=u.onerror=()=>{habla=false;clearTimeout(vigilante)};
    setTimeout(()=>speechSynthesis.speak(u),40);vigilante=setTimeout(()=>{habla=false},txt.length*140/u.rate+3000)}      // si la voz falla, el clip no se queda esperando
  function parar(){habla=false;clearTimeout(vigilante);speechSynthesis.cancel()}

  speechSynthesis.onvoiceschanged=cargar;cargar();
  tono.value=leer('vozTono')||tono.value;vel.value=leer('vozVel')||vel.value;$('vozTonoV').textContent=(+tono.value).toFixed(2);$('vozVelV').textContent=(+vel.value).toFixed(2);
  sel.onchange=()=>{voz=voces.find(v=>v.name==sel.value);guardar('vozNombre',sel.value);aviso()};
  tono.oninput=()=>{$('vozTonoV').textContent=(+tono.value).toFixed(2);guardar('vozTono',tono.value)};vel.oninput=()=>{$('vozVelV').textContent=(+vel.value).toFixed(2);guardar('vozVel',vel.value)};
  btn.onclick=()=>{activa=!activa;btn.setAttribute('aria-pressed',activa);guardar('vozOn',activa?'1':'0');if(activa)hablar('Narración activada.');else parar()};
  $('btnVozProbar').onclick=()=>{const a=activa;activa=true;hablar('Hola. Esta es la voz de la narración del recorrido.');activa=a};
  if(leer('vozOn')=='1'){activa=true;btn.setAttribute('aria-pressed',true)}
  return{activa:()=>activa&&!!voz,hablando:()=>habla,hablar,parar,soportado:true}};
})(window.NC=window.NC||{});
