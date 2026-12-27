import test from 'node:test';
import assert from 'node:assert/strict';
import { novaFalta, testar, certaFalta, responderFalta } from '../dist/circuitos/falta.js';
import { MODULO_SUB } from '../dist/circuitos/licoes-numeros2.js';

const valor = bits => bits.reduce((s, v) => s * 2 + v, 0);

test('toda subtração de até 6 bits chega ao resultado certo, com uma só resposta por coluna', () => {
  for (let n = 1; n <= 6; n++) for (let a = 0; a < 2 ** n; a++) for (let b = 0; b <= a; b++) {
    const st = novaFalta(a, b, n);
    while (st.j >= 0) {
      assert.equal([0, 1].filter(x => testar(st, x).serve).length, 1);
      // na última coluna não pode sobrar vai 1
      if (st.j === 0) assert.ok(testar(st, certaFalta(st)).total <= 1);
      assert.ok(responderFalta(st, certaFalta(st)));
    }
    assert.equal(valor(st.falta), a - b, `${a} − ${b}`);
  }
});

test('110 − 011: vai 1 duas vezes e falta 011', () => {
  const st = novaFalta(6, 3, 3);
  assert.equal(testar(st, 1).texto, '10'); responderFalta(st, 1); assert.deepEqual(st.vai, [0, 1, 0]);
  assert.equal(testar(st, 1).texto, '11'); responderFalta(st, 1); assert.deepEqual(st.vai, [1, 1, 0]);
  responderFalta(st, 0); assert.deepEqual(st.falta, [0, 1, 1]); assert.equal(certaFalta(st), null);
});

test('resposta errada não avança a conta', () => {
  const st = novaFalta(2, 1, 2);
  assert.equal(responderFalta(st, 0), false);
  assert.equal(st.erro, true); assert.equal(st.j, 1); assert.deepEqual(st.falta, [null, null]);
  assert.equal(responderFalta(st, 1), true); assert.equal(st.erro, false);
});

test('as contas da lição de subtrair são válidas', () => {
  const contas = MODULO_SUB.fases.flatMap(f => f.telas).filter(t => t.tipo === 'falta');
  assert.ok(contas.length >= 10);
  contas.forEach(t => novaFalta(t.a, t.b, t.n));
});
