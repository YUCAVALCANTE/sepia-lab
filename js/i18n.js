// Sepia.lab: textos da interface em português e inglês.
// O conteúdo das missões fica em conteudo/ (cada texto é {pt, en}); aqui ficam só os textos fixos da tela.

const UI = {
  pt: {
    carregando: 'Carregando o observatório…',
    erroCarga: 'Não foi possível carregar o conteúdo. Confira a conexão e recarregue a página.',
    pular: 'Pular para o conteúdo',
    mapa: 'Mapa', caderno: 'Caderno de campo', biblioteca: 'Biblioteca', sobre: 'Sobre', ajustes: 'Ajustes',
    xp: 'XP', idioma: 'Idioma',
    // nível avançado
    fossaLink: 'Já terminou, ou quer escrever código? Conheça a Fossa', fossaKicker: 'Nível avançado · 15 mergulhos', fossaTitulo: 'A Fossa',
    fossaTexto: 'O pseudocódigo dos mundos agora roda. Escreva funções, testes, árvores de decisão, uma rede e um modelo de linguagem de bolso, conferidos em casos que você não vê. Cada estação abre quando você conclui o mundo dela.',
    fossaFeitas: '{n} de {b} estações conquistadas', fossaDescer: 'Descer à Fossa', fossaCarregando: 'Descendo…',
    // abertura
    welKicker: 'Code Fauna · Projeto 04',
    welSlogan: 'Think. Discover. Learn.',
    welTitulo: 'Investigue o oceano. Aprenda lógica, dados e IA.',
    welTexto: 'O Observatório Nereida perdeu parte da capacidade de interpretar os sinais do oceano. Com a Sepia, você vai transformar perguntas em experimentos, dados em evidências e modelos em decisões justificadas.',
    welSemConta: 'A primeira missão é livre, sem conta. Para continuar, entre com a sua, grátis: o que você fez vai junto.',
    welComecar: 'Começar a primeira missão', welMapa: 'Ver o mapa do observatório',
    welAviso: 'Versão 1.0 em teste: 18 mundos, uma investigação completa em cada.',
    // mapa
    mapaTitulo: 'Mapa do observatório', lamina: 'Lâmina',
    mapaIntro: 'São 18 módulos em três eixos. Cada módulo recupera uma capacidade científica do observatório, com uma investigação completa: etapas, transferência e caderno de campo.',
    continuar: 'Continuar: {m}', recomecar: 'Revisitar a primeira missão',
    tudoFeito: 'Você concluiu as 18 investigações. Revise as transferências quando quiser e conte o que achou.',
    jogavel: 'Jogável', planejado: 'Em construção', concluida: 'Concluída',
    mundo: 'Mundo', competencia: 'Competência', conteudos: 'O que se aprende', criterio: 'Critério de domínio',
    abrirMissao: 'Abrir missão', minutos: '{n}\u00a0min', fechar: 'Fechar',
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
    bibTitulo: 'Biblioteca de conceitos', bibIntro: 'Todos os conceitos do jogo, com definição e exemplo. Consulte quando quiser.', buscar: 'Buscar conceito', exemplo: 'Exemplo', nenhum: 'Nenhum conceito encontrado.',
    // ajustes
    ajTitulo: 'Ajustes', ajTexto: 'Tamanho do texto', normal: 'Normal', maior: 'Maior', grande: 'Grande',
    ajContraste: 'Alto contraste', ajMovimento: 'Reduzir movimento', ajParticulas: 'Partículas no fundo', ajAmbiente: 'Som ambiente do fundo do mar', ajVolAmbiente: 'Volume do ambiente', ajEfeitos: 'Efeitos sonoros', ajVolEfeitos: 'Volume dos efeitos', somBotao: 'Som', somLigado: 'Som ligado', somDesligado: 'Som desligado',
    ligado: 'Ligado', desligado: 'Desligado',
    entrar: 'Entrar', entrarTitulo: 'Entrar na Code Fauna', contaTitulo: 'Sua conta', contaDe: 'Conta de {n}',
    entrarTx: 'A primeira missão é livre. Para continuar, entre com a sua conta: é grátis, e o que você já fez neste aparelho vai junto. O progresso fica salvo na nuvem, você continua em outro aparelho. É a mesma conta dos outros jogos da Code Fauna.',
    pedeTitulo: 'Entre para continuar', mesmaConta: 'Entre sempre com a mesma conta. Com outro e-mail, o jogo abre uma conta separada, sem o seu progresso.',
    entrarPriv: 'Guardamos o seu nome, e-mail, foto do perfil e progresso, só para salvar o seu jogo. Não mandamos e-mails. Dá para baixar ou apagar tudo quando quiser.',
    carregando: 'Carregando…', conectadoComo: 'Conectado como', contaSincronizada: 'Progresso salvo na nuvem.', contaErro: 'Não foi possível falar com a nuvem agora. Seu progresso continua salvo neste navegador.',
    sair: 'Sair', saiu: 'Você saiu da conta.', baixarDados: 'Baixar meus dados',
    apagarConta: 'Apagar minha conta', apagarContaQ: 'Tem certeza? Toque de novo para apagar.', apagarContaTx: 'Isto apaga a sua conta da Code Fauna e o progresso salvo em todos os jogos (Coral.py, Silk.web e Sepia.lab). Não dá para desfazer.', contaApagada: 'Conta apagada.',
    integradora: 'Missão integradora',
    diagKicker: 'Diagnóstico opcional', diagTitulo: 'O que você já sabe?', diagIntro: 'São {n} perguntas curtas, uma por mundo. Cada acerto marca o mundo como "já sei" no mapa.', diagR1: 'Uma tentativa por pergunta, sem nota e sem pressa. Leva uns 5 minutos.', diagR2: 'Nada fica bloqueado: os mundos marcados continuam abertos e os conceitos deles entram na sua revisão.', diagR3: 'Pode parar quando quiser; o que já respondeu fica guardado.', diagComecar: 'Começar o diagnóstico', diagProxima: 'Próxima pergunta', diagNaoSei: 'Não sei, pular', diagParar: 'Parar aqui e ver o resultado', diagFim: 'Você já sabe {a} de {b}.', diagFimTx: 'Estes mundos ficaram marcados como "já sei". O mapa vai sugerir os outros primeiro, e os conceitos destes aparecem na revisão.', diagFimNada: 'Tudo bem: o caminho do começo foi feito para isso. Cada missão começa com uma lição curta.', diagComecarPor: 'Começar por: {m}', diagConvite: 'Já sabe alguma coisa? Faça o diagnóstico (5 min)', diagRefazer: 'Refazer o diagnóstico', jaSei: 'Já sei (diagnóstico)',
    certTitulo: 'Certificado', certVer: 'Ver o certificado do ato', certDica: 'Conclua todos os mundos deste ato para ganhar o certificado.', certFalta: 'Faltam mundos: {a} de {b} concluídos em {e}. O certificado aparece quando todos estiverem feitos.', certFaltaGeral: 'Este certificado não existe.', certIntro: 'Escreva seu nome, se quiser, e imprima ou salve em PDF.', certNomeRotulo: 'Seu nome no certificado', certNomeTx: 'Fica só neste aparelho; não vai para a conta.', certSemNome: 'quem jogou', certCabecalho: 'Certificado de conclusão', certCertifica: 'O Sepia.lab certifica que', certConcluiu: 'concluiu {e} ({ato}), investigando com evidências nos mundos abaixo.', certNota: 'Jogo educacional gratuito e open source da Code Fauna. Não é uma certificação profissional.', certImprimir: 'Imprimir ou salvar em PDF',
    certAtoSemCodigo: 'Os certificados de ato são marcos pessoais, sem código. O certificado do curso completo é emitido pela sua conta e tem código de validação.', certCursoVer: 'Certificado do curso completo', certCursoTitulo: 'Certificado do curso', certCursoFalta: 'Você concluiu {a} de {b} missões. O certificado do curso aparece quando todas estiverem feitas.', certCursoComo: 'Para emitir o certificado com código de validação, entre com a sua conta Code Fauna: o banco confere o progresso salvo na conta.', certCursoConcluiu: 'concluiu o Sepia.lab, as {n} missões de lógica, dados e inteligência artificial, investigando com evidências.', certCodigoTitulo: 'Código de validação', certCodigoTx: 'Emita o certificado pela sua conta para ganhar um código único e um QR code que qualquer pessoa pode conferir.', certNomeContaTx: 'O nome sai no certificado e no validador (sem e-mail nem outros dados da conta).', certEmitir: 'Emitir certificado com código', certEmitindo: 'Conferindo seu progresso na conta…', certEmitido: 'Certificado emitido.', certCarga: 'Carga horária: {n} horas', certCodigo: 'Código de validação', certVerifique: 'Confira a autenticidade em', certErroEntrar: 'Entre com a sua conta Code Fauna para emitir o certificado com código de validação.', certErroIncompleto: 'A conta ainda não tem o curso completo salvo: faltam {n} missões. Se você acabou de concluir, espere alguns segundos e tente de novo.', certErroNome: 'O nome precisa ter de 2 a 80 caracteres.', certErroRede: 'Não deu para emitir agora. Tente de novo em instantes.', certLocalAviso: 'Sem a conta, você ainda pode imprimir o certificado abaixo, mas ele não tem código: só o certificado emitido pela conta é validável.',
    portBaixar: 'Baixar o portfólio (página)', portTitulo: 'Portfólio de investigações', portIntro: '{n} mundos concluídos no Sepia.lab até {d}.', portTransf: 'transferência feita sem demonstração', portBaixado: 'Portfólio baixado.',
    licaoTitulo: 'Antes de começar: exemplo resolvido', licaoIntro: 'Uma ideia, um exemplo resolvido passo a passo e uma pergunta rápida. Leva uns 2 minutos.', exemploResolvido: 'Exemplo resolvido', licaoConfira: 'Confira se ficou claro', licaoComecar: 'Começar a investigação', licaoPular: 'Já sei isso, pular a lição', licaoRever: 'Rever a lição', pausaTitulo: 'Bom ponto para uma pausa.', pausaTx: 'Seu progresso está salvo: se sair agora, você volta direto para esta etapa.', pausaSair: 'Pausar e voltar ao mapa', pausaSeguir: 'Seguir agora',
    retomando: 'Você parou aqui da última vez. Continuando de onde saiu.', continuarDeOnde: 'Continuar de onde parou: {m}', emAndamento: 'Em andamento · etapa {a} de {b}',
    enquantoIsso: 'Enquanto isso, no observatório…', conquistaNova: 'Selo conquistado!', ofLivre: 'Oficina livre', ofLcd: 'Livre', ofResultado: 'O que acontece', ofNumeros: 'Números da oficina', ofSimulados: 'Todos os dados desta oficina são simulados. Aqui não há certo nem errado: experimente à vontade.', ofIdeias: 'Ideias para testar', ofIdeiasTx: 'Opcionais. Cada uma acende quando você faz o experimento.', ofIdeiasFeitas: '{a} de {b} ideias testadas', ofTestada: 'testada', ofIdeiaAnuncio: 'Ideia testada:', ofNota: 'Suas anotações', ofNotaTx: 'O que você percebeu? Fica guardado com o seu progresso e aparece no caderno.', ofDepois: 'Depois da oficina', ofIrMissao: 'Investigar: {m}', ofMapa: 'Oficina livre', ofMapaTx: 'Experimente à vontade', ofMapaIdeias: '{a} de {b} ideias', ofResLink: 'Quer mexer mais nisso? Abra a oficina livre deste mundo.', ofCaderno: 'Anotações das oficinas', conquistas: 'Selos do observatório', bancadaRotulo: 'Bancada de investigação', lcdAbertura: 'Briefing', lcdCaderno: 'Caderno', lcdResultado: 'Relatório', lcdEtapa: 'Etapa', vitrinesIntro: 'Cada frasco enche conforme você conclui os mundos do grupo. Cheio, a amostra é sua.', instrumentos: 'Painel de instrumentos', instModulos: 'Módulos restaurados', instSelos: 'Amostras na vitrine', instRevisoes: 'Revisões para hoje', instEnergia: 'Energia (XP)', faltamMundos: '{a} de {b} mundos · faltam {n}',
    progressoEixo: '{e}: {a} de {b} mundos concluídos', feitosDe: '{a} de {b} concluídos',
    quandoVolta: 'Quando você volta?', quandoVoltaTx: 'Marque na sua agenda. Quem escolhe um horário tem muito mais chance de voltar. Nada é enviado: é só um arquivo de calendário.',
    voltaAmanha: 'Amanhã às 19h', volta3: 'Daqui a 3 dias', volta7: 'Daqui a uma semana', lembreteBaixado: 'Lembrete baixado. Abra o arquivo para pôr na agenda.',
    lembreteTitulo: 'Sepia.lab: {m}', lembreteTituloGeral: 'Sepia.lab: voltar ao observatório', lembreteDesc: 'Sua próxima investigação te espera:',
    revTitulo: 'Revisão do dia', revTituloTela: 'Revisão rápida', revTreino: 'Treino livre', revTreinoTitulo: 'Treino livre', revInstrucao: 'Perguntas curtas das missões que você já fez. Lembrar sem olhar é o que fixa.',
    revHoje: '{n} perguntas para hoje.', revHojeTx: 'Cerca de 2 minutos para não esquecer o que já aprendeu.', revComecar: 'Começar a revisão',
    revNada: 'Nada para revisar hoje. A próxima revisão vence em {n} dia(s).', revVazio: 'Conclua uma missão para começar a revisão espaçada.',
    revProg: 'Pergunta {a} de {b}', revVerResultado: 'Ver resultado', revXpHoje: 'O XP da revisão de hoje já foi ganho.', revProxima: 'Próxima revisão em {n} dia(s).',
    metaRotulo: 'Meta da semana', metaSem: 'Sem meta', metaN: '{n} dia(s) por semana', metaProgresso: '{a} de {b} dias nesta semana', metaBatida: 'meta batida!', metaExplica: 'Opcional. Escolha quantos dias quer jogar por semana; pausa nunca apaga progresso.',
    ajMetricas: 'Métricas anônimas', ajMetricasTx: 'Contam em que etapa as pessoas param e o que mais confunde, sem nome, conta ou identificador. Nada é enviado com "Não rastrear" ligado no navegador.', verNumeros: 'Ver os números abertos',
    ajApagar: 'Apagar todo o progresso', ajApagarQ: 'Tem certeza? Toque de novo para apagar.', ajApagado: 'Progresso apagado.',
    ajSalvo: 'Seu progresso fica salvo neste navegador. Sem conta, ele não vai para servidor nenhum.',
    // sobre
    sobreTitulo: 'Sobre o Sepia.lab',
    sobre1: 'O Sepia.lab é um jogo gratuito e open source da Code Fauna para aprender lógica de programação, ciência de dados e inteligência artificial pela investigação: perguntar, experimentar, interpretar e decidir. Nos 18 mundos o código aparece só como representação opcional; quem quer escrever código encontra a Fossa, o nível avançado.',
    sobre2: 'Os 18 mundos do GDD, cada um com lição curta, oficina livre e uma investigação completa, do primeiro algoritmo da Echo ao projeto final Operação Nereida. Todos os dados das oficinas são simulados e identificados como tal.',
    sobre3: 'Privacidade: não há cookies de rastreamento nem anúncios. As métricas são anônimas (sem nome, conta ou identificador) e podem ser desligadas nos ajustes. Sem conta, o progresso fica só no seu navegador e pode ser apagado nos ajustes. A primeira missão não pede conta; para continuar, é preciso entrar (a conta é a mesma da Code Fauna). A conta guarda nome, e-mail, foto do perfil e progresso, e você pode baixar seus dados ou apagar a conta quando quiser.',
    sobre4: 'O jogo não é uma certificação profissional. As referências pedagógicas (como o marco de competências em IA da UNESCO) orientam a seleção de conteúdo, sem endosso.',
    codigo: 'Código no GitHub', colecao: 'Conheça a Code Fauna', voltarCF: 'Voltar para a Code Fauna', privacidade: 'Privacidade', termos: 'Termos de uso',
    // tabelas e gráficos
    verTabela: 'Ver como tabela', verGrafico: 'Ver como gráfico', media: 'Média', mediana: 'Mediana', valor: 'Valor',
    simulado: 'Dados simulados', semana: 'Semana',
  },
  en: {
    // advanced level
    fossaLink: 'Finished, or want to write code? Meet the Trench', fossaKicker: 'Advanced level · 15 dives', fossaTitulo: 'The Trench',
    fossaTexto: 'The pseudocode from the worlds now runs. Write functions, tests, decision trees, a network and a pocket language model, checked on cases you cannot see. Each station opens when you complete its world.',
    fossaFeitas: '{n} of {b} stations conquered', fossaDescer: 'Go down to the Trench', fossaCarregando: 'Descending…',
    carregando: 'Loading the observatory…',
    erroCarga: 'Could not load the content. Check your connection and reload the page.',
    pular: 'Skip to content',
    mapa: 'Map', caderno: 'Field notebook', biblioteca: 'Library', sobre: 'About', ajustes: 'Settings',
    xp: 'XP', idioma: 'Language',
    welKicker: 'Code Fauna · Project 04',
    welSlogan: 'Think. Discover. Learn.',
    welTitulo: 'Investigate the ocean. Learn logic, data and AI.',
    welTexto: 'The Nereida Observatory has lost part of its ability to read the ocean\'s signals. With Sepia, you will turn questions into experiments, data into evidence and models into justified decisions.',
    welSemConta: 'The first mission is open, no account needed. To continue, sign in for free: what you have done comes along.',
    welComecar: 'Start the first mission', welMapa: 'See the observatory map',
    welAviso: 'Version 1.0 under test: 18 worlds, one complete investigation in each.',
    mapaTitulo: 'Observatory map', lamina: 'Plate',
    mapaIntro: 'There are 18 modules across three axes. Each one restores a scientific capability of the observatory, with a complete investigation: steps, transfer and field notebook.',
    continuar: 'Continue: {m}', recomecar: 'Revisit the first mission',
    tudoFeito: 'You have completed all 18 investigations. Review the transfers whenever you like and tell us what you think.',
    jogavel: 'Playable', planejado: 'Under construction', concluida: 'Completed',
    mundo: 'World', competencia: 'Competence', conteudos: 'What you learn', criterio: 'Mastery criterion',
    abrirMissao: 'Open mission', minutos: '{n}\u00a0min', fechar: 'Close',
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
    bibTitulo: 'Concept library', bibIntro: 'Every concept in the game, with a definition and an example. Look things up any time.', buscar: 'Search concepts', exemplo: 'Example', nenhum: 'No concept found.',
    ajTitulo: 'Settings', ajTexto: 'Text size', normal: 'Normal', maior: 'Larger', grande: 'Large',
    ajContraste: 'High contrast', ajMovimento: 'Reduce motion', ajParticulas: 'Background particles', ajAmbiente: 'Deep-sea ambient sound', ajVolAmbiente: 'Ambient volume', ajEfeitos: 'Sound effects', ajVolEfeitos: 'Effects volume', somBotao: 'Sound', somLigado: 'Sound on', somDesligado: 'Sound off',
    ligado: 'On', desligado: 'Off',
    entrar: 'Sign in', entrarTitulo: 'Sign in to Code Fauna', contaTitulo: 'Your account', contaDe: '{n}\'s account',
    entrarTx: 'The first mission is open to everyone. To go on, sign in with your account: it is free, and what you have already done on this device comes with you. Your progress is saved in the cloud, you can continue on another device. It is the same account as the other Code Fauna games.',
    pedeTitulo: 'Sign in to continue', mesmaConta: 'Always sign in with the same account. With another email, the game opens a separate account, without your progress.',
    entrarPriv: 'We store your name, email, profile picture and progress, only to save your game. We do not send emails. You can download or delete everything whenever you like.',
    carregando: 'Loading…', conectadoComo: 'Signed in as', contaSincronizada: 'Progress saved in the cloud.', contaErro: 'Couldn\'t reach the cloud right now. Your progress is still saved in this browser.',
    sair: 'Sign out', saiu: 'You signed out.', baixarDados: 'Download my data',
    apagarConta: 'Delete my account', apagarContaQ: 'Are you sure? Tap again to delete.', apagarContaTx: 'This deletes your Code Fauna account and the progress saved in every game (Coral.py, Silk.web and Sepia.lab). It can\'t be undone.', contaApagada: 'Account deleted.',
    integradora: 'Capstone mission',
    diagKicker: 'Optional check-in', diagTitulo: 'What do you already know?', diagIntro: '{n} short questions, one per world. Each right answer marks that world as "I know this" on the map.', diagR1: 'One try per question, no score and no rush. It takes about 5 minutes.', diagR2: 'Nothing gets locked: marked worlds stay open and their concepts join your review.', diagR3: 'Stop whenever you like; your answers so far are kept.', diagComecar: 'Start the check-in', diagProxima: 'Next question', diagNaoSei: "I don't know, skip", diagParar: 'Stop here and see the result', diagFim: 'You already know {a} of {b}.', diagFimTx: 'These worlds are now marked "I know this". The map will suggest the others first, and these concepts show up in your review.', diagFimNada: 'That is fine: the path from the start was made for this. Every mission begins with a short lesson.', diagComecarPor: 'Start with: {m}', diagConvite: 'Already know some of this? Take the check-in (5 min)', diagRefazer: 'Retake the check-in', jaSei: 'I know this (check-in)',
    certTitulo: 'Certificate', certVer: 'See the act certificate', certDica: 'Complete every world in this act to earn the certificate.', certFalta: 'Worlds missing: {a} of {b} completed in {e}. The certificate appears when all are done.', certFaltaGeral: 'This certificate does not exist.', certIntro: 'Write your name if you like, then print or save as PDF.', certNomeRotulo: 'Your name on the certificate', certNomeTx: 'It stays on this device only; it never goes to the account.', certSemNome: 'the player', certCabecalho: 'Certificate of completion', certCertifica: 'Sepia.lab certifies that', certConcluiu: 'completed {e} ({ato}), investigating with evidence in the worlds below.', certNota: 'Free, open-source educational game by Code Fauna. Not a professional certification.', certImprimir: 'Print or save as PDF',
    certAtoSemCodigo: 'Act certificates are personal milestones, with no code. The full-course certificate is issued through your account and has a verification code.', certCursoVer: 'Full-course certificate', certCursoTitulo: 'Course certificate', certCursoFalta: 'You have completed {a} of {b} missions. The course certificate appears when all of them are done.', certCursoComo: 'To issue the certificate with a verification code, sign in with your Code Fauna account: the database checks the progress saved in the account.', certCursoConcluiu: 'completed Sepia.lab, all {n} missions in logic, data and artificial intelligence, investigating with evidence.', certCodigoTitulo: 'Verification code', certCodigoTx: 'Issue the certificate through your account to get a unique code and a QR code anyone can check.', certNomeContaTx: 'The name appears on the certificate and in the verifier (no email or other account data).', certEmitir: 'Issue certificate with code', certEmitindo: 'Checking your progress in the account…', certEmitido: 'Certificate issued.', certCarga: 'Workload: {n} hours', certCodigo: 'Verification code', certVerifique: 'Verify at', certErroEntrar: 'Sign in with your Code Fauna account to issue the certificate with a verification code.', certErroIncompleto: 'The account does not have the full course saved yet: {n} missions to go. If you just finished, wait a few seconds and try again.', certErroNome: 'The name must be 2 to 80 characters.', certErroRede: 'Could not issue it right now. Please try again shortly.', certLocalAviso: 'Without the account you can still print the certificate below, but it has no code: only the certificate issued through the account can be verified.',
    portBaixar: 'Download the portfolio (page)', portTitulo: 'Investigation portfolio', portIntro: '{n} worlds completed in Sepia.lab as of {d}.', portTransf: 'transfer done without the demonstration', portBaixado: 'Portfolio downloaded.',
    licaoTitulo: 'Before you start: worked example', licaoIntro: 'One idea, a worked example step by step and a quick question. It takes about 2 minutes.', exemploResolvido: 'Worked example', licaoConfira: 'Check that it is clear', licaoComecar: 'Start the investigation', licaoPular: 'I know this, skip the lesson', licaoRever: 'Review the lesson', pausaTitulo: 'Good point for a break.', pausaTx: 'Your progress is saved: if you leave now, you come straight back to this step.', pausaSair: 'Pause and go to the map', pausaSeguir: 'Keep going',
    retomando: 'You stopped here last time. Picking up where you left off.', continuarDeOnde: 'Pick up where you left off: {m}', emAndamento: 'In progress · step {a} of {b}',
    enquantoIsso: 'Meanwhile, at the observatory…', conquistaNova: 'Badge earned!', ofLivre: 'Free workshop', ofLcd: 'Free', ofResultado: 'What happens', ofNumeros: 'Workshop numbers', ofSimulados: 'All data in this workshop are simulated. There is no right or wrong here: experiment freely.', ofIdeias: 'Ideas to try', ofIdeiasTx: 'Optional. Each one lights up when you run the experiment.', ofIdeiasFeitas: '{a} of {b} ideas tried', ofTestada: 'tried', ofIdeiaAnuncio: 'Idea tried:', ofNota: 'Your notes', ofNotaTx: 'What did you notice? It is kept with your progress and shows up in the notebook.', ofDepois: 'After the workshop', ofIrMissao: 'Investigate: {m}', ofMapa: 'Free workshop', ofMapaTx: 'Experiment freely', ofMapaIdeias: '{a} of {b} ideas', ofResLink: 'Want to play with this more? Open this world\'s free workshop.', ofCaderno: 'Workshop notes', conquistas: 'Observatory badges', bancadaRotulo: 'Investigation bench', lcdAbertura: 'Briefing', lcdCaderno: 'Notebook', lcdResultado: 'Report', lcdEtapa: 'Step', vitrinesIntro: 'Each jar fills as you complete the worlds in its group. When it is full, the sample is yours.', instrumentos: 'Instrument panel', instModulos: 'Modules restored', instSelos: 'Samples on display', instRevisoes: 'Reviews for today', instEnergia: 'Energy (XP)', faltamMundos: '{a} of {b} worlds · {n} to go',
    progressoEixo: '{e}: {a} of {b} worlds completed', feitosDe: '{a} of {b} completed',
    quandoVolta: 'When will you be back?', quandoVoltaTx: 'Put it in your calendar. People who pick a time are far more likely to come back. Nothing is sent: it is just a calendar file.',
    voltaAmanha: 'Tomorrow at 7 pm', volta3: 'In 3 days', volta7: 'In a week', lembreteBaixado: 'Reminder downloaded. Open the file to add it to your calendar.',
    lembreteTitulo: 'Sepia.lab: {m}', lembreteTituloGeral: 'Sepia.lab: back to the observatory', lembreteDesc: 'Your next investigation is waiting:',
    revTitulo: 'Daily review', revTituloTela: 'Quick review', revTreino: 'Free practice', revTreinoTitulo: 'Free practice', revInstrucao: 'Short questions from missions you have done. Remembering without looking is what makes it stick.',
    revHoje: '{n} questions for today.', revHojeTx: 'About 2 minutes so you don\'t forget what you learned.', revComecar: 'Start review',
    revNada: 'Nothing to review today. The next review is due in {n} day(s).', revVazio: 'Complete a mission to start spaced review.',
    revProg: 'Question {a} of {b}', revVerResultado: 'See result', revXpHoje: 'Today\'s review XP is already earned.', revProxima: 'Next review in {n} day(s).',
    metaRotulo: 'Weekly goal', metaSem: 'No goal', metaN: '{n} day(s) a week', metaProgresso: '{a} of {b} days this week', metaBatida: 'goal reached!', metaExplica: 'Optional. Choose how many days a week you want to play; a break never erases progress.',
    ajMetricas: 'Anonymous metrics', ajMetricasTx: 'They count where people stop and what confuses them most, with no name, account or identifier. Nothing is sent if "Do Not Track" is on in your browser.', verNumeros: 'See the open numbers',
    ajApagar: 'Erase all progress', ajApagarQ: 'Are you sure? Tap again to erase.', ajApagado: 'Progress erased.',
    ajSalvo: 'Your progress is saved in this browser. Without an account, it never goes to any server.',
    sobreTitulo: 'About Sepia.lab',
    sobre1: 'Sepia.lab is a free, open-source Code Fauna game for learning programming logic, data science and artificial intelligence through investigation: ask, experiment, interpret and decide. In the 18 worlds code appears only as an optional representation; if you want to write code, the Trench is the advanced level.',
    sobre2: 'All 18 worlds from the GDD, each with a short lesson, a free workshop and a complete investigation, from Echo\'s first algorithm to the final project, Operation Nereida. All workshop data is simulated and labelled as such.',
    sobre3: 'Privacy: no tracking cookies or ads. Metrics are anonymous (no name, account or identifier) and can be turned off in Settings. Without an account, progress stays in your browser and can be erased in Settings. The first mission needs no account; to continue, you sign in (it is the same Code Fauna account). The account keeps your name, email, profile picture and progress, and you can download your data or delete the account at any time.',
    sobre4: 'The game is not a professional certification. Educational references (such as UNESCO\'s AI competency framework) guide content selection, without endorsement.',
    codigo: 'Code on GitHub', colecao: 'Discover Code Fauna', voltarCF: 'Back to Code Fauna', privacidade: 'Privacy', termos: 'Terms of use',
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
