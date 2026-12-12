// Ponta a ponta das métricas anônimas, com o Supabase simulado (nenhuma requisição real sai daqui):
// 1) fora do localhost, os eventos saem com jogo 'lab' e só os campos previstos (sem nome, conta ou identificador);
// 2) com o ajuste "Métricas anônimas" desligado, nada sai;
// 3) com Global Privacy Control (ou Não rastrear), nada sai;
// 4) numeros.html mostra os números agregados da função painel.
// As métricas ficam desligadas no localhost; por isso o teste abre o jogo em 127.0.0.2.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/metricas.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const RAIZ=path.resolve(__dirname,'../..')+'/';
const BASE=(process.env.BASE||'http://localhost:8765/').replace('localhost','127.0.0.2');
const SB='https://mssudkzjvzbbdnlwnxso.supabase.co';
const T=v=>v&&typeof v==='object'&&'pt' in v?v.pt:String(v);
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
const feito=()=>({etapas:{},transf:{ok:true,demo:false,em:1},caderno:{ok:true},erros:[],previsoes:[],concluida:true,xp:40});
const CAMPOS=['jogo','tipo','idioma','licao','exercicio','acertou','detalhe'];
async function jogar(b,{ajustes={},gpc=false}={}){
  const ctx=await b.newContext();const p=await ctx.newPage();const eventos=[];const erros=[];
  p.on('pageerror',e=>erros.push(e.message));
  await ctx.route(SB+'/**',async r=>{const u=r.request().url();
    if(u.endsWith('/rest/v1/eventos')){for(const e of JSON.parse(r.request().postData()||'[]'))eventos.push(e);return r.fulfill({status:201,body:''})}
    return r.fulfill({status:404,body:''})});
  if(gpc)await p.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true}));
  const def=JSON.parse(fs.readFileSync(RAIZ+'conteudo/missoes/sensor-variaveis.json'));
  const missoes={'prologo-echo':feito(),alarme:feito(),escaneamento:feito(),inventario:feito(),protocolo:feito(),
    'sensor-variaveis':{etapas:{a:{ok:true},b:{ok:true},c:{ok:true}},transf:{ok:true,demo:false},caderno:null,erros:[],previsoes:[],concluida:false,xp:50,passo:def.etapas.length+2}};
  await p.addInitScript(([m,aj])=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false,...aj},missoes:m,notas:{},xp:250}))},[missoes,ajustes]);
  await p.goto(BASE+'#/missao/sensor-variaveis');await p.waitForTimeout(300);
  const certa=def.caderno.opcoes.find(o=>o.ok);
  await p.locator('.opcao',{hasText:T(certa.texto).slice(0,40)}).first().click();
  await p.locator('.escolha .acoes button').first().click();
  await p.getByRole('button',{name:/Concluir/}).click();await p.waitForTimeout(300);
  await p.goto(BASE+'#/mapa');await p.waitForTimeout(4600);
  await ctx.close();
  return {eventos,erros};
}
(async()=>{const b=await chromium.launch();
  {const {eventos,erros}=await jogar(b);
    const tipos=eventos.map(e=>e.tipo);
    ok(tipos.includes('inicio'),'evento de início');
    ok(eventos.some(e=>e.tipo==='licao_inicio'&&e.licao==='sensor-variaveis'),'missão começada');
    ok(eventos.some(e=>e.tipo==='licao_fim'&&e.licao==='sensor-variaveis'),'missão terminada');
    ok(eventos.every(e=>e.jogo==='lab'&&e.idioma==='pt'),'todos com jogo lab e idioma');
    ok(eventos.every(e=>Object.keys(e).every(k=>CAMPOS.includes(k))),'só os campos previstos: '+[...new Set(eventos.flatMap(Object.keys))].join(','));
    ok(!JSON.stringify(eventos).includes('@'),'nenhum e-mail ou identificador');
    ok(erros.length===0,'sem erros de página '+erros.join(' | '));}
  {const {eventos}=await jogar(b,{ajustes:{metricas:false}});
    ok(eventos.length===0,'ajuste desligado: nada sai ('+eventos.length+')');}
  {const {eventos}=await jogar(b,{gpc:true});
    ok(eventos.length===0,'Global Privacy Control: nada sai ('+eventos.length+')');}
  // 4
  {const ctx=await b.newContext();const p=await ctx.newPage();const erros=[];p.on('pageerror',e=>erros.push(e.message));
    let pedido=null;
    await ctx.route(SB+'/**',r=>{if(r.request().url().endsWith('/rest/v1/rpc/painel')){pedido=JSON.parse(r.request().postData());
      return r.fulfill({json:{dias:30,jogo:'lab',visitas:120,licoes:[{licao:'prologo-echo',comecaram:80,terminaram:60},{licao:'alarme',comecaram:50,terminaram:20}],
        mais_erradas:[{exercicio:'3.corrigir',respostas:40,pct_erro:55.0}],desafios:{},primeira:[],treino:{rodadas:12,pct_sem_erro:75.0}}})}
      return r.fulfill({status:404,body:''})});
    await p.goto(BASE+'numeros.html');await p.waitForTimeout(800);
    ok(pedido&&pedido.jogo==='lab'&&pedido.dias===30,'pede o painel do Sepia.lab');
    ok(await p.getByText('120',{exact:true}).count()===1,'mostra as visitas');
    ok(await p.getByRole('cell',{name:'75%'}).count()===1,'taxa de conclusão da 1ª missão');
    ok(await p.getByText('O alarme que não dispara: Corrigir a regra').count()===1,'etapa difícil com nome da missão e da etapa');
    ok(await p.getByText(/12 rodadas de revisão; em 75/).count()===1,'resumo da revisão');
    await p.getByRole('button',{name:'English'}).click();
    ok(await p.getByRole('heading',{name:'Open numbers'}).count()===1,'troca para inglês');
    ok(erros.length===0,'sem erros de página '+erros.join(' | '));
    await ctx.close();}
  await b.close();if(falhas.length){console.error(falhas.length+' falha(s)');process.exit(1)}console.log('Métricas ok.');})();
