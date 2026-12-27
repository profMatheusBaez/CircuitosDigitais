// Cenas do sinal: o repetidor de Wi-Fi e as luzes da festa (porta BUFFER) e o rádio de conversa (Tri-state).
import { COR } from './arte.js';
import { tx, etiqueta, parte, alvo, tocavel, anaRosto } from './cenas.js';

const em = (x, y, s, corpo) => `<g transform="translate(${x},${y}) scale(${s})">${corpo}</g>`;
const bit = (x, y, v, s = 1) => em(x, y, s, `<rect x="-24" y="-24" width="48" height="48" rx="12" fill="${v ? COR.um : COR.zero}" stroke="#fff" stroke-width="3"/>${tx(0, 11, v, 31, '#fff')}`);
// ondas que saem de (x,y); dir 1 = para a direita, -1 = para a esquerda; forca de 0 a 1
const ondas = (x, y, n, forca, dir = 1, cor = COR.um) => Array.from({ length: n }, (_, i) => `<path class="sinalanda" style="animation-delay:${i * 0.18}s" d="M${x + dir * i * 15},${y - 11 - i * 8} q${dir * (10 + i * 4)},${11 + i * 8} 0,${22 + i * 16}" fill="none" stroke="${cor}" stroke-width="${3 + forca * 4}" stroke-linecap="round" stroke-opacity="${forca}"/>`).join('');

