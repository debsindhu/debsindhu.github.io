#!/usr/bin/env python3
"""Add research theme IDs without changing citation values or other metadata."""
import argparse, json, re, unicodedata
from pathlib import Path
from collections import Counter
RULES = Path(__file__).resolve().parents[1]/'data/theme_rules.json'
def normalize(s):
    return unicodedata.normalize('NFKC', str(s or '')).lower()
def title_key(s):
    return re.sub('[^a-z0-9]+','',normalize(s))
def classify(row, rules):
    defs=rules['themes']; ids=[x['id'] for x in defs]
    aliases={normalize(v):t['id'] for t in defs for v in (t['id'],t['label'])}
    given=row.get('themes',[])
    if isinstance(given,str):given=re.split(r'[,;|]',given)
    if isinstance(given,list):
        explicit={aliases.get(normalize(v).strip()) for v in given}
        if explicit.intersection(ids):
            return [x for x in ids if x in explicit],row.get('theme_assignment','explicit')
    known=rules['title_overrides'].get(title_key(row.get('title')))
    if known:return [x for x in ids if x in known],'reviewed-title'
    fields=[]
    for k in ('title','abstract','keywords','methods'):
        v=row.get(k)
        if isinstance(v,str):fields.append(v)
        elif isinstance(v,list):fields.extend(x for x in v if isinstance(x,str))
    corpus=normalize(' '.join(fields))
    found=[t['id'] for t in defs if any(re.search(k,corpus,re.ASCII) for k in t['keywords'])]
    return found,'automatic' if found else 'needs-review'
def assign(raw,rules):
    rows=raw if isinstance(raw,list) else raw['publications']
    for row in rows:
        if not isinstance(row,dict) or not str(row.get('title','')).strip():raise ValueError('Every publication needs a title')
        row['themes'],row['theme_assignment']=classify(row,rules)
    return rows
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('input',type=Path)
    p.add_argument('output',type=Path,help='Write a separate JSON file; citation fields and row count are preserved.')
    p.add_argument('--rules',type=Path,default=RULES)
    a=p.parse_args()
    if a.input.resolve()==a.output.resolve():p.error('Choose a separate output file to preserve the original.')
    raw=json.loads(a.input.read_text(encoding='utf-8'));rules=json.loads(a.rules.read_text(encoding='utf-8'))
    rows=assign(raw,rules);a.output.write_text(json.dumps(raw,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('Records:',len(rows),'Theme counts:',dict(Counter(t for row in rows for t in row['themes'])))
    for row in rows:
        if not row['themes']:print('REVIEW:',row['title'])
if __name__=='__main__':main()
