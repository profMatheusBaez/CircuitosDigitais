// Blocos 3 e 4 do Módulo 2 (converter, subtrair) e blocos 2 a 4 do Módulo 3 (hexa em bytes, octal, hexa → decimal).
const L = (bits, alvo, instr, op = {}) => ({ tipo: 'lampadas', bits, alvo, pesos: op.pesos !== false, soma: op.soma !== false, instr,
  ok: op.ok || `Isso! ${alvo} em binário é ${alvo.toString(2).padStart(bits, '0')}.`, erro: op.erro || 'Comece pela maior lâmpada que cabe. Depois veja quanto falta.' });
const E = (instr, ops, certa, ok, erro, figura) => ({ tipo: 'escolha', instr, ops: ops.map(o => (Array.isArray(o) ? o : [o, 'txt'])), certa, ok, erro, ...(figura ? { figura } : {}) });

export const MODULO_CONV = {
  id: 'conv', titulo: 'Do decimal ao binário', historia: 'Pagar com notas', capa: 'binario',
  fases: [
    { nome: 'Conheça', micro: 'A maior que cabe', ganho: 'Você aprendeu a converter', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'Pagar 13 reais com notas.', cena: 'notas', legenda: 'Comece pela maior nota que cabe. Depois veja quanto falta. Repita.' },
        { titulo: 'As notas viram lâmpadas.', cena: 'notasLuz', legenda: 'Nota usada = lâmpada acesa (1). Nota que não cabe = apagada (0).' },
      ] },
      { tipo: 'conceito', nome: 'A MAIOR QUE CABE', frase: 'Para escrever um número em binário: acenda a <b>maior</b> lâmpada que cabe, veja quanto <b>falta</b> e repita.', figura: 'b-1101ps' },
      L(4, 6, 'Mostre o 6. Comece pela maior que cabe.'),
      L(4, 11, 'Mostre o 11.'),
      E('Para o 12, qual lâmpada acende primeiro?', ['8', '4', '2'], 0, 'Isso! 8 cabe no 12. Falta 4.', 'Qual é a MAIOR que cabe no 12?'),
    ] },
    { nome: 'Faça igual', micro: 'Sem a soma pronta', ganho: 'Você converte de cabeça', telas: [
      L(4, 13, 'Mostre o 13.', { soma: false }),
      L(4, 9, 'Mostre o 9.', { soma: false }),
      L(4, 14, 'Mostre o 14.', { soma: false }),
      E('Para o 7, a lâmpada do 8 acende?', ['Sim', 'Não'], 1, 'Isso! 8 é maior que 7: não cabe.', 'O 8 cabe dentro do 7?', 'b-0000p'),
    ] },
    { nome: 'Varie', micro: 'Par ou ímpar?', ganho: 'Você descobriu o truque do último bit', telas: [
      { tipo: 'conceito', nome: 'O ÚLTIMO BIT (o da direita)', frase: 'Número <b>par</b> termina em <b>0</b>. Número <b>ímpar</b> termina em <b>1</b>: só a lâmpada do 1 faz ímpar.', figura: 'b-0110ps' },
      E('Qual destes é PAR?', [['0111', 'b-0111'], ['1010', 'b-1010'], ['0011', 'b-0011']], 1, 'Isso! Termina em 0: é par (10).', 'Olhe só o último bit, o da direita.'),
      L(4, 10, 'Mostre o 10. Ele é par: o último bit fica apagado.', { soma: false }),
      E('Em binário, o 25 termina em:', ['0', '1'], 1, 'Isso! 25 é ímpar, então termina em 1.', '25 é par ou ímpar?'),
    ] },
    { nome: 'Sem ajuda', micro: 'Números grandes', ganho: 'Você converte até 255', telas: [
      { tipo: 'conceito', nome: 'NIBBLE (4 bits, meio byte)', frase: 'Um grupo de <b>4 bits</b> tem até nome: <b>nibble</b>. Dois nibbles fazem um <b>byte</b>.', figura: 'b-10110110p' },
      L(8, 100, 'Mostre o 100. Comece pela maior que cabe.'),
      L(8, 42, 'Mostre o 42.', { soma: false }),
      L(8, 200, 'Mostre o 200.', { soma: false }),
    ] },
    { nome: 'Desafio', micro: 'Números da vida real', ganho: 'Medalha da conversão', telas: [
      { tipo: 'historia', cena: 'camisa', texto: 'A camisa do seu jogador favorito é a 23.', destaque: 'Como o computador guarda esse número?' },
      L(8, 23, 'Mostre o 23.', { soma: false }),
      L(4, 13, 'Sem os valores de cima: mostre a camisa do goleiro, 13.', { pesos: false, soma: false, erro: 'Os valores são 8, 4, 2, 1, da esquerda para a direita.' }),
      E('Quantas lâmpadas precisa, no mínimo, para o 20?', ['4', '5', '8'], 1, 'Isso! 4 lâmpadas vão só até 15. Com 5 vai até 31.', 'Com 4 lâmpadas o maior é 15. O 20 cabe?'),
    ] },
  ],
};

