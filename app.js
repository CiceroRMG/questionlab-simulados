import { QUESTOES } from './questoes.js';
import { DISCIPLINAS, LETRAS, LICOES, validarQuestao, gerarSimulado, questoesDaLicao, corrigir, estrelas, lerProgresso, registrar, sequenciaAtual, codificarLista, decodificarLista } from './logica.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...filhos) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...filhos);
  return e;
};
const icone = (id, className = '') => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  u.setAttribute('href', `#${id}`); s.setAttribute('class', className); s.setAttribute('aria-hidden', 'true'); s.append(u);
  return s;
};
const hoje = () => new Date().toLocaleDateString('sv'); // AAAA-MM-DD no horário local
const ler = (chave) => { try { return JSON.parse(localStorage.getItem(chave)) ?? []; } catch { return []; } };
const salvar = (chave, valor) => { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* navegação privada: segue sem salvar */ } };

let minhas = ler('minhas').filter((q) => validarQuestao(q).length === 0);
const daTurma = decodificarLista(new URLSearchParams(location.hash.slice(1)).get('lista') ?? '');
let progresso = lerProgresso(ler('progresso'));
let simulado = [], respostas = [], atual = 0, respondida = false, licao = null;

function mostrar(id) {
  for (const s of document.querySelectorAll('main > section')) s.hidden = s.id !== id;
  for (const b of document.querySelectorAll('nav button')) {
    if (b.dataset.tela === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  }
  document.body.classList.toggle('foco', id === 'questao');
  mostrarProgresso();
  scrollTo(0, 0);
}
document.addEventListener('click', (e) => {
  const tela = e.target.closest('[data-tela]')?.dataset.tela;
  if (tela) { mostrar(tela); $('#conteudo').focus({ preventScroll: true }); }
});

// ---- Trilha ----
const TOTAL = DISCIPLINAS.length * LICOES.length;
const ICONES = ['i-livro', 'i-ideia', 'i-trofeu'];
const todas = DISCIPLINAS.flatMap((_, d) => LICOES.map((_, l) => `${d}-${l}`));
const feita = (id) => (progresso.licoes[id] ?? 0) > 0;
const proxima = () => todas.find((id) => !feita(id));

const barra = (nome, valor, max, texto) => el('li', {}, el('span', { textContent: nome }), el('span', { textContent: texto }),
  el('progress', { value: valor, max, ariaLabel: `${nome}: ${texto}` }));
const mostrarEstrelas = (n) => [1, 2, 3].map((i) => icone('i-estrela', i <= n ? 'cheia' : ''));

function mostrarProgresso() {
  const prox = proxima(), feitas = todas.filter(feita).length;
  $('#sequencia').textContent = sequenciaAtual(progresso, hoje());
  $('#pontos').textContent = progresso.pontos;
  $('#continuar').textContent = daTurma.length ? `Responder a lista da turma (${daTurma.length})` : !feitas ? 'Começar a primeira lição' : prox ? 'Continuar a trilha' : 'Fazer um simulado';
  $('#licoes-feitas').textContent = `${feitas} de ${TOTAL} lições concluídas`;
  $('#barras').replaceChildren(...DISCIPLINAS.map((d, i) => {
    const n = LICOES.filter((_, l) => feita(`${i}-${l}`)).length, li = barra(d, n, LICOES.length, `${n} de ${LICOES.length}`);
    li.className = `cor-${i}`;
    return li;
  }));
  $('#trilha').replaceChildren(...DISCIPLINAS.map((d, i) => el('section', { className: `unidade cor-${i}` },
    el('h2', { textContent: d }),
    el('ol', {}, ...LICOES.map((nome, l) => {
      const id = `${i}-${l}`, n = progresso.licoes[id] ?? 0;
      return el('li', { className: id === prox ? 'atual' : feita(id) ? 'feita' : '' },
        el('button', { type: 'button', ariaLabel: `${d}, ${nome}: ${n} de 3 estrelas`, onclick: () => comecar(questoesDaLicao(QUESTOES, d, l), id) }, icone(ICONES[l])),
        el('span', { className: 'nome', textContent: nome }),
        el('span', { className: 'estrelas' }, ...mostrarEstrelas(n)),
        ...(id === prox ? [icone('siri', 'siri')] : []));
    })))));
  const h = ler('historico');
  $('#historico').hidden = !h.length;
  $('#historico ul').replaceChildren(...h.map((x) => el('li', { textContent: `${x.data}: ${x.acertos} de ${x.total}` })));
}

$('#continuar').addEventListener('click', () => {
  if (daTurma.length) return comecar(daTurma);
  const id = proxima();
  if (!id) return mostrar('simulado');
  const [d, l] = id.split('-').map(Number);
  comecar(questoesDaLicao(QUESTOES, DISCIPLINAS[d], l), id);
});

function comecar(questoes, id = null) {
  simulado = questoes; licao = id; respostas = []; atual = 0;
  mostrar('questao'); mostrarQuestao();
}

// ---- Simulado ----
const filtros = [...(daTurma.length ? ['Lista da turma'] : []), 'Todas', ...DISCIPLINAS];
$('#disciplinas').append(...filtros.map((d, i) =>
  el('label', {}, el('input', { type: 'radio', name: 'disciplina', value: d, checked: i === 0 }), d)));

$('#form-simulado').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target), disciplina = f.get('disciplina');
  comecar(disciplina === 'Lista da turma' ? daTurma : gerarSimulado([...QUESTOES, ...minhas], disciplina, Number(f.get('quantidade'))));
});

