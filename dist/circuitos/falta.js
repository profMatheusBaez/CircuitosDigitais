// Subtração em binário como adição: a − b vira "b + ? = a".
// Só a lógica (sem tela), para poder ser testada. Colunas: 0 é a da esquerda, n − 1 é a da direita.
// Em cada coluna o aluno escolhe a lâmpada que falta (0 ou 1): a soma precisa terminar no bit de cima.
const bitsDe = (v, n) => Array.from({ length: n }, (_, j) => (v >> (n - 1 - j)) & 1);

export function novaFalta(a, b, n) {
  if (a < b || b < 0 || a >= 2 ** n) throw new Error(`Subtração fora do alcance: ${a} − ${b} com ${n} bits`);
  return { n, tem: bitsDe(b, n), chegar: bitsDe(a, n), falta: Array(n).fill(null), vai: Array(n).fill(0), j: n - 1, erro: false, ultimo: null };
}
// a conta da coluna da vez, testando a lâmpada x: parcelas, total em binário e se serve
export function testar(st, x) {
  const parcelas = [...(st.vai[st.j] ? [1] : []), st.tem[st.j], x], total = parcelas.reduce((s, v) => s + v, 0);
  return { parcelas, total, texto: total.toString(2), serve: (total & 1) === st.chegar[st.j] };
}
export const certaFalta = st => (st.j < 0 ? null : testar(st, 0).serve ? 0 : 1);
// aplica a escolha do aluno; devolve true se estava certa
export function responderFalta(st, x) {
  if (st.j < 0) return false;
  const r = testar(st, x);
  if (!r.serve) { st.erro = true; return false; }
  st.erro = false; st.ultimo = r; st.falta[st.j] = x;
  if (r.total > 1 && st.j > 0) st.vai[st.j - 1] = 1;
  st.j--;
  return true;
}
