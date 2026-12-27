import sys, unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import update_publications as u
class TestUpdate(unittest.TestCase):
    def base(self):
        return u.migrate({'profile':{'citations':100},'publications':[{'title':'Ionenes in water','year':2012,'citations':0,'domains':['Custom']},{'title':'Same title','year':2020,'citations':5},{'title':'Same title','year':2020,'citations':8}]})
    def snap(self, works, complete=False):
        return {'profile':{'as_of':'2026-12-25','citations':20},'publications':works,'complete_works':complete}
    def test_migration(self):
        d=self.base();p=d['publications'][0]
        self.assertEqual(p['citation_counts']['legacy'],0)
        self.assertIsNone(p['citation_counts']['openalex'])
        self.assertIn('Polymers & Polyelectrolytes',p['domains']);self.assertIn('Custom',p['domains'])
        self.assertEqual(u.finalize(d)['profile']['sources']['legacy']['record_statistics']['record_sum'],13)
    def test_ambiguous(self):
        d=self.base();r=u.merge(d,'openalex',self.snap([{'title':'Same title','year':2020,'citations':11}]))
        self.assertEqual(r[0]['status'],'ambiguous; review');self.assertEqual(len(d['publications']),3)
    def test_identifier(self):
        d=self.base();d['publications'][1]['doi']='https://doi.org/10.1/a'
        r=u.merge(d,'openalex',self.snap([{'title':'Different title','year':2021,'doi':'10.1/a','citations':0}]))
        self.assertEqual(r[0]['status'],'matched');self.assertEqual(d['publications'][1]['citation_counts']['openalex'],0)
    def test_partial_preserves(self):
        d=self.base();d['publications'][0]['citation_counts']['openalex']=2
        u.merge(d,'openalex',self.snap([]));self.assertEqual(d['publications'][0]['citation_counts']['openalex'],2)
        u.merge(d,'openalex',self.snap([],True));self.assertIsNone(d['publications'][0]['citation_counts']['openalex'])
    def test_source_isolation(self):
        d=self.base();u.merge(d,'google_scholar',self.snap([{'title':'Ionenes in water','year':2012,'citations':9}]))
        self.assertEqual(d['publications'][0]['citation_counts'],{'legacy':0,'openalex':None,'google_scholar':9})
    def test_unmatched_add_opt_in(self):
        d=self.base();s=self.snap([{'title':'Another','year':2021,'openalex_id':'W123','citations':4}])
        self.assertEqual(u.merge(d,'openalex',s)[0]['status'],'unmatched candidate; review')
        u.merge(d,'openalex',s,True);self.assertEqual(len(d['publications']),4)
    def test_paging_incomplete(self):
        a={'id':'https://openalex.org/'+u.AUTHOR,'orcid':'https://orcid.org/'+u.ORCID}
        w={'id':'https://openalex.org/W1','title':'X'}
        with patch.object(u,'request',side_effect=[a,{'meta':{'count':2,'next_cursor':None},'results':[w]}]):
            with self.assertRaises(RuntimeError): u.fetch_openalex()
    def test_paging_success(self):
        a={'id':'https://openalex.org/'+u.AUTHOR,'orcid':'https://orcid.org/'+u.ORCID,'cited_by_count':42,'summary_stats':{'h_index':2},'works_count':2}
        with patch.object(u,'request',side_effect=[a,{'meta':{'count':2,'next_cursor':'abc'},'results':[{'id':'https://openalex.org/W1','title':'X'}]},{'meta':{'count':2,'next_cursor':None},'results':[{'id':'https://openalex.org/W2','title':'Y'}]}]):
            self.assertEqual(len(u.fetch_openalex()['publications']),2)
if __name__=='__main__': unittest.main()