// ---------- a casa e o Wi-Fi ----------
const roteador = (x, y, cor = '#3c4a59') => em(x, y, 1, `<path d="M-26,-8 V-54 M26,-8 V-54" stroke="${cor}" stroke-width="7" stroke-linecap="round"/><rect x="-44" y="-14" width="88" height="32" rx="10" fill="${cor}"/><circle cx="-24" cy="2" r="5" fill="#7dffb0"/><circle cx="-8" cy="2" r="5" fill="#7dffb0"/><rect x="10" y="-3" width="22" height="9" rx="4" fill="#fff" opacity=".35"/>`);
const repetidor = (x, y) => em(x, y, 1, `<path d="M-15,-34 V-66 M15,-34 V-66" stroke="#007d8b" stroke-width="7" stroke-linecap="round"/><rect x="-27" y="-38" width="54" height="70" rx="12" fill="#0097a7" stroke="#fff" stroke-width="3"/><circle cy="-16" r="6" fill="#7dffb0"/><path d="M-10,8 a14,14 0 0 1 20,0 M-5,15 a7,7 0 0 1 10,0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
const tomada = (x, y) => em(x, y, 1, '<rect x="-24" y="-26" width="48" height="52" rx="9" fill="#fff" stroke="#b9a88c" stroke-width="3"/><circle cx="-8" cy="0" r="4.5" fill="#4a5663"/><circle cx="8" cy="0" r="4.5" fill="#4a5663"/>');
const tablet = (x, y, roda, s = 1) => em(x, y, s, `<rect x="-76" y="-54" width="152" height="106" rx="14" fill="#263445"/><rect x="-66" y="-44" width="132" height="86" rx="6" fill="${roda ? '#8fd3ff' : '#4b5a6b'}"/>${roda
  ? '<path d="M-66,42 V14 l32,-26 l30,26 l26,-16 l44,28 v10 q0,6 -6,6 h-120 q-6,0 -6,-6z" fill="#3fb56b"/><circle cx="42" cy="-24" r="11" fill="#ffd83d"/><path d="M-13,-22 L20,-1 L-13,20z" fill="#fff" stroke="#103765" stroke-width="3" stroke-linejoin="round"/>'
  : '<circle cy="-1" r="19" fill="none" stroke="#8a96a3" stroke-width="7"/><path d="M0,-20 a19,19 0 0 1 19,19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0 0 -1;360 0 -1" dur="1.2s" repeatCount="indefinite"/></path>'}`);
// op.rep: 1 = repetidor na tomada
export function cenaWifi(_, __, op = {}) {
  const rep = op.rep;
  let c = `<rect x="-140" y="-140" width="940" height="620" fill="#cdeafd"/><rect x="-140" y="316" width="940" height="170" fill="#8fcf8a"/><path d="M-6,64 L320,2 L646,64z" fill="#d9705a"/><rect x="14" y="62" width="612" height="256" fill="#fff6e4"/><rect x="14" y="296" width="612" height="24" fill="#d8b98a"/>
    <path d="M222,62 V178 M418,62 V178" stroke="#d6c2a0" stroke-width="10"/>${[[118, 'sala'], [320, 'corredor'], [522, 'quarto']].map(([x, t]) => tx(x, 92, t, 19, '#8a7a60')).join('')}
    <path d="M54,296 V252 H182 V296" fill="#c89a62"/><path d="M430,296 V246 H614 V296" fill="#c89a62"/>`;
  c += roteador(118, 232) + tx(118, 282, 'roteador', 17, '#fff') + ondas(176, 196, 3, 1);
  c += tocavel(op, 'rep', 250, 108, 140, 180, rep ? repetidor(320, 212) + etiqueta(320, 270, 'repetidor', null, 16) : `${tomada(320, 212)}${etiqueta(320, 270, 'tomada livre', null, 15)}`);
  c += rep ? ondas(362, 190, 3, 1) : ondas(252, 158, 2, 0.4) + ondas(404, 158, 2, 0.18);
  return c + tablet(522, 178, rep) + etiqueta(522, 272, rep ? 'vídeo rodando' : 'vídeo travando', rep ? 1 : 0, 16);
}

// ---------- o recado antes e depois do repetidor ----------
const peca3 = (v, W, cel) => {
  const P = cel ? { r: [84, 98], fr: [84, 222], rep: [230, 250], fo: [376, 222], t: [364, 106] } : { r: [120, 170], fr: [292, 150], rep: [450, 190], fo: [608, 150], t: [768, 160] };
  const seta = (a, b, y, f) => `<path d="M${a},${y} H${b - 10}" stroke="${v ? COR.um : COR.zero}" stroke-width="${f ? 10 : 5}" stroke-opacity="${f ? 1 : 0.45}" stroke-dasharray="${f ? 'none' : '10 9'}"/><path d="M${b},${y} l-18,-13 v26z" fill="${v ? COR.um : COR.zero}" opacity="${f ? 1 : 0.45}"/>`;
  const n = (x, y, t, z = cel ? 21 : 20, cor) => tx(x, y, t, z, cor);
  if (cel) return `${roteador(P.r[0], P.r[1], '#5d6b79')}${n(84, 142, 'roteador')}${tablet(P.t[0], P.t[1], 1, 0.72)}${n(364, 166, 'quarto')}<path d="M84,156 V190 M364,190 V176" stroke="#9fb6cc" stroke-width="5" stroke-dasharray="4 7"/>${seta(120, 186, 226, 0)}${seta(274, 338, 226, 1)}<g opacity=".5">${bit(84, 226, v, 0.95)}</g>${em(230, 238, 1.1, repetidor(0, 0))}${bit(372, 226, v, 1.4)}${n(84, 284, 'fraco')}${n(372, 290, 'forte')}${n(230, 306, 'repetidor', 21, '#007d8b')}${tx(230, 372, `entra ${v}, sai ${v}`, 34)}`;
  return `${roteador(P.r[0], P.r[1], '#5d6b79')}${n(120, 216, 'roteador')}${seta(180, 256, 160, 0)}<g opacity=".5">${bit(P.fr[0], 160, v, 1)}</g>${n(292, 216, 'chega fraco')}${seta(330, 398, 160, 0)}${em(450, 172, 1.35, repetidor(0, 0))}${n(450, 246, 'repetidor', 20, '#007d8b')}${seta(500, 566, 160, 1)}${bit(612, 160, v, 1.5)}${n(612, 226, 'sai forte')}${seta(658, 684, 160, 1)}${tablet(768, 160, 1, 0.95)}${n(768, 236, 'quarto')}${tx(450, 306, `entra ${v}, sai ${v}`, 34)}`;
};
export const CAMADAS_SINAL = { recado1: () => peca3(1), recado1Cel: () => peca3(1, 0, true), recado0: () => peca3(0), recado0Cel: () => peca3(0, 0, true) };

// ---------- a festa: um botão para três luzes ----------
const globo = (x, y, v, forte, cor) => `<path d="M${x},58 V${y - 34}" stroke="#7583a6" stroke-width="5"/>${v ? `<circle cx="${x}" cy="${y}" r="${forte ? 48 : 42}" fill="${cor}" opacity="${forte ? 0.4 : 0.28}"/>` : ''}<circle cx="${x}" cy="${y}" r="33" fill="${v && forte ? cor : v ? '#5a5f7c' : '#5a6480'}" stroke="#fff" stroke-width="4"/>${v && !forte ? `<circle cx="${x}" cy="${y}" r="31" fill="${cor}" opacity=".42"/>` : ''}<path d="M${x - 16},${y - 10} a20,20 0 0 1 14,-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`;
// op.rep: 1 = BUFFER no fio
export function cenaFesta(_, __, op = {}) {
  const b = op.rep, cor = ['#ffd83d', '#ff7ab0', '#6fe0ff'];
  let c = `<rect x="-140" y="-140" width="940" height="620" fill="#26315c"/><rect x="-140" y="284" width="940" height="200" fill="#3f4d82"/>${[-120, -20, 80, 180, 280, 380, 480, 580, 680].map((x, i) => `<path d="M${x},14 h70 l-35,44z" fill="${['#e2467f', '#1fa463', '#ffb020', '#2f80ed'][i % 4]}"/>`).join('')}<path d="M-140,14 H800" stroke="#fff" stroke-width="4"/>`;
  c += `<path d="M112,196 H${b ? 176 : 322}" stroke="${COR.um}" stroke-width="6" stroke-opacity=".6"/>${b ? `<path d="M284,196 H322" stroke="${COR.um}" stroke-width="12"/>` : ''}<path d="M322,196 V256 H588 V206 M484,256 V206 M380,256 V206" fill="none" stroke="${COR.um}" stroke-width="${b ? 12 : 4}" stroke-opacity="${b ? 1 : 0.45}" stroke-linejoin="round"/>`;
  c += [380, 484, 588].map((x, i) => globo(x, 168, 1, b, cor[i])).join('');
  c += `<rect x="38" y="152" width="84" height="88" rx="16" fill="#fff" stroke="#b9c7d5" stroke-width="4"/><circle cx="80" cy="196" r="26" fill="${COR.um}"/>${tx(80, 206, 1, 27, '#fff')}${etiqueta(80, 266, 'botão', null, 16)}`;
  c += tocavel(op, 'rep', 166, 118, 128, 170, b ? `<rect x="176" y="150" width="108" height="92" rx="16" fill="#fff" stroke="${COR.buffer}" stroke-width="5"/><path d="M208,166 L254,190 L208,214z" fill="#fff" stroke="${COR.buffer}" stroke-width="5" stroke-linejoin="round"/>${tx(230, 235, 'BUFFER', 17, COR.buffer)}` : `<rect x="176" y="150" width="108" height="92" rx="16" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-width="4" stroke-dasharray="10 8"/>${tx(230, 260, 'espaço livre', 16, '#fff')}`);
  return c + etiqueta(484, 312, b ? 'luzes fortes' : 'luzes fracas', b ? 1 : 0, 18);
}

// ---------- rádio de conversa: um canal, uma voz por vez ----------
const caioRosto = '<path d="M-34,2 q-6,-46 34,-46 q40,0 34,46z" fill="#d08a2e"/><circle r="31" fill="#eebd93"/><path d="M-32,-4 q-2,-36 32,-37 q36,1 32,37 q-8,-14 -16,-18 q-20,8 -40,2 q-6,6 -8,16z" fill="#d08a2e"/><circle cx="-11" cy="3" r="4.5" fill="#263445"/><circle cx="11" cy="3" r="4.5" fill="#263445"/>';
const boca = fala => (fala ? '<ellipse cy="16" rx="8" ry="6" fill="#8a2f2f"><animate attributeName="ry" values="2;7;3;7;2" dur=".8s" repeatCount="indefinite"/></ellipse>' : '<path d="M-8,15 Q0,21 8,15" fill="none" stroke="#263445" stroke-width="3" stroke-linecap="round"/>');
// lado: de que lado fica o botão de falar
const radio = (cor, on, lado = -1) => `<path d="M${lado * 15},-56 V-96" stroke="#263445" stroke-width="9" stroke-linecap="round"/><rect x="${lado > 0 ? 24 + (on ? 0 : 6) : -36 - (on ? 0 : 6)}" y="-30" width="12" height="40" rx="5" fill="${on ? COR.um : '#6b7690'}"/><rect x="-30" y="-60" width="60" height="118" rx="13" fill="${cor}" stroke="#fff" stroke-width="3"/><rect x="-20" y="-48" width="40" height="22" rx="5" fill="${on ? '#ffe9a8' : '#d9f5e4'}"/><circle cy="-12" r="7" fill="${on ? '#ff5b5b' : '#00000040'}"/>${[8, 20, 32, 44].map(y => `<path d="M-16,${y} H16" stroke="#00000055" stroke-width="4" stroke-linecap="round"/>`).join('')}`;
const arvore = (x, y, s) => em(x, y, s, '<rect x="-8" y="-4" width="16" height="40" fill="#8a5a3c"/><path d="M0,-92 L42,-28 H22 L52,6 H-52 L-22,-28 H-42z" fill="#3f9a5a"/>');
// quatro amigos no mesmo canal: quem fala?
export const quatroRadios = () => `<rect width="640" height="320" rx="24" fill="#d3f0fb"/><path d="M0,250 q160,-30 320,-10 t320,-6 V320 H0z" fill="#7cc47c"/><path d="M80,66 H560 M80,66 V96 M240,66 V96 M400,66 V96 M560,66 V96" stroke="#7b8896" stroke-width="8" stroke-dasharray="2 14" stroke-linecap="round"/>${etiqueta(320, 34, 'um canal só', null, 20)}${[['Ana', '#8a3560'], ['Caio', '#23589c'], ['Bia', '#a8452f'], ['Leo', '#148a32']].map(([n, cor], i) => em(80 + i * 160, 196, 1.05, radio(cor, 0)) + etiqueta(80 + i * 160, 286, n, null, 20)).join('')}`;
// ents: [botão da Ana, botão do Caio]
export function cenaRadio([a, b], _, op = {}) {
  const briga = a && b, fala = a ? 'Ana' : b ? 'Caio' : null;
  let c = `<rect x="-140" y="-140" width="940" height="620" fill="#d3f0fb"/><circle cx="560" cy="30" r="22" fill="#ffd83d"/><path d="M-140,220 q160,-70 330,-20 t330,-10 t280,10 V480 H-140z" fill="#a9dca6"/>${arvore(238, 180, 0.8)}${arvore(424, 176, 0.9)}<path d="M-140,262 q200,-24 400,-4 t540,0 V480 H-140z" fill="#7cc47c"/>`;
  c += parte(op, 0, `Rádio da Ana: ${a ? 'falando' : 'botão livre'}`, `${alvo(4, 60, 206, 262, op, 0)}<path d="M28,300 v-46 q0,-42 40,-42 h16 q40,0 40,42 v46z" fill="#e2467f"/>${em(76, 164, 1.25, anaRosto + boca(a))}${em(166, 214, 1, radio('#8a3560', a, -1))}<circle cx="150" cy="254" r="13" fill="#f6c9a0"/>${etiqueta(104, 300, `Ana: ${a ? 'falando' : 'botão livre'}`, a, 15)}`);
  c += parte(op, 1, `Rádio do Caio: ${b ? 'falando' : 'botão livre'}`, `${alvo(430, 60, 206, 262, op, 1)}<path d="M516,300 v-46 q0,-42 40,-42 h16 q40,0 40,42 v46z" fill="#0097a7"/>${em(564, 164, 1.25, caioRosto + boca(b))}${em(474, 214, 1, radio('#23589c', b, 1))}<circle cx="490" cy="254" r="13" fill="#eebd93"/>${etiqueta(536, 300, `Caio: ${b ? 'falando' : 'botão livre'}`, b, 15)}`);
  if (a) c += ondas(204, 130, 3, 1, 1, briga ? '#e23b3b' : COR.um);
  if (b) c += ondas(436, 130, 3, 1, -1, briga ? '#e23b3b' : COR.um);
  // o rádio do aluno, no meio
  c += `<path d="M352,108 V62" stroke="#263445" stroke-width="11" stroke-linecap="round"/><rect x="262" y="104" width="116" height="180" rx="22" fill="#6a3fb5" stroke="#fff" stroke-width="4"/><rect x="274" y="118" width="92" height="66" rx="9" fill="${briga ? '#ffd6d6' : fala ? '#ffe9a8' : '#e3edf5'}"/>`;
  c += briga ? `<path d="M282,142 l9,-14 l9,24 l9,-26 l10,28 l10,-28 l9,26 l10,-22 l8,12" fill="none" stroke="#d42f2f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${tx(320, 176, 'CHIADO!', 17, '#b51f1f')}` : fala ? tx(320, 145, fala, 21) + tx(320, 170, '"oi!"', 20, '#b35c00') : tx(320, 145, 'canal', 18, '#52749b') + tx(320, 167, 'livre', 18, '#52749b');
  return c + [204, 220, 236, 252, 268].map(y => `<path d="M290,${y} H350" stroke="#ffffff66" stroke-width="5" stroke-linecap="round"/>`).join('') + etiqueta(320, 308, 'seu rádio', null, 15);
}
