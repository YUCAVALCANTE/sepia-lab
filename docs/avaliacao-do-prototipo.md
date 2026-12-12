# Avaliação do protótipo: as 3 missões bastam?

*Dezembro de 2026. Referência: GDD do Sepia.lab v1.0, capítulos 4, 9, 11 e 13.*

## O que o GDD propõe

O capítulo 13 define o protótipo como "uma missão lógica, uma de dados e uma de IA com dados simulados e feedback", com o critério "usuários entendem objetivo e interações". O capítulo 9 descreve quatro missões demonstrativas (A, B, C e D).

## O que as três missões cobrem bem

| Missão | Eixo | Equívoco que ataca | Por que vale a pena |
|---|---|---|---|
| A · O alarme que não dispara | Lógica | `<` contra `≤` no caso-limite | Erro real, pequeno e muito comum; ensina a testar a fronteira, não a decorar sinais. |
| B · A média que esconde o problema | Dados | Média como "típico" com valor extremo | Mostra que escolher a medida é uma decisão, e que apagar o extremo apaga evidência. |
| C · Um detector aparentemente perfeito | IA | Acurácia alta com classe rara | Ensina que a métrica depende do custo do erro, coração da avaliação de modelos. |

As três são boas escolhas: cada uma tem um erro de raciocínio claro, uma interação que deixa o erro visível e uma conclusão que se transfere.

## O que falta para o protótipo testar a proposta de verdade

1. **Uma porta de entrada (Mundo 01 · Signal).** A missão A começa no Mundo 03. Sem uma missão curta antes, o primeiro contato já exige ler regras, e a narrativa (Nereida, Sepia, Echo) não tem onde nascer. Acrescentamos **"Acordar a Echo"**: montar a rota da sonda com cartões, prever onde ela termina e generalizar com repetição. Ela também ensina a interface (prever, testar, pistas, registro) antes das missões mais densas.

2. **Transferência dentro de cada missão.** O GDD diz que "a demonstração não conta como domínio; uma missão equivalente confirma a aprendizagem depois" (cap. 4) e que o nível 3 da rubrica é "transferir" (cap. 11). Sem uma etapa de transferência, o protótipo só mede acertos no exemplo visto. Cada missão agora termina com um caso novo: rota de 6 pontos testada em rotas ocultas, protocolo com duas condições, dois conjuntos de dados diferentes, outra afirmação da Lumen, e o mesmo detector com o custo invertido.

3. **A missão D (Lumen), o diferencial do jogo.** A IA generativa falível é o que separa o Sepia.lab do Coral.py e de cursos comuns de dados. Um protótipo sem a Lumen não testa o pilar "Responsabilidade". Acrescentamos **"Previsão ou invenção"**, no Mundo 10 (Patterns): separar o que os dados mostram do que foi inventado, pedir evidências à Ada e reescrever a conclusão de forma proporcional.

4. **Caderno de campo com limites.** Cada missão termina registrando a conclusão e, separadamente, os limites dela (amostra pequena, dados simulados, limiar escolhido nos mesmos dados). Isso materializa o nível 4 da rubrica ("avaliar") e a regra de conclusão do capítulo 12.

## Resultado

O protótipo passa de 3 para **5 missões**, todas com transferência e caderno, e quatro delas caem em mundos do MVP (01, 03, 09 e 16; a Lumen fica no 10):

| Ordem | Missão | Mundo | Tempo |
|---|---|---|---|
| 1 | Acordar a Echo | 01 · Signal | ~6 min |
| 2 | O alarme que não dispara | 03 · Gates | ~7 min |
| 3 | A média que esconde o problema | 09 · Distribution | ~7 min |
| 4 | Previsão ou invenção | 10 · Patterns | ~8 min |
| 5 | Um detector aparentemente perfeito | 16 · Validation | ~8 min |

Total de ~36 minutos, dentro do formato de sessões de 5 a 15 minutos por missão (GDD, Dimensões).

A mudança de escopo está registrada no hub da Code Fauna em `decisoes/0004-prototipo-do-sepia-lab.md`.

## O que observar nos testes com pessoas

- Entendem o objetivo de cada etapa sem ajuda? (critério do GDD para avançar do protótipo)
- Quantas pessoas abrem a demonstração completa, e em qual etapa?
- A transferência é resolvida sem demonstração? Esse é o melhor sinal de aprendizagem.
- Na missão da Lumen, as pessoas passam a desconfiar de "com certeza"? A escolha do caderno de campo dá uma pista.
- Alguma interação depende de arrastar, de cor ou de som? Não deveria (ver `acessibilidade.md`).
