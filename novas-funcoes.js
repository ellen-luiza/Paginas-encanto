/* Páginas & Encantos — módulos funcionais integrados ao Supabase */
window.PaginasExtras = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const card = (html) => '<section class="c">'+html+'</section>';
  const btn = (label, action, id='') => '<button type="button" class="l" data-act="'+action+'" data-id="'+id+'">'+label+'</button>';
  let ctx, root, liveChannel=null;
  const q = s => root.querySelector(s);
  async function open(id, app, context) {
    ctx=context; root=app;
    const pages = { conquistas, reacoes, teorias, lexy, portais, encontros, alem, passaporte, bau, reino, tribunal };
    try {
      if(id==='alem' && context.sub) await subAlem(context.sub);
      else if(id==='encontros' && context.sub) await encontroSala(context.sub);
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
    const grupos=[
      ['🥹 Emoções intensas',['🥹 Chorei nessa parte','😭 Estou completamente devastada','💔 Meu coração foi partido','🥰 Fiquei toda boba','😍 Me apaixonei pelo personagem','🫶 Quero proteger esse personagem','😡 Passei muita raiva','🤬 Estou indignada','😰 Fiquei angustiada','🥺 Que cena mais linda','😂 Dei muita risada','🤣 Estou rindo até agora','🥲 Ri para não chorar','😢 Essa parte doeu em mim','💞 Meu coração ficou quentinho','🫂 Precisava de um abraço depois disso']],
      ['😱 Reviravoltas e mistérios',['😱 Não acredito que isso aconteceu!','🤯 Minha cabeça explodiu','🫣 Não estava preparada para isso','🕵️ Estou desconfiando de todo mundo','👀 Tem coisa escondida aí...','🧩 Uma peça se encaixou','🔮 Minha teoria ganhou força','❓ Preciso de respostas','😳 Fiquei de boca aberta','🫨 Isso virou tudo de cabeça para baixo','🧐 Tem algo muito suspeito','🫢 Eu sabia!','🙀 Fui enganada direitinho','🧠 Preciso reler para entender']],
      ['💗 Personagens e relacionamentos',['💘 Estou shippando muito','💔 Esse casal precisa conversar','🔥 A química está absurda','💍 Quero esse casal junto','🚩 ALERTA de personagem duvidoso','🥀 Não confio nele(a)','👑 Essa personagem é perfeita','😤 Quero dar uma bronca nesse personagem','🥹 Estou com saudade de alguém','🫠 Esse personagem acabou comigo','🤝 Finalmente se entenderam','💌 Quero mais cenas dos dois']],
      ['📚 Experiência de leitura',['✨ Estou obcecada por esse livro','🔥 Essa cena foi intensa','💗 Meu momento favorito até agora','🌷 Estou encantada','🫠 Não tenho estrutura emocional','😴 Essa parte me deixou entediada','🙄 Que decisão irritante','👏 Que capítulo perfeito','⏳ Preciso de uma pausa para processar','📖 Não consigo parar de ler','🌪️ Que caos maravilhoso','🕯️ A atmosfera está perfeita','🌙 Estou completamente imersa','🧸 Essa leitura virou conforto','🫥 Fiquei sem palavras','⭐ Já virou favorito','🤔 Ainda não sei o que pensar','📉 Perdi um pouco o interesse','🚀 A história finalmente engrenou','🥳 Quero recomendar para todo mundo']]
    ];
    const options=grupos.map(([nome,itens])=>'<optgroup label="'+esc(nome)+'">'+itens.map(v=>'<option>'+esc(v)+'</option>').join('')+'</optgroup>').join('');
    root.innerHTML='<h2>💌 Diário de Reações</h2><p>Guarde suas emoções durante a leitura! Escolha uma reação pronta ou escreva uma do seu jeitinho. Você pode registrar quantas vezes quiser.</p>'+
      card('<form id="reaction"><label>Livro<input name="livro" list="reaction-books" required placeholder="Nome do livro"><datalist id="reaction-books">'+books.map(b=>'<option value="'+esc(b.titulo)+'">').join('')+'</datalist></label><label>Capítulo/página<input name="capitulo" placeholder="Ex.: capítulo 12 ou página 80"></label><label>Como você se sentiu?<select name="emocao">'+options+'<option value="personalizada">✍️ Quero escrever minha própria reação</option></select></label><label>Escreva sua reação (opcional)<input name="emocao_personalizada" maxlength="120" placeholder="Ex.: Estou em choque, preciso conversar sobre esse final!"></label><label>Conte o que aconteceu<textarea name="texto" required maxlength="3000" placeholder="Desabafe, registre a cena ou explique por que sentiu isso..."></textarea></label><label>Imagem opcional<input name="imagem" type="file" accept="image/*"></label><label><input name="privado" type="checkbox" checked style="width:auto"> Manter privado</label><button>💌 Salvar no meu diário</button></form>')+
      '<h3>Seus registros e reações compartilhadas</h3>'+rows.map(r=>card('<b>'+esc(r.emocao)+' · '+esc(r.livro)+'</b><small> · '+esc(r.capitulo||'')+'</small><p>'+esc(r.texto)+'</p>'+(r.imagem?'<img src="'+esc(r.imagem)+'" alt="Imagem do registro" style="max-width:100%;border-radius:14px">':'')+'<small>'+new Date(r.criado).toLocaleString('pt-BR')+'</small>'+(r.usuario===ctx.eu.id||ctx.adm()?'<p>'+btn('Excluir','reaction-del',r.id)+'</p>':''))).join('')||'<p>Nenhum registro compartilhado ainda.</p>';
    q('#reaction').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f)),file=f.imagem.files[0];if(d.emocao==='personalizada'&&!d.emocao_personalizada?.trim())return alert('Escreva sua reação personalizada antes de salvar.');let url=null;if(file){if(file.size>5e6)return alert('A imagem deve ter até 5 MB.');const name=ctx.eu.id+'/reacao-'+Date.now();const up=await ctx.db.storage.from('fotos').upload(name,file,{contentType:file.type});if(up.error)throw up.error;url=ctx.db.storage.from('fotos').getPublicUrl(name).data.publicUrl}await ctx.run(ctx.db.from('reacoes').insert({usuario:ctx.eu.id,livro:d.livro,capitulo:d.capitulo,emocao:(d.emocao_personalizada?.trim()||d.emocao),texto:d.texto,imagem:url,privado:!!f.privado.checked}));await reacoes()};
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
    const missoes=[
      'Leia um capítulo em um lugar aconchegante.',
      'Escolha uma frase bonita da sua leitura atual.',
      'Conte para alguém qual livro você indicaria hoje.',
      'Separe 10 minutinhos para ler sem distrações.',
      'Visite sua estante e escolha sua próxima aventura.',
      'Releia um trecho que ficou guardado no coração.',
      'Conheça um livro de um gênero que você quase nunca lê.'
    ];
    const dicas=[
      'Se a história não te conquistar nas primeiras páginas, dê um tempinho para conhecer o mundo e os personagens.',
      'Experimente alternar uma leitura mais intensa com outra leve.',
      'Anote os nomes dos personagens: isso ajuda muito em histórias cheias de detalhes.',
      'Leia no seu ritmo. Livro não é corrida, é viagem.'
    ];
    const mimos=[
      'Você merece uma pausa, um abraço quentinho e uma boa história. 💜',
      'Que nunca faltem páginas para descobrir e mundos para visitar!',
      'A sua próxima leitura favorita pode estar a uma página de distância. ✨',
      'Lembrete da Lexy: descansar também faz parte da aventura.'
    ];
    const dia=Math.floor(Date.now()/86400000);
    const missao=missoes[dia%missoes.length];
    const dica=dicas[dia%dicas.length];
    const mimo=mimos[dia%mimos.length];
    root.innerHTML='<h2>🐉 Cantinho da Lexy</h2>'+
      '<section class="c" style="text-align:center"><img src="lexy-estrela.jpg" alt="Lexy" style="width:150px;height:150px;object-fit:contain"><h3>Oi, amiga leitora! 💜</h3><p>Que bom ter você no meu cantinho! Hoje preparei uma missão e um carinho especial para deixar seu dia mais mágico.</p></section>'+
      card('<h3>✨ Missão literária do dia</h3><p>'+esc(missao)+'</p><small>Uma missão novinha a cada dia!</small>')+
      card('<h3>📚 Dica de leitura da Lexy</h3><p>'+esc(dica)+'</p>')+
      card('<h3>🎁 Um mimo para você</h3><p id="lexy-mimo">'+esc(mimo)+'</p><button type="button" class="l" id="lexy-surpresa">Quero outra surpresa ✨</button>')+
      card('<h3>🌟 Diário de humor da Lexy</h3><p>Hoje estou: <strong>animada para viajar por novas histórias!</strong> 🦋</p><p>Me conta: qual livro combina com seu humor de hoje?</p><button type="button" class="l" id="lexy-humor">Escolher meu clima literário</button><p id="lexy-humor-result" aria-live="polite"></p>');
    q('#lexy-surpresa').onclick=()=>{const opcoes=mimos.filter(v=>v!==q('#lexy-mimo').textContent);q('#lexy-mimo').textContent=opcoes[Math.floor(Math.random()*opcoes.length)]};
    q('#lexy-humor').onclick=()=>{const climas=['🌷 Leve e aconchegante','🌙 Misterioso e cheio de suspense','🐉 Fantástico, com magia e aventura','💌 Romântico e cheio de emoções','⚔️ Intenso, com reviravoltas'];q('#lexy-humor-result').innerHTML='<select id="lexy-clima" aria-label="Seu clima literário">'+climas.map(v=>'<option>'+v+'</option>').join('')+'</select><p>Seu clima escolhido: <strong id="lexy-clima-escolhido">'+climas[0]+'</strong></p>';q('#lexy-clima').onchange=e=>q('#lexy-clima-escolhido').textContent=e.target.value};
  }
  async function correspondencia(){
    const rows=await ctx.run(ctx.db.from('correspondencias').select('*').eq('usuario',ctx.eu.id).order('criado',{ascending:false}));
    root.innerHTML='<h2>💌 Correspondência de Outro Reino</h2><p>Mensagens especiais atravessam reinos para chegar até você. Abra suas cartas e guarde os recadinhos enviados pela administração. ✨</p>'+
      (rows.length?rows.map(r=>card('<div style="font-size:1.7rem">✉️</div><h3>'+esc(r.titulo)+'</h3><p style="white-space:pre-wrap">'+esc(r.mensagem)+'</p><small>Recebida em '+new Date(r.criado).toLocaleString('pt-BR')+'</small>')).join(''):'<section class="c" style="text-align:center"><div style="font-size:3rem">🕊️</div><h3>Nenhuma carta chegou ainda</h3><p>Seu correio mágico está esperando a primeira mensagem. Volte em breve! 💜</p></section>');
    if(ctx.adm()){
      const members=await ctx.run(ctx.db.from('perfis').select('id,nome,usuario').eq('status','aprovado').order('nome'));
      root.insertAdjacentHTML('beforeend',card('<h3>📮 Enviar correspondência</h3><form id="letter"><label>Destinatária<select name="usuario">'+members.map(m=>'<option value="'+m.id+'">'+esc(m.nome)+' (@'+esc(m.usuario)+')</option>').join('')+'</select></label><label>Assunto<input name="titulo" required placeholder="Uma mensagem especial..."></label><label>Mensagem<textarea name="mensagem" required></textarea></label><button>Enviar carta 💌</button></form>'));
      q('#letter').onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('correspondencias').insert(Object.fromEntries(new FormData(e.currentTarget))));await correspondencia()};
    }
  }
  async function portais(){
    const rows=await ctx.run(ctx.db.from('portais').select('*').order('criado',{ascending:false}));
    const mine=await ctx.run(ctx.db.from('portal_participacoes').select('*').eq('usuario',ctx.eu.id));
    const renderList=()=>{
      root.innerHTML='<h2>🪄 Portais Secretos</h2><p>A Lexy guarda passagens para reinos mágicos. Resolva o enigma para descobrir o que existe do outro lado!</p>'+
        (rows.map(p=>{const m=mine.find(z=>z.portal===p.id),available=p.ativo&&(!p.inicio||new Date(p.inicio)<=new Date())&&(!p.fim||new Date(p.fim)>=new Date());return card('<div style="text-align:center"><div style="font-size:2.5rem">🗝️✨</div><small>'+esc(p.tema)+'</small><h3>'+esc(p.titulo)+'</h3><p>'+esc(p.descricao||'Uma passagem misteriosa aguarda por você.')+'</p>'+(m?'<p>🏅 Jornada concluída! Você explorou este reino.</p>':available?'<button type="button" class="l" data-open-portal="'+p.id+'">Investigar o enigma 🔐</button>':'<p>🔒 Este portal ainda não está disponível.</p>')+(p.recompensa?'<p><small>🎁 Recompensa: '+esc(p.recompensa)+'</small></p>':'')+(ctx.adm()?'<p><button type="button" class="l" data-delete-portal="'+p.id+'" style="background:#f8e4e8;color:#8b4056;border:1px solid #e8b9c6">🗑️ Excluir portal</button></p>':'')+'</div>')}).join('')||'<p>Nenhum portal publicado no momento. A Lexy está preparando uma aventura!</p>')+
        (ctx.adm()?card('<h3>➕ Criar portal</h3><form id="portal-new"><label>Título<input name="titulo" required></label><label>Tema<input name="tema" required placeholder="Fantasia, mistério..."></label><label>Descrição<textarea name="descricao"></textarea></label><label>Enigma<input name="enigma"></label><label>Palavra-chave correta (a resposta só precisa conter esta palavra)<input name="resposta" required placeholder="Ex.: árvore"></label><label>Esconderijo da chave no Jardim Encantado<select name="chave_local"><option value="">Este portal não usa o Jardim Encantado</option><option value="arvore">🌳 Árvore antiga</option><option value="cogumelos">🍄 Cogumelos luminosos</option><option value="casa">🏡 Casinha das fadas</option><option value="ponte">🌉 Ponte do lago</option><option value="lanterna">🏮 Lanterna mágica</option><option value="portao">🚪 Portão de hera</option></select></label><label>Começa<input name="inicio" type="datetime-local"></label><label>Termina<input name="fim" type="datetime-local"></label><label>Recompensa<input name="recompensa"></label><button>Criar portal</button></form>'):'');
      root.querySelectorAll('[data-open-portal]').forEach(b=>b.onclick=()=>openPortal(+b.dataset.openPortal));
      if(ctx.adm()){
        root.querySelectorAll('[data-delete-portal]').forEach(b=>b.onclick=async()=>{
          const id=Number(b.dataset.deletePortal),portal=rows.find(v=>v.id===id);
          if(!portal||!confirm('Excluir definitivamente o portal “'+portal.titulo+'” e as participações registradas nele?'))return;
          b.disabled=true;
          try{
            const participacoes=await ctx.run(ctx.db.from('portal_participacoes').delete().eq('portal',id));
            if(participacoes?.error)throw participacoes.error;
            const apagado=await ctx.run(ctx.db.from('portais').delete().eq('id',id));
            if(apagado?.error)throw apagado.error;
            alert('Portal excluído. Você já pode criar outro! 💜');
            await portais();
          }catch(error){b.disabled=false;console.error(error);alert('Não foi possível excluir o portal. Confira sua conexão e tente novamente.')}
        });
        q('#portal-new').onsubmit=async e=>{
          e.preventDefault();
          const f=e.currentTarget,b=f.querySelector('button');
          if(b)b.disabled=true;
          try{
            const {data:sessionData,error:sessionError}=await ctx.db.auth.getSession();
            if(sessionError)throw sessionError;
            let session=sessionData?.session;
            if(!session?.access_token){
              const refreshed=await ctx.db.auth.refreshSession();
              if(refreshed.error)throw refreshed.error;
              session=refreshed.data?.session;
            }
            if(!session?.access_token||session.user?.id!==ctx.eu.id){
              throw new Error('Sua sessão de administradora não foi confirmada. Saia da conta, entre novamente e tente salvar o portal.');
            }
            const d=Object.fromEntries(new FormData(f));
            for(const k of ['inicio','fim'])if(d[k])d[k]=new Date(d[k]).toISOString();else delete d[k];
            await ctx.run(ctx.db.from('portais').insert(d));
            alert('Portal criado com sucesso! 💜');
            await portais();
          }catch(error){
            console.error('Falha ao criar portal:',error);
            alert('Não foi possível criar o portal: '+(error?.message||'verifique sua sessão e tente novamente.'));
          }finally{
            if(b)b.disabled=false;
          }
        };
      }
    };
    const openPortal=async(id)=>{
      const p=rows.find(v=>v.id===id);let m=mine.find(v=>v.portal===id);
      if(!p)return renderList();
      if(p.chave_local){
        let unlocked=!!m,found=new Set(),busy=false;
        let keyFound=false;
        const keyObjects=[
          {icon:'🏡',name:'Casinha das fadas',clue:'A casinha está quietinha. Pela janela, você vê uma luz lilás piscando… mas a chave não está aqui.'},
          {icon:'🍄',name:'Cogumelos luminosos',clue:'Você se abaixa e olha debaixo dos cogumelos. Só encontra gotinhas brilhantes de orvalho.'},
          {icon:'🌳',name:'Árvore antiga',clue:'A árvore tem um tronco enorme e um pequeno buraco. Lá dentro há folhas secas e um bilhete: “Continue procurando!”'},
          {icon:'🧚',name:'Fadinha guardiã',clue:'A fadinha dá uma risadinha e espalha pó mágico. “Não procure só com os olhos. Investigue cada cantinho!”'},
          {icon:'🦋',name:'Borboletas encantadas',clue:'As borboletas voam ao redor da sua mão e deixam um rastro cintilante. Nada de chave por aqui.'},
          {icon:'🌷',name:'Canteiro de flores',clue:'Entre as pétalas há uma pequena pista: “O segredo pode estar onde menos se espera.”'},
          {icon:'⛲',name:'Lagoa dos desejos',clue:'A água reflete a lua. Você encontra uma moeda antiga no fundo, mas não a chave.'},
          {icon:'🏮',name:'Lanterna mágica',clue:'A lanterna ilumina um caminho escondido entre as flores. Você sente que está perto!'},
          {icon:'🪑',name:'Banco do jardim',clue:'Debaixo do banco há uma fita lilás amarrada. Alguém passou por aqui há pouco.'},
          {icon:'🪵',name:'Toco oco',clue:'Você examina o interior do tronco. Há marcas pequenas, como se algo tivesse sido escondido ali.'},
          {icon:'🌙',name:'Pedras lunares',clue:'As pedrinhas brilham quando você toca nelas. Uma delas parece ter sido movida recentemente.'},
          {icon:'🚪',name:'Portão coberto de hera',clue:'O portão está trancado por dentro. Talvez a chave que você procura abra uma passagem ainda mais secreta.'}
        ];
        const keySpotMap={arvore:0,cogumelos:1,casa:2,ponte:3,lanterna:4,portao:5};
        const keySpot=Object.prototype.hasOwnProperty.call(keySpotMap,p.chave_local)?keySpotMap[p.chave_local]:2;
        const gardenSpots=[
          {icon:'🌳',name:'Árvore antiga',x:20,y:38,zoom:'20% 35%',clue:'No tronco há marcas de pequenas patinhas. Um bilhete diz: “Nem todo segredo está à vista.”'},
          {icon:'🍄',name:'Cogumelos luminosos',x:12,y:69,zoom:'8% 75%',clue:'Sob os cogumelos só há orvalho brilhante e uma trilha de pó mágico.'},
          {icon:'🏡',name:'Casinha das fadas',x:45,y:39,zoom:'48% 40%',clue:'A janela pisca em lilás. Parece que alguém passou por aqui, mas a chave não está na porta.'},
          {icon:'🌉',name:'Ponte do lago',x:62,y:73,zoom:'62% 72%',clue:'Entre as tábuas da ponte há uma pequena inscrição: “Procure com carinho.”'},
          {icon:'🏮',name:'Lanterna mágica',x:74,y:42,zoom:'76% 40%',clue:'A luz revela pegadas minúsculas que seguem em direção ao portão.'},
          {icon:'🚪',name:'Portão de hera',x:91,y:43,zoom:'92% 40%',clue:'O portão está fechado. Há um brilho dourado entre as folhas, mas não é a chave.'}
        ];
        const renderPortalDoor=()=>{
          root.innerHTML='<button type="button" class="l" id="garden-back">← Voltar aos portais</button>'+
            '<section class="c" style="text-align:center;background:radial-gradient(circle at 50% 35%,#76549a,#241536 78%);color:#fff;border:1px solid #d8b8ef;padding:20px;overflow:hidden">'+
            '<div style="font-size:1.8rem">✨ 🦋 ✨</div><h2 style="color:#fff">O portal foi despertado!</h2><p>A resposta estava certa. As fechaduras mágicas se desfazem e a porta começa a se abrir…</p>'+
            '<div id="portal-door-frame" style="perspective:1000px;margin:22px auto;width:min(230px,75%);height:230px;position:relative;background:linear-gradient(135deg,#caa7e8,#51336f);border:7px solid #d9b9f0;border-radius:110px 110px 8px 8px;box-shadow:0 0 30px #d9aaff;overflow:visible">'+
            '<div id="portal-door-glow" style="position:absolute;z-index:0;inset:8px;background:radial-gradient(circle,#fff 0%,#e7baff 20%,#a76bd0 48%,#39204f 82%);border-radius:100px 100px 0 0;opacity:.12;transform:scale(.7);transition:opacity 1.2s ease,transform 1.2s ease;box-shadow:0 0 35px 12px #e8baff"></div>'+
            '<div id="portal-door-left" style="position:absolute;z-index:2;top:0;bottom:0;left:0;width:50%;transform-origin:left center;transform:rotateY(0deg);transition:transform 1.8s cubic-bezier(.18,.72,.22,1);background:linear-gradient(90deg,#b99bd0,#67477f);border:3px solid #f0ddff;border-radius:95px 0 0 0;box-shadow:inset -8px 0 12px #2b173d;backface-visibility:visible"></div>'+
            '<div id="portal-door-right" style="position:absolute;z-index:2;top:0;bottom:0;right:0;width:50%;transform-origin:right center;transform:rotateY(0deg);transition:transform 1.8s cubic-bezier(.18,.72,.22,1);background:linear-gradient(90deg,#67477f,#b99bd0);border:3px solid #f0ddff;border-radius:0 95px 0 0;box-shadow:inset 8px 0 12px #2b173d;backface-visibility:visible"></div>'+
            '<div id="portal-door-star" style="position:absolute;z-index:3;left:0;right:0;top:43%;font-size:2rem;text-shadow:0 0 16px #fff;transition:opacity .35s ease,transform .5s ease">🌟</div></div>'+
            '<p><b>Lexy:</b> “Venha! O caminho para o Jardim Encantado está aberto!”</p>'+
            '<button type="button" class="l" id="enter-enchanted-garden" style="display:inline-block;opacity:0;transform:translateY(18px) scale(.88);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1);background:#e7c9ff;color:#39204f;border:0;border-radius:25px;padding:13px 22px;font-weight:bold;box-shadow:0 0 18px #e8caff">Entrar no portal ✨</button></section>';
          q('#garden-back').onclick=renderList;
          q('#enter-enchanted-garden').onclick=()=>renderGarden();
          const left=q('#portal-door-left'),right=q('#portal-door-right'),glow=q('#portal-door-glow'),star=q('#portal-door-star'),enter=q('#enter-enchanted-garden');
          // Força o navegador a pintar a porta fechada antes de iniciar a abertura.
          void left.offsetWidth;
          setTimeout(()=>{
            left.style.transform='rotateY(-88deg)';
            right.style.transform='rotateY(88deg)';
            glow.style.opacity='1';
            glow.style.transform='scale(1.08)';
            star.style.opacity='0';
            star.style.transform='scale(1.8) rotate(35deg)';
          },450);
          setTimeout(()=>{
            enter.style.opacity='1';
            enter.style.transform='translateY(0) scale(1)';
          },2250);
        };
        const renderGarden=(spotIndex=null)=>{
          const explored=found.size;
          const selected=spotIndex===null?null:gardenSpots[spotIndex];
          const selectedHtml=selected?('<section class="c" style="padding:12px;background:#f4eafa;border:1px solid #cdb4e2"><button type="button" class="l" id="garden-zoom-back">← Ver o jardim inteiro</button><h3 style="text-align:center;color:#4a315f">'+selected.icon+' '+esc(selected.name)+'</h3><div style="height:250px;border-radius:16px;border:3px solid #c9a9df;background-image:url(https://ellen-luiza.github.io/Paginas-encanto/assets/395A3B51-5775-49C0-99CA-4E0C620607EE.png?v=20261230-imagem-certa-2);background-size:280%;background-position:'+selected.zoom+';background-repeat:no-repeat;box-shadow:0 5px 18px #38224b33"></div><p id="garden-zoom-clue" style="text-align:center;color:#49345e">'+(found.has("spot-"+spotIndex)?esc(selected.clue):'Observe bem esta parte do jardim. Será que a chave está escondida aqui?')+'</p><button type="button" class="l" id="garden-investigate" style="display:block;margin:10px auto;background:#6b4788;color:#fff;border-radius:24px;padding:12px 20px">'+(found.has("spot-"+spotIndex)?'Cantinho já investigado ✓':'Investigar este cantinho ✨')+'</button></section>'):'';
          const mapHtml='<section class="c" style="padding:10px;background:linear-gradient(180deg,#e9f5e7,#f5eafa);border:1px solid #c6b2dc"><div id="garden-map" style="position:relative;width:100%;aspect-ratio:3/2;overflow:hidden;border-radius:16px;border:2px solid #c9a9df;background:#302044"><img src="https://ellen-luiza.github.io/Paginas-encanto/assets/395A3B51-5775-49C0-99CA-4E0C620607EE.png?v=20261230-imagem-certa-2" alt="Ilustração panorâmica do Jardim Encantado" style="width:100%;height:100%;object-fit:cover;display:block"/>'+gardenSpots.map((o,i)=>'<button type="button" data-garden-spot="'+i+'" aria-label="Explorar '+esc(o.name)+'" style="position:absolute;left:'+o.x+'%;top:'+o.y+'%;transform:translate(-50%,-50%);width:42px;height:42px;border-radius:50%;border:2px solid #fff;background:'+(found.has("spot-"+i)?'#8c76a5':'#713d9b')+';color:#fff;font-size:19px;box-shadow:0 0 0 5px #ead5ff88,0 2px 12px #1c102c99;cursor:pointer">'+(found.has("spot-"+i)?'✓':'🔍')+'</button>').join('')+'</div><p style="text-align:center;color:#49345e;margin:12px 0 4px">✨ Escolha um ponto na imagem para aproximar e investigar.</p></section>';
          root.innerHTML='<button type="button" class="l" id="garden-back">← Voltar aos portais</button>'+
            '<section class="c" style="text-align:center;background:linear-gradient(145deg,#2b1945,#76549a);color:#fff;border:1px solid #d8b8ef;padding:16px"><div style="font-size:1.8rem">🦋 ✨ 🌙 ✨ 🦋</div><h2 style="color:#fff;margin:8px 0">🌿 O Jardim Encantado</h2><p style="margin:5px 0">Toque nos pontos brilhantes da imagem. Cada lugar abre uma visão aproximada para investigar.</p><b>🔎 ${explored} de 6 cantinhos explorados</b><progress max="6" value="${explored}" style="width:100%;accent-color:#d8a8ef"></progress></section>'+
            mapHtml+
            selectedHtml+
            (keyFound?card('<div style="text-align:center;background:linear-gradient(145deg,#fff7d9,#f1e4ff);padding:16px;border-radius:16px"><div style="font-size:2.8rem">🗝️✨</div><h3>A chave foi encontrada!</h3><p>O selo especial já está guardado no seu Passaporte Literário. A Lexy está orgulhosa de você!</p><b>🏅 Chave da Câmara dos Segredos</b></div>'):'')+
            (explored===6&&keyFound?card('<div style="text-align:center"><div style="font-size:2.5rem">🏆🌷</div><h3>Você explorou o jardim inteiro e encontrou a chave!</h3><p>Nenhum cantinho ficou sem investigação. A Lexy está muito orgulhosa!</p><button type="button" class="l" id="garden-finish" '+(m?'disabled':'')+'>'+(m?'Jornada concluída ✓':'Concluir aventura 🎀')+'</button></div>'):'');
          q('#garden-back').onclick=renderList;
          root.querySelectorAll('[data-garden-spot]').forEach(button=>button.onclick=()=>renderGarden(Number(button.dataset.gardenSpot)));
          q('#garden-zoom-back')?.addEventListener('click',()=>renderGarden());
          q('#garden-investigate')?.addEventListener('click',async()=>{
            if(found.has('spot-'+spotIndex))return;
            found.add('spot-'+spotIndex);
            if(spotIndex===keySpot){
              try{
                if(p.recompensa&&String(p.recompensa).trim()){
                  await ctx.run(ctx.db.from('ganhas').upsert({conquista:1,usuario:ctx.eu.id},{onConflict:'conquista,usuario'}));
                }
                keyFound=true;
                alert(p.recompensa&&String(p.recompensa).trim()?'🗝️ Você encontrou a chave escondida! O selo foi liberado no seu Passaporte Literário. 💜':'🗝️ Você encontrou a chave escondida! Continue para concluir a exploração. 💜');
              }
              catch(error){found.delete('spot-'+spotIndex);alert('A chave foi encontrada, mas não conseguimos registrar o selo agora. Tente novamente.');console.error(error)}
            }else{const clue=q('#garden-zoom-clue');if(clue)clue.textContent=selected.clue;}
            renderGarden(spotIndex);
          });
          q('#garden-finish')?.addEventListener('click',async()=>{if(busy||m)return;busy=true;const button=q('#garden-finish');if(button)button.disabled=true;try{await ctx.run(ctx.db.from('portal_participacoes').upsert({portal:id,usuario:ctx.eu.id,resposta:p.resposta,concluido:true},{onConflict:'portal,usuario'}));m={portal:id,resposta:p.resposta,concluido:true};const at=mine.findIndex(v=>v.portal===id);if(at>=0)mine[at]=m;else mine.push(m);alert('✨ Você conquistou: '+(p.recompensa||'uma lembrança mágica!'));renderGarden()}catch(error){busy=false;if(button)button.disabled=false;alert('Não foi possível registrar sua conquista. Tente novamente.');console.error(error)}});
        };
        if(m){found=new Set(gardenSpots.map((_,i)=>'spot-'+i));keyFound=true;renderPortalDoor();return}
        root.innerHTML='<button type="button" class="l" id="garden-back">← Voltar aos portais</button><section class="c" style="text-align:center;background:linear-gradient(145deg,#25183f,#49316b);color:#fff;border:1px solid #bda4e8"><div style="font-size:3.5rem">🌙🗝️✨</div><small>UMA PASSAGEM AGUARDA</small><h2 style="color:#fff">'+esc(p.titulo)+'</h2><div style="font-size:2.5rem">🐉</div><b>Lexy diz:</b><p>“Encontrei um portal adormecido. Ele só vai se abrir quando alguém decifrar o enigma. Você aceita o desafio?”</p><div style="font-size:2rem">🚪🔒</div></section>'+
          card('<div style="text-align:center"><h3>🔐 O enigma que guarda a passagem</h3><p style="font-size:1.08rem">'+esc(p.enigma)+'</p><form id="garden-riddle"><label>Sua resposta<input name="resposta" required autocomplete="off" placeholder="Qual é a resposta?"></label><button>Desvendar e abrir o portal ✨</button></form><p id="garden-feedback" aria-live="polite"></p></div>');
        q('#garden-back').onclick=renderList;
        q('#garden-riddle').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,submit=form.querySelector('button'),answer=String(new FormData(form).get('resposta')||'').trim(),norm=s=>String(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]/g,'');const feedback=q('#garden-feedback');const expected=norm(p.resposta);if(!expected||!norm(answer).includes(expected)){if(feedback)feedback.textContent='Ainda não! Leia o enigma com calma e tente outra vez. A Lexy acredita em você. 💜';return}if(submit)submit.disabled=true;unlocked=true;renderPortalDoor();};
        return;
      }
      const intro='A porta se abre devagar. Atrás dela, um novo capítulo espera por você. Leia a missão, explore as pistas e descubra o segredo deste reino.';
      const rooms=[
        {icon:'🚪',name:'1. A entrada',story:'Observe a descrição do portal e descubra o que este reino esconde.',clue:'Leia com atenção cada detalhe da história. Uma palavra pode mudar tudo.'},
        {icon:'🔎',name:'2. A sala das pistas',story:'O ambiente guarda sinais que ajudam a interpretar o enigma.',clue:'Pense no significado do enigma, não apenas nas palavras isoladas.'},
        {icon:'📖',name:'3. O arquivo secreto',story:'Você chegou ao último espaço. Reúna o que descobriu antes de responder.',clue:'Volte ao enigma e confira se sua resposta combina com todas as pistas.'}
      ];
      root.innerHTML='<button type="button" class="l" id="portal-back">← Voltar aos portais</button><section class="c" style="text-align:center"><div style="font-size:3rem">🗝️🦋✨</div><small>'+esc(p.tema)+'</small><h2>'+esc(p.titulo)+'</h2><p>'+esc(p.descricao||'')+'</p><p>'+intro+'</p><div style="font-size:2rem">🐉</div><b>Lexy diz:</b><p>“Respire fundo, investigadora. Cada detalhe pode ser importante. Estou contando com você!”</p></section>'+
        (m?card('<h3>🏅 Jornada concluída</h3><p>Sua resposta foi registrada: '+esc(m.resposta||'')+'</p>'): '')+
        '<h3>🧭 Explore o portal</h3><p>Abra cada espaço para encontrar a história e revelar sua pista.</p>'+
        rooms.map((r,i)=>card('<div style="text-align:center"><div style="font-size:2rem">'+r.icon+'</div><h3>'+r.name+'</h3><p>'+r.story+'</p><button type="button" class="l" data-clue="'+i+'">Revelar pista ✨</button><p id="portal-clue-'+i+'" hidden>'+r.clue+'</p></div>')).join('')+
        card('<h3>🔐 O enigma final</h3><p>'+esc(p.enigma||'Qual é o segredo deste portal?')+'</p>'+(m?'<p>Você já enviou sua resposta.</p>':'<form id="portal-answer"><label>Sua resposta<input name="resposta" required placeholder="Escreva sua descoberta..."></label><button>Enviar resposta ✨</button></form>'))+
        card('<h3>🎁 O que espera por você</h3><p>'+esc(p.recompensa||'Uma surpresa preparada pela Lexy!')+'</p>');
      q('#portal-back').onclick=renderList;
      root.querySelectorAll('[data-clue]').forEach(b=>b.onclick=()=>{const el=q('#portal-clue-'+b.dataset.clue);el.hidden=!el.hidden;b.textContent=el.hidden?'Revelar pista ✨':'Guardar pista 🔒'});
      q('#portal-answer')?.addEventListener('submit',async e=>{e.preventDefault();const resposta=String(new FormData(e.currentTarget).get('resposta')||'').trim();const normalizar=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]/g,'');const respostaOk=!p.resposta||normalizar(resposta).includes(normalizar(p.resposta));if(!respostaOk){alert('Ainda não é essa a resposta. Explore as salas, reveja as pistas e tente novamente!');return}const result=await ctx.run(ctx.db.from('portal_participacoes').insert({portal:id,usuario:ctx.eu.id,resposta,concluido:true}));if(result?.error){alert('Não foi possível registrar sua resposta agora. Tente novamente.');return}await portais();openPortal(id)});
    };
    renderList();
  }
  async function encontros(){
    if(liveChannel){try{await ctx.db.removeChannel(liveChannel)}catch(e){}liveChannel=null}
    const rows=await ctx.run(ctx.db.from('eventos').select('*').order('data',{ascending:true}));
    root.innerHTML='<h2>☕ Encontros Literários</h2><p>Escolha um encontro para participar do chat, das votações e das conversas ao vivo.</p>'+
      (ctx.adm()?'<p>'+btn('⚙️ Gerenciar encontros','manage-events')+'</p>':'')+
      (rows.length?rows.map(ev=>card('<div style="display:flex;gap:12px;align-items:flex-start"><div style="font-size:1.8rem">🦋</div><div style="flex:1"><h3>'+esc(ev.titulo)+'</h3><p>'+esc(ev.tipo||'Encontro literário')+' · '+esc(new Date(ev.data).toLocaleString('pt-BR'))+'</p><p>'+esc(ev.descricao||'')+'</p>'+btn('Entrar no encontro 💬','open-meet',ev.id)+'</div></div>')).join(''):'<section class="c"><h3>Os próximos encontros estão sendo preparados!</h3><p>Assim que a ADM publicar um encontro, ele aparecerá aqui.</p></section>');
    q('[data-act="manage-events"]')?.addEventListener('click',()=>location.hash='eventos');
    root.querySelectorAll('[data-act="open-meet"]').forEach(b=>b.addEventListener('click',()=>location.hash='encontros/'+b.dataset.id));
  }
  const dataHora=v=>v?new Date(v).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'';
  async function encontroSala(id){
    if(liveChannel){try{await ctx.db.removeChannel(liveChannel)}catch(e){}liveChannel=null}
    const ev=await ctx.run(ctx.db.from('eventos').select('*').eq('id',id).single());
    const [msgs,polls,questions,memories,profiles,votes]=await Promise.all([
      ctx.run(ctx.db.from('encontro_mensagens').select('*').eq('evento',id).order('criado',{ascending:true}).limit(100)),
      ctx.run(ctx.db.from('encontro_votacoes').select('*').eq('evento',id).order('criado',{ascending:false})),
      ctx.run(ctx.db.from('encontro_perguntas').select('*').eq('evento',id).order('criado',{ascending:false})),
      ctx.run(ctx.db.from('encontro_memorias').select('*').eq('evento',id).order('criado',{ascending:false})),
      ctx.run(ctx.db.from('perfis').select('id,nome,usuario').eq('status','aprovado')),
      ctx.run(ctx.db.from('encontro_votos').select('*'))
    ]);
    const nome=u=>profiles.find(p=>p.id===u)?.nome||'Integrante';
    const pollById=Object.fromEntries(polls.map(p=>[p.id,p]));
    const chatMarkup='<section class="c"><h3>💬 Conversa ao vivo</h3>'+
      (ctx.adm()?'<p>O chat só fica disponível quando você abrir. Feche assim que terminar a conversa sobre o livro.</p><button type="button" id="meet-chat-toggle">'+(ev.chat_aberto?'🔒 Fechar chat':'💬 Abrir chat')+'</button>':'')+
      (ev.chat_aberto?'<p>O chat está aberto para a conversa deste encontro.</p><div id="meet-messages" style="max-height:340px;overflow:auto">'+(msgs.map(m=>'<div class="c" data-message-id="'+m.id+'" style="margin:6px 0;padding:9px"><b>'+esc(profiles.find(p=>p.id===m.usuario)?.nome||'Integrante')+'</b><small style="opacity:.7"> · '+dataHora(m.criado)+'</small><p style="margin:5px 0 0;white-space:pre-wrap">'+esc(m.mensagem)+'</p></div>').join('')||'<p id="meet-empty">A conversa começa aqui. Mande a primeira mensagem! 💜</p>')+'</div><form id="meet-send"><textarea name="mensagem" maxlength="1200" rows="2" required placeholder="Escreva sua mensagem..."></textarea><button>Enviar mensagem ✨</button></form>':'<p>🔒 O chat está fechado no momento. A ADM vai abrir quando começar a conversa sobre o livro.</p>')+
      '</section>';
    const renderMessage=m=>'<div class="c" data-message-id="'+m.id+'" style="margin:6px 0;padding:9px"><b>'+esc(nome(m.usuario))+'</b><small style="opacity:.7"> · '+dataHora(m.criado)+'</small><p style="margin:5px 0 0;white-space:pre-wrap">'+esc(m.mensagem)+'</p></div>';
    root.innerHTML='<button type="button" class="l" id="meet-back">← Voltar aos encontros</button><h2>☕ '+esc(ev.titulo)+'</h2><p>'+esc(ev.tipo||'Encontro literário')+' · '+dataHora(ev.data)+'</p><p>'+esc(ev.descricao||'')+'</p>'+
      chatMarkup+
      '<section class="c"><h3>📊 Votações ao vivo</h3><div id="meet-polls">'+(polls.map(p=>{const op=Array.isArray(p.opcoes)?p.opcoes:[];const mine=votes.find(v=>v.votacao===p.id&&v.usuario===ctx.eu.id);return '<div class="c"><b>'+esc(p.pergunta)+'</b>'+op.map((o,i)=>'<button type="button" class="l" data-vote="'+p.id+'" data-option="'+i+'" '+(!p.ativa?'disabled':'')+'>'+esc(o)+' · '+votes.filter(v=>v.votacao===p.id&&v.opcao===i).length+' votos'+(mine?.opcao===i?' ✓':'')+'</button>').join('')+(mine?'<small>Seu voto foi registrado.</small>':'')+'</div>'}).join('')||'<p>Ainda não há votação neste encontro.</p>')+'</div></section>'+
      (ctx.adm()?'<section class="c"><h3>➕ Criar votação</h3><form id="meet-poll-new"><label>Pergunta<input name="pergunta" maxlength="240" required placeholder="Quem foi o personagem mais marcante?"></label><label>Opções (uma por linha)<textarea name="opcoes" rows="3" required placeholder="Opção 1&#10;Opção 2"></textarea></label><button>Publicar votação</button></form></section>':'')+
      '<section class="c"><h3>🙋 Perguntas e teorias</h3><p>Envie sua pergunta e indique até qual capítulo ela pode receber spoilers.</p><form id="meet-question"><label>Pergunta<textarea name="pergunta" maxlength="700" required></textarea></label><label>Até qual capítulo? (opcional)<input name="capitulo" placeholder="Ex.: capítulo 12"></label><small>Sua pergunta ficará vinculada ao seu perfil para a ADM organizar o debate.</small><button>Enviar pergunta</button></form><div id="meet-questions">'+(questions.map(v=>'<div class="c"><b>'+(v.anonima?'Pergunta anônima':esc(nome(v.usuario)))+'</b>'+(v.capitulo?'<small> · Spoilers até '+esc(v.capitulo)+'</small>':'')+'<p>'+esc(v.pergunta)+'</p></div>').join('')||'<p>Nenhuma pergunta ainda.</p>')+'</div></section>'+
      '<section class="c"><h3>💌 Mural de lembranças</h3><form id="meet-memory"><label>Deixe uma lembrança deste encontro<textarea name="texto" maxlength="1200" required placeholder="O que você mais gostou?"></textarea></label><button>Guardar lembrança</button></form><div id="meet-memories">'+(memories.map(v=>'<div class="c"><b>'+esc(nome(v.usuario))+'</b><small> · '+dataHora(v.criado)+'</small><p>'+esc(v.texto)+'</p></div>').join('')||'<p>As lembranças do encontro aparecerão aqui.</p>')+'</div></section>';
    q('#meet-back').onclick=()=>{location.hash='encontros'};
    q('#meet-chat-toggle')?.addEventListener('click',async()=>{const b=q('#meet-chat-toggle');b.disabled=true;try{await ctx.run(ctx.db.from('eventos').update({chat_aberto:!ev.chat_aberto}).eq('id',id));await encontroSala(id)}catch(err){alert('Não foi possível alterar o chat.');b.disabled=false}});
    q('#meet-send')?.addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;const mensagem=new FormData(f).get('mensagem').trim();if(!mensagem)return;const b=f.querySelector('button');b.disabled=true;try{await ctx.run(ctx.db.from('encontro_mensagens').insert({evento:+id,usuario:ctx.eu.id,mensagem}));f.reset()}catch(err){alert('Não foi possível enviar a mensagem. Tente novamente.')}finally{b.disabled=false}});
    q('#meet-poll-new')?.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));const opcoes=d.opcoes.split('\n').map(v=>v.trim()).filter(Boolean);if(opcoes.length<2||opcoes.length>8){alert('Informe de 2 a 8 opções, uma por linha.');return}await ctx.run(ctx.db.from('encontro_votacoes').insert({evento:+id,pergunta:d.pergunta,opcoes}));await encontroSala(id)});
    root.querySelectorAll('[data-vote]').forEach(b=>b.addEventListener('click',async()=>{await ctx.run(ctx.db.from('encontro_votos').upsert({votacao:+b.dataset.vote,usuario:ctx.eu.id,opcao:+b.dataset.option},{onConflict:'votacao,usuario'}));await encontroSala(id)}));
    q('#meet-question').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));await ctx.run(ctx.db.from('encontro_perguntas').insert({evento:+id,usuario:ctx.eu.id,pergunta:d.pergunta,capitulo:d.capitulo||null,anonima:false}));await encontroSala(id)};
    q('#meet-memory').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));await ctx.run(ctx.db.from('encontro_memorias').insert({evento:+id,usuario:ctx.eu.id,texto:d.texto}));await encontroSala(id)};
    const chat=q('#meet-messages');
    if(ev.chat_aberto){
    liveChannel=ctx.db.channel('encontro-chat-'+id)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'encontro_mensagens',filter:'evento=eq.'+id},payload=>{
        const m=payload.new;if(!m||chat.querySelector('[data-message-id="'+m.id+'"]'))return;
        q('#meet-empty')?.remove();chat.insertAdjacentHTML('beforeend',renderMessage(m));chat.scrollTop=chat.scrollHeight;
      })
      .on('postgres_changes',{event:'*',schema:'public',table:'encontro_votos'},async()=>{
        const fresh=await ctx.run(ctx.db.from('encontro_votos').select('*'));
        root.querySelectorAll('[data-vote]').forEach(b=>{
          const p=pollById[b.dataset.vote],op=Number(b.dataset.option);
          if(!p)return;
          const total=fresh.filter(v=>v.votacao===p.id&&v.opcao===op).length;
          const mine=fresh.find(v=>v.votacao===p.id&&v.usuario===ctx.eu.id);
          b.textContent=(p.opcoes[op]||'Opção')+' · '+total+' votos'+(mine?.opcao===op?' ✓':'');
        });
      })
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'encontro_votacoes',filter:'evento=eq.'+id},()=>encontroSala(id))
      .subscribe();
    }
  }
  async function alem(){
    root.innerHTML='<h2>✨ Além das Páginas</h2><p>Experiências interativas para transformar a leitura em aventura.</p>'+
      '<div class="tiles">'+[
        ['📖','O Livro que Escolhe Você','book'],['🗝️','O Clube Decide o Destino','story'],['🕵️','O Caso da Página Perdida','case'],['💌','Correspondência de Outro Reino','letters'],['📚','A Estante Impossível','shelf'],['🪄','E Se Fosse Diferente?','whatif']
      ].map(([i,n,k])=>'<button class="l" data-alem="'+k+'"><span style="font-size:1.8rem">'+i+'</span><br><b>'+n+'</b></button>').join('')+'</div>';
    root.querySelectorAll('[data-alem]').forEach(b=>b.onclick=()=>subAlem(b.dataset.alem));
  }
  async function subAlem(kind){
    if(kind==='book'){
      let books=await ctx.run(ctx.db.from('livros').select('id,titulo,autor,sinopse,intensidade').order('titulo'));
      const normaliza=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
      const intensidadeAutomatica=b=>{
        const s=normaliza((b.sinopse||'')+' '+(b.titulo||''));
        if(/terror|18\+|credence|dracula|ghost story|hooked|it: a coisa|noite na taverna|homem de giz|iluminado|instituto|vilarejo|poltergeist|scarred|the predator|verity|suicidas|jantar secreto|dias perfeitos|uma vida pequena|nocticadia/.test(s))return 'muito-intensa';
        if(/dark romance|sweetest oblivion|twisted love|suspense|thriller|distopia|dark academia|fantasia sombria|guerra da papoula|paranormal|guerra dos mundos|quinta onda|morro dos ventos uivantes|cantiga dos passaros|amanhecer na colheita|conto da aia|historia secreta|babel|if we were villains|nona casa|imperio do vampiro|imperio dos malditos|alchemised/.test(s))return 'intensa';
        if(/comedia romantica|romance jovem adulto|biblioteca dos sonhos secretos|pequena livraria dos sonhos|amor & gelato|amor por engano|apostando no amor|cafe da praia|teto para dois|melhor do que nos filmes|nada como nos filmes|heartstopper|jardim secreto|orgulho e preconceito|razao e sensibilidade|emma|jane eyre/.test(s))return 'leve';
        return 'moderada';
      };
      const pendentes=books.filter(b=>b.intensidade!==intensidadeAutomatica(b));
      for(const b of pendentes){
        const intensidade=intensidadeAutomatica(b);
        await ctx.run(ctx.db.from('livros').update({intensidade}).eq('id',b.id));
        b.intensidade=intensidade;
      }
      const generoDoLivro=s=>{
        const tag=normaliza((s||'').match(/^\[([^\]]+)\]/)?.[1]||'').replace(/^genre\s+/,'');
        if(tag.includes('dark romance'))return 'dark-romance';
        if(tag.includes('dark academia'))return 'dark-academia';
        if(tag.includes('fantasia sombria'))return 'fantasia-sombria';
        if(tag.includes('fantasia epica'))return 'fantasia-epica';
        if(tag.includes('fantasia romantica')||tag.startsWith('romantasia'))return 'romantasia';
        if(tag.startsWith('fantasia'))return 'fantasia';
        if(tag.includes('romance gotico'))return 'romance-gotico';
        if(tag.includes('romance historico'))return 'historico';
        if(tag.startsWith('biografia e historia'))return 'biografia-historia';
        if(tag.includes('romance contemporaneo'))return 'contemporaneo';
        if(tag.includes('comedia romantica'))return 'comedia-romantica';
        if(tag.includes('new adult'))return 'new-adult';
        if(tag.includes('romance lgbtqia'))return 'lgbtqia';
        if(tag.includes('romance jovem adulto'))return 'jovem-adulto';
        if(tag.startsWith('romance'))return 'romance';
        if(tag.includes('suspense psicologico'))return 'suspense-psicologico';
        if(tag.startsWith('suspense')||tag.includes('thriller'))return 'suspense';
        if(tag.includes('terror gotico'))return 'terror-gotico';
        if(tag.startsWith('terror')||tag.startsWith('horror'))return 'terror';
        if(tag.startsWith('distopia'))return 'distopia';
        if(tag.includes('ficcao cientifica'))return 'ficcao-cientifica';
        if(tag.startsWith('paranormal'))return 'paranormal';
        if(tag.startsWith('classico'))return 'classico';
        if(tag.startsWith('biografia')||tag.startsWith('historia'))return 'biografia-historia';
        if(tag.startsWith('drama'))return 'drama';
        if(tag.startsWith('novela'))return 'novela';
        if(tag.startsWith('poesia'))return 'poesia';
        if(tag.startsWith('aventura'))return 'aventura';
        if(tag.startsWith('autoajuda'))return 'autoajuda';
        if(tag.startsWith('infantil'))return 'infantil';
        if(tag.startsWith('religioso')||tag.startsWith('espiritual'))return 'religioso';
        if(tag.startsWith('ficcao'))return 'ficcao';
        return 'outros';
      };
      const generos=[['fantasia','Fantasia'],['fantasia-epica','Fantasia épica'],['fantasia-sombria','Fantasia sombria'],['romantasia','Romantasia'],['dark-romance','Dark romance'],['dark-academia','Dark academia'],['romance','Romance'],['comedia-romantica','Comédia romântica'],['contemporaneo','Romance contemporâneo'],['historico','Romance histórico'],['romance-gotico','Romance gótico'],['new-adult','New adult'],['jovem-adulto','Jovem adulto'],['lgbtqia','Romance LGBTQIA+'],['suspense','Suspense e thriller'],['suspense-psicologico','Suspense psicológico'],['terror','Terror'],['terror-gotico','Terror gótico'],['distopia','Distopia'],['ficcao-cientifica','Ficção científica'],['paranormal','Paranormal'],['classico','Clássico'],['biografia-historia','Biografia e história'],['drama','Drama'],['novela','Novela'],['poesia','Poesia'],['aventura','Aventura'],['autoajuda','Autoajuda e desenvolvimento pessoal'],['infantil','Infantil'],['religioso','Religioso e espiritual'],['ficcao','Ficção'],['outros','Outros']];
      const niveis=[['leve','🌷 Leve — tranquila e acolhedora'],['moderada','🌙 Moderada — conflitos e emoções equilibrados'],['intensa','🔥 Intensa — tensão e temas emocionalmente fortes'],['muito-intensa','🖤 Muito intensa — conteúdo adulto ou perturbador']];
      root.innerHTML='<h2>📖 O Livro que Escolhe Você</h2><p>Escolha o gênero e a intensidade. A Lexy já organizou os livros do catálogo por intensidade para encontrar uma leitura que combine com seu momento. 💜 💜</p><form id="book-choice"><label>Gênero literário<select name="genero" required>'+generos.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label><label>Intensidade da leitura<select name="intensidade" required>'+niveis.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label><button>Deixar a Lexy escolher ✨</button></form>';

      q('#book-choice').onsubmit=e=>{
        e.preventDefault();
        const d=new FormData(e.currentTarget),genero=d.get('genero'),intensidade=d.get('intensidade');
        const pool=books.filter(b=>generoDoLivro(b.sinopse)===genero);
        const compativeis=pool.filter(b=>b.intensidade===intensidade);
        const b=compativeis[Math.floor(Math.random()*compativeis.length)];
        root.querySelector('#book-result')?.remove();
        const nomeGenero=(generos.find(g=>g[0]===genero)||['','Outros'])[1],nomeIntensidade={leve:'Leve',moderada:'Moderada',intensa:'Intensa','muito-intensa':'Muito intensa'}[intensidade];
        const resultado=b?'<h3>💜 A Lexy escolheu: '+esc(b.titulo)+'</h3><p>'+esc(b.autor||'')+'</p><p>'+esc((b.sinopse||'').replace(/^\[[^\]]+\]\s*/,''))+'</p><small>Gênero: '+nomeGenero+' · Intensidade: '+nomeIntensidade+'</small>':'<h3>🐉 Ainda não encontrei uma combinação.</h3><p>Não vou indicar livro de outro gênero ou intensidade. Ainda não há título cadastrado como <b>'+nomeGenero+'</b> com intensidade <b>'+nomeIntensidade+'</b>. Experimente outro nível ou avise a administração para ampliar essa categoria.</p>';
        root.insertAdjacentHTML('beforeend',card(resultado).replace('<section class="c">','<section class="c" id="book-result">'));
      };
      return;
    }
    if(kind==='story'){
      const admin=!!ctx.adm();
      const rows=await ctx.run(ctx.db.from('historias_coletivas').select('*').order('criado',{ascending:false}));
      const active=rows.filter(h=>h.ativa===true);
      root.innerHTML='<h2>🗝️ O Clube Decide o Destino</h2>'+
        card('<h3>🛠️ Gerenciar votações</h3><p><small>Apenas administradores podem concluir a exclusão.</small></p>'+(rows.map(h=>'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--borda,#ddd)"><span><b>'+esc(h.titulo)+'</b><br><small>'+(h.ativa?'Ativa':'Inativa')+'</small></span><button type="button" class="l" data-story-delete="'+h.id+'">🗑️ Excluir</button></div>').join('')||'<p>Não há votações cadastradas.</p>'))+
        (active.map(h=>{let ops=Array.isArray(h.opcoes)?h.opcoes:[];return card('<h3>'+esc(h.titulo)+'</h3><p>'+esc(h.trecho)+'</p><form data-story="'+h.id+'">'+ops.map((o,i)=>'<label style="display:block"><input type="radio" name="opcao" value="'+i+'" required style="width:auto"> '+esc(o)+'</label>').join('')+'<button>Votar no destino</button></form>')}).join('')||'<p>A próxima história coletiva será anunciada em breve.</p>');
      root.querySelectorAll('[data-story]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('historia_votos').upsert({historia:+f.dataset.story,usuario:ctx.eu.id,opcao:+new FormData(f).get('opcao')},{onConflict:'historia,usuario'}));alert('Seu voto foi registrado!');});
      root.querySelectorAll('[data-story-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Tem certeza de que deseja excluir esta votação? Todos os votos registrados nela também serão apagados.'))return;try{await ctx.run(ctx.db.from('historias_coletivas').delete().eq('id',+b.dataset.storyDelete));await subAlem('story')}catch(err){alert('Não foi possível excluir a votação. Verifique se sua conta tem permissão de administração.');console.error(err)}});
      if(admin)root.insertAdjacentHTML('beforeend',card('<form id="story-new"><h3>Criar capítulo coletivo</h3><label>Título<input name="titulo" required></label><label>Trecho<textarea name="trecho" required></textarea></label><label>Opção A<input name="a" required></label><label>Opção B<input name="b" required></label><button>Publicar votação</button></form>'));
      if(admin)q('#story-new').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));await ctx.run(ctx.db.from('historias_coletivas').insert({titulo:d.titulo,trecho:d.trecho,opcoes:[d.a,d.b]}));await subAlem('story')};
      return;
    }
    if(kind==='case'){root.innerHTML='<h2>🕵️ O Caso da Página Perdida</h2><p>Uma investigação em fases será publicada pela administração nos Portais Secretos. Resolva os enigmas e registre sua participação em cada portal.</p><button id="case-go">Ver enigmas disponíveis</button>';q('#case-go').onclick=()=>location.hash='portais';return}
    if(kind==='court'){const rows=await ctx.run(ctx.db.from('teorias').select('*').order('criado',{ascending:false}));root.innerHTML='<h2>⚖️ Tribunal dos Personagens</h2><p>Use as teorias como acusações e defesas. Vote nos argumentos que merecem ser debatidos.</p>'+rows.map(t=>card('<h3>'+esc(t.personagem||t.titulo)+'</h3><p>'+esc(t.livro)+' · '+esc(t.capitulo||'sem capítulo indicado')+'</p><p>'+esc(t.texto)+'</p>'+btn('Debater teoria','court-open',t.id))).join('')||'<p>O tribunal aguarda seu primeiro caso no Laboratório de Teorias.</p>';root.querySelectorAll('[data-act="court-open"]').forEach(b=>b.onclick=()=>location.hash='teorias');return}
    if(kind==='letters'){await correspondencia();return}
    if(kind==='shelf'){
      const [rows,mine,all]=await Promise.all([ctx.run(ctx.db.from('estante_impossivel').select('*').eq('ativo',true)),ctx.run(ctx.db.from('estante_contribuicoes').select('*').eq('usuario',ctx.eu.id)),ctx.run(ctx.db.from('estante_contribuicoes').select('estante,contribuicao'))]);
      root.innerHTML='<h2>📚 A Estante Impossível</h2>'+rows.map(s=>{const total=all.filter(v=>v.estante===s.id).reduce((n,v)=>n+v.contribuicao,0),pct=Math.min(100,Math.round(total*100/s.meta));return card('<h3>'+esc(s.titulo)+'</h3><p>'+esc(s.descricao||'')+'</p><p>'+total+' de '+s.meta+' contribuições ('+pct+'%)</p><progress max="100" value="'+pct+'" style="width:100%"></progress>'+(total>=s.meta?'<p>✨ Estante desbloqueada!</p>': '')+(mine.some(m=>m.estante===s.id)?'<p>Você já contribuiu. 💜</p>':btn('Contribuir com 1 página','shelf-add',s.id))) }).join('')||'<p>A administração ainda não abriu uma estante coletiva.</p>';
      root.querySelectorAll('[data-act="shelf-add"]').forEach(b=>b.onclick=async()=>{await ctx.run(ctx.db.from('estante_contribuicoes').insert({estante:+b.dataset.id,usuario:ctx.eu.id,contribuicao:1}));await subAlem('shelf')});
      if(ctx.adm())root.insertAdjacentHTML('beforeend',card('<form id="shelf-new"><h3>Criar estante coletiva</h3><label>Nome<input name="titulo" required></label><label>Descrição<textarea name="descricao"></textarea></label><label>Meta de contribuições<input name="meta" type="number" min="1" value="20"></label><button>Criar</button></form>'));
      if(ctx.adm())q('#shelf-new').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));d.meta=+d.meta;await ctx.run(ctx.db.from('estante_impossivel').insert(d));await subAlem('shelf')};
      return;
    }
    if(kind==='whatif'){
      const [rows,votes,books]=await Promise.all([
        ctx.run(ctx.db.from('alternativas').select('*').order('criado',{ascending:false})),
        ctx.run(ctx.db.from('alternativa_votos').select('alternativa,usuario')),
        ctx.run(ctx.db.from('livros').select('*'))
      ]);
      const ids=[...new Set(rows.map(a=>a.usuario).filter(Boolean))];
      let people=[];
      if(ids.length){try{people=await ctx.run(ctx.db.from('perfis').select('id,nome,usuario').in('id',ids))}catch(e){people=[]}}
      const who=id=>{const p=people.find(v=>v.id===id);return p?.nome||p?.usuario||(id===ctx.eu.id?'Você':'Integrante do clube')};
      const mine=rows.filter(a=>a.usuario===ctx.eu.id),others=rows.filter(a=>a.usuario!==ctx.eu.id);
      const myVotes=votes.filter(v=>v.usuario===ctx.eu.id);
      const normBook=t=>(t||'').replace(/^\\s*\\[[^\\]]+\\]\\s*/,'').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
      const bookFor=a=>books.find(b=>normBook(b.titulo||b.nome)===normBook(a.livro))||books.find(b=>{const t=normBook(b.titulo||b.nome),q=normBook(a.livro);return q&&t&&(t.includes(q)||q.includes(t))});
      const coverFor=b=>{if(!b)return '';for(const k of ['capa','capa_url','imagem','imagem_url','cover','cover_url','url_capa','url_imagem','thumbnail','image','image_url']){const v=b[k];if(typeof v==='string'&&v.trim())return v.trim();if(v&&typeof v==='object'&&typeof v.url==='string')return v.url}return ''};
      const storyCard=a=>{
        const count=votes.filter(v=>v.alternativa===a.id).length,liked=myVotes.some(v=>v.usuario===ctx.eu.id&&v.alternativa===a.id),cover=a.capa_url||coverFor(bookFor(a));
        const art=cover?'<img src="'+esc(cover)+'" alt="Capa de '+esc(a.livro||'livro')+'">':'<span>✧</span><small>UMA OUTRA REALIDADE</small><b>'+esc(a.livro||'História alternativa')+'</b><i>✧ 🦋 ✧</i>';
        return '<article class="whatif-story"><div class="whatif-cover">'+art+'</div><div class="whatif-story-info"><small>UMA VERSÃO DE '+esc(a.livro||'')+'</small><h3>'+esc(a.prompt||'E se fosse diferente?')+'</h3><p>Por <b>'+esc(who(a.usuario))+'</b></p><div class="whatif-actions"><button type="button" data-read-story="'+a.id+'">📖 Abrir livro</button><button type="button" class="l" data-like-story="'+a.id+'">'+(liked?'💜 Curtido':'♡ Curtir')+' · '+count+'</button>'+(a.usuario===ctx.eu.id?'<button type="button" class="whatif-delete" data-delete-story="'+a.id+'">🗑️ Excluir</button>':'')+'</div></div></article>';
      };
      const style='<style>'+
        '.whatif-intro{padding:24px 20px;border-radius:26px;background:linear-gradient(135deg,#eee5fb,#fbeaf1 58%,#fff3d9);border:1px solid #dfd0ec;text-align:center;margin:14px 0 18px;position:relative;overflow:hidden}.whatif-intro:after{content:"✧  🦋  ✧";display:block;margin-top:10px;color:#a786bd;letter-spacing:8px}.whatif-intro h2{font:800 clamp(1.55rem,5vw,2rem) Nunito,sans-serif;margin:5px 0 8px;color:#5b426c}.whatif-intro p{margin:0;color:#806d82}.whatif-tabs{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:16px 0}.whatif-tabs button{border-radius:16px;padding:13px 8px;background:#fff8f1;border:1px solid #e8d9c8;color:#765c72}.whatif-tabs button.active{background:#e9def6;border-color:#cdb8e5;color:#59406c;box-shadow:0 3px 0 #d8c7e9}.whatif-panel{display:none}.whatif-panel.active{display:block;animation:whatifRise .35s ease both}.whatif-story{display:grid;grid-template-columns:112px minmax(0,1fr);gap:13px;margin:13px 0;padding:12px;background:#fffdf8;border:1px solid #e8d9c8;border-radius:20px;box-shadow:0 4px 0 #eee5d9}.whatif-cover img{width:100%;height:100%;min-height:158px;object-fit:cover;border-radius:9px;display:block}.whatif-cover:has(img){padding:0;overflow:hidden}.whatif-delete{background:#f9e5ed;border:1px solid #e8bfd0;color:#8a4864}.whatif-cover{min-height:158px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;border-radius:13px;background:linear-gradient(155deg,#d9c9f2,#f6dce8 58%,#f8e8a7);border:3px double #fff9ed;color:#594267;box-shadow:inset 0 0 0 1px #b99bcf}.whatif-cover span{font-size:1.3rem}.whatif-cover small{font-size:.52rem;letter-spacing:.08em;font-weight:900}.whatif-cover b{font:800 .9rem/1.2 Nunito,sans-serif;overflow-wrap:anywhere}.whatif-cover i{font-style:normal}.whatif-story-info{min-width:0;align-self:center}.whatif-story-info>small{font-size:.62rem;letter-spacing:.07em;color:#9a7898;font-weight:900}.whatif-story-info h3{font:900 1rem/1.3 Nunito,sans-serif;margin:6px 0;color:#604768}.whatif-story-info p{font-size:.82rem;color:#887783;margin:6px 0 10px}.whatif-actions{display:flex;flex-wrap:wrap;gap:7px}.whatif-actions button{font-size:.78rem;padding:8px 10px;border-radius:12px}.whatif-empty{padding:22px 15px;text-align:center;border:1px dashed #d8c5e4;border-radius:20px;background:#fffaf7;color:#89758b}.whatif-empty strong{display:block;font:800 1.1rem Nunito,sans-serif;color:#674e70;margin:7px}.whatif-form{padding:17px;background:#fffdf9;border:1px solid #e8d9c8;border-radius:22px;margin:15px 0}.whatif-form h3{font:900 1.15rem Nunito,sans-serif}.whatif-bookveil{position:fixed;inset:0;z-index:1000;background:radial-gradient(ellipse at center,#765d83,#24172e 82%);display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden}.whatif-book-stage{width:min(900px,94vw);height:min(620px,70vh);min-height:360px;position:relative}.whatif-book-spread{position:relative;width:100%;height:100%;display:grid;grid-template-columns:1fr 1fr;border-radius:8px 14px 14px 8px;box-shadow:0 28px 80px #100917aa;overflow:hidden;background:#fffaf0;touch-action:pan-y;user-select:none}.whatif-cover-stage{display:block}.whatif-front-art{height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:clamp(25px,6vw,70px);color:#624b6b;background:radial-gradient(circle at 50% 30%,#fffdf7,#e8d9f2 60%,#d2bde7);border:12px solid #f8edf8;outline:1px solid #c7add9;outline-offset:-22px}.whatif-front-art>span{font:800 .68rem Nunito,sans-serif;letter-spacing:.18em}.whatif-front-art h1{font:600 clamp(2rem,6vw,4.2rem)/1.05 Georgia,serif;max-width:12ch;margin:32px auto 18px}.whatif-front-art h2{font:italic 600 clamp(1.15rem,3vw,1.7rem)/1.35 Georgia,serif;max-width:24ch}.whatif-front-art p{font:italic 1rem Georgia,serif;max-width:28ch}.story-front{background:linear-gradient(145deg,#f7e9ed,#e8dff5 65%,#f8edce)}.whatif-original-front{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;box-sizing:border-box;background:#eee5d9}.whatif-original-front img{max-width:72%;max-height:88%;width:auto;height:auto;object-fit:contain;box-shadow:0 12px 30px #24152b55}.whatif-original-front>span{color:#725c70;font:italic .78rem Georgia,serif}.whatif-no-original{height:100%;width:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:20px;box-sizing:border-box;background:#f4eadb;color:#735b70}.whatif-book-leaf{position:relative;min-width:0;padding:clamp(34px,4vw,50px) clamp(20px,3vw,42px) 50px;background:linear-gradient(90deg,#ded2bb,#fffaf0 12%,#fffaf0 92%,#e6dbc8);color:#70586e;font:500 clamp(.95rem,1.5vw,1.12rem)/1.7 Georgia,serif;overflow:hidden;overflow-wrap:anywhere}.whatif-book-leaf p{margin:0}.whatif-book-leaf.right{background:linear-gradient(90deg,#e6dbc8,#fffaf0 9%,#fffaf0 90%,#ded2bb)}.whatif-leaf-number{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#a28c9b;font:italic .8rem Georgia,serif}.whatif-book-header{position:absolute;top:13px;left:10px;right:10px;text-align:center;color:#a18b9b;font:900 .58rem Nunito,sans-serif;letter-spacing:.1em}.whatif-book-controls{position:absolute;z-index:8;bottom:-52px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:12px;color:#fff}.whatif-book-controls button,.whatif-book-close{border:1px solid #ead8ed;border-radius:22px;padding:9px 15px;background:#fff8f1;color:#654d6c;font-weight:800}.whatif-book-close{position:absolute;z-index:9;right:0;top:-48px}.whatif-book-controls button:disabled{opacity:.4}.whatif-book-controls span{min-width:100px;text-align:center}@media(max-width:600px){.whatif-book-stage{width:90vw;height:62vh;min-height:320px}.whatif-book-spread{grid-template-columns:1fr}.whatif-book-leaf{padding:40px 25px 48px 34px;font-size:.92rem;line-height:1.72}.whatif-book-leaf.right{display:none}.whatif-front-art{padding:28px 22px}.whatif-front-art h1{font-size:2.3rem}.whatif-original-front img{max-width:82%;max-height:84%}.whatif-book-controls{bottom:-49px;gap:6px}.whatif-book-controls button{padding:8px 10px;font-size:.74rem}.whatif-book-close{top:-44px}}'+
        '</style>';
      root.innerHTML=style+'<section class="whatif-intro"><div style="font-size:2rem">🦋 ✨ 📖</div><h2>E se fosse diferente?</h2><p>Entre em outras realidades e descubra finais que poderiam ter existido.</p></section>'+
        '<form id="whatif-new" class="whatif-form"><h3>✍️ Criar uma nova realidade</h3><p>Monte a identidade da sua versão: dê um título, escolha uma capa e conte como esse universo mudou.</p><label>📖 Título da sua história<input name="titulo" required maxlength="120" placeholder="Ex.: Quando as estrelas se apagaram"></label><label>✨ Subtítulo<input name="subtitulo" maxlength="180" placeholder="Uma frase que apresenta sua nova realidade"></label><label>📚 Livro original<input name="livro" list="whatif-book-options" required maxlength="120" placeholder="Digite o título do livro que inspirou sua história"><datalist id="whatif-book-options">'+books.map(b=>'<option value="'+esc(b.titulo||b.nome||'')+'"></option>').join('')+'</datalist></label><label>🖼️ Capa do livro original (opcional)<input name="capa_arquivo" type="file" accept="image/png,image/jpeg,image/webp"><small>Toque em “Escolher arquivo” para selecionar a capa na galeria do celular. JPG, PNG ou WebP, até 5 MB.</small><img id="whatif-cover-preview" alt="Prévia da capa escolhida" style="display:none;max-width:150px;max-height:210px;object-fit:contain;border-radius:10px;margin-top:10px;box-shadow:0 5px 15px #51354f33"></label><label>🪄 Ponto de divergência — o que mudou?<input name="prompt" required maxlength="180" placeholder="Qual escolha, acontecimento ou segredo mudou o destino?"></label><label>💌 Sinopse da sua versão<textarea name="sinopse" maxlength="900" rows="3" placeholder="Apresente sua história sem revelar todos os acontecimentos..."></textarea></label><label>✍️ História alternativa<textarea name="texto" required maxlength="12000" rows="9" placeholder="Agora conte sua versão, com começo, desenvolvimento e desfecho..."></textarea></label><button type="submit">✨ Publicar minha história</button></form>'+
        '<div class="whatif-tabs"><button type="button" class="active" data-whatif-tab="mine">📚 Minhas histórias ('+mine.length+')</button><button type="button" data-whatif-tab="others">🦋 Outros universos ('+others.length+')</button></div>'+
        '<section class="whatif-panel active" data-whatif-panel="mine"><h3>Minha estante de realidades</h3><p>As versões que você criou ficam guardadas aqui.</p>'+(mine.map(storyCard).join('')||'<div class="whatif-empty">🪄<strong>Sua estante está esperando a primeira história.</strong>Quando publicar uma versão, ela aparecerá aqui para você abrir e reler.</div>')+'</section>'+
        '<section class="whatif-panel" data-whatif-panel="others"><h3>Biblioteca de outros universos</h3><p>Descubra as histórias imaginadas por outros integrantes.</p>'+(others.map(storyCard).join('')||'<div class="whatif-empty">🦋<strong>Ainda não há outras realidades por aqui.</strong>Quando os integrantes publicarem, você encontrará as histórias nesta estante.</div>')+'</section>';
      const openBook=id=>{
        const story=rows.find(v=>String(v.id)===String(id));if(!story)return;
        const cover=story.capa_url||coverFor(bookFor(story)),words=(story.texto||'').trim().split(/\s+/).filter(Boolean),pages=[],pageSize=85;
        for(let i=0;i<words.length;i+=pageSize)pages.push(words.slice(i,i+pageSize).join(' '));
        if(!pages.length)pages.push('Esta história ainda não tem texto.');
        let current=-3,startX=0,startY=0,dragging=false;
        const veil=document.createElement('div');veil.className='whatif-bookveil';
        const bookTitle=esc(story.titulo||story.livro||'Livro original'),subtitle=esc(story.subtitulo||story.prompt||'Uma nova realidade');
        const originalFace=cover?'<img src="'+esc(cover)+'" alt="Capa original de '+esc(story.livro||'livro')+'">':'<div class="whatif-no-original"><strong>'+bookTitle+'</strong><small>CAPA NÃO ENCONTRADA NO CADASTRO</small></div>';
        const render=()=>{
          const mobile=window.matchMedia('(max-width:600px)').matches,step=mobile?1:2;
          let face=current===-3?'<div class="whatif-front-art"><span>PÁGINAS &amp; ENCANTOS</span><h1>E se fosse diferente?</h1><p>Uma porta para outras versões das suas histórias favoritas.</p></div>':current===-2?'<div class="whatif-front-art story-front"><span>UMA HISTÓRIA ALTERNATIVA</span><h1>'+bookTitle+'</h1><h2>'+subtitle+'</h2><p>Por '+esc(who(story.usuario))+'</p></div>':current===-1?'<div class="whatif-original-front">'+originalFace+'<span>Capa da obra original</span></div>':'<section class="whatif-book-leaf left"><div class="whatif-book-header">'+bookTitle+'</div><p>'+esc(pages[current]||'')+'</p><span class="whatif-leaf-number">'+(current+1)+'</span></section>'+(mobile?'':'<section class="whatif-book-leaf right"><div class="whatif-book-header">PÁGINAS &amp; ENCANTOS</div><p>'+esc(pages[current+1]||'')+'</p><span class="whatif-leaf-number">'+(current+2)+'</span></section>');
          veil.innerHTML='<div class="whatif-book-stage" role="dialog" aria-modal="true"><button type="button" class="whatif-book-close" data-close-book>Fechar ✕</button><div class="whatif-book-spread '+(current<0?'whatif-cover-stage':'')+'" data-book-swipe>'+face+'</div><div class="whatif-book-controls"><button type="button" data-prev '+(current===-3?'disabled':'')+'>← Anterior</button><span>'+(current<0?['Apresentação','Sua história','Livro original'][current+3]:(Math.floor(current/step)+1)+' / '+Math.ceil(pages.length/step))+'</span><button type="button" data-next '+(current>=0&&current+step>=pages.length?'disabled':'')+'>Próxima →</button></div></div>';
          veil.querySelector('[data-close-book]').onclick=()=>veil.remove();
          const advance=d=>{if(d>0){if(current<0)current++;else if(current+step<pages.length)current+=step}else if(current>-3)current=Math.max(-3,current-step);render()};
          veil.querySelector('[data-prev]').onclick=()=>advance(-1);veil.querySelector('[data-next]').onclick=()=>advance(1);
          const book=veil.querySelector('[data-book-swipe]');
          book.addEventListener('touchstart',e=>{const t=e.changedTouches[0];startX=t.clientX;startY=t.clientY;dragging=true},{passive:true});
          book.addEventListener('touchend',e=>{if(!dragging)return;dragging=false;const t=e.changedTouches[0],dx=t.clientX-startX,dy=t.clientY-startY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.25)advance(dx<0?1:-1)},{passive:true});
          book.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){startX=e.clientX;startY=e.clientY;dragging=true}});
          book.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&dragging){dragging=false;const dx=e.clientX-startX,dy=e.clientY-startY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.25)advance(dx<0?1:-1)}});
        };render();root.appendChild(veil);
      };
      const coverInput=q('#whatif-new [name="capa_arquivo"]'),coverPreview=q('#whatif-cover-preview');if(coverInput&&coverPreview)coverInput.onchange=()=>{const f=coverInput.files[0];if(!f){coverPreview.style.display='none';coverPreview.removeAttribute('src');return}if(f.size>5*1024*1024){alert('A capa deve ter até 5 MB.');coverInput.value='';return}coverPreview.src=URL.createObjectURL(f);coverPreview.style.display='block'};
      root.querySelectorAll('[data-delete-story]').forEach(b=>b.onclick=async()=>{const id=b.dataset.deleteStory;if(!confirm('Tem certeza de que deseja excluir esta história da biblioteca? Essa ação não poderá ser desfeita.'))return;b.disabled=true;try{await ctx.run(ctx.db.from('alternativa_votos').delete().eq('alternativa',id));await ctx.run(ctx.db.from('alternativas').delete().eq('id',id).eq('usuario',ctx.eu.id));await subAlem('whatif')}catch(err){console.error(err);alert('Não foi possível excluir a história. Tente novamente.');b.disabled=false}});
      root.querySelectorAll('[data-read-story]').forEach(b=>b.onclick=()=>openBook(b.dataset.readStory));
      root.querySelectorAll('[data-like-story]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await ctx.run(ctx.db.from('alternativa_votos').upsert({alternativa:+b.dataset.id,usuario:ctx.eu.id},{onConflict:'alternativa,usuario'}));await subAlem('whatif')}catch(e){alert('Não foi possível registrar sua curtida. Tente novamente.');b.disabled=false}});
      root.querySelectorAll('[data-whatif-tab]').forEach(b=>b.onclick=()=>{root.querySelectorAll('[data-whatif-tab]').forEach(x=>x.classList.toggle('active',x===b));root.querySelectorAll('[data-whatif-panel]').forEach(p=>p.classList.toggle('active',p.dataset.whatifPanel===b.dataset.whatifTab))});
      q('#whatif-new').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,submit=form.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent='✨ Publicando sua história...';try{const data=Object.fromEntries(new FormData(form));const file=form.elements.capa_arquivo.files[0];delete data.capa_arquivo;let capa_url=null;if(file){if(!file.type.startsWith('image/'))throw new Error('Escolha um arquivo de imagem.');if(file.size>5*1024*1024)throw new Error('A capa deve ter até 5 MB.');const ext=(file.name.split('.').pop()||'jpg').replace(/[^a-z0-9]/gi,'').toLowerCase()||'jpg';const path=ctx.eu.id+'/capa-alternativa-'+Date.now()+'.'+ext;const up=await ctx.db.storage.from('fotos').upload(path,file,{contentType:file.type,upsert:true});if(up.error)throw up.error;capa_url=ctx.db.storage.from('fotos').getPublicUrl(path).data.publicUrl}await ctx.run(ctx.db.from('alternativas').insert({...data,capa_url,usuario:ctx.eu.id}));await subAlem('whatif')}catch(err){alert(err.message||'Não foi possível publicar agora. Confira sua conexão e tente novamente.');submit.disabled=false;submit.textContent='✨ Publicar minha história';console.error(err)}};
    }
  }
  async function passaporte(){
    const [reads,events,reactions,stamps]=await Promise.all([
      ctx.run(ctx.db.from('progresso').select('leitura').eq('usuario',ctx.eu.id).eq('pct',100)),
      ctx.run(ctx.db.from('inscricoes').select('evento').eq('usuario',ctx.eu.id).eq('feito',true)),
      ctx.run(ctx.db.from('reacoes').select('id').eq('usuario',ctx.eu.id)),
      ctx.run(ctx.db.from('ganhas').select('conquista').eq('usuario',ctx.eu.id))
    ]);
    const nReads=new Set(reads.map(x=>x.leitura)).size,nEvents=events.length,nReactions=reactions.length,nBadges=stamps.length;
    const defs=[
      ['📖','Primeiro capítulo','Conclua sua primeira leitura.',nReads,1],
      ['🌙','Viajante dos mundos','Conclua 3 leituras.',nReads,3],
      ['🦋','Presença encantada','Participe de 1 encontro.',nEvents,1],
      ['💌','Coração leitor','Registre 3 reações de leitura.',nReactions,3],
      ['🏅','Colecionadora','Conquiste 3 medalhas do clube.',nBadges,3],
      ['✨','Biblioteca viva','Conclua 5 leituras.',nReads,5],
      ['🗝️','Chave da Câmara dos Segredos','Encontre a chave escondida na Câmara dos Segredos.',stamps.some(s=>s.conquista===1)?1:0,1]
    ];
    const earned=defs.filter(d=>d[3]>=d[4]).length;
    root.innerHTML='<h2>🎟️ Passaporte Literário</h2><p>Seu passaporte de viagens por histórias, mundos e encontros. Cada conquista libera um carimbo especial!</p>'+
      card('<div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><b>PASSAPORTE DE PÁGINAS &amp; ENCANTOS</b><span>🦋 ✨</span></div><h3>'+earned+' de '+defs.length+' carimbos conquistados</h3><progress max="'+defs.length+'" value="'+earned+'" style="width:100%"></progress><small>Continue lendo e participando para completar sua coleção.</small>')+
      '<div class="tiles">'+defs.map(d=>'<div class="c" style="text-align:center;opacity:'+(d[3]>=d[4]?'1':'.72')+'"><div style="font-size:2.3rem">'+(d[3]>=d[4]?d[0]:'🔒')+'</div><b>'+esc(d[1])+'</b><p>'+esc(d[2])+'</p><small>'+(d[3]>=d[4]?'Carimbo conquistado!':'Progresso: '+Math.min(d[3],d[4])+'/'+d[4])+'</small></div>').join('')+'</div>';
  }
  async function bau(){
    const [rows,found]=await Promise.all([
      ctx.run(ctx.db.from('mimos').select('*').eq('ativo',true).order('criado',{ascending:false})),
      ctx.run(ctx.db.from('achados').select('mimo,quando').eq('usuario',ctx.eu.id))
    ]);
    const eligible=rows.filter(m=>(!m.para||m.para===ctx.eu.id)&&(!m.vagas||found.filter(f=>f.mimo===m.id).length<m.vagas));
    root.innerHTML='<h2>🎁 Baú Surpresa da Lexy</h2><div class="c" style="text-align:center"><img src="lexy-estrela.jpg" alt="Lexy" style="width:130px;height:130px;object-fit:contain"><h3>A Lexy preparou pequenos tesouros!</h3><p>Abra um presente disponível e descubra seu mimo. Cada surpresa pode ser resgatada uma única vez.</p></div>'+
      (eligible.map(m=>{const mine=found.find(f=>f.mimo===m.id);return card('<h3>'+esc(m.icone||'🎁')+' '+esc(m.mensagem)+'</h3>'+(m.imagem?'<img src="'+esc(m.imagem)+'" alt="Mimo surpresa" style="max-width:100%;max-height:180px;object-fit:contain;border-radius:14px">':'')+(mine?'<p>✨ Você já encontrou este mimo em '+new Date(mine.quando).toLocaleDateString('pt-BR')+'.</p>':btn('Abrir meu presente 🎀','chest-open',m.id)))}).join('')||'<div class="c"><p>O baú está descansando por enquanto. A Lexy vai preparar novas surpresas! 💜</p></div>')+
      '<p><b>Seus tesouros encontrados:</b> '+found.length+'</p>';
    root.querySelectorAll('[data-act="chest-open"]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await ctx.run(ctx.db.from('achados').insert({mimo:+b.dataset.id,usuario:ctx.eu.id}));await bau()}catch(e){alert('Não foi possível abrir esse presente. Talvez ele já tenha sido resgatado ou encerrado.');b.disabled=false}});
  }
  async function reino(){
    const [reads,events,reactions,votes,found]=await Promise.all([
      ctx.run(ctx.db.from('progresso').select('leitura').eq('usuario',ctx.eu.id).eq('pct',100)),
      ctx.run(ctx.db.from('inscricoes').select('evento').eq('usuario',ctx.eu.id).eq('feito',true)),
      ctx.run(ctx.db.from('reacoes').select('id').eq('usuario',ctx.eu.id)),
      ctx.run(ctx.db.from('tribunal_votos').select('caso').eq('usuario',ctx.eu.id)),
      ctx.run(ctx.db.from('achados').select('id').eq('usuario',ctx.eu.id))
    ]);
    const r=new Set(reads.map(x=>x.leitura)).size,points=r*100+events.length*30+reactions.length*10+votes.length*5+found.length*20;
    const levels=[['Visitante do Reino',0,'🌷'],['Aprendiz das Páginas',100,'📚'],['Exploradora de Mundos',250,'🗝️'],['Guardiã das Histórias',500,'🦋'],['Lenda de Páginas & Encantos',900,'👑']];
    let level=levels[0];for(const l of levels)if(points>=l[1])level=l;
    const next=levels.find(l=>l[1]>points),pct=next?Math.min(100,Math.round((points-level[1])/(next[1]-level[1])*100)):100;
    root.innerHTML='<h2>🏰 Reino de Páginas &amp; Encantos</h2><div class="c" style="text-align:center;background:linear-gradient(135deg,#eee5fb,#fff0e8,#fff5d9)"><div style="font-size:3.5rem">🏰</div><h3>'+esc(level[0])+'</h3><p>Seu lugar neste reino cresce a cada aventura literária.</p><b style="font-size:1.8rem">'+points+' pontos mágicos</b><progress max="100" value="'+pct+'" style="width:100%"></progress><small>'+(next?(next[1]-points)+' pontos para '+esc(next[0]):'Você alcançou o título máximo!')+'</small></div>'+
      '<div class="tiles">'+[['📖',r,'Leituras concluídas',100],['🦋',events.length,'Encontros realizados',30],['💌',reactions.length,'Reações registradas',10],['⚖️',votes.length,'Votos no tribunal',5],['🎁',found.length,'Tesouros encontrados',20]].map(v=>'<div><span>'+v[0]+'</span><b>'+v[1]+'</b><small>'+v[2]+'</small><small>+'+v[3]+' pontos cada</small></div>').join('')+'</div><p style="text-align:center">A cada participação, seu reino fica mais encantado. ✨</p>';
  }
  async function tribunal(){
    const [cases,votes]=await Promise.all([
      ctx.run(ctx.db.from('tribunal_casos').select('*').order('criado',{ascending:false})),
      ctx.run(ctx.db.from('tribunal_votos').select('*'))
    ]);
    root.innerHTML='<h2>⚖️ Tribunal dos Personagens</h2><p>Leia a acusação e a defesa, depois dê seu veredito. Confira os spoilers antes de participar.</p>'+
      (ctx.adm()?card('<h3>➕ Criar caso / abrir julgamento</h3><form id="court-new"><label>Livro<input name="livro" required placeholder="Nome do livro"></label><label>Personagem no banco dos réus<input name="personagem" required></label><label>Título do caso<input name="titulo" required placeholder="O julgamento de..."></label><label>Acusação<textarea name="acusacao" required></textarea></label><label>Defesa<textarea name="defesa"></textarea></label><label>Questão para o júri<input name="pergunta"></label><button>➕ Criar caso e abrir julgamento</button></form>'):'')+
      (cases.map(c=>{const v=votes.filter(z=>z.caso===c.id),mine=v.find(z=>z.usuario===ctx.eu.id),count=k=>v.filter(z=>z.veredito===k).length;return card('<small>'+esc(c.livro)+' · '+(c.status==='aberto'?'🟢 Julgamento aberto':'🔒 Julgamento encerrado')+'</small><h3>'+esc(c.titulo)+'</h3><h4>Réu: '+esc(c.personagem)+'</h4><p><b>Acusação:</b> '+esc(c.acusacao)+'</p><p><b>Defesa:</b> '+esc(c.defesa||'A defesa ainda não foi apresentada.')+'</p>'+(c.pergunta?'<p><b>Questão do júri:</b> '+esc(c.pergunta)+'</p>':'')+'<div class="tiles">'+[['culpado','⚖️ Culpado'],['inocente','🕊️ Inocente'],['inconclusivo','🔍 Inconclusivo']].map(([k,l])=>'<div><b>'+count(k)+'</b><small>'+l+'</small></div>').join('')+'</div>'+(c.status==='aberto'?'<form data-tribunal="'+c.id+'"><label>Seu veredito<select name="veredito"><option value="culpado">Culpado</option><option value="inocente">Inocente</option><option value="inconclusivo">Inconclusivo</option></select></label><label>Justificativa (opcional)<textarea name="justificativa" maxlength="800" placeholder="Apresente seus argumentos..."></textarea></label><button>'+(mine?'Atualizar meu voto':'Dar meu veredito')+'</button></form>':(mine?'<p>Seu veredito: '+esc(mine.veredito)+'</p>':'<p>Julgamento encerrado.</p>'))+(ctx.adm()?'<p>'+btn(c.status==='aberto'?'Encerrar julgamento':'Reabrir julgamento','court-toggle',c.id)+' '+btn('Excluir caso','court-delete',c.id)+'</p>':'') )}).join('')||'<div class="c"><p>O tribunal está vazio. A ADM ainda não abriu nenhum julgamento.</p></div>');
    root.querySelectorAll('[data-tribunal]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));await ctx.run(ctx.db.from('tribunal_votos').upsert({caso:+f.dataset.tribunal,usuario:ctx.eu.id,...d},{onConflict:'caso,usuario'}));await tribunal()});
    if(ctx.adm())q('#court-new').onsubmit=async e=>{e.preventDefault();await ctx.run(ctx.db.from('tribunal_casos').insert(Object.fromEntries(new FormData(e.currentTarget))));await tribunal()};
    root.querySelectorAll('[data-act="court-toggle"]').forEach(b=>b.onclick=async()=>{const c=cases.find(v=>v.id===+b.dataset.id);await ctx.run(ctx.db.from('tribunal_casos').update({status:c.status==='aberto'?'encerrado':'aberto'}).eq('id',c.id));await tribunal()});
    root.querySelectorAll('[data-act="court-delete"]').forEach(b=>b.onclick=async()=>{if(confirm('Excluir este julgamento e seus votos?')){await ctx.run(ctx.db.from('tribunal_casos').delete().eq('id',b.dataset.id));await tribunal()}});
  }
  return { open, abrir:open, areas:['conquistas','reacoes','teorias','lexy','portais','encontros','alem','passaporte','bau','reino','tribunal'] };
})();