function mostrarQuestao() {
  const q = simulado[atual];
  respondida = false;
  $('#progresso-texto').textContent = `${q.disciplina}: questão ${atual + 1} de ${simulado.length}`;
  $('#questao').className = `cor-${DISCIPLINAS.indexOf(q.disciplina)}`;
  $('#painel').className = '';
  $('#progresso').max = simulado.length;
  $('#progresso').value = atual;
  $('#enunciado').textContent = q.enunciado;
  $('#alternativas').replaceChildren(...q.alternativas.map((a, i) =>
    el('label', {}, el('input', { type: 'radio', name: 'resposta', value: i, required: true }), el('strong', { textContent: LETRAS[i] }), a)));
  $('#correcao').replaceChildren();
  $('#avancar').textContent = 'Responder';
  $('#enunciado').focus();
}

$('#form-questao').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = simulado[atual];
  if (respondida) {
    atual++;
    if (atual < simulado.length) mostrarQuestao(); else mostrarResultado();
    return;
  }
  const r = Number(new FormData(e.target).get('resposta'));
  respostas.push(r);
  respondida = true;
  const rotulos = [...$('#alternativas').children];
  for (const x of rotulos) x.firstChild.disabled = true;
  rotulos[q.correta].classList.add('certa');
  if (r !== q.correta) rotulos[r].classList.add('errada');
  $('#painel').className = r === q.correta ? 'ok' : 'nao';
  $('#correcao').replaceChildren(
    el('p', { className: 'titulo', textContent: r === q.correta ? 'Resposta certa!' : `A resposta certa é a ${LETRAS[q.correta]}` }),
    el('p', { textContent: q.explicacao }));
  $('#progresso').value = atual + 1;
  $('#avancar').textContent = atual + 1 < simulado.length ? 'Continuar' : 'Ver resultado';
});

