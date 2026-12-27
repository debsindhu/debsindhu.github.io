"""Refresh MolGenix and CVAE publication lists from the site's sole publication JSON."""
import html, json, re
from collections import defaultdict
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
records = json.loads((ROOT / 'data/publications.json').read_text())['publications']
def name_matches(record, pattern):
    return bool(re.search(pattern, record.get('authors', ''), re.I))
def title_matches(record, pattern):
    return bool(re.search(pattern, record['title'], re.I))
def coauthored(record, pattern):
    return name_matches(record, pattern) and name_matches(record, r'\b(?:Debsindhu|D\.?)\s+Bhowmik\b')
MOL = r'\b(?:Andrew(?:\s+E\.?)?\s+Blanchard|A\.?\s*(?:E\.?\s*)?Blanchard|Pei\s+Zhang|Xiaobo\s+Lin|X\.?\s+Lin)\b'
CVAE = r'\b(?:Serena(?:\s+H\.?)?\s+Chen|S\.?\s*H\.?\s+Chen|Shozeb(?:\s+M\.?)?\s+Haider|S\.?\s*M\.?\s+Haider)\b'
mol = [p for p in records if coauthored(p,MOL) or title_matches(p,r'\bGANs?\b|\bMOLGENIX\b|generative adversarial|Leveraging Natural Language Processing and Generative Models in Molecular Chemistry')]
core = [p for p in records if title_matches(p,r'Deep Generative Model Driven Protein Folding|DeepDriveMD|Deep clustering of protein folding|Visual Analytics for Deep Embeddings|Identifying Metastable States of Protein Folding|Mechanism of glucocerebrosidase activation')]
collab = [p for p in records if coauthored(p,CVAE)]
def group_papers(papers):
    groups = defaultdict(list)
    for p in papers:
        groups[' '.join(p['title'].casefold().split())].append(p)
    return sorted(groups.values(), key=lambda g:-max(p.get('year',0) or 0 for p in g))
def links(groups):
    output = []
    for group in groups:
        p = group[0]
        title = p['title']
        year = p.get('year','')
        types = ' · '.join(dict.fromkeys(str(i.get('type','')).replace('-',' ') for i in group if i.get('type')))
        output.append(f'<a class="paper-link" href="/publications/?q={quote(title,safe="")}#publication-explorer">{html.escape(title)} <span>({year})</span><small class="platform-paper-meta">{html.escape(types)}</small></a>')
    return '\n'.join(output)
ACCEPTED_TITLE = "MOLGENIX: A Unified Framework Combining Language Models and Diffusion Models for Multi-Property Molecular Optimization"
ACCEPTED_AUTHORS = "Xiaobo Lin, Eric W. Lee, Sandra Davern, Logan T. Kearney, Amit K. Naskar, and Debsindhu Bhowmik"
ACCEPTED = (f'<div class="platform-accepted"><small>Accepted · IEEE Big Data 2026</small><strong>{ACCEPTED_TITLE}</strong><p>{ACCEPTED_AUTHORS}</p><p>Accepted for conference proceedings; bibliographic record pending in the publication dataset.</p></div>'
            if not any(p['title'].casefold().strip() == ACCEPTED_TITLE.casefold() for p in records) else '')
def detail(groups, intro, additional=None, accepted=""):
    result = f'<details class="platform-papers"><summary>Selected publications: methods and applications</summary><p class="platform-paper-note">{intro}</p>'
    if additional:
        result += '<h4>Methods in action: from conformational learning to real scientific applications</h4>'
    result += accepted + links(groups)
    if additional:
        result += '<h4>Implementation across diverse biological systems</h4><p class="platform-paper-note">From molecular motion to biological function, these studies demonstrate the application of CVAE-based methods to protein structure and dynamics, enzyme engineering, and multiscale modeling. They connect computational representations with real biological questions.</p>' + links(additional)
    return result + '</details>'
p=ROOT/'platforms.md'
s=p.read_text()
def replace_section(id,value):
    global s
    pattern=rf'(<article id="{id}"[^>]*>.*?)(<details class="platform-papers">.*?</details>)(.*?</article>)'
    s,n=re.subn(pattern,lambda m:m[1]+value+m[3],s,count=1,flags=re.S)
    assert n==1, id
mg=group_papers(mol)
cg=group_papers(core)
collab_keys={' '.join(p['title'].casefold().split()) for p in core}
ag=group_papers([p for p in collab if ' '.join(p['title'].casefold().split()) not in collab_keys])
replace_section('molgenix',detail(mg,'Research building blocks span adversarial generation, molecular language models, genetic algorithms, diffusion, property prediction and computational workflows. Same-title records are grouped; associated data and preprints remain discoverable in the publication explorer.',accepted=ACCEPTED))
replace_section('cvae',detail(cg,'Foundational work on learning the conformational landscape of biomolecules, detecting states and guiding simulations.',ag))
p.write_text(s)
print(f'MolGenix: {len(mol)} records, {len(mg)} distinct titles; CVAE: {len(core)} foundational + {len(collab)} collaboration records, {len(cg)+len(ag)} distinct titles')
