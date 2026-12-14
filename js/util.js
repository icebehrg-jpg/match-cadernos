// util.js — Funções utilitárias e textos fixos (nomes de grupos, imagens, escape de HTML).
'use strict';

// valor padrão quando for null/undefined (equivale ao operador ?? de navegadores novos)
const nz = (v, d) => (v == null ? d : v);
// [[chave, valor], ...] -> {chave: valor}
const toMap = pares => { const o = {}; pares.forEach(p => { o[p[0]] = p[1]; }); return o; };
const GROUPS = {UNI_1:'Universitário 1x1',UNI_10:'Universitário 10x1',UNI_15:'Universitário 15x1',UNI_20:'Universitário 20x1',UNI_COST:'Universitário costurado',
  WIRE:'Universitário colado (wireless)',CART:'Cartografia / desenho',QUARTO_ESP:'1/4 espiral',QUARTO_COST:'1/4 costurado',COLORIR:'Caderno de colorir',
  FICH:'Fichário / argolado',MINI_ARG:'Mini caderno argolado',AG_DIA:'Agenda diária',AG_PERM:'Agenda permanente',AG_BOLSO:'Agenda de bolso',AG_COM:'Agenda comercial',
  PLN_COL:'Planner colegial',PLN_MES:'Planner mensal',PLN_SEM:'Planner semanal',CAL:'Calendário de mesa',REFIL:'Refil',REFIL_DISCO:'Refil caderno de discos',REFIL_MINI:'Refil mini argolado',
  UNI_5:'Universitário 5x1',ANOT:'Caderno de anotações',MUSICA:'Caderno de música',BROCH:'Brochurão',EXEC:'Caderno executivo',COLEG:'Caderno colegial',COLADAS:'Folhas coladas'};
const gName = g => GROUPS[g] || (g.startsWith('OUTRO:') ? 'Outros: ' + g.slice(6) : g);
const IMG = id => `https://img.kalunga.com.br/fotosdeprodutos/${id}d.jpg`;
const NOIMG = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#f1f3f7"/><path d="M34 62l10-12 8 9 6-7 10 10z" fill="#cfd5e0"/><circle cx="60" cy="40" r="5" fill="#cfd5e0"/></svg>');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const img = (id, cls) => `<img loading="lazy" class="${cls||''}" src="${IMG(id)}" onerror="this.onerror=null;this.src='${NOIMG}'" alt="">`;
const conf = s => s == null ? '' : s >= 85 ? 'alta' : s >= 65 ? 'media' : 'baixa';
const confLbl = {alta:'Confiança alta', media:'Confiança média', baixa:'Confiança baixa'};
const confColor = {alta:'var(--green)', media:'var(--amber)', baixa:'var(--red)'};
const ST = {pend:['Pendente','st-pend'], ok:['Aprovado','st-ok'], no:['Reprovado','st-no'], rv:['Em revisão','st-rv']};

const $ = id => document.getElementById(id);
