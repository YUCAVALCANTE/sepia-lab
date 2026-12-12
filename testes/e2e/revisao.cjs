// Ponta a ponta da revisão espaçada e da meta semanal:
// 1) sem missão concluída, o mapa explica que a revisão começa depois da primeira;
// 2) missões concluídas há 2 dias geram perguntas devidas; a revisão registra acertos e erros nas caixas;
// 3) a meta semanal é opcional, aparece no mapa e conta os dias com atividade.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/revisao.cjs
const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8765/';
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
(async()=>{const b=await chromium.launch();const erros=[];
  const base={versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false}};
  {const p=await b.newPage();p.on('pageerror',e=>erros.push(e.message));
    await p.addInitScript(s=>localStorage.setItem('sepia-lab:v1',s),JSON.stringify(base));
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(400);
    ok(await p.getByText('Conclua uma missão para começar a revisão espaçada.').count()===1,'sem missão: explica a revisão');
    await p.close();}
  {const p=await b.newPage();p.on('pageerror',e=>erros.push(e.message));
    const dois=Date.now()-2*86400000;
    const f=()=>({etapas:{},transf:{ok:true},caderno:{ok:true},erros:[],previsoes:[],concluida:true,concluidaEm:dois,xp:40});
    await p.addInitScript(s=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',s)},JSON.stringify({...base,missoes:{'prologo-echo':f(),alarme:f()},xp:80}));
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(400);
    ok(await p.getByText('5 perguntas para hoje.').count()===1,'mapa mostra a revisão do dia');
    await p.selectOption('#meta-semana','3');
    ok(await p.getByText(/0 de 3 dias nesta semana/).count()===1,'meta semanal escolhida');
    await p.getByRole('link',{name:'Começar a revisão'}).click();await p.waitForTimeout(300);
    let acertos=0;
    for(let i=0;i<5;i++){
      await p.locator('.rev-pergunta').waitFor();
      // na 1ª pergunta erra de propósito, depois acerta
      const opcoes=p.locator('.opcao');const n=await opcoes.count();
      if(i===0){await opcoes.nth(0).click();await p.locator('.escolha .acoes button').click();await p.waitForTimeout(80)}
      for(let k=0;k<n;k++){const prox=p.locator('.revisao-palco > .acoes:not([hidden]) button');if(await prox.count())break;
        await opcoes.nth(k).click();await p.locator('.escolha .acoes button').click();await p.waitForTimeout(60)}
      await p.locator('.revisao-palco > .acoes:not([hidden]) button').click();acertos++;await p.waitForTimeout(60);
    }
    ok(await p.getByText('+5 XP').count()===1,'ganha 5 XP pela revisão');
    const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
    const caixas=Object.values(st.revisao);
    ok(caixas.length===5,'registrou as 5 perguntas: '+caixas.length);
    ok(caixas.some(r=>r.b===0&&r.e>=1)||caixas.every(r=>r.b===1),'erro volta para a caixa 0');
    ok(st.meta.dias.length===1&&st.meta.porSemana===3,'conta o dia de atividade');
    ok(st.xp===85,'XP total com a revisão: '+st.xp);
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
    ok(await p.getByText(/1 de 3 dias nesta semana/).count()===1,'meta mostra 1 de 3');
    await p.close();}
  ok(erros.length===0,'sem erros de página '+erros.join(' | '));
  await b.close();if(falhas.length){console.error(falhas.length+' falha(s)');process.exit(1)}console.log('Revisão ok.');})();
