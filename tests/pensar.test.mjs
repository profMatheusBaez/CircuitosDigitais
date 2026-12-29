import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTAS, daParaPensar, preparar, novoPensar, passoAtual, acabou, responderPasso, andar, irPara, aparencia, titulo } from '../dist/circuitos/pensar.js';
import { pedacos } from '../dist/circuitos/inversa.js';

const ch = (id, v) => ({ id, tipo: 'chave', x: 150, y: 110, v, rotulo: id });
const uma = (t, a, b) => { const so = t === 'not' || t === 'buffer'; return { nos: [ch('a', a), ...(so ? [] : [ch('b', b)]), { id: 'g', x: 450, y: 190, ...(so || t === 'tri' ? { tipo: t } : { tipo: 'porta', porta: t }) }], fios: [['a', 'g', 0], ...(so ? [] : [['b', 'g', 1]])] }; };
const VERDADE = { not: a => 1 - a, buffer: a => a, and: (a, b) => a & b, or: (a, b) => a | b, xor: (a, b) => a ^ b, nand: (a, b) => 1 - (a & b), nor: (a, b) => 1 - (a | b), xnor: (a, b) => 1 - (a ^ b), tri: (a, b) => (b ? a : 'Z') };
function resolver(ps) { let n = 0; while (!acabou(ps)) { assert.ok(n++ < 20); const p = passoAtual(ps); if (p.tipo === 'esconde') assert.ok(andar(ps, 1)); else assert.ok(responderPasso(ps, p.certo)); } return ps; }

test('o raciocínio de toda porta chega na tabela verdade', () => {
  assert.deepEqual(Object.keys(PORTAS).sort(), Object.keys(VERDADE).sort());
  for (const t in VERDADE) for (const a of [0, 1]) for (const b of [0, 1]) assert.equal(resolver(novoPensar(preparar(uma(t, a, b)))).portas[0].sai, VERDADE[t](a, b), `${t} ${a}${b}`);
});

test('porta com bolinha: esconde, pergunta e só no fim inverte', () => {
  for (const t of ['not', 'nand', 'nor', 'xnor']) assert.deepEqual(novoPensar(uma(t, 1, 0)).passos.map(p => p.tipo), ['esconde', 'pergunta', 'inverte', 'fim']);
  for (const t of ['buffer', 'and', 'or', 'xor', 'tri']) assert.deepEqual(novoPensar(uma(t, 1, 0)).passos.map(p => p.tipo), ['pergunta', 'fim']);
});

test('duas NAND seguidas: uma porta por vez, na ordem do sinal', () => {
  const N = (id, x) => ({ id, tipo: 'porta', porta: 'nand', x, y: 190 });
  const ps = novoPensar(preparar({ nos: [ch('a', 1), ch('b', 0), N('g2', 530), N('g1', 380)], fios: [['a', 'g1', 0], ['b', 'g1', 1], ['g1', 'g2', 0], ['g1', 'g2', 1]] }));
  assert.deepEqual(ps.portas.map(g => [g.id, g.sai]), [['g1', 1], ['g2', 0]]);
  assert.match(ps.passos[3].txt, /^2ª NAND: /); resolver(ps);
});

test('a resposta não aparece antes da hora e errar não anda o slider', () => {
  const ps = novoPensar(preparar(uma('nand', 1, 0))); andar(ps, 1);
  assert.equal(andar(ps, 1), false); assert.equal(responderPasso(ps, 1), false); assert.equal(ps.k, 1); assert.ok(ps.errou); assert.match(titulo(ps), /ENTRAM/);
  assert.deepEqual([aparencia(ps).g.pronta, aparencia(ps).g.dentro, aparencia(ps).g.coberta], [false, null, true]);
  responderPasso(ps, 0); assert.deepEqual([aparencia(ps).g.pronta, aparencia(ps).g.dentro], [false, 0]);
  responderPasso(ps, 1); assert.ok(aparencia(ps).g.pronta);
  assert.ok(irPara(ps, 0)); assert.ok(andar(ps, 1)); assert.ok(andar(ps, 1), 'o que já foi pensado pode ser revisto');
});

test('só entra circuito de portas com tudo ligado', () => {
  assert.ok(daParaPensar(uma('and', 1, 1))); assert.ok(!daParaPensar({ ...uma('and', 1, 1), fios: [['a', 'g', 0]] }));
  assert.ok(!daParaPensar({ nos: [ch('a', 1), { id: 'm', tipo: 'bloco', bloco: 'mux' }], fios: [] })); assert.ok(!daParaPensar(null));
});

test('o N que inverte também fica separado na XNOR', () => { assert.deepEqual(pedacos('a XNOR'), [['a ', ''], ['X', 'x'], ['N', 'n'], ['OR', '']]); assert.deepEqual(pedacos('XOR e NOR'), [['X', 'x'], ['OR e ', ''], ['N', 'n'], ['OR', '']]); });
