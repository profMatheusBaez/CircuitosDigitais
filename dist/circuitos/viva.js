// Tabela viva: cada linha da tabela verdade é uma cena que o aluno vê (amigos votando, casa com alarme).
// Primeiro a lógica (sem tela, para poder ser testada), depois os desenhos.
//
// modos:
//   'mexer'     → mexe nas entradas até a saída chegar no alvo
//   'descobrir' → mexe na cena até ver todos os jeitos; cada jeito novo vira uma linha da tabela, que fica ao lado
//   'linha'     → primeiro as ENTRADAS: uma coluna inteira por vez, da direita para a esquerda (0 1 0 1, 0 0 1 1, 0 0 0 0 1 1 1 1);
//                 cada casa com o seu clique. Depois a SAÍDA: linha por linha, de cima para baixo
//   'escrever'  → só as colunas das entradas, sem a legenda "2 em 2"
//   'contar'    → soma 1 por vez nas lâmpadas 4, 2, 1; cada número vira uma linha da tabela
import { cenaPortao } from './cena-portao.js';
import { cenaCelular } from './cena-celular.js';
import { cenaEscada } from './cena-escada.js';
import { faixaConta, ALTO_CONTA } from './ponte-simbolo.js';
import { COR, ZONA } from './arte.js';
import { figurinha, PREMIO, regraDe } from './regra-viva.js';
import { cenaCaminho, cenaGuarda, cenaCuidado, cenaChip, cenaMemorias, cenaControle } from './cenas-placa.js';
import { cenaGincana, cenaJornada } from './cenas-gincana.js';
import { cenaCinto } from './cena-cinto.js';
import { cenaWifi, cenaFio, cenaFesta } from './cena-sinal.js';
import { cenaChamada } from './cena-chamada.js';
import { cenaHeroi, cenaSalvar } from './cena-jogo.js';
import { cenaZap } from './cenas-codigo.js';
import { cenaQuarto, cenaPorta, cenaRua, cenaSenha } from './cenas-estados.js';
import { cenaCasa, cenaCantina, cenaCofre, cenaCofre4, cenaPlacar, cenaTv, cenaElevador, cenaMicro, cenaDanca, cenaRitmo, cenaOnibus, cenaFoto, cenaGavetas, cenaLetreiro, cenaCatraca, cenaDivisor } from './cenas.js';

export const entsDe = (r, n) => Array.from({ length: n }, (_, k) => (r >> (n - 1 - k)) & 1);
export const linhaDe = ents => ents.reduce((t, v) => t * 2 + v, 0);

// de quantas em quantas linhas a coluna troca: 1 na última, depois 2, 4... (dobra)
export const grupoDe = (t, k) => 2 ** (t.n - 1 - k);
// etapa: 'colunas' (entradas) ou 'saida'. Nas colunas, col e casa dizem qual casa preencher agora
export const livreViva = t => t.modo === 'mexer' || t.modo === 'descobrir'; // o aluno mexe direto na cena
export const colunasViva = st => st.etapa === 'colunas';
export function novaViva(t) {
  const total = 2 ** t.n, dadas = t.dadas || [], mexe = livreViva(t) || t.modo === 'contar', ents0 = t.inicio || Array(t.n).fill(0), acha = t.modo === 'descobrir';
  const fila = t.modo === 'linha' ? Array.from({ length: total }, (_, r) => r).filter(r => !dadas.includes(r)) : [];
  // chegou: o que acabou de mudar no desenho (uma coluna, ou 'todas' quando a linha inteira troca)
  return { etapa: mexe ? null : 'colunas', col: mexe ? 0 : t.n - 1, casa: 0, cheia: false, ents: mexe ? [...ents0] : Array(t.n).fill(null),
    fila, i: 0, prontas: new Set(acha ? [linhaDe(ents0)] : []), nova: null, mostra: false, erro: false, mexeu: 0, linha: acha ? linhaDe(ents0) : 0, chegou: null,
    selo: mexe ? null : 'nova' }; // a figurinha da regra: 'nova' espera o clique, 'lida' já foi aberta
}
export function mexerViva(t, st, k) { st.mexeu++; st.erro = false; st.ents[k] = 1 - st.ents[k]; st.chegou = k; if (t.modo === 'descobrir') { const r = linhaDe(st.ents); st.nova = st.prontas.has(r) ? null : r; st.linha = r; st.prontas.add(r); } return true; }
export const venceuViva = (t, st) => (t.modo === 'descobrir' ? st.prontas.size === 2 ** t.n : t.modo === 'mexer' ? t.alvo(st.ents, t.f(st.ents)) : t.modo === 'contar' ? st.linha === 2 ** t.n - 1 : !colunasViva(st) && st.i >= st.fila.length);
// a figurinha 'gira' da primeira à última saída: é a hora de usar a regra
export const seloViva = (t, st) => (st.selo === 'lida' && st.etapa === 'saida' && !venceuViva(t, st) ? 'gira' : st.selo);
// a resposta certa de agora: o 0 ou 1 da casa da vez, ou a saída da linha da vez
export const certaViva = (t, st) => (t.modo === 'contar' ? 1 : colunasViva(st) ? entsDe(st.casa, t.n)[st.col] : t.f(st.ents));
export function responderViva(t, st, v) {
  if (st.cheia || st.mostra || venceuViva(t, st)) return false;
  if (t.modo === 'contar') { st.linha++; st.ents = entsDe(st.linha, t.n); return true; }
  if (v !== certaViva(t, st)) { st.erro = true; return false; }
  st.erro = false;
  if (colunasViva(st)) { // uma casa por clique; a cena mostra só a entrada dessa coluna
    st.ents = Array.from({ length: t.n }, (_, k) => (k === st.col ? v : null)); st.chegou = st.col; st.casa++;
    st.cheia = st.casa === 2 ** t.n;
    return true;
  }
  st.mostra = true; st.chegou = t.n; st.nova = st.linha; st.prontas.add(st.linha);
  return true;
}
// depois da coluna cheia, a próxima à esquerda; depois da última coluna, as saídas; depois de cada saída, a linha de baixo
export function avancarViva(t, st) {
  if (colunasViva(st)) {
    if (!st.cheia) return;
    st.cheia = false; st.casa = 0; st.chegou = null; st.ents = Array(t.n).fill(null);
    if (st.col > 0) { st.col--; return; }
    st.etapa = 'saida'; st.col = t.n;
    if (t.modo === 'escrever') { st.prontas = new Set(Array.from({ length: 2 ** t.n }, (_, r) => r)); return; }
    st.prontas = new Set(t.dadas || []);
  } else st.i++;
  st.nova = null; st.chegou = null; st.mostra = false;
  if (st.i < st.fila.length) { st.linha = st.fila[st.i]; st.ents = entsDe(st.linha, t.n); st.chegou = 'todas'; }
}
// ---- textos da montagem das colunas
const DONO = { Ana: 'da Ana', Bia: 'da Bia', Caio: 'do Caio' };
const nomeCol = (t, k) => DONO[t.rot[k]] || (t.rot[k].length > 2 ? `“${t.rot[k]}”` : t.rot[k]);
export function instrColuna(t, st) {
  const q = grupoDe(t, st.col), b = certaViva(t, st);
  if (st.erro) return st.casa === 0 ? 'Quase! Toda coluna começa com 0.' : q === 1 ? `Quase! Aqui troca a cada linha: depois do ${1 - b} vem o ${b}.` : st.casa % q ? `Quase! Nesta coluna, o ${b} aparece ${q} vezes seguidas.` : `Quase! O ${1 - b} já apareceu ${q} vezes. Agora vem o ${b}.`;
  if (t.modo === 'escrever') return t.instr;
  if (t.n === 1) return `Primeiro a coluna ${nomeCol(t, 0)}: ela começa com 0.`;
  return st.col === t.n - 1 ? `Comece pela direita: a coluna ${nomeCol(t, st.col)} troca a cada linha.` : `${st.col ? 'Agora' : 'Por último,'} a coluna ${nomeCol(t, st.col)}: troca a cada ${q} linhas.`;
}
// ---- 'contar': por que a tabela começa no 0 e por que cada coluna troca no seu ritmo
export const PASSOS_CONTAR = ['Toda contagem começa no 0: nenhuma lâmpada acesa.', 'No 1, acende a lâmpada que vale 1.', 'No 2, acende a lâmpada 2 e a lâmpada 1 apaga.', '2 + 1 = 3. Sem a lâmpada 4, o máximo é 3!',
  'Por isso a lâmpada 4 só acende agora, no 4.', '4 + 1 = 5. A lâmpada 4 continua acesa.', '4 + 2 = 6. Falta só a lâmpada 1 para o máximo.', '4 + 2 + 1 = 7: todas acesas. Este é o máximo!'];
