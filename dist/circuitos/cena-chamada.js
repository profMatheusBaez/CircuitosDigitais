// A chamada de vídeo, a cena da Tri-state: microfone aberto manda a voz; fechado, não manda nada (Z).
// Dois microfones abertos ao mesmo tempo misturam as vozes: ninguém entende (conflito).
import { COR } from './arte.js';
import { tx, etiqueta, alvo, parte, anaRosto } from './cenas.js';

const caioRosto = '<path d="M-34,2 q-6,-46 34,-46 q40,0 34,46z" fill="#d08a2e"/><circle r="31" fill="#eebd93"/><path d="M-32,-4 q-2,-36 32,-37 q36,1 32,37 q-8,-14 -16,-18 q-20,8 -40,2 q-6,6 -8,16z" fill="#d08a2e"/><circle cx="-11" cy="3" r="4.5" fill="#263445"/><circle cx="11" cy="3" r="4.5" fill="#263445"/><path d="M-9,15 Q0,23 9,15" fill="none" stroke="#263445" stroke-width="3" stroke-linecap="round"/>';
const boca = '<ellipse cy="17" rx="9" ry="6" fill="#8a2f2f"><animate attributeName="ry" values="2;8;3;7;2" dur=".8s" repeatCount="indefinite"/></ellipse>';
const micro = (on, s = 1) => `<g transform="scale(${s})"><rect x="-8" y="-20" width="16" height="26" rx="8" fill="#fff"/><path d="M-14,-4 a14,14 0 0 0 28,0 M0,10 V18 M-8,18 H8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${on ? '' : '<path d="M-18,-18 L18,18" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M-18,-18 L18,18" stroke="#e23b4b" stroke-width="6" stroke-linecap="round"/>'}</g>`;
const ondas = (x, y, dir, cor) => [0, 1, 2].map(i => `<path class="vonda" style="animation-delay:${i * 0.18}s" d="M${x + dir * i * 14},${y - 12 - i * 7} q${dir * (10 + i * 3)},${12 + i * 7} 0,${24 + i * 14}" fill="none" stroke="${cor}" stroke-width="6" stroke-linecap="round"/>`).join('');
// a janela de cada amigo na chamada, com o botão do microfone embaixo
const janela = (x, nome, rosto, camisa, fundo, on, op, k) => parte(op, k, `Microfone ${k ? 'do' : 'da'} ${nome}: ${on ? 'aberto' : 'fechado'}`, `${alvo(x - 104, 22, 208, 296, op, k)}<rect x="${x - 96}" y="30" width="192" height="180" rx="18" fill="${fundo}" stroke="${on ? COR.um : '#8fa3b8'}" stroke-width="${on ? 8 : 5}"/><path d="M${x - 58},206 v-12 q0,-44 42,-44 h32 q42,0 42,44 v12z" fill="${camisa}"/><g transform="translate(${x},118) scale(1.35)">${rosto}${on ? boca : ''}</g><circle cx="${x}" cy="246" r="32" fill="${on ? COR.um : '#5d6874'}" stroke="#fff" stroke-width="4"/><g transform="translate(${x},246)">${micro(on)}</g>${etiqueta(x, 298, `${nome}: ${on ? 'aberto' : 'fechado'}`, on, 16)}`);

// ents: [microfone da Ana, microfone do Caio]
export function cenaChamada([a, b], _, op = {}) {
  const briga = a && b, fala = a ? 'Ana' : b ? 'Caio' : null, x0 = op.larga ? -140 : 0, W = op.larga ? 940 : 640;
  let c = `<rect x="${x0}" y="-140" width="${W}" height="620" fill="#263445"/>`;
  c += janela(112, 'Ana', anaRosto, '#e2467f', '#ffe3ee', a, op, 0) + janela(528, 'Caio', caioRosto, '#0097a7', '#dff3f6', b, op, 1);
  // no meio, o alto-falante do aluno: o que ele ouve
  if (a) c += ondas(222, 120, 1, briga ? '#ff6b6b' : COR.um);
  if (b) c += ondas(418, 120, -1, briga ? '#ff6b6b' : COR.um);
  c += `<rect x="262" y="66" width="116" height="140" rx="20" fill="#fff" stroke="${briga ? '#e23b4b' : fala ? COR.um : '#8fa3b8'}" stroke-width="5"/>`;
  c += briga ? `<path d="M276,114 l9,-20 9,34 9,-38 10,40 10,-38 9,36 10,-32 9,20" fill="none" stroke="#e23b4b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${tx(320, 164, 'não dá para', 16, '#b51f1f')}${tx(320, 184, 'entender!', 17, '#b51f1f')}` : fala ? tx(320, 122, '"Oi!"', 32, '#b35c00') + tx(320, 158, fala, 20) + tx(320, 182, 'falando', 16, '#52749b') : tx(320, 132, 'silêncio', 21, '#52749b') + tx(320, 158, 'ninguém fala', 15, '#52749b');
  return c + etiqueta(320, 232, 'você ouve', null, 16);
}
// quatro amigos na mesma chamada: quem fala?
export const quatroNaChamada = () => `<rect width="640" height="320" rx="24" fill="#263445"/>${etiqueta(320, 34, 'uma chamada só', null, 20)}${[['Ana', '#e2467f', '#ffe3ee'], ['Caio', '#0097a7', '#dff3f6'], ['Bia', '#1fa463', '#e2f6e8'], ['Leo', '#8b4fd8', '#efe5fb']].map(([n, cor, f], i) => `<rect x="${14 + i * 156}" y="66" width="144" height="146" rx="16" fill="${f}" stroke="#8fa3b8" stroke-width="4"/><circle cx="${86 + i * 156}" cy="136" r="42" fill="${cor}"/>${tx(86 + i * 156, 152, n[0], 44, '#fff')}<g transform="translate(${86 + i * 156},246)"><circle r="26" fill="#5d6874" stroke="#fff" stroke-width="3"/>${micro(0, 0.8)}</g>${etiqueta(86 + i * 156, 296, n, null, 19)}`).join('')}`;
