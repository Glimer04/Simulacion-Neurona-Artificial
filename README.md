# Neurona real dentro del cerebro (simulador 3D)

Una neurona real (archivo 0001 de NeuroMorpho.Org) dentro de una nube de puntos con la forma de un cerebro humano.
Se puede estimular, ver cómo la señal recorre las dendritas, el soma y el axón, y cómo se transmite a otras neuronas.
Cada parte tiene una ventana con su nombre, descripción y función. Incluye modo RV y RA.

## Cómo abrirla
Haz doble clic en `index.html`. Necesita internet solo para cargar three.js y las tipografías.
Para RV y RA en celular o visor, sube la carpeta a un sitio con **https** (por ejemplo GitHub Pages)
o usa `dist/neurona-cerebro-unico.html` (la misma página en un solo archivo).

## Estructura
```
neurona-cerebro/
├── index.html              Estructura de la página
├── css/styles.css          Diseño de la interfaz
├── js/
│   ├── data/neuronas.js    Neurona 0001 (texto SWC)
│   ├── data/cerebro.js     Cerebro procesado: nube de puntos + malla (sale de tu .glb)
│   ├── config.js           Colores de cada estilo y parámetros
│   ├── utils.js            Funciones de ayuda y mensajes
│   ├── materials.js        Material "contraste de fase", neblina, tubos y onda eléctrica
│   ├── swc.js              Lee el SWC y construye la neurona en 3D
│   ├── partes.js           Textos de las ventanas de información
│   ├── cloud.js            Nube de puntos del cerebro (InstancedMesh) y ondas
│   ├── signals.js          Estimular, suma en el soma, disparo y transmisión
│   ├── monitor.js          Gráfica del voltaje
│   ├── effects.js          Brillo, viñeta, grano, polvo y cambio de estilo
│   ├── clip.js             Clip automático: guion, cámara y subtítulos
│   ├── grabador.js         Graba el clip como video (.webm) y crea los subtítulos (.srt)
│   ├── info.js             Etiquetas numeradas y ventana flotante (accesible)
│   ├── controls.js         Giro 360°, zoom, teclado y botones
│   ├── xr.js               Realidad virtual y aumentada
│   └── main.js             Arranque y ciclo de dibujo
├── data/swc/               Los 4 archivos .swc originales
├── data/cerebro/           El modelo .glb original
├── herramientas/construir.py   Crea dist/neurona-cerebro-unico.html
└── dist/                   Versión de un solo archivo
```
Los scripts se cargan en el orden de `index.html`; todos usan el espacio de nombres `NC` y no necesitan servidor.

## Clip automático
- **Ver clip** reproduce un recorrido de ≈1 minuto: cerebro → neurona → dendritas → soma → axón → sinapsis → red. `Esc` lo detiene.
- **Grabar clip** hace lo mismo y lo graba en un video `.webm` (con subtítulos y el monitor de voltaje) y un archivo `.srt`. Funciona en Chrome, Edge y Brave.
- Para cambiar lo que dice o cómo se mueve la cámara, edita la lista `pasos` en `js/clip.js`.

## Accesibilidad
- Todo se puede usar sin ratón: `Tab` recorre las partes, `Enter` abre la ventana, `←`/`→` cambian de parte, `Esc` cierra.
- Sobre la escena: flechas giran, `+`/`-` acercan, `0` reinicia. Atajos: `E` estimular, `L` lista de partes, `V` cambiar de vista.
- Los mensajes de la simulación se anuncian a lectores de pantalla (región `aria-live`).
- En celular: toca los números; arrastra para girar y pellizca para acercar. Botones de al menos 40 px.
- Si el sistema pide menos movimiento, se detiene el giro automático y el parpadeo de fondo.

## Cosas que puedes cambiar
- **Textos de las ventanas:** `js/partes.js`.
- **Colores de cada estilo y de la nube:** `js/config.js`.
- **Cuántas señales lanza Estimular y su velocidad:** `CONFIG` en `js/config.js`.
- **Otra neurona:** pon su texto SWC en `js/data/neuronas.js` con la clave `0001` (o cambia la clave en `main.js`).
- **Otro cerebro:** vuelve a procesar el .glb para generar `js/data/cerebro.js` (la nube se toma de la superficie y del interior).

## Qué es real y qué es ilustrativo
- Real: la forma de las dendritas y del axón (el tramo de ≈166 µm), y la posición del soma.
- Ilustrativo: las espinas, la mielina, el tamaño y la forma del soma, el núcleo, las conexiones con otras neuronas,
  los puntos de la nube (neuronas genéricas) y la escala (la neurona está muy ampliada respecto al cerebro).
- Las señales y los voltajes son una simulación simplificada.

## Créditos
Neurona: NeuroMorpho.Org (revisa fuente y licencia de la 0001). Cerebro: modelo 3D aportado por el autor del proyecto
(revisa su licencia). Gráficos: three.js (MIT).
