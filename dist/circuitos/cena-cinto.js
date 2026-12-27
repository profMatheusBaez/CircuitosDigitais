// O aviso do cinto (porta NAND): dois amigos no banco de trás e a luz vermelha no teto.
// A luz só apaga quando os DOIS estão de cinto. Entradas: [Ana de cinto, Caio de cinto]. Saída: aviso aceso.
import { COR, fioArte, simbolo, chaveArte } from './arte.js';
import { tx, etiqueta, alvo, parte } from './cenas.js';

const AMIGOS = [
  { nome: 'Ana', x: 176, lado: 1, pele: '#f6c9a0', cabelo: '#6b3a1e', camisa: '#e2467f', calca: '#3b4a78' },
  { nome: 'Caio', x: 464, lado: -1, pele: '#eebd93', cabelo: '#d08a2e', camisa: '#0097a7', calca: '#3f4c5a' },
];
// lembra quem estava de cinto no desenho anterior, para animar só o cinto que acabou de ser colocado
let antes = [0, 0];

// símbolo do painel: a pessoa com o cinto atravessado
const iconeCinto = cor => `<circle cy="-15" r="8" fill="${cor}"/><path d="M-14,20 V6 q0,-10 10,-10 h8 q10,0 10,10 V20z" fill="${cor}"/><path d="M-10,-2 L12,18" stroke="#1b2431" stroke-width="5" stroke-linecap="round"/>`;
export const luzCinto = (aceso, s = 1) => `<g class="corviva" transform="scale(${s})">${aceso ? '<circle r="50" fill="#ff3b3b" opacity=".25"/>' : ''}<circle r="35" fill="#1b2431" stroke="${aceso ? '#ff3b3b' : '#5d6874'}" stroke-width="5"/>${aceso === null ? tx(0, 14, '?', 40, '#fff') : `<g class="${aceso ? 'cintopisca' : ''}">${iconeCinto(aceso ? '#ff4b4b' : '#5d6874')}</g>`}</g>`;

const banco = x => `<rect x="${x - 46}" y="66" width="92" height="66" rx="22" fill="#6d7f95"/><rect x="${x - 22}" y="126" width="44" height="20" fill="#55657a"/>
  <path d="M${x - 118},480 V178 q0,-40 40,-40 h156 q40,0 40,40 V480z" fill="#6d7f95"/><path d="M${x - 84},300 V186 q0,-22 22,-22 h124 q22,0 22,22 V300z" fill="#7f91a7"/>`;
const assento = x => `<rect x="${x - 124}" y="296" width="248" height="62" rx="24" fill="#5f7087"/>`;

