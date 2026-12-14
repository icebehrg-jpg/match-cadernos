// acoes.js — Aprovar, reprovar, revisar, desfazer, aprovar em lote e voltar ao Excel importado.
'use strict';

const toast = new bootstrap.Toast($('toast'), {delay: 3500});
function say(t, undo) { $('toastMsg').textContent = t; lastUndo = undo || null; $('toastUndo').style.display = undo ? '' : 'none'; toast.show(); }
$('toastUndo').onclick = () => { if (lastUndo) { lastUndo(); lastUndo = null; toast.hide(); } };

function advance(fromIdx) {
  // vai para o próximo item pendente dentro do filtro (ou o próximo da lista)
  const L = P27.map((p, i) => i).filter(i => matches(P27[i], true));
  const start = L.indexOf(fromIdx);
  for (let k = 1; k <= L.length; k++) { const i = L[(start + k) % L.length]; if (stOf(P27[i]) === 'pend') { cur = i; return; } }
  const Lf = list(); const nx = Lf.find(i => i !== fromIdx); cur = nx != null ? nx : fromIdx;
}

function decide(st, idx26, score, origem, stay) {
  const p = P27[cur], prev = M[p.id] ? Object.assign({}, M[p.id]) : null, at = cur, hadPend = P27.some(x => stOf(x) === 'pend');
  if (st === 'ok' && idx26 != null && usedBy(idx26, p)) { say(`${P26[idx26].id} já está com ${usedBy(idx26, p)}`); return; }
  const ts = new Date().toLocaleString('pt-BR');
  if (st === 'ok') M[p.id] = {st, id26: P26[idx26].id, score: nz(score, null), origem, ts};
  else if (st === 'no') M[p.id] = {st, id26: null, score: null, origem: 'Sugestão reprovada', ts};
  else if (st === 'none') { st = 'ok'; M[p.id] = {st, id26: null, score: null, origem: 'Sem correspondente em 2026 (confirmado)', ts}; }
  else { const o = M[p.id] || {}; M[p.id] = {st, id26: null, cand: o.cand || o.id26 || null, dup: o.dup, score: nz(o.score, null), origem: o.dup ? 'Duplicado' : 'Revisar', ts}; }
  save();
  const undo = () => {
    if (prev && prev.st === 'ok' && prev.id26 && USED[prev.id26] && USED[prev.id26] !== p.id) { say(`Não dá para desfazer: ${prev.id26} já está com ${USED[prev.id26]}`); return; }
    if (prev) M[p.id] = prev; else delete M[p.id]; save(); cur = at; showAlts = null; render(); };
  const msg = st === 'ok' ? (idx26 == null ? `${p.id} confirmado sem correspondente` : `${p.id} aprovado com ${P26[idx26].id}`) : st === 'no' ? `${p.id} reprovado` : `${p.id} marcado para revisão`;
  say(msg, undo);
  manualQ = '';
  if (stay) { render(); }
  else if (st === 'no') { showAlts = true; render(); setTimeout(() => { const h = document.querySelector('.hint'); if (h) h.scrollIntoView({behavior:'smooth', block:'center'}); }, 50); }
  else { showAlts = null; advance(cur); render(); window.scrollTo({top: 0, behavior: 'smooth'}); }
  const c = renderTop();
  if (hadPend && c.pend === 0 && st !== 'no') { $('doneTxt').textContent = `${c.ok} aprovados · ${c.no} reprovados · ${c.rv} em revisão`; bootstrap.Modal.getOrCreateInstance($('mDone')).show(); }
}

function approveCurrent() {
  const p = P27[cur], m = M[p.id], pr = prop(p);
  if (m && m.id26) { const i = IDX26[m.id26]; return decide('ok', i, m.score, m.origem); }
  if (pr && pr.cand) return decide('ok', pr.i, pr.score, m.dup ? 'Duplicado resolvido' : 'Revisado');
  if (pr && stOf(p) !== 'no') decide('ok', pr.i, pr.score, 'Sugestão automática');
  else if (!pr && stOf(p) !== 'no') decide('none');
}

// lote
const bulkTargets = () => { const min = +$('bulkMin').value; const seen = new Set(); return P27.filter(p => { if (!matches(p, true) || stOf(p) !== 'pend') return false; const pr = prop(p); if (!pr || pr.score < min || seen.has(pr.i)) return false; seen.add(pr.i); return true; }); };
const bulkUpd = () => { $('bulkVal').textContent = $('bulkMin').value + '%'; $('bulkCount').textContent = bulkTargets().length; };
$('bulkMin').addEventListener('input', bulkUpd);
$('mBulk').addEventListener('show.bs.modal', bulkUpd);
$('bulkGo').addEventListener('click', () => {
  const t = bulkTargets(), ts = new Date().toLocaleString('pt-BR'), before = t.map(p => p.id);
  let n = 0;
  t.forEach(p => { const pr = prop(p); if (!pr) return; M[p.id] = {st:'ok', id26: P26[pr.i].id, score: pr.score, origem: 'Sugestão automática (lote)', ts}; USED[P26[pr.i].id] = p.id; n++; });
  save(); bootstrap.Modal.getInstance($('mBulk')).hide();
  say(`${n} itens aprovados em lote`, () => { before.forEach(id => delete M[id]); save(); render(); });
  cur = -1; render();
});
$('resetGo').addEventListener('click', () => { M = JSON.parse(JSON.stringify(DATA.seed || {})); save(); bootstrap.Modal.getInstance($('mReset')).hide(); cur = -1; render(); say('Progresso limpo'); });
