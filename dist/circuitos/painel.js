// Painel de cores em hexa: 3 luzes (vermelho, verde, azul), cada uma um byte de 00 a FF.
// A parte de cima é só conta e roda no Node (tests/painel.test.mjs). Embaixo ficam o desenho e o arrastar.
import { ZONA } from './arte.js';

export const LUZES = [
  { nome: 'VERMELHO', do: 'do vermelho', cor: '#ff0000', tinta: '#e02424' },
  { nome: 'VERDE', do: 'do verde', cor: '#00ff00', tinta: '#148a32' },
  { nome: 'AZUL', do: 'do azul', cor: '#0000ff', tinta: '#2f5bff' },
];
export const hex2 = v => v.toString(16).toUpperCase().padStart(2, '0');
export const codigoCor = v => v.map(hex2).join('');
export const novoPainel = () => ({ v: [0, 0, 0], mexidos: new Set() });
// ímã: perto de 00, 10, 20... F0 e FF a luz para no número redondo, mas os valores do meio continuam alcançáveis
export function ima(x) {
  const v = Math.round(Math.min(255, Math.max(0, x))), perto = Math.round(v / 16) * 16;
  if (v >= 252) return 255;
  return perto < 256 && Math.abs(v - perto) <= 3 ? perto : v;
}
export const paresDe = codigo => [0, 2, 4].map(k => codigo.slice(k, k + 2));
export const errada = (st, alvo) => paresDe(alvo).findIndex((p, i) => p !== hex2(st.v[i])); // -1: a cor está certa
export function erroPainel(st, alvo) {
  const i = errada(st, alvo); if (i < 0) return '';
  return `${['O 1º par é', 'O 2º par é', 'O 3º par é'][i]} ${LUZES[i].do}: precisa ser ${paresDe(alvo)[i]}, e o seu está em ${hex2(st.v[i])}.`;
}

// ---------- desenho ----------
// no PC as luzes sobem; no celular elas andam para a direita e ocupam a largura toda
const medidas = pe => (pe
  ? { W: 400, H: 470, zonas: [[6, 394, 4, 240, 'entrada'], [6, 194, 246, 466, 'regra'], [200, 394, 246, 466, 'saida']], trilho: i => ({ x0: 32, x1: 290, y: 78 + i * 68 }), mistura: [100, 372, 0.78], lampada: i => ({ x: 76 + i * 124, nome: 58, hex: 100, y: 176, s: 1.35, larg: 112, topo: 38, alt: 196 }), tela: [214, 288, 166, 108], codigo: [297, 444, 40, 54] }
  : { W: 1060, H: 400, zonas: [[6, 470, 4, 396, 'entrada'], [478, 740, 4, 396, 'regra'], [748, 1054, 4, 396, 'saida']], trilho: i => ({ x: 94 + i * 144, y0: 336, y1: 150 }), mistura: [609, 216, 1.14], lampada: i => ({ x: 94 + i * 144, nome: 66, hex: 120, y: 254, s: 2.3, larg: 134, topo: 42, alt: 346 }), tela: [766, 46, 270, 230], codigo: [901, 354, 72, 94] });
