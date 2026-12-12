"""Gera o estudo visual do Observatório Nereida (arte conceitual do Sepia.lab).

Uso: python3 cena.py saida.svg [--en] [--sem-texto] [--viva]
"""
import math, random, re, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import sepia

W, H = 1500, 720
VIVA = "--viva" in sys.argv

def corpo_sepia():
    s = sepia.svg(False, VIVA)
    inner = s.split(">", 1)[1].rsplit("</svg>", 1)[0]
    inner = re.sub(r"<title.*?</title>|<desc.*?</desc>", "", inner, flags=re.S)
    return inner

def onda(y0, amp, fase, passo=30, freq=0.006, freq2=0.017):
    pts = []
    for x in range(-20, W + 40, passo):
        y = y0 + amp * math.sin(x * freq + fase) + amp * 0.4 * math.sin(x * freq2 + fase * 2)
        pts.append((x, y))
    return pts

def caminho(pts):
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        d += f" Q{x0:.1f} {y0:.1f} {mx:.1f} {my:.1f}"
    return d + f" L{pts[-1][0]:.1f} {pts[-1][1]:.1f}"

def modulo(cx, base, r, portas, nome):
    """Domo retrofuturista com anéis, escotilhas iluminadas e pés."""
    g = [f'<g class="modulo">']
    # pés
    for dx in (-r * 0.75, -r * 0.25, r * 0.25, r * 0.75):
        g.append(f'<path d="M{cx + dx:.1f} {base - 6} L{cx + dx * 1.25:.1f} {base + 26}" stroke="#4B7F82" stroke-width="5" stroke-linecap="round"/>')
        g.append(f'<circle cx="{cx + dx * 1.25:.1f}" cy="{base + 27}" r="5" fill="#2E5B60"/>')
    # anel de base
    g.append(f'<rect x="{cx - r - 8:.1f}" y="{base - 16}" width="{2 * r + 16:.1f}" height="20" rx="10" fill="url(#gAnel)" stroke="#9CC3C0" stroke-width="1.5"/>')
    # domo
    g.append(f'<path d="M{cx - r:.1f} {base - 14} A{r} {r * 0.92:.1f} 0 0 1 {cx + r:.1f} {base - 14} Z" fill="url(#gDomo)" stroke="#9CC3C0" stroke-width="2"/>')
    # gomos do domo
    for k in (-0.55, 0, 0.55):
        g.append(f'<path d="M{cx + k * r:.1f} {base - 14} Q{cx + k * r * 0.6:.1f} {base - 14 - r * 0.9:.1f} {cx:.1f} {base - 14 - r * 0.92:.1f}" fill="none" stroke="#7FAFAD" stroke-width="1.2" opacity=".6"/>')
    g.append(f'<path d="M{cx - r * 0.93:.1f} {base - 14 - r * 0.32:.1f} Q{cx:.1f} {base - 14 - r * 0.5:.1f} {cx + r * 0.93:.1f} {base - 14 - r * 0.32:.1f}" fill="none" stroke="#9CC3C0" stroke-width="2"/>')
    # brilho do vidro
    g.append(f'<path d="M{cx - r * 0.7:.1f} {base - 14 - r * 0.45:.1f} Q{cx - r * 0.45:.1f} {base - 14 - r * 0.85:.1f} {cx - r * 0.05:.1f} {base - 14 - r * 0.9:.1f}" fill="none" stroke="#F6F0DF" stroke-width="3" opacity=".35" stroke-linecap="round"/>')
    # escotilhas
    n = portas
    for i in range(n):
        px = cx - r * 0.62 + i * (r * 1.24 / max(1, n - 1))
        py = base - 14 - r * 0.18
        g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{r * 0.13 + 3:.1f}" fill="#123038" stroke="#9CC3C0" stroke-width="2"/>')
        g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{r * 0.13:.1f}" fill="url(#gLuz)" filter="url(#fBrilho)"/>')
    # placa
    g.append(f'<text x="{cx:.1f}" y="{base - 2}" text-anchor="middle" class="placa">{nome}</text>')
    g.append("</g>")
    return "\n".join(g)

def svg(en=False, texto=True):
    random.seed(11)
    partes = []
    # raios de luz
    raios = []
    for x, w, o in ((260, 120, .05), (520, 70, .04), (760, 150, .045), (1080, 90, .04), (1300, 130, .035)):
        raios.append(f'<path d="M{x} -10 L{x + w} -10 L{x + w * 2.4 + 120} {H} L{x + w * 0.6 + 120} {H} Z" fill="url(#gRaio)" opacity="{o * 14:.2f}"/>')
    # linhas batimétricas
    bat = []
    for i in range(9):
        y0 = 470 + i * 26
        pts = onda(y0, 10 + i * 1.6, i * 0.8, freq=0.005 + i * 0.0004)
        bat.append(f'<path d="{caminho(pts)}" fill="none" stroke="#5FA3A0" stroke-width="{1.1 if i % 3 else 1.8}" opacity="{0.16 + i * 0.03:.2f}"/>')
    rotulos = []
    for i, prof in ((0, 120), (2, 140), (4, 160)):
        rotulos.append(f'<text x="40" y="{470 + i * 26 - 4}" class="cota">−{prof} m</text>')
    # fundo do mar
    fundo_pts = onda(600, 14, 2.1, passo=40, freq=0.004)
    fundo = caminho(fundo_pts) + f" L{W + 40} {H + 10} L-20 {H + 10} Z"
    # rochas e algas
    rochas = []
    for x in (120, 330, 690, 1010, 1420):
        y = 600 + 14 * math.sin(x * 0.004 + 2.1) + 6
        rochas.append(f'<ellipse cx="{x}" cy="{y + 8:.1f}" rx="{random.randint(26, 48)}" ry="{random.randint(10, 16)}" fill="#0F2930"/>')
    algas = []
    for x in (180, 210, 560, 600, 1180, 1215, 1250, 1460):
        h = random.randint(50, 110)
        y = 606 + 14 * math.sin(x * 0.004 + 2.1)
        algas.append(f'<path d="M{x} {y:.1f} C{x - 14} {y - h * 0.3:.1f} {x + 14} {y - h * 0.6:.1f} {x - 4} {y - h:.1f}" fill="none" stroke="#207C79" stroke-width="5" stroke-linecap="round" opacity=".55"/>')
    # partículas
    part = []
    for _ in range(140):
        x, y = random.uniform(0, W), random.uniform(0, H - 80)
        r = random.choice((0.8, 1, 1.2, 1.6, 2.2))
        part.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" opacity="{random.uniform(.15, .55):.2f}"/>')
    # anéis de sonar ao redor da sépia
    sx, sy = 680, 285
    sonar = []
    for i, r in enumerate((120, 175, 235, 300, 370)):
        sonar.append(f'<circle cx="{sx}" cy="{sy}" r="{r}" fill="none" stroke="#7FC8C2" stroke-width="{1.6 - i * 0.2:.1f}" opacity="{0.42 - i * 0.07:.2f}"/>')
    sonar.append(f'<path d="M{sx + 235 * math.cos(-0.9):.1f} {sy + 235 * math.sin(-0.9):.1f} A235 235 0 0 1 {sx + 235 * math.cos(-0.2):.1f} {sy + 235 * math.sin(-0.2):.1f}" fill="none" stroke="#BFE6DF" stroke-width="3" stroke-linecap="round" opacity=".55">' + (f'<animateTransform attributeName="transform" type="rotate" from="0 {sx} {sy}" to="360 {sx} {sy}" dur="14s" repeatCount="indefinite"/>' if VIVA else '') + '</path>')
    if VIVA:
        for atraso in (0, 2):
            sonar.append(f'<circle cx="{sx}" cy="{sy}" r="60" fill="none" stroke="#BFE6DF" stroke-width="2"><animate attributeName="r" values="60;280" dur="4s" begin="{atraso}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;0" dur="4s" begin="{atraso}s" repeatCount="indefinite"/></circle>')
    # sonda Echo e seu cone de luz com leituras
    ex, ey = 1170, 210
    cone = f'<path d="M{ex - 8} {ey + 20} L{ex - 120} 590 L{ex + 110} 590 L{ex + 8} {ey + 20} Z" fill="url(#gCone)"/>'
    leituras = []
    for _ in range(18):
        t = random.uniform(0.45, 1)
        y = ey + 20 + t * (570 - ey)
        x = ex + random.uniform(-1, 1) * (t * 105)
        leituras.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.2" fill="#F6F0DF" opacity=".85"/>')
    leituras.append(f'<circle cx="{ex + 52}" cy="{455}" r="4.5" fill="#B9654D" stroke="#F6F0DF" stroke-width="1.5"/>')
    echo = f'''<g transform="translate({ex} {ey})">
<path d="M0 -40 L0 -64" stroke="#9CC3C0" stroke-width="2.5"/><circle cy="-67" r="5" fill="#D9AA60" filter="url(#fBrilho)"/>
<ellipse rx="46" ry="10" fill="none" stroke="#9CC3C0" stroke-width="3"/>
<circle r="30" fill="url(#gEcho)" stroke="#CFE3DF" stroke-width="2"/>
<path d="M-30 0 A30 30 0 0 0 30 0" fill="#1E4A50" opacity=".55"/>
<circle cx="8" cy="6" r="11" fill="#0F2930" stroke="#9CC3C0" stroke-width="2"/>
<circle cx="8" cy="6" r="6" fill="url(#gLuz)" filter="url(#fBrilho)"/>
<path d="M-14 -16 Q-6 -24 6 -22" stroke="#F6F0DF" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>
<path d="M-44 0 L-58 -8 M44 0 L58 -8" stroke="#9CC3C0" stroke-width="3" stroke-linecap="round"/>
</g>'''
    # módulos do observatório
    tubo = caminho([(150, 548), (330, 560), (520, 552), (760, 562), (980, 548), (1240, 560), (1380, 550)])
    modulos = [modulo(240, 560, 72, 3, "N-01"), modulo(560, 572, 54, 2, "N-02"),
               modulo(900, 566, 96, 4, "N-03"), modulo(1300, 560, 62, 3, "N-04")]
    antena = '''<g stroke="#9CC3C0" stroke-width="3" stroke-linecap="round" fill="none">
<path d="M900 462 L900 380"/><path d="M880 400 L920 400 M886 418 L914 418"/>
<path d="M872 380 Q900 352 928 380" stroke-width="3.5"/></g>
<circle cx="900" cy="372" r="6" fill="#D9AA60" filter="url(#fBrilho)"/>'''
    # moldura de instrumento
    moldura = '''<g stroke="#9CC3C0" stroke-width="2" fill="none" opacity=".55">
<path d="M24 64 L24 24 L64 24"/><path d="M1436 24 L1476 24 L1476 64"/>
<path d="M24 656 L24 696 L64 696"/><path d="M1436 696 L1476 696 L1476 656"/></g>'''
    escala = "".join(f'<path d="M{1440} {120 + i * 24} L{1440 + (14 if i % 5 == 0 else 7)} {120 + i * 24}"/>' for i in range(16))
    escala = f'<g stroke="#9CC3C0" stroke-width="1.5" opacity=".5">{escala}</g><text x="1428" y="114" class="cota" text-anchor="end">0 m</text><text x="1428" y="485" class="cota" text-anchor="end">−200 m</text>'

    t1 = "NEREIDA  /  UNDERSEA OBSERVATORY" if en else "NEREIDA  /  OBSERVATÓRIO SUBMARINO"
    t2 = "Science begins with a question." if en else "A ciência começa com uma pergunta."
    t3 = "VISUAL STUDY 01  •  CONCEPT ILLUSTRATION" if en else "ESTUDO VISUAL 01  •  ILUSTRAÇÃO CONCEITUAL"
    textos = ""
    if texto:
        textos = f'''<text x="76" y="86" class="t1">{t1}</text>
<text x="76" y="128" class="t2">{t2}</text>
<text x="76" y="676" class="t3">{t3}</text>'''

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-labelledby="ct cd">
<title id="ct">{"Nereida Observatory" if en else "Observatório Nereida"}</title>
<desc id="cd">{"Concept art: Sepia the cuttlefish swims inside sonar rings above the domes of the undersea Nereida observatory, while the Echo probe lights up readings on the seabed." if en else "Arte conceitual: a sépia Sepia nada entre anéis de sonar sobre os domos do observatório submarino Nereida, enquanto a sonda Echo ilumina leituras no fundo do mar."}</desc>
<defs>
<linearGradient id="gMar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E2830"/><stop offset=".55" stop-color="#183A43"/><stop offset="1" stop-color="#1D4A50"/></linearGradient>
<radialGradient id="gHalo" cx=".47" cy=".42" r=".5"><stop offset="0" stop-color="#2C6B6A" stop-opacity=".55"/><stop offset="1" stop-color="#2C6B6A" stop-opacity="0"/></radialGradient>
<linearGradient id="gRaio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE9E3" stop-opacity=".09"/><stop offset="1" stop-color="#CFE9E3" stop-opacity="0"/></linearGradient>
<linearGradient id="gFundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16373E"/><stop offset="1" stop-color="#0D252B"/></linearGradient>
<linearGradient id="gDomo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E7C7C"/><stop offset="1" stop-color="#1F4E54"/></linearGradient>
<linearGradient id="gAnel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E9692"/><stop offset="1" stop-color="#2B5A5E"/></linearGradient>
<radialGradient id="gLuz" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFF1C9"/><stop offset=".6" stop-color="#E7B866"/><stop offset="1" stop-color="#B8823A"/></radialGradient>
<radialGradient id="gEcho" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#E9F2EE"/><stop offset=".6" stop-color="#9CC3C0"/><stop offset="1" stop-color="#4B7F82"/></radialGradient>
<linearGradient id="gCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E3B4" stop-opacity=".32"/><stop offset="1" stop-color="#F6E3B4" stop-opacity=".04"/></linearGradient>
<radialGradient id="gVarredura" cx="0" cy="0" r="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#7FC8C2" stop-opacity="0"/><stop offset="1" stop-color="#7FC8C2" stop-opacity=".3"/></radialGradient>
<radialGradient id="gAura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#D9AA60" stop-opacity=".22"/><stop offset="1" stop-color="#D9AA60" stop-opacity="0"/></radialGradient>
<filter id="fBrilho" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="fDesfoque"><feGaussianBlur stdDeviation="2"/></filter>
</defs>
<style>
.t1{{font:700 30px "Atkinson Hyperlegible","Inter","Segoe UI",sans-serif;letter-spacing:.06em;fill:#F6F0DF}}
.t2{{font:400 30px "Atkinson Hyperlegible","Inter","Segoe UI",sans-serif;fill:#BFDCD6}}
.t3{{font:600 18px "Atkinson Hyperlegible","Inter","Segoe UI",sans-serif;letter-spacing:.08em;fill:#9CC3C0}}
.cota{{font:500 14px "JetBrains Mono","DejaVu Sans Mono",monospace;fill:#7FAFAD}}
.placa{{font:600 11px "JetBrains Mono","DejaVu Sans Mono",monospace;fill:#CFE3DF;letter-spacing:.08em}}
</style>
<rect width="{W}" height="{H}" fill="url(#gMar)"/>
<rect width="{W}" height="{H}" fill="url(#gHalo)"/>
{"".join(raios)}
{"".join(bat)}
{"".join(rotulos)}
{"".join(sonar)}
<g fill="#F6F0DF">{"".join(part)}</g>
{cone}
{"".join(leituras)}
{echo}
<path d="{fundo}" fill="url(#gFundo)"/>
{"".join(rochas)}
{"".join(algas)}
<path d="{tubo}" fill="none" stroke="#2B5A5E" stroke-width="16" stroke-linecap="round"/>
<path d="{tubo}" fill="none" stroke="#5E9692" stroke-width="3" stroke-dasharray="2 18" stroke-linecap="round"/>
{antena}
{"".join(modulos)}
<ellipse cx="{sx}" cy="{sy}" rx="260" ry="150" fill="url(#gAura)"/>
<g transform="translate({sx - 300} {sy - 186}) scale(1.22)">{corpo_sepia()}</g>
{moldura}
{escala}
{textos}
</svg>'''

if __name__ == "__main__":
    open(sys.argv[1], "w").write(svg("--en" in sys.argv, "--sem-texto" not in sys.argv))
