// A regra da tabela vira uma figurinha: ela aparece grande na cena, cola no quadro REGRA e espera o clique.
// O clique abre a regra num popup, com a condição acontecendo passo a passo; só então a tabela começa.
// Aqui ficam a frase e os passos de cada regra (sem tela, para poder ser testado) e os desenhos.
import { luva } from './luva.js';
import { COR } from './arte.js';
import { barraSvg } from './viva.js';

// ---------- frases ----------
// cada passo: [entradas, o que o aluno vê]. O último passo é sempre a condição da regra
const VOTOS = {
  porta: ['A porta do cinema só abre com dois ou mais votos “quero”.', [[[1, 0, 0], 'Só um amigo votou “quero”: a porta continua fechada.'], [[1, 1, 0], 'Dois amigos votaram “quero”: a porta abre!']]],
  ingresso: ['Eles só ganham o ingresso se os três votarem “quero”.', [[[1, 0, 0], 'A Ana votou “quero”. Faltam dois votos.'], [[1, 1, 0], 'A Bia também votou “quero”. Falta o voto do Caio.'], [[1, 1, 1], 'Os três votaram “quero”: eles ganharam o ingresso!']]],
  pipoca: ['Basta um amigo votar “quero” para eles comprarem a pipoca.', [[[0, 0, 0], 'Ninguém votou “quero”: eles ficam sem pipoca.'], [[1, 0, 0], 'Um amigo votou “quero”: eles compram a pipoca!']]],
};
const CENAS = {
  alarme: () => ['Com o alarme ligado, basta abrir a porta OU a janela.', [[[0, 1, 1], 'O alarme está desligado: mesmo com a casa aberta, a sirene não toca.'], [[1, 0, 0], 'Primeiro, o alarme ligado. Agora falta abrir a porta OU a janela.'], [[1, 1, 0], 'Só a porta abriu: já basta, a sirene toca!'], [[1, 0, 1], 'Só a janela abriu: também basta, a sirene toca!'], [[1, 1, 1], 'As duas abriram: a sirene também toca!']]],
  cinto: () => ['Se faltar um cinto, o aviso acende.', [[[1, 1], 'Os dois cintos estão presos: o aviso fica apagado.'], [[1, 0], 'O Caio soltou o cinto: o aviso acende!']]],
  chamada: () => ['Só dá para ouvir quando uma pessoa fala por vez.', [[[1, 1], 'Os dois falam juntos: não dá para ouvir ninguém.'], [[1, 0], 'Só a Ana fala: agora dá para ouvir!']]],
  tv: () => ['O controle escolhe qual aparelho aparece na tela.', [[[1, 0, 0], 'O controle está em 0: a tela mostra o videogame.'], [[1, 0, 1], 'O controle está em 1: a tela mostra a antena, que está desligada.'], [[0, 1, 1], 'A antena ligou: a imagem dela aparece na tela!']]],
  elevador: t => {
    const k = [0, 1, 2, 3].find(r => t.f([r >> 1, r & 1])), par = r => [r >> 1, r & 1], o = k ? k - 1 : 1, diz = r => `Os bits ${r >> 1} e ${r & 1} formam o número ${r}`;
    return [`A luz ${k} só acende quando os bits formam o número ${k}.`, [[par(o), `${diz(o)}: a luz ${k} fica apagada.`], [par(k), `${diz(k)}: a luz ${k} acende!`]]];
  },
  cofre: t => {
    const c = l => [...l, 0, 0].slice(0, t.n), fica = t.f(c([1])) === 1;
    return ['Duas moedas de 1 viram uma moeda de 2, que muda de casa.', fica
      ? [[c([1]), 'Uma moeda de 1: ela fica na casa do 1.'], [c([1, 1]), 'Duas moedas viram uma de 2 e mudam de casa: não fica nenhuma.'], ...(t.n > 2 ? [[[1, 1, 1], 'Três moedas: duas viram uma de 2 e uma fica!']] : [])]
      : [[c([1]), 'Uma moeda de 1: ela não muda de casa.'], [c([1, 1]), 'Duas moedas viram uma de 2: ela vai para a casa do 2!']]];
  },
};
const CONTAS = {
  'C + B': ['O portão abre com o controle OU com o botão da parede.', [[[0, 0], 'Ninguém pressionou nada: o portão fica fechado.'], [[1, 0], 'O controle foi pressionado: já basta, o portão abre!'], [[0, 1], 'O botão da parede foi pressionado: também basta, o portão abre!'], [[1, 1], 'Os dois foram pressionados: o portão também abre!']]],
  'L · ~S': ['O celular vibra com ligação E quando NÃO tem som.', [[[1, 1], 'Chegou uma ligação, mas o som está ligado: o celular não vibra.'], [[1, 0], 'Chegou uma ligação e está sem som: o celular vibra!']]],
  'L · S + A': ['O celular toca com ligação E som, OU com o alarme.', [[[1, 0, 0], 'Chegou uma ligação, mas está sem som: o celular não toca.'], [[1, 1, 0], 'Chegou uma ligação e o som está ligado: o celular toca!'], [[0, 0, 1], 'Deu a hora do alarme: o celular toca mesmo sem som!']]],
  '(C + B) · M': ['Com o motor ligado, basta o controle OU o botão.', [[[1, 0, 0], 'O motor está desligado: mesmo com o controle, o portão não abre.'], [[0, 0, 1], 'O motor ligou. Agora falta o controle OU o botão.'], [[1, 0, 1], 'Só o controle foi pressionado: já basta, o portão abre!'], [[0, 1, 1], 'Só o botão foi pressionado: também basta, o portão abre!']]],
  '~C + ~T': ['Falta peça sem o controle OU sem a TV.', [[[1, 1], 'Tem controle e tem TV: não falta nada.'], [[1, 0], 'Sem a TV, já falta peça para jogar!']]],
  '~P · ~S': ['A Bia só aceita a bandeja sem pão E sem suco.', [[[1, 0], 'A bandeja tem pão: a Bia recusa.'], [[0, 0], 'A bandeja está sem pão e sem suco: a Bia aceita!']]],
  'P + P · S': ['O lanche sai com pão, OU com pão E suco.', [[[0, 1], 'A bandeja tem só suco: o lanche não sai.'], [[1, 1], 'A bandeja tem pão e suco: o lanche sai!'], [[1, 0], 'A bandeja tem só pão: o lanche também sai!']]],
};
// tabelas de uma porta: a frase cabe em duas linhas na figurinha. L é "a luz" ou o nome da saída
const PORTAS = {
  and: L => [[`${L.A} só acende com`, 'as duas entradas em 1'], [[[1, 0], `Só uma entrada está em 1: ${L.a} fica apagad${L.x}.`], [[1, 1], `As duas entradas estão em 1: ${L.a} acende!`]]],
  or: L => [['Basta uma entrada em 1', `para ${L.a} acender`], [[[0, 0], `Nenhuma entrada está em 1: ${L.a} fica apagad${L.x}.`], [[1, 0], `Uma entrada está em 1: ${L.a} acende!`]]],
  xor: L => [[`${L.A} acende quando as`, 'entradas são diferentes'], [[[1, 1], `As entradas são iguais: ${L.a} fica apagad${L.x}.`], [[1, 0], `As entradas são diferentes: ${L.a} acende!`]]],
  xnor: L => [[`${L.A} acende quando as`, 'entradas são iguais'], [[[1, 0], `As entradas são diferentes: ${L.a} fica apagad${L.x}.`], [[1, 1], `As entradas são iguais: ${L.a} acende!`]]],
  nand: L => [[`${L.A} só apaga com`, 'as duas entradas em 1'], [[[1, 0], `Só uma entrada está em 1: ${L.a} continua aces${L.x}.`], [[1, 1], `As duas entradas estão em 1: ${L.a} apaga!`]]],
  nor: L => [[`${L.A} só acende com`, 'as duas entradas em 0'], [[[1, 0], `Uma entrada está em 1: ${L.a} fica apagad${L.x}.`], [[0, 0], `As duas entradas estão em 0: ${L.a} acende!`]]],
  buffer: () => [['A saída é sempre', 'igual à entrada'], [[[0], 'A entrada está em 0: a saída é 0.'], [[1], 'A entrada está em 1: a saída também é 1!']]],
  not: () => [['A saída é sempre', 'o contrário da entrada'], [[[1], 'A entrada está em 1: a saída é 0.'], [[0], 'A entrada está em 0: a saída é 1!']]],
  tri: () => [['O recado só passa', 'com o microfone em 1'], [[[0, 1], 'O microfone está em 0: o recado não passa e o fio fica livre.'], [[1, 1], 'O microfone está em 1: o recado passa pelo fio!']]],
};
export const linhasDaPorta = (porta, rot) => PORTAS[porta](rot === 'aviso' ? { A: 'O aviso', a: 'o aviso', x: 'o' } : { A: 'A luz', a: 'a luz', x: 'a' });
const semRegra = t => !['linha', 'escrever'].includes(t.modo);
// a frase e os passos da regra de uma tela; null quando a tela não tem tabela para preencher
export function regraDe(t) {
  if (semRegra(t)) return null;
  const [frase, passos] = t.porta ? linhasDaPorta(t.porta, t.rot[t.n]) : t.precisa ? VOTOS[t.premio] : CENAS[t.cena] ? CENAS[t.cena](t) : CONTAS[t.regra];
  return { frase: Array.isArray(frase) ? `${frase.join(' ')}.` : frase, passos: passos.map(([ents, fala]) => ({ ents, fala, sai: t.f(ents) })) };
}
// tempo de cada passo na tela: o bastante para ler a frase
export const tempoDe = passo => 1300 + passo.fala.length * 26;

