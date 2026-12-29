// O portão da garagem, a cena do OU nas expressões (C + B): dois jeitos de abrir, o controle OU o botão da parede.
// entradas: [controle pressionado, botão pressionado, motor ligado (só na regra de 3 entradas)]; saída: o portão. null = escondida ("?")
import { COR } from './arte.js';
import { tx, etiqueta, alvo, parte } from './cenas.js';

const carro = '<g transform="translate(320,246)"><path d="M-66,-8 L-48,-52 q4,-10 16,-10 H32 q12,0 16,10 L66,-8z" fill="#c22f3f"/><path d="M-50,-12 L-38,-46 q2,-6 8,-6 H30 q6,0 8,6 L50,-12z" fill="#bfe3ff"/><rect x="-84" y="-14" width="168" height="48" rx="18" fill="#e23b4b"/><circle cx="-58" cy="8" r="12" fill="#fff3c4" stroke="#a82432" stroke-width="3"/><circle cx="58" cy="8" r="12" fill="#fff3c4" stroke="#a82432" stroke-width="3"/><rect x="-26" y="4" width="52" height="16" rx="5" fill="#fff"/><rect x="-74" y="32" width="30" height="20" rx="6" fill="#263445"/><rect x="44" y="32" width="30" height="20" rx="6" fill="#263445"/></g>';
const botao = (x, y, r, on) => `${on ? `<circle cx="${x}" cy="${y}" r="${r + 11}" fill="${COR.um}" opacity=".28"/>` : ''}<circle cx="${x}" cy="${y + 4}" r="${r}" fill="${on ? '#b35c00' : '#1d4fae'}"/><circle cx="${x}" cy="${y + (on ? 3 : -2)}" r="${r}" fill="${on ? COR.um : COR.zero}" stroke="#fff" stroke-width="3"/>`;

export function cenaPortao([c, b, m], sai, op = {}) {
  const x0 = op.larga ? -140 : 0, W = op.larga ? 940 : 640, aviso = op.saida === 'aviso', abre = aviso ? !!(c && m) : sai === 1, tres = m !== null && m !== undefined;
  let s = `<rect x="${x0}" y="-140" width="${W}" height="620" fill="#9fd8ff"/><g fill="#fff" opacity=".9"><circle cx="60" cy="54" r="18"/><circle cx="84" cy="44" r="23"/><circle cx="108" cy="54" r="17"/><rect x="56" y="54" width="56" height="17" rx="8"/></g>`;
  s += `<rect x="${x0}" y="296" width="${W}" height="190" fill="#6cc07a"/><path d="M206,296 H434 L476,480 H164z" fill="#c3cad3"/>`;
  // garagem
  s += `<rect x="172" y="74" width="440" height="226" fill="#f6e6c8"/><path d="M152,82 L190,30 H594 L632,82z" fill="#b85a42"/><rect x="172" y="288" width="440" height="12" fill="#a98f66"/>`;
  // o portão enrola para cima e mostra o carro
  s += `<defs><clipPath id="pgclipe"><rect x="212" y="106" width="216" height="194"/></clipPath></defs><rect x="202" y="96" width="236" height="204" rx="6" fill="#5d6874"/><rect x="212" y="106" width="216" height="194" fill="${abre ? '#ffe9b0' : '#4a5663'}"/><g clip-path="url(#pgclipe)">${carro}<g class="${abre ? 'pgsobe' : ''}" ${abre ? 'transform="translate(0,-170)"' : ''}><rect x="212" y="106" width="216" height="194" fill="#eef3f8"/>${[0, 1, 2, 3, 4].map(k => `<path d="M212,${138 + k * 32} H428" stroke="#b4c1cf" stroke-width="4"/>`).join('')}<rect x="212" y="292" width="216" height="8" fill="#8a96a3"/></g></g>`;
  // com saida 'aviso', a saída é a luz vermelha: acesa enquanto o portão está fechado
  if (aviso) s += `${sai === 1 ? '<circle cx="526" cy="220" r="40" fill="#ff3b3b" opacity=".3"/>' : ''}<rect x="500" y="240" width="52" height="10" rx="5" fill="#4a5663"/><path d="M506,241 v-20 a20,20 0 0 1 40,0 v20z" fill="${sai === 1 ? '#ff3b3b' : sai === 0 ? '#8c5a58' : '#fff'}" stroke="${sai === null ? '#148a32' : '#7a2626'}" stroke-width="3"/>${sai === null ? tx(526, 235, '?', 26, '#148a32') : ''}${etiqueta(526, 272, 'luz vermelha', null, 16)}`;
  if (sai === null && !aviso) s += `<circle cx="320" cy="200" r="36" fill="#fff" stroke="#148a32" stroke-width="4" stroke-dasharray="8 6"/>${tx(320, 216, '?', 44, '#148a32')}`;
  // C: controle remoto, perto de quem chega de carro
  if (c !== null && c !== undefined) s += parte(op, 0, c ? 'controle pressionado' : 'controle solto', `${alvo(22, 118, 128, 212, op, 0)}${c ? [26, 42, 58].map((r, i) => `<path class="vonda" style="animation-delay:${i * 0.2}s" d="M${100 + r * 0.5},${140 - r * 0.5} a${r},${r} 0 0 1 ${r * 0.36},${r * 0.86}" fill="none" stroke="${COR.um}" stroke-width="6" stroke-linecap="round"/>`).join('') : ''}<circle cx="86" cy="146" r="11" fill="none" stroke="#8a96a3" stroke-width="5"/><rect x="50" y="156" width="72" height="122" rx="26" fill="#263445" stroke="#fff" stroke-width="4"/>${botao(86, 200, 20, c)}<circle cx="86" cy="248" r="8" fill="#5d6874"/>${etiqueta(86, 304, 'controle', c, 17)}`);
  // B: botão na parede, para quem está a pé
  if (b !== null && b !== undefined) s += parte(op, 1, b ? 'botão pressionado' : 'botão solto', tres ? `${alvo(470, 176, 112, 112, op, 1)}<rect x="494" y="184" width="64" height="66" rx="14" fill="#fff" stroke="#8a96a3" stroke-width="5"/>${botao(526, 217, 19, b)}${etiqueta(526, 268, 'botão', b, 17)}` : `${alvo(462, 128, 128, 160, op, 1)}<rect x="488" y="142" width="76" height="92" rx="16" fill="#fff" stroke="#8a96a3" stroke-width="5"/>${botao(526, 188, 24, b)}${etiqueta(526, 262, 'botão', b, 17)}`);
  // M: motor que puxa o portão; desligado, nada abre
  if (tres) s += parte(op, 2, m ? 'motor ligado' : 'motor desligado', `${alvo(452, 84, 148, 92, op, 2)}<path d="M438,116 H466" stroke="#5d6874" stroke-width="12"/><rect x="462" y="92" width="128" height="80" rx="14" fill="#e9eef4" stroke="#5d6874" stroke-width="5"/>${tx(526, 112, 'MOTOR', 16)}<rect x="497" y="118" width="58" height="28" rx="14" fill="${m ? COR.um : '#aab6c3'}"/><circle cx="${m ? 541 : 511}" cy="132" r="11" fill="#fff"/>${tx(526, 163, m ? 'LIGADO' : 'DESLIGADO', 14, m ? '#b35c00' : '#52749b')}`);
  return s;
}
