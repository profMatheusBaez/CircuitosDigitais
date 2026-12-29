// Cena "a luz de dentro do carro" (porta OR), vista de dentro do carro, no traço da cena do cinema: cores chapadas, formas limpas, poucos detalhes.
// O desenho sai de cenaCarro(); ligarCarro() dá vida: demonstra sozinha até o aluno tocar numa porta, depois é ele quem abre e fecha.
import { COR } from './arte.js';
import { GENTE, pessoa } from './viva.js';

// ---------- portas ----------
// A porta gira na borda da frente (hx) e a outra borda se afasta de quem olha, para a rua.
const ABERTA = 66 * Math.PI / 180, OLHO = 620, HORIZONTE = 215;
const PORTAS = {
  tras: { hx: 440, chapa: [[250, 326], [250, 108], [440, 108], [440, 326]], vidro: [[268, 196], [268, 126], [422, 126], [422, 196]], puxador: [[280, 222], [320, 222], [320, 234], [280, 234]], bolso: [[280, 268], [410, 268], [410, 300], [280, 300]] },
  frente: { hx: 696, chapa: [[470, 326], [470, 108], [616, 108], [696, 196], [696, 326]], vidro: [[488, 196], [488, 126], [608, 126], [671, 196]], puxador: [[528, 222], [568, 222], [568, 234], [528, 234]], bolso: [[528, 268], [664, 268], [664, 300], [528, 300]] },
};
function girar(hx, a) {
  const s = Math.sin(a), c = Math.cos(a);
  return ([x, y]) => { const u = hx - x, p = OLHO / (OLHO + u * s); return [hx - u * c * p, HORIZONTE + (y - HORIZONTE) * p]; };
}
const linha = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' L') + 'Z';
// caminhos da porta com abertura t (0 = fechada, 1 = aberta)
export function caminhosPorta(nome, t) {
  const p = PORTAS[nome], g = girar(p.hx, ABERTA * t), v = p.vidro, e = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  return {
    chapa: linha(p.chapa.map(g)) + linha(v.map(g)), // com o buraco da janela
    vidro: linha(v.map(g)), reflexo: linha([e(v[0], v[3], 0.2), e(v[1], v[2], 0.5), e(v[1], v[2], 0.68), e(v[0], v[3], 0.38)].map(g)),
    puxador: linha(p.puxador.map(g)), bolso: linha(p.bolso.map(g)),
  };
}
const desenhoPorta = (nome, t, rotulo) => {
  const c = caminhosPorta(nome, t), parte = (k, extra) => `<path data-c="${k}" d="${c[k]}" ${extra}/>`;
  return `<g class="cporta" data-porta="${nome}" role="button" tabindex="0" aria-label="${rotulo}" aria-pressed="${t > 0}">
${parte('chapa', 'fill="#2f80ed" fill-rule="evenodd" stroke="#1d5fc0" stroke-width="4" stroke-linejoin="round"')}${parte('vidro', 'fill="#7d93b5" fill-opacity=".35"')}${parte('reflexo', 'fill="#fff" opacity=".22"')}
${parte('bolso', 'fill="#1d5fc0" stroke="#1d5fc0" stroke-width="8" stroke-linejoin="round"')}${parte('puxador', 'fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"')}</g>`;
};

