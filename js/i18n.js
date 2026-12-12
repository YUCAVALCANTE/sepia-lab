// Sepia.lab: textos da interface em português e inglês.
// O conteúdo das missões fica em conteudo/ (cada texto é {pt, en}); aqui ficam só os textos fixos da tela.

const UI = {
  pt: {
    carregando: 'Carregando o observatório…',
    erroCarga: 'Não foi possível carregar o conteúdo. Confira a conexão e recarregue a página.',
    pular: 'Pular para o conteúdo',
    mapa: 'Mapa', caderno: 'Caderno de campo', biblioteca: 'Biblioteca', sobre: 'Sobre', ajustes: 'Ajustes',
    xp: 'XP', idioma: 'Idioma',
    // abertura
    welKicker: 'Code Fauna · Projeto 04',
    welSlogan: 'Think. Discover. Learn.',
    welTitulo: 'Investigue o oceano. Aprenda lógica, dados e IA.',
    welTexto: 'O Observatório Nereida perdeu parte da capacidade de interpretar os sinais do oceano. Com a Sepia, você vai transformar perguntas em experimentos, dados em evidências e modelos em decisões justificadas.',
    welSemConta: 'Sem cadastro: o progresso fica salvo neste navegador.',
    welComecar: 'Começar a primeira missão', welMapa: 'Ver o mapa do observatório',
    welAviso: 'Protótipo em teste: 5 missões jogáveis dos 18 mundos planejados.',
    // mapa
    mapaTitulo: 'Mapa do observatório',
    mapaIntro: 'São 18 módulos em três eixos. Cada módulo recupera uma capacidade científica do observatório. Neste protótipo, 5 missões já funcionam; os outros módulos mostram o que vem por aí.',
    continuar: 'Continuar: {m}', recomecar: 'Revisitar a primeira missão',
    tudoFeito: 'Você concluiu todas as missões do protótipo. Revise quando quiser e conte o que achou.',
    jogavel: 'Jogável', planejado: 'Em construção', concluida: 'Concluída',
    mundo: 'Mundo', competencia: 'Competência', conteudos: 'O que se aprende', criterio: 'Critério de domínio',
    abrirMissao: 'Abrir missão', minutos: '{n} min', fechar: 'Fechar',
    emConstrucaoTx: 'Este módulo ainda não tem missão jogável. O planejamento dele está abaixo.',
    nivel: 'Nível {n} de 4',
    niveis: ['Não iniciado', 'Reconhecer', 'Aplicar', 'Transferir', 'Avaliar'],
    niveisTx: ['', 'Concluiu com demonstração. Refaça a transferência para confirmar.', 'Resolveu sem demonstração completa.', 'Usou o conceito num contexto novo.', 'Comparou alternativas e reconheceu limites.'],
    // missão
    voltarMapa: 'Voltar ao mapa', pergunta: 'Pergunta da investigação', etapa: 'Etapa {a} de {b}',
    transferencia: 'Transferência', registro: 'Registro de ações', registroVazio: 'As ações aparecem aqui.',
    pistasVazio: 'As pistas aparecem durante as etapas.',
    pistas: 'Pistas', pista1: 'Pergunta orientadora', pista2: 'Exemplo parcial', pista3: 'Demonstração completa',
    verPista: 'Ver pista {n}', pistaAviso: 'A demonstração completa resolve a etapa por você. Ela não conta como domínio: uma missão equivalente confirma a aprendizagem depois.',
    usarDemo: 'Mostrar a demonstração', cancelar: 'Cancelar',
    continuarBtn: 'Continuar', verificar: 'Verificar', testar: 'Testar', rodar: 'Rodar programa',
    certo: 'Isso!', quase: 'Quase.', aindaNao: 'Ainda não.', proximaEtapa: 'Próxima etapa',
    comecarTransf: 'Começar a transferência', irCaderno: 'Ir para o caderno de campo',
    escolhaUma: 'Escolha uma opção.',
    // caderno na missão
    cadernoMissao: 'Caderno de campo', cadernoIntro: 'Registre a conclusão da investigação. Ela fica salva e pode ser revisitada.',
    suasPrevisoes: 'O que você previu', limites: 'Limites desta conclusão', suasNotas: 'Suas anotações (opcional)',
    notasPh: 'Uma ideia, uma dúvida, algo que você quer testar depois…', concluirMissao: 'Concluir missão',
    // resultado
    resultado: 'Missão concluída', aprendido: 'Conceitos', erroRelevante: 'O erro que mais ensinou', semErro: 'Nenhum erro registrado. Que tal tentar explicar o raciocínio para alguém?',
    revisao: 'Proposta de revisão', revisaoDemo: 'Você usou a demonstração completa. Refaça a transferência sem ela para confirmar o domínio.',
    revisaoOk: 'Volte daqui a alguns dias e refaça a transferência: lembrar depois de um tempo é o que fixa.',
    refazerTransf: 'Refazer a transferência', proxima: 'Próxima missão: {m}', xpGanho: '+{n} XP',
    xpNota: 'XP mostra atividade, não certifica domínio.',
    // caderno geral
    cadernoTitulo: 'Caderno de campo', cadernoGeralIntro: 'Seu portfólio de investigações: perguntas, previsões, conclusões e limites. Fica só neste navegador.',
    cadernoVazio: 'O caderno se enche conforme você conclui missões.', exportar: 'Baixar o caderno (.md)',
    conclusao: 'Conclusão', semNotas: 'Sem anotações.',
    // biblioteca
    bibTitulo: 'Biblioteca de conceitos', bibIntro: 'Todos os conceitos do protótipo, com definição e exemplo. Consulte quando quiser.', buscar: 'Buscar conceito', exemplo: 'Exemplo', nenhum: 'Nenhum conceito encontrado.',
    // ajustes
    ajTitulo: 'Ajustes', ajTexto: 'Tamanho do texto', normal: 'Normal', maior: 'Maior', grande: 'Grande',
    ajContraste: 'Alto contraste', ajMovimento: 'Reduzir movimento', ajParticulas: 'Partículas no fundo', ajAmbiente: 'Som ambiente do fundo do mar', ajVolAmbiente: 'Volume do ambiente', ajEfeitos: 'Efeitos sonoros', ajVolEfeitos: 'Volume dos efeitos', somBotao: 'Som', somLigado: 'Som ligado', somDesligado: 'Som desligado',
    ligado: 'Ligado', desligado: 'Desligado',
    ajApagar: 'Apagar todo o progresso', ajApagarQ: 'Tem certeza? Toque de novo para apagar.', ajApagado: 'Progresso apagado.',
    ajSalvo: 'Tudo fica salvo neste navegador. Nada é enviado para servidor nenhum.',
    // sobre
    sobreTitulo: 'Sobre o Sepia.lab',
    sobre1: 'O Sepia.lab é um jogo gratuito e open source da Code Fauna para aprender lógica de programação, ciência de dados e inteligência artificial pela investigação: perguntar, experimentar, interpretar e decidir. O código aparece só como representação opcional, nunca como barreira.',
    sobre2: 'Esta é a versão de protótipo: cinco missões jogáveis, uma por competência central, para testar se a proposta ensina antes de construir os 18 mundos. Todos os dados das oficinas são simulados e identificados como tal.',
    sobre3: 'Privacidade: não há conta, cookies de rastreamento nem métricas. O progresso fica no armazenamento local do seu navegador e pode ser apagado nos ajustes.',
    sobre4: 'O jogo não é uma certificação profissional. As referências pedagógicas (como o marco de competências em IA da UNESCO) orientam a seleção de conteúdo, sem endosso.',
    codigo: 'Código no GitHub', colecao: 'Conheça a Code Fauna',
    // tabelas e gráficos
    verTabela: 'Ver como tabela', verGrafico: 'Ver como gráfico', media: 'Média', mediana: 'Mediana', valor: 'Valor',
    simulado: 'Dados simulados', semana: 'Semana',
  },
  en: {
    carregando: 'Loading the observatory…',
    erroCarga: 'Could not load the content. Check your connection and reload the page.',
    pular: 'Skip to content',
    mapa: 'Map', caderno: 'Field notebook', biblioteca: 'Library', sobre: 'About', ajustes: 'Settings',
    xp: 'XP', idioma: 'Language',
    welKicker: 'Code Fauna · Project 04',
    welSlogan: 'Think. Discover. Learn.',
    welTitulo: 'Investigate the ocean. Learn logic, data and AI.',
    welTexto: 'The Nereida Observatory has lost part of its ability to read the ocean\'s signals. With Sepia, you will turn questions into experiments, data into evidence and models into justified decisions.',
    welSemConta: 'No sign-up: your progress is saved in this browser.',
    welComecar: 'Start the first mission', welMapa: 'See the observatory map',
    welAviso: 'Prototype under test: 5 playable missions out of 18 planned worlds.',
    mapaTitulo: 'Observatory map',
    mapaIntro: 'There are 18 modules across three axes. Each one restores a scientific capability of the observatory. In this prototype, 5 missions already work; the other modules show what is coming.',
    continuar: 'Continue: {m}', recomecar: 'Revisit the first mission',
    tudoFeito: 'You have completed every prototype mission. Review whenever you like and tell us what you think.',
    jogavel: 'Playable', planejado: 'Under construction', concluida: 'Completed',
    mundo: 'World', competencia: 'Competence', conteudos: 'What you learn', criterio: 'Mastery criterion',
    abrirMissao: 'Open mission', minutos: '{n} min', fechar: 'Close',
    emConstrucaoTx: 'This module has no playable mission yet. Its plan is below.',
    nivel: 'Level {n} of 4',
    niveis: ['Not started', 'Recognise', 'Apply', 'Transfer', 'Evaluate'],
    niveisTx: ['', 'Completed with a demonstration. Redo the transfer to confirm.', 'Solved without a full demonstration.', 'Used the concept in a new context.', 'Compared alternatives and recognised limits.'],
    voltarMapa: 'Back to the map', pergunta: 'Research question', etapa: 'Step {a} of {b}',
    transferencia: 'Transfer', registro: 'Action log', registroVazio: 'Actions show up here.',
    pistasVazio: 'Hints show up during the steps.',
    pistas: 'Hints', pista1: 'Guiding question', pista2: 'Partial example', pista3: 'Full demonstration',
    verPista: 'Show hint {n}', pistaAviso: 'The full demonstration solves the step for you. It doesn\'t count as mastery: an equivalent mission confirms the learning later.',
    usarDemo: 'Show the demonstration', cancelar: 'Cancel',
    continuarBtn: 'Continue', verificar: 'Check', testar: 'Test', rodar: 'Run programme',
    certo: 'Yes!', quase: 'Almost.', aindaNao: 'Not yet.', proximaEtapa: 'Next step',
    comecarTransf: 'Start the transfer', irCaderno: 'Go to the field notebook',
    escolhaUma: 'Pick an option.',
    cadernoMissao: 'Field notebook', cadernoIntro: 'Record the conclusion of the investigation. It is saved and can be revisited.',
    suasPrevisoes: 'What you predicted', limites: 'Limits of this conclusion', suasNotas: 'Your notes (optional)',
    notasPh: 'An idea, a doubt, something you want to test later…', concluirMissao: 'Complete mission',
    resultado: 'Mission complete', aprendido: 'Concepts', erroRelevante: 'The mistake that taught the most', semErro: 'No mistakes logged. How about explaining your reasoning to someone?',
    revisao: 'Suggested review', revisaoDemo: 'You used the full demonstration. Redo the transfer without it to confirm mastery.',
    revisaoOk: 'Come back in a few days and redo the transfer: remembering after a while is what makes it stick.',
    refazerTransf: 'Redo the transfer', proxima: 'Next mission: {m}', xpGanho: '+{n} XP',
    xpNota: 'XP shows activity; it doesn\'t certify mastery.',
    cadernoTitulo: 'Field notebook', cadernoGeralIntro: 'Your portfolio of investigations: questions, predictions, conclusions and limits. It stays in this browser only.',
    cadernoVazio: 'The notebook fills up as you complete missions.', exportar: 'Download the notebook (.md)',
    conclusao: 'Conclusion', semNotas: 'No notes.',
    bibTitulo: 'Concept library', bibIntro: 'Every concept in the prototype, with a definition and an example. Look things up any time.', buscar: 'Search concepts', exemplo: 'Example', nenhum: 'No concept found.',
    ajTitulo: 'Settings', ajTexto: 'Text size', normal: 'Normal', maior: 'Larger', grande: 'Large',
    ajContraste: 'High contrast', ajMovimento: 'Reduce motion', ajParticulas: 'Background particles', ajAmbiente: 'Deep-sea ambient sound', ajVolAmbiente: 'Ambient volume', ajEfeitos: 'Sound effects', ajVolEfeitos: 'Effects volume', somBotao: 'Sound', somLigado: 'Sound on', somDesligado: 'Sound off',
    ligado: 'On', desligado: 'Off',
    ajApagar: 'Erase all progress', ajApagarQ: 'Are you sure? Tap again to erase.', ajApagado: 'Progress erased.',
    ajSalvo: 'Everything is saved in this browser. Nothing is sent to any server.',
    sobreTitulo: 'About Sepia.lab',
    sobre1: 'Sepia.lab is a free, open-source Code Fauna game for learning programming logic, data science and artificial intelligence through investigation: ask, experiment, interpret and decide. Code appears only as an optional representation, never as a barrier.',
    sobre2: 'This is the prototype: five playable missions, one per core competence, to test whether the approach teaches before building all 18 worlds. All workshop data is simulated and labelled as such.',
    sobre3: 'Privacy: there are no accounts, tracking cookies or analytics. Progress lives in your browser\'s local storage and can be erased in Settings.',
    sobre4: 'The game is not a professional certification. Educational references (such as UNESCO\'s AI competency framework) guide content selection, without endorsement.',
    codigo: 'Code on GitHub', colecao: 'Discover Code Fauna',
    verTabela: 'Show as table', verGrafico: 'Show as chart', media: 'Mean', mediana: 'Median', valor: 'Value',
    simulado: 'Simulated data', semana: 'Week',
  },
};

let lang = 'pt';
export function getLang() { return lang; }
// texto curto dentro do código das missões: L('pt', 'en')
export function L(pt, en) { return lang === 'en' ? en : pt; }
export function setLang(l) {
  lang = l === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
}
// texto de conteúdo: {pt, en}
export function tx(o) {
  if (o == null) return '';
  if (typeof o === 'string') return o;
  return o[lang] ?? o.pt ?? '';
}
// texto da interface, com {variáveis}
export function t(chave, vars = {}) {
  let s = UI[lang][chave] ?? UI.pt[chave] ?? chave;
  if (typeof s !== 'string') return s;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
export function num(x, casas = 1) {
  return Number(x).toLocaleString(lang === 'en' ? 'en' : 'pt-BR', { maximumFractionDigits: casas });
}
export function pct(x) {
  if (x == null) return '—';
  return Math.round(x * 100) + '%';
}
export function langInicial() {
  const n = (navigator.language || 'pt').toLowerCase();
  return n.startsWith('pt') ? 'pt' : 'en';
}