export function tabelaContar(t, st) { // cada número contado vira uma linha; o contorno junta as casas iguais de cada coluna
  const linhas = Array.from({ length: 2 ** t.n }, (_, r) => `<div class="vl${r === st.linha ? ' agora' : ''}"><i>${r}</i>${entsDe(r, t.n).map((v, k) => {
    const q = grupoDe(t, k), tem = r <= st.linha; return `<span class="bmini ${tem ? `b${v}` : 'vaz'}${r === st.linha ? ' entra' : ''}">${tem ? v : ''}${r % q === 0 && r + q - 1 <= st.linha ? `<em class="vgrupo" style="--q:${q}"></em>` : ''}</span>`; }).join('')}</div>`);
  return `<div class="vtab"><div class="vl vcab"><i></i>${t.rot.map(x => `<span>${x}</span>`).join('')}</div>${linhas.join('')}</div>`;
}
// qual entrada mexer agora: o caminho mais curto até o alvo
export function dicaViva(t, st) {
  const chega = t.modo === 'descobrir' ? r => !st.prontas.has(r) : r => t.alvo(entsDe(r, t.n), t.f(entsDe(r, t.n)));
  const ini = linhaDe(st.ents), fila = [[ini, null]], vistos = new Set([ini]);
  while (fila.length) {
    const [r, k0] = fila.shift();
    if (k0 !== null && chega(r)) return k0;
    for (let k = 0; k < t.n; k++) { const v = r ^ (1 << (t.n - 1 - k)); if (!vistos.has(v)) { vistos.add(v); fila.push([v, k0 === null ? k : k0]); } }
  }
  return null;
}

// ---------- desenhos ----------
const tx = (x, y, t, tam, cor = COR.texto, anc = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anc}" style="font:900 ${tam}px var(--ui);fill:${cor}">${t}</text>`;
const chip = (x, y, v, tam = 44, nova = false) => `<g transform="translate(${x},${y})"><g${nova ? ' class="vchega"' : ''}><rect x="${-tam / 2}" y="${-tam / 2}" width="${tam}" height="${tam}" rx="${tam / 4}" fill="${v === null ? '#fff' : v ? COR.um : COR.zero}" ${v === null ? 'stroke="#148a32" stroke-width="3" stroke-dasharray="6 5"' : ''}/>${tx(0, tam * 0.2, v === null ? '?' : v, tam * 0.58, v === null ? '#148a32' : '#fff')}</g></g>`;

