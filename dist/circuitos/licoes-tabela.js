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

// ---------- blocos 2, 3 e 4: o celular do começo ao fim. L = ligação, S = som, A = alarme. O portão entra no OU e no NOT do final ----------
const sn = v => (v ? '1' : '0');
// o OU usa outra cena: o portão da garagem. C = controle pressionado, B = botão da parede pressionado
const portaoV = extra => ({ tipo: 'viva', cena: 'portao', n: 2, f: e => e[0] | e[1], rot: ['C', 'B', 'portão'], nomes: ['controle', 'botão'], regra: 'C + B', resp: ['Fica fechado', 'Abre'], ondeClicar: 'no controle ou no botão',
  instr: e => `${e[0] && e[1] ? 'O controle e o botão foram pressionados' : e[0] ? 'Só o controle foi pressionado' : e[1] ? 'Só o botão foi pressionado' : 'Ninguém pressionou nada'}. O portão abre?`, ...extra });
// com 3 entradas, o portão também precisa do motor. M = motor ligado
const portao3 = extra => portaoV({ n: 3, f: e => (e[0] | e[1]) & e[2], rot: ['C', 'B', 'M', 'portão'], nomes: ['controle', 'botão', 'motor'], regra: '(C + B) · M', conta: e => `(${sn(e[0])} + ${sn(e[1])}) · ${sn(e[2])}`, porque: e => `Primeiro os parênteses, que dão ${sn(e[0] | e[1])}. Depois faça ${sn(e[0] | e[1])} · ${sn(e[2])}.`,
  instr: e => `O motor está ${e[2] ? 'ligado' : 'desligado'} e ${e[0] && e[1] ? 'o controle e o botão foram pressionados' : e[0] ? 'só o controle foi pressionado' : e[1] ? 'só o botão foi pressionado' : 'ninguém pressionou nada'}. O portão abre?`, ...extra });
const traduz = (instr, frase, ops, ok, extra = {}) => ({ tipo: 'traduz', instr, frase, ops, ok, ...extra });
// a cena acompanha o circuito: a chave vira a ligação, o som ou o alarme, e a luz vira o que o celular faz
const cel3 = (saida, tres = false) => ({ val }) => ['celular', [val.a, val.b, tres ? val.c : null], val.l === undefined ? null : val.l, { saida }];
const celFixo = (ents, saida, extra = {}) => () => ['celular', ents, 1, { saida, ...extra }];
const nomear = (c, nomes) => ({ ...c, nos: c.nos.map(n => (nomes[n.id] ? { ...n, rotulo: nomes[n.id] } : n)) });
const LSA = { a: 'L', b: 'S', c: 'A', l: 'toca' }, VIBRA = { a: 'L (ligação)', b: 'S (som)', l: 'vibra' }, VIB = { a: 'L', b: 'S', l: 'vibra' };
// a luz vermelha avisa que o portão está fechado: ela é o contrário de C · M (controle E motor)
const CM = { a: 'C', b: 'M', l: 'luz' }, aviso = quando => ({ val, visto }) => ['portao', [val.a, null, val.b], quando || visto ? val.l ?? null : null, { saida: 'aviso' }];
// a luz da entrada: acende quando NÃO é dia OU com o botão. D = dia, B = botão
const DB = { a: 'D (dia)', b: 'B (botão)', l: 'luz' }, luzDia = quando => ({ val, visto }) => ['casa', [null, 1 - val.a, val.b], quando || visto ? val.l ?? null : null, { diaUm: true }];
const x = s => `<span class="expr">${s}</span>`;

