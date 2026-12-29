// Cena "a luz de dentro do carro" (porta OR), vista de dentro do carro, no traço da cena do cinema: cores chapadas, formas limpas, poucos detalhes.
// O desenho sai de cenaCarro(); ligarCarro() dá vida: demonstra sozinha até o aluno tocar numa porta, depois é ele quem abre e fecha.
import { COR } from './arte.js';

// ---------- portas ----------
// A porta gira na borda da frente (hx) e a outra borda se afasta de quem olha, para a rua. As medidas são as do quadro do interior (ver QUADRO).
const ABERTA = 66 * Math.PI / 180, OLHO = 1000, HORIZONTE = 435;
const roda = (cx, cy, r) => Array.from({ length: 20 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 10), cy + r * Math.sin(i * Math.PI / 10)]);
const caixa = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const PORTAS = {
  tras: { hx: 920, chapa: [[546, 720], [546, 324], [920, 316], [920, 720]], vidro: [[578, 462], [586, 350], [894, 344], [890, 462]], forro: [[560, 720], [560, 484], [908, 484], [908, 720]], faixa: caixa(560, 510, 348, 60), puxador: caixa(770, 528, 72, 20), apoio: caixa(620, 586, 200, 16), som: roda(850, 646, 28) },
  frente: { hx: 1338, chapa: [[970, 720], [970, 316], [1230, 324], [1338, 470], [1338, 720]], vidro: [[1000, 462], [1000, 344], [1214, 350], [1300, 462]], forro: [[982, 720], [982, 484], [1326, 484], [1326, 720]], faixa: caixa(982, 510, 344, 60), puxador: caixa(1130, 528, 72, 20), apoio: caixa(1090, 586, 150, 16), som: roda(1262, 646, 28) },
};
function girar(hx, a) {
  const s = Math.sin(a), c = Math.cos(a);
  return ([x, y]) => { const u = hx - x, p = OLHO / (OLHO + u * s); return [hx - u * c * p, HORIZONTE + (y - HORIZONTE) * p]; };
}
const linha = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' L') + 'Z';
// caminhos da porta com abertura t (0 = fechada, 1 = aberta)
export function caminhosPorta(nome, t) {
  const p = PORTAS[nome], g = girar(p.hx, ABERTA * t), v = p.vidro, e = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], c = {};
  ['vidro', 'forro', 'faixa', 'puxador', 'apoio', 'som'].forEach(k => { c[k] = linha(p[k].map(g)); });
  c.chapa = linha(p.chapa.map(g)) + c.vidro; // com o buraco da janela
  c.reflexo = linha([e(v[0], v[3], 0.2), e(v[1], v[2], 0.5), e(v[1], v[2], 0.68), e(v[0], v[3], 0.38)].map(g));
  return c;
}
const COURO = '#b8622f', COURO2 = '#8f4722', COURO3 = '#cf7c42', FORRO = '#efe0c2', FORRO2 = '#d6c39c', ESCURO = '#3a3145', PAINEL = '#4a4152', CINZA = '#75698a';
const desenhoPorta = (nome, t, rotulo) => {
  const c = caminhosPorta(nome, t), parte = (k, extra) => `<path data-c="${k}" d="${c[k]}" ${extra}/>`, liso = cor => `fill="${cor}" stroke="${cor}" stroke-width="6" stroke-linejoin="round"`;
  return `<g class="cporta" data-porta="${nome}" role="button" tabindex="0" aria-label="${rotulo}" aria-pressed="${t > 0}">
${parte('chapa', 'fill="#2f80ed" fill-rule="evenodd" stroke="#1d5fc0" stroke-width="5" stroke-linejoin="round"')}${parte('vidro', 'fill="#7d93b5" fill-opacity=".3"')}${parte('reflexo', 'fill="#fff" opacity=".2"')}
${parte('forro', `fill="${CINZA}"`)}${parte('faixa', `fill="${COURO}"`)}${parte('apoio', liso(PAINEL))}${parte('som', `fill="${ESCURO}"`)}${parte('puxador', liso('#fff'))}</g>`;
};

