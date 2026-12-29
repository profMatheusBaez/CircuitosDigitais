// Mãozinha de luva branca: aponta uma vez para cada resposta, na ordem, e some.
// Passa por todas as opções, então mostra onde clicar sem dar a resposta.
export const LUVA = `<svg viewBox="0 0 120 152"><circle class="luanel" cx="52" cy="14" r="13"/><g class="lumao"><path d="M40,72 V20 a12,12 0 0 1 24,0 V60 a10,10 0 0 1 19,0 V64 a9.5,9.5 0 0 1 19,2 V94 C102,112 94,124 86,126 H50 C40,122 34,112 28,102 L13,84 a10,10 0 0 1 15,-13 L40,82 Z"/><path d="M64,60 V80 M83,64 V82 M40,82 V90" fill="none"/><rect x="37" y="122" width="60" height="24" rx="12"/></g></svg>`;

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
    mao.style.left = r.right - c.left - Math.min(r.width * 0.2, alto * 0.75) + 'px';
    mao.style.top = r.top - c.top + r.height * 0.7 + 'px';
    if (!mao.classList.contains('visivel')) { void mao.offsetWidth; mao.classList.add('visivel'); }
    await espera(480);
    mao.classList.add('aperta'); await espera(520); mao.classList.remove('aperta');
  }
  memoria.luva = chave;
  mao.classList.remove('visivel'); await espera(350); mao.remove();
}
