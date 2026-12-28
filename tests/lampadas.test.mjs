import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { inicioLamp, contaPacotes } from '../dist/circuitos/lampadas.js';

const dir = new URL('../dist/circuitos/', import.meta.url);
const telas = [];
for (const f of readdirSync(dir).filter(f => f.startsWith('licoes-'))) {
  for (const [nome, m] of Object.entries(await import(new URL(f, dir)))) {
    if (nome.startsWith('MODULO')) for (const fase of m.fases) for (const t of fase.telas) telas.push(t);
  }
}
const valor = l => l.reduce((s, v) => s * 2 + v, 0);

test('toda tela de lâmpadas tem resposta possível e não começa pronta', () => {
  const lamp = telas.filter(t => t.tipo === 'lampadas');
  assert.ok(lamp.length > 80);
  for (const t of lamp) {
    assert.ok(t.alvo >= 0 && t.alvo < 2 ** t.bits, t.instr);
    assert.equal(valor(inicioLamp(t)), t.acesas || 0, t.instr);
    assert.notEqual(t.acesas || 0, t.alvo, t.instr);
    assert.ok(t.ok && t.erro, t.instr);
    if (/^(Aqui está|Já entraram|Esta é)/.test(t.instr)) assert.ok(t.acesas > 0, `${t.instr} tem de começar com luzes acesas`);
  }
});

// a única exceção manda procurar a linha errada numa tabela que está na tela
test('nenhuma pergunta pede para escolher um código de bits pronto', () => {
  const bits = telas.filter(t => t.tipo === 'escolha' && t.figura !== 'taberro' && t.ops.every(([rot, fig]) => fig === 'txt' && /^[01]{2,}$/.test(rot)));
  assert.deepEqual(bits.map(t => t.instr), []);
});

test('pacotes de 16: o hexa e a conta batem', () => {
  for (let v = 0; v < 256; v++) {
    const c = contaPacotes(inicioLamp({ bits: 8, acesas: v }));
    assert.equal(c.pac * 16 + c.sol, v); assert.equal(c.total, v);
    assert.equal(c.hexa.join(''), v.toString(16).toUpperCase().padStart(2, '0'));
  }
});
