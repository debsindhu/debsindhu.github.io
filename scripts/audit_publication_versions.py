#!/usr/bin/env python3
"""Offline bibliographic review. Never silently deletes rows or sums citations."""
import argparse,json,re,unicodedata
from pathlib import Path
from collections import defaultdict,Counter
from urllib.parse import unquote
ROOT=Path(__file__).resolve().parents[1]
def key(value):
    return ''.join(c for c in unicodedata.normalize('NFKC',str(value or '')).casefold() if c.isalnum())
def doi_key(value):
    value=unquote(str(value or '')).strip().casefold()
    value=re.sub(r'^(https?://(?:dx\.)?doi\.org/|doi:\s*)','',value)
    return value if re.fullmatch(r'10\.\d{4,9}/\S+',value) else ''
def audit(rows):
    title_groups=defaultdict(list);doi_groups=defaultdict(list);exact=defaultdict(list)
    for i,row in enumerate(rows):
        title=key(row.get('title'))
        if title:title_groups[title].append(i)
        ident=doi_key(row.get('doi') or row.get('url'))
        if ident:doi_groups[ident].append(i)
        exact[json.dumps(row,sort_keys=True,ensure_ascii=False)].append(i)
    def groups(bank):
        return [{'records':[{'index':i,'title':rows[i].get('title'),'year':rows[i].get('year'),'type':rows[i].get('type'),'venue':rows[i].get('venue'),'citations':rows[i].get('citations'),'doi':rows[i].get('doi')} for i in ids]} for ids in bank.values() if len(ids)>1]
    return {'record_count':len(rows),'normalized_title_count':len(title_groups),'types':dict(Counter(row.get('type') or 'Unspecified' for row in rows)), 'same_title_review':groups(title_groups),'same_doi_review':groups(doi_groups),'identical_record_review':groups(exact),'note':'Review title and DOI matches manually, including preprint/journal versions. No citations are added across versions. No records are removed.'}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('input',type=Path,nargs='?',default=ROOT/'data/publications.json');p.add_argument('--output',type=Path);a=p.parse_args()
    raw=json.loads(a.input.read_text());rows=raw if isinstance(raw,list) else raw['publications'];report=json.dumps(audit(rows),ensure_ascii=False,indent=2)
    if a.output:
        if a.output.resolve()==a.input.resolve():p.error('Choose a separate audit output.')
        a.output.write_text(report+'\n')
    else:print(report)
if __name__=='__main__':main()
