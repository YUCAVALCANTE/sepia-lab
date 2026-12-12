# Auditoria de privacidade e segurança

*Dezembro de 2026, versão 1.0.*

## Resumo

O Sepia.lab não coleta nada. Não há conta, servidor próprio, cookies, métricas, anúncios nem chamadas a outros sites. O progresso fica só no navegador de quem joga e pode ser apagado a qualquer momento.

## O que foi verificado

| Item | Resultado | Como foi verificado |
|---|---|---|
| Requisições a terceiros | Nenhuma | Playwright jogando com todas as requisições registradas: todas para a própria origem |
| Fontes externas (Google Fonts) | Removidas; fontes servidas pelo próprio site (licença OFL, em `fontes/LICENSE-*.txt`) | inspeção do `index.html` e do registro de rede |
| Política de segurança de conteúdo (CSP) | Só scripts, estilos, imagens e fontes do próprio site; o único script embutido é liberado por hash; `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` | o próprio teste de acessibilidade precisa desligar a CSP para injetar o axe, o que confirma que ela bloqueia código de fora |
| Referenciador | `no-referrer`: links para fora não revelam de onde a pessoa veio | `index.html` |
| Armazenamento | Uma chave no `localStorage` (`sepia-lab:v1`): idioma, ajustes, progresso, caderno de campo | `js/estado.js` |
| Cookies | Nenhum | registro do navegador |
| Apagar os dados | Botão "Apagar todo o progresso" nos ajustes, com segundo toque para confirmar | `js/app.js` |
| Exportar os dados | O caderno de campo exporta em Markdown | `js/app.js` |
| Áudio e microfone | Só reprodução, sem microfone; o som começa após um gesto da pessoa | `js/audio.js` |
| Execução de código digitado | Não existe: o código das missões é só leitura e representação | `js/missoes/` |
| Conteúdo exibido | Montado com `textContent` e nós DOM (`h()` em `js/ui.js`), sem `innerHTML` com texto variável | revisão do código |
| Funcionamento offline | O service worker só responde a pedidos GET da própria origem | `sw.js` |

## Pessoas menores de idade

Como nada é coletado nem enviado, o jogo pode ser usado em escolas sem cadastro. A única informação guardada (no próprio aparelho) são as respostas e anotações do caderno. Em computadores compartilhados, oriente a usar "Apagar todo o progresso" ao terminar.

## Limites

- O GitHub Pages, que hospeda o jogo, registra acessos (endereço IP, navegador) como qualquer servidor web, segundo a política de privacidade do GitHub. O jogo não tem acesso a esses registros.
- A CSP está numa meta tag, porque o GitHub Pages não permite cabeçalhos próprios. Por isso diretivas como `frame-ancestors` não valem; o risco é baixo porque o jogo não tem login nem ações sensíveis.
- `style-src` permite estilos embutidos (usados nas posições dos gráficos e animações); scripts embutidos continuam bloqueados.

## Como repetir

Com o servidor local rodando (`python3 -m http.server 8765`), o teste de acessibilidade navega por 72 telas; para registrar as requisições, rode um script Playwright com `page.on('request', r => console.log(r.url()))` e confira que todas começam com `http://localhost:8765/`.