const GENTE = [
  { nome: 'Ana', pele: '#f6c9a0', cabelo: '#6b3a1e', camisa: '#e2467f', calca: '#3b4a78', tipo: 'longo' },
  { nome: 'Bia', pele: '#a9714b', cabelo: '#2a1a14', camisa: '#1fa463', calca: '#5a4a8a', tipo: 'coque' },
  { nome: 'Caio', pele: '#eebd93', cabelo: '#d08a2e', camisa: '#0097a7', calca: '#3f4c5a', tipo: 'curto' },
];
// pessoa de pé, com os pés em (0,0). voto: 1 levanta a plaquinha, 0 deixa embaixo, null sem plaquinha
// mexe: a plaquinha entra em cena agora
function pessoa(p, voto, { mexe = voto === 1 } = {}) {
  const cab = {
    longo: ['<path d="M-35,-166 q0,-38 35,-38 q35,0 35,38 v44 q-8,10 -16,2 h-38 q-8,8 -16,-2z" />', '<path d="M-31,-166 q2,-32 31,-32 q29,0 31,32 q-18,-2 -28,-16 q-10,14 -34,16z"/>'],
    coque: ['<circle cx="0" cy="-208" r="16"/><path d="M-34,-160 q-4,-44 34,-44 q38,0 34,44z"/>', '<path d="M-31,-166 q0,-32 31,-32 q31,0 31,32 q-31,-18 -62,0z"/>'],
    curto: ['<path d="M-33,-158 q-6,-46 33,-46 q39,0 33,46z"/>', '<path d="M-32,-164 q-2,-36 32,-37 q36,1 32,37 q-8,-14 -16,-18 q-20,8 -40,2 q-6,6 -8,16z"/>'],
  }[p.tipo];
  const braco = (d, extra = '') => `<path d="${d}" fill="none" stroke="${p.camisa}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>${extra}`;
  const plaquinha = (x, y, v) => `<g transform="translate(${x},${y})"><rect x="-4" y="0" width="8" height="42" rx="3" fill="#b98a5e"/><rect x="-43" y="-28" width="86" height="42" rx="10" fill="${v ? COR.um : COR.zero}" stroke="#fff" stroke-width="4"/>${tx(0, 1, v ? 'QUERO' : 'NÃO', v ? 20 : 22, '#fff')}</g>`;
  return `<ellipse cx="0" cy="2" rx="44" ry="8" fill="#000" opacity=".16"/><g fill="${p.cabelo}">${cab[0]}</g>
    <path d="M-15,-58 V-8 M15,-58 V-8" stroke="${p.calca}" stroke-width="22"/><path d="M-30,0 v-6 q2,-9 14,-9 h14 v15z M30,0 v-6 q-2,-9 -14,-9 h-14 v15z" fill="#fff" stroke="#9fb0c0" stroke-width="2"/>
    ${braco('M-26,-106 Q-42,-86 -36,-62', `<circle cx="-35" cy="-54" r="8.5" fill="${p.pele}"/>`)}
    <path d="M-32,-100 q0,-18 18,-18 h28 q18,0 18,18 l3,48 h-70z" fill="${p.camisa}"/><path d="M-11,-119 q11,14 22,0z" fill="${p.pele}"/><rect x="-9" y="-134" width="18" height="18" fill="${p.pele}"/>
    <circle cx="-31" cy="-160" r="7" fill="${p.pele}"/><circle cx="31" cy="-160" r="7" fill="${p.pele}"/><circle cx="0" cy="-160" r="31" fill="${p.pele}"/><g fill="${p.cabelo}">${cab[1]}</g>
    <g fill="#263445"><circle cx="-11" cy="-158" r="4"/><circle cx="11" cy="-158" r="4"/></g><circle cx="-19" cy="-148" r="5" fill="#e2467f" opacity=".25"/><circle cx="19" cy="-148" r="5" fill="#e2467f" opacity=".25"/>
    ${voto === 0 ? '<path d="M-7,-143 H7" stroke="#263445" stroke-width="3.5" stroke-linecap="round"/>' : '<path d="M-10,-147 Q0,-132 10,-147z" fill="#fff" stroke="#263445" stroke-width="3" stroke-linejoin="round"/>'}
    ${voto === 1 ? `<g class="${mexe ? 'vbraco' : ''}">${plaquinha(56, -180, 1)}${braco('M26,-106 Q56,-104 56,-134', `<circle cx="56" cy="-141" r="9" fill="${p.pele}"/>`)}</g>`
    : voto === 0 ? `<g class="${mexe ? 'vbaixa' : ''}">${braco('M26,-104 Q34,-70 52,-50')}${plaquinha(54, -78, 0)}<circle cx="54" cy="-46" r="9" fill="${p.pele}"/></g>`
    : braco('M26,-106 Q42,-86 36,-62', `<circle cx="35" cy="-54" r="8.5" fill="${p.pele}"/>`)}`;
}
const alvoToque = (x, y, w, h, op, k) => `${op.dica === k ? `<rect class="vdica" x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="#ffcc13" stroke-width="7" stroke-dasharray="14 8"/>` : ''}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`;
const clicavel = (op, k, nome, corpo) => `<g class="vent${op.clicavel ? ' clicavel' : ''}" data-i="${k}" ${op.clicavel ? `role="button" tabindex="0" aria-label="${nome}"` : ''}>${corpo}</g>`;

