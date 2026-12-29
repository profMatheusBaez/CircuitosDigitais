import test from 'node:test';
import assert from 'node:assert/strict';
import { novaViva, mexerViva, venceuViva, responderViva, esperaViva, andarViva, avancarViva, chegandoViva, chegarViva, entradasVistas, dicaViva, desenharViva, tabelaViva, entsDe, linhaDe } from '../dist/circuitos/viva.js';
import { MODULO_TAB3 } from '../dist/circuitos/licoes-tabela.js';

const telas = MODULO_TAB3.fases.flatMap(f => f.telas).filter(t => t.tipo === 'viva');

test('ida e volta entre linha e entradas', () => { for (let r = 0; r < 8; r++) assert.equal(linhaDe(entsDe(r, 3)), r); });

test('toda tela viva da lição chega ao fim seguindo a dica ou a regra', () => {
  assert.ok(telas.length >= 8);
  for (const t of telas) {
    const st = novaViva(t); let k = 0;
    assert.equal(venceuViva(t, st), false, 'a tela não pode começar vencida');
    while (!venceuViva(t, st)) {
      assert.ok(k++ < 60, 'a tela não termina');
      assert.match(desenharViva(t, st, { clicavel: true }), /^<svg/); assert.match(tabelaViva(t, st), /vtab/);
      if (t.modo === 'linha') { while (chegandoViva(t, st)) chegarViva(t, st); assert.ok(t.instr(st.ents) && t.porque(st.ents)); assert.ok(responderViva(t, st, t.f(st.ents))); avancarViva(t, st); }
      else if (t.modo === 'escrever') { assert.ok(t.porque(st.ents, st)); assert.ok(responderViva(t, st, entsDe(st.linha, t.n)[st.col])); if (st.mostra) avancarViva(t, st); }
      else if (t.modo === 'descobrir' && !esperaViva(t, st)) andarViva(t, st);
      else mexerViva(t, st, dicaViva(t, st));
    }
    if (t.modo !== 'mexer') assert.equal(st.prontas.size, 2 ** t.n);
  }
});

test('resposta errada não preenche a linha', () => {
  const t = telas.find(x => x.modo === 'linha'), st = novaViva(t), antes = st.prontas.size;
  while (chegandoViva(t, st)) chegarViva(t, st);
  assert.equal(responderViva(t, st, 1 - t.f(st.ents)), false);
  assert.equal(st.erro, true); assert.equal(st.prontas.size, antes); assert.equal(st.i, 0);
});

test('montar a tabela: linhas de cima para baixo, colunas da esquerda para a direita', () => {
  const t = telas.find(x => x.modo === 'descobrir'), st = novaViva(t), casas = [];
  while (!venceuViva(t, st)) {
    const antes = `${st.linha}${st.col}`;
    if (esperaViva(t, st)) { mexerViva(t, st, st.col); casas.push(antes); } else { andarViva(t, st); if (st.nova !== null) casas.push(antes); }
  }
  assert.deepEqual(casas, Array.from({ length: 32 }, (_, i) => `${i >> 2}${i % 4}`));
});

test('montar a tabela: coluna fora da vez não muda a cena', () => {
  const t = telas.find(x => x.modo === 'descobrir'), st = novaViva(t);
  while (!(st.linha === 1 && esperaViva(t, st))) esperaViva(t, st) ? mexerViva(t, st, st.col) : andarViva(t, st);
  assert.equal(st.col, 0); // na linha 001 só o voto do Caio muda, mas ela começa pela Ana
  assert.equal(mexerViva(t, st, 2), false); assert.equal(st.erro, true); assert.equal(st.col, 0);
  for (const k of [0, 1, 2]) assert.equal(mexerViva(t, st, k), true);
  assert.equal(st.erro, false); assert.deepEqual(st.ents, [0, 0, 1]);
});

test('modo linha: as entradas chegam uma a uma, da esquerda para a direita, e só depois o aluno responde', () => {
  const t = { modo: 'linha', n: 2, f: e => e[0] & e[1], dadas: [0], rot: ['A', 'B', 'saída'], cena: 'cinema' }, st = novaViva(t);
  assert.deepEqual(entradasVistas(t, st), [null, null]);
  assert.equal(responderViva(t, st, 0), false); assert.equal(st.erro, false); assert.equal(st.mostra, false); // cedo demais não conta como erro
  chegarViva(t, st); assert.deepEqual(entradasVistas(t, st), [0, null]); assert.equal(st.chegou, 0);
  chegarViva(t, st); assert.deepEqual(entradasVistas(t, st), [0, 1]); assert.equal(st.chegou, 1);
  assert.ok(!/vsai"><span class="bmini b/.test(tabelaViva(t, st).split('agora')[1].split('class="vl')[0])); // a resposta não aparece antes da hora
  assert.equal(responderViva(t, st, 0), true); assert.equal(st.mostra, true); assert.equal(st.chegou, 2);
  avancarViva(t, st); assert.equal(st.linha, 2); assert.deepEqual(entradasVistas(t, st), [null, null]);
});

