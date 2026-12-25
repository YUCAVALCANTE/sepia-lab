// Mundo 17 · descida do gradiente escrita à mão e uma rede de dois neurônios escondidos.
const DIAS = [[1, 5.1], [2, 6.9], [3, 9.2], [4, 10.8], [5, 13.1]];
const mse = (d, w, b) => d.reduce((s, [x, y]) => s + (w * x + b - y) ** 2, 0) / d.length;
const otimo = d => { const n = d.length, mx = d.reduce((s, p) => s + p[0], 0) / n, my = d.reduce((s, p) => s + p[1], 0) / n; let a = 0, c = 0; d.forEach(([x, y]) => { a += (x - mx) * (y - my); c += (x - mx) ** 2; }); return [a / c, my - a / c * mx]; };
const reta = (r, n) => { const w = r.um([-3, -1, 0.5, 2, 4]), b = r.int(-4, 6); return r.lista(n, i => [i - (n >> 1) + r.int(0, 3) / 10, Number((w * (i - (n >> 1)) + b + r.normal(0, 0.4)).toFixed(2))]); };
const PERDA = `função perda(dados, w, b):
    total ← 0
    para cada d em dados:
        erro ← w * d[1] + b - d[2]
        total ← total + erro ^ 2
    devolva total / tamanho(dados)
`;
const GRAD = `
função gradiente(dados, w, b):
    gw ← 0
    gb ← 0
    para cada d em dados:
        erro ← w * d[1] + b - d[2]
        gw ← gw + 2 * erro * d[1]
        gb ← gb + 2 * erro
    devolva [gw / tamanho(dados), gb / tamanho(dados)]
`;
const relu = v => Math.max(0, v);
const rede = (p, x, y) => { const h1 = relu(p[0] * x + p[1] * y + p[2]), h2 = relu(p[3] * x + p[4] * y + p[5]); return p[6] * h1 + p[7] * h2 + p[8]; };
const XOR = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
export default {
  id: 'av-rede', n: 12, mundo: 17, prof: 4900, min: 65,
  titulo: ['Uma rede aprende', 'A network learns'],
  resumo: ['Calcule um gradiente, escreva o laço de treino e monte a menor rede que resolve o que uma reta não consegue.', 'Compute a gradient, write the training loop and build the smallest network that solves what a line cannot.'],
  dic: { dias: 'days', dados: 'data', w: 'w', b: 'b', d: 'd', perda: 'loss', total: 'total', erro: 'error', gradiente: 'gradient', gw: 'gw', gb: 'gb', treinar: 'train', taxa: 'rate', passos: 'steps', g: 'g', passo: 'step', pesos: 'weights', rede: 'network', p: 'p', x: 'x', y: 'y', h1: 'h1', h2: 'h2', relu: 'relu', v: 'v', 'escreva aqui': 'write here', i: 'i', 'peso': 'weight', 'perda com o peso': 'loss with weight', '# h1 conta quantos acenderam; h2 só acorda quando são os dois': '# h1 counts how many lit up; h2 wakes only when both did', baixo: 'low', alto: 'high' },
  dados: { dias: DIAS },
  vista: [{ nome: 'dias', legenda: ['Luz do bicho (x) e corrente medida no sensor (y), em unidades da bancada', 'Light from the animal (x) and current measured at the sensor (y), in bench units'] }],
  caso: [
    ['O sensor de luz precisa de calibração: para cada brilho x, que corrente y esperar? No Mundo 14 a reta saiu pronta. Agora o programa vai **aprender** a reta, começando de um chute ruim e errando cada vez menos.', 'The light sensor needs calibrating: for each brightness x, what current y should we expect? In World 14 the line came ready-made. Now the program will **learn** the line, starting from a bad guess and being wrong less and less.'],
    ['Parece trabalho demais para uma reta. Só que o mesmo laço, com bilhões de números no lugar de dois, é o que treina as redes que reconhecem fala e escrevem texto.', 'It seems like too much work for a line. But the same loop, with billions of numbers instead of two, is what trains the networks that recognise speech and write text.'],
  ],
  licao: [
    { h: ['Errar com número', 'Being wrong, in numbers'], p: ['O modelo é `w * x + b`: w é o peso, b é o ponto de partida. A **perda** é a média dos erros ao quadrado. Treinar é achar w e b que deixam a perda pequena.', 'The model is `w * x + b`: w is the weight, b is the starting point. The **loss** is the mean of the squared errors. Training means finding the w and b that make the loss small.'] },
    { codigo: PERDA + `
para cada w em [0, 1, 2, 3, 4]:
    mostre("perda com o peso", w, perda(dias, w, 3))`, p: ['A perda desce até w = 2 e volta a subir. É um vale. Quem está na encosta não vê o fundo, mas sente para que lado o chão desce.', 'The loss goes down until w = 2 and climbs again. It is a valley. Someone on the slope cannot see the bottom, but can feel which way the ground goes down.'] },
    { h: ['O gradiente é a inclinação do chão', 'The gradient is the slope of the ground'], p: ['Para cada exemplo, com `erro ← w * x + b - y`, a inclinação da perda é `2 * erro * x` para w e `2 * erro` para b. O gradiente é a média disso nos dados. Positivo quer dizer "se w aumentar, a perda aumenta", então ande para o outro lado: `w ← w - taxa * inclinação`.', 'For each example, with `error ← w * x + b - y`, the slope of the loss is `2 * error * x` for w and `2 * error` for b. The gradient is the average of that over the data. Positive means "if w goes up, the loss goes up", so walk the other way: `w ← w - rate * slope`.'] },
    { h: ['De reta a rede', 'From a line to a network'], p: ['Um neurônio faz uma conta de reta com várias entradas e passa o resultado por uma dobra. A mais usada é a **ReLU**: `máximo(0, valor)`. Sem a dobra, empilhar neurônios daria só outra reta. Com ela, dois neurônios já fazem um desenho que reta nenhuma faz.', 'A neuron does a straight-line calculation with several inputs and passes the result through a bend. The most used is **ReLU**: `max(0, value)`. Without the bend, stacking neurons would only give another line. With it, two neurons already make a shape no line can make.'] },
  ],
  etapas: [
    { id: 'passo', tipo: 'numeros', titulo: ['Um passo à mão', 'One step by hand'],
      texto: ['Um exemplo só: x = 2 e y = 6. Comece com w = 1 e b = 0, e use taxa 0,1. Faça um passo.', 'A single example: x = 2 and y = 6. Start with w = 1 and b = 0, and use rate 0.1. Take one step.'],
      campos: [
        { rotulo: ['Erro: previsão menos valor certo', 'Error: prediction minus correct value'], r: -4, erros: [[4, ['A ordem é previsão **menos** valor certo: 2 - 6.', 'The order is prediction **minus** correct value: 2 - 6.']]] },
        { rotulo: ['Inclinação para w', 'Slope for w'], r: -16, erros: [[-8, ['Faltou um fator: é 2 · erro · **x**, e x vale 2.', 'A factor is missing: it is 2 · error · **x**, and x is 2.']], [16, ['O sinal do erro acompanha a conta: 2 · (-4) · 2.', 'The sign of the error goes along: 2 · (-4) · 2.']]] },
        { rotulo: ['Novo w', 'New w'], r: 2.6, tol: 0.001, erros: [[-0.6, ['Você somou a inclinação. Ande **contra** ela: 1 - 0,1 · (-16).', 'You added the slope. Walk **against** it: 1 - 0.1 · (-16).']], [17, ['Faltou multiplicar pela taxa, 0,1.', 'You forgot to multiply by the rate, 0.1.']]] },
        { rotulo: ['Novo b', 'New b'], r: 0.8, tol: 0.001, erros: [[-0.8, ['Ande contra a inclinação: 0 - 0,1 · (-8).', 'Walk against the slope: 0 - 0.1 · (-8).']], [1.6, ['Para b a inclinação é 2 · erro, sem multiplicar por x: -8.', 'For b the slope is 2 · error, without multiplying by x: -8.']]] },
        { rotulo: ['Nova previsão para x = 2', 'New prediction for x = 2'], r: 6, tol: 0.001, erros: [[5.2, ['Falta somar o novo b, 0,8.', 'You still need to add the new b, 0.8.']]] },
      ],
      certo: ['2,6 · 2 + 0,8 = 6. Com um exemplo só e essa taxa, um passo bastou. Com muitos exemplos, cada um puxa para um lado, e são precisos muitos passos pequenos.', '2.6 · 2 + 0.8 = 6. With a single example and this rate, one step was enough. With many examples, each pulls its own way, and many small steps are needed.'],
      dicas: [['Previsão: 1 · 2 + 0 = 2. O erro é 2 - 6.', 'Prediction: 1 · 2 + 0 = 2. The error is 2 - 6.'], ['Inclinações: 2 · (-4) · 2 e 2 · (-4). Cada parâmetro perde 0,1 vezes a sua.', 'Slopes: 2 · (-4) · 2 and 2 · (-4). Each parameter loses 0.1 times its own.']] },
    { id: 'gradiente', tipo: 'codigo', titulo: ['Para que lado o chão desce', 'Which way the ground goes down'], funcao: 'gradiente',
      texto: ['Escreva `gradiente(dados, w, b)`: uma lista `[inclinação de w, inclinação de b]`, a **média** sobre os exemplos de `2 * erro * x` e de `2 * erro`. Cada exemplo é `[x, y]`.', 'Write `gradiente(dados, w, b)`: a list `[slope of w, slope of b]`, the **average** over the examples of `2 * error * x` and of `2 * error`. Each example is `[x, y]`.'],
      inicio: `função gradiente(dados, w, b):
    gw ← 0
    gb ← 0
    # escreva aqui
    devolva [gw, gb]

mostre(gradiente([[2, 6]], 1, 0))
mostre(gradiente(dias, 2, 3))`,
      solucao: GRAD.slice(1) + `
mostre(gradiente([[2, 6]], 1, 0))
mostre(gradiente(dias, 2, 3))`,
      outras: [PERDA + `
função gradiente(dados, w, b):
    passo ← 0.0001
    gw ← (perda(dados, w + passo, b) - perda(dados, w - passo, b)) / (2 * passo)
    gb ← (perda(dados, w, b + passo) - perda(dados, w, b - passo)) / (2 * passo)
    devolva [gw, gb]`], tol: 1e-4,
      casos: [[['O exemplo que você fez à mão', 'The example you did by hand'], [[[2, 6]], 1, 0]], [['Os cinco dias', 'The five days'], [DIAS, 0, 0]], [['Já está no lugar', 'Already in place'], [[[1, 5], [2, 7]], 2, 3]]],
      gerar: r => [reta(r, r.int(2, 6)), r.int(-3, 3), r.int(-3, 3)],
      tipicos: [
        { codigo: GRAD.slice(1).replace('gw + 2 * erro * d[1]', 'gw + 2 * erro'), diz: ['A inclinação de w leva o x junto: `2 * erro * x`. Um exemplo com x grande mexe mais com o peso.', 'The slope for w carries x with it: `2 * error * x`. An example with a large x moves the weight more.'] },
        { codigo: GRAD.slice(1).replace('[gw / tamanho(dados), gb / tamanho(dados)]', '[gw, gb]'), diz: ['Esta é a soma. A perda é uma **média**, então divida as duas inclinações por `tamanho(dados)`.', 'This is the sum. The loss is a **mean**, so divide both slopes by `size(data)`.'] },
        { codigo: GRAD.slice(1).replace('w * d[1] + b - d[2]', 'd[2] - (w * d[1] + b)'), diz: ['O sinal saiu trocado: o erro é a previsão menos o valor certo. Assim o treino andaria para cima no vale.', 'The sign came out flipped: the error is the prediction minus the correct value. This way training would walk up the valley.'] },
        { codigo: GRAD.slice(1).replaceAll('2 * erro', 'erro'), diz: ['Faltou o 2, que vem da derivada do quadrado. Muita gente o esconde na taxa, mas aqui o combinado é escrever.', 'The 2 is missing; it comes from the derivative of the square. Many people hide it in the rate, but here the agreement is to write it.'] },
      ],
      dicas: [['Comece pelo erro de cada exemplo: `w * d[1] + b - d[2]`.', 'Start with the error of each example: `w * d[1] + b - d[2]`.'], ['No laço, `gw ← gw + 2 * erro * d[1]` e `gb ← gb + 2 * erro`. No fim, divida as duas por `tamanho(dados)`.', 'In the loop, `gw ← gw + 2 * erro * d[1]` and `gb ← gb + 2 * erro`. At the end, divide both by `tamanho(dados)`.']] },
    { id: 'treinar', tipo: 'codigo', titulo: ['O laço que treina', 'The loop that trains'], funcao: 'treinar', passos: 8e6,
      texto: ['`gradiente` já vem pronta. Escreva `treinar(dados, taxa, passos)`: comece com w = 0 e b = 0, repita `passos` vezes o passo contra o gradiente e devolva a lista `[w, b]` no fim. Calcule o gradiente **uma vez** por passo e atualize os dois juntos.', '`gradiente` is already written. Write `treinar(dados, taxa, passos)`: start with w = 0 and b = 0, repeat the step against the gradient `passos` times and return the list `[w, b]` at the end. Compute the gradient **once** per step and update both together.'],
      inicio: GRAD.slice(1) + `
função treinar(dados, taxa, passos):
    w ← 0
    b ← 0
    # escreva aqui
    devolva [w, b]

mostre(treinar(dias, 0.05, 1))
mostre(treinar(dias, 0.05, 1000))`,
      solucao: GRAD.slice(1) + `
função treinar(dados, taxa, passos):
    w ← 0
    b ← 0
    para i de 1 até passos:
        g ← gradiente(dados, w, b)
        w ← w - taxa * g[1]
        b ← b - taxa * g[2]
    devolva [w, b]

mostre(treinar(dias, 0.05, 1))
mostre(treinar(dias, 0.05, 1000))`, tol: 1e-5,
      casos: [[['Um passo só', 'A single step'], [DIAS, 0.05, 1]], [['Mil passos', 'A thousand steps'], [DIAS, 0.05, 1000]], [['Nenhum passo', 'No steps'], [DIAS, 0.05, 0]]],
      gerar: r => [reta(r, r.int(3, 6)), r.um([0.01, 0.03, 0.05]), r.int(2, 60)], quantos: 8,
      desenho: (v, [d]) => ({ tipo: 'pontos', series: [{ nome: ['medidas', 'measurements'], pontos: d }], reta: Array.isArray(v) && v.every(Number.isFinite) ? [d[0][0], d[d.length - 1][0]].map(x => [x, v[0] * x + v[1]]) : null }), casoDoDesenho: 1,
      tipicos: [
        { troca: [['w - taxa * g[1]', 'w + taxa * g[1]'], ['b - taxa * g[2]', 'b + taxa * g[2]']], diz: ['Você está subindo o vale: a perda cresce a cada passo. Ande **contra** o gradiente, com sinal de menos.', 'You are climbing the valley: the loss grows at each step. Walk **against** the gradient, with a minus sign.'] },
        { troca: [['        w ← w - taxa * g[1]\n        b ← b - taxa * g[2]', '        w ← w - taxa * g[1]\n        g ← gradiente(dados, w, b)\n        b ← b - taxa * g[2]']], diz: ['O b usou um gradiente calculado com o w já mudado. Calcule uma vez e atualize os dois com o mesmo gradiente.', 'b used a gradient computed with w already changed. Compute it once and update both with the same gradient.'] },
        { codigo: GRAD.slice(1) + `\nfunção treinar(dados, taxa, passos):\n    g ← gradiente(dados, 0, 0)\n    w ← 0\n    b ← 0\n    para i de 1 até passos:\n        w ← w - taxa * g[1]\n        b ← b - taxa * g[2]\n    devolva [w, b]`, diz: ['O gradiente foi calculado uma vez só, antes do laço. O chão muda a cada passo: recalcule dentro.', 'The gradient was computed only once, before the loop. The ground changes at every step: recompute it inside.'] },
      ],
      dicas: [['Três linhas dentro do laço: uma para sentir o chão, duas para andar.', 'Three lines inside the loop: one to feel the ground, two to walk.'], ['`g ← gradiente(dados, w, b)`, `w ← w - taxa * g[1]`, `b ← b - taxa * g[2]`.', '`g ← gradiente(dados, w, b)`, `w ← w - taxa * g[1]`, `b ← b - taxa * g[2]`.']] },
    { id: 'taxa', tipo: 'escolha', titulo: ['A perda explodiu', 'The loss exploded'],
      texto: ['Com taxa 0,05, a perda vai de 89 a quase zero. Um colega trocou para 0,2, "para ir mais rápido", e a perda foi 89, 1.200, 17.000, 240.000… O que está acontecendo?', 'With rate 0.05, the loss goes from 89 to almost zero. A colleague changed it to 0.2, "to go faster", and the loss went 89, 1,200, 17,000, 240,000… What is happening?'],
      opcoes: [
        [['Os dados têm um valor extremo, e só com a taxa maior o modelo consegue finalmente enxergá-lo.', 'The data have an extreme value, and only with the higher rate can the model finally see it.'], ['Os dados são os mesmos cinco dias. O que mudou foi o tamanho do passo.', 'The data are the same five days. What changed was the size of the step.']],
        [['O modelo é simples demais: uma reta com dois números não consegue seguir estes cinco pontos.', 'The model is too simple: a line with two numbers cannot follow these five points.'], ['Com taxa 0,05 a mesma reta chegou perto de zero. Ela serve bem.', 'With rate 0.05 the same line got close to zero. It fits well.']],
        [['O passo passa do fundo do vale e cai mais alto do outro lado, e o próximo passo é ainda maior.', 'The step jumps over the valley floor and lands higher on the other side, and the next step is even larger.'], ['Isso. Quando a perda cresce sem parar, a primeira coisa a tentar é uma taxa menor.', 'Right. When the loss keeps growing, the first thing to try is a smaller rate.'], true],
      ],
      dicas: [['Rode `treinar(dias, 0.2, 5)` na etapa anterior e olhe os números que saem.', 'Run `treinar(dias, 0.2, 5)` in the previous step and look at the numbers that come out.'], ['w troca de sinal a cada passo, cada vez maior. Onde está o fundo do vale nessa história?', 'w switches sign at each step, larger every time. Where is the valley floor in this story?']] },
    { id: 'rede', tipo: 'codigo', final: true, aberta: true, titulo: ['O que reta nenhuma faz', 'What no line can do'], funcao: 'pesos',
      texto: ['O alarme deve soar (1) quando **só um** dos dois sensores acende, e ficar quieto (0) quando nenhum ou os dois acendem. Reta nenhuma separa isso. A rede tem 9 números: `h1 = relu(p1*x + p2*y + p3)`, `h2 = relu(p4*x + p5*y + p6)` e saída `p7*h1 + p8*h2 + p9`. Escreva `pesos()`, que devolve a lista dos 9. Vale achar à mão, no papel, ou escrever um programa que procure. A saída passa se ficar a menos de 0,3 do certo nos quatro casos.', 'The alarm must sound (1) when **only one** of the two sensors lights up, and stay quiet (0) when neither or both do. No line separates that. The network has 9 numbers: `h1 = relu(p1*x + p2*y + p3)`, `h2 = relu(p4*x + p5*y + p6)` and output `p7*h1 + p8*h2 + p9`. Write `pesos()`, which returns the list of 9. You may find them by hand, on paper, or write a program that searches. The output passes if it is within 0.3 of the correct value in all four cases.'],
      inicio: `função relu(v):
    devolva máximo(0, v)

função rede(p, x, y):
    h1 ← relu(p[1] * x + p[2] * y + p[3])
    h2 ← relu(p[4] * x + p[5] * y + p[6])
    devolva p[7] * h1 + p[8] * h2 + p[9]

função pesos():
    # escreva aqui
    devolva [1, 1, 0, 0, 0, 0, 1, 0, 0]

para cada d em [[0, 0], [0, 1], [1, 0], [1, 1]]:
    mostre(d, rede(pesos(), d[1], d[2]))`,
      solucao: `função relu(v):
    devolva máximo(0, v)

função rede(p, x, y):
    h1 ← relu(p[1] * x + p[2] * y + p[3])
    h2 ← relu(p[4] * x + p[5] * y + p[6])
    devolva p[7] * h1 + p[8] * h2 + p[9]

função pesos():
    # h1 conta quantos acenderam; h2 só acorda quando são os dois
    devolva [1, 1, 0, 1, 1, -1, 1, -2, 0]

para cada d em [[0, 0], [0, 1], [1, 0], [1, 1]]:
    mostre(d, rede(pesos(), d[1], d[2]))`,
      outras: ['função pesos():\n    devolva [1, -1, 0, -1, 1, 0, 1, 1, 0]', 'função pesos():\n    devolva [-1, -1, 1, 1, 1, -1, -1, -1, 1]'],
      casos: [[['Os quatro casos do alarme', 'The four alarm cases'], []]],
      confere: v => {
        if (!Array.isArray(v) || v.length !== 9 || v.some(x => typeof x !== 'number' || !isFinite(x))) return ['Devolva uma lista com 9 números.', 'Return a list with 9 numbers.'];
        const ruim = XOR.find(([x, y, c]) => Math.abs(rede(v, x, y) - c) > 0.3); if (!ruim) return true;
        const [x, y, c] = ruim, s = Number(rede(v, x, y).toFixed(2));
        return [`Com sensores ${x} e ${y} a saída deu ${s}, e precisa ficar perto de ${c}. ${x && y ? 'Um neurônio pode acordar só neste caso e puxar a saída para baixo.' : ''}`, `With sensors ${x} and ${y} the output was ${s}, and it must be close to ${c}. ${x && y ? 'One neuron can wake up only in this case and pull the output down.' : ''}`];
      },
      tipicos: [{ codigo: 'função pesos():\n    devolva [1, 1, 0, 0, 0, 0, 1, 0, 0]', mesma: v => Array.isArray(v) && v.length === 9 && XOR.slice(0, 3).every(([x, y, c]) => Math.abs(rede(v, x, y) - c) <= 0.3) && rede(v, 1, 1) > 1, diz: ['Três casos certos, e os dois sensores juntos somaram demais. Use o segundo neurônio: que ele acorde **só** quando x + y passa de 1, e entre com peso negativo.', 'Three cases right, and the two sensors together added up too much. Use the second neuron: have it wake up **only** when x + y goes above 1, and give it a negative weight.'] }],
      dicas: [['Faça h1 contar quantos sensores acenderam. O que falta consertar é só o caso dos dois.', 'Have h1 count how many sensors lit up. All that is left to fix is the case with both.'], ['`relu(x + y - 1)` vale 0 nos três primeiros casos e 1 no último. Quanto é preciso tirar de 2 para dar 0?', '`relu(x + y - 1)` is 0 in the first three cases and 1 in the last. How much must you take from 2 to get 0?']] },
  ],
  fim: {
    limites: ['Você achou os pesos do alarme raciocinando. Com milhares de neurônios ninguém consegue, e é o gradiente que procura. O preço: nem sempre dá para explicar o que cada número faz.', 'You found the alarm weights by reasoning. With thousands of neurons nobody can, and the gradient does the searching. The price: it is not always possible to explain what each number does.'],
    trabalho: ['Curva de perda, taxa de aprendizado e número de passos são o painel de quem treina redes. Bibliotecas como PyTorch calculam os gradientes sozinhas; o laço continua sendo o seu.', 'Loss curve, learning rate and number of steps are the dashboard of anyone who trains networks. Libraries such as PyTorch compute the gradients for you; the loop is still yours.'],
    ponte: ['Axolotl.dl continua daqui: camadas, retropropagação e redes treinadas com PyTorch.', 'Axolotl.dl continues from here: layers, backpropagation and networks trained with PyTorch.'], curso: ['Axolotl.dl', 'axolotl-dl'],
  },
};
