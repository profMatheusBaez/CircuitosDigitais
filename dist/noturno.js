// Modo noturno. O site abre claro; o botão liga o noturno e a escolha fica guardada neste aparelho.
// As cores da interface ficam em noturno.css. Aqui ficam o botão e a tinta dos desenhos em SVG:
// cada peça clara (cartão, zona, tomada) escurece, e o texto só muda quando deixaria de ser lido.
// Laranja = 1, azul = 0 e as cores das portas continuam iguais. As cenas do dia a dia não mudam.
const CHAVE = 'fpgaedu-tema';
const raiz = document.documentElement;
export const noturno = () => raiz.dataset.tema === 'noturno';

// ---------- botão ----------
const LUA = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>';
const SOL = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>';
const miolo = () => `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${noturno() ? SOL : LUA}</svg> ${noturno() ? 'Modo claro' : 'Modo noturno'}`;
export const botaoTema = (cls = '') => `<button type="button" class="btema ${cls}">${miolo()}</button>`;
const corDaBarra = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = noturno() ? '#0e1828' : '#0097a7'; };
export function trocarTema() {
  if (noturno()) delete raiz.dataset.tema; else raiz.dataset.tema = 'noturno';
  try { localStorage.setItem(CHAVE, noturno() ? 'noturno' : 'claro'); } catch { /* sem armazenamento: vale só nesta visita */ }
  document.querySelectorAll('.btema').forEach(b => { b.innerHTML = miolo(); });
  corDaBarra();
}

