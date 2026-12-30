"""Small, declarative art direction. No generated code reaches the video renderer."""
import datetime as dt
import hashlib
import re

WORLDS = ('village', 'lake', 'meadow', 'sea', 'hills')
OBJECTS = ('lanterns', 'crystal', 'heart', 'blossom', 'moon', 'boat', 'butterflies')
AIR = ('snow', 'fireflies', 'stars', 'petals', 'sparks')
SCHEMA = {
    'type': 'object',
    'properties': {
        'world': {'type':'string','enum': list(WORLDS)},
        'focus': {'type':'string','enum': list(OBJECTS)},
        'air': {'type':'string','enum': list(AIR)},
        'sprite': {'type':'array','items':{'type':'string'}}
    },
    'required': ['world','focus','air']
}

def direction(recent):
    previous = [v.get('ball_scene') or {} for v in recent[-4:]]
    return """
Ещё одно обязательное поле "ball_scene" для отдельного круглого экрана. Это объект JSON.
Выбери мир world из village/lake/meadow/sea/hills, главный мотив focus из
lanterns/crystal/heart/blossom/moon/boat/butterflies и движение air из snow/fireflies/stars/petals/sparks.
Подбери их к метафоре сегодняшней рифмы и сезону. Меняй композицию по сравнению со вчера.
Если метафоре нужен другой предмет, нарисуй его как пиксельную иконку sprite из 16 строк
по 16 символов, точка = прозрачно, 1 = тёмный контур, 2 = цвет, 3 = свет, 4 = блик.
Это один узнаваемый предмет по центру, без букв и рамок. Иначе sprite = [].
Пример структуры {"world":"lake","focus":"crystal","air":"stars","sprite":[]}.
Недавние пары мир/мотив: """ + str([(v.get('world'),v.get('focus')) for v in previous if isinstance(v,dict)])

def plan(card, raw=None):
    date = dt.date.fromisoformat(card['date'])
    seed = int(hashlib.sha256((card['date']+'|'+card['rhyme']).encode()).hexdigest()[:8],16)
    raw = raw if isinstance(raw,dict) else {}
    winter = date.month in (12,1,2)
    world = raw.get('world')
    focus = raw.get('focus')
    air = raw.get('air')
    sprite = raw.get('sprite')
    if not (isinstance(sprite,list) and len(sprite)==16 and
            all(isinstance(row,str) and re.fullmatch(r'[.1-4]{16}',row) for row in sprite)
            and 24<=sum(16-row.count('.') for row in sprite)<=190):
        sprite = []
    if world not in WORLDS: world = (WORLDS[:2] if winter else WORLDS)[seed % (2 if winter else 5)]
    if focus not in OBJECTS:
        focus = OBJECTS[(seed//5)%len(OBJECTS)]
        word = card['rhyme'].lower()
        for key, choice in [('льдин','crystal'),('снеж','crystal'),('огонь','lanterns'),
                            ('люб','heart'),('цвет','blossom'),('лун','moon'),('мор','boat')]:
            if key in word:
                focus=choice
                break
    if air not in AIR: air = ('snow' if winter else 'fireflies') if seed%2 else 'stars'
    if focus=='boat' and not sprite and world not in ('sea','lake'): world='sea'
    event = ''
    md = (date.month,date.day)
    if md in ((12,31),(1,1)):
        world,focus,air,sprite = 'village','tree','snow',[]
        event='eve' if md==(12,31) else 'newyear'
    elif md in ((2,14),(3,8),(7,8)):
        event='flowers' if md==(3,8) else 'love'
        focus,air,sprite=('blossom' if event=='flowers' else 'heart'),'petals',[]
    elif date.toordinal()%14==5:
        event='shower'
    return dict(world=world,focus=focus,air=air,sprite=sprite,seed=seed,event=event)
