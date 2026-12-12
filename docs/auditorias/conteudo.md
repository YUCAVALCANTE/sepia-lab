# Auditoria de conteúdo

## Verificações automáticas (`testes/verificar_conteudo.py`)

- 18 mundos numerados de 1 a 18, 6 por eixo; cada mundo tem uma missão e cada missão aponta de volta para o mundo certo.
- Todo texto existe em português e em inglês, sem campo vazio.
- Toda etapa e toda transferência têm exatamente 3 pistas (pergunta orientadora, exemplo parcial, demonstração).
- Todo grupo de opções tem exatamente uma resposta certa; previsões têm pelo menos duas opções.
- Missões do tipo investigação: campos com resposta definida; ordenações que não começam já na ordem certa; marcações com ao menos um item certo; controles com estado-alvo e que não começam nele; tabelas com o mesmo número de colunas em todas as linhas.
- Todo conceito citado existe na biblioteca (57 conceitos); todo arquivo do jogo está na lista offline.

## Solubilidade (`testes/e2e/investigacoes.cjs`)

Um robô joga as 13 missões do tipo investigação até o fim, digitando e escolhendo as respostas que estão no próprio JSON, e confere que cada parte é aceita e que a missão termina como concluída. As 5 missões do protótipo têm teste equivalente nas regras de `testes/logica.test.mjs`. **Resultado: 18 de 18 concluídas, sem erros no console.**

## Conferência manual dos números

Todas as contas das respostas foram refeitas à mão, por exemplo: média limpa (21,5 + 26 + 4,2) / 3 ≈ 17,23 °C; 78,8 °F = 26 °C; P(cardume | alerta) = 36/52 ≈ 69,2%; MAE da referência 20/6 ≈ 3,33 e do modelo 10/6 ≈ 1,67; distâncias padronizadas do Mundo 15 (A–B 0,60; A–C 0,03 e 0,07); neurônio com soma −1,5 e saída 0; laço da bateria com 5 ciclos e carga final 25.

## Regras do GDD

- **Dados simulados identificados:** todas as 18 missões marcam `simulado` e as figuras levam a legenda "Dados simulados". Nenhum valor é atribuído a instituição real. A única referência a um número do mundo real é proposital: os "11.034 m" que a Lumen inventa no Mundo 17 são a profundidade de outra fossa famosa, para mostrar que um número provável num texto não é uma medida.
- **A resposta certa nem sempre é a dramática:** "evidência insuficiente" (Mundo 12), "não usar IA" (Mundo 13), "não usar o modelo ainda" (Mundo 14) e "não implantar agora" (Mundo 18) são respostas corretas.
- **Papéis dos personagens:** a Sepia pergunta e não entrega respostas; a Lumen é útil e falível (erra em 7 das 18 missões, sempre de um jeito instrutivo); a Marea desafia conclusões apressadas; a Ada cuida da procedência.
- **Sem pressa artificial:** nenhuma missão tem cronômetro, vidas ou punição por pedir pista.

## Pendências

- Revisão do inglês por falante nativo.
- Revisão técnica por especialistas (estatística, aprendizado de máquina, ética de IA).
