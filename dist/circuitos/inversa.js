// Letras do nome da porta que contam o que ela faz, cada uma sempre na sua cor:
// N (NAND, NOR, XNOR) = inverte a SAÍDA: vermelho, igual à bolinha na saída do símbolo.
// X (XOR, XNOR) = eXclusivo, acende só com entradas diferentes: a mesma cor da curva extra do símbolo e do x de "OU exclusivo".
// A bolinha e a curva são desenhadas em arte.js. O resto do nome fica na cor da porta.
const NOME = /\b(?:X?N|X)(?=(?:AND|OR)\b| é de NOT)|\bOU ex(?=clusiv)/;
const SVG = 'http://www.w3.org/2000/svg';
const CLASSE = { n: 'ninv', x: 'xexc' };

// separa "a NAND e a XNOR" em pedaços: [['a ', ''], ['N', 'n'], ['AND e a ', ''], ['X', 'x'], ['N', 'n'], ['OR', '']]
export function pedacos(texto) {
  const r = []; let resto = texto, m;
  while ((m = NOME.exec(resto))) {
    const letras = m[0].startsWith('OU e') ? 'x' : m[0], i = m.index + m[0].length - letras.length;
    if (i) r.push([resto.slice(0, i), '']);
    for (const l of letras) r.push([l, l.toLowerCase()]);
    resto = resto.slice(i + letras.length);
  }
  if (resto) r.push([resto, '']);
  return r;
}

export function marcaLetras(raiz) {
  const nos = [], anda = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (anda.nextNode()) if (NOME.test(anda.currentNode.data) && !anda.currentNode.parentElement.closest('style,script,title,x-nome')) nos.push(anda.currentNode);
  for (const no of nos) {
    const svg = no.parentElement.namespaceURI === SVG;
    // no HTML o nome inteiro vai num elemento só, para não virar dois itens dentro de um botão flex
    const caixa = svg ? document.createDocumentFragment() : document.createElement('x-nome');
    const branco = getComputedStyle(no.parentElement)[svg ? 'fill' : 'color'] === 'rgb(255, 255, 255)'; // letra branca = fundo escuro: cor mais clara
    for (const [t, letra] of pedacos(no.data)) {
      if (!letra) { caixa.append(t); continue; }
      const n = svg ? document.createElementNS(SVG, 'tspan') : document.createElement('x-n');
      n.setAttribute('class', CLASSE[letra] + (branco ? ' claro' : '')); n.textContent = t; caixa.append(n);
    }
    no.replaceWith(caixa);
  }
}
