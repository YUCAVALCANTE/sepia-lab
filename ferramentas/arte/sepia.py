"""Gera a ilustração da Sepia (sépia-mascote do Sepia.lab) como SVG.

Uso: python3 sepia.py saida.svg [--fundo]
A geometria das barbatanas e dos braços é calculada a partir de curvas de Bézier,
para que as bordas onduladas e os afinamentos fiquem regulares.
"""
import math, random, sys

def cub(p0, p1, p2, p3, t):
    u = 1 - t
    return (u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0],
            u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1])

def dcub(p0, p1, p2, p3, t):
    u = 1 - t
    return (3*u*u*(p1[0]-p0[0]) + 6*u*t*(p2[0]-p1[0]) + 3*t*t*(p3[0]-p2[0]),
            3*u*u*(p1[1]-p0[1]) + 6*u*t*(p2[1]-p1[1]) + 3*t*t*(p3[1]-p2[1]))

def f(v):
    return f"{v:.1f}"

def poly(pts):
    return "M" + " L".join(f"{f(x)} {f(y)}" for x, y in pts) + " Z"

# Contorno do manto (sentido: frente-alto -> trás -> frente-baixo)
MANTO = [
    ((326, 110), (300, 92), (245, 80), (180, 80)),
    ((180, 80), (102, 80), (48, 112), (48, 150)),
    ((48, 150), (48, 190), (102, 220), (182, 220)),
    ((182, 220), (248, 220), (300, 207), (326, 190)),
]
FRENTE = ((326, 190), (339, 166), (339, 134), (326, 110))

def manto_path():
    s = f"M{f(MANTO[0][0][0])} {f(MANTO[0][0][1])}"
    for seg in MANTO + [FRENTE]:
        s += " C" + " ".join(f"{f(x)} {f(y)}" for x, y in seg[1:])
    return s + " Z"

