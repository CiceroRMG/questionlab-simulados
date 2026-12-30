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
test('geradores de matemática sempre criam questões válidas (1000 sorteios cada)', () => {
  for (const g of l.GERADORES) for (let i = 0; i < 1000; i++) {
    const q = g(Math.random);
    assert.deepEqual(l.validarQuestao(q), [], JSON.stringify(q));
  }
});
test('gerador de equações: a resposta satisfaz a equação', () => {
  for (let i = 0; i < 1000; i++) {
    const q = l.GERADORES[0](Math.random);
    const [a, b, c] = q.enunciado.match(/\d+/g).map(Number);
    assert.equal(a * Number(q.alternativas[q.correta]) + b, c);
  }
});
test('simulado respeita a disciplina e a quantidade', () => {
  const s = l.gerarSimulado(QUESTOES, 'Português', 5);
  assert.equal(s.length, 5);
  assert.ok(s.every((q) => q.disciplina === 'Português'));
  assert.equal(l.gerarSimulado(QUESTOES, 'Todas', 10).length, 10);
});
test('correção conta acertos por disciplina', () => {
  const s = [QUESTOES[0], QUESTOES[1], QUESTOES[5]];
  const r = l.corrigir(s, [0, 2, 0]);
  assert.equal(r.acertos, 2);
  assert.deepEqual(r.porDisciplina['Matemática'], { acertos: 1, total: 2 });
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
