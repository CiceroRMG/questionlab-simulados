// Regras puras do simulado (sem DOM), testadas em logica.test.js.
export const DISCIPLINAS = ['Administração', 'Economia', 'Administração Pública', 'Métodos Quantitativos'];
export const LETRAS = ['A', 'B', 'C', 'D'];
const MAX_LISTA = 50;

export function validarQuestao(q) {
  if (typeof q !== 'object' || q === null) return ['Questão inválida.'];
  const erros = [];
  const texto = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.length <= max;
  if (!DISCIPLINAS.includes(q.disciplina)) erros.push('Escolha uma disciplina da lista.');
  if (!texto(q.enunciado, 10, 1000)) erros.push('O enunciado precisa ter entre 10 e 1000 caracteres.');
  if (!texto(q.explicacao, 10, 1000)) erros.push('A explicação precisa ter entre 10 e 1000 caracteres.');
  const alts = q.alternativas;
  if (!Array.isArray(alts) || alts.length !== 4 || !alts.every((a) => texto(a, 1, 300))) {
    erros.push('Preencha as quatro alternativas.');
  } else if (new Set(alts.map((a) => a.trim().toLowerCase())).size !== 4) {
    erros.push('As alternativas não podem se repetir.');
  }
  if (!Number.isInteger(q.correta) || q.correta < 0 || q.correta > 3) erros.push('Marque a alternativa correta.');
  return erros;
}

export function embaralhar(lista, rnd = Math.random) {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function embaralharAlternativas(q, rnd = Math.random) {
  const ordem = embaralhar([0, 1, 2, 3], rnd);
  return { ...q, alternativas: ordem.map((i) => q.alternativas[i]), correta: ordem.indexOf(q.correta) };
}

const inteiro = (min, max, rnd) => min + Math.floor(rnd() * (max - min + 1));

function montar(enunciado, certa, erradas, explicacao, formato = String) {
  const valores = [...new Set([certa, ...erradas.filter((v) => v > 0)])].slice(0, 4);
  for (let n = 1; valores.length < 4; n++) if (!valores.includes(certa + n)) valores.push(certa + n);
  return { disciplina: 'Métodos Quantitativos', enunciado, alternativas: valores.map(formato), correta: 0, explicacao, gerada: true };
}

const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const decimos = (v) => (v / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1 });

export const GERADORES = [
  (rnd) => {
    const c = inteiro(2, 20, rnd) * 1000, i = inteiro(1, 5, rnd), n = inteiro(3, 12, rnd), j = (c * i * n) / 100;
    return montar(`Um capital de ${reais(c)} rende juros simples de ${i}% ao mês. Quanto rende de juros em ${n} meses?`,
      j, [c + j, j / n, (c * i * (n + 1)) / 100], `J = C × i × n = ${reais(c)} × ${i}% × ${n} = ${reais(j)}.`, reais);
  },
  (rnd) => {
    const c = inteiro(1, 9, rnd) * 1000, i = inteiro(1, 2, rnd) * 10, m = (c * (100 + i) ** 2) / 10000, s = (c * (100 + 2 * i)) / 100;
    return montar(`Você aplica ${reais(c)} a juros compostos de ${i}% ao ano. Qual é o montante após 2 anos?`,
      m, [s, (c * (100 + i)) / 100, m - c], `M = C × (1 + i)² = ${reais(c)} × ${decimos(10 + i / 10)}² = ${reais(m)}. Com juros simples, seriam ${reais(s)}.`, reais);
  },
  (rnd) => {
    const cv = inteiro(5, 30, rnd), mc = inteiro(4, 20, rnd), un = inteiro(5, 40, rnd) * 10, cf = mc * un, pv = cv + mc;
    return montar(`Uma empresa tem custo fixo de ${reais(cf)}, preço de venda de ${reais(pv)} e custo variável de ${reais(cv)} por unidade. Qual é o ponto de equilíbrio?`,
      un, [Math.round(cf / pv), Math.round(cf / cv), un + 10], `A margem de contribuição é ${reais(pv)} − ${reais(cv)} = ${reais(mc)}. Então ${reais(cf)} ÷ ${reais(mc)} = ${un} unidades.`, (v) => `${v} unidades`);
  },
  (rnd) => {
    const a = inteiro(4, 7, rnd), b = a + inteiro(1, 3, rnd), m = 4 * a + 6 * b;
    return montar(`Um estudante tirou ${a} na prova de peso 4 e ${b} na prova de peso 6. Qual é a média ponderada?`,
      m, [5 * (a + b), 6 * a + 4 * b, 10 * b], `(${a} × 4 + ${b} × 6) ÷ (4 + 6) = ${m} ÷ 10 = ${decimos(m)}.`, decimos);
  },
];

