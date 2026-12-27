import test from 'node:test';
import assert from 'node:assert/strict';
import { novoPacote, fechar, mexer, passoPronto, avancar, proximo, hexaDe, acesoEm } from '../dist/circuitos/pacote.js';
import { MODULO_HEXDEC } from '../dist/circuitos/licoes-numeros2.js';

const jogar = total => {
  const st = novoPacote(total); let n = 0;
  while (st.passo !== 'fim') {
    assert.ok(n++ < 20, 'travou');
    if (!passoPronto(st)) { const i = proximo(st); assert.ok(st.passo === 'fechar' ? fechar(st, i) : mexer(st, i)); }
    if (passoPronto(st)) avancar(st);
  }
  return st;
};
test('de 16 a 80 figurinhas: pacotes, soltas e lâmpadas formam o hexa certo', () => {
  for (let v = 16; v <= 80; v++) {
    const st = jogar(v);
    assert.equal(acesoEm(st, 'pac') * 16 + acesoEm(st, 'sol'), v);
    assert.equal(hexaDe(st), v.toString(16).toUpperCase());
  }
});
test('um grupo incompleto não vira pacote', () => {
  const st = novoPacote(20);
  assert.equal(fechar(st, 1), false); assert.match(st.aviso, /só 4/); assert.equal(st.passo, 'fechar'); assert.equal(passoPronto(st), false);
});
test('as telas de figurinhas da lição cabem na tela', () => {
  const ts = MODULO_HEXDEC.fases.flatMap(f => f.telas).filter(t => t.tipo === 'pacote');
  assert.ok(ts.length >= 5); ts.forEach(t => jogar(t.total));
});
