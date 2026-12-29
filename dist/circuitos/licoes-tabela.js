// Módulo 5: tabela verdade e expressões (4 blocos de 5 fases).
import { acende } from './lampadas.js';
const b = v => `<span class="nbar">${v}</span>`; // barra em cima = NOT
const E = (instr, ops, certa, ok, erro, extra = {}) => ({ tipo: 'escolha', instr, ops: ops.map(o => (Array.isArray(o) ? o : [o, 'txt'])), certa, ok, erro, ...extra });
const maioria = e => (e[0] + e[1] + e[2] >= 2 ? 1 : 0);

// peças de circuito
const ch = (id, v, y, rotulo, s = 1) => ({ id, tipo: 'chave', x: 150, y, v, rotulo, s });
const P = (porta, id, x, y, s = 0.85) => ({ id, tipo: 'porta', porta, x, y, s });
const N = (id, x, y, s = 0.8) => ({ id, tipo: 'not', x, y, s });
const luz = (rotulo = '') => ({ id: 'l', tipo: 'luz', x: 760, y: 190, rotulo });
// A · B̄
const aNotB = (a = 1, c = 0, fios = 4) => ({ nos: [ch('a', a, 110, 'A'), ch('b', c, 270, 'B'), N('n', 370, 270), P('and', 'g', 520, 190), luz()], fios: [['a', 'g', 0], ['b', 'n'], ['n', 'g', 1], ['g', 'l']].slice(0, fios) });
// Ā + B
const notAoB = (a = 1, c = 0, fios = 4) => ({ nos: [ch('a', a, 110, 'A'), ch('b', c, 270, 'B'), N('n', 370, 110), P('or', 'g', 520, 190), luz()], fios: [['a', 'n'], ['n', 'g', 0], ['b', 'g', 1], ['g', 'l']].slice(0, fios) });
// (A · B) + C
const abC = (a = 0, c2 = 0, c = 0, fios = 6) => ({ nos: [ch('a', a, 84, 'A', 0.75), ch('b', c2, 194, 'B', 0.75), ch('c', c, 304, 'C', 0.75), P('and', 'g1', 380, 130), P('or', 'g2', 540, 210), luz()],
  fios: [['a', 'g1', 0], ['b', 'g1', 1], ['g1', 'g2', 0], ['c', 'g2', 1], ['g2', 'l']].slice(0, fios) });
// (A + B) · C
const ouE = (...v) => { const c = abC(...v), troca = { g1: 'or', g2: 'and' }; return { ...c, nos: c.nos.map(n => (troca[n.id] ? { ...n, porta: troca[n.id] } : n)) }; };
// NOT (A · B)
const nAB = (a = 1, c = 1, fios = 4) => ({ nos: [ch('a', a, 110, 'A'), ch('b', c, 270, 'B'), P('and', 'g', 380, 190), N('n', 545, 190), luz()], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'n'], ['n', 'l']].slice(0, fios) });

// os três amigos: a mesma cena do começo ao fim; o que muda é a regra
const AMIGOS = ['Ana', 'Bia', 'Caio'];
const COM_ARTIGO = ['a Ana', 'a Bia', 'o Caio'];
const quem = e => { const q = COM_ARTIGO.filter((_, k) => e[k]); return q.length === 3 ? 'Os três votaram "quero".' : q.length === 0 ? 'Ninguém votou "quero".' : q.length === 1 ? `Só ${q[0]} votou "quero".` : `${q[0].replace(/^./, c => c.toUpperCase())} e ${q[1]} votaram "quero".`; };
const votos = e => e[0] + e[1] + e[2];
const nVotos = e => `${votos(e)} "quero"`;
const conte = e => `Conte as plaquinhas laranja: ${votos(e) === 0 ? 'nenhuma' : votos(e)}.`;
const cine = extra => ({ tipo: 'viva', cena: 'cinema', n: 3, f: maioria, rot: [...AMIGOS, 'vão?'], regraTxt: ['Dois ou mais precisam', 'votar "quero"'], precisa: 2, ouMais: true, premio: 'porta', placa: ['HOJE NÃO', 'VÃO!'], pergunta: 'VÃO?', voto: ['NÃO', 'QUERO'], resp: ['Não vão', 'Vão'], conta: nVotos,
  ondeClicar: 'nos amigos para mudar o voto', instr: e => `${quem(e)} Eles vão ao cinema?`, porque: e => `${conte(e)} São necessários 2 votos ou mais.`, ...extra });
