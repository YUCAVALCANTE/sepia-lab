# Arte do Sepia.lab

As ilustrações são desenhadas por código, para serem reproduzíveis e fáceis de ajustar.

- `pontilhado.js`: a técnica das pranchas de zoologia. Cada bicho entra em três folhas (tom, lavagem de cor e traço) e o tom vira pontos de tinta, mais juntos onde há sombra. Aqui estão os 18 espécimes do mapa, a Sepia, a sonda Echo, a Ada (caranguejo-eremita), a Marea (moreia-pintada), o módulo N-03 e os três fundos do mar.
- `fossa.js`: as 15 pranchas do nível avançado (bichos do mar profundo e a chaminé negra) e as quatro paredes da Fossa, na mesma técnica.
- `gerar_pranchas.cjs`: desenha tudo no Chromium do Playwright e grava `img/pranchas/*.webp`.
  `node ferramentas/arte/gerar_pranchas.cjs` (tudo) ou `node ferramentas/arte/gerar_pranchas.cjs mundo-04 sepia` (só algumas). Depois, `python3 ferramentas/gerar_sw.py`.

Da primeira versão (SVG), guardados como referência:

- `sepia.py`: a Sepia (barbatana ondulada calculada a partir do contorno do manto, braços afinando por curvas de Bézier, cromatóforos, pupila em W).
  Animada (braços, barbatana, olhos, nuvem de cromatóforos, em SMIL): `python3 sepia.py ../../img/sepia.svg --viva`
  Parada (movimento reduzido): `python3 sepia.py ../../img/sepia-parada.svg`
  Retrato: o jogo usa o mesmo arquivo com o recorte `img/sepia.svg#rosto` (elemento `<view>`), sem baixar outra cópia. `--rosto` gera um arquivo recortado à parte, se precisar.
- `cena.py`: o estudo visual do Observatório Nereida (domos, sonda Echo, linhas batimétricas, anéis de sonar).
  `python3 cena.py ../../img/nereida.svg --sem-texto --viva` (parada: sem `--viva`, em `nereida-parada.svg`) · com título: `python3 cena.py saida.svg [--en]`
- `render.js`: gera PNG a partir de um SVG ou HTML com o Chromium do Playwright.
  `node render.js entrada.svg saida.png 1500 720`

Paleta (GDD): azul abissal `#183A43`, verde petróleo `#207C79`, âmbar `#D9AA60`, marfim `#F6F0DF`, coral oxidado `#B9654D`.
