# Conta opcional (Supabase)

O Sepia.lab usa a mesma conta da Code Fauna que o Coral.py e o Silk.web (mesmo projeto Supabase). Jogar sem conta continua valendo; quem entra tem o progresso salvo na nuvem.

## Para ligar (uma vez, no painel do Supabase)

1. **SQL Editor**: rode [`esquema.sql`](esquema.sql). Ele cria a tabela `progresso_sepia`, em que cada pessoa só lê e grava a própria linha, e libera o código `lab` na tabela `eventos` das métricas anônimas (a tabela e a função `painel` já vêm do `code-fauna-tudo.sql`).
2. **Authentication → URL Configuration → Redirect URLs**: confira se `https://yucavalcante.com/sepia-lab/` é aceito (por exemplo, com `https://yucavalcante.com/**`). Sem isso, o login volta para a página inicial do site em vez do jogo.
3. **Authentication → Sign In / Providers**: o jogo pergunta ao Supabase quais provedores estão ligados (Google, GitHub, Microsoft) e mostra só esses, os mesmos do Coral.py.

## Como funciona

- `js/conta.js` carrega a biblioteca do Supabase (`js/vendor/supabase.js`, versão 2.119.2, MIT, servida pelo próprio site) só quando a pessoa abre "Entrar" ou já tem uma sessão. Quem nunca entra não faz nenhuma requisição para fora.
- Login com PKCE; a volta é para `/sepia-lab/` e o código sai do endereço logo depois.
- A sessão fica na mesma chave do Coral.py e do Silk.web (mesmo domínio): quem já entrou num deles chega conectado.
- Ao entrar, o progresso do navegador é juntado ao da conta (nada se perde) e enviado de volta. Idioma e ajustes ficam no aparelho.
- Sair apaga o progresso deste navegador (pensando em computadores compartilhados). "Baixar meus dados" exporta um JSON; "Apagar minha conta" chama `apagar_minha_conta()`, que apaga a conta em todos os jogos.
- Teste ponta a ponta com o Supabase simulado: `node testes/e2e/conta.cjs`.

## Métricas anônimas

- `js/metricas.js` grava eventos na tabela `eventos` (a mesma dos outros jogos, com `jogo = 'lab'`): início, missão começada e terminada, resposta certa ou errada por etapa (`<mundo>.<etapa>`, com o nível de pista), rodada de revisão e erros de JavaScript.
- Nada de nome, conta, e-mail ou identificador fixo; nada sai no `localhost`, com Não rastrear ou Global Privacy Control ligados, nem com o ajuste "Métricas anônimas" desligado.
- Ninguém lê a tabela pela API. `numeros.html` mostra só os números agregados da função `painel(dias, 'lab')`.
- Teste com o Supabase simulado: `node testes/e2e/metricas.cjs`.

## Certificado do curso com código de validação

- Base comum da Code Fauna (hub: `docs/certificados.md` e `supabase/certificados.sql`). O Sepia.lab está cadastrado em `certificado_cursos` como `lab` (sigla `SPL`): `progresso_sepia.dados.missoes`, contando as missões com `concluida = true`, mínimo 20 (18 principais + 2 integradoras). Ao mudar o número de missões, atualize o `minimo` na mesma entrega.
- `js/conta.js` (`emitirCertificado`) envia o progresso, carrega `/code-fauna/js/vendor/qrcode.js` e `/code-fauna/js/certificado.js` (mesma origem) e chama `emitir_certificado`. A tela é `#/certificado/curso`.
- Os certificados por ato continuam sem código (a base comum tem um certificado por jogo).
- Teste com tudo simulado: `node testes/e2e/certificado-codigo.cjs`.
