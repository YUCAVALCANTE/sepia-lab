# Arquitetura

O Sepia.lab é um site estático: HTML, CSS e JavaScript puro em módulos, sem etapa de build, sem dependências e sem servidor. Nada é pedido a outros sites: até as fontes ficam em `fontes/`. Publicado no GitHub Pages em `yucavalcante.com/sepia-lab/`, como o Coral.py e o Silk.web.

## Por que assim

- **Mesma base da coleção.** Coral.py e Silk.web também são estáticos e sem build, o que mantém a manutenção simples e o custo zero.
- **Sem Python no navegador.** Ao contrário do Coral.py, o Sepia.lab não carrega o Pyodide e abre rápido. Nos 18 mundos o código é representação opcional, como diz o GDD. No nível avançado (a Fossa) o jogador escreve no mesmo pseudocódigo do curso, que roda num interpretador próprio (veja "Nível avançado").
- **Conta opcional.** O GDD pede a primeira visita "sem pedir conta": o progresso fica no `localStorage` e ninguém precisa entrar. Quem quiser entra com a conta da Code Fauna (a mesma do Coral.py e do Silk.web, no Supabase) e o progresso vai para a nuvem. Veja [supabase/README.md](../supabase/README.md).
- **Módulos ES em vez de um arquivo único.** O Silk.web tem um `jogo.js` grande e duplicado do Coral.py; aqui o motor foi separado em peças pequenas para que cada tipo de missão possa crescer sem mexer no resto.

## Nível avançado: a Fossa

- `js/avancado/lingua.js` lê o programa, monta a árvore e executa passo a passo, em PT ou EN, sem `eval` e sem acesso à página. Tem limite de passos (laço sem fim para com mensagem), erros com linha, rastro para o "Passo a passo" e tradução para Python.
- `js/avancado/corretor.js` confere cada função por comportamento: casos fixos com nome e casos sorteados na hora, comparados com uma referência que fica no conteúdo. Se o programa erra igual a um erro típico, a pessoa recebe o recado daquele erro. Com `preserva: true` na etapa, ele também acusa a função que altera os dados recebidos.
- `conteudo/avancado/aNN.js` guarda uma missão por arquivo: caso, lição, dados, etapas, pistas, solução, outras soluções aceitas e erros típicos. O código é escrito em português e a versão em inglês sai de `dic`, o dicionário de nomes da missão.
- `js/avancado/fossa.js` desenha o lugar e decide o que abre: a estação abre com a missão principal do mundo dela (feita ou reconhecida no diagnóstico), com trabalho já começado ali ou com o curso concluído.
- O progresso fica em `avancado`, chave separada dentro de `sepia-lab:v1`. Não dá XP, não entra em `mundos.json` nem na conta do certificado. A conta junta aparelho e nuvem (rascunho mais novo vence) e envia no máximo 60 KB de rascunhos, porque a tabela aceita linhas de até 200 mil bytes.

## Estrutura

```
index.html                 página única; carrega js/app.js; política de segurança de conteúdo (CSP)
css/fontes.css             fontes servidas pelo próprio site (Atkinson Hyperlegible, Fraunces, IBM Plex Mono; OFL)
css/lab.css                todo o visual (paleta do GDD, alto contraste, texto maior, movimento reduzido)
js/app.js                  entrada: carrega o conteúdo, aplica ajustes, troca de tela pelo endereço (#/mapa, #/missao/<id>…)
js/i18n.js                 textos fixos da interface em PT e EN; tx() lê textos {pt, en} do conteúdo
js/estado.js               progresso e ajustes no localStorage, com versão e migração; rubrica de níveis 1 a 4;
                           junta o progresso local com o da conta
js/conta.js                conta opcional (Supabase): entrar, sair, sincronizar, baixar dados, apagar conta
js/metricas.js             métricas anônimas e opcionais (tabela eventos, jogo 'lab'); desligadas no localhost,
                           com Não rastrear/GPC ou no ajuste
js/revisao.js              revisão espaçada (caixas de Leitner) e meta da semana
js/conquistas.js           selos por ato e progresso por eixo
js/diagnostico.js          diagnóstico opcional (#/diagnostico): uma pergunta por mundo, marca "já sei"
js/certificado.js          certificado por ato (#/certificado/<eixo>), do curso com código e QR (#/certificado/curso)
                           e portfólio em HTML
js/numeros.js              numeros.html: números agregados e anônimos (função painel do Supabase)
js/vendor/supabase.js      biblioteca do Supabase (MIT), carregada só quando alguém entra
js/ui.js                   peças de tela: h(), ícones, retratos, falas, escolha acessível, figura com tabela
js/grafico.js              gráficos SVG feitos à mão (pontos, dispersão, barras, linha, grade 10×10)
js/audio.js                sons sintetizados com WebAudio: fundo do mar e efeitos, sem arquivos de áudio
js/logica.js               regras de avaliação puras, testadas no Node (sem nada de tela)
js/motor.js                o fluxo de uma missão: abertura → etapas → transferência → caderno → resultado
js/observatorio.js         peças do Observatório Nereida: tubos do mapa, mostradores, frascos dos selos,
                           escotilha da Sepia e instrumentos da bancada
js/oficina.js              tela da oficina livre de cada mundo (#/oficina/<n>): controles, resultado ao vivo,
                           ideias para testar e anotação (sem certo nem errado, sem XP)
js/oficinas.js             as 18 oficinas: controles, cálculo do resultado e ideias, com dados simulados fixos
js/oficina-graficos.js     barras, pontos e séries pequenos das oficinas (decorativos; a leitura em texto diz o mesmo)
js/missoes/*.js            um arquivo por tipo de missão (rota, alarme, distribuicao, lumen, detector)
                           e investigacao.js, o motor genérico que monta missões só a partir do JSON
conteudo/mundos.json       os 18 mundos, 3 eixos e a ordem sugerida das missões
conteudo/missoes/*.json    texto, dados, pistas e respostas de cada missão
conteudo/avancado/a*.js     as 15 missões do nível avançado
conteudo/biblioteca.json   conceitos com definição e exemplo
conteudo/personagens.json  Sepia, Echo, Ada, Marea e Lumen
img/                       ilustrações em SVG (animadas e paradas, geradas por ferramentas/arte) e ícones
fontes/                    arquivos woff2 e licenças
ferramentas/arte/          scripts Python que desenham a Sepia e a cena do observatório
testes/                    verificação do conteúdo (Python), das regras (node --test) e ponta a ponta (testes/e2e)
ferramentas/gerar_sw.py    gera a lista offline do sw.js; gerar_matriz.py gera a matriz pedagógica
supabase/                  SQL da tabela progresso_sepia e instruções
sw.js                      funciona offline depois da primeira visita
```

