# Auditoria de desempenho

*Dezembro de 2026, versão 1.0.*

## Resumo

O jogo inteiro (18 missões, biblioteca, arte animada, sons e fontes) cabe em **460 KB comprimidos** (1,25 MB sem compressão) em 53 arquivos. Depois da primeira visita, tudo fica guardado e o jogo funciona offline. Não há build, framework nem dependência em tempo de execução.

## Peso por parte (gzip nível 9)

| Parte | Sem compressão | Comprimido | Observação |
|---|---:|---:|---|
| Imagens (`img/`) | 655 KB | 198 KB | SVGs gerados por código; as duas cenas animadas somam 113 KB |
| Conteúdo (`conteudo/`) | 302 KB | 97 KB | 18 missões, biblioteca de 57 conceitos, mundos e personagens |
| Fontes (`fontes/`) | 101 KB | 101 KB | 6 arquivos woff2 (já comprimidos), só o subconjunto latino |
| JavaScript (`js/`) | 148 KB | 50 KB | módulos ES nativos |
| CSS (`css/`) | 40 KB | 9 KB | |

Maiores arquivos: `img/nereida.svg` (254 KB, 61 KB comprimido), `img/sepia.svg` (216 KB, 52 KB), `img/icone-192.png` (44 KB).

## Decisões que mantêm o jogo leve

- **Som sem arquivos de áudio.** O fundo do mar, a baleia, o sonar, as bolhas e as vozes da Lumen são sintetizados com WebAudio (`js/audio.js`). Zero bytes de áudio baixados. O áudio só começa depois do primeiro toque ou tecla, e pausa quando a aba fica oculta.
- **Animação sem JavaScript.** A Sepia (tentáculos, barbatana, ventosas, olho, cromatóforos) e o radar do observatório usam animação SVG declarativa; Lumen, Echo, Marea e Ada usam CSS. O navegador anima sem rodar código do jogo a cada quadro.
- **Um arquivo para dois usos.** O rosto da Sepia nos diálogos é um recorte (`img/sepia.svg#rosto`, elemento `<view>`) do mesmo arquivo do corpo inteiro, que o navegador baixa uma vez só. Isso eliminou dois arquivos (52 KB comprimidos).
- **Movimento reduzido também economiza.** Com o ajuste ligado (ou `prefers-reduced-motion`), o jogo usa as versões paradas, bem menores (`sepia-parada.svg` 34 KB, `nereida-parada.svg` 71 KB).
- **Fontes no próprio site**, só os pesos usados, com `font-display: swap` e pré-carregamento da fonte do texto. Nenhuma conexão extra com outro domínio.
- **Gráficos em SVG desenhados na hora** (`js/grafico.js`) a partir dos dados da missão, sem biblioteca de gráficos.
- **Lista offline gerada por script** (`ferramentas/gerar_sw.py`): a versão do cache é um hash dos arquivos, então uma atualização invalida o cache antigo e nada fica esquecido fora da lista.

## Pontos de atenção

- O conteúdo das missões é carregado ao abrir o mapa. Hoje são 97 KB comprimidos; se o jogo crescer muito (dados reais na Expansão), vale carregar cada missão só ao entrar nela.
- As cenas animadas são os maiores arquivos. Se for preciso reduzir, `ferramentas/arte/sepia.py` e `cena.py` aceitam menos quadros por animação (`QUADROS`).
- Medição feita localmente; o GitHub Pages serve com gzip. Não medimos em celular de entrada com rede 3G real: é um teste que vale fazer com pessoas.

## Como repetir

```bash
python3 ferramentas/gerar_sw.py
python3 - <<'PY'
import gzip, json, re
fs = json.loads(re.search(r'const BASICO = (\[.*?\]);', open('sw.js').read(), re.S).group(1))
fs = sorted({'index.html' if f == './' else f for f in fs})
t = g = 0
for f in fs:
    b = open(f, 'rb').read(); t += len(b); g += len(gzip.compress(b, 9))
print(len(fs), 'arquivos', t // 1024, 'KB', g // 1024, 'KB comprimidos')
PY
```