// ---------- placar ----------
const bit = (x, y, alvo, rotulo = '') => `<g transform="translate(${x},${y})">${[0, 1].map(v => `<g class="cse-${alvo}${v}"><rect x="-20" y="-20" width="40" height="40" rx="11" fill="${v ? COR.um : COR.zero}" stroke="#fff" stroke-width="3"/><text y="9.500" text-anchor="middle" style="font:900 27px var(--ui);fill:#fff">${v}</text></g>`).join('')}${rotulo}</g>`;
const rotulo = (nome, alvo, est, x, y, anc) => `<text x="${x}" y="${y}" text-anchor="${anc}" class="crot">${nome}</text>${est.map((s, v) => `<text x="${x}" y="${y + 20}" text-anchor="${anc}" class="crot2 cse-${alvo}${v}">${s}</text>`).join('')}`;
// fio da porta até a luz: 0 é azul parado; 1 é laranja, com as bolinhas de energia correndo
const fio = (d, alvo, l = 7) => `<path d="${d}" stroke="${COR.zero}" stroke-width="${l}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g class="cse-${alvo}1"><path d="${d}" stroke="${COR.um}" stroke-width="${l}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" class="cenergia" stroke="#fff3b0" stroke-width="${l}" fill="none" stroke-linecap="round"/></g>`;
const placar = (caixaPlacar, x, y, cel) => {
  const um = (i, nome, alvo, est) => bit(x[i], y, alvo, cel ? rotulo(nome, alvo, est, 0, 40, 'middle') : rotulo(nome, alvo, est, 30, -3, 'start'));
  return `<g style="pointer-events:none"><rect ${caixaPlacar} rx="18" fill="#17204a" opacity=".92"/>${fio(cel ? `M${x[0] + 32},${y} H${x[1] - 30}` : `M${x[1] - 66},${y} H${x[1] - 32}`, 'tras')}${fio(cel ? `M${x[2] - 32},${y} H${x[1] + 30}` : `M${x[2] - 32},${y} H${x[2] - 66}`, 'frente')}
${um(0, 'porta de trás', 'tras', ['fechada', 'aberta'])}${um(1, 'luz', 'luz', ['apagada', 'acesa'])}${um(2, 'porta da frente', 'frente', ['fechada', 'aberta'])}</g>`;
};