const todos = extra => cine({ f: e => e[0] & e[1] & e[2], rot: [...AMIGOS, 'ganham?'], regraTxt: ['Os três precisam', 'votar "quero"'], precisa: 3, ouMais: false, premio: 'ingresso', placa: ['SEM PROMOÇÃO', 'PROMOÇÃO!'], pergunta: 'PROMOÇÃO?', resp: ['Não ganham', 'Ganham'], instr: e => `${quem(e)} Eles ganham a promoção?`, porque: e => `${conte(e)} Para ganhar, as três precisam estar laranja.`, ...extra });
const alguem = extra => cine({ f: e => e[0] | e[1] | e[2], rot: [...AMIGOS, 'compram?'], regraTxt: ['Basta um amigo', 'votar "quero"'], precisa: 1, ouMais: true, premio: 'pipoca', placa: ['SEM PIPOCA', 'PIPOCA!'], pergunta: 'PIPOCA?', resp: ['Não compram', 'Compram'], instr: e => `${quem(e)} Eles compram a pipoca?`, porque: e => `${conte(e)} Basta uma plaquinha laranja para comprar.`, ...extra });
// a regra tem duas partes: primeiro o alarme ligado (coluna de outra cor), depois a porta OU a janela
const casaAlarme = extra => ({ tipo: 'viva', cena: 'alarme', n: 3, f: e => e[0] & (e[1] | e[2]), rot: ['alarme', 'porta', 'janela', 'sirene'], destaque: 0, regraTxt: ['Com o alarme ligado, basta', 'abrir a porta OU a janela'], resp: ['Não toca', 'Toca'],
  ondeClicar: 'no alarme, na porta e na janela', instr: e => `O alarme está ${e[0] ? 'ligado' : 'desligado'} e ${e[1] && e[2] ? 'a porta e a janela estão abertas' : e[1] ? 'só a porta está aberta' : e[2] ? 'só a janela está aberta' : 'tudo está fechado'}. A sirene toca?`,
  porque: e => (!e[0] ? 'Olhe primeiro o alarme: desligado, ele nunca toca a sirene.' : e[1] | e[2] ? 'O alarme está ligado. Agora basta uma das duas aberta.' : 'O alarme está ligado, mas nem a porta nem a janela abriu.'), ...extra });

