/* Monitor del voltaje de la neurona (potencial de membrana) */
(function(NC){
NC.iniciarMonitor=function(){
  const cv=NC.$('monCv'),g=cv.getContext('2d'),W=cv.width,H=cv.height,h=[];let t=0;
  return function(dt){t+=dt;if(t<.033)return;t=0;const mv=NC.senales.mv;h.push(mv);if(h.length>W/2)h.shift();
    const Y=v=>H-6-(v+90)/135*(H-12);g.clearRect(0,0,W,H);
    g.setLineDash([3,4]);g.strokeStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(0,Y(-55));g.lineTo(W,Y(-55));g.stroke();g.setLineDash([]);
    g.fillStyle='rgba(255,255,255,.8)';g.font='10px sans-serif';g.fillText('umbral −55 mV',4,Y(-55)-3);
    g.strokeStyle='#ffd27a';g.lineWidth=2;g.beginPath();h.forEach((v,i)=>{i?g.lineTo(i*2,Y(v)):g.moveTo(0,Y(v))});g.stroke();
    NC.$('monMv').textContent=Math.round(mv).toString().replace('-','−')+' mV'}};
})(window.NC=window.NC||{});
