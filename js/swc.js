/* Lee un archivo SWC (NeuroMorpho.Org) y construye UNA neurona detallada.
   Columnas: id tipo x y z radio padre.  Tipos: 1 soma · 2 axón · 3 dendrita basal · 4 dendrita apical */
(function(NC){
const V=NC.V;
NC.leerSWC=function(t){const P=new Map();
  t.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l||l[0]=='#')return;const a=l.split(/\s+/).map(Number);
    if(a.length>=7&&a.every(v=>!isNaN(v)))P.set(a[0],{id:a[0],t:a[1],x:a[2],y:a[3],z:a[4],r:a[5],p:a[6]})});return P};

NC.construirNeurona=function(texto){
  const P=NC.leerSWC(texto),all=[...P.values()],c0=all.find(p=>p.p==-1&&p.t==1)||all[0],dn=all.filter(p=>p.t>=2&&p.t<=4&&P.has(p.p)),hasAx=dn.some(p=>p.t==2);
  if(dn.length<20)throw new Error('el archivo no tiene puntos de dendritas (¿es un .swc de morfología?)');
  const R=NC.rng(11),ap=[];
  if(!hasAx){let d=V(.5,-1,.2).normalize(),q=V(c0.x,c0.y-10,c0.z);ap.push(q.clone());for(let i=0;i<8;i++){d.add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(.5)).normalize();q=q.clone().addScaledVector(d,28);ap.push(q)}}
  const mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9),ext=v=>{mn.min(v);mx.max(v)};dn.forEach(p=>ext(V(p.x,p.y,p.z)));ap.forEach(ext);ext(V(c0.x,c0.y,c0.z));
  const cen=mn.clone().add(mx).multiplyScalar(.5),SC=135/Math.max(mx.y-mn.y,(mx.x-mn.x)*.8,(mx.z-mn.z)*.8,1),
        wp=p=>V((p.x-cen.x)*SC,(p.y-cen.y)*SC,(p.z-cen.z)*SC),rad=r=>Math.min(Math.max(r,.25),1.8)*SC*3.6;
  const G=new THREE.Group(),mt={dn:NC.mk(1,'dn'),da:NC.mk(1,'da'),ax:NC.mk(1,'ax'),my:NC.mk(1,'my'),es:NC.mk(1,'es'),so:NC.mk(.62,'so'),nu:NC.mk(1,'nu'),sy:NC.mk(1,'sy')};
  const matTipo={2:mt.ax,3:mt.dn,4:mt.da},BUF={2:{A:[],I:[]},3:{A:[],I:[]},4:{A:[],I:[]}},NODOS={2:[],3:[],4:[]},D=new THREE.Object3D(),Y=V(0,1,0),sp=[];
  /* ramas: prismas de 8 lados que se afinan con el radio real del archivo */
  const LADOS=8;
  function cono(a,b,ra,rb,B){const{A,I}=B,d=b.clone().sub(a),l=d.length();if(l<1e-4)return;d.divideScalar(l);
    const u=(Math.abs(d.y)<.9?V(0,1,0):V(1,0,0)).cross(d).normalize(),v=d.clone().cross(u),o=A.length/3;
    for(let k=0;k<2;k++){const c=k?b:a,r=k?rb:ra;for(let j=0;j<LADOS;j++){const th=j/LADOS*6.2832,cs=Math.cos(th),sn=Math.sin(th);A.push(c.x+(u.x*cs+v.x*sn)*r,c.y+(u.y*cs+v.y*sn)*r,c.z+(u.z*cs+v.z*sn)*r)}}
    for(let j=0;j<LADOS;j++){const j2=(j+1)%LADOS;I.push(o+j,o+LADOS+j,o+j2,o+LADOS+j,o+LADOS+j2,o+j2)}}
  const hijos=new Map();dn.forEach(q=>hijos.set(q.p,(hijos.get(q.p)||0)+1));
  const topeEsp=NC.CONFIG.espinas,pEsp=Math.min(.7,topeEsp*1.6/Math.max(1,dn.length));
  dn.forEach(q=>{const par=P.get(q.p),a=wp(par),b=wp(q);cono(a,b,rad(par.t==1?q.r:par.r),rad(q.r),BUF[q.t]);NODOS[q.t].push(q);
    if(q.t!=2&&q.r<.8&&R()<pEsp&&sp.length<topeEsp){const d=b.clone().sub(a).normalize();sp.push({c:a.clone().lerp(b,R()),d:V(R()-.5,R()-.5,R()-.5).cross(d).normalize(),r:rad(q.r)})}});
  [2,3,4].forEach(t=>{const B=BUF[t];if(!B.A.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.A,3));g.setIndex(B.I);g.computeVertexNormals();G.add(new THREE.Mesh(g,matTipo[t]));
    const js=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),matTipo[t],NODOS[t].length);                       // esferas en cada punto: uniones suaves
    NODOS[t].forEach((q,i)=>{D.position.copy(wp(q));D.scale.setScalar(rad(q.r));D.quaternion.identity();D.updateMatrix();js.setMatrixAt(i,D.matrix)});js.frustumCulled=false;G.add(js)});
  /* espinas dendríticas ilustrativas: cuello de largo variable + cabeza */
  if(sp.length){const nk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.26,1.4,5),mt.es,sp.length),hd=new THREE.InstancedMesh(new THREE.SphereGeometry(.52,7,5),mt.es,sp.length);
    sp.forEach((s,i)=>{const b=s.c.clone().addScaledVector(s.d,s.r*.9),L=.4+R()*1.2,hs=.3+R()*.45;
      D.quaternion.setFromUnitVectors(Y,s.d);D.position.copy(b).addScaledVector(s.d,.35*L);D.scale.set(.5,.5*L,.5);D.updateMatrix();nk.setMatrixAt(i,D.matrix);
      D.quaternion.identity();D.position.copy(b).addScaledVector(s.d,.7*L+.2*hs);D.scale.setScalar(hs);D.updateMatrix();hd.setMatrixAt(i,D.matrix)});
    nk.frustumCulled=hd.frustumCulled=false;G.add(nk,hd)}
  /* soma translúcido (forma piramidal) con núcleo y nucléolo */
  const sg=new THREE.SphereGeometry(1,40,30),pa=sg.attributes.position;
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),t=(y+1)/2,k=1.1-.45*Math.pow(t,1.5),b=1+.18*Math.sin(x*6.3+1)*Math.sin(y*7.7)*Math.sin(z*9.1+2);pa.setXYZ(i,x*k*b,y*1.25*b,z*k*b)}
  sg.computeVertexNormals();const so=wp(c0),sr=7.2,soma=new THREE.Mesh(sg,mt.so);soma.position.copy(so);soma.scale.setScalar(sr);
  const nu=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),mt.nu);nu.position.copy(so);nu.scale.setScalar(sr*.5);G.add(nu);
  const nl=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mt.sy);nl.position.copy(so).add(V(sr*.1,sr*.05,sr*.12));nl.scale.setScalar(sr*.13);G.add(nl);G.add(soma);
  /* caminos de las señales: de cada punta de dendrita hacia el soma */
  const cadena=q=>{const ch=[],rr=[];let c=q,n=0;while(c&&n++<4000){ch.push(wp(c));rr.push(rad(c.t==1?q.r:c.r));if(c.t==1)break;c=P.get(c.p)}ch.reverse();rr.reverse();
    const pts=[],rads=[];ch.forEach((p,i)=>{if(!i||p.distanceTo(pts[pts.length-1])>.05){pts.push(p);rads.push(rr[i])}});return{pts,rads}};
  const hojas=[];dn.filter(q=>(q.t==3||q.t==4)&&!hijos.has(q.id)).slice(0,120).forEach(q=>{const c=cadena(q);if(c.pts.length>1){const curva=new THREE.CatmullRomCurve3(c.pts);hojas.push({pts:c.pts,rads:c.rads,curva,tipo:q.t==4?'apical':'basal',len:curva.getLength()})}});
  /* axón: el del archivo (tipo 2) o, si no hay, uno ilustrativo */
  let ax=null;
  if(hasAx){let mejor=null;dn.filter(q=>q.t==2&&!hijos.has(q.id)).forEach(q=>{const c=cadena(q);if(!mejor||c.pts.length>mejor.pts.length)mejor=c});if(mejor&&mejor.pts.length>1)ax={pts:mejor.pts,rads:mejor.rads,curva:new THREE.CatmullRomCurve3(mejor.pts)}}
  else{const pts=ap.map(wp),rads=pts.map((_,i)=>rad(1.1-i*.06)),curva=new THREE.CatmullRomCurve3(pts);G.add(new THREE.Mesh(NC.tubo(curva,rad(1.1),rad(.55),70,8),mt.ax));ax={pts,rads,curva}}
  if(!ax)throw new Error('no se encontró un axón');
  /* mielina ilustrativa y terminal sináptico */
  const rM=Math.max(1,(ax.rads.reduce((a,b)=>a+b,0)/ax.rads.length)*2.3),vainas=[];
  for(let i=0;i<5;i++){const u0=.28+i*.14,pp=[];for(let k=0;k<=8;k++)pp.push(ax.curva.getPointAt(u0+.1*k/8));G.add(new THREE.Mesh(NC.tubo(new THREE.CatmullRomCurve3(pp),rM,rM,12,10),mt.my));vainas.push(pp[4])}
  const tip=ax.curva.getPointAt(1),bulbo=new THREE.Mesh(new THREE.SphereGeometry(1.9,14,10),mt.sy);bulbo.position.copy(tip);G.add(bulbo);
  /* puntos de anclaje de las etiquetas */
  const ap_=hojas.filter(h=>h.tipo=='apical').sort((a,b)=>b.len-a.len)[0],ba_=hojas.filter(h=>h.tipo=='basal').sort((a,b)=>b.len-a.len)[0];
  const pb=ba_?ba_.curva.getPointAt(.8):so.clone(),esp=sp.reduce((m,s)=>s.c.distanceTo(pb)<m.d?{d:s.c.distanceTo(pb),s}:m,{d:1e9,s:sp[0]||{c:pb,d:V(0,1,0),r:0}}).s;
  const anclas={soma:so.clone().add(V(-sr*.9,-sr*.2,0)),nucleo:so.clone().add(V(sr*.45,sr*.35,0)),apical:ap_?ap_.curva.getPointAt(.55):so.clone(),basales:ba_?ba_.curva.getPointAt(.55):so.clone(),
    espinas:esp.c.clone().addScaledVector(esp.d,esp.r*.9+1),axon:ax.curva.getPointAt(.12),mielina:vainas[1],sinapsis:tip.clone()};
  return{G,mt,soma,hojas,ax,tip,anclas,altoApical:(mx.y-cen.y)*SC,sr,somaPos:so,info:{puntos:dn.length,terminales:hojas.length,axonReal:hasAx}}};
})(window.NC=window.NC||{});
