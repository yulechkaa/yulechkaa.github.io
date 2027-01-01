"""Render a bounded card to a verified, silent, single-slice H.264 clip."""
import argparse
import base64
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from playwright.sync_api import sync_playwright
from ball_plan import plan

ROOT = Path(__file__).resolve().parent
MAX = 2 * 1024 * 1024

def launch(p):
    opts = {}
    if shutil.which('google-chrome'):
        opts = {'executable_path':shutil.which('google-chrome')}
    if os.name == 'nt':
        candidates=list((Path(os.environ['LOCALAPPDATA'])/'ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'))
        opts = {'executable_path':str(candidates[-1])} if candidates else {'channel':'msedge'}
    return p.chromium.launch(headless=True,**opts)

def validate(path):
    if not 32768 <= path.stat().st_size <= MAX:
        raise ValueError('size')
    streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))['streams']
    v,=streams
    if (v['codec_name'],v['profile'],v['width'],v['height'],v['pix_fmt'],v['nb_frames'],v['r_frame_rate']) != (
            'h264','Constrained Baseline',480,480,'yuv420p','360','24/1'):
        raise ValueError('unsupported clip')
    subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)

def render(card,path):
    cfg=plan(card,card.get('ball_scene'))
    word=card['rhyme'].strip()
    if not 1<=len(word)<=30 or any(ord(x)<32 for x in word):raise ValueError('caption')
    colors=card.get('palette')
    if not isinstance(colors,list) or len(colors)!=3 or not all(isinstance(x,str) and re.fullmatch('#[a-fA-F0-9]{6}',x) for x in colors):
        colors=['#1f1b41','#ce5973','#ffdaa3']
    photo=''
    if card.get('image')=='art/2026-12-30.webp' and card['date']=='2026-12-30':
        photo='data:image/webp;base64,'+base64.b64encode((ROOT/card['image']).read_bytes()).decode()
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        with sync_playwright() as p:
            browser=launch(p)
            page=browser.new_page(offline=True)
            page.route('**/*',lambda route: route.abort())
            for js in ('paint.js','places.js','animate.js'):
                page.add_script_tag(path=str(ROOT/'ball'/js))
            page.evaluate('data=>window.setup(data)',dict(plan=cfg,word=word,colors=colors,photo=photo))
            for i in range(180):
                (Path(folder)/f'{i:03d}.png').write_bytes(base64.b64decode(page.evaluate('n=>window.frame(n)',i)))
            browser.close()
        tmp=Path(folder)/'clip.mp4'
        for crf in (20,24,28):
            subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-framerate','12','-i',str(Path(folder)/'%03d.png'),
                            '-vf','setsar=1,fps=24','-an','-c:v','libx264','-threads','3','-profile:v','baseline',
                            '-pix_fmt','yuv420p','-crf',str(crf),'-g','48','-x264-params','slices=1:ref=1',
                            '-maxrate','850k','-bufsize','950k','-movflags','+faststart',str(tmp)],check=True)
            if tmp.stat().st_size<=MAX:break
        validate(tmp)
        tmp.replace(path)
    print('Verified',path.name,cfg['world'],cfg['focus'],cfg['event'],path.stat().st_size,flush=True)

def publish(card,out,slot):
    day=card['date'].replace('-','')
    src=hashlib.sha256(json.dumps(card,sort_keys=True).encode()).hexdigest()
    meta=out/(slot+'.json')
    path=out/(slot+'.mp4')
    if meta.exists() and path.exists():
        old=json.loads(meta.read_bytes())
        if old['day']>day: return
        if old.get('source')==src and old['sha']==hashlib.sha256(path.read_bytes()).hexdigest():
            print('Already built',slot,day)
            return
    render(card,path)
    manifest=dict(v=1,day=day,sha=hashlib.sha256(path.read_bytes()).hexdigest(),size=path.stat().st_size,source=src)
    meta.write_text(json.dumps(manifest)+'\n',encoding='utf8')

def main():
    a=argparse.ArgumentParser()
    a.add_argument('out',type=Path)
    a.add_argument('--card',type=Path,default=ROOT/'data.json')
    args=a.parse_args()
    card=json.loads(args.card.read_bytes())
    day=dt.date.fromisoformat(card['date'])
    publish(card,args.out,'today')
    if day.month==12 and day.day>=24:
        publish({'date':f'{day.year+1}-01-01','rhyme':'С Новым годом!','midnight':True},args.out,'midnight')
if __name__=='__main__':main()
