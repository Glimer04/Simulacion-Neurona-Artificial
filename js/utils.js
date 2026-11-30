/* Funciones pequeñas de ayuda */
(function(NC){
NC.V=(x,y,z)=>new THREE.Vector3(x,y,z);
NC.$=id=>document.getElementById(id);
NC.cl=(v,a,b)=>Math.min(b,Math.max(a,v));
NC.lerp=(a,b,t)=>a+(b-a)*t;
NC.rng=seed=>{let s=seed;return()=>(s=s*16807%2147483647)/2147483647};            // aleatorio repetible
NC.b64=(txt,Tipo)=>{const b=atob(txt),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Tipo(u.buffer)};
NC.aviso=txt=>{NC.$('nt').textContent=txt||''};                                      // mensajes técnicos (cámara, etc.)
NC.estado=txt=>{NC.$('estado').textContent=txt||'';NC.$('monMsg').textContent=txt||''};   // mensajes de la simulación (lector de pantalla y panel)
NC.anunciar=txt=>{NC.$('estado').textContent='';setTimeout(()=>NC.$('estado').textContent=txt,50)};
})(window.NC=window.NC||{});
