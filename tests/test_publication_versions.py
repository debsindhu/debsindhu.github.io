import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from audit_publication_versions import audit,doi_key
class PublicationVersionTests(unittest.TestCase):
 def test_related_versions_not_merged(self):
  rows=[{'title':'Example β-lactamase','type':'Preprint','citations':2},{'title':'Example β lactamase','type':'Article','citations':5}]
  r=audit(rows)
  self.assertEqual(r['record_count'],2)
  self.assertEqual(r['normalized_title_count'],1)
  self.assertEqual(len(r['same_title_review']),1)
  self.assertEqual([x['citations'] for x in rows],[2,5])
 def test_doi_normalization(self):
  self.assertEqual(doi_key('https://doi.org/10.1234/EXAMPLE'),'10.1234/example')
  rows=[{'title':'A','doi':'https://doi.org/10.1234/EXAMPLE'},{'title':'B','doi':'10.1234/example'}]
  self.assertEqual(len(audit(rows)['same_doi_review']),1)
 def test_identical_metadata(self):
  row={'title':'A','type':'Article','citations':0}
  self.assertEqual(len(audit([row,dict(row)])['identical_record_review']),1)
if __name__=='__main__':unittest.main()
