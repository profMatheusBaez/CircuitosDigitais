import test from 'node:test';
import assert from 'node:assert/strict';
import { novoPacote, fechar, contar, passoPronto, avancar, proximo, escrito, pergunta } from '../dist/circuitos/pacote.js';
import { MODULO_HEXDEC } from '../dist/circuitos/licoes-numeros2.js';

const jogar = (total, dez) => {
  const st = novoPacote(total, dez), vistos = []; let n = 0;
  while (st.passo !== 'fim') {
    assert.ok(n++ < 60, 'travou');
    if (!passoPronto(st)) { const i = proximo(st); assert.ok(st.passo === 'fechar' ? fechar(st, i) : contar(st, i)); }
    if (passoPronto(st)) { if (st.passo === 'contar') vistos.push([st.tam, ...st.conta]); avancar(st); }
  }
  return vistos;
};
test('de 16 a 80 figurinhas: a contagem forma o número da escola e o hexa', () => {
  for (let v = 16; v <= 80; v++) {
    const [d, h] = jogar(v, true);
    assert.equal(d[0], 10); assert.equal(d[1] * 10 + d[2], v); assert.equal(escrito(v, 10), String(v));
    assert.equal(h[0], 16); assert.equal(h[1] * 16 + h[2], v); assert.equal(escrito(v, 16), v.toString(16).toUpperCase());
    assert.equal(jogar(v, false).length, 1);
  }
});
test('um grupo incompleto não vira pacote, e não dá para contar demais', () => {
  const st = novoPacote(23, true);
  assert.equal(fechar(st, 2), false); assert.match(st.aviso, /só 3/); assert.equal(passoPronto(st), false);
  fechar(st, 0); fechar(st, 1); avancar(st);
  assert.equal(contar(st, 1), false); assert.ok(contar(st, 0)); assert.ok(contar(st, 0)); assert.equal(contar(st, 0), false);
  for (let k = 0; k < 3; k++) assert.ok(contar(st, 1));
  assert.equal(contar(st, 1), false);
  assert.equal(pergunta(st), '2 pacotes e 3 soltas: escreve 23.');
});
test('as telas de figurinhas da lição cabem na tela, e a primeira parte dos pacotes de 10', () => {
  const ts = MODULO_HEXDEC.fases.flatMap(f => f.telas).filter(t => t.tipo === 'pacote');
  assert.ok(ts.length >= 5); assert.ok(ts[0].dez); ts.forEach(t => jogar(t.total, t.dez));
});
