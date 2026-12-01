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

  async function entrarEstereo(){await permiso();est.estereo=true;est.rot=false;document.body.classList.add('inmersivo');NC.ajustarVista();salir.hidden=false;
    try{await document.documentElement.requestFullscreen()}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}}

  /* RA con cámara: se puede elegir cuál cámara usar (en muchos celulares la «trasera» por defecto es un lente oscuro o auxiliar) */
  let camaras=[],camIdx=-1;const hd=$('hd'),btnCam=document.createElement('button');
  btnCam.id='btnCam';btnCam.type='button';btnCam.hidden=true;btnCam.textContent='Cambiar cámara';
  btnCam.style.cssText='position:fixed;z-index:6;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 60px)';
  document.body.appendChild(btnCam);
  const etiqueta=(d,i)=>{const n=(d.label||'').trim();return 'Cámara '+(i+1)+' de '+camaras.length+(n?' · '+n:'')};
  function detener(){if(flujo){flujo.getTracks().forEach(t=>t.stop());flujo=null}video.srcObject=null}
  async function abrir(restr){
    detener();flujo=await navigator.mediaDevices.getUserMedia({video:restr,audio:false});
    video.srcObject=flujo;video.style.display='block';try{await video.play()}catch(e){}}
  async function listar(){
    try{const ds=await navigator.mediaDevices.enumerateDevices();camaras=ds.filter(d=>d.kind=='videoinput');
      const act=flujo&&flujo.getVideoTracks()[0],id=act&&act.getSettings&&act.getSettings().deviceId;
      camIdx=Math.max(0,camaras.findIndex(d=>d.deviceId==id))}catch(e){camaras=[]}
    btnCam.hidden=camaras.length<2}
  async function cambiarCamara(){
    if(camaras.length<2)return;camIdx=(camIdx+1)%camaras.length;const d=camaras[camIdx];
    try{await abrir({deviceId:{exact:d.deviceId}});NC.aviso(etiqueta(d,camIdx));setTimeout(()=>{if(est.camAR)NC.aviso('')},3500)}
    catch(e){NC.aviso('Esa cámara no se pudo abrir ('+e.message+'). Prueba con la siguiente.')}}
  btnCam.onclick=cambiarCamara;

  async function entrarCamara(){
    try{await abrir({facingMode:{ideal:'environment'}})}
    catch(e){NC.aviso('No se pudo abrir la cámara ('+e.message+'). Revisa el permiso y abre la página con https.');return}
    await permiso();previo=est.estilo;est.camAR=true;est.rot=false;NC.aplicarEstilo('n');salir.hidden=false;
    const dash=$('dash');if(!dash.hidden)$('dashToggle').click();          // el panel tapaba la cámara: se cierra (se vuelve a abrir con «Controles»)
    hd.style.display='none';await listar();
    if(camaras.length>1){NC.aviso('Si la imagen se ve oscura, toca «Cambiar cámara».');setTimeout(()=>{if(est.camAR)NC.aviso('')},5000)}}
  function salirTodo(){const eraCam=est.camAR;est.estereo=false;est.camAR=false;est.rot=true;document.body.classList.remove('inmersivo');NC.ajustarVista();salir.hidden=true;
    detener();video.style.display='none';btnCam.hidden=true;hd.style.display='';
    try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}try{screen.orientation.unlock()}catch(e){}
    if(eraCam)NC.aplicarEstilo(previo);NC.aviso('')}

  $('btnRV').onclick=()=>{if(vr)nativa('immersive-vr');else if(est.estereo)salirTodo();else entrarEstereo()};
  $('btnRA').onclick=()=>{if(ra)nativa('immersive-ar');else if(est.camAR)salirTodo();else entrarCamara()};
  salir.onclick=salirTodo};
})(window.NC=window.NC||{});
