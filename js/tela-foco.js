// tela-foco.js — Modo Foco: item atual lado a lado com a sugestão, alternativas, fila e atalhos de teclado.
'use strict';

function altCard(i, score, chosen, owner) {
  const q = P26[i], cf = conf(score);
  return `<div class="alt ${chosen ? 'sel' : ''} ${owner ? 'used' : ''}" ${owner ? '' : `data-pick="${i}"`} data-score="${nz(score, '')}">
    ${owner ? `<span class="usedtag"><i class="bi bi-lock-fill"></i> Já usado por ${esc(owner)}</span>` : ''}
    ${score != null ? `<span class="conf c-${cf} sc">${score}%</span>` : ''}
    ${img(q.id)}
    <div class="b"><div class="fw-bold">${esc(q.id)}</div><div class="text-secondary">${esc(q.d)}</div>
    <div><span class="chip">${esc(q.l)}</span><span class="chip">${esc(gName(q.g))}</span></div></div></div>`;
}

let manualQ = '', curOpen = false;
function renderFocus() {
  const L = list();
  if (cur < 0 || !P27[cur]) cur = L.length ? L[0] : -1;
  if (cur < 0) { $('focus').innerHTML = `<div class="focus p-5 text-center"><div class="display-5 text-success"><i class="bi bi-check2-circle"></i></div><h4 class="fw-bold mt-2">Nada nesta lista</h4><p class="text-secondary mb-0">Troque o filtro no topo para ver outros itens.</p></div>`; return; }
  const p = P27[cur], m = M[p.id], st = stOf(p), pr = prop(p);
  const shownIdx = m && m.id26 ? nz(IDX26[m.id26], -1) : (st === 'no' || st === 'ok' || !pr ? -1 : pr.i);
  const shownScore = m && m.id26 ? m.score : (st === 'no' || st === 'ok' || !pr ? null : pr.score);
  const q = shownIdx >= 0 ? P26[shownIdx] : null;
  const cf = conf(nz(shownScore, 0));
  const pos = L.indexOf(cur);
  const rest = p.s.filter(x => x[0] !== shownIdx && !usedBy(x[0], p));
  const sameBoth = rest.filter(x => P26[x[0]].l === p.th && P26[x[0]].g === p.g);
  const sameFam = rest.filter(x => P26[x[0]].l === p.th && P26[x[0]].g !== p.g && x[1] >= 60);
  const sameTheme = rest.filter(x => P26[x[0]].l === p.th && x[1] < 60);
  const sameFmt = rest.filter(x => P26[x[0]].l !== p.th);
  const noPair = !q && st !== 'no';
  const open = showAlts != null ? showAlts : (st === 'no' || st === 'rv' || !pr);
  curOpen = open;
  const allTaken = !pr && p.s.some(x => x[1] >= 85);
  let dupBox = '';
  if (m && m.dup && m.cand) {
    const others = Object.entries(M).filter(([k, v]) => k !== p.id && (v.cand === m.cand || (v.st === 'ok' && v.id26 === m.cand))).map(([k, v]) => `<b>${esc(k)}</b> (${ST[v.st][0].toLowerCase()})`);
    dupBox = `<div class="dup mx-4 mt-3"><i class="bi bi-exclamation-triangle-fill"></i> <b>Duplicado:</b> o produto 2026 <b>${esc(m.cand)}</b> estava atribuído também a ${others.join(', ') || 'outro item'}. Aprove aqui só se este item deve ficar com ele; o outro passa a receber a próxima opção livre.</div>`;
  }
  const sec = (title, sub, arr, n) => arr.length ? `<div class="sec-title mt-4 mb-1">${title}</div><div class="small text-secondary mb-2">${sub}</div><div class="alts">${arr.slice(0, n).map(x => altCard(x[0], x[1])).join('')}</div>` : '';
  let manual = '';
  if (manualQ.trim().length >= 2) {
    const w = norm(manualQ).split(/\s+/).filter(Boolean);
    const r = P26.map((x, i) => i).filter(i => { const t = norm(`${P26[i].id} ${P26[i].d} ${P26[i].l} ${P26[i].lic} ${gName(P26[i].g)}`); return w.every(k => t.includes(k)); })
      .sort((a, b) => (P26[b].g === p.g) - (P26[a].g === p.g)).slice(0, 24);
    manual = r.length ? `<div class="alts mt-3">${r.map(i => altCard(i, null, i === shownIdx, usedBy(i, p))).join('')}</div>` : '<div class="text-secondary small mt-2">Nenhum produto 2026 encontrado.</div>';
  }
  $('focus').innerHTML = `
  <div class="focus">
    <div class="d-flex flex-wrap align-items-center gap-2 px-4 pt-3">
      <span class="st ${ST[st][1]}">${ST[st][0]}</span>
      <span class="chip"><i class="bi bi-collection"></i> ${esc(gName(p.g))}</span>
      ${p.th ? `<span class="chip"><i class="bi bi-tag"></i> ${esc(p.th)}</span>` : '<span class="chip text-warning-emphasis"><i class="bi bi-exclamation-triangle"></i> Tema novo, sem equivalente em 2026</span>'}
      <span class="ms-auto small text-secondary">${pos >= 0 ? `${pos + 1} de ${L.length} na lista` : 'fora do filtro atual'}</span>
      <button class="btn btn-sm btn-light" data-act="prev" title="Anterior (←)"><i class="bi bi-chevron-left"></i></button>
      <button class="btn btn-sm btn-light" data-act="next" title="Próximo (→)"><i class="bi bi-chevron-right"></i></button>
    </div>
    ${dupBox}
    <div class="row g-0 align-items-stretch">
      <div class="col-lg-5 pane">
        <div class="tag mb-2"><span class="yr yr27 brand" style="font-size:.72rem">2027</span> Produto novo</div>
        ${img(p.id, 'photo')}
        <div class="pid mt-3">${esc(p.id)}</div><div class="pdesc">${esc(p.d)}</div>
      </div>
      <div class="col-lg-2 mid">
        ${q ? `<div class="ring" style="--p:${nz(shownScore, 0)};--c:${confColor[cf]}"><div>${shownScore != null ? shownScore + '%' : '<i class="bi bi-hand-index"></i>'}</div></div>
        <span class="conf c-${cf}">${shownScore != null ? confLbl[cf] : 'Escolha manual'}</span>` : `<div class="ring" style="--p:0"><div><i class="bi bi-dash-lg text-secondary"></i></div></div><span class="conf c-media" style="background:#e7ebf3;color:#374151">${st === 'no' ? 'Reprovado' : 'Sem par em 2026'}</span>`}
        <i class="bi bi-arrow-right fs-3 text-secondary d-none d-lg-block"></i>
      </div>
      <div class="col-lg-5 pane">
        <div class="tag mb-2"><span class="yr yr26 brand" style="font-size:.72rem">2026</span> ${m && m.id26 ? 'Capa atribuída' : st === 'no' ? 'Sugestão reprovada' : st === 'ok' ? 'Confirmado' : 'Sugestão'}</div>
        ${q ? `${img(q.id, 'photo')}
          <div class="pid mt-3">${esc(q.id)}</div><div class="pdesc">${esc(q.d)}</div>
          <div><span class="chip">${esc(q.l)}</span><span class="chip">${esc(q.lic)}</span><span class="chip ${q.g === p.g ? '' : 'text-warning-emphasis'}">${esc(gName(q.g))}${q.g === p.g ? '' : ' · outro grupo'}</span></div>`
          : noPair ? `<div class="photo d-grid" style="place-items:center;background:#f8f9fc;border:2px dashed var(--line)"><div class="text-center px-4">
              <i class="bi bi-slash-circle fs-1 d-block text-secondary"></i>
              <div class="fw-bold mt-2">${st === 'ok' ? 'Confirmado: sem correspondente' : 'Sem correspondente em 2026'}</div>
              <div class="small text-secondary mt-1">${allTaken ? `Os produtos 2026 de <b>${esc(gName(p.g))}</b>${p.th ? ` <b>${esc(p.th)}</b>` : ''} já foram atribuídos a outros itens 2027.` : `Não existe <b>${esc(gName(p.g))}</b>${p.th ? ` de <b>${esc(p.th)}</b>` : ''} na lista 2026.`}${st === 'ok' ? '' : ' Aprove para confirmar ou escolha uma alternativa abaixo.'}</div></div></div>`
          : `<div class="photo d-grid" style="place-items:center"><div class="text-center text-secondary"><i class="bi bi-arrow-down-circle fs-1 d-block"></i>Escolha uma alternativa abaixo<br>ou siga para o próximo</div></div>`}
      </div>
    </div>
    <div class="actions d-flex flex-wrap gap-2 align-items-center">
      <button class="btn btn-ok" data-act="ok" ${q || noPair ? '' : 'disabled'}><i class="bi bi-check-lg"></i> ${noPair && !q ? 'Confirmar sem correspondente' : 'Aprovar'}<kbd>A</kbd></button>
      <button class="btn btn-no" data-act="no"><i class="bi bi-x-lg"></i> Reprovar<kbd>R</kbd></button>
      <button class="btn btn-rv" data-act="rv"><i class="bi bi-flag"></i> Revisar depois<kbd>V</kbd></button>
      ${m ? '<button class="btn btn-link text-secondary" data-act="undo"><i class="bi bi-arrow-counterclockwise"></i> Voltar a pendente</button>' : ''}
      <button class="btn btn-light ms-auto" data-act="alts"><i class="bi bi-grid-3x3-gap"></i> ${open ? 'Ocultar' : 'Ver'} outras opções<kbd>O</kbd></button>
    </div>
  </div>
  ${open ? `
  <div class="mt-4">
    ${st === 'no' ? '<div class="hint mb-3"><i class="bi bi-info-circle"></i> Sugestão reprovada. Clique numa alternativa para aprovar outra capa, ou siga para o próximo e o item fica como <b>sem correspondente</b>.</div>' : ''}
    ${sec('Mesmo produto e mesmo tema', `${esc(gName(p.g))} · ${esc(p.th)}`, sameBoth, 10)}
    ${sec('Mesmo tema, produto parecido', 'Mesma família de produto, formato um pouco diferente', sameFam, 6)}
    ${sec('Mesmo tema, outro tipo de produto', 'Mesma arte/licença, mas não é o mesmo produto', sameTheme, 8)}
    ${sec('Mesmo produto, outro tema', `Outros ${esc(gName(p.g))} de 2026, priorizando a mesma licença`, sameFmt, 10)}
    <div class="mt-4 p-3 bg-white rounded-4 border">
      <div class="sec-title mb-2"><i class="bi bi-search"></i> Buscar qualquer produto 2026</div>
      <input class="form-control" id="manualQ" placeholder="ID, tema, licença ou grupo (ex.: stitch 10x1)" value="${esc(manualQ)}">
      ${manual}
    </div>
  </div>` : ''}`;
}

