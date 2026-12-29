// Módulo 4: NAND e NOR, as portas do contrário. A NAND nasce do aviso do cinto no carro; a NOR reaproveita as portas do carro (OR).
const A = (v = 0, rotulo = 'A', y = 110) => ({ id: 'a', tipo: 'chave', x: 150, y, v, rotulo });
const B = (v = 0, rotulo = 'B', y = 270) => ({ id: 'b', tipo: 'chave', x: 150, y, v, rotulo });
const G = (porta, id = 'g', x = 450, y = 190) => ({ id, tipo: 'porta', porta, x, y });
const L = (rotulo = '') => ({ id: 'l', tipo: 'luz', x: 750, y: 190, rotulo });
const ligado = [['a', 'g', 0], ['b', 'g', 1], ['g', 'l']];
const circ = (porta, a, b, ra, rb, rl, luz = true) => ({ nos: [A(a, ra), B(b, rb), G(porta), ...(luz ? [L(rl)] : [])], fios: luz ? ligado : ligado.slice(0, 2) });
const N1 = (v = 1) => ({ id: 'a', tipo: 'chave', x: 150, y: 190, v, rotulo: 'A' });

// o aviso do cinto: 1 = com cinto; o aviso só apaga com os dois
const cinto = extra => ({ tipo: 'viva', cena: 'cinto', n: 2, f: e => 1 - (e[0] & e[1]), rot: ['Ana', 'Caio', 'aviso'], regraTxt: ['Se faltar um cinto,', 'o aviso acende'], ondeClicar: 'nos cintos', voto: ['Sem cinto', 'Com cinto'], resp: ['Apaga', 'Acende'], ...extra });
const andNot = (a, b) => ({ nos: [A(a, 'Ana'), B(b, 'Caio'), G('and', 'g', 370), { id: 'n', tipo: 'not', x: 545, y: 190 }, L('aviso')], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'n'], ['n', 'l']] });

// a porta original e depois a invertida, uma por tela, com as MESMAS chaves: só a saída fica diferente
const umaPorVez = (orig, inv, mexa, seq) => [[orig, 1, 'Primeiro a', `ligue ${mexa}.`, `Na ${orig.toUpperCase()}, a saída deu 1. Agora veja a ${inv.toUpperCase()}.`], [inv, 0, 'Agora a', 'faça igual nas chaves.', 'Mesmas entradas, mas a SAÍDA deu 0: ela é invertida.']]
  .map(([p, sai, abre, faz, ok]) => ({ tipo: 'toque', instr: `${abre} ${p.toUpperCase()}: ${faz}`, circ: circ(p, 0, 0, 'A', 'B', 'saída'), alvo: e => e.val.a === seq[0] && e.val.b === seq[1] && e.val.l === sai, mao: 'a', ok }));

