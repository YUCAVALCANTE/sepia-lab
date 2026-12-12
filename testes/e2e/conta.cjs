// Ponta a ponta da conta opcional, com o Supabase simulado (nenhuma requisição real sai daqui).
// 1) Quem não entra não faz nenhuma requisição para fora.
// 2) "Entrar" mostra os provedores ligados e manda para o login com PKCE, voltando para /sepia-lab/.
// 3) Com uma sessão guardada (como a do Coral.py), o progresso da nuvem é juntado ao local e enviado de volta.
// 4) Sair limpa o progresso deste navegador.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/conta.cjs
const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8765/';
const SB='https://mssudkzjvzbbdnlwnxso.supabase.co';const CHAVE='sb-mssudkzjvzbbdnlwnxso-auth-token';
const falhas=[];const ok=(c,msg)=>{console.log(c?'ok  ':'FALHA',msg);if(!c)falhas.push(msg)};
(async()=>{const b=await chromium.launch();
  const local={versao:2,lang:'pt',viuAbertura:true,ajustes:{ambiente:false,efeitos:false,movimento:true},missoes:{alarme:{etapas:{a:{ok:true,pistaMax:0,demo:false,em:1}},transf:null,caderno:null,erros:[],previsoes:[],concluida:false,xp:10}},notas:{},xp:10};
  // 1 e 2
  {const ctx=await b.newContext();const p=await ctx.newPage();const fora=[];const erros=[];
    p.on('pageerror',e=>erros.push(e.message));
    p.on('request',r=>{if(!r.url().startsWith(BASE))fora.push(r.url())});
    await ctx.route(SB+'/**',r=>{const u=r.request().url();
      if(u.includes('/auth/v1/settings'))return r.fulfill({json:{external:{google:true,github:true,azure:false}}});
      if(u.includes('/auth/v1/authorize'))return r.fulfill({status:200,contentType:'text/html',body:'<p>login simulado</p>'});
      return r.fulfill({status:404,body:''})});
    await p.addInitScript(s=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',s)},JSON.stringify(local));
    await p.goto(BASE+'#/mapa');await p.waitForTimeout(1500);
    ok(fora.length===0,'sem conta: nenhuma requisição para fora ('+fora.length+')');
    await p.getByRole('button',{name:'Entrar',exact:true}).click();
    await p.getByRole('button',{name:'Entrar com GitHub'}).waitFor({timeout:5000});
    ok(await p.getByRole('button',{name:'Entrar com Google'}).count()===1,'mostra Google');
    ok(await p.getByRole('button',{name:'Entrar com Microsoft'}).count()===0,'esconde provedor desligado');
    await Promise.all([p.waitForURL(/authorize/,{timeout:8000}),p.getByRole('button',{name:'Entrar com GitHub'}).click()]);
    const u=new URL(p.url());
    ok(u.searchParams.get('provider')==='github','vai para o login do GitHub');
    ok(u.searchParams.get('redirect_to')===BASE,'volta para a página do jogo: '+u.searchParams.get('redirect_to'));
    ok(!!u.searchParams.get('code_challenge'),'usa PKCE');
    ok(erros.length===0,'sem erros de página '+erros.join(' | '));
    await ctx.close();}
  // 3 e 4
  {const ctx=await b.newContext();const p=await ctx.newPage();const enviados=[];const erros=[];
    p.on('pageerror',e=>erros.push(e.message));
    const user={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',role:'authenticated',email:'pessoa@exemplo.org',app_metadata:{provider:'github'},user_metadata:{full_name:'Marina Teste'},created_at:'2026-01-01T00:00:00Z'};
    const exp=Math.floor(Date.now()/1000)+3600;
    const sessao={access_token:'x.y.z',token_type:'bearer',expires_in:3600,expires_at:exp,refresh_token:'r',user};
    const nuvem={versao:2,viuAbertura:true,xp:50,notas:{alarme:'nota da nuvem'},missoes:{'media-mediana':{etapas:{a:{ok:true,demo:false,em:5}},transf:{ok:true,demo:false,em:6},caderno:{ok:true},erros:[],previsoes:[],concluida:true,concluidaEm:7,xp:50}}};
    await ctx.route(SB+'/**',async r=>{const q=r.request();const u=q.url();
      if(u.includes('/rest/v1/progresso_sepia')&&q.method()==='GET')return r.fulfill({json:{dados:nuvem}});
      if(u.includes('/rest/v1/progresso_sepia')&&q.method()==='POST'){enviados.push(JSON.parse(q.postData()));return r.fulfill({status:201,body:''})}
      if(u.includes('/auth/v1/user'))return r.fulfill({json:user});
      if(u.includes('/auth/v1/logout'))return r.fulfill({status:204,body:''});
      return r.fulfill({status:404,body:''})});
    await p.addInitScript(([s,k,ses])=>{if(!localStorage.getItem('sepia-lab:v1')){localStorage.setItem('sepia-lab:v1',s);localStorage.setItem(k,ses)}},[JSON.stringify(local),CHAVE,JSON.stringify(sessao)]);
    await p.goto(BASE+'#/mapa');
    await p.getByRole('button',{name:'Conta de Marina Teste'}).waitFor({timeout:8000});
    await p.waitForTimeout(1500);
    const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
    ok(st.missoes.alarme&&st.missoes['media-mediana']?.concluida,'juntou o progresso local e o da nuvem');
    ok(st.xp===60,'XP somado sem duplicar: '+st.xp);
    ok(st.notas.alarme==='nota da nuvem','trouxe a nota da nuvem');
    ok(enviados.length>0&&enviados.at(-1).dados.missoes.alarme&&!('ajustes' in enviados.at(-1).dados),'enviou o progresso junto, sem os ajustes do aparelho');
    await p.getByRole('button',{name:'Conta de Marina Teste'}).click();
    await p.getByText('Conectado como').waitFor();
    await p.getByRole('button',{name:'Sair',exact:true}).click();
    await p.getByRole('button',{name:'Entrar',exact:true}).waitFor({timeout:5000});
    const st2=await p.evaluate(()=>JSON.parse(localStorage.getItem('sepia-lab:v1')));
    ok(Object.keys(st2.missoes).length===0&&st2.ajustes.movimento===true,'sair limpa o progresso e mantém os ajustes');
    ok(erros.length===0,'sem erros de página '+erros.join(' | '));
    await ctx.close();}
  // 5) Volta do login (?code=...): troca o código pela sessão e limpa o endereço sem perder a tela
  {const ctx=await b.newContext();const p=await ctx.newPage();const erros=[];let trocou=false,leituras=0;
    p.on('pageerror',e=>erros.push(e.message));
    const user={id:'00000000-0000-4000-8000-000000000002',aud:'authenticated',email:'outra@exemplo.org',app_metadata:{provider:'google'},user_metadata:{name:'Rui'}};
    await ctx.route(SB+'/**',async r=>{const q=r.request();const u=q.url();
      if(u.includes('/auth/v1/token')){trocou=u.includes('grant_type=pkce');return r.fulfill({json:{access_token:'a.b.c',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r2',user}})}
      if(u.includes('/rest/v1/progresso_sepia')&&q.method()==='GET'){leituras++;return r.fulfill({json:[]})}
      if(u.includes('/rest/v1/progresso_sepia'))return r.fulfill({status:201,body:''});
      if(u.includes('/auth/v1/user'))return r.fulfill({json:user});
      return r.fulfill({status:404,body:''})});
    await p.addInitScript(k=>{if(!localStorage.getItem('sepia-lab:v1'))localStorage.setItem('sepia-lab:v1',JSON.stringify({versao:2,lang:'pt',viuAbertura:true,ajustes:{ambiente:false,efeitos:false}}));localStorage.setItem(k+'-code-verifier',JSON.stringify('verificador-de-teste-0123456789-abcdefghijklmnop'))},CHAVE);
    await p.goto(BASE+'?code=codigo-de-teste#/biblioteca');
    await p.getByRole('button',{name:'Conta de Rui'}).waitFor({timeout:8000});
    ok(trocou,'trocou o código pela sessão (PKCE)');
    ok(!p.url().includes('code='),'tirou o código do endereço: '+p.url());
    ok(p.url().endsWith('#/biblioteca'),'manteve a tela');
    await p.waitForTimeout(800);ok(leituras===1,'lê a nuvem uma vez só: '+leituras);
    ok(erros.length===0,'sem erros de página '+erros.join(' | '));
    await ctx.close();}
  await b.close();
  if(falhas.length){console.error(falhas.length+' falha(s)');process.exit(1)}console.log('Conta ok.');})();