// subtração como adição: a − b vira "b + ? = a", e o aluno acende as lâmpadas que faltam
// ajuda 3: cada botão traz a conta com o resultado; 2: a conta sem o resultado; 0: só a lâmpada
const F = (a, b, op = {}) => {
  const va = parseInt(a, 2), vb = parseInt(b, 2), falta = (va - vb).toString(2).padStart(a.length, '0');
  return { tipo: 'falta', a: va, b: vb, n: a.length, ajuda: op.ajuda ?? 2,
    instr: (op.instr || `Faça ${a} − ${b}: o que falta?`).replace(/ − /g, '\u00a0−\u00a0'), // a conta nunca quebra no meio da linha
    ok: `Isso! ${a} − ${b} = ${falta} (${va} − ${vb} = ${va - vb}).` };
};

export const MODULO_SUB = {
  id: 'sub', titulo: 'Subtrair e comparar', historia: 'O que falta para a espada?', capa: 'binario',
  fases: [
    { nome: 'Conheça', micro: 'O que falta?', ganho: 'Você subtraiu em binário', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'Quanto falta para a espada?', cena: 'faltaMoedas', legenda: 'A espada custa 3 moedas. Você só tem 1.' },
        { titulo: 'Subtrair é achar o que falta.', cena: 'faltaConta', legenda: '1 mais 2 dá 3. Então 3\u00a0−\u00a01\u00a0=\u00a02.' },
        { titulo: 'Nas lâmpadas, a pergunta é a mesma.', cena: 'faltaLampadas', legenda: 'Quais lâmpadas faltam acender para chegar a 3?' },
      ] },
      { tipo: 'conceito', titulo: 'Você já conhece!', nome: 'VAI 1 (o mesmo da adição)', frase: '<b>1 + 1 = 10</b>: termina em <b>0</b> e vai <b>1</b> para a coluna da esquerda.', figura: 'umMaisUm' },
      F('11', '01', { ajuda: 3 }),
      F('10', '01', { ajuda: 3 }),
      E('1 + ? termina em 0. Qual lâmpada falta?', [['0 (apagada)', 'luz-0'], ['1 (acesa)', 'luz-1']], 1, 'Isso! 1 + 1 = 10, que termina em 0.', '1 + 0 = 1. E 1 + 1?'),
    ] },
    { nome: 'Faça igual', micro: 'Coluna por coluna', ganho: 'Você subtrai 2 e 3 bits', telas: [
      F('11', '10'),
      F('110', '001'),
      F('110', '011'),
      E('010 + ? = 110. O que falta?', ['100', '010', '110'], 0, 'Isso! Então 110 − 010 = 100.', 'Coluna por coluna: 0 + ? = 0, 1 + ? = 1, 0 + ? = 1.', 'falta-110-010'),
    ] },
    { nome: 'Varie', micro: 'Quem é maior?', ganho: 'Você compara números binários', telas: [
      { tipo: 'conceito', nome: 'COMPARAR DA ESQUERDA', frase: 'Olhe da <b>esquerda</b> para a direita. Na primeira casa diferente, quem tem o <b>1</b> é o maior.', figura: 'b-1001p' },
      E('Qual é o MAIOR?', [['0111', 'b-0111'], ['1000', 'b-1000']], 1, 'Isso! 1000 é 8 e 0111 é 7.', 'Na primeira casa da esquerda, quem tem 1?'),
      E('Qual é o MAIOR?', [['1010', 'b-1010'], ['1001', 'b-1001']], 0, 'Isso! As duas começam com 10. Na 3ª casa, o 1010 tem o 1.', 'Vá da esquerda até achar uma casa diferente.'),
      E('Qual é o MENOR?', [['0110', 'b-0110'], ['0101', 'b-0101'], ['0111', 'b-0111']], 1, 'Isso! 0101 é 5.', 'Compare da esquerda, casa por casa.'),
    ] },
    { nome: 'Sem ajuda', micro: 'Sem as contas prontas', ganho: 'Você subtrai 4 bits', telas: [
      F('0111', '0010', { ajuda: 0 }),
      F('0110', '0101', { ajuda: 0 }),
      F('1100', '0101', { ajuda: 0 }),
    ] },
    { nome: 'Desafio', micro: 'Compras no jogo', ganho: 'Medalha da subtração', telas: [
      { tipo: 'historia', cena: 'escudo', texto: 'O escudo custa 13 moedas. Você tem\u00a04.', destaque: 'Quantas moedas faltam?' },
      F('1101', '0100', { ajuda: 0, instr: 'Escudo: 1101 − 0100. O que falta?' }),
      { tipo: 'historia', cena: 'capa', texto: 'A capa custa 10 moedas. Você tem\u00a03.', destaque: 'Quantas moedas faltam?' },
      F('1010', '0011', { ajuda: 0, instr: 'Capa: 1010 − 0011. O que falta?' }),
      E('Para o escudo faltam 1001. Para a capa, 0111. Onde falta mais?', [['1001', 'b-1001'], ['0111', 'b-0111']], 0, 'Isso! 1001 é 9 e 0111 é 7.', 'Compare da esquerda: quem tem o 1 primeiro?'),
    ] },
  ],
};

