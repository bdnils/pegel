"""Angriffs- und Belastungstest gegen einen LOKALEN Pegel-Server.
Aufruf:  python angriff.py <pfad-zur-server-exe>     (braucht: pip install websockets)"""
import asyncio, json, os, random, subprocess, sys, time, urllib.request
import websockets

PORT = 18092
URL = f'ws://127.0.0.1:{PORT}/ws'
OK = 'https://bdnils.github.io'
ipn = 0


def con(ip=None, origin=OK):
    global ipn
    ipn += 1
    ip = ip or f'10.{ipn >> 16 & 255}.{ipn >> 8 & 255}.{ipn & 255}'
    return websockets.connect(URL, origin=origin, additional_headers={'X-Real-IP': ip}, open_timeout=5, max_size=2**20)


async def rx(ws, t=3):
    return json.loads(await asyncio.wait_for(ws.recv(), t))


async def hello(ws, **m):
    await ws.send(json.dumps(m))
    return await rx(ws)


async def state(ws, cond, t=3):
    end = time.time() + t
    while True:
        m = await rx(ws, max(0.05, end - time.time()))
        if m['t'] == 'state' and cond(m):
            return m


async def closed(ws, t=5):
    try:
        while True:
            await asyncio.wait_for(ws.recv(), t)
    except websockets.ConnectionClosed:
        return True
    except asyncio.TimeoutError:
        return False


def mem(pid):
    if os.name == 'nt':
        o = subprocess.check_output(['powershell', '-NoProfile', '-c', f'(Get-Process -Id {pid}).WorkingSet64'])
        return int(o) / 2**20
    return int(open(f'/proc/{pid}/statm').read().split()[1]) * 4096 / 2**20


def check(name, good):
    print(('ok   ' if good else 'FEHLER ') + name)
    if not good:
        check.bad += 1
check.bad = 0


async def main(p):
    base = mem(p.pid)
    for o in (None, 'https://boese.example', 'null'):
        try:
            async with con(origin=o):
                check(f'fremde Herkunft {o} abgewiesen', False)
        except websockets.InvalidStatus as e:
            check(f'fremde Herkunft {o} abgewiesen', e.response.status_code == 403)

    for name, data in [('Müll', 'x{{'), ('Binärdaten', b'\0\1\2'), ('riesige Nachricht', 'A' * 100_000), ('tief verschachtelt', '[' * 2000),
                       ('unbekanntes Feld', '{"t":"create","name":"a","f":1,"admin":true}'), ('falscher Typ', '{"t":"create","name":5,"f":1}')]:
        async with con() as ws:
            await ws.send(data)
            check(f'{name} beendet nur die eigene Verbindung', await closed(ws))

    async with con() as a, con() as b:
        w = await hello(a, t='create', name='<img src=x>', f=1.5)
        code = w['code']
        check('Raumcode hat 5 Zeichen', len(code) == 5)
        await hello(b, t='join', code=code.lower(), name='Ben')
        s = await state(b, lambda m: len(m['players']) == 2)
        check('Schlüssel anderer Spieler unsichtbar', w['token'] not in json.dumps(s))
        for m in ('{"t":"start","game":"wwe","text":"x","f":1}', '{"t":"kick","id":1}', '{"t":"lobby"}', '{"t":"gibtsnicht"}', '[]', '{"t":"answer","v":{"a":[1]}}'):
            await b.send(m)
        await a.send(json.dumps({'t': 'start', 'game': 'nie', 'text': 'T', 'f': 1}))
        s = await state(b, lambda m: m['round'])
        check('Gast kann nicht steuern, Host schon', s['round']['text'] == 'T' and len(s['players']) == 2)
        async with con() as c:
            check('fremder Schlüssel abgewiesen', (await hello(c, t='rejoin', code=code, token='0' * 32))['why'] == 'gone')
        # Verbindung weg, mit Schlüssel zurück
        await a.close()
        await state(b, lambda m: not m['players'][0]['on'])
        async with con() as a2:
            check('Wiederkommen klappt', (await hello(a2, t='rejoin', code=code, token=w['token']))['t'] == 'welcome')
            await state(b, lambda m: m['players'][0]['on'])
            # Überflutung
            try:
                for _ in range(3000):
                    await a2.send('{"t":"answer","v":1}')
            except websockets.ConnectionClosed:
                pass
            check('Überflutung trennt den Absender', await closed(a2))
        async with con() as d:
            check('andere merken davon nichts', (await hello(d, t='join', code=code, name='Neu'))['t'] == 'welcome')

    res = []
    for i in range(25):
        async with con('203.0.113.7') as ws:
            res.append((await hello(ws, t='join', code=f'AAA{i:02}', name='x'))['why'])
    check(f'Codes raten wird gebremst (nach {res.index("slow_down")} Versuchen)', 'slow_down' in res and res.index('slow_down') <= 17)

    res = []
    for i in range(14):
        async with con('203.0.113.8') as ws:
            res.append((await hello(ws, t='create', name='x', f=1)).get('why'))
    check('Räume anlegen ist je Adresse begrenzt', res.count(None) <= 11 and res[-1] == 'slow_down')

    open_, refused = [], 0
    for i in range(60):
        try:
            open_.append(await con('203.0.113.9').__aenter__())
        except websockets.InvalidStatus:
            refused += 1
    check(f'Verbindungen je Adresse begrenzt ({len(open_)} offen)', len(open_) == 40 and refused == 20)
    t = time.time()
    r = await asyncio.gather(*[closed(w, 15) for w in open_])
    check(f'stumme Verbindungen fliegen nach {time.time() - t:.0f} s raus', all(r))

    # Volle Hütte: 400 Leute in 40 Räumen spielen gleichzeitig
    rooms = []
    for r in range(40):
        ws = [await con().__aenter__() for _ in range(10)]
        code = (await hello(ws[0], t='create', name='H', f=1))['code']
        for i, w in enumerate(ws[1:]):
            await hello(w, t='join', code=code, name=f'P{i}')
        rooms.append(ws)
    lat = []

    async def play(ws):
        for n in range(1, 11):
            g = random.choice(['wwe', 'nie', 'schaetzen'])
            t0 = time.time()
            await ws[0].send(json.dumps({'t': 'start', 'game': g, 'text': 'Frage ' * 20, 'f': 1}))
            for w in ws:
                await state(w, lambda m: m['round'] and m['round']['n'] == n, 15)
            lat.append(time.time() - t0)
            for w in ws:
                await w.send(json.dumps({'t': 'answer', 'v': True if g == 'nie' else 1}))
            for w in ws:
                await state(w, lambda m: m['round']['n'] == n and m['round']['phase'] == 'result', 15)
            await asyncio.sleep(1)
    await asyncio.gather(*[play(ws) for ws in rooms])
    lat.sort()
    print(f'     400 Spieler: Speicher leer {base:.1f} MB, voll {mem(p.pid):.1f} MB, Reaktion Mitte {lat[len(lat)//2]*1000:.0f} ms, langsamste {lat[-1]*1000:.0f} ms')
    for ws in rooms:
        for w in ws:
            await w.close()
    check('Server lebt noch', urllib.request.urlopen(f'http://127.0.0.1:{PORT}/health').read() == b'ok' and p.poll() is None)


proc = subprocess.Popen([sys.argv[1]], env={**os.environ, 'BIND': f'127.0.0.1:{PORT}'})
try:
    time.sleep(1)
    asyncio.run(main(proc))
finally:
    proc.terminate()
print('ALLES OK' if not check.bad else f'{check.bad} FEHLER')
sys.exit(bool(check.bad))
