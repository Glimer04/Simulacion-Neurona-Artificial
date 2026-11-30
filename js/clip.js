/* Clip automático: la cámara recorre el cerebro hasta la neurona y sigue la señal, con subtítulos.
   Cada paso tiene: txt (subtítulo), dur (segundos mínimos), vista, parte (se ilumina), T (hacia dónde mira), D (distancia),
   entrar() (acción al empezar), hasta() (condición para pasar al siguiente) y max (tiempo máximo de espera). */
(function(NC){
const V=NC.V,$=NC.$;
NC.iniciarClip=function(){
  const est=NC.est,sub=$('subtitulo');let activo=false,i=-1,tp=0,tt=0,guardado=null,alFinal=null,cues=[],actual={txt:'',estilo:''};
  const anc=id=>()=>NC.hero.anclas[id].clone().applyMatrix4(NC.hero.G.matrix),cero=()=>V(0,0,0),centro=()=>NC.hero.G.position.clone();
  const S=()=>NC.senales;
  const pasos=[
    {txt:'Neurona real dentro del cerebro',estilo:'titulo',dur:3.5,vista:'cerebro',T:cero,D:640},
    {txt:'El cerebro humano contiene unos 86 mil millones de neuronas.',dur:6,T:cero,D:610},
    {txt:'Cada punto brillante representa una neurona.',dur:4,T:cero,D:520},
    {txt:'Acerquémonos a una neurona real, reconstruida en 3D con datos científicos.',dur:6,vista:'neurona',T:centro,D:290},
    {txt:'Las dendritas reciben señales de otras neuronas.',dur:5,parte:'apical',T:anc('apical'),D:150},
    {txt:'En las espinas dendríticas se forman las sinapsis de entrada.',dur:4.5,parte:'espinas',T:anc('espinas'),D:95},
    {txt:'Cuando llegan varias señales, el soma las suma.',dur:3,max:10,parte:'soma',T:anc('soma'),D:150,entrar:()=>S().estimular(),hasta:()=>S().ap>=0},
    {txt:'Si se supera el umbral, la neurona dispara un potencial de acción.',dur:3,max:9,parte:'axon',T:anc('axon'),D:115,hasta:()=>S().tipFl>.5},
    {txt:'El impulso llega a la sinapsis y activa a las neuronas vecinas.',dur:4,parte:'sinapsis',T:anc('sinapsis'),D:135},
    {txt:'Así se propaga la señal por la red de neuronas.',dur:6,vista:'cerebro',T:cero,D:560},
    {txt:'De esta idea nacieron las redes neuronales artificiales.',dur:5,T:cero,D:600},
    {txt:'Neurona: NeuroMorpho.Org (0001) · Cerebro: modelo 3D · Visualización ilustrativa',estilo:'credito',dur:4,T:cero,D:620}
  ];
  function entrar(k){const p=pasos[k];if(i>=0)cues[cues.length-1].fin=tt;i=k;tp=0;if(p.vista)est.vista=p.vista;est.parte=p.parte||null;if(p.entrar)p.entrar();
    est.cine={T:p.T(),D:p.D};actual={txt:p.txt,estilo:p.estilo||''};sub.textContent=p.txt;sub.className=p.estilo||'';sub.hidden=false;NC.anunciar(p.txt);cues.push({ini:tt,fin:tt+p.dur,txt:p.txt})}
  function iniciar(fin){if(activo)return;guardado={vista:est.vista,zf:est.zf,rot:est.rot,q:NC.W.quaternion.clone(),auto:est.auto};alFinal=fin||null;activo=true;tt=0;cues=[];i=-1;est.rot=false;est.zf=1;est.auto=false;
    NC.cerrarVentana();$('lista').hidden=true;document.body.classList.add('clip');$('btnDetener').hidden=false;entrar(0)}
  function detener(){if(!activo)return;activo=false;cues[cues.length-1].fin=tt;est.cine=null;est.orbita=null;est.parte=null;est.vista=guardado.vista;est.zf=guardado.zf;est.rot=guardado.rot;est.auto=guardado.auto;NC.W.quaternion.copy(guardado.q);
    sub.hidden=true;document.body.classList.remove('clip');$('btnDetener').hidden=true;$('btnVer').textContent=est.vista=='neurona'?'Ver cerebro':'Ver neurona';const f=alFinal;alFinal=null;if(f)f()}
  function actualizar(dt){if(!activo)return;tt+=dt;tp+=dt;const p=pasos[i];
    est.orbita={yaw:tt*.2,tilt:.12*Math.sin(tt*.3)};est.cine.T=p.T();                       // la cámara sigue a la parte y orbita despacio
    if((tp>=p.dur&&(!p.hasta||p.hasta()))||tp>=(p.max||p.dur)){if(i+1<pasos.length)entrar(i+1);else detener()}}
  return{iniciar,detener,actualizar,activo:()=>activo,cues:()=>cues,actual:()=>actual,duracionMinima:pasos.reduce((a,p)=>a+p.dur,0)}};
})(window.NC=window.NC||{});
