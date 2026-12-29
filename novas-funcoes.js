
/* =====================================
   PÁGINAS & ENCANTOS
   Novas áreas do clube literário
   ===================================== */

window.PaginasExtras = (() => {
  const areas = [
    {
      id: "conquistas",
      icone: "🏆",
      nome: "Coleção de Conquistas",
      descricao: "Suas medalhas, troféus e desafios literários."
    },
    {
      id: "reacoes",
      icone: "💌",
      nome: "Diário de Reações",
      descricao: "Guarde suas emoções e momentos favoritos."
    },
    {
      id: "teorias",
      icone: "🔎",
      nome: "Laboratório de Teorias",
      descricao: "Investigue pistas e crie suas próprias teorias."
    },
    {
      id: "lexy",
      icone: "🐉",
      nome: "Cantinho da Lexy",
      descricao: "Visite nossa dragãozinha e descubra surpresas."
    },
    {
      id: "portais",
      icone: "🪄",
      nome: "Portais Secretos",
      descricao: "Desvende enigmas e encontre passagens escondidas."
    },
    {
      id: "encontros",
      icone: "☕",
      nome: "Encontros Literários",
      descricao: "Participe de experiências com outras leitoras."
    },
    {
      id: "caca",
      icone: "🧭",
      nome: "Caça ao Próximo Livro",
      descricao: "Encontre pistas para descobrir sua próxima leitura."
    },
    {
      id: "misterio",
      icone: "🎁",
      nome: "Livro Misterioso",
      descricao: "Uma leitura surpresa esperando por você."
    }
  ];

  const escapar = texto =>
    String(texto ?? "").replace(/[&<>"']/g, c =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[c]
    );

  function painel(app, nome, voltar) {
    app.innerHTML = `
      <div class="c" style="text-align:center">
        <h1>✨ Seu universo literário</h1>
        <p>Existem muitos encantos esperando por você!</p>
      </div>

      <div style="
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:12px;
      ">
        ${areas.map(a => `
          <button
            type="button"
            data-extra="${a.id}"
            style="
              background:#fff;
              color:#3f2a5c;
              border:2px solid #d5c2f3;
              border-radius:22px;
              padding:16px 10px;
              min-height:155px;
              white-space:normal;
              text-align:center;
            "
          >
            <span style="font-size:2rem">${a.icone}</span>
            <strong style="display:block;margin:8px 0">
              ${a.nome}
            </strong>
            <small>${a.descricao}</small>
          </button>
        `).join("")}
      </div>
    `;

    app.querySelectorAll("[data-extra]").forEach(botao => {
      botao.onclick = () =>
        abrir(app, botao.dataset.extra, nome, voltar);
    });
  }

  function abrir(app, id, nome, voltar) {
    const area = areas.find(a => a.id === id);
    if (!area) return;

    const conteudos = {
      conquistas: `
        <h2>🏆 Minha coleção</h2>
        <p>Suas futuras conquistas literárias ficarão reunidas aqui.</p>
        <div class="c">📖 Primeira leitura — Comece sua jornada.</div>
        <div class="c">✨ Exploradora de histórias — Descubra novos livros.</div>
        <div class="c">💜 Amiga da comunidade — Participe do clube.</div>
      `,
      reacoes: `
        <h2>💌 Minhas emoções</h2>
        <p>Um diário para registrar aquilo que cada história despertou.</p>
        <div class="c">
          <label>Livro
            <input id="extra-livro" placeholder="Nome do livro">
          </label>
          <label>Como você se sentiu?
            <select id="extra-emocao">
              <option>🥹 Emocionada</option>
              <option>😍 Apaixonada</option>
              <option>😱 Chocada</option>
              <option>😭 Destruída</option>
              <option>🤯 Sem palavras</option>
              <option>💗 Feliz</option>
            </select>
          </label>
          <label>Seu registro
            <textarea id="extra-texto" placeholder="Conte o que aconteceu..."></textarea>
          </label>
          <p><small>O diário será conectado ao seu perfil na próxima etapa.</small></p>
        </div>
      `,
      teorias: `
        <h2>🔎 Central de investigações</h2>
        <p>Suas suspeitas podem estar certas... ou não!</p>
        <div class="c">
          <label>Livro investigado
            <input placeholder="Qual é a história?">
          </label>
          <label>Personagem
            <input placeholder="Quem está sob investigação?">
          </label>
          <label>Sua teoria
            <textarea placeholder="Apresente suas pistas e suspeitas..."></textarea>
          </label>
          <p><small>O laboratório terá espaço para pistas e teorias compartilhadas.</small></p>
        </div>
      `,
      lexy: `
        <div style="text-align:center">
          <img src="lexy-estrela.jpg"
            alt="Lexy, mascote do clube"
            style="width:170px;height:170px;object-fit:cover;border-radius:50%;border:7px solid #fbdbe6">
          <h2>🐉 Oi, amiga!</h2>
          <p>Eu sou a Lexy! Preparei um cantinho cheio de magia para você.</p>
          <div class="c">✨ Em breve: mensagens, missões, presentes e surpresas!</div>
        </div>
      `,
      portais: `
        <h2>🪄 Portais Secretos</h2>
        <p>Nem todos os caminhos aparecem no mapa...</p>
        <div class="c">🔐 Portal das pistas — Um enigma espera por você.</div>
        <div class="c">🌙 Portal da imaginação — Descubra novos desafios.</div>
        <div class="c">⭐ Portal das recompensas — Surpresas para exploradoras.</div>
      `,
      encontros: `
        <h2>☕ Encontros Literários</h2>
        <p>Histórias ficam ainda melhores quando compartilhadas.</p>
        <div class="c">📅 Calendário de encontros</div>
        <div class="c">💬 Rodas de conversa</div>
        <div class="c">🎉 Eventos temáticos</div>
      `,
      caca: `
        <h2>🧭 Caça ao Próximo Livro</h2>
        <p>Uma sequência de pistas vai ajudar você a encontrar sua próxima leitura.</p>
        <div class="c">🔍 Investigue as pistas e descubra o livro escondido!</div>
      `,
      misterio: `
        <h2>🎁 Livro Misterioso</h2>
        <p>Uma capa escondida, uma sinopse misteriosa e uma nova aventura.</p>
        <div class="c">🤫 Você aceita o desafio de descobrir sua próxima história?</div>
      `
    };

    app.innerHTML = `
      <div class="c">
        <button class="l" id="extra-voltar">← Voltar</button>
        <h1>${area.icone} ${area.nome}</h1>
        ${conteudos[id] || ""}
      </div>
    `;

    app.querySelector("#extra-voltar").onclick = () =>
      painel(app, nome, voltar);
  }

  return { areas, painel, abrir };
})();window.addEventListener("load", () => {
  console.log("Páginas & Encantos: funcionalidades extras carregadas! 🦋");
});
