/* Graba el clip como video (.webm) directamente desde la página, con subtítulos y el monitor de voltaje, y crea el archivo de subtítulos (.srt). */
(function(NC){
NC.iniciarGrabador=function(){
  const $=NC.$,gl=NC.rd.domElement,ok=typeof MediaRecorder!=='undefined';let rec=null,trozos=[],c2=null,ctx=null,grab=false;
  const hora=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=Math.floor(s%60),ms=Math.round((s%1)*1000),p=(n,l)=>String(n).padStart(l||2,'0');return p(h)+':'+p(m)+':'+p(x)+','+p(ms,3)};
  const srt=()=>NC.clip.cues().map((c,i)=>(i+1)+'\n'+hora(c.ini)+' --> '+hora(Math.max(c.fin,c.ini+.5))+'\n'+c.txt+'\n').join('\n');
  const guion=()=>'GUION DE NARRACIÓN\n\n'+NC.clip.cues().map(c=>'['+hora(c.ini).slice(3,8)+'] '+(c.voz||c.txt)).join('\n\n')+'\n';
  function lineas(txt,ancho){const w=txt.split(' '),L=[];let l='';w.forEach(p=>{const t=l?l+' '+p:p;if(ctx.measureText(t).width>ancho&&l){L.push(l);l=p}else l=t});if(l)L.push(l);return L}
  function cuadro(){if(!grab)return;const W=c2.width,H=c2.height,a=NC.clip.actual();ctx.drawImage(gl,0,0,W,H);
    if(a.txt){const tit=a.estilo=='titulo',cre=a.estilo=='credito',fs=Math.round(H*(tit?.075:cre?.026:.038));ctx.font=(tit?'500 ':'600 ')+fs+'px '+(tit?'Newsreader, Georgia, serif':'"Instrument Sans", system-ui, sans-serif');ctx.textAlign='center';ctx.textBaseline='middle';
      const L=lineas(a.txt,W*.8),lh=fs*1.3,h=L.length*lh+fs*.6,y0=tit?H*.5-h/2:H*(cre?.93:.88)-h/2,ancho=Math.max(...L.map(l=>ctx.measureText(l).width))+fs*1.2;
      ctx.fillStyle='rgba(0,0,0,'+(tit?.35:.6)+')';ctx.fillRect(W/2-ancho/2,y0,ancho,h);ctx.fillStyle='#fff';L.forEach((l,i)=>ctx.fillText(l,W/2,y0+fs*.3+lh*(i+.5)))}
    if(NC.est.vista=='neurona'){const w=W*.2,h=w*70/240,x=W*.02,y=H*.04;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-6,y-6,w+12,h+34);ctx.drawImage($('monCv'),x,y+26,w,h);
      ctx.textAlign='left';ctx.font='600 '+Math.round(H*.022)+'px "Instrument Sans", sans-serif';ctx.fillStyle='#fff';ctx.fillText('Voltaje de la neurona',x,y+10);ctx.textAlign='right';ctx.fillStyle='#ffd27a';ctx.fillText($('monMv').textContent,x+w,y+10)}}
  async function audioPestana(){      // experimental: toma el audio de esta pestaña para que la voz quede en el video
    try{const s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true,preferCurrentTab:true,selfBrowserSurface:'include',systemAudio:'include'});return{s,a:s.getAudioTracks()[0]||null}}catch(e){return{s:null,a:null}}}
  async function empezar(){
    if(!ok){NC.aviso('Este navegador no permite grabar desde la página. Usa Chrome, Edge o Brave, o la grabación de pantalla del sistema.');return false}
    const W=Math.min(1920,gl.width),H=Math.round(W*gl.height/gl.width);c2=document.createElement('canvas');c2.width=W;c2.height=H;ctx=c2.getContext('2d');
    const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!mime){NC.aviso('Este navegador no puede crear video .webm.');return false}
    let fuente=null;const flujo=c2.captureStream(30);
    if(NC.voz.activa()){NC.aviso('Para grabar la voz: elige ESTA pestaña y marca «Compartir audio de la pestaña».');const r=await audioPestana();fuente=r.s;
      if(r.a)flujo.addTrack(r.a);NC.aviso(r.a?'':'No se compartió el audio: el video quedará sin voz. Podrás agregarla en tu editor con el guion.')}
    rec=new MediaRecorder(flujo,{mimeType:mime,videoBitsPerSecond:6e6});trozos=[];rec.ondataavailable=e=>{if(e.data.size)trozos.push(e.data)};
    rec.onstop=()=>{if(fuente)fuente.getTracks().forEach(t=>t.stop());$('dlVideo').href=URL.createObjectURL(new Blob(trozos,{type:'video/webm'}));$('dlSrt').href=URL.createObjectURL(new Blob([srt()],{type:'text/plain'}));$('dlGuion').href=URL.createObjectURL(new Blob([guion()],{type:'text/plain;charset=utf-8'}));$('descarga').hidden=false;$('dlVideo').focus();NC.anunciar('Clip grabado. Ya puedes descargar el video y los subtítulos.')};
    rec.start(500);grab=true;return true}
  function parar(){grab=false;if(rec&&rec.state!='inactive')rec.stop()}
  $('descCerrar').onclick=()=>{$('descarga').hidden=true};
  return{empezar,parar,cuadro,soportado:ok,activo:()=>grab}};
})(window.NC=window.NC||{});