function renderQueue() {
  const L = list(), pages = Math.max(1, Math.ceil(L.length / PER));
  if (page >= pages) page = pages - 1;
  $('qInfo').textContent = `· ${L.length} itens`;
  $('queue').innerHTML = L.slice(page * PER, page * PER + PER).map(i => {
    const p = P27[i], st = stOf(p), m = M[p.id], pr = prop(p);
    const id26 = m ? m.id26 : pr ? P26[pr.i].id : null, sc = m ? m.score : (pr ? pr.score : null);
    return `<div class="q ${i === cur ? 'cur' : ''}" data-i="${i}">
      <div class="pair">${img(p.id, 'a')}${id26 ? img(id26, 'b2') : ''}</div>
      <div class="flex-grow-1"><div class="d-flex align-items-center gap-1"><b class="small">${esc(p.id)}</b>
        <span class="st ${ST[st][1]} ms-auto">${ST[st][0]}</span></div>
        <div class="t">${esc(p.d)}</div>
        <div class="small text-secondary mt-1">${id26 ? `→ ${esc(id26)}` : '→ sem par 2026'}${sc != null ? ` · <span class="fw-semibold" style="color:${confColor[conf(sc)]}">${sc}%</span>` : ''}</div></div></div>`;
  }).join('') || '<div class="text-secondary">Nenhum item com esses filtros.</div>';
  $('pager').innerHTML = pages > 1 ? `<div class="btn-group btn-group-sm">
    <button class="btn btn-light" data-pg="${page - 1}" ${page ? '' : 'disabled'}><i class="bi bi-chevron-left"></i></button>
    <span class="btn btn-light disabled">${page + 1} / ${pages}</span>
    <button class="btn btn-light" data-pg="${page + 1}" ${page < pages - 1 ? '' : 'disabled'}><i class="bi bi-chevron-right"></i></button></div>` : '';
}

