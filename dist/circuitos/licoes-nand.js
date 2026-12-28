// Módulo 4: NAND e NOR, as portas do contrário. A NAND nasce do aviso do cinto no carro; a NOR reaproveita as portas do carro (OR).
const A = (v = 0, rotulo = 'A', y = 110) => ({ id: 'a', tipo: 'chave', x: 150, y, v, rotulo });
const B = (v = 0, rotulo = 'B', y = 270) => ({ id: 'b', tipo: 'chave', x: 150, y, v, rotulo });
const G = (porta, id = 'g', x = 450, y = 190) => ({ id, tipo: 'porta', porta, x, y });
const L = (rotulo = '') => ({ id: 'l', tipo: 'luz', x: 750, y: 190, rotulo });
const ligado = [['a', 'g', 0], ['b', 'g', 1], ['g', 'l']];
const circ = (porta, a, b, ra, rb, rl, luz = true) => ({ nos: [A(a, ra), B(b, rb), G(porta), ...(luz ? [L(rl)] : [])], fios: luz ? ligado : ligado.slice(0, 2) });
const N1 = (v = 1) => ({ id: 'a', tipo: 'chave', x: 150, y: 190, v, rotulo: 'A' });

// o aviso do cinto: 1 = com cinto; o aviso só apaga com os dois
const cinto = extra => ({ tipo: 'viva', cena: 'cinto', n: 2, f: e => 1 - (e[0] & e[1]), rot: ['Ana', 'Caio', 'aviso'], regra: 'falta cinto?', ondeClicar: 'nos cintos', unidade: 'situações', ...extra });
const andNot = (a, b) => ({ nos: [A(a, 'Ana'), B(b, 'Caio'), G('and', 'g', 370), { id: 'n', tipo: 'not', x: 545, y: 190 }, L('aviso')], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'n'], ['n', 'l']] });

// a porta original e a invertida com as MESMAS chaves: só a saída fica diferente
const lado = (id, tipo, x, y, extra) => ({ id, tipo, x, y, ...extra });
const compara = (orig, inv, a, b) => ({ nos: [A(a), B(b), lado('g1', 'porta', 450, 115, { porta: orig, s: 0.95 }), lado('g2', 'porta', 450, 280, { porta: inv, s: 0.95 }), lado('l', 'luz', 750, 118, { rotulo: `saída da ${orig.toUpperCase()}` }), lado('m', 'luz', 750, 270, { rotulo: `saída da ${inv.toUpperCase()}` })],
  fios: [['a', 'g1', 0], ['b', 'g1', 1], ['a', 'g2', 0], ['b', 'g2', 1], ['g1', 'l'], ['g2', 'm']] });

