// Ponta a ponta do certificado do curso com código de validação (base comum do hub: docs/certificados.md),
// com o Supabase e o ajudante /code-fauna/js/certificado.js simulados (nenhuma requisição real sai daqui):
// 1) sem conta, a página pede para entrar e não mostra código;
// 2) com conta e as 20 missões, envia o progresso antes de emitir, mostra o código, o QR e o link do validador;
// 3) se a conta ainda não tem o curso salvo, explica quanto falta;
// 4) os certificados de ato avisam que não têm código.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/certificado-codigo.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const RAIZ=path.resolve(__dirname,'../..')+'/';const BASE=process.env.BASE||'http://localhost:8765/';
const SB='https://mssudkzjvzbbdnlwnxso.supabase.co';const CHAVE='sb-mssudkzjvzbbdnlwnxso-auth-token';
const ORDEM=JSON.parse(fs.readFileSync(RAIZ+'conteudo/mundos.json')).ordemSugerida;
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
const feito=()=>({etapas:{},transf:{ok:true,demo:false,em:1},caderno:{ok:true,escolha:0},erros:[],previsoes:[],concluida:true,concluidaEm:Date.now()-86400000,xp:40});
const tudo=()=>Object.fromEntries(ORDEM.map(id=>[id,feito()]));
const base=m=>JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{movimento:true,ambiente:false,efeitos:false},missoes:m,notas:{},xp:0});
// ajudante falso com a mesma interface do hub (emitir chama a função emitir_certificado do banco)
const AJUDANTE=`window.CodeFaunaCertificado={cargaHoraria:j=>({lab:3})[j]||null,VALIDAR:'https://yucavalcante.com/code-fauna/validar/',
  urlValidacao:c=>'https://yucavalcante.com/code-fauna/validar/?c='+c,
  async emitir(sb,jogo,nome){const r=await sb.rpc('emitir_certificado',{p_jogo:jogo,p_nome:nome});
    if(r.error){const m=['precisa_entrar','curso_incompleto','nome_invalido','curso_sem_certificado'].find(x=>String(r.error.message).includes(x))||'rede';const e=Object.assign(new Error(m),{motivo:m});try{Object.assign(e,JSON.parse(r.error.details))}catch(_){}throw e}
    return r.data},
  qrSvg:c=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" role="img" aria-label="QR code para validar o certificado '+c+'"><rect width="10" height="10"/></svg>'};`;
