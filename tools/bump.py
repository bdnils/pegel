# Setzt die Version in package.json und app/app.js:  python tools/bump.py 1.9.0
import re, sys
v = sys.argv[1]
for p, pat, rep in [('package.json', r'"version": "[0-9.]+"', f'"version": "{v}"'), ('app/app.js', r"const VERSION = '[0-9.]+'", f"const VERSION = '{v}'")]:
    s = open(p, encoding='utf-8').read(); s2 = re.sub(pat, rep, s, count=1); assert s2 != s or v in s, p
    open(p, 'w', encoding='utf-8').write(s2)
print('Version', v)
