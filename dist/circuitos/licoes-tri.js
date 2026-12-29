// Tri-state (Módulo 8, depois do Decodificador): passa o 0, passa o 1 ou sai do fio (Z).
// História: a chamada de vídeo. Microfone fechado não atrapalha; dois abertos ao mesmo tempo viram bagunça.
const E = (instr, ops, certa, ok, erro, extra = {}) => ({ tipo: 'escolha', instr, ops: ops.map(o => (Array.isArray(o) ? o : [o, 'txt'])), certa, ok, erro, ...extra });
const ch = (id, v, y, rotulo, extra = {}) => ({ id, tipo: 'chave', x: 150, y, v, rotulo, ...extra });
const visor = { id: 'l', tipo: 'visor', x: 750, y: 190, rotulo: 'fio' };
// uma peça: recado entra pela esquerda, o microfone entra por baixo
const uma = (r, f, n = 3) => ({ nos: [ch('r', r, 110, 'recado'), ch('f', f, 270, 'microfone'), { id: 't', tipo: 'tri', x: 450, y: 110 }, visor], fios: [['r', 't', 0], ['f', 't', 1], ['t', 'l']].slice(0, n) });
// duas peças no mesmo fio: a Ana manda sempre 1 e o Caio manda sempre 0
const p = 0.62;
const duas = (fa, fb, n = 7) => ({ nos: [ch('ra', 1, 78, 'recado da Ana', { s: p, nomeCima: true, fixa: true, x: 200 }), ch('fa', fa, 152, 'microfone da Ana', { s: p, nomeCima: true, x: 200 }), ch('fb', fb, 226, 'microfone do Caio', { s: p, nomeCima: true, x: 200 }), ch('rb', 0, 300, 'recado do Caio', { s: p, nomeCima: true, fixa: true, x: 200 }),
  { id: 'ta', tipo: 'tri', x: 420, y: 90, s: 0.72 }, { id: 'tb', tipo: 'tri', x: 420, y: 288, s: 0.72, cima: true }, { id: 'k', tipo: 'canal', x: 545, y: 189, dy: 72, s: 0.3 }, { ...visor, y: 189, rotulo: 'fio' }],
  fios: [['ra', 'ta', 0], ['fa', 'ta', 1], ['fb', 'tb', 1], ['rb', 'tb', 0], ['k', 'l'], ['ta', 'k', 0], ['tb', 'k', 1]].slice(0, n) });
// a NOT garante que só uma peça fala: vez 0 = Ana, vez 1 = Caio
const vez = (v, fios) => ({ nos: [ch('ra', 1, 90, 'recado da Ana', { s: p, nomeCima: true, fixa: true, x: 200 }), ch('v', v, 204, 'vez', { rotulos: ['vez 0: Ana', 'vez 1: Caio'], s: p, nomeCima: true, x: 200 }), ch('rb', 0, 292, 'recado do Caio', { s: p, nomeCima: true, fixa: true, x: 200 }), { id: 'n', tipo: 'not', x: 345, y: 146, s: 0.7 },
  { id: 'ta', tipo: 'tri', x: 460, y: 90, s: 0.72 }, { id: 'tb', tipo: 'tri', x: 460, y: 292, s: 0.72, cima: true }, { id: 'k', tipo: 'canal', x: 560, y: 189, dy: 72, s: 0.3 }, { ...visor, y: 189, rotulo: 'fio' }],
  fios: [['ra', 'ta', 0], ['rb', 'tb', 0], ['ta', 'k', 0], ['tb', 'k', 1], ['k', 'l'], ...[['v', 'tb', 1], ['v', 'n'], ['n', 'ta', 1]].slice(0, fios)] });

const chamada = (instr, extra) => ({ tipo: 'viva', cena: 'chamada', n: 2, f: e => e[0] ^ e[1], rot: ['Ana', 'Caio', 'você ouve?'], regraTxt: ['Só uma pessoa', 'pode falar por vez'], ondeClicar: 'nos microfones', voto: ['Microfone fechado', 'Microfone aberto'], resp: ['Não dá para ouvir', 'Dá para ouvir'], instr, ...extra });
const soAna = ({ val }) => ['chamada', [val.f, 0], 1, {}];
const doisNaChamada = ({ val }) => ['chamada', [val.fa, val.fb], 1, {}];
const naVez = ({ val }) => ['chamada', [1 - val.v, val.v], 1, {}];

