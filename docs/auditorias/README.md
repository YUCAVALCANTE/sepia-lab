# Auditorias do Sepia.lab

*Dezembro de 2026, versão 1.0 (18 mundos).* Cada auditoria diz o que foi verificado, como repetir a verificação, o que foi corrigido e o que ainda depende de pessoas.

| Auditoria | Resultado | Como repetir |
|---|---|---|
| [Acessibilidade](acessibilidade.md) | 72 telas sem violações no axe-core (WCAG 2.0 a 2.2, A e AA), em modo normal, alto contraste e celular | `node testes/e2e/acessibilidade.cjs` |
| [Conteúdo](conteudo.md) | 18 missões, 57 conceitos, tudo em PT e EN; todas as 18 missões jogadas até o fim por robô | `python3 testes/verificar_conteudo.py` e `node testes/e2e/investigacoes.cjs` |
| [Pedagogia](pedagogia.md) | Os 18 critérios de domínio do GDD têm atividade correspondente; [matriz completa](matriz-pedagogica.md) | `python3 ferramentas/gerar_matriz.py` |
| [Desempenho](desempenho.md) | 460 KB comprimidos para jogar tudo offline; nenhum build | ver o script no relatório |
| [Privacidade e segurança](privacidade-e-seguranca.md) | Sem conta, só métricas anônimas e opcionais (desligáveis, respeitam Não rastrear); conta opcional só com progresso; sem cookies; política de segurança de conteúdo | `node testes/e2e/conta.cjs`, `node testes/e2e/metricas.cjs` |

Os testes ponta a ponta precisam de um servidor local na raiz (`python3 -m http.server 8765`) e do Playwright; o de acessibilidade também usa `axe-core` (`npm i --no-save playwright axe-core`). O CI roda os dois a cada envio (`.github/workflows/testes.yml`).

## O que nenhuma auditoria automática substitui

- Testes com pessoas do público-alvo: o critério do GDD para avançar é "entendem o objetivo e as interações".
- Uso real com leitores de tela (NVDA, VoiceOver, TalkBack) e ampliação de 200% e 400%.
- Revisão pedagógica por professores de computação e estatística, e revisão do inglês por falante nativo.
