# Como contribuir

Obrigado por querer ajudar! *English summary at the end.*

## Achou um erro numa missão?

Abra uma [issue](https://github.com/YUCAVALCANTE/sepia-lab/issues) dizendo a missão, a etapa, o que aconteceu e o que você esperava.

## Mudar ou criar conteúdo

Cada missão é um JSON em `conteudo/missoes/`, e todo texto tem as duas línguas: `{ "pt": "…", "en": "…" }`. O formato completo está em [docs/modelo-de-missao.md](docs/modelo-de-missao.md). Antes de enviar:

```bash
python testes/verificar_conteudo.py
node --test testes/logica.test.mjs
```

Regras que valem para todo conteúdo:

- Dados simulados sempre identificados; dados reais com fonte, licença, período, método, unidades e limitações.
- Nada de vidas, cronômetro ou punição por pedir ajuda.
- Uma conclusão "não sei ainda" ou "não usar o modelo" pode ser a resposta certa.
- Português e inglês equivalentes, inclusive no vocabulário técnico.

## Traduções e acessibilidade

Correções de tradução e relatos de barreiras de acessibilidade são muito bem-vindos.

---

**English:** open an issue for mistakes. Missions are JSON files in `conteudo/missoes/`, every text has `pt` and `en`. Run the two test commands above before opening a pull request.

## Licença das contribuições

Ao contribuir, você concorda que o código entra sob a licença AGPL-3.0 e o conteúdo e a arte sob CC BY-NC-SA 4.0, como o resto do projeto.
