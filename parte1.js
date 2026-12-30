const capa=u=>u?`<img src="${x(u)}" alt="Capa" style="width:80px;float:right;border-radius:8px;margin-left:8px">`:'';
const area=(n,l,v='')=>`<label>${l}<textarea name="${n}">${x(v)}</textarea></label>`;
const sel=(n,l,ops,v)=>`<label>${l}<select name="${n}" style="display:block;width:100%;padding:10px;margin:4px 0 10px">${ops.map(([k,t])=>`<option value="${x(k)}" ${String(v??'')===String(k)?'selected':''}>${x(t)}</option>`).join('')}</select></label>`;
const notas=v=>sel('nota','Avaliação',[['','Sem nota'],...[1,2,3,4,5].map(n=>[n,'⭐'.repeat(n)])],v);
const dia=d=>new Date(d.length>10?d:d+'T12:00').toLocaleDateString('pt-BR');
const gaveta=(t,c)=>`<details class="c"><summary>${t}</summary>${c}</details>`;
async function subir(file){if(!file?.size)return null;if(file.size>5e6){aviso('A imagem precisa ter até 5 MB.');throw 0}
 const n=eu.id+'/'+Date.now();await run(db.storage.from('fotos').upload(n,file,{contentType:file.type}));return db.storage.from('fotos').getPublicUrl(n).data.publicUrl}
const arquivo='<label>Capa<input name="arq" type="file" accept="image/*"></label>';

async function votacoes(){const[vs,ls,meus]=await Promise.all([run(db.from('votacoes').select('*,opcoes(livro)').order('fim',{ascending:false})),run(db.from('livros').select().order('titulo')),run(db.from('votos').select())]);
 const res=await Promise.all(vs.map(v=>run(db.rpc('resultado',{v:v.id})))),agora=new Date();
 app.innerHTML='<h2>Votações 🗳️</h2>'+(adm()?gaveta('Cadastrar livro',`<form id="lv">${campo('titulo','Título')}${campo('autor','Autor')}${area('sinopse','Sinopse')}${arquivo}<button>Salvar livro</button></form>`)
 +gaveta('Criar votação',`<form id="nv">${campo('titulo','Nome da votação')}${campo('inicio','Começa','','datetime-local')}${campo('fim','Termina','','datetime-local')}${ls.map(l=>`<label style="display:block"><input type="checkbox" name="l${l.id}" style="width:auto"> ${x(l.titulo)}</label>`).join('')||'<p>Cadastre livros primeiro.</p>'}<button>Criar votação</button></form>`):'')
 +(vs.map((v,i)=>{const r=res[i],tot=r.reduce((s,o)=>s+o.votos,0),max=Math.max(0,...r.map(o=>o.votos)),fim=new Date(v.fim)<agora,aberta=!fim&&new Date(v.inicio)<=agora,meu=meus.find(m=>m.votacao===v.id);
 const top=r.filter(o=>o.votos===max).map(o=>ls.find(l=>l.id===o.livro).titulo);
 return `<div class="c"><h3>${x(v.titulo)}</h3><small>${fim?'Encerrada':aberta?'Aberta':'Em breve'} · até ${new Date(v.fim).toLocaleString('pt-BR')}</small>${fim?`<p><b>${!max?'Sem votos':top.length>1?'Empate: '+x(top.join(', ')):'🏆 Vencedor: '+x(top[0])}</b></p>`:''}`
 +r.map(o=>{const l=ls.find(l=>l.id===o.livro),p=tot?Math.round(o.votos*100/tot):0;return `<div style="clear:both">${capa(l.capa)}<b>${x(l.titulo)}</b>, ${x(l.autor)}<p>${x(l.sinopse)}</p><progress max="100" value="${p}"></progress> ${p}% (${o.votos}) ${meu?.livro===l.id?'💜 seu voto':aberta&&!meu?`<button data-v="${v.id}" data-l="${l.id}">Votar</button>`:''}</div>`}).join('')+'</div>'}).join('')||'<p>Nenhuma votação criada.</p>');
 app.querySelectorAll('[data-v]').forEach(b=>b.onclick=async()=>{await run(db.from('votos').insert({votacao:+b.dataset.v,livro:+b.dataset.l}));votacoes()});
 if(!adm())return;
 form('lv',async({arq,...d})=>{d.capa=await subir(arq);await run(db.from('livros').insert(d));votacoes()});
 form('nv',async d=>{const ids=Object.keys(d).filter(k=>/^l\d+$/.test(k)).map(k=>+k.slice(1));if(ids.length<2)return aviso('Escolha pelo menos 2 livros.');
  if(new Date(d.fim)<=new Date(d.inicio))return aviso('O fim precisa ser depois do começo.');
  const v=await run(db.from('votacoes').insert({titulo:d.titulo,inicio:new Date(d.inicio),fim:new Date(d.fim)}).select().single());
  await run(db.from('opcoes').insert(ids.map(livro=>({votacao:v.id,livro}))));votacoes()})}