export const MODULO_TAB3 = {
  id: 'tab3', titulo: 'Tabela com 3 entradas', historia: 'A votação do cinema', capa: 'tabela',
  fases: [
    { nome: 'Conheça', micro: 'Três amigos votam', ganho: 'Você descobriu a tabela verdade', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'Três amigos na porta do cinema.', cena: 'cineConvite', legenda: 'Ana, Bia e Caio precisam decidir juntos: entrar ou não?' },
        { titulo: 'Eles fazem um combinado.', cena: 'cineCombinado', legenda: 'Se 2 ou mais quiserem, eles vão. Isso se chama maioria.' },
      ] },
      cine({ modo: 'mexer', instr: 'Mude os votos até eles irem ao cinema.', alvo: (e, s) => s === 1, mao: true, ok: 'Isso! Com 2 "quero", a maioria venceu.' }),
      { tipo: 'escolha', instr: 'Cada voto virou um número. "QUERO" virou qual?', figura: 'votos-110', emLinha: true, ops: [['<span class="bmini b1">1</span>', 'txt'], ['<span class="bmini b0">0</span>', 'txt']], certa: 0, ok: 'Isso! Quero = 1. Não quero = 0. Cada amigo é uma entrada.', erro: 'A plaquinha QUERO é laranja, como o fio com energia.' },
      cine({ modo: 'linha', ok: 'São 8 jeitos de votar. Em ordem, nenhum fica de fora!' }),
      { tipo: 'conceito', titulo: 'Você anotou todos os jeitos de votar!', nome: 'TABELA VERDADE (lista de todos os jeitos)', frase: 'Cada linha é <b>um jeito de votar</b> e o que acontece com ele.', figura: 'tabviva' },
    ] },
    { nome: 'Faça igual', micro: 'Uma linha de cada vez', ganho: 'Você completou a tabela da maioria', telas: [
      cine({ modo: 'linha', dadas: [0, 1, 2], ok: 'Tabela pronta! 4 jeitos dão "vão".' }),
      { tipo: 'viva', modo: 'contar', n: 3, rot: ['vale 4', 'vale 2', 'vale 1'], ok: 'De 0 até 7 são 8 linhas: todos os jeitos possíveis!' },
      { tipo: 'escolha', instr: 'Quantos 0 estão dentro do contorno rosa?', figura: 'tabquatro', emLinha: true, ops: [['1', 'txt'], ['2', 'txt'], ['4', 'txt']], certa: 2, ok: 'Isso! São 4 linhas em 0, porque essa coluna vale 4.', erro: 'Conte os 0 do contorno rosa, de cima para baixo.' },
      { tipo: 'conceito', titulo: 'O valor da coluna é o ritmo dela!', nome: 'UMA COLUNA POR VEZ', frase: 'A coluna que vale <b>1</b> troca de 1 em 1. A que vale <b>2</b> troca de 2 em 2. A que vale <b>4</b> troca de 4 em 4.', figura: 'tabconta' },
      { tipo: 'escolha', instr: 'Que número falta na primeira linha?', figura: 'tabzero', emLinha: true, ops: [['8', 'txt'], ['0', 'txt'], ['4', 'txt']], certa: 1, ok: 'Isso! O 0 vira 000: ninguém votou "quero". Toda tabela começa assim.', erro: 'Leia os números de baixo para cima: 3, 2, 1... Qual vem depois?' },
      cine({ modo: 'escrever', instr: 'Agora sem a legenda: monte as três colunas, da direita para a esquerda.', ok: 'As 8 linhas, sem faltar nem repetir nenhuma!' }),
      { tipo: 'escolha', instr: 'Entrou mais um amigo na votação. Quantas linhas agora?', figura: 'dobra', emLinha: true, ops: [['9', 'txt'], ['12', 'txt'], ['16', 'txt']], certa: 2, ok: 'Isso! Cada entrada nova dobra as linhas: 8 × 2 = 16.', erro: 'Siga as setas: 2, 4, 8... sempre dobra.' },
    ] },
    { nome: 'Varie', micro: 'Os mesmos amigos, outras regras', ganho: 'Você fez as tabelas do "todos" e do "alguém"', telas: [
      todos({ modo: 'linha', dadas: [0, 1, 2], ok: 'Só uma linha ganha: 111. É a AND com 3 entradas!' }),
      alguem({ modo: 'linha', ok: 'Só 000 fica sem pipoca. É a OR com 3 entradas!' }),
      { tipo: 'escolha', instr: 'Voltando à maioria (2 ou mais): em qual eles vão?', ops: [['100', 'votos-100'], ['010', 'votos-010'], ['101', 'votos-101']], certa: 2, ok: 'Isso! Ana e Caio querem: 2 votos.', erro: 'Procure a cena com 2 plaquinhas laranja.' },
    ] },
    { nome: 'Sem ajuda', micro: 'A tabela inteira', ganho: 'Tabela de 8 linhas sem ajuda', telas: [
      cine({ modo: 'linha', conta: null, ok: 'As 8 linhas, sem ajuda!' }),
      { tipo: 'escolha', instr: 'Alguém copiou a tabela e errou UMA linha. Qual?', figura: 'taberro', emLinha: true, ops: [['011', 'txt'], ['100', 'txt'], ['101', 'txt']], certa: 2, ok: 'Isso! Em 101, dois querem: tinha que dar 1.', erro: 'Em cada linha, conte os 1. Com 2 ou mais, tem que dar 1.' },
    ] },
    { nome: 'Desafio', micro: 'O alarme da casa', ganho: 'Medalha da tabela verdade', telas: [
      casaAlarme({ modo: 'mexer', instr: 'Faça a sirene tocar! Comece ligando o alarme.', alvo: (e, s) => s === 1, mao: true, ok: 'Tocou! O alarme está ligado E a casa foi aberta.' }),
      casaAlarme({ modo: 'linha', dadas: [0, 1, 2], ok: 'Tabela pronta! Alarme em 1 E porta OU janela em 1.' }),
      casaAlarme({ modo: 'mexer', inicio: [1, 1, 1], instr: 'Faça silêncio SEM desligar o alarme.', ondeClicar: 'na porta e na janela', alvo: (e, s) => s === 0 && e[0] === 1, ok: 'Isso! Tudo fechado: é a linha 100.' }),
    ] },
  ],
};

// ---------- blocos 2, 3 e 4: a mesma casa do começo ao fim, menos no OU (portão). P = porta aberta, N = noite, B = botão pressionado ----------
const sn = v => (v ? '1' : '0');
const casaV = extra => ({ tipo: 'viva', cena: 'casa', n: 2, mapa: [0, 1], f: e => e[0] & e[1], rot: ['P', 'N', 'luz'], regra: 'P · N', resp: ['Apagada', 'Acesa'], ondeClicar: 'na porta e no céu',
  instr: e => `É ${e[1] ? 'noite' : 'dia'} e a porta está ${e[0] ? 'aberta' : 'fechada'}. A luz acende?`, ...extra });
const casa3 = extra => casaV({ n: 3, mapa: [0, 1, 2], rot: ['P', 'N', 'B', 'luz'], ondeClicar: 'na porta, no céu e no botão', instr: e => `É ${e[1] ? 'noite' : 'dia'}, a porta está ${e[0] ? 'aberta' : 'fechada'} e o botão está ${e[2] ? 'pressionado' : 'solto'}. A luz acende?`, ...extra });
const caoV = extra => casaV({ saida: 'cao', rot: ['P', 'N', 'cão sai?'], resp: ['Dorme', 'Sai'], instr: e => `É ${e[1] ? 'noite' : 'dia'} e a porta está ${e[0] ? 'aberta' : 'fechada'}. O cão sai?`, ...extra });
// o OU usa outra cena: o portão da garagem. C = controle pressionado, B = botão da parede pressionado
const portaoV = extra => ({ tipo: 'viva', cena: 'portao', n: 2, f: e => e[0] | e[1], rot: ['C', 'B', 'portão'], nomes: ['controle', 'botão'], regra: 'C + B', resp: ['Fica fechado', 'Abre'], ondeClicar: 'no controle ou no botão',
  instr: e => `${e[0] && e[1] ? 'O controle e o botão foram pressionados' : e[0] ? 'Só o controle foi pressionado' : e[1] ? 'Só o botão foi pressionado' : 'Ninguém pressionou nada'}. O portão abre?`, ...extra });
