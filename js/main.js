/* Arranque: crea la escena, junta los módulos y corre el ciclo de dibujo */
(function(NC){
const V=NC.V,$=NC.$,lerp=NC.lerp;
const rd=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true});rd.setPixelRatio(Math.min(devicePixelRatio||1,2));rd.xr.enabled=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,4000);cam.position.set(0,0,215);
const W=new THREE.Group(),PV=new THREE.Group();scene.add(W);W.add(PV);          // W gira con el usuario · PV mueve el punto de interés
const reducido=matchMedia('(prefers-reduced-motion: reduce)').matches;
NC.est={vista:'neurona',zf:1,rot:!reducido,reducido,estereo:false,camAR:false,estilo:'n',auto:false,parte:null};
Object.assign(NC,{rd,scene,cam,W,PV});

/* neurona real 0001 y nube con la forma del cerebro */
const hero=NC.hero=NC.construirNeurona(NC.SWC['0001']);NC.nube=NC.crearNube();
PV.add(NC.nube.fantasma);PV.add(NC.nube.mesh);
const anc=V(...NC.CEREBRO.ancla),nor=V(...NC.CEREBRO.normal).normalize();           // la neurona vive en la corteza, con la dendrita apical hacia la superficie
hero.G.quaternion.setFromUnitVectors(V(0,1,0),nor);hero.G.position.copy(anc).addScaledVector(nor,-(hero.altoApical-5));hero.G.updateMatrix();PV.add(hero.G);

/* conexiones con neuronas vecinas (puntos de la nube): salen del axón y llegan a las dendritas */
const Rl=NC.rng(21),M=hero.G.matrix;
NC.lineaMat=new THREE.LineBasicMaterial({transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending});
function enlace(A,B){const d=B.clone().sub(A),L=d.length(),mid=A.clone().add(B).multiplyScalar(.5).add(V(Rl()-.5,Rl()-.5,Rl()-.5).cross(d).normalize().multiplyScalar(L*.15)),
  c=new THREE.CatmullRomCurve3([A,A.clone().lerp(mid,.5),mid,mid.clone().lerp(B,.5),B]);
  PV.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(24)),NC.lineaMat));return c}
const tipW=hero.tip.clone().applyMatrix4(M),paso=Math.max(1,Math.floor(hero.hojas.length/8));
const salientes=NC.nube.cercanos(tipW,7,14).map(i=>({idx:i,curva:enlace(tipW,NC.nube.pos[i])}));
const entrantes=hero.hojas.filter((h,i)=>i%paso==0).slice(0,8).map(h=>{const T=h.curva.getPointAt(1).applyMatrix4(M),i=NC.nube.cercanos(T,1,14)[0];return{idx:i,hoja:h,curva:enlace(NC.nube.pos[i],T)}});
NC.senales=NC.crearSenales(hero,salientes,entrantes);PV.add(NC.senales.puntos);

/* "faro": halo que marca dónde está la neurona cuando se ve el cerebro completo */
const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3),3));
const faro=new THREE.Points(fg,new THREE.PointsMaterial({size:60,map:NC.texPunto(),transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,opacity:0}));
faro.position.copy(hero.somaPos.clone().applyMatrix4(M));faro.frustumCulled=false;PV.add(faro);

NC.efectos=NC.iniciarEfectos();
let estilo='n';try{estilo=localStorage.getItem('estilo')||'n'}catch(e){}if(!NC.MODOS[estilo])estilo='n';NC.aplicarEstilo(estilo);
NC.iniciarControles();const actualizarPines=NC.iniciarInfo(),actualizarMonitor=NC.iniciarMonitor();NC.iniciarXR();NC.voz=NC.iniciarVoz();NC.clip=NC.iniciarClip();NC.grabador=NC.iniciarGrabador();

/* el panel lateral ocupa espacio: la escena se centra en el área libre */
NC.est.dashW=0;let offAplicado=-1;
NC.ajustarVista=function(){const d=$('dash'),cb=document.body.classList,clip=cb.contains('clip'),inm=cb.contains('inmersivo'),vis=!d.hidden&&innerWidth>760&&!clip&&!inm;
  d.style.display=(clip||inm)?'none':'';             // durante el clip y en RV el panel se oculta del todo (en celular tapaba la escena)
  NC.est.dashW=vis?d.offsetWidth:0;document.documentElement.style.setProperty('--dash',NC.est.dashW+'px')};
