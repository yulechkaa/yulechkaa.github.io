import datetime as dt
import unittest
from ball_plan import plan

class Plan(unittest.TestCase):
    def test_calendar(self):
        events=set()
        for n in range(365):
            date=dt.date(2027,1,1)+dt.timedelta(days=n)
            d={'date':date.isoformat(),'rhyme':'снежулечка'}
            p=plan(d,{'sprite':['<script>']*16})
            self.assertFalse(p['sprite'])
            self.assertEqual(p,plan(d,p))
            events.add(p['event'])
        self.assertEqual(events,{'','eve','newyear','love','flowers','shower'})

    def test_model(self):
        card=dict(date='2027-01-12',rhyme='льдинкулечка')
        self.assertEqual(plan(card)['focus'],'crystal')
        grid=['.....111111.....']*16
        art=dict(world='meadow',air='stars',focus='moon',sprite=grid)
        self.assertEqual(plan(card,art)['sprite'],grid)
        self.assertEqual(plan(dict(card,date='2027-01-01'),art)['focus'],'tree')
        self.assertFalse(plan(card,{'sprite':['x'*16]*16})['sprite'])
