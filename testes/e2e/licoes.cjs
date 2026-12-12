// Ponta a ponta das lições curtas e da pausa sugerida:
// 1) depois das falas de abertura vem a lição (ideia + exemplo resolvido + pergunta rápida);
//    errar mostra o porquê, acertar libera "Começar a investigação";
// 2) dá para pular a lição, e ela fica à mão na lateral ("Rever a lição");
// 3) antes da transferência de uma missão longa, aparece "Bom ponto para uma pausa", que volta ao mapa
//    e, na volta, a missão retoma na mesma etapa.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/licoes.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const RAIZ=path.resolve(__dirname,'../..')+'/';const BASE=process.env.BASE||'http://localhost:8765/';
const T=(v,l='pt')=>v&&typeof v==='object'&&'pt' in v?v[l]:String(v);
const LICOES=JSON.parse(fs.readFileSync(RAIZ+'conteudo/licoes.json')).licoes;
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
const base=(lang='pt',missoes={})=>JSON.stringify({versao:2,lang,viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false},missoes,notas:{},xp:0});
async function abrir(b,id,estado){const p=await b.newPage();const erros=[];p.on('pageerror',e=>erros.push(e.message));
  await p.addInitScript(s=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',s)},estado);
  await p.goto(BASE+'#/missao/'+id);await p.waitForTimeout(350);
  const d=JSON.parse(fs.readFileSync(RAIZ+`conteudo/missoes/${id}.json`));
  return {p,erros,d};}
async function passarAbertura(p,nome='Continuar'){for(let i=0;i<6;i++){const c=p.getByRole('button',{name:nome,exact:true});if(!(await c.count()))break;await c.first().click();await p.waitForTimeout(70)}}
(async()=>{const b=await chromium.launch();const erros=[];
  // 1
  {const {p,erros:e,d}=await abrir(b,'media-mediana',base());const L=LICOES['media-mediana'];
    await passarAbertura(p);
    ok((await p.locator('#titulo-etapa').textContent())==='Antes de começar: exemplo resolvido','lição aparece depois das falas');
    ok(await p.locator('.bancada').getByText(T(L.exemplo.situacao)).count()===1,'mostra a situação do exemplo');
    ok(await p.locator('.exemplo-resolvido').first().locator('li').count()===3,'três passos resolvidos');
    const errada=L.teste.opcoes.find(o=>!o.ok),certa=L.teste.opcoes.find(o=>o.ok);
    await p.locator('.bancada .opcao',{hasText:T(errada.texto).slice(0,40)}).first().click();
    await p.locator('.bancada .escolha .acoes button').first().click();await p.waitForTimeout(80);
    ok(await p.getByText(T(errada.fb)).count()===1,'errar explica o porquê');
    ok(await p.getByRole('button',{name:'Começar a investigação'}).isHidden(),'ainda não libera a investigação');
    await p.locator('.bancada .opcao',{hasText:T(certa.texto).slice(0,40)}).first().click();
    await p.locator('.bancada .escolha .acoes button').first().click();await p.waitForTimeout(80);
    await p.getByRole('button',{name:'Começar a investigação'}).click();await p.waitForTimeout(150);
    ok((await p.locator('#titulo-etapa').textContent())===T(d.etapas[0].titulo),'vai para a 1ª etapa');
    ok(await p.locator('.licao-lateral summary',{hasText:'Rever a lição'}).count()===1,'lição fica na lateral');
    erros.push(...e);await p.close();}
  // 2
  {const {p,erros:e,d}=await abrir(b,'coleta',base('en'));
    await passarAbertura(p,'Continue');
    ok((await p.locator('#titulo-etapa').textContent())==='Before you start: worked example','lição em inglês');
    ok(await p.locator('.bancada').getByText(T(LICOES.coleta.ideia,'en')).count()===1,'ideia em inglês');
    await p.getByRole('button',{name:'I know this, skip the lesson'}).click();await p.waitForTimeout(150);
    ok((await p.locator('#titulo-etapa').textContent())===T(d.etapas[0].titulo,'en'),'pular vai direto para a 1ª etapa');
    erros.push(...e);await p.close();}
  // 3
  {const d=JSON.parse(fs.readFileSync(RAIZ+'conteudo/missoes/filtro.json'));
    const et={};d.etapas.forEach(x=>et[x.id]={ok:true,pistaMax:0,demo:false,em:1});
    const m={filtro:{etapas:et,transf:null,caderno:null,erros:[],previsoes:[],concluida:false,xp:30,passo:d.etapas.length+1}};
    const {p,erros:e}=await abrir(b,'filtro',base('pt',m));
    ok(await p.getByText('Bom ponto para uma pausa.').count()===1,'sugere pausa antes da transferência');
    await p.getByRole('button',{name:'Pausar e voltar ao mapa'}).click();await p.waitForTimeout(300);
    ok(p.url().endsWith('#/mapa'),'pausar volta ao mapa');
    await p.goto(BASE+'#/missao/filtro');await p.waitForTimeout(350);
    ok((await p.locator('#titulo-etapa').textContent())===T(d.transferencia.titulo),'na volta, retoma na transferência');
    await p.getByRole('button',{name:'Seguir agora'}).click();
    ok(await p.locator('.aviso-pausa').count()===0,'"Seguir agora" fecha o aviso');
    erros.push(...e);await p.close();}
  ok(erros.length===0,'sem erros de página '+erros.join(' | '));
  await b.close();if(falhas.length){console.error(falhas.length+' falha(s)');process.exit(1)}console.log('Lições ok.');})();
