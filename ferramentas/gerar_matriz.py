"""Gera docs/auditorias/matriz-pedagogica.md a partir do conteúdo: para cada mundo, a competência e o
critério de domínio do GDD ao lado do que a missão realmente pede (atividades, transferência, conceitos).
Uso: python3 ferramentas/gerar_matriz.py"""
import json, pathlib
RAIZ = pathlib.Path(__file__).resolve().parent.parent
mundos = json.loads((RAIZ / "conteudo/mundos.json").read_text())
bib = {c["id"]: c["nome"]["pt"] for c in json.loads((RAIZ / "conteudo/biblioteca.json").read_text())["conceitos"]}
MODOS = {"escolha": "escolha justificada", "valores": "calcular, rastrear ou classificar", "ordenar": "ordenar", "selecionar": "marcar evidências",
         "controle": "experimentar com controle", "rota": "montar programa", "alarme": "construir regra", "distribuicao": "experimento ao vivo",
         "lumen": "verificar IA", "detector": "ajustar limiar"}

def atividades(etapa, tipo):
    if tipo != "investigacao":
        return [MODOS.get(tipo, tipo)]
    return [MODOS.get(p["atividade"]["modo"], p["atividade"]["modo"]) + (" (com previsão)" if p["atividade"].get("previsao") else "")
            for p in etapa.get("partes", [etapa])]

linhas = ["# Matriz pedagógica", "", "Gerada por `ferramentas/gerar_matriz.py` a partir de `conteudo/`. Não edite à mão.", "",
          "Para cada mundo: o que o GDD pede (competência e critério de domínio) e o que a missão faz o jogador fazer. "
          "Toda missão tem 3 pistas por etapa (pergunta, exemplo parcial, demonstração), uma transferência com caso novo e o caderno de campo com limites.", ""]
eixo_nome = {e["id"]: e["nome"]["pt"] for e in mundos["eixos"]}
atual = None
for w in mundos["mundos"]:
    if w["eixo"] != atual:
        atual = w["eixo"]
        linhas += [f"## {eixo_nome[atual]}", "", "| Mundo | Competência | Critério de domínio (GDD) | Missão | Etapas | Transferência | Conceitos |", "|---|---|---|---|---|---|---|"]
    for mid in w["missoes"]:
        d = json.loads((RAIZ / f"conteudo/missoes/{mid}.json").read_text())
        etapas = "<br>".join(f"{i+1}. {e['titulo']['pt']}: " + ", ".join(atividades(e, d["tipo"])) for i, e in enumerate(d["etapas"]))
        tr = d["transferencia"]
        transf = f"{tr['titulo']['pt']}: " + ", ".join(atividades(tr, d["tipo"]))
        conc = ", ".join(bib.get(c, c) for c in d["conceitos"])
        linhas.append(f"| {w['n']:02d} {w['nome']} | {w['competencia']['pt']} | {w['dominio']['pt']} | {d['titulo']['pt']} ({d.get('duracao', '?')} min) | {etapas} | {transf} | {conc} |")
    if not w["missoes"]:
        linhas.append(f"| {w['n']:02d} {w['nome']} | {w['competencia']['pt']} | {w['dominio']['pt']} | (sem missão) | | | |")
    if w["n"] in (6, 12):
        linhas.append("")
(RAIZ / "docs/auditorias").mkdir(parents=True, exist_ok=True)
(RAIZ / "docs/auditorias/matriz-pedagogica.md").write_text("\n".join(linhas) + "\n")
print("docs/auditorias/matriz-pedagogica.md")
