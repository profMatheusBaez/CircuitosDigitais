// Os amigos das cenas (cinema, carro): os mesmos rostos e cabelos em todas elas.
export const GENTE = [
  { nome: 'Ana', pele: '#f6c9a0', cabelo: '#6b3a1e', camisa: '#e2467f', calca: '#3b4a78', tipo: 'longo' },
  { nome: 'Bia', pele: '#a9714b', cabelo: '#2a1a14', camisa: '#1fa463', calca: '#5a4a8a', tipo: 'coque' },
  { nome: 'Caio', pele: '#eebd93', cabelo: '#d08a2e', camisa: '#0097a7', calca: '#3f4c5a', tipo: 'curto' },
];
// cabelo em duas partes: [atrás da cabeça, na frente da testa]
const cabelo = p => ({
  longo: ['<path d="M-35,-166 q0,-38 35,-38 q35,0 35,38 v44 q-8,10 -16,2 h-38 q-8,8 -16,-2z" />', '<path d="M-31,-166 q2,-32 31,-32 q29,0 31,32 q-18,-2 -28,-16 q-10,14 -34,16z"/>'],
  coque: ['<circle cx="0" cy="-208" r="16"/><path d="M-34,-160 q-4,-44 34,-44 q38,0 34,44z"/>', '<path d="M-31,-166 q0,-32 31,-32 q31,0 31,32 q-31,-18 -62,0z"/>'],
  curto: ['<path d="M-33,-158 q-6,-46 33,-46 q39,0 33,46z"/>', '<path d="M-32,-164 q-2,-36 32,-37 q36,1 32,37 q-8,-14 -16,-18 q-20,8 -40,2 q-6,6 -8,16z"/>'],
}[p.tipo]);
export const cabeloAtras = p => `<g fill="${p.cabelo}">${cabelo(p)[0]}</g>`;
// cabeça com centro em (0,-160). feliz: sorriso; senão, boca reta
export const rosto = (p, feliz) => `<circle cx="-31" cy="-160" r="7" fill="${p.pele}"/><circle cx="31" cy="-160" r="7" fill="${p.pele}"/><circle cx="0" cy="-160" r="31" fill="${p.pele}"/><g fill="${p.cabelo}">${cabelo(p)[1]}</g>
    <g fill="#263445"><circle cx="-11" cy="-158" r="4"/><circle cx="11" cy="-158" r="4"/></g><circle cx="-19" cy="-148" r="5" fill="#e2467f" opacity=".25"/><circle cx="19" cy="-148" r="5" fill="#e2467f" opacity=".25"/>
    ${!feliz ? '<path d="M-7,-143 H7" stroke="#263445" stroke-width="3.5" stroke-linecap="round"/>' : '<path d="M-10,-147 Q0,-132 10,-147z" fill="#fff" stroke="#263445" stroke-width="3" stroke-linejoin="round"/>'}`;
