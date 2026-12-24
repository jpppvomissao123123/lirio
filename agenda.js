'use strict';
// Aba Agenda: "Minha semana" (rotina fixa, sem datas) e "Tarefas" (afazeres + tarefa diária).
// Usa d, esc, id, dia, br, $ do app.js, sempre em tempo de execução.

const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const DIARIAS = [
  // com a avó
  'Ligue ou visite a sua avó e pergunte como foi o dia dela', 'Peça para a sua avó contar uma história de quando ela era jovem',
  'Aprenda uma receita com a sua avó', 'Tome um café com a sua avó, sem olhar o celular', 'Veja fotos antigas com a sua avó',
  'Dê um abraço bem demorado na sua avó', 'Ajude a sua avó em alguma coisa da casa', 'Pergunte à sua avó qual música ela gosta e escutem juntas',
  'Faça um carinho no cabelo ou nas mãos da sua avó', 'Leve um mimo simples para a sua avó',
  // para você
  'Beba um copo grande de água agora', 'Arrume a cama', 'Tome 10 minutos de sol sem celular', 'Coma uma fruta',
  'Alongue o pescoço e as costas por 3 minutos', 'Jogue fora ou doe 5 coisas que você não usa', 'Organize uma gaveta',
  'Mande um "bom dia" para alguém da família', 'Elogie uma pessoa de verdade', 'Cuide da sua pele com calma',
  'Escreva 3 coisas boas que aconteceram hoje', 'Fique 1 hora longe das redes sociais', 'Caminhe 20 minutos',
  'Faça aquela tarefa chata que você está empurrando', 'Ouça um álbum inteiro sem fazer mais nada', 'Desenhe algo por 10 minutos, mesmo que saia feio',
  // para o namoro
  'Mande um áudio pro seu namorado dizendo algo que você ama nele', 'Mande pra ele uma música que te lembra vocês dois',
  'Relembre com ele um momento bom de vocês', 'Planejem juntos o próximo passeio',
  'Diga pro seu namorado três coisas que você admira nele', 'Escreva um bilhetinho pra ele (vale foto do bilhete)',
  'Mande pra ele uma foto sua fazendo careta', 'Pergunte como foi o dia dele e escute com carinho',
  'Dê um abraço demorado nele (ou marque quando vai dar)', 'Mande um "bom dia" caprichado pro seu namorado',
  'Escolham um filme ou série pra verem juntos', 'Faça um elogio pra ele que não seja sobre a aparência',
  'Leve ou mande um mimo que ele gosta', 'Mande pra ele a foto de vocês que você mais gosta',
];

/** Mesma tarefa o dia todo; [trocas] troca por outra. */
function tarefaDoDia(quando, trocas) {
  const n = Math.floor(Date.parse(quando) / 86400000);
  return DIARIAS[(n * 11 + trocas * 7) % DIARIAS.length]; // 11 e 7 não dividem o tamanho da lista: não repete cedo
}
const diaria = () => d.diaria.dia === dia() ? d.diaria : { dia: dia(), trocas: 0, feita: false };

let parte = 'semana', editando = null;

function telaSemana() {
  const hoje = (new Date().getDay() + 6) % 7;
  const e = d.semana.find(x => x.id === editando);
  return `${DIAS.map((nome, i) => {
    const itens = d.semana.filter(x => x.dia === i).sort((a, b) => a.inicio.localeCompare(b.inicio));
    return itens.length ? `<div class="card ${i === hoje ? 'hoje' : ''}"><h2>${nome}${i === hoje ? ' · hoje' : ''}</h2>
      ${itens.map(x => `<div class="ex linha"><button class="item cresce" data-a="editaraula" data-id="${x.id}">
        <span class="hora">${x.inicio}${x.fim ? ' – ' + x.fim : ''}</span><b>${esc(x.titulo)}</b></button>
        <button class="leve" data-a="tiraraula" data-id="${x.id}" aria-label="Apagar">✕</button></div>`).join('')}</div>` : '';
  }).join('') || '<div class="card fraco">Sua semana está vazia. Coloque abaixo o que se repete toda semana: aulas, academia, trabalho.</div>'}
  <div class="card" id="formaula"><h2>${e ? 'Editar horário' : 'Adicionar na semana'}</h2>
    <input id="atitulo" placeholder="O quê (ex.: Aula de Anatomia)" value="${esc(e ? e.titulo : '')}">
    <div class="linha"><label class="cresce fraco">Começa<input id="ainicio" type="time" value="${e ? e.inicio : ''}"></label>
      <label class="cresce fraco">Termina<input id="afim" type="time" value="${e ? e.fim : ''}"></label></div>
    <div class="fraco" style="margin-top:10px">${e ? 'Em que dia' : 'Em quais dias (pode marcar vários)'}</div>
    <div class="chips">${DIAS.map((nome, i) => `<label><input type="${e ? 'radio' : 'checkbox'}" name="adia" value="${i}" ${e && e.dia === i ? 'checked' : ''}><span>${nome.slice(0, 3)}</span></label>`).join('')}</div>
    <button class="cheio largo" data-a="addaula">${e ? 'Salvar' : 'Adicionar'}</button>
    ${e ? '<button class="leve largo" data-a="cancelar">Cancelar</button>' : ''}</div>`;
}