const user={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',role:'authenticated',email:'pessoa@exemplo.org',app_metadata:{provider:'github'},user_metadata:{full_name:'Marina Teste'},created_at:'2026-01-01T00:00:00Z'};
const sessao=()=>({access_token:'x.y.z',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r',user});
async function abrir(b,{missoes,logado,incompleto}){
  const ctx=await b.newContext({bypassCSP:true});const p=await ctx.newPage();const erros=[];const ordem=[];
  p.on('pageerror',e=>erros.push(e.message));
  await ctx.route(BASE+'code-fauna/js/**',r=>r.fulfill({contentType:'text/javascript',body:r.request().url().endsWith('certificado.js')?AJUDANTE:'window.qrcode=function(){};'}));
  await ctx.route(SB+'/**',async r=>{const q=r.request();const u=q.url();
    if(u.includes('/rest/v1/progresso_sepia')&&q.method()==='GET')return r.fulfill({json:{dados:{versao:2,missoes}}});
    if(u.includes('/rest/v1/progresso_sepia')){ordem.push('progresso');return r.fulfill({status:201,body:''})}
    if(u.includes('/rest/v1/rpc/emitir_certificado')){ordem.push('emitir:'+JSON.parse(q.postData()).p_nome);
      if(incompleto)return r.fulfill({status:400,json:{code:'P0001',message:'curso_incompleto',details:'{"feitos":18,"minimo":20}'}});
      return r.fulfill({json:{codigo:'CF-SPL-7K3Q-92XM',nome:JSON.parse(q.postData()).p_nome,jogo:'lab',curso_pt:'Sepia.lab',curso_en:'Sepia.lab',emitido_em:'2026-12-12T15:00:00Z',url:'https://yucavalcante.com/code-fauna/validar/?c=CF-SPL-7K3Q-92XM'}})}
    if(u.includes('/auth/v1/user'))return r.fulfill({json:user});
    if(u.includes('/auth/v1/settings'))return r.fulfill({json:{external:{google:true,github:true,azure:false}}});
    return r.fulfill({status:404,body:''})});
  await p.addInitScript(([s,k,ses,logado])=>{if(!localStorage.getItem('sepia-lab:v1')){localStorage.setItem('sepia-lab:v1',s);if(logado)localStorage.setItem(k,ses)}},[base(missoes),CHAVE,JSON.stringify(sessao()),!!logado]);
  await p.goto(BASE+'#/certificado/curso');
  if(logado)await p.getByRole('button',{name:'Conta de Marina Teste'}).waitFor({timeout:8000});
  await p.waitForTimeout(800);
  return {ctx,p,erros,ordem};}
(async()=>{const b=await chromium.launch();const erros=[];
  // 1
  {const {ctx,p,erros:e}=await abrir(b,{missoes:tudo()});
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(300);
    await p.getByRole('link',{name:'Certificado do curso completo'}).click();await p.waitForTimeout(300);
    ok(await p.getByRole('heading',{name:'Certificado do curso'}).count()===1,'mapa leva ao certificado do curso');
    ok(await p.getByText('Entre com a sua conta Code Fauna para emitir o certificado com código de validação.').count()===1,'sem conta: pede para entrar');
    ok(await p.locator('.cert-codigo').count()===0,'sem conta: nenhum código');
    ok((await p.locator('.cert-carga').textContent())==='Carga horária: 3 horas','sem conta: mostra a carga horária');
    erros.push(...e);await ctx.close();}
  // 2
  {const {ctx,p,erros:e,ordem}=await abrir(b,{missoes:tudo(),logado:true});
    ok((await p.getByLabel('Seu nome no certificado').inputValue())==='Marina Teste','nome vem da conta');
    await p.getByLabel('Seu nome no certificado').fill('Marina T. Souza');
    await p.getByRole('button',{name:'Emitir certificado com código'}).click();
    await p.locator('.cert-codigo').waitFor({timeout:5000});
    ok((await p.locator('.cert-codigo').textContent())==='CF-SPL-7K3Q-92XM','mostra o código');
    ok(await p.locator('.cert-qr svg').count()===1,'mostra o QR code');
    ok((await p.locator('.cert-carga').textContent())==='Carga horária: 3 horas','mostra a carga horária do hub');
    ok((await p.getByRole('link',{name:'yucavalcante.com/code-fauna/validar/'}).getAttribute('href')).endsWith('?c=CF-SPL-7K3Q-92XM'),'link para o validador');
    ok((await p.locator('.cert-nome').textContent())==='Marina T. Souza','nome emitido no certificado');
    await p.addScriptTag({content:fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')});
    const viol=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>v.id));
    ok(viol.length===0,'página do certificado sem violações de acessibilidade '+viol.join(','));
    const i=ordem.lastIndexOf('progresso'),j=ordem.indexOf('emitir:Marina T. Souza');
    ok(i>=0&&j>i,'envia o progresso antes de emitir: '+ordem.join(','));
    await p.reload();await p.getByRole('button',{name:'Conta de Marina Teste'}).waitFor({timeout:8000});await p.waitForTimeout(500);
    ok((await p.locator('.cert-codigo').textContent())==='CF-SPL-7K3Q-92XM','o código continua na volta à página');
    erros.push(...e);await ctx.close();}
  // 3
  {const {ctx,p,erros:e}=await abrir(b,{missoes:tudo(),logado:true,incompleto:true});
    await p.getByRole('button',{name:'Emitir certificado com código'}).click();await p.waitForTimeout(800);
    ok(await p.getByText(/faltam 2 missões/).count()===1,'curso incompleto na conta: diz quanto falta');
    erros.push(...e);await ctx.close();}
  // 4
  {const m=tudo();delete m['operacao-nereida'];
    const {ctx,p,erros:e}=await abrir(b,{missoes:m});
    ok(await p.getByText(/Você concluiu 19 de 20 missões/).count()===1,'curso incompleto: mostra o progresso');
    await p.goto(BASE+'#/certificado/logica');await p.waitForTimeout(300);
    ok(await p.getByText(/Os certificados de ato são marcos pessoais, sem código/).count()===1,'certificado de ato avisa que não tem código');
    erros.push(...e);await ctx.close();}
  ok(erros.length===0,'sem erros de página '+erros.join(' | '));
  await b.close();if(falhas.length){console.error(falhas.length+' falha(s)');process.exit(1)}console.log('Certificado com código ok.');})();
