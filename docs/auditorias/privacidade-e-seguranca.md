# Auditoria de privacidade e segurança

*Dezembro de 2026, versão 1.0.*

## Resumo

Quem joga sem conta não envia nada a ninguém: não há cookies, métricas, anúncios nem chamadas a outros sites, e o progresso fica só no navegador. A conta é **opcional** (a mesma da Code Fauna, usada pelo Coral.py e pelo Silk.web): quem entra com Google, GitHub ou Microsoft tem o progresso guardado no Supabase, pode baixar os dados e apagar a conta quando quiser.

## O que foi verificado

| Item | Resultado | Como foi verificado |
|---|---|---|
| Requisições a terceiros sem conta | Nenhuma | Playwright jogando com todas as requisições registradas: todas para a própria origem (`testes/e2e/conta.cjs`, caso 1) |
| Conta opcional | Biblioteca do Supabase servida pelo próprio site e carregada só ao abrir "Entrar" ou com sessão guardada; login com PKCE; o código sai do endereço logo após a volta | `js/conta.js`, `testes/e2e/conta.cjs` |
| Dados na nuvem | Só o progresso (missões, caderno, notas, XP); idioma e ajustes ficam no aparelho. Regras de acesso no banco: cada pessoa só lê e grava a própria linha | `supabase/esquema.sql` |
| Sair e apagar a conta | Sair apaga o progresso do navegador; "Apagar minha conta" remove a conta e o progresso de todos os jogos; "Baixar meus dados" exporta JSON | `js/conta.js` |
| Fontes externas (Google Fonts) | Removidas; fontes servidas pelo próprio site (licença OFL, em `fontes/LICENSE-*.txt`) | inspeção do `index.html` e do registro de rede |
| Política de segurança de conteúdo (CSP) | Só scripts, estilos, imagens e fontes do próprio site; conexões só com o próprio site e com o Supabase da Code Fauna; o único script embutido é liberado por hash; `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` | o próprio teste de acessibilidade precisa desligar a CSP para injetar o axe, o que confirma que ela bloqueia código de fora |
| Referenciador | `no-referrer`: links para fora não revelam de onde a pessoa veio | `index.html` |
| Armazenamento | Uma chave no `localStorage` (`sepia-lab:v1`): idioma, ajustes, progresso, caderno de campo. Com conta, também a sessão do Supabase (a mesma chave do Coral.py e do Silk.web) | `js/estado.js`, `js/conta.js` |
| Cookies | Nenhum | registro do navegador |
| Apagar os dados | Botão "Apagar todo o progresso" nos ajustes, com segundo toque para confirmar | `js/app.js` |
| Exportar os dados | O caderno de campo exporta em Markdown | `js/app.js` |
| Áudio e microfone | Só reprodução, sem microfone; o som começa após um gesto da pessoa | `js/audio.js` |
| Execução de código digitado | Não existe: o código das missões é só leitura e representação | `js/missoes/` |
| Conteúdo exibido | Montado com `textContent` e nós DOM (`h()` em `js/ui.js`), sem `innerHTML` com texto variável | revisão do código |
| Funcionamento offline | O service worker só responde a pedidos GET da própria origem | `sw.js` |

## Pessoas menores de idade

Sem conta, nada é coletado nem enviado, e o jogo pode ser usado em escolas sem cadastro. A única informação guardada (no próprio aparelho) são as respostas e anotações do caderno. Em computadores compartilhados, oriente a usar "Apagar todo o progresso" ao terminar.

## Limites

- Quem entra com conta tem nome e e-mail (enviados pelo provedor) guardados no Supabase, que hospeda o banco da Code Fauna, segundo a política de privacidade do Supabase. A chave usada no navegador é a "publishable"; a proteção vem das regras de acesso do banco.
- O GitHub Pages, que hospeda o jogo, registra acessos (endereço IP, navegador) como qualquer servidor web, segundo a política de privacidade do GitHub. O jogo não tem acesso a esses registros.
- A CSP está numa meta tag, porque o GitHub Pages não permite cabeçalhos próprios. Por isso diretivas como `frame-ancestors` não valem; o risco é baixo porque o jogo não tem login nem ações sensíveis.
- `style-src` permite estilos embutidos (usados nas posições dos gráficos e animações); scripts embutidos continuam bloqueados.

## Como repetir

Com o servidor local rodando (`python3 -m http.server 8765`), o teste de acessibilidade navega por 72 telas; para registrar as requisições, rode um script Playwright com `page.on('request', r => console.log(r.url()))` e confira que todas começam com `http://localhost:8765/`.