// o celular: L = chegou uma ligação, S = som ligado. No começo, o nome e a letra aparecem sempre juntos
const somMsg = extra => celular3({ modo: 'mexer', mapa: [1, 0, 2], f: e => e[0] & (e[1] | e[2]), rot: ['som', 'ligação', 'mensagem', 'toque'], cenaOp: { terceiro: 'mensagem' }, ...extra });
const celular3 = extra => celularV({ n: 3, inicial: true, rot: ['ligação', 'som', 'alarme', 'toque'], ondeClicar: 'no Caio, no som e no alarme', ...extra });
// a conta embaixo da cena: cada letra fica embaixo da coisa que ela representa
const SOM_E = { porta: 'and', nomes: ['ligação', 'som'], falas: ['não toca', 'toca!'] }, ABRE_OU = { porta: 'or', nomes: ['controle', 'botão'], falas: ['portão fechado', 'portão abre!'] };
const MUDO = { porta: 'not', nomes: ['som'], falas: ['sem aviso', 'aviso!'] }, ESCADA = { porta: 'xor', nomes: ['interruptor A', 'interruptor B'], letras: true, falas: ['luz apagada', 'luz acesa!'] };
const mudoV = extra => celularV({ n: 1, mapa: [1], modo: 'mexer', f: e => 1 - e[0], rot: ['som', 'aviso'], saida: 'mudo', ondeClicar: 'na chave do som', mao: true, ...extra });
const escadaV = extra => ({ tipo: 'viva', cena: 'escada', n: 2, f: e => e[0] ^ e[1], rot: ['A', 'B', 'luz'], regra: 'A XOR B', modo: 'mexer', ondeClicar: 'nos interruptores', mao: true, ...extra });
const celularV = extra => ({ tipo: 'viva', cena: 'celular', n: 2, f: e => e[0] & e[1], rot: ['ligação', 'som', 'toque'], regra: 'ligação E som', ondeClicar: 'no Caio e na chave do som', ...extra });
const ini = nome => `<em class="tdini">${nome[0].toUpperCase()}</em>${nome.slice(1)}`;
// o circuito com os nomes; a letra entra ao lado do nome quando o aluno acerta aquele pedaço
const nomeLetra = (l, nome, tem) => (tem ? `${l} (${nome})` : nome);
const LS = k => ({ nos: [ch('a', 1, 110, nomeLetra('L', 'ligação', k > 0)), ch('b', 1, 270, nomeLetra('S', 'som', k > 2)), P('and', 'g', 500, 190), luz('toca')], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'l']] });
const CB = k => ({ nos: [ch('a', 1, 110, nomeLetra('C', 'controle', k > 0)), ch('b', 0, 270, nomeLetra('B', 'botão', k > 2)), P('or', 'g', 500, 190), luz('abre')], fios: [['a', 'g', 0], ['b', 'g', 1], ['g', 'l']] });

