// Porta BUFFER (Módulo 1, logo depois da NOT): entrega o mesmo bit, com força de novo.
// História: o repetidor de Wi-Fi. No fim, um BUFFER dá força para um botão acender três luzes.
const C = (v = 1, rotulo = 'chave') => ({ id: 'c', tipo: 'chave', x: 150, y: 190, v, rotulo });
const F = (x = 450, y = 190, s = 1) => ({ id: 'b', tipo: 'buffer', x, y, s });
const N = (x, id, s = 0.8, y = 190) => ({ id, tipo: 'not', x, y, s });
const L = (rotulo = 'luz', id = 'l', y = 190) => ({ id, tipo: 'luz', x: 750, y, rotulo });
const E = (instr, ops, certa, ok, erro, extra = {}) => ({ tipo: 'escolha', instr, ops, certa, ok, erro, ...extra });
const um = (v, n = 2, ent = 'chave', sai = 'luz') => ({ nos: [C(v, ent), F(), L(sai)], fios: [['c', 'b'], ['b', 'l']].slice(0, n) });
// peça colocada com um toque na cena: a chave escondida "rep" diz se ela já está no lugar
const naCena = (cena, instr, ondeClicar, ok) => ({ tipo: 'toque', soCena: true, instr, ondeClicar, circ: { nos: [{ id: 'rep', tipo: 'chave', x: 150, y: 190, v: 0 }], fios: [] }, mao: 'rep', alvo: e => e.val.rep === 1, cenario: ({ val, toca, guia }) => [cena, [], 1, { rep: val.rep, toca, guia }], ok });
// o mesmo fio em duas telas: cresce até o 1 falhar; depois, a peça no meio refaz o 1
const fioCresce = { ...naCena('fio', 'O que é um 1 fraco? Aumente o fio até a luz falhar.', 'no botão + fio', 'Isto é um 1 fraco: chegam poucos volts, e a luz não sabe se é 1 ou 0.'), alvo: e => e.mexeu >= 3, cenario: ({ e, toca, guia, cel }) => ['fio', [], 1, { n: Math.min(e.mexeu, 3), toca, guia, cel }] };
const pecaNoMeio = { ...naCena('fio', 'Ponha a porta lógica no meio do fio.', 'no espaço livre do fio', 'A porta refez o 1 no meio do caminho. Agora a luz consegue ler 1!'), cenario: ({ val, toca, guia, cel }) => ['fio', [], 1, { n: 3, lugar: 1, rep: val.rep, toca, guia, cel }] };
const semNome = c => ({ ...c, nos: c.nos.map(n => ({ ...n, semNome: true })) }); // antes da tela de conceito, é só "porta"
const festa = n => ({ nos: [C(1, 'botão'), F(), L('luz 1', 'l1', 88), L('luz 2', 'l2', 188), L('luz 3', 'l3', 288)].map(x => (x.tipo === 'luz' ? { ...x, x: 700, s: 0.62 } : x)), fios: [['c', 'b'], ['b', 'l1'], ['b', 'l2'], ['b', 'l3']].slice(0, n) });
const dupla = v => ({ nos: [C(v), F(450, 100, 0.85), N(450, 'n', 0.85, 270), L('varanda', 'v', 100), L('quarto', 'q', 270)], fios: [['c', 'b'], ['c', 'n'], ['b', 'v'], ['n', 'q']] });

