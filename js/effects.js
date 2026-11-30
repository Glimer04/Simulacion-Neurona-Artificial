/* Postproceso (brillo, viñeta, grano), polvo flotante y cambio de estilo de color */
(function(NC){
NC.iniciarEfectos=function(){
  const rd=NC.rd;let comp=null,bloom=null,fx=null;
  const FX={uniforms:{tDiffuse:{value:null},t:{value:0},g:{value:.04},v:{value:.5}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;uniform float t;uniform float g;uniform float v;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,u);float d=distance(u,vec2(.5));c.rgb*=1.-v*smoothstep(.35,.9,d);c.rgb+=(h(u*1000.)-.5)*g;gl_FragColor=c;}'};
  if(THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.ShaderPass){
    comp=new THREE.EffectComposer(rd);comp.addPass(new THREE.RenderPass(NC.scene,NC.cam));
    bloom=new THREE.UnrealBloomPass(new THREE.Vector2(512,512),.4,.7,.9);comp.addPass(bloom);fx=new THREE.ShaderPass(FX);comp.addPass(fx)}
  const g=new THREE.BufferGeometry(),a=new Float32Array(900),R=NC.rng(9);for(let i=0;i<900;i++)a[i]=(R()-.5)*900;
  g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const polvo=new THREE.Points(g,new THREE.PointsMaterial({size:4,map:NC.texPunto(),transparent:true,opacity:.45,depthWrite:false}));polvo.frustumCulled=false;NC.W.add(polvo);
  return{comp,bloom,fx,polvo,tamano(w,h){if(comp){comp.setPixelRatio(rd.getPixelRatio());comp.setSize(w,h)}}}};

NC.aplicarEstilo=function(m){
  const d=NC.MODOS[m],e=NC.efectos,est=NC.est,hex='#'+d.bg.toString(16).padStart(6,'0');est.estilo=m;
  NC.scene.background=est.camAR?null:new THREE.Color(d.bg);document.body.style.background=est.camAR?'transparent':hex;NC.fogColor.set(d.bg);
  NC.mats.forEach(x=>{const c=d[x.kind]||d.dn;x.uniforms.uBase.value.setRGB(...c[0]);x.uniforms.uRim.value.setRGB(...c[1])});
  NC.senales.color(d);NC.nube.color(d);NC.lineaMat.color.setRGB(...d.nube.c);NC.lineaMat.blending=d.nube.add?THREE.AdditiveBlending:THREE.NormalBlending;NC.lineaMat.needsUpdate=true;
  e.polvo.material.color.set(m=='m'?0x2b2b2b:0x4a5f9a);
  if(e.bloom){e.bloom.strength=d.bloom[0];e.bloom.threshold=d.bloom[1]}if(e.fx)e.fx.uniforms.g.value=d.grano;
  NC.$('estilo').value=m;try{localStorage.setItem('estilo',m)}catch(x){}};
})(window.NC=window.NC||{});
