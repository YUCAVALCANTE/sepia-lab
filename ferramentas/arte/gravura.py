"""Sepia em gravura (traço claro sobre fundo escuro), para o pôster da página da Code Fauna.
Uso: python3 gravura.py saida.svg  (usa a geometria de sepia.py)"""
import math, sys
from sepia import manto_path, barbatana, braco, BRACOS, f, cub

INK = "#f3ead6"

def svg():
    manto = manto_path()
    forma_b, borda_b, raios_b = barbatana()
    # hachura de gravura: linhas que seguem a curva do ventre, mais densas embaixo
    hach = []
    for k in range(10):
        y = 150 + k * 5.4
        hach.append(f"M40 {f(y)} C130 {f(y + 14)} 240 {f(y + 16)} 340 {f(y + 2)}")
    # listras do dorso
    listras = []
    for i, x in enumerate(range(84, 320, 27)):
        a = 82 + (x - 180) ** 2 / 900
        dx = 6 * math.sin(i * 0.9)
        listras.append(f"M{x} {f(a - 10)} C{f(x + 12 + dx)} {f(a + 12)} {f(x - 10 + dx)} {f(a + 26)} {f(x + 3)} {f(a + 38)}")
    bracos = "".join(f'<path d="{braco(p0, p1, p2, p3, w)}"/>' for p0, p1, p2, p3, w, _ in BRACOS)
    # bolhas e anéis de sonar
    aneis = "".join(f'<circle cx="455" cy="150" r="{r}" stroke-dasharray="2 7"/>' for r in (70, 98, 126))
    bolhas = "".join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in
                     ((470, 92, 3), (482, 74, 2.2), (474, 58, 1.6)))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 20 510 270" aria-hidden="true">
<defs><clipPath id="gm"><path d="{manto}"/></clipPath></defs>
<g fill="none" stroke="{INK}" stroke-linecap="round" stroke-linejoin="round">
<g opacity=".18" stroke-width="1">{aneis}</g>
<g opacity=".35" stroke-width="1.1">{bolhas}</g>
<path d="{forma_b}" stroke-width="1" opacity=".22"/>
<path d="{raios_b}" stroke-width=".8" opacity=".3"/>
<path d="{borda_b}" stroke-width="1.4" opacity=".55"/>
<g stroke-width="1.3" opacity=".5">{bracos}</g>
<path d="M318 112 C340 98 374 102 389 122 C401 140 401 168 388 182 C373 198 341 200 318 191 Z" fill="#13233a" stroke-width="1.6" stroke-opacity=".6"/>
<path d="{manto}" fill="#13233a" stroke-width="2" stroke-opacity=".7"/>
<g clip-path="url(#gm)" opacity=".26" stroke-width=".9"><path d="{" ".join(hach)}"/></g>
<path d="{" ".join(listras)}" stroke-width="2" opacity=".32" stroke-dasharray="26 6 10 6"/>
<path d="M326 112 C337 134 337 166 326 188" stroke-width="1" opacity=".4"/>
<g transform="translate(357 140)" opacity=".85">
<ellipse rx="21" ry="18.5" stroke-width="1.5"/>
<circle r="16" stroke-width="1"/>
<path d="M-10.5 -5 C-10.5 4 -6.5 8.5 -3.2 6.4 C-1.6 5.6 -0.9 5 0 5 C0.9 5 1.6 5.6 3.2 6.4 C6.5 8.5 10.5 4 10.5 -5 C6.5 -9.5 -6.5 -9.5 -10.5 -5 Z" fill="#e9c98f" fill-opacity=".8" stroke="none"/>
<path d="M-20 -9 C-12 -22 12 -23 21 -10" stroke-width="2"/>
</g>
</g>
</svg>
'''

if __name__ == "__main__":
    open(sys.argv[1], "w").write(svg())
