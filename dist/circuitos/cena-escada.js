// A luz da escada, a cena da XOR (A ⊕ B): um interruptor embaixo, outro em cima, e a mesma luz.
// entradas: [A: interruptor de baixo, B: interruptor de cima]; saída: a luz. null = escondida ("?")
import { COR } from './arte.js';
import { tx, etiqueta, alvo, parte } from './cenas.js';

const interruptor = (x, y, v) => `<rect x="${x - 34}" y="${y - 48}" width="68" height="96" rx="14" fill="#fff" stroke="#8a96a3" stroke-width="5"/><rect x="${x - 18}" y="${y - 30}" width="36" height="60" rx="9" fill="#dbe3ec"/><rect x="${x - 18}" y="${v ? y - 30 : y}" width="36" height="30" rx="9" fill="${v ? COR.um : COR.zero}"/>`;
export function cenaEscada([a, b], sai, op = {}) {
  const x0 = op.larga ? -140 : 0, W = op.larga ? 940 : 640, on = sai === 1;
  let c = `<rect x="${x0}" y="-140" width="${W}" height="620" fill="${on ? '#fff3d6' : '#cfd6ea'}"/><path d="M${x0},306 H196 ${[0, 1, 2, 3, 4, 5].map(k => `V${272 - k * 26} H${246 + k * 38}`).join(' ')} H${x0 + W} V480 H${x0}z" fill="#b98a5e"/><path d="M196,306 ${[0, 1, 2, 3, 4, 5].map(k => `V${272 - k * 26} H${246 + k * 38}`).join(' ')} H${x0 + W}" fill="none" stroke="#8a5f3a" stroke-width="7"/><path d="M200,206 L440,62" stroke="#8a5f3a" stroke-width="11" stroke-linecap="round"/>${[0, 1, 2, 3].map(k => `<path d="M${222 + k * 64},${194 - k * 38} V${254 - k * 40}" stroke="#8a5f3a" stroke-width="6"/>`).join('')}`;
  c += `<path d="M320,-140 V34" stroke="#4a5663" stroke-width="6"/>${on ? '<circle cx="320" cy="62" r="72" fill="#ffd83d" opacity=".45"/>' : ''}<circle cx="320" cy="66" r="27" fill="${on ? '#ffd83d' : '#f1f4f8'}" stroke="#4a5663" stroke-width="4"/><path d="M286,48 q34,-34 68,0z" fill="#4a5663"/>${sai === null ? tx(320, 78, '?', 32, '#148a32') : etiqueta(320, 122, on ? 'luz acesa' : 'luz apagada', sai, 17)}`;
  c += parte(op, 0, a ? 'interruptor A ligado' : 'interruptor A desligado', `${alvo(24, 118, 160, 166, op, 0)}${interruptor(104, 186, a)}${etiqueta(104, 262, 'embaixo', a, 17)}`);
  c += parte(op, 1, b ? 'interruptor B ligado' : 'interruptor B desligado', `${alvo(458, -4, 160, 140, op, 1)}${interruptor(538, 52, b)}${etiqueta(538, 122, 'em cima', b, 17)}`);
  return c;
}
