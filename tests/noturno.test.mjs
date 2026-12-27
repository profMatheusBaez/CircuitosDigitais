import { test } from 'node:test';
import assert from 'node:assert/strict';
// o módulo mexe na página ao carregar; aqui basta um documento de mentira
globalThis.document = { documentElement: { dataset: {} }, querySelector: () => null, addEventListener() {} };
globalThis.addEventListener = () => {};
const { lerCor, escurecer, legivel, contraste, botaoTema } = await import('../dist/noturno.js');
const cor = h => { const n = parseInt(h.slice(1), 16); return lerCor(`rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`); };

test('o site abre no modo claro e o botão oferece o noturno', () => assert.match(botaoTema(), /Modo noturno/));
test('cartões e zonas claras ficam escuros o bastante para letra branca', () => {
  for (const h of ['#ffffff', '#e8f1ff', '#f1ecfb', '#e1f9e9', '#fff1dd', '#ffe3ee']) assert.ok(contraste(escurecer(cor(h)), cor('#ffffff')) > 7, h);
});
test('texto escuro fica legível sobre qualquer zona escurecida', () => {
  for (const f of ['#ffffff', '#f1ecfb', '#e1f9e9']) for (const t of ['#103765', '#52749b', '#8b4fd8', '#148a32', '#c2185b']) { const z = escurecer(cor(f)); assert.ok(contraste(legivel(cor(t), z, 4.6), z) >= 4.6, f + t); }
});
test('laranja (1) e amarelo já são legíveis no escuro e não mudam', () => {
  for (const t of ['#ff8a00', '#ffcc13']) { const c = cor(t); assert.equal(legivel(c, escurecer(cor('#ffffff')), 4.6), c); }
});
