let recuperando=false;
async function ativarPush(){
 try{
  if(!(window.navigator.standalone===true||window.matchMedia('(display-mode: standalone)').matches)){aviso('Para ativar as notificações, primeiro instale o Páginas & Encantos na tela inicial como aplicativo. No iPhone: Safari → Compartilhar → Adicionar à Tela de Início. No Android: Chrome → ⋮ → Instalar aplicativo. Depois abra o ícone instalado e tente novamente. 💜');return}
  if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){aviso('Este navegador não oferece notificações push. No iPhone, adicione o clube à Tela de Início e abra pelo ícone.');return}
  if(!eu?.id){aviso('Entre na sua conta para ativar os avisos.');return}
  const permission=await Notification.requestPermission();
  if(permission!=='granted'){aviso('As notificações não foram autorizadas nas configurações do celular.');return}
  const reg=await navigator.serviceWorker.register('/Paginas-encanto/sw.js',{scope:'/Paginas-encanto/'});
  const key='BG6grXI33xDQMoYc-Arejlpf90DmYT-RfvBu_SuNDq_ebIw3BwAlUr6WsPaz0Tgf8KIkMYfmmdVL9jD3_M1TH5w';
  const bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
  const result=await db.from('push_subscriptions').upsert({usuario:eu.id,endpoint:sub.endpoint,subscription:sub.toJSON()},{onConflict:'endpoint'});
  if(result.error)throw result.error;
  aviso('Prontinho! Você receberá os avisos do clube neste aparelho. 💜');
  $('#push-ativar').textContent='🔔 Avisos ativados';
 }catch(e){console.error(e);aviso('Não foi possível ativar: '+(e.message||'verifique as permissões do navegador.'))}
}

document.head.insertAdjacentHTML('beforeend','<style>.voa{position:fixed;pointer-events:none;font-size:1.3rem;opacity:.6;animation:voa 14s ease-in-out infinite alternate}@keyframes voa{50%{transform:translate(30px,-60px) rotate(15deg)}}.rosto{display:block;margin:auto;width:170px;border-radius:24px;border:3px solid #e8d29a}@media(prefers-reduced-motion:reduce){.voa{animation:none}}</style>');
['🦋 8% 20%','✨ 88% 45%','🦋 80% 82%'].forEach(s=>{const[e,l,t]=s.split(' '),i=document.createElement('span');i.className='voa';i.textContent=e;i.style.cssText=`left:${l};top:${t}`;i.setAttribute('aria-hidden','true');document.body.append(i)});

async function depois(){const h=location.hash.slice(1).split('/')[0];
 if(recuperando)return novaSenha();
 if(eu?.status!=='aprovado')return;
 await run(db.rpc('fechar_votacoes'));await run(db.rpc('conferir'));
 const n=(await run(db.from('notificacoes').select('id').eq('lida',false))).length;
 $('#sino')?.remove();$('nav').insertAdjacentHTML('beforeend',`<button id="sino" class="l" aria-label="Notificações" onclick="location.hash='notas'">🔔 ${n||''}</button>`);
 $('#push-ativar')?.remove();$('nav').insertAdjacentHTML('beforeend','<button id="push-ativar" class="l" type="button">🔔 Ativar avisos</button>');$('#push-ativar').onclick=ativarPush;
 if(!eu.boasvindas&&!h)return boasvindas();
 if(h&&!app.querySelector('.rosto'))app.insertAdjacentHTML('afterbegin','<img class="rosto" src="'+pose(h)+'" alt="Lexy">');
 if(h)return;
 const hoje=new Date().toLocaleDateString('sv'),agora=new Date().toISOString();
 const[l,v,p,d]=await Promise.all([run(db.from('leituras').select('*,livros(titulo,autor,capa)').lte('inicio',hoje).gte('fim',hoje)),run(db.from('votacoes').select().gt('fim',agora).order('fim')),run(db.from('posts').select('texto').order('criado',{ascending:false}).limit(3)),run(db.from('avisos').select().eq('destaque',true))]);
 app.insertAdjacentHTML('beforeend',d.map(a=>`<div class="c" style="border-color:#6d35a0"><h3>⭐ ${x(a.titulo)}</h3>${x(a.texto)}</div>`).join('')
 +l.map(r=>`<div class="c">${capa(r.livros.capa)}<h3>Lendo agora</h3><a href="#leituras/${r.id}">${x(r.livros.titulo)}</a>, ${x(r.livros.autor)}</div>`).join('')
 +v.map(o=>`<div class="c"><a href="#votacoes">🗳️ ${x(o.titulo)}</a></div>`).join('')
 +(p.length?'<h2>Novidades</h2>'+p.map(o=>`<div class="c"><a href="#feed">${x(o.texto.slice(0,100))}</a></div>`).join(''):''))}

