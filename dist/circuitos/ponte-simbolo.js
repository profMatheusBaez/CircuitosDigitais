// A passagem da frase para os símbolos, um degrau por vez: ligação E som → L E S → L × S → L · S.
// Em cima ficam sempre os nomes e a peça; embaixo, a mesma regra do jeito novo, na mesma coluna.
import { COR, simbolo } from './arte.js';
const tx = (x, y, t, tam, cor = COR.texto) => `<text x="${x}" y="${y}" text-anchor="middle" style="font:900 ${tam}px var(--ui);fill:${cor}">${t}</text>`;
const ROXO = '#5b2ea6', AZUL = '#2f80ed';
const nome = (x, y, n, w) => { if (/ \w$/.test(n)) return nomeFim(x, y, n, w); const tam = Math.min(30, (w - 20) / (n.length * 0.62)); return `<rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="68" rx="18" fill="#e8f1ff" stroke="${AZUL}" stroke-width="4"/><text x="${x}" y="${y + 11}" text-anchor="middle" style="font:900 ${tam}px var(--ui);fill:#103765"><tspan style="fill:#8b4fd8;font-size:${tam * 1.25}px">${n[0].toUpperCase()}</tspan>${n.slice(1)}</text>`; };
// os nomes viram letras roxas; o E, o OU e os sinais ficam azuis, como a peça, para não parecerem outra letra
const nomeFim = (x, y, n, w) => { const tam = Math.min(30, (w - 20) / (n.length * 0.62)); return `<rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="68" rx="18" fill="#e8f1ff" stroke="${AZUL}" stroke-width="4"/><text x="${x}" y="${y + 11}" text-anchor="middle" style="font:900 ${tam}px var(--ui);fill:#103765">${n.slice(0, -1)}<tspan style="fill:#8b4fd8;font-size:${tam * 1.25}px">${n.slice(-1)}</tspan></text>`; };
const caixa = (x, y, t, novo, cor = ROXO) => `<g transform="translate(${x},${y})"><g class="${novo ? 'vchega' : ''}"><rect x="-44" y="-44" width="88" height="88" rx="20" fill="${novo ? '#fff3c4' : '#fff'}" stroke="${novo ? '#ffcc13' : cor === AZUL ? AZUL : '#8b4fd8'}" stroke-width="5"/>${tx(0, t === '·' ? 24 : 20, t, t === '·' ? 72 : t.length > 2 ? 30 : t.length > 1 ? 40 : 56, cor)}</g></g>`;
const seta = (x, y) => `<path d="M${x},${y} v24" stroke="#8b4fd8" stroke-width="7"/><path d="M${x},${y + 40} l-14,-18 h28z" fill="#8b4fd8"/>`;
// nomes: ['ligação', 'som']; liga: 'E' ou 'OU'; meio: o que está no lugar do E agora; novo: o meio acabou de mudar; nota: a conta da escola
export function degrau({ nomes, liga, meio, novo, nota }, cel = false) {
  const cx = cel ? 230 : 450, vao = cel ? 146 : 250, w = cel ? 128 : 200, y1 = cel ? 84 : 72, y2 = cel ? 250 : 238, porta = { E: 'and', OU: 'or', 'OU um OU outro': 'xor' }[liga], letra = n => (/ \w$/.test(n) ? n.slice(-1) : n[0].toUpperCase()), xs = [cx - vao, cx, cx + vao];
  let c = `<rect width="900" height="460" fill="#f4fbff"/>` + nome(xs[0], y1, nomes[0], w) + nome(xs[2], y1, nomes[1], w);
  c += `<g transform="translate(${cx},${y1 - 8}) scale(${cel ? 1.15 : 1.4})">${simbolo(porta, AZUL)}</g>${tx(cx, y1 + 50, `peça ${porta.toUpperCase()}${porta === 'xor' ? '' : ` = ${liga}`}`, cel ? 17 : 20, AZUL)}`;
  xs.forEach((x, k) => { c += seta(x, y1 + (k === 1 ? 62 : 50)); });
  c += caixa(xs[0], y2 + 4, letra(nomes[0])) + caixa(cx, y2 + 4, meio, novo, AZUL) + caixa(xs[2], y2 + 4, letra(nomes[1]));
  if (nota) c += `<rect x="${cx - 190}" y="${y2 + 62}" width="380" height="58" rx="18" fill="#103765"/>${tx(cx, y2 + 101, nota, 27, '#fff')}`;
  return c;
}
// a peça NOT: o NÃO vira a barra em cima da letra
export function degrauNot({ barra, exemplo }, cel = false) {
  const cx = cel ? 230 : 450, vao = cel ? 90 : 130, y1 = cel ? 84 : 72, y2 = cel ? 254 : 242;
  let c = '<rect width="900" height="460" fill="#f4fbff"/>' + nome(cx + vao, y1, 'som', cel ? 128 : 200) + `<g transform="translate(${cx - vao},${y1 - 8}) scale(${cel ? 1.15 : 1.4})">${simbolo('not', AZUL)}</g>${tx(cx - vao, y1 + 50, 'peça NOT = NÃO', cel ? 17 : 20, AZUL)}`;
  c += seta(cx - vao, y1 + 62) + seta(cx + vao, y1 + 50);
  if (!barra) c += `<rect x="${cx - vao - 60}" y="${y2 - 44}" width="120" height="88" rx="20" fill="#fff" stroke="${AZUL}" stroke-width="5"/>${tx(cx - vao, y2 + 14, 'NÃO', 40, AZUL)}` + caixa(cx + vao, y2, 'S');
  else c += `<g transform="translate(${cx},${y2})"><g class="vchega"><rect x="-64" y="-50" width="128" height="104" rx="22" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>${tx(0, 32, 'S', 68, ROXO)}<path d="M-30,-30 H30" stroke="${AZUL}" stroke-width="9" stroke-linecap="round"/></g></g>`;
  if (exemplo) c += `<rect x="${cx - 200}" y="${y2 + 62}" width="400" height="54" rx="18" fill="#103765"/>${tx(cx, y2 + 98, exemplo, 25, '#fff')}`;
  return c;
}
// a descoberta: as contas da peça com o sinal escondido. O aluno acha o sinal da escola que dá os mesmos resultados
export function descobre(porta) {
  const linhas = porta === 'and' ? [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]] : [[0, 0, 0], [0, 1, 1], [1, 0, 1]], h = linhas.length * 62 + 62;
  const bit = (x, y, v) => `<rect x="${x - 23}" y="${y - 23}" width="46" height="46" rx="12" fill="${v ? COR.um : COR.zero}"/>${tx(x, y + 10, v, 28, '#fff')}`;
  return `<svg viewBox="0 0 400 ${h}" class="mviva" role="img" aria-label="resultados da peça ${porta.toUpperCase()}"><rect x="2" y="2" width="396" height="${h - 4}" rx="22" fill="#fff" stroke="#d6e2ee" stroke-width="4"/>${tx(200, 36, `O que a peça ${porta.toUpperCase()} faz`, 24, AZUL)}${linhas.map(([a, b, r], k) => { const y = 82 + k * 62; return `${bit(70, y, a)}<rect x="112" y="${y - 23}" width="46" height="46" rx="12" fill="#fff3c4" stroke="#ffcc13" stroke-width="4"/>${tx(135, y + 10, '?', 28, '#148a32')}${bit(200, y, b)}${tx(262, y + 11, '=', 32)}${bit(326, y, r)}`; }).join('')}</svg>`;
}
// ---------- a barra comprida que se quebra (De Morgan), em 3 etapas ----------
export function quebraBarra(etapa, cel = false) {
  const cx = cel ? 230 : 450, vao = cel ? 120 : 160, y = cel ? 200 : 170, t = cel ? 92 : 104, cor = etapa === 3 ? '#148a32' : AZUL;
  let c = '<rect width="900" height="460" fill="#f4fbff"/>' + (etapa === 3 ? `<circle cx="${cx}" cy="${y - 34}" r="52" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>` : '');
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
  let c = '<rect width="900" height="460" fill="#f4fbff"/>'; const X = k => cx + (k - 2) * vao, y2 = y + (cel ? 100 : 98), y3 = y2 + (cel ? 110 : 104);
  c += ['L', '·', 'S', '+', 'A'].map((s, k) => item(X(k), y, s, k % 2)).join('');
  if (etapa === 2) c += `<rect x="${X(0) - t * 0.9}" y="${y2 - t * 1.12}" width="${vao * 2 + t * 1.8}" height="${t * 1.56}" rx="20" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>`;
  c += ['1', '·', '0', '+', '1'].map((s, k) => item(X(k), y2, s, k % 2)).join('');
  if (etapa > 1) c += item(X(1), y3, '0', 0, etapa === 2) + (etapa > 2 ? `<g class="vchega">${item(X(3), y3, '+', 1)}${item(X(4), y3, '1', 0)}</g>` : '');
  if (etapa > 2) c += `<g class="vchega">${tx(X(4) + (cel ? 0 : vao * 0.75), cel ? y3 + 74 : y3, cel ? '= 1' : '= 1', t * 0.9, '#148a32')}</g>`;
  return c;
}
// ---------- a mesma ideia escrita de jeitos diferentes, coluna embaixo de coluna. linhas: [rótulo, [pedaços]]; a última é a novidade ----------
export function mesmaIdeia(linhas, nota, cel = false) {
  const n = Math.max(...linhas.map(l => l[1].length)), x0 = cel ? 106 : 215, larg = (cel ? 346 : 650) / n, passo = linhas.length > 2 ? (cel ? 122 : 100) : cel ? 150 : 130, y0 = cel ? (linhas.length > 2 ? 72 : 100) : linhas.length > 2 ? 56 : 82;
  let c = '<rect width="900" height="460" fill="#f4fbff"/>';
  linhas.forEach(([rot, itens, mono], j) => {
    const y = y0 + j * passo, novo = j === linhas.length - 1, h = cel ? 60 : 64;
    c += cel ? rot.split(/ (?=\S+$)/).map((l, k, a) => tx(56, y + 6 + (k - (a.length - 1) / 2) * 22, l, 17, '#52749b')).join('') : `<text x="195" y="${y + 8}" text-anchor="end" style="font:900 21px var(--ui);fill:#52749b">${rot}</text>`;
    c += `<g class="${novo ? 'vchega' : ''}">` + itens.map((s, k) => { if (!s) return ''; const x = x0 + larg * (k + 0.5), w = larg - (cel ? 8 : 16), vis = s.replace(/&\w+;/g, 'x').length, tam = Math.min(vis < 3 ? 42 : 30, (w - 14) / (vis * 0.62)); return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="16" fill="${novo ? '#fff3c4' : '#fff'}" stroke="${novo ? '#ffcc13' : '#8b4fd8'}" stroke-width="4"/><text x="${x}" y="${y + tam * 0.36}" text-anchor="middle" style="font:900 ${tam}px ${mono ? 'ui-monospace,Consolas,monospace' : 'var(--ui)'};fill:${novo ? ROXO : '#103765'}">${s}</text>`; }).join('') + '</g>';
    if (!novo) for (let k = 0; k < n; k++) if (itens[k] && linhas[j + 1][1][k]) { const x = x0 + larg * (k + 0.5), a = y + h / 2 + 5; c += `<path d="M${x},${a} v${passo - h - 24}" stroke="#8b4fd8" stroke-width="6"/><path d="M${x},${a + passo - h - 9} l-11,-15 h22z" fill="#8b4fd8"/>`; }
  });
  if (nota) { const y = cel ? y0 + (linhas.length - 1) * passo + 52 : 306, w = cel ? 430 : 520; c += `<rect x="${(cel ? 230 : 450) - w / 2}" y="${y}" width="${w}" height="48" rx="16" fill="#103765"/>${tx(cel ? 230 : 450, y + 32, nota, cel ? Math.min(20, 660 / nota.length) : 23, '#fff')}`; }
  return c;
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