export const MODULO_NAND = {
  id: 'nand', titulo: 'NAND e NOR', historia: 'As portas do contrário', capa: 'nandnor',
  fases: [
    { nome: 'Conheça', micro: 'NAND: o contrário da AND', ganho: 'Você conheceu a porta NAND', telas: [
      cinto({ modo: 'mexer', instr: 'Pim, pim! O carro está avisando. Apague o aviso.', alvo: (e, s) => s === 0, mao: true, ok: 'Isso! Com os DOIS de cinto, o aviso apaga.' }),
      cinto({ modo: 'linha', instr: e => `${['Ana e Caio estão sem cinto', 'Só o Caio está com cinto', 'Só a Ana está com cinto', 'Ana e Caio estão com cinto'][e[0] * 2 + e[1]]}. O aviso acende?`, porque: () => 'O aviso só apaga quando os DOIS estão com cinto.', ok: 'Só UMA situação apaga o aviso: os dois com cinto.' }),
      { tipo: 'escolha', instr: 'Só o Caio esqueceu o cinto. E o aviso?', figura: 'cinto-10', ops: [['Acende', 'txt'], ['Apaga', 'txt']], certa: 0,
        ok: 'Isso! Basta faltar UM cinto para acender.', erro: 'Falta o cinto do Caio. O aviso só apaga com os DOIS.' },
      { tipo: 'zoom', camadas: [
        { titulo: 'Lembra da AND? Ela confere os dois.', cena: 'cintoAnd', legenda: 'Cada cinto vira uma chave. Falta o do Caio, então a AND dá 0.' },
        { titulo: 'Mas o aviso é o contrário!', cena: 'cintoNot', legenda: 'A NOT vira o 0 em 1. Quando falta um cinto, o aviso acende.' },
      ] },
      { tipo: 'toque', instr: 'Agora é você: coloque o cinto do Caio.', circ: andNot(1, 0), alvo: e => e.val.l === 0, mao: 'b',
        ok: 'A AND deu 1, a NOT virou para 0: o aviso apagou.' },
      { tipo: 'zoom', camadas: [
        { titulo: 'AND e NOT viram uma porta só.', cena: 'cintoNand', legenda: 'O N é de NOT: a NAND é a AND com a SAÍDA invertida.' },
      ] },
      ...umaPorVez('and', 'nand', 'as duas chaves', [1, 1]),
      { tipo: 'toque', instr: 'Teste a NAND: faça o aviso acender.', circ: circ('nand', 1, 1, 'Ana', 'Caio', 'aviso'), alvo: e => e.val.l === 1, mao: 'a',
        ok: 'Igual ao carro! Faltou um cinto, o aviso acende.' },
      { tipo: 'escolha', instr: 'O que a NAND inverte?', figura: 'p-nand', ops: [['As entradas', 'txt'], ['A saída', 'txt']], certa: 1,
        ok: 'Isso! As entradas não mudam. Só a SAÍDA é invertida.', erro: 'Olhe a bolinha vermelha: de que lado da porta ela está?' },
      { tipo: 'pensar', porta: 'nand', ent: [1, 0] },
      { tipo: 'tabela', porta: 'nand', instr: 'Complete: quando a NAND acende?', rot: ['Ana', 'Caio', 'aviso'], dadas: [0, 1], ok: 'Isso! A NAND só apaga na última linha: 1 e 1.', erro: 'Pense no carro: 1 é com cinto. O aviso só apaga com os DOIS.' },
    ] },
    { nome: 'Faça igual', micro: 'NOR: o contrário do OR', ganho: 'Você conheceu a porta NOR', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'Lembra da luz do carro?', cena: 'carroOr', legenda: 'Se QUALQUER porta abrir, a luz de dentro acende. Isso é uma OR.' },
        { titulo: 'Agora a luz "pode andar".', cena: 'carroNor', legenda: 'Ela só acende quando NENHUMA porta está aberta. É a OR com a SAÍDA invertida.' },
      ] },
      { tipo: 'conceito', nome: 'NOR = OR COM A SAÍDA INVERTIDA', frase: 'O <b class="ninv">N</b> é de NOT. As entradas não mudam: a bolinha vermelha inverte só a <b>saída</b>.', figura: 'p-nor-00' },
      ...umaPorVez('or', 'nor', 'só a chave A', [1, 0]),
      { tipo: 'toque', instr: 'Acenda a luz "pode andar": feche as portas.', circ: circ('nor', 1, 0, 'motorista', 'passageiro', 'pode andar'), alvo: e => e.val.l === 1, mao: 'a',
        ok: 'Isso! Nenhuma porta aberta: pode andar.' },
      { tipo: 'pensar', porta: 'nor', ent: [1, 0] },
      { tipo: 'escolha', instr: 'Qual destes ACENDE a NOR?', ops: [['0 e 0', 'p-nor-00q'], ['1 e 0', 'p-nor-10q'], ['1 e 1', 'p-nor-11q']], certa: 0,
        ok: 'Isso! A NOR só acende com as duas entradas em 0.', erro: 'A NOR precisa das duas entradas em 0.' },
      { tipo: 'escolha', instr: 'O que muda da OR para a NOR?', figura: 'p-nor', ops: [['Só a saída', 'txt'], ['Só as entradas', 'txt'], ['Tudo', 'txt']], certa: 0,
        ok: 'Isso! As entradas ficam iguais. Só a SAÍDA é invertida.', erro: 'Olhe a bolinha vermelha: de que lado da porta ela está?' },
      { tipo: 'tabela', porta: 'nor', instr: 'Complete: quando a NOR acende?', dadas: [0], ok: 'Isso! Só a primeira linha acende.', erro: 'Basta UMA entrada em 1 para a NOR apagar.' },
    ] },
    { nome: 'Varie', micro: 'Monte uma NAND com AND e NOT', ganho: 'Você montou uma NAND com portas conhecidas', telas: [
      { tipo: 'conceito', nome: 'NAND = AND, DEPOIS NOT', frase: 'O NOT fica na <b>saída</b> da AND. Na NAND, a bolinha vermelha faz esse papel.', figura: 'p-nand' },
      { tipo: 'montar', instr: 'Ligue a AND no NOT.', circ: { nos: [A(1), B(1), G('and', 'g', 370, 190), { id: 'n', tipo: 'not', x: 545, y: 190 }, { id: 'l', tipo: 'luz', x: 750, y: 190 }], fios: [['a', 'g', 0], ['b', 'g', 1]] }, alvoFios: [['g', 'n']], mao: true,
        ok: 'Ligado! A resposta da AND entra no NOT.', erro: 'Saia do pino da DIREITA da AND e entre no NOT.' },
      { tipo: 'montar', instr: 'Agora ligue o NOT na luz.', circ: { nos: [A(1), B(1), G('and', 'g', 370, 190), { id: 'n', tipo: 'not', x: 545, y: 190 }, { id: 'l', tipo: 'luz', x: 750, y: 190 }], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'n']] }, alvoFios: [['n', 'l']], mao: true,
        ok: 'As duas entradas em 1 e a luz apagada: igualzinho à NAND!', erro: 'Saia do pino da DIREITA do NOT e vá até a luz.' },
      { tipo: 'simnao', instr: 'A entrada A está em 1 e a B em 0. A NAND acende?', circ: circ('nand', 1, 0, 'A', 'B', '', false), zona: 'saida', certa: true,
        ok: 'Acende! A NAND só apaga com as duas entradas em 1.', erro: 'A AND daria 0. O contrário de 0 é...' },
      { tipo: 'simnao', instr: 'A entrada A está em 0 e a B em 1. A NOR acende?', circ: circ('nor', 0, 1, 'A', 'B', '', false), zona: 'saida', certa: false,
        ok: 'Não acende! Uma entrada em 1 já apaga a NOR.', erro: 'A NOR só acende com as DUAS entradas em 0.' },
    ] },
    { nome: 'Sem ajuda', micro: 'As duas tabelas inteiras', ganho: 'Você domina NAND e NOR', telas: [
      { tipo: 'tabela', porta: 'nand', instr: 'Tabela da NAND, sem ajuda.', ok: 'Isso! 1, 1, 1, 0.', erro: 'A NAND só apaga com as duas entradas em 1.' },
      { tipo: 'tabela', porta: 'nor', instr: 'Tabela da NOR, sem ajuda.', ok: 'Isso! 1, 0, 0, 0.', erro: 'A NOR só acende com as duas entradas em 0.' },
      { tipo: 'escolha', instr: 'Qual porta é o contrário da OR?', ops: [['NAND', 'p-nand'], ['NOR', 'p-nor'], ['XOR', 'p-xor']], certa: 1,
        ok: 'Isso! NOR = OR + NOT.', erro: 'Procure o símbolo da OR com a bolinha vermelha na saída.' },
      { tipo: 'toque', instr: 'Deixe a NAND apagada.', circ: circ('nand', 0, 0, 'A', 'B', 'luz'), alvo: e => e.val.l === 0, mao: null,
        ok: 'Isso! As duas entradas em 1 apagam a NAND.' },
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
