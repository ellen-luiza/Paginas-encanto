/* Baile das Identidades — Páginas & Encantos */
(function(){
  'use strict';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const perfis = {
    guardia:{nome:'Guardiã de Mundos',slug:'guardia',frase:'Minha força também é proteger aquilo que amo.',descricao:'Você é leal, constante e percebe quando alguém precisa de apoio. Em mundos difíceis, sua presença é abrigo: você protege suas pessoas, honra suas promessas e não abandona uma história pela metade.',tracos:'Lealdade · Coragem · Cuidado',simbolo:'🛡️'},
    estrategista:{nome:'Estrategista das Sombras',slug:'estrategista',frase:'Toda pista tem um lugar. Toda escolha tem um motivo.',descricao:'Você observa antes de agir, conecta detalhes e raramente aceita a primeira explicação. Sua inteligência aparece na calma, na leitura das entrelinhas e na capacidade de encontrar caminhos quando tudo parece confuso.',tracos:'Observação · Inteligência · Prudência',simbolo:'🗝️'},
    indomavel:{nome:'Alma Indomável',slug:'indomavel',frase:'Se o caminho não existe, eu abro passagem.',descricao:'Você valoriza liberdade, autenticidade e escolhas próprias. Não tem medo de questionar regras sem sentido e encontra força para recomeçar. Sua coragem inspira movimento e mudança.',tracos:'Independência · Ousadia · Determinação',simbolo:'🔥'},
    sonhadora:{nome:'Tecelã de Sonhos',slug:'sonhadora',frase:'Onde ninguém vê saída, eu imagino uma porta.',descricao:'Sua imaginação transforma detalhes em possibilidades. Você enxerga beleza no inesperado, cria conexões improváveis e encontra significado nas pequenas coisas. Seu olhar faz qualquer mundo parecer maior.',tracos:'Criatividade · Sensibilidade · Imaginação',simbolo:'✨'},
    coracao:{nome:'Coração de Ouro',slug:'coracao',frase:'Uma história fica melhor quando ninguém precisa caminhar só.',descricao:'Você escuta, acolhe e tenta compreender diferentes lados antes de julgar. Sua empatia aproxima pessoas e sua gentileza não é fraqueza: é uma forma bonita de coragem.',tracos:'Empatia · Generosidade · Compreensão',simbolo:'💗'},
    exploradora:{nome:'Exploradora de Estrelas',slug:'exploradora',frase:'Sempre existe outro mundo esperando por uma descoberta.',descricao:'A curiosidade é seu mapa. Você gosta de descobrir lugares, testar possibilidades e aprender no caminho. O desconhecido não precisa ser assustador quando pode virar uma aventura.',tracos:'Curiosidade · Entusiasmo · Aventura',simbolo:'🌙'}
  };
  const perguntas = [
    {p:'Durante uma viagem, o grupo encontra um mapa incompleto. O que você faz?',o:[['Reúno todos e garanto que ninguém fique para trás.','guardia'],['Analiso os símbolos e procuro padrões.','estrategista'],['Escolho uma rota e começo a explorar.','indomavel'],['Imagino o que pode existir além das marcações.','sonhadora']]},
    {p:'Uma pessoa nova chega ao baile sem conhecer ninguém. Como você reage?',o:[['Faço companhia e apresento o grupo.','coracao'],['Observo um pouco para entender o ambiente.','estrategista'],['Puxo assunto e proponho uma aventura.','exploradora'],['Convido para dançar e improviso algo divertido.','sonhadora']]},
    {p:'Você encontra uma chave antiga escondida num livro. Qual é seu primeiro impulso?',o:[['Descobrir que porta ela abre, mesmo que seja proibida.','indomavel'],['Pesquisar a origem da chave antes de usá-la.','estrategista'],['Guardar com cuidado até entender sua importância.','guardia'],['Imaginar a história de quem a escondeu.','sonhadora']]},
    {p:'No meio de uma missão, duas pessoas do grupo discordam. O que você faz?',o:[['Escuto os dois lados e tento aproximá-los.','coracao'],['Organizo os fatos para encontrar a solução mais lógica.','estrategista'],['Assumo a frente e proponho um caminho.','indomavel'],['Lembro o grupo do motivo pelo qual começou a missão.','guardia']]},
    {p:'Qual detalhe você notaria primeiro numa biblioteca secreta?',o:[['Um bilhete esquecido entre as páginas.','exploradora'],['Uma estante fora do lugar.','estrategista'],['Um livro com anotações e desenhos incomuns.','sonhadora'],['Um objeto que parece pertencer a alguém querido.','coracao']]},
    {p:'Você recebe um convite para uma aventura sem conhecer o destino. O que pesa na decisão?',o:[['A chance de descobrir algo que nunca vi.','exploradora'],['Saber que posso contar com quem vai comigo.','guardia'],['A possibilidade de fazer tudo do meu jeito.','indomavel'],['A história que talvez exista por trás do convite.','sonhadora']]},
    {p:'Um personagem é julgado por uma escolha difícil. Como você reage?',o:[['Quero entender o que ele estava tentando proteger.','guardia'],['Procuro informações que ainda não foram reveladas.','estrategista'],['Defendo o direito de escolher o próprio caminho.','indomavel'],['Tento imaginar o que ele sentiu naquele momento.','coracao']]},
    {p:'Ao encontrar uma passagem escondida no castelo, você...',o:[['Chama alguém de confiança para explorar junto.','guardia'],['Procura armadilhas e pistas antes de entrar.','estrategista'],['Entra primeiro: a curiosidade venceu.','exploradora'],['Fica imaginando os segredos que aquele lugar guarda.','sonhadora']]}
  ];
  const modelos = [
    {id:'manuscrito',nome:'Manuscrito Encantado',sub:'Papel, flores e detalhes delicados',ico:'🌷'},
    {id:'dossie',nome:'Dossiê de Personagem',sub:'Misterioso, elegante e noturno',ico:'🗝️'},
    {id:'reino',nome:'Retrato do Reino',sub:'Moldura nobre e dourada',ico:'👑'},
    {id:'constelacao',nome:'Constelação Literária',sub:'Céu estrelado e brilho mágico',ico:'🌙'}
  ];
  let db, user, host, atual=null, respostas=[], etapa=0, personalidade=null, modelo='manuscrito', imagemAtual=null;
  function css(){
    if(document.getElementById('baile-identidades-css'))return;
    const s=document.createElement('style');s.id='baile-identidades-css';
    s.textContent='.bi-wrap{max-width:850px;margin:0 auto;color:#594568}.bi-hero{padding:24px 20px;text-align:center;border-radius:28px;background:linear-gradient(135deg,#eee5fb,#fff0e7 60%,#fff5d8);border:1px solid #e2d4ed}.bi-hero .bi-kicker{font-size:.72rem;letter-spacing:.16em;font-weight:900;color:#9676a5}.bi-hero h1{font:800 clamp(1.7rem,5vw,2.4rem) Nunito,sans-serif;margin:10px 0;color:#5b426d}.bi-hero p{margin:0 auto;max-width:620px;color:#806e83}.bi-panel{margin:18px 0;padding:20px;background:#fffdf9;border:1px solid #e8d9c7;border-radius:22px;box-shadow:0 5px 0 #eee4d8}.bi-progress{height:8px;background:#eee5f3;border-radius:99px;overflow:hidden;margin:12px 0 18px}.bi-progress span{display:block;height:100%;background:linear-gradient(90deg,#b99bd8,#e8b8c9);border-radius:99px;transition:width .2s}.bi-choice{display:block;width:100%;margin:9px 0;padding:14px 15px;text-align:left;background:#fff;border:1px solid #e4d8eb;border-radius:16px;color:#5b4966;font-weight:800}.bi-choice.selected{background:#eee5fa;border-color:#a88bc5;box-shadow:inset 0 0 0 1px #a88bc5}.bi-actions{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-top:18px}.bi-actions button{flex:1;min-width:130px}.bi-muted{color:#8d7c8c;font-size:.9rem}.bi-models{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.bi-model{padding:12px;border:2px solid #e6ddec;border-radius:18px;background:#fff;text-align:left;color:#5d4a68}.bi-model.selected{border-color:#9a78b7;background:#f5effb;box-shadow:0 0 0 2px #e5d9f1}.bi-model strong{display:block;margin:5px 0}.bi-model small{color:#8b7b8d}.bi-preview{overflow:hidden;border-radius:22px;margin:15px 0;box-shadow:0 10px 25px #47314d18}.bi-card{position:relative;min-height:260px;padding:22px;text-align:center;overflow:hidden}.bi-card .bi-avatar{width:100px;height:100px;object-fit:cover;border-radius:50%;border:4px solid #fff;margin:0 auto 10px;display:block}.bi-card .bi-avatar-empty{width:100px;height:100px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;font-size:2.5rem;background:#ffffffa8;border:4px solid #fff}.bi-card h3{font:800 1.5rem Nunito,sans-serif;margin:6px 0}.bi-card .bi-char{font:800 1.1rem Nunito,sans-serif;margin:8px 0}.bi-card .bi-work{font-size:.85rem;opacity:.8}.bi-card .bi-traits{font-size:.82rem;font-weight:900;letter-spacing:.03em;margin:12px 0}.bi-card blockquote{margin:14px 0 0;font-style:italic}.bi-card .bi-brand{position:absolute;bottom:9px;left:0;right:0;font-size:.68rem;letter-spacing:.13em;font-weight:900;opacity:.65}.bi-card.manuscrito{background:radial-gradient(circle at top left,#f5dfe7,transparent 42%),#fff6e9;color:#62475a;border:8px double #d9b9c9}.bi-card.dossie{background:radial-gradient(circle at 80% 10%,#755c91,transparent 35%),linear-gradient(145deg,#251d39,#49355f);color:#fff4e8;border:7px solid #b89acb}.bi-card.reino{background:radial-gradient(circle,#fff4cf,#f2dfb2 65%,#e8c98d);color:#62452e;border:8px ridge #c69c52}.bi-card.constelacao{background:radial-gradient(circle at 15% 20%,#8e78b9,transparent 24%),radial-gradient(circle at 80% 75%,#6c83aa,transparent 28%),#202440;color:#f7efff;border:7px solid #8e83bc}.bi-error{padding:14px;background:#fff0ed;border:1px solid #e9c3bb;border-radius:14px;color:#874b49}.bi-gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.bi-gallery .bi-preview{margin:0}.bi-gallery .bi-card{min-height:230px;padding:14px}.bi-gallery .bi-avatar,.bi-gallery .bi-avatar-empty{width:72px;height:72px}.bi-field{display:block;margin:12px 0;font-weight:900;color:#6a536f}.bi-field input,.bi-field textarea{display:block;width:100%;margin-top:5px}.bi-public{display:flex;align-items:center;gap:9px;font-weight:800}.bi-public input{width:auto;margin:0}@media(max-width:560px){.bi-models,.bi-gallery{grid-template-columns:1fr}.bi-panel{padding:16px}.bi-card{min-height:245px}}';
    document.head.appendChild(s);
  }
  function cardHtml(row, small){
    const cls=esc(row.template||'manuscrito'), p=perfis[row.personalidade_slug]||{simbolo:'✨',nome:row.personalidade||'Personalidade literária',tracos:'',frase:row.frase||''};
    const avatar=row.imagem?'<img class="bi-avatar" src="'+esc(row.imagem)+'" alt="Personagem escolhido">':'<div class="bi-avatar-empty">'+p.simbolo+'</div>';
    return '<div class="bi-preview"><article class="bi-card '+cls+'">'+avatar+'<div class="bi-work">'+esc(row.obra||'Universo literário')+'</div><h3>'+esc(p.nome||row.personalidade)+'</h3><div class="bi-char">'+esc(row.personagem)+'</div><div class="bi-traits">'+esc(p.tracos||'Identidade literária')+'</div><blockquote>“'+esc(row.frase||p.frase||'Minha história ainda está sendo escrita.')+'”</blockquote><div class="bi-brand">PÁGINAS &amp; ENCANTOS · BAILE DAS IDENTIDADES</div></article></div>';
  }
  async function abrir(database, perfil, app){
    db=database;user=perfil;host=app;css();host.innerHTML='<div class="bi-wrap"><section class="bi-hero"><div class="bi-kicker">UMA EXPERIÊNCIA DO PÁGINAS &amp; ENCANTOS</div><h1>🎭 Baile das Identidades</h1><p>Descubra sua personalidade literária, escolha um personagem e crie um cartão que tenha a sua cara.</p></section><p style="text-align:center;padding:25px">Preparando o salão… ✨</p></div>';
    try{
      const r=await db.from('identidades_literarias').select('*').eq('usuario',user.id).maybeSingle();
      if(r.error)throw r.error;atual=r.data||null;
      await telaInicial();
    }catch(e){host.querySelector('.bi-wrap').insertAdjacentHTML('beforeend','<div class="bi-error">Não foi possível carregar o Baile das Identidades: '+esc(e.message||'erro inesperado')+'.</div>')}
  }
  async function salvarCartao(row){
    const btn=host.querySelector('#bi-download');if(btn){btn.disabled=true;btn.textContent='Preparando imagem…';}
    try{
      const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d');
      const themes={manuscrito:['#fff6e9','#f5dfe7','#62475a','#d9b9c9'],dossie:['#251d39','#755c91','#fff4e8','#b89acb'],reino:['#f2dfb2','#fff4cf','#62452e','#c69c52'],constelacao:['#202440','#8e78b9','#f7efff','#8e83bc']};
      const t=themes[row.template]||themes.manuscrito,g=ctx.createLinearGradient(0,0,1080,1350);g.addColorStop(0,t[0]);g.addColorStop(1,t[1]);ctx.fillStyle=g;ctx.fillRect(0,0,1080,1350);ctx.strokeStyle=t[3];ctx.lineWidth=18;ctx.strokeRect(28,28,1024,1294);ctx.strokeRect(48,48,984,1254);ctx.textAlign='center';ctx.fillStyle=t[2];
      ctx.font='bold 27px Arial';ctx.fillText('PÁGINAS & ENCANTOS',540,125);ctx.font='22px Arial';ctx.fillText('BAILE DAS IDENTIDADES',540,165);
      if(row.imagem){try{const im=new Image();im.crossOrigin='anonymous';im.src=row.imagem;await new Promise((ok,no)=>{im.onload=ok;im.onerror=no});ctx.save();ctx.beginPath();ctx.arc(540,390,165,0,Math.PI*2);ctx.clip();ctx.drawImage(im,375,225,330,330);ctx.restore();ctx.strokeStyle=t[3];ctx.lineWidth=12;ctx.beginPath();ctx.arc(540,390,170,0,Math.PI*2);ctx.stroke()}catch(e){ctx.font='120px Arial';ctx.fillText('✨',540,430)}}else{ctx.font='120px Arial';ctx.fillText((perfis[row.personalidade_slug]||{}).simbolo||'✨',540,430)}
      const wrapText=(value,y,max,line,font)=>{ctx.font=font;let s='',yy=y;for(const w of String(value||'').split(/\\s+/)){const test=s?s+' '+w:w;if(ctx.measureText(test).width>max&&s){ctx.fillText(s,540,yy);s=w;yy+=line}else s=test}if(s)ctx.fillText(s,540,yy);return yy};
      let y=625;y=wrapText(row.obra,y,850,45,'30px Arial')+72;y=wrapText((perfis[row.personalidade_slug]||{}).nome||row.personalidade,y,900,64,'bold 52px Arial')+75;y=wrapText(row.personagem,y,900,58,'bold 43px Arial')+58;y=wrapText((perfis[row.personalidade_slug]||{}).tracos||'Identidade literária',y,900,42,'bold 27px Arial')+75;wrapText('“'+(row.frase||'Minha história ainda está sendo escrita.')+'”',y,820,48,'italic 32px Georgia');
      ctx.font='bold 22px Arial';ctx.fillText('MINHA HISTÓRIA, MEU UNIVERSO.',540,1250);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Não foi possível gerar a imagem.');const file=new File([blob],'minha-identidade-literaria.png',{type:'image/png'});
      let compartilhado=false;
      if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
        try{await navigator.share({files:[file],title:'Minha identidade literária',text:'Meu cartão do Baile das Identidades — Páginas & Encantos'});compartilhado=true}
        catch(shareError){if(shareError.name==='AbortError')return;console.warn('Compartilhamento nativo indisponível:',shareError)}
      }
      if(!compartilhado){
        const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='minha-identidade-literaria.png';a.style.display='none';document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
        alert('Sua imagem foi preparada! Se o download não começar automaticamente, abra a imagem e use a opção Salvar imagem do navegador para guardá-la na galeria ou em Fotos.');
      }
    }catch(e){if(e.name!=='AbortError'){console.error(e);alert('Não foi possível preparar a imagem. Tente novamente.')}}finally{if(btn){btn.disabled=false;btn.textContent='Salvar imagem 📸'}}
  }
  async function telaInicial(){
    const wrap=host.querySelector('.bi-wrap');
    if(!wrap)throw new Error('A área do Baile não foi encontrada.');
    let html='';
    if(atual){
      html+='<section class="bi-panel"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2 style="margin:0">Sua identidade está pronta! ✨</h2><p class="bi-muted">Você pode atualizar seu personagem ou trocar o modelo quando quiser.</p></div><span>'+ (atual.publico?'🌟 Visível no mural':'🔒 Privada') +'</span></div>'+cardHtml(atual)+'<div class="bi-actions"><button type="button" id="bi-download">Salvar imagem 📸</button></div><p class="bi-muted">Salve o cartão no celular e compartilhe no Instagram ou nos Stories.</p><div class="bi-actions"><button type="button" id="bi-edit" class="l">Editar identidade</button><button type="button" id="bi-retake">Refazer teste</button></div></section>';
    }else{
      html+='<section class="bi-panel" style="text-align:center"><div style="font-size:3rem">🪞✨</div><h2>Seu lugar no baile está esperando</h2><p>Responda a um pequeno teste divertido. No final, você descobrirá uma personalidade literária e poderá criar sua identidade com qualquer personagem que escolher.</p><button type="button" id="bi-start">Descobrir minha personalidade</button></section>';
    }
    html+='<section class="bi-panel"><h2>🌟 Identidades do clube</h2><p class="bi-muted">Conheça os cartões que os integrantes decidiram compartilhar.</p><div id="bi-gallery" class="bi-gallery"><p class="bi-muted">Carregando o mural…</p></div></section>';
    wrap.innerHTML=html;
    wrap.onclick=(event)=>{
      const button=event.target.closest('button');
      if(!button||!wrap.contains(button))return;
      if(button.id==='bi-start'){respostas=[];etapa=0;renderPergunta();return}
      if(button.id==='bi-download'&&atual){salvarCartao(atual);return}
      if(button.id==='bi-edit'&&atual){personalidade=perfis[atual.personalidade_slug]||null;respostas=Array.isArray(atual.respostas)?atual.respostas:[];abrirIdentidade();return}
      if(button.id==='bi-retake'&&atual){respostas=[];etapa=0;personalidade=null;renderPergunta();return}
    };
    await carregarGaleria();
  }
  function renderPergunta(){
    const wrap=host.querySelector('.bi-wrap');
    const q=perguntas[etapa], selected=respostas[etapa]?.choice;
    wrap.innerHTML='<section class="bi-hero"><div class="bi-kicker">BAILE DAS IDENTIDADES</div><h1>Descubra seu perfil literário</h1><p>Não existem respostas certas. Escolha o que combina mais com você.</p></section><section class="bi-panel"><div style="display:flex;justify-content:space-between;gap:8px"><b>Etapa '+(etapa+1)+' de '+perguntas.length+'</b><span class="bi-muted">'+Math.round((etapa/perguntas.length)*100)+'% concluído</span></div><div class="bi-progress"><span style="width:'+((etapa+1)/perguntas.length*100)+'%"></span></div><h2 style="font-size:1.2rem">'+esc(q.p)+'</h2><div>'+q.o.map((o,i)=>'<button type="button" class="bi-choice '+(selected===i?'selected':'')+'" data-bi-choice="'+i+'">'+esc(o[0])+'</button>').join('')+'</div><div class="bi-actions"><button type="button" class="l" id="bi-back" '+(etapa===0?'disabled':'')+'>Voltar</button><button type="button" id="bi-next" '+(selected==null?'disabled':'')+'>'+(etapa===perguntas.length-1?'Ver minha personalidade ✨':'Próxima pergunta')+'</button></div></section>';
    wrap.querySelectorAll('[data-bi-choice]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.biChoice);respostas[etapa]={choice:i,type:q.o[i][1]};renderPergunta()});
    wrap.querySelector('#bi-back').onclick=()=>{if(etapa>0){etapa--;renderPergunta()}};
    wrap.querySelector('#bi-next').onclick=()=>{if(respostas[etapa]==null)return;if(etapa<perguntas.length-1){etapa++;renderPergunta()}else{calcularPersonalidade();renderResultado()}};
  }
  function calcularPersonalidade(){
    const score={};Object.keys(perfis).forEach(k=>score[k]=0);respostas.forEach(a=>{if(a&&score[a.type]!=null)score[a.type]++});
    const max=Math.max(...Object.values(score));const empatados=Object.keys(score).filter(k=>score[k]===max);
    const ultima=[...respostas].reverse().find(a=>empatados.includes(a.type));
    personalidade=perfis[ultima?ultima.type:empatados[0]];
  }
  function renderResultado(){
    const wrap=host.querySelector('.bi-wrap');
    wrap.innerHTML='<section class="bi-hero"><div class="bi-kicker">SEU RESULTADO FOI REVELADO</div><h1>'+esc(personalidade.simbolo)+' '+esc(personalidade.nome)+'</h1><p>Uma combinação das escolhas que você fez ao longo do caminho.</p></section><section class="bi-panel"><h2>Essa é sua personalidade literária</h2><p>'+esc(personalidade.descricao)+'</p><p><b>Seus traços:</b> '+esc(personalidade.tracos)+'</p><blockquote>“'+esc(personalidade.frase)+'”</blockquote><div class="bi-actions"><button type="button" class="l" id="bi-again">Refazer respostas</button><button type="button" id="bi-continue">Criar minha identidade ✨</button></div></section>';
    wrap.querySelector('#bi-again').onclick=()=>{respostas=[];etapa=0;renderPergunta()};
    wrap.querySelector('#bi-continue').onclick=()=>abrirIdentidade();
  }
  function abrirIdentidade(){
    const wrap=host.querySelector('.bi-wrap');
    if(!personalidade)calcularPersonalidade();
    modelo=atual?.template||'manuscrito';imagemAtual=atual?.imagem||null;
    wrap.innerHTML='<section class="bi-hero"><div class="bi-kicker">A SEGUNDA PARTE DA EXPERIÊNCIA</div><h1>Monte sua identidade</h1><p>Escolha qualquer personagem literário e o modelo de cartão que mais combina com seu universo.</p></section><section class="bi-panel"><h2>1. Seu personagem</h2><label class="bi-field">Nome do personagem<input id="bi-character" maxlength="100" required placeholder="Ex.: Feyre, Hermione, Rhysand..." value="'+esc(atual?.personagem||'')+'"></label><label class="bi-field">Livro ou série<input id="bi-work" maxlength="140" required placeholder="De qual história ele faz parte?" value="'+esc(atual?.obra||'')+'"></label><label class="bi-field">Imagem do personagem (opcional)<input id="bi-image" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="bi-muted">Você pode enviar uma imagem salva no celular. Use apenas imagens que tenha direito de compartilhar.</p><div id="bi-image-preview">'+(imagemAtual?'<img src="'+esc(imagemAtual)+'" alt="Prévia do personagem" style="width:100px;height:100px;object-fit:cover;border-radius:18px">':'')+'</div></section><section class="bi-panel"><h2>2. Escolha seu modelo</h2><div class="bi-models">'+modelos.map(m=>'<button type="button" class="bi-model '+(modelo===m.id?'selected':'')+'" data-bi-model="'+m.id+'"><span style="font-size:1.7rem">'+m.ico+'</span><strong>'+m.nome+'</strong><small>'+m.sub+'</small></button>').join('')+'</div><div id="bi-template-preview" class="bi-preview">'+previewModelo()+'</div></section><section class="bi-panel"><h2>3. Seu toque pessoal</h2><label class="bi-field">Uma frase sua ou do personagem<input id="bi-phrase" maxlength="180" placeholder="Uma frase que represente sua identidade" value="'+esc(atual?.frase||personalidade.frase)+'"></label><label class="bi-public"><input id="bi-public" type="checkbox" '+(atual?.publico!==false?'checked':'')+'> Quero mostrar minha identidade no mural do clube</label><div class="bi-actions"><button type="button" class="l" id="bi-cancel">Voltar</button><button type="button" id="bi-save">Salvar minha identidade 💜</button></div><p class="bi-muted" id="bi-status" aria-live="polite"></p></section>';
    const atualizarPrevia=()=>{const area=wrap.querySelector('#bi-template-preview');if(area)area.innerHTML=previewModelo()};
    ['bi-character','bi-work','bi-phrase'].forEach(id=>wrap.querySelector('#'+id).addEventListener('input',atualizarPrevia));
    wrap.querySelectorAll('[data-bi-model]').forEach(b=>b.onclick=()=>{modelo=b.dataset.biModel;wrap.querySelectorAll('[data-bi-model]').forEach(x=>x.classList.toggle('selected',x===b));atualizarPrevia()});
    wrap.querySelector('#bi-image').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024){alert('A imagem precisa ter até 5 MB.');e.target.value='';return}const url=URL.createObjectURL(f);imagemAtual=url;wrap.querySelector('#bi-image-preview').innerHTML='<img src="'+url+'" alt="Prévia do personagem" style="width:100px;height:100px;object-fit:cover;border-radius:18px">';atualizarPrevia()};
    wrap.querySelector('#bi-cancel').onclick=()=>telaInicial();
    wrap.querySelector('#bi-save').onclick=salvarIdentidade;
  }
  function previewModelo(){
    const p=personalidade||perfis.guardia, row={template:modelo,personagem:host.querySelector('#bi-character')?.value||'Seu personagem',obra:host.querySelector('#bi-work')?.value||'Seu universo literário',personalidade:p.nome,personalidade_slug:p.slug,frase:host.querySelector('#bi-phrase')?.value||p.frase,imagem:imagemAtual};
    return cardHtml(row,false);
  }
  async function salvarIdentidade(){
    const nome=host.querySelector('#bi-character').value.trim(), obra=host.querySelector('#bi-work').value.trim(), status=host.querySelector('#bi-status'), button=host.querySelector('#bi-save');
    if(!nome||!obra){status.textContent='Preencha o personagem e o livro ou série.';return}
    button.disabled=true;status.textContent='Salvando sua identidade…';
    try{
      const file=host.querySelector('#bi-image').files[0];
      if(file){
        const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
        const path=user.id+'/baile-'+Date.now()+'.'+ext;
        const up=await db.storage.from('fotos').upload(path,file,{contentType:file.type||'image/jpeg',upsert:false});
        if(up.error)throw up.error;
        imagemAtual=db.storage.from('fotos').getPublicUrl(path).data.publicUrl;
      }
      const data={usuario:user.id,personagem:nome,obra:obra,personalidade:personalidade.nome,personalidade_slug:personalidade.slug,descricao:personalidade.descricao,frase:host.querySelector('#bi-phrase').value.trim()||personalidade.frase,template:modelo,imagem:imagemAtual,respostas:respostas,publico:host.querySelector('#bi-public').checked,atualizado:new Date().toISOString()};
      const r=await db.from('identidades_literarias').upsert(data,{onConflict:'usuario'}).select('*').single();
      if(r.error)throw r.error;
      atual=r.data;await telaInicial();
    }catch(e){console.error('Baile das Identidades:',e);status.textContent='Não foi possível salvar: '+(e.message||'tente novamente.')}
    finally{button.disabled=false}
  }
  async function carregarGaleria(){
    const area=host.querySelector('#bi-gallery');if(!area)return;
    try{
      const r=await db.from('identidades_literarias').select('*').eq('publico',true).order('atualizado',{ascending:false}).limit(40);
      if(r.error)throw r.error;
      if(!r.data.length){area.innerHTML='<p class="bi-muted">O mural ainda está vazio. Sua identidade pode ser a primeira! ✨</p>';return}
      const ids=r.data.map(x=>x.usuario);
      const p=await db.from('perfis').select('id,nome,usuario').in('id',ids);
      if(p.error)throw p.error;
      const map={};(p.data||[]).forEach(x=>map[x.id]=x);
      area.innerHTML=r.data.map(row=>'<div><p style="margin:0 0 5px;font-weight:900;color:#725c78">'+esc(map[row.usuario]?.nome||'Leitor(a)')+'</p>'+cardHtml(row,true)+'</div>').join('');
    }catch(e){area.innerHTML='<p class="bi-muted">Não foi possível carregar o mural neste momento.</p>';console.error(e)}
  }
  window.BaileIdentidades={abrir:abrir};
})();