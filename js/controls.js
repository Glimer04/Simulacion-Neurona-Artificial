/* Controles: giro 360° (ratón, toque o teclado), zoom, pellizco y botones */
(function(NC){
const V=NC.V,$=NC.$,cl=NC.cl;
NC.iniciarControles=function(){
  const c=$('c'),est=NC.est,PT=new Map(),QX=new THREE.Quaternion(),QY=new THREE.Quaternion(),EY=V(0,1,0),EX=V(1,0,0);let pd=0,ini=null;
  const giro=(dx,dy)=>NC.W.quaternion.premultiply(QY.setFromAxisAngle(EY,dx)).premultiply(QX.setFromAxisAngle(EX,dy));
  const reiniciar=()=>{NC.W.quaternion.identity();est.zf=1};
  const dist=()=>{const a=[...PT.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);PT.set(e.pointerId,[e.clientX,e.clientY]);est.rot=false;pd=PT.size==2?dist():0;ini={x:e.clientX,y:e.clientY,t:performance.now()}};
  c.onpointerup=c.onpointercancel=e=>{PT.delete(e.pointerId);pd=0;
    if(ini&&e.type=='pointerup'&&Math.hypot(e.clientX-ini.x,e.clientY-ini.y)<6&&performance.now()-ini.t<450)NC.elegir(e.clientX,e.clientY);
    ini=null;if(!PT.size&&!est.reducido)setTimeout(()=>{if(!PT.size&&!est.estereo&&!est.camAR)est.rot=true},3500)};
  c.onpointermove=e=>{const o=PT.get(e.pointerId);if(!o)return;if(PT.size==1)giro((e.clientX-o[0])*.008,(e.clientY-o[1])*.008);
    PT.set(e.pointerId,[e.clientX,e.clientY]);if(PT.size==2){const d=dist();if(pd)est.zf=cl(est.zf*pd/d,.2,2.4);pd=d}};
  c.addEventListener('wheel',e=>{e.preventDefault();est.zf=cl(est.zf*(1+e.deltaY*.0012),.2,2.4)},{passive:false});
  /* teclado sobre la escena */
  c.addEventListener('keydown',e=>{let ok=true;const p=.15;
    if(e.key=='ArrowLeft')giro(-p,0);else if(e.key=='ArrowRight')giro(p,0);else if(e.key=='ArrowUp')giro(0,-p);else if(e.key=='ArrowDown')giro(0,p);
    else if(e.key=='+'||e.key=='=')est.zf=cl(est.zf*.9,.2,2.4);else if(e.key=='-')est.zf=cl(est.zf*1.1,.2,2.4);else if(e.key=='0')reiniciar();else ok=false;
    if(ok){e.preventDefault();est.rot=false}});
  /* atajos de teclado en toda la página */
  document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target.tagName;if(t=='INPUT'||t=='SELECT'||t=='TEXTAREA')return;
    const k=e.key.toLowerCase();if(k=='escape'){NC.cerrarVentana();if(NC.clip.activo()){NC.clip.detener();NC.grabador.parar()}}else if(k=='e')NC.senales.estimular();else if(k=='l')$('btnPartes').click();else if(k=='v')$('btnVer').click()});

  $('estilo').onchange=e=>NC.aplicarEstilo(e.target.value);
  $('btnReset').onclick=reiniciar;
  $('btnEstimular').onclick=()=>NC.senales.estimular();
  $('btnAuto').onclick=e=>{est.auto=!est.auto;e.currentTarget.setAttribute('aria-pressed',est.auto)};
  $('btnVer').onclick=e=>{est.vista=est.vista=='neurona'?'cerebro':'neurona';est.zf=1;e.currentTarget.textContent=est.vista=='neurona'?'Ver cerebro':'Ver neurona';NC.anunciar(est.vista=='neurona'?'Vista de la neurona':'Vista del cerebro completo')};
  $('btnPartes').onclick=e=>{const l=$('lista'),abre=l.hidden;l.hidden=!abre;e.currentTarget.setAttribute('aria-expanded',abre);if(abre)l.querySelector('button').focus()};
  $('btnClip').onclick=()=>NC.clip.iniciar();
  $('btnGrabar').onclick=async()=>{if(await NC.grabador.empezar())NC.clip.iniciar(()=>NC.grabador.parar())};
  $('btnDetener').onclick=()=>{NC.clip.detener();NC.grabador.parar()};
  const dash=$('dash'),tg=$('dashToggle');dash.hidden=innerWidth<=760;
  const rotular=()=>{tg.setAttribute('aria-expanded',!dash.hidden);tg.textContent=dash.hidden?'☰ Controles':'✕ Panel'};rotular();
  tg.onclick=()=>{dash.hidden=!dash.hidden;rotular();NC.ajustarVista()};
  $('btnFS').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(x){}}};

/* en la vista del cerebro, tocar la neurona (zona brillante) acerca la cámara */
NC.elegir=function(x,y){
  if(NC.est.vista!='cerebro')return;const v=V(0,0,0);NC.hero.G.localToWorld(v.copy(NC.hero.somaPos)).project(NC.cam);
  if(v.z<1&&Math.hypot((v.x*.5+.5)*innerWidth-x,(-v.y*.5+.5)*innerHeight-y)<70)$('btnVer').click()};
})(window.NC=window.NC||{});
