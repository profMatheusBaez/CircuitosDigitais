// Mãozinha de luva branca, a única mão que mostra onde clicar no curso.
// Nas respostas (apontarOpcoes) ela aponta uma vez para cada uma, na ordem, e some: passa por todas as opções, então mostra onde clicar sem dar a resposta.
// A mão direita vista pelas costas, como o aluno vê a própria mão apontando: polegar, indicador esticado e os nós dos três dedos dobrados.
// Cada forma é um traço grosso de ponta redonda, primeiro azul e depois branco por cima.
const traco = (d, w, cor) => `<path d="${d}" stroke="${cor}" stroke-width="${w}"/>`;
const forma = partes => partes.map(([d, w]) => traco(d, w + 10, '#103765')).join('') + partes.map(([d, w]) => traco(d, w, '#fff')).join('');
const CORPO = `${forma([['M54,24 V100', 30], ['M22,86 Q30,110 52,116', 26], ['M80,76 V100', 25], ['M101,81 V104', 23], ['M118,90 V106', 18], ['M72,106 H98', 58]])}${traco('M70,131 Q114,132 122,108', 7, '#d5e4f3')}${traco('M67.5,78 V90 M91,80 V92 M111,87 V97', 5, '#103765')}${forma([['M54,148 H106', 23]])}${traco('M58,153 H102', 6, '#d5e4f3')}`;
const RISCO = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
export const LUVA = `<svg viewBox="-4 0 144 168"><circle class="luanel" cx="54" cy="12" r="14"/><g class="lumao" ${RISCO}>${CORPO}</g></svg>`;
// a mesma mão dentro de um desenho, com a ponta do dedo em (0,0). É ela que mostra onde clicar em todo o curso
export const luva = (escala = 0.6) => `<g class="corviva" transform="rotate(-14) scale(${escala}) translate(-54,-9)" ${RISCO}>${CORPO}</g>`;
// solta na página: a ponta do dedo fica perto do canto de cima, à esquerda
export const luvaSvg = (classe, larg, alt) => `<svg class="${classe}" viewBox="-6 -2 144 168" width="${larg}" height="${alt}" aria-hidden="true"><g ${RISCO}>${CORPO}</g></svg>`;

// perto da borda de baixo do desenho a mão ficaria cortada: ela deita, vindo do lado que tem espaço
export function deitarLuva(raiz) {
  raiz.querySelectorAll('.mao-fantasma > .corviva').forEach(g => {
    const m = g.getBoundingClientRect(), d = g.ownerSVGElement.getBoundingClientRect();
    if (m.height && m.bottom > d.bottom + 3) g.setAttribute('transform', g.getAttribute('transform').replace(/^rotate\([^)]*\)/, `rotate(${m.left + m.height > d.right ? 72 : -72})`));
  });
}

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
