// O videogame: o herói que põe o boné (enable e reset) e a tela de salvar (carga do registrador).
import { COR } from './arte.js';
import { tx, etiqueta, tocavel, maoCena, ondaViva } from './cenas.js';

const bone = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-28,2 q0,-32 28,-32 q28,0 28,32z" fill="#e23b4b"/><path d="M8,-2 H44 q8,0 4,8 H-28 V-2z" fill="#a82432"/><circle cy="-30" r="4" fill="#fff"/></g>`;
const heroi = (x, y, q, esc, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,54 V84 M14,54 V84" stroke="#3b4a78" stroke-width="17"/><path d="M-24,86 H-6 M6,86 H24" stroke="#263445" stroke-width="10" stroke-linecap="round"/><rect x="-27" y="12" width="54" height="50" rx="12" fill="#2f80ed"/><path d="M-26,22 L-44,46 M26,22 L44,46" stroke="#2f80ed" stroke-width="14" stroke-linecap="round"/><path d="M-27,-14 q-4,-34 27,-34 q31,0 27,34z" fill="#6b3a1e"/><circle cy="-14" r="27" fill="#f6c9a0"/><path d="M-27,-18 q4,-24 27,-24 q23,0 27,24 q-26,-10 -54,0z" fill="#6b3a1e"/><circle cx="-9" cy="-10" r="4" fill="#263445"/><circle cx="9" cy="-10" r="4" fill="#263445"/><path d="M-9,1 Q0,12 9,1z" fill="#fff" stroke="#263445" stroke-width="2.5"/>${esc ? `<circle cy="-52" r="22" fill="#fff" stroke="#148a32" stroke-width="4" stroke-dasharray="7 5"/>${tx(0, -42, '?', 28, '#148a32')}` : q ? `<g class="vpula">${bone(0, -26, 1.08)}</g>` : ''}</g>`;

// ents: [boné escolhido no menu, boné na cabeça do herói]
// op.pode: 1 = jogando, 0 = pausado; op.bate: botão A pressionado; op.zera: reiniciar pressionado; op.onda: o desenho dos pulsos embaixo
export function cenaHeroi([dado, q], sai, op = {}) {
  const x0 = op.larga ? -140 : 0, W = op.larga ? 940 : 640, onda = op.onda, alt = onda ? 232 : 322, e = onda ? 0.74 : 1, Y = v => v * e, pausado = !op.pode, esc = sai === null;
  let c = `<rect x="${x0}" y="-140" width="${W}" height="620" fill="#e6e0fa"/>`;
  // a tela do jogo
  c += `<rect x="204" y="8" width="246" height="${alt - 14}" rx="18" fill="#263445"/><rect x="214" y="18" width="226" height="${alt - 34}" rx="10" fill="${pausado ? '#8ba9c4' : '#8fd3ff'}"/>`;
  const chao = alt - 60; c += `<path d="M214,${chao} H440 V${alt - 26} a10,10 0 0 1 -10,10 H224 a-10,10 0 0 1 -10,-10z" fill="${pausado ? '#5f8d6c' : '#4bb35f'}"/><rect x="${370}" y="${chao - 34}" width="42" height="34" rx="4" fill="#c98138" stroke="#8a4b22" stroke-width="4"/>${pausado ? '' : `<g fill="#fff" opacity=".9"><circle cx="250" cy="${Y(74)}" r="11"/><circle cx="264" cy="${Y(68)}" r="14"/><circle cx="280" cy="${Y(74)}" r="10"/></g>`}`;
  c += heroi(318, chao - 84 * e, q, esc, 0.98 * e) + etiqueta(327, alt - 32, esc ? 'herói: ?' : `herói: ${q}`, esc ? null : q, 15);
  if (pausado) c += `<rect x="226" y="24" width="${onda ? 92 : 104}" height="${onda ? 28 : 32}" rx="8" fill="#263445"/>${tx(onda ? 272 : 278, onda ? 44 : 47, 'PAUSADO', onda ? 17 : 20, '#ffcc13')}`;
  // menu: o que foi escolhido (o dado)
  c += tocavel(op, 'dado', 12, Y(12), 180, Y(150), `<rect x="20" y="${Y(20)}" width="164" height="${Y(132)}" rx="16" fill="#fff" stroke="${dado ? COR.um : '#a9bccf'}" stroke-width="5"/>${tx(102, Y(48), 'você escolheu', onda ? 14 : 16, '#52749b')}${dado ? bone(98, Y(94), onda ? 0.85 : 1.1) : `<circle cx="102" cy="${Y(88)}" r="${Y(22)}" fill="none" stroke="#a9bccf" stroke-width="5"/><path d="M${102 - Y(15)},${Y(88) + Y(15)} L${102 + Y(15)},${Y(88) - Y(15)}" stroke="#a9bccf" stroke-width="5"/>`}${etiqueta(102, Y(134), dado ? 'com boné: 1' : 'sem boné: 0', dado, 14)}`);
  // botão A (o pulso)
  c += tocavel(op, 'pulso', 34, Y(166), 136, Y(150), `<circle cx="102" cy="${Y(230) + 5}" r="${Y(44)}" fill="#0b7285"/><circle cx="102" cy="${Y(230) + (op.bate ? 4 : 0)}" r="${Y(44)}" fill="${op.bate ? COR.um : '#0097a7'}" stroke="#fff" stroke-width="4"/>${tx(102, Y(230) + 14 * e + (op.bate ? 4 : 0), 'A', 42 * e, '#fff')}${op.bate ? `<circle cx="102" cy="${Y(230)}" r="${Y(56)}" fill="none" stroke="#ff8a00" stroke-width="5" stroke-dasharray="6 9"/>` : ''}${etiqueta(102, Y(302), 'botão A', null, 15)}`);
  // pausa (enable) e reiniciar (reset)
  c += tocavel(op, 'pode', 460, Y(12), 172, Y(150), `<rect x="468" y="${Y(20)}" width="156" height="${Y(132)}" rx="16" fill="${op.pode ? COR.um : COR.zero}" stroke="#fff" stroke-width="4"/>${op.pode ? `<path d="M${546 - Y(15)},${Y(42)} L${546 + Y(22)},${Y(68)} L${546 - Y(15)},${Y(94)}z" fill="#fff"/>` : `<path d="M${546 - Y(12)},${Y(44)} V${Y(92)} M${546 + Y(12)},${Y(44)} V${Y(92)}" stroke="#fff" stroke-width="${Y(14)}"/>`}${tx(546, Y(132), op.pode ? 'JOGANDO: 1' : 'JOGANDO: 0', 17, '#fff')}`);
  c += tocavel(op, 'zera', 460, Y(170), 172, Y(146), `<rect x="468" y="${Y(180) + 6}" width="156" height="${Y(112)}" rx="16" fill="#a82a5b"/><rect x="468" y="${Y(180) + (op.zera ? 5 : 0)}" width="156" height="${Y(112)}" rx="16" fill="${op.zera ? '#c23a6d' : '#e2467f'}" stroke="#fff" stroke-width="4"/><g transform="translate(546,${Y(220) + (op.zera ? 5 : 0)}) scale(${e})"><path d="M17,-8 a20,20 0 1 0 2,14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M22,-22 v18 h-18z" fill="#fff"/></g>${tx(546, Y(276) + (op.zera ? 5 : 0), 'REINICIAR', 18, '#fff')}`);
  if (onda) c += ondaViva(14, 243, 612, onda, op.linhas);
  if (op.guia) c += maoCena(...({ dado: [120, Y(96)], pode: [560, Y(84)], zera: [560, Y(236)] }[op.guia] || [112, Y(234)]));
  return c;
}

const bola = (x, y, v, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v ? COR.um : COR.zero}" stroke="#fff" stroke-width="4"/>${tx(x, y + r * 0.38, v, r * 1.1, '#fff')}`;
const moeda = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#ffd83d" stroke="#d9a400" stroke-width="4"/>`;
// salvar o jogo: op.d = moedas de agora (4 bits); op.q = moedas salvas; op.carga: 1 = SIM, 0 = NÃO; op.bate: confirmou
export function cenaSalvar(_, sai, op = {}) {
  const x0 = op.larga ? -140 : 0, W = op.larga ? 940 : 640, d = [...op.d].map(Number), q = [...op.q].map(Number), esc = sai === null, num = b => b.reduce((t, v) => t * 2 + v, 0), entra = op.bate && op.carga;
  let c = `<rect x="${x0}" y="-140" width="${W}" height="620" fill="#e6e0fa"/><rect x="14" y="8" width="420" height="118" rx="18" fill="#fff" stroke="#8b4fd8" stroke-width="4"/>${moeda(38, 30)}${tx(58, 37, `moedas agora: ${num(d)}`, 19, '#5b2ea6', 'start')}`;
  c += `<rect x="14" y="152" width="420" height="160" rx="18" fill="#263445" stroke="${entra ? '#ffcc13' : '#8fa3b8'}" stroke-width="5"/>${moeda(38, 178)}${tx(58, 185, `moedas salvas: ${esc ? '?' : num(q)}`, 19, '#fff', 'start')}`;
  d.forEach((v, i) => {
    const x = 74 + i * 100;
    c += tocavel(op, 'd' + i, x - 42, 44, 84, 78, bola(x, 82, v, 29)) + `<path d="M${x},128 v10" stroke="${op.carga ? (v ? COR.um : COR.zero) : '#9fb0c2'}" stroke-width="7"/><path d="M${x},150 l-11,-14 h22z" fill="${op.carga ? (v ? COR.um : COR.zero) : '#9fb0c2'}"/>${op.carga ? '' : `<path d="M${x - 9},131 L${x + 9},147 M${x + 9},131 L${x - 9},147" stroke="#e23b4b" stroke-width="5" stroke-linecap="round"/>`}`;
    c += `${esc ? `<circle cx="${x}" cy="232" r="29" fill="#fff" stroke="#148a32" stroke-width="4" stroke-dasharray="7 5"/>${tx(x, 244, '?', 34, '#148a32')}` : bola(x, 232, q[i], 29)}${tx(x, 292, `vale ${8 >> i}`, 17, '#dfe6f1')}`;
  });
  c += tocavel(op, 'carga', 446, 8, 186, 146, `<rect x="452" y="12" width="174" height="136" rx="18" fill="#fff" stroke="${op.carga ? COR.um : COR.zero}" stroke-width="5"/>${tx(539, 42, 'SALVAR?', 22)}<rect x="485" y="56" width="108" height="48" rx="24" fill="${op.carga ? COR.um : COR.zero}"/><circle cx="${op.carga ? 569 : 509}" cy="80" r="18" fill="#fff"/>${tx(op.carga ? 524 : 554, 88, op.carga ? 1 : 0, 25, '#fff')}${tx(539, 136, op.carga ? 'SIM' : 'NÃO', 23, op.carga ? '#b35c00' : '#1d4fae')}`);
  c += tocavel(op, 'pulso', 446, 168, 186, 140, `<rect x="452" y="188" width="174" height="96" rx="24" fill="#00737f"/><rect x="452" y="${op.bate ? 185 : 180}" width="174" height="96" rx="24" fill="${op.bate ? COR.um : '#0097a7'}"/>${tx(539, op.bate ? 230 : 225, 'CONFIRMAR', 24, '#fff')}${tx(539, op.bate ? 256 : 251, 'um pulso', 17, '#fff')}`);
  if (op.guia) c += op.guia === 'carga' ? maoCena(545, 84) : op.guia === 'pulso' ? maoCena(552, 236) : maoCena(80 + Number(op.guia.slice(1)) * 100, 84);
  return c;
}
