import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULO_BUFFER } from '../dist/circuitos/licoes-buffer.js';
import { MODULO_TRI } from '../dist/circuitos/licoes-tri.js';
import { MODULO_C2E } from '../dist/circuitos/licoes-tabela.js';
import { novaViva, mexerViva, venceuViva, responderViva, certaViva, avancarViva, dicaViva } from '../dist/circuitos/viva.js';

const telas = u => u.fases.flatMap(f => f.telas);

test('BUFFER e Tri-state seguem as 5 fases da trilha', () => {
  for (const u of [MODULO_BUFFER, MODULO_TRI]) assert.deepEqual(u.fases.map(f => f.nome), ['Conheça', 'Faça igual', 'Varie', 'Sem ajuda', 'Desafio']);
});

test('tabela do BUFFER repete a entrada e a da NOT inverte', () => {
  const [buf, not] = telas(MODULO_BUFFER).filter(t => t.tipo === 'tabela');
  assert.deepEqual([0, 1].map(v => buf.f([v])), [0, 1]); assert.deepEqual([0, 1].map(v => not.f([v])), [1, 0]);
});

test('tabela da Tri-state: falar em 0 dá Z, falar em 1 copia o recado', () => {
  const t = telas(MODULO_TRI).find(x => x.tipo === 'tabela');
  assert.deepEqual([[0, 0], [0, 1], [1, 0], [1, 1]].map(t.f), ['Z', 'Z', 0, 1]);
});

test('os fios pedidos usam peças que existem e ainda não estão ligados', () => {
  for (const t of [...telas(MODULO_BUFFER), ...telas(MODULO_TRI)].filter(x => x.tipo === 'montar')) for (const [a, b, k = 0] of t.alvoFios) {
    for (const id of [a, b]) assert.ok(t.circ.nos.some(n => n.id === id), `${t.instr}: falta ${id}`);
    assert.ok(!t.circ.fios.some(f => f[0] === a && f[1] === b && (f[2] || 0) === k), `${t.instr}: já ligado`);
  }
});

test('as cenas do rádio chegam ao fim', () => {
  for (const t of telas(MODULO_TRI).filter(x => x.tipo === 'viva')) {
    const st = novaViva(t); let k = 0;
    while (!venceuViva(t, st)) { assert.ok(k++ < 30); if (t.modo === 'mexer') mexerViva(t, st, dicaViva(t, st)); else { responderViva(t, st, certaViva(t, st)); if (st.cheia || st.mostra) avancarViva(t, st); } }
  }
});

test('o Módulo 5 ensina o símbolo ⊕ da XOR', () => { assert.match(JSON.stringify(telas(MODULO_C2E)), /⊕/); });

test('o fio que cresce: a força cai, só falha no fim, e a peça no meio ainda recebe um 1', async () => {
  const { VOLTS_FIO, cenaFio } = await import('../dist/circuitos/cena-sinal.js');
  assert.ok(VOLTS_FIO.every((v, i) => !i || v < VOLTS_FIO[i - 1]));
  assert.ok(VOLTS_FIO.slice(0, -1).every(v => v > 2)); assert.ok(VOLTS_FIO.at(-1) < 2 && VOLTS_FIO.at(-1) > 0.8);
  assert.match(cenaFio(0, 0, { n: 3 }), /1,4 volts/); assert.match(cenaFio(0, 0, { n: 3, rep: 1 }), /2,4 volts/);
});
