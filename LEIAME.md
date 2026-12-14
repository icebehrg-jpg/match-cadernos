cd# Match de capas 2027 × 2026

Tela para atribuir a cada caderno/agenda 2027 a capa equivalente de 2026, revisar as sugestões e exportar o resultado em Excel ou PDF.

## Como abrir

Dê dois cliques em `index.html` para abrir no Google Chrome.

- **Foco** (`index.html`): um item por vez, com a sugestão lado a lado e as alternativas.
- **Lista** (`lista/`): todos os itens em linhas, com ações rápidas, carregados conforme a rolagem.

Os botões Foco e Lista no topo trocam de página e mantêm os filtros. As duas páginas podem ficar abertas em abas diferentes: o que você faz numa aparece na outra. Precisa de internet só para as fotos da Kalunga e as bibliotecas (Bootstrap e SheetJS).

O progresso fica salvo no próprio Chrome. Para levar para outro computador, exporte o Excel e gere os dados de novo com ele (veja abaixo).

## Estrutura

```
index.html              estrutura da tela (topo, filtros, modais), modo Foco
lista/index.html        modo Lista (gerado a partir do index.html, não editar à mão)
css/estilo.css          visual
js/dados.js             produtos 2027 e 2026, sugestões e progresso importado (gerado, não editar à mão)
js/util.js              funções utilitárias, nomes dos grupos, endereço das fotos
js/estado.js            progresso salvo no navegador e regra "cada 2026 só uma vez"
js/filtros.js           filtros do topo, contadores, abas Com/Sem match, troca Foco/Lista
js/tela-foco.js         modo Foco: item lado a lado com a sugestão, alternativas, fila, atalhos
js/tela-lista.js        modo Lista: linhas com ações rápidas, carregadas conforme a rolagem
js/acoes.js             aprovar, reprovar, revisar, desfazer, aprovar em lote
js/exportar.js          Excel (.xlsx) e PDF com imagens
js/app.js               inicialização
ferramentas/gerar_dados.py   lê as planilhas e gera js/dados.js e lista/index.html
.github/workflows/      automação do GitHub que roda o gerador quando uma planilha muda
planilhas/              planilhas de entrada
```

Os arquivos `.js` são carregados nessa ordem pelo `index.html` e compartilham as mesmas variáveis. O código evita recursos muito novos do JavaScript (como `??` e `?.`) para rodar também em versões mais antigas do Chrome.

## Atualizar os dados

1. Coloque as planilhas em `planilhas/` com estes nomes:
   - `produtos_2027.xlsx`: coluna A com "ID - descrição"
   - `produtos_2027_complemento.txt` (opcional): mais produtos 2027, um "ID - descrição" por linha
   - `produtos_2026.xlsx`: colunas ID, descrição, linha, licença
   - `progresso.xlsx` (opcional): o último Excel exportado pela tela, que vira o ponto de partida
2. Rode `pip install openpyxl` (só na primeira vez) e depois `python ferramentas/gerar_dados.py`.
   Se o projeto estiver no GitHub, basta enviar a planilha: a automação faz este passo sozinha (veja abaixo).
3. Abra o `index.html`. Se o Chrome mostrar o progresso antigo, use **Ações → Voltar ao progresso do Excel**.

## Como as sugestões são escolhidas

1. **Mesmo produto:** mesmo ID ou mesmo código de fornecedor nos dois anos (100%).
2. **Mesmo grupo e mesmo tema:** por exemplo, 1x1 Barbie com 1x1 Barbie (85% a 100%). Quando há vários do mesmo grupo e tema, os pares seguem a ordem do código do fornecedor.
3. Fora disso, a sugestão é **"sem correspondente"**. As alternativas aparecem separadas: mesmo tema em outro produto, e mesmo produto em outro tema.

Cada produto 2026 só pode ser usado uma vez. Ao aprovar, ele sai das sugestões dos outros itens.

## Git e GitHub

Tudo pode ir para o repositório: o projeto não tem servidor nem banco de dados, são só arquivos.

**Gerar os dados sozinho.** O arquivo `.github/workflows/gerar-dados.yml` roda o gerador sempre que algo em `planilhas/`, o `index.html` ou `ferramentas/` muda. Depois ele grava o `js/dados.js` e o `lista/index.html` atualizados no repositório. Para atualizar, troque a planilha, faça commit e push, e espere um ou dois minutos na aba **Actions**. Depois rode `git pull` para trazer os dados novos. Também dá para rodar a automação à mão pela aba Actions, em "Run workflow".

**Publicar como site (GitHub Pages).** Em *Settings → Pages*, escolha "Deploy from a branch", a branch principal e a pasta `/ (root)`. A tela fica em `https://<usuário>.github.io/<repositório>/`, e a lista em `.../<repositório>/lista/`.

**Atenção:**
- As planilhas e o `js/dados.js` têm a relação de produtos e o progresso do match. Num repositório **público**, ou com o Pages aberto, qualquer pessoa com o link vê tudo. Use um repositório **privado**. Para ter Pages em repositório privado, o GitHub exige plano pago.
- O progresso feito na tela fica salvo no navegador de cada pessoa, não no Git. Para consolidar, exporte o Excel, salve como `planilhas/progresso.xlsx` e faça commit.
- Cada endereço tem o seu próprio progresso salvo no navegador. Abrir pelo disco e abrir pelo site são dois progressos separados. Ao passar a usar o site, use **Ações → Voltar ao progresso do Excel** se precisar.