// ---------- cenário ----------
const QUADRO = 'translate(-211.5,-150) scale(.689)'; // o interior é desenhado num quadro maior e encolhe para a cena de 900 x 380
const janelas = pts => pts.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ffd98a"/>`).join('');
// rua: as mesmas cores da rua do cinema
const rua = `<rect x="200" y="150" width="1500" height="800" fill="#2a3566"/><rect x="200" y="412" width="1500" height="100" fill="#3d4a86"/>
<rect x="640" y="250" width="440" height="260" fill="#232c55"/><rect x="1216" y="300" width="70" height="210" fill="#232c55"/><rect x="1366" y="200" width="300" height="400" fill="#7a4458"/>${janelas([[710, 330, 90, 68], [1006, 336, 40, 62], [1470, 318, 60, 80]])}
<rect x="200" y="500" width="1500" height="500" fill="#8a94a6"/><rect x="200" y="500" width="1500" height="12" fill="#b9c1cf"/><rect x="200" y="582" width="1500" height="400" fill="#5d6780"/>
<rect x="1348" y="380" width="22" height="130" fill="#5a3a2c"/><path d="M1262,350 q-6,-56 52,-66 q36,-52 92,-22 q62,-6 72,52 q18,54 -38,74 q-40,34 -86,12 q-74,16 -92,-50z" fill="#2c7a5b"/>
${[[330, 326], [600, 352], [1110, 372], [1180, 356]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500" fill="#fff" opacity=".8"/>`).join('')}`;
// o chão da rua iluminado pela porta aberta
const claro = `<path class="cse-tras1" d="M546,760 L660,586 H920 V760Z" fill="#ffe9a8" opacity=".55"/><path class="cse-frente1" d="M970,760 L1050,586 H1338 V760Z" fill="#ffe9a8" opacity=".55"/>`;
const teto = `<path d="M200,40 H1720 V214 L1268,322 Q1170,302 1000,302 H800 Q640,306 500,332 L200,268Z"`;
const lataria = `<path d="M200,268 L432,316 L310,420 L200,400Z" fill="#2a3566"/><path d="M432,310 L550,318 V960 H200 V424 L312,420Z" fill="${FORRO2}"/><path d="M200,424 L312,420 L470,418 V960 H200Z" fill="${CINZA}"/>
<path d="M200,706 H1720 V960 H200Z" fill="${PAINEL}"/><path d="M920,296 H972 V712 H920Z" fill="${FORRO}"/><path d="M546,706 H1340 v12 H546Z" fill="#c9c1d4"/>
<path d="M1250,316 Q1360,372 1460,470" fill="none" stroke="${FORRO}" stroke-width="32"/>${teto} fill="${FORRO}"/><path d="M200,268 L500,332 Q640,306 800,302 H1000 Q1170,302 1268,322 L1720,214" fill="none" stroke="${FORRO2}" stroke-width="12"/>`;
const bancoTras = `<rect x="402" y="402" width="98" height="60" rx="26" fill="${COURO2}"/><path d="M392,520 q-6,-54 60,-57 q66,-6 80,34 q22,66 24,170 L470,712Z" fill="${COURO2}"/>
<path d="M200,486 H360 q42,0 54,40 l46,140 q14,56 -30,80 L200,900Z" fill="${COURO}"/><path d="M200,960 L440,706 Q560,628 720,624 q48,2 38,46 q-8,34 -40,62 L560,960Z" fill="${COURO3}"/><path d="M756,676 q-8,32 -38,56 L560,960 H490 L690,712 q24,-26 66,-36z" fill="${COURO}"/>`;
const cachorro = `<g><path class="crabo" d="M664,650 q34,-14 32,-52" fill="none" stroke="#c98a48" stroke-width="16" stroke-linecap="round"/><ellipse cx="614" cy="622" rx="57" ry="64" fill="#d99a52"/><ellipse cx="608" cy="606" rx="33" ry="42" fill="#fbeedb"/>
<path d="M584,630 V672 M636,630 V666" stroke="#d99a52" stroke-width="30" stroke-linecap="round"/><ellipse cx="582" cy="682" rx="21" ry="12" fill="#fbeedb"/><ellipse cx="640" cy="676" rx="21" ry="12" fill="#fbeedb"/>
<circle cx="606" cy="536" r="49" fill="#d99a52"/><path d="M566,502 q-26,8 -21,52 q8,22 22,4 q10,-20 7,-50z M646,502 q26,8 21,52 q-8,22 -22,4 q-10,-20 -7,-50z" fill="#8f5629"/>
<path d="M600,566 h16 v12 q-8,12 -16,0z" fill="#ef6f7c"/><ellipse cx="608" cy="554" rx="25" ry="18" fill="#fbeedb"/><ellipse cx="608" cy="545" rx="11" ry="8" fill="#2b2333"/><circle cx="588" cy="524" r="6.500" fill="#2b2333"/><circle cx="628" cy="524" r="6.500" fill="#2b2333"/></g>`;
const bancoFrente = `<path d="M988,470 l8,34" stroke="#c9c1d4" stroke-width="9"/><rect x="958" y="412" width="46" height="70" rx="20" fill="${COURO2}" transform="rotate(-9 981 447)"/>
<path d="M1050,960 L1030,690 Q1034,636 1072,634 H1186 Q1240,652 1250,700 V960Z" fill="${COURO3}"/><path d="M968,520 q0,-28 26,-28 q26,0 34,28 l24,64 q14,60 18,140 V960 H1004 L984,640Z" fill="${COURO}"/>`;
const painel = `<path d="M1338,500 L1450,560 V740 H1338Z" fill="${ESCURO}"/><path d="M1720,430 L1462,452 L1344,440 q-14,0 -16,18 l-6,46 L1352,590 L1430,662 L1720,850Z" fill="${PAINEL}"/><path d="M1376,520 L1720,672 v26 L1384,546Z" fill="${COURO}"/>
<path d="M1348,446 L1442,460 L1436,518 L1336,502Z" fill="${ESCURO}"/><path d="M1476,436 L1720,452 V584 L1466,522 q-12,-4 -10,-16 l8,-58 q2,-12 12,-12z" fill="${ESCURO}"/>
${[[1512, 658], [1544, 673], [1577, 688]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#c9c1d4"/>`).join('')}
<path d="M1060,960 V742 q0,-26 28,-26 H1530 q30,0 40,30 V960Z" fill="${ESCURO}"/><path d="M1316,742 l12,-40 h18 l12,40z" fill="${COURO2}"/><path d="M1337,704 V660" stroke="#c9c1d4" stroke-width="9"/><circle cx="1337" cy="650" r="18" fill="${ESCURO}"/>
<g fill="none" stroke="${ESCURO}" stroke-linecap="round"><path d="M1310,520 L1384,556" stroke-width="24"/><ellipse cx="1312" cy="520" rx="50" ry="74" stroke-width="16" transform="rotate(16 1312 520)"/></g><path d="M1270,526 L1354,512 M1304,522 L1292,586" stroke="#c9c1d4" stroke-width="11"/><circle cx="1304" cy="520" r="18" fill="${PAINEL}"/>`;
const espelho = `<path d="M1482,316 V262" stroke="${ESCURO}" stroke-width="11"/><rect x="1412" y="302" width="120" height="42" rx="15" fill="${ESCURO}" transform="rotate(-8 1472 323)"/><rect x="1421" y="310" width="102" height="26" rx="9" fill="#8fa4c6" transform="rotate(-8 1472 323)"/>`;
// o que brilha sozinho no painel, mesmo com a luz do teto apagada
const brilhos = `${[1366, 1406].map((x, i) => `<path d="M${x - 14},${492 + i * 5} a17,18 0 1 1 26,2" fill="none" stroke="#6db3ff" stroke-width="4.500" stroke-linecap="round"/><path d="M${x},${486 + i * 5} l-8,5" stroke="#ff8a00" stroke-width="4" stroke-linecap="round"/>`).join('')}
<path d="M1482,448 L1606,456 L1590,540 L1470,512Z" fill="#1f5fae"/><text transform="translate(1534,505) rotate(8)" text-anchor="middle" style="font:900 34px var(--ui);fill:#fff">21:30</text>`;
const lampada = cor => `<path d="M910,266 H966 L962,284 q-24,14 -48,0z" fill="${cor}"`;
const interior = (f, t) => `<g transform="${QUADRO}">${rua}${claro}${desenhoPorta('tras', t, 'porta de trás')}${desenhoPorta('frente', f, 'porta da frente')}
<g class="cmoldura">${lataria}<clipPath id="ctetoc">${teto}/></clipPath><g clip-path="url(#ctetoc)"><ellipse cx="938" cy="280" rx="330" ry="92" fill="#fff0b8" class="cluz" style="--o:.6"/><ellipse cx="938" cy="280" rx="170" ry="56" fill="#fff8d6" class="cluz" style="--o:1"/></g>
${espelho}${bancoTras}${cachorro}${painel}${bancoFrente}<rect x="200" y="40" width="1520" height="920" fill="#141c4a" class="cescuro"/>${brilhos}
${fio('M918,622 V306 L926,288', 'tras', 8)}${fio('M974,622 V306 L952,288', 'frente', 8)}${[['tras', 918], ['frente', 974]].map(([n, x]) => [0, 1].map(v => `<circle cx="${x}" cy="622" r="9" fill="${v ? COR.um : COR.zero}" class="cse-${n}${v}"/>`).join('')).join('')}
<path d="M898,248 H978 L970,268 H906Z" fill="${ESCURO}"/>${lampada('#c9c1d4')}/>${lampada('#fff0a0')} class="cluz" style="--o:1"/></g>${mao}</g>`;
const mao = `<g class="cmao" style="opacity:0"><g transform="scale(1.4)"><circle r="24" class="cmao-anel"/><path class="cmao-pele" d="M-9,2 q0,-10 9,-10 q9,0 9,10 V34 q3,-6 11,-5 q8,1 8,9 q3,-4 10,-3 q7,2 7,9 q4,-3 9,0 q6,3 5,11 V70 q0,24 -24,28 H12 q-14,0 -22,-13 L-28,58 q-5,-9 2,-13 q7,-4 13,3 L-9,53Z"/></g></g>`;
const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// cena larga (PC): 900 x 380
export function cenaCarro() {
  const f = parado() ? 1 : 0;
  return `<g class="ccarro corviva${f ? ' ab-frente ab-luz' : ''}">${interior(f, 0)}${placar('x="146" y="316" width="620" height="56"', [178, 406, 586], 344, false)}</g>`;
}
// cena em pé (celular): 460 x 450, o mesmo desenho mais de perto
export function cenaCarroCel() {
  const f = parado() ? 1 : 0;
  return `<clipPath id="carCel"><rect x="3" y="3" width="454" height="448" rx="21"/></clipPath><g clip-path="url(#carCel)"><g class="ccarro corviva${f ? ' ab-frente ab-luz' : ''}"><g transform="translate(-143,40) scale(.842)">${interior(f, 0)}</g>${placar('x="10" y="346" width="440" height="98"', [80, 230, 380], 372, true)}</g></g>`;
}
cenaCarro.seloEmCima = true;

// ---------- vida ----------
const ALVO_MAO = { tras: [806, 540], frente: [1166, 540] };
export function ligarCarro(raiz, tocar) {
  const cena = raiz.querySelector('.ccarro'); if (!cena) return;
  const portas = {}, dedo = cena.querySelector('.cmao'), quieto = parado();
  cena.querySelectorAll('.cporta').forEach(g => { const n = g.dataset.porta, t = cena.classList.contains('ab-' + n) ? 1 : 0; portas[n] = { g, t, alvo: t, v: 0, partes: [...g.querySelectorAll('[data-c]')] }; });
  let rodando = false, antes = 0, demo = !quieto, luz = cena.classList.contains('ab-luz');
  const pintar = p => { const c = caminhosPorta(p.g.dataset.porta, p.t); p.partes.forEach(e => e.setAttribute('d', c[e.dataset.c])); };
  function sinais(som) {
    // como no carro de verdade: a luz acende assim que a porta desencosta
    Object.entries(portas).forEach(([n, p]) => cena.classList.toggle('ab-' + n, p.t > 0.12));
    const acesa = Object.values(portas).some(p => p.t > 0.12);
    if (acesa !== luz) { luz = acesa; cena.classList.toggle('ab-luz', luz); if (som) tocar(luz ? 'liga' : 'desliga'); }
  }
  function quadro(agora) {
    if (!cena.isConnected) return;
    const dt = Math.min((agora - antes) / 1000, 0.032); antes = agora;
    let mexe = false;
    Object.values(portas).forEach(p => {
      if (p.t === p.alvo && !p.v) return;
      p.v += ((p.alvo - p.t) * 70 - p.v * 12) * dt; p.t += p.v * dt;
      if (p.t < 0) { p.t = 0; p.v = 0; } // bateu no batente
      if (Math.abs(p.alvo - p.t) < 0.002 && Math.abs(p.v) < 0.02) { p.t = p.alvo; p.v = 0; } else mexe = true;
      pintar(p);
    });
    sinais(!demo);
    if (mexe) requestAnimationFrame(quadro); else rodando = false;
  }
  function mover(nome, abre) {
    const p = portas[nome]; p.alvo = abre ? 1 : 0; p.g.setAttribute('aria-pressed', String(abre));
    if (quieto) { p.t = p.alvo; pintar(p); sinais(true); return; }
    if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); }
  }
  const pegar = nome => { demo = false; dedo.style.opacity = 0; tocar('tecla'); mover(nome, !portas[nome].alvo); };
  Object.entries(portas).forEach(([n, p]) => {
    p.g.addEventListener('click', () => pegar(n));
    p.g.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pegar(n); } });
  });
  if (!demo) return;
  // demonstração: a mão abre uma porta de cada vez, até o aluno assumir
  const ir = n => { const [x, y] = ALVO_MAO[n]; dedo.style.transform = `translate(${x}px,${y}px)`; dedo.style.opacity = 1; };
  const aperta = () => { dedo.classList.remove('aperta'); void dedo.getBoundingClientRect(); dedo.classList.add('aperta'); };
  const passos = [[900, () => ir('frente')], [800, () => { aperta(); mover('frente', true); }], [500, () => { dedo.style.opacity = 0; }], [2100, () => mover('frente', false)], [1100, () => ir('tras')], [800, () => { aperta(); mover('tras', true); }], [500, () => { dedo.style.opacity = 0; }], [2100, () => mover('tras', false)]];
  let k = 0;
  const seguir = () => setTimeout(() => { if (!demo || !cena.isConnected) return; passos[k][1](); k = (k + 1) % passos.length; seguir(); }, passos[k][0]);
  seguir();
}

// ícones do passo do zoom: a mesma porta e a mesma luz, agora como entrada e saída da regra
export const iconePorta = v => `<g transform="scale(.8)">${v ? '<path d="M-6,-40 H34 V40 H-6Z" fill="#ffe9a8" stroke="#1a4fa3" stroke-width="3"/><path d="M34,-40 V40 L4,52 V-34Z" fill="#2f80ed" stroke="#1a4fa3" stroke-width="3" stroke-linejoin="round"/><path d="M29,-32 V-4 L9,0 V-26Z" fill="#cfe6ff"/><rect x="9" y="8" width="9" height="5" rx="2" fill="#fff"/>' : '<path d="M-34,40 V-6 L-10,-40 H34 V40Z" fill="#2f80ed" stroke="#1a4fa3" stroke-width="3" stroke-linejoin="round"/><path d="M-24,-6 L-5,-32 H26 V-6Z" fill="#6f93c4"/><rect x="-26" y="6" width="17" height="6" rx="3" fill="#fff"/>'}</g>`;
export const iconeLuz = v => `${v ? '<circle r="62" fill="#ffd83d" opacity=".3"/><path d="M0,0 L-58,72 H58Z" fill="#ffe680" opacity=".6"/>' : ''}<rect x="-42" y="-20" width="84" height="18" rx="9" fill="#eef3f8" stroke="#8a96a3" stroke-width="3"/><path d="M-31,-2 h62 q-4,26 -31,26 q-27,0 -31,-26z" fill="${v ? '#ffd83d' : '#c9d3de'}" stroke="${v ? '#d9a400' : '#8a96a3'}" stroke-width="3"/>`;
