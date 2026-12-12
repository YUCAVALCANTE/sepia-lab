# Auditoria de privacidade e segurança

*Dezembro de 2026, versão 1.0.*

## Resumo

Quem joga sem conta não tem nada pessoal enviado a ninguém: não há cookies, anúncios nem rastreadores, e o progresso fica só no navegador. O jogo grava **métricas anônimas e opcionais** (em que missão as pessoas param, que etapas mais confundem), sem nome, conta ou identificador, que podem ser desligadas nos ajustes e não saem com Não rastrear ligado; os números agregados ficam abertos em `numeros.html`. A conta é **opcional** (a mesma da Code Fauna, usada pelo Coral.py e pelo Silk.web): quem entra com Google, GitHub ou Microsoft tem o progresso guardado no Supabase, pode baixar os dados e apagar a conta quando quiser.

## O que foi verificado

| Item | Resultado | Como foi verificado |
|---|---|---|
| Requisições a terceiros sem conta | Só os eventos anônimos das métricas, para o Supabase da Code Fauna. No `localhost`, com o ajuste desligado ou com Não rastrear/GPC, nenhuma | `testes/e2e/conta.cjs` (caso 1) e `testes/e2e/metricas.cjs` |
| Métricas anônimas | Cada evento leva só jogo, tipo, idioma, missão, etapa, acerto e um detalhe curto (nível de pista, placar da revisão, mensagem de erro de JavaScript). Sem identificador fixo, sem cookies; a tabela aceita só inserção pela API e os números saem agregados pela função `painel` | `js/metricas.js`, `supabase/esquema.sql`, `testes/e2e/metricas.cjs` |
| Conta opcional | Biblioteca do Supabase servida pelo próprio site e carregada só ao abrir "Entrar" ou com sessão guardada; login com PKCE; o código sai do endereço logo após a volta | `js/conta.js`, `testes/e2e/conta.cjs` |
| Dados na nuvem | Só o progresso (missões, caderno, notas, XP); idioma e ajustes ficam no aparelho. Regras de acesso no banco: cada pessoa só lê e grava a própria linha | `supabase/esquema.sql` |
| Sair e apagar a conta | Sair apaga o progresso do navegador; "Apagar minha conta" remove a conta e o progresso de todos os jogos; "Baixar meus dados" exporta JSON | `js/conta.js` |
| Fontes externas (Google Fonts) | Removidas; fontes servidas pelo próprio site (licença OFL, em `fontes/LICENSE-*.txt`) | inspeção do `index.html` e do registro de rede |
| Política de segurança de conteúdo (CSP) | Só scripts, estilos, imagens e fontes do próprio site; conexões só com o próprio site e com o Supabase da Code Fauna; o único script embutido é liberado por hash; `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` | o próprio teste de acessibilidade precisa desligar a CSP para injetar o axe, o que confirma que ela bloqueia código de fora |
| Referenciador | `no-referrer`: links para fora não revelam de onde a pessoa veio | `index.html` |
| Armazenamento | Uma chave no `localStorage` (`sepia-lab:v1`): idioma, ajustes, progresso, caderno de campo. Com conta, também a sessão do Supabase (a mesma chave do Coral.py e do Silk.web) | `js/estado.js`, `js/conta.js` |
| Cookies | Nenhum | registro do navegador |
| Apagar os dados | Botão "Apagar todo o progresso" nos ajustes, com segundo toque para confirmar | `js/app.js` |
| Exportar os dados | O caderno de campo exporta em Markdown e o portfólio em uma página HTML sem scripts, gerada no próprio navegador | `js/app.js`, `js/certificado.js` |
| Nome no certificado | Nos certificados de ato (sem código), opcional e guardado só nos ajustes do aparelho. No certificado do curso com código, a pessoa escolhe o nome e ele vai para a tabela `certificados` do Supabase da Code Fauna; o validador público mostra só nome, curso e data, nunca e-mail | `js/certificado.js`, `testes/e2e/marcos.cjs`, `testes/e2e/certificado-codigo.cjs` |
| Certificado com código | Só quem está logado e tem as 20 missões salvas na conta emite; quem confere é o banco (`emitir_certificado`, base comum do hub). Apagar a conta apaga o certificado, e o código deixa de validar | `js/conta.js`, `docs/certificados.md` do hub |
| Áudio e microfone | Só reprodução, sem microfone; o som começa após um gesto da pessoa | `js/audio.js` |
| Execução de código digitado | Não existe: o código das missões é só leitura e representação | `js/missoes/` |
| Conteúdo exibido | Montado com `textContent` e nós DOM (`h()` em `js/ui.js`), sem `innerHTML` com texto variável | revisão do código |
| Funcionamento offline | O service worker só responde a pedidos GET da própria origem | `sw.js` |

## Pessoas menores de idade

Sem conta, nada pessoal é coletado, e o jogo pode ser usado em escolas sem cadastro. As métricas anônimas não identificam ninguém; se a escola preferir, basta desligá-las nos ajustes ou ligar o Não rastrear do navegador. A única informação guardada (no próprio aparelho) são as respostas e anotações do caderno. Em computadores compartilhados, oriente a usar "Apagar todo o progresso" ao terminar.

## Limites

- Quem entra com conta tem nome e e-mail (enviados pelo provedor) guardados no Supabase, que hospeda o banco da Code Fauna, segundo a política de privacidade do Supabase. A chave usada no navegador é a "publishable"; a proteção vem das regras de acesso do banco.
- O GitHub Pages, que hospeda o jogo, registra acessos (endereço IP, navegador) como qualquer servidor web, segundo a política de privacidade do GitHub. O jogo não tem acesso a esses registros.
- A CSP está numa meta tag, porque o GitHub Pages não permite cabeçalhos próprios. Por isso diretivas como `frame-ancestors` não valem; o risco é baixo porque o jogo não tem login nem ações sensíveis.
- `style-src` permite estilos embutidos (usados nas posições dos gráficos e animações); scripts embutidos continuam bloqueados.

## Como repetir

Com o servidor local rodando (`python3 -m http.server 8765`), o teste de acessibilidade navega por 72 telas; para registrar as requisições, rode um script Playwright com `page.on('request', r => console.log(r.url()))` e confira que todas começam com `http://localhost:8765/`.