// com 3 entradas, o portão também precisa do motor. M = motor ligado
const portao3 = extra => portaoV({ n: 3, f: e => (e[0] | e[1]) & e[2], rot: ['C', 'B', 'M', 'portão'], nomes: ['controle', 'botão', 'motor'], regra: '(C + B) · M', conta: e => `(${sn(e[0])} + ${sn(e[1])}) · ${sn(e[2])}`, porque: e => `Primeiro os parênteses, que dão ${sn(e[0] | e[1])}. Depois faça ${sn(e[0] | e[1])} · ${sn(e[2])}.`,
  instr: e => `O motor está ${e[2] ? 'ligado' : 'desligado'} e ${e[0] && e[1] ? 'o controle e o botão foram pressionados' : e[0] ? 'só o controle foi pressionado' : e[1] ? 'só o botão foi pressionado' : 'ninguém pressionou nada'}. O portão abre?`, ...extra });
const traduz = (instr, frase, ops, ok, extra = {}) => ({ tipo: 'traduz', instr, frase, ops, ok, ...extra });
const cen = (p, n, bt, sai, saida) => () => ['casa', [p, n, bt], sai, { saida }];
// a cena acompanha o circuito: a chave vira a porta, o céu ou o botão, e a luz vira a saída
const liga = (saida, b3 = false) => ({ val }) => ['casa', [val.a, val.b, b3 ? val.c : null], val.l === undefined ? null : val.l, { saida }];
const ligaQ = (saida, b3 = false) => ({ val, visto }) => ['casa', [val.a, val.b, b3 ? val.c : null], visto ? val.l : null, { saida }];
const nomear = (c, nomes) => ({ ...c, nos: c.nos.map(n => (nomes[n.id] ? { ...n, rotulo: nomes[n.id] } : n)) });
const PN = { a: 'P', b: 'N', c: 'B', l: 'luz' }, CAO = { a: 'P', b: 'N', l: 'cão' };
// a luz vermelha avisa que o portão está fechado: ela é o contrário de C · M (controle E motor)
const CM = { a: 'C', b: 'M', l: 'luz' }, aviso = quando => ({ val, visto }) => ['portao', [val.a, null, val.b], quando || visto ? val.l ?? null : null, { saida: 'aviso' }];
// a luz da entrada: acende quando NÃO é dia OU com o botão. D = dia, B = botão
const DB = { a: 'D', b: 'B', l: 'luz' }, luzDia = quando => ({ val, visto }) => ['casa', [null, 1 - val.a, val.b], quando || visto ? val.l ?? null : null, { diaUm: true }];
const x = s => `<span class="expr">${s}</span>`;