export const MODULO_EXPR = {
  id: 'expr', titulo: 'Expressões', historia: 'A regra em poucos símbolos', capa: 'tabela',
  fases: [
    { nome: 'Conheça', micro: 'E vira ponto', ganho: 'Você escreveu L · S', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'O Caio ligou para a Ana.', cena: 'celToca', legenda: 'Chegou uma ligação E o som está ligado: o celular toca!' },
        { titulo: 'Agora a Ana desligou o som.', cena: 'celMudo', legenda: 'Chegou uma ligação, mas sem som o celular não toca.' },
      ] },
      celularV({ modo: 'mexer', ponte: SOM_E, instr: 'Faça o celular tocar.', alvo: (e, s) => s === 1, mao: true, ok: 'Ligação E som: é a regra da porta AND, do módulo 1.' }),
      celularV({ modo: 'mexer', inicio: [1, 1], ponte: { ...SOM_E, letras: true }, instr: 'Cada nome virou uma letra. Desligue o som (S).', ondeClicar: 'na chave do som', alvo: e => e[0] === 1 && e[1] === 0, mao: true, ok: 'L é a ligação e S é o som. Com S em 0, o celular não toca.' }),
      celularV({ modo: 'mexer', inicio: [1, 0], ponte: { ...SOM_E, letras: true, sinal: '×' }, instr: 'O E vira uma conta de vezes: <nobr>1 × 0 = 0</nobr>. Ligue o som.', ondeClicar: 'na chave do som', alvo: (e, s) => s === 1, mao: true, ok: 'Agora é 1 × 1 = 1. A porta AND dá o mesmo resultado da multiplicação!' }),
      celularV({ modo: 'descobrir', inicio: [1, 1], ponte: { ...SOM_E, letras: true, sinal: '×' }, rot: ['L', 'S', 'toque'], instr: 'Onde entra um 0, o resultado é 0. Teste os 4 jeitos.', ok: 'É igual à escola: qualquer número vezes 0 dá 0.' }),
      celularV({ modo: 'mexer', inicio: [0, 1], ponte: { ...SOM_E, letras: true, sinal: '·' }, instr: 'O × também se escreve com um ponto. Faça tocar!', ondeClicar: 'no Caio', alvo: (e, s) => s === 1, mao: true, ok: 'L · S é o mesmo que L × S: ligação E som.' }),
      traduz('Escreva a regra do celular com símbolos.', [[ini('ligação'), 'L', 'Ligação começa com L.'], ['E', '·', 'O E é a porta AND: uma conta de vezes, escrita com um ponto.'], [ini('som'), 'S', 'Som começa com S.']], ['·', 'S', 'L'], 'L · S quer dizer: ligação E som. É a mesma regra!', { circ: LS(3) }),
      { tipo: 'conceito', nome: 'EXPRESSÃO (a regra escrita em símbolos)', frase: '<b>L · S</b> lê-se "ligação <b>E</b> som". O <b>ponto</b> é a porta AND.', figura: 'conta-and' },
    ] },
    { nome: 'Faça igual', micro: 'OU vira mais', ganho: 'Você escreveu C + B', telas: [
      portaoV({ modo: 'mexer', ponte: ABRE_OU, instr: 'Abra o portão: ele abre de dois jeitos.', alvo: (e, s) => s === 1, mao: true, ok: 'Controle OU botão: é a regra da porta OR, do módulo 1.' }),
      portaoV({ modo: 'mexer', inicio: [1, 0], ponte: { ...ABRE_OU, letras: true }, instr: 'C é o controle e B é o botão. Feche o portão.', ondeClicar: 'no controle', alvo: (e, s) => s === 0, mao: true, ok: 'Com C em 0 e B em 0, o portão fica fechado.' }),
      portaoV({ modo: 'mexer', ponte: { ...ABRE_OU, letras: true, sinal: '+' }, instr: 'O OU vira uma soma: <nobr>0 + 0 = 0</nobr>. Pressione o botão.', ondeClicar: 'no botão da parede', alvo: e => e[0] === 0 && e[1] === 1, mao: true, ok: 'Agora é 0 + 1 = 1. A porta OR funciona como uma soma!' }),
      portaoV({ modo: 'mexer', inicio: [0, 1], ponte: { ...ABRE_OU, letras: true, sinal: '+' }, instr: 'Aqui só existe 0 ou 1. Pressione também o controle.', ondeClicar: 'no controle', alvo: e => e[0] === 1 && e[1] === 1, mao: true, ok: 'O portão já estava aberto e continua aberto: na porta OR, 1 + 1 = 1.' }),
      traduz('Escreva a regra com letras e sinal.', [[ini('controle'), 'C', 'Controle começa com C.'], ['OU', '+', 'O OU é a porta OR: uma conta de mais.'], [ini('botão'), 'B', 'Botão começa com B.']], ['C', '·', 'B', '+'], 'C + B quer dizer: controle OU botão.', { circ: CB(3) }),
      portaoV({ modo: 'linha', inicial: true, rot: ['controle', 'botão', 'portão'], conta: e => `${sn(e[0])} + ${sn(e[1])}`, porque: e => (e[0] | e[1] ? 'Na regra do OU, basta um 1 para abrir.' : 'Ninguém pressionou nada: 0 + 0.'), ok: '1 + 1 deu 1: o portão já abriu, não abre duas vezes.' }),
      E('Só o controle foi pressionado e o portão abriu. Qual é a regra?', [`${x('C + B')}<br>controle OU botão`, `${x('C · B')}<br>controle E botão`], 0, 'Isso! Bastou o controle: é OU, o sinal de +.', 'O ponto é o E: os dois precisam ser 1. Aqui só o controle bastou.', { cenario: () => ['portao', [1, 0], 1] }),
    ] },
    { nome: 'Varie', micro: 'A barra é o NÃO', ganho: 'Você usou a barra em cima', telas: [
      mudoV({ ponte: MUDO, inicio: [1], instr: 'Faça aparecer o aviso de celular mudo.', alvo: (e, s) => s === 1, ok: 'O aviso aparece quando NÃO tem som: é a regra da porta NOT.' }),
      mudoV({ ponte: { ...MUDO, letras: true, sinal: '~' }, inicio: [0], instr: 'A barra em cima do S quer dizer NÃO. Ligue o som.', alvo: (e, s) => s === 0, ok: 'S virou 1, e S com barra virou 0: é sempre o contrário.' }),
      celularV({ modo: 'mexer', f: e => e[0] & (1 - e[1]), inicio: [0, 1], inicial: true, saida: 'vibra', rot: ['ligação', 'som', 'vibra'], regra: 'ligação E NÃO som', instr: 'Sem som, o celular pode vibrar. Faça ele vibrar!', alvo: (e, s) => s === 1, mao: true, ok: 'Chegou uma ligação E NÃO tem som: ele vibra.' }),
      traduz('Quando o celular vibra?', [[ini('ligação'), 'L', 'Ligação começa com L.'], ['E', '·'], [`NÃO ${ini('som')}`, '~S', 'O NÃO vira a barra em cima do S.']], ['S', '·', '~S', 'L', '+'], `L · ${b('S')} quer dizer: ligação E NÃO som.`, { cenario: celFixo([1, 0], 'vibra') }),
      celularV({ modo: 'linha', f: e => e[0] & (1 - e[1]), inicial: true, saida: 'vibra', rot: ['ligação', 'som', 'vibra'], resp: ['Não vibra', 'Vibra'], regra: 'L · ~S', conta: e => `${sn(e[0])} · ${sn(1 - e[1])}`,
        instr: e => `${e[0] ? 'Chegou uma ligação' : 'Não chegou ligação'} e o som está ${e[1] ? 'ligado' : 'desligado'}. O celular vibra?`, porque: e => `O som está ${e[1] ? 'ligado, então S com barra vale 0' : 'desligado, então S com barra vale 1'}. E a ligação?`, ok: 'Só vibra na linha 1 0: ligação em 1 e som em 0.' }),
    ] },
    { nome: 'Sem ajuda', micro: 'Quem vem primeiro?', ganho: 'Você calcula expressões', telas: [
      celular3({ modo: 'mexer', f: e => (e[0] & e[1]) | e[2], regraTxt: ['ligação E som,', 'OU alarme'], instr: 'Sem som, faça o celular tocar pelo alarme.', ondeClicar: 'no alarme', alvo: (e, s) => s === 1 && e[1] === 0, mao: true, ok: 'O alarme toca sozinho, mesmo com o celular sem som.' }),
      traduz('Escreva a regra do toque.', [[ini('ligação'), 'L'], ['E', '·'], [ini('som'), 'S'], ['OU', '+'], [ini('alarme'), 'A']], ['S', '+', 'L', '·', 'A'], 'L · S + A: ligação E som, OU alarme.', { cenario: celFixo([1, 1, 0], 'toca') }),
      { tipo: 'zoom', camadas: [
        { titulo: 'Chegou ligação, está sem som e o alarme tocou.', cena: 'partes1', legenda: 'Troque cada letra pelo seu valor.' },
        { titulo: 'Primeiro, a conta do ponto.', cena: 'partes2', legenda: '1 · 0 = 0: sem som, a ligação não toca.' },
        { titulo: 'Depois, a conta do mais.', cena: 'partes3', legenda: '0 + 1 = 1: o alarme faz o celular tocar.' },
      ] },
      { tipo: 'conceito', nome: 'PRIMEIRO O PONTO, DEPOIS O MAIS', frase: 'Igual na escola: em <nobr>2 × 3 + 1</nobr>, o <b>×</b> vem antes do <b>+</b>.', figura: 'ordem' },
      celular3({ modo: 'linha', dadas: [0, 1, 2], f: e => (e[0] & e[1]) | e[2], regra: 'L · S + A', resp: ['Não toca', 'Toca'], conta: e => `${sn(e[0])} · ${sn(e[1])} + ${sn(e[2])}`,
        instr: e => `Ligação em ${sn(e[0])}, som em ${sn(e[1])} e alarme em ${sn(e[2])}. O celular toca?`, porque: e => `Primeiro o ponto: ${sn(e[0])} · ${sn(e[1])} = ${sn(e[0] & e[1])}. Depois some ${sn(e[2])}.`, ok: 'O alarme toca sozinho. Sem ele, precisa de ligação e som.' }),
      somMsg({ regraTxt: ['som E', '(ligação OU mensagem)'], instr: 'O celular também toca com mensagem. Teste!', ondeClicar: 'no som e na mensagem', alvo: (e, s) => s === 1 && e[1] === 0, ok: 'Tocou: som E mensagem. Com ligação também tocaria.' }),
      { tipo: 'zoom', camadas: [
        { titulo: 'Sem som e com mensagem: a conta deu 1.', cena: 'parenteses1', legenda: 'Está errado: sem som, o celular não toca.' },
        { titulo: 'Os parênteses corrigem a conta.', cena: 'parenteses2', legenda: 'Primeiro a ligação OU a mensagem. Depois o som.' },
      ] },
      { tipo: 'conceito', titulo: 'Som E (ligação OU mensagem)', nome: 'PARÊNTESES VÊM ANTES DE TUDO', frase: 'O que está <b>dentro</b> deles é calculado primeiro.', figura: 'ordemp' },
      somMsg({ inicio: [1, 1, 1], regra: 'S · (L + M)', instr: 'Com o som ligado, faça o celular parar de tocar.', ondeClicar: 'no Caio e na mensagem', alvo: (e, s) => s === 0 && e[0] === 1, ok: '1 · (0 + 0) = 0: sem ligação e sem mensagem, não toca.' }),
    ] },
    { nome: 'Desafio', micro: 'Da frase à expressão', ganho: 'Medalha das expressões', telas: [
      traduz('O celular toca quando tem...', [['som', 'S'], ['E', '·'], ['mensagem', 'M']], ['M', '+', 'S', 'L', '·'], 'S · M pronto!', { cenario: celFixo([0, 1, 1], 'toca', { terceiro: 'mensagem' }) }),
      traduz('O celular toca quando tem...', [['ligação', 'L'], ['E', '·'], ['som', 'S'], ['OU', '+'], ['alarme', 'A']], ['S', '+', 'L', '·', 'A'], 'L · S + A: cinco símbolos no lugar da frase toda.', { cenario: celFixo([0, 0, 1], 'toca') }),
      E(`O que quer dizer ${x(`${b('S')} · L`)}?`, ['Tem som E ligação', 'NÃO tem som OU ligação', 'NÃO tem som E tem ligação'], 2, 'Isso! A barra é NÃO, o ponto é E.', 'A barra está só no S. E o ponto, é E ou OU?', { cenario: ({ visto }) => ['celular', [1, 0], visto ? 1 : null, { saida: 'vibra' }] }),
    ] },
  ],
};