function aplicarOffset(){const e=NC.est,off=(e.estereo||e.camAR)?0:e.dashW;if(off===offAplicado)return;offAplicado=off;
  if(off)cam.setViewOffset(innerWidth,innerHeight,off/2,0,innerWidth,innerHeight);else cam.clearViewOffset();cam.updateProjectionMatrix()}
function ajustar(){rd.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();NC.efectos.tamano(innerWidth,innerHeight);NC.ajustarVista();offAplicado=-1}
addEventListener('resize',ajustar);ajustar();

const QS=new THREE.Quaternion(),EU=new THREE.Euler(),EJE=V(0,1,0);let tv=1,curT=hero.G.position.clone(),curD=215,tAuto=6,ultimo=performance.now(),t0=0;
function dibujar(dt){const e=NC.est;
  if(rd.xr.isPresenting){rd.render(scene,cam);return}
  if(e.estereo){const w=innerWidth/2,h=innerHeight,sep=curD*e.zf*.03;rd.setScissorTest(true);
    [-1,1].forEach((s,i)=>{rd.setViewport(i*w,0,w,h);rd.setScissor(i*w,0,w,h);cam.aspect=w/h;cam.position.x=s*sep*.5;cam.updateProjectionMatrix();rd.render(scene,cam)});
    rd.setScissorTest(false);cam.position.x=0;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();rd.setViewport(0,0,innerWidth,innerHeight);return}
  if(NC.efectos.comp&&!e.camAR)NC.efectos.comp.render(dt);else rd.render(scene,cam)}

rd.setAnimationLoop(now=>{
  const dt=Math.min(.05,(now-ultimo)/1000);ultimo=now;t0+=dt;const e=NC.est;aplicarOffset();NC.clip.actualizar(dt);const ver=e.vista=='neurona',c=e.cine;
  const T=c?c.T:(ver?hero.G.position:V(0,0,0)),D=c?c.D:(ver?215:640),k=1-Math.exp(-dt*(c?1.6:3));
  curT.lerp(T,k);curD+=(D-curD)*k;tv+=((ver?1:0)-tv)*k;PV.position.copy(curT).multiplyScalar(-1);
  NC.nube.mat.uniforms.uOp.value=(NC.nube.opBase||.9)*lerp(1,.4,tv);NC.nube.fantasma.material.uniforms.uOp.value=lerp(.14,.04,tv);
  faro.material.opacity=(1-tv)*(.55+.35*Math.sin(t0*3));
  /* en pantallas verticales (celular) el cerebro no cabe a lo ancho: se aleja la cámara cuando se ve lejos (cerebro completo) */
  const asp=innerWidth/innerHeight,fAn=(asp<.72&&!e.estereo)?Math.min(2.2,.72/asp):1,fa=1+(fAn-1)*NC.cl((curD-250)/250,0,1),dC=curD*fa;
  NC.fogRango.set(dC*.55,dC*2.4);
  if(!rd.xr.isPresenting)cam.position.z=dC*e.zf;
  if(e.orbita)W.quaternion.setFromEuler(EU.set(e.orbita.tilt,e.orbita.yaw,0,'YXZ'));else if(e.rot&&!rd.xr.isPresenting)W.quaternion.premultiply(QS.setFromAxisAngle(EJE,dt*.08));
  if(e.auto&&!e.cine){tAuto-=dt;if(tAuto<=0){NC.senales.estimular();tAuto=7}}
  NC.nube.actualizar(dt,!e.reducido);NC.senales.actualizar(dt,t0);actualizarMonitor(dt);
  if(NC.efectos.fx)NC.efectos.fx.uniforms.t.value=t0%10;
  dibujar(dt);NC.grabador.cuadro();actualizarPines()});
setTimeout(()=>NC.senales.estimular(),1500);     // una demostración al abrir
})(window.NC=window.NC||{});
