#!/usr/bin/env python3
"""Source-aware publications updater. Offline by default; no scraping of Scholar."""
import argparse, csv, json, os, tempfile, urllib.request, urllib.parse, unicodedata, re
from datetime import date
from pathlib import Path
from collections import Counter
from audit_publication_versions import audit as audit_versions
from assign_publication_themes import assign as assign_themes, RULES as THEME_RULES
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/publications.json'
RULES=ROOT/'data/domain_rules.json'
AUTHOR='A5032222900'
ORCID='0000-0001-7770-9091'
SOURCES=('legacy','google_scholar','openalex')
METRICS=('citations','h_index','i10_index','publication_count')
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKC',str(s or '')).casefold() if c.isalnum())
def doi(s):
    return re.sub(r'^(https?://(dx\.)?doi\.org/|doi:\s*)','',str(s or '').strip().lower())
def oid(s):
    return str(s or '').rstrip('/').split('/')[-1]
def count(v):
    if v is None or v=='': return None
    if isinstance(v,bool) or not re.fullmatch(r'\d+',str(v)): raise ValueError(f'Invalid nonnegative citation count: {v!r}')
    return int(v)
def classify(title, existing=()):
    if isinstance(existing,str): existing=[existing]
    tags=list(dict.fromkeys([*existing,*(d for d,words in json.loads(RULES.read_text()).items() if any(k.casefold() in title.casefold() for k in words))]))
    return [t for t in tags if t.lower()!='other'] or ['Other']
def stats(rows,source):
    vals=sorted((p['citation_counts'][source] for p in rows if p['citation_counts'][source] is not None),reverse=True)
    return dict(covered_records=len(vals),loaded_records=len(rows),record_sum=sum(vals) if vals else None,record_h_index=sum(v>=i for i,v in enumerate(vals,1)) if vals else None,record_i10_index=sum(v>=10 for v in vals) if vals else None)
def migrate(db):
    if not isinstance(db,dict) or not isinstance(db.get('publications'),list): raise ValueError('Expected object with publications array')
    p=db.setdefault('profile',{})
    sources=p.setdefault('sources',{})
    if 'legacy' not in sources:
        sources['legacy']={**{k:count(p.get(k)) for k in METRICS},'as_of':p.get('last_updated'),'status':'Supplied legacy summary; provenance unverified','url':p.get('scholar_url')}
    sources.setdefault('google_scholar',{'status':'Unavailable: no verified Scholar snapshot','url':p.get('scholar_url')})
    sources.setdefault('openalex',{'status':'Unavailable: no OpenAlex snapshot','url':'https://openalex.org/'+AUTHOR})
    for row in db['publications']:
        if not isinstance(row,dict) or not isinstance(row.get('title'),str) or not row['title'].strip(): raise ValueError('Publication needs title')
        cc=row.setdefault('citation_counts',{})
        if 'legacy' not in cc: cc['legacy']=count(row.get('citations'))
        for source in SOURCES: cc[source]=count(cc.get(source))
        row['domains']=classify(row['title'],row.get('domains') or row.get('topics') or [])
    db['schema_version']=2
    return db
def candidates(rows,work,source):
    d=doi(work.get('doi')); a=oid(work.get('openalex_id')); g=work.get('scholar_id')
    for key,value,fn in [('doi',d,doi),('openalex_id',a,oid),('scholar_id',g,lambda x:x)]:
        if value:
            hits=[p for p in rows if fn(p.get(key))==value]
            if hits: return hits,'identifier'
    hits=[p for p in rows if norm(p['title'])==norm(work['title']) and str(p.get('year') or '')==str(work.get('year') or '')]
    if len(hits)>1:
        for field in ('venue','type'):
            found=[p for p in hits if norm(work.get(field)) and norm(p.get(field))==norm(work[field])]
            if found: hits=found
    # Never match a known conflicting DOI or provider ID.
    hits=[p for p in hits if not (d and doi(p.get('doi')) and doi(p['doi'])!=d) and not (a and oid(p.get('openalex_id')) and oid(p['openalex_id'])!=a) and not (g and p.get('scholar_id') and p['scholar_id']!=g)]
    return hits,'title/year'
def merge(db,source,snapshot,add_new=False):
    if not isinstance(snapshot.get('profile'),dict) or not isinstance(snapshot.get('publications'),list): raise ValueError('Snapshot requires profile and publications')
    prof=dict(snapshot['profile'])
    for k in METRICS: prof[k]=count(prof.get(k))
    prof.setdefault('status','User-supplied snapshot; not independently verified')
    prof['complete_works']=bool(snapshot.get('complete_works',False))
    if prof.get('as_of'): date.fromisoformat(prof['as_of'])
    if not prof.get('as_of') and not prof.get('observed_on'): raise ValueError('Snapshot requires as_of or observed_on date')
    if prof.get('observed_on'): date.fromisoformat(prof['observed_on'])
    rows=db['publications']; results=[]; used=set()
    # Only reset source rows if explicit complete; a partial import leaves prior observations intact.
    if prof['complete_works']:
        for p in rows: p['citation_counts'][source]=None
    for w in snapshot['publications']:
        if not isinstance(w.get('title'),str) or not w['title'].strip(): raise ValueError('Snapshot work missing title')
        v=count(w.get('citations')); hits,method=candidates(rows,w,source)
        result={'source':source,'title':w['title'],'year':w.get('year'),'source_citations':v,'match_method':method}
        if len(hits)==1 and id(hits[0]) not in used:
            p=hits[0]; used.add(id(p)); p['citation_counts'][source]=v
            p.setdefault('citation_dates',{})[source]=prof.get('as_of') or prof.get('observed_on')
            for field in ('doi','openalex_id','scholar_id','url','authors','venue','type','year'):
                if w.get(field) and not p.get(field): p[field]=w[field]
            p['domains']=classify(p['title'],p.get('domains',[]))
            result.update(status='matched',legacy_citations=p['citation_counts']['legacy'],matched_title=p['title'])
        elif not hits and add_new and (w.get('openalex_id') or w.get('scholar_id') or w.get('doi')):
            p={k:v for k,v in w.items() if k!='citations'}; p.update(citations=None,citation_counts={k:None for k in SOURCES},citation_dates={source:prof.get('as_of') or prof.get('observed_on')},domains=classify(w['title'],w.get('domains',[])))
            p['citation_counts'][source]=v;rows.append(p);used.add(id(p));result['status']='added; review authorship'
        else: result['status']='ambiguous; review' if hits else 'unmatched candidate; review'
        results.append(result)
    db['profile']['sources'][source]=prof
    db.setdefault('reconciliation',{})[source]=results
    return results
