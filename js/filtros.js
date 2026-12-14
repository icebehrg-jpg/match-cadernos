// filtros.js — Filtros do topo, contadores, abas Com/Sem match e troca entre modo Foco e Lista.
'use strict';

// filtros
const F = {st:'pend', g:'', th:'', cf:'', q:'', res:'', nv:false};
// cada modo é uma página: index.html (Foco) e lista/index.html (Lista), que define window.MODO = 'lista'
const VIEW = window.MODO === 'lista' ? 'list' : 'focus';
let cur = -1, page = 0, showAlts = null, lastUndo = null;
const PER = 48;

const groupsUsed = [...new Set(P27.map(p => p.g))].sort((a,b) => gName(a).localeCompare(gName(b)));
$('fGroup').innerHTML += groupsUsed.map(g => `<option value="${esc(g)}">${esc(gName(g))} (${P27.filter(p=>p.g===g).length})</option>`).join('');
const themes = [...new Set(P27.map(p => p.th || '— sem tema 2026 —'))].sort();
$('fTheme').innerHTML += themes.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('');

// produto 2026 que aparece hoje para o item (aprovado, ou sugestão se ainda está aberto)
function cur26(p) {
  const m = M[p.id];
  if (m && m.id26) return IDX26[m.id26];
  if (m && (m.st === 'ok' || m.st === 'no')) return null;
  const pr = prop(p); return pr ? pr.i : null;
}
function matches(p, ignoreSt, ignoreRes) {
  if (!ignoreRes && F.res === 'com' && cur26(p) == null) return false;
  if (!ignoreRes && F.res === 'sem' && cur26(p) != null) return false;
  if (F.nv && !p.nv) return false;
  if (!ignoreSt && F.st !== 'all' && stOf(p) !== F.st) return false;
  if (F.g && p.g !== F.g) return false;
  if (F.th && (p.th || '— sem tema 2026 —') !== F.th) return false;
  if (F.cf === 'sempar') { if (prop(p)) return false; }
  else if (F.cf && (!prop(p) || conf(prop(p).score) !== F.cf)) return false;
  if (F.q) { const q = norm(F.q); if (!p.id.includes(q) && !norm(p.d).includes(q)) return false; }
  return true;
}
const list = () => P27.map((p, i) => i).filter(i => matches(P27[i]));
// os filtros acompanham a troca entre Foco e Lista (ficam guardados enquanto a aba estiver aberta)
const KEY_FILTROS = KEY + '_filtros';
let filtrosSalvos = null;
try { filtrosSalvos = JSON.parse(sessionStorage.getItem(KEY_FILTROS) || 'null'); } catch(e) {}
if (filtrosSalvos) Object.assign(F, filtrosSalvos);
else if (!P27.some(p => stOf(p) === 'pend')) F.st = 'all';
// deixa os controles do topo iguais ao estado dos filtros
function mostrarFiltros() {
  const radio = (nome, valor) => { const r = document.querySelector(`input[name="${nome}"][value="${valor}"]`); if (r) r.checked = true; };
  radio('st', F.st); radio('res', F.res);
  $('fGroup').value = F.g; $('fTheme').value = F.th; $('fConf').value = F.cf; $('fQ').value = F.q; $('fNew').checked = F.nv;
}
mostrarFiltros();

function renderTop() {
  const c = {ok:0, no:0, rv:0, pend:0};
  P27.forEach(p => c[stOf(p)]++);
  const N = P27.length, pct = x => (x / N * 100) + '%';
  $('kOk').textContent = c.ok; $('kNo').textContent = c.no; $('kRv').textContent = c.rv; $('kPend').textContent = c.pend;
  $('pOk').style.width = pct(c.ok); $('pNo').style.width = pct(c.no); $('pRv').style.width = pct(c.rv);
  $('pPct').textContent = Math.round((N - c.pend) / N * 100) + '% avaliado';
  const fc = {all:0, ok:0, no:0, rv:0, pend:0};
  P27.forEach(p => { if (matches(p, true)) { fc.all++; fc[stOf(p)]++; } });
  document.querySelectorAll('[data-n]').forEach(e => e.textContent = fc[e.dataset.n]);
  const rc = {all:0, com:0, sem:0, nv:P27.filter(p => p.nv).length};
  P27.forEach(p => { if (matches(p, false, true)) { rc.all++; rc[cur26(p) == null ? 'sem' : 'com']++; } });
  document.querySelectorAll('[data-r]').forEach(e => e.textContent = rc[e.dataset.r]);
  return c;
}

// links Foco / Lista: em servidor (ex.: GitHub Pages) usam endereços limpos (/ e /lista/);
// abrindo direto do disco precisam apontar para o index.html de cada pasta
const ARQUIVO = location.protocol === 'file:';
// (a página da lista tem <base href="../">, então os endereços abaixo valem a partir da raiz nas duas páginas)
const URL_FOCO = ARQUIVO ? 'index.html' : './';
const URL_LISTA = ARQUIVO ? 'lista/index.html' : 'lista/';
$('lnkFoco').href = URL_FOCO;
$('lnkLista').href = URL_LISTA;
$(VIEW === 'list' ? 'lnkLista' : 'lnkFoco').classList.add('active');
$('fRes').addEventListener('change', e => { F.res = e.target.value; onFilter(); });
$('fNew').addEventListener('change', e => { F.nv = e.target.checked; onFilter(); });

// no celular os filtros ficam recolhidos: o botão "Filtros" mostra quantos estão ativos
const NOME_ST = {all: 'Todos', pend: 'Pendentes', ok: 'Aprovados', no: 'Reprovados', rv: 'Em revisão'};
function contarFiltros() {
  const ativos = [F.res, F.nv, F.g, F.th, F.cf, F.q].filter(Boolean).length + (F.st !== 'all' ? 1 : 0);
  $('fCount').textContent = ativos; $('fCount').classList.toggle('d-none', !ativos);
  const partes = [NOME_ST[F.st]];
  if (F.res) partes.push(F.res === 'com' ? 'Com match' : 'Sem match');
  if (F.nv) partes.push('Só os novos');
  if (F.g) partes.push(gName(F.g));
  if (F.th) partes.push(F.th);
  if (F.q) partes.push('"' + F.q + '"');
  $('fResumo').textContent = partes.join(' · ');
}
contarFiltros();

// os contadores do topo (aprovados, reprovados...) levam direto ao filtro de status
document.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => {
  F.st = b.dataset.ir; mostrarFiltros(); onFilter();
}));

const onFilter = () => {
  contarFiltros();
  try { sessionStorage.setItem(KEY_FILTROS, JSON.stringify(F)); } catch(e) {}
  page = 0; cur = -1; showAlts = null; lShown = LSTEP; render();
};
$('fStatus').addEventListener('change', e => { F.st = e.target.value; onFilter(); });
$('fGroup').addEventListener('change', e => { F.g = e.target.value; onFilter(); });
$('fTheme').addEventListener('change', e => { F.th = e.target.value; onFilter(); });
$('fConf').addEventListener('change', e => { F.cf = e.target.value; onFilter(); });
let qt; $('fQ').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value; onFilter(); }, 200); });
$('fClear').addEventListener('click', () => { Object.assign(F, {g:'', th:'', cf:'', q:'', res:'', nv:false}); $('fGroup').value = $('fTheme').value = $('fConf').value = $('fQ').value = ''; $('r0').checked = true; $('fNew').checked = false; onFilter(); });
