// Auditoria automática de acessibilidade (axe-core, WCAG 2.0 a 2.2 A/AA) em todas as telas e na
// lição curta e primeira etapa de cada missão, em modo normal, alto contraste e celular.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/acessibilidade.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const RAIZ=path.resolve(__dirname,'../..')+'/';const BASE=process.env.BASE||'http://localhost:8765/';
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const mundos=JSON.parse(fs.readFileSync(RAIZ+'conteudo/mundos.json'));
(async()=>{const b=await chromium.launch();
const resultado={};
for (const modo of (process.env.MODOS||'normal,contraste,movel,320px').split(',')){
const p=await b.newPage(modo==='movel'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,bypassCSP:true}:modo==='320px'?{viewport:{width:320,height:640},isMobile:true,hasTouch:true,bypassCSP:true}:{viewport:{width:1280,height:900},bypassCSP:true});
await p.addInitScript(m=>localStorage.setItem('sepia-lab:v1',JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false,contraste:m==='contraste'}})),modo);
const telas=['#/inicio','#/mapa','#/revisao','#/diagnostico','mundos/decomposicao-e-algoritmos/','mundos/etica-limites-monitoramento-e-projeto-final/','#/sobre','#/biblioteca','#/caderno','#/mundo/signal',...Array.from({length:18},(_,i)=>'#/oficina/'+(i+1)),...mundos.ordemSugerida.flatMap(id=>['#/missao/'+id,'#/missao/'+id+'@etapa'])];
for(const h of telas){
  await p.goto(BASE+h.replace('@etapa',''));await p.waitForSelector('main');await p.waitForTimeout(350);
  // nas missões, passa da abertura para a lição curta e, em '@etapa', pula a lição até a primeira etapa
  if(h.startsWith('#/missao/')){for(let i=0;i<4;i++){const c=p.getByRole('button',{name:'Continuar',exact:true});if(await c.count())await c.first().click();await p.waitForTimeout(60);}
    if(h.endsWith('@etapa')){const pular=p.getByRole('button',{name:'Já sei isso, pular a lição'});if(await pular.count())await pular.click();}
    await p.waitForTimeout(400);}
  await p.addScriptTag({content:AXE});
  const r=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});const v=r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,3).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').split('\n')[1])}));
    // Reflow (WCAG 1.4.10): nenhuma rolagem lateral. Alvos de toque (WCAG 2.5.8): pelo menos 24 px, exceto links no meio do texto.
    const sobra=document.documentElement.scrollWidth-document.documentElement.clientWidth;if(sobra>0)v.push({id:'rolagem-horizontal',impact:'serious',n:1,ex:[sobra+'px']});
    const peq=[...document.querySelectorAll('button,a,summary,input,select,[role=button],[role=tab]')].filter(e=>{const q=e.getBoundingClientRect();return q.width>0&&getComputedStyle(e).visibility!=='hidden'&&(q.width<24||q.height<24)&&!e.closest('p, li, td, dd, figcaption')&&!(e.tagName==='INPUT'&&e.closest('label'))}).map(e=>(e.textContent||e.getAttribute('aria-label')||e.tagName).trim().slice(0,30));
    if(peq.length)v.push({id:'alvo-menor-que-24px',impact:'serious',n:peq.length,ex:peq.slice(0,3)});
    // Foco à vista (WCAG 2.4.11): o que recebe foco não pode ficar atrás de uma barra presa na tela.
    const presas=[...document.querySelectorAll('body *')].filter(e=>['sticky','fixed'].includes(getComputedStyle(e).position)&&getComputedStyle(e).pointerEvents!=='none'&&e.getBoundingClientRect().height>0);
    document.documentElement.style.scrollBehavior='auto';
    const cob=[...document.querySelectorAll('main a[href],main button,main input,main select,main textarea,main summary,main [tabindex="0"]')].filter(e=>{if(e.disabled||!e.getClientRects().length)return false;e.focus();if(document.activeElement!==e)return false;const q=e.getBoundingClientRect(),m=q.top+q.height/2,x=q.left+q.width/2;return presas.some(b=>{const k=b.getBoundingClientRect();return !b.contains(e)&&!e.contains(b)&&m>k.top&&m<k.bottom&&x>k.left&&x<k.right})}).map(e=>(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,30));
    if(cob.length)v.push({id:'foco-coberto',impact:'serious',n:cob.length,ex:cob.slice(0,3)});return v;});
  resultado[modo+' '+h]=r;
}
await p.close();}
const resumo={};for(const [k,v] of Object.entries(resultado))for(const x of v){resumo[x.id]=resumo[x.id]||{impact:x.impact,telas:[],ex:x.ex};resumo[x.id].telas.push(k)}
for(const [id,r] of Object.entries(resumo))console.log(id,r.impact,r.telas.length,'telas',r.telas.slice(0,4).join(' | '),'\n   ',r.ex.join('\n    '));
console.log('telas verificadas',Object.keys(resultado).length);
await b.close();
const n=Object.keys(resumo).length;if(n){console.error(`${n} tipo(s) de violação`);process.exit(1);}console.log('Nenhuma violação.');})();