def request(path,query=None):
    params=dict(query or {})
    if os.environ.get('OPENALEX_API_KEY'): params['api_key']=os.environ['OPENALEX_API_KEY']
    url='https://api.openalex.org/'+path+'?'+urllib.parse.urlencode(params)
    req=urllib.request.Request(url,headers={'User-Agent':'Debsindhu-publications/3.0'})
    with urllib.request.urlopen(req,timeout=60) as r: return json.load(r)
def fetch_openalex():
    a=request('authors/'+AUTHOR)
    if oid(a.get('id'))!=AUTHOR or not str(a.get('orcid') or '').endswith(ORCID): raise RuntimeError('Author identity/ORCID mismatch')
    cursor='*'; seen=set(); works=[]; ids=set(); total=None
    while cursor:
        if cursor in seen: raise RuntimeError('Repeated OpenAlex cursor; no file written')
        seen.add(cursor); response=request('works',{'filter':'author.id:'+AUTHOR,'per-page':200,'cursor':cursor})
        meta=response['meta']; n=meta.get('count')
        if total is None: total=n
        if n!=total: raise RuntimeError('OpenAlex count changed during paging')
        for w in response['results']:
            wid=oid(w.get('id'))
            if not wid or wid in ids: raise RuntimeError('Missing or duplicate OpenAlex work ID')
            ids.add(wid)
            if not w.get('title'): raise RuntimeError('OpenAlex work lacks a title; review response')
            loc=w.get('primary_location') or {}
            works.append(dict(title=w['title'],year=w.get('publication_year'),citations=w.get('cited_by_count'),doi=w.get('doi'),openalex_id=wid,url=w['id'],authors=', '.join(z['author']['display_name'] for z in w.get('authorships',[]) if z.get('author',{}).get('display_name')),venue=(loc.get('source') or {}).get('display_name'),type=w.get('type')))
        cursor=meta.get('next_cursor') if response['results'] else None
    if not works or len(works)!=total: raise RuntimeError(f'Incomplete work list ({len(works)} of {total}); no file written')
    s=a.get('summary_stats') or {}
    return {'profile':dict(citations=a.get('cited_by_count'),h_index=s.get('h_index'),i10_index=s.get('i10_index'),publication_count=a.get('works_count'),as_of=str(date.today()),status='OpenAlex API author snapshot',url=a['id'],citations_by_year={str(y['year']):y['cited_by_count'] for y in a.get('counts_by_year',[])},works_query_count=total),'publications':works,'complete_works':True}
def finalize(db):
    for source in SOURCES: db['profile']['sources'][source]['record_statistics']=stats(db['publications'],source)
    groups=Counter(norm(p['title']) for p in db['publications'])
    db['audit']={'repeated_title_groups':sum(v>1 for v in groups.values()),'repeated_title_extra_rows':sum(v-1 for v in groups.values() if v>1),'note':'Rows and source profile totals are different universes. Repeated titles may represent distinct versions; do not sum sources or merge automatically.'}
    for p in db['publications']: p['review_repeated_title']=groups[norm(p['title'])]>1
    assign_themes(db,json.loads(THEME_RULES.read_text()))
    db['audit']['version_review']=audit_versions(db['publications'])
    return db
def write_json(path,d):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('w',dir=path.parent,delete=False,encoding='utf-8') as f:
        json.dump(d,f,indent=2,ensure_ascii=False);f.write('\n');name=f.name
    os.replace(name,path)
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--input',type=Path,default=OUT);ap.add_argument('--output',type=Path,default=OUT)
    ap.add_argument('--classify-only',action='store_true',help='Offline migration and classifications (default)')
    ap.add_argument('--openalex-refresh',action='store_true');ap.add_argument('--openalex-snapshot',type=Path);ap.add_argument('--scholar-snapshot',type=Path)
    ap.add_argument('--add-new',action='store_true',help='Append unmatched provider records with stable IDs for review')
    ap.add_argument('--write',action='store_true',help='Without this flag, dry run')
    a=ap.parse_args()
    if a.openalex_refresh and a.openalex_snapshot: ap.error('Choose one OpenAlex source')
    db=migrate(json.loads(a.input.read_text()))
    for source,snapshot in [('openalex',fetch_openalex() if a.openalex_refresh else json.loads(a.openalex_snapshot.read_text()) if a.openalex_snapshot else None),('google_scholar',json.loads(a.scholar_snapshot.read_text()) if a.scholar_snapshot else None)]:
        if snapshot: merge(db,source,snapshot,a.add_new)
    finalize(db)
    print(json.dumps({s:p.get('record_statistics') for s,p in db['profile']['sources'].items()},indent=2))
    if a.write: write_json(a.output,db)
if __name__=='__main__': main()
