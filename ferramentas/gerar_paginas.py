"""Gera o texto que o Google lê sem JavaScript (padrão docs/seo-dos-jogos.md do hub Code Fauna):
- o bloco entre <!-- seo:inicio --> e <!-- seo:fim --> do index.html (h1, o que o jogo ensina, os mundos);
- os dados estruturados Course entre <!-- ld:inicio --> e <!-- ld:fim -->;
- uma página por mundo em mundos/<slug>/index.html, com a lição curta, os conceitos e um botão para jogar;
- a ementa do curso inteiro em ementa/index.html (atos, mundos, o que se aprende, missões e domínio).

Rode depois de mudar o conteúdo: python3 ferramentas/gerar_paginas.py
O CI roda com --verificar e falha se algo estiver desatualizado."""
import html, json, pathlib, re, sys, unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
URL = "https://yucavalcante.com/sepia-lab/"
ler = lambda p: json.loads((RAIZ / p).read_text(encoding="utf-8"))
e = lambda s: html.escape(str(s), quote=True)

mundos = ler("conteudo/mundos.json")
licoes = ler("conteudo/licoes.json")["licoes"]
bib = {c["id"]: c for c in ler("conteudo/biblioteca.json")["conceitos"]}
missoes = {mid: ler(f"conteudo/missoes/{mid}.json") for w in mundos["mundos"] for mid in w["missoes"]}
eixos = {x["id"]: x for x in mundos["eixos"]}
total_missoes = len(missoes)


def slug(txt):
    t = unicodedata.normalize("NFKD", txt).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


for w in mundos["mundos"]:
    w["slug"] = slug(w["competencia"]["pt"])


def pagina_mundo(i, w):
    eixo = eixos[w["eixo"]]
    m = missoes[w["missoes"][0]]
    extras = [missoes[x] for x in w["missoes"][1:]]
    lic = licoes[m["id"]]
    titulo = f"{w['competencia']['pt']}: aula grátis de {eixo['nome']['pt'].lower()} · Sepia.lab"
    desc = f"Aula grátis e do zero sobre {w['competencia']['pt'].lower()}: {w['conteudos']['pt']} Exemplo resolvido, conceitos e uma investigação para jogar no navegador."
    if len(desc) > 300:
        desc = desc[:297].rsplit(" ", 1)[0] + "…"
    url = f"{URL}mundos/{w['slug']}/"
    ant = mundos["mundos"][i - 1] if i > 0 else None
    prox = mundos["mundos"][i + 1] if i + 1 < len(mundos["mundos"]) else None
    conceitos = "".join(f"<li><b>{e(bib[c]['nome']['pt'])}</b>: {e(bib[c]['def']['pt'])}</li>" for c in m["conceitos"] if c in bib)
    passos = "".join(f"<li>{e(p['pt'])}</li>" for p in lic["exemplo"]["passos"])
    extra = "".join(f"<p>Missão integradora do ato: <a href=\"../../#/missao/{x['id']}\">{e(x['titulo']['pt'])}</a>. {e(x['resumo']['pt'])}</p>" for x in extras)
    nav = (f"<a href=\"../{ant['slug']}/\">← {e(ant['competencia']['pt'])}</a>" if ant else "<span></span>") + \
          (f"<a href=\"../{prox['slug']}/\">{e(prox['competencia']['pt'])} →</a>" if prox else "<span></span>")
    ld = {
        "@context": "https://schema.org", "@type": "LearningResource", "name": titulo, "description": desc, "url": url,
        "inLanguage": "pt-BR", "isAccessibleForFree": True, "educationalLevel": "Iniciante", "learningResourceType": "Aula interativa",
        "teaches": [bib[c]["nome"]["pt"] for c in m["conceitos"] if c in bib],
        "isPartOf": {"@type": "Course", "name": "Sepia.lab: lógica de programação, dados e IA", "url": URL},
    }
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#183A43">
<link rel="icon" href="../../img/icone.svg" type="image/svg+xml">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Sepia.lab">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{URL}img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<link rel="stylesheet" href="../../css/fontes.css">
<link rel="stylesheet" href="../../css/lab.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<header class="topo"><div class="topo-in"><a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">&lt;</span><span class="vt" aria-hidden="true"> Code Fauna</span></a><a class="marca" href="../../"><img src="../../img/icone.svg" alt="" width="40" height="40"><span>Sepia<b>.lab</b></span></a></div></header>
<main class="pagina-mundo largura estreita" id="conteudo">
<p class="kicker"><a href="../../">Sepia.lab</a> · {e(eixo['ato']['pt'])} · Mundo {w['n']:02d} · {e(w['nome'])}</p>
<h1>{e(w['competencia']['pt'])}</h1>
<p class="lead">{e(w['conteudos']['pt'])}</p>
<p><a class="btn grande" href="../../#/missao/{m['id']}">Jogar este mundo grátis</a></p>
<h2>A ideia em poucas palavras</h2>
<p>{e(lic['ideia']['pt'])}</p>
<h2>Exemplo resolvido</h2>
<p><b>{e(lic['exemplo']['situacao']['pt'])}</b></p>
<ol>{passos}</ol>
<p>{e(lic['exemplo']['conclusao']['pt'])}</p>
<h2>Conceitos deste mundo</h2>
<ul>{conceitos}</ul>
<h2>A investigação: {e(m['titulo']['pt'])}</h2>
<p>{e(m['resumo']['pt'])}</p>
<p><b>Pergunta:</b> {e(m['pergunta']['pt'])}</p>
<p><b>Você domina quando consegue:</b> {e(w['dominio']['pt'])}</p>
{extra}
<p><a class="btn" href="../../#/missao/{m['id']}">Começar a investigação ({m['duracao']} min)</a></p>
<nav class="mundo-nav" aria-label="Outros mundos">{nav}</nav>
<p class="small">Sepia.lab é um curso gratuito e open source da Code Fauna para aprender lógica de programação, ciência de dados e inteligência artificial do zero, em português e inglês. <a href="../../ementa/">Ver a ementa completa</a> · <a href="https://yucavalcante.com/code-fauna/">Code Fauna</a> · <a href="https://yucavalcante.com/code-fauna/privacidade/">Privacidade</a> · <a href="https://yucavalcante.com/code-fauna/termos/">Termos de uso</a></p>
</main>
</body>
</html>
"""


def pagina_ementa():
    url = f"{URL}ementa/"
    minutos = sum(m["duracao"] for m in missoes.values())
    titulo = "Ementa do curso de lógica de programação, dados e IA grátis · Sepia.lab"
    desc = (f"Ementa completa do Sepia.lab: {len(mundos['mundos'])} mundos e {total_missoes} missões de lógica de programação, "
            "ciência de dados e inteligência artificial, do zero e grátis, investigando o oceano.")
    corpo = []
    for x in mundos["eixos"]:
        corpo.append(f'<h2>{e(x["ato"]["pt"])}: {e(x["nome"]["pt"])}</h2>')
        for w in (w for w in mundos["mundos"] if w["eixo"] == x["id"]):
            ms = "".join(f'<li><a href="../#/missao/{mid}">{e(missoes[mid]["titulo"]["pt"])}</a> ({missoes[mid]["duracao"]} min)</li>' for mid in w["missoes"])
            corpo.append(f"""<section class="ementa-mundo" aria-labelledby="m{w['n']}">
