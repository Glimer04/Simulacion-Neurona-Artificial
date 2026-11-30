/* Simulación de la neurona: señales que llegan por las dendritas, suma en el soma, disparo por el axón
   y transmisión a las neuronas vecinas (puntos de la nube). */
(function(NC){
const V=NC.V;
NC.crearSenales=function(hero,salientes,entrantes){
  const N=80,pos=new Float32Array(N*3).fill(1e5),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const mat=new THREE.PointsMaterial({size:16,map:NC.texPunto(),transparent:true,depthWrite:false,depthTest:false}),puntos=new THREE.Points(geo,mat);puntos.frustumCulled=false;
  const pool=Array.from({length:N},()=>({on:false})),vel=NC.CONFIG.velocidad,tmp=V(0,0,0),ondas=new Map(),S={u:0,ref:0,fl:0,ap:-1,mv:-70,tipFl:0,puntos,mat};
  const MAP={soma:'so',nucleo:'nu',basales:'dn',apical:'da',espinas:'es',axon:'ax',mielina:'my',sinapsis:'sy'};
  const curvaAP=t=>{const e=x=>x*x*(3-2*x),l=(a,b,x)=>a+(b-a)*x;return t<.18?l(-55,40,e(t/.18)):t<.45?l(40,-85,e((t-.18)/.27)):l(-85,-70,e((t-.45)/.55))};   // forma del potencial de acción

  function onda(clave,pts,rads){let o=ondas.get(clave);
    if(!o){const m=NC.matOnda(),mesh=new THREE.Mesh(NC.tuboOnda(pts,rads.map(r=>r*1.25+.2)),m);mesh.visible=false;mesh.frustumCulled=false;hero.G.add(mesh);o={mesh,m};ondas.set(clave,o)}return o}
  function lanzar(o){const p=pool.find(p=>!p.on);if(p)Object.assign(p,o,{on:true,t:0,v:o.vel/o.curva.getLength()})}

  function disparar(){
    S.u=0;S.ref=1;S.fl=1;S.ap=0;NC.estado('¡Disparo! El potencial de acción viaja por el axón.');
    lanzar({curva:hero.ax.curva,m:hero.G.matrix,vel:vel.axon,adentro:false,ov:onda('axon',hero.ax.pts,hero.ax.rads),fin:()=>{
      S.tipFl=1;NC.estado('La señal llega a la sinapsis y se transmite a '+salientes.length+' neuronas vecinas.');
      NC.nube.onda(hero.tip.clone().applyMatrix4(hero.G.matrix));
      salientes.forEach(e=>lanzar({curva:e.curva,m:null,vel:vel.enlace,adentro:false,fin:()=>NC.nube.encender(e.idx,1)}))}})}

  /* Estimular: neuronas vecinas envían señales → recorren las dendritas → el soma las suma → dispara */
  function estimular(k){
    const ent=entrantes.slice().sort(()=>Math.random()-.5).slice(0,k||NC.CONFIG.estimulos),inc=1.6/Math.max(1,ent.length);
    NC.estado('Estimulando: neuronas vecinas envían señales por las dendritas hacia el soma.');
    ent.forEach((e,i)=>setTimeout(()=>{NC.nube.encender(e.idx,1);
      lanzar({curva:e.curva,m:null,vel:vel.enlace,adentro:false,fin:()=>lanzar({curva:e.hoja.curva,m:hero.G.matrix,vel:vel.dendrita,adentro:true,
        ov:onda('h'+hero.hojas.indexOf(e.hoja),e.hoja.pts,e.hoja.rads),fin:()=>{S.u+=inc;S.fl=Math.max(S.fl,.3);if(S.u<1&&S.ap<0)NC.estado('El soma va sumando las señales: '+Math.round(Math.min(S.u,1)*100)+'% del umbral.')}})})},i*240))}

  function actualizar(dt,t){
    pool.forEach((p,i)=>{if(!p.on){pos[i*3]=1e5;return}p.t+=dt*p.v;
      if(p.t>=1){p.on=false;pos[i*3]=1e5;if(p.ov)p.ov.mesh.visible=false;if(p.fin)p.fin();return}
      const u=p.adentro?1-p.t:p.t;p.curva.getPointAt(u,tmp);if(p.m)tmp.applyMatrix4(p.m);pos[i*3]=tmp.x;pos[i*3+1]=tmp.y;pos[i*3+2]=tmp.z;
      if(p.ov){p.ov.m.uniforms.uHead.value=u;p.ov.m.uniforms.uDir.value=p.adentro?-1:1;p.ov.mesh.visible=true}});
    geo.attributes.position.needsUpdate=true;
    S.u*=Math.exp(-dt*.5);S.ref-=dt;if(S.u>=1&&S.ref<=0)disparar();
    S.fl*=Math.exp(-dt*2.2);S.tipFl*=Math.exp(-dt*2);if(S.ap>=0){S.ap+=dt;if(S.ap>.75)S.ap=-1}
    S.mv=S.ap>=0?curvaAP(S.ap/.75):-70+15*Math.min(1,S.u);
    const pulso=.3+.15*Math.sin(t*5);                                         // brillo de la parte seleccionada
    Object.keys(MAP).forEach(id=>{let g=NC.est.parte==id?pulso:0;const k=MAP[id];
      if(k=='so')g+=NC.cl(S.u,0,1)*.5+S.fl*.9;if(k=='sy')g+=S.tipFl*.8;if(k=='ax'&&S.ap>=0)g+=.3;hero.mt[k].uniforms.uGlow.value=g})}
  S.estimular=estimular;S.actualizar=actualizar;S.color=d=>{mat.color.set(d.pc);mat.blending=d.add?THREE.AdditiveBlending:THREE.NormalBlending;mat.needsUpdate=true};
  return S};
})(window.NC=window.NC||{});