// corpo sentado de frente; (0,0) fica no meio dos ombros
function amigo(p, preso) {
  const cabelo = p.nome === 'Ana'
    ? ['<path d="M-44,-62 q0,-48 44,-48 q44,0 44,48 v58 q-12,12 -22,2 h-44 q-10,10 -22,-2z"/>', '<path d="M-38,-60 q2,-42 38,-42 q36,0 38,42 q-22,-3 -34,-21 q-13,18 -42,21z"/>']
    : ['<path d="M-41,-54 q-8,-58 41,-58 q49,0 41,58z"/>', '<path d="M-40,-60 q-2,-46 40,-47 q45,1 40,47 q-10,-18 -20,-23 q-25,10 -50,3 q-7,7 -10,20z"/>'];
  return `<path d="M-26,128 V214 M26,128 V214" stroke="${p.calca}" stroke-width="36" stroke-linecap="round"/><path d="M-46,240 v-8 q3,-14 20,-14 h17 v22z M46,240 v-8 q-3,-14 -20,-14 h-17 v22z" fill="#fff" stroke="#9fb0c0" stroke-width="2.5"/>
    <g fill="${p.cabelo}">${cabelo[0]}</g>
    <path d="M-48,124 V22 q0,-28 28,-28 h40 q28,0 28,28 V124z" fill="${p.camisa}"/><path d="M-48,108 h96 v22 q0,12 -12,12 h-72 q-12,0 -12,-12z" fill="${p.calca}"/>
    <path d="M-15,-7 q15,20 30,0z" fill="${p.pele}"/><rect x="-12" y="-28" width="24" height="24" fill="${p.pele}"/>
    <path d="M-44,20 Q-72,62 -40,104 M44,20 Q72,62 40,104" fill="none" stroke="${p.camisa}" stroke-width="23" stroke-linecap="round"/><circle cx="-33" cy="110" r="12" fill="${p.pele}"/><circle cx="33" cy="110" r="12" fill="${p.pele}"/>
    <circle cx="-39" cy="-54" r="9" fill="${p.pele}"/><circle cx="39" cy="-54" r="9" fill="${p.pele}"/><circle cy="-56" r="39" fill="${p.pele}"/><g fill="${p.cabelo}">${cabelo[1]}</g>
    <g fill="#263445"><circle cx="-14" cy="-54" r="5"/><circle cx="14" cy="-54" r="5"/></g><circle cx="-24" cy="-41" r="6" fill="#e2467f" opacity=".25"/><circle cx="24" cy="-41" r="6" fill="#e2467f" opacity=".25"/>
    ${preso ? '<path d="M-13,-40 Q0,-21 13,-40z" fill="#fff" stroke="#263445" stroke-width="3" stroke-linejoin="round"/>' : '<ellipse cy="-35" rx="6" ry="7" fill="#7b3b3b"/>'}`;
}
// o cinto sai do lado da janela, cruza o peito e prende perto do outro amigo
function cinto(p, preso, novo) {
  const s = p.lado, fecho = `<g transform="translate(${66 * s},118)"><rect x="-13" y="-12" width="26" height="40" rx="7" fill="#263445"/><rect x="-8" y="-6" width="16" height="13" rx="4" fill="${preso ? '#1fa463' : '#e23b3b'}"/></g>`;
  const faixa = (d, anima) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="21" stroke-linecap="round" stroke-linejoin="round" ${anima}/><path d="${d}" fill="none" stroke="#2f3b4a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" ${anima}/>`;
  const apoio = `<circle cx="${-88 * s}" cy="-24" r="13" fill="#2f3b4a" stroke="#fff" stroke-width="3"/>`;
  if (!preso) return `${faixa(`M${-88 * s},-24 V126`, '')}${apoio}<g transform="translate(${-88 * s},66)"><rect x="-14" y="-13" width="28" height="26" rx="6" fill="#263445"/><rect x="-9" y="10" width="18" height="17" rx="3" fill="#dfe6ee" stroke="#7d8b9b" stroke-width="2.5"/></g>${fecho}`;
  const anima = novo ? 'pathLength="100" class="cintopuxa"' : '';
  return `${faixa(`M${-88 * s},-24 L${62 * s},112 Q0,130 ${-60 * s},114`, anima)}${apoio}${fecho}`;
}

export function cenaCinto(ents, sai, op = {}) {
  const x0 = op.larga ? -140 : 0, W = op.larga ? 940 : 640, aceso = sai === null ? null : sai === 1;
  // vidro de trás com a rua passando
  let c = `<rect x="${x0}" y="-140" width="${W}" height="620" fill="#dfe5ec"/><path d="M${x0},-140 h${W} V30 H${x0}z" fill="#eef2f6"/>
    <defs><clipPath id="cintovidro"><path d="M96,62 q4,-22 28,-22 h392 q24,0 28,22 l20,96 H76z"/></clipPath></defs>
    <g clip-path="url(#cintovidro)"><rect x="60" y="30" width="520" height="140" fill="#a9dcff"/><circle cx="520" cy="66" r="16" fill="#ffd34d"/><rect x="60" y="120" width="520" height="50" fill="#7cc98a"/>
    ${[[250, 118, 1], [392, 122, 0.8], [320, 124, 0.6]].map(([x, y, k]) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-5" y="-8" width="10" height="26" fill="#8a5a33"/><circle cy="-24" r="24" fill="#4fae63"/></g>`).join('')}</g>
    <path d="M96,62 q4,-22 28,-22 h392 q24,0 28,22 l20,96 H76z" fill="none" stroke="#8593a4" stroke-width="8"/>`;
  c += AMIGOS.map(p => banco(p.x)).join('') + `<rect x="${x0}" y="424" width="${W}" height="60" fill="#46556a"/>` + AMIGOS.map(p => assento(p.x)).join('');
  AMIGOS.forEach((p, k) => {
    const preso = ents[k] === 1, novo = !op.larga && preso && !antes[k];
    c += parte(op, k, `${p.nome}: ${preso ? 'com cinto' : 'sem cinto'}`, `${alvo(p.x - 122, 66, 244, 270, op, k)}<g transform="translate(${p.x},178)">${amigo(p, preso)}${cinto(p, preso, novo)}</g>${etiqueta(p.x, 320, `${p.nome}: ${preso ? 'com cinto' : 'sem cinto'}`, ents[k], 18)}`);
  });
  if (!op.larga) antes = [...ents];
  // luz de aviso no teto, com o "pim pim" enquanto está acesa
  c += `<g transform="translate(320,50)"><path d="M-74,-60 h148 v72 q0,34 -34,34 h-80 q-34,0 -34,-34z" fill="#3a4757"/>${aceso ? [52, 72, 92].map((r, i) => `<circle class="vonda" style="animation-delay:${i * 0.2}s" r="${r}" fill="none" stroke="#ff5b5b" stroke-width="5"/>`).join('') : ''}${luzCinto(aceso)}</g>
    <g transform="translate(320,120)"><rect x="-76" y="-17" width="152" height="34" rx="17" fill="${aceso ? '#e02f2f' : '#fff'}" stroke="#fff" stroke-width="2.5"/>${tx(0, 7, aceso === null ? 'aviso: ?' : aceso ? 'aviso: PIM PIM!' : 'aviso: apagado', 18, aceso ? '#fff' : COR.texto)}</g>`;
  return c;
}

// ---------- do aviso para a porta: AND, depois NOT, depois as duas numa peça só ----------
const em = (x, y, s, corpo) => `<g transform="translate(${x},${y}) scale(${s})">${corpo}</g>`;
const bit = v => `<rect x="-32" y="-32" width="64" height="64" rx="15" fill="${v ? COR.um : COR.zero}"/>${tx(0, 14, v, 40, '#fff')}`;
const pil = (x, y, t, cor, w = 190) => `<rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17" fill="${cor}"/>${tx(x, y + 6, t, 16, '#fff')}`;
const caixa = (x, y, w, h, cor, corpo) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="18" fill="#fff" stroke="${cor}" stroke-width="4"/>${corpo}`;
const peca = (x, y, tipo, nome) => caixa(x, y, 118, 118, COR[tipo], em(x, y - 14, 1.35, simbolo(tipo, COR[tipo])) + tx(x, y + 45, nome, 20, COR[tipo]));
const cartao = (x, y, nome, v) => `<rect x="${x - 105}" y="${y - 54}" width="210" height="108" rx="16" fill="#e8f1ff" stroke="#2f80ed" stroke-width="3"/>${em(x - 52, y, 0.88, chaveArte(v === 1))}${em(x + 48, y - 14, 0.7, bit(v))}${tx(x + 48, y + 38, nome, 21)}`;
const aviso = (x, y, v) => em(x, y, 1.15, luzCinto(v === 1)) + tx(x, y + 78, v ? 'aviso aceso' : 'aviso apagado', 20, '#148a32');
const zonas = meio => pil(135, 46, 'ENTRADA: recebe', COR.and) + pil(meio, 46, 'REGRA: transforma', '#8b4fd8') + pil(790, 46, 'SAÍDA: mostra', '#148a32');
const zonasCel = pil(230, 26, 'ENTRADA', COR.and, 120);

// a AND responde "os dois estão de cinto?"
const soAnd = () => zonas(430) + fioArte('M240,130 C300,130 300,170 371,170', 1, 8) + fioArte('M240,268 C300,268 300,212 371,212', 0, 8) + fioArte('M489,191 H700', 0, 8)
  + cartao(135, 130, 'Ana', 1) + cartao(135, 268, 'Caio', 0) + peca(430, 191, 'and', 'AND') + em(790, 191, 1.2, bit(0)) + tx(790, 262, 'os dois? NÃO', 21, '#148a32');
const soAndCel = () => zonasCel + fioArte('M118,162 C118,200 205,180 205,218', 1, 8) + fioArte('M342,162 C342,200 255,180 255,218', 0, 8) + fioArte('M230,332 V368', 0, 8)
  + cartao(118, 106, 'Ana', 1) + cartao(342, 106, 'Caio', 0) + peca(230, 276, 'and', 'AND') + em(230, 398, 0.85, bit(0)) + tx(98, 406, 'os dois?', 24, '#148a32') + tx(98, 286, 'REGRA', 20, '#8b4fd8') + tx(330, 406, 'NÃO', 28, '#148a32');
// a NOT vira a resposta
const andNot = () => zonas(455) + fioArte('M240,130 C280,130 280,170 311,170', 1, 8) + fioArte('M240,268 C280,268 280,212 311,212', 0, 8) + fioArte('M429,191 H481', 0, 8) + fioArte('M599,191 H738', 1, 8)
  + cartao(135, 130, 'Ana', 1) + cartao(135, 268, 'Caio', 0) + peca(370, 191, 'and', 'AND') + peca(540, 191, 'not', 'NOT') + em(455, 148, 0.6, bit(0)) + em(662, 148, 0.6, bit(1)) + aviso(790, 180, 1);
const andNotCel = () => zonasCel + fioArte('M118,162 C118,190 84,180 84,212', 1, 8) + fioArte('M342,162 C342,200 124,170 124,212', 0, 8) + fioArte('M163,270 H297', 0, 8) + fioArte('M356,330 V360', 1, 8)
  + cartao(118, 106, 'Ana', 1) + cartao(342, 106, 'Caio', 0) + peca(104, 270, 'and', 'AND') + peca(356, 270, 'not', 'NOT') + em(230, 270, 0.62, bit(0)) + em(424, 366, 0.5, bit(1)) + em(356, 377, 0.72, luzCinto(true)) + tx(230, 385, 'aviso aceso', 22, '#148a32');
// as duas peças andam uma até a outra: some o triângulo, fica a bolinha
const junta = (cx, cy, d) => {
  const anda = (de, corpo) => `<g>${corpo}<animateTransform attributeName="transform" type="translate" values="${de},0;${de},0;0,0" keyTimes="0;.45;1" dur="2s" fill="freeze"/></g>`;
  const some = '<animate attributeName="opacity" values="1;1;0" keyTimes="0;.8;1" dur="2.2s" fill="freeze"/>';
  return `<g opacity="0">${some}${anda(-d, peca(cx - 26, cy, 'and', 'AND'))}${anda(d, peca(cx + 26, cy, 'not', 'NOT'))}</g>
    <g>${caixa(cx, cy, 190, 150, COR.nand, em(cx - 6, cy - 18, 2, simbolo('nand', COR.nand)) + tx(cx, cy + 58, 'NAND', 27, COR.nand))}<circle class="vdica" cx="${cx + 38}" cy="${cy - 18}" r="20" fill="none" stroke="#ffcc13" stroke-width="6"/><animate attributeName="opacity" values="0;0;1" keyTimes="0;.8;1" dur="2.2s" fill="freeze"/></g>`;
};
const juntas = () => zonas(465) + fioArte('M240,130 C280,130 290,170 330,170', 1, 8) + fioArte('M240,268 C280,268 290,212 330,212', 0, 8) + fioArte('M600,191 H738', 1, 8)
  + '<path d="M330,170 H372 M330,212 H372 M558,191 H600" stroke="#9fb6cc" stroke-width="8"/>' + cartao(135, 130, 'Ana', 1) + cartao(135, 268, 'Caio', 0) + junta(465, 191, 60) + aviso(790, 180, 1);
const juntasCel = () => zonasCel + fioArte('M118,162 C118,190 196,180 196,204', 1, 8) + fioArte('M342,162 C342,190 264,180 264,204', 0, 8) + fioArte('M230,346 V366', 1, 8)
  + cartao(118, 106, 'Ana', 1) + cartao(342, 106, 'Caio', 0) + junta(230, 274, 70) + em(230, 402, 0.8, luzCinto(true)) + tx(106, 409, 'aviso aceso', 21, '#148a32');

export const CAMADAS_CINTO = { cintoAnd: soAnd, cintoAndCel: soAndCel, cintoNot: andNot, cintoNotCel: andNotCel, cintoNand: juntas, cintoNandCel: juntasCel };
