#!/usr/bin/env python3
"""Append new chat memories to world.json. Each memory stores a date, a theme, the source AI and a one-line summary (the chat title; generic for personal themes). Chat bodies are never stored.

Usage: python3 ingest.py world.json SOURCE PATH [PATH ...]
  SOURCE: chatgpt | perplexity | claude | claude-code | gemini | copilot | opencode | auto
          (auto guesses the AI from each file name)
  PATH:   a file or a folder (searched recursively) of any of:
            - .zip export (its conversations.json is used)
            - conversations.json from a ChatGPT export ("create_time", "title")
            - conversations.json from a Claude export ("created_at", "name")
            - a JSON list of {"date": "YYYY-MM-DD", "title": "..."}
            - .md/.txt files named YYYY-MM-DD_title...
            - a SQLite db with conversations(date, title)
Already-ingested items are skipped (the 'ids' list), so it is safe to re-run daily."""
import sys, os, re, json, sqlite3, datetime, hashlib, zipfile
RULES = [
 ('letters', r'love|poem|flirt|dating|romantic|letter|apology|relationship|wedding|goddess|beauty'),
 ('sanctuary', r'prayer|autis|health|ulcer|diabet|fitness|mental|self-care'),
 ('stadium', r'arsenal|football|ea fc|mlb'),
 ('arcade', r'gta|warframe|mod |mods|xbox|ps5|destiny|game|fivem'),
 ('colosseum', r'spider|batman|marvel|thor|anime|fiction|versus|movie'),
 ('academy', r'cv|job|role|salary|interview|ats|career|employ|course|apprentice|retail|warehouse'),
 ('tower', r'tiktok|video|youtube|reel'),
 ('harbour', r'flight|cruise|travel|visa|abroad|lagos|qatar'),
 ('atelier', r'design|cover|portrait|wallpaper|render|logo|prompt|3d|poster|image'),
 ('market', r'invest|dividend|stock|trading|budget|bank|gbp|price|cost|money|crypto|business'),
 ('workshop', r'fix|setup|wifi|vpn|pc|tv|keyboard|headphone|phone|install|api|claude|code|app|build|deploy'),
]
SOURCES = ['chatgpt', 'perplexity', 'claude-code', 'claude', 'gemini', 'copilot', 'opencode']
GEN = {'letters': 'Personal writing', 'sanctuary': 'Faith, health or rest question'}
def norm(t): return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', '', t.lower())).strip()
def clean(t):
    t = re.sub(r'[\w.+-]+@[\w-]+\.[\w.]+', '', t); t = re.sub(r'\+?\d[\d ()-]{6,}\d', '', t); t = re.sub(r'^\d+\.\s*', '', t).strip()
    return t[:80].strip()
def theme(t):
    t = t.lower()
    for k, rx in RULES:
        if re.search(rx, t): return k
    return 'commons'
def guess(name):
    n = name.lower().replace('_', '-').replace(' ', '-')
    for s in SOURCES:
        if s in n: return s
    return 'chatgpt'
def day(v):
    if isinstance(v, (int, float)): return datetime.datetime.fromtimestamp(v, datetime.timezone.utc).date().isoformat()
    return str(v)[:10]
def from_json(data):
    for r in data:
        if not isinstance(r, dict): continue
        d = r.get('date') or r.get('create_time') or r.get('created_at') or r.get('createTime')
        t = r.get('title') or r.get('name') or ''
        if d: yield day(d), t
def items(path):
    if os.path.isdir(path):
        for root, _, files in os.walk(path):
            for f in sorted(files):
                yield from items_file(os.path.join(root, f))
    else:
        yield from items_file(path)
def items_file(p):
    for d, t in raw_items(p): yield d, t, p
def raw_items(p):
    f = os.path.basename(p)
    if p.endswith('.zip'):
        with zipfile.ZipFile(p) as z:
            for n in z.namelist():
                if n.endswith('conversations.json'):
                    yield from from_json(json.loads(z.read(n)))
    elif p.endswith('.json'):
        yield from from_json(json.load(open(p, encoding='utf-8')))
    elif p.endswith(('.md', '.txt')):
        m = re.match(r'(\d{4}-\d{2}-\d{2})[_ -](.*)', f)
        if m: yield m.group(1), os.path.splitext(m.group(2))[0].replace('-', ' ').replace('_', ' ')
    elif p.endswith(('.db', '.sqlite')):
        for d, t in sqlite3.connect('file:%s?mode=ro' % p, uri=True).execute('select date,title from conversations'): yield d, t
def main():
    wf, src, paths = sys.argv[1], sys.argv[2], sys.argv[3:]
    w = json.load(open(wf)); base = datetime.date.fromisoformat(w['base']); seen = set(w.setdefault('ids', []))
    added = {}
    hmap = {}
    for m in w['memories']:
        if m.get('h'): hmap.setdefault(m['h'], []).append(m['d'])
    for p in paths:
        for d, t, fp in items(p):
            s = guess(fp) if src == 'auto' else src
            h = hashlib.sha1((s + d + t).encode()).hexdigest()[:12]
            if h in seen: continue
            dn = (datetime.date.fromisoformat(d) - base).days
            hh = hashlib.sha1((s + norm(t)).encode()).hexdigest()[:10]
            if any(abs(dn - x) <= 2 for x in hmap.get(hh, [])): seen.add(h); w['ids'].append(h); continue
            k = theme(t)
            w['memories'].append({'d': dn, 'k': k, 's': s, 't': GEN.get(k) or clean(t), 'h': hh}); hmap.setdefault(hh, []).append(dn); w['ids'].append(h); seen.add(h); added[s] = added.get(s, 0) + 1
    w['memories'].sort(key=lambda m: m['d'])
    for s in added: w['sources'].setdefault(s, s.title())
    json.dump(w, open(wf, 'w'), separators=(',', ':'))
    print('added', sum(added.values()), 'memories', added, '; total', len(w['memories']))
main()
