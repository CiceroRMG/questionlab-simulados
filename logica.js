// Regras puras do simulado (sem DOM), testadas em logica.test.js.
export const DISCIPLINAS = ['Matemática', 'Português', 'Ciências da Natureza', 'Ciências Humanas'];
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
  return { disciplina: 'Matemática', enunciado, alternativas: valores.map(formato), correta: 0, explicacao, gerada: true };
}

const reais = (v) => `R$ ${v.toFixed(2).replace('.', ',')}`;

export const GERADORES = [
  (rnd) => {
    const a = inteiro(2, 9, rnd), x = inteiro(2, 12, rnd), b = inteiro(1, 20, rnd), c = a * x + b;
    return montar(`Qual é o valor de x na equação ${a}x + ${b} = ${c}?`, x, [x + 1, x - 1, c - b],
      `Subtraindo ${b} dos dois lados, ${a}x = ${c - b}. Dividindo por ${a}, x = ${x}.`);
  },
  (rnd) => {
    const preco = inteiro(4, 30, rnd) * 10, p = inteiro(1, 5, rnd) * 10, d = (preco * p) / 100;
    return montar(`Um produto de ${reais(preco)} está com ${p}% de desconto. Quanto custa com o desconto?`,
      preco - d, [d, preco + d, preco - d + 5], `${p}% de ${reais(preco)} é ${reais(d)}. ${reais(preco)} − ${reais(d)} = ${reais(preco - d)}.`, reais);
  },
  (rnd) => {
    const n = inteiro(2, 6, rnd), u = inteiro(3, 15, rnd), m = n + inteiro(2, 6, rnd);
    return montar(`Se ${n} cadernos custam ${reais(n * u)}, quanto custam ${m} cadernos iguais?`,
      m * u, [m * u - u, m * u + u, n * u + m], `Cada caderno custa ${reais(n * u)} ÷ ${n} = ${reais(u)}. Então ${m} × ${reais(u)} = ${reais(m * u)}.`, reais);
  },
  (rnd) => {
    const b = inteiro(2, 10, rnd) * 2, h = inteiro(3, 15, rnd), s = (b * h) / 2;
    return montar(`Qual é a área de um triângulo com base de ${b} cm e altura de ${h} cm?`,
      s, [b * h, b + h, s + b], `Área = base × altura ÷ 2 = ${b} × ${h} ÷ 2 = ${s} cm².`, (v) => `${v} cm²`);
  },
];

export function gerarSimulado(banco, disciplina, quantidade, rnd = Math.random) {
  const doFiltro = banco.filter((q) => disciplina === 'Todas' || q.disciplina === disciplina);
  const comMatematica = disciplina === 'Todas' || disciplina === 'Matemática';
  const geradas = comMatematica ? GERADORES.map((g) => g(rnd)) : [];
  return embaralhar([...doFiltro, ...geradas], rnd).slice(0, quantidade).map((q) => embaralharAlternativas(q, rnd));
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
