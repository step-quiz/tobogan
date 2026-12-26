#!/usr/bin/env python3
"""
PROJECTE: tobogan (Step Quiz, vanilla JS)
FITXER: tests/navegador/prova.py
ROL: Fa tots els reptes en un navegador de debò, amb la CSP de _headers: primer amb
     una funció dolenta i després amb la bona, i un amb l'animació engegada.
     No és a tests/run-all.js: necessita Playwright i Chrome.

ÚS (des de l'arrel del repositori):
    python3 tests/navegador/prova.py [carpeta per a les captures]
"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ARREL = pathlib.Path(__file__).resolve().parent.parent.parent
CSP = next(l.split(':', 1)[1].strip() for l in (ARREL / '_headers').read_text().split('\n') if 'Content-Security-Policy' in l)
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Servidor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Security-Policy', CSP)
        super().end_headers()

    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=str(ARREL)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    errors, fets = [], 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])

        def pagina(moviment):
            ctx = b.new_context(viewport={'width': 360, 'height': 740}, has_touch=True, reduced_motion=moviment)
            ctx.add_init_script("window['clau' + 'de'] = Object.freeze({ visor: true })")
            g = ctx.new_page()
            g.set_default_timeout(8000)
            g.on('pageerror', lambda e: errors.append(f'excepció: {e}'))
            g.on('console', lambda m: errors.append(f'consola: {m.text}') if m.type == 'error' and 'favicon' not in m.text else None)
            return g

        g = pagina('reduce')

        def foto(nom):
            ample = g.evaluate('document.documentElement.scrollWidth')
            if ample > 360:
                errors.append(f'{nom}: cal desplaçar-se de costat ({ample} px)')
            if FOTOS:
                FOTOS.mkdir(parents=True, exist_ok=True)
                g.screenshot(path=str(FOTOS / f'{nom}.png'), full_page=True)

        def clica(text):
            g.get_by_role('button', name=text, exact=True).last.click()

        def espera(text, nom):
            if text not in g.inner_text('#cos'):
                errors.append(f'{nom}: no surt «{text}»; es veu: {g.inner_text("#cos")[:300]!r}')

        def escriu(L):
            for i, s in enumerate(L):
                f = g.locator('.funcio').nth(i)
                f.locator('.formula').fill(s['y'])
                if s.get('de') is not None:
                    f.locator('.curt').nth(0).fill(str(s['de']))
                    f.locator('.curt').nth(1).fill(str(s['a']))

        g.goto(url)
        foto('portada')
        reptes = g.evaluate('Nivells.LLISTA')
        for n in reptes:
            g.goto(url + '#' + n['id'])
            g.reload()
            clica('Ja la tinc')
            espera('Et falta escriure la funció', n['id'])
            mal = [dict(s, y='0,1x+5') for s in n['solucio']]
            escriu(mal)
            foto(n['id'] + '-1')
            clica('Ja la tinc')
            espera('Abans de deixar anar la bola', n['id'])
            if g.locator('.corba').count():
                errors.append(n['id'] + ': la gràfica es veu abans d’hora')
            g.locator('.punt').nth(0).click()
            foto(n['id'] + '-2')
            clica('Deixa anar la bola')
            espera('punt', n['id'] + ' malament')
            foto(n['id'] + '-3')
            clica('Canvia la funció')
            if not g.locator('.fantasma').count():
                errors.append(n['id'] + ': no queda la gràfica d’abans')
            escriu(n['solucio'])
            clica('Ja la tinc')
            for i in range(len(n['punts'])):
                g.locator('.punt').nth(i).click()
            clica('Deixa anar la bola')
            espera('Fet! La bola ha passat per tots els punts. I ho havies calculat bé.', n['id'])
            foto(n['id'] + '-4')
            fets += 1
        clica('Torna als reptes')
        g.reload()
        if g.locator('.targa em').count() != len(reptes):
            errors.append('no s’ha desat')
        # amb l'animació, el teclat propi i el teclat de debò
        g = pagina('no-preference')
        g.goto(url + '#baixa')
        for t in ('−', 'x'):
            g.locator('.tecles button', has_text=t).first.click()
        clica('Ja la tinc')
        g.locator('.punt').nth(1).focus()
        g.keyboard.press('Enter')
        if g.locator('.punt.triat').count() != 1:
            errors.append('teclat: el punt no es tria')
        clica('Deixa anar la bola')
        g.wait_for_timeout(700)
        foto('animacio')
        g.get_by_role('button', name='Repte següent').wait_for()
        espera('Havies dit que no passaria pels punts A i C', 'animació')
        b.close()
    srv.shutdown()
    print(f'{fets} reptes;', 'cap error' if not errors else f'{len(errors)} errors')
    for e in errors[:20]:
        print('  ✗', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
