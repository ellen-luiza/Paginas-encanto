const quem=(t)=>`*,perfis!${t}_autor_fkey(usuario,foto)`;
function acoes(mapa){for(const[a,fn]of Object.entries(mapa))app.querySelectorAll(`[data-${a}]`).forEach(b=>b.onclick=async()=>{
 if(a==='del'&&b.textContent!=='Confirmar')return b.textContent='Confirmar';await fn(b.dataset[a],b)})}
const botao=(a,id,t)=>`<button class="l" data-${a}="${id}">${t}</button> `;

async function feed(){const[p,c,k]=await Promise.all([run(db.from('posts').select(quem('posts')).order('criado',{ascending:false}).limit(50)),run(db.from('post_coment').select(quem('post_coment')).order('id')),run(db.rpc('curtidas_posts'))]);
 app.innerHTML=`<h2>Feed literário ✨</h2><form id="pt" class="c">${sel('tipo','Tipo',['Texto','Foto','Indicação','Resenha','Atualização de leitura'].map(t=>[t,t]))}${area('texto','O que você quer compartilhar?')}<label>Foto (opcional)<input name="arq" type="file" accept="image/*"></label><button>Publicar</button></form>`
 +p.map(o=>{const n=k.find(z=>z.post===o.id)||{total:0},meu=o.autor===eu.id;return `<div class="c">${img(o.perfis)}<a href="#p/${o.autor}">@${x(o.perfis.usuario)}</a> <small>${x(o.tipo)} · ${new Date(o.criado).toLocaleString('pt-BR')}</small><p>${x(o.texto)}</p>${o.foto?`<img src="${x(o.foto)}" alt="Foto da publicação" style="width:100%">`:''}
 ${botao('like',o.id,(n.minha?'💜 ':'🤍 ')+n.total)}${meu?botao('edit',o.id,'Editar'):''}${meu||staff()?botao('del',o.id,'Excluir'):''}
 ${c.filter(z=>z.post===o.id).map(z=>`<p class="r">${img(z.perfis)}<b>@${x(z.perfis.usuario)}</b> ${x(z.texto)} ${z.autor===eu.id||staff()?botao('dc',z.id,'Excluir'):''}</p>`).join('')}<form id="c${o.id}"><input name="texto" placeholder="Comentar" required><button class="l">Enviar</button></form></div>`}).join('');
 form('pt',async({arq,...d})=>{if(!d.texto.trim())return aviso('Escreva algo.');d.foto=await subir(arq);await run(db.from('posts').insert(d));feed()});
 p.forEach(o=>form('c'+o.id,async d=>{await run(db.from('post_coment').insert({...d,post:o.id}));feed()}));
 acoes({like:async id=>{const t=db.from('post_curtidas');await run(k.find(z=>z.post==id)?.minha?t.delete().match({post:id,usuario:eu.id}):t.insert({post:id}));feed()},
  del:async id=>{await run(db.from('posts').delete().eq('id',id));feed()},
  edit:id=>caixa2(p.find(o=>o.id==id)),
  dc:async(id,b)=>{if(b.textContent!=='Confirmar')return b.textContent='Confirmar';await run(db.from('post_coment').delete().eq('id',id));feed()}})}
function caixa2(o){app.insertAdjacentHTML('afterbegin',`<form id="ep" class="c">${area('texto','Editar publicação',o.texto)}<button>Salvar</button></form>`);scrollTo(0,0);
 form('ep',async d=>{await run(db.from('posts').update(d).eq('id',o.id));feed()})}