export function cenaCinema(ents, sai, op = {}) {
  const passo = op.passo || 190, X = k => 320 - 14 + (k - 1) * passo, on = sai === 1, placa = op.placa || ['HOJE NÃO', 'VÃO!'];
  const lampadas = Array.from({ length: 13 }, (_, i) => [118 + i * 33.7, 14]).concat(Array.from({ length: 13 }, (_, i) => [118 + i * 33.7, 82]));
  let c = `<rect x="-300" y="-60" width="1240" height="420" fill="#2a3566"/><rect x="-300" y="120" width="1240" height="180" fill="#3d4a86"/>
    ${[[-90, 40], [30, 24], [60, 90], [612, 34], [700, 80], [590, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff" opacity=".8"/>`).join('')}
    <rect x="-140" y="130" width="190" height="180" fill="#232c55"/><rect x="600" y="150" width="190" height="160" fill="#232c55"/>${[[-110, 160], [-60, 160], [0, 160], [-110, 210], [0, 210], [625, 180], [675, 180], [725, 230]].map(([x, y]) => `<rect x="${x}" y="${y}" width="26" height="30" rx="3" fill="#ffd98a" opacity=".75"/>`).join('')}
    <rect x="70" y="60" width="500" height="250" fill="#8e3148"/><rect x="70" y="60" width="500" height="50" fill="#6f2337"/>
    ${[[96, '#ffb020', '#e2467f'], [478, '#4cc3d9', '#8b4fd8']].map(([x, a, b]) => `<rect x="${x}" y="128" width="66" height="96" rx="4" fill="#fff"/><rect x="${x + 5}" y="133" width="56" height="86" fill="${a}"/><circle cx="${x + 33}" cy="168" r="17" fill="${b}"/><path d="M${x + 5},219 l22,-34 l14,18 l8,-10 l12,26z" fill="#263445" opacity=".7"/>`).join('')}
    <rect x="196" y="120" width="248" height="190" rx="6" fill="#4a1626"/>${[204, 326].map(x => `<rect x="${x}" y="128" width="110" height="182" rx="4" fill="${on ? '#ffe9a8' : '#7d93b5'}"/><path d="M${x + 14},300 L${x + 70},128 h22 L${x + 36},300z" fill="#fff" opacity=".25"/>`).join('')}
    <rect x="-300" y="306" width="1240" height="140" fill="#8a94a6"/><rect x="-300" y="306" width="1240" height="7" fill="#b9c1cf"/><path d="M204,313 L150,360 H490 L436,313z" fill="#c43b56"/>
    <rect x="100" y="4" width="440" height="88" rx="14" fill="#f2b632"/><rect x="128" y="24" width="384" height="48" rx="8" fill="${on ? '#fffbe8' : '#4a4152'}"/>
    <g class="${on ? 'vpisca' : ''}">${lampadas.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${on ? '#fffbe0' : '#a87a1c'}" ${on ? `style="animation-delay:${(i % 2) * -0.4}s"` : ''}/>`).join('')}</g>
    ${tx(320, 58, sai === null ? (op.pergunta || '?') : placa[sai], 30, on ? '#c2185b' : '#e9dff0')}`;
  ents.forEach((v, k) => {
    const p = GENTE[k];
    c += clicavel(op, k, `${p.nome}: ${v ? 'quer' : 'não quer'}`, `${alvoToque(X(k) - 62, 100, 168, 242, op, k)}<g transform="translate(${X(k)},334)">${pessoa(p, v, { mexe: op.chegou === undefined ? v === 1 : op.chegou === k || op.chegou === 'todas' })}</g>`);
  });
  if (op.falas) op.falas.forEach(([k, t, atraso]) => { const w = t.length * 11 + 30; c += `<g opacity="0"><set attributeName="opacity" to="1" begin="${atraso}s" fill="freeze"/><g transform="translate(${X(k)},106)"><rect x="${-w / 2}" y="-22" width="${w}" height="40" rx="16" fill="#fff" stroke="#c9d6e3" stroke-width="3"/><path d="M-8,16 l8,13 l8,-13z" fill="#fff"/>${tx(0, 5, t, 19)}</g></g>`; });
  return c;
}

export const ALARME = '#8b4fd8'; // a cor da entrada que vem primeiro: no painel, na coluna da tabela e na regra
export function cenaAlarme(ents, sai, op = {}) {
  const [a, b, d] = ents, toca = sai === 1;
  let c = `<rect width="640" height="340" fill="#1d2b4a"/>${[[40, 40], [130, 90], [250, 30], [500, 34], [610, 118], [90, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff" opacity=".8"/>`).join('')}<path d="M585,24 a24,24 0 1 0 18,37 a19,19 0 1 1 -18,-37z" fill="#f4f1c9"/>
    <rect y="306" width="640" height="34" fill="#3f7d4c"/><path d="M250,340 L268,306 H352 L390,340z" fill="#b9ad95"/>
    <rect x="190" y="130" width="400" height="180" fill="#f0dfc0"/><rect x="190" y="296" width="400" height="14" fill="#bfa67d"/><path d="M165,136 L390,52 L615,136z" fill="#a0523c"/><path d="M165,136 L390,52 L615,136" fill="none" stroke="#7a3a28" stroke-width="8" stroke-linejoin="round"/>`;
  // A: o alarme é uma peça só: a sirene em cima e a chave embaixo
  const s = `<g transform="translate(90,146) scale(1.3)">${toca ? [44, 60, 76].map((r, i) => `<circle class="vonda" style="animation-delay:${i * 0.2}s" cy="-14" r="${r}" fill="none" stroke="#ff5b5b" stroke-width="5"/>`).join('') : ''}<path d="M-26,4 v-18 a26,26 0 0 1 52,0 v18z" fill="${toca ? '#ff3b3b' : '#c8504b'}"/>${sai === null ? tx(0, -6, '?', 26, '#fff') : `<path d="M-9,4 v-14 a9,9 0 0 1 18,0 v14z" fill="${toca ? '#ffe08a' : '#9c3a37'}"/>`}<path d="M-18,-12 a19,19 0 0 1 9,-15" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/><rect x="-34" y="0" width="68" height="10" rx="5" fill="#4a5663"/></g>`;
  c += clicavel(op, 0, `Alarme ${a ? 'ligado' : 'desligado'}`, `${alvoToque(16, 92, 148, 238, op, 0)}<rect x="83" y="262" width="14" height="54" fill="#6f7b88"/>${s}<rect x="28" y="156" width="124" height="112" rx="16" fill="#e9eef4" stroke="${ALARME}" stroke-width="6"/>${tx(90, 183, 'ALARME', 20, ALARME)}<rect x="54" y="193" width="72" height="36" rx="18" fill="${a ? COR.um : '#aab6c3'}"/><circle cx="${a ? 108 : 72}" cy="211" r="14" fill="#fff"/>${tx(90, 254, a ? 'LIGADO' : 'DESLIGADO', 17, a ? '#b35c00' : '#52749b')}`);
  // B: porta
  c += clicavel(op, 1, `Porta ${b ? 'aberta' : 'fechada'}`, `${alvoToque(224, 168, 164, 146, op, 1)}<rect x="262" y="180" width="86" height="128" fill="#6e4a33"/>${b ? '<rect x="270" y="188" width="70" height="120" fill="#ffe08a"/><path d="M270,188 L228,200 V318 L270,308z" fill="#2f80ed" stroke="#1d5fc0" stroke-width="3"/><circle cx="236" cy="262" r="4" fill="#ffd34d"/>' : '<rect x="270" y="188" width="70" height="120" fill="#2f80ed"/><path d="M280,200 h50 v38 h-50z M280,250 h50 v44 h-50z" fill="none" stroke="#1d5fc0" stroke-width="4"/><circle cx="332" cy="246" r="5" fill="#ffd34d"/>'}`);
  // C: janela
  c += clicavel(op, 2, `Janela ${d ? 'aberta' : 'fechada'}`, `${alvoToque(400, 142, 180, 134, op, 2)}<rect x="440" y="180" width="106" height="84" fill="#6e4a33"/><rect x="447" y="187" width="92" height="70" fill="${d ? '#ffe08a' : '#9cc6ee'}"/>${d ? '<path d="M447,187 L410,176 V268 L447,257z M539,187 L576,176 V268 L539,257z" fill="#bfe0ff" stroke="#fff" stroke-width="5"/>' : '<path d="M493,187 V257 M447,222 H539" stroke="#fff" stroke-width="6"/><path d="M456,214 l20,-20 M502,214 l20,-20" stroke="#fff" stroke-width="4" opacity=".6"/>'}<rect x="432" y="264" width="122" height="9" rx="3" fill="#8a5a3c"/>`);
  return c;
}

const CENA = { wifi: cenaWifi, fio: cenaFio, festa: cenaFesta, chamada: cenaChamada, heroi: cenaHeroi, salvar: cenaSalvar, cinto: cenaCinto, cinema: cenaCinema, alarme: cenaAlarme, casa: cenaCasa, portao: cenaPortao, celular: cenaCelular, escada: cenaEscada, cantina: cenaCantina, cofre: cenaCofre, cofre4: cenaCofre4, placar: cenaPlacar, tv: cenaTv, elevador: cenaElevador, micro: cenaMicro, danca: cenaDanca, ritmo: cenaRitmo, onibus: cenaOnibus, foto: cenaFoto, gavetas: cenaGavetas, letreiro: cenaLetreiro, catraca: cenaCatraca, divisor: cenaDivisor, quarto: cenaQuarto, porta: cenaPorta, rua: cenaRua, senha: cenaSenha, caminho: cenaCaminho, guarda: cenaGuarda, cuidado: cenaCuidado, chip: cenaChip, memorias: cenaMemorias, controle: cenaControle, zap: cenaZap, gincana: cenaGincana, jornada: cenaJornada };
export const desenhaCena = (nome, ents, sai, op) => CENA[nome](ents, sai, op);
// só a cena, sem a faixa: acompanha circuitos, perguntas e montagens
export const soCena = (nome, ents, sai, op = {}) => `<svg viewBox="0 0 ${op.cel ? '420 556' : '640 340'}" class="mcenario" role="img" aria-label="cena"><defs><clipPath id="sclipe"><rect width="${op.cel ? 420 : 640}" height="${op.cel ? 556 : 340}" rx="24"/></clipPath></defs><g clip-path="url(#sclipe)">${CENA[nome](ents, sai, op)}</g></svg>`;
// ~N vira N com barra em cima (no SVG e no HTML)
export const barraSvg = s => String(s).replace(/~\(([^)]*)\)/g, '<tspan text-decoration="overline">$1</tspan>').replace(/~(\w)/g, '<tspan text-decoration="overline">$1</tspan>');
export const barraHtml = s => String(s).replace(/~\(([^)]*)\)/g, '<span class="nbar">$1</span>').replace(/~(\w)/g, '<span class="nbar">$1</span>');
// uma cena pode ter mais entradas do que a tela usa: t.mapa diz em qual entrada da cena cai cada entrada da tela
const naCena = (t, ents) => { if (!t.mapa) return ents; const c = [null, null, null]; t.mapa.forEach((i, k) => { c[i] = ents[k]; }); return c; };
// t.inicial: a primeira letra do nome fica grande e roxa, para o aluno ligar 'ligação' a L
const inicial = nome => `<tspan style="fill:#8b4fd8;font-size:25px">${nome[0].toUpperCase()}</tspan>${nome.slice(1)}`;
// faixa ENTRADA → REGRA → SAÍDA embaixo da cena: a cena vira 0 e 1
function faixa(t, ents, sai, chegou, selo) {
  const cx = (x, w, z, corpo) => `<rect x="${x}" y="352" width="${w}" height="104" rx="14" fill="${ZONA[z].fundo}" stroke="${ZONA[z].cor}" stroke-width="2.5" stroke-dasharray="7 5"/><rect x="${x + w / 2 - 44}" y="342" width="88" height="22" rx="11" fill="${ZONA[z].cor}"/>${tx(x + w / 2, 358, { entrada: 'ENTRADA', regra: 'REGRA', saida: 'SAÍDA' }[z], 14, '#fff')}${corpo}`;
  const seta = x => `<path d="M${x},404 h14" stroke="#52749b" stroke-width="5"/><path d="M${x + 22},404 l-11,-8 v16z" fill="#52749b"/>`;
  // o quadro mostra sempre a condição que faz a regra valer, igual em todas as linhas (pedido do Matheus): nada aqui depende das entradas da linha
  const frases = (linhas, y) => linhas.map((l, i) => tx(364, y + i * 21, l, Math.min(20, 216 / (Math.max(...linhas.map(x => x.length)) * 0.58)), '#5b2ea6')).join('');
  const desenho = t.precisa ? regraVotos(t) : DESENHO[t.cena] ? `<g transform="translate(364,433)">${DESENHO[t.cena](t)}</g>` : '', vale = t.modo === 'linha' && VALE[t.regra];
  const regra = t.simbolo ? tx(364, 385, t.regra, 20, '#5b2ea6') + desenho : t.regraTxt ? frases(t.regraTxt, 383) + desenho : tx(364, vale ? 391 : 410, barraSvg(t.regra), vale || t.regra.replace(/~/g, '').length > 13 ? 21 : 25, '#5b2ea6') + (vale ? frases(vale, 416) : '');
  return `<rect y="340" width="640" height="124" fill="#fff"/>` + cx(6, 216, 'entrada', ents.map((v, k) => { const x = 6 + 216 * (k + 0.5) / t.n; const d = t.destaque === k; return (d ? `<rect x="${x - 31}" y="367" width="62" height="82" rx="12" fill="#e6d8fa" stroke="${ALARME}" stroke-width="3"/>` : '') + chip(x, 394, v, 44, chegou === k || chegou === 'todas') + tx(x, 440, t.inicial ? inicial(t.rot[k]) : t.rot[k], Math.min(t.rot[k].length > 7 ? 14 : 17, (216 / t.n - (t.inicial ? 14 : 4)) / (t.rot[k].length * (t.inicial ? 0.68 : 0.6))), d ? ALARME : undefined); }).join('')) + seta(224)
    + (selo ? cx(250, 228, 'regra', '') : cx(250, 228, 'regra', regra)) + seta(481) + cx(507, 127, 'saida', chip(570, 394, sai, 44, chegou === t.n) + tx(570, 440, t.rot[t.n], 17))
    + (selo ? figurinha(364, 402, 238, 116, `<rect x="-44" y="-60" width="88" height="22" rx="11" fill="${ZONA.regra.cor}"/>${tx(0, -44, 'REGRA', 14, '#fff')}<g transform="translate(-364,-404)">${regra}</g>`, { selo, de: [-44, -210] }) : '');
}
// a regra do voto desenhada: tantas plaquinhas QUERO quantas a regra pede → o prêmio
// outras regras em figuras: cinto aberto → aviso; uma voz → alto-falante; alarme E (porta OU janela) → sirene
const SETINHA = x => `<path d="M${x},0 h9" stroke="#5b2ea6" stroke-width="4"/><path d="M${x + 17},0 l-9,-7 v14z" fill="#5b2ea6"/>`;
const mini = (x, v) => `<rect x="${x - 13}" y="-13" width="26" height="26" rx="7" fill="${v ? COR.um : COR.zero}"/>${tx(x, 6, v, 17, '#fff')}`;
const moeda = (x, v, r) => `<circle cx="${x}" r="${r}" fill="#ffcc13" stroke="#d97a00" stroke-width="3"/>${tx(x, 6, v, 18, '#7a4a00')}`;
const DESENHO = {
  // a frase em cima e os símbolos embaixo, juntos, enquanto a letra é novidade
  celular: t => (t.simbolo ? `<rect x="-62" y="-26" width="124" height="42" rx="12" fill="#fff" stroke="#8b4fd8" stroke-width="3"/>${tx(0, 7, barraSvg(t.simbolo), 32, '#5b2ea6')}` : ''),
  portao: t => DESENHO.celular(t),
  tv: () => `${mini(-94, 0)}${tx(-38, 5, 'videogame', 14)}${mini(24, 1)}${tx(66, 5, 'antena', 14)}`,
  // livre, o aluno ainda procura os bits: o desenho só entra na tabela
  elevador: t => { const k = [0, 1, 2, 3].find(r => t.f([r >> 1, r & 1])); return t.modo === 'mexer' ? '' : `${mini(-76, k >> 1)}${mini(-46, k & 1)}${SETINHA(-24)}<circle cx="16" r="12" fill="#ffd84d" stroke="#d97a00" stroke-width="3"/>${tx(60, 5, t.rot[t.n], 16)}`; },
  cofre: () => `${moeda(-70, 1, 14)}${tx(-44, 7, '+', 22, '#5b2ea6')}${moeda(-18, 1, 14)}${SETINHA(8)}${moeda(56, 2, 18)}`,
  cinto: () => `<path d="M-82,0 H-52" stroke="#52749b" stroke-width="8"/><rect x="-54" y="-8" width="14" height="16" rx="3" fill="#9fb0c2"/><rect x="-26" y="-13" width="26" height="26" rx="5" fill="#d8434f"/><path d="M0,0 h10" stroke="#52749b" stroke-width="8"/>${SETINHA(22)}<path d="M66,-18 L86,17 H46z" fill="#ffcc13" stroke="#d97a00" stroke-width="3" stroke-linejoin="round"/>${tx(66, 13, '!', 22, '#7a4a00')}`,
  chamada: () => `<path d="M-70,-17 h56 a8,8 0 0 1 8,8 v14 a8,8 0 0 1 -8,8 h-34 l-10,9 v-9 h-12 a8,8 0 0 1 -8,-8 v-14 a8,8 0 0 1 8,-8z" fill="#fff" stroke="#5b2ea6" stroke-width="2.5"/>${tx(-42, 4, 'Oi!', 17)}${SETINHA(8)}<path d="M36,-7 h9 l12,-10 v34 l-12,-10 h-9z" fill="#263445"/><path d="M63,-8 q7,8 0,16 M70,-14 q12,14 0,28" fill="none" stroke="#148a32" stroke-width="4" stroke-linecap="round"/>`,
  alarme: () => `<rect x="-107" y="-19" width="54" height="38" rx="10" fill="#e6d8fa" stroke="${ALARME}" stroke-width="3"/><rect x="-99" y="-10" width="38" height="20" rx="10" fill="${COR.um}"/><circle cx="-72" cy="0" r="7" fill="#fff"/>${tx(-42, 6, 'E', 17, '#5b2ea6')}<rect x="-31" y="-19" width="92" height="38" rx="10" fill="#fff" stroke="${ZONA.entrada.cor}" stroke-width="3"/><rect x="-18" y="-13" width="17" height="27" rx="2" fill="#ffe08a" stroke="#6e4a33" stroke-width="3"/><path d="M-18,-13 l-7,4 v25 l7,-2z" fill="#2f80ed"/>${tx(13, 5, 'OU', 13, '#5b2ea6')}<rect x="28" y="-11" width="25" height="22" rx="2" fill="#ffe08a" stroke="#6e4a33" stroke-width="3"/><path d="M40.5,-11 V11" stroke="#6e4a33" stroke-width="3"/><g transform="translate(66,0) scale(.72)">${SETINHA(0)}</g><g transform="translate(94,1) scale(.82)"><path d="M-14,12 v-12 a14,14 0 0 1 28,0 v12z" fill="#ff3b3b"/><rect x="-18" y="11" width="36" height="7" rx="3" fill="#4a5663"/></g>`,
};
// nas contas (C + B), a condição que vale vem escrita embaixo dos símbolos
const VALE = {
  'C + B': ['O portão abre com', 'o controle OU o botão'],
  'L · ~S': ['Vibra com ligação', 'E NÃO com som'],
  'L · S + A': ['Toca com ligação E som,', 'OU com o alarme'],
  '(C + B) · M': ['Com o motor ligado, basta', 'o controle OU o botão'],
  '~C + ~T': ['Falta algo sem o controle', 'OU sem a TV'],
  '~P · ~S': ['A Bia aceita a bandeja', 'sem pão E sem suco'],
  'P + P · S': ['O lanche sai com pão,', 'OU com pão E suco'],
};
function regraVotos(t) {
  const n = t.precisa, mais = t.ouMais ? 22 : 0, larg = n * 50 + mais + 26 + 40, x0 = 364 - larg / 2;
  const placa = x => `<g transform="translate(${x},432)"><rect x="-2.5" y="8" width="5" height="14" rx="2" fill="#b98a5e"/><rect x="-23" y="-14" width="46" height="25" rx="6" fill="${COR.um}" stroke="${COR.um}" stroke-width="2"/>${tx(0, 3, 'QUERO', 12, '#fff')}</g>`;
  return Array.from({ length: n }, (_, k) => placa(x0 + 25 + k * 50)).join('') + (mais ? tx(x0 + n * 50 + 10, 441, '+', 24, '#b35c00') : '')
    + `<path d="M${x0 + n * 50 + mais + 4},432 h9" stroke="#5b2ea6" stroke-width="4"/><path d="M${x0 + n * 50 + mais + 21},432 l-9,-7 v14z" fill="#5b2ea6"/><g transform="translate(${x0 + larg - 21},432)">${PREMIO[t.premio]}</g>`;
}
// onde a mão-guia aponta em cada cena (por cima de tudo); no cinema, no peito de cada amigo (pedido do Matheus)
const MAO = { escada: [[104, 186], [538, 52]], chamada: [[116, 246], [524, 246]], cinto: [[74, 236], [566, 236]], cinema: [[106, 238], [296, 238], [486, 238]], alarme: [[98, 214], [312, 270], [500, 238]], casa: [[300, 250], [84, 80], [430, 232]], portao: [[86, 200], [526, 188], [526, 132]], celular: [[104, 160], [538, 190]], cofre: [[74, 122], [190, 122], [590, 146]], tv: [[84, 80], [84, 200], [594, 204]], elevador: [[543, 88], [543, 230]] }
// na cantina as cestas mudam de lugar conforme a quantidade
const maoCantina = (n, k) => [164 - (n - 1) * (n > 2 ? 100 : 128) / 2 + k * (n > 2 ? 100 : 128), 214];
// no carro, com o cinto já fechado, a mão acompanha o cinto até perto do ombro
const maoNaCena = (t, st, k) => (t.cena === 'cantina' ? maoCantina(t.n + (t.cenaOp?.sempre ? 1 : 0), k) : t.cena === 'celular' && t.n === 3 && k ? [538, k === 1 ? 100 : 252] : t.cena === 'cinto' && st.ents[k] ? [[100, 181], [540, 181]][k] : MAO[t.cena][k]);
// onde fica cada entrada na cena: a letra aparece embaixo dela
const colunasConta = t => t.ponte.nomes.map((_, k) => MAO[t.cena][t.mapa ? t.mapa[k] : k][0]);
// a mesma figura parada, para os cartões de conceito
export const figConta = (t, ents) => desenharViva({ rot: [...t.ponte.nomes, ''], modo: 'mexer', ...t }, { ents });
export function desenharViva(t, st, op = {}) {
  // montando as colunas, só aparece a entrada da coluna da vez; no cinema os outros amigos ficam sem plaquinha
  const naTela = t.cena === 'cinema' ? st.ents : st.ents.map(v => v ?? 0), sai = colunasViva(st) || (!livreViva(t) && !st.mostra) ? null : t.f(st.ents), idx = op.dica === null || op.dica === undefined ? null : t.mapa ? t.mapa[op.dica] : op.dica;
  return `<svg viewBox="0 0 640 ${t.ponte ? ALTO_CONTA : 464}" class="mviva" role="group" aria-label="${t.rot.slice(0, t.n).map((r, k) => `${r}: ${st.ents[k] ?? '?'}`).join(', ')}"><defs><clipPath id="vclipe"><path d="M0,340 V24 a24,24 0 0 1 24,-24 H616 a24,24 0 0 1 24,24 V340z"/></clipPath></defs><g clip-path="url(#vclipe)">${CENA[t.cena](naCena(t, naTela), sai, { ...op, chegou: st.chegou, dica: idx, placa: t.placa, pergunta: t.pergunta, saida: t.saida, ...t.cenaOp })}</g>${op.mao && idx !== null ? op.mao(...maoNaCena(t, st, idx)) : ''}${t.ponte ? faixaConta(t.ponte, colunasConta(t), st.ents, sai) : faixa(t, st.ents, sai, st.chegou, regraDe(t) && seloViva(t, st))}</svg>`;
}
// o popup da regra usa a mesma cena, com as entradas de cada passo
export const cenaDaRegra = (t, ents, sai, chegou) => soCena(t.cena, naCena(t, ents), sai, { chegou, placa: t.placa, pergunta: t.pergunta, saida: t.saida, ...t.cenaOp });
export function tabelaViva(t, st) {
  const cols = colunasViva(st), fim = venceuViva(t, st), agora = cols ? st.col : t.n, total = 2 ** t.n;
  const cheia = (r, k) => !cols || k > st.col || (k === st.col && r < st.casa);
  // cada casa sabe o seu grupo: a primeira do grupo desenha o contorno das casas iguais (1, 2 ou 4)
  const casa = (r, v, k) => {
    const q = grupoDe(t, k), aqui = cols && k === st.col, vez = aqui && r === st.casa, novo = aqui && r === st.casa - 1, grupoVez = aqui && !st.cheia && Math.floor(r / q) === Math.floor(st.casa / q), pronto = cheia(r, k);
    const contorno = cols && r % q === 0 && (grupoVez || pronto) ? `<em class="vgrupo${grupoVez ? ' vez' : ''}" style="--q:${q}"></em>` : '';
    return `<span class="bmini${k === t.destaque ? ' dest' : ''} ${pronto ? `b${v}` : `vaz${vez ? ' vez' : ''}`}${novo ? ' entra' : ''}">${pronto ? v : ''}${contorno}${k === t.destaque && !r ? `<em class="vgrupo vcoluna" style="--q:${total}"></em>` : ''}</span>`;
  };
  // as setinhas marcam a coluna da vez (em cima) e, do lado, a linha da vez
  const alvo = cols ? (st.cheia ? -1 : st.casa) : st.linha;
  const linhas = Array.from({ length: total }, (_, r) => {
    const sabe = st.prontas.has(r), ents = entsDe(r, t.n), vez = !fim && r === alvo;
    return `<div class="vl${!cols && !fim && r === st.linha ? ' agora' : ''}${vez ? ' aponta' : ''}${r === st.nova ? ' nova' : ''}">${t.numeros ? `<i>${r}</i>` : ''}${ents.map((v, k) => casa(r, v, k)).join('')}<b class="vsai">${sabe ? `<span class="bmini b${t.f(ents)}">${t.f(ents)}</span>` : `<span class="bmini vaz${!cols && r === st.linha ? ' vez' : ''}">${cols ? '' : '?'}</span>`}</b></div>`;
  });
  const larga = t.rot.slice(0, t.n).some(x => x.length > 6) ? ' larga' : ''; // nome comprido ("embaixo", "controle") pede coluna mais larga, senão os títulos encostam
  // a legenda de cada coluna: de quantas em quantas linhas ela troca
  const pe = t.modo === 'escrever' || t.n < 2 ? '' : `<div class="vl vpe">${t.numeros ? '<i></i>' : ''}${t.rot.map((_, k) => `<span class="${k === t.n ? 'vsai' : ''}">${k < t.n && (!cols || k >= st.col) ? `${grupoDe(t, k)} em ${grupoDe(t, k)}` : ''}</span>`).join('')}</div>`;
  return `<div class="vtab rumo${larga}">${fim ? '' : `<i class="vrumo vbaixo"></i>${cols && t.n > 1 ? '<i class="vrumo vesq"></i>' : ''}`}<div class="vl vcab">${t.numeros ? '<i></i>' : ''}${t.rot.map((x, k) => `<span class="${k === t.n ? 'vsai' : ''}${k === t.destaque ? ' dest' : ''}${!fim && k === agora ? ' aponta' : ''}">${x}</span>`).join('')}</div>${linhas.join('')}${pe}</div>`;
}

// ---------- figuras paradas ----------
const VOTO = e => (e[0] + e[1] + e[2] >= 2 ? 1 : 0);
export function figViva(nome) {
  const v = /^votos-([01]{3})$/.exec(nome);
  if (v) return `<svg viewBox="0 0 560 270" class="vfig" role="img" aria-label="votos ${v[1]}"><rect width="560" height="270" rx="26" fill="#e8f1ff"/>${[...v[1]].map((x, k) => `<g transform="translate(${82 + k * 180},252)">${pessoa(GENTE[k], Number(x))}</g>`).join('')}</svg>`;
  if (nome === 'dobra') return `<svg viewBox="0 0 560 300" class="vfig" role="img" aria-label="1 entrada: 2 linhas. 2 entradas: 4. 3 entradas: 8. 4 entradas: ?"><rect width="560" height="300" rx="26" fill="#fff"/>${[1, 2, 3, 4].map((n, i) => { const y = 42 + i * 72; return tx(24, y + 8, `${n} entrada${n > 1 ? 's' : ''}`, 23, COR.texto, 'start') + `<path d="M170,${y} h26" stroke="#9fb6cc" stroke-width="5"/><path d="M206,${y} l-13,-8 v16z" fill="#9fb6cc"/>` + (n < 4 ? Array.from({ length: 2 ** n }, (_, k) => `<rect x="${218 + k * 24}" y="${y - 14}" width="18" height="28" rx="5" fill="#8b4fd8"/>`).join('') + tx(480, y + 8, `${2 ** n} linhas`, 23, '#5b2ea6') : tx(236, y + 12, '?', 36, '#148a32')) + (n < 4 ? `<path d="M522,${y + 18} q20,18 0,36" fill="none" stroke="#d97a00" stroke-width="4"/><text x="500" y="${y + 43}" text-anchor="middle" style="font:900 17px var(--ui);fill:#d97a00">× 2</text>` : ''); }).join('')}</svg>`;
  if (nome === 'peso-011') return `<svg viewBox="0 0 420 220" class="vfig" role="img" aria-label="linha 011: 2 mais 1 é 3"><rect width="420" height="220" rx="26" fill="#fff3c4" stroke="#ffcc13" stroke-width="4"/>${[0, 1, 1].map((b, k) => tx(90 + k * 120, 62, [4, 2, 1][k], 38, '#d97a00') + chip(90 + k * 120, 134, b, 88)).join('')}</svg>`;
  if (nome === 'regras4') return `<svg viewBox="0 0 560 300" class="vfig" role="img" aria-label="quatro regras">${[['P · 1', 'P'], ['P · 0', '0'], ['P + 0', 'P'], ['P + 1', '1']].map(([a, z], i) => `<g transform="translate(${10 + (i % 2) * 280},${10 + (i > 1) * 146})"><rect width="260" height="130" rx="22" fill="#f3ebff" stroke="#8b4fd8" stroke-width="4"/>${tx(85, 80, a, 42, '#5b2ea6')}${tx(168, 78, '=', 38, '#7b8a9a')}${tx(212, 80, z, 46, '#148a32')}</g>`).join('')}</svg>`;
  if (nome === 'ordem' || nome === 'ordemp') {
    const p = nome === 'ordemp', cx = p ? 350 : 185, fora = p ? tx(100, 112, 'S', 60) + tx(175, 112, '·', 60, '#148a32') : tx(370, 112, '+', 60, '#148a32') + tx(455, 112, 'A', 60), larg = p ? 270 : 230;
    return `<svg viewBox="0 0 560 230" class="vfig" role="img" aria-label="${p ? 'primeiro L mais M, depois S vezes' : 'primeiro L ponto S, depois mais A'}"><rect width="560" height="230" rx="26" fill="#f3ebff"/><rect x="${cx - larg / 2}" y="46" width="${larg}" height="92" rx="22" fill="#fff3c4" stroke="#ffcc13" stroke-width="5"/>${tx(cx, 112, p ? '(L + M)' : 'L · S', 60)}${fora}${tx(cx, 180, '1º', 32, '#d97a00')}${tx(p ? 135 : 410, 180, '2º', 32, '#148a32')}</svg>`;
  }
  const tb = /^tab(viva|conta|erro|quatro|zero)$/.exec(nome);
  if (!tb) return null;
  // 'quatro': contorno parado nos quatro 0 da coluna que vale 4; 'zero': a primeira linha está vazia
  const valores = ['conta', 'quatro'].includes(tb[1]), vazia = tb[1] === 'zero', x0 = valores || vazia ? 84 : 40;
  let c = `<rect width="400" height="${valores ? 412 : 372}" rx="22" fill="#fff" stroke="#d6e2ee" stroke-width="3"/>${['Ana', 'Bia', 'Caio', 'vão?'].map((r, k) => tx(x0 + 28 + k * 72 + (k === 3 ? 24 : 0), 34, r, 18, k === 3 ? '#148a32' : '#2f80ed')).join('')}`;
  if (tb[1] === 'viva') c += `<rect x="8" y="44" width="356" height="38" rx="10" fill="#fff3c4" stroke="#ffcc13" stroke-width="3"><animate attributeName="y" calcMode="discrete" dur="8s" repeatCount="indefinite" values="${Array.from({ length: 8 }, (_, r) => 44 + r * 40).join(';')}"/></rect>`;
  // 'conta': um contorno passa grupo por grupo, da coluna da direita para a da esquerda (1 em 1, 2 em 2, 4 em 4)
  const grupos = [2, 1, 0].flatMap(k => { const q = 4 >> k; return Array.from({ length: 8 / q }, (_, g) => [x0 + 8 + k * 72, 43 + g * q * 40, q * 40]); });
  const contorno = tb[1] === 'quatro' ? `<rect x="${x0 + 8}" y="43" width="40" height="160" rx="11" fill="none" stroke="#e2467f" stroke-width="5"/>` : tb[1] !== 'conta' ? '' : `<rect width="40" height="40" rx="11" fill="none" stroke="#e2467f" stroke-width="5">${['x', 'y', 'height'].map((a, j) => `<animate attributeName="${a}" calcMode="discrete" dur="11.2s" repeatCount="indefinite" values="${grupos.map(q => q[j]).join(';')}"/>`).join('')}</rect>`;
  for (let r = 0; r < 8; r++) { const e = entsDe(r, 3), y = 63 + r * 40, falta = vazia && r === 0; if (falta) c += `<rect x="28" y="43" width="352" height="40" rx="10" fill="#fff3c4" stroke="#ffcc13" stroke-width="3"/>`; if (x0 > 40) c += tx(52, y + 8, falta ? '?' : r, 24, falta ? '#148a32' : '#d97a00'); c += e.map((b, k) => chip(x0 + 28 + k * 72, y, falta ? null : b, 32)).join('') + chip(x0 + 28 + 240, y, falta ? null : tb[1] === 'erro' && r === 5 ? 0 : VOTO(e), 32); }
  if (valores) c += tx(38, 398, 'vale', 17, '#d97a00') + [4, 2, 1].map((v, k) => tx(x0 + 28 + k * 72, 400, v, 28, '#d97a00')).join('');
  return `<svg viewBox="0 0 400 ${valores ? 412 : 372}" class="vfig vfigtab" role="img" aria-label="tabela verdade da votação">${c}${contorno}</svg>`;
}
