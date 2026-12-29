// O aviso do cinto (porta NAND): dois amigos no banco de trás e a luz vermelha no teto.
// A luz só apaga quando os DOIS estão de cinto. Entradas: [Ana de cinto, Caio de cinto]. Saída: aviso aceso.
// O carro é visto por dentro, no mesmo traço da cena do cinema (viva.js): formas chapadas, poucas cores, olhos de pontinho.
import { COR, fioArte, simbolo, chaveArte } from './arte.js';
import { tx, etiqueta, parte } from './cenas.js';

// lado: -1 = o cinto sai da janela da esquerda, 1 = da direita. cabelo: [atrás da cabeça, na frente da testa]
const AMIGOS = [
  { nome: 'Ana', x: 180, lado: -1, pele: '#f6c9a0', camisa: '#f9c440', manga: '#f07a35', gola: '#f07a35', calca: '#3f5fa8', cabelo: '#6b3a1e', forma: [
    '<path d="M-60,118 Q-60,56 0,56 Q60,56 60,118 V176 q-12,14 -26,4 H-34 q-14,10 -26,-4z"/>',
    '<path d="M-45,114 Q-44,68 0,68 Q44,68 45,114 Q18,106 0,80 Q-18,106 -45,114z"/><path d="M-51,86 Q-34,57 0,57 Q34,57 51,86" fill="none" stroke="#f2b632" stroke-width="8" stroke-linecap="round"/>'] },
  { nome: 'Caio', x: 460, lado: 1, pele: '#a9714b', camisa: '#1fae9a', manga: '#fff', gola: '#fff', calca: '#4a5563', cabelo: '#2a1a14', forma: [
    '<path d="M-47,120 Q-52,62 0,62 Q52,62 47,120z"/>',
    '<path d="M-46,112 Q-52,74 -28,66 Q-22,50 -4,56 Q10,46 22,58 Q42,58 44,76 Q54,86 46,112 Q38,96 26,92 Q-8,98 -30,90 Q-42,98 -46,112z"/>'] },
];
// lembra quem estava de cinto no desenho anterior, para animar só o cinto que acabou de ser colocado
let antes = [0, 0];

// símbolo do painel: a pessoa com o cinto atravessado
const iconeCinto = cor => `<circle cy="-15" r="8" fill="${cor}"/><path d="M-14,20 V6 q0,-10 10,-10 h8 q10,0 10,10 V20z" fill="${cor}"/><path d="M-10,-2 L12,18" stroke="#1b2431" stroke-width="5" stroke-linecap="round"/>`;
export const luzCinto = (aceso, s = 1) => `<g class="corviva" transform="scale(${s})">${aceso ? '<circle r="50" fill="#ff3b3b" opacity=".25"/>' : ''}<circle r="35" fill="#1b2431" stroke="${aceso ? '#ff3b3b' : '#5d6874'}" stroke-width="5"/>${aceso === null ? tx(0, 14, '?', 40, '#fff') : `<g class="${aceso ? 'cintopisca' : ''}">${iconeCinto(aceso ? '#ff4b4b' : '#5d6874')}</g>`}</g>`;

// amigo sentado de frente. O braço sai de dentro da manga; o cinto preso passa por cima
// do braço do lado da janela e por baixo do outro
const amigo = (p, preso, cinto) => {
  const braco = l => `<path d="M${l * 61},238 Q${l * 74},282 ${l * 58},312" fill="none" stroke="${p.pele}" stroke-width="22" stroke-linecap="round"/><circle cx="${l * 56}" cy="314" r="13" fill="${p.pele}"/><path d="M${l * 34},188 Q${l * 62},190 ${l * 82},242 q${l * 2},9 ${l * -7},11 l${l * -29},4z" fill="${p.manga}"/>`;
  return `<g transform="translate(${p.x},0)"><g fill="${p.cabelo}">${p.forma[0]}</g>
    <path d="M-48,330 L-50,210 Q-50,187 -26,186 H26 Q50,187 50,210 L48,330z" fill="${p.camisa}"/>
    <rect x="-14" y="150" width="28" height="38" fill="${p.pele}"/><path d="M-19,186 Q0,202 19,186" fill="${p.pele}" stroke="${p.gola}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-82,350 Q-68,300 -34,300 Q2,300 -4,350z M82,350 Q68,300 34,300 Q-2,300 4,350z" fill="${p.calca}"/>
    <circle cx="-44" cy="120" r="9" fill="${p.pele}"/><circle cx="44" cy="120" r="9" fill="${p.pele}"/><circle cy="118" r="44" fill="${p.pele}"/><g fill="${p.cabelo}">${p.forma[1]}</g>
    <g fill="#263445"><circle cx="-16" cy="121" r="5.5"/><circle cx="16" cy="121" r="5.5"/></g><g fill="#e2467f" opacity=".25"><circle cx="-28" cy="135" r="7"/><circle cx="28" cy="135" r="7"/></g>
    ${preso ? '<path d="M-14,137 Q0,158 14,137z" fill="#fff" stroke="#263445" stroke-width="4" stroke-linejoin="round"/>' : '<path d="M-9,143 H9" stroke="#263445" stroke-width="4.5" stroke-linecap="round"/>'}</g>
    <g transform="translate(${p.x},0)">${braco(p.lado)}</g>${cinto}<g transform="translate(${p.x},0)">${braco(-p.lado)}</g>`;
};
// x = distância do meio do amigo, para o lado da janela dele
const X = (p, d) => p.x + p.lado * d;
const faixa = p => `M${X(p, 102)},160 L${X(p, -66)},312`;
const tira = (d, extra = '') => `<path d="${d}" fill="none" stroke="#263445" stroke-width="17" stroke-linecap="round" ${extra}/>`;
const suporte = p => `<rect x="${X(p, 102) - 10}" y="148" width="20" height="25" rx="7" fill="#4a5563"/>`;
const fecho = (p, preso) => `<rect x="${X(p, -70) - 9}" y="308" width="18" height="34" rx="4" fill="#263445"/><rect x="${X(p, -70) - 5}" y="313" width="10" height="8" rx="2" fill="${preso ? '#1fa463' : '#ff4b4b'}"/>`;
const solto = p => `${tira(`M${X(p, 102)},162 V326`)}<rect x="${X(p, 102) - 13}" y="246" width="26" height="17" rx="4" fill="#4a5563"/><rect x="${X(p, 102) - 8}" y="263" width="16" height="19" rx="2" fill="#dfe6ee"/>`;