export const MODULO_EXPR = {
  id: 'expr', titulo: 'Expressões', historia: 'A regra em poucos símbolos', capa: 'tabela',
  fases: [
    { nome: 'Conheça', micro: 'E vira ponto', ganho: 'Você escreveu P · N', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'A luz da entrada tem uma regra.', cena: 'casaRegra', legenda: 'Ela acende se a porta estiver aberta E for noite.' },
        { titulo: 'Escrever isso toda hora cansa...', cena: 'casaCurta', legenda: 'Então a gente encurta: P é a porta aberta, N é a noite.' },
      ] },
      casaV({ modo: 'mexer', instr: 'Acenda a luz da entrada.', regra: 'porta E noite', alvo: (e, s) => s === 1, mao: true, ok: 'Isso! Com a porta aberta E de noite, a luz acende.' }),
      traduz('Troque cada pedaço da frase por um símbolo.', [['porta aberta', 'P', 'Porta começa com P.'], ['E', '·', 'Aqui o "E" vira um ponto.'], ['noite', 'N', 'Noite começa com N.']], ['·', 'N', 'P'], 'P · N: a frase inteira em 3 símbolos.', { cenario: cen(1, 1, null, 1) }),
      { tipo: 'conceito', nome: 'EXPRESSÃO (a regra escrita em símbolos)', frase: 'O <b>E</b> da peça AND vira <b>ponto</b>. É como na conta de vezes: <nobr>1 · 1 = 1.</nobr>', figura: 'cena-casaCurta' },
      E('A porta está aberta, mas é dia. Quanto dá 1 · 0?', ['1', '0'], 1, 'Isso! 1 × 0 = 0: a luz fica apagada.', 'É como na conta de vezes: 1 × 0.', { emLinha: true, cenario: ({ visto }) => ['casa', [1, 0, null], visto ? 0 : null] }),
    ] },
    { nome: 'Faça igual', micro: 'OU vira mais', ganho: 'Você escreveu C + B', telas: [
      portaoV({ modo: 'mexer', regra: 'controle OU botão', instr: 'Abra o portão: ele abre de dois jeitos.', alvo: (e, s) => s === 1, mao: true, ok: 'Abriu! Basta o controle OU o botão da parede.' }),
      traduz('Escreva a regra do portão.', [['controle', 'C', 'Controle começa com C.'], ['OU', '+', 'O "OU" vira mais.'], ['botão', 'B', 'Botão começa com B.']], ['C', '·', 'B', '+'], 'C + B: lê-se "C ou B".', { cenario: () => ['portao', [0, 1], 1] }),
      portaoV({ modo: 'linha', conta: e => `${sn(e[0])} + ${sn(e[1])}`, porque: e => (e[0] | e[1] ? 'Na regra do OU, basta um 1 para abrir.' : 'Ninguém pressionou nada: 0 + 0.'), ok: '1 + 1 deu 1: o portão já abriu, não abre duas vezes.' }),
      E('Só o controle foi pressionado e o portão abriu. Qual é a regra?', [x('C + B'), x('C · B')], 0, 'Isso! Bastou o controle: é OU.', 'Com o ponto, os dois precisam ser 1. Aqui só o controle bastou.', { emLinha: true, cenario: () => ['portao', [1, 0], 1] }),
    ] },
    { nome: 'Varie', micro: 'A barra é o NÃO', ganho: 'Você usou a barra em cima', telas: [
      caoV({ n: 1, mapa: [1], modo: 'mexer', inicio: [1], f: e => 1 - e[0], rot: ['N', 'acorda?'], regra: 'NÃO é noite', instr: 'O cão só acorda se NÃO for noite. Acorde ele!', ondeClicar: 'no céu', alvo: (e, s) => s === 1, mao: true, ok: 'Bom dia! NÃO é noite: ele acorda.' }),
      { tipo: 'conceito', nome: 'BARRA EM CIMA (quer dizer NÃO)', frase: `${b('N')} (lê-se "não N") é o contrário de N: a peça NOT.`, figura: 'cena-casaBarra' },
      traduz('Quando o cão sai para brincar?', [['porta aberta', 'P'], ['E', '·'], ['NÃO é noite', '~N', 'O "NÃO" vira a barra em cima do N.']], ['N', '·', '~N', 'P', '+'], `P · ${b('N')}: porta aberta e não é noite.`, { cenario: cen(1, 0, null, 1, 'cao') }),
      caoV({ modo: 'linha', f: e => e[0] & (1 - e[1]), regra: 'P · ~N', conta: e => `${sn(e[0])} · ${sn(1 - e[1])}`, porque: e => `${e[1] ? 'É noite, então N com barra vale 0.' : 'É dia, então N com barra vale 1.'} E a porta?`, ok: 'Só sai na linha 1 0: porta aberta, de dia.' }),
    ] },
    { nome: 'Sem ajuda', micro: 'Quem vem primeiro?', ganho: 'Você calcula expressões', telas: [
      { tipo: 'conceito', nome: 'PRIMEIRO O PONTO, DEPOIS O MAIS', frase: 'Igual na escola: em <nobr>2 × 3 + 1</nobr>, o <b>×</b> vem antes do <b>+</b>.', figura: 'ordem' },
      casa3({ modo: 'linha', dadas: [0, 1, 2], f: e => (e[0] & e[1]) | e[2], regra: 'P · N + B', conta: e => `${sn(e[0])} · ${sn(e[1])} + ${sn(e[2])}`, porque: e => `Primeiro o ponto: ${sn(e[0])} · ${sn(e[1])} = ${sn(e[0] & e[1])}. Depois some ${sn(e[2])}.`, ok: 'O botão acende sozinho. Sem ele, precisa de porta e noite.' }),
      { tipo: 'conceito', titulo: 'E se o mais precisar vir primeiro?', nome: 'PARÊNTESES VÊM ANTES DE TUDO', frase: 'O que está <b>dentro</b> deles é calculado primeiro.', figura: 'ordemp' },
      casa3({ modo: 'mexer', f: e => e[0] & (e[1] | e[2]), regra: 'P · (N + B)', instr: 'Acenda a luz de DIA.', alvo: (e, s) => s === 1 && e[1] === 0, ok: 'Isso! Porta aberta e botão: 1 · (0 + 1) = 1.' }),
    ] },
    { nome: 'Desafio', micro: 'Da frase à expressão', ganho: 'Medalha das expressões', telas: [
      traduz('A luz acende quando...', [['é noite', 'N'], ['OU', '+'], ['botão pressionado', 'B']], ['B', '+', 'P', 'N', '·'], 'N + B pronto!', { cenario: cen(0, 0, 1, 1) }),
      traduz('A luz acende quando...', [['porta aberta', 'P'], ['E', '·'], ['noite', 'N'], ['OU', '+'], ['botão pressionado', 'B']], ['N', '+', 'P', '·', 'B'], 'P · N + B: cinco símbolos no lugar da frase toda.', { cenario: cen(1, 1, 0, 1) }),
      E(`O que quer dizer ${x(`${b('N')} · B`)}?`, ['É noite E botão', 'NÃO é noite OU botão', 'NÃO é noite E botão'], 2, 'Isso! A barra é NÃO, o ponto é E.', 'A barra está só no N. E o ponto, é E ou OU?', { cenario: ({ visto }) => ['casa', visto ? [0, 0, 1] : [0, 0, 0], visto ? 1 : null] }),
    ] },
  ],
};

