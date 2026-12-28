// Pensar com a porta: o raciocínio de cada porta num slider guiado, um passo por vez.
// Toda porta tem uma pergunta de SIM (1) ou NÃO (0). Porta com bolinha: esconde a bolinha, responde a
// porta que sobrou e só no fim a bolinha volta e inverte. Duas portas seguidas: uma de cada vez.
// Aqui ficam só as contas e os textos (roda no Node, tests/pensar.test.mjs); o desenho é o do micro.js.

export const PORTAS = {
  not: { sobra: '', inverte: true, pergunta: 'a entrada é 1?', f: a => a },
  buffer: { pergunta: 'a entrada é 1?', f: a => a },
  and: { pergunta: 'as DUAS entradas são 1?', f: (a, b) => a & b },
  or: { pergunta: 'ALGUMA entrada é 1?', f: (a, b) => a | b },
  xor: { pergunta: 'as entradas são DIFERENTES?', f: (a, b) => a ^ b },
  nand: { sobra: 'AND', inverte: true, pergunta: 'as DUAS entradas são 1?', f: (a, b) => a & b },
  nor: { sobra: 'OR', inverte: true, pergunta: 'ALGUMA entrada é 1?', f: (a, b) => a | b },
  xnor: { sobra: 'XOR', inverte: true, pergunta: 'as entradas são DIFERENTES?', f: (a, b) => a ^ b },
  tri: { pergunta: 'a chave FALAR está em 1?', f: (a, b) => b },
};
const NOMES = { not: 'NOT', buffer: 'BUFFER', and: 'AND', or: 'OR', xor: 'XOR', nand: 'NAND', nor: 'NOR', xnor: 'XNOR', tri: 'TRI-STATE' };
const maiuscula = s => s[0].toUpperCase() + s.slice(1);
export const tipoDe = n => (n.tipo === 'porta' ? n.porta : n.tipo);
const ehPorta = n => tipoDe(n) in PORTAS;
const duasEntradas = t => t !== 'not' && t !== 'buffer';
const fioEm = (circ, id, k) => circ.fios.find(f => f[1] === id && (f[2] || 0) === k);

