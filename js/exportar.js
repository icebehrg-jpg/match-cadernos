// exportar.js — Exportação para Excel (.xlsx) e PDF com imagens (via impressão do navegador).
'use strict';

// excel
function exportXlsx() {
  if (typeof XLSX === 'undefined') { say('A biblioteca do Excel não carregou. Verifique a internet.'); return; }
  const by26 = toMap(P26.map(q => [q.id, q]));
  const rows = P27.map(p => {
    const m = M[p.id], st = stOf(p), pr = prop(p), sug = pr ? P26[pr.i] : null, q = m && m.id26 ? by26[m.id26] : null;
    return {
      'ID Produto 2027': p.id, 'Descrição 2027': p.d, 'Produto novo (lista 14/12)': p.nv ? 'Sim' : '', 'Grupo': gName(p.g), 'Tema 2027': p.th || '',
      'Status': st === 'no' ? 'Reprovado (sem correspondente)' : st === 'ok' && !q ? 'Aprovado – sem correspondente' : ST[st][0],
      'ID Produto 2026': q ? q.id : '', 'Descrição 2026': q ? q.d : '', 'Linha 2026': q ? q.l : '', 'Licença 2026': q ? q.lic : '', 'Grupo 2026': q ? gName(q.g) : '',
      'Origem': m ? m.origem : '', 'Aderência (%)': m && m.score != null ? m.score : '',
      'Sugestão do sistema (ID 2026)': sug ? sug.id : 'Sem correspondente', 'Aderência da sugestão (%)': pr ? pr.score : '',
      'Observação': m && m.dup ? `Duplicado: 2026 ${m.cand} estava em mais de um item` : '',
      'Imagem 2027': IMG(p.id), 'Imagem 2026': q ? IMG(q.id) : '', 'Data/hora': m ? m.ts : ''
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [10,55,12,24,20,26,10,55,20,18,24,24,12,16,14,40,50,50,18].map(w => ({wch: w}));
  ws['!autofilter'] = {ref: ws['!ref']};
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Match 2027x2026');
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  XLSX.writeFile(wb, `Match_Capas_2027x2026_${stamp}.xlsx`);
}
$('btnExport').addEventListener('click', exportXlsx);

// PDF com imagens (via impressão do navegador -> Salvar como PDF)
function pdfItems() {
  const w = $('pdfWhich').value;
  let L = w === 'filter' ? list().map(i => P27[i]) : P27.slice();
  if (w === 'match') L = L.filter(p => M[p.id] && M[p.id].id26);
  if (w === 'none') L = L.filter(p => !(M[p.id] && M[p.id].id26));
  if ($('pdfGroup').checked) L.sort((a, b) => gName(a.g).localeCompare(gName(b.g)) || a.id.localeCompare(b.id));
  return L;
}
const pdfUpd = () => { $('pdfCount').textContent = `${pdfItems().length} itens serão incluídos.`; };
$('mPdf').addEventListener('show.bs.modal', () => { $('pdfProg').classList.add('d-none'); $('pdfGo').disabled = false; pdfUpd(); });
$('pdfWhich').addEventListener('change', pdfUpd);
$('pdfGroup').addEventListener('change', pdfUpd);
$('pdfGo').addEventListener('click', async () => {
  const L = pdfItems(), byG = $('pdfGroup').checked, by26 = toMap(P26.map(q => [q.id, q]));
  const c = renderTop();
  const d = new Date();
  let html = `<div class="pr-head"><h1>Match de capas 2027 × 2026</h1>
    <div>${esc(d.toLocaleDateString('pt-BR'))} · ${L.length} itens · ${c.ok} aprovados · ${c.no} reprovados · ${c.rv} em revisão · ${c.pend} pendentes</div></div>`;
  let lastG = null;
  for (const p of L) {
    if (byG && p.g !== lastG) { html += `<div class="pr-grp">${esc(gName(p.g))}</div>`; lastG = p.g; }
    const m = M[p.id], st = stOf(p), q = m && m.id26 ? by26[m.id26] : null;
    const stTxt = st === 'ok' && !q ? 'Sem correspondente' : ST[st][0];
    html += `<div class="pr-row">
      <img src="${IMG(p.id)}" alt="">
      <div><div class="id">${esc(p.id)}</div><div class="ds">${esc(p.d)}</div></div>
      <div class="pr-arrow">→</div>
      ${q ? `<img src="${IMG(q.id)}" alt="">` : '<div class="pr-none">sem capa<br>2026</div>'}
      <div>${q ? `<div class="id">${esc(q.id)}</div><div class="ds">${esc(q.d)}</div><div class="ds">${esc(q.l)} · ${esc(q.lic)}</div>` : '<div class="ds">—</div>'}</div>
      <div class="pr-st pr-${ST[st][1].slice(3)}">${esc(stTxt)}</div></div>`;
  }
  $('printArea').innerHTML = html;
  // espera as imagens carregarem antes de imprimir
  const imgs = [...$('printArea').querySelectorAll('img')];
  $('pdfProg').classList.remove('d-none'); $('pdfGo').disabled = true;
  let done = 0;
  const tick = () => { done++; $('pdfBar').style.width = (done / imgs.length * 100) + '%'; $('pdfProgTxt').textContent = `Carregando imagens… ${done} de ${imgs.length}`; };
  await Promise.race([
    Promise.all(imgs.map(im => new Promise(res => {
      const fin = () => { tick(); res(); };
      if (im.complete && im.naturalWidth) return fin();
      im.onload = fin; im.onerror = () => { im.onerror = null; im.src = NOIMG; fin(); };
    }))),
    new Promise(res => setTimeout(res, 60000))
  ]);
  $('pdfProgTxt').textContent = 'Pronto! Abrindo a impressão…';
  bootstrap.Modal.getInstance($('mPdf')).hide();
  setTimeout(() => { try { window.print(); } catch(e) { say('Não foi possível abrir a impressão'); } }, 400);
});
$('btnExport2').addEventListener('click', exportXlsx);
