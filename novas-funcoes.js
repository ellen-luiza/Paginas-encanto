/* Páginas & Encantos — módulos funcionais integrados ao Supabase */
window.PaginasExtras = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const card = (html) => '<section class="c">'+html+'</section>';
  const btn = (label, action, id='') => '<button type="button" class="l" data-act="'+action+'" data-id="'+id+'">'+label+'</button>';
  let ctx, root;
  const q = s => root.querySelector(s);
  async function open(id, app, context) {
    ctx=context; root=app;
    const pages = { conquistas, reacoes, teorias, lexy, portais, encontros, alem };
    try {
      if(id==='alem' && context.sub) await subAlem(context.sub);
      else if(pages[id]) await pages[id]();
      else root.innerHTML='<section class="c"><h2>Esta área ainda não está disponível</h2><p>Volte ao menu e escolha outra experiência.</p><button type="button" onclick="location.hash=\'\'">Voltar ao início</button></section>';
    } catch(error) {
      console.error('Erro ao abrir módulo Páginas & Encantos:', id, error);
      root.innerHTML='<section class="c"><h2>Não foi possível abrir esta área</h2><p>'+esc(error?.message || 'Ocorreu um erro ao carregar os dados.')+'</p><p>Confira sua conexão e tente novamente.</p><button type="button" id="extra-retry">Tentar novamente</button><button type="button" class="l" onclick="location.hash=\'\'">Voltar ao início</button></section>';
      root.querySelector('#extra-retry')?.addEventListener('click',()=>open(id,app,context));
    }
  }
  function voltar(){ location.hash=''; }
  async function conquistas(){
    const [all,mine0,members]=await Promise.all([
      ctx.run(ctx.db.from('conquistas').select('*').order('id')),
      ctx.run(ctx.db.from('ganhas').select('*,conquistas(*)').eq('usuario',ctx.eu.id).order('criado',{ascending:false})),
      ctx.adm()?ctx.run(ctx.db.from('perfis').select('id,nome,usuario').eq('status','aprovado').order('nome')):Promise.resolve([])
    ]);
    const mine=mine0.slice();
    for(const medal of all){
      if(mine.some(m=>m.conquista===medal.id)||medal.criterio_tipo==='manual')continue;
      let total=0;
      if(medal.criterio_tipo==='leituras'){
        const r=await ctx.run(ctx.db.from('progresso').select('leitura').eq('usuario',ctx.eu.id).eq('pct',100));
        total=new Set(r.map(v=>v.leitura)).size;
      }else if(medal.criterio_tipo==='eventos'){
        const r=await ctx.run(ctx.db.from('inscricoes').select('evento').eq('usuario',ctx.eu.id).eq('feito',true));
        total=r.length;
      }
      if(total>=Math.max(1,Number(medal.criterio_valor||1))){
        await ctx.run(ctx.db.from('ganhas').upsert({conquista:medal.id,usuario:ctx.eu.id},{onConflict:'conquista,usuario'}));
        mine.push({conquista:medal.id,conquistas:medal});
      }
    }
    root.innerHTML='<h2>🏆 Coleção de Conquistas</h2><p>Suas medalhas e lembranças da jornada literária.</p>'+
      card('<h3>Minhas medalhas ('+mine.length+')</h3>'+(mine.map(m=>'<p>'+esc(m.conquistas.icone)+' <b>'+esc(m.conquistas.nome)+'</b> — '+esc(m.conquistas.descricao)+'</p>').join('')||'Ainda não há medalhas conquistadas. Continue participando!'))+
      card('<h3>Galeria do clube</h3>'+(all.map(a=>'<p>'+esc(a.icone)+' <b>'+esc(a.nome)+'</b> — '+esc(a.descricao)+(a.rara?' ✨ Rara':'')+'</p>').join('')||'A administração ainda não cadastrou medalhas.'));
    if(ctx.adm()) root.insertAdjacentHTML('beforeend',card('<h3>Administração de medalhas</h3><form id="badge-new"><label>Ícone<input name="icone" required value="🏅"></label><label>Nome<input name="nome" required></label><label>Descrição<textarea name="descricao"></textarea></label><label>Critério<select name="criterio_tipo"><option value="manual">Concessão manual</option><option value="leituras">Leituras concluídas</option><option value="eventos">Participação em eventos</option></select></label><label>Quantidade necessária<input name="criterio_valor" type="number" min="1" value="1" required></label><label><input name="rara" type="checkbox" style="width:auto"> Medalha rara/limitada</label><button>Criar medalha</button></form><hr><form id="badge-give"><label>Medalha<select name="conquista">'+all.map(a=>'<option value="'+a.id+'">'+esc(a.nome)+'</option>').join('')+'</select></label><label>Integrante<select name="usuario" required>'+members.map(m=>'<option value="'+m.id+'">'+esc(m.nome)+' (@'+esc(m.usuario)+')</option>').join('')+'</select></label><button>Conceder medalha</button></form>'));
    if(ctx.adm()){
      q('#badge-new').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));d.rara=!!e.currentTarget.rara.checked;d.criterio_valor=+d.criterio_valor;await ctx.run(ctx.db.from('conquistas').insert(d));await conquistas()};
      q('#badge-give').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));await ctx.run(ctx.db.from('ganhas').upsert({conquista:+d.conquista,usuario:d.usuario},{onConflict:'conquista,usuario'}));await conquistas()};
    }
  }
  async function reacoes(){
    const [books,rows]=await Promise.all([ctx.run(ctx.db.from('livros').select('titulo').order('titulo')),ctx.run(ctx.db.from('reacoes').select('*').order('criado',{ascending:false}).limit(100))]);
    root.innerHTML='<h2>💌 Diário de Reações</h2><p>Registre o que cada capítulo despertou. Registros privados só aparecem para você; os compartilhados ficam visíveis aos integrantes.</p>'+
      card('<form id="reaction"><label>Livro<input name="livro" list="reaction-books" required placeholder="Nome do livro"><datalist id="reaction-books">'+books.map(b=>'<option value="'+esc(b.titulo)+'">').join('')+'</datalist></label><label>Capítulo/página<input name="capitulo" placeholder="Capítulo ou página"></label><label>Reação<select name="emocao"><option>🥹 Chorei</option><option>😱 Surpresa</option><option>😡 Raiva</option><option>😍 Apaixonada</option><option>🤯 Teoria</option><option>💗 Feliz</option></select></label><label>Seu registro<textarea name="texto" required maxlength="3000" placeholder="O que aconteceu? Como você se sentiu?"></textarea></label><label>Imagem opcional<input name="imagem" type="file" accept="image/*"></label><label><input name="privado" type="checkbox" checked style="width:auto"> Manter privado</label><button>Salvar reação</button></form>')+
      '<h3>Registros visíveis</h3>'+rows.map(r=>card('<b>'+esc(r.emocao)+' · '+esc(r.livro)+'</b><small> · '+esc(r.capitulo||'')+'</small><p>'+esc(r.texto)+'</p>'+(r.imagem?'<img src="'+esc(r.imagem)+'" alt="Imagem do registro" style="max-width:100%;border-radius:14px">':'')+'<small>'+new Date(r.criado).toLocaleString('pt-BR')+'</small>'+(r.usuario===ctx.eu.id||ctx.adm()?'<p>'+btn('Excluir','reaction-del',r.id)+'</p>':''))).join('')||'<p>Nenhum registro compartilhado ainda.</p>';
    q('#reaction').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f)),file=f.imagem.files[0];let url=null;if(file){if(file.size>5e6)return alert('A imagem deve ter até 5 MB.');const name=ctx.eu.id+'/reacao-'+Date.now();const up=await ctx.db.storage.from('fotos').upload(name,file,{contentType:file.type});if(up.error)throw up.error;url=ctx.db.storage.from('fotos').getPublicUrl(name).data.publicUrl}await ctx.run(ctx.db.from('reacoes').insert({usuario:ctx.eu.id,livro:d.livro,capitulo:d.capitulo,emocao:d.emocao,texto:d.texto,imagem:url,privado:!!f.privado.checked}));await reacoes()};
    root.querySelectorAll('[data-act="reaction-del"]').forEach(b=>b.onclick=async()=>{if(confirm('Excluir este registro?')){await ctx.run(ctx.db.from('reacoes').delete().eq('id',b.dataset.id));await reacoes()}});
  }
  async function teorias(){
    const [rows,books,comments]=await Promise.all([ctx.run(ctx.db.from('teorias').select('*').order('criado',{ascending:false})),ctx.run(ctx.db.from('livros').select('titulo').order('titulo')),ctx.run(ctx.db.from('teoria_comentarios').select('*').order('criado'))]);
    root.innerHTML='<h2>🔎 Laboratório de Teorias</h2><p>Compartilhe pistas, suspeitas e hipóteses. Identifique sempre o capítulo para alertar sobre spoilers.</p>'+
      card('<form id="theory"><label>Livro<input name="livro" list="theory-books" required><datalist id="theory-books">'+books.map(b=>'<option value="'+esc(b.titulo)+'">').join('')+'</datalist></label><label>Capítulo/limite do spoiler<input name="capitulo" placeholder="Ex.: até o capítulo 12"></label><label>Personagem ou acontecimento<input name="personagem"></label><label>Título da teoria<input name="titulo" required></label><label>Explique suas pistas<textarea name="texto" required maxlength="4000"></textarea></label><button>Publicar teoria</button></form>')+
      rows.map(t=>card('<h3>'+esc(t.titulo)+'</h3><b>'+esc(t.livro)+'</b> · <span>⚠️ Spoiler até: '+esc(t.capitulo||'não informado')+'</span><p>'+esc(t.personagem||'')+'</p><p>'+esc(t.texto)+'</p><small>Status: '+esc(t.status==='aberta'?'Em análise':t.status)+'</small><div class="theory-comments">'+comments.filter(c=>c.teoria===t.id).map(c=>'<p><small>Comentário</small> '+esc(c.texto)+'</p>').join('')+'</div><p>'+((t.usuario===ctx.eu.id||ctx.adm())?btn('Confirmar','theory-status',t.id)+' '+btn('Descartar','theory-drop',t.id)+' '+btn('Excluir','theory-del',t.id):'')+'</p><form data-comment="'+t.id+'"><input name="texto" required placeholder="Comente esta teoria"><button>Comentar</button></form>')).join('')||'<p>O laboratório ainda está vazio. Seja a primeira a investigar!</p>';
    q('#theory').onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('teorias').insert({...Object.fromEntries(new FormData(e.currentTarget)),usuario:ctx.eu.id,status:'aberta'}));await teorias()};
    root.querySelectorAll('[data-comment]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('teoria_comentarios').insert({teoria:+f.dataset.comment,usuario:ctx.eu.id,texto:new FormData(f).get('texto')}));alert('Comentário publicado!')});
    root.querySelectorAll('[data-act="theory-status"],[data-act="theory-drop"]').forEach(b=>b.onclick=async()=>{await ctx.run(ctx.db.from('teorias').update({status:b.dataset.act==='theory-status'?'confirmada':'descartada'}).eq('id',b.dataset.id));await teorias()});
    root.querySelectorAll('[data-act="theory-del"]').forEach(b=>b.onclick=async()=>{if(confirm('Excluir teoria?')){await ctx.run(ctx.db.from('teorias').delete().eq('id',b.dataset.id));await teorias()}});
  }
  async function lexy(){
    const rows=await ctx.run(ctx.db.from('correspondencias').select('*').eq('usuario',ctx.eu.id).order('criado',{ascending:false}));
    root.innerHTML='<h2>🐉 Cantinho da Lexy</h2><div class="c" style="text-align:center"><img src="lexy-estrela.jpg" alt="Lexy" style="width:150px;height:150px;object-fit:contain"><h3>Oi, amiga leitora!</h3><p>Eu guardei recadinhos, missões e surpresas para você. 💜</p></div><h3>Suas cartas</h3>'+rows.map(r=>card('<b>💌 '+esc(r.titulo)+'</b><p>'+esc(r.mensagem)+'</p><small>'+new Date(r.criado).toLocaleString('pt-BR')+'</small>')).join('')||'<p>Ainda não há cartas para você. Volte para ver as novidades!</p>';
    if(ctx.adm()){
      const members=await ctx.run(ctx.db.from('perfis').select('id,nome,usuario').eq('status','aprovado').order('nome'));
      root.insertAdjacentHTML('beforeend',card('<h3>Enviar recado da Lexy</h3><form id="letter"><label>Destinatária<select name="usuario">'+members.map(m=>'<option value="'+m.id+'">'+esc(m.nome)+' (@'+esc(m.usuario)+')</option>').join('')+'</select></label><label>Título<input name="titulo" required></label><label>Mensagem<textarea name="mensagem" required></textarea></label><button>Enviar carta</button></form>'));
      q('#letter').onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('correspondencias').insert(Object.fromEntries(new FormData(e.currentTarget))));await lexy()};
    }
  }
  async function portais(){
    const rows=await ctx.run(ctx.db.from('portais').select('*').order('criado',{ascending:false}));
    const mine=await ctx.run(ctx.db.from('portal_participacoes').select('*').eq('usuario',ctx.eu.id));
    root.innerHTML='<h2>🪄 Portais Secretos</h2><p>Experiências temporárias, enigmas e recompensas especiais.</p>'+rows.map(p=>{const m=mine.find(z=>z.portal===p.id),open=p.ativo&&(!p.inicio||new Date(p.inicio)<=new Date())&&(!p.fim||new Date(p.fim)>=new Date());return card('<h3>'+esc(p.tema)+' · '+esc(p.titulo)+'</h3><p>'+esc(p.descricao)+'</p>'+(open?'<p>🔐 '+esc(p.enigma||'Descubra o segredo deste portal.')+'</p>':'<p>Portal encerrado ou ainda não aberto.</p>')+(m?'<p>Resposta registrada: '+esc(m.resposta||'')+'</p>':open?'<form data-portal="'+p.id+'"><input name="resposta" required placeholder="Sua resposta ou participação"><button>Entrar no portal</button></form>':'')+(p.recompensa?'<small>Recompensa: '+esc(p.recompensa)+'</small>':''))}).join('')||'<p>Nenhum portal ativo no momento. A Lexy está preparando algo!</p>';
    root.querySelectorAll('[data-portal]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const portal=rows.find(p=>p.id===+f.dataset.portal),resposta=String(new FormData(f).get('resposta')||'').trim();if(portal?.resposta&&resposta.localeCompare(String(portal.resposta).trim(),'pt-BR',{sensitivity:'base'})!==0){alert('Ainda não é essa a resposta. Revise as pistas e tente novamente!');return}await ctx.run(ctx.db.from('portal_participacoes').insert({portal:+f.dataset.portal,usuario:ctx.eu.id,resposta,concluido:true}));await portais()});
    if(ctx.adm())root.insertAdjacentHTML('beforeend',card('<h3>Criar portal</h3><form id="portal-new"><label>Título<input name="titulo" required></label><label>Tema<input name="tema" required placeholder="Fantasia, mistério..."></label><label>Descrição<textarea name="descricao"></textarea></label><label>Enigma<input name="enigma"></label><label>Resposta esperada<input name="resposta"></label><label>Começa<input name="inicio" type="datetime-local"></label><label>Termina<input name="fim" type="datetime-local"></label><label>Recompensa<input name="recompensa"></label><button>Criar portal</button></form>'));
    if(ctx.adm())q('#portal-new').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));for(const k of ['inicio','fim'])if(d[k])d[k]=new Date(d[k]).toISOString();else delete d[k];await ctx.run(ctx.db.from('portais').insert(d));await portais()};
  }
  async function encontros(){
    root.innerHTML='<h2>☕ Encontros Literários</h2><p>Calendário, inscrições e debates do clube.</p><button id="open-events">Abrir calendário de encontros</button>';
    q('#open-events').onclick=()=>{location.hash='eventos'};
  }
  async function alem(){
    root.innerHTML='<h2>✨ Além das Páginas</h2><p>Experiências interativas para transformar a leitura em aventura.</p>'+
      '<div class="tiles">'+[
        ['📖','O Livro que Escolhe Você','book'],['🗝️','O Clube Decide o Destino','story'],['🕵️','O Caso da Página Perdida','case'],['⚖️','Tribunal dos Personagens','court'],['💌','Correspondência de Outro Reino','letters'],['📚','A Estante Impossível','shelf'],['🪄','E Se Fosse Diferente?','whatif']
      ].map(([i,n,k])=>'<button class="l" data-alem="'+k+'"><span style="font-size:1.8rem">'+i+'</span><br><b>'+n+'</b></button>').join('')+'</div>';
    root.querySelectorAll('[data-alem]').forEach(b=>b.onclick=()=>subAlem(b.dataset.alem));
  }
  async function subAlem(kind){
    if(kind==='book'){
      const books=await ctx.run(ctx.db.from('livros').select('titulo,autor,sinopse'));
      root.innerHTML='<h2>📖 O Livro que Escolhe Você</h2><form id="book-choice"><label>Qual é seu clima hoje?<select name="clima"><option>Quero romance</option><option>Quero mistério</option><option>Quero fantasia</option><option>Quero chorar</option><option>Quero aventura</option></select></label><label>Ritmo desejado<select name="ritmo"><option>Leve</option><option>Intenso</option><option>Cheio de reviravoltas</option></select></label><button>Deixar a Lexy escolher</button></form>';
      q('#book-choice').onsubmit=e=>{e.preventDefault();const d=new FormData(e.currentTarget),pool=books.filter(b=>(d.get('clima')==='Quero romance'?/romance|amor/i.test(b.sinopse||''):d.get('clima')==='Quero mistério'?/mistério|segredo|crime/i.test(b.sinopse||''):true));const b=(pool.length?pool:books)[Math.floor(Math.random()*(pool.length||books.length))];root.insertAdjacentHTML('beforeend',card(b?'<h3>💜 A Lexy escolheu: '+esc(b.titulo)+'</h3><p>'+esc(b.autor||'')+'</p><p>'+esc(b.sinopse||'')+'</p>':'Ainda não há livros cadastrados.'))};
      return;
    }
    if(kind==='story'){
      const rows=await ctx.run(ctx.db.from('historias_coletivas').select('*').eq('ativa',true).order('criado',{ascending:false}));
      root.innerHTML='<h2>🗝️ O Clube Decide o Destino</h2>'+rows.map(h=>{let ops=Array.isArray(h.opcoes)?h.opcoes:[];return card('<h3>'+esc(h.titulo)+'</h3><p>'+esc(h.trecho)+'</p><form data-story="'+h.id+'">'+ops.map((o,i)=>'<label style="display:block"><input type="radio" name="opcao" value="'+i+'" required style="width:auto"> '+esc(o)+'</label>').join('')+'<button>Votar no destino</button></form>')}).join('')||'<p>A próxima história coletiva será anunciada em breve.</p>';
      root.querySelectorAll('[data-story]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('historia_votos').upsert({historia:+f.dataset.story,usuario:ctx.eu.id,opcao:+new FormData(f).get('opcao')},{onConflict:'historia,usuario'}));alert('Seu voto foi registrado!');});
      if(ctx.adm())root.insertAdjacentHTML('beforeend',card('<form id="story-new"><h3>Criar capítulo coletivo</h3><label>Título<input name="titulo" required></label><label>Trecho<textarea name="trecho" required></textarea></label><label>Opção A<input name="a" required></label><label>Opção B<input name="b" required></label><button>Publicar votação</button></form>'));
      if(ctx.adm())q('#story-new').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));await ctx.run(ctx.db.from('historias_coletivas').insert({titulo:d.titulo,trecho:d.trecho,opcoes:[d.a,d.b]}));await subAlem('story')};
      return;
    }
    if(kind==='case'){root.innerHTML='<h2>🕵️ O Caso da Página Perdida</h2><p>Uma investigação em fases será publicada pela administração nos Portais Secretos. Resolva os enigmas e registre sua participação em cada portal.</p><button id="case-go">Ver enigmas disponíveis</button>';q('#case-go').onclick=()=>location.hash='portais';return}
    if(kind==='court'){const rows=await ctx.run(ctx.db.from('teorias').select('*').order('criado',{ascending:false}));root.innerHTML='<h2>⚖️ Tribunal dos Personagens</h2><p>Use as teorias como acusações e defesas. Vote nos argumentos que merecem ser debatidos.</p>'+rows.map(t=>card('<h3>'+esc(t.personagem||t.titulo)+'</h3><p>'+esc(t.livro)+' · '+esc(t.capitulo||'sem capítulo indicado')+'</p><p>'+esc(t.texto)+'</p>'+btn('Debater teoria','court-open',t.id))).join('')||'<p>O tribunal aguarda seu primeiro caso no Laboratório de Teorias.</p>';root.querySelectorAll('[data-act="court-open"]').forEach(b=>b.onclick=()=>location.hash='teorias');return}
    if(kind==='letters'){await lexy();return}
    if(kind==='shelf'){
      const [rows,mine,all]=await Promise.all([ctx.run(ctx.db.from('estante_impossivel').select('*').eq('ativo',true)),ctx.run(ctx.db.from('estante_contribuicoes').select('*').eq('usuario',ctx.eu.id)),ctx.run(ctx.db.from('estante_contribuicoes').select('estante,contribuicao'))]);
      root.innerHTML='<h2>📚 A Estante Impossível</h2>'+rows.map(s=>{const total=all.filter(v=>v.estante===s.id).reduce((n,v)=>n+v.contribuicao,0),pct=Math.min(100,Math.round(total*100/s.meta));return card('<h3>'+esc(s.titulo)+'</h3><p>'+esc(s.descricao||'')+'</p><p>'+total+' de '+s.meta+' contribuições ('+pct+'%)</p><progress max="100" value="'+pct+'" style="width:100%"></progress>'+(total>=s.meta?'<p>✨ Estante desbloqueada!</p>': '')+(mine.some(m=>m.estante===s.id)?'<p>Você já contribuiu. 💜</p>':btn('Contribuir com 1 página','shelf-add',s.id))) }).join('')||'<p>A administração ainda não abriu uma estante coletiva.</p>';
      root.querySelectorAll('[data-act="shelf-add"]').forEach(b=>b.onclick=async()=>{await ctx.run(ctx.db.from('estante_contribuicoes').insert({estante:+b.dataset.id,usuario:ctx.eu.id,contribuicao:1}));await subAlem('shelf')});
      if(ctx.adm())root.insertAdjacentHTML('beforeend',card('<form id="shelf-new"><h3>Criar estante coletiva</h3><label>Nome<input name="titulo" required></label><label>Descrição<textarea name="descricao"></textarea></label><label>Meta de contribuições<input name="meta" type="number" min="1" value="20"></label><button>Criar</button></form>'));
      if(ctx.adm())q('#shelf-new').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));d.meta=+d.meta;await ctx.run(ctx.db.from('estante_impossivel').insert(d));await subAlem('shelf')};
      return;
    }
    if(kind==='whatif'){
      const rows=await ctx.run(ctx.db.from('alternativas').select('*').order('criado',{ascending:false}));
      root.innerHTML='<h2>🪄 E Se Fosse Diferente?</h2>'+card('<form id="whatif-new"><label>Livro<input name="livro" required></label><label>E se...<input name="prompt" required placeholder="E se a personagem tivesse escolhido outro caminho?"></label><label>Reescreva a cena<textarea name="texto" required></textarea></label><button>Publicar versão alternativa</button></form>')+rows.map(a=>card('<h3>'+esc(a.livro)+'</h3><b>'+esc(a.prompt)+'</b><p>'+esc(a.texto)+'</p>'+btn('Votar nesta versão','whatif-vote',a.id))).join('');
      q('#whatif-new').onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('alternativas').insert({...Object.fromEntries(new FormData(e.currentTarget)),usuario:ctx.eu.id}));await subAlem('whatif')};
      root.querySelectorAll('[data-act="whatif-vote"]').forEach(b=>b.onclick=async()=>{await ctx.run(ctx.db.from('alternativa_votos').upsert({alternativa:+b.dataset.id,usuario:ctx.eu.id},{onConflict:'alternativa,usuario'}));alert('Voto registrado!')});
    }
  }
  return { open, abrir:open, areas:['conquistas','reacoes','teorias','lexy','portais','encontros','alem'] };
})();