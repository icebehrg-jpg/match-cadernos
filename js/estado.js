// estado.js — Dados carregados, progresso salvo no navegador e regra de uso único do produto 2026.
'use strict';

const DATA = window.DADOS;
const P27 = DATA.p27, P26 = DATA.p26;

const KEY = 'matchCapas2027x2026_v5';
const IDX26 = toMap(P26.map((q, i) => [q.id, i]));

// estado: M[id27] = {st:'ok'|'no'|'rv', id26, origem, score, ts}
let M = {};
try { M = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e) { M = null; }
if (!M) M = JSON.parse(JSON.stringify(DATA.seed || {}));
// cada produto 2026 só pode ser usado uma vez: USED[id26] = id27 que ficou com ele
let USED = {};
const recalcUsed = () => { USED = {}; for (const [k, v] of Object.entries(M)) if (v.st === 'ok' && v.id26) USED[v.id26] = k; };
recalcUsed();
// se o progresso mudar em outra aba (ex.: Foco e Lista abertas juntas), atualiza esta
window.addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  try { M = JSON.parse(e.newValue); recalcUsed(); render(); } catch(err) {}
});
const save = () => { recalcUsed(); try { localStorage.setItem(KEY, JSON.stringify(M)); } catch(e) {} };
const usedBy = (i, p) => { const o = USED[P26[i].id]; return o && o !== p.id ? o : null; };
const stOf = p => (M[p.id] && M[p.id].st) || 'pend';
function prop(p) {
  const m = M[p.id];
  if (m && m.cand && IDX26[m.cand] != null && !usedBy(IDX26[m.cand], p)) return {i: IDX26[m.cand], score: nz(m.score, null), cand: true};
  const x = p.s.find(x => x[1] >= 85 && !usedBy(x[0], p));   // só mesmo grupo + mesmo tema
  return x ? {i: x[0], score: x[1]} : null;
}
