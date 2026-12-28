// NAND e NOR são a AND e a OR com a SAÍDA invertida. O que inverte aparece sempre em vermelho:
// o N do nome (aqui) e a bolinha na saída do símbolo (arte.js). O resto fica na cor da porta original.
const NOME = /\bN(?=(?:AND|OR)\b| é de NOT)/;
const SVG = 'http://www.w3.org/2000/svg';

// separa "a NAND e a NOR" em pedaços: [['a ', false], ['N', true], ['AND e a ', false], ['N', true], ['OR', false]]
export function pedacos(texto) {
  const r = []; let resto = texto, m;
  while ((m = NOME.exec(resto))) { if (m.index) r.push([resto.slice(0, m.index), false]); r.push(['N', true]); resto = resto.slice(m.index + 1); }
  if (resto) r.push([resto, false]);
  return r;
}

export function marcaN(raiz) {
  const nos = [], anda = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (anda.nextNode()) if (NOME.test(anda.currentNode.data) && !anda.currentNode.parentElement.closest('style,script,title,x-nome')) nos.push(anda.currentNode);
  for (const no of nos) {
    const svg = no.parentElement.namespaceURI === SVG;
    // no HTML o nome inteiro vai num elemento só, para não virar dois itens dentro de um botão flex
    const caixa = svg ? document.createDocumentFragment() : document.createElement('x-nome');
    const branco = getComputedStyle(no.parentElement)[svg ? 'fill' : 'color'] === 'rgb(255, 255, 255)'; // letra branca = fundo escuro: vermelho mais claro
    for (const [t, inverte] of pedacos(no.data)) {
      if (!inverte) { caixa.append(t); continue; }
      const n = svg ? document.createElementNS(SVG, 'tspan') : document.createElement('x-n');
      n.setAttribute('class', branco ? 'ninv claro' : 'ninv'); n.textContent = t; caixa.append(n);
    }
    no.replaceWith(caixa);
  }
}