const lerCirc = (circ, frase, ops, ok, extra = {}) => traduz('Siga os fios e escreva a expressão.', frase, ops, ok, { circ, ...extra });
export const MODULO_C2E = {
  id: 'c2e', titulo: 'Do circuito à expressão', historia: 'Ler o circuito do celular', capa: 'tabela',
  fases: [
    { nome: 'Conheça', micro: 'Siga os fios', ganho: 'Você leu um circuito', telas: [
      { tipo: 'toque', instr: 'Este circuito faz o celular vibrar. Desligue o som!', circ: nomear(aNotB(1, 1), VIBRA), alvo: e => e.val.l === 1, mao: 'b', cenario: cel3('vibra'), ok: 'Chegou uma ligação E NÃO tem som: ele vibra!' },
      { tipo: 'conceito', titulo: 'Dá para ler o circuito como uma frase.', nome: 'SIGA OS FIOS, DA ESQUERDA PARA A DIREITA', frase: 'NOT é o <b>NÃO</b>: vira barra. AND é o <b>E</b>: vira ponto. OR é o <b>OU</b>: vira mais.', figura: nomear(aNotB(1, 0), VIBRA) },
      lerCirc(nomear(aNotB(1, 0), VIBRA), [['L vai direto', 'L'], ['porta AND (E)', '·', 'A porta AND é o E: ponto.'], ['S passa pelo NOT', '~S', 'O NOT é o NÃO: barra no S.']], ['S', '·', 'L', '+', '~S'], `L · ${b('S')}: ligação E NÃO som.`),
    ] },
    { nome: 'Faça igual', micro: 'Duas portas seguidas', ganho: 'Você leu circuitos de 3 entradas', telas: [
      { tipo: 'toque', instr: 'Faça o celular tocar só com o alarme (A).', circ: nomear(abC(0, 0, 0), LSA), alvo: e => e.val.l === 1 && e.val.a + e.val.b === 0, mao: 'c', cenario: cel3('toca', true), ok: 'O A vai direto para a OR: basta ele.' },
      { tipo: 'toque', instr: 'Agora faça tocar SEM o alarme.', circ: nomear(abC(0, 0, 0), LSA), alvo: e => e.val.l === 1 && e.val.c === 0, mao: 'a', cenario: cel3('toca', true), ok: 'Ligação E som também fazem tocar.' },
      lerCirc(nomear(abC(1, 1, 0), LSA), [['L', 'L'], ['porta AND', '·', 'A porta AND é o E: ponto.'], ['S', 'S'], ['porta OR', '+', 'A porta OR é o OU: mais.'], ['A', 'A']], ['+', 'A', '·', 'S', 'L'], 'L · S + A. Leu o circuito inteiro!'),
    ] },
    { nome: 'Varie', micro: 'A barra que cobre tudo', ganho: 'Você leu um NOT no final', telas: [
      { tipo: 'toque', instr: 'A luz vermelha avisa: portão fechado. Apague a luz!', circ: nomear(nAB(0, 1), CM), mao: 'a', alvo: e => e.val.l === 0, cenario: aviso(true), ok: 'O portão abriu e a luz apagou: o NOT vira o resultado.' },
      E('O NOT vem depois da AND. Onde fica a barra?', [x(`${b('C')} · M`), x(b('C · M')), x(`C · ${b('M')}`)], 1, 'Isso! O NOT pega o resultado todo: a barra cobre tudo.', 'O NOT não está em uma entrada só: está no fim.', { circ: nomear(nAB(), CM), semPensar: true }),
      { tipo: 'simnao', instr: 'O motor está desligado. A luz vermelha acende?', circ: nomear(nAB(1, 0), CM), esconde: 'l', zona: 'saida', cenario: aviso(false), certa: true, ok: 'O portão não abriu: C · M = 0, e o NOT vira 1.', erro: 'Calcule C · M. Depois o NOT inverte.' },
    ] },
    { nome: 'Sem ajuda', micro: 'Ler e calcular', ganho: 'Você lê e calcula sozinho', telas: [
      { tipo: 'toque', instr: 'É dia e a luz está apagada. Acenda com o botão!', circ: nomear(notAoB(1, 0), DB), alvo: e => e.val.l === 1 && e.val.a === 1, mao: 'b', cenario: luzDia(true), ok: 'De dia, só com o botão. De noite, ela acende sozinha!' },
      lerCirc(nomear(notAoB(1, 0), DB), [['NÃO dia', '~D', 'O D passa pelo NOT.'], ['porta OR', '+', 'A porta OR é o OU: mais.'], ['botão', 'B', 'O B vai direto.']], ['B', 'D', '·', '~D', '+', '~B'], `${b('D')} + B: NÃO é dia OU botão.`),
      { tipo: 'simnao', instr: 'É noite e o botão está solto. A luz acende?', circ: nomear(notAoB(0, 0), DB), esconde: 'l', zona: 'saida', cenario: luzDia(false), certa: true, ok: 'D = 0, e o NOT vira 1: a luz acende sozinha.', erro: 'Siga o fio do D: o NOT inverte o 0.' },
      escadaV({ ponte: ESCADA, instr: 'A luz da escada tem dois interruptores. Acenda!', alvo: (e, s) => s === 1, ok: 'Acendeu porque A e B estão diferentes: é a regra da porta XOR.' }),
      escadaV({ ponte: { ...ESCADA, sinal: '⊕' }, inicio: [1, 0], instr: 'O sinal da XOR é ⊕. Deixe A e B em 1.', ondeClicar: 'no interruptor de cima', alvo: e => e[0] === 1 && e[1] === 1, ok: 'A e B iguais: 1 ⊕ 1 = 0, e a luz apaga.' }),
      traduz('Escreva a expressão da XOR.', [['interruptor A', 'A'], ['porta XOR', '⊕', 'A porta XOR é o mais dentro do círculo.'], ['interruptor B', 'B']], ['+', 'B', '·', '⊕', 'A'], 'A ⊕ B: dá 1 quando A e B são diferentes.', { cenario: () => ['escada', [1, 0], 1] }),
    ] },
    { nome: 'Desafio', micro: 'Circuito, expressão e tabela', ganho: 'Medalha da leitura', telas: [
      portao3({ modo: 'mexer', regraTxt: ['O controle OU o botão,', 'E o motor ligado'], conta: null, instr: 'Ligue o motor e abra o portão!', ondeClicar: 'no controle, no botão e no motor', alvo: (e, s) => s === 1, mao: true, ok: 'Abriu! Motor ligado E um dos dois pressionado.' }),
      lerCirc(nomear(ouE(1, 0, 1), { a: 'C', b: 'B', c: 'M', l: 'portão' }), [['', '(C + B)', 'C e B entram em qual porta?'], ['', '·', 'A última porta é uma AND.'], ['', 'M', 'O M vai direto para a última porta.']], ['+', '(C · B)', 'M', '·', '(C + B)'], 'Parênteses: a OR vem primeiro.'),
      portao3({ modo: 'linha', dadas: [0, 1, 2], ok: 'Expressão virou tabela. Você domina as duas!' }),
    ] },
  ],
};

