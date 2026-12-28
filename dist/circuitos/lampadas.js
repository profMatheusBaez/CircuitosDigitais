// Perguntas em que o aluno monta a resposta acendendo lâmpadas, em vez de escolher um código pronto.
// acesas: número que já aparece aceso (o aluno parte dele); pesos: valor em cima; soma: resultado ao vivo embaixo
export const acende = (bits, alvo, instr, ok, erro, op = {}) => ({ tipo: 'lampadas', bits, alvo, pesos: true, soma: true, instr, ok, erro, ...op });
export const inicioLamp = t => Array.from({ length: t.bits }, (_, i) => ((t.acesas || 0) >> (t.bits - 1 - i)) & 1);

// hexa como número: o grupo da esquerda conta pacotes de 16, o da direita conta as soltas
export function contaPacotes(lamp) {
  const v = lamp.reduce((s, b) => s * 2 + b, 0), pac = v >> 4, sol = v & 15;
  return { pac, sol, total: v, hexa: [pac, sol].map(d => d.toString(16).toUpperCase()) };
}
export const pacotes = (alvo, instr, ok, op = {}) => acende(8, alvo, instr, ok, op.erro || 'Cada pacote vale 16. Veja quantos pacotes cabem e quantas soltas sobram.', { pacotes: true, ...op });