function telaTarefas() {
  const t = diaria();
  const amanha = new Date(); amanha.setDate(amanha.getDate() + 1);
  const quando = x => !x.quando ? 'sem data' : x.quando === dia() ? 'para hoje' : x.quando === dia(amanha) ? 'para amanhã'
    : (x.quando < dia() ? 'atrasada · ' : 'para ') + br(x.quando);
  const ordem = [...d.tarefas].sort((a, b) => a.feita - b.feita || (a.quando || '9999').localeCompare(b.quando || '9999'));
  return `<div class="card destaque"><h2>Tarefa diária 🌷</h2><div class="missao">${esc(tarefaDoDia(t.dia, t.trocas))}</div>
    ${t.feita ? '<div class="fraco">Feita! Amanhã tem outra 💗</div>' : `<button class="cheio largo" data-a="fizdiaria">Fiz!</button>
    ${t.trocas ? '' : '<button class="leve largo" data-a="trocardiaria">Trocar (só 1 vez por dia)</button>'}`}</div>
  <div class="card"><h2>Afazeres</h2>${ordem.map(x => `<div class="ex linha ${x.feita ? 'feita' : ''}">
      <input type="checkbox" data-in="tarefa" data-id="${x.id}" ${x.feita ? 'checked' : ''}>
      <div class="cresce"><b>${esc(x.texto)}</b><div class="fraco ${!x.feita && x.quando && x.quando < dia() ? 'atrasada' : ''}">${quando(x)}</div></div>
      <button class="leve" data-a="tirartarefa" data-id="${x.id}" aria-label="Apagar">✕</button></div>`).join('') || '<div class="fraco">Nada anotado.</div>'}</div>
  <div class="card"><h2>Novo afazer</h2>
    <input id="ttexto" placeholder="O que precisa fazer">
    <label class="fraco">Pra quando (opcional)<input id="tquando" type="date"></label>
    <button class="largo" data-a="addtarefa">Anotar</button></div>`;
}

function telaAgenda() {
  return `<h1>Agenda</h1><div class="abas">${[['semana', 'Minha semana'], ['tarefas', 'Tarefas']].map(([k, n]) =>
    `<button class="${parte === k ? 'cheio' : ''}" data-a="parte" data-id="${k}">${n}</button>`).join('')}</div>
    ${parte === 'semana' ? telaSemana() : telaTarefas()}`;
}

const acoesAgenda = {
  parte: k => { parte = k; editando = null; },
  addaula: () => {
    const titulo = $('#atitulo').value.trim(), inicio = $('#ainicio').value, fim = $('#afim').value;
    const dias = [...document.querySelectorAll('[name=adia]:checked')].map(c => Number(c.value));
    if (!titulo || !inicio) return alert('Escreva o que é e a hora que começa.');
    if (!dias.length) return alert('Marque pelo menos um dia.');
    if (fim && fim <= inicio) return alert('A hora de terminar precisa ser depois da de começar.');
    d.semana = d.semana.filter(x => x.id !== editando);
    dias.forEach(n => d.semana.push({ id: id(), titulo, dia: n, inicio, fim }));
    editando = null;
  },
  editaraula: k => { editando = k; setTimeout(() => $('#formaula')?.scrollIntoView({ behavior: 'smooth' })); },
  cancelar: () => { editando = null; },
  tiraraula: k => {
    if (!confirm('Apagar este horário?')) return;
    d.semana = d.semana.filter(x => x.id !== k);
    if (editando === k) editando = null;
  },
  addtarefa: () => {
    const texto = $('#ttexto').value.trim();
    if (!texto) return alert('Escreva o que precisa fazer.');
    d.tarefas.push({ id: id(), texto, quando: $('#tquando').value, feita: false });
  },
  tirartarefa: k => { if (confirm('Apagar este afazer?')) d.tarefas = d.tarefas.filter(x => x.id !== k); },
  fizdiaria: () => { d.diaria = { ...diaria(), feita: true }; d.feitos['diaria-' + dia()] = dia(); },
  trocardiaria: () => { d.diaria = { ...diaria(), trocas: 1 }; },
};