## Fluxo de uma missão

`motor.js` monta a tela (bancada à esquerda, lateral com pergunta, pistas e registro de ações) e chama `TIPOS[def.tipo].etapa(ctx, etapaDef)` para cada etapa. O tipo de missão só desenha a bancada e chama:

- `ctx.concluir(texto)` quando a etapa é resolvida (registra, dá XP, mostra o botão de seguir);
- `ctx.retorno(tipo, titulo, texto)` para feedback (`ok`, `quase`, `nao`, `info`);
- `ctx.erro(texto)` para registrar um erro (o resultado mostra "o erro que mais ensinou");
- `ctx.previsao(texto)` para guardar uma previsão no caderno de campo;
- `ctx.pistas(lista, aoDemonstrar)` para ligar a demonstração completa à bancada;
- `ctx.log(texto)` para o registro de ações.

## Missões de investigação

As 13 missões criadas para a versão 1.0 usam o tipo `investigacao`. Cada etapa é uma lista de `partes`; cada parte tem visuais e uma atividade, tudo descrito no JSON:

- visuais: `tabela`, `codigo`, `cartoes`, `pontos`, `dispersao`, `barras`, `linha`, `simulacao`;
- atividades: `escolha` (com ou sem previsão), `valores` (campos numéricos com tolerância), `ordenar`, `selecionar` e `controle` (controle deslizante com meta).

Números em texto são localizados (vírgula em PT, ponto em EN). Veja [modelo-de-missao.md](modelo-de-missao.md).

## Som e animação

`js/audio.js` cria o ambiente (água em ondas irregulares, acordes graves que vêm e vão, baleias, sonar e bolhas, com reverberação gerada na hora; nada fica tocando igual o tempo todo) e os efeitos. Só toca depois do primeiro gesto e pausa com a aba oculta. Ambiente e efeitos têm liga/desliga e volume separados nos ajustes, e um botão de som no topo. A Sepia e a cena do observatório são SVGs com animação declarativa; Lumen, Echo, Marea e Ada são SVGs com CSS, e a Lumen muda de expressão com o retorno de cada resposta (`humorLumen`). Com movimento reduzido, entram as versões paradas.

## Progresso e níveis

`estado.js` guarda, por missão, cada etapa resolvida (com o maior nível de pista aberto e se houve demonstração), a transferência, o caderno, as previsões e os erros. O nível segue a rubrica do GDD (cap. 11):

| Nível | Quando |
|---|---|
| 1 · Reconhecer | concluiu as etapas, mas usou alguma demonstração completa |
| 2 · Aplicar | concluiu as etapas sem demonstração |
| 3 · Transferir | e resolveu a transferência sem demonstração |
| 4 · Avaliar | e escolheu a conclusão certa no caderno de campo |

XP: 10 por etapa, 20 pela transferência, 10 pelo caderno, só na primeira vez. XP não libera nada e não certifica domínio.

## Testes

- `node --test testes/avancado.test.mjs`: nível avançado; toda solução passa e todo erro típico falha com o próprio recado, em PT e EN, resposta fixa não engana e o Python gerado dá o mesmo resultado. `node testes/e2e/fossa.cjs` joga as 15 estações no navegador.
- `python testes/verificar_conteudo.py`: estrutura, as duas línguas em todo texto, 3 pistas por etapa, uma resposta certa por grupo, conceitos existentes e lista offline do `sw.js`.
- `node --test testes/logica.test.mjs`: as regras de avaliação e a solubilidade de cada missão (as demonstrações resolvem, os números citados nos textos batem, as metas de limiar são alcançáveis).
- `node testes/e2e/investigacoes.cjs`: joga até o fim cada missão de investigação com as respostas do próprio JSON.
- `node testes/e2e/conta.cjs`: a conta opcional com o Supabase simulado (sem conta, nada sai; login, junção do progresso, saída).
- `node testes/e2e/acessibilidade.cjs`: axe-core em todas as telas, em modo normal, alto contraste e celular.
- Tudo roda no GitHub Actions a cada envio (`.github/workflows/testes.yml`).

Para jogar localmente: `python3 -m http.server` na raiz e abrir `http://localhost:8000` (módulos ES não abrem por `file://`).
