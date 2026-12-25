"""Atualiza a lista de arquivos guardados para jogar offline (BASICO em sw.js) e a versão do cache.
Rode depois de acrescentar ou mudar arquivos do jogo: python3 ferramentas/gerar_sw.py"""
import hashlib, json, pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PADROES = ["index.html", "manifest.webmanifest", "css/*.css", "js/*.js", "js/missoes/*.js", "js/avancado/*.js",
           "conteudo/*.json", "conteudo/missoes/*.json", "conteudo/avancado/*.js", "img/icone.svg", "img/pranchas/*.webp", "img/icone-192.png", "fontes/*.woff2"]

def arquivos():
    lista = []
    for p in PADROES:
        lista += sorted(str(f.relative_to(RAIZ)) for f in RAIZ.glob(p))
    return ["./"] + lista

def main():
    lista = arquivos()
    h = hashlib.sha1()
    for f in lista[1:]:
        h.update((RAIZ / f).read_bytes())
    versao = "sepia-lab-" + h.hexdigest()[:10]
    sw = (RAIZ / "sw.js").read_text()
    sw = re.sub(r"const VERSAO = '[^']*';", f"const VERSAO = '{versao}';", sw)
    sw = re.sub(r"const BASICO = \[.*?\];", "const BASICO = " + json.dumps(lista, indent=2, ensure_ascii=False) + ";", sw, flags=re.S)
    (RAIZ / "sw.js").write_text(sw)
    print(f"sw.js: {len(lista)} arquivos, cache {versao}")

if __name__ == "__main__":
    main()
