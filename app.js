'use strict';
const CHAVE = 'lirio';
const vazio = () => ({ fichas: [], treinos: [], cargas: {}, marcados: {}, estudos: [], inicio: 0, acumulado: 0, meta: 120, livros: [], leituras: [], semana: [], tarefas: [], diaria: {}, feitos: {} });
let d = Object.assign(vazio(), JSON.parse(localStorage.getItem(CHAVE) || '{}'));
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(d));

// telas: aba pet|treino|estudo, sub estudo|leitura, ficha aberta, rascunho em edição
let aba = 'pet', sub = 'estudo', aberta = null, rascunho = null, grupo = '';
// calendário: mês mostrado e dia escolhido
let mes = new Date(new Date().getFullYear(), new Date().getMonth(), 1), escolhido = null;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dia = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const menos = n => { const x = new Date(); x.setDate(x.getDate() - n); return dia(x); };
const br = s => s.slice(8) + '/' + s.slice(5, 7);
const segunda = () => menos((new Date().getDay() + 6) % 7);
const $ = s => document.querySelector(s);

/** Dias seguidos: falhar um dia não zera, falhar dois zera. */
function sequencia() {
  const ativos = new Set(d.treinos.map(t => t.dia));
  let n = 0, faltas = 0;
  for (let i = 0; faltas < 2; i++) {
    if (ativos.has(menos(i))) { n++; faltas = 0; } else if (i > 0) faltas++;
  }
  return n;
}

function calendario() {
  const hoje = dia(), sel = escolhido || hoje, feitos = new Set(d.treinos.map(t => t.dia));
  const ano = mes.getFullYear(), m = mes.getMonth();
  const vazios = (mes.getDay() + 6) % 7, total = new Date(ano, m + 1, 0).getDate();
  let dias = '<span></span>'.repeat(vazios);
  for (let n = 1; n <= total; n++) {
    const k = dia(new Date(ano, m, n));
    dias += `<button class="${feitos.has(k) ? 'feito' : ''} ${k === sel ? 'sel' : ''}" data-a="dia" data-id="${k}" ${k > hoje ? 'disabled' : ''}>${n}</button>`;
  }
  const doDia = d.treinos.map((t, i) => [t, i]).filter(([t]) => t.dia === sel);
  return `<div class="card"><div class="linha"><button class="leve" data-a="mes" data-i="-1" aria-label="Mês anterior">‹</button>
    <h2 class="cresce mes">${mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
    <button class="leve" data-a="mes" data-i="1" aria-label="Próximo mês">›</button></div>
    <div class="cal">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(x => `<span class="fraco">${x}</span>`).join('')}${dias}</div>
    <h2 style="margin:14px 0 0">${sel === hoje ? 'Hoje' : 'Dia ' + br(sel)}</h2>
    ${doDia.map(([t, i]) => `<div class="linha"><span class="cresce">✓ ${esc(t.nome)}</span><button class="leve" data-a="tirartreino" data-i="${i}" aria-label="Tirar">✕</button></div>`).join('')
      || '<div class="fraco">Nenhum treino marcado.</div>'}
    <div class="fraco" style="margin-top:8px">Marcar o que treinou:</div>
    ${[...d.fichas.map(f => f.nome), 'Outro treino'].filter(n => !doDia.some(([t]) => t.nome === n))
      .map(n => `<button class="largo" data-a="marcardia" data-id="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>`;
}

function telaFichas() {
  const semana = new Set(d.treinos.filter(t => t.dia >= segunda()).map(t => t.dia)).size;
  return `<h1>Treino</h1>
  <div class="card"><h2>${sequencia()} dia(s) seguidos</h2><div class="fraco">${semana} treino(s) nesta semana</div></div>
  ${d.fichas.map(f => `<div class="card"><div class="linha"><div class="cresce"><h2>${esc(f.nome)}</h2>
    <div class="fraco">${f.exercicios.length} exercício(s)</div></div>
    <button class="cheio" data-a="abrir" data-id="${f.id}">Treinar</button></div></div>`).join('')
    || '<div class="card fraco">Nenhuma ficha ainda. Crie a primeira.</div>'}
  <button class="largo" data-a="nova">+ Criar ficha</button>
  <div style="margin-top:12px">${calendario()}</div>
  <div class="linha" style="justify-content:center;margin-top:12px">
    <button class="leve" data-a="exportar">Fazer backup</button><button class="leve" data-a="importar">Restaurar backup</button></div>`;
}