const passo = (instr, circ, alvoFios, ok, erro, extra = {}) => ({ tipo: 'montar', instr, circ, alvoFios, mao: true, ok, erro, ...extra });
const cVib = (l, s, k) => nomear(aNotB(l, s, k), VIB), somL = (s, l, k = 4) => { const c = nomear(notAoB(s, l, k), { a: 'S', b: 'L', l: 'vibra' }); return { ...c, nos: c.nos.map(q => (q.id === 'g' ? { ...q, porta: 'and' } : q)) }; };
const somLigado = ({ val }) => ['celular', [val.b, val.a], val.l ?? null, { saida: 'vibra' }];
export const MODULO_E2C = {
  id: 'e2c', titulo: 'Da expressão ao circuito', historia: 'Montar a partir da expressão', capa: 'tabela',
  fases: [
    { nome: 'Conheça', micro: 'Cada símbolo, uma porta', ganho: 'Você montou a regra do celular', telas: [
      E(`${x(`L · ${b('S')}`)} é "ligação E NÃO som". Quais portas você usa?`, ['AND e NOT', 'OR e NOT', 'só AND'], 0, 'Isso! O ponto é o E: porta AND. A barra é o NÃO: porta NOT.', 'O ponto é o E, a porta AND. E a barra?', { cenario: celFixo([1, 0], 'vibra') }),
      passo('A barra está no S: ligue o S no NOT.', cVib(1, 0, 0), [['b', 'n']], `O NOT faz o ${b('S')}.`, 'Saia do pino da DIREITA da chave S.'),
      passo('O ponto junta os dois: ligue o L e o NOT na AND.', { ...cVib(1, 0, 0), fios: [['b', 'n']] }, [['a', 'g', 0], ['n', 'g', 1]], 'As duas partes chegam na AND.', 'L no pino de cima da AND, o NOT no de baixo.'),
      passo('Falta a saída: ligue a AND na luz "vibra".', { ...cVib(1, 0, 0), fios: [['b', 'n'], ['a', 'g', 0], ['n', 'g', 1]] }, [['g', 'l']], `L · ${b('S')} montado!`, 'Saia do pino da DIREITA da AND.'),
      { tipo: 'toque', instr: 'Ligue o som: mude o S.', circ: cVib(1, 0), alvo: e => e.val.b === 1, mao: 'b', cenario: cel3('vibra'), ok: 'Com som, ele não vibra. O circuito funciona!' },
    ] },
    { nome: 'Faça igual', micro: 'Monte com OR', ganho: 'Você montou com OR e NOT', telas: [
      passo(`Luz: NÃO é dia (${b('D')}) OU botão (B). Ligue a barra.`, nomear(notAoB(1, 0, 0), DB), [['a', 'n']], `${b('D')} pronto: NÃO é dia.`, 'A barra está no D: ele vai no NOT.'),
      passo('Agora o mais: NOT e B na OR, e a OR na luz.', { ...nomear(notAoB(1, 0, 0), DB), fios: [['a', 'n']] }, [['n', 'g', 0], ['b', 'g', 1], ['g', 'l']], `${b('D')} + B montado!`, 'O NOT vai no pino de cima da OR, o B no de baixo.'),
      { tipo: 'toque', instr: 'É noite e a luz acendeu sozinha. Apague a luz!', circ: nomear(notAoB(0, 0), DB), mao: 'a', alvo: e => e.val.l === 0, cenario: luzDia(true), ok: 'Ela só apaga de dia e com o botão solto.' },
    ] },
    { nome: 'Varie', micro: 'Duas portas', ganho: 'Você montou L · S + A', telas: [
      passo('Monte L · S + A. Primeiro o ponto: L e S na AND.', nomear(abC(0, 0, 0, 0), LSA), [['a', 'g1', 0], ['b', 'g1', 1]], 'L · S pronto.', 'L e S vão na AND (a de cima).'),
      passo('Depois o mais: AND e A na OR, e a OR na luz.', nomear(abC(0, 0, 0, 2), LSA), [['g1', 'g2', 0], ['c', 'g2', 1], ['g2', 'l']], 'L · S + A montado!', 'A AND vai no pino de cima da OR, o A no de baixo.'),
      { tipo: 'toque', instr: 'Teste: faça o celular tocar sem o alarme (A).', circ: nomear(abC(0, 0, 0), LSA), alvo: e => e.val.l === 1 && e.val.c === 0, cenario: cel3('toca', true), ok: 'Ligação E som: L · S = 1.' },
    ] },
    { nome: 'Sem ajuda', micro: 'Monte sozinho', ganho: 'Você monta sem ajuda', telas: [
      passo(`Luz vermelha: NÃO (controle E motor). Monte ${b('C · M')} inteiro.`, nomear(nAB(1, 1, 0), CM), [['a', 'g', 0], ['b', 'g', 1], ['g', 'n'], ['n', 'l']], 'A barra cobre tudo: o NOT ficou no fim.', 'C e M na AND, a AND no NOT, o NOT na luz.', { mao: false }),
      passo(`Monte L · ${b('S')} inteiro.`, cVib(1, 0, 0), [['b', 'n'], ['a', 'g', 0], ['n', 'g', 1], ['g', 'l']], 'Montado sem ajuda!', 'S no NOT. L e NOT na AND. AND na luz.', { mao: false }),
    ] },
    { nome: 'Desafio', micro: 'Da frase ao circuito', ganho: 'Medalha da montagem', telas: [
      traduz('O celular vibra quando...', [['NÃO tem som', '~S', 'O "NÃO" vira a barra em cima do S.'], ['E', '·'], ['tem ligação', 'L']], ['S', 'L', '+', '~S', '·'], 'Frase traduzida. Agora o circuito!', { cenario: celFixo([1, 0], 'vibra') }),
      passo(`Monte ${b('S')} · L.`, somL(0, 1, 0), [['a', 'n'], ['n', 'g', 0], ['b', 'g', 1], ['g', 'l']], 'Montado! Da frase até o circuito.', 'S vai no NOT. NOT e L vão na AND. AND na luz.', { mao: false }),
      { tipo: 'toque', instr: 'Ligue o som. O que acontece com a luz?', circ: somL(0, 1), alvo: e => e.val.a === 1, mao: 'a', cenario: somLigado, ok: 'Com som, o NOT manda 0 e o celular para de vibrar.' },
      { tipo: 'conceito', titulo: 'Guarde isso!', nome: 'FRASE = EXPRESSÃO = CIRCUITO = TABELA', frase: 'São jeitos diferentes de dizer <b>a mesma regra</b>. Na placa, você vai escrever a expressão!', figura: somL(0, 1) },
    ] },
  ],
};
