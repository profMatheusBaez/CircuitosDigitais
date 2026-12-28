// O que é o hexa, com figurinhas: as mesmas figurinhas em pacotes de 10 (o número da escola) e em pacotes de 16 (o hexa).
// Só a lógica (sem tela), para poder ser testada.
// passo: 'fechar' (montar os pacotes) → 'contar' (cada clique conta um pacote ou uma solta) → próximo tamanho de pacote → 'fim' (os dois lado a lado)
export const divide = (total, tam) => [Math.floor(total / tam), total % tam];
export const simbolo = n => n.toString(16).toUpperCase(); // 10 soltas viram um símbolo só: A
export const escrito = (total, tam) => divide(total, tam).map(simbolo).join('');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const frase = (total, tam) => { const [p, s] = divide(total, tam); return `${plural(p, 'pacote', 'pacotes')} e ${plural(s, 'solta', 'soltas')}`; };

function abrir(st, tam) {
  const [pac, sol] = divide(st.total, tam);
  return Object.assign(st, { tam, passo: 'fechar', certo: [pac, sol], fechados: Array(pac).fill(false), conta: [0, 0], aviso: '' });
}
export function novoPacote(total, dez = false) {
  if (!Number.isInteger(total) || total < 16 || total > 80) throw new Error(`Quantidade fora do que cabe na tela: ${total}`);
  return abrir({ total, dez }, dez ? 10 : 16);
}
// clicar num grupo: os cheios viram pacote; o último, incompleto, só avisa. Devolve true se fechou
export function fechar(st, i) {
  if (st.passo !== 'fechar' || st.fechados[i]) return false;
  if (i >= st.certo[0]) { st.aviso = `Aqui ${st.certo[1] === 1 ? 'é só 1' : `são só ${st.certo[1]}`}: não enche um pacote de ${st.tam}.`; return false; }
  st.fechados[i] = true; st.aviso = ''; return true;
}
// clicar numa coluna (0 = pacotes, 1 = soltas) conta mais um; uma pergunta por vez: primeiro os pacotes, depois as soltas
export function contar(st, c) {
  if (st.passo !== 'contar' || c !== proximo(st)) return false;
  st.conta[c]++; return true;
}
export const passoPronto = st => (st.passo === 'fechar' ? st.fechados.every(Boolean) : st.passo === 'contar' && st.conta.every((n, c) => n === st.certo[c]));
export function avancar(st) {
  if (st.passo === 'fechar') { st.passo = 'contar'; st.aviso = ''; } else if (st.tam === 10) abrir(st, 16); else st.passo = 'fim';
}
export function pergunta(st) {
  if (st.aviso) return st.aviso;
  if (st.passo === 'fechar') {
    if (st.tam === 10) return `${st.total} figurinhas. Feche os pacotes de 10.`;
    return st.dez ? 'As mesmas figurinhas. Agora, pacotes de 16.' : `${st.total} figurinhas. Feche ${st.certo[0] === 1 ? 'um pacote' : 'os pacotes'} de 16.`;
  }
  if (st.passo === 'contar') {
    const s = st.certo[1], letra = s > 9 ? ` (letra ${simbolo(s)})` : '';
    return passoPronto(st) ? `${frase(st.total, st.tam)}${letra}: escreve ${st.tam === 16 ? escrito(st.total, 16).split('').join(' e ') : st.total}.` : proximo(st) ? 'E quantas ficaram soltas?' : `Quantos pacotes de ${st.tam}?`;
  }
  return 'Só mudou o tamanho do pacote!';
}
// o próximo clique certo (mão fantasma e testes): índice do grupo ou da coluna; -1 quando o passo acabou
export const proximo = st => (st.passo === 'fechar' ? st.fechados.indexOf(false) : st.passo === 'contar' ? st.conta.findIndex((n, c) => n < st.certo[c]) : -1);

// rapido: um clique conta a coluna toda (depois que o aluno já contou uma a uma); mao: false esconde a mão fantasma até ele errar
export const figurinhas = (total, op = {}) => { novoPacote(total); return { tipo: 'pacote', total, dez: !!op.dez, rapido: !!op.rapido, mao: op.mao !== false, ok: op.ok || `Isso! São as mesmas ${total} figurinhas. Contar de 16 em 16 é o hexa.` }; };
