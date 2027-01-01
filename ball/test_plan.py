import datetime as dt
import unittest
from ball_plan import plan, available, schema, direction, WORLDS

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
        jan=dict(card,date='2027-01-01')
        self.assertEqual(plan(jan,art)['focus'],'moon')
        self.assertEqual(plan(dict(jan,midnight=True),art)['focus'],'tree')
        self.assertFalse(plan(card,{'sprite':['x'*16]*16})['sprite'])

    def test_holidays_and_stubborn_model(self):
        for raw in (None, dict(world='village',sky='gold',focus='heart'),
                    dict(world='sea',sky='dawn',focus='boat')):
            archive=[]
            for day in range(800):
                date=dt.date(2026,12,1)+dt.timedelta(days=day)
                card=dict(date=date.isoformat(),rhyme='морюшко')
                p=plan(card,raw,archive)
                self.assertIn(p['world'], WORLDS)
                self.assertEqual(plan(card,p),p)
                last=[r['ball_scene'] for r in archive[-30:]]
                self.assertNotIn(p['world'],[q['world'] for q in last[-7:]])
                self.assertNotIn(p['sky'],[q['sky'] for q in last[-2:]])
                self.assertNotIn((p['world'],p['sky']),[(q['world'],q['sky']) for q in last])
                if p['focus']=='boat':
                    self.assertIn(p['world'],('sea','lake'))
                archive.append(dict(card,ball_scene=p))

    def test_new_year_sequence(self):
        archive=[]
        worlds=[]
        for day,midnight in [('2027-12-31',False),('2028-01-01',True),('2028-01-01',False)]:
            card=dict(date=day,midnight=midnight,rhyme='снежкулечка')
            p=plan(card,dict(world='village'),archive)
            self.assertEqual(plan(card,p),p)
            worlds.append(p['world'])
            if not midnight:
                archive.append(dict(card,ball_scene=p))
        self.assertEqual(len(set(worlds)),3)

    def test_history_and_custom_art(self):
        archive=[{},dict(ball_scene=dict(world='village'))]
        self.assertNotIn('village',available(archive))
        self.assertEqual(schema(archive)['properties']['world']['enum'],available(archive))
        self.assertIn(' / '.join(available(archive)),direction(archive))
        path='#ffcf87 M30 110 L42 110 Q36 102 30 110 Z'
        card=dict(date='2027-01-02',rhyme='снежкулечка')
        raw=dict(world='village',detail=[path,'<script>',None,'#000000 M0 0 L160 160 Z',
                      '#123456 M200 300 Z','#123456 M0 120 L0 Z'])
        p=plan(card,raw,archive)
        self.assertEqual(p['detail'],[path])
        self.assertNotEqual(p['world'],'village')
        self.assertEqual(plan(card,p),p)