// ---------- placar ----------
const bit = (x, y, alvo, rotulo = '') => `<g transform="translate(${x},${y})">${[0, 1].map(v => `<g class="cse-${alvo}${v}"><rect x="-24" y="-24" width="48" height="48" rx="13" fill="${v ? COR.um : COR.zero}" stroke="#fff" stroke-width="3"/><text y="11" text-anchor="middle" style="font:900 31px var(--ui);fill:#fff">${v}</text></g>`).join('')}
${rotulo}</g>`;
const rotuloLado = (lado, nome, alvo, est) => { const x = lado === 'e' ? -38 : 38, anc = lado === 'e' ? 'end' : 'start'; return `<text x="${x}" y="-3" text-anchor="${anc}" class="crot">${nome}</text>${est.map((s, v) => `<text x="${x}" y="19" text-anchor="${anc}" class="crot2 cse-${alvo}${v}">${s}</text>`).join('')}`; };
const rotuloBaixo = (nome, alvo, est) => `<text y="48" text-anchor="middle" class="crot">${nome}</text>${est.map((s, v) => `<text y="69" text-anchor="middle" class="crot2 cse-${alvo}${v}">${s}</text>`).join('')}`;
// fio da porta até a luz: apagado é azul; ligado, as bolinhas de energia correm por ele
const fio = (d, alvo) => `<path d="${d}" stroke="${COR.zero}" stroke-width="7" fill="none" stroke-linecap="round"/><g class="cse-${alvo}1"><path d="${d}" stroke="${COR.um}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" class="cenergia" stroke="#fff3b0" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;

// ---------- cenário ----------
const TETO = '#4a4152', FORRO = '#efe0c2', BANCO = '#8e3148', BANCO2 = '#6f2337';
// rua: as mesmas cores da rua do cinema
const rua = `<rect x="-200" y="60" width="1300" height="300" fill="#2a3566"/><rect x="-200" y="170" width="1300" height="130" fill="#3d4a86"/>
<rect x="286" y="130" width="112" height="160" fill="#232c55"/><rect x="560" y="146" width="104" height="150" fill="#232c55"/><rect x="800" y="120" width="180" height="170" fill="#232c55"/>${[[304, 148], [352, 148], [578, 164], [622, 164], [824, 140], [868, 140]].map(([x, y]) => `<rect x="${x}" y="${y}" width="24" height="28" rx="3" fill="#ffd98a" opacity=".75"/>`).join('')}
${[[262, 122], [420, 140], [486, 130], [534, 118], [712, 124], [770, 146]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff" opacity=".8"/>`).join('')}
<rect x="-200" y="278" width="1300" height="90" fill="#8a94a6"/><rect x="-200" y="278" width="1300" height="7" fill="#b9c1cf"/>`;
// o que é do carro e escurece quando a luz apaga
const fundoCarro = `<path d="M-200,90 H250 V326 H-200Z M440,90 H470 V326 H440Z M616,108 L640,90 L738,196 V326 H696 V196Z" fill="${FORRO}"/>
<rect x="-200" y="318" width="1300" height="180" fill="#5b5068"/><rect x="-200" y="318" width="1300" height="8" fill="#75698a"/>`;
const bancoTras = `<path d="M34,330 V160 q0,-22 22,-22 h188 q22,0 22,22 V330Z" fill="${BANCO}"/><path d="M34,330 V286 q0,-16 16,-16 h200 q16,0 16,16 V330Z" fill="${BANCO2}"/>`;
const bancoFrente = `<rect x="440" y="142" width="46" height="42" rx="15" fill="${BANCO2}"/><rect x="457" y="178" width="12" height="20" fill="#3a3145"/><path d="M432,336 V212 q0,-20 20,-20 h24 q20,0 20,20 V278 h92 q20,0 20,20 V336Z" fill="${BANCO}"/><path d="M432,336 V304 h176 V336Z" fill="${BANCO2}"/>`;
const painel = `<path d="M728,340 V222 q0,-26 28,-26 H1100 V340Z" fill="${TETO}"/><path d="M728,250 H1100 v14 H728Z" fill="#f2b632"/><path d="M738,232 L700,214" stroke="#3a3145" stroke-width="12" stroke-linecap="round"/><ellipse cx="694" cy="212" rx="13" ry="46" fill="none" stroke="#3a3145" stroke-width="11" transform="rotate(-20 694 212)"/>`;
const interior = (f, t) => `${rua}<g class="cse-tras1"><path d="M256,326 L300,286 H440 V326Z" fill="#ffe9a8" opacity=".8"/></g><g class="cse-frente1"><path d="M476,326 L530,286 H696 V326Z" fill="#ffe9a8" opacity=".8"/></g>
${desenhoPorta('tras', t, 'porta de trás')}${desenhoPorta('frente', f, 'porta da frente')}
<path d="M432,108 H476 L640,326 H268Z" fill="#fff3b0" class="cluz" style="--o:.28"/>
<g class="cmoldura">${fundoCarro}${bancoTras}<g transform="translate(150,334)">${pessoa(GENTE[2], null)}</g>${bancoFrente}${painel}</g>
<path d="M-200,90 H1100 V500 H-200Z" fill="#1c2450" class="cescuro"/>
<rect x="-200" y="-200" width="1300" height="300" fill="${TETO}"/><rect x="-200" y="94" width="1300" height="10" fill="#3a3145"/>
<rect x="418" y="92" width="72" height="16" rx="8" fill="#f2b632"/><path d="M424,106 h60 q-4,18 -30,18 q-26,0 -30,-18z" fill="#c9c1d4"/><path d="M424,106 h60 q-4,18 -30,18 q-26,0 -30,-18z" fill="#fff0a0" class="cluz" style="--o:1"/>`;
const mao = `<g class="cmao" style="opacity:0"><circle r="24" class="cmao-anel"/><path class="cmao-pele" d="M-9,2 q0,-10 9,-10 q9,0 9,10 V34 q3,-6 11,-5 q8,1 8,9 q3,-4 10,-3 q7,2 7,9 q4,-3 9,0 q6,3 5,11 V70 q0,24 -24,28 H12 q-14,0 -22,-13 L-28,58 q-5,-9 2,-13 q7,-4 13,3 L-9,53Z"/></g>`;
const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// cena larga (PC): 900 x 380
export function cenaCarro() {
  const f = parado() ? 1 : 0;
  const tras = bit(300, 34, 'tras', rotuloLado('e', 'porta de trás', 'tras', ['fechada', 'aberta']));
  const frente = bit(608, 34, 'frente', rotuloLado('d', 'porta da frente', 'frente', ['fechada', 'aberta']));
  return `<g class="ccarro corviva${f ? ' ab-frente ab-luz' : ''}">${interior(f, 0)}${fio('M326,34 H426', 'tras')}${fio('M582,34 H482', 'frente')}${tras}${frente}${bit(454, 34, 'luz')}
<g>${['apagada', 'acesa'].map((s, v) => `<text x="454" y="80" text-anchor="middle" class="crot cse-luz${v}">luz ${s}</text>`).join('')}</g>${mao}</g>`;
}
// cena em pé (celular): 460 x 450
export function cenaCarroCel() {
  const f = parado() ? 1 : 0;
  const um = (x, nome, alvo, est) => bit(x, 42, alvo, rotuloBaixo(nome, alvo, est));
  const bits = um(80, 'porta de trás', 'tras', ['fechada', 'aberta']) + um(230, 'luz', 'luz', ['apagada', 'acesa']) + um(380, 'porta da frente', 'frente', ['fechada', 'aberta']);
  return `<clipPath id="carCel"><rect x="3" y="3" width="454" height="448" rx="21"/></clipPath><g clip-path="url(#carCel)"><g class="ccarro corviva${f ? ' ab-frente ab-luz' : ''}"><g transform="translate(-172,72) scale(.84)">${interior(f, 0)}${mao}</g>${fio('M110,42 H202', 'tras')}${fio('M350,42 H258', 'frente')}${bits}</g></g>`;
}

// ---------- vida ----------
const ALVO_MAO = { tras: [300, 232], frente: [548, 232] };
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
