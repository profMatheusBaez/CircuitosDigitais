// O aviso do cinto (porta NAND): dois amigos no banco de trás e a luz vermelha no teto.
// A luz só apaga quando os DOIS estão de cinto. Entradas: [Ana de cinto, Caio de cinto]. Saída: aviso aceso.
// Desenho no mesmo estilo e na mesma cidade do cinema (viva.js): formas chapadas, poucas cores, os mesmos amigos.
import { COR, fioArte, simbolo, chaveArte } from './arte.js';
import { tx, etiqueta, parte } from './cenas.js';
import { GENTE, cabeloAtras, rosto } from './gente.js';

// lado: -1 = a janela fica à esquerda, 1 = à direita
const AMIGOS = [{ p: GENTE.find(g => g.nome === 'Ana'), x: 192, lado: -1 }, { p: GENTE.find(g => g.nome === 'Caio'), x: 448, lado: 1 }];
// lembra quem estava de cinto no desenho anterior, para animar só o cinto que acabou de ser colocado
let antes = [0, 0];

// símbolo do painel: a pessoa com o cinto atravessado
const iconeCinto = cor => `<circle cy="-15" r="8" fill="${cor}"/><path d="M-14,20 V6 q0,-10 10,-10 h8 q10,0 10,10 V20z" fill="${cor}"/><path d="M-10,-2 L12,18" stroke="#1b2431" stroke-width="5" stroke-linecap="round"/>`;
export const luzCinto = (aceso, s = 1) => `<g class="corviva" transform="scale(${s})">${aceso ? '<circle r="50" fill="#ff3b3b" opacity=".25"/>' : ''}<circle r="35" fill="#1b2431" stroke="${aceso ? '#ff3b3b' : '#5d6874'}" stroke-width="5"/>${aceso === null ? tx(0, 14, '?', 40, '#fff') : `<g class="${aceso ? 'cintopisca' : ''}">${iconeCinto(aceso ? '#ff4b4b' : '#5d6874')}</g>`}</g>`;

// amigo sentado de frente, com o meio do corpo em x
// colo: a parte do cinto que passa na cintura, por baixo dos braços
const sentado = ({ p, x }, preso, colo) => `<g transform="translate(${x},345) scale(1.4)">${cabeloAtras(p)}
    <path d="M-17,-52 V-26 M17,-52 V-26" stroke="${p.calca}" stroke-width="27" stroke-linecap="round"/>
    <path d="M-32,-100 q0,-18 18,-18 h28 q18,0 18,18 l3,48 h-70z" fill="${p.camisa}"/>${colo}
    <path d="M-26,-106 Q-44,-84 -31,-62 M26,-106 Q44,-84 31,-62" fill="none" stroke="${p.camisa}" stroke-width="17" stroke-linecap="round"/><circle cx="-27" cy="-54" r="8.5" fill="${p.pele}"/><circle cx="27" cy="-54" r="8.5" fill="${p.pele}"/>
    <path d="M-11,-119 q11,14 22,0z" fill="${p.pele}"/><rect x="-9" y="-134" width="18" height="18" fill="${p.pele}"/>${rosto(p, preso)}</g>`;
