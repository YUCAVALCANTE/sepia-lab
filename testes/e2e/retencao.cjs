// Ponta a ponta das técnicas de retenção:
// 1) sair no meio da missão e voltar direto para a etapa em que parou;
// 2) mapa com "Continuar de onde parou", "Em andamento" e progresso por ato;
// 3) ao concluir, selo novo, gancho para a próxima missão e lembrete .ics que a pessoa baixa.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/retencao.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const RAIZ=path.resolve(__dirname,'../..')+'/';const BASE=process.env.BASE||'http://localhost:8765/';
const T=v=>v&&typeof v==='object'&&'pt' in v?v.pt:String(v);
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
const feito=()=>({etapas:{},transf:{ok:true,demo:false,em:1},caderno:{ok:true},erros:[],previsoes:[],concluida:true,xp:40});
(async()=>{const b=await chromium.launch();const erros=[];
  // 1 e 2
  {const ctx=await b.newContext({acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>erros.push(e.message));
    await p.addInitScript(()=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false}}))});
    await p.goto(BASE+'#/missao/sensor-variaveis');
    // Espera a tela aparecer antes de procurar os botões: numa máquina lenta o jogo ainda está carregando.
    const pular=p.getByRole('button',{name:'Já sei isso, pular a lição'});const seguir=p.getByRole('button',{name:'Continuar',exact:true});
    for(let i=0;i<6;i++){await seguir.or(pular).first().waitFor();if(await pular.count())break;await seguir.first().click();await p.waitForTimeout(80)}
    await pular.click();await p.waitForTimeout(150);
    const etapa1=await p.locator('#titulo-etapa').textContent();
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
    ok(await p.getByRole('link',{name:'Continuar de onde parou: '+JSON.parse(fs.readFileSync(RAIZ+'conteudo/missoes/sensor-variaveis.json')).titulo.pt}).count()===1,'mapa oferece continuar de onde parou');
    ok(await p.getByText(/Em andamento · etapa 1 de 4/).count()===1,'cartão mostra em andamento');
    ok(await p.locator('progress').count()===3,'barra de progresso nos três atos');
    ok(await p.locator('.vitrine').count()===5,'cinco selos (frascos na vitrine) no mapa');
    await p.getByRole('link',{name:/Continuar de onde parou/}).click();await p.waitForTimeout(300);
    ok(await p.locator('.aviso-retomada').count()===1,'avisa que está retomando');
    ok((await p.locator('#titulo-etapa').textContent())===etapa1,'voltou para a mesma etapa: '+etapa1);
    await ctx.close();}
  // 3
  {const ctx=await b.newContext({acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>erros.push(e.message));
    const def=JSON.parse(fs.readFileSync(RAIZ+'conteudo/missoes/sensor-variaveis.json'));
    const missoes={'prologo-echo':feito(),alarme:feito(),escaneamento:feito(),inventario:feito(),protocolo:feito(),
      'sensor-variaveis':{etapas:{a:{ok:true},b:{ok:true},c:{ok:true}},transf:{ok:true,demo:false},caderno:null,erros:[],previsoes:[],concluida:false,xp:50,passo:def.etapas.length+2}};
    await p.addInitScript(m=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false},missoes:m,notas:{},xp:250}))},missoes);
    await p.goto(BASE+'#/missao/sensor-variaveis');await p.waitForTimeout(300);
    ok((await p.locator('#titulo-etapa').textContent()).includes('Caderno'),'retomou no caderno de campo');
    const certa=def.caderno.opcoes.find(o=>o.ok);
    await p.locator('.opcao',{hasText:T(certa.texto).slice(0,40)}).first().click();
    await p.locator('.escolha .acoes button').first().click();
    await p.getByRole('button',{name:/Concluir/}).click();await p.waitForTimeout(300);
    ok(await p.getByText('Selo conquistado!').count()===1,'mostra o selo Explorador lógico');
    ok(await p.getByText('Explorador lógico').count()>=1,'nome do selo');
    ok(await p.getByText(T(def.gancho.texto).slice(0,30)).count()===1,'gancho para a próxima missão');
    const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Amanhã às 19h'}).click()]);
    const ics=fs.readFileSync(await dl.path(),'utf8');
    ok(/BEGIN:VEVENT/.test(ics)&&/T190000/.test(ics)&&/#\/missao\/alarme/.test(ics),'lembrete .ics às 19h com link para a próxima missão');
    const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
    ok(st.missoes['sensor-variaveis'].concluida&&!('passo' in st.missoes['sensor-variaveis']),'concluir apaga o ponto de retomada');
    await ctx.close();}
  ok(erros.length===0,'sem erros de página '+erros.join(' | '));
  await b.close();if(falhas.length){console.error(falhas.length+' falha(s)');process.exit(1)}console.log('Retenção ok.');})();
