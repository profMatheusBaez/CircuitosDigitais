// O aviso do cinto (porta NAND): dois amigos no banco de trás e a luz vermelha no teto.
// A luz só apaga quando os DOIS estão de cinto. Entradas: [Ana de cinto, Caio de cinto]. Saída: aviso aceso.
// O carro é uma imagem 3D pronta (img/cinto-*.webp, feita no Blender com ferramentas/carro-cinto.py), leve para os PCs da escola.
import { COR, fioArte, simbolo, chaveArte } from './arte.js';
import { tx, etiqueta, parte } from './cenas.js';

const IMG = { solto: new URL('./img/cinto-solto.webp', import.meta.url).href, preso: new URL('./img/cinto-preso.webp', import.meta.url).href };
// cada amigo ocupa uma metade da imagem; faixa = caminho do cinto preso, solta = onde o cinto fica pendurado
const AMIGOS = [
  { nome: 'Ana', x: 176, meio: 0, faixa: 'M78,160 L92,174 L105,188 L117,204 L131,218 L146,234 L162,248 L178,262 L195,276 L212,289 L229,302 L246,315', solta: [56, 144] },
  { nome: 'Caio', x: 464, meio: 320, faixa: 'M562,160 L548,174 L535,188 L523,204 L509,218 L494,234 L478,248 L462,262 L445,276 L428,289 L411,302 L394,315', solta: [548, 144] },
];
// lembra quem estava de cinto no desenho anterior, para animar só o cinto que acabou de ser colocado
let antes = [0, 0];

// símbolo do painel: a pessoa com o cinto atravessado
const iconeCinto = cor => `<circle cy="-15" r="8" fill="${cor}"/><path d="M-14,20 V6 q0,-10 10,-10 h8 q10,0 10,10 V20z" fill="${cor}"/><path d="M-10,-2 L12,18" stroke="#1b2431" stroke-width="5" stroke-linecap="round"/>`;
export const luzCinto = (aceso, s = 1) => `<g class="corviva" transform="scale(${s})">${aceso ? '<circle r="50" fill="#ff3b3b" opacity=".25"/>' : ''}<circle r="35" fill="#1b2431" stroke="${aceso ? '#ff3b3b' : '#5d6874'}" stroke-width="5"/>${aceso === null ? tx(0, 14, '?', 40, '#fff') : `<g class="${aceso ? 'cintopisca' : ''}">${iconeCinto(aceso ? '#ff4b4b' : '#5d6874')}</g>`}</g>`;

// metade da imagem de um amigo; os dois desenhos ficam sempre carregados, para a troca não piscar
const foto = (qual, k, extra = '') => `<image href="${IMG[qual]}" width="640" height="340" preserveAspectRatio="none" clip-path="url(#cintolado${k})" ${extra}/>`;

export function cenaCinto(ents, sai, op = {}) {
  const aceso = sai === null ? null : sai === 1;
  let c = `<defs>${AMIGOS.map((p, k) => `<clipPath id="cintolado${k}"><rect x="${p.meio - k}" width="321" height="340"/></clipPath><mask id="cintofaixa${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="340"><path d="${p.faixa}" fill="none" stroke="#fff" stroke-width="30" pathLength="100" class="cintopuxa"/></mask>`).join('')}</defs>`;
  AMIGOS.forEach((p, k) => {
    const preso = ents[k] === 1, novo = preso && !antes[k], t = `${p.nome}: ${preso ? 'com cinto' : 'sem cinto'}`;
    // cinto novo: a faixa atravessa e, no fim, entra o desenho completo
    const corpo = foto('solto', k) + (novo ? `<g mask="url(#cintofaixa${k})">${foto('preso', k)}</g>` : '') + foto('preso', k, preso ? (novo ? 'class="cintochega"' : '') : 'opacity="0"');
    const [bx, by] = p.solta;
    const dica = op.dica === k ? (preso ? `<path class="vdica" d="${p.faixa}" fill="none" stroke="#ffcc13" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 12"/>` : `<rect class="vdica" x="${bx}" y="${by}" width="36" height="196" rx="16" fill="none" stroke="#ffcc13" stroke-width="7" stroke-dasharray="14 8"/>`) : '';
    c += parte(op, k, t, `${corpo}${dica}<rect x="${p.meio}" y="60" width="320" height="280" fill="transparent"/>${etiqueta(p.x, 322, t, ents[k], 18)}`);
  });
  antes = [...ents];
  // luz de aviso no teto, com o "pim pim" enquanto está acesa
  c += `<g transform="translate(320,36)">${aceso ? [42, 56, 70].map((r, i) => `<circle class="vonda" style="animation-delay:${i * 0.2}s" r="${r}" fill="none" stroke="#ff5b5b" stroke-width="5"/>`).join('') : ''}${luzCinto(aceso, 0.84)}</g>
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