// o carro por dentro: paredes, janela de trás com a rua, bancos e portas
const casa = (x, y, w, cor) => `<rect x="${x}" y="${y}" width="${w}" height="50" fill="${cor}"/><path d="M${x - 5},${y} l7,-18 h${w - 4} l7,18z" fill="#e8593c"/><rect x="${x + w - 24}" y="${y + 13}" width="13" height="13" rx="2" fill="#5db4e6"/>`;
const banco = p => `<rect x="${p.x - 46}" y="72" width="92" height="80" rx="18" fill="#5f7087"/><rect x="${p.x - 90}" y="126" width="180" height="230" rx="22" fill="#71839b"/><path d="M${p.x - 60},172 V340 M${p.x + 60},172 V340" stroke="#5f7087" stroke-width="5" stroke-linecap="round"/>`;
const porta = l => { const x = d => 320 + l * d; return `<path d="M${x(320)},166 L${x(236)},160 V340 H${x(320)}z" fill="#a9b6c6"/><path d="M${x(320)},162 L${x(236)},156 V166 L${x(320)},176z" fill="#4a5563"/><path d="M${x(320)},244 L${x(278)},232" stroke="#71839b" stroke-width="18" stroke-linecap="round"/>`; };
const carro = () => `<rect width="640" height="340" fill="#e6dcc8"/><path d="M36,0 H78 V162 H30z M604,0 H562 V162 H610z" fill="#f3ecdd"/>
    <clipPath id="cintovidro"><path d="M134,154 Q134,24 190,22 Q320,12 450,22 Q506,24 506,154z"/></clipPath>
    <g clip-path="url(#cintovidro)"><rect width="640" height="200" fill="#8fcdf2"/><ellipse cx="335" cy="150" rx="120" ry="52" fill="#6cc04a"/><rect y="130" width="640" height="40" fill="#8a94a6"/><path d="M130,130 H510" stroke="#b9c1cf" stroke-width="5"/>${casa(236, 86, 48, '#f2c66a')}${casa(384, 88, 40, '#fff4dd')}</g>
    <path d="M134,154 Q134,24 190,22 Q320,12 450,22 Q506,24 506,154" fill="none" stroke="#263445" stroke-width="8"/>
    <rect y="154" width="640" height="190" fill="#8b9bb0"/>${porta(-1)}${porta(1)}${AMIGOS.map(banco).join('')}<rect x="296" y="168" width="48" height="162" rx="14" fill="#a9b6c6"/>`;

export function cenaCinto(ents, sai, op = {}) {
  const aceso = sai === null ? null : sai === 1;
  let c = carro();
  AMIGOS.forEach((p, k) => {
    const preso = ents[k] === 1, novo = preso && !antes[k], t = `${p.nome}: ${preso ? 'com cinto' : 'sem cinto'}`;
    const dica = op.dica !== k ? '' : preso ? `<path class="vdica" d="${faixa(p)}" fill="none" stroke="#ffcc13" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 12"/>` : `<rect class="vdica" x="${X(p, 102) - 20}" y="140" width="40" height="196" rx="16" fill="none" stroke="#ffcc13" stroke-width="7" stroke-dasharray="14 8"/>`;
    const corpo = amigo(p, preso, fecho(p, preso) + (preso ? tira(faixa(p), novo ? 'pathLength="100" class="cintopuxa"' : '') : solto(p)) + suporte(p));
    c += parte(op, k, t, `${corpo}${dica}<rect x="${k * 320}" y="60" width="320" height="280" fill="transparent"/>${etiqueta(p.x, 322, t, ents[k], 18)}`);
  });
  antes = [...ents];
  // luz de aviso no teto, com o "pim pim" enquanto está acesa
  c += `<path d="M258,0 H382 V56 q0,18 -18,18 H276 q-18,0 -18,-18z" fill="#4a5563"/><g transform="translate(320,36)">${aceso ? [42, 56].map((r, i) => `<circle class="vonda" style="animation-delay:${i * 0.3}s" r="${r}" fill="none" stroke="#ff5b5b" stroke-width="5"/>`).join('') : ''}${luzCinto(aceso, 0.84)}</g>
    <g transform="translate(320,87)"><rect x="-74" y="-16" width="148" height="32" rx="16" fill="${aceso ? '#e02f2f' : '#fff'}" stroke="#fff" stroke-width="2.5"/>${tx(0, 6.5, aceso === null ? 'aviso: ?' : aceso ? 'aviso: PIM PIM!' : 'aviso: apagado', 17.5, aceso ? '#fff' : COR.texto)}</g>`;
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