function mostrarResultado() {
  const r = corrigir(simulado, respostas), n = estrelas(r.acertos, r.total);
  const { ganhos, progresso: novo } = registrar(progresso, { ...r, licao }, hoje());
  progresso = novo;
  salvar('progresso', progresso);
  $('#estrelas').replaceChildren(...mostrarEstrelas(n), el('span', { className: 'so-leitor', textContent: `${n} de 3 estrelas` }));
  $('#nota').textContent = `Você acertou ${r.acertos} de ${r.total}`;
  $('#ganhos').textContent = `+${ganhos} pontos. ${n === 0 ? 'Releia as explicações e tente de novo: com metade dos acertos você conclui a lição.' : `Sequência de ${progresso.sequencia} ${progresso.sequencia === 1 ? 'dia' : 'dias'}.`}`;
  $('.festa').classList.toggle('triste', n === 0);
  $('#por-disciplina').replaceChildren(...Object.entries(r.porDisciplina).map(([d, v]) => {
    const li = barra(d, v.acertos, v.total, `${v.acertos} de ${v.total}`);
    li.className = `cor-${DISCIPLINAS.indexOf(d)}`;
    return li;
  }));
  salvar('historico', [{ data: new Date().toLocaleDateString('pt-BR'), acertos: r.acertos, total: r.total }, ...ler('historico')].slice(0, 5));
  $('#aviso-feedback').textContent = '';
  mostrar('resultado');
  $('#nota').focus({ preventScroll: true });
}

async function copiar(texto, aviso, mensagem) {
  try { await navigator.clipboard.writeText(texto); aviso.textContent = mensagem; }
  catch { aviso.textContent = `Copie manualmente: ${texto}`; }
}

$('#form-feedback').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const texto = `Avaliação do QuestionLab\nPerfil: ${f.get('perfil')}\nFacilidade de uso: ${f.get('facilidade')}\nAjuda nos estudos: ${f.get('utilidade')}\nComentário: ${f.get('comentario') || '-'}`;
  if (navigator.share) {
    try { await navigator.share({ text: texto }); $('#aviso-feedback').textContent = 'Obrigado pela avaliação!'; return; }
    catch (erro) { if (erro.name === 'AbortError') return; }
  }
  await copiar(texto, $('#aviso-feedback'), 'Avaliação copiada. Cole na conversa com quem enviou o site.');
});

// ---- Professor ----
$('#disciplina-professor').append(...DISCIPLINAS.map((d) => el('option', { textContent: d })));
$('#novas-alternativas').append(...LETRAS.map((l, i) => el('div', { className: 'nova' },
  el('input', { type: 'radio', name: 'correta', value: i, ariaLabel: `Alternativa ${l} é a correta` }),
  el('input', { type: 'text', name: 'alternativa', maxLength: 300, ariaLabel: `Texto da alternativa ${l}`, placeholder: `Alternativa ${l}` }))));

$('#form-professor').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const nova = {
    disciplina: f.get('disciplina'), enunciado: f.get('enunciado').trim(), explicacao: f.get('explicacao').trim(),
    alternativas: f.getAll('alternativa').map((a) => a.trim()), correta: f.has('correta') ? Number(f.get('correta')) : -1,
  };
  const erros = validarQuestao(nova);
  $('#erros').replaceChildren(...erros.map((x) => el('div', { textContent: x })));
  if (erros.length) return;
  minhas.push(nova);
  salvar('minhas', minhas);
  e.target.reset();
  mostrarLista();
  $('#aviso-lista').textContent = 'Questão adicionada.';
});

function mostrarLista() {
  $('#lista').replaceChildren(...minhas.map((q, i) => el('li', {}, q.enunciado,
    el('button', { type: 'button', textContent: 'Remover', ariaLabel: `Remover questão ${i + 1}`, onclick: () => { minhas.splice(i, 1); salvar('minhas', minhas); mostrarLista(); } }))));
  $('#copiar-link').disabled = !minhas.length;
}
$('#copiar-link').addEventListener('click', () =>
  copiar(`${location.origin}${location.pathname}#lista=${codificarLista(minhas)}`, $('#aviso-lista'), 'Link copiado. Envie para a turma.'));

mostrarLista();
mostrarProgresso();