async function eventos(){const[l,m]=await Promise.all([run(db.from('eventos').select().order('data')),run(db.from('inscricoes').select())]);
 app.innerHTML='<h2>Eventos e desafios 🎉</h2>'+(adm()?gaveta('Criar',`<form id="ev">${sel('tipo','Tipo',['Encontro','Maratona','Desafio mensal','Meta coletiva','Comemoração','Atividade especial'].map(t=>[t,t]))}${campo('titulo','Título')}${area('descricao','Descrição')}${campo('data','Data','','datetime-local')}<button>Criar evento</button></form>`):'')
 +l.map(e=>{const eles=m.filter(i=>i.evento===e.id),eui=eles.find(i=>i.usuario===eu.id);return `<div class="c"><h3>${x(e.titulo)}</h3><small>${x(e.tipo)} · ${new Date(e.data).toLocaleString('pt-BR')}</small><p>${x(e.descricao)}</p><p>${eles.length} inscrito(s), ${eles.filter(i=>i.feito).length} concluíram</p>${eui?botao('sai',e.id,'Cancelar inscrição')+botao('ok',e.id,eui.feito?'Concluído ✅':'Marcar como concluído'):botao('entra',e.id,'Participar')}${e.tipo==='Encontro'?'<button type="button" class="l" data-room="'+e.id+'">💬 Abrir sala: conversa e votação</button>':''}${adm()?botao('del',e.id,'Excluir'):''}</div>`}).join('');
 if(adm())form('ev',async d=>{d.data=new Date(d.data);await run(db.from('eventos').insert(d));if(d.tipo==='Encontro')location.hash='encontros';else eventos()});
 app.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>location.hash='encontros/'+b.dataset.room);
 const t=()=>db.from('inscricoes'),fim=async q=>{await run(q);eventos()};
 acoes({entra:id=>fim(t().insert({evento:id})),sai:id=>fim(t().delete().match({evento:id,usuario:eu.id})),ok:id=>fim(t().update({feito:true}).match({evento:id,usuario:eu.id})),del:id=>fim(db.from('eventos').delete().eq('id',id))})}

async function selos(id){const l=await run(db.from('ganhas').select('conquistas(*)').eq('usuario',id));
 $('#cq').innerHTML='<h3>Conquistas</h3>'+(l.map(g=>`<p>${x(g.conquistas.icone)} <b>${x(g.conquistas.nome)}</b> ${x(g.conquistas.descricao)}</p>`).join('')||'<p>Nenhuma ainda.</p>')}

async function procurar(){}