const H = (bits, alvo, instr, op = {}) => ({ tipo: 'lampadas', bits, alvo, grupo: op.grupo || 4, pesos: op.pesos !== false, soma: op.soma !== false, instr,
  ok: op.ok || 'Isso! Apelido certo.', erro: op.erro || 'Faça um grupo de cada vez: some as acesas de cada grupo.' });

// cada par do código na cor da sua luz: vermelho, verde, azul
const COD = c => ['#e02424', '#148a32', '#2f5bff'].map((cor, i) => `<span style="color:${cor}">${c.slice(i * 2, i * 2 + 2)}</span>`).join('');
const META = 'Sua cor ainda não é igual à meta. Ligue ou desligue uma luz e compare.';

export const MODULO_HEXBYTE = {
  id: 'hexbyte', titulo: 'As cores em hexa', historia: 'Pintando com bytes', capa: 'hexa',
  fases: [
    { nome: 'Conheça', micro: 'Uma cor = 3 bytes', ganho: 'Você leu uma cor em hexa', telas: [
      { tipo: 'historia', cena: 'cores', texto: 'Cada cor da tela é uma mistura de vermelho, verde e azul.', destaque: 'Cada um é um byte, escrito com 2 símbolos de hexa.' },
      { tipo: 'painel', instr: 'Arraste as 3 luzes e veja a cor e o código mudarem.' },
      { tipo: 'conceito', nome: 'COR = 3 BYTES (vermelho, verde, azul)', frase: '<b>FF</b> é a luz no máximo, <b>00</b> é apagada. FF0000: vermelho no máximo, verde e azul apagados.', figura: 'mix-FF0000' },
      { tipo: 'painel', lamp: true, mao: true, alvo: '00FF00', instr: `Ligue as luzes do código ${COD('00FF00')}.`, ok: 'Isso! Só o verde está em FF: a cor é verde.' },
      { tipo: 'painel', alvo: '00FFFF', instr: 'Monte a cor 00FFFF.', ok: 'Isso! Verde + azul no máximo = ciano, um azul bem claro.' },
      H(8, 0x80, 'Vermelho pela metade é o hexa 80. Mostre o hexa 80.'),
      { tipo: 'painel', lamp: true, alvo: 'FFFF00', instr: `Ligue as luzes do código ${COD('FFFF00')}.`, ok: 'Isso! Vermelho + verde formaram o amarelo.' },
    ] },
    { nome: 'Faça igual', micro: 'Do hexa para os bits', ganho: 'Você transforma hexa em bits', telas: [
      E('Que bits formam o C?', ['1100', '1010', '1110'], 0, 'Isso! C = 12 = 8 + 4.', 'C vale 12. Quais lâmpadas somam 12?'),
      H(8, 0x7E, 'Mostre o 7E.'),
      H(8, 0xC3, 'Mostre o C3.'),
      E('Que bits formam o 9?', ['1001', '0110', '1100'], 0, 'Isso! 9 = 8 + 1.', '9 = 8 + ?'),
    ] },
    { nome: 'Varie', micro: 'Dos bits para o hexa', ganho: 'Você dá apelido a qualquer byte', telas: [
      E('Que apelido tem este byte?', ['5A', 'A5', '55'], 0, 'Isso! 0101 = 5 e 1010 = A.', 'Grupo da esquerda primeiro.', 'g4-01011010p'),
      E('Que apelido tem este byte?', ['C9', '9C', 'CC'], 0, 'Isso! 1100 = C e 1001 = 9.', 'Esquerda: 8 + 4. Direita: 8 + 1.', 'g4-11001001p'),
      E('Que apelido tem este byte?', ['3F', 'F3', '33'], 0, 'Isso! 0011 = 3 e 1111 = F.', 'Some cada grupo de 4.', 'g4-00111111p'),
    ] },
    { nome: 'Sem ajuda', micro: 'Sem os valores', ganho: 'Você lê hexa sem ajuda', telas: [
      H(8, 0x2F, 'Sem os valores: mostre o 2F.', { pesos: false }),
      H(8, 0xB6, 'Mostre o B6.', { pesos: false }),
      H(8, 0x51, 'Mostre o 51.', { pesos: false }),
    ] },
    { nome: 'Desafio', micro: 'Misture cores', ganho: 'Medalha das cores', telas: [
      { tipo: 'historia', cena: 'cores', texto: 'Você vai escolher a cor do LED de um jogo.', destaque: 'Cada byte da cor é um grupo de lâmpadas!' },
      { tipo: 'painel', lamp: true, meta: true, alvo: 'FF00FF', instr: 'Ligue as luzes até sua cor ficar igual à meta.', ok: 'Isso! Vermelho + azul formaram o magenta: FF00FF.', erro: META },
      H(8, 0xA0, 'Um azul médio é o hexa A0. Mostre o A0.'),
      { tipo: 'painel', lamp: true, meta: true, alvo: 'FFFFFF', instr: 'Agora a meta é o branco. Que luzes você liga?', ok: 'Isso! As 3 luzes juntas formaram o branco: FFFFFF.', erro: META },
      E('Quantos bits tem uma cor inteira (3 bytes)?', ['8', '16', '24'], 2, 'Isso! 3 × 8 = 24 bits.', 'Cada byte tem 8 bits. São 3 bytes.'),
    ] },
  ],
};