export const MODULO_NAND = {
  id: 'nand', titulo: 'NAND e NOR', historia: 'As portas do contrário', capa: 'nandnor',
  fases: [
    { nome: 'Conheça', micro: 'NAND: o contrário da AND', ganho: 'Você conheceu a porta NAND', telas: [
      cinto({ modo: 'mexer', instr: 'Pim, pim! O carro está avisando. Apague o aviso.', alvo: (e, s) => s === 0, mao: true, ok: 'Isso! Com os DOIS de cinto, o aviso apaga.' }),
      cinto({ modo: 'descobrir', instr: 'Monte as 4 situações. Veja quando o aviso acende.', inicio: [1, 1], mao: true, ok: 'Só UMA situação apaga o aviso: os dois com cinto.' }),
      { tipo: 'escolha', instr: 'Só o Caio esqueceu o cinto. E o aviso?', figura: 'cinto-10', ops: [['Acende', 'txt'], ['Apaga', 'txt']], certa: 0,
        ok: 'Isso! Basta faltar UM cinto para acender.', erro: 'Falta o cinto do Caio. O aviso só apaga com os DOIS.' },
      { tipo: 'zoom', camadas: [
        { titulo: 'Lembra da AND? Ela confere os dois.', cena: 'cintoAnd', legenda: 'Cada cinto vira uma chave. Falta o do Caio, então a AND dá 0.' },
        { titulo: 'Mas o aviso é o contrário!', cena: 'cintoNot', legenda: 'A NOT vira o 0 em 1. Faltou cinto: o aviso acende.' },
      ] },
      { tipo: 'toque', instr: 'Agora é você: coloque o cinto do Caio.', circ: andNot(1, 0), alvo: e => e.val.l === 0, mao: 'b',
        ok: 'A AND deu 1, a NOT virou para 0: o aviso apagou.' },
      { tipo: 'zoom', camadas: [
        { titulo: 'AND e NOT viram uma peça só.', cena: 'cintoNand', legenda: 'O N é de NOT: a NAND é a AND com a SAÍDA invertida.' },
      ] },
      { tipo: 'toque', instr: 'Ligue as duas chaves e compare as SAÍDAS.', circ: compara('and', 'nand', 0, 0), alvo: e => e.val.l === 1 && e.val.m === 0, mao: 'a',
        ok: 'As entradas são as mesmas. A NAND só inverte a SAÍDA.' },
      { tipo: 'toque', instr: 'Teste a NAND: faça o aviso acender.', circ: circ('nand', 1, 1, 'Ana', 'Caio', 'aviso'), alvo: e => e.val.l === 1, mao: 'a',
        ok: 'Igual ao carro! Faltou um cinto, o aviso acende.' },
      { tipo: 'escolha', instr: 'O que a NAND inverte?', figura: 'p-nand', ops: [['As entradas', 'txt'], ['A saída', 'txt']], certa: 1,
        ok: 'Isso! As entradas não mudam. Só a SAÍDA é invertida.', erro: 'Olhe a bolinha vermelha: de que lado da porta ela está?' },
      { tipo: 'tabela', porta: 'nand', instr: 'Complete: quando a NAND acende?', figura: 'nand-cinto', rot: ['Ana', 'Caio', 'aviso'], dadas: [0, 1], ok: 'Isso! Só apaga na última linha: 1 e 1.', erro: 'Pense no carro: 1 é com cinto. O aviso só apaga com os DOIS.' },
    ] },
    { nome: 'Faça igual', micro: 'NOR: o contrário do OR', ganho: 'Você conheceu a porta NOR', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'Lembra da luz do carro?', cena: 'carroOr', legenda: 'Abriu QUALQUER porta, a luz de dentro acende. Isso é uma OR.' },
        { titulo: 'Agora a luz "pode andar".', cena: 'carroNor', legenda: 'Ela só acende com NENHUMA porta aberta. É a OR com a SAÍDA invertida.' },
      ] },
      { tipo: 'conceito', nome: 'NOR = OR COM A SAÍDA INVERTIDA', frase: 'O <b class="ninv">N</b> é de NOT. As entradas não mudam: a bolinha vermelha inverte só a <b>saída</b>.', figura: 'p-nor-00' },
      { tipo: 'toque', instr: 'Ligue uma chave e compare as SAÍDAS.', circ: compara('or', 'nor', 0, 0), alvo: e => e.val.l === 1 && e.val.m === 0, mao: 'a',
        ok: 'As entradas são as mesmas. A NOR só inverte a SAÍDA.' },
      { tipo: 'toque', instr: 'Acenda a luz "pode andar": feche as portas.', circ: circ('nor', 1, 0, 'motorista', 'passageiro', 'pode andar'), alvo: e => e.val.l === 1, mao: 'a',
        ok: 'Isso! Nenhuma porta aberta: pode andar.' },
      { tipo: 'escolha', instr: 'Qual destes ACENDE a NOR?', ops: [['0 e 0', 'p-nor-00q'], ['1 e 0', 'p-nor-10q'], ['1 e 1', 'p-nor-11q']], certa: 0,
        ok: 'Isso! Só com as duas em 0.', erro: 'A NOR precisa das duas em 0.' },
      { tipo: 'escolha', instr: 'O que muda da OR para a NOR?', figura: 'p-nor', ops: [['Só a saída', 'txt'], ['Só as entradas', 'txt'], ['Tudo', 'txt']], certa: 0,
        ok: 'Isso! As entradas ficam iguais. Só a SAÍDA é invertida.', erro: 'Olhe a bolinha vermelha: de que lado da porta ela está?' },
      { tipo: 'tabela', porta: 'nor', instr: 'Complete: quando a NOR acende?', dadas: [0], ok: 'Isso! Só a primeira linha acende.', erro: 'Basta UMA entrada em 1 para a NOR apagar.' },
    ] },
    { nome: 'Varie', micro: 'Monte uma NAND com AND e NOT', ganho: 'Você montou uma NAND com peças antigas', telas: [
      { tipo: 'conceito', nome: 'NAND = AND, DEPOIS NOT', frase: 'O NOT fica na <b>saída</b> da AND. Na NAND, a bolinha vermelha faz esse papel.', figura: 'p-nand' },
      { tipo: 'montar', instr: 'Ligue a AND no NOT.', circ: { nos: [A(1), B(1), G('and', 'g', 370, 190), { id: 'n', tipo: 'not', x: 545, y: 190 }, { id: 'l', tipo: 'luz', x: 750, y: 190 }], fios: [['a', 'g', 0], ['b', 'g', 1]] }, alvoFios: [['g', 'n']], mao: true,
        ok: 'Ligado! A resposta da AND entra no NOT.', erro: 'Saia do pino da DIREITA da AND e entre no NOT.' },
      { tipo: 'montar', instr: 'Agora ligue o NOT na luz.', circ: { nos: [A(1), B(1), G('and', 'g', 370, 190), { id: 'n', tipo: 'not', x: 545, y: 190 }, { id: 'l', tipo: 'luz', x: 750, y: 190 }], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'n']] }, alvoFios: [['n', 'l']], mao: true,
        ok: 'Duas em 1, luz apagada: igualzinho à NAND!', erro: 'Saia do pino da DIREITA do NOT e vá até a luz.' },
      { tipo: 'simnao', instr: 'A em 1 e B em 0. A NAND acende?', circ: circ('nand', 1, 0, 'A', 'B', '', false), zona: 'saida', certa: true,
        ok: 'Acende! Só apaga com as duas em 1.', erro: 'A AND daria 0. O contrário de 0 é...' },
      { tipo: 'simnao', instr: 'A em 0 e B em 1. A NOR acende?', circ: circ('nor', 0, 1, 'A', 'B', '', false), zona: 'saida', certa: false,
        ok: 'Não acende! Uma entrada em 1 já apaga a NOR.', erro: 'A NOR só acende com as DUAS em 0.' },
    ] },
    { nome: 'Sem ajuda', micro: 'As duas tabelas inteiras', ganho: 'Você domina NAND e NOR', telas: [
      { tipo: 'tabela', porta: 'nand', instr: 'Tabela da NAND, sem ajuda.', ok: 'Isso! 1, 1, 1, 0.', erro: 'Só apaga com as duas em 1.' },
      { tipo: 'tabela', porta: 'nor', instr: 'Tabela da NOR, sem ajuda.', ok: 'Isso! 1, 0, 0, 0.', erro: 'Só acende com as duas em 0.' },
      { tipo: 'escolha', instr: 'Qual porta é o contrário da OR?', ops: [['NAND', 'p-nand'], ['NOR', 'p-nor'], ['XOR', 'p-xor']], certa: 1,
        ok: 'Isso! NOR = OR + NOT.', erro: 'Procure o símbolo da OR com a bolinha vermelha na saída.' },
      { tipo: 'toque', instr: 'Deixe a NAND apagada.', circ: circ('nand', 0, 0, 'A', 'B', 'luz'), alvo: e => e.val.l === 0, mao: null,
        ok: 'Isso! As duas em 1 apagam a NAND.' },
    ] },
    { nome: 'Desafio', micro: 'A porta que faz todas', ganho: 'Medalha das portas do contrário', telas: [
      { tipo: 'historia', cena: 'fabrica', texto: 'As fábricas de chips adoram a NAND: só com ela dá para montar qualquer outra porta.', destaque: 'Vamos fazer um NOT só com uma NAND?' },
      { tipo: 'montar', instr: 'Ligue a chave na entrada de CIMA da NAND.', circ: { nos: [N1(1), G('nand'), L('luz')], fios: [] }, alvoFios: [['a', 'g', 0]], mao: true,
        ok: 'Ligado!', erro: 'Saia do pino da DIREITA da chave e entre no pino de CIMA da NAND.' },
      { tipo: 'montar', instr: 'Ligue a MESMA chave na entrada de BAIXO.', circ: { nos: [N1(1), G('nand'), L('luz')], fios: [['a', 'g', 0]] }, alvoFios: [['a', 'g', 1]], mao: true,
        ok: 'Um fio só, dividido em dois!', erro: 'A mesma chave pode mandar energia para dois lugares. Use o pino de baixo da NAND.' },
      { tipo: 'montar', instr: 'Ligue a NAND na luz.', circ: { nos: [N1(1), G('nand'), L('luz')], fios: [['a', 'g', 0], ['a', 'g', 1]] }, alvoFios: [['g', 'l']], mao: true,
        ok: 'Entra 1, sai 0. Parece alguém que você conhece...', erro: 'Saia do pino da DIREITA da NAND.' },
      { tipo: 'toque', instr: 'Mude a chave para 0. O que acontece?', circ: { nos: [N1(1), G('nand'), L('luz')], fios: [['a', 'g', 0], ['a', 'g', 1], ['g', 'l']] }, alvo: e => e.val.l === 1, mao: 'a',
        ok: 'Entra 0, sai 1! Uma NAND com as entradas juntas vira um NOT.' },
      { tipo: 'escolha', instr: 'NAND com as duas entradas juntas vira:', ops: [['AND', 'p-and'], ['NOT', 'c-1not'], ['OR', 'p-or']], certa: 1,
        ok: 'Isso! Ela inverte: é um NOT. Por isso a NAND "faz todas".', erro: 'Entrou 1 e saiu 0. Entrou 0 e saiu 1. Quem faz isso?' },
    ] },
  ],
};
