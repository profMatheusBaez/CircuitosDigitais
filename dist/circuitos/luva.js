// Mãozinha de luva branca: aponta uma vez para cada resposta, na ordem, e some.
// Passa por todas as opções, então mostra onde clicar sem dar a resposta.
// A mão direita vista pelas costas, como o aluno vê a própria mão apontando: polegar, indicador esticado e os nós dos três dedos dobrados.
// Cada forma é um traço grosso de ponta redonda, primeiro azul e depois branco por cima.
const traco = (d, w, cor) => `<path d="${d}" stroke="${cor}" stroke-width="${w}"/>`;
const forma = partes => partes.map(([d, w]) => traco(d, w + 10, '#103765')).join('') + partes.map(([d, w]) => traco(d, w, '#fff')).join('');
export const LUVA = `<svg viewBox="-4 0 144 168"><circle class="luanel" cx="54" cy="12" r="14"/><g class="lumao" fill="none" stroke-linecap="round" stroke-linejoin="round">${forma([['M54,24 V100', 30], ['M22,86 Q30,110 52,116', 26], ['M80,76 V100', 25], ['M101,81 V104', 23], ['M118,90 V106', 18], ['M72,106 H98', 58]])}${traco('M70,131 Q114,132 122,108', 7, '#d5e4f3')}${traco('M67.5,78 V90 M91,80 V92 M111,87 V97', 5, '#103765')}${forma([['M54,148 H106', 23]])}${traco('M58,153 H102', 6, '#d5e4f3')}</g></svg>`;

const espera = ms => new Promise(r => setTimeout(r, ms));

export async function apontarOpcoes(caixa, memoria, chave) {
  if (!caixa || memoria.luva === chave) return;
  const opcoes = [...caixa.querySelectorAll('.vbt:not(:disabled)')];
  if (!opcoes.length) return;
  const mao = document.createElement('span');
  mao.className = 'vluva corviva'; mao.setAttribute('aria-hidden', 'true'); mao.innerHTML = LUVA;
  caixa.append(mao);
  await espera(250);
  for (const b of opcoes) {
    if (!mao.isConnected) return; // o aluno já respondeu: a tela mudou
    const c = caixa.getBoundingClientRect(), r = b.getBoundingClientRect(), alto = Math.max(60, Math.min(130, r.height * 0.66));
    mao.style.height = alto + 'px';
    mao.style.left = r.right - c.left - Math.min(r.width * 0.2, alto * 0.8) + 'px';
    mao.style.top = r.top - c.top + r.height * 0.7 + 'px';
    if (!mao.classList.contains('visivel')) { void mao.offsetWidth; mao.classList.add('visivel'); }
    await espera(480);
    mao.classList.add('aperta'); await espera(520); mao.classList.remove('aperta');
  }
  memoria.luva = chave;
  mao.classList.remove('visivel'); await espera(350); mao.remove();
}