function boasvindas(){app.innerHTML=`<div class="c" style="text-align:center"><img class="hero" src="lexy-feliz.jpg" alt="Lexy"><h1>Bem-vindo(a), ${x(eu.nome)}! 💜</h1><p>A Lexy abriu as portas deste universo para você. Deixe um recado, escolha sua próxima leitura e procure os mimos escondidos.</p><button id="vamos">Começar</button></div>`;
 $('#vamos').onclick=async()=>{await run(db.from('perfis').update({boasvindas:true}).eq('id',eu.id));eu.boasvindas=true;location.hash='p/'+eu.id}}

async function sininho(){const l=await run(db.from('notificacoes').select().order('criado',{ascending:false}).limit(50));
 app.innerHTML='<h2>Notificações 🔔</h2>'+(l.map(n=>`<div class="c">${n.lida?'':'● '}<a href="#${x(n.link)}">${x(n.texto)}</a><br><small>${new Date(n.criado).toLocaleString('pt-BR')}</small></div>`).join('')||'<p>Nada por aqui ainda.</p>');
 await run(db.from('notificacoes').update({lida:true}).eq('lida',false))}

function busca(){app.innerHTML=`<h2>Pesquisar 🔎</h2><form id="bs">${campo('q','O que você procura?')}${sel('f','Filtro',['Tudo','Livros e autores','Integrantes','Publicações','Eventos'].map(t=>[t,t]))}<button>Pesquisar</button></form><div id="rs"></div>`;
 form('bs',async({q,f})=>{const t='%'+q.replace(/[%,()]/g,'')+'%',ou=(a,b)=>`${a}.ilike."${t}",${b}.ilike."${t}"`;
  const fontes=[['Livros e autores',db.from('livros').select().or(ou('titulo','autor')),o=>['votacoes',o.titulo+', '+o.autor]],['Livros e autores',db.from('estante').select().or(ou('titulo','autor')),o=>['estante/'+o.usuario,o.titulo+', '+o.autor]],['Integrantes',db.from('perfis').select().eq('status','aprovado').or(ou('nome','usuario')),o=>['p/'+o.id,o.nome]],['Publicações',db.from('posts').select().ilike('texto',t),o=>['feed',o.texto.slice(0,80)]],['Eventos',db.from('eventos').select().ilike('titulo',t),o=>['eventos',o.titulo]]].filter(z=>f==='Tudo'||z[0]===f);
  let out='';for(const[nome,c,m]of fontes)for(const o of await run(c)){const[h,r]=m(o);out+=`<div class="c"><small>${nome}</small><br><a href="#${h}">${x(r)}</a></div>`}
  $('#rs').innerHTML=out||'<p>Nada encontrado.</p>'})}

async function gestao(){const safe=async(q,fallback=[])=>{try{return await run(q)}catch(e){console.error('Falha ao carregar seção administrativa',e);return fallback}};const[ps,av]=await Promise.all([safe(db.from('perfis').select().order('nome')),safe(db.from('avisos').select().order('criado',{ascending:false}).limit(10))]);const tot=await Promise.all(['posts','recados','livros','eventos'].map(async t=>{try{const r=await db.from(t).select('id',{count:'exact',head:true});return r.error?0:(r.count??0)}catch(e){return 0}}));
 const perfis=Array.isArray(ps)?ps:[],avisos=Array.isArray(av)?av:[];
 const dono=eu.papel==='principal',m=perfis.filter(p=>p.papel!=='principal');
 app.insertAdjacentHTML('beforeend',`<div class="c"><h3>Estatísticas</h3>${perfis.filter(p=>p.status==='aprovado').length} integrantes · ${perfis.filter(p=>p.status==='pendente').length} pendentes · ${tot[0]} publicações · ${tot[1]} recados · ${tot[2]} livros · ${tot[3]} eventos</div>`
 +gaveta('Destacar comunicados',avisos.map(a=>`<p>${x(a.titulo)} <button class="l" data-d="${a.id}">${a.destaque?'Remover destaque':'Destacar'}</button></p>`).join(''))
 +gaveta('Gerenciar integrantes',m.map(p=>`<div class="c">${img(p)}<b>${x(p.nome)}</b> (${p.papel})${dono?sel('papel-'+p.id,'Papel',['integrante','moderador','admin'].map(t=>[t,t]),p.papel):''}${p.papel==='integrante'?`<br><button class="l" data-ed="${p.id}">Editar</button> <button class="l" data-rm="${p.id}">Remover</button>`:''}</div>`).join('')));
 const fim=async q=>{await run(q);location.hash='admin';rota().then(depois)};
 app.querySelectorAll('select[name^="papel-"]').forEach(s=>s.onchange=()=>fim(db.rpc('definir_papel',{quem:s.name.slice(6),novo:s.value})));
 acoes({d:id=>fim(db.from('avisos').update({destaque:!avisos.find(a=>a.id==id).destaque}).eq('id',id)),
  rm:(id,b)=>{if(b.textContent!=='Confirmar remoção')return b.textContent='Confirmar remoção';return fim(db.rpc('remover',{quem:id}))},
  ed:(id,b)=>{const p=m.find(p=>p.id===id);b.insertAdjacentHTML('beforebegin',`<form id="em">${campo('n','Nome',p.nome)}${campo('b','Biografia',p.bio,'text','')}<button>Salvar</button></form>`);form('em',d=>fim(db.rpc('editar_membro',{quem:id,...d})))}})}