// Trilha: cada disciplina tem duas lições de 4 questões fixas e um desafio sorteado.
export const LICOES = ['Fundamentos', 'Aprofundamento', 'Desafio'];

export function questoesDaLicao(banco, disciplina, licao, rnd = Math.random) {
  const daDisciplina = banco.filter((q) => q.disciplina === disciplina);
  if (licao === 2) return gerarSimulado(banco, disciplina, 6, rnd);
  return embaralhar(daDisciplina.slice(licao * 4, licao * 4 + 4), rnd).map((q) => embaralharAlternativas(q, rnd));
}

export function gerarSimulado(banco, disciplina, quantidade, rnd = Math.random) {
  const doFiltro = banco.filter((q) => disciplina === 'Todas' || q.disciplina === disciplina);
  const comGeradas = disciplina === 'Todas' || disciplina === 'Métodos Quantitativos';
  const geradas = comGeradas ? GERADORES.map((g) => g(rnd)) : [];
  return embaralhar([...doFiltro, ...geradas], rnd).slice(0, quantidade).map((q) => embaralharAlternativas(q, rnd));
}

export const estrelas = (acertos, total) => {
  const p = acertos / total;
  return p === 1 ? 3 : p >= 0.75 ? 2 : p >= 0.5 ? 1 : 0;
};

const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export const sequenciaAtual = (p, hoje) => (p.ultimoDia && diasEntre(p.ultimoDia, hoje) <= 1 ? p.sequencia : 0);

export function lerProgresso(v) {
  const n = (x) => (Number.isInteger(x) && x >= 0 ? x : 0);
  const licoes = Object.fromEntries(Object.entries(v?.licoes ?? {}).filter(([k, e]) => /^\d-\d$/.test(k) && [0, 1, 2, 3].includes(e)));
  return { pontos: n(v?.pontos), sequencia: n(v?.sequencia), ultimoDia: /^\d{4}-\d\d-\d\d$/.test(v?.ultimoDia) ? v.ultimoDia : null, licoes };
}

export function registrar(p, { acertos, total, licao }, hoje) {
  const ganhos = acertos * 10 + (acertos === total ? 5 : 0);
  const sequencia = p.ultimoDia === hoje ? p.sequencia : sequenciaAtual(p, hoje) + 1;
  const licoes = licao ? { ...p.licoes, [licao]: Math.max(p.licoes[licao] ?? 0, estrelas(acertos, total)) } : p.licoes;
  return { ganhos, progresso: { pontos: p.pontos + ganhos, sequencia, ultimoDia: hoje, licoes } };
}

export function corrigir(questoes, respostas) {
  const porDisciplina = {};
  let acertos = 0;
  questoes.forEach((q, i) => {
    const d = (porDisciplina[q.disciplina] ??= { acertos: 0, total: 0 });
    d.total++;
    if (respostas[i] === q.correta) { d.acertos++; acertos++; }
  });
  return { acertos, total: questoes.length, porDisciplina };
}

// A lista do professor viaja dentro do próprio link: não há servidor nem coleta de dados.
export function codificarLista(lista) {
  const bytes = new TextEncoder().encode(JSON.stringify(lista));
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

export function decodificarLista(codigo) {
  try {
    const bin = atob(codigo.replaceAll('-', '+').replaceAll('_', '/'));
    const lista = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!Array.isArray(lista)) return [];
    return lista.slice(0, MAX_LISTA).filter((q) => validarQuestao(q).length === 0);
  } catch {
    return [];
  }
}