// ---------- figurinha ----------
const tx = (x, y, t, tam, cor, anc = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anc}" style="font:900 ${tam}px var(--ui);fill:${cor}">${t}</text>`;
// enquanto o aluno preenche as saídas, um tracejado gira e brilha em volta dela ('gira')
// colada em (cx, cy). selo 'nova': aparece grande no meio da cena, desce e gruda; depois a seta pede o clique
export function figurinha(cx, cy, w, h, corpo, { selo, de = [0, -200], grande = 2.2, esc = 1 }) {
  const x = -w / 2, y = -h / 2, nova = selo === 'nova', dobra = 22;
  return `<g transform="translate(${cx},${cy}) scale(${esc})"><g class="corviva vadesivo${nova ? ' nova' : ''}" role="button" tabindex="0" aria-label="Abrir a regra da tabela" style="--dx:${de[0]}px;--dy:${de[1]}px;--g:${grande}">
    <g class="vadgira"><path d="M${x + 14},${y} H${-x - 14} a14,14 0 0 1 14,14 V${-y - dobra} L${-x - dobra},${-y} H${x + 14} a14,14 0 0 1 -14,-14 V${y + 14} a14,14 0 0 1 14,-14z" transform="translate(3,6)" fill="#1d2b4a" opacity=".28"/>
    <path d="M${x + 14},${y} H${-x - 14} a14,14 0 0 1 14,14 V${-y - dobra} L${-x - dobra},${-y} H${x + 14} a14,14 0 0 1 -14,-14 V${y + 14} a14,14 0 0 1 14,-14z" fill="#fff"/>
    <path d="M${x + 16},${y + 6} H${-x - 16} a10,10 0 0 1 10,10 V${-y - dobra - 2} L${-x - dobra - 2},${-y - 6} H${x + 16} a10,10 0 0 1 -10,-10 V${y + 16} a10,10 0 0 1 10,-10z" fill="#f3ebff"/>
    ${corpo}
    <path d="M${-x},${-y - dobra} L${-x - dobra},${-y} V${-y - dobra + 7} a7,7 0 0 1 7,-7z" fill="#d9c8f3" stroke="#b79ae6" stroke-width="1.5" stroke-linejoin="round"/>
    <g transform="translate(${-x - 9},${y + 9})"><circle r="15" fill="#8b4fd8" stroke="#fff" stroke-width="3"/><circle cx="-2" cy="-2" r="5.5" fill="none" stroke="#fff" stroke-width="3"/><path d="M2.5,2.5 l5,5" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>
    ${selo === 'gira' ? `<g class="vadgiro" style="--t:-${Date.now() % 24000}ms">${['fundo', 'risco'].map(c => `<rect class="${c}" x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="21" pathLength="240" fill="none"/>`).join('')}</g>` : ''}
    ${nova ? `<rect class="vadanel" x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 14}" rx="20" fill="none" stroke="#ffcc13" stroke-width="7"/><g class="vadmao" transform="translate(${w * 0.2},${h * 0.18})"><g><circle r="22" class="mao-anel"/>${luva()}</g></g>` : ''}</g></g></g>`;
}
// a figurinha das tabelas com circuito: só a frase
export const textoRegra = (linhas, w, h) => { const tam = Math.min(20, (w - 34) / (Math.max(...linhas.map(l => l.length)) * 0.56)); return `<rect x="-40" y="${-h / 2 - 9}" width="80" height="20" rx="10" fill="#8b4fd8"/>${tx(0, -h / 2 + 6, 'REGRA', 13, '#fff')}` + linhas.map((l, i) => tx(0, (i ? 27 : 3) + (h > 80 ? 0 : -2), l, tam, '#5b2ea6')).join(''); };

