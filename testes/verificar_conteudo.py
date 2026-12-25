"""Confere a estrutura do conteúdo do Sepia.lab antes de publicar.

- conteudo/mundos.json tem os 18 mundos do GDD, numerados de 1 a 18, em 3 eixos de 6;
- toda missão citada num mundo existe em conteudo/missoes/ e aponta de volta para o mundo certo;
- todo texto {pt, en} tem as duas línguas, sem campo vazio;
- cada etapa e cada transferência tem exatamente 3 pistas (pergunta, exemplo parcial, demonstração);
- cada grupo de opções tem exatamente uma resposta certa;
- todo conceito citado por uma missão existe na biblioteca;
- missões do tipo "investigacao": cada atividade é coerente (uma opção certa; campos com resposta;
  ordem embaralhada diferente da certa; ao menos um item certo; ao menos um estado-alvo no controle);
  tabelas com o mesmo número de colunas em todas as linhas;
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

def atividade(a, c):
    if a is None:
        erro(f"{c}: parte sem atividade"); return
    modo = a.get("modo")
    if modo == "escolha":
        if not a.get("previsao"):
            opcoes(a.get("opcoes", []), c)
        elif len(a.get("opcoes", [])) < 2:
            erro(f"{c}: previsão com menos de 2 opções")
    elif modo == "valores":
        for i, campo in enumerate(a.get("campos", [])):
            if "resposta" not in campo:
                erro(f"{c}.campos[{i}]: sem resposta")
            elif "opcoes" in campo and not (0 <= campo["resposta"] < len(campo["opcoes"])):
                erro(f"{c}.campos[{i}]: resposta fora das opções")
        if not a.get("campos"):
            erro(f"{c}: valores sem campos")
    elif modo == "ordenar":
        ids = [it["id"] for it in a.get("itens", [])]
        emb = a.get("embaralhado", list(reversed(ids)))
        if len(ids) < 3 or sorted(emb) != sorted(ids) or emb == ids:
            erro(f"{c}: ordenar precisa de 3+ itens e ordem inicial diferente da certa")
    elif modo == "selecionar":
        if not any(it.get("certo") for it in a.get("itens", [])):
            erro(f"{c}: selecionar sem item certo")
    elif modo == "controle":
        est = a.get("estados", [])
        if not any(e.get("alvo") for e in est):
            erro(f"{c}: controle sem estado-alvo")
        if est and est[a.get("inicial", 0)].get("alvo"):
            erro(f"{c}: controle começa já no alvo")
        for e in est:
            if e.get("visual"):
                visual(e["visual"], c)
    else:
        erro(f"{c}: modo desconhecido {modo}")

def visual(v, c):
    if v.get("tipo") == "tabela":
        n = len(v.get("colunas", []))
        for i, l in enumerate(v.get("linhas", [])):
            if len(l) != n:
                erro(f"{c}: tabela linha {i} tem {len(l)} colunas (esperado {n})")

def etapa_investigacao(e, c):
    for k, p in enumerate(e.get("partes", [e])):
        for v in p.get("visuais", [p["visual"]] if "visual" in p else []):
            visual(v, f"{c}.partes[{k}]")
        atividade(p.get("atividade"), f"{c}.partes[{k}]")

for mid in citadas:
    try:
        d = ler(f"conteudo/missoes/{mid}.json")
    except FileNotFoundError:
        continue
    if d.get("tipo") != "investigacao":
        continue
    for e in d.get("etapas", []):
        etapa_investigacao(e, f"missoes/{mid}.json:{e.get('id')}")
    etapa_investigacao(d.get("transferencia", {}), f"missoes/{mid}.json:transferencia")
    for e in d.get("etapas", []) + [d.get("transferencia", {})]:
        if e.get("fala") and e["fala"].get("quem") not in personagens:
            erro(f"missoes/{mid}.json: personagem desconhecido {e['fala'].get('quem')}")

# Lições curtas: uma por missão, com ideia, exemplo resolvido de 3 passos e pergunta de 3 opções (1 certa).
licoes = ler("conteudo/licoes.json")["licoes"]
textos(licoes, "licoes.json")
for mid in citadas:
    l = licoes.get(mid)
    if not l:
        erro(f"licoes.json: falta a lição de {mid}")
        continue
    if len(l.get("exemplo", {}).get("passos", [])) != 3:
        erro(f"licoes.json:{mid}: o exemplo resolvido precisa de 3 passos")
    ops = l.get("teste", {}).get("opcoes", [])
    if len(ops) != 3:
        erro(f"licoes.json:{mid}: a pergunta precisa de 3 opções")
    opcoes(ops, f"licoes.json:{mid}")
for mid in licoes:
    if mid not in citadas:
        erro(f"licoes.json: lição de missão inexistente {mid}")

sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
basico = set(re.findall(r'"([^"]+)"', sw.split("BASICO")[1].split("];")[0]))
jogo = [p.relative_to(RAIZ).as_posix() for p in list((RAIZ / "js").rglob("*.js")) + list((RAIZ / "conteudo").rglob("*.json")) + list((RAIZ / "css").glob("*.css")) + list((RAIZ / "conteudo").rglob("*.js"))]
# js/vendor/ (biblioteca do Supabase) fica de fora de propósito: só é baixada por quem entra na conta,
# e o service worker a guarda na primeira vez que for usada.
for a in jogo:
    if a not in basico and not a.startswith("js/vendor/"):
        erro(f"sw.js: {a} não está em BASICO (não funcionaria offline)")
for a in basico:
    if a != "./" and not (RAIZ / a).exists():
        erro(f"sw.js: {a} está em BASICO mas não existe")

if erros:
    print("\n".join(erros))
    print(f"\n{len(erros)} problema(s).")
    sys.exit(1)
print(f"Conteúdo ok: {len(licoes)} lições, {len(mundos['mundos'])} mundos, {len(citadas)} missões, {len(bib)} conceitos.")
