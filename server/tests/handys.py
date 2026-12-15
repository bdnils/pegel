"""Spielt mit mehreren echten Browsern („Handys“) alle Online-Spiele gegen einen LOKALEN Server durch.
Aufruf:  python handys.py <server-exe> <ordner-für-bilder>     (braucht: pip install playwright opencv-python-headless, Chrome)"""
import http.server, functools, os, re, subprocess, sys, threading, time
import cv2
from playwright.sync_api import sync_playwright

exe, out = sys.argv[1], sys.argv[2]
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app')
BIND, SITE = '127.0.0.1:18093', 'http://localhost:18094'


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', 18094), functools.partial(H, directory=APP)).serve_forever, daemon=True).start()
start = lambda: subprocess.Popen([exe], env={**os.environ, 'BIND': BIND, 'EXTRA_ORIGINS': SITE})
srv = start(); time.sleep(1)
errs = []

import atexit; atexit.register(lambda: srv.kill())

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')

    def phone(url='/index.html'):
        c = b.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=1)
        c.add_init_script(f"if(!localStorage['pegel.ws']){{localStorage['pegel.ws']=JSON.stringify('ws://{BIND}/ws');localStorage['pegel.seen18']='true'}}")
        pg = c.new_page(); pg.set_default_timeout(6000)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: errs.append('DIALOG ' + d.message))
        pg.goto(SITE + url); return pg

    txt = lambda g: g.inner_text('.gbody')
    shot = lambda g, n: (g.wait_for_timeout(450), g.screenshot(path=os.path.join(out, n + '.png')))

    # Schätzfragen: jede Lösung muss sich in Zahl + Einheit zerlegen lassen
    h = phone()
    bad = h.evaluate("SCHAETZ.map(x=>[x[1],loesung(x[1])]).filter(([t,l])=>!l||!(l.lo<=l.hi)||/\\d/.test(l.unit.replace('km²','')))")
    print('Lösungen nicht lesbar:', bad)
    print('Stichprobe:', h.evaluate("['rund 84 Millionen','2.962 Meter','42,195 Kilometer','etwa 10 bis 12 Kilometer','3 (1972, 1980, 1996)','7, genau wie der Mensch','rund 1 zu 14 Millionen','1.000.000','8 (1:7)','meist 40 bis 300 Millionen','rund 0,1 bis 0,2 Promille','1989'].map(x=>{const l=loesung(x);return l.lo+'–'+l.hi+' '+l.unit})"))
    print('Zahleneingabe:', h.evaluate("['1.250','3,5','3.5','1.234,5','12a','','-4'].map(zahl).map(String)"))
    shot(h, '01_start')

    h.click('[data-on=new]'); h.fill('#on', '<b>Nils</b>'); h.click('[data-go]')
    h.wait_for_selector('.bigcode'); code = h.inner_text('.bigcode')
    h.locator('.qr').screenshot(path=os.path.join(out, 'qr.png'))
    link = cv2.QRCodeDetector().detectAndDecode(cv2.resize(cv2.imread(os.path.join(out, 'qr.png')), None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST))[0]
    print('QR-Code liest sich als:', link); assert link == f'{SITE}/index.html?r={code}', link
    print('QR echte Adresse ok:', h.evaluate("qrSvg('https://bdnils.github.io/pegel/app/?r=ABCDE').length>500"))

    g = [h]
    for n in ['Tom', 'Ben', 'Max']:
        x = phone(link.replace(SITE, '')); assert x.input_value('#oc') == code
        x.fill('#on', n); x.click('[data-go]'); x.wait_for_selector('.bigcode'); g.append(x)
    x = phone(); x.click('[data-on=join]'); x.fill('#oc', 'ZZZZZ'); x.fill('#on', 'Leo'); x.click('[data-go]'); x.wait_for_selector('.toast'); print('Falscher Code:', x.inner_text('.toast'))
    x.fill('#oc', code.lower()); x.fill('#on', 'tom'); x.click('[data-go]'); x.wait_for_timeout(300); print('Name doppelt:', x.locator('.toast').last.inner_text())
    x.fill('#on', 'Leo'); x.click('[data-go]'); x.wait_for_selector('.bigcode'); g.append(x)
    h.wait_for_function("document.querySelectorAll('.onplayers .chip').length===5")
    assert h.locator('.onplayers b').count() == 0  # Name mit HTML bleibt Text
    shot(h, '02_lobby'); shot(g[1], '03_lobby_gast')

    everyone = lambda sel: [q.wait_for_selector(sel) for q in g]
    back = lambda: (h.click('[data-lobby]'), everyone('.bigcode'))

    h.click('[data-m=wwe]'); everyone('[data-v]'); shot(g[1], '04_wwe')
    for q in g[:-1]: q.locator('[data-v]').nth(1).click()
    h.wait_for_function("document.querySelector('.odone').innerText.includes('Leo')"); assert 'Stimme' not in txt(h)
    g[-1].locator('[data-v]').nth(0).click(); everyone('.onres'); shot(h, '05_wwe_ergebnis'); assert '4 Stimmen' in txt(g[2])
    h.click('[data-new]'); everyone('[data-v]'); back()

    h.click('[data-m=nie]'); everyone('[data-b]'); shot(h, '06_nie')
    for i, q in enumerate(g): q.click(f'[data-b="{i % 2}"]')
    everyone('.onsum'); shot(g[1], '07_nie_ergebnis'); back()

    h.click('[data-m=schaetzen]'); everyone('.onguess')
    g[1].fill('.onguess input', '12'); g[2].fill('.onguess input', 'abc'); g[2].click('.onguess button'); g[2].wait_for_selector('.toast')
    g[0].fill('.onguess input', '1.500,5'); g[0].click('.onguess button'); g[0].wait_for_selector('.onsent')
    g[1].wait_for_timeout(300); assert g[1].input_value('.onguess input') == '12', 'Getipptes ging verloren'; shot(g[1], '08_schaetzen')
    for i, q in enumerate(g[1:]): q.fill('.onguess input', str(10 ** i)); q.click('.onguess button')
    everyone('.onres'); shot(g[2], '09_schaetzen_ergebnis'); back()

    h.click('[data-m=spion]'); everyone('.peekz'); spies = 0; words = set()
    for q in g:
        assert not q.locator('.shown').is_visible()
        bx = q.locator('.peekz').bounding_box(); q.mouse.move(bx['x'] + 150, bx['y'] + 150); q.mouse.down()
        t = q.inner_text('.shown'); spies += 'Spion' in t; 'Spion' in t or words.add(t.split('\n')[1])
        if 'Spion' not in t and len(words) == 1: shot(q, '10_spion')
        q.mouse.up(); assert not q.locator('.shown').is_visible()
    assert spies == 1 and len(words) == 1, (spies, words)
    h.click('[data-next]'); everyone('[data-v]')
    for q in g: q.locator('[data-v]').nth(0).click()
    everyone('.onres'); shot(g[3], '11_spion_ergebnis'); back()

    seen = set()
    h.click('[data-m=paranoia]')
    for _ in range(14):
        h.wait_for_function("document.querySelector('[data-next],[data-new]')"); h.wait_for_timeout(120)
        a = [q for q in g if q.locator('[data-v]').count()]; assert len(a) == 1
        others = [q for q in g if q is not a[0]]; assert all('geheime Frage' in txt(q) for q in others)
        if not seen: shot(a[0], '12_paranoia')
        a[0].locator('[data-v]').nth(0).click(); everyone('.onsum')
        pk = [q for q in g if q.locator('[data-peek]').count()]
        seen.add(bool(pk))
        if pk:
            shot(pk[0], '13_paranoia_geheim'); pk[0].click('[data-peek]'); pk[0].wait_for_function("document.querySelector('.csub').innerText.includes('?')&&!document.querySelector('[data-peek]')")
            pk[0].wait_for_timeout(100); assert 'kennst die Frage' in txt(pk[0])
        h.click('[data-new]')
    print('Paranoia: verraten und geheim vorgekommen:', seen == {True, False})
    h.click('[data-lobby]'); everyone('.bigcode')

    # Handy kurz weg, App neu geladen, Rauswurf, Gastgeber geht
    g[1].reload(); g[1].wait_for_selector('[data-on=back]'); h.wait_for_selector('.chip.off'); g[1].click('[data-on=back]'); g[1].wait_for_selector('.bigcode')
    h.wait_for_function("!document.querySelector('.chip.off')"); print('Zurück nach Neuladen: ok')
    k = h.locator('[data-kick]').last; k.click(); h.locator('[data-kick]').last.click(); g[4].wait_for_selector('[data-on=new]'); print('Rauswurf:', g[4].locator('.toast').last.inner_text())
    h.click('[data-x]'); h.click('[data-yes]'); h.wait_for_selector('[data-on=new]')
    g[1].wait_for_selector('[data-m=wwe]'); print('Neuer Gastgeber nach Verlassen: ok')
    srv.kill(); srv.wait(); g[1].wait_for_selector('.onoff:not([hidden])'); shot(g[1], '14_verbindung_weg')
    srv = start(); g[1].wait_for_selector('[data-on=new]', timeout=15000); print('Server-Neustart:', g[1].locator('.toast').last.inner_text())
    srv.kill(); srv.wait(); g[1].click('[data-on=new]'); g[1].click('[data-go]'); g[1].wait_for_function("[...document.querySelectorAll('.toast')].some(t=>t.innerText.includes('nicht erreichbar'))", timeout=12000); print('Server aus: Meldung kommt')
    b.close()
print('FEHLER:' if errs else 'ALLES OK', errs or '')
