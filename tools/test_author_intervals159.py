"""Synthetic regression cases: no copied guide or source snapshots."""
import copy
import unittest
from author_intervals159 import verify


class ExactIntervalTests(unittest.TestCase):
    def setUp(self):
        self.raw={"ascendancy":"test","passives":["x","y"],"skills":[
            {"id":"a","level_interval":[1,100],"support_skills":[
                {"id":"b","level_interval":[20,40]}]}]}
        route={"template156":"route-only","nodes":[10,20],"weaponNodes":{}}
        def skill(lo,hi,has):
            return {"template156":"skill-interval","level":lo,"sourceLevelRange":[lo,hi],
                "groups":[{"sourceId":"a","levelInterval156":[1,100],
                    "supportIds147":["b"] if has else [],
                    "supportIntervals156":[[20,40]] if has else []}]}
        self.row={"stages":[route,skill(1,19,False),skill(20,40,True),skill(41,100,False)]}
        self.mapping={"x":[(10,None)],"y":[(20,None)]}
    def check(self,row):return verify(self.raw,row,self.mapping)
    def test_exact(self):self.assertEqual(self.check(self.row),100)
    def test_target_level_is_not_gem_rank(self):
        self.assertNotIn("level",self.row["stages"][1]["groups"][0])
    def test_endpoints_equal_inside_different(self):
        row=copy.deepcopy(self.row);row["stages"]=row["stages"][:2]; row["stages"][1]["sourceLevelRange"]=[1,100]
        with self.assertRaisesRegex(ValueError,"level 20"):self.check(row)
    def test_route_missing(self):
        self.row["stages"].pop(0)
        with self.assertRaisesRegex(ValueError,"Missing or duplicate"):self.check(self.row)
    def test_route_order(self):
        self.row["stages"][0]["nodes"].reverse()
        with self.assertRaisesRegex(ValueError,"Order"):self.check(self.row)
    def test_gap(self):
        self.row["stages"].pop(2)
        with self.assertRaisesRegex(ValueError,"level 20"):self.check(self.row)
    def test_overlapping(self):
        self.row["stages"][1]["sourceLevelRange"]=[1,20]
        with self.assertRaisesRegex(ValueError,"overlapping"):self.check(self.row)
    def test_support_range(self):
        self.row["stages"][2]["groups"][0]["supportIntervals156"]=[[1,100]]
        with self.assertRaisesRegex(ValueError,"level 20"):self.check(self.row)
    def test_unbalanced_support_lists(self):
        self.row["stages"][2]["groups"][0]["supportIntervals156"]=[]
        with self.assertRaises(ValueError):self.check(self.row)
    def test_explicit_gap_in_original_allowed(self):
        self.raw["skills"][0]["level_interval"]=[20,40]
        for g in self.row["stages"][2]["groups"]:g["levelInterval156"]=[20,40]
        self.row["stages"]=[self.row["stages"][0],self.row["stages"][2]]
        self.assertEqual(self.check(self.row),21)


if __name__=="__main__":unittest.main()