export const MODULO_OCTAL = {
  id: 'octal', titulo: 'Octal a fundo', historia: 'Grupos de 3', capa: 'hexa',
  fases: [
    { nome: 'Conheça', micro: 'Grupos de 3, da direita', ganho: 'Você separou bits em grupos de 3', telas: [
      { tipo: 'zoom', camadas: [{ titulo: 'Polvo tem 8 braços. Octal vem de oito.', cena: 'polvo', legenda: 'Com 3 lâmpadas dá para contar de 0 até 7: são 8 números.' }] },
      { tipo: 'conceito', nome: 'OCTAL (grupos de 3 bits)', frase: 'No octal, os bits são cortados em grupos de <b>3</b>, começando pela <b>direita</b>. Cada grupo vale de 0 até 7.', figura: 'g3-011101ps' },
      H(3, 5, 'Mostre o 5 num grupo de 3.', { grupo: 3 }),
      H(6, 0o35, 'Mostre o 35 em octal: o 3 na esquerda e o 5 na direita.', { grupo: 3 }),
      E('Que apelido octal tem este grupo?', ['7', '6', '3'], 1, 'Isso! 4 + 2 = 6.', 'Os valores são 4, 2, 1.', 'g3-110p'),
    ] },
    { nome: 'Faça igual', micro: 'Do octal para os bits', ganho: 'Você transforma octal em bits', telas: [
      E('Que bits formam o 4 em octal?', ['100', '010', '001'], 0, 'Isso! Só a lâmpada do 4.', 'Valores 4, 2, 1.'),
      H(6, 0o27, 'Mostre o 27 em octal.', { grupo: 3 }),
      H(6, 0o61, 'Mostre o 61 em octal.', { grupo: 3 }),
      H(9, 0o144, 'Agora 3 grupos: mostre o 144 em octal.', { grupo: 3 }),
    ] },
    { nome: 'Varie', micro: 'Dos bits para o octal', ganho: 'Você dá apelido octal', telas: [
      E('Que apelido octal tem 110 010?', ['62', '26', '64'], 0, 'Isso! 110 = 6 e 010 = 2.', 'Um grupo de cada vez.', 'g3-110010p'),
      E('Que apelido octal tem 111 001?', ['71', '17', '77'], 0, 'Isso! 111 = 7 e 001 = 1.', 'Esquerda: 4 + 2 + 1.', 'g3-111001p'),
      E('Que apelido octal tem 011 011?', ['33', '66', '36'], 0, 'Isso! 3 e 3.', 'Cada grupo: 2 + 1.', 'g3-011011p'),
    ] },
    { nome: 'Sem ajuda', micro: 'Sem os valores', ganho: 'Você lê octal sem ajuda', telas: [
      H(6, 0o52, 'Sem os valores: mostre o 52 em octal.', { grupo: 3, pesos: false }),
      H(6, 0o70, 'Mostre o 70 em octal.', { grupo: 3, pesos: false }),
      H(9, 0o325, 'Mostre o 325 em octal.', { grupo: 3, pesos: false }),
    ] },
    { nome: 'Desafio', micro: 'Octal ou hexa?', ganho: 'Medalha do octal', telas: [
      E('No octal, os bits são cortados em grupos de:', ['3 bits', '4 bits', '8 bits'], 0, 'Isso! Octal = 3, hexa = 4.', 'Octal vai de 0 a 7.'),
      E('Qual destes NÃO pode ser octal?', ['17', '58', '70'], 1, 'Isso! No octal não existe o 8: vai só até 7.', 'Os símbolos do octal vão de 0 até 7.'),
      H(6, 0o77, 'Mostre o maior número de 2 símbolos em octal: 77.', { grupo: 3, pesos: false, ok: 'Isso! Tudo aceso: 77 em octal é 63.' }),
      E('Mais fácil de ler: 111111 ou 77?', ['111111', '77'], 1, 'Isso! É para isso que servem os apelidos.', 'Qual é mais curto?'),
    ] },
  ],
};

