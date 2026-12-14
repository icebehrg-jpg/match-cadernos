// tela-lista.js — Modo Lista: linhas com ações rápidas, carregadas aos poucos conforme a rolagem.
'use strict';

// ---------- modo lista (carrega aos poucos conforme rola) ----------
const LSTEP = 40;
let lShown = LSTEP, lObs = null;
function lrow(i) {
  const p = P27[i], m = M[p.id], st = stOf(p), j = cur26(p), q = j != null ? P26[j] : null;
  const sc = m && m.id26 ? m.score : (q ? (prop(p) || {}).score : null);
  const ex = q && (q.id === p.id || (p.ex && p.s[0] && p.s[0][0] === j));
  const confirmedNone = st === 'ok' && !q;
  return `<div class="lrow ${i === cur ? 'cur' : ''}" data-row="${i}">
    ${img(p.id)}
    <div><div class="d-flex flex-wrap align-items-center gap-1"><span class="id">${esc(p.id)}</span>${p.nv ? '<span class="badge-nv">novo</span>' : ''}<span class="st ${ST[st][1]}">${ST[st][0]}</span></div>
      <div class="ds">${esc(p.d)}</div><div class="small text-secondary">${esc(gName(p.g))}${p.th ? ' · ' + esc(p.th) : ''}</div></div>
    <div class="arr text-secondary"><i class="bi bi-arrow-right"></i></div>
    ${q ? img(q.id) : `<div class="nopic">${confirmedNone ? 'sem corresp.<br>confirmado' : 'sem par<br>2026'}</div>`}
    <div>${q ? `<div class="d-flex flex-wrap align-items-center gap-1"><span class="id">${esc(q.id)}</span>${ex ? '<span class="badge-ex">mesmo produto</span>' : ''}${m && m.id26 ? '' : '<span class="small text-secondary">sugestão</span>'}</div>
      <div class="ds">${esc(q.d)}</div><div class="small ${q.g === p.g ? 'text-secondary' : 'text-warning-emphasis'}">${esc(gName(q.g))}${q.g === p.g ? '' : ' · outro grupo'}</div>`
      : `<div class="ds">${confirmedNone ? 'Confirmado sem correspondente' : 'Nenhum produto 2026 livre do mesmo grupo e tema'}</div>`}</div>
    <div class="sc">${sc != null ? `<span class="conf c-${conf(sc)}">${sc}%</span>` : '<span class="small text-secondary">—</span>'}</div>
    <div class="acts">
      <button class="btn btn-ok" data-la="ok" title="${q ? 'Aprovar' : 'Confirmar sem correspondente'}"><i class="bi bi-check-lg"></i></button>
      <button class="btn btn-no" data-la="no" title="Reprovar"><i class="bi bi-x-lg"></i></button>
      <button class="btn btn-rv" data-la="rv" title="Revisar depois"><i class="bi bi-flag"></i></button>
      <button class="btn btn-light" data-la="open" title="Abrir para trocar"><i class="bi bi-box-arrow-up-right"></i></button>
    </div></div>`;
}
function renderList() {
  const L = list();
  $('lInfo').textContent = `· ${L.length} itens`;
  $('lrows').innerHTML = L.slice(0, lShown).map(lrow).join('') || '<div class="text-secondary p-4 text-center">Nenhum item com esses filtros.</div>';
  $('lsentinel').textContent = L.length > lShown ? 'Carregando mais…' : (L.length ? 'Fim da lista' : '');
  if (!lObs && 'IntersectionObserver' in window) {
    lObs = new IntersectionObserver(es => {
      if (VIEW !== 'list' || !es.some(e => e.isIntersecting)) return;
      const L2 = list(); if (lShown >= L2.length) return;
      const from = lShown; lShown += LSTEP;
      $('lrows').insertAdjacentHTML('beforeend', L2.slice(from, lShown).map(lrow).join(''));
      $('lsentinel').textContent = L2.length > lShown ? 'Carregando mais…' : 'Fim da lista';
    }, {rootMargin: '600px'});
    lObs.observe($('lsentinel'));
  } else if (!lObs) { lShown = L.length; }
}
$('lrows').addEventListener('click', e => {
  const b = e.target.closest('[data-la]'); if (!b) return;
  const i = +b.closest('[data-row]').dataset.row; cur = i;
  const a = b.dataset.la, p = P27[i];
  if (a === 'open') { location.href = URL_FOCO + '#item-' + p.id; return; }   // abre o item no modo Foco
  if (a === 'ok') {
    const m = M[p.id], pr = prop(p);
    if (m && m.id26) decide('ok', IDX26[m.id26], m.score, m.origem, true);
    else if (pr && stOf(p) !== 'ok' && stOf(p) !== 'no') decide('ok', pr.i, pr.score, pr.cand ? 'Revisado' : 'Sugestão automática', true);
    else decide('none', null, null, null, true);
  }
  if (a === 'no') decide('no', null, null, null, true);
  if (a === 'rv') decide('rv', null, null, null, true);
});
