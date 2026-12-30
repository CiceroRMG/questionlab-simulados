import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTOES } from './questoes.js';
import * as l from './logica.js';

test('todas as questões do banco são válidas e não se repetem', () => {
  for (const q of QUESTOES) assert.deepEqual(l.validarQuestao(q), [], q.enunciado);
  assert.equal(new Set(QUESTOES.map((q) => q.enunciado)).size, QUESTOES.length);
});
test('questão incompleta ou repetida é rejeitada', () => {
  assert.ok(l.validarQuestao(null).length);
  assert.ok(l.validarQuestao({}).length >= 5);
  assert.ok(l.validarQuestao({ ...QUESTOES[0], alternativas: ['a', 'A', 'b', 'c'] }).length);
});
test('embaralhar as alternativas mantém a resposta certa', () => {
  for (const q of QUESTOES) {
    const e = l.embaralharAlternativas(q);
    assert.equal(e.alternativas[e.correta], q.alternativas[q.correta]);
  }
});
test('geradores sempre criam questões válidas (1000 sorteios cada)', () => {
  for (const g of l.GERADORES) for (let i = 0; i < 1000; i++) {
    const q = g(Math.random);
    assert.deepEqual(l.validarQuestao(q), [], JSON.stringify(q));
  }
});
test('gerador de juros simples e de ponto de equilíbrio: a resposta confere com o enunciado', () => {
  const num = (s) => Number(s.replace(/[^\d,]/g, '').replace(',', '.'));
  for (let i = 0; i < 1000; i++) {
    const j = l.GERADORES[0](Math.random), p = l.GERADORES[2](Math.random);
    const [, c, t, n] = j.enunciado.match(/capital de (.+?) rende.* (\d+)% ao mês.* em (\d+) meses/);
    assert.equal(num(j.alternativas[j.correta]), (num(c) * t * n) / 100);
    const [cf, pv, cv] = p.enunciado.match(/R\$\s[\d.]+,\d\d/g).map(num);
    assert.equal(num(p.alternativas[p.correta]), cf / (pv - cv));
  }
});
test('simulado respeita a disciplina e a quantidade', () => {
  const s = l.gerarSimulado(QUESTOES, 'Economia', 5);
  assert.equal(s.length, 5);
  assert.ok(s.every((q) => q.disciplina === 'Economia'));
  assert.equal(l.gerarSimulado(QUESTOES, 'Todas', 10).length, 10);
});
test('todas as lições da trilha têm questões da própria disciplina', () => {
  for (const d of l.DISCIPLINAS) for (const [n, tam] of [[0, 4], [1, 4], [2, 6]]) {
    const s = l.questoesDaLicao(QUESTOES, d, n);
    assert.equal(s.length, tam);
    assert.ok(s.every((q) => q.disciplina === d));
  }
});
test('pontos, estrelas e sequência de dias', () => {
  let p = l.lerProgresso(null), r = l.registrar(p, { acertos: 4, total: 4, licao: '0-0' }, '2026-12-30');
  assert.equal(r.ganhos, 45);
  assert.deepEqual(r.progresso, { pontos: 45, sequencia: 1, ultimoDia: '2026-12-30', licoes: { '0-0': 3 } });
  r = l.registrar(r.progresso, { acertos: 2, total: 4, licao: '0-0' }, '2026-12-31');
  assert.equal(r.progresso.sequencia, 2);
  assert.equal(r.progresso.licoes['0-0'], 3, 'refazer a lição não tira estrelas');
  assert.equal(l.registrar(r.progresso, { acertos: 1, total: 5 }, '2026-12-31').progresso.sequencia, 2);
  assert.equal(l.registrar(r.progresso, { acertos: 1, total: 5 }, '2027-01-01').progresso.sequencia, 3);
  assert.equal(l.sequenciaAtual(r.progresso, '2027-01-05'), 0);
  assert.deepEqual([0, 2, 3, 4].map((a) => l.estrelas(a, 4)), [0, 1, 2, 3]);
});
test('progresso salvo corrompido não quebra o site', () => {
  assert.deepEqual(l.lerProgresso({ pontos: -1, sequencia: 'x', ultimoDia: 3, licoes: { '<b>': 3, '0-1': 9, '1-1': 2 } }),
    { pontos: 0, sequencia: 0, ultimoDia: null, licoes: { '1-1': 2 } });
});
test('correção conta acertos por disciplina', () => {
  const s = [QUESTOES[0], QUESTOES[1], QUESTOES[8]];
  const r = l.corrigir(s, [0, 2, 0]);
  assert.equal(r.acertos, 2);
  assert.deepEqual(r.porDisciplina['Administração'], { acertos: 1, total: 2 });
});
test('lista do professor sobrevive ao link, com acentos', () => {
  const lista = [QUESTOES[1], QUESTOES[7]];
  assert.deepEqual(l.decodificarLista(l.codificarLista(lista)), lista);
});
test('link corrompido ou malicioso não quebra o site', () => {
  assert.deepEqual(l.decodificarLista('%%%'), []);
  assert.deepEqual(l.decodificarLista(l.codificarLista({ a: 1 })), []);
  assert.deepEqual(l.decodificarLista(l.codificarLista([{ enunciado: '<script>' }])), []);
});
