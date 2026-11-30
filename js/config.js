/* Parámetros y estilos de color. Cada color es [base, borde] en RGB 0–1.
   Piezas: dn dendritas basales · da dendrita apical · es espinas · so soma · nu núcleo · ax axón · my mielina · sy sinapsis · br cerebro
   nube: c color de los puntos · l color al encenderse · add mezcla aditiva (brillo) · op opacidad */
(function(NC){
NC.CONFIG={
  espinas:1800,                                   // espinas dendríticas (menos = más rápido)
  velocidad:{dendrita:42,axon:70,enlace:90},      // unidades por segundo
  estimulos:6                                     // señales que lanza el botón Estimular
};
NC.MODOS={
  a:{bg:0x070b18,pc:0xffe066,add:true, bloom:[.8,.35],grano:.03,nube:{c:[.45,.7,1],l:[1,.85,.5],add:true,op:.85},
     dn:[[.10,.25,.75],[.5,.72,1]],da:[[.14,.32,.9],[.6,.8,1]],so:[[.72,.10,.14],[1,.55,.5]],nu:[[.08,.08,.45],[.5,.5,1]],ax:[[.78,.10,.12],[1,.5,.45]],my:[[.95,.85,.55],[1,.97,.85]],br:[[.55,.2,.28],[1,.7,.72]]},
  n:{bg:0x02040a,pc:0xffffff,add:true, bloom:[1.25,.2],grano:.03,nube:{c:[0,.9,1],l:[1,1,1],add:true,op:.9},
     dn:[[0,.30,.75],[.35,.95,1]],so:[[.25,.75,1],[1,1,1]],nu:[[.9,.5,.1],[1,.9,.5]],ax:[[.05,.45,1],[.7,1,1]],my:[[.4,.9,1],[1,1,1]],br:[[.05,.12,.32],[.3,.7,1]]},
  f:{bg:0x04060c,pc:0xffd27a,add:true, bloom:[1.1,.25],grano:.035,nube:{c:[1,.35,.75],l:[1,.9,.6],add:true,op:.85},
     dn:[[.30,.07,.22],[1,.52,.72]],so:[[.4,.1,.3],[1,.6,.8]],nu:[[.05,.1,.5],[.4,.6,1]],ax:[[.30,.07,.22],[1,.52,.72]],my:[[.5,.12,.37],[1,.8,.9]],br:[[.18,.04,.14],[.8,.35,.6]]},
  m:{bg:0x8c8c8c,pc:0xff8f00,add:false,bloom:[.35,.92],grano:.07,nube:{c:[.12,.12,.14],l:[1,.55,0],add:false,op:.7},
     dn:[[.34,.34,.37],[.98,.98,.98]],so:[[.42,.40,.38],[1,.97,.9]],nu:[[.14,.14,.2],[.7,.7,.78]],ax:[[.34,.34,.37],[.98,.98,.98]],my:[[.58,.58,.62],[1,1,1]],br:[[.55,.55,.58],[.95,.95,.97]]}
};
Object.values(NC.MODOS).forEach(m=>{m.da=m.da||m.dn;m.es=m.es||m.dn;m.sy=m.sy||m.so});
})(window.NC=window.NC||{});
