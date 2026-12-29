import test from 'node:test';
import assert from 'node:assert/strict';
import { novaViva, mexerViva, venceuViva, responderViva, certaViva, colunasViva, instrColuna, PASSOS_CONTAR, tabelaContar, avancarViva, dicaViva, desenharViva, tabelaViva, entsDe, linhaDe } from '../dist/circuitos/viva.js';
import { regraDe } from '../dist/circuitos/regra-viva.js';
import { MODULO_TAB3 } from '../dist/circuitos/licoes-tabela.js';

const telas = MODULO_TAB3.fases.flatMap(f => f.telas).filter(t => t.tipo === 'viva');

test('ida e volta entre linha e entradas', () => { for (let r = 0; r < 8; r++) assert.equal(linhaDe(entsDe(r, 3)), r); });

// monta as colunas das entradas até chegar na saída (ou no fim)
const montar = (t, st, ver = () => {}) => { let k = 0; while (colunasViva(st)) { assert.ok(k++ < 60); ver(st); assert.ok(responderViva(t, st, certaViva(t, st))); if (st.cheia) avancarViva(t, st); } return k; };

test('toda tela viva da lição chega ao fim seguindo a dica ou a regra', () => {
  assert.ok(telas.length >= 8);
  for (const t of telas) {
    const st = novaViva(t); let k = 0;
    assert.equal(venceuViva(t, st), false, 'a tela não pode começar vencida');
    while (!venceuViva(t, st)) {
      assert.ok(k++ < 60, 'a tela não termina');
      if (t.modo === 'contar') { assert.equal(st.linha, k - 1); assert.ok(PASSOS_CONTAR[st.linha]); assert.match(tabelaContar(t, st), /vtab/); assert.ok(responderViva(t, st, 1)); continue; }
      assert.match(desenharViva(t, st, { clicavel: true }), /^<svg/); assert.match(tabelaViva(t, st), /vtab/);
      if (t.modo === 'mexer') { mexerViva(t, st, dicaViva(t, st)); continue; }
      if (colunasViva(st)) assert.ok(instrColuna(t, st)); else assert.ok(t.instr(st.ents) && t.porque(st.ents));
      assert.ok(responderViva(t, st, certaViva(t, st))); if (st.cheia || st.mostra) avancarViva(t, st);
    }
    if (t.modo === 'contar') assert.equal(k, 7); else if (t.modo !== 'mexer') assert.equal(st.prontas.size, 2 ** t.n);
  }
});

test('entradas: uma coluna por vez, da direita para a esquerda, cada casa com o seu clique', () => {
  const t = telas.find(x => x.modo === 'linha'), st = novaViva(t), passos = [];
  montar(t, st, () => passos.push(`${st.col}${st.casa}${certaViva(t, st)}`));
  assert.deepEqual(passos, ['01010101', '00110011', '00001111'].flatMap((c, i) => [...c].map((v, r) => `${2 - i}${r}${v}`)));
  assert.equal(st.linha, (t.dadas || []).length); assert.deepEqual(st.ents, entsDe(st.linha, 3)); // depois, a saída: a primeira linha sem resposta
});

test('entradas: o valor errado não preenche nada e a mensagem explica o ritmo da coluna', () => {
  const t = telas.find(x => x.modo === 'linha'), st = novaViva(t);
  assert.equal(responderViva(t, st, 1), false); assert.equal(st.erro, true); assert.equal(st.casa, 0); assert.match(instrColuna(t, st), /começa com 0/);
  while (st.col === 2) { responderViva(t, st, certaViva(t, st)); if (st.cheia) avancarViva(t, st); }
  assert.ok(responderViva(t, st, 0)); assert.equal(responderViva(t, st, 1), false); assert.match(instrColuna(t, st), /0 aparece 2 vezes/);
  assert.ok(responderViva(t, st, 0)); assert.equal(responderViva(t, st, 0), false); assert.match(instrColuna(t, st), /Agora vem o 1/);
});