export const MODULO_BUFFER = {
  id: 'buffer', titulo: 'Porta BUFFER', historia: 'O repetidor de Wi-Fi', capa: 'portas',
  fases: [
    { nome: 'Conheça', micro: 'O BUFFER entrega o mesmo bit', ganho: 'Você conheceu a porta BUFFER', telas: [
      naCena('wifi', 'O vídeo trava no quarto. Ponha o repetidor na tomada.', 'na tomada do corredor', 'O sinal chegou forte ao quarto: o vídeo roda!'),
      { tipo: 'zoom', camadas: [
        { titulo: 'O repetidor muda o recado?', cena: 'recado1', legenda: 'Não! Chegou um 1 fraco, saiu um 1 forte.' },
        { titulo: 'E se o recado for 0?', cena: 'recado0', legenda: 'O recado continua 0. O repetidor só dá força ao sinal.' },
      ] },
      fioCresce,
      pecaNoMeio,
      { tipo: 'toque', instr: 'Esta é a porta no circuito. Mexa na chave.', circ: semNome(um(0)), alvo: e => e.mexeu >= 2, mao: 'c', ok: 'A luz sempre fica igual à chave.' },
      { tipo: 'conceito', nome: 'PORTA BUFFER (porta do igual)', frase: 'Sai o <b>mesmo</b> bit que entrou, com força de novo.', figura: 'buffer11' },
      { tipo: 'pensar', porta: 'buffer', ent: [1] },
      E('A chave está em 0. Como fica a luz?', [['Acesa', 'luz1'], ['Apagada', 'luz0']], 1, 'Isso! Entra 0, sai 0.', 'O BUFFER não inverte o bit. Se entra 0, sai...?', { circ: um(0), esconde: 'l', revela: true }),
    ] },
    { nome: 'Faça igual', micro: 'Uma entrada, uma saída', ganho: 'Você aprendeu a ligar o BUFFER', telas: [
      { tipo: 'montar', instr: 'Ligue a chave no BUFFER.', circ: um(1, 0), alvoFios: [['c', 'b']], mao: true, ok: 'O bit chegou na porta.', erro: 'Comece no pino da DIREITA da chave e termine no da ESQUERDA do BUFFER.' },
      { tipo: 'montar', instr: 'Agora ligue o BUFFER na luz.', circ: um(1, 1), alvoFios: [['b', 'l']], mao: true, ok: 'Entrou 1, saiu 1: luz acesa!', erro: 'Saia do pino da DIREITA do BUFFER e vá até a luz.' },
      { tipo: 'toque', instr: 'Teste: apague a luz.', circ: um(1), alvo: e => e.val.l === 0, mao: 'c', ok: 'A chave está em 0 e a luz também.' },
      { tipo: 'simnao', instr: 'A chave está em 1. A luz acende?', circ: um(1), esconde: 'l', revela: true, zona: 'saida', certa: true, ok: 'Acende! O BUFFER mantém o 1.', erro: 'O BUFFER entrega o mesmo bit. Entrou 1...' },
    ] },
    { nome: 'Varie', micro: 'Duas NOT fazem o papel de um BUFFER', ganho: 'Você sabe diferenciar NOT e BUFFER', telas: [
      { tipo: 'toque', instr: 'Lembra das duas NOT? Apague a luz.', circ: { nos: [C(1), N(380, 'n1', 0.75), N(520, 'n2', 0.75), L()], fios: [['c', 'n1'], ['n1', 'n2'], ['n2', 'l']] }, alvo: e => e.val.l === 0, mao: 'c', ok: 'Inverter duas vezes volta ao começo: a luz copia a chave.' },
      E('Qual porta sozinha faz o mesmo que duas NOT?', [['BUFFER', 'op-buffer'], ['NOT', 'op-not']], 0, 'Isso! O BUFFER também entrega o mesmo bit.', 'Duas NOT entregam o mesmo bit que entrou. Qual porta mantém igual?', { figura: 'notnot' }),
      E('O que o desenho da NOT tem a mais?', [['Um triângulo', 'txt'], ['Uma bolinha', 'txt']], 1, 'Isso! A bolinha quer dizer "inverte".', 'Os dois têm triângulo. Olhe a ponta.', { figura: 'not-buffer' }),
      E('Se entra 0, qual porta ACENDE a luz?', [['NOT', 'op-not'], ['BUFFER', 'op-buffer']], 0, 'Isso! A NOT inverte: 0 vira 1.', 'O BUFFER deixaria o 0 igual. Quem inverte?'),
    ] },
    { nome: 'Sem ajuda', micro: 'Montar e completar a tabela', ganho: 'Você domina o BUFFER', telas: [
      { tipo: 'montar', instr: 'Monte o circuito inteiro.', circ: um(1, 0), alvoFios: [['c', 'b'], ['b', 'l']], mao: false, ok: 'Montado sem ajuda!', erro: 'O bit vai da chave para o BUFFER, e do BUFFER para a luz.' },
      { tipo: 'tabela', n: 1, porta: 'buffer', f: e => e[0], rot: ['entrada', 'saída'], instr: 'Complete a tabela do BUFFER.', ok: 'Isso! Sai sempre igual.', erro: 'O BUFFER não muda o bit: 0 fica 0, 1 fica 1.' },
      { tipo: 'tabela', n: 1, porta: 'not', f: e => 1 - e[0], rot: ['entrada', 'saída'], instr: 'Agora a tabela da NOT.', ok: 'Isso! A NOT troca, o BUFFER mantém.', erro: 'A bolinha da NOT inverte o bit.' },
    ] },
    { nome: 'Desafio', micro: 'Um botão, três luzes', ganho: 'Medalha da porta BUFFER', telas: [
      { tipo: 'zoom', camadas: [
        { titulo: 'Até onde o sinal vai num cabo USB?', cena: 'fioUsb', legenda: 'Vai até uns 5 metros. Para ir mais longe, um aparelho no meio refaz o sinal.' },
        { titulo: 'E no cabo de rede da escola?', cena: 'fioRede', legenda: 'Vai até 100 metros. O aparelho de rede faz o papel do BUFFER.' },
        { titulo: 'E dentro do chip da placa?', cena: 'fioChip', legenda: 'Num fio tão fino, o sinal enfraquece logo. Os BUFFERs refazem o sinal.' },
        { titulo: 'Existe uma distância certa?', cena: 'fioDepende', legenda: 'Não. Ela depende destas três coisas.' },
      ] },
      naCena('festa', 'Um botão só para 3 luzes: a força se divide. Ponha um BUFFER.', 'no espaço livre do fio', 'O BUFFER deu força ao sinal: as 3 luzes brilham!'),
      { tipo: 'montar', instr: 'Ligue o botão no BUFFER e o BUFFER nas 3 luzes.', circ: festa(0), alvoFios: [['c', 'b'], ['b', 'l1'], ['b', 'l2'], ['b', 'l3']], mao: false, ok: 'Um sinal forte, três caminhos!', erro: 'Primeiro botão → BUFFER. Depois, do BUFFER para cada luz.' },
      E('Com a chave em 1, quais luzes acendem?', [['Só o quarto', 'txt'], ['As duas luzes', 'txt'], ['Só a varanda', 'txt']], 2, 'Isso! O BUFFER mantém o 1, a NOT inverte.', 'A varanda passa pelo BUFFER. O quarto passa pela NOT.', { circ: dupla(1), esconde: 'vq', revela: true }),
      { tipo: 'toque', instr: 'Agora acenda a luz do QUARTO.', circ: dupla(1), alvo: e => e.val.q === 1, mao: null, ok: 'Quarto aceso, varanda apagada. Desafio vencido!' },
    ] },
  ],
};