// ---------- popup ----------
export const PREMIO = {
  porta: '<rect x="-15" y="-20" width="30" height="40" rx="4" fill="#8e3148"/><rect x="-10" y="-15" width="20" height="35" rx="2" fill="#ffe9a8"/><circle cx="6" cy="4" r="2.5" fill="#8e3148"/>',
  ingresso: '<path d="M-22,-14 H22 V-5 a5,5 0 0 0 0,10 V14 H-22 V5 a5,5 0 0 0 0,-10z" fill="#ffcc13" stroke="#d97a00" stroke-width="2.5"/><path d="M0,-9 l2.8,5.8 6.4,.9 -4.6,4.5 1.1,6.3 -5.7,-3 -5.7,3 1.1,-6.3 -4.6,-4.5 6.4,-.9z" fill="#d97a00"/>',
  pipoca: '<g fill="#fff3c4" stroke="#e0a800" stroke-width="2"><circle cx="-9" cy="-9" r="7"/><circle cx="9" cy="-9" r="7"/><circle cx="0" cy="-14" r="8"/></g><path d="M-16,-6 H16 L11,20 H-11z" fill="#fff" stroke="#c43b56" stroke-width="2.5"/><path d="M-8,-5 L-5.5,19 H-1.5 L-2,-5z M8,-5 L5.5,19 H1.5 L2,-5z" fill="#c43b56"/>',
};
const RAIOS = `<g class="vpraios">${Array.from({ length: 12 }, (_, i) => `<path d="M0,-58 L-7,-88 H7z" fill="#ffcc13" transform="rotate(${i * 30})"/>`).join('')}</g>`;
const seta = y => `<path d="M160,${y} v20" stroke="#8b4fd8" stroke-width="9"/><path d="M160,${y + 38} l-19,-20 h38z" fill="#8b4fd8"/>`;
const bit = (x, y, v, lado, novo) => `<g transform="translate(${x},${y})"><g class="${novo ? 'vchega' : ''}"><rect x="${-lado / 2}" y="${-lado / 2}" width="${lado}" height="${lado}" rx="${lado / 4}" fill="${v === null ? '#fff' : v === 'Z' ? '#7b8896' : v ? COR.um : COR.zero}" ${v === null ? 'stroke="#9fb6cc" stroke-width="3" stroke-dasharray="7 5"' : ''}/>${tx(0, lado * 0.2, v === null ? '?' : v, lado * 0.58, v === null ? '#7b8896' : '#fff')}</g></g>`;
// ao lado da cena, a mesma regra em peças: os votos (ou os bits) em cima, a seta e, embaixo, o que acontece
// no celular (deitado), as peças ficam em linha
export function painelRegra(t, passo, antes, fim, deitado = false) {
  const ents = passo ? passo.ents : Array(t.n).fill(0), sai = passo ? passo.sai : null, mudou = k => !!passo && (!antes || antes.ents[k] !== ents[k]);
  const setaLado = x => `<g transform="translate(${x},75) rotate(-90) translate(-160,-20)">${seta(0)}</g>`, raios = e => (fim ? `<g transform="scale(${e})">${RAIOS}</g>` : '');
  let c, larg = 320, alt = 352;
  if (t.cena === 'alarme') { // duas condições, uma em cada quadro: o alarme ligado E uma das duas aberta (ou as duas)
    const [a, b, d] = passo ? ents : [null, null, null], ok1 = a === 1, ok2 = b === 1 || d === 1, cor = '#8b4fd8';
    const quadro = (x, y, w, h, z, fundo, ok, corpo) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${fundo}" stroke="${z}" stroke-width="4"/>${corpo}${passo ? `<g transform="translate(${x + w - 4},${y + 6})"><g class="vchega"><circle r="17" fill="${ok ? '#148a32' : '#7b8896'}" stroke="#fff" stroke-width="3"/><path d="${ok ? 'M-7,0 l5,6 9,-11' : 'M-5,-5 L5,5 M5,-5 L-5,5'}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g>` : ''}`;
    const alarme = (x, y) => quadro(x, y, 118, 104, cor, '#e6d8fa', ok1, bit(x + 59, y + 42, a, 60, mudou(0)) + tx(x + 59, y + 94, 'alarme', 20, cor));
    const casa = (x, y) => quadro(x, y, 216, 104, '#2f80ed', '#e8f1ff', ok2, bit(x + 50, y + 42, b, 60, mudou(1)) + tx(x + 108, y + 51, 'OU', 25, '#5b2ea6') + bit(x + 166, y + 42, d, 60, mudou(2)) + tx(x + 50, y + 94, 'porta', 20, '#2f80ed') + tx(x + 166, y + 94, 'janela', 20, '#2f80ed'));
    const sirene = (x, y, l) => `<g transform="translate(${x},${y})">${passo && sai ? `<g transform="scale(${l / 105})">${RAIOS}</g>` : ''}<g class="${passo && sai ? 'vpganha' : ''}">${bit(0, 0, sai, l, false)}</g></g>${tx(x, y + l * 0.92 + 4, 'sirene', 20, '#148a32')}`;
    c = deitado ? alarme(8, 24) + tx(147, 88, 'E', 30, '#5b2ea6') + casa(168, 24) + `<g transform="translate(0,1)">${setaLado(404)}</g>` + sirene(506, 72, 62) : alarme(101, 12) + tx(160, 145, 'E', 30, '#5b2ea6') + casa(52, 158) + `<g transform="translate(64,109) scale(.6)">${seta(264)}</g>` + sirene(160, 340, 62);
    return `<svg viewBox="0 0 ${deitado ? '568 150' : '320 406'}" class="vppecas" role="img" aria-label="regra em peças">${c}</svg>`;
  }
  if (t.precisa) {
    const n = t.precisa, quer = ents.reduce((s, v) => s + v, 0), tinha = antes ? antes.ents.reduce((s, v) => s + v, 0) : 0, vao = 104, x0 = deitado ? 52 : 160 - (n - 1) * vao / 2 - (t.ouMais ? 18 : 0), y0 = deitado ? 66 : 62, fx = x0 + (n - 1) * vao + (t.ouMais ? 90 : 56);
    c = Array.from({ length: n }, (_, k) => { const on = k < quer; return `<g transform="translate(${x0 + k * vao},${y0})"><g class="${on && k >= tinha ? 'vpsobe' : ''}"><rect x="-5" y="18" width="10" height="44" rx="4" fill="#b98a5e"/><rect x="-48" y="-28" width="96" height="50" rx="12" fill="${on ? COR.um : '#fff'}" stroke="${on ? '#fff' : COR.um}" stroke-width="3" ${on ? '' : 'stroke-dasharray="7 5"'}/>${tx(0, 6, 'QUERO', 24, on ? '#fff' : '#b35c00')}</g></g>`; }).join('') + (t.ouMais ? tx(x0 + (n - 1) * vao + 66, y0 + 12, '+', 44, '#b35c00') : '')
      + (deitado ? setaLado(fx + 18) : seta(142)) + `<g transform="translate(${deitado ? `${fx + 110},75` : '160,262'})">${raios(deitado ? 0.82 : 1)}<g class="${fim ? 'vpganha' : ''}" ${sai ? '' : 'opacity=".28" style="filter:grayscale(1)"'}><g transform="scale(${t.premio === 'ingresso' ? 2.5 : 2.4})">${PREMIO[t.premio]}</g></g></g>`;
    if (deitado) { larg = fx + 186; alt = 150; }
  } else {
    const vao = 100, x0 = deitado ? 50 : 160 - (t.n - 1) * vao / 2, conta = t.regra && t.conta && passo ? t.conta(ents) : '', nome = r => (r.length > 9 ? 17 : 21), y0 = deitado ? 56 : 44, fx = t.n * vao, lc = deitado && conta ? conta.length * 15 + 16 : 0, sx = deitado ? fx + lc + 100 : 160, sy = deitado ? 62 : 252;
    c = ents.map((v, k) => bit(x0 + k * vao, y0, passo ? v : null, 70, mudou(k)) + tx(x0 + k * vao, y0 + 60, (t.nomes || t.rot)[k], nome((t.nomes || t.rot)[k]), '#2f80ed')).join('')
      + (deitado ? (conta ? tx(fx + lc / 2, 72, conta, 28, '#5b2ea6') : '') + `<g transform="translate(0,-13)">${setaLado(fx + lc + 8)}</g>` : conta ? tx(160, 137, conta, 30, '#5b2ea6') + seta(143) : seta(130)) + `<g transform="translate(${sx},${sy})">${raios(deitado ? 0.66 : 0.8)}<g class="${fim ? 'vpganha' : ''}">${bit(0, 0, sai, deitado ? 70 : 84, false)}</g></g>` + tx(sx, deitado ? 136 : 342, t.rot[t.n], 21, '#148a32');
    if (deitado) { larg = sx + 70; alt = 146; }
  }
  return `<svg viewBox="0 0 ${larg} ${alt}" class="vppecas" role="img" aria-label="regra em peças">${c}</svg>`;
}
export const tituloRegra = (t, r) => `${r.frase}${t.regra && !t.regraTxt ? ` <b class="corviva vpconta"><svg viewBox="0 0 ${t.regra.replace(/~/g, '').length * 17 + 24} 40" aria-label="${t.regra}">${tx((t.regra.replace(/~/g, '').length * 17 + 24) / 2, 30, barraSvg(t.regra), 28, '#5b2ea6')}</svg></b>` : ''}`;
