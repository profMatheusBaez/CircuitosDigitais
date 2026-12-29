// A passagem da cena para os símbolos: a conta fica SEMPRE embaixo da cena viva, cada letra embaixo da coisa que ela representa.
// nomes → letras → × ou + (a conta da escola) → o sinal da expressão. O aluno mexe na cena e vê a conta mudar.
import { COR, simbolo } from './arte.js';
const tx = (x, y, t, tam, cor = COR.texto) => `<text x="${x}" y="${y}" text-anchor="middle" style="font:900 ${tam}px var(--ui);fill:${cor}">${t}</text>`;
const ROXO = '#5b2ea6', AZUL = '#2f80ed';
const seta = (x, y) => `<path d="M${x},${y} v24" stroke="#8b4fd8" stroke-width="7"/><path d="M${x},${y + 40} l-14,-18 h28z" fill="#8b4fd8"/>`;
const bit = (x, y, v, l = 46) => (v === null || v === undefined ? `<rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" rx="12" fill="#fff" stroke="#148a32" stroke-width="3" stroke-dasharray="7 5"/>${tx(x, y + l * 0.22, '?', l * 0.6, '#148a32')}` : `<rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" rx="12" fill="${v ? COR.um : COR.zero}"/>${tx(x, y + l * 0.22, v, l * 0.62, '#fff')}`);
// t.ponte: { porta: 'and', nomes: ['ligação', 'som'], letras: true, sinal: '×', falas: ['não toca', 'toca'] }; xs: onde está cada coisa na cena
export const ALTO_CONTA = 556;
export function faixaConta({ porta, nomes, letras, sinal, falas }, xs, ents, sai) {
  const um = nomes.length === 1, fim = n => (/ \w$/.test(n) ? n.slice(-1) : n[0].toUpperCase()), PORTA = `porta ${porta.toUpperCase()}`, E = { and: 'E', or: 'OU', xor: 'XOR', not: 'NÃO' }[porta];
  const sobe = (x, y) => `<path d="M${x},${y} v-9" stroke="#8b4fd8" stroke-width="5"/>`;
  let c = `<rect y="340" width="640" height="${ALTO_CONTA - 340}" fill="#fff"/><path d="M0,341 H640" stroke="#d6e2ee" stroke-width="3"/>`;
  nomes.forEach((n, k) => {
    const x = xs[k];
    c += sobe(x, 356);
    if (letras) c += `<rect x="${x - 34}" y="356" width="68" height="62" rx="16" fill="#f3ebff" stroke="#8b4fd8" stroke-width="4"/>${tx(x, 402, fim(n), 44, ROXO)}${tx(x, 440, n, 20)}`;
    else { const ult = / \w$/.test(n), marca = q => `<tspan style="fill:#8b4fd8;font-size:30px">${q}</tspan>`; c += `<rect x="${x - 70}" y="356" width="140" height="62" rx="16" fill="#f3ebff" stroke="#8b4fd8" stroke-width="4"/>${tx(x, 396, ult ? n.slice(0, -1) + marca(n.slice(-1)) : marca(n[0].toUpperCase()) + n.slice(1), 24)}`; }
  });
  // no meio, a porta de verdade; quando o sinal chega, os dois ficam lado a lado
  const icone = (x, e) => `<g transform="translate(${x},386) scale(${e})">${simbolo(porta, AZUL)}</g>${tx(x, 440, PORTA, 20, AZUL)}`;
  const novo = t => `<g class="vchega"><rect x="${um ? 336 : 340}" y="354" width="68" height="66" rx="16" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>${um ? `${tx(370, 408, 'S', 42, ROXO)}<path d="M352,368 H388" stroke="${AZUL}" stroke-width="7" stroke-linecap="round"/>` : tx(374, t === '·' ? 413 : 404, t, t === '·' ? 70 : 48, AZUL)}</g>${tx(312, 397, '=', 32)}`;
  c += sinal ? icone(um ? 240 : 248, 1.2) + novo(sinal) : icone(um ? 300 : 320, 1.4);
  // a conta inteira numa linha só, com os 0 e 1 de agora
  const y = 500, h = 34;
  c += `<rect x="20" y="${y - h - 4}" width="600" height="${h * 2 + 8}" rx="20" fill="#eef5fc"/>`;
  const op = (x, t) => tx(x, y + (t === '·' ? 24 : t.length > 1 ? 10 : 15), t, t === '·' ? 72 : t.length > 1 ? 28 : 44, AZUL);
  if (um) c += (sinal ? tx(80, y + 14, 'S', 40, ROXO) : tx(80, y + 9, 'som', 26)) + tx(134, y + 13, '=', 34) + bit(184, y, ents[0]) + `<path d="M226,${y} h30" stroke="#52749b" stroke-width="6"/><path d="M272,${y} l-18,-11 v22z" fill="#52749b"/>` + (sinal ? `${tx(320, y + 16, 'S', 40, ROXO)}<path d="M304,${y - 24} H336" stroke="${AZUL}" stroke-width="6" stroke-linecap="round"/>` : tx(334, y + 8, 'NÃO som', 24)) + tx(sinal ? 376 : 404, y + 13, '=', 34) + bit(sinal ? 424 : 446, y, sai);
  else c += bit(70, y, ents[0]) + op(136, sinal || E) + bit(202, y, ents[1]) + tx(262, y + 13, '=', 36) + bit(320, y, sai);
  if (sai !== null) c += `<text x="${um ? (sinal ? 462 : 484) : 362}" y="${y + 9}" style="font:900 24px var(--ui);fill:${sai ? '#b35c00' : '#1d4fae'}">${falas[sai]}</text>`;
  return c;
}
// ---------- desenho de passagem com a cena do lado (PC) ou em cima (celular). corpo: desenhado numa folha de 460 de largura, de y0 a y1 ----------
export function comCena(cena, corpo, y0, y1, cel = false) {
  const h = y1 - y0, e = cel ? Math.min(1, 236 / h) : Math.min(1.12, 330 / h), clip = `cc${Math.round(h)}${cel ? 'c' : ''}`;
  const quadro = (x, y, k) => `<clipPath id="${clip}"><rect width="640" height="330" rx="26"/></clipPath><g transform="translate(${x},${y}) scale(${k})"><g class="corviva" clip-path="url(#${clip})">${cena}</g></g>`;
  return '<rect width="900" height="460" fill="#f4fbff"/>' + (cel ? quadro(66, 6, 0.512) + `<g transform="translate(${230 - 230 * e},${182 - y0 * e}) scale(${e})">${corpo}</g>` : quadro(16, 74, 0.59) + `<g transform="translate(${650 - 230 * e},${170 - (y0 + h / 2) * e}) scale(${e})">${corpo}</g>`);
}
// ---------- a barra comprida que se quebra (De Morgan), em 3 etapas ----------
export function quebraBarra(etapa, cel = false) {
  const cx = cel ? 230 : 450, vao = cel ? 120 : 160, y = cel ? 200 : 170, t = cel ? 92 : 104, cor = etapa === 3 ? '#148a32' : AZUL;
  let c = (etapa === 3 ? `<circle cx="${cx}" cy="${y - 34}" r="52" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>` : '');
  c += tx(cx - vao, y, 'P', t, ROXO) + tx(cx, etapa === 3 ? y + 12 : y, etapa === 3 ? '·' : '+', etapa === 3 ? t * 1.5 : t, cor) + tx(cx + vao, y, 'S', t, ROXO);
  const barra = (a, b) => `<path d="M${a},${y - t * 0.92} H${b}" stroke="#e23b4b" stroke-width="13" stroke-linecap="round"/>`;
  c += etapa === 1 ? barra(cx - vao - 44, cx + vao + 44) : barra(cx - vao - 40, cx - vao + 40) + barra(cx + vao - 40, cx + vao + 40);
  if (etapa === 2) c += [cx - vao, cx + vao].map(x => `<path class="vonda" d="M${cx + (x < cx ? -34 : 34)},${y - t * 0.92 - 14} l${x < cx ? -16 : 16},-20" stroke="#e23b4b" stroke-width="6" stroke-linecap="round"/>`).join('');
  const nomes = etapa === 1 ? [[cx, 'NÃO (pão OU suco)']] : [[cx - vao, 'NÃO pão'], [cx, etapa === 3 ? 'E' : 'OU?'], [cx + vao, 'NÃO suco']];
  return c + nomes.map(([x, n]) => { const w = n.length * (cel ? 12.5 : 14) + 30; return `<rect x="${x - w / 2}" y="${y + 44}" width="${w}" height="50" rx="16" fill="#fff" stroke="${n === 'E' ? '#ffcc13' : '#8b4fd8'}" stroke-width="4"/>${tx(x, y + 77, n, cel ? 20 : 23, n.length < 4 ? cor : '#103765')}`; }).join('');
}
// ---------- a conta por partes: o pedaço da vez vira o seu resultado (L = 1, S = 0, A = 1) ----------
export function contaPartes(etapa, cel = false) {
  const cx = cel ? 230 : 450, vao = cel ? 78 : 112, y = cel ? 122 : 92, t = cel ? 50 : 62;
  const item = (x, yy, s, sinal, forte) => (sinal ? tx(x, yy + (s === '·' ? 8 : 0), s, s === '·' ? t * 1.5 : t, AZUL) : `<rect x="${x - t * 0.56}" y="${yy - t * 0.9}" width="${t * 1.12}" height="${t * 1.12}" rx="15" fill="${/\d/.test(s) ? (s === '1' ? COR.um : COR.zero) : '#fff'}" stroke="${forte ? '#ffcc13' : /\d/.test(s) ? '#fff' : '#8b4fd8'}" stroke-width="5"/>${tx(x, yy, s, t * 0.82, /\d/.test(s) ? '#fff' : ROXO)}`);
  let c = ''; const X = k => cx + (k - 2) * vao, y2 = y + (cel ? 100 : 98), y3 = y2 + (cel ? 110 : 104);
  c += ['L', '·', 'S', '+', 'A'].map((s, k) => item(X(k), y, s, k % 2)).join('');
  if (etapa === 2) c += `<rect x="${X(0) - t * 0.9}" y="${y2 - t * 1.12}" width="${vao * 2 + t * 1.8}" height="${t * 1.56}" rx="20" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>`;
  c += ['1', '·', '0', '+', '1'].map((s, k) => item(X(k), y2, s, k % 2)).join('');
  if (etapa > 1) c += item(X(1), y3, '0', 0, etapa === 2) + (etapa > 2 ? `<g class="vchega">${item(X(3), y3, '+', 1)}${item(X(4), y3, '1', 0)}</g>` : '');
  if (etapa > 2) c += `<g class="vchega">${tx(cx, y3 + 70, '= 1', t * 0.95, '#148a32')}</g>`;
  return c;
}
// ---------- a mesma ideia escrita de jeitos diferentes, coluna embaixo de coluna. linhas: [rótulo, [pedaços]]; a última é a novidade ----------
export const PASSO_IDEIA = 86;
export function mesmaIdeia(linhas) {
  const n = Math.max(...linhas.map(l => l[1].length)), x0 = 106, larg = 346 / n, h = 54;
  return linhas.map(([rot, itens, mono], j) => {
    const y = 27 + j * PASSO_IDEIA, novo = j === linhas.length - 1;
    let c = rot.split(/ (?=\S+$)/).map((l, k, a) => tx(56, y + 6 + (k - (a.length - 1) / 2) * 22, l, 18, '#52749b')).join('');
    c += `<g class="${novo ? 'vchega' : ''}">` + itens.map((s, k) => { const x = x0 + larg * (k + 0.5), w = larg - 8, vis = s.replace(/&\w+;/g, 'x').length, tam = Math.min(vis < 3 ? 40 : 28, (w - 14) / (vis * 0.62)); return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="15" fill="${novo ? '#fff3c4' : '#fff'}" stroke="${novo ? '#ffcc13' : '#8b4fd8'}" stroke-width="4"/><text x="${x}" y="${y + tam * 0.36}" text-anchor="middle" style="font:900 ${tam}px ${mono ? 'ui-monospace,Consolas,monospace' : 'var(--ui)'};fill:${novo ? ROXO : '#103765'}">${s}</text>`; }).join('') + '</g>';
    if (!novo) itens.forEach((_, k) => { const x = x0 + larg * (k + 0.5), a = y + h / 2 + 3; c += `<path d="M${x},${a} v12" stroke="#8b4fd8" stroke-width="6"/><path d="M${x},${a + 26} l-11,-15 h22z" fill="#8b4fd8"/>`; });
    return c;
  }).join('');
}
// o circuito da vez, para acompanhar o código: as chaves a e b, a porta e o LED
export function miniCirc(porta, a, b, v) {
  const um = porta === 'not', cor = q => (q ? COR.um : COR.zero), fio = (d, q) => `<path d="${d}" fill="none" stroke="${cor(q)}" stroke-width="9"/>`, ch = (y, n, q) => `<rect x="50" y="${y - 36}" width="130" height="72" rx="20" fill="${cor(q)}"/>${tx(115, y + 13, `${n} = ${q}`, 36, '#fff')}`;
  return `<rect x="-140" y="-140" width="940" height="620" fill="#e8f1ff"/>${um ? fio('M180,165 H270', a) : fio('M180,90 C230,90 220,148 280,148', a) + fio('M180,240 C230,240 220,182 280,182', b)}${fio('M370,165 H490', v)}${um ? ch(165, 'a', a) : ch(90, 'a', a) + ch(240, 'b', b)}<g transform="translate(325,165) scale(2.5)">${simbolo(porta, AZUL)}</g>${tx(325, 252, `porta ${porta.toUpperCase()}`, 30, AZUL)}${v ? '<circle cx="534" cy="150" r="66" fill="#ffd83d" opacity=".35"/>' : ''}<path d="M500,180 v-34 a34,34 0 0 1 68,0 v34z" fill="${v ? '#ffd83d' : '#c9d2dc'}" stroke="#8a96a3" stroke-width="5"/><path d="M518,182 v40 M550,182 v40" stroke="#8a96a3" stroke-width="7"/>${tx(534, 262, `led = ${v}`, 30, '#148a32')}`;
}
// ---------- cada linha da tabela tem uma casa na grade: aqui, só a linha P = 1 e S = 0 ----------
export function gradeLinha(cel = false) {
  const q = (x, y, v, l = 46) => `<rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" rx="12" fill="${v ? COR.um : COR.zero}"/>${tx(x, y + l * 0.22, v, l * 0.6, '#fff')}`;
  const e = cel ? 0.86 : 1, tab = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]].map(([a, b, v], r) => { const y = 62 + r * 62, on = r === 2; return `<g opacity="${on ? 1 : 0.28}">${on ? `<rect x="4" y="${y - 30}" width="232" height="60" rx="16" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>` : ''}${q(40, y, a)}${q(100, y, b)}${tx(150, y + 10, '→', 28, '#8b4fd8')}${q(200, y, v)}</g>`; }).join('') + tx(40, 24, 'P', 24, ROXO) + tx(100, 24, 'S', 24, ROXO) + tx(200, 24, 'lanche', 18, '#148a32');
  const casa = (l, k) => { const on = l === 1 && k === 0, x = 90 + k * 112, y = 58 + l * 112; return `<rect x="${x}" y="${y}" width="104" height="104" rx="18" fill="${on ? '#fff3c4' : '#fff'}" stroke="${on ? '#ffcc13' : '#c9d6e3'}" stroke-width="5" ${on ? '' : 'stroke-dasharray="9 7"'}/>${on ? `<g class="vchega">${q(x + 52, y + 52, 1, 62)}</g>` : ''}`; };
  const grade = [0, 1].flatMap(l => [0, 1].map(k => casa(l, k))).join('') + tx(142, 40, 'S = 0', 23, '#d97a00') + tx(254, 40, 'S = 1', 23, '#9fb0c2') + tx(40, 118, 'P = 0', 23, '#9fb0c2') + tx(40, 230, 'P = 1', 23, '#d97a00');
  return cel ? `<rect width="460" height="460" fill="#f4fbff"/><g transform="translate(6,120) scale(.72)">${tab}</g><path d="M182,232 h18" stroke="#8b4fd8" stroke-width="7"/><path d="M216,232 l-18,-12 v24z" fill="#8b4fd8"/><g transform="translate(216,120) scale(.74)">${grade}</g>` : `<rect width="900" height="460" fill="#f4fbff"/><g transform="translate(120,24)">${tab}</g><path d="M396,212 h54" stroke="#8b4fd8" stroke-width="9"/><path d="M474,212 l-24,-16 v32z" fill="#8b4fd8"/><g transform="translate(476,26)">${grade}</g>`;
}
// ---------- do momento à bolinha: cada jeito do ventilador vira um estado, e o botão vira a seta ----------
export function viraBolinha(etapa, cel = false) {
  const pa = v => `<circle r="52" fill="#eaf3fb" stroke="#7d93aa" stroke-width="5"/><g>${v ? '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1s" repeatCount="indefinite"/>' : ''}${[0, 120, 240].map(a => `<ellipse cy="-26" rx="12" ry="23" fill="#2f80ed" transform="rotate(${a})"/>`).join('')}</g><circle r="9" fill="#263445"/>`;
  const xs = cel ? [110, 350] : [270, 630], y1 = cel ? 90 : 78, y2 = cel ? 284 : 256, r = cel ? 58 : 60;
  let c = '<rect width="900" height="460" fill="#f4fbff"/>';
  xs.forEach((x, k) => { c += `<g transform="translate(${x},${y1})">${pa(k)}</g>${seta(x, y1 + 64)}<g class="vchega"><circle cx="${x}" cy="${y2}" r="${r}" fill="#f3ebff" stroke="#8b4fd8" stroke-width="6"/>${tx(x, y2 + 8, k ? 'FRACO' : 'PARADO', cel ? 20 : 22, ROXO)}</g>`; });
  if (etapa === 2) { const a = xs[0] + r + 10, b = xs[1] - r - 12, m = (a + b) / 2; c += `<g class="vchega"><path d="M${a},${y2} H${b - 14}" stroke="#ff8a00" stroke-width="8"/><path d="M${b + 4},${y2} l-22,-14 v28z" fill="#ff8a00"/><circle cx="${m}" cy="${y2 - 40}" r="15" fill="#e2467f" stroke="#fff" stroke-width="4"/>${tx(m, y2 + 32, 'botão', 22, '#b35c00')}</g>`; }
  return c;
}

// por que existem parênteses: som 0, ligação 0, mensagem 1. Sem eles a conta dá 1 (errado); com eles, dá 0 (certo)
export function contaParenteses(etapa) {
  const par = etapa === 2, X = k => 230 + (k - 2) * 84, y = 122, B = ['S', '·', 'L', '+', 'M'], V = ['0', '·', '0', '+', '1'];
  const linha = (l, yy) => l.map((s, k) => (k % 2 ? tx(X(k), yy + (s === '·' ? 8 : 0), s, s === '·' ? 72 : 48, AZUL) : /\d/.test(s) ? bit(X(k), yy - 16, +s) : `<rect x="${X(k) - 24}" y="${yy - 40}" width="48" height="48" rx="12" fill="#fff" stroke="#8b4fd8" stroke-width="4"/>${tx(X(k), yy - 3, s, 36, ROXO)}`)).join('') + (par ? tx(X(2) - 38, yy, '(', 52, AZUL) + tx(X(4) + 38, yy, ')', 52, AZUL) : '');
  const res = par ? 0 : 1, y3 = 322;
  return `<rect x="${par ? X(2) - 50 : X(0) - 42}" y="${y - 48}" width="${par ? 268 : 252}" height="166" rx="20" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>` + linha(B, y) + linha(V, 214)
    + (par ? bit(X(0), y3 - 16, 0) + tx(X(1), y3 + 8, '·', 72, AZUL) + bit(X(2), y3 - 16, 1) : bit(X(0), y3 - 16, 0) + tx(X(1), y3, '+', 48, AZUL) + bit(X(2), y3 - 16, 1))
    + tx(X(3), y3, '=', 44, '#17375e') + bit(X(4), y3 - 16, res) + tx(X(1), y3 + 50, par ? 'certo!' : 'errado!', 28, par ? '#148a32' : '#d63a4a');
}

// por que o mapa de 3 letras usa 00, 01, 11, 10: o suco (S) e a fruta (F) nas colunas, uma mudança por vez
export function ordemColunas(etapa) {
  const cols = etapa === 1 ? ['00', '01', '10', '11'] : ['00', '01', '11', '10'], X = k => 98 + k * 100;
  return tx(24, 62, 'S', 28, ROXO) + tx(24, 118, 'F', 28, ROXO) + cols.map((c, k) => `<rect x="${X(k) - 36}" y="18" width="72" height="124" rx="16" fill="#fff" stroke="#8b4fd8" stroke-width="4"/>${bit(X(k), 52, +c[0])}${bit(X(k), 108, +c[1])}`).join('')
    + cols.slice(1).map((c, k) => { const m = (c[0] !== cols[k][0]) + (c[1] !== cols[k][1]), x = X(k) + 50, cor = m === 1 ? '#148a32' : '#d63a4a'; return `<g class="vchega"><path d="M${x - 40},150 q40,34 80,0" fill="none" stroke="${cor}" stroke-width="6"/>${tx(x, 196, `muda ${m}`, 24, cor)}</g>`; }).join('');
}