function telaEditor() {
  const r = rascunho;
  return `<button class="leve" data-a="voltar">← Voltar</button><h1>${r.nova ? 'Criar ficha' : 'Editar ficha'}</h1>
  <div class="card"><input id="fnome" placeholder="Nome da ficha (ex.: Pernas)" value="${esc(r.nome)}" data-in="fnome"></div>
  <div class="card"><h2>Escolher por grupo muscular</h2><div class="fraco">Toque para colocar ou tirar da ficha.</div>
    ${Object.entries(CATALOGO).map(([g, lista]) => {
      const n = lista.filter(([nome]) => r.exercicios.some(e => e.nome === nome)).length;
      return `<button class="largo" data-a="grupo" data-id="${esc(g)}">${esc(g)}${n ? ` ✓ ${n}` : ''}</button>` + (grupo !== g ? '' : lista.map(([nome], i) => {
        const tem = r.exercicios.some(e => e.nome === nome);
        return `<button class="largo opcao ${tem ? 'cheio' : 'leve'}" data-a="pegar" data-id="${esc(g)}" data-i="${i}">${tem ? '✓' : '+'} ${esc(nome)}</button>`;
      }).join(''));
    }).join('')}</div>
  <div class="card"><h2>Não achou? Adicione o seu</h2>
    <input id="enome" placeholder="Exercício (ex.: Agachamento)">
    <input id="eseries" placeholder="Séries e repetições (ex.: 3 x 12)">
    <button class="largo" data-a="addex">Adicionar</button></div>
  ${r.exercicios.length ? `<div class="card">${r.exercicios.map((e, i) => `<div class="ex linha"><div class="cresce"><b>${esc(e.nome)}</b>
    <input data-in="series" data-i="${i}" aria-label="Séries e repetições" placeholder="Séries e repetições" value="${esc(e.series)}"></div>
    ${i ? `<button class="leve" data-a="subir" data-i="${i}" aria-label="Subir">↑</button>` : ''}
    <button class="leve" data-a="tirar" data-i="${i}" aria-label="Tirar">✕</button></div>`).join('')}</div>` : ''}
  <button class="cheio largo" data-a="salvarficha">Salvar ficha</button>`;
}

function telaTreino(f) {
  const marc = d.marcados.dia === dia() ? d.marcados : { dia: dia() };
  const feitos = f.exercicios.filter(e => marc[e.id]).length;
  return `<button class="leve" data-a="voltar">← Voltar</button><h1>${esc(f.nome)}</h1>
  <div class="card">${f.exercicios.map(e => `<div class="ex linha">
    <input type="checkbox" data-in="marca" data-id="${e.id}" ${marc[e.id] ? 'checked' : ''}>
    <div class="cresce"><b>${esc(e.nome)}</b><div class="fraco">${esc(e.series)}</div></div>
    <input class="carga" inputmode="decimal" placeholder="kg" data-in="carga" data-id="${e.id}" value="${esc(d.cargas[e.id] || '')}"></div>`).join('')}</div>
  <button class="cheio largo" data-a="concluir" ${feitos ? '' : 'disabled style="opacity:.4"'}>Concluir (${feitos} de ${f.exercicios.length})</button>
  <div class="linha" style="justify-content:center;margin-top:8px"><button class="leve" data-a="editar">Editar ficha</button>
  <button class="leve" data-a="apagar">Apagar ficha</button></div>`;
}