// só circuitos de portas, com tudo ligado, e no máximo três portas (senão o slider fica comprido demais)
export function daParaPensar(circ) {
  if (!circ || !circ.nos.every(n => ehPorta(n) || ['chave', 'luz', 'visor'].includes(n.tipo))) return false;
  const ps = circ.nos.filter(ehPorta);
  return ps.length > 0 && ps.length <= 3 && ps.every(n => fioEm(circ, n.id, 0) && (!duasEntradas(tipoDe(n)) || fioEm(circ, n.id, 1)));
}
// cópia do circuito pronta para o slider: ganha a luz que faltar e, com uma porta só, a porta fica maior
export function preparar(original) {
  const circ = JSON.parse(JSON.stringify(original)), ps = circ.nos.filter(ehPorta);
  if (!circ.nos.some(n => n.tipo === 'luz' || n.tipo === 'visor')) {
    const fim = ps.filter(n => !circ.fios.some(f => f[0] === n.id)).at(-1);
    circ.nos.push({ id: '_luz', tipo: 'luz', x: 750, y: fim.y, rotulo: 'luz' }); circ.fios.push([fim.id, '_luz']);
  }
  if (ps.length === 1 && ps[0].tipo !== 'tri' && ps[0].y === 190) ps[0].s = 1.55;
  return circ;
}
// as portas na ordem em que o sinal passa: a que já recebeu tudo vem antes
function emOrdem(circ) {
  const falta = circ.nos.filter(ehPorta).sort((a, b) => a.x - b.x || a.y - b.y), r = [];
  while (falta.length) { const i = falta.findIndex(n => !circ.fios.some(f => f[1] === n.id && falta.some(m => m.id === f[0]))); r.push(...falta.splice(Math.max(0, i), 1)); }
  return r;
}
export function novoPensar(circ) {
  const val = {}, portas = []; circ.nos.filter(n => n.tipo === 'chave').forEach(n => { val[n.id] = n.v; });
  const ordem = emOrdem(circ), tipos = ordem.map(tipoDe);
  ordem.forEach((n, i) => {
    const t = tipos[i], P = PORTAS[t], [a, b] = [0, 1].map(k => { const f = fioEm(circ, n.id, k); return f ? val[f[0]] : 0; });
    const sim = P.f(a, b), base = t === 'tri' ? (sim ? a : 'Z') : sim, sai = P.inverte ? 1 - base : base; val[n.id] = sai;
    const iguais = tipos.filter(x => x === t).length, nome = NOMES[t];
    portas.push({ id: n.id, tipo: t, P, a, b, sim, base, sai, nome, qual: ordem.length < 2 ? '' : iguais > 1 ? `${tipos.slice(0, i + 1).filter(x => x === t).length}ª ${nome}: ` : `${nome}: ` });
  });
  const passos = [], frase = (g, s) => (g.qual ? g.qual + s : maiuscula(s));
  for (const g of portas) {
    if (g.P.inverte) passos.push({ tipo: 'esconde', g, txt: frase(g, g.P.sobra ? `esconda a bolinha. Vai sobrar uma ${g.P.sobra}.` : 'esconda a bolinha. Vai sobrar uma peça que só repete.') });
    passos.push({ tipo: 'pergunta', g, txt: frase(g, g.P.pergunta), certo: g.sim });
    if (g.P.inverte) passos.push({ tipo: 'inverte', g, txt: `A bolinha volta e INVERTE. O ${g.base} vira...`, certo: g.sai });
  }
  passos.push({ tipo: 'fim' });
  return { circ, portas, passos, k: 0, max: 0, errou: false, dica: false, anima: null };
}
export const passoAtual = ps => ps.passos[ps.k];
export const acabou = ps => passoAtual(ps).tipo === 'fim';
function adiante(ps) { ps.anima = passoAtual(ps); ps.k++; ps.max = Math.max(ps.max, ps.k); ps.dica = false; }
export function responderPasso(ps, v) { // a resposta certa anda o slider; a errada mostra a dica
  if (v === passoAtual(ps).certo) { adiante(ps); return true; }
  ps.errou = true; ps.dica = true; return false;
}
export function andar(ps, d) { // setas: voltar sempre pode; para a frente, só até onde o aluno já pensou
  if (d < 0) { if (!ps.k) return false; ps.k--; ps.dica = false; ps.anima = null; return true; }
  if (acabou(ps) || (ps.k >= ps.max && passoAtual(ps).tipo !== 'esconde')) return false;
  adiante(ps); return true;
}
export function irPara(ps, k) { if (k > ps.max) return false; ps.k = k; ps.dica = false; ps.anima = null; return true; }
export function titulo(ps, ajuda) {
  const p = passoAtual(ps), g = ps.portas.at(-1);
  if (ps.dica) return p.tipo === 'inverte' ? `Inverter é trocar pelo outro. O ${p.g.base} vira...` : `${p.txt} Olhe os números que ENTRAM.`;
  if (p.tipo !== 'fim') return p.txt;
  if (ajuda) return ps.circ.nos.filter(n => n.tipo === 'luz').length > 1 ? 'Pronto! Agora responda a pergunta.' : `Saiu ${g.sai} da porta. Agora responda a pergunta!`;
  if (g.sai === 'Z') return 'Resposta NÃO: não sai 0 nem 1. O fio fica livre (Z).';
  if (g.tipo === 'tri') return `Resposta SIM: o recado ${g.sai} passa.`;
  if (ps.portas.length > 1) return `Pronto! Uma porta de cada vez: saiu ${g.sai}.`;
  if (g.P.inverte) return `${g.base} virou ${g.sai}: a luz ${g.sai ? 'acende!' : 'fica apagada.'}`;
  return g.sai ? 'Resposta SIM: sai 1. A luz acende!' : 'Resposta NÃO: sai 0. A luz fica apagada.';
}
// como cada porta aparece agora no desenho
export function aparencia(ps) {
  const r = {}, p = passoAtual(ps), passou = (tipo, g) => ps.passos.some((x, i) => x.tipo === tipo && x.g === g && i < ps.k);
  for (const g of ps.portas) {
    const pronta = passou('pergunta', g) && (!g.P.inverte || passou('inverte', g)), agora = p.g === g;
    r[g.id] = { pronta, agora, longe: !!p.g && !agora, pisca: agora && ps.dica && p.tipo === 'pergunta', coberta: agora && p.tipo === 'pergunta' && !!g.P.inverte, chama: agora && (p.tipo === 'esconde' || p.tipo === 'inverte'),
      dentro: passou('pergunta', g) && !pronta ? g.base : null, base: g.base, tipo: g.tipo, a: g.a, b: g.b, anima: ps.anima && ps.anima.g === g ? ps.anima.tipo : null };
  }
  return r;
}
export const opcoes = ps => ({ esconde: [['ESCONDER', null]], pergunta: [['SIM', 1], ['NÃO', 0]], inverte: [['0', 0], ['1', 1]] }[passoAtual(ps).tipo] || []);

const bit = v => `<i class="psb ${v === 1 ? 'um' : v === 'Z' ? 'z' : ''}">${v}</i>`;
export function guia(ps) { // uma parada por passo; depois de respondida, ela guarda a resposta
  const li = ps.passos.map((p, i) => {
    const feito = i < ps.max, varias = ps.portas.length > 1;
    const tx = p.tipo === 'esconde' ? (varias ? p.g.qual.replace(': ', '') : 'Esconda') : p.tipo === 'pergunta' ? (feito ? `${p.g.sim ? 'SIM' : 'NÃO'} ${bit(p.g.base)}` : 'Responda') : p.tipo === 'inverte' ? `<em>${feito ? `Inverteu</em> ${bit(p.g.sai)}` : 'Inverta</em>'}` : 'Saída';
    return `<li class="${i < ps.k ? 'foi' : i === ps.k ? 'aqui' : ''}"><button type="button" data-ps="${i}" ${i > ps.max ? 'disabled' : ''}${i === ps.k ? ' aria-current="step"' : ''} aria-label="Passo ${i + 1} de ${ps.passos.length}"><span class="pspt"></span><span class="pstx">${tx}</span></button></li>`;
  }).join('');
  const seta = (d, dis, nome, s) => `<button type="button" class="psvez" data-psd="${d}" aria-label="${nome}" ${dis ? 'disabled' : ''}>${s}</button>`;
  return `<div class="psguia">${seta(-1, !ps.k, 'Passo anterior', '◀')}<ol>${li}</ol>${seta(1, acabou(ps), 'Próximo passo', '▶')}</div>`;
}