test('as linhas já prontas ficam sempre no começo da tabela, para o aluno continuar para baixo', async () => {
  for (const arq of ['tabela', 'mux', 'somador', 'simplificar', 'verilog', 'nand', 'nand2', 'portas', 'buffer', 'tri']) for (const u of Object.values(await import(`../dist/circuitos/licoes-${arq}.js`))) for (const t of (u.fases || []).flatMap(f => f.telas)) {
    if (['viva', 'tabela'].includes(t.tipo) && t.dadas) assert.deepEqual([...t.dadas], t.dadas.map((_, i) => i), `${u.id}: ${t.ok}`);
  }
});

test('telas "traduz": todo símbolo certo está entre as opções', async () => {
  const L = await import('../dist/circuitos/licoes-tabela.js');
  for (const u of [L.MODULO_EXPR, L.MODULO_C2E, L.MODULO_E2C]) for (const f of u.fases) for (const t of f.telas) {
    if (t.tipo !== 'traduz') continue;
    for (const [, s] of t.frase) assert.ok(t.ops.includes(s), `${u.id}: falta ${s}`);
    assert.equal(new Set(t.ops).size, t.ops.length);
  }
});

test('módulo 6: pedidos chamados de gêmeos dão a mesma resposta em todos os jeitos', async () => {
  const L = await import('../dist/circuitos/licoes-simplificar.js');
  let vistos = 0;
  for (const u of [L.MODULO_GEMEOS, L.MODULO_REGRAS, L.MODULO_DEMORGAN]) for (const f of u.fases) for (const t of f.telas) {
    const ped = t.cenaOp?.pedidos; if (!ped || ped.length < 2 || /Não são/.test(t.ok)) continue;
    vistos++;
    for (let r = 0; r < 2 ** t.n; r++) { const e = entsDe(r, t.n); assert.equal(ped[0].f(e), ped[1].f(e), `${u.id}: ${ped[0].e} e ${ped[1].e}`); assert.equal(ped[0].f(e), t.f(e)); }
  }
  assert.ok(vistos >= 8);
  // no mapa, o grupo pedido é exatamente o conjunto de casas com 1
  for (const f of L.MODULO_KARNAUGH.fases) for (const t of f.telas) if (t.modo === 'agrupar') assert.deepEqual([...t.grupo].sort((a, b) => a - b), Array.from({ length: 2 ** t.n }, (_, r) => r).filter(r => t.f(entsDe(r, t.n))));
});

test('telas da calculadora: a solução usada pelo jogador automático vence a tela', async () => {
  const num = s => parseInt(s, 2);
  for (const arq of ['licoes-somador.js', 'licoes-mux.js']) for (const u of Object.values(await import('../dist/circuitos/' + arq))) for (const f of u.fases) for (const t of f.telas) {
    if (t.tipo !== 'calc') continue;
    const a = num(t.sol.a ?? t.a ?? '0'), c = num(t.sol.b ?? t.b ?? '0'), op = t.sol.op ?? t.op ?? 0;
    assert.ok(t.alvo({ a, b: c, r: a + c, op, mexeu: 1 }), t.instr);
    const a0 = num(t.a ?? '0'), b0 = num(t.b ?? '0');
    assert.ok(!t.alvo({ a: a0, b: b0, r: a0 + b0, op: t.op ?? 0, mexeu: 0 }), `já começa pronta: ${t.instr}`);
  }
});

test('NAND, fase 1: o aviso do cinto segue a NAND e as telas chegam ao fim', async () => {
  const { MODULO_NAND } = await import('../dist/circuitos/licoes-nand.js');
  const cintos = MODULO_NAND.fases[0].telas.filter(t => t.cena === 'cinto');
  assert.equal(cintos.length, 2);
  for (const t of cintos) {
    assert.deepEqual([0, 1, 2, 3].map(r => t.f(entsDe(r, 2))), [1, 1, 1, 0]);
    const st = novaViva(t); let k = 0;
    assert.equal(venceuViva(t, st), false);
    while (!venceuViva(t, st)) { assert.ok(k++ < 30); assert.match(desenharViva(t, st, { clicavel: true }), /aviso/); if (t.modo === 'descobrir' && !esperaViva(t, st)) andarViva(t, st); else mexerViva(t, st, dicaViva(t, st)); }
  }
});

test('NAND e NOR: o N é marcado e, com as mesmas entradas, a saída é sempre a invertida', async () => {
  const { pedacos } = await import('../dist/circuitos/inversa.js');
  assert.deepEqual(pedacos('a NAND e a NOR'), [['a ', ''], ['N', 'n'], ['AND e a ', ''], ['N', 'n'], ['OR', '']]);
  assert.deepEqual(pedacos('O N é de NOT'), [['O ', ''], ['N', 'n'], [' é de NOT', '']]);
  for (const t of ['OR', 'NOT', 'ANDNOR', 'NENHUMA', 'NORTE', 'XORTE']) assert.deepEqual(pedacos(t), [[t, '']]);
});

test('XOR e XNOR: o X tem cor própria, no nome e no "OU exclusivo", e o N da XNOR continua marcado', async () => {
  const { pedacos } = await import('../dist/circuitos/inversa.js');
  assert.deepEqual(pedacos('XNOR'), [['X', 'x'], ['N', 'n'], ['OR', '']]);
  assert.deepEqual(pedacos('PORTA XOR (OU exclusivo)'), [['PORTA ', ''], ['X', 'x'], ['OR (OU e', ''], ['x', 'x'], ['clusivo)', '']]);
});