export const MODULO_HEXDEC = {
  id: 'hexdec', titulo: 'Hexa para decimal', historia: 'Pacotes de figurinhas', capa: 'hexa',
  fases: [
    { nome: 'Conheça', micro: 'Pacotes de 16', ganho: 'Você leu um hexa como número', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'Lembra das dezenas?', cena: 'dezenas', legenda: 'No 25, o 2 conta pacotes de 10 e o 5 conta as soltas.' },
        { titulo: 'No hexa, os pacotes são de 16.', cena: 'figurinhas', legenda: 'O símbolo da esquerda conta PACOTES DE 16. O da direita conta as soltas.' },
      ] },
      { tipo: 'conceito', nome: 'CASA DO 16', frase: 'Em <b>A5</b>, o A conta pacotes de 16 e o 5 conta soltas: <b>10 × 16 + 5 = 165</b>.', figura: 'g4-10100101s' },
      E('O hexa 10 vale quanto?', ['10', '16', '1'], 1, 'Isso! 1 pacote de 16 e 0 soltas.', 'O 1 da esquerda é um pacote de 16.', 'n-10'),
      E('O hexa 20 vale quanto?', ['20', '32', '36'], 1, 'Isso! 2 × 16 = 32.', '2 pacotes de 16 = ?', 'n-20'),
      E('O hexa 1F vale quanto?', ['31', '25', '16'], 0, 'Isso! 1 × 16 + 15 = 31.', 'F vale 15. 16 + 15 = ?', 'n-1F'),
    ] },
    { nome: 'Faça igual', micro: 'Conta de pacotes', ganho: 'Você converte hexa em decimal', telas: [
      E('O hexa 3C vale quanto?', ['60', '36', '312'], 0, 'Isso! 3 × 16 + 12 = 60.', 'C vale 12. 48 + 12 = ?', 'n-3C'),
      E('O hexa 80 vale quanto?', ['100', '128', '64'], 1, 'Isso! 8 × 16 = 128.', '8 pacotes de 16.', 'n-80'),
      E('O hexa FF vale quanto?', ['255', '150', '1515'], 0, 'Isso! 15 × 16 + 15 = 255, o maior byte.', 'F = 15: 15 pacotes de 16 + 15 soltas.', 'n-FF'),
    ] },
    { nome: 'Varie', micro: 'Do decimal para o hexa', ganho: 'Você converte decimal em hexa', telas: [
      { tipo: 'conceito', nome: 'QUANTOS PACOTES CABEM?', frase: 'Para o 50: cabem <b>3</b> pacotes de 16 (48) e sobram <b>2</b>. Então 50 = <b>32</b> em hexa.', figura: 'n-50 → 32' },
      E('Escreva o 20 em hexa.', ['14', '20', '1A'], 0, 'Isso! 1 pacote de 16 + 4 soltas.', 'Quantos pacotes de 16 cabem no 20? Sobra quanto?'),
      E('Escreva o 100 em hexa.', ['64', '100', '46'], 0, 'Isso! 6 × 16 = 96, sobram 4.', 'Cabem 6 pacotes de 16 (96).'),
      E('Escreva o 26 em hexa.', ['1A', '1B', '26'], 0, 'Isso! 16 + 10, e 10 é o A.', 'Sobram 10. Que símbolo vale 10?'),
    ] },
    { nome: 'Sem ajuda', micro: 'Ida e volta', ganho: 'Você vai e volta entre as bases', telas: [
      E('O hexa 2A vale quanto?', ['42', '210', '32'], 0, 'Isso! 32 + 10 = 42.', '2 pacotes = 32. A = 10.', 'n-2A'),
      H(8, 42, 'Mostre o número 42 (decimal) nas lâmpadas.', { ok: 'Isso! 42 = 2A: o 2 na esquerda e o A na direita.' }),
      E('Escreva o 255 em hexa.', ['FF', 'EE', '100'], 0, 'Isso! O maior byte.', 'Tudo aceso num byte é...'),
    ] },
    { nome: 'Desafio', micro: 'Três bases, um número', ganho: 'Medalha do hexadecimal', telas: [
      { tipo: 'conceito', nome: 'UM NÚMERO, 4 JEITOS', frase: 'O <b>65</b> (decimal) é <b>01000001</b> (binário), <b>101</b> (octal) e <b>41</b> (hexa). É o mesmo número!', figura: 'g4-01000001ps' },
      E('A letra A é guardada como 65. Escreva o 65 em hexa.', ['41', '65', 'A'], 0, 'Isso! 4 × 16 + 1 = 65.', 'Quantos pacotes de 16 cabem no 65?'),
      H(8, 0x41, 'Mostre o hexa 41.'),
      E('Qual destes NÃO é o número 255?', ['FF (hexa)', '377 (octal)', '200 (decimal)'], 2, 'Isso! FF e 377 (octal) são o 255. O 200 é outro número.', 'Converta cada um: FF = 15 × 16 + 15.'),
    ] },
  ],
};
