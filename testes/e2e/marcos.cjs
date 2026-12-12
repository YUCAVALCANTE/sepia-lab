// Ponta a ponta do diagnóstico opcional, do certificado por ato e do portfólio:
// 1) o diagnóstico marca como "já sei" os mundos acertados, o mapa sugere o próximo não sabido
//    e os conceitos dos mundos marcados entram na revisão;
// 2) o certificado só aparece com o ato inteiro concluído; o nome fica só nos ajustes do aparelho;
// 3) o caderno baixa o portfólio como página HTML com as missões concluídas.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/marcos.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const RAIZ=path.resolve(__dirname,'../..')+'/';const BASE=process.env.BASE||'http://localhost:8765/';
const T=v=>v&&typeof v==='object'&&'pt' in v?v.pt:String(v);
const LICOES=JSON.parse(fs.readFileSync(RAIZ+'conteudo/licoes.json')).licoes;
const MUNDOS=JSON.parse(fs.readFileSync(RAIZ+'conteudo/mundos.json'));
const missao=id=>JSON.parse(fs.readFileSync(RAIZ+`conteudo/missoes/${id}.json`));
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
const feito=(dias=0)=>({etapas:{},transf:{ok:true,demo:false,em:1},caderno:{ok:true,escolha:0},erros:[],previsoes:['vai dar 128'],concluida:true,concluidaEm:Date.now()-dias*86400000,xp:40});
const base=m=>JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false},missoes:m||{},notas:{},xp:0});
async function pagina(b,estado){const ctx=await b.newContext({acceptDownloads:true,bypassCSP:true});const p=await ctx.newPage();const erros=[];p.on('pageerror',e=>erros.push(e.message));
  await p.addInitScript(s=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',s)},estado);return {ctx,p,erros};}
(async()=>{const b=await chromium.launch();const erros=[];
  // 1
  {const {ctx,p,erros:e}=await pagina(b,base());
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
    await p.getByRole('link',{name:/Faça o diagnóstico/}).click();await p.waitForTimeout(200);
    ok(await p.getByRole('heading',{name:'O que você já sabe?'}).count()===1,'abre o diagnóstico');
    await p.getByRole('button',{name:'Começar o diagnóstico'}).click();
    // acerta as duas primeiras, erra a terceira, pula a quarta e para
    const ordem=MUNDOS.ordemSugerida;
    for(let i=0;i<3;i++){const L=LICOES[ordem[i]];const op=L.teste.opcoes.find(o=>i<2?o.ok:!o.ok);
      await p.locator('.opcao',{hasText:T(op.texto).slice(0,40)}).first().click();
      await p.locator('.escolha .acoes button').first().click();await p.waitForTimeout(60);
      await p.getByRole('button',{name:'Próxima pergunta'}).click();await p.waitForTimeout(60);}
    await p.getByRole('button',{name:'Não sei, pular'}).click();await p.waitForTimeout(60);
    await p.getByRole('button',{name:'Parar aqui e ver o resultado'}).click();await p.waitForTimeout(100);
    ok(await p.getByRole('heading',{name:'Você já sabe 2 de 4.'}).count()===1,'resultado: 2 de 4');
    const terceiro=missao(ordem[2]);
    ok(await p.getByRole('link',{name:'Começar por: '+T(terceiro.titulo)}).count()===1,'sugere começar pelo primeiro não sabido');
    const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
    ok(Object.keys(st.diagnostico).sort().join()===[ordem[0],ordem[1]].sort().join(),'guarda os mundos sabidos');
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
    ok(await p.getByText('Já sei (diagnóstico)').count()===2,'mapa marca os dois mundos');
    ok(await p.getByRole('link',{name:/Continuar:.*/}).first().textContent().then(x=>x.includes(T(terceiro.titulo))),'botão principal aponta para o próximo não sabido');
    ok(await p.getByRole('link',{name:'Refazer o diagnóstico'}).count()===1,'oferece refazer');
    erros.push(...e);await ctx.close();}
  // revisão dos mundos sabidos (marcados há 2 dias)
  {const s=JSON.parse(base());const d=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)-2;s.diagnostico={'prologo-echo':d};
    const {ctx,p,erros:e}=await pagina(b,JSON.stringify(s));
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
    ok(await p.getByText(/perguntas? para hoje/).count()===1,'conceitos dos mundos sabidos entram na revisão');
    erros.push(...e);await ctx.close();}
  // 2
  {const logica=MUNDOS.mundos.filter(w=>w.eixo==='logica').map(w=>w.missoes[0]);
    const m={};logica.slice(0,5).forEach(id=>m[id]=feito(3));
    {const {ctx,p,erros:e}=await pagina(b,base(m));
      await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
      ok(await p.getByRole('link',{name:'Ver o certificado do ato'}).count()===0,'sem certificado com o ato incompleto');
      await p.goto(BASE+'#/certificado/logica');await p.waitForTimeout(300);
      ok(await p.getByText(/Faltam mundos: 5 de 6/).count()===1,'página explica o que falta');
      erros.push(...e);await ctx.close();}
    m[logica[5]]=feito(1);
    {const {ctx,p,erros:e}=await pagina(b,base(m));
      await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
      await p.getByRole('link',{name:'Ver o certificado do ato'}).click();await p.waitForTimeout(300);
      ok(await p.getByRole('heading',{name:'Certificado de conclusão'}).count()===1,'certificado do Ato I');
      ok(await p.locator('.cert-mundos li').count()===6,'lista os 6 mundos');
      ok(await p.getByText('Explorador lógico').count()>=1,'mostra o selo do ato');
      await p.getByLabel('Seu nome no certificado').fill('Marina Teste');
      ok((await p.locator('.cert-nome').textContent())==='Marina Teste','nome aparece no certificado');
      await p.addScriptTag({content:fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')});
      const viol=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>v.id));
      ok(viol.length===0,'certificado sem violações de acessibilidade '+viol.join(','));
      const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
      ok(st.ajustes.nome==='Marina Teste','nome guardado nos ajustes do aparelho');
      ok(await p.evaluate(()=>import('./js/estado.js').then(E=>!('ajustes' in E.progresso())&&!JSON.stringify(E.progresso()).includes('Marina')))===true,'nome não vai para a conta');
      // 3
      await p.goto(BASE+'#/caderno');await p.waitForTimeout(300);
      const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Baixar o portfólio (página)'}).click()]);
      const html=fs.readFileSync(await dl.path(),'utf8');
      ok(dl.suggestedFilename()==='sepia-lab-portfolio.html','baixa sepia-lab-portfolio.html');
      ok(/Marina Teste/.test(html)&&/Explorador lógico/.test(html),'portfólio com nome e selo');
      ok(logica.every(id=>html.includes(T(missao(id).titulo).replace(/'/g,'&#39;').replace(/"/g,'&quot;'))),'portfólio com as 6 missões');
      ok(!/<script/i.test(html),'portfólio sem scripts');
      erros.push(...e);await ctx.close();}}
  // 4) missões integradoras no mapa e Operação Nereida concluída antes das 5 entregas
  {const m={'prologo-echo':feito(2),'sensor-variaveis':feito(2),alarme:feito(2),escaneamento:feito(2),inventario:feito(2),protocolo:feito(2),'operacao-nereida':{...feito(5),etapas:{grupos:{ok:true,pistaMax:0,demo:false},drift:{ok:true,pistaMax:0,demo:false},governanca:{ok:true,pistaMax:0,demo:false}},transf:{ok:true,demo:false},caderno:{ok:true,escolha:0}}};
    const {ctx,p,erros:e}=await pagina(b,base(m));
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
    ok(await p.getByRole('link',{name:/Missão integradora: O protocolo de mergulho/}).count()===1,'mapa mostra a integradora do Ato I');
    ok(await p.getByRole('link',{name:/Missão integradora: Maré de evidências/}).count()===1,'mapa mostra a integradora do Ato II');
    ok(await p.locator('.modulo',{hasText:'Operação Nereida'}).getByText('Concluída').count()===1,'Nereida antiga continua concluída');
    ok(await p.locator('.modulo',{hasText:'Operação Nereida'}).locator('.pips i.on').count()===4,'e mantém o nível 4');
    ok(await p.getByRole('link',{name:/Continuar:.*O protocolo de mergulho/}).count()===1,'a integradora entra no caminho sugerido');
    erros.push(...e);await ctx.close();}
  ok(erros.length===0,'sem erros de página '+erros.join(' | '));
  await b.close();if(falhas.length){console.error(falhas.length+' falha(s)');process.exit(1)}console.log('Marcos ok.');})();
