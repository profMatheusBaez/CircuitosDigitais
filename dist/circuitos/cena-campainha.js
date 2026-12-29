// Cena "duas portas, uma campainha" (porta OR), no mesmo traço da cena do cinema: formas planas, poucas cores e pessoas de frente.
// O desenho sai de cenaCampainha(); ligarCampainha() dá vida: demonstra sozinha até o aluno escolher um visitante.
// Quem aperta o botão manda energia pelo fio até a peça OR, e a única campainha toca.
import { COR } from './arte.js';
import { pessoa } from './viva.js';
import { maoCena } from './cenas.js';

const LARGO = { l: 900, gente: [104, 796], botao: [191, 709], casa: [166, 734], porta: [226, 582], pl: 92, sala: [342, 558], bits: [250, 450, 650], letra: 17, nomes: ['botão da frente', 'campainha', 'botão dos fundos'] };
const EM_PE = { l: 575, gente: [70, 505], botao: [141, 434], casa: [120, 455], porta: [160, 345], pl: 70, sala: [240, 335], bits: [168, 287.5, 407], letra: 19.5, nomes: ['frente', 'campainha', 'fundos'] };
const CHAO = 336, ESC = 0.95, LADOS = ['frente', 'fundos'];
const VISITA = [
  { quem: 'Entregador na porta da frente', pele: '#a9714b', cabelo: '#2a1a14', camisa: '#e5484d', calca: '#3b4a78', tipo: 'curto' },
  { quem: 'Amiga na porta dos fundos', pele: '#f6c9a0', cabelo: '#6b3a1e', camisa: '#ffb020', calca: '#5a4a8a', tipo: 'longo' },
];
const tx = (x, y, t, tam, cor = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" style="font:900 ${tam}px var(--ui);fill:${cor}">${t}</text>`;
const bit = (x, y, nome, rot, letra) => `<g transform="translate(${x},${y})">${[0, 1].map(v => `<g class="kc-${nome}${v}"><rect x="-21" y="-21" width="42" height="42" rx="11" fill="${v ? COR.um : COR.zero}"/>${tx(0, 10, v, 28)}</g>`).join('')}${tx(0, 42, rot, letra)}</g>`;
const fio = (d, nome) => `<path d="${d}" fill="none" stroke="${COR.zero}" stroke-width="7" stroke-linejoin="round"/><path class="kcfio" data-fio="${nome}" d="${d}" pathLength="1" fill="none" stroke="${COR.um}" stroke-width="7" stroke-linejoin="round" stroke-dasharray="0 2"/>`;
const cao = `<path class="kcrabo" d="M20,-10 q16,-4 15,-20" stroke="#c98a4b" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-21,0 q-3,-44 21,-46 q24,2 21,46z" fill="#d99a58"/><path d="M-9,0 q-2,-28 9,-30 q11,2 9,30z" fill="#f6dfc0"/>
<g class="kccara"><path d="M-17,-74 q-15,4 -12,30 q12,0 15,-18z M17,-74 q15,4 12,30 q-12,0 -15,-18z" fill="#a9683a"/><circle cy="-60" r="21" fill="#d99a58"/><ellipse cy="-52" rx="11" ry="8.5" fill="#f6dfc0"/><ellipse cy="-57" rx="4.5" ry="3.2" fill="#263445"/><g fill="#263445"><circle cx="-9" cy="-65" r="3"/><circle cx="9" cy="-65" r="3"/></g></g>`;

// braço que vai do lado do corpo até o botão: t = 0 solto, 1 pressionado. (x, y) é o botão visto pela pessoa
export function braco(t, x, y) {
  const s = t * t * (3 - 2 * t), m = (a, b) => (a + (b - a) * s).toFixed(1), hx = m(35, x), hy = m(-56, y);
  return { d: `M26,-106 Q${m(42, (26 + x) / 2)},${m(-86, y + 28)} ${hx},${hy}`, hx, hy };
}
const alvoDe = (L, k) => [Math.abs(L.botao[k] - L.gente[k]) / ESC, (214 - CHAO) / ESC];

function casa(L) {
  const [c0, c1] = L.casa, [s0, s1] = L.sala, meio = L.l / 2, topo = CHAO - 190;
  const porta = (x, cor, vidro) => `<rect x="${x - 7}" y="${topo - 7}" width="${L.pl + 14}" height="197" fill="#7c3a33"/><rect x="${x}" y="${topo}" width="${L.pl}" height="190" fill="${cor}"/><rect x="${x + 14}" y="${topo + 16}" width="${L.pl - 28}" height="54" rx="4" fill="${vidro}"/><rect x="${x - 12}" y="${CHAO - 7}" width="${L.pl + 24}" height="9" fill="#b9c1cf"/>`;
  const macaneta = (x) => `<circle cx="${x}" cy="${CHAO - 88}" r="5.5" fill="#ffd34d"/>`;
  const placaBotao = k => `<rect x="${L.botao[k] - 15}" y="192" width="30" height="44" rx="8" fill="#fff"/><circle class="kcbt" data-bt="${LADOS[k]}" cx="${L.botao[k]}" cy="214" r="10" fill="${COR.zero}"/>`;
  const visita = k => {
    const p = VISITA[k], [x, y] = alvoDe(L, k), b = braco(0, x, y);
    const mexe = `<g data-braco="${LADOS[k]}"><path d="${b.d}" fill="none" stroke="${p.camisa}" stroke-width="17" stroke-linecap="round"/><circle cx="${b.hx}" cy="${b.hy}" r="9" fill="${p.pele}"/></g>`;
    const extra = k ? '' : '<path d="M-33,-168 q-2,-40 33,-40 q35,0 33,40z" fill="#e5484d"/><path d="M-37,-172 h74 q4,10 -8,10 h-58 q-12,0 -8,-10z" fill="#b92f36"/><g transform="translate(-33,-64)"><rect x="-32" y="-6" width="64" height="13" rx="3" fill="#f3e3c3"/><rect x="-32" y="-6" width="64" height="5" rx="2" fill="#e5484d"/><circle cx="-2" cy="9" r="8.5" fill="#a9714b"/></g>';
    return `<g class="kcgente" data-porta="${LADOS[k]}" role="button" tabindex="0" aria-pressed="false" aria-label="${p.quem}"><rect x="${L.gente[k] - 60}" y="120" width="120" height="226" fill="transparent"/><rect x="${L.botao[k] - 24}" y="182" width="48" height="64" fill="transparent"/>
<g transform="translate(${L.gente[k]},${CHAO + 8}) scale(${k ? -ESC : ESC},${ESC})">${pessoa(p, null, { direito: mexe })}${extra}</g></g>`;
  };
  return `<rect x="${c0}" y="104" width="${c1 - c0}" height="${CHAO - 104}" fill="#d9805a"/><rect x="${c0}" y="${CHAO - 12}" width="${c1 - c0}" height="12" fill="#b9644a"/>
<rect x="${s0 - 8}" y="${topo - 8}" width="${s1 - s0 + 16}" height="${CHAO - topo + 8}" fill="#7c3a33"/><rect x="${s0}" y="${topo}" width="${s1 - s0}" height="${CHAO - topo}" fill="#ffe3a6"/><rect x="${s0}" y="${CHAO - 26}" width="${s1 - s0}" height="26" fill="#c98d56"/>
${L === LARGO ? `<rect x="${s0 + 22}" y="${CHAO - 78}" width="${s1 - s0 - 44}" height="54" rx="16" fill="#0097a7"/><rect x="${s0 + 12}" y="${CHAO - 50}" width="${s1 - s0 - 24}" height="32" rx="12" fill="#00808e"/>` : ''}
${porta(L.porta[0], '#2f80ed', '#9cc6ee')}${macaneta(L.porta[0] + 13)}${porta(L.porta[1], '#1fa463', '#a9dfc1')}${macaneta(L.porta[1] + L.pl - 13)}
<path d="M${c0 - 34},112 L${c0 + 42},16 H${c1 - 42} L${c1 + 34},112z" fill="#6f2337"/><rect x="${c0 - 34}" y="106" width="${c1 - c0 + 68}" height="10" fill="#4a1626"/>
${bit(L.bits[0], 47, 'frente', L.nomes[0], L.letra)}${bit(L.bits[1], 47, 'sino', L.nomes[1], L.letra)}${bit(L.bits[2], 47, 'fundos', L.nomes[2], L.letra)}
${fio(`M${L.botao[0]},194 V128 H${meio - 34}`, 'frente')}${fio(`M${L.botao[1]},194 V128 H${meio + 34}`, 'fundos')}
<g transform="translate(${meio},172)">${[44, 58, 72].map((r, i) => `<circle class="kconda" style="animation-delay:${i * 0.2}s" cy="28" r="${L === LARGO ? r : r * 0.62}" fill="none" stroke="${COR.um}" stroke-width="5"/>`).join('')}<path d="M0,-22 V4" stroke="#4a1626" stroke-width="6"/><g class="kcsino"><circle cy="52" r="8" fill="#b87a00"/><path d="M-32,44 q9,-8 9,-26 q0,-22 23,-22 q23,0 23,22 q0,18 9,26z" fill="#f2b632"/><rect x="-36" y="42" width="72" height="8" rx="4" fill="#d99a1c"/></g></g>
<rect x="${meio - 37}" y="110" width="74" height="37" rx="10" fill="#8b4fd8" stroke="#fff" stroke-width="4"/>${tx(meio, 136.5, 'OR', 23)}
<g transform="translate(${meio},${CHAO - 4}) scale(${L === LARGO ? 1.05 : 0.95})">${cao}</g>${placaBotao(0)}${placaBotao(1)}${visita(0)}${visita(1)}`;
}
const estrelas = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="#fff" opacity=".8"/>`).join('');
const predio = (x, y, w, js) => `<rect x="${x}" y="${y}" width="${w}" height="${CHAO - y}" fill="#232c55"/>${js.map(([a, b]) => `<rect x="${x + a}" y="${y + b}" width="24" height="28" rx="3" fill="#ffd98a" opacity=".75"/>`).join('')}`;
const chao = (x, w) => `<rect x="${x}" y="${CHAO}" width="${w}" height="190" fill="#8a94a6"/><rect x="${x}" y="${CHAO}" width="${w}" height="7" fill="#b9c1cf"/>`;
const guia = L => LADOS.map((n, k) => `<g class="kcguia" data-guia="${n}">${maoCena(L.botao[k], 216)}</g>`).join('');

// cena larga (PC): 900 x 380. corviva: a cena já é noturna, então o modo noturno não mexe nas cores
export const cenaCampainha = () => `<g class="kc corviva" data-forma="largo"><rect width="900" height="380" fill="#2a3566"/><rect y="150" width="900" height="190" fill="#3d4a86"/>${estrelas([[40, 60], [96, 26], [150, 84], [772, 28], [838, 74], [872, 30]])}
${predio(-6, 176, 74, [[14, 20], [14, 66]])}${predio(836, 190, 80, [[26, 22], [26, 68]])}${chao(0, 900)}${casa(LARGO)}${guia(LARGO)}</g>`;
// cena em pé (celular): 460 x 450
export const cenaCampainhaCel = () => `<clipPath id="kccel"><rect x="3" y="3" width="454" height="448" rx="21"/></clipPath><g clip-path="url(#kccel)"><g class="kc corviva" data-forma="pe"><rect width="460" height="452" fill="#2a3566"/><rect y="240" width="460" height="140" fill="#3d4a86"/>${estrelas([[34, 60], [92, 28], [60, 128], [330, 34], [420, 66], [392, 126], [210, 52]])}
<g transform="translate(0,102) scale(.8)">${predio(-6, 196, 60, [])}${predio(521, 206, 60, [])}${chao(0, 580)}${casa(EM_PE)}${guia(EM_PE)}</g></g></g>`;

// ---------- vida ----------
export function ligarCampainha(raiz, tocar) {
  const cena = raiz.querySelector('.kc'); if (!cena) return;
  const L = cena.dataset.forma === 'pe' ? EM_PE : LARGO, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const est = {}; LADOS.forEach((n, k) => { est[n] = { t: 0, alvo: 0, e: 0, xy: alvoDe(L, k), g: cena.querySelector(`[data-porta=${n}]`), braco: cena.querySelector(`[data-braco=${n}]`), bt: cena.querySelector(`[data-bt=${n}]`), fio: cena.querySelector(`[data-fio=${n}]`) }; });
  let demo = !quieto, tocando = false, rodando = false, antes = 0, som = null;
  const perto = (a, b, d) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), d);
  const guiar = n => cena.querySelectorAll('.kcguia').forEach(g => g.classList.toggle('ve', g.dataset.guia === n));
  // toca três vezes e fica só a animação, para não cansar
  const badalar = vez => { if (!tocando || !cena.isConnected) return; tocar('campainha'); if (vez < 3) som = setTimeout(() => badalar(vez + 1), 1800); };
  function pintar(p, n) {
    const on = p.t > 0.95, b = braco(p.t, ...p.xy), [linha, mao] = p.braco.children;
    linha.setAttribute('d', b.d); mao.setAttribute('cx', b.hx); mao.setAttribute('cy', b.hy);
    p.bt.setAttribute('fill', on ? COR.um : COR.zero); p.bt.setAttribute('r', on ? 8 : 10); p.fio.setAttribute('stroke-dasharray', `${p.e} 2`); cena.classList.toggle('kc-' + n, on);
  }
  function quadro(agora) {
    if (!cena.isConnected) return;
    const dt = quieto ? 9 : Math.min((agora - antes) / 1000, 0.05); antes = agora; let mexe = false;
    LADOS.forEach(n => {
      const p = est[n], estava = p.t > 0.95; p.t = perto(p.t, p.alvo, dt * 2.8); const on = p.t > 0.95;
      if (on && !estava) tocar('tecla'); p.e = on ? perto(p.e, 1, dt * 1.6) : 0; pintar(p, n);
      if (p.t !== p.alvo || (on && p.e < 1)) mexe = true;
    });
    const toca = LADOS.some(n => est[n].e >= 1);
    if (toca !== tocando) { tocando = toca; cena.classList.toggle('kc-sino', toca); clearTimeout(som); if (toca) badalar(1); }
    const rumo = toca ? (est.fundos.e >= 1) - (est.frente.e >= 1) : 0; cena.style.setProperty('--olha', `${rumo * 6}px`);
    if (mexe) requestAnimationFrame(quadro); else rodando = false;
  }
  const mover = (n, aperta) => { est[n].alvo = aperta ? 1 : 0; est[n].g.setAttribute('aria-pressed', String(aperta)); if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } };
  const pegar = n => { if (demo) { demo = false; guiar(null); LADOS.forEach(o => { if (o !== n) mover(o, false); }); } mover(n, !est[n].alvo); };
  LADOS.forEach(n => { est[n].g.addEventListener('click', () => pegar(n)); est[n].g.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pegar(n); } }); });
  if (quieto) return;
  // demonstração: primeiro a frente, depois os fundos, por fim os dois juntos
  const passos = [[900, () => guiar('frente')], [1100, () => mover('frente', true)], [500, () => guiar(null)], [3000, () => mover('frente', false)], [900, () => guiar('fundos')], [1100, () => mover('fundos', true)], [500, () => guiar(null)], [3000, () => mover('fundos', false)], [1200, () => LADOS.forEach(n => mover(n, true))], [3600, () => LADOS.forEach(n => mover(n, false))]];
  let k = 0; const seguir = () => setTimeout(() => { if (!demo || !cena.isConnected) return; passos[k][1](); k = (k + 1) % passos.length; seguir(); }, passos[k][0]); seguir();
}
