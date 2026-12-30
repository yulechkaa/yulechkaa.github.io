// Compose in a square. The physical glass hides everything outside its inscribed circle.
const S=480, tau=2*Math.PI, {sin,cos,PI,round,abs,max,min}=Math;
const make=(s=S)=>{let c=document.createElement("canvas");c.width=c.height=s;return c};
const output=make(), ctxOut=output.getContext("2d"), s=160, land=make(s),g=land.getContext("2d");
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function alpha(c,v,cb){c.save();c.globalAlpha*=v;cb();c.restore()}
function glow(c,x,y,r,col,amt){
 let gr=c.createRadialGradient(x,y,0,x,y,r);
 gr.addColorStop(0,col);gr.addColorStop(1,col+'00');
 alpha(c,amt,()=>{c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r)})
}
function star(c,x,y,r,clr){
 c.fillStyle=clr;c.beginPath();
 for(let k=0;k<8;k++){
  const a=k*PI/4,d=k%2?.22*r:r;c.lineTo(x+cos(a)*d,y+sin(a)*d)
 }c.fill()
}
function smooth(x){x=max(0,min(1,x));return x*x*(3-2*x)}
function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),round(w),round(h))}
function disk(x,y,r,col){for(let i=-r;i<=r;i++){let l=round(Math.sqrt(r*r-i*i));box(x-l,y+i,l*2+1,1,col)}}
function pine(x,y,h,c,bright,snow){
 box(x-1,y-h,2,h,c);
 for(let j=0;j<5;j++){
  let z=round(h*(.20+j*.152)),w=round(h*(.056+.033*j));
  for(let i=0;i<z*.48;i++){
   let d=round(w*(1-i/(z*.48)));box(x-d,y-h+z-i,2*d+1,1,c);
   if(bright)box(x-d,y-h+z-i,max(1,d*.75),1,bright)
   if(snow&&i>z*.16)box(x-d,y-h+z-i,1+round(d*.45),1,snow)
  }
 }
}
function landscape(a,ice){
 const rand=rng(config.seed);
 const grad=g.createLinearGradient(0,0,0,120);
 let colors=ice?['#091531','#143359','#277b96','#9ae5ec']:['#100e2c','#38234f','#894362','#f99c64'];
 colors.forEach((v,i)=>grad.addColorStop(i/3,v));
 g.fillStyle=grad;g.fillRect(0,0,s,s);
 if(ice){
   for(let x=0;x<160;x++){
    let y=36+12*sin(x*.056+a)+6*cos(a+x*.09),l=20+24*(1+cos(x*.14+a))*.5;
    let col=g.createLinearGradient(0,y-l,0,y+4);
    col.addColorStop(0,'#62fbe000');col.addColorStop(.88,'#41f2c334');col.addColorStop(1,'#30ecf200');
    box(x,y-l,1,l+5,col);
   }
 }
 for(let j=0;j<135;j++){
   let x=rand()*s,y=rand()*92,v=.6+.37*sin(j+a*(j%3+1));
   alpha(g,v,()=>{box(x,y,1,1,'#f9f1cc');if(j%16===0&&v>.58)star(g,x+.5,y+.5,2,'#fff3cb')})
 }
 if(!ice&&(config.focus!=='moon'||config.sprite.length)){
   glow(g,64,24,26,'#fba861',.36);disk(64,24,10,'#ffde9f');
   disk(68,21,10,'#2a1e44');
 }
 // Three snow ridges and distant timberline.
 for(let j=0;j<3;j++){
  let noise=0;
  for(let x=0;x<s;x++){
   noise=noise*.85+(rand()-.5)*1.8;
   let hill=Math.abs(sin(x*.055+j*1.84-.62))*(ice?19:10)+5*cos(.11*x+j*3)+noise;
   let y=round(82+j*10+hill-abs(80-x)*.15);
   let col=(ice?['#496c96','#204877','#122a50']:['#6d4165','#43284e','#231d40'])[j];
   box(x,y,1,s-y,col);
   const cap=ice?'#acdcf6':'#ffa987';
   if(j<2)box(x,y,1,1+round(max(0,2*cos(x*.33)+2*sin(x*.72)+rand()*3)),j?ice?'#6facc7':'#b9657d':cap)
   if(j===2&&x%3===0)pine(x,y+5,round(4+rand()*6),col)
  }
 }
 if(ice){
  const water=g.createLinearGradient(0,106,0,160);
  water.addColorStop(0,'#437aa5');water.addColorStop(1,'#0d1c3c');
  box(0,106,160,55,water);
  for(let k=0;k<195;k++){
   let x=rand()*160,y=107+rand()*50;
   alpha(g,.09+rand()*.27,()=>box(x+sin(a*3+k)*3,y,2+rand()*8,1,'#6cfbfa'))
  }
  for(let y=106;y<160;y++){
   let f=1-(y-106)/57;
   if(y%3)alpha(g,.18+f*.49,()=>box(80-f*rand()*14+cos(a*4+y)*3,y,3+rand()*17*f,1,'#99f8ff'))
  }
  for(let x of [0,5,15,21,27,38,44,116,125,133,142,152,158]){
   let h=round((abs(x-80)-13)*(.55+rand()*.85));
   pine(x,round(146+rand()*16),h,'#081832','#193764','#94def3')
  }
  for(let x=0;x<160;x++){
   let y=round(151-abs(x-80)*.31+4*cos(x*.07+.5));
   box(x,y,1,170-y,'#214271');box(x,y,1,4,'#689bc7');box(x,y,1,1,'#d4fcff')
  }
 }else{
  for(let row=0;row<3;row++){
   let base=111+row*17;
   for(let x=0;x<160;x+=11+row*4){
    let h=round(3+rand()*10+row*2),w=9+row*4,y=base-h+round(3*cos(x*.11));
    box(x,y,w,h+7,['#4a2748','#34213c','#1d1731'][row]);
    let peak=round(w*.48);
    box(x+w-4,y-peak,2,peak,'#412343');
    for(let k=0;k<=peak;k++){
     box(x-1+k,y-k,w+2-2*k,1,'#7f4455');box(x-1+k,y-k,2,1,'#fad1ac');box(x+w-1-k,y-k,2,1,'#bf8197')
    }
    for(let u=2;u<w-1;u+=4){
      let glowX=x+u,glowY=y+3;
      if(rand()<.28)continue;
      box(glowX,glowY,2,3,'#fc9d4e');box(glowX,glowY,1,2,'#fff2a8');
      glow(g,glowX,glowY,6,'#ffa248',.26+.14*sin(a*4+x+u))
    }
   }
  }
  for(let x of [0,8,19,25,39,125,137,147,156])pine(x,151,round(rand()*32+44),'#141329','#302042','#bf87a4');
  box(0,148,160,12,'#281837')
 }
 ctxOut.imageSmoothingEnabled=false;
 ctxOut.drawImage(land,0,0,S,S);
 ctxOut.imageSmoothingEnabled=true
}
function lanterns(a){
 let c=ctxOut;
 const list=[[105,253,15],[344,105,10],[395,290,12],[210,386,6],[278,58,5],[132,410,8],[308,345,8],[176,180,5]];
 for(let [j,[x,y,r]] of list.entries()){
   y=(y+570-a/tau*570)%570-42;
   x+=sin(a*2+j)*11;
   alpha(c,(.94*smooth((430-y)/74))*(.2+.8*smooth(abs(x-240)/120)),()=>{
    c.translate(x,y);c.rotate(sin(a*3+j)*.11);glow(c,0,0,r*3.4,'#ff8b27',.68);
    let gr=c.createLinearGradient(0,-r*1.2,0,r*1.1);
    gr.addColorStop(0,'#f04216');gr.addColorStop(.75,'#ffad34');gr.addColorStop(1,'#fff8ba');
    c.fillStyle=gr;c.beginPath();c.moveTo(-r*.7,r);c.lineTo(-r,-r*.65);
    c.quadraticCurveTo(0,-r*1.65,r,-r*.65);c.lineTo(r*.7,r);c.fill();
    c.fillStyle='#ffe2a366';c.fillRect(-r*.31,-r*.95,r*.48,1.93*r);
    c.fillStyle='#75202b';c.fillRect(-r*.7,r,r*1.4,r*.19);glow(c,0,r,r,'#ffe493',.98)
   })
 }
}
function hearth(img,a){
 const c=ctxOut;
 c.drawImage(img,0,486,768,768,0,0,480,480);
 c.save();c.globalCompositeOperation='screen';
 glow(c,253,326,196,'#ff730f',.22+.07*sin(a*8)+.04*sin(a*14));
 // Separate tongues of flame with periodic curves anchored to the logs.
 for(let [j,[x,y,r,h]] of [[263,353,18,94],[286,366,13,66],[223,368,13,67],[313,363,9,48],[200,372,7,42],[255,363,11,67]].entries()){
  const t=a*(9+j)+j*7, dy=h*(1+.22*sin(t)+.14*cos(2*t)),dx=sin(t)*12,tw=cos(t*2)*r;
  c.fillStyle='#ff8b213e';c.beginPath();c.moveTo(x-r,y);
  c.bezierCurveTo(x-r*2,y-dy*.34,x+dx+r,y-dy*.68,x+dx,y-dy);
  c.bezierCurveTo(x+tw*.5,y-dy*.71,x+r*1.35,y-dy*.4,x+r,y);
  c.fill();glow(c,x+dx,y-dy*.56,r*1.7,'#ff9e33',.34);
 }
 const random=rng(875);
 for(let i=0;i<54;i++){
  const f=(random()+a/tau*(i%2+1))%1,y=342-366*f;
  let x=236+(random()-.5)*123+f*83*sin(5*f+random()*.7)+sin(i+f*13)*9;
  alpha(c,sin(f*PI)*(.56+.36*cos(4*a+i)),()=>{
   glow(c,x,y,6,'#ff902d',.77);
   if(i%8===1)star(c,x,y,3,'#ffebaa');else {c.fillStyle='#ffd487';c.fillRect(x,y,1.5,2)}
  })
 }
 c.restore()
}
function title(c,word,t,kind){
 const opacity=smooth(t/.66)*smooth((6-t)/.88);
 if(opacity<=0)return;
 const y=kind===30?200:211;
 alpha(c,opacity,()=>{
   c.translate(240,y+5*(1-opacity));
   c.save();c.scale(1.88,1);glow(c,0,0,128,kind===30?'#160c0a':'#0c0b24',.82);c.restore();
   c.textAlign='center';c.textBaseline='middle';
   c.shadowColor='#000b12';c.shadowBlur=10;c.shadowOffsetY=2;
   c.font='italic 33px Georgia, Liberation Serif, serif';c.fillStyle='#fff4e3';c.fillText('Юлечка',0,-25);
   let gold=kind===28?'#bff6ff':'#ffc479';
   for(let m of [-1,1]){c.fillStyle=gold;c.fillRect(m*94-13,-25,26,1);star(c,m*76,-25,3,gold)}
   let sz=47;do{c.font='bold '+sz--+'px Georgia, Liberation Serif, serif'}while(c.measureText(word).width>316&&sz>13);
   c.lineJoin='round';c.lineWidth=4;c.strokeStyle=kind===28?'#122444':'#421820';c.strokeText(word,0,23);
   c.fillStyle=kind===28?'#e2feff':'#ffdfaa';c.fillText(word,0,23)
 })
}
