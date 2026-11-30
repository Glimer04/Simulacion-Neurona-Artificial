/* Nube de puntos con la forma del cerebro (tomada de tu modelo .glb).
   Idea base: una sola malla instanciada (InstancedMesh) con miles de esferas pequeñas = una llamada de dibujo.
   Cada punto puede encenderse cuando le llega una señal. */
(function(NC){
const V=NC.V;
NC.crearNube=function(){
  const C=NC.CEREBRO,xyz=NC.b64(C.nube,Float32Array),n=C.nPuntos,R=NC.rng(3);
  const geo=new THREE.SphereGeometry(1.5,6,4),lit=new Float32Array(n);geo.setAttribute('aLit',new THREE.InstancedBufferAttribute(lit,1));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{uCol:{value:new THREE.Color(0,.9,1)},uLit:{value:new THREE.Color(1,1,1)},uOp:{value:.9},uFog:{value:NC.fogColor},uFR:{value:NC.fogRango}},
    vertexShader:`attribute float aLit;varying float vL;varying float vD;void main(){vec3 ps=position*(1.+aLit*2.);
#ifdef USE_INSTANCING
ps=(instanceMatrix*vec4(ps,1.)).xyz;
#endif
vec4 p=modelViewMatrix*vec4(ps,1.);vL=aLit;vD=length(p.xyz);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform vec3 uCol;uniform vec3 uLit;uniform vec3 uFog;uniform float uOp;uniform vec2 uFR;varying float vL;varying float vD;
void main(){vec3 c=mix(uCol,uLit,clamp(vL,0.,1.));float a=uOp*(.55+.45*vL);a*=1.-smoothstep(uFR.x,uFR.y,vD)*.6;gl_FragColor=vec4(c,a);}`});
  const mesh=new THREE.InstancedMesh(geo,mat,n),dummy=new THREE.Object3D(),pos=[];
  for(let i=0;i<n;i++){const p=V(xyz[i*3],xyz[i*3+1],xyz[i*3+2]),s=.5+R()*1.0;dummy.position.copy(p);dummy.scale.setScalar(s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);pos.push(p)}   // tamaños variados
  mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=false;mesh.userData.positions=pos;
  /* superficie del cerebro: casi invisible, solo da la silueta */
  const g=new THREE.BufferGeometry(),q=NC.b64(C.pos,Int16Array),k=C.escala/32767,P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=q[i]*k;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(NC.b64(C.idx,Uint16Array),1));g.computeVertexNormals();
  const fantasma=new THREE.Mesh(g,NC.mk(.1,'br'));
  /* ondas: cuando una neurona dispara, una onda enciende los puntos a medida que la alcanza */
  const ondas=[];let tw=0,sucio=false;
  function encender(i,v){if(lit[i]<v){lit[i]=v;sucio=true}}
  function onda(o){const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=pos[i].distanceTo(o);ondas.push({d,t:0})}
  function actualizar(dt,ambiente){
    for(let w=ondas.length-1;w>=0;w--){const o=ondas[w];o.t+=dt;const f=o.t*150,a=.9-f/700;if(f>600){ondas.splice(w,1);continue}
      for(let i=0;i<n;i++){const e=Math.abs(o.d[i]-f);if(e<22){const v=(1-e/22)*Math.max(.15,a);if(lit[i]<v)lit[i]=v}}sucio=true}
    tw-=dt;if(ambiente&&tw<=0){tw=.1;for(let k=0;k<4;k++)encender(Math.floor(Math.random()*n),.4)}
    if(sucio){let vivo=false;const f=Math.exp(-dt*1.8);for(let i=0;i<n;i++)if(lit[i]>.01){lit[i]*=f;vivo=true}else lit[i]=0;geo.attributes.aLit.needsUpdate=true;sucio=vivo||ondas.length>0}}
  function cercanos(p,k,minD){return pos.map((q,i)=>({i,d:q.distanceTo(p)})).filter(o=>o.d>minD).sort((a,b)=>a.d-b.d).slice(0,k).map(o=>o.i)}
  return{mesh,fantasma,pos,n,encender,onda,actualizar,cercanos,mat,
    color(d){const c=d.nube;mat.uniforms.uCol.value.setRGB(...c.c);mat.uniforms.uLit.value.setRGB(...c.l);mat.blending=c.add?THREE.AdditiveBlending:THREE.NormalBlending;mat.needsUpdate=true;this.opBase=c.op}}};
})(window.NC=window.NC||{});
