# Roadmap

Etapas do GDD (cap. 13), com o que já existe neste repositório.

## Protótipo (concluído)

- [x] Motor de missão: abertura, etapas, transferência, caderno de campo e resultado
- [x] Pistas em três níveis; demonstração completa não conta como domínio
- [x] Rubrica de níveis 1 a 4 e XP sem efeito de desbloqueio
- [x] Mapa dos 18 mundos, com os não construídos mostrando competência, conteúdos e critério de domínio
- [x] Caderno de campo geral com exportação em Markdown
- [x] Biblioteca de conceitos com busca
- [x] PT e EN em tudo; ajustes de acessibilidade; funciona offline
- [x] 5 missões: Acordar a Echo (01), O alarme que não dispara (03), A média que esconde o problema (09), Previsão ou invenção (10), Um detector aparentemente perfeito (16)
- [ ] Testes com pessoas (critério para avançar: entendem objetivo e interações)
- [x] Publicar em `yucavalcante.com/sepia-lab/` e trocar "Em breve" por "Jogar" no hub e no site

## MVP e Versão 1 (dezembro de 2026)

O MVP pedia seis mundos centrais; a versão 1.0 foi direto aos dezoito.

- [x] Os 18 mundos jogáveis, um por competência do GDD, nos Atos I a IV
- [x] Mundo 08 · Cleaning: registros com ausentes, duplicados, unidades e chaves, registrando cada decisão
- [x] Mundo 13 · Learning: decidir se a IA é necessária; regras fixas x aprendizado
- [x] Projeto final Operação Nereida (cap. 12), no mundo 18, com as 5 entregas: problema, dados, experimento com teste reservado, avaliação e recomendação
- [x] Missões integradoras: o protocolo de mergulho (Ato I, mundo 06) e maré de evidências (Ato II, mundo 12, em que "evidência insuficiente" pode ser a resposta certa)
- [x] Motor genérico de investigação (`js/missoes/investigacao.js`): missões novas são só JSON
- [x] Biblioteca com 57 conceitos
- [x] Sons do fundo do mar sintetizados e personagens animados, com ajustes próprios
- [x] Fontes no próprio site e política de segurança de conteúdo
- [x] Auditorias automáticas de acessibilidade, conteúdo, pedagogia, desempenho e privacidade ([docs/auditorias](auditorias/README.md)), com testes ponta a ponta no CI
- [x] Revisão espaçada (caixas de Leitner) e meta semanal opcional
- [x] Diagnóstico opcional que marca mundos como "já sei" sem pular a revisão dos conceitos
- [x] Lição curta com exemplo resolvido antes de cada investigação
- [x] Selos por ato, certificado por ato e portfólio exportável
- [x] Métricas anônimas e opcionais com números abertos (`numeros.html`)
- [x] Oficinas livres por mundo, além da investigação: 18 instrumentos sem certo nem errado, com ideias opcionais para testar e anotação no caderno
- [ ] Revisão pedagógica por professores e testes de usabilidade e com leitores de tela, com pessoas

## Expansão

Desafios com dados públicos reais (com fonte, licença e limitações documentadas), estudos avançados (as 15 estações da Fossa já saíram) e integração opcional com a Code Fauna (Coral.py para executar em Python o que foi entendido aqui).

## Decisões em aberto (GDD, cap. 13)

Público prioritário e faixa etária; quantidade final de lições; desenho de certificação; fontes reais autorizadas; métricas e limiares de domínio.
