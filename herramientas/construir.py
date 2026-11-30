#!/usr/bin/env python3
"""Junta index.html + css + js en UN solo archivo HTML (dist/neurona-cerebro-unico.html).
Sirve para publicar la página como un enlace o enviarla como un único archivo.
Uso:  python3 herramientas/construir.py"""
import re, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
html = (raiz / "index.html").read_text(encoding="utf-8")

def css(m):
    return "<style>\n" + (raiz / m.group(1)).read_text(encoding="utf-8") + "\n</style>"
def js(m):
    return "<script>\n" + (raiz / m.group(1)).read_text(encoding="utf-8").replace("</script", "<\\/script") + "\n</script>"

html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', css, html)
html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
salida = raiz / "dist" / "neurona-cerebro-unico.html"
salida.write_text(html, encoding="utf-8")
print("Listo:", salida, f"({salida.stat().st_size // 1024} KB)")