async function leituras(id){if(id)return leitura(+id);
 const[l,ls]=await Promise.all([run(db.from('leituras').select('*,livros(*)').order('inicio',{ascending:false})),run(db.from('livros').select('id,titulo,autor').order('titulo'))]);
 app.innerHTML='<h2>Leituras coletivas 📖</h2>'+(adm()?gaveta('Definir leitura',`<form id="nl">
 <h3>1. Escolha ou cadastre o livro</h3>
 <label>Usar um livro já cadastrado (opcional)<select name="livro" style="display:block;width:100%;padding:10px;margin:4px 0 10px"><option value="__novo__" selected>＋ Cadastrar um livro novo</option>${ls.map(b=>`<option value="${b.id}">${x(b.titulo)}${b.autor?' — '+x(b.autor):''}</option>`).join('')}</select></label>
 <section id="nl-novo" class="c" style="display:block"><h3>Informações do livro novo</h3>
 ${campo('novo_titulo','Título do livro')}${campo('novo_autor','Autor')}
 ${area('novo_sinopse','Sinopse')}
 ${campo('novo_capa','Link da imagem da capa (URL)','','url','')}
 ${sel('novo_genero','Gênero literário',[['','Selecione o gênero'],...['Fantasia','Romantasia','Romance','Distopia','Suspense','Terror','Outros'].map(g=>[g,g])])}
 ${campo('novo_editora','Editora','','text','')}
 ${campo('novo_paginas','Número de páginas','','number','min="1"')}
 ${campo('novo_isbn','ISBN (opcional)','','text','')}
 ${sel('novo_classificacao','Classificação indicativa',[['','Selecione'],['Livre','Livre'],['10 anos','10 anos'],['12 anos','12 anos'],['14 anos','14 anos'],['16 anos','16 anos'],['18 anos','18 anos']])}
 ${sel('novo_dificuldade','Nível de dificuldade',[['','Selecione'],['Leve','Leve'],['Intermediário','Intermediário'],['Avançado','Avançado']])}
 </section>
 <h3>2. Planejamento da leitura coletiva</h3>
 ${campo('inicio','Data de início','','date')}${campo('fim','Data de encerramento','','date')}
 ${area('descricao','Apresentação e objetivo da leitura')}
 ${area('metas','Metas de leitura (capítulos, páginas ou etapas)')}
 <button>Salvar leitura coletiva</button></form>`):'')
 +(l.map(r=>`<div class="c">${capa(r.livros?.capa)}<h3><a href="#leituras/${r.id}">${x(r.livros?.titulo||'Livro')}</a></h3><b>${x(r.livros?.autor||'')}</b><p>${dia(r.inicio)} a ${dia(r.fim)}</p>${r.descricao?`<p>${x(r.descricao)}</p>`:''}${r.metas?`<p><b>Metas:</b> ${x(r.metas)}</p>`:''}</div>`).join('')||'<p>Nenhuma leitura definida no momento.</p>');
 const escolha=$('#nl [name=livro]'),novo=$('#nl-novo');
 if(escolha)escolha.onchange=()=>{const criar=escolha.value==='__novo__';novo.style.display=criar?'block':'none';novo.querySelectorAll('input,textarea,select').forEach(el=>el.disabled=!criar);};
 if($('#nl'))form('nl',async d=>{
  if(!d.inicio||!d.fim)return aviso('Informe as datas de início e encerramento.');
  if(d.fim<d.inicio)return aviso('A data de encerramento precisa ser posterior à data de início.');
  let livroId=d.livro;
  if(d.livro==='__novo__'){
   if(!d.novo_titulo?.trim()||!d.novo_autor?.trim())return aviso('Informe o título e o autor do livro.');
   const sinopse=(d.novo_genero?'[GENRE '+d.novo_genero+'] ':'')+(d.novo_sinopse||'');
   const b=await run(db.from('livros').insert({titulo:d.novo_titulo.trim(),autor:d.novo_autor.trim(),sinopse,capa:d.novo_capa?.trim()||null,editora:d.novo_editora?.trim()||null,paginas:d.novo_paginas?+d.novo_paginas:null,isbn:d.novo_isbn?.trim()||null,classificacao:d.novo_classificacao||null,dificuldade:d.novo_dificuldade||null}).select('id').single());
   livroId=b.id;
  }else if(!d.livro)return aviso('Escolha ou cadastre um livro.');
  await run(db.from('leituras').insert({livro:+livroId,inicio:d.inicio,fim:d.fim,metas:d.metas||null,descricao:d.descricao||null}));
  aviso('Leitura coletiva criada! 💜');leituras();
 })}