test('saída: resposta errada não preenche a linha; a certa anda para baixo', () => {
  const t = { modo: 'linha', n: 2, f: e => e[0] & e[1], dadas: [0], rot: ['A', 'B', 'saída'], cena: 'cinema' }, st = novaViva(t);
  assert.equal(st.prontas.size, 0); montar(t, st); assert.deepEqual([...st.prontas], [0]); assert.equal(st.linha, 1);
  assert.equal(responderViva(t, st, 1), false); assert.equal(st.erro, true); assert.equal(st.prontas.size, 1);
  assert.ok(!/vsai"><span class="bmini b/.test(tabelaViva(t, st).split('agora')[1].split('class="vl')[0])); // a resposta não aparece antes da hora
  assert.equal(responderViva(t, st, 0), true); assert.equal(st.mostra, true); assert.equal(responderViva(t, st, 0), false);
  avancarViva(t, st); assert.equal(st.linha, 2); assert.equal(st.mostra, false);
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
    for (const [, s, , pronto] of t.frase) assert.ok(pronto || t.ops.includes(s), `${u.id}: falta ${s}`);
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
    while (!venceuViva(t, st)) { assert.ok(k++ < 30); assert.match(desenharViva(t, st, { clicavel: true }), /aviso/); if (t.modo === 'mexer') mexerViva(t, st, dicaViva(t, st)); else { assert.ok(responderViva(t, st, certaViva(t, st))); if (st.cheia || st.mostra) avancarViva(t, st); } }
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

test('toda tabela tem a regra na figurinha: frase inteira e passos que terminam na condição', async () => {
  const { regraDe, linhasDaPorta, painelRegra } = await import('../dist/circuitos/regra-viva.js'), fs = await import('node:fs');
  let n = 0;
  for (const a of fs.readdirSync('dist/circuitos').filter(x => /^licoes-/.test(x))) for (const u of Object.values(await import(`../dist/circuitos/${a}`))) if (u && u.fases) for (const t of u.fases.flatMap(f => f.telas)) {
    if (t.tipo === 'tabela') { assert.ok(linhasDaPorta(t.porta)[1].length, `${u.id}: porta ${t.porta} sem regra`); n++; continue; }
    if (t.tipo !== 'viva' || t.modo === 'contar') continue;
    const r = regraDe(t); if (!['linha', 'escrever'].includes(t.modo)) { assert.equal(r, null); continue; }
    n++; assert.match(r.frase, /^[A-ZÉ].*\.$/, u.id); assert.ok(r.passos.length >= 2, u.id);
    for (const p of r.passos) { assert.equal(p.ents.length, t.n, u.id); assert.equal(p.sai, t.f(p.ents)); assert.match(p.fala, /[.!]$/); assert.ok(p.fala.length <= 72, p.fala); if (/ acende!| toca!| sai!| aceita!| abre!/.test(p.fala)) assert.equal(p.sai, 1, p.fala); if (/apagada|recusa|dorme|quieta|continua fechada/.test(p.fala)) assert.equal(p.sai, 0, p.fala); }
    assert.ok(painelRegra(t, r.passos.at(-1), r.passos.at(-2), true).includes('vpraios'));
  }
  assert.ok(n > 25);
});

test('o tracejado gira em volta da regra só enquanto faltam saídas', () => {
  const t = telas.find(x => x.modo === 'linha'), st = novaViva(t); st.selo = 'lida'; let giros = 0;
  for (let k = 0; k < 99 && !venceuViva(t, st); k++) {
    const svg = desenharViva(t, st); assert.equal(svg.includes('vadgiro'), !colunasViva(st)); giros += svg.includes('vadgiro');
    responderViva(t, st, certaViva(t, st)); if (!colunasViva(st) || st.cheia) avancarViva(t, st);
  }
  assert.equal(giros, 2 ** t.n - (t.dadas || []).length); assert.ok(!desenharViva(t, st).includes('vadgiro'));
});

test('nenhuma tela com tabela fica sem saída: ou tem a figurinha da regra, ou o aluno testa todos os jeitos', async () => {
  const { readdirSync } = await import('node:fs'), pasta = new URL('../dist/circuitos/', import.meta.url);
  let achou = 0;
  for (const arq of readdirSync(pasta).filter(a => /^licoes-/.test(a))) for (const u of Object.values(await import(new URL(arq, pasta)))) for (const f of (u && u.fases) || []) for (const t of f.telas.filter(x => x.tipo === 'viva')) {
    const onde = `${u.id}, ${f.nome}: ${t.instr}`;
    assert.ok(['mexer', 'descobrir', 'linha', 'escrever', 'contar'].includes(t.modo), onde);
    if (novaViva(t).selo) assert.ok(regraDe(t), `sem figurinha em ${onde}`);
    if (t.modo !== 'descobrir') continue;
    const st = novaViva(t); let k = 0; achou++;
    assert.equal(venceuViva(t, st), false, onde);
    while (!venceuViva(t, st)) { assert.ok(k++ < 10, onde); mexerViva(t, st, dicaViva(t, st)); }
    assert.equal(st.prontas.size, 2 ** t.n, onde);
  }
  assert.ok(achou >= 9);
});

test('porta lógica nunca é chamada de "peça" nas telas (rigor técnico)', async () => {
  const { readdirSync, readFileSync } = await import('node:fs'), pasta = new URL('../dist/circuitos/', import.meta.url);
  for (const arq of readdirSync(pasta).filter(a => a.endsWith('.js'))) assert.doesNotMatch(readFileSync(new URL(arq, pasta), 'utf8'), /\bpeças? (AND|OR|NOT|NAND|NOR|XOR|XNOR|BUFFER|TRI)\b/, arq);
});

test('todos os desenhos de passagem (cena para símbolo) são montados sem erro', async () => {
  const m = await import('../dist/circuitos/ponte-simbolo.js');
  for (const cel of [false, true]) {
    for (const k of [1, 2, 3]) for (const f of [m.quebraBarra, m.contaPartes]) assert.match(f(k, cel), /</);
    for (const k of [1, 2]) for (const f of [m.viraBolinha, m.contaParenteses]) assert.match(f(k, cel), /</);
    assert.match(m.gradeLinha(cel), /</);
  }
  assert.match(m.mesmaIdeia([['a', ['x', 'y']], ['b', ['z', 'w']]]), /</);
});
