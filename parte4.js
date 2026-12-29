const staff=()=>eu.papel!=='integrante';
const POSES={integrantes:'deitada',amizade:'feliz',p:'estrela',votacoes:'pilha',leituras:'lendo',estante:'livro',feed:'feliz',eventos:'pilha',mimos:'estrela',busca:'deitada',notas:'sono',admin:'pilha'};
const pose=h=>`lexy-${POSES[h]||'estrela'}.jpg`;
async function certificado(q){app.innerHTML=`<div class="c" style="text-align:center;border:6px double #d9b96a"><img class="rosto" src="lexy-feliz.jpg" alt="Lexy"><h1>Certificado de Descoberta</h1><p>Páginas &amp; Encantos certifica que</p><h2>${x(eu.nome)}</h2><p>encontrou um mimo secreto em ${new Date(q).toLocaleDateString('pt-BR')}. ✨</p></div><p>Tire uma captura de tela para guardar.</p><button onclick="mimos()">Voltar</button>`;scrollTo(0,0)}
const g0=gestao;
gestao=async()=>{await g0();
 const C=[['livros','Livros',['titulo','autor','sinopse'],'votacoes'],['votacoes','Votações',['titulo','fim'],'votacoes'],['leituras','Leituras',['metas','fim'],'leituras'],['eventos','Eventos',['titulo','descricao','data'],'eventos']]
  .filter(c=>eu.papel==='principal'||eu.perms.includes(c[3]));
 const d=await Promise.all(C.map(c=>run(db.from(c[0]).select())));
 app.insertAdjacentHTML('beforeend',C.map(([t,n,cs],i)=>gaveta('Editar '+n.toLowerCase(),d[i].map(o=>`<form id="a-${t}-${o.id}" class="c">${cs.map(k=>{const quandoc=k==='data'||(k==='fim'&&t==='votacoes');return campo(k,k,quandoc?new Date(o[k]).toLocaleString('sv').slice(0,16):o[k],quandoc?'datetime-local':k==='fim'?'date':'text','')}).join('')}<button>Salvar</button> <button type="button" class="l" data-ap="${t}-${o.id}">Excluir</button></form>`).join('')||'Nada cadastrado.')).join(''));
 const fim=async q=>{await run(q);aviso('Salvo 💜');rota().then(depois)};
 C.forEach(([t],i)=>d[i].forEach(o=>form(`a-${t}-${o.id}`,v=>{for(const k of['data','fim'])if(v[k]?.includes('T'))v[k]=new Date(v[k]);return fim(db.from(t).update(v).eq('id',o.id))})));
 acoes({ap:(v,b)=>{if(b.textContent!=='Confirmar')return b.textContent='Confirmar';const[t,id]=v.split('-');return fim(db.from(t).delete().eq('id',id))}});
 if(eu.papel!=='principal')return;
 const ad=await run(db.from('perfis').select().eq('papel','admin'));
 app.insertAdjacentHTML('beforeend',gaveta('Permissões dos administradores',ad.map(a=>`<form id="pm${a.id}" class="c"><b>${x(a.nome)}</b>${['votacoes','leituras','eventos','avisos','mimos','membros'].map(k=>`<label style="display:block"><input type="checkbox" style="width:auto" name="${k}" ${a.perms.includes(k)?'checked':''}> ${k}</label>`).join('')}<button>Salvar permissões</button></form>`).join('')||'Nenhum administrador ainda.'));
 ad.forEach(a=>form('pm'+a.id,v=>fim(db.rpc('definir_perms',{quem:a.id,p:Object.keys(v)}))))};
