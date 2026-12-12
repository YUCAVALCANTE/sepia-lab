# Sepia.lab

**Think. Discover. Learn.** Jogo grátis e open source da [Code Fauna](https://yucavalcante.com/code-fauna/) para aprender **lógica de programação, ciência de dados e inteligência artificial** pela investigação, em português e inglês.

![Sepia, a sépia-guia, sobre os domos do Observatório Nereida](img/og.png)

O Observatório Nereida perdeu parte da capacidade de interpretar os sinais do oceano. Com a Sepia, você transforma perguntas em experimentos, dados em evidências e modelos em decisões justificadas. O código aparece só como representação opcional, nunca como barreira: o foco é o método.

*English below.*

## Estado: protótipo

São 18 mundos planejados em três eixos (lógica, dados e IA). O protótipo tem **5 missões jogáveis**, todas com dados simulados, pistas em três níveis, uma etapa de transferência e o caderno de campo:

| | Missão | Mundo | O que se aprende |
|---|---|---|---|
| 1 | Acordar a Echo | 01 · Signal | sequência, previsão e regra geral com repetição |
| 2 | O alarme que não dispara | 03 · Gates | condições, `<` x `≤`, casos-limite, E/OU |
| 3 | A média que esconde o problema | 09 · Distribution | média, mediana e valores extremos |
| 4 | Previsão ou invenção | 10 · Patterns | associação x causalidade, verificar uma IA generativa |
| 5 | Um detector aparentemente perfeito | 16 · Validation | matriz de confusão, acurácia, recall, precisão, limiar |

Por que 5 e não 3: veja [docs/avaliacao-do-prototipo.md](docs/avaliacao-do-prototipo.md).

## Como se joga

- **Observar, prever, experimentar, interpretar, revisar.** Antes de rodar ou revelar, você prevê.
- **Pistas em 3 níveis**: pergunta orientadora, exemplo parcial e demonstração completa. A demonstração não conta como domínio: a transferência confirma depois.
- **Níveis por missão** (rubrica do GDD): reconhecer, aplicar, transferir, avaliar. XP mostra atividade e não libera nada.
- **Caderno de campo** com previsões, conclusões e limites de cada investigação, exportável em Markdown.
- **Biblioteca de conceitos** sempre à mão.
- Sem conta, sem vidas, sem cronômetro, sem ranking. O progresso fica no seu navegador.
- Acessível: teclado em tudo, tabela para todo gráfico, texto maior, alto contraste, movimento reduzido, nada depende só de cor ou som. Meta WCAG 2.2 AA, ainda sem auditoria ([docs/acessibilidade.md](docs/acessibilidade.md)).
- Funciona offline depois da primeira visita.

## Rodar localmente

```bash
python3 -m http.server
# abra http://localhost:8000
```

Testes:

```bash
python testes/verificar_conteudo.py
node --test testes/logica.test.mjs
```

## Documentação

- [Arquitetura](docs/arquitetura.md) · [Modelo de missão](docs/modelo-de-missao.md) · [Acessibilidade](docs/acessibilidade.md) · [Roadmap](docs/roadmap.md)
- O GDD e o documento mestre da Code Fauna ficam no [hub da coleção](https://github.com/YUCAVALCANTE/code-fauna).
- As ilustrações são geradas por código em [ferramentas/arte](ferramentas/arte) (`python3 sepia.py img/sepia.svg`).

## Licença

- Código: [AGPL-3.0](LICENSE). Pode estudar, modificar e redistribuir, mas quem publicar uma cópia ou versão modificada, mesmo só hospedando num site, precisa manter o código aberto sob a mesma licença.
- Conteúdo (`conteudo/`) e arte original (`img/`): [CC BY-NC-SA 4.0](conteudo/LICENSE). Use em aulas e projetos sem fins lucrativos, citando a fonte. Uso comercial não é permitido.
- Nomes e logos da Code Fauna e do Sepia.lab: [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md).
- Versões publicadas até 12/12/2026 seguem sob MIT e CC BY 4.0 ([decisão 0009](https://github.com/YUCAVALCANTE/code-fauna/blob/main/decisoes/0009-licencas-da-colecao.md)).

O jogo não é uma certificação profissional.

---

## English

**Sepia.lab** is a free, open-source Code Fauna game for learning programming logic, data science and AI through investigation, in Portuguese and English. Sepia the cuttlefish guides you through the Nereida undersea observatory, where questions become experiments, data becomes evidence and models become justified decisions.

This is the **prototype**: 5 playable missions (worlds 01, 03, 09, 10 and 16 of 18 planned), each with three-level hints, a transfer step and a field notebook. No account, no lives, no timer; progress stays in your browser. Keyboard-accessible, every chart has a table, and nothing depends on colour or sound alone.

Run locally with `python3 -m http.server`. Code is AGPL-3.0; content and art are CC BY-NC-SA 4.0 (no commercial use); names and logos follow the [trademark policy](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md).
