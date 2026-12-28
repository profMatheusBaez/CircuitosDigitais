import test from 'node:test';
import assert from 'node:assert/strict';
import { codigoCor, erroPainel, errada, ima, novoPainel, desenharPainel } from '../dist/circuitos/painel.js';
import { MODULO_HEX } from '../dist/circuitos/licoes-numeros.js';
import { MODULO_HEXBYTE } from '../dist/circuitos/licoes-numeros2.js';

test('o código da cor tem sempre 2 símbolos por luz', () => {
  assert.equal(codigoCor([0, 0, 0]), '000000'); assert.equal(codigoCor([255, 10, 128]), 'FF0A80');
});
test('o ímã para nos números redondos e não passa das pontas', () => {
  assert.equal(ima(-20), 0); assert.equal(ima(2), 0); assert.equal(ima(130), 128); assert.equal(ima(253), 255); assert.equal(ima(900), 255);
  assert.equal(ima(0x5A), 0x5A);
  for (let v = 0; v < 256; v++) assert.ok(ima(v) >= 0 && ima(v) <= 255);
});
test('a dica fala da primeira luz errada', () => {
  const st = novoPainel(); st.v = [0, 128, 255];
  assert.equal(errada(st, '00FFFF'), 1); assert.match(erroPainel(st, '00FFFF'), /2º par é do verde: precisa ser FF, e o seu está em 80/);
  st.v = [0, 255, 255]; assert.equal(errada(st, '00FFFF'), -1);
});
test('as lições usam o painel, e todo alvo é alcançável arrastando', () => {
  const ts = [MODULO_HEX, MODULO_HEXBYTE].flatMap(u => u.fases.flatMap(f => f.telas)).filter(t => t.tipo === 'painel');
  assert.equal(ts.length, 7);
  for (const t of ts) if (t.lamp) assert.match(t.alvo, /^(00|FF){3}$/); // lâmpada só vale 00 ou FF
  for (const t of ts) if (t.alvo) { assert.match(t.alvo, /^[0-9A-F]{6}$/); for (const p of t.alvo.match(/../g)) assert.equal(ima(parseInt(p, 16)), parseInt(p, 16)); }
  for (const pe of [true, false]) assert.match(desenharPainel(novoPainel(), { pe, clicavel: true }), /mao-fantasma/);
});
