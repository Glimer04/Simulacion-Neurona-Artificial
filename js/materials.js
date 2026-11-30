/* Material estilo "contraste de fase": centro oscuro y borde brillante, con neblina por distancia */
(function(NC){
NC.mats=[];                                   // todos los materiales, para recolorear al cambiar de estilo
NC.fogColor=new THREE.Color(0x070b18);
NC.fogRango=new THREE.Vector2(300,1100);
NC.mk=function(op,kind){
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:op<1,depthWrite:op>=1,
    uniforms:{uBase:{value:new THREE.Color()},uRim:{value:new THREE.Color()},uGlow:{value:0},uOp:{value:op},uFog:{value:NC.fogColor},uFR:{value:NC.fogRango}},
    vertexShader:`varying vec3 n;varying vec3 v;void main(){vec3 ps=position;vec3 nn=normal;
#ifdef USE_INSTANCING
ps=(instanceMatrix*vec4(position,1.)).xyz;nn=mat3(instanceMatrix)*normal;
#endif
n=normalize(normalMatrix*nn);vec4 p=modelViewMatrix*vec4(ps,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform vec3 uBase;uniform vec3 uRim;uniform float uGlow;uniform float uOp;uniform vec3 uFog;uniform vec2 uFR;varying vec3 n;varying vec3 v;
void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);vec3 c=mix(uBase,uRim,f)+uGlow*vec3(1.,.8,.35)*(.35+f);
float d=smoothstep(uFR.x,uFR.y,length(v));c=mix(c,uFog,d*.85);gl_FragColor=vec4(c,uOp);}`});
  m.kind=kind||'dn';NC.mats.push(m);return m};

/* Tubo que se afina de r0 a r1 siguiendo una curva */
NC.tubo=function(c,r0,r1,seg,rad){
  const fr=c.computeFrenetFrames(seg,false),I=[],pos=[];
  for(let i=0;i<=seg;i++){const t=i/seg,p=c.getPoint(t),r=(r0+(r1-r0)*t)*(1+.07*Math.sin(t*17+r0*9));
    for(let j=0;j<=rad;j++){const a=j/rad*Math.PI*2,n=fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a)));pos.push(p.x+n.x*r,p.y+n.y*r,p.z+n.z*r)}}
  for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(I);g.computeVertexNormals();return g};

/* Textura de punto luminoso para pulsos y partículas */
NC.texPunto=function(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.35,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)};
})(window.NC=window.NC||{});

/* ---- Onda eléctrica sobre una rama: tubo fino con brillo que viaja por la superficie ---- */
(function(NC){
NC.matOnda=function(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  uniforms:{uHead:{value:0},uDir:{value:1},uCol:{value:new THREE.Color(1,.85,.4)}},
  vertexShader:'varying float vU;void main(){vU=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uHead;uniform float uDir;uniform vec3 uCol;varying float vU;void main(){float d=(vU-uHead)*uDir;float k=d>0.?exp(-d*d*1400.):exp(d*9.);gl_FragColor=vec4(uCol*k,1.);}'})};
/* pts: puntos de la rama (soma → punta) · rads: radio en cada punto. La coordenada u del tubo es proporcional a la longitud. */
NC.tuboOnda=function(pts,rads){
  const c=new THREE.CatmullRomCurve3(pts),seg=Math.min(160,Math.max(30,pts.length*2)),rad=8,pos=[],uv=[],I=[];let n=null;
  for(let i=0;i<=seg;i++){const s=i/seg,p=c.getPointAt(s),T=c.getTangentAt(s).normalize();
    n=n?n.sub(T.clone().multiplyScalar(n.dot(T))):(Math.abs(T.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0)).cross(T);n.normalize();const b=T.clone().cross(n),fi=s*(rads.length-1),a=Math.floor(fi),e=Math.min(rads.length-1,a+1),r=rads[a]+(rads[e]-rads[a])*(fi-a);
    for(let j=0;j<=rad;j++){const th=j/rad*6.2832,q=n.clone().multiplyScalar(Math.cos(th)).add(b.clone().multiplyScalar(Math.sin(th)));pos.push(p.x+q.x*r,p.y+q.y*r,p.z+q.z*r);uv.push(s,j/rad)}}
  for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);return g};
})(window.NC=window.NC||{});