<h3 id="m{w['n']}">Mundo {w['n']:02d} · {e(w['competencia']['pt'])}</h3>
<p>{e(w['conteudos']['pt'])}</p>
<p><b>Você domina quando consegue:</b> {e(w['dominio']['pt'])}</p>
<p><b>Missões:</b></p><ul>{ms}</ul>
<p class="small"><a href="../mundos/{w['slug']}/">Ler a aula deste mundo</a></p>
</section>""")
    ld = {"@context": "https://schema.org", "@type": "Course", "name": "Sepia.lab: lógica de programação, dados e IA",
          "description": desc, "url": url, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante",
          "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
          "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {w['n']:02d}: {w['competencia']['pt']}", "description": w["conteudos"]["pt"],
                                "url": f"{URL}mundos/{w['slug']}/"} for w in mundos["mundos"]]}
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#183A43">
<link rel="icon" href="../img/icone.svg" type="image/svg+xml">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Sepia.lab">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{URL}img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<link rel="stylesheet" href="../css/fontes.css">
<link rel="stylesheet" href="../css/lab.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<header class="topo"><div class="topo-in"><a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">&lt;</span><span class="vt" aria-hidden="true"> Code Fauna</span></a><a class="marca" href="../"><img src="../img/icone.svg" alt="" width="40" height="40"><span>Sepia<b>.lab</b></span></a></div></header>
<main class="pagina-mundo largura estreita" id="conteudo">
<p class="kicker"><a href="../">Sepia.lab</a> · Ementa</p>
<h1>Ementa do curso de lógica de programação, dados e IA</h1>
<p class="lead">O Sepia.lab é um curso grátis e open source da Code Fauna, em português e inglês. São {len(mundos['mundos'])} mundos e {total_missoes} missões (cerca de {round(minutos / 60)} h de investigação), cada uma com uma lição curta, um exemplo resolvido e uma investigação com dados no Observatório Nereida. Não precisa instalar nada nem saber programar.</p>
<p><b>Para quem é:</b> quem quer começar em tecnologia, estudantes do ensino médio e da graduação, professores e quem quer entender IA de forma crítica. Quem conclui com uma conta recebe certificado com código de validação.</p>
<p><a class="btn grande" href="../">Começar a jogar grátis</a></p>
{chr(10).join(corpo)}
<p><a class="btn" href="../">Começar a jogar grátis</a></p>
<p class="small">Sepia.lab é um curso gratuito e open source da Code Fauna. <a href="https://yucavalcante.com/code-fauna/">Code Fauna</a> · <a href="https://yucavalcante.com/code-fauna/privacidade/">Privacidade</a> · <a href="https://yucavalcante.com/code-fauna/termos/">Termos de uso</a></p>
</main>
</body>
</html>
"""