async function esqueci(){const e=$('[name=email]').value;if(!e)return aviso('Escreva seu e-mail no campo acima.');
 await run(db.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname}));aviso('Enviamos um link para o seu e-mail.')}
function novaSenha(){app.innerHTML='<h2>Nova senha</h2><form id="ns"><input name="password" type="password" minlength="8" aria-label="Nova senha" required><button>Salvar senha</button></form>';
 form('ns',async d=>{await run(db.auth.updateUser(d));recuperando=false;aviso('Senha alterada 💜');location.hash=''})}


async function painelPush(){
 if(!adm()){app.innerHTML='<p>Acesso restrito à administração.</p>';return}
 app.innerHTML='<h2>🔔 Enviar notificações</h2><p>Envie um aviso para todos os aparelhos que ativaram as notificações do Páginas &amp; Encantos.</p><form id="push-form" class="c">'+campo('titulo','Título da notificação','🐉 A Lexy deixou um rastro!')+area('mensagem','Mensagem','Tem um novo tesouro escondido no clube. Venha descobrir!')+'<button type="submit">Enviar notificação agora</button></form><div class="c"><b>Como funciona</b><p>As integrantes precisam entrar no clube e tocar em “Ativar avisos”. O envio só alcança aparelhos que autorizaram as notificações.</p></div>';
 form('push-form',async d=>{const b=$('#push-form button');b.disabled=true;b.textContent='Enviando…';try{const r=await db.functions.invoke('send-push-notification',{body:{title:d.titulo,message:d.mensagem,url:'/Paginas-encanto/app.html#mimos'}});if(r.error)throw r.error;if(r.data?.error)throw new Error(r.data.error);aviso('Enviado para '+r.data.sent+' aparelho(s). Falhas: '+r.data.failed+'.');}finally{b.disabled=false;b.textContent='Enviar notificação agora'}});
}

