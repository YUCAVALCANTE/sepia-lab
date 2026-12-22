// Ponta a ponta das 18 oficinas livres: cada oficina abre sem erro, todos os controles mexem no resultado
// e todas as "ideias para testar" podem ser alcançadas (as aleatórias, repetindo o experimento).
// Também confere o link no mapa e a anotação no caderno. A acessibilidade das 18 fica em acessibilidade.cjs.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/oficinas.cjs
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8765/';
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
// passos: ['r', id, valor] faixa · ['s', id, índice] opção · ['c', id, marcado] caixa · ['b', vezes] botão · ['ate', vezes] repete o botão até acender tudo
const ROTEIRO={
  1:[['r','n',10],['s','modo',0],['r','n',15],['s','modo',1],['r','n',2]],
  2:[['r','ini',4],['s','ordem',0],['s','ordem',1],['c','texto',true],['c','texto',false],['r','ini',0]],
  3:[['r','bat',20],['s','comp',0],['s','comp',1],['r','bat',10],['r','prof',100],['s','op',0],['s','op',1]],
  4:[['r','ini',0],['r','meta',25],['r','passo',5],['r','passo',0],['r','passo',5],['r','ini',50],['r','meta',40]],
  5:[['r','n',64],['r','alvo',64],['r','alvo',70]],
  6:[['r','temp',4],['c','corrigido',true],['c','corrigido',false],['r','temp',8]],
  7:[['r','costa',60],['r','talude',0],['r','fossa',0],['r','costa',10],['r','talude',10],['r','fossa',10]],
  8:[['c','dup',true],['s','vazias',1],['s','vazias',0],['c','f',true],['c','ext',true]],
  9:[['r','x',120],['r','x',8],['r','x',7],['r','x',80],['c','dp',true]],
  10:[['s','eixo',0],['s','est',0],['s','est',1],['s','eixo',1]],
  11:[['s','n',0],['b',3],['s','n',2],['b',4],['s','n',0],['ate',120]],
  12:[['r','efeito',0],['s','n',2],['b',2],['r','efeito',1],['b',1],['r','efeito',0],['s','n',0],['ate',120]],
  13:[['varre','lim',10,45],['b',1],['c','ruido',true],['b',1]],
  14:[['r','a',0.8],['r','b',0],['r','a',-0.5]],
  15:[['r','k',3],['c','escala',false],['c','escala',true],['r','k',4]],
  16:[['r','lim',0.1],['r','lim',0.9],['s','dados',1]],
  17:[['r','x1',1],['r','w1',4],['r','w2',0],['r','x1',0],['r','x2',0],['r','b',1],['r','b',2]],
  18:[['r','mes',12],['r','alerta',50],['r','alerta',80],['b',1]],
};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();const erros=[];
  p.on('pageerror',e=>erros.push(e.message));
  await p.addInitScript(()=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false},missoes:{},notas:{},xp:0}))});
  await p.goto(BASE+'#/mapa');await p.waitForTimeout(400);
  ok(await p.locator('a.oficina-link').count()===18,'o mapa tem uma oficina livre em cada um dos 18 mundos');
  await p.locator('a.oficina-link').nth(2).click();await p.waitForTimeout(300);
  ok(p.url().endsWith('#/oficina/3'),'o link do mapa abre a oficina do mundo');
  const faixa=async(id,v)=>{const r=p.locator('#of-'+id);await r.fill(String(v));await r.dispatchEvent('input');};
  const todas=async()=>{const n=await p.locator('.of-lista-ideias li').count();return (await p.locator('.of-lista-ideias li.feita').count())===n;};
  for(let n=1;n<=18;n++){
    await p.goto(BASE+'#/oficina/'+n);await p.waitForTimeout(200);
    ok(await p.locator('.of-lista-ideias li.feita').count()===0,`oficina ${n}: abre sem ideia acesa`);
    for(const [tipo,id,x,y] of ROTEIRO[n]){
      if(tipo==='r')await faixa(id,x);
      else if(tipo==='s')await p.locator(`[aria-labelledby="of-${id}-r"] button`).nth(x).click();
      else if(tipo==='c'){const c=p.locator('#of-'+id);if((await c.isChecked())!==x)await c.click();}
      else if(tipo==='b'){for(let k=0;k<id;k++)await p.locator('.of-acao button').click();}
      else if(tipo==='ate'){for(let k=0;k<id&&!(await todas());k++)await p.locator('.of-acao button').click();}
      else if(tipo==='varre'){for(let v=x;v<=y;v++){await faixa(id,v);if(await p.locator('.of-lista-ideias li').first().evaluate(li=>li.classList.contains('feita')))break;}}
    }
    ok(await todas(),`oficina ${n}: as ${await p.locator('.of-lista-ideias li').count()} ideias podem ser testadas`);
  }
  // anotação vai para o caderno e as ideias ficam guardadas
  await p.goto(BASE+'#/oficina/9');await p.waitForTimeout(200);
  await p.locator('#of-nota').fill('A mediana quase não se mexe.');await p.waitForTimeout(600);
  await p.goto(BASE+'#/caderno');await p.waitForTimeout(300);
  ok(await p.getByText('A mediana quase não se mexe.').count()===1,'a anotação da oficina aparece no caderno');
  await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
  ok((await p.locator('a.oficina-link').nth(8).textContent()).includes('3 de 3 ideias'),'o mapa mostra as ideias testadas');
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
  ok(Object.keys(st.oficinas||{}).length===18 && st.xp===0,'progresso das oficinas guardado, sem XP');
  ok(erros.length===0,'sem erros de página '+erros.join(' | '));
  await b.close();
  if(falhas.length){console.log(falhas.length+' falha(s)');process.exit(1);}console.log('Oficinas ok.');})();