// ---------- contas de cor (OKLCH: mexer na claridade sem trocar a cor) ----------
const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export function lerCor(s) {
  const m = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/.exec(s || '');
  return m ? { r: m[1] / 255, g: m[2] / 255, b: m[3] / 255, a: m[4] === undefined ? 1 : Number(m[4]) } : null;
}
function paraLch({ r, g, b }) {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(A, B), h: Math.atan2(B, A) };
}
function deLch({ l: L, c, h }) {
  const conv = c => {
    const A = c * Math.cos(h), B = c * Math.sin(h), l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  let v = conv(c);
  for (let k = 0; k < 12 && v.some(x => x < -0.001 || x > 1.001); k++) v = conv(c *= 0.85); // cor que a tela não mostra: menos saturada
  const [r, g, b] = v.map(x => gam(Math.min(1, Math.max(0, x))));
  return { r, g, b, a: 1 };
}
const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
export const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const txt = c => `rgb(${[c.r, c.g, c.b].map(v => Math.round(v * 255)).join(' ')}${c.a < 1 ? ` / ${c.a}` : ''})`;

const FUNDO = { r: 24 / 255, g: 38 / 255, b: 60 / 255, a: 1 }, BRANCO = { r: 1, g: 1, b: 1, a: 1 }, BORDA = { r: 0.33, g: 0.42, b: 0.55, a: 1 };
const pele = o => o.l < 0.915 && o.c > 0.035 && o.h > 0.3 && o.h < 1.5; // rosto e mão das pessoas desenhadas
const ehClara = c => { const o = paraLch(c); return o.l > 0.85 && o.c < 0.085 && !pele(o); }; // branco e tons bem claros; amarelo e laranja ficam de fora
const ehTinta = c => { const o = paraLch(c); return o.c < 0.01 || (o.h < 0 ? o.h + 2 * Math.PI : o.h) > 3.6 && (o.h < 0 ? o.h + 2 * Math.PI : o.h) < 5; }; // azul-marinho e cinza dos traços; cabelo e madeira não
export function escurecer(c) {
  const o = paraLch(c);
  return { ...deLch({ l: o.c < 0.012 ? 0.27 : 0.345 - (o.l - 0.85) * 0.25, c: o.c < 0.012 ? 0.045 : Math.min(0.05, o.c * 0.9 + 0.02), h: o.c < 0.012 ? 4.5 : o.h }), a: c.a };
}
// menor mudança de claridade que deixa a cor legível sobre o fundo
export function legivel(c, fundo, alvo) {
  if (contraste(c, fundo) >= alvo) return c;
  const o = paraLch(c), sobe = lum(fundo) < 0.2;
  if (sobe && o.l < 0.42) o.c = Math.min(o.c, 0.035); // tinta azul-marinho vira quase branca, não azul-claro
  for (let l = o.l; sobe ? l <= 1 : l >= 0; l += sobe ? 0.02 : -0.02) { const n = { ...deLch({ ...o, l, c: Math.min(o.c, 0.17) }), a: c.a }; if (contraste(n, fundo) >= alvo) return n; }
  return { ...(sobe ? BRANCO : { r: 0, g: 0, b: 0 }), a: c.a };
}

// ---------- desenhos ----------
const FORMAS = 'rect,circle,ellipse,path,polygon,polyline,line,text,tspan';
const mudados = new Map(); // elemento -> estilo original
const guardar = (el, prop, cor) => { if (!mudados.has(el)) mudados.set(el, el.getAttribute('style')); el.style.setProperty(prop, txt(cor)); };
function devolver(raizEl) {
  for (const [el, st] of mudados) if (!raizEl || !el.isConnected || raizEl.contains(el)) { if (st === null) el.removeAttribute('style'); else el.setAttribute('style', st); mudados.delete(el); }
}
const cobre = (r, p) => p.x >= r.left - 0.5 && p.x <= r.right + 0.5 && p.y >= r.top - 0.5 && p.y <= r.bottom + 0.5;

export function pintarSvg(svg) {
  devolver(svg);
  if (svg.matches('.ui-icon,.mcenario,.mviva') || svg.parentElement?.closest('svg')) return;
  const cena = svg.classList.contains('mcena'), els = [...svg.querySelectorAll(FORMAS)].filter(e => !e.closest('defs,clipPath,mask,pattern,.mao-fantasma') && !e.closest('.corviva')); // .corviva: a cor é o assunto da tela, então não muda
  // primeiro lê tudo, depois escreve: assim o navegador calcula a página uma vez só
  const lidos = els.map(el => { const cs = getComputedStyle(el), b = el.getBoundingClientRect(); return { el, texto: el.tagName === 'text' || el.tagName === 'tspan', b, area: b.width * b.height, p: { x: b.left + b.width / 2, y: b.top + b.height / 2 }, fill: cs.fill, fo: Number(cs.fillOpacity), stroke: cs.stroke, sw: parseFloat(cs.strokeWidth), op: el.closest('[opacity]') ? Number(el.closest('[opacity]').getAttribute('opacity')) : 1 }; });
  if (cena) { // cena com cenário próprio (rua, cozinha, noite) é uma ilustração: fica como está
    const q0 = svg.getBoundingClientRect(), base = lidos.find(d => d.area > q0.width * q0.height * 0.55 && lerCor(d.fill)), c = base && lerCor(base.fill);
    if (c && !(paraLch(c).l > 0.965 && paraLch(c).c < 0.02)) return;
  }
  const atras = [{ b: { left: -1e9, right: 1e9, top: -1e9, bottom: 1e9 }, area: Infinity, antes: BRANCO, depois: FUNDO }];
  const troca = [], q = svg.getBoundingClientRect(), areaSvg = q.width * q.height;
  for (const d of lidos) { // preto puro = traço que não declarou preenchimento: não é uma peça
    let a = atras[0];
    for (let k = atras.length - 1; k > 0; k--) if (cobre(atras[k].b, d.p) && atras[k].area >= d.area * 0.95) { a = atras[k]; break; }
    const f = d.fill === 'rgb(0, 0, 0)' ? null : lerCor(d.fill), s = d.stroke !== 'none' && d.sw > 0 ? lerCor(d.stroke) : null, solido = f && f.a * d.fo * d.op >= 0.5;
    let nf = f;
    if (d.texto) { if (f && a.depois) { const alvo = a.depois === a.antes ? 0 : Math.min(paraLch(f).l < 0.42 ? 10 : 4.6, contraste(f, a.antes)); nf = legivel(f, a.depois, alvo); } }
    else if (f && f.a > 0 && a.depois && a.depois !== a.antes) {
      if (ehClara(f)) nf = escurecer(f);
      else if (solido && contraste(f, a.depois) < 2) {
        const caixa = d.area > areaSvg * 0.012 && /^(rect|circle)$/.test(d.el.tagName);
        if (!caixa) nf = !ehTinta(f) ? f : legivel(f, a.depois, 3); // seta, traço ou bolinha escura: clareia para não sumir
        else if (!s && contraste(f, a.depois) < 1.6) troca.push([d.el, 'stroke', BORDA]); // chip ou display escuro: continua escuro e ganha contorno
      }
    }
    if (nf && nf !== f) troca.push([d.el, 'fill', nf]);
    if (s && a.depois && a.depois !== a.antes) {
      const o = paraLch(s), forte = contraste(s, a.antes);
      const ns = o.l > 0.8 && o.c < 0.085 ? deLch({ l: 0.46, c: 0.05, h: o.c < 0.012 ? 4.5 : o.h }) : legivel(s, a.depois, Math.min(3, forte));
      if (ns !== s) troca.push([d.el, 'stroke', { ...ns, a: s.a }]);
    }
    if (!d.texto && d.area > 0) {
      if (solido) atras.push({ b: d.b, area: d.area, antes: f, depois: nf });
      else if (/^url/.test(d.fill)) atras.push({ b: d.b, area: d.area, antes: null, depois: null }); // degradê: não dá para saber a cor, então nada em cima dele muda
    }
  }
  troca.forEach(t => guardar(...t));
}
// pedaços de HTML com cor escrita na própria lição
function pintarHtml(el) {
  const st = el.getAttribute('style') || '';
  if (!/(^|;)\s*(color|background)\s*:/.test(st) || el.closest('.pcod')) return;
  const cs = getComputedStyle(el), bg = lerCor(cs.backgroundColor), c = lerCor(cs.color);
  let fundo = null;
  if (/background/.test(st) && bg && bg.a > 0.5) { fundo = ehClara(bg) ? escurecer(bg) : legivel(bg, FUNDO, 1.9); if (fundo !== bg) guardar(el, 'background-color', fundo); }
  for (let p = el.parentElement; !fundo && p; p = p.parentElement) { const q = lerCor(getComputedStyle(p).backgroundColor); if (q && q.a > 0.5) fundo = q; }
  if (c && /(^|;)\s*color\s*:/.test(st)) { const n = legivel(c, fundo || FUNDO, paraLch(c).l < 0.42 ? 10 : 4.6); if (n !== c) guardar(el, 'color', n); }
}
function pintar(alvos) {
  if (!noturno()) return;
  const svgs = new Set(), html = new Set();
  for (const a of alvos) {
    if (!a.isConnected) continue;
    const s = a.closest('svg'); if (s) { svgs.add(s.ownerSVGElement || s); continue; }
    if (a.hasAttribute('style')) html.add(a);
    a.querySelectorAll('svg').forEach(x => svgs.add(x)); a.querySelectorAll('[style]').forEach(x => { if (!x.closest('svg')) html.add(x); });
  }
  html.forEach(pintarHtml); svgs.forEach(pintarSvg);
}

export function cuidarDosDesenhos(app) {
  // roda antes de o navegador mostrar a tela nova, então nada pisca em claro
  new MutationObserver(ms => {
    for (const el of mudados.keys()) if (!el.isConnected) mudados.delete(el);
    pintar(new Set(ms.map(m => (m.type === 'childList' ? [...m.addedNodes].some(n => n.nodeType === 1) || m.target.closest('svg') ? m.target : null : m.target.closest('svg'))).filter(Boolean)));
  }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'fill', 'stroke', 'opacity'] });
  new MutationObserver(() => { devolver(); pintar([app]); }).observe(raiz, { attributes: true, attributeFilter: ['data-tema'] });
  pintar([app]);
}
document.addEventListener('click', e => { if (e.target.closest?.('.btema')) trocarTema(); });
// outra aba trocou o tema: esta acompanha
addEventListener('storage', e => { if (e.key === CHAVE && (e.newValue === 'noturno') !== noturno()) trocarTema(); });
corDaBarra();