$('focus').addEventListener('click', e => {
  const c = e.target.closest('[data-pick]');
  if (c) { const sc = c.dataset.score; return decide('ok', +c.dataset.pick, sc === '' ? null : +sc, sc === '' ? 'Busca manual' : 'Alternativa'); }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'ok') approveCurrent();
  if (a === 'no') decide('no');
  if (a === 'rv') decide('rv');
  if (a === 'undo') { delete M[P27[cur].id]; save(); render(); }
  if (a === 'alts') { showAlts = !curOpen; renderFocus(); }
  if (a === 'prev' || a === 'next') step(a === 'next' ? 1 : -1);
});
function step(d) {
  const L = list(); if (!L.length) return;
  let k = L.indexOf(cur); k = k < 0 ? 0 : (k + d + L.length) % L.length;
  cur = L[k]; showAlts = null; manualQ = ''; page = Math.floor(k / PER); render();
}
let tmr;
$('focus').addEventListener('input', e => {
  if (e.target.id !== 'manualQ') return;
  manualQ = e.target.value; clearTimeout(tmr);
  tmr = setTimeout(() => { const pos = e.target.selectionStart; renderFocus(); const i = $('manualQ'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }, 220);
});
$('queue').addEventListener('click', e => { const q = e.target.closest('.q'); if (!q) return; cur = +q.dataset.i; showAlts = null; manualQ = ''; render(); window.scrollTo({top: 0, behavior: 'smooth'}); });
$('pager').addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (!b) return; page = +b.dataset.pg; renderQueue(); });

document.addEventListener('keydown', e => {
  if (VIEW !== 'focus') return;
  if (e.target.matches('input,textarea,select,button,a') || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal.show') || cur < 0) return;
  const k = e.key.toLowerCase();
  if (k === 'a' || e.key === 'Enter') approveCurrent();
  else if (k === 'r') decide('no');
  else if (k === 'v') decide('rv');
  else if (k === 'o') { const b = document.querySelector('[data-act=alts]'); if (b) b.click(); }
  else if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
});