export const MODULO_TRI = {
  id: 'tri', titulo: 'Tri-state', historia: 'A chamada de vídeo', capa: 'mux',
  fases: [
    { nome: 'Conheça', micro: 'Uma voz por vez', ganho: 'Você conheceu a Tri-state', telas: [
      chamada('A Ana quer falar com você. Abra o microfone dela.', { modo: 'mexer', alvo: e => e[0] === 1 && e[1] === 0, mao: true, ok: 'Microfone aberto: a voz da Ana chega até você.' }),
      chamada(e => `${['Ninguém está falando', 'Só o Caio está falando', 'Só a Ana está falando', 'A Ana e o Caio falam juntos'][e[0] * 2 + e[1]]}. Dá para ouvir?`, { modo: 'linha', porque: () => 'Só dá para ouvir quando UMA pessoa fala por vez.', ok: 'Com a Ana e o Caio falando juntos, ninguém entende.' }),
      E('A Ana está falando. O que o Caio deve fazer?', ['Falar mais alto', 'Fechar o microfone'], 1, 'Isso! Com o microfone fechado, ele não atrapalha.', 'Com as duas vozes juntas, dá para entender?', { cenario: () => ['chamada', [1, 0], 1, {}] }),
      { tipo: 'toque', instr: 'No circuito é igual: abra o microfone da Ana.', circ: { ...uma(1, 0), nos: uma(1, 0).nos.map(n => ({ ...n, semNome: true })) }, mao: 'f', alvo: e => e.val.f === 1 && e.val.l === 1, cenario: soAna, ok: 'Com o microfone em 1, o recado passa para o fio.' },
      { tipo: 'conceito', nome: 'TRI-STATE (a porta de três estados)', frase: 'Com o microfone em 1, passa <b>0</b> ou <b>1</b>. Com o microfone em 0, a porta sai do fio (<b>Z</b>).', figura: uma(1, 0) },
      { tipo: 'pensar', circ: uma(1, 1) },
      { tipo: 'pensar', circ: uma(1, 0) },
    ] },
    { nome: 'Faça igual', micro: 'Ligue o recado e o microfone', ganho: 'Você montou uma Tri-state', telas: [
      { tipo: 'montar', instr: 'Ligue o recado na Tri-state.', circ: uma(1, 1, 0), alvoFios: [['r', 't', 0]], mao: true, ok: 'O recado chegou na porta.', erro: 'O recado entra pelo pino da ESQUERDA da porta.' },
      { tipo: 'montar', instr: 'Ligue o microfone no pino de baixo da Tri-state.', circ: uma(1, 1, 1), alvoFios: [['f', 't', 1]], mao: true, ok: 'É esse pino que libera a passagem.', erro: 'O microfone vai no pino de BAIXO da porta.' },
      { tipo: 'montar', instr: 'Ligue a saída da porta no fio.', circ: uma(1, 1, 2), alvoFios: [['t', 'l']], mao: true, ok: 'Com o microfone em 1, o recado 1 passou!', erro: 'Saia do pino da DIREITA da Tri-state.' },
      { tipo: 'toque', instr: 'Deixe o fio livre: faça aparecer o Z.', circ: uma(1, 1), mao: 'f', alvo: e => e.val.l === 'Z', cenario: soAna, ok: 'Com o microfone em 0, não sai 0 nem 1. O fio ficou livre.' },
    ] },
    { nome: 'Varie', micro: 'Z não é zero', ganho: 'Você completou a tabela da Tri-state', telas: [
      { tipo: 'conceito', nome: 'Z NÃO É ZERO', frase: 'O <b>0</b> é um recado. O <b>Z</b> é o microfone fechado.', figura: 'zero-z' },
      { tipo: 'toque', instr: 'Mande um 0 de verdade pelo fio.', circ: uma(1, 0), mao: null, alvo: e => e.val.l === 0, ok: 'Recado 0 com o microfone em 1: o 0 passou.' },
      E('O recado está em 1 e o microfone em 0. O que aparece no fio?', ['1', '0', 'Z'], 2, 'Isso! A porta está fora do fio.', 'Olhe o microfone. Em 0, o recado não passa.', { emLinha: true, circ: uma(1, 0), esconde: 'l', revela: true }),
      { tipo: 'tabela', n: 2, porta: 'tri', f: e => (e[0] ? e[1] : 'Z'), rot: ['microfone', 'recado', 'fio'], dadas: [0], instr: 'Complete a tabela. Agora existe o Z!', ok: 'Microfone em 0 dá sempre Z. Em 1, copia o recado.', erro: 'Com o microfone em 0, sai Z. Com o microfone em 1, sai o próprio recado.' },
    ] },
    { nome: 'Sem ajuda', micro: 'Duas portas no mesmo fio', ganho: 'Você dividiu um fio sem conflito', telas: [
      { tipo: 'toque', instr: 'Ponha o recado da Ana no fio.', circ: duas(0, 0), mao: null, alvo: e => e.val.fa === 1 && e.val.fb === 0, cenario: doisNaChamada, ok: 'A Ana mandou 1 e o Caio ficou em Z.' },
      { tipo: 'toque', instr: 'Agora é a vez do Caio.', circ: duas(1, 0), mao: null, alvo: e => e.val.fa === 0 && e.val.fb === 1, cenario: doisNaChamada, ok: 'A Ana liberou o fio, e o 0 do Caio passou.' },
      E('A Ana e o Caio mandam juntos. O que acontece no fio?', ['Passa o 1', 'Vira bagunça', 'Vira Z'], 1, 'Isso! No circuito, isso se chama CONFLITO e pode até estragar peças.', 'Um manda 1, o outro manda 0, no mesmo fio. Lembre da chamada.', { circ: duas(1, 1), esconde: 'lk', revela: true }),
      { tipo: 'montar', instr: 'Ligue as duas portas no mesmo fio.', circ: duas(1, 0, 5), alvoFios: [['ta', 'k', 0], ['tb', 'k', 1]], mao: false, ok: 'Um fio só, usado por duas portas!', erro: 'Leve a saída de cada Tri-state até o fio.' },
    ] },
    { nome: 'Desafio', micro: 'Uma chave escolhe a vez', ganho: 'Medalha da Tri-state', telas: [
      { tipo: 'montar', instr: 'Ligue a "vez" na Tri-state do Caio.', circ: vez(0, 0), alvoFios: [['v', 'tb', 1]], mao: false, ok: 'Com a vez em 0, a Tri-state do Caio fica em Z.', erro: 'Saia da chave "vez" e vá até o pino livre da Tri-state do Caio, a de baixo.' },
      { tipo: 'montar', instr: 'Ligue a "vez" na NOT e a NOT na Tri-state da Ana.', circ: vez(0, 1), alvoFios: [['v', 'n'], ['n', 'ta', 1]], mao: false, ok: 'A NOT faz o contrário: quando um fala, o outro fica em Z.', erro: 'Ligue a "vez" na NOT e a NOT na Tri-state da Ana, a de cima.' },
      { tipo: 'toque', instr: 'Passe a vez para o Caio.', circ: vez(0, 3), mao: null, alvo: e => e.val.v === 1, cenario: naVez, ok: 'Uma chave só, e nunca dá conflito!' },
      E('E com 4 amigos na chamada? Qual peça escolhe a vez?', ['Decodificador', 'Somador', 'Porta OR'], 0, 'Isso! O número entra e só UM microfone fica em 1.', 'Lembre do elevador: qual peça acendia uma luz só?', { figura: 'quatro' }),
      { tipo: 'conceito', titulo: 'Guarde isso!', nome: 'NA PLACA TANG', frase: 'Em 0 ou 1, o pino <b>envia</b>. Em <b>Z</b>, ele fica livre para <b>receber</b>.', figura: 'pino-tri' },
    ] },
  ],
};