async function leitura(id){const[r,p,c]=await Promise.all([run(db.from('leituras').select('*,livros(*)').eq('id',id).single()),run(db.from('progresso').select('*,perfis(usuario,foto)').eq('leitura',id)),run(db.from('comentarios').select('*,perfis(usuario,foto)').eq('leitura',id).order('criado',{ascending:false}))]);
 const m=p.find(o=>o.usuario===eu.id)||{pct:0};
 app.innerHTML=`<div class="c">${capa(r.livros.capa)}<h2>${x(r.livros.titulo)}</h2>${x(r.livros.autor)}<p>${x(r.livros.sinopse)}</p><p>${dia(r.inicio)} a ${dia(r.fim)}</p><b>Metas:</b> ${x(r.metas)}</div>
 <form id="pg" class="c">${campo('pct','Meu progresso (%)',m.pct,'number','min="0" max="100" required')}${notas(m.nota)}${area('resenha','Minha resenha',m.resenha)}<button>Salvar</button></form>
 <h2>Progresso e resenhas</h2>${p.map(o=>`<div class="c">${img(o.perfis)}@${x(o.perfis.usuario)} <progress max="100" value="${o.pct}"></progress> ${o.pct}% ${'⭐'.repeat(o.nota||0)}<p>${x(o.resenha)}</p></div>`).join('')}
 <h2>Discussões</h2><form id="cm">${campo('capitulo','Capítulo (opcional)','','text','')}${area('texto','Comentário público')}<button>Comentar</button></form>
 ${c.map(o=>`<div class="c">${img(o.perfis)}@${x(o.perfis.usuario)} <small>${x(o.capitulo)}</small><p>${x(o.texto)}</p>${o.autor===eu.id||staff()?`<button class="l" data-x="${o.id}">Excluir</button>`:''}</div>`).join('')}`;
 form('pg',async d=>{await run(db.from('progresso').upsert({leitura:id,usuario:eu.id,pct:+d.pct,nota:d.nota||null,resenha:d.resenha}));leitura(id)});
 form('cm',async d=>{if(!d.texto.trim())return aviso('Escreva o comentário.');await run(db.from('comentarios').insert({...d,leitura:id}));leitura(id)});
 app.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{if(b.textContent!=='Confirmar')return b.textContent='Confirmar';await run(db.from('comentarios').delete().eq('id',b.dataset.x));leitura(id)})}

async function estante(id=eu.id,edit){const l=await run(db.from('estante').select().eq('usuario',id).order('titulo')),meu=id===eu.id,e=l.find(o=>o.id===edit)||{};
 const st=['Lendo','Quero ler','Lidos','Abandonados'];
 app.innerHTML='<h2>Estante 📚</h2>'+(meu?`<details class="c" ${edit?'open':''}><summary>${edit?'Editar':'Adicionar'} livro</summary><form id="es">${campo('titulo','Título',e.titulo)}${campo('autor','Autor',e.autor)}${campo('genero','Gênero',e.genero)}${arquivo}${sel('status','Categoria',st.map(s=>[s,s]),e.status)}<label><input type="checkbox" name="favorito" style="width:auto" ${e.favorito?'checked':''}> Favorito</label>${notas(e.nota)}${area('resenha','Resenha pessoal',e.resenha)}<button>Salvar livro</button></form></details>`:'')
 +`<input id="q" placeholder="Pesquisar título, autor ou gênero">${sel('f','Filtrar',[['','Todos'],...st.map(s=>[s,s]),['Favorito','Favoritos']])}`
 +l.map(o=>`<div class="c livro" data-s="${o.status}${o.favorito?' Favorito':''}">${capa(o.capa)}<b>${x(o.titulo)}</b>, ${x(o.autor)}<br>${x(o.genero)} · ${o.status} ${o.favorito?'💜':''} ${'⭐'.repeat(o.nota||0)}<p>${x(o.resenha)}</p>${meu?`<button class="l" data-e="${o.id}">Editar</button> <button class="l" data-x="${o.id}">Excluir</button>`:''}</div>`).join('');
 const f=app.querySelector('[name=f]'),filtrar=()=>app.querySelectorAll('.livro').forEach(c=>c.hidden=!(c.textContent.toLowerCase().includes($('#q').value.toLowerCase())&&c.dataset.s.includes(f.value)));
 $('#q').oninput=f.onchange=filtrar;
 app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{estante(id,+b.dataset.e);scrollTo(0,0)});
 app.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{if(b.textContent!=='Confirmar')return b.textContent='Confirmar';await run(db.from('estante').delete().eq('id',b.dataset.x));estante()});
 if(meu)form('es',async({arq,favorito,...d})=>{const u=await subir(arq);if(u)d.capa=u;d.favorito=!!favorito;d.nota=d.nota||null;
  await run(edit?db.from('estante').update(d).eq('id',edit):db.from('estante').insert(d));estante()})}
