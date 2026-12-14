// app.js — Inicialização: desenha a tela conforme o modo escolhido.
'use strict';

function render() {
  renderTop();
  $('viewFocus').classList.toggle('d-none', VIEW !== 'focus');
  $('viewList').classList.toggle('d-none', VIEW !== 'list');
  if (VIEW === 'list') renderList(); else { renderFocus(); renderQueue(); }
}

// index.html#item-123456 abre direto esse item (usado pelo botão "abrir" da Lista)
function abrirItemDoEndereco() {
  const m = /^#item-(\d+)$/.exec(location.hash);
  if (!m || VIEW !== 'focus') return;
  const i = P27.findIndex(p => p.id === m[1]);
  if (i < 0) return;
  F.st = 'all'; mostrarFiltros(); cur = i; showAlts = true;
}
abrirItemDoEndereco();
window.addEventListener('hashchange', () => { abrirItemDoEndereco(); render(); window.scrollTo({top: 0}); });
render();