const segundos = () => d.acumulado + (d.inicio ? Math.floor((Date.now() - d.inicio) / 1000) : 0);
const relogio = s => [s / 3600, s / 60 % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':');
const horas = m => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`;

function telaEstudo() {
  const semana = d.estudos.filter(e => e.dia >= segunda()).reduce((a, e) => a + e.min, 0);
  const s = segundos();
  return `<div class="card"><div class="relogio" id="relogio">${relogio(s)}</div>
    <button class="cheio largo" data-a="play">${d.inicio ? 'Pausar' : s ? 'Continuar' : 'Começar a estudar'}</button>
    ${s || d.inicio ? '<button class="largo" data-a="parar">Terminar e salvar</button><button class="leve largo" data-a="zerar">Descartar</button>' : ''}</div>
  <div class="card"><h2>Semana: ${horas(semana)} de ${horas(d.meta)}</h2>
    <div class="barra"><i style="width:${Math.min(100, semana / d.meta * 100)}%"></i></div>
    <button class="leve" data-a="meta">Mudar meta</button></div>
  ${d.estudos.length ? `<div class="card"><h2>Últimas sessões</h2>${d.estudos.slice(-5).reverse()
    .map(e => `<div class="linha"><span class="cresce">${horas(e.min)}</span><span class="fraco">${br(e.dia)}</span></div>`).join('')}</div>` : ''}`;
}

function telaLeitura() {
  return `${d.livros.map(l => {
    const pct = Math.floor(l.pagina / l.total * 100);
    return `<div class="card"><h2>${esc(l.nome)}</h2><div class="barra"><i style="width:${pct}%"></i></div>
      <div class="fraco">Página ${l.pagina} de ${l.total} • ${pct}%${l.pagina >= l.total ? ' • terminado 🎉' : ''}</div>
      <div class="linha"><button class="leve" data-a="pagina" data-id="${l.id}">Atualizar página</button>
      <span class="cresce"></span><button class="leve" data-a="tirarlivro" data-id="${l.id}">Apagar</button></div></div>`;
  }).join('')}
  <div class="card"><h2>Novo livro</h2>
    <input id="lnome" placeholder="Nome do livro">
    <input id="ltotal" inputmode="numeric" placeholder="Total de páginas">
    <input id="lpag" inputmode="numeric" placeholder="Em que página você está">
    <button class="largo" data-a="addlivro">Adicionar livro</button></div>`;
}

// pet: feliz se ela fez algo hoje, normal se foi ontem (ou ainda não começou), triste depois de 2 dias parada
// feliz = treinou, estudou, leu ou fez uma tarefa hoje: vasilhas cheias; nos outros humores elas ficam vazias
const FRASES = {
  feliz: ['Hoje você cuidou da gente: barriguinha cheia! 💗', 'Nham nham! Com seu esforço de hoje o Athos e o Xuxu jantaram felizes.',
    'Ração e água fresquinha! Athos e Xuxu amam você.', 'Você mandou bem hoje, e as vasilhas estão cheinhas!',
    'Au au! Obrigado pela comidinha, a gente tá todo orgulhoso de você.', 'Athos e Xuxu de pancinha cheia e rabinho abanando 🐾'],
  ok: ['Oi! Vamos treinar, estudar ou ler hoje? Nossas vasilhas estão vazias 🥺', 'Athos e Xuxu estão com fominha... bora fazer algo hoje?',
    'Psiu... a gente tá de olho na vasilha. Falta só você!', 'Hoje você ainda não treinou nem estudou. Cadê a ração? 👀',
    'O Xuxu já lambeu a vasilha vazia. O Athos tá esperando.', 'Um treininho ou umas páginas enchem a nossa barriguinha!'],
  triste: ['Hoje você não treinou nem estudou... estamos com fome 🥺', 'Athos e Xuxu estão com fome e com saudades de você.',
    'A barriguinha tá roncando... volta pra gente?', 'As vasilhas estão vazias há um tempinho. A gente te espera.',
    'Só um pouquinho hoje já enche nosso potinho 💗', 'O Xuxu chorou olhando a vasilha. Vamos fazer algo hoje?'],
};
// muda a cada vez que ela abre a aba
let frase = Math.floor(Math.random() * 30);
function humor() {
  const dias = [...d.treinos.map(t => t.dia), ...d.estudos.map(e => e.dia), ...d.leituras, ...Object.values(d.feitos)];
  const h = dias.includes(dia()) ? 'feliz' : !dias.length || dias.includes(menos(1)) ? 'ok' : 'triste';
  return [h, FRASES[h][frase % FRASES[h].length]];
}
function telaPet() {
  const [h, fala] = humor();
  return `<h1>Athos e Xuxu</h1><div class="card pet"><img class="nuvem" src="nuvem1.png" alt="" style="left:0;top:92px;width:92px"><img class="nuvem" src="nuvem2.png" alt="" style="right:0;top:128px;width:56px"><div class="balao">${fala}</div>
    <img class="arvore" src="arvore.svg" alt=""><div class="sombra"></div><div class="vasilhas">${(h === 'feliz' ? ['agua', 'comida'] : ['vazia', 'vazia']).map((v, i) => `<img src="vasilha-${v}.png" alt="Vasilha de ${i ? 'comida' : 'água'} ${h === 'feliz' ? 'cheia' : 'vazia'}">`).join('')}</div><div class="palco"><div class="bicho"><img class="${h}" src="pet-${h}.webp?7" alt="Athos, seu pastorzinho"></div><div class="bicho dois"><img src="pet2-${h}.webp?2" alt="Xuxu"></div>${h === 'feliz' ? [0, 1, 2].map(i => `<i style="left:${20 + i * 28}%;animation-delay:${i * .6}s">💗</i>`).join('') : ''}</div></div>`;
}

function desenhar() {
  const f = d.fichas.find(x => x.id === aberta);
  $('#tela').innerHTML = aba === 'pet' ? telaPet() : aba === 'agenda' ? telaAgenda() : aba === 'treino'
    ? (rascunho ? telaEditor() : f ? telaTreino(f) : telaFichas())
    : `<h1>Estudos</h1><div class="abas">${[['estudo', 'Estudo'], ['leitura', 'Leitura']].map(([k, n]) =>
      `<button class="${sub === k ? 'cheio' : ''}" data-a="sub" data-id="${k}">${n}</button>`).join('')}</div>
      ${sub === 'estudo' ? telaEstudo() : telaLeitura()}`;
  $('#nav').innerHTML = [['pet', 'Amorecos'], ['treino', 'Treino'], ['estudo', 'Estudos'], ['agenda', 'Agenda']].map(([k, n]) =>
    `<button class="${aba === k ? 'on' : ''}" data-a="aba" data-id="${k}">${n}</button>`).join('');
}

const inteiro = t => /^\d{1,5}$/.test(String(t).trim()) ? Number(t) : NaN;

const acoes = {
  aba: k => { if (k === 'pet') frase += 1 + Math.floor(Math.random() * 4); aba = k; },
  sub: k => { sub = k; },
  nova: () => { grupo = ''; rascunho = { id: id(), nome: '', exercicios: [], nova: true }; },
  editar: () => { grupo = ''; rascunho = structuredClone(d.fichas.find(f => f.id === aberta)); },
  abrir: k => { aberta = k; scrollTo(0, 0); },
  voltar: () => {
    if (rascunho) {
      const antes = d.fichas.find(f => f.id === rascunho.id);
      const mudou = antes ? JSON.stringify(antes) !== JSON.stringify(rascunho) : rascunho.nome || rascunho.exercicios.length;
      if (!mudou || confirm('Sair sem salvar a ficha?')) rascunho = null;
    } else aberta = null;
  },
  grupo: g => { grupo = grupo === g ? '' : g; },
  pegar: (g, i) => {
    const [nome, series] = CATALOGO[g][i];
    const onde = rascunho.exercicios.findIndex(e => e.nome === nome);
    if (onde < 0) rascunho.exercicios.push({ id: id(), nome, series }); else rascunho.exercicios.splice(onde, 1);
  },
  addex: () => {
    const nome = $('#enome').value.trim();
    if (!nome) return alert('Escreva o nome do exercício.');
    rascunho.exercicios.push({ id: id(), nome, series: $('#eseries').value.trim() });
  },
  tirar: (_, i) => { rascunho.exercicios.splice(i, 1); },
  subir: (_, i) => { const l = rascunho.exercicios; [l[i - 1], l[i]] = [l[i], l[i - 1]]; },
  salvarficha: () => {
    if (!rascunho.nome.trim()) return alert('Dê um nome para a ficha.');
    if (!rascunho.exercicios.length) return alert('Adicione pelo menos um exercício.');
    const { nova, ...ficha } = rascunho;
    ficha.nome = ficha.nome.trim();
    const i = d.fichas.findIndex(f => f.id === ficha.id);
    if (i < 0) d.fichas.push(ficha); else d.fichas[i] = ficha;
    rascunho = null;
  },
  apagar: () => {
    if (!confirm('Apagar esta ficha? O histórico de treinos continua.')) return;
    d.fichas = d.fichas.filter(f => f.id !== aberta); aberta = null;
  },
  concluir: () => {
    const f = d.fichas.find(x => x.id === aberta);
    d.treinos.push({ dia: dia(), nome: f.nome });
    d.marcados = {}; aberta = null;
  },
  mes: (_, i) => { mes = new Date(mes.getFullYear(), mes.getMonth() + i, 1); },
  dia: k => { escolhido = k; },
  marcardia: nome => { d.treinos.push({ dia: escolhido || dia(), nome }); },
  tirartreino: (_, i) => { d.treinos.splice(i, 1); },
  play: () => {
    if (d.inicio) { d.acumulado = segundos(); d.inicio = 0; } else d.inicio = Date.now();
  },
  parar: () => {
    const min = Math.round(segundos() / 60);
    if (!min) return alert('Menos de 1 minuto não é salvo.');
    d.estudos.push({ dia: dia(), min }); d.inicio = 0; d.acumulado = 0;
  },
  zerar: () => { if (confirm('Descartar este tempo?')) { d.inicio = 0; d.acumulado = 0; } },
  meta: () => {
    const h = prompt('Meta de estudo por semana, em horas:', d.meta / 60);
    if (h === null) return;
    const m = Math.round(Number(h.replace(',', '.')) * 60);
    if (m > 0) d.meta = m;
  },
  addlivro: () => {
    const nome = $('#lnome').value.trim(), total = inteiro($('#ltotal').value), pagina = inteiro($('#lpag').value || '0');
    if (!nome || !(total > 0) || !(pagina <= total)) return alert('Confira o nome e as páginas.');
    d.livros.push({ id: id(), nome, total, pagina });
  },
  pagina: k => {
    const l = d.livros.find(x => x.id === k);
    const t = prompt(`Em que página você está? (de ${l.total})`, l.pagina);
    if (t === null) return;
    const p = inteiro(t);
    if (!(p <= l.total)) return alert('Página inválida.');
    if (p > l.pagina) d.leituras.push(dia());
    l.pagina = p;
  },
  tirarlivro: k => { if (confirm('Apagar este livro?')) d.livros = d.livros.filter(l => l.id !== k); },
  exportar: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' }));
    a.download = `lirio-backup-${dia()}.json`;
    a.click();
  },
  importar: () => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => {
      try {
        const novo = JSON.parse(await i.files[0].text());
        if (!Array.isArray(novo.fichas) || !Array.isArray(novo.livros)) throw 0;
        if (!confirm('Trocar os dados atuais pelos do backup?')) return;
        d = Object.assign(vazio(), novo); salvar(); desenhar();
      } catch { alert('Este arquivo não é um backup deste app.'); }
    };
    i.click();
  },
};

Object.assign(acoes, acoesAgenda);

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (!b || b.disabled) return;
  // ao adicionar com erro, a tela não é redesenhada para não perder o que foi digitado
  const antes = JSON.stringify([d, rascunho]);
  acoes[b.dataset.a](b.dataset.id, Number(b.dataset.i));
  salvar();
  if (!['addex', 'addlivro', 'addaula', 'addtarefa'].includes(b.dataset.a) || antes !== JSON.stringify([d, rascunho])) desenhar();
  if (b.dataset.a === 'addex') $('#enome')?.focus();
});

document.addEventListener('input', ev => {
  const t = ev.target, k = t.dataset.in;
  if (k === 'fnome') rascunho.nome = t.value;
  if (k === 'series') rascunho.exercicios[t.dataset.i].series = t.value;
  if (k === 'carga') { d.cargas[t.dataset.id] = t.value; salvar(); }
  if (k === 'tarefa') { d.tarefas.find(x => x.id === t.dataset.id).feita = t.checked;
    if (t.checked) d.feitos[t.dataset.id] = dia(); else delete d.feitos[t.dataset.id];
    salvar(); desenhar(); }
  if (k === 'marca') {
    if (d.marcados.dia !== dia()) d.marcados = { dia: dia() };
    d.marcados[t.dataset.id] = t.checked; salvar(); desenhar();
  }
});

setInterval(() => { const r = $('#relogio'); if (r && d.inicio) r.textContent = relogio(segundos()); }, 500);
// app que ficou aberto de um dia para o outro: redesenha (sem atrapalhar quem está digitando)
let desenhado = dia();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || desenhado === dia() || rascunho) return;
  desenhado = dia(); desenhar();
});
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker;
  // recarrega quando chega versão nova; confere de novo toda vez que o app volta pra frente
  const tinha = !!sw.controller;
  sw.addEventListener('controllerchange', () => { if (tinha && !rascunho) location.reload(); });
  const baixar = () => fetch('app.js', { cache: 'no-cache' }).then(r => r.text()).catch(() => '');
  const aberto = baixar();
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', async () => {
    if (document.hidden) return;
    reg.update();
    const [antes, agora] = [await aberto, await baixar()];
    if (antes && agora && antes !== agora && !rascunho) location.reload();
  }));
}
desenhar();
