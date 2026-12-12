"""Confere a estrutura do conteúdo do Sepia.lab antes de publicar.

- conteudo/mundos.json tem os 18 mundos do GDD, numerados de 1 a 18, em 3 eixos de 6;
- toda missão citada num mundo existe em conteudo/missoes/ e aponta de volta para o mundo certo;
- todo texto {pt, en} tem as duas línguas, sem campo vazio;
- cada etapa e cada transferência tem exatamente 3 pistas (pergunta, exemplo parcial, demonstração);
- cada grupo de opções tem exatamente uma resposta certa;
- todo conceito citado por uma missão existe na biblioteca;
- todo arquivo do jogo está na lista BASICO do sw.js (para funcionar offline).

Uso: python testes/verificar_conteudo.py
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
erros = []

def erro(msg):
    erros.append(msg)

def ler(p):
    return json.loads((RAIZ / p).read_text(encoding="utf-8"))

def textos(no, caminho):
    """Procura objetos {pt, en} e confere as duas línguas."""
    if isinstance(no, dict):
        chaves = set(no)
        if "pt" in chaves or "en" in chaves:
            for l in ("pt", "en"):
                if not isinstance(no.get(l), str) or not no[l].strip():
                    erro(f"{caminho}: falta texto em '{l}'")
            return
        for k, v in no.items():
            textos(v, f"{caminho}.{k}")
    elif isinstance(no, list):
        for i, v in enumerate(no):
            textos(v, f"{caminho}[{i}]")

def opcoes(lista, caminho):
    certas = sum(1 for o in lista if o.get("ok"))
    if certas != 1:
        erro(f"{caminho}: {certas} opções certas (deve haver exatamente 1)")

def pistas(no, caminho):
    if len(no.get("pistas", [])) != 3:
        erro(f"{caminho}: precisa de 3 pistas")

mundos = ler("conteudo/mundos.json")
bib = {c["id"] for c in ler("conteudo/biblioteca.json")["conceitos"]}
personagens = set(ler("conteudo/personagens.json"))
textos(mundos, "mundos.json")
textos(ler("conteudo/biblioteca.json"), "biblioteca.json")
textos(ler("conteudo/personagens.json"), "personagens.json")

ns = [m["n"] for m in mundos["mundos"]]
if ns != list(range(1, 19)):
    erro("mundos.json: os mundos devem ser 1 a 18, em ordem")
for eixo in ("logica", "dados", "ia"):
    if sum(1 for m in mundos["mundos"] if m["eixo"] == eixo) != 6:
        erro(f"mundos.json: o eixo {eixo} deve ter 6 mundos")

citadas = {}
for m in mundos["mundos"]:
    for mid in m["missoes"]:
        citadas[mid] = m["n"]
for mid in mundos["ordemSugerida"]:
    if mid not in citadas:
        erro(f"ordemSugerida: {mid} não está em nenhum mundo")

arquivos_missao = {p.stem for p in (RAIZ / "conteudo/missoes").glob("*.json")}
if arquivos_missao != set(citadas):
    erro(f"missões sem mundo ou mundo sem arquivo: {sorted(arquivos_missao ^ set(citadas))}")

for mid, n in citadas.items():
    try:
        d = ler(f"conteudo/missoes/{mid}.json")
    except FileNotFoundError:
        continue
    c = f"missoes/{mid}.json"
    textos(d, c)
    if d.get("id") != mid:
        erro(f"{c}: id diferente do nome do arquivo")
    if d.get("mundo") != n:
        erro(f"{c}: mundo {d.get('mundo')} mas está listada no mundo {n}")
    for campo in ("titulo", "resumo", "pergunta", "abertura", "etapas", "transferencia", "caderno", "fecho", "conceitos", "tipo"):
        if campo not in d:
            erro(f"{c}: falta '{campo}'")
    for f in d.get("abertura", []) + [d.get("fecho", {})]:
        if f.get("quem") not in personagens:
            erro(f"{c}: personagem desconhecido {f.get('quem')}")
    for cid in d.get("conceitos", []):
        if cid not in bib:
            erro(f"{c}: conceito '{cid}' não existe na biblioteca")
    for e in d.get("etapas", []):
        pistas(e, f"{c}:{e.get('id')}")
        if "opcoes" in e:
            opcoes(e["opcoes"], f"{c}:{e['id']}")
    t = d.get("transferencia", {})
    pistas(t, f"{c}:transferencia")
    if "opcoes" in t:
        opcoes(t["opcoes"], f"{c}:transferencia")
    for i, it in enumerate(t.get("itens", [])):
        opcoes(it["opcoes"], f"{c}:transferencia.itens[{i}]")
    opcoes(d.get("caderno", {}).get("opcoes", []), f"{c}:caderno")

sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
basico = set(re.findall(r'"([^"]+)"', sw.split("BASICO")[1].split("];")[0]))
jogo = [p.relative_to(RAIZ).as_posix() for p in list((RAIZ / "js").rglob("*.js")) + list((RAIZ / "conteudo").rglob("*.json")) + list((RAIZ / "css").glob("*.css"))]
for a in jogo:
    if a not in basico:
        erro(f"sw.js: {a} não está em BASICO (não funcionaria offline)")
for a in basico:
    if a != "./" and not (RAIZ / a).exists():
        erro(f"sw.js: {a} está em BASICO mas não existe")

if erros:
    print("\n".join(erros))
    print(f"\n{len(erros)} problema(s).")
    sys.exit(1)
print(f"Conteúdo ok: {len(mundos['mundos'])} mundos, {len(citadas)} missões, {len(bib)} conceitos.")
