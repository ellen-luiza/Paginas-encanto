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
  const bancoPerguntas = [
    {p:'Você encontra um livro que não aparece em nenhum catálogo. Ao abrir, as páginas começam a escrever sozinhas. O que faz?',o:[['Leio com cuidado e tento descobrir quem está escrevendo.','estrategista'],['Respondo ao livro, mesmo sem saber o que acontecerá.','indomavel'],['Procuro saber se alguém precisa de ajuda por trás daquelas palavras.','coracao'],['Guardo o livro e chamo alguém em quem confio.','guardia'],['Sigo as palavras para descobrir aonde elas me levam.','exploradora'],['Imagino que cada página esteja criando um mundo novo.','sonhadora']]},
    {p:'Um portal se abre para um universo que parece conhecer seus maiores sonhos. Qual seria sua primeira escolha?',o:[['Procurar pistas sobre as regras daquele lugar.','estrategista'],['Atravessar antes que o portal desapareça.','exploradora'],['Descobrir se posso levar alguém querido comigo.','coracao'],['Investigar se o lugar é seguro para todos.','guardia'],['Mudar o destino que tentaram escrever para mim.','indomavel'],['Explorar cada detalhe e deixar a imaginação guiar.','sonhadora']]},
    {p:'Uma personagem confia a você um segredo capaz de mudar o reino. Como lida com isso?',o:[['Protejo o segredo e a pessoa que confiou em mim.','guardia'],['Analiso as consequências antes de agir.','estrategista'],['Procuro uma saída que não machuque os inocentes.','coracao'],['Não aceito que o segredo decida meu destino.','indomavel'],['Investigo a origem para entender toda a história.','exploradora'],['Transformo a descoberta em uma nova possibilidade.','sonhadora']]},
    {p:'No baile, alguém deixa cair uma carta sem assinatura. O que mais desperta sua curiosidade?',o:[['A caligrafia e os detalhes que podem revelar o autor.','estrategista'],['A história que aquela carta talvez esconda.','sonhadora'],['Se a pessoa que perdeu a carta está bem.','coracao'],['O selo de um reino distante que nunca visitei.','exploradora'],['O motivo de alguém precisar esconder aquelas palavras.','indomavel'],['Como manter a carta segura até encontrar seu dono.','guardia']]},
    {p:'Você pode escolher um artefato mágico para levar em uma jornada. Qual combina com você?',o:[['Um escudo que protege quem caminha ao meu lado.','guardia'],['Uma bússola que aponta para aquilo que ainda não sei.','exploradora'],['Uma chave capaz de revelar passagens secretas.','estrategista'],['Uma pena que transforma ideias em realidade.','sonhadora'],['Uma chama que nunca se apaga, mesmo diante do medo.','indomavel'],['Um relicário que guarda lembranças importantes.','coracao']]},
    {p:'Seu grupo descobre que o vilão da história também tem uma versão dos acontecimentos. O que você faz?',o:[['Quero ouvir tudo antes de formar meu julgamento.','coracao'],['Procuro contradições e fatos escondidos.','estrategista'],['Não deixo que a explicação apague os danos causados.','indomavel'],['Penso primeiro em proteger quem pode ser afetado.','guardia'],['Investigo como essa versão muda o mapa da história.','exploradora'],['Tento entender como duas histórias tão diferentes nasceram.','sonhadora']]},
    {p:'Uma biblioteca encantada oferece uma única resposta sobre seu futuro. Qual pergunta faria?',o:[['Quem estará comigo quando tudo mudar?','coracao'],['Que segredo ainda não consegui perceber?','estrategista'],['Qual mundo ainda vou descobrir?','exploradora'],['O que preciso proteger acima de tudo?','guardia'],['Que escolha me permitirá ser livre?','indomavel'],['Que história ainda posso criar?','sonhadora']]},
    {p:'Você chega a uma cidade onde todos seguem uma regra que parece injusta. Sua reação?',o:[['Questiono a regra e procuro mudá-la.','indomavel'],['Descubro quem criou a regra e por quê.','estrategista'],['Procuro quem está sofrendo com ela e ofereço apoio.','coracao'],['Organizo uma forma segura de proteger os moradores.','guardia'],['Conheço a cidade e busco aliados inesperados.','exploradora'],['Imagino uma solução que ninguém tentou.','sonhadora']]},
    {p:'Qual seria o cenário perfeito para uma cena importante da sua própria história?',o:[['Um castelo antigo cheio de passagens escondidas.','estrategista'],['Uma floresta que muda de lugar durante a noite.','exploradora'],['Um jardim secreto onde o tempo parece parar.','sonhadora'],['Uma fortaleza onde ninguém é deixado para trás.','guardia'],['Uma estrada aberta rumo a um destino desconhecido.','indomavel'],['Uma casa acolhedora iluminada por velas.','coracao']]},
    {p:'Uma profecia diz que alguém do grupo terá de fazer um grande sacrifício. Como você reage?',o:[['Questiono a profecia: nenhum destino é incontestável.','indomavel'],['Procuro uma interpretação que ninguém percebeu.','estrategista'],['Não aceito que alguém enfrente isso sozinho.','coracao'],['Faço o possível para manter todos protegidos.','guardia'],['Busco respostas em lugares que ninguém explorou.','exploradora'],['Imagino uma terceira possibilidade fora da profecia.','sonhadora']]},
    {p:'Você pode morar por um ano em um universo literário. O que escolheria levar?',o:[['Um caderno para registrar descobertas e pistas.','estrategista'],['Uma mala leve e coragem para explorar.','exploradora'],['Objetos que me lembrem das pessoas que amo.','coracao'],['Algo que ajude a proteger meus novos amigos.','guardia'],['A certeza de que ninguém vai escolher meu caminho por mim.','indomavel'],['Materiais para desenhar e inventar histórias.','sonhadora']]},
    {p:'Um personagem que você admira está prestes a desistir. O que diria a ele?',o:[['Você não precisa carregar tudo sem ajuda.','coracao'],['Ainda há detalhes que podem mudar essa situação.','estrategista'],['Sua história não termina porque alguém decidiu isso.','indomavel'],['Eu fico ao seu lado até atravessarmos isso.','guardia'],['Vamos procurar uma saída que ainda não conhecemos.','exploradora'],['Talvez exista um capítulo que ainda não conseguimos imaginar.','sonhadora']]},
    {p:'Uma porta só se abre quando você revela algo verdadeiro sobre si. O que escolheria mostrar?',o:[['Minha vontade de compreender o que está oculto.','estrategista'],['Minha coragem de recomeçar.','indomavel'],['Meu cuidado com quem faz parte da minha vida.','coracao'],['Minha lealdade às minhas promessas.','guardia'],['Minha curiosidade pelo desconhecido.','exploradora'],['Minha imaginação sem limites.','sonhadora']]},
    {p:'Você encontra um dragão ferido guardando uma ponte. Qual é sua atitude?',o:[['Tento entender o que aconteceu antes de me aproximar.','estrategista'],['Ofereço ajuda e tento acalmá-lo.','coracao'],['Procuro um caminho alternativo para não colocá-lo em risco.','guardia'],['Pergunto se ele quer me acompanhar na próxima aventura.','exploradora'],['Não deixo que o medo me impeça de tentar conversar.','indomavel'],['Imagino que ele tenha uma história extraordinária para contar.','sonhadora']]},
    {p:'Se sua identidade literária tivesse um lema, qual ideia estaria nele?',o:[['Enxergar além das aparências.','estrategista'],['Escolher meu próprio destino.','indomavel'],['Fazer do cuidado uma força.','coracao'],['Ser abrigo sem deixar de ser forte.','guardia'],['Nunca parar de descobrir.','exploradora'],['Criar beleza onde ninguém espera.','sonhadora']]},
    {p:'Uma sociedade secreta oferece uma missão que ninguém mais conhece. O que precisa saber antes de aceitar?',o:[['Quem será protegido e quais são os riscos.','guardia'],['Quais informações estão sendo omitidas.','estrategista'],['Se terei liberdade para decidir durante a missão.','indomavel'],['Que lugares e conhecimentos poderei descobrir.','exploradora'],['Se há alguém precisando de ajuda nessa história.','coracao'],['Que possibilidades inesperadas a missão pode abrir.','sonhadora']]},
    {p:'Você recebe uma página arrancada de um diário antigo. O que faz dela?',o:[['Investigo a data, a tinta e a letra.','estrategista'],['Procuro quem escreveu para devolver a lembrança.','coracao'],['Uso as pistas para encontrar o lugar descrito.','exploradora'],['Guardo a página até saber que estará segura.','guardia'],['Escrevo minha própria continuação.','sonhadora'],['Não aceito que uma página perdida determine o final.','indomavel']]},
    {p:'Durante uma batalha, seu maior talento seria...',o:[['Perceber o plano do outro lado antes de todos.','estrategista'],['Encontrar uma rota inesperada.','exploradora'],['Manter o grupo unido quando tudo parece desabar.','guardia'],['Lembrar a todos por quem vale a pena lutar.','coracao'],['Quebrar uma regra que impede a vitória.','indomavel'],['Criar uma solução que parecia impossível.','sonhadora']]},
    {p:'Um espelho mágico mostra várias versões suas em mundos diferentes. Qual delas você quer conhecer?',o:[['A que desvendou um mistério impossível.','estrategista'],['A que atravessou todos os mapas desconhecidos.','exploradora'],['A que construiu um lar para quem precisava.','coracao'],['A que protegeu seu reino sem perder a ternura.','guardia'],['A que mudou as próprias regras do destino.','indomavel'],['A que deu vida a mundos inteiros.','sonhadora']]},
    {p:'Qual seria seu papel numa equipe de personagens improváveis?',o:[['A pessoa que percebe o detalhe que faltava.','estrategista'],['A que encontra a passagem para o próximo lugar.','exploradora'],['A que mantém todos conectados.','coracao'],['A que garante que ninguém fique para trás.','guardia'],['A que desafia o plano quando ele não faz sentido.','indomavel'],['A que inventa uma ideia completamente nova.','sonhadora']]},
    {p:'Você descobre que pode apagar uma única lembrança dolorosa de um personagem. O que considera?',o:[['Se essa lembrança contém uma pista importante.','estrategista'],['Se apagar isso devolverá a ele a liberdade.','indomavel'],['Se ele quer mesmo deixar de carregar essa dor.','coracao'],['Se posso ajudá-lo a atravessar a lembrança sem apagá-la.','guardia'],['O que essa escolha pode mudar no futuro dele.','exploradora'],['Se é possível transformar a lembrança em algo diferente.','sonhadora']]},
    {p:'Uma estrela cai no jardim do clube e deixa uma mensagem: “escolha seu dom”. Qual você escolhe?',o:[['Ler intenções escondidas nas entrelinhas.','estrategista'],['Abrir caminhos entre mundos.','exploradora'],['Curar a solidão de quem encontro.','coracao'],['Criar barreiras para proteger quem amo.','guardia'],['Romper encantamentos que limitam escolhas.','indomavel'],['Dar forma às coisas que imagino.','sonhadora']]},
    {p:'No último capítulo, você gostaria que sua personagem fosse lembrada por...',o:[['Ter descoberto a verdade que mudou tudo.','estrategista'],['Ter ido além de todos os limites conhecidos.','exploradora'],['Ter feito as pessoas se sentirem acolhidas.','coracao'],['Ter permanecido ao lado de quem precisava.','guardia'],['Ter escolhido a própria liberdade.','indomavel'],['Ter criado um mundo onde antes não havia nada.','sonhadora']]},
    {p:'Se pudesse deixar uma mensagem escondida para quem encontrar sua identidade, qual seria?',o:[['Observe melhor: as respostas estão nos detalhes.','estrategista'],['O mundo é maior do que o mapa mostra.','exploradora'],['Gentileza também muda destinos.','coracao'],['Lealdade é uma forma de coragem.','guardia'],['Não permita que escrevam seu destino por você.','indomavel'],['Nunca deixe de imaginar outras possibilidades.','sonhadora']]}
  ];
  let perguntasAtuais = [];
  const modelos = [
    {id:'manuscrito',nome:'Manuscrito Encantado',sub:'Papel, flores e detalhes delicados',ico:'🌷'},
    {id:'dossie',nome:'Dossiê de Personagem',sub:'Misterioso, elegante e noturno',ico:'🗝️'},
    {id:'reino',nome:'Retrato do Reino',sub:'Moldura nobre e dourada',ico:'👑'},
    {id:'constelacao',nome:'Constelação Literária',sub:'Céu estrelado e brilho mágico',ico:'🌙'}
  ];
  let db, user, host, atual=null, respostas=[], etapa=0, personalidade=null, modelo='manuscrito', imagemAtual=null, registro={};
  function css(){
    if(document.getElementById('baile-identidades-css'))return;
    const s=document.createElement('style');s.id='baile-identidades-css';
    s.textContent='.bi-wrap{max-width:850px;margin:0 auto;color:#594568}.bi-hero{padding:24px 20px;text-align:center;border-radius:28px;background:linear-gradient(135deg,#eee5fb,#fff0e7 60%,#fff5d8);border:1px solid #e2d4ed}.bi-hero .bi-kicker{font-size:.72rem;letter-spacing:.16em;font-weight:900;color:#9676a5}.bi-hero h1{font:800 clamp(1.7rem,5vw,2.4rem) Nunito,sans-serif;margin:10px 0;color:#5b426d}.bi-hero p{margin:0 auto;max-width:620px;color:#806e83}.bi-panel{margin:18px 0;padding:20px;background:#fffdf9;border:1px solid #e8d9c7;border-radius:22px;box-shadow:0 5px 0 #eee4d8}.bi-progress{height:8px;background:#eee5f3;border-radius:99px;overflow:hidden;margin:12px 0 18px}.bi-progress span{display:block;height:100%;background:linear-gradient(90deg,#b99bd8,#e8b8c9);border-radius:99px;transition:width .2s}.bi-choice{display:block;width:100%;margin:9px 0;padding:14px 15px;text-align:left;background:#fff;border:1px solid #e4d8eb;border-radius:16px;color:#5b4966;font-weight:800}.bi-choice.selected{background:#eee5fa;border-color:#a88bc5;box-shadow:inset 0 0 0 1px #a88bc5}.bi-actions{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-top:18px}.bi-actions button{flex:1;min-width:130px}.bi-muted{color:#8d7c8c;font-size:.9rem}.bi-models{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.bi-model{padding:12px;border:2px solid #e6ddec;border-radius:18px;background:#fff;text-align:left;color:#5d4a68}.bi-model.selected{border-color:#9a78b7;background:#f5effb;box-shadow:0 0 0 2px #e5d9f1}.bi-model strong{display:block;margin:5px 0}.bi-model small{color:#8b7b8d}.bi-preview{overflow:hidden;border-radius:22px;margin:15px 0;box-shadow:0 10px 25px #47314d18}.bi-card{position:relative;min-height:260px;padding:22px;text-align:center;overflow:hidden}.bi-card .bi-avatar-frame{width:100px;height:100px;border-radius:50%;border:4px solid #fff;margin:0 auto 10px;overflow:hidden;display:block;background:#fff}.bi-card .bi-avatar{width:100%;height:100%;object-fit:cover;display:block;transform-origin:center}.bi-card .bi-avatar-empty{width:100px;height:100px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;font-size:2.5rem;background:#ffffffa8;border:4px solid #fff}.bi-card h3{font:800 1.5rem Nunito,sans-serif;margin:6px 0}.bi-card .bi-char{font:800 1.1rem Nunito,sans-serif;margin:8px 0}.bi-card .bi-work{font-size:.85rem;opacity:.8}.bi-card .bi-traits{font-size:.82rem;font-weight:900;letter-spacing:.03em;margin:12px 0}.bi-card blockquote{margin:14px 0 0;font-style:italic}.bi-card .bi-brand{position:absolute;bottom:9px;left:0;right:0;font-size:.68rem;letter-spacing:.13em;font-weight:900;opacity:.65}.bi-card.manuscrito{background:radial-gradient(circle at top left,#f5dfe7,transparent 42%),#fff6e9;color:#62475a;border:8px double #d9b9c9}.bi-card.dossie{background:radial-gradient(circle at 80% 10%,#755c91,transparent 35%),linear-gradient(145deg,#251d39,#49355f);color:#fff4e8;border:7px solid #b89acb}.bi-card.reino{background:radial-gradient(circle,#fff4cf,#f2dfb2 65%,#e8c98d);color:#62452e;border:8px ridge #c69c52}.bi-card.constelacao{background:radial-gradient(circle at 15% 20%,#8e78b9,transparent 24%),radial-gradient(circle at 80% 75%,#6c83aa,transparent 28%),#202440;color:#f7efff;border:7px solid #8e83bc}.bi-error{padding:14px;background:#fff0ed;border:1px solid #e9c3bb;border-radius:14px;color:#874b49}.bi-gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.bi-gallery .bi-preview{margin:0}.bi-gallery .bi-card{min-height:230px;padding:14px}.bi-gallery .bi-avatar-frame,.bi-gallery .bi-avatar-empty{width:72px;height:72px}.bi-field{display:block;margin:12px 0;font-weight:900;color:#6a536f}.bi-field input,.bi-field textarea{display:block;width:100%;margin-top:5px}.bi-public{display:flex;align-items:center;gap:9px;font-weight:800}.bi-public input{width:auto;margin:0}@media(max-width:560px){.bi-models,.bi-gallery{grid-template-columns:1fr}.bi-panel{padding:16px}.bi-card{min-height:245px}}';
    document.head.appendChild(s);
  }
  function cardHtml(row, small){
    const cls=esc(row.template||'manuscrito'), p=perfis[row.personalidade_slug]||{simbolo:'✨',nome:row.personalidade||'Personalidade literária',tracos:'',frase:row.frase||''}, reg=row.registro||row.respostas?.registro||{};
    const fx=reg.fotoX??50,fy=reg.fotoY??50,fz=reg.fotoZoom??1;const avatar=row.imagem?'<div class="bi-avatar-frame"><img class="bi-avatar" src="'+esc(row.imagem)+'" alt="Personagem escolhido" style="object-position:'+fx+'% '+fy+'%;transform:scale('+fz+')"></div>':'<div class="bi-avatar-empty">'+p.simbolo+'</div>';
    return '<div class="bi-preview"><article class="bi-card '+cls+'"><div style="font-size:.65rem;letter-spacing:.2em;font-weight:900">REGISTRO DE IDENTIDADE LITERÁRIA</div><div style="font-size:.65rem;margin:5px 0 12px">P&amp;E · Nº '+esc(reg.numero||'PE-'+String(row.usuario||'000000').replace(/-/g,'').slice(-6).toUpperCase())+'</div>'+avatar+'<div class="bi-work">'+esc(row.obra||'Universo literário')+'</div><h3>'+esc(reg.nome||'Leitor(a)')+'</h3><div class="bi-char">'+esc(row.personagem)+'</div><div class="bi-traits">'+esc(p.nome||row.personalidade)+'</div><div style="font-size:.78rem;margin:8px 0">REINO: '+esc(reg.reino||'A definir')+' · LINHAGEM: '+esc(reg.linhagem||'Livre')+'</div><div style="font-size:.78rem;margin:8px 0">DOM: '+esc(reg.dom||'A descobrir')+'</div><div style="font-size:.8rem;line-height:1.4">'+esc(reg.descricao||row.descricao||p.descricao||'')+'</div><blockquote>“'+esc(row.frase||p.frase||'Minha história ainda está sendo escrita.')+'”</blockquote><div class="bi-brand">DOCUMENTO PESSOAL · PÁGINAS &amp; ENCANTOS</div></article></div>';
  }
  async function abrir(database, perfil, app){
    db=database;user=perfil;host=app;css();host.innerHTML='<div class="bi-wrap"><section class="bi-hero"><div class="bi-kicker">UMA EXPERIÊNCIA DO PÁGINAS &amp; ENCANTOS</div><h1>🎭 Baile das Identidades</h1><p>Responda a perguntas literárias diferentes a cada visita e receba seu Registro de Identidade Literária.</p></section><p style="text-align:center;padding:25px">Preparando o salão… ✨</p></div>';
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
      ctx.font='bold 27px Arial';ctx.fillText('PÁGINAS & ENCANTOS',540,125);ctx.font='22px Arial';ctx.fillText('REGISTRO DE IDENTIDADE LITERÁRIA',540,165);
      if(row.imagem){try{const im=new Image();im.crossOrigin='anonymous';im.src=row.imagem;await new Promise((ok,no)=>{im.onload=ok;im.onerror=no});ctx.save();ctx.beginPath();ctx.arc(540,390,165,0,Math.PI*2);ctx.clip();const z=Math.max(1,Math.min(2.5,Number((row.registro||row.respostas?.registro||{}).fotoZoom)||1)),side=Math.min(im.naturalWidth,im.naturalHeight)/z,cw=side,ch=side,sx=(im.naturalWidth-cw)*(Math.max(0,Math.min(100,Number((row.registro||row.respostas?.registro||{}).fotoX??50)))/100),sy=(im.naturalHeight-ch)*(Math.max(0,Math.min(100,Number((row.registro||row.respostas?.registro||{}).fotoY??50)))/100);ctx.drawImage(im,sx,sy,cw,ch,375,225,330,330);ctx.restore();ctx.strokeStyle=t[3];ctx.lineWidth=12;ctx.beginPath();ctx.arc(540,390,170,0,Math.PI*2);ctx.stroke()}catch(e){ctx.font='120px Arial';ctx.fillText('✨',540,430)}}else{ctx.font='120px Arial';ctx.fillText((perfis[row.personalidade_slug]||{}).simbolo||'✨',540,430)}
      const wrapText=(value,y,max,line,font)=>{ctx.font=font;let s='',yy=y;for(const w of String(value||'').split(/\\s+/)){const test=s?s+' '+w:w;if(ctx.measureText(test).width>max&&s){ctx.fillText(s,540,yy);s=w;yy+=line}else s=test}if(s)ctx.fillText(s,540,yy);return yy};
      let y=625;y=wrapText(row.obra,y,850,45,'30px Arial')+72;y=wrapText((perfis[row.personalidade_slug]||{}).nome||row.personalidade,y,900,64,'bold 52px Arial')+75;y=wrapText(row.personagem,y,900,58,'bold 43px Arial')+58;y=wrapText((perfis[row.personalidade_slug]||{}).tracos||'Identidade literária',y,900,42,'bold 27px Arial')+75;wrapText('“'+(row.frase||'Minha história ainda está sendo escrita.')+'”',y,820,48,'italic 32px Georgia');
      ctx.font='bold 22px Arial';ctx.fillText('DOCUMENTO PESSOAL · PÁGINAS & ENCANTOS',540,1250);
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
      html+='<section class="bi-panel"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2 style="margin:0">Sua identidade está pronta! ✨</h2><p class="bi-muted">Seu Registro de Identidade Literária pode ser editado quando quiser.</p></div><span>'+ (atual.publico?'🌟 Visível no mural':'🔒 Privada') +'</span></div>'+cardHtml(atual)+'<div class="bi-actions"><button type="button" id="bi-download">Salvar imagem 📸</button></div><p class="bi-muted">Salve o cartão no celular e compartilhe no Instagram ou nos Stories.</p><div class="bi-actions"><button type="button" id="bi-edit" class="l">Editar identidade</button><button type="button" id="bi-retake">Refazer teste</button></div><section class="bi-delete-panel" style="margin-top:18px;padding:16px;border:1px solid #e6bcbc;border-radius:16px;background:#fff7f7"><h3 style="margin:0 0 6px;color:#934b55;font-size:1rem">Gerenciar identidade</h3><p class="bi-muted" style="margin:0 0 12px">Se não quiser mais manter este registro, você pode excluí-lo permanentemente.</p><button type="button" id="bi-delete" style="display:block;width:100%;min-height:46px;padding:12px 16px;border:1px solid #b85c68;border-radius:12px;background:#fff;color:#963e4b;font-weight:900;cursor:pointer">🗑️ Excluir minha identidade</button></section></section>';
    }else{
      html+='<section class="bi-panel" style="text-align:center"><div style="font-size:3rem">🪞✨</div><h2>Seu lugar no baile está esperando</h2><p>Responda a um pequeno teste divertido. No final, você descobrirá uma personalidade literária e poderá criar sua identidade com qualquer personagem que escolher.</p><button type="button" id="bi-start">Descobrir minha personalidade</button></section>';
    }
    html+='<section class="bi-panel"><h2>🌟 Identidades do clube</h2><p class="bi-muted">Conheça os cartões que os integrantes decidiram compartilhar.</p><div id="bi-gallery" class="bi-gallery"><p class="bi-muted">Carregando o mural…</p></div></section>';
    wrap.innerHTML=html;
    wrap.onclick=(event)=>{
      const button=event.target.closest('button');
      if(!button||!wrap.contains(button))return;
      if(button.id==='bi-start'){iniciarQuiz();return}
      if(button.id==='bi-download'&&atual){salvarCartao(atual);return}
      if(button.id==='bi-edit'&&atual){personalidade=perfis[atual.personalidade_slug]||null;respostas=Array.isArray(atual.respostas)?atual.respostas:(atual.respostas?.quiz||[]);registro=atual.respostas?.registro||{};abrirIdentidade();return}
      if(button.id==='bi-retake'&&atual){iniciarQuiz();return}
    };
    const startButton=wrap.querySelector('#bi-start');
    if(startButton)startButton.addEventListener('click',()=>{
      try{iniciarQuiz()}catch(e){console.error('Baile — início do teste:',e);const area=host.querySelector('.bi-wrap');if(area)area.insertAdjacentHTML('beforeend','<div class="bi-error">Não foi possível iniciar o teste: '+esc(e.message||'erro inesperado')+'.</div>')}
    });
    const retakeButton=wrap.querySelector('#bi-retake');
    if(retakeButton)retakeButton.addEventListener('click',()=>{
      try{iniciarQuiz()}catch(e){console.error('Baile — refazer teste:',e);alert('Não foi possível iniciar o teste: '+(e.message||'tente novamente.'))}
    });
    const deleteButton=wrap.querySelector('#bi-delete');
    if(deleteButton)deleteButton.addEventListener('click',()=>excluirIdentidade(deleteButton));
    await carregarGaleria();
  }
  async function excluirIdentidade(button){
    if(!atual||!user?.id)return;
    const confirmado=window.confirm('Tem certeza de que deseja excluir sua identidade literária? Essa ação não poderá ser desfeita.');
    if(!confirmado)return;
    const imagem=atual.imagem;
    button.disabled=true;button.textContent='Excluindo…';
    try{
      const r=await db.from('identidades_literarias').delete().eq('usuario',user.id).select('usuario');
      if(r.error)throw r.error;
      if(!r.data||!r.data.length)throw new Error('A identidade não foi encontrada ou você não tem permissão para excluí-la.');
      atual=null;
      if(imagem){
        try{
          const url=new URL(imagem),marcador='/fotos/',pos=url.pathname.indexOf(marcador);
          if(pos>=0){
            const caminho=decodeURIComponent(url.pathname.slice(pos+marcador.length));
            if(caminho.startsWith(user.id+'/'))await db.storage.from('fotos').remove([caminho]);
          }
        }catch(storageError){console.warn('A identidade foi excluída, mas a imagem não pôde ser removida do armazenamento:',storageError)}
      }
      await telaInicial();
    }catch(e){
      console.error('Baile das Identidades — exclusão:',e);
      button.disabled=false;button.textContent='Excluir minha identidade';
      alert('Não foi possível excluir sua identidade: '+(e.message||'tente novamente.'));
    }
  }
  function iniciarQuiz(){
    respostas=[];etapa=0;personalidade=null;
    const pool=[...bancoPerguntas];
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    perguntasAtuais=pool.slice(0,8).map(q=>({...q,o:[...q.o].sort(()=>Math.random()-.5)}));
    renderPergunta();
  }
  function renderPergunta(){
    const wrap=host.querySelector('.bi-wrap');
    const q=perguntasAtuais[etapa], selected=respostas[etapa]?.choice;
    wrap.innerHTML='<section class="bi-hero"><div class="bi-kicker">BAILE DAS IDENTIDADES</div><h1>Descubra seu perfil literário</h1><p>Não existem respostas certas. Escolha o que combina mais com você.</p></section><section class="bi-panel"><div style="display:flex;justify-content:space-between;gap:8px"><b>Etapa '+(etapa+1)+' de '+perguntasAtuais.length+'</b><span class="bi-muted">'+Math.round((etapa/perguntasAtuais.length)*100)+'% concluído</span></div><div class="bi-progress"><span style="width:'+((etapa+1)/perguntasAtuais.length*100)+'%"></span></div><h2 style="font-size:1.2rem">'+esc(q.p)+'</h2><div>'+q.o.map((o,i)=>'<button type="button" class="bi-choice '+(selected===i?'selected':'')+'" data-bi-choice="'+i+'">'+esc(o[0])+'</button>').join('')+'</div><div class="bi-actions"><button type="button" class="l" id="bi-back" '+(etapa===0?'disabled':'')+'>Voltar</button><button type="button" id="bi-next" '+(selected==null?'disabled':'')+'>'+(etapa===perguntasAtuais.length-1?'Ver minha personalidade ✨':'Próxima pergunta')+'</button></div></section>';
    wrap.querySelectorAll('[data-bi-choice]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.biChoice);respostas[etapa]={choice:i,type:q.o[i][1]};renderPergunta()});
    wrap.querySelector('#bi-back').onclick=()=>{if(etapa>0){etapa--;renderPergunta()}};
    wrap.querySelector('#bi-next').onclick=()=>{if(respostas[etapa]==null)return;if(etapa<perguntasAtuais.length-1){etapa++;renderPergunta()}else{calcularPersonalidade();renderResultado()}};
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
    wrap.querySelector('#bi-again').onclick=()=>{iniciarQuiz()};
    wrap.querySelector('#bi-continue').onclick=()=>abrirIdentidade();
  }
  function abrirIdentidade(){
    const wrap=host.querySelector('.bi-wrap');
    if(!personalidade)calcularPersonalidade();
    modelo=atual?.template||'manuscrito';imagemAtual=atual?.imagem||null;registro=atual?.respostas?.registro||registro||{};
    wrap.innerHTML='<section class="bi-hero"><div class="bi-kicker">A SEGUNDA PARTE DA EXPERIÊNCIA</div><h1>Monte sua identidade</h1><p>Escolha qualquer personagem literário e o modelo de cartão que mais combina com seu universo.</p></section><section class="bi-panel"><h2>1. Dados do seu registro</h2><label class="bi-field">Nome que aparecerá na identidade<input id="bi-name" maxlength="80" placeholder="Seu nome literário" value="'+esc(registro.nome||user.nome||'')+'"></label><label class="bi-field">Reino ou universo de origem<input id="bi-realm" maxlength="80" placeholder="Ex.: Terras de Prythian" value="'+esc(registro.reino||'')+'"></label><label class="bi-field">Linhagem / espécie literária<input id="bi-lineage" maxlength="80" placeholder="Ex.: Feérica, humana, bruxa, viajante..." value="'+esc(registro.linhagem||'')+'"></label><label class="bi-field">Dom ou habilidade especial<input id="bi-power" maxlength="100" placeholder="Ex.: controlar estrelas, decifrar mistérios..." value="'+esc(registro.dom||'')+'"></label><label class="bi-field">Descrição da sua identidade<textarea id="bi-description" maxlength="500" rows="3" placeholder="Conte como é sua versão literária...">'+esc(registro.descricao||personalidade.descricao)+'</textarea></label></section><section class="bi-panel"><h2>2. Seu personagem</h2><label class="bi-field">Nome do personagem<input id="bi-character" maxlength="100" required placeholder="Ex.: Feyre, Hermione, Rhysand..." value="'+esc(atual?.personagem||'')+'"></label><label class="bi-field">Livro ou série<input id="bi-work" maxlength="140" required placeholder="De qual história ele faz parte?" value="'+esc(atual?.obra||'')+'"></label><label class="bi-field">Imagem do personagem (opcional)<input id="bi-image" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="bi-muted">Você pode enviar uma imagem salva no celular. Use apenas imagens que tenha direito de compartilhar.</p><div id="bi-image-preview">'+(imagemAtual?'<img src="'+esc(imagemAtual)+'" alt="Prévia do personagem" style="width:100px;height:100px;object-fit:cover;border-radius:18px">':'')+'</div><div id="bi-photo-controls" style="display:'+(imagemAtual?'block':'none')+';margin-top:14px"><p><b>Posicione sua foto na moldura</b></p><label class="bi-field">Mover para os lados<input id="bi-photo-x" type="range" min="0" max="100" value="'+(registro.fotoX??50)+'"></label><label class="bi-field">Mover para cima ou para baixo<input id="bi-photo-y" type="range" min="0" max="100" value="'+(registro.fotoY??50)+'"></label><label class="bi-field">Zoom da foto<input id="bi-photo-zoom" type="range" min="100" max="250" value="'+Math.round((registro.fotoZoom??1)*100)+'"></label><p class="bi-muted">Arraste os controles até o enquadramento ficar do jeito que você quer.</p></div></section><section class="bi-panel"><h2>3. Escolha seu modelo</h2><div class="bi-models">'+modelos.map(m=>'<button type="button" class="bi-model '+(modelo===m.id?'selected':'')+'" data-bi-model="'+m.id+'"><span style="font-size:1.7rem">'+m.ico+'</span><strong>'+m.nome+'</strong><small>'+m.sub+'</small></button>').join('')+'</div><div id="bi-template-preview" class="bi-preview">'+previewModelo()+'</div></section><section class="bi-panel"><h2>4. Seu toque pessoal</h2><label class="bi-field">Uma frase sua ou do personagem<input id="bi-phrase" maxlength="180" placeholder="Uma frase que represente sua identidade" value="'+esc(atual?.frase||personalidade.frase)+'"></label><label class="bi-public"><input id="bi-public" type="checkbox" '+(atual?.publico!==false?'checked':'')+'> Quero mostrar minha identidade no mural do clube</label><div class="bi-actions"><button type="button" class="l" id="bi-cancel">Voltar</button><button type="button" id="bi-save">Salvar minha identidade 💜</button></div><p class="bi-muted" id="bi-status" aria-live="polite"></p>'+(atual?'<div style="margin-top:18px;padding:14px;border:1px solid #e6bcbc;border-radius:14px;background:#fff7f7"><b style="display:block;margin-bottom:8px;color:#934b55">Não quer mais esta identidade?</b><button type="button" id="bi-delete-edit" style="width:100%;min-height:44px;padding:10px;border:1px solid #b85c68;border-radius:12px;background:#fff;color:#963e4b;font-weight:900">🗑️ Excluir minha identidade</button></div>':'')+'</section>';
    const atualizarPrevia=()=>{const area=wrap.querySelector('#bi-template-preview');if(area)area.innerHTML=previewModelo()};
    ['bi-name','bi-realm','bi-lineage','bi-power','bi-description','bi-character','bi-work','bi-phrase'].forEach(id=>wrap.querySelector('#'+id).addEventListener('input',atualizarPrevia));
    wrap.querySelectorAll('[data-bi-model]').forEach(b=>b.onclick=()=>{modelo=b.dataset.biModel;wrap.querySelectorAll('[data-bi-model]').forEach(x=>x.classList.toggle('selected',x===b));atualizarPrevia()});
    const aplicarAjusteFoto=()=>{registro.fotoX=Number(wrap.querySelector('#bi-photo-x')?.value??50);registro.fotoY=Number(wrap.querySelector('#bi-photo-y')?.value??50);registro.fotoZoom=Number(wrap.querySelector('#bi-photo-zoom')?.value??100)/100;atualizarPrevia()};['bi-photo-x','bi-photo-y','bi-photo-zoom'].forEach(id=>wrap.querySelector('#'+id)?.addEventListener('input',aplicarAjusteFoto));wrap.querySelector('#bi-image').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024){alert('A imagem precisa ter até 5 MB.');e.target.value='';return}const url=URL.createObjectURL(f);imagemAtual=url;registro.fotoX=50;registro.fotoY=50;registro.fotoZoom=1;wrap.querySelector('#bi-image-preview').innerHTML='<img src="'+url+'" alt="Prévia do personagem" style="width:100px;height:100px;object-fit:cover;border-radius:18px">';wrap.querySelector('#bi-photo-controls').style.display='block';['bi-photo-x','bi-photo-y'].forEach(id=>wrap.querySelector('#'+id).value=50);wrap.querySelector('#bi-photo-zoom').value=100;atualizarPrevia()};
    wrap.querySelector('#bi-cancel').onclick=()=>telaInicial();
    wrap.querySelector('#bi-save').onclick=salvarIdentidade;
    const deleteEdit=wrap.querySelector('#bi-delete-edit');if(deleteEdit)deleteEdit.onclick=()=>excluirIdentidade(deleteEdit);
  }
  function previewModelo(){
    const p=personalidade||perfis.guardia, row={template:modelo,personagem:host.querySelector('#bi-character')?.value||'Seu personagem',obra:host.querySelector('#bi-work')?.value||'Seu universo literário',personalidade:p.nome,personalidade_slug:p.slug,frase:host.querySelector('#bi-phrase')?.value||p.frase,imagem:imagemAtual,registro:{...registro}};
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
      const dadosRegistro={nome:host.querySelector('#bi-name').value.trim(),reino:host.querySelector('#bi-realm').value.trim(),linhagem:host.querySelector('#bi-lineage').value.trim(),dom:host.querySelector('#bi-power').value.trim(),descricao:host.querySelector('#bi-description').value.trim(),fotoX:registro.fotoX??50,fotoY:registro.fotoY??50,fotoZoom:registro.fotoZoom??1,numero:'PE-'+String(user.id).replace(/-/g,'').slice(-6).toUpperCase()};
      const data={usuario:user.id,personagem:nome,obra:obra,personalidade:personalidade.nome,personalidade_slug:personalidade.slug,descricao:dadosRegistro.descricao||personalidade.descricao,frase:host.querySelector('#bi-phrase').value.trim()||personalidade.frase,template:modelo,imagem:imagemAtual,respostas:{quiz:respostas,registro:dadosRegistro},publico:host.querySelector('#bi-public').checked,atualizado:new Date().toISOString()};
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