async function mimos(){
 const [meus,livros]=await Promise.all([
  run(db.from('achados').select('*,mimos(*)').eq('usuario',eu.id).order('quando',{ascending:false})),
  run(db.from('livros').select('id,titulo,autor').order('titulo'))
 ]);
 const livroEscolhido=a=>livros.find(l=>l.id===a.livro_escolhido);
 const historico=meus.map(a=>{const m=a.mimos||{},l=livroEscolhido(a);return `<article class="c"><span style="font-size:1.6rem">${x(m.icone||'🔎')}</span> <b>${x(m.mensagem||'Pista encontrada')}</b><p><small>${new Date(a.quando).toLocaleString('pt-BR')}</small></p>${l?`<p>📚 Livro que você escolheu para o clube: <b>${x(l.titulo)}</b> — ${x(l.autor)}</p>`:''}${m.imagem?`<img src="${x(m.imagem)}" alt="Imagem da pista" style="max-width:100%;border-radius:12px">`:''}${m.certificado?`<button class="l" type="button" data-cert="${x(a.quando)}">Ver lembrança da descoberta</button>`:''}</article>`}).join('');
 const base='<h2>🧭 Rastros da Lexy</h2><p>Pequenos símbolos podem aparecer enquanto você passeia pelo clube. Encontrou um? Toque nele e registre sua descoberta.</p><h3>Seu caderno de descobertas</h3>'+ (historico||'<p>Você ainda não encontrou nenhum rastro. Fique de olho nos detalhes das páginas!</p>');
 if(!adm()){app.innerHTML=base;app.querySelectorAll('[data-cert]').forEach(b=>b.onclick=()=>certificado(b.dataset.cert));return}
 const [ps,all,indicacoes]=await Promise.all([
  run(db.from('perfis').select('id,nome,usuario').eq('status','aprovado').order('nome')),
  run(db.from('mimos').select('*,achados(quando,perfis(usuario))').order('criado',{ascending:false})),
  run(db.from('achados').select('livro_escolhido,perfis(usuario)').not('livro_escolhido','is',null))
 ]);
 const pes=ps.map(p=>[p.id,p.nome+' (@'+p.usuario+')']);
 const contagem=indicacoes.reduce((a,r)=>{a[r.livro_escolhido]=(a[r.livro_escolhido]||0)+1;return a},{});
 const ranking=livros.filter(l=>contagem[l.id]).sort((a,b)=>contagem[b.id]-contagem[a.id]);
 app.innerHTML=base+gaveta('Indicações para o livro do mês',ranking.map(l=>'<p><b>'+x(l.titulo)+'</b> — '+x(l.autor)+' · '+contagem[l.id]+' indicação(ões)</p>').join('')||'<p>Nenhuma indicação recebida ainda.</p>')+gaveta('Esconder um novo rastro',`<form id="nm">
  ${campo('icone','Emoji que ficará escondido','🦋')}
  ${area('mensagem','Mensagem que aparece quando encontrarem')}
  ${sel('pagina','Em qual área esconder',['inicio','integrantes','amizade','votacoes','leituras','estante','feed','eventos','conquistas','reacoes','teorias','lexy','portais','alem'].map(i=>[i,({inicio:'Início',integrantes:'Integrantes',amizade:'Mural da Amizade',votacoes:'Votações',leituras:'Leituras coletivas',estante:'Estante',feed:'Feed',eventos:'Eventos',conquistas:'Conquistas',reacoes:'Diário de reações',teorias:'Laboratório de teorias',lexy:'Cantinho da Lexy',portais:'Portais secretos',alem:'Além das Páginas'})[i]]))}
  ${sel('para','Quem pode encontrar',[['','Todas as integrantes'],...pes])}
  ${campo('vagas','Quantidade de descobertas (vazio = sem limite)','','number','min="1"')}
  <label><input type="checkbox" name="livro_mes" style="width:auto"> Ao encontrar, liberar escolha do livro do mês</label>
  <label><input type="checkbox" name="certificado" style="width:auto"> Gerar lembrança de descoberta</label>
  <button>Publicar rastro</button></form>`)+gaveta('Enviar notificação aos integrantes',`<form id="push-form">${campo('titulo','Título da notificação','🐉 A Lexy deixou um rastro!')}${area('mensagem','Mensagem','Tem um novo tesouro escondido no clube. Venha descobrir!') }<button type="submit">Enviar notificação push</button><small>O aviso chegará aos aparelhos que autorizaram as notificações.</small></form>`)
 +all.map(m=>`<article class="c"><b style="font-size:1.4rem">${x(m.icone)}</b> ${x(m.mensagem)}<p><small>Área: ${x(m.pagina)} · ${m.ativo?'Ativo':'Pausado'} · ${(m.achados||[]).length} descoberta(s)${m.livro_mes?' · libera voto do livro do mês':''}</small></p><p>${(m.achados||[]).map(a=>'@'+x(a.perfis?.usuario||'integrante')+' · '+new Date(a.quando).toLocaleString('pt-BR')).join('<br>')}</p>${botao('pausa',m.id,m.ativo?'Pausar':'Ativar')}${botao('del',m.id,'Excluir')}</article>`).join('');
 const salvar=async q=>{await run(q);aviso('Rastro atualizado!');mimos()};
 form('nm',async d=>{d.livro_mes=!!d.livro_mes;d.certificado=!!d.certificado;d.para=d.para||null;d.vagas=d.vagas?+d.vagas:null;await salvar(db.from('mimos').insert(d))});
 form('push-form',async d=>{const r=await db.functions.invoke('send-push-notification',{body:{title:d.titulo,message:d.mensagem,url:'/Paginas-encanto/app.html#mimos'}});if(r.error)throw r.error;if(r.data?.error)throw new Error(r.data.error);aviso('Notificação enviada! '+r.data.sent+' aparelho(s) receberam o aviso.');});
 acoes({pausa:id=>salvar(db.from('mimos').update({ativo:!all.find(m=>m.id==id).ativo}).eq('id',id)),del:id=>salvar(db.from('mimos').delete().eq('id',id))});
 app.querySelectorAll('[data-cert]').forEach(b=>b.onclick=()=>certificado(b.dataset.cert));
}
function certificado(quando){
 const data=new Date(quando).toLocaleDateString('pt-BR');
 recadinho('✨ Certificado de descoberta da Lexy<br><b>Páginas &amp; Encantos</b><br>Conquistado em '+data+' 💜');
}