const pontoDe = (m, i, v) => { const t = m.trilho(i), k = v / 255; return t.x === undefined ? [t.x0 + (t.x1 - t.x0) * k, t.y] : [t.x, t.y0 + (t.y1 - t.y0) * k]; };
const luzDe = (i, v) => `rgb(${[0, 1, 2].map(k => (k === i ? v : 0)).join(',')})`;
// lâmpada de ligar e desligar: acesa vale FF, apagada vale 00
function lampadaCor(m, i, v, clicavel) {
  const p = m.lampada(i), l = LUZES[i];
  return `<g class="pnlamp${clicavel ? ' clicavel' : ''}" data-i="${i}" role="button" tabindex="${clicavel ? 0 : -1}" aria-pressed="${!!v}" aria-label="Lâmpada ${l.nome.toLowerCase()}"><rect x="${p.x - p.larg / 2}" y="${p.topo}" width="${p.larg}" height="${p.alt}" rx="18" fill="#fff" stroke="#c9d6e3" stroke-width="3"/><text x="${p.x}" y="${p.nome}" text-anchor="middle" class="pnnome" style="font-size:${p.s > 2 ? 18 : 15}px;fill:${l.tinta}">${l.nome}</text><text x="${p.x}" y="${p.hex}" text-anchor="middle" class="pnhex" style="font-size:${p.s > 2 ? 54 : 40}px;fill:${l.tinta}">${hex2(v)}</text>`
    + `<g class="corviva" transform="translate(${p.x},${p.y}) scale(${p.s})">${v ? `<circle cy="-14" r="28" fill="${l.cor}" opacity=".25"/>` : ''}<path d="M0,-38 a24,24 0 0 1 14,43 c-3,3 -4,6 -4,10 h-20 c0,-4 -1,-7 -4,-10 a24,24 0 0 1 14,-43z" fill="${v ? l.cor : '#dfe3e8'}" stroke="${v ? l.tinta : '#8a96a3'}" stroke-width="2.500"/><rect x="-11" y="16" width="22" height="7" rx="2" fill="#8a96a3"/><rect x="-9" y="24" width="18" height="6" rx="2" fill="#6f7c89"/></g></g>`;
}
const zona = ([x0, x1, y0, y1, tipo], txt) => { const z = ZONA[tipo], w = txt.length * 9 + 24; return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="16" fill="${z.fundo}" stroke="${z.cor}" stroke-opacity=".4" stroke-dasharray="6 5"/><rect x="${x0 + 10}" y="${y0 + 8}" width="${w}" height="24" rx="12" fill="${z.cor}"/><text x="${x0 + 10 + w / 2}" y="${y0 + 25}" text-anchor="middle" class="fzona">${txt}</text>`; };
// a mão mostra qual luz arrastar: a primeira que ainda não foi mexida, ou a que está errada
function maoDe(m, st, op) {
  const i = !op.clicavel ? -1 : op.alvo ? (op.dica || (op.mao && !st.mexidos.size) ? errada(st, op.alvo) : -1) : [0, 1, 2].findIndex(k => !st.mexidos.has(k));
  if (i < 0) return '';
  if (op.lamp) { const p = m.lampada(i); return `<g class="mao-fantasma" style="--x:${p.x + 14}px;--y:${p.y - 6}px"><circle r="22" class="mao-anel"/><path d="M0,0 l24,58 l9,-24 l24,-6 z" class="mao-ponta"/></g>`; }
  const de = pontoDe(m, i, st.v[i]), ate = pontoDe(m, i, op.alvo ? parseInt(paresDe(op.alvo)[i], 16) : 170);
  return `<g class="mao-fantasma arrasta" style="--x:${de[0]}px;--y:${de[1]}px;--x2:${ate[0]}px;--y2:${ate[1]}px"><circle r="26" class="mao-anel"/><path d="M0,0 l24,58 l9,-24 l24,-6 z" class="mao-ponta"/></g>`;
}
export function desenharPainel(st, op = {}) {
  const pe = !!op.pe, m = medidas(pe), [mx, my, me] = m.mistura, [tx, ty, tw, th] = m.tela, [cx, cy, letra, passo] = m.codigo;
  let c = `<defs>${LUZES.map((l, i) => `<linearGradient id="pnl${i}" ${pe ? 'x1="0" y1="0" x2="1" y2="0"' : 'x1="0" y1="1" x2="0" y2="0"'}><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="${l.cor}"/></linearGradient>`).join('')}</defs>`;
  c += zona(m.zonas[0], 'ENTRADA: 3 luzes') + zona(m.zonas[1], 'REGRA: mistura') + zona(m.zonas[2], 'SAÍDA: a cor');
  LUZES.forEach((l, i) => {
    if (op.lamp) { c += lampadaCor(m, i, st.v[i], op.clicavel); return; }
    const t = m.trilho(i), [px, py] = pontoDe(m, i, st.v[i]);
    c += `<g class="pntrilho${op.clicavel ? ' clicavel' : ''}" data-i="${i}" role="slider" tabindex="${op.clicavel ? 0 : -1}" aria-label="${l.nome}" aria-orientation="${pe ? 'horizontal' : 'vertical'}" aria-valuemin="0" aria-valuemax="255" aria-valuenow="${st.v[i]}" aria-valuetext="${hex2(st.v[i])}">`;
    c += pe
      ? `<rect x="10" y="${t.y - 36}" width="380" height="64" fill="transparent"/><text x="${t.x1}" y="${t.y - 25}" text-anchor="end" class="pnnome" style="font-size:15px;fill:${l.tinta}">${l.nome}</text><rect x="${t.x0 - 14}" y="${t.y - 12}" width="${t.x1 - t.x0 + 28}" height="24" rx="12" fill="url(#pnl${i})" stroke="#9fb0c2" stroke-width="2"/><text x="352" y="${t.y + 13}" text-anchor="middle" class="pnhex" data-h="${i}" style="font-size:38px;fill:${l.tinta}">${hex2(st.v[i])}</text>`
      : `<rect x="${t.x - 58}" y="42" width="116" height="350" fill="transparent"/><text x="${t.x}" y="62" text-anchor="middle" class="pnnome" style="font-size:18px;fill:${l.tinta}">${l.nome}</text><text x="${t.x}" y="112" text-anchor="middle" class="pnhex" data-h="${i}" style="font-size:50px;fill:${l.tinta}">${hex2(st.v[i])}</text><rect x="${t.x - 17}" y="${t.y1 - 17}" width="34" height="${t.y0 - t.y1 + 34}" rx="17" fill="url(#pnl${i})" stroke="#9fb0c2" stroke-width="2"/>`;
    c += `<g class="pnbola corviva" data-b="${i}" transform="translate(${px},${py})"><circle r="${pe ? 20 : 25}" fill="#fff" stroke="#103765" stroke-width="4"/><circle r="${pe ? 11 : 14}" data-l="${i}" stroke="#103765" stroke-width="1.5" style="fill:${luzDe(i, st.v[i])}"/></g></g>`;
  });
  c += `<g class="corviva" transform="translate(${mx},${my}) scale(${me})"><rect x="-104" y="-104" width="208" height="208" rx="18" fill="#05080f"/><g style="isolation:isolate">${[[0, -34], [-34, 26], [34, 26]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="56" data-m="${i}" style="mix-blend-mode:screen;fill:${luzDe(i, st.v[i])}"/>`).join('')}</g>${[[0, -34], [-34, 26], [34, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="56" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`).join('')}</g>`;
  const lw = op.meta ? tw / 2 - 5 : tw, rot = (x, t) => `<text x="${x}" y="${ty + 16}" text-anchor="middle" class="pnnome" style="font-size:${pe ? 13 : 18}px;fill:#103765">${t}</text>`, ys = op.meta ? ty + 24 : ty, hs = op.meta ? th - 24 : th;
  if (op.meta) c += rot(tx + lw / 2, 'SUA COR') + rot(tx + tw - lw / 2, 'META') + `<rect class="corviva" x="${tx + tw - lw}" y="${ys}" width="${lw}" height="${hs}" rx="14" stroke="#9fb0c2" stroke-width="4" style="fill:#${op.alvo}"/>`;
  c += `<rect class="corviva" data-cor x="${tx}" y="${ys}" width="${lw}" height="${hs}" rx="${op.meta ? 14 : 18}" stroke="#9fb0c2" stroke-width="4" style="fill:#${codigoCor(st.v)}"/>`;
  c += LUZES.map((l, i) => `<text x="${cx + (i - 1) * passo}" y="${cy}" text-anchor="middle" class="pnhex" data-h="${i}" style="font-size:${letra}px;fill:${l.tinta}">${hex2(st.v[i])}</text>`).join('');
  return `<svg viewBox="0 0 ${m.W} ${m.H}" class="mpainel" role="group" aria-label="Painel de cores em hexadecimal">${c}<g class="pnmao">${maoDe(m, st, op)}</g></svg>`;
}

// a conta das luzes em desenho: vermelho + verde + azul = cor
export function desenharMistura(codigo) {
  const pares = paresDe(codigo), sinal = (x, s) => `<text x="${x}" y="130" text-anchor="middle" style="font:900 52px var(--ui);fill:#52749b">${s}</text>`;
  let c = pares.map((p, i) => {
    const x = 90 + i * 210, v = parseInt(p, 16), l = LUZES[i];
    return `<text x="${x}" y="28" text-anchor="middle" class="pnnome" style="font-size:24px;fill:${l.tinta}">${l.nome}</text><g class="corviva"><rect x="${x - 72}" y="44" width="144" height="136" rx="20" fill="#05080f"/>${v ? `<circle cx="${x}" cy="112" r="58" style="fill:${luzDe(i, v)}" fill-opacity=".35"/>` : ''}<circle cx="${x}" cy="112" r="44" stroke="#fff" stroke-opacity=".45" stroke-width="3" style="fill:${luzDe(i, v)}"/></g><text x="${x}" y="242" text-anchor="middle" class="pnhex" style="font-size:66px;fill:${l.tinta}">${p}</text>`;
  }).join('') + sinal(195, '+') + sinal(405, '+') + sinal(615, '=');
  c += `<text x="732" y="28" text-anchor="middle" class="pnnome" style="font-size:24px;fill:#103765">COR</text><rect class="corviva" x="660" y="44" width="144" height="136" rx="20" stroke="#9fb0c2" stroke-width="4" style="fill:#${codigo}"/>`;
  return `<svg viewBox="0 0 822 256" class="mmistura" role="img" aria-label="Vermelho ${pares[0]} mais verde ${pares[1]} mais azul ${pares[2]}">${c}</svg>`;
}

// ---------- arrastar ----------
// A tela não é redesenhada enquanto o aluno arrasta: só mudam os pedaços que dependem da luz.
export function ligarPainel(svg, st, op, mudou) {
  const m = medidas(!!op.pe), um = s => svg.querySelector(s);
  const mexer = (i, v) => {
    const antes = st.v[i]; st.v[i] = v; st.mexidos.add(i);
    const g = um(`.pntrilho[data-i="${i}"]`); g.setAttribute('aria-valuenow', v); g.setAttribute('aria-valuetext', hex2(v));
    um(`[data-b="${i}"]`).setAttribute('transform', `translate(${pontoDe(m, i, v)})`);
    svg.querySelectorAll(`[data-h="${i}"]`).forEach(t => { t.firstChild.data = hex2(v); });
    svg.querySelectorAll(`[data-l="${i}"],[data-m="${i}"]`).forEach(e => { e.style.fill = luzDe(i, v); });
    um('[data-cor]').style.fill = '#' + codigoCor(st.v);
    mudou(v >> 4 !== antes >> 4);
  };
  const mao = () => { um('.pnmao').innerHTML = maoDe(m, st, op); };
  let puxa = null;
  const valor = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), t = m.trilho(puxa.i); return ima(255 * (t.x === undefined ? (p.x + puxa.d - t.x0) / (t.x1 - t.x0) : (p.y + puxa.d - t.y0) / (t.y1 - t.y0))); };
  svg.querySelectorAll('.pntrilho.clicavel').forEach(g => {
    const i = Number(g.dataset.i);
    g.addEventListener('pointerdown', e => {
      if (e.button || puxa) return;
      // quem pega na bolinha não a faz pular; quem toca no trilho leva a bolinha até o dedo
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), b = pontoDe(m, i, st.v[i]), naBola = Math.hypot(p.x - b[0], p.y - b[1]) <= 27;
      puxa = { i, id: e.pointerId, d: naBola ? (op.pe ? b[0] - p.x : b[1] - p.y) : 0 };
      g.setPointerCapture(e.pointerId); g.classList.add('puxa'); um('.pnmao').innerHTML = '';
      if (!naBola) mexer(i, valor(e));
    });
    g.addEventListener('pointermove', e => { if (puxa && puxa.id === e.pointerId) { const v = valor(e); if (v !== st.v[i]) mexer(i, v); } });
    const solta = e => { if (puxa && puxa.id === e.pointerId) { puxa = null; g.classList.remove('puxa'); mao(); } };
    g.addEventListener('pointerup', solta); g.addEventListener('pointercancel', solta);
    g.addEventListener('keydown', e => {
      const v = st.v[i], n = { ArrowUp: v + 1, ArrowRight: v + 1, ArrowDown: v - 1, ArrowLeft: v - 1, PageUp: v + 16, PageDown: v - 16, Home: 0, End: 255 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); e.stopPropagation(); mexer(i, Math.min(255, Math.max(0, n))); mao();
    });
  });
}
