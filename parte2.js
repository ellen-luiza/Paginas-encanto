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
 +l.map(e=>{const eles=m.filter(i=>i.evento===e.id),eui=eles.find(i=>i.usuario===eu.id);return `<div class="c"><h3>${x(e.titulo)}</h3><small>${x(e.tipo)} · ${new Date(e.data).toLocaleString('pt-BR')}</small><p>${x(e.descricao)}</p><p>${eles.length} inscrito(s), ${eles.filter(i=>i.feito).length} concluíram</p>${eui?botao('sai',e.id,'Cancelar inscrição')+botao('ok',e.id,eui.feito?'Concluído ✅':'Marcar como concluído'):botao('entra',e.id,'Participar')}${adm()?botao('del',e.id,'Excluir'):''}</div>`}).join('');
 if(adm())form('ev',async d=>{d.data=new Date(d.data);await run(db.from('eventos').insert(d));eventos()});
 const t=()=>db.from('inscricoes'),fim=async q=>{await run(q);eventos()};
 acoes({entra:id=>fim(t().insert({evento:id})),sai:id=>fim(t().delete().match({evento:id,usuario:eu.id})),ok:id=>fim(t().update({feito:true}).match({evento:id,usuario:eu.id})),del:id=>fim(db.from('eventos').delete().eq('id',id))})}

async function selos(id){const l=await run(db.from('ganhas').select('conquistas(*)').eq('usuario',id));
 $('#cq').innerHTML='<h3>Conquistas</h3>'+(l.map(g=>`<p>${x(g.conquistas.icone)} <b>${x(g.conquistas.nome)}</b> ${x(g.conquistas.descricao)}</p>`).join('')||'<p>Nenhuma ainda.</p>')}

async function mimos(){const meus=await run(db.rpc('meus_mimos'));
 let html='<h2>Mimos Secretos da Lexy 🎁</h2>'+(meus.map(m=>`<div class="c">${x(m.icone)} ${x(m.mensagem)}${m.imagem?`<img src="${x(m.imagem)}" alt="Presente" style="width:100%">`:''}${m.certificado?`<br><button class="l" onclick="certificado('${x(m.quando)}')">Ver certificado</button>`:''}<br><small>${new Date(m.quando).toLocaleString('pt-BR')}</small></div>`).join('')||'<p>Explore o site para encontrar o primeiro.</p>');
 if(!adm()){app.innerHTML=html;return}
 const[ps,cq,l]=await Promise.all([run(db.from('perfis').select().eq('status','aprovado')),run(db.from('conquistas').select()),run(db.from('mimos').select('*,achados(quando,perfis(usuario))'))]);
 const pes=ps.map(p=>[p.id,p.nome]),med=cq.map(c=>[c.id,c.icone+' '+c.nome]);
 app.innerHTML=html+gaveta('Criar conquista',`<form id="nc">${campo('icone','Ícone (emoji)')}${campo('nome','Nome')}${campo('descricao','Descrição')}<button>Criar conquista</button></form>`)
 +(med.length?gaveta('Entregar conquista',`<form id="dc">${sel('conquista','Conquista',med)}${sel('usuario','Integrante',pes)}<button>Entregar</button></form>`):'')
 +gaveta('Esconder mimo',`<form id="nm">${sel('icone','Ícone',['⭐','🦋','📚','💎','💜','🐉','🎁'].map(i=>[i,i]))}${area('mensagem','Mensagem surpresa')}${sel('pagina','Página',['inicio','integrantes','amizade','p','votacoes','leituras','estante','feed','eventos'].map(i=>[i,i==='p'?'perfis':i]))}${sel('para','Para quem',[['','Todos'],...pes])}${campo('vagas','Limite de descobridores (raro; vazio = sem limite)','','number','min="1"')}${sel('conquista','Recompensa',[['','Nenhuma'],...med])}<label>Imagem do presente (opcional)<input name="arq" type="file" accept="image/*"></label><label><input type="checkbox" name="certificado" style="width:auto"> Dá certificado</label><button>Esconder</button></form>`)
 +l.map(m=>`<div class="c">${x(m.icone)} ${x(m.mensagem)} <small>(${m.pagina}${m.ativo?'':', pausado'})</small><p>${m.achados.map(a=>'@'+x(a.perfis.usuario)+' em '+new Date(a.quando).toLocaleString('pt-BR')).join('<br>')}</p>${botao('pausa',m.id,m.ativo?'Pausar':'Ativar')}${botao('del',m.id,'Excluir')}</div>`).join('');
 const salvar=async q=>{await run(q);aviso('Salvo 💜');mimos()};
 form('nc',d=>salvar(db.from('conquistas').insert(d)));if($('#dc'))form('dc',d=>salvar(db.from('ganhas').upsert(d)));
 form('nm',async({arq,...d})=>{d.imagem=await subir(arq);d.certificado=!!d.certificado;for(const k of['para','vagas','conquista'])d[k]=d[k]||null;return salvar(db.from('mimos').insert(d))});
 acoes({pausa:id=>salvar(db.from('mimos').update({ativo:!l.find(m=>m.id===id).ativo}).eq('id',id)),del:id=>salvar(db.from('mimos').delete().eq('id',id))})}

async function procurar(){document.querySelectorAll('.mimo').forEach(e=>e.remove());if(eu?.status!=='aprovado')return;
 const l=await run(db.rpc('mimos_aqui',{p:location.hash.slice(1).split('/')[0]||'inicio'}));
 l.forEach(m=>{const b=document.createElement('button');b.className='mimo l';b.textContent=m.icone;b.setAttribute('aria-label','Mimo secreto');
  b.style.cssText=`position:fixed;right:12px;bottom:${20+Math.random()*50}%;z-index:3`;
  b.onclick=async()=>{b.disabled=true;const t=await run(db.rpc('pegar',{q:m.id}));b.style.cssText='position:fixed;inset:25% 10% auto;z-index:4;font-size:1.3rem;padding:30px';b.textContent=m.icone+' '+t+' Veja em Mimos. (toque para fechar)';b.disabled=false;b.onclick=()=>b.remove()};
  document.body.append(b)})}