const lerCirc = (circ, frase, ops, ok, extra = {}) => traduz('Siga os fios e escreva a expressão.', frase, ops, ok, { circ, ...extra });
export const MODULO_C2E = {
  id: 'c2e', titulo: 'Do circuito à expressão', historia: 'Ler o circuito da casa', capa: 'tabela',
  fases: [
    { nome: 'Conheça', micro: 'Siga os fios', ganho: 'Você leu um circuito', telas: [
      { tipo: 'toque', instr: 'Este circuito cuida do cão. Faça ele sair!', circ: nomear(aNotB(0, 1), CAO), alvo: e => e.val.l === 1, mao: 'a', cenario: liga('cao'), ok: 'Porta aberta e dia: ele sai!' },
      { tipo: 'conceito', titulo: 'Dá para ler o circuito como uma frase.', nome: 'SIGA OS FIOS, DA ESQUERDA PARA A DIREITA', frase: 'NOT vira <b>barra</b>. AND vira <b>ponto</b>. OR vira <b>mais</b>.', figura: nomear(aNotB(1, 0), CAO) },
      lerCirc(nomear(aNotB(1, 0), CAO), [['P vai direto', 'P'], ['peça AND', '·', 'A AND é o "E": ponto.'], ['N passa pelo NOT', '~N', 'O NOT vira o bit: barra no N.']], ['N', '·', 'P', '+', '~N'], `P · ${b('N')}: a regra do cão!`),
    ] },
    { nome: 'Faça igual', micro: 'Duas portas seguidas', ganho: 'Você leu circuitos de 3 entradas', telas: [
      { tipo: 'toque', instr: 'Acenda a luz só com o botão B.', circ: nomear(abC(0, 0, 0), PN), alvo: e => e.val.l === 1 && e.val.a + e.val.b === 0, mao: 'c', cenario: liga('luz', true), ok: 'O B vai direto para a OR: basta ele.' },
      { tipo: 'toque', instr: 'Agora acenda SEM o botão.', circ: nomear(abC(0, 0, 0), PN), alvo: e => e.val.l === 1 && e.val.c === 0, mao: 'a', cenario: liga('luz', true), ok: 'Porta E noite também acendem.' },
      lerCirc(nomear(abC(1, 1, 0), PN), [['P', 'P'], ['peça AND', '·'], ['N', 'N'], ['peça OR', '+', 'A OR é o "OU": mais.'], ['B', 'B']], ['+', 'B', '·', 'N', 'P'], 'P · N + B. Leu o circuito inteiro!'),
    ] },
    { nome: 'Varie', micro: 'A barra que cobre tudo', ganho: 'Você leu um NOT no final', telas: [
      { tipo: 'toque', instr: 'A luz vermelha avisa: portão fechado. Apague a luz!', circ: nomear(nAB(0, 1), CM), mao: 'a', alvo: e => e.val.l === 0, cenario: aviso(true), ok: 'O portão abriu e a luz apagou: o NOT vira o resultado.' },
      E('O NOT vem depois da AND. Onde fica a barra?', [x(`${b('C')} · M`), x(b('C · M')), x(`C · ${b('M')}`)], 1, 'Isso! O NOT pega o resultado todo: a barra cobre tudo.', 'O NOT não está em uma entrada só: está no fim.', { circ: nomear(nAB(), CM), semPensar: true }),
      { tipo: 'simnao', instr: 'O motor está desligado. A luz vermelha acende?', circ: nomear(nAB(1, 0), CM), esconde: 'l', zona: 'saida', cenario: aviso(false), certa: true, ok: 'O portão não abriu: C · M = 0, e o NOT vira 1.', erro: 'Calcule C · M. Depois o NOT inverte.' },
    ] },
    { nome: 'Sem ajuda', micro: 'Ler e calcular', ganho: 'Você lê e calcula sozinho', telas: [
      { tipo: 'toque', instr: 'É dia e a luz está apagada. Acenda com o botão!', circ: nomear(notAoB(1, 0), DB), alvo: e => e.val.l === 1 && e.val.a === 1, mao: 'b', cenario: luzDia(true), ok: 'De dia, só com o botão. De noite, ela acende sozinha!' },
      lerCirc(nomear(notAoB(1, 0), DB), [['', '~D', 'O D passa pelo NOT.'], ['', '+', 'Olhe a peça do meio: é uma OR.'], ['', 'B', 'O B vai direto.']], ['B', 'D', '·', '~D', '+', '~B'], `${b('D')} + B: NÃO é dia OU botão.`),
      { tipo: 'simnao', instr: 'É noite e o botão está solto. A luz acende?', circ: nomear(notAoB(0, 0), DB), esconde: 'l', zona: 'saida', cenario: luzDia(false), certa: true, ok: 'D = 0, e o NOT vira 1: a luz acende sozinha.', erro: 'Siga o fio do D: o NOT inverte o 0.' },
      traduz('Escreva a expressão da XOR. O símbolo dela é ⊕.', [['interruptor A', 'A'], ['peça XOR', '⊕', 'A XOR é o mais dentro do círculo.'], ['interruptor B', 'B']], ['+', 'B', '·', '⊕', 'A'], 'A ⊕ B: dá 1 quando A e B são diferentes.', { circ: { nos: [{ id: 'a', tipo: 'chave', x: 150, y: 110, v: 1, rotulo: 'A' }, { id: 'b', tipo: 'chave', x: 150, y: 270, v: 0, rotulo: 'B' }, { id: 'g', tipo: 'porta', porta: 'xor', x: 450, y: 190 }, { id: 'l', tipo: 'luz', x: 750, y: 190, rotulo: 'escada' }], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'l']] } }),
      { tipo: 'simnao', instr: 'A porta está fechada e é dia. O cão sai?', circ: nomear(aNotB(0, 0), CAO), esconde: 'l', zona: 'saida', cenario: ligaQ('cao'), certa: false, ok: 'P = 0 zera a AND.', erro: 'A AND precisa das duas entradas em 1. Quanto vale o P?' },
    ] },
    { nome: 'Desafio', micro: 'Circuito, expressão e tabela', ganho: 'Medalha da leitura', telas: [
      portao3({ modo: 'mexer', regraTxt: ['O controle OU o botão,', 'E o motor ligado'], conta: null, instr: 'Ligue o motor e abra o portão!', ondeClicar: 'no controle, no botão e no motor', alvo: (e, s) => s === 1, mao: true, ok: 'Abriu! Motor ligado E um dos dois pressionado.' }),
      lerCirc(nomear(ouE(1, 0, 1), { a: 'C', b: 'B', c: 'M', l: 'portão' }), [['', '(C + B)', 'C e B entram em qual peça?'], ['', '·', 'A última peça é uma AND.'], ['', 'M', 'O M vai direto para a última peça.']], ['+', '(C · B)', 'M', '·', '(C + B)'], 'Parênteses: a OR vem primeiro.'),
      portao3({ modo: 'linha', dadas: [0, 1, 2], ok: 'Expressão virou tabela. Você domina as duas!' }),
    ] },
  ],
};

