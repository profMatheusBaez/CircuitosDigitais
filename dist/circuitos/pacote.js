// Do decimal para o hexa com figurinhas: o aluno fecha pacotes de 16, acende quantos pacotes fechou
// e depois acende quantas figurinhas sobraram. Só a lógica (sem tela), para poder ser testada.
// passo: 'fechar' → 'pac' (lâmpadas dos pacotes) → 'sol' (lâmpadas das soltas) → 'fim'
export function novoPacote(total) {
  if (!Number.isInteger(total) || total < 16 || total > 80) throw new Error(`Quantidade fora do que cabe na tela: ${total}`);
  return { total, pac: total >> 4, sol: total & 15, fechados: Array(total >> 4).fill(false), passo: 'fechar', lamp: { pac: [0, 0, 0, 0], sol: [0, 0, 0, 0] }, aviso: '' };
}
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const acesoEm = (st, g) => st.lamp[g].reduce((s, v) => s * 2 + v, 0);
export const hexaDe = st => st.total.toString(16).toUpperCase();
// clicar num grupo: os cheios (16) viram pacote; o último, incompleto, só avisa. Devolve true se fechou
export function fechar(st, i) {
  if (st.passo !== 'fechar' || st.fechados[i]) return false;
  if (i >= st.pac) { st.aviso = `Aqui ${st.sol === 1 ? 'é só 1' : `são só ${st.sol}`}: não enche um pacote de 16.`; return false; }
  st.fechados[i] = true; st.aviso = ''; return true;
}
export function mexer(st, i) {
  const l = st.lamp[st.passo]; if (!l) return false;
  l[i] = 1 - l[i]; return true;
}
export const passoPronto = st => (st.passo === 'fechar' ? st.fechados.every(Boolean) : st.passo !== 'fim' && acesoEm(st, st.passo) === st[st.passo]);
export function avancar(st) { st.aviso = ''; st.passo = { fechar: 'pac', pac: st.sol ? 'sol' : 'fim', sol: 'fim' }[st.passo] || 'fim'; }
export function pergunta(st) {
  if (st.aviso) return st.aviso;
  if (st.passo === 'fechar') return `Você tem ${st.total} figurinhas. Feche ${st.pac === 1 ? 'um pacote' : 'os pacotes'} de 16.`;
  if (st.passo === 'pac') return `Você fechou ${plural(st.pac, 'pacote', 'pacotes')}. Mostre o ${st.pac}.`;
  if (st.passo === 'sol') return `${st.sol === 1 ? 'Sobrou 1 solta' : `Sobraram ${st.sol} soltas`}. Mostre o ${st.sol}.`;
  return `${st.total} figurinhas = ${hexaDe(st)} em hexa`;
}
// o próximo clique certo (mão fantasma e testes): índice do grupo ou da lâmpada
export function proximo(st) {
  if (st.passo === 'fechar') return st.fechados.indexOf(false);
  const l = st.lamp[st.passo]; return l ? l.findIndex((v, i) => v !== ((st[st.passo] >> (3 - i)) & 1)) : -1;
}
export const figurinhas = (total, op = {}) => {
  const st = novoPacote(total);
  return { tipo: 'pacote', total, ok: op.ok || `Isso! ${plural(st.pac, 'pacote', 'pacotes')} e ${plural(st.sol, 'solta', 'soltas')}: ${total} em hexa é ${hexaDe(st)}.`, abre: op.abre };
};
