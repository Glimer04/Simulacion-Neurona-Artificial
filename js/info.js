/* Etiquetas numeradas sobre cada parte y ventana flotante con su información.
   Accesible: todo funciona con teclado (Tab, Enter, flechas, Esc), con toque en celular y con lector de pantalla. */
(function(NC){
NC.iniciarInfo=function(){
  const $=NC.$,est=NC.est,partes=NC.PARTES,pines=$('pines'),vent=$('ventana'),ul=$('listaUl'),v=NC.V(0,0,0);let origen=null;
  partes.forEach((p,i)=>{
    const b=document.createElement('button');b.className='pin';b.type='button';b.dataset.parte=p.id;b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-label',(i+1)+'. '+p.nombre+'. Abrir información');b.innerHTML='<span class="n">'+(i+1)+'</span><span class="et">'+p.corto+'</span>';
    b.onclick=()=>abrir(p.id,b);pines.appendChild(b);p.pin=b;
    const li=document.createElement('li'),bl=document.createElement('button');bl.type='button';bl.textContent=(i+1)+'. '+p.nombre;bl.onclick=()=>abrir(p.id,null);li.appendChild(bl);ul.appendChild(li)});

  function abrir(id,o){const i=partes.findIndex(p=>p.id==id),p=partes[i];est.parte=id;origen=o;
    $('vTitulo').textContent=p.nombre;$('vTag').textContent=p.tag;$('vTag').className='tag '+(p.real?'real':'ilu');
    $('vQue').textContent=p.que;$('vFuncion').textContent=p.funcion;$('vDato').textContent=p.dato;$('vPos').textContent='Parte '+(i+1)+' de '+partes.length;
    vent.hidden=false;vent.classList.toggle('flota',!!o&&innerWidth>760);
    if(o&&innerWidth>760){const r=o.getBoundingClientRect(),w=Math.min(360,innerWidth-24);vent.style.left=NC.cl(r.right+12,12,innerWidth-w-12)+'px';vent.style.top=NC.cl(r.top-20,12,Math.max(12,innerHeight-vent.offsetHeight-90))+'px'}
    else{vent.style.left='';vent.style.top=''}
    vent.focus();NC.anunciar(p.nombre+'. '+p.que+' '+p.funcion)}
  function cerrar(){if(vent.hidden)return;vent.hidden=true;est.parte=null;const o=origen;origen=null;if(o&&!o.hidden)o.focus();else $('c').focus()}
  function mover(d){const i=partes.findIndex(p=>p.id==est.parte);if(i<0)return;const p=partes[(i+d+partes.length)%partes.length];
    if(est.vista=='cerebro'&&p.id!='cerebro'&&p.id!='soma')$('btnVer').click();abrir(p.id,origen&&!p.pin.hidden?p.pin:null)}
  NC.cerrarVentana=cerrar;NC.abrirParte=abrir;
  $('vCerrar').onclick=cerrar;$('vAnt').onclick=()=>mover(-1);$('vSig').onclick=()=>mover(1);
  vent.addEventListener('keydown',e=>{if(e.key=='ArrowRight'){e.preventDefault();mover(1)}else if(e.key=='ArrowLeft'){e.preventDefault();mover(-1)}});

  /* dónde está cada parte en 3D, convertido a pantalla */
  const visibleEn=id=>est.vista=='cerebro'?(id=='cerebro'||id=='soma'):id!='cerebro';
  function anclaMundo(id,out){if(id=='cerebro'){out.set(0,185,0);NC.PV.localToWorld(out)}else{out.copy(NC.hero.anclas[id]);NC.hero.G.localToWorld(out)}return out}
  return function actualizar(){const oculto=est.estereo||document.body.classList.contains('inmersivo');
    partes.forEach(p=>{let ok=!oculto&&visibleEn(p.id),x=0,y=0;
      if(ok){anclaMundo(p.id,v).project(NC.cam);ok=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;x=(v.x*.5+.5)*innerWidth;y=(-v.y*.5+.5)*innerHeight}
      if(p.pin.hidden==ok)p.pin.hidden=!ok;if(ok)p.pin.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)'})}};
})(window.NC=window.NC||{});