// posições do cinto, contadas do lado da janela para o meio do carro
const X = (a, dx) => a.x + a.lado * dx;
const faixaDe = a => `M${X(a, 74)},146 L${X(a, -50)},274`;
const fita = (d, extra = '', w = 13) => `<path d="${d}" fill="none" stroke="#263445" stroke-width="${w * 1.55}" stroke-linecap="round" ${extra}/><path d="${d}" fill="none" stroke="#dfe6ee" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const puxaDe = novo => (novo ? 'pathLength="100" class="cintopuxa"' : '');
const colo = (a, novo) => fita(`M${a.lado * 30},-54 H${a.lado * -34}`, puxaDe(novo), 9); // na escala do amigo
function cinto(a, preso, novo) {
  const topo = `<circle cx="${X(a, 74)}" cy="146" r="11" fill="#263445"/>`, puxa = puxaDe(novo);
  const fecho = `<g transform="translate(${X(a, -54)},280)"><rect x="-13" y="-14" width="26" height="32" rx="6" fill="#263445"/><rect x="-7" y="-8" width="14" height="10" rx="3" fill="${preso ? '#1fa463' : '#ff4b4b'}"/></g>`;
  if (preso) return fita(faixaDe(a), puxa) + topo + fecho;
  return fita(`M${X(a, 74)},146 V276`) + topo + `<g transform="translate(${X(a, 74)},212)"><rect x="-9" y="8" width="18" height="20" rx="3" fill="#ffd34d" stroke="#263445" stroke-width="3"/><rect x="-14" y="-12" width="28" height="24" rx="6" fill="#263445"/></g>` + fecho;
}

const janelas = l => l.map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="22" rx="3" fill="#ffd98a" opacity=".75"/>`).join('');
// a rua à noite e o carro aberto na frente, mostrando o banco de trás
const carro = () => `<rect width="640" height="340" fill="#2a3566"/><rect y="120" width="640" height="190" fill="#3d4a86"/>
    ${[[24, 40], [70, 84], [600, 30], [572, 92], [618, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff" opacity=".8"/>`).join('')}
    <rect x="-10" y="140" width="84" height="170" fill="#232c55"/><rect x="572" y="156" width="80" height="154" fill="#232c55"/>${janelas([[8, 160], [8, 206], [606, 178], [606, 224]])}
    <rect y="306" width="640" height="34" fill="#8a94a6"/><rect y="306" width="640" height="6" fill="#b9c1cf"/>
    <rect x="72" y="300" width="58" height="40" rx="9" fill="#263445"/><rect x="510" y="300" width="58" height="40" rx="9" fill="#263445"/>
    <path d="M50,316 V178 q0,-12 6,-24 L102,38 Q112,12 142,12 H498 Q528,12 538,38 L584,154 q6,12 6,24 V316 q0,12 -12,12 H62 q-12,0 -12,-12z" fill="#f2b632"/>
    <path d="M80,298 V180 L126,50 Q132,34 150,34 H490 Q508,34 514,50 L560,180 V298z" fill="#4a1626"/>
    <path d="M156,136 L168,58 q2,-10 12,-10 H460 q10,0 12,10 L484,136z" fill="#7d93b5"/><path d="M250,136 L282,48 h20 L270,136z M356,136 L388,48 h34 L390,136z" fill="#fff" opacity=".25"/>
    ${AMIGOS.map(({ x }) => `<rect x="${x - 34}" y="92" width="68" height="60" rx="18" fill="#6f2337"/><rect x="${x - 92}" y="146" width="184" height="170" rx="30" fill="#8e3148"/>`).join('')}
    <rect x="292" y="190" width="56" height="112" rx="14" fill="#6f2337"/><path d="M80,284 H560 V300 H80z" fill="#6f2337"/>`;

export function cenaCinto(ents, sai, op = {}) {
  const aceso = sai === null ? null : sai === 1;
  let c = carro();
  AMIGOS.forEach((a, k) => {
    const preso = ents[k] === 1, novo = preso && !antes[k], t = `${a.p.nome}: ${preso ? 'com cinto' : 'sem cinto'}`;
    const dica = op.dica !== k ? '' : preso ? `<path class="vdica" d="${faixaDe(a)}" fill="none" stroke="#ffcc13" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 12"/>` : `<rect class="vdica" x="${X(a, 74) - 21}" y="128" width="42" height="164" rx="16" fill="none" stroke="#ffcc13" stroke-width="7" stroke-dasharray="14 8"/>`;
    c += parte(op, k, t, `${sentado(a, preso, preso ? colo(a, novo) : '')}${cinto(a, preso, novo)}${dica}<rect x="${k * 320}" y="60" width="320" height="280" fill="transparent"/>`);
  });
  antes = [...ents];
  c += '<rect x="50" y="298" width="540" height="30" rx="12" fill="#f2b632"/>' + AMIGOS.map((a, k) => etiqueta(a.x, 314, `${a.p.nome}: ${ents[k] ? 'com cinto' : 'sem cinto'}`, ents[k], 18)).join('');
  // luz de aviso no teto, com o "pim pim" enquanto está acesa
  c += `<path d="M262,30 H378 V66 q0,18 -18,18 H280 q-18,0 -18,-18z" fill="#4a4152"/><g transform="translate(320,54)">${aceso ? [42, 56, 70].map((r, i) => `<circle class="vonda" style="animation-delay:${i * 0.2}s" r="${r}" fill="none" stroke="#ff5b5b" stroke-width="5"/>`).join('') : ''}${luzCinto(aceso, 0.84)}</g>
    <g transform="translate(320,106)"><rect x="-74" y="-16" width="148" height="32" rx="16" fill="${aceso ? '#e02f2f' : '#fff'}" stroke="#fff" stroke-width="2.5"/>${tx(0, 6.5, aceso === null ? 'aviso: ?' : aceso ? 'aviso: PIM PIM!' : 'aviso: apagado', 17.5, aceso ? '#fff' : COR.texto)}</g>`;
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
