// Ponta a ponta: joga até o fim todas as missões do tipo "investigacao", usando as respostas do
// próprio JSON (prova que cada missão tem solução e que a interface aceita essa solução).
// Uso: python3 -m http.server 8765 (na raiz) e, em outro terminal: node testes/e2e/investigacoes.cjs [id]
const {chromium}=require('playwright');const fs=require('fs');
const path=require('path');const RAIZ=path.resolve(__dirname,'../..')+'/';const BASE=process.env.BASE||'http://localhost:8765/';
const T=v=>v&&typeof v==='object'&&'pt' in v?v.pt:String(v);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const erros=[];p.on('pageerror',e=>erros.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))erros.push(m.text())});
await p.addInitScript(()=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false}}))});
const mundos=JSON.parse(fs.readFileSync(RAIZ+'conteudo/mundos.json'));
const LICOES=JSON.parse(fs.readFileSync(RAIZ+'conteudo/licoes.json')).licoes;
const ids=process.argv[2]?[process.argv[2]]:mundos.ordemSugerida.filter(id=>JSON.parse(fs.readFileSync(RAIZ+`conteudo/missoes/${id}.json`)).tipo==='investigacao');
const W=ms=>p.waitForTimeout(ms);
async function avancarRetorno(){const bt=p.locator('.bancada > .area-retorno .acoes button').last();await bt.waitFor({timeout:3000});await bt.click();await W(150);}
async function parte(a,ultima){
  const el=p.locator('.parte').last();
  if(a.exigeSimular){for(const n of [10,100,1000]){await el.getByRole('button',{name:`Simular ${n}`,exact:true}).click();await W(50);}}
  if(a.modo==='escolha'){
    const ok=a.previsao?a.opcoes[0]:a.opcoes.find(o=>o.ok);
    await el.locator('.opcao',{hasText:T(ok.texto).slice(0,40)}).first().click();await el.locator('.escolha .acoes button').click();
  }else if(a.modo==='valores'){
    const campos=el.locator('.campo');
    for(let i=0;i<a.campos.length;i++){const c=a.campos[i];const c2=campos.nth(i);
      if(c.opcoes) await c2.locator('select').selectOption(String(c.resposta)); else await c2.locator('input').fill(String(c.resposta).replace('.',','));}
    await el.getByRole('button',{name:'Verificar',exact:true}).click();
  }else if(a.modo==='ordenar'){
    const alvo=a.itens.map(i=>i.id);
    for(let k=0;k<alvo.length;k++){
      for(let g=0;g<20;g++){const ids=await el.locator('.item-ordem').evaluateAll(xs=>xs.map(x=>x.dataset.id));const pos=ids.indexOf(alvo[k]);if(pos===k)break;
        await el.locator(`.item-ordem[data-id="${alvo[k]}"] button`).first().click();await W(30);}
    }
    await el.getByRole('button',{name:'Verificar',exact:true}).click();
  }else if(a.modo==='selecionar'){
    for(const it of a.itens) if(it.certo) await el.locator('.opcao',{hasText:T(it.texto).slice(0,40)}).first().click();
    await el.getByRole('button',{name:'Verificar',exact:true}).click();
  }else if(a.modo==='controle'){
    const s=el.locator('input[type=range]');const alvo=a.estados.findIndex(e=>e.alvo);
    for(let k=0;k<a.estados.length;k++){await s.fill(String(k));await W(30);}
    await s.fill(String(alvo));await W(50);
    await el.locator('.acoes button').last().click();
  }
  await W(200);
  const r=await p.locator('.bancada > .area-retorno .retorno').last().getAttribute('class').catch(()=>null);
  if(!r||!/ret-ok/.test(r)) throw new Error('parte não aceita: '+(await p.locator('.bancada > .area-retorno').innerText().catch(()=>'')));
  await avancarRetorno();
}
const res={};
for(const id of ids){
  const d=JSON.parse(fs.readFileSync(RAIZ+`conteudo/missoes/${id}.json`));
  try{
  await p.goto(BASE+'#/missao/'+id);await W(400);
  for(let i=0;i<d.abertura.length;i++){await p.getByRole('button',{name:'Continuar',exact:true}).click();await W(60);}
  // lição curta: responde a pergunta rápida com a opção certa e começa a investigação
  {const certa=LICOES[id].teste.opcoes.find(o=>o.ok);
    await p.locator('.opcao',{hasText:T(certa.texto).slice(0,40)}).first().click();
    await p.locator('.escolha .acoes button').first().click();await W(60);
    await p.getByRole('button',{name:'Começar a investigação'}).click();await W(150);}
  const PARAR=process.argv[4]!==undefined?Number(process.argv[4]):-1;let ei=0;
  for(const e of [...d.etapas,d.transferencia]){
    const ps=e.partes||[e];
    if(ei===PARAR){ if(ps[0].atividade.exigeSimular){for(const n of [10,100,1000,1000]){await p.locator('.parte').last().getByRole('button',{name:`Simular ${n}`,exact:true}).click();await W(50);}} if(ps[0].atividade.modo==='controle'){await p.locator('.parte input[type=range]').fill('2');await W(100);} await p.screenshot({path:path.join(RAIZ,`etapa-${id}-${ei}.png`),fullPage:true}); throw new Error('parado'); }
    for(let k=0;k<ps.length;k++) await parte(ps[k].atividade,k===ps.length-1);
    ei++;
  }
  const ok=d.caderno.opcoes.find(o=>o.ok);
  await p.locator('.opcao',{hasText:T(ok.texto).slice(0,40)}).first().click();await p.locator('.escolha .acoes button').last().click();await W(100);
  await p.getByRole('button',{name:'Concluir missão'}).click();await W(300);
  if(process.argv[3]) await p.screenshot({path:path.join(RAIZ,`fim-${id}.png`),fullPage:true});
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
  res[id]=!!st.missoes[id]?.concluida;
  }catch(e){res[id]='ERRO: '+e.message.slice(0,300);await p.screenshot({path:path.join(RAIZ,`erro-${id}.png`),fullPage:true});}
}
console.log(res);console.log('ERROS',erros);await b.close();
const falhas=Object.values(res).filter(v=>v!==true).length+erros.length;if(falhas){console.error(`${falhas} falha(s)`);process.exit(1);}})();
