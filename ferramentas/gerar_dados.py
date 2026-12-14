"""
Gera js/dados.js para a tela de Match de capas 2027 x 2026.

Entradas (pasta planilhas/):
  produtos_2027.xlsx              coluna A: "ID - descrição" dos produtos 2027
  produtos_2027_complemento.txt   (opcional) mais produtos 2027, um "ID - descrição" por linha
  produtos_2026.xlsx              colunas: ID, descrição, linha, licença
  progresso.xlsx                  (opcional) último Excel exportado pela tela; vira o ponto de partida

Saídas: js/dados.js e lista/index.html (cópia do index.html aberta no modo Lista)

Uso:  python ferramentas/gerar_dados.py
"""
import collections, json, re, sys, unicodedata
from pathlib import Path
import openpyxl

BASE = Path(__file__).resolve().parent.parent
PLAN = BASE / 'planilhas'
F27 = PLAN / 'produtos_2027.xlsx'
NEW_F = PLAN / 'produtos_2027_complemento.txt'
F26 = PLAN / 'produtos_2026.xlsx'
SEED_F = PLAN / 'progresso.xlsx'
SAIDA = BASE / 'js' / 'dados.js'

def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    s = s.replace('&', ' e ')
    s = re.sub(r'[^a-z0-9/ ]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def pad(x):
    x = re.sub(r'\D', '', str(x))
    return x.zfill(6)

# ---------- theme aliases (normalized text regex -> canonical 2026 "Linha") ----------
ALIAS = [
    (r'\b(h ?kitty|hello kitty|hello kit) (e a|e am|am)', 'Hello Kitty e amigos'),
    (r'\b(h ?kitty|hello kitty|hello kit)\b', 'Hello Kitty'),
    (r'\b(h ?potter ch|hp charms|harry potter charms)', 'Harry Potter Charms'),
    (r'\b(h ?potter|hp pr|harry potter)\b', 'Harry Potter'),
    (r'\b(h aranha|homem aranha|spider man)', 'Homem Aranha'),
    (r'\b(melody|cinnamoroll|kuromi)\b', 'Hello Kitty e amigos'),
    (r'\bcapivara', 'Tendency Capivara'),
    (r'\bpanda\b', 'Tendency Panda'),
    (r'\bsereia\b', 'Tendency Sereia'),
    (r'\bcorin', 'Corinthians'),
    (r'\bmanch', 'Manchester City'),
    (r'\b(r ?madrid|real madr)', 'Real Madrid'),
    (r'\bp ?canina|patrulha canina', 'Patrulha Canina'),
    (r'\bric[k]? e morty', 'Rick e Morty'),
    (r'\b(m kombat|mortal komb)', 'Mortal Kombat'),
    (r'\b(m comics|marvel comics)', 'Marvel Comics'),
    (r'\b(m emoji|marvel emoji)', 'Marvel Emoji'),
    (r'\blib de exp|liberdade de expressao', 'Liberdade de Expressão'),
    (r'\b(im|img) e mens|imagem e mensagem', 'Imagem e Mensagem'),
    (r'\b(l tunes|looney tunes)', 'Looney Tunes'),
    (r'\bmeme man', 'Meme Maniacs'),
    (r'\bminnie cla', 'Minnie Clássica'),
    (r'\bminnie s', 'Minnie Style'),
    (r'\b(mon pets|monica pets)', 'Turma da Mônica Pets'),
    (r'\b(t monica|t da monica|turma da monica)', 'Turma da Mônica'),
    (r'\b(t titans|titans go)', 'Teen Titans Go'),
    (r'\btom e jerry', 'Tom e Jerry'),
    (r'\b(s wars|starwars|star wars)', 'Star Wars'),
    (r'\bbatman g', 'Batman Game'),
    (r'\bblack e wh', 'Black & White'),
    (r'\bbob esp', 'Bob Esponja'),
    (r'\bdisney cl', 'Disney Clássicos'),
    (r'\b(brf exe|brief exe)', 'Brief Executive'),
    (r'\b(brief|brf)\b', 'Brief'),
    (r'\bplayst', 'PlayStation'),
    (r'\bcorujinha', 'Corujinhas'),
    (r'\bsooth', 'Soothing'),
    (r'\bmickey ?100', 'Mickey Clássico'),
    (r'\bp\s?s\s?g\b', 'PSG'),
]

def theme_of(d, linhas_norm):
    n = norm(d)
    for rx, canon in ALIAS:
        if re.search(rx, n):
            return canon, True
    best = None
    for ln, orig in linhas_norm:
        if re.search(r'\b' + re.escape(ln) + r'\b', n):
            if not best or len(ln) > len(best[0]):
                best = (ln, orig)
    if best:
        return best[1], True
    return None, False

COLORS = [('preto', r'\b(preto|preta|pt|pto)\b'), ('rosa', r'\b(rosa|rs)\b'), ('azul', r'\b(azul|az)\b'),
          ('lilas', r'\b(lilas|lil|li)\b'), ('verde', r'\b(verde|vd)\b'), ('amarelo', r'\b(amarelo|am)\b'),
          ('branco', r'\b(branco|branc|bco|bc|br)\b'), ('cinza', r'\b(cinza|cz)\b'), ('vermelho', r'\b(vermelho|vm|vrm)\b'),
          ('turquesa', r'\b(turquesa|turq|tq|tiffany)\b')]

def features(d):
    n = norm(d)
    f = {}
    if 'calendario' in n: t = 'CAL'
    elif 'planner' in n:
        t = 'PLN_COL' if 'colegial' in n else ('PLN_SEM' if 'semanal' in n else 'PLN_MES')
    elif 'agenda' in n:
        t = 'AG_PERM' if 'permanente' in n else 'AG_BOLSO' if 'bolso' in n else 'AG_COM' if 'comercial' in n else 'AG_DIA'
    elif 'refil' in n: t = 'REFIL_DISCO' if 'disco' in n else 'REFIL_MINI' if 'mini' in n else 'REFIL'
    elif 'fichario' in n or ' arg ' in f' {n} ' or 'argolado' in n or re.search(r'\bargo\b', n):
        t = 'MINI_ARG' if 'mini' in n else 'FICH'
    elif 'caderno' in n:
        if 'cartografia' in n or 'cartog' in n: t = 'CART'
        elif 'anotac' in n: t = 'ANOT'
        elif 'musica' in n: t = 'MUSICA'
        elif 'brochurao' in n: t = 'BROCH'
        elif 'executivo' in n: t = 'EXEC'
        elif 'colegial' in n: t = 'COLEG'
        elif 'coladas' in n and 'wire' not in n: t = 'COLADAS'
        elif '1/4' in n: t = 'QUARTO'
        elif 'colorir' in n: t = 'COLORIR'
        elif 'wire' in n: t = 'WIRE'
        elif 'costurado' in n: t = 'UNI_COST'
        else: t = 'UNI'
    else:
        t = 'OUTRO:' + (n.split(' ')[0] if n else '')
    f['t'] = t
    m = re.search(r'\b(\d+)x1\b', n); f['mat'] = m.group(1) if m else None
    m = re.search(r'\b(\d+) ?fls?\b', n); f['fls'] = m.group(1) if m else None
    f['esp'] = bool(re.search(r'\b(espiral|espi|esp)\b', n))
    f['cost'] = bool(re.search(r'\b(costurad[ao]|cost)\b', n))
    f['prem'] = bool(re.search(r'\b(premium|prem|pr)\b', n))
    f['cor'] = next((c for c, rx in COLORS if re.search(rx, n)), None)
    if t == 'UNI' and not f['mat']: f['mat'] = '1'
    return f

def group(f):
    t = f['t']
    if t == 'UNI': return 'UNI_' + (f['mat'] or '1')
    if t == 'QUARTO': return 'QUARTO_COST' if f['cost'] else 'QUARTO_ESP'
    return t

SOFT = [(r'palmeiras|conmebol|\blnf\b', 'Destra'), (r'moana', 'Disney')]

# ---------- leitura das planilhas ----------
ws = openpyxl.load_workbook(F26, data_only=True).active
p26 = []
for r in ws.iter_rows(min_row=2, values_only=True):
    if not r[0]: continue
    p26.append({'id': pad(r[0]), 'd': str(r[1] or '').strip(), 'l': str(r[2] or '').strip(), 'lic': str(r[3] or '').strip()})
linhas = sorted({p['l'] for p in p26 if p['l']}, key=len, reverse=True)
linhas_norm = [(norm(l), l) for l in linhas]
for p in p26: p['_f'] = features(p['d']); p['g'] = group(p['_f'])

ws = openpyxl.load_workbook(F27, data_only=True).active
p27 = []
for r in ws.iter_rows(min_row=2, values_only=True):
    v = r[0]
    if not v: continue
    m = re.match(r'\s*(\d+)\s*-\s*(.*)$', str(v))
    if not m: continue
    desc = re.sub(r'\s+(PT|UN|BT|CX|PC)\s+\d+\s+UN\s*$', '', m.group(2).strip())
    p27.append({'id': pad(m.group(1)), 'd': desc.strip(' .')})

_have = {p['id'] for p in p27}
for line in (NEW_F.read_text(encoding='utf-8').splitlines() if NEW_F.exists() else []):
    m = re.match(r'\s*(\d+)\s*-\s*(.*)$', line)
    if m and pad(m.group(1)) not in _have:
        p27.append({'id': pad(m.group(1)), 'd': m.group(2).strip().strip(' .'), 'nv': 1}); _have.add(pad(m.group(1)))

nothemes = 0
_lic = collections.defaultdict(collections.Counter)
for q in p26: _lic[q['l']][q['lic'].split('/')[0].strip()] += 1
LICFAM = {k: v.most_common(1)[0][0] for k, v in _lic.items()}
for p in p27:
    th, found = theme_of(re.split(r'\s\d{7}\b', p['d'])[0], linhas_norm)
    p['th'] = th or ''
    if not found: nothemes += 1
    f = features(p['d']); p['g'] = group(f)
    fam = lambda g: 'UNI' if g.startswith('UNI') or g == 'WIRE' else g.split('_')[0]
    def detail(b):
        x = 0
        if f['fls'] and f['fls'] == b['fls']: x += 5
        if f['esp'] == b['esp'] and f['cost'] == b['cost']: x += 3
        if f['prem'] == b['prem']: x += 3
        if f['cor'] and f['cor'] == b['cor']: x += 4
        elif f['cor'] or b['cor']: x -= 3
        return x
    lf = LICFAM.get(th)
    lastcode = lambda d: (re.findall(r'\b(\d{5,7})\s*$', d.strip()) or [None])[0]
    c27 = lastcode(p['d'])
    X = [(100, i) for i, q in enumerate(p26) if q['id'] == p['id'] or (c27 and len(c27) == 7 and lastcode(q['d']) == c27)]
    p['_X'] = X
    A, B, T, L = [], [], [], []   # A: mesmo grupo+tema | B: mesma família+tema | T: mesmo tema outro formato | L: mesmo grupo, outro tema
    for i, q in enumerate(p26):
        if any(i == xi for _, xi in X): continue
        qf, d = q['_f'], detail(q['_f'])
        same_th = found and q['l'] == th
        if same_th and q['g'] == p['g']: A.append((min(100, 85 + d), i))
        elif same_th and fam(q['g']) == fam(p['g']): B.append((min(84, 68 + d), i))
        elif same_th: T.append((min(50, 35 + d), i))
        elif q['g'] == p['g']:
            bonus = 10 if (lf and q['lic'].split('/')[0].strip() == lf) else 0
            if not found:
                for rx, l in SOFT:
                    if re.search(rx, norm(p['d'])) and q['lic'].startswith(l): bonus = 10
            L.append((min(45, 25 + bonus + d), i))
    for lst in (B, T, L): lst.sort(key=lambda x: -x[0])
    p['_A'] = A
    p['_rest'] = B[:6] + T[:8] + L[:10]

# pareamento em ordem dentro de cada (grupo, tema): 1º item 2027 -> 1º item 2026, etc. (pelo código do fornecedor)
code = lambda d: (re.findall(r'\b(\d{7})\b', d) or ['9999999'])[0]
buckets = collections.defaultdict(list)
for p in p27: buckets[(p['g'], p['th'])].append(p)
for key, items in buckets.items():
    items.sort(key=lambda p: (code(p['d']), p['id']))
    for k, p in enumerate(items):
        A = p['_A']
        order26 = sorted({i for _, i in A}, key=lambda i: (code(p26[i]['d']), p26[i]['id']))
        rank = {i: r for r, i in enumerate(order26)}
        A.sort(key=lambda x: (-x[0], abs(rank[x[1]] - k)))
        p['s'] = [[i, sc] for sc, i in p['_X'] + A[:10] + p['_rest']]
        if p['_X']: p['ex'] = 1   # mesmo produto (ID/código igual)
        del p['_A'], p['_rest'], p['_X']

for p in p26: del p['_f']
# ---------- progresso do usuário (último Excel exportado pela tela) ----------
ids26 = {q['id'] for q in p26}; ids27 = {p['id'] for p in p27}
seed = {}
if SEED_F.exists():
    allrows = list(openpyxl.load_workbook(SEED_F, data_only=True).active.iter_rows(values_only=True))
    H = {h: k for k, h in enumerate(allrows[0])}
    rows = [{h: r[k] for h, k in H.items()} for r in allrows[1:]]
    aprov = lambda r: str(r.get('Status') or '').startswith('Aprovado')
    uso = collections.Counter(pad(r['ID Produto 2026']) for r in rows if r.get('ID Produto 2026') and aprov(r))
    for r in rows:
        id27, st = pad(r['ID Produto 2027']), str(r.get('Status') or '')
        if id27 not in ids27 or st == 'Pendente': continue
        id26 = pad(r['ID Produto 2026']) if r.get('ID Produto 2026') else None
        sc = r.get('Aderência (%)'); sc = sc if isinstance(sc, (int, float)) else None
        base = {'score': sc, 'ts': str(r.get('Data/hora') or '')}
        if aprov(r) and id26 in ids26 and uso[id26] > 1:   # mesmo 2026 em dois itens: vai para revisão
            seed[id27] = dict(base, st='rv', id26=None, cand=id26, dup=True, origem='Duplicado')
        elif aprov(r) and id26 in ids26:
            seed[id27] = dict(base, st='ok', id26=id26, origem=r.get('Origem') or 'Aprovado')
        elif aprov(r):
            seed[id27] = dict(base, st='ok', id26=None, score=None, origem=r.get('Origem') or 'Sem correspondente')
        elif st.startswith('Reprovado'):
            seed[id27] = dict(base, st='no', id26=None, score=None, origem='Sugestão reprovada')
        elif st == 'Em revisão':
            seed[id27] = dict(base, st='rv', id26=None, score=None, origem='Revisar')

# ---------- grava js/dados.js (um produto por linha, fácil de conferir) ----------
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
linhas = ['// Gerado por ferramentas/gerar_dados.py — não editar à mão.', 'window.DADOS = {']
linhas.append('"p27": [\n' + ',\n'.join(dump(p) for p in p27) + '\n],')
linhas.append('"p26": [\n' + ',\n'.join(dump(q) for q in p26) + '\n],')
linhas.append('"seed": {\n' + ',\n'.join(f'{dump(k)}:{dump(v)}' for k, v in seed.items()) + '\n}')
linhas.append('};')
SAIDA.write_text('\n'.join(linhas) + '\n', encoding='utf-8')
st = collections.Counter(v['st'] for v in seed.values())
print(f'{len(p27)} produtos 2027 · {len(p26)} produtos 2026 · progresso importado: {dict(st)} · gravado em {SAIDA.relative_to(BASE)}')

# ---------- página /lista (mesma tela, aberta no modo Lista) ----------
# Gerada a partir do index.html para não manter duas cópias do HTML.
html = (BASE / 'index.html').read_text(encoding='utf-8')
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">', 1)
html = re.sub(r'<title>(.*?)</title>', r'<title>Lista · \1</title>', html, count=1)
html = html.replace('<script src="js/dados.js"></script>', "<script>window.MODO = 'lista';</script>\n<script src=\"js/dados.js\"></script>", 1)
html = html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Gerado por ferramentas/gerar_dados.py a partir do index.html — não editar à mão. -->', 1)
(BASE / 'lista').mkdir(exist_ok=True)
(BASE / 'lista' / 'index.html').write_text(html, encoding='utf-8')
print('página da lista gravada em lista/index.html')
