"""Model-directed scenes for the ball. Only bounded drawing data reaches Canvas."""
import datetime as dt
import hashlib
import re

WORLDS = ('village', 'lake', 'meadow', 'sea', 'hills', 'forest', 'city',
          'lighthouse', 'bridge', 'observatory')
SKIES = ('dawn', 'aurora', 'twilight', 'rose', 'indigo', 'gold', 'lagoon')
OBJECTS = ('lanterns', 'crystal', 'heart', 'blossom', 'moon', 'boat', 'butterflies')
AIR = ('snow', 'fireflies', 'stars', 'petals', 'sparks')
MOTION = ('float', 'swing', 'orbit', 'pulse')
COOLDOWN = 7
HISTORY = 30

def enum(values):
    return {'type':'string', 'enum':list(values)}

def schema(recent):
    return {
        'type': 'object',
        'properties': {
            'world': enum(available(recent)), 'sky': enum(SKIES),
            'focus': enum(OBJECTS), 'air': enum(AIR), 'motion': enum(MOTION),
            'sprite': {'type':'array','items':{'type':'string'}},
            'detail': {'type':'array','items':{'type':'string'}},
        },
        'required': ['world','sky','focus','air','motion','sprite','detail']
    }

def previous(recent):
    return [r['ball_scene'] for r in recent[-HISTORY:]
            if isinstance(r, dict) and isinstance(r.get('ball_scene'), dict)]

def available(recent):
    used = [p.get('world') for p in previous(recent)[-COOLDOWN:]]
    return [w for w in WORLDS if w not in used]

def direction(recent):
    last = previous(recent)
    return f"""
Отдельное обязательное поле "ball_scene" — твоя авторская миниатюра к сегодняшнему слову
и двустишию для круглого экрана. Представь конкретное действие из метафоры стиха.
Придумай, где оно происходит, что движется, что зритель обнаружит после исчезновения букв.
Не копируй композицию открыток прошлых дней. Никаких букв в рисунке.
Поля JSON:
world — выбери подходящую локацию ТОЛЬКО из {' / '.join(available(recent))}.
sky — освещение из {' / '.join(SKIES)}, смени его по сравнению с последними двумя днями.
air — {' / '.join(AIR)} по сезону. motion — {' / '.join(MOTION)} для главного предмета.
focus — ближайший по смыслу запасной мотив из {' / '.join(OBJECTS)}. boat только на sea или lake.
sprite — сам нарисуй узнаваемый предмет именно из сегодняшнего слова, 16 строк по 16
символов. Точка прозрачна, 1 тёмный контур, 2 основной цвет, 3 свет, 4 блик.
Предмет постепенно займёт центр, не рисуй квадратный фон. Если focus точно передаёт слово, допустим [].
detail — дорисуй в пейзаже маленький второй сюжет из стиха. Например, две варежки на верёвке,
следы к светящемуся окну или сани на пригорке. Это 3–14 слоёв от дальнего к ближнему.
Каждый слой — одна строка вида "#ffcf87 M50 120 L62 120 Q56 108 50 120 Z".
Это заливка контура. Только абсолютные M L Q C Z, целые координаты от 0 до 160.
Холст 160×160, виден круг с центром (80,80) радиусом 80. Рисуй внизу (x=38..122,
y=109..143) либо сбоку (x=17..43 или 117..143, y=42..103), избегай середины с текстом.
Не закрывай весь пейзаж. Подбери контрастные цвета с учётом освещения.
Недавние (место, свет, мотив): {[(p.get('world'),p.get('sky'),p.get('focus')) for p in last[-7:]]}
"""

# Absolute, closed paths only. No XML, scripts, URLs or arbitrary SVG features.
def detail_paths(value):
    if not isinstance(value,list) or len(value)>16:
        return []
    paths=[]
    for line in value:
        if not isinstance(line,str) or len(line)>400:
            continue
        line=line.strip()
        if not re.fullmatch(r'#[a-fA-F0-9]{6} +M[MLCQZ0-9 ,]+Z',line):
            continue
        pairs=re.findall(r'([MLCQZ])([0-9 ,]*)',line[7:])
        if any(len(re.findall(r'\d+',args)) != {'M':2,'L':2,'C':6,'Q':4,'Z':0}[cmd]
               for cmd,args in pairs):
            continue
        coords=[int(v) for v in re.findall(r'\d+',line[7:])]
        if not coords or max(coords)>160:
            continue
        xs,ys=coords[::2],coords[1::2]
        if (min(ys)>=104 and max(ys)<=150) or max(xs)<=46 or min(xs)>=114:
            paths.append(line)
    return paths

def plan(card, raw=None, recent=()):
    date = dt.date.fromisoformat(card['date'])
    seed = int(hashlib.sha256((card['date']+'|'+card['rhyme']).encode()).hexdigest()[:8],16)
    raw = raw if isinstance(raw,dict) else {}
    winter = date.month in (12,1,2)
    history = previous(recent)
    world, sky = raw.get('world'), raw.get('sky')
    focus, air, motion = raw.get('focus'), raw.get('air'), raw.get('motion')
    sprite = raw.get('sprite')
    if not (isinstance(sprite,list) and len(sprite)==16 and
            all(isinstance(row,str) and re.fullmatch(r'[.1-4]{16}',row) for row in sprite)
            and 24<=sum(16-row.count('.') for row in sprite)<=190):
        sprite = []
    if focus not in OBJECTS:
        focus = OBJECTS[(seed//5)%len(OBJECTS)]
        word = card['rhyme'].lower()
        for key, choice in [('льдин','crystal'),('снеж','crystal'),('огонь','lanterns'),
                            ('люб','heart'),('цвет','blossom'),('лун','moon'),('мор','boat')]:
            if key in word:
                focus=choice
                break
    choices=available(recent)
    if world not in choices:
        world=choices[seed % len(choices)]
    if focus=='boat' and not sprite and world not in ('sea','lake'):
        water=[w for w in choices if w in ('sea','lake')]
        if water:
            world=water[seed%len(water)]
        else:
            focus='lanterns'
    # Also avoid the same setting + lighting combination for a month.
    used=[p.get('sky') for p in history if p.get('world')==world]
    last=[p.get('sky') for p in history[-2:]]
    skies=[s for s in SKIES if s not in used+last] or [s for s in SKIES if s not in last]
    if sky not in skies:
        sky=skies[(seed//13)%len(skies)]
    if air not in AIR: air = ('snow' if winter else 'fireflies') if seed%2 else 'stars'
    if motion not in MOTION: motion=MOTION[(seed//37)%len(MOTION)]
    event = ''
    md = (date.month,date.day)
    detail=detail_paths(raw.get('detail'))
    if md in ((12,31),(1,1)):
        event='eve' if md==(12,31) else 'newyear'
        if md==(1,1) and card.get('midnight') is True:
            world,sky,focus,air,sprite,detail='midnight','indigo','tree','snow',[],[]
    elif md in ((2,14),(3,8),(7,8)):
        event='flowers' if md==(3,8) else 'love'
        focus,air=('blossom' if event=='flowers' else 'heart'),'petals'
    elif date.toordinal()%14==5:
        event='shower'
    return dict(world=world,sky=sky,focus=focus,air=air,motion=motion,sprite=sprite,
                detail=detail,seed=seed,event=event)
