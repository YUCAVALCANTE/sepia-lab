# Arte do Sepia.lab

As ilustrações são desenhadas por código, para serem reproduzíveis e fáceis de ajustar.

- `sepia.py`: a Sepia (barbatana ondulada calculada a partir do contorno do manto, braços afinando por curvas de Bézier, cromatóforos, pupila em W).
  `python3 sepia.py ../../img/sepia.svg`
- `cena.py`: o estudo visual do Observatório Nereida (domos, sonda Echo, linhas batimétricas, anéis de sonar).
  `python3 cena.py ../../img/nereida.svg --sem-texto` · com título: `python3 cena.py saida.svg [--en]`
- `render.js`: gera PNG a partir de um SVG ou HTML com o Chromium do Playwright.
  `node render.js entrada.svg saida.png 1500 720`

Paleta (GDD): azul abissal `#183A43`, verde petróleo `#207C79`, âmbar `#D9AA60`, marfim `#F6F0DF`, coral oxidado `#B9654D`.
