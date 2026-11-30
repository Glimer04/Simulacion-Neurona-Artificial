/* Realidad virtual y aumentada.
   - Si el dispositivo tiene WebXR (Meta Quest, Android con Chrome): modo nativo.
   - Si no, hay un modo alternativo que funciona en cualquier celular o computadora:
     RV (Cardboard): pantalla dividida para visor de cartón, con sensores de movimiento.
     RA con cámara: la neurona flota sobre la imagen de la cámara. */
(function(NC){
NC.iniciarXR=function(){
  const rd=NC.rd,W=NC.W,est=NC.est,$=NC.$,video=$('cam'),salir=$('salir');
  let vr=false,ra=false,modo=null,flujo=null,previo='a';
  const rad=Math.PI/180,q1=new THREE.Quaternion(-Math.sqrt(.5),0,0,Math.sqrt(.5)),eu=new THREE.Euler(),qd=new THREE.Quaternion(),qz=new THREE.Quaternion(),Z=NC.V(0,0,1);

  (async()=>{if(navigator.xr){try{vr=await navigator.xr.isSessionSupported('immersive-vr')}catch(e){}try{ra=await navigator.xr.isSessionSupported('immersive-ar')}catch(e){}}
    $('btnRV').textContent=vr?'RV':'RV (Cardboard)';$('btnRA').textContent=ra?'RA':'RA con cámara';
    $('btnRV').title=vr?'Realidad virtual con tu visor':'Pantalla dividida para visor Cardboard';$('btnRA').title=ra?'Realidad aumentada en tu espacio':'Superpone la neurona sobre la cámara'})();

  async function nativa(m){try{const s=await navigator.xr.requestSession(m,{optionalFeatures:['local-floor']});rd.xr.setReferenceSpaceType('local-floor');modo=m;await rd.xr.setSession(s)}catch(e){NC.aviso('No se pudo iniciar: '+e.message)}}
  rd.xr.addEventListener('sessionstart',()=>{previo=est.estilo;W.scale.setScalar(.0022);W.position.set(0,1.2,-1.6);W.quaternion.identity();est.rot=false;
    if(modo=='immersive-ar'){NC.aplicarEstilo('n');NC.scene.background=null;rd.setClearAlpha(0)}});
  rd.xr.addEventListener('sessionend',()=>{W.scale.setScalar(1);W.position.set(0,0,0);rd.setClearAlpha(1);est.rot=true;NC.aplicarEstilo(previo)});

  async function permiso(){const D=window.DeviceOrientationEvent;if(D&&D.requestPermission){try{await D.requestPermission()}catch(e){}}}
  addEventListener('deviceorientation',e=>{if(!(est.estereo||est.camAR)||e.alpha==null)return;
    eu.set(e.beta*rad,e.alpha*rad,-e.gamma*rad,'YXZ');qd.setFromEuler(eu).multiply(q1).multiply(qz.setFromAxisAngle(Z,-((screen.orientation&&screen.orientation.angle)||0)*rad));W.quaternion.copy(qd).invert()});

  async function entrarEstereo(){await permiso();est.estereo=true;est.rot=false;document.body.classList.add('inmersivo');salir.hidden=false;
    try{await document.documentElement.requestFullscreen()}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}}
  async function entrarCamara(){
    try{flujo=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})}
    catch(e){NC.aviso('No se pudo abrir la cámara ('+e.message+'). Revisa el permiso y abre la página con https.');return}
    await permiso();video.srcObject=flujo;video.style.display='block';previo=est.estilo;est.camAR=true;est.rot=false;NC.aplicarEstilo('n');salir.hidden=false}
  function salirTodo(){const eraCam=est.camAR;est.estereo=false;est.camAR=false;est.rot=true;document.body.classList.remove('inmersivo');salir.hidden=true;
    if(flujo){flujo.getTracks().forEach(t=>t.stop());flujo=null}video.style.display='none';
    try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}try{screen.orientation.unlock()}catch(e){}
    if(eraCam)NC.aplicarEstilo(previo);NC.aviso('')}

  $('btnRV').onclick=()=>{if(vr)nativa('immersive-vr');else if(est.estereo)salirTodo();else entrarEstereo()};
  $('btnRA').onclick=()=>{if(ra)nativa('immersive-ar');else if(est.camAR)salirTodo();else entrarCamara()};
  salir.onclick=salirTodo};
})(window.NC=window.NC||{});