const passo = (instr, circ, alvoFios, ok, erro, extra = {}) => ({ tipo: 'montar', instr, circ, alvoFios, mao: true, ok, erro, ...extra });
const cCao = (p, n, k) => nomear(aNotB(p, n, k), CAO), varanda = (p, n, k = 4) => { const c = nomear(notAoB(p, n, k), PN); return { ...c, nos: c.nos.map(q => (q.id === 'g' ? { ...q, porta: 'and' } : q)) }; };
export const MODULO_E2C = {
  id: 'e2c', titulo: 'Da expressão ao circuito', historia: 'Montar a partir da expressão', capa: 'tabela',
  fases: [
    { nome: 'Conheça', micro: 'Cada símbolo, uma peça', ganho: 'Você montou a regra do cão', telas: [
      E(`Para montar ${x(`P · ${b('N')}`)}, quais peças você pega?`, ['AND e NOT', 'OR e NOT', 'só AND'], 0, 'Isso! Ponto = AND. Barra = NOT.', 'O ponto é a AND. E a barra?', { cenario: cen(1, 0, null, 1, 'cao') }),
      passo(`A barra está no N: ligue o N no NOT.`, { ...cCao(1, 0, 0) }, [['b', 'n']], `O NOT faz o ${b('N')}.`, 'Saia do pino da DIREITA da chave N.'),
      passo('O ponto junta os dois: ligue o P e o NOT na AND.', { ...cCao(1, 0, 0), fios: [['b', 'n']] }, [['a', 'g', 0], ['n', 'g', 1]], 'As duas partes chegam na AND.', 'P no pino de cima da AND, o NOT no de baixo.'),
      passo('Falta a saída: ligue a AND no cão.', { ...cCao(1, 0, 0), fios: [['b', 'n'], ['a', 'g', 0], ['n', 'g', 1]] }, [['g', 'l']], `P · ${b('N')} montado!`, 'Saia do pino da DIREITA da AND.'),
      { tipo: 'toque', instr: 'Faça anoitecer: mude o N.', circ: cCao(1, 0), alvo: e => e.val.b === 1, mao: 'b', cenario: liga('cao'), ok: 'De noite ele dorme. O circuito funciona!' },
    ] },
    { nome: 'Faça igual', micro: 'Monte com OR', ganho: 'Você montou com OR e NOT', telas: [
      passo(`Monte ${b('D')} + B. Comece pela barra.`, nomear(notAoB(1, 0, 0), DB), [['a', 'n']], `${b('D')} pronto: NÃO é dia.`, 'A barra está no D: ele vai no NOT.'),
      passo('Agora o mais: NOT e B na OR, e a OR na luz.', { ...nomear(notAoB(1, 0, 0), DB), fios: [['a', 'n']] }, [['n', 'g', 0], ['b', 'g', 1], ['g', 'l']], `${b('D')} + B montado!`, 'O NOT vai no pino de cima da OR, o B no de baixo.'),
      { tipo: 'toque', instr: 'É noite e a luz acendeu sozinha. Apague a luz!', circ: nomear(notAoB(0, 0), DB), mao: 'a', alvo: e => e.val.l === 0, cenario: luzDia(true), ok: 'Ela só apaga de dia e com o botão solto.' },
    ] },
    { nome: 'Varie', micro: 'Duas portas', ganho: 'Você montou P · N + B', telas: [
      passo('Monte P · N + B. Primeiro o ponto: P e N na AND.', nomear(abC(0, 0, 0, 0), PN), [['a', 'g1', 0], ['b', 'g1', 1]], 'P · N pronto.', 'P e N vão na AND (a de cima).'),
      passo('Depois o mais: AND e B na OR, e a OR na luz.', nomear(abC(0, 0, 0, 2), PN), [['g1', 'g2', 0], ['c', 'g2', 1], ['g2', 'l']], 'P · N + B montado!', 'A AND vai no pino de cima da OR, o B no de baixo.'),
      { tipo: 'toque', instr: 'Teste: acenda a luz sem usar o botão B.', circ: nomear(abC(0, 0, 0), PN), alvo: e => e.val.l === 1 && e.val.c === 0, cenario: liga('luz', true), ok: 'Porta aberta E noite: P · N = 1.' },
    ] },
    { nome: 'Sem ajuda', micro: 'Monte sozinho', ganho: 'Você monta sem ajuda', telas: [
      passo(`Monte ${b('C · M')} inteiro.`, nomear(nAB(1, 1, 0), CM), [['a', 'g', 0], ['b', 'g', 1], ['g', 'n'], ['n', 'l']], 'A barra cobre tudo: o NOT ficou no fim.', 'C e M na AND, a AND no NOT, o NOT na luz.', { mao: false }),
      passo(`Monte P · ${b('N')} inteiro.`, cCao(1, 0, 0), [['b', 'n'], ['a', 'g', 0], ['n', 'g', 1], ['g', 'l']], 'Montado sem ajuda!', 'N no NOT. P e NOT na AND. AND na saída.', { mao: false }),
    ] },
    { nome: 'Desafio', micro: 'Da frase ao circuito', ganho: 'Medalha da montagem', telas: [
      traduz('A luz acende quando...', [['porta NÃO está aberta', '~P', 'O "NÃO" vira a barra em cima do P.'], ['E', '·'], ['é noite', 'N']], ['P', 'N', '+', '~P', '·'], 'Frase traduzida. Agora o circuito!', { cenario: cen(0, 1, null, 1) }),
      passo(`Monte ${b('P')} · N.`, varanda(0, 1, 0), [['a', 'n'], ['n', 'g', 0], ['b', 'g', 1], ['g', 'l']], 'Montado! Da frase até o circuito.', 'P vai no NOT. NOT e N vão na AND. AND na luz.', { mao: false }),
      { tipo: 'toque', instr: 'Abra a porta. O que acontece com a luz?', circ: varanda(0, 1), alvo: e => e.val.a === 1, mao: 'a', cenario: liga('luz'), ok: 'Porta aberta: o NOT manda 0 e a luz apaga.' },
      { tipo: 'conceito', titulo: 'Guarde isso!', nome: 'FRASE = EXPRESSÃO = CIRCUITO = TABELA', frase: 'São jeitos diferentes de dizer <b>a mesma regra</b>. Na placa, você vai escrever a expressão!', figura: varanda(0, 1) },
    ] },
  ],
};
