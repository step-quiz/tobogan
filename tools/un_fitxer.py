#!/usr/bin/env python3
"""
PROJECTE: tobogan (Step Quiz, vanilla JS)
FITXER: tools/un_fitxer.py
ROL: Ajunta index.html amb els seus CSS i JS en un sol HTML, per ensenyar el web
     a l'usuari com a artifact de claude.ai abans de pujar-lo. El resultat no es
     desa al repositori.

ÚS (des de l'arrel del repositori):
    python3 tools/un_fitxer.py /tmp/prova.html
    python3 tools/un_fitxer.py /tmp/prova.html --proves   → posa data-proves al <body>
                                                            (obre el que encara està en proves)
Només biblioteca estàndard.
"""
import pathlib
import re
import sys

ARREL = pathlib.Path(__file__).resolve().parent.parent


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    html = (ARREL / 'index.html').read_text(encoding='utf-8')

    def css(m):
        return '<style>\n' + (ARREL / m.group(1)).read_text(encoding='utf-8') + '</style>'

    def js(m):
        codi = (ARREL / m.group(1)).read_text(encoding='utf-8')
        if '</script' in codi:
            sys.exit(f'{m.group(1)} conté «</script»: no es pot ajuntar')
        return '<script>\n' + codi + '</script>'

    html = re.sub(r'<link rel="stylesheet" href="([^"?]+)[^>]*>', css, html)
    html = re.sub(r'<script src="([^"?]+)[^>]*></script>', js, html)
    html = re.sub(r'\s*<link rel="icon"[^>]*>', '', html)
    if '--proves' in sys.argv:
        html = html.replace('<body', '<body data-proves="1"', 1)
    pathlib.Path(sys.argv[1]).write_text(html, encoding='utf-8')
    print(f'{sys.argv[1]}: {len(html) // 1024} kB')


if __name__ == '__main__':
    main()