async function catalogo(){
 const rows=await run(db.from('livros').select('id,titulo,autor,sinopse,capa,isbn,editora').order('titulo'));
 const grupo=s=>{
  const t=(s||'').match(/^\[([^\]]+)\]/)?.[1]?.toUpperCase()||'OUTROS';
  if(t.includes('ROMANTASIA'))return 'Romantasia';
  if(t.includes('FANTASIA'))return 'Fantasia';
  if(t.includes('ROMANCE'))return 'Romance';
  if(t.includes('SUSPENSE'))return 'Suspense';
  if(t.includes('TERROR'))return 'Terror';
  return 'Outros';
 };
 const resumo=s=>(s||'').replace(/^\[[^\]]+\]\s*/,'');
 app.innerHTML='<h2>📚 Catálogo de livros</h2><p>Uma biblioteca de mundos mágicos, amores, mistérios e histórias para arrepiar. Escolha sua próxima leitura! 🦋</p>'+
  '<div class="c"><input id="catalogo-q" placeholder="Buscar por título ou autora..." aria-label="Buscar livros"><select id="catalogo-f" aria-label="Filtrar gênero"><option value="">Todos os gêneros</option><option>Fantasia</option><option>Romantasia</option><option>Romance</option><option>Suspense</option><option>Terror</option></select><small>'+rows.length+' livros no catálogo</small></div>'+
  '<div id="catalogo-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:12px">'+
  rows.map(o=>'<article class="c catalogo-livro" data-title="'+x((o.titulo+' '+o.autor).toLowerCase())+'" data-genre="'+grupo(o.sinopse)+'" style="margin:0;min-width:0">'+
   '<div style="display:flex;gap:12px;align-items:flex-start">'+
    '<img class="catalogo-capa" src="'+x(o.capa||'')+'" data-isbn="'+x(o.isbn||'')+'" data-title="'+x(o.titulo)+'" data-author="'+x(o.autor||'')+'" alt="Capa de '+x(o.titulo)+'" loading="lazy" style="width:94px;height:142px;object-fit:cover;border-radius:9px;box-shadow:0 4px 12px #49315a22;flex-shrink:0;background:#f0e8f8">'+
    '<div style="min-width:0"><small>'+grupo(o.sinopse)+'</small><h3 style="margin:5px 0">'+x(o.titulo)+'</h3><b>'+x(o.autor||'Autoria não informada')+'</b></div>'+
   '</div><p style="margin-top:12px">'+x(resumo(o.sinopse))+'</p></article>').join('')+
  '</div><p id="catalogo-vazio" hidden>Nenhum livro encontrado com esse filtro.</p>';
 const filtrar=()=>{
  const q=$('#catalogo-q').value.toLowerCase(),g=$('#catalogo-f').value;let n=0;
  app.querySelectorAll('.catalogo-livro').forEach(el=>{const ok=el.dataset.title.includes(q)&&(!g||el.dataset.genre===g);el.hidden=!ok;if(ok)n++});
  $('#catalogo-vazio').hidden=n>0;
 };
 $('#catalogo-q').oninput=filtrar;$('#catalogo-f').onchange=filtrar;
 // Busca a capa original no Google Livros, priorizando o ISBN da edição cadastrada.
 const normalizar=s=>(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const conferirCapa=async img=>{
  const titulo=img.dataset.title,autor=img.dataset.author;
  const isbn=img.dataset.isbn||((img.getAttribute('src')||'').match(/isbn[/=:]([0-9Xx-]{10,17})/)||[])[1]||'';
  let q=isbn?'isbn:'+isbn.replace(/[^0-9Xx]/g,''):'intitle:"'+titulo+'" inauthor:"'+autor+'"';
  try{
   let resposta=await fetch('https://www.googleapis.com/books/v1/volumes?'+new URLSearchParams({q,langRestrict:'pt',maxResults:'8',printType:'books'}));
   if(!resposta.ok)throw new Error('Busca de capas indisponível');
   let dados=await resposta.json(),itens=dados.items||[];
   if(!itens.length&&isbn){q='intitle:"'+titulo+'" inauthor:"'+autor+'"';resposta=await fetch('https://www.googleapis.com/books/v1/volumes?'+new URLSearchParams({q,langRestrict:'pt',maxResults:'8',printType:'books'}));if(resposta.ok){dados=await resposta.json();itens=dados.items||[]}}
   const nt=normalizar(titulo),na=normalizar(autor);
   const livro=itens.find(v=>{
    const vi=v.volumeInfo||{},vt=normalizar(vi.title),va=normalizar((vi.authors||[]).join(' '));
    const tituloCerto=vt===nt||vt.includes(nt)||nt.includes(vt);
    const autorCerto=!na||va.includes(na)||na.split(' ').filter(p=>p.length>3).some(p=>va.includes(p));
    const isbnCerto=!isbn||(vi.industryIdentifiers||[]).some(z=>z.identifier.replace(/[^0-9Xx]/g,'')===isbn.replace(/[^0-9Xx]/g,''));
    return tituloCerto&&autorCerto&&isbnCerto&&vi.imageLinks;
   });
   if(livro){const capas=livro.volumeInfo.imageLinks;img.src=(capas.extraLarge||capas.large||capas.medium||capas.thumbnail||capas.smallThumbnail).replace(/^http:/,'https:')}
  }catch(e){console.warn('Não foi possível localizar a capa original de '+titulo,e)}
 };
 const capas=[...app.querySelectorAll('.catalogo-capa')];
 if('IntersectionObserver' in window){
  const observador=new IntersectionObserver(entradas=>entradas.forEach(e=>{if(e.isIntersecting){observador.unobserve(e.target);conferirCapa(e.target)}}),{rootMargin:'350px'});
  capas.forEach(img=>observador.observe(img));
 }else capas.forEach(conferirCapa);
}