def amostra_manto(n=360):
    pts = []
    for i, seg in enumerate(MANTO):
        for k in range(n // 4):
            t = k / (n // 4)
            p = cub(*seg, t)
            d = dcub(*seg, t)
            L = math.hypot(*d) or 1
            # normal para fora: o contorno corre no sentido anti-horário na tela
            nx, ny = d[1] / L, -d[0] / L
            pts.append((p, (-nx, -ny)))
    p = MANTO[-1][3]
    pts.append((p, pts[-1][1]))
    return pts

def suave(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)

def barbatana():
    pts = amostra_manto()
    n = len(pts)
    fora, dentro, raios = [], [], []
    for i, (p, nrm) in enumerate(pts):
        s = i / (n - 1)
        taper = suave(s / 0.07) * suave((1 - s) / 0.07)
        d = taper * (13 + 3.2 * math.sin(2 * math.pi * 11 * s))
        fora.append((p[0] + nrm[0] * d, p[1] + nrm[1] * d))
        dentro.append((p[0] - nrm[0] * 4, p[1] - nrm[1] * 4))
        if i % 6 == 3 and taper > 0.2:
            raios.append(((p[0] + nrm[0] * 1, p[1] + nrm[1] * 1), (p[0] + nrm[0] * (d - 1.5), p[1] + nrm[1] * (d - 1.5))))
    forma = poly(fora + dentro[::-1])
    borda = "M" + " L".join(f"{f(x)} {f(y)}" for x, y in fora)
    linhas = " ".join(f"M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])}" for a, b in raios)
    return forma, borda, linhas

def braco(p0, p1, p2, p3, w0, n=60):
    esq, dir_ = [], []
    for k in range(n + 1):
        t = k / n
        p = cub(p0, p1, p2, p3, t)
        d = dcub(p0, p1, p2, p3, t)
        L = math.hypot(*d) or 1
        nx, ny = -d[1] / L, d[0] / L
        w = w0 * (1 - t) ** 0.62 + 0.9
        esq.append((p[0] + nx * w / 2, p[1] + ny * w / 2))
        dir_.append((p[0] - nx * w / 2, p[1] - ny * w / 2))
    return poly(esq + dir_[::-1])

def ventosas(p0, p1, p2, p3, w0, lado=1, n=9):
    out = []
    for k in range(1, n):
        t = 0.08 + k * 0.075
        p = cub(p0, p1, p2, p3, t)
        d = dcub(p0, p1, p2, p3, t)
        L = math.hypot(*d) or 1
        nx, ny = -d[1] / L, d[0] / L
        w = w0 * (1 - t) ** 0.85 + 0.7
        r = max(0.6, w * 0.16)
        out.append(f'<circle cx="{f(p[0] - nx * w * 0.32 * lado)}" cy="{f(p[1] - ny * w * 0.32 * lado)}" r="{f(r)}"/>')
    return "".join(out)

# Braços: (p0, p1, p2, p3, largura, tom)
BRACOS = [
    ((380, 136), (406, 124), (432, 112), (430, 98), 14, "fundo"),
    ((382, 143), (414, 136), (446, 124), (452, 110), 14, "fundo"),
    ((382, 168), (404, 180), (424, 192), (420, 206), 14, "fundo"),
    ((384, 149), (418, 146), (448, 138), (458, 126), 15, "meio"),
    ((384, 162), (414, 170), (442, 180), (446, 194), 15, "meio"),
    ((385, 156), (418, 160), (446, 168), (450, 182), 16, "frente"),
    ((384, 154), (420, 152), (452, 150), (462, 140), 14, "frente"),
]

def svg(fundo=False):
    random.seed(7)
    forma_b, borda_b, raios_b = barbatana()
    manto = manto_path()
    # listras de zebra (padrão de cromatóforos), recortadas pelo manto
    listras = []
    for i, x in enumerate(range(84, 320, 27)):
        a = 82 + (x - 180) ** 2 / 900
        meio = 148 + 6 * math.sin(i * 1.3)
        dx = 6 * math.sin(i * 0.9)
        listras.append(f"M{x} {f(a - 10)} C{f(x + 12 + dx)} {f(a + 12)} {f(x - 10 + dx)} {f(a + 26)} {f(x + 3)} {f(a + 38)} S{f(x - 8)} {f(meio - 10)} {f(x + 2)} {f(meio + 4)}")
    manchas = []
    for _ in range(26):
        x = random.uniform(70, 315)
        y = random.uniform(96, 170)
        r = random.uniform(1.4, 4.2)
        manchas.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>')
    brilhos = []
    for _ in range(22):
        x = random.uniform(80, 300)
        y = random.uniform(90, 125)
        brilhos.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(random.uniform(0.8, 1.8))}"/>')

    tons = {"fundo": "url(#gBracoF)", "meio": "url(#gBracoM)", "frente": "url(#gBraco)"}
    bracos = []
    for p0, p1, p2, p3, w, tom in BRACOS:
        bracos.append(f'<path d="{braco(p0, p1, p2, p3, w)}" fill="{tons[tom]}"/>')
        if tom != "fundo":
            bracos.append(f'<g class="vent">{ventosas(p0, p1, p2, p3, w)}</g>')

    bg = ""
    if fundo:
        bg = '<rect width="520" height="300" fill="#183A43"/>'

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 40 490 220" role="img" aria-labelledby="t d">
<title id="t">Sepia</title>
<desc id="d">A sépia Sepia, guia do Observatório Nereida: corpo âmbar com listras de cromatóforos, barbatana ondulada em toda a volta do manto, olho grande com pupila em forma de W e braços curtos enrolados nas pontas.</desc>
<defs>
<linearGradient id="gManto" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#F3D597"/><stop offset=".45" stop-color="#DDAE63"/><stop offset="1" stop-color="#B07A40"/></linearGradient>
<linearGradient id="gBarb" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#F6DCA2"/><stop offset="1" stop-color="#D8A962"/></linearGradient>
<linearGradient id="gCabeca" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#F1D293"/><stop offset=".6" stop-color="#D9A75E"/><stop offset="1" stop-color="#B07A40"/></linearGradient>
<linearGradient id="gBraco" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#F0CE8C"/><stop offset="1" stop-color="#C99050"/></linearGradient>
<linearGradient id="gBracoM" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#DDAE68"/><stop offset="1" stop-color="#B98142"/></linearGradient>
<linearGradient id="gBracoF" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#C08B4C"/><stop offset="1" stop-color="#9C6A35"/></linearGradient>
<radialGradient id="gOlho" cx=".38" cy=".32" r=".75">
<stop offset="0" stop-color="#FFF4D6"/><stop offset=".55" stop-color="#E9C27A"/><stop offset="1" stop-color="#B9823E"/></radialGradient>
<radialGradient id="gBrilho" cx=".5" cy=".5" r=".5">
<stop offset="0" stop-color="#FFF8E6" stop-opacity=".75"/><stop offset="1" stop-color="#FFF8E6" stop-opacity="0"/></radialGradient>
<linearGradient id="gVentre" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#7A4A20" stop-opacity="0"/><stop offset="1" stop-color="#7A4A20" stop-opacity=".32"/></linearGradient>
<linearGradient id="gDorso" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#fff"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="mDorso" maskUnits="userSpaceOnUse" x="0" y="0" width="520" height="300"><rect x="0" y="70" width="520" height="160" fill="url(#gDorso)"/></mask>
<clipPath id="cManto"><path d="{manto}"/></clipPath>
</defs>
{bg}
<g stroke-linejoin="round" stroke-linecap="round">
<g>
<path d="{forma_b}" fill="url(#gBarb)"/>
<path d="{raios_b}" stroke="#C8934F" stroke-width=".9" opacity=".55" fill="none"/>
<path d="{borda_b}" stroke="#8C5D2C" stroke-width="1.3" fill="none"/>
</g>
{"".join(bracos[:6])}
<path d="M318 112 C340 98 374 102 389 122 C401 140 401 168 388 182 C373 198 341 200 318 191 Z" fill="url(#gCabeca)" stroke="#6B4521" stroke-width="2.2"/>
{"".join(bracos[6:])}
<g fill="none" stroke="#6B4521" stroke-width="1.3" opacity=".55">
<path d="M394 150 C398 154 398 158 394 162"/>
</g>
<path d="{manto}" fill="url(#gManto)"/>
<g clip-path="url(#cManto)">
<path d="{" ".join(listras)}" fill="none" stroke="#7E4E24" stroke-width="3.4" opacity=".3" stroke-dasharray="30 5 12 6" mask="url(#mDorso)"/>
<g fill="#9A4F2C" opacity=".22">{"".join(manchas)}</g>
<rect x="40" y="170" width="300" height="60" fill="url(#gVentre)"/>
<ellipse cx="185" cy="104" rx="118" ry="17" fill="url(#gBrilho)"/>
<g fill="#FFF6DD" opacity=".45">{"".join(brilhos)}</g>
<path d="M70 162 C130 176 230 178 318 166" stroke="#7E4E24" stroke-width="1.2" fill="none" opacity=".4"/>
</g>
<path d="{manto}" fill="none" stroke="#6B4521" stroke-width="2.4"/>
<path d="M326 112 C337 134 337 166 326 188" fill="none" stroke="#FCEBC2" stroke-width="1.4" opacity=".7"/>
<g transform="translate(357 140)">
<ellipse rx="21" ry="18.5" fill="#B9823E" stroke="#6B4521" stroke-width="1.8"/>
<circle r="16" fill="url(#gOlho)" stroke="#6B4521" stroke-width="1.2"/>
<path d="M-10.5 -5 C-10.5 4 -6.5 8.5 -3.2 6.4 C-1.6 5.6 -0.9 5 0 5 C0.9 5 1.6 5.6 3.2 6.4 C6.5 8.5 10.5 4 10.5 -5 C6.5 -9.5 -6.5 -9.5 -10.5 -5 Z" fill="#1E2A2E"/>
<circle cx="-5.5" cy="-7" r="3.6" fill="#FFFDF5"/>
<circle cx="5.5" cy="-6.5" r="1.4" fill="#FFFDF5"/>
<path d="M-20 -9 C-12 -22 12 -23 21 -10" fill="none" stroke="#6B4521" stroke-width="2.4"/>
</g>
</g>
<style>.vent{{fill:#FFF3D4;opacity:.75}}</style>
</svg>'''

if __name__ == "__main__":
    out = sys.argv[1]
    open(out, "w").write(svg("--fundo" in sys.argv))