def bloco_seo():
    linhas = ['<div class="seo-bloco">',
              '<h1>Lógica de programação, dados e IA grátis, jogando</h1>',
              f'<p>O Sepia.lab é um curso grátis para aprender lógica de programação, ciência de dados e inteligência artificial do zero, investigando o oceano. São {len(mundos["mundos"])} mundos e {total_missoes} missões, cada uma com uma lição curta, um exemplo resolvido e uma investigação com dados. Não precisa instalar nada nem saber programar: o código aparece só como apoio.</p>',
              '<p>Para quem quer começar em tecnologia, estudantes do ensino médio e da graduação, professores e quem quer entender IA de forma crítica. Em português e inglês, com certificado.</p>']
    for x in mundos["eixos"]:
        linhas.append(f'<h2>{e(x["ato"]["pt"])}: {e(x["nome"]["pt"])}</h2>')
        linhas.append("<ul>" + "".join(f'<li><a href="mundos/{w["slug"]}/">Mundo {w["n"]:02d} · {e(w["competencia"]["pt"])}</a></li>' for w in mundos["mundos"] if w["eixo"] == x["id"]) + "</ul>")
    linhas.append('<p><a href="ementa/">Ver a ementa completa, com todas as missões</a></p>')
    linhas.append('<p class="carregando">Carregando o observatório…</p>')
    linhas.append("</div>")
    return "\n".join(linhas)


def ld_course():
    d = {
        "@context": "https://schema.org", "@type": "Course",
        "name": "Lógica de programação, dados e IA grátis, jogando · Sepia.lab",
        "description": f"Curso grátis de lógica de programação, ciência de dados e inteligência artificial do zero: {len(mundos['mundos'])} mundos e {total_missoes} missões investigando o oceano, sem instalar nada.",
        "url": URL, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante",
        "teaches": ["lógica de programação", "algoritmos", "ciência de dados", "estatística", "inteligência artificial", "ética em IA"],
        "image": URL + "img/og.png",
        "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
        "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
        "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
        "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": "PT4H"},
        "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {w['n']:02d}: {w['competencia']['pt']}", "description": w["conteudos"]["pt"], "url": f"{URL}mundos/{w['slug']}/"} for w in mundos["mundos"]],
    }
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + "</script>"


def trocar(texto, marca, novo):
    padrao = re.compile(rf"(<!-- {marca}:inicio -->\n).*?(<!-- {marca}:fim -->)", re.S)
    if not padrao.search(texto):
        sys.exit(f"index.html: faltam os marcadores {marca}:inicio / {marca}:fim")
    return padrao.sub(lambda m_: m_.group(1) + novo + "\n" + m_.group(2), texto)


def gerar():
    saida = {}
    idx = (RAIZ / "index.html").read_text(encoding="utf-8")
    idx = trocar(idx, "seo", bloco_seo())
    idx = trocar(idx, "ld", ld_course())
    saida["index.html"] = idx
    for i, w in enumerate(mundos["mundos"]):
        saida[f"mundos/{w['slug']}/index.html"] = pagina_mundo(i, w)
    saida["ementa/index.html"] = pagina_ementa()
    return saida


def main():
    verificar = "--verificar" in sys.argv
    saida = gerar()
    existentes = {p.relative_to(RAIZ).as_posix() for p in (RAIZ / "mundos").glob("*/index.html")} if (RAIZ / "mundos").exists() else set()
    sobrando = existentes - set(saida)
    problemas = [c for c, txt in saida.items() if not (RAIZ / c).exists() or (RAIZ / c).read_text(encoding="utf-8") != txt] + sorted(sobrando)
    if verificar:
        if problemas:
            sys.exit("Páginas desatualizadas (rode python3 ferramentas/gerar_paginas.py): " + ", ".join(problemas))
        print(f"Páginas em dia: index.html, ementa e {len(saida) - 2} mundos.")
        return
    for c, txt in saida.items():
        (RAIZ / c).parent.mkdir(parents=True, exist_ok=True)
        (RAIZ / c).write_text(txt, encoding="utf-8")
    for c in sobrando:
        (RAIZ / c).unlink()
    print(f"index.html, ementa e {len(saida) - 2} páginas de mundo geradas.")
    print(f"  {URL}ementa/")
    for w in mundos["mundos"]:
        print(f"  {URL}mundos/{w['slug']}/")


if __name__ == "__main__":
    main()
