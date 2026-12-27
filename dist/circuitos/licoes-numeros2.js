// Blocos 3 e 4 do Módulo 2 (converter, subtrair) e blocos 2 a 4 do Módulo 3 (hexa em bytes, octal, hexa → decimal).
import { acende, pacotes } from './lampadas.js';
const L = (bits, alvo, instr, op = {}) => ({ tipo: 'lampadas', bits, alvo, pesos: op.pesos !== false, soma: op.soma !== false, acesas: op.acesas || 0, instr,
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
      L(4, 12, 'Mostre o 12. Comece pela maior que cabe.', { ok: 'Isso! O 8 cabe no 12. Faltava 4.' }),
    ] },
    { nome: 'Faça igual', micro: 'Sem a soma pronta', ganho: 'Você converte de cabeça', telas: [
      L(4, 13, 'Mostre o 13.', { soma: false }),
      L(4, 9, 'Mostre o 9.', { soma: false }),
      L(4, 14, 'Mostre o 14.', { soma: false }),
      L(4, 7, 'Mostre o 7. A lâmpada do 8 cabe?', { soma: false, ok: 'Isso! 8 é maior que 7: não cabe. 4 + 2 + 1 = 7.' }),
    ] },
    { nome: 'Varie', micro: 'Par ou ímpar?', ganho: 'Você descobriu o truque do último bit', telas: [
      { tipo: 'conceito', nome: 'O ÚLTIMO BIT (o da direita)', frase: 'Número <b>par</b> termina em <b>0</b>. Número <b>ímpar</b> termina em <b>1</b>: só a lâmpada do 1 faz ímpar.', figura: 'b-0110ps' },
      L(4, 6, 'Aqui está o 7. Apague uma lâmpada para virar 6, que é par.', { acesas: 7, ok: 'Isso! Sem a lâmpada do 1, o número fica par.', erro: 'Olhe só o último bit, o da direita.' }),
      L(4, 10, 'Mostre o 10. Ele é par: o último bit fica apagado.', { soma: false }),
      L(5, 25, 'Mostre o 25. Ele é ímpar: como fica o último bit?', { soma: false, ok: 'Isso! 16 + 8 + 1 = 25. Ímpar termina em 1.' }),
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
      L(5, 20, 'Mostre o 20. Com 4 lâmpadas não cabe: agora são 5.', { ok: 'Isso! 4 lâmpadas vão só até 15. Com 5 vai até 31.' }),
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
      F('110', '010'),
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

const H = (bits, alvo, instr, op = {}) => ({ tipo: 'lampadas', bits, alvo, grupo: op.grupo || 4, pesos: op.pesos !== false, soma: op.soma !== false, acesas: op.acesas || 0, instr,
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
      H(4, 12, 'Acenda as lâmpadas até formar o C.', { ok: 'Isso! 8 + 4 = 12, e 12 é o C.', erro: 'O C vale 12. Quais lâmpadas somam 12?' }),
      H(8, 0x7E, 'Mostre o 7E.'),
      H(8, 0xC3, 'Mostre o C3.'),
      H(4, 9, 'Acenda as lâmpadas até formar o 9.', { ok: 'Isso! 8 + 1 = 9.', erro: '9 = 8 + quanto?' }),
    ] },
    { nome: 'Varie', micro: 'Dos bits para o hexa', ganho: 'Você dá apelido a qualquer byte', telas: [
      H(8, 0x5A, 'Acenda 0101 1010. Que apelido aparece?', { ok: 'Isso! 0101 = 5 e 1010 = A: o apelido é 5A.', erro: '1 é acesa e 0 é apagada. Faça um grupo de cada vez.' }),
      H(8, 0x9C, 'Aqui está o C9. Troque os grupos de lado e forme o 9C.', { acesas: 0xC9, ok: 'Isso! 1001 = 9 e 1100 = C: o apelido é 9C.', erro: 'Esquerda: 9 = 8 + 1. Direita: C = 8 + 4.' }),
      H(8, 0x3F, 'Aqui está o 3E. Acenda só mais uma e forme o 3F.', { acesas: 0x3E, ok: 'Isso! Com a lâmpada do 1, o E (14) vira F (15).', erro: 'O 3 já está certo. Falta 1 no grupo da direita.' }),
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
      H(8, 0xE0, 'Um vermelho bem forte é o hexa E0. Mostre o E0.', { ok: 'Isso! E = 8 + 4 + 2 = 14, e o 0 é tudo apagado.', erro: 'O E vale 14: 8 + 4 + 2. O grupo da direita fica apagado.' }),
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
      H(3, 6, 'Acenda 110. Que apelido aparece?', { grupo: 3, ok: 'Isso! 4 + 2 = 6.', erro: '1 é acesa e 0 é apagada.' }),
    ] },
    { nome: 'Faça igual', micro: 'Do octal para os bits', ganho: 'Você transforma octal em bits', telas: [
      H(3, 4, 'Acenda as lâmpadas até formar o 4.', { grupo: 3, ok: 'Isso! Só a lâmpada do 4: 100.', erro: 'Uma lâmpada sozinha já vale 4.' }),
      H(6, 0o27, 'Mostre o 27 em octal.', { grupo: 3 }),
      H(6, 0o61, 'Mostre o 61 em octal.', { grupo: 3 }),
      H(9, 0o144, 'Agora 3 grupos: mostre o 144 em octal.', { grupo: 3 }),
    ] },
    { nome: 'Varie', micro: 'Dos bits para o octal', ganho: 'Você dá apelido octal', telas: [
      H(6, 0o62, 'Acenda 110 010. Que apelido aparece?', { grupo: 3, ok: 'Isso! 110 = 6 e 010 = 2: o apelido é 62.', erro: '1 é acesa e 0 é apagada. Faça um grupo de cada vez.' }),
      H(6, 0o17, 'Aqui está o 71. Troque os grupos de lado e forme o 17.', { grupo: 3, acesas: 0o71, ok: 'Isso! 001 = 1 e 111 = 7: o apelido é 17.', erro: 'Esquerda: só a do 1. Direita: 4 + 2 + 1.' }),
      H(6, 0o33, 'Aqui está o 32. Acenda só mais uma e forme o 33.', { grupo: 3, acesas: 0o32, ok: 'Isso! Com a lâmpada do 1, o 2 vira 3.', erro: 'O 3 da esquerda já está certo. Falta 1 na direita.' }),
    ] },
    { nome: 'Sem ajuda', micro: 'Sem os valores', ganho: 'Você lê octal sem ajuda', telas: [
      H(6, 0o52, 'Sem os valores: mostre o 52 em octal.', { grupo: 3, pesos: false }),
      H(6, 0o70, 'Mostre o 70 em octal.', { grupo: 3, pesos: false }),
      H(9, 0o325, 'Mostre o 325 em octal.', { grupo: 3, pesos: false }),
    ] },
    { nome: 'Desafio', micro: 'Octal ou hexa?', ganho: 'Medalha do octal', telas: [
      H(3, 7, 'Mostre o maior número que cabe num grupo de 3.', { grupo: 3, ok: 'Isso! 7 é o maior. Por isso o octal não tem 8 nem 9.', erro: 'Ainda dá para acender mais.' }),
      H(6, 0o10, 'Em octal, depois do 7 vem o 10 (um-zero). Forme o 10.', { grupo: 3, acesas: 7, ok: 'Isso! Depois do 7 o octal vai para 10: não existe o 8.', erro: 'O 1 fica no grupo da esquerda. O da direita fica em 0.' }),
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
      pacotes(0x10, 'Forme o hexa 10 e veja quanto vale.', 'Isso! 1 pacote de 16 e 0 soltas: vale 16.', { erro: 'O 1 da esquerda é um pacote de 16. Na direita, tudo apagado.' }),
      pacotes(0x20, 'Forme o hexa 20 e veja quanto vale.', 'Isso! 2 pacotes de 16: vale 32.', { erro: 'São 2 pacotes de 16 e nenhuma solta.' }),
      pacotes(0x1F, 'Forme o hexa 1F e veja quanto vale.', 'Isso! 1 pacote de 16 + 15 soltas: vale 31.', { erro: '1 pacote na esquerda. O F é o grupo da direita todo aceso.' }),
    ] },
    { nome: 'Faça igual', micro: 'Conta de pacotes', ganho: 'Você converte hexa em decimal', telas: [
      pacotes(0x3C, 'Forme o hexa 3C e veja quanto vale.', 'Isso! 3 × 16 + 12 = 60.', { erro: '3 pacotes na esquerda. Na direita, o C: 8 + 4.' }),
      pacotes(0x80, 'Forme o hexa 80 e veja quanto vale.', 'Isso! 8 × 16 = 128.', { erro: 'São 8 pacotes na esquerda e nenhuma solta.' }),
      pacotes(0xFF, 'Forme o hexa FF e veja quanto vale.', 'Isso! 15 × 16 + 15 = 255, o maior byte.', { erro: 'O F é o grupo todo aceso. São dois.' }),
    ] },
    { nome: 'Varie', micro: 'Do decimal para o hexa', ganho: 'Você converte decimal em hexa', telas: [
      { tipo: 'conceito', nome: 'QUANTOS PACOTES CABEM?', frase: 'Para o 50: cabem <b>3</b> pacotes de 16 (48) e sobram <b>2</b>. Então 50 = <b>32</b> em hexa.', figura: 'n-50 → 32' },
      pacotes(20, 'Junte 20 figurinhas. Que hexa aparece?', 'Isso! 1 pacote de 16 + 4 soltas: 20 é o hexa 14.'),
      pacotes(100, 'Junte 100 figurinhas. Que hexa aparece?', 'Isso! 6 pacotes (96) + 4 soltas: 100 é o hexa 64.', { erro: 'Cabem 6 pacotes de 16, que são 96. Quantas faltam?' }),
      pacotes(26, 'Junte 26 figurinhas. Que hexa aparece?', 'Isso! 1 pacote + 10 soltas, e 10 é o A: hexa 1A.', { erro: 'Cabe 1 pacote de 16. Quantas soltas faltam?' }),
    ] },
    { nome: 'Sem ajuda', micro: 'Ida e volta', ganho: 'Você vai e volta entre as bases', telas: [
      pacotes(0x2A, 'Forme o hexa 2A e veja quanto vale.', 'Isso! 2 × 16 + 10 = 42.', { soma: false, erro: '2 pacotes na esquerda. Na direita, o A: 8 + 2.' }),
      pacotes(37, 'Agora o caminho de volta: junte 37 figurinhas.', 'Isso! 2 × 16 + 5 = 37: é o hexa 25.', { soma: false, erro: 'Cabem 2 pacotes de 16, que são 32. Quantas faltam?' }),
      pacotes(255, 'Junte 255 figurinhas, o máximo que cabe. Que hexa aparece?', 'Isso! Tudo aceso: 255 é o hexa FF.', { soma: false, erro: 'É o máximo: ainda tem lâmpada apagada.' }),
    ] },
    { nome: 'Desafio', micro: 'Três bases, um número', ganho: 'Medalha do hexadecimal', telas: [
      pacotes(65, 'A letra A é guardada como 65. Junte 65. Que hexa aparece?', 'Isso! 4 × 16 + 1 = 65: a letra A é o hexa 41.', { erro: 'Cabem 4 pacotes de 16, que são 64. Quantas faltam?' }),
      { tipo: 'conceito', nome: 'UM NÚMERO, 4 JEITOS', frase: 'O <b>65</b> (decimal) é <b>01000001</b> (binário), <b>101</b> (octal) e <b>41</b> (hexa). É o mesmo número!', figura: 'g4-01000001ps' },
      pacotes(66, 'Aqui está a letra A (65). A letra B é o número seguinte: forme o 66.', 'Isso! 66 é o hexa 42: a letra B.', { acesas: 65, erro: '64 já está aceso nos pacotes. Agora são 2 soltas.' }),
      pacotes(200, 'Última: junte 200. Que hexa aparece?', 'Isso! 12 × 16 = 192, mais 8: 200 é o hexa C8.', { erro: 'Cabem 12 pacotes de 16, que são 192. Quantas faltam?' }),
    ] },
  ],
};
