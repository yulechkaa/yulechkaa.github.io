// 160px pixel landscape. Every moving layer loops on an integer number of turns.
const skies={
 dawn:['#211c50','#775689','#fa937b','#ffeeb2'],
 aurora:['#05122e','#153569','#147a89','#9dfadc'],
 twilight:['#140d35','#40235b','#984567','#ffa875'],
 rose:['#26173f','#712765','#f17c97','#ffdeba'],
 indigo:['#070a24','#161644','#383882','#96aff3'],
 gold:['#281636','#813f56','#ec7849','#ffd787'],
 lagoon:['#07153c','#114e7f','#49a8ab','#ffe4ad']
};
function evening(a){
 const rand=rng(config.seed+92),colors=skies[config.sky];
 const grad=g.createLinearGradient(0,0,0,116);
 colors.forEach((v,i)=>grad.addColorStop(i/3,v));
 box(0,0,160,160,grad);
 if(config.sky==='aurora'){
  for(let x=0;x<160;x++){
   let y=48+13*sin(x*.06+a)+5*cos(a+x*.12),h=26+10*cos(x*.15+a);
   let band=g.createLinearGradient(0,y-h,0,y+4);
   band.addColorStop(0,'#62fbe000');band.addColorStop(.83,'#41f2c359');band.addColorStop(1,'#30ecf200');
   box(x,y-h,1,h+5,band)
  }
 }else{
  for(let i=0;i<14;i++){
   let x=rand()*160+8*cos(a+i), y=24+67*rand(), w=6+rand()*30;
   alpha(g,.10,()=>{box(x,y,w,1,colors[3]);box(x+6,y-1,w*.58,1,colors[3])})
  }
 }
 for(let j=0;j<115;j++){
  let x=rand()*160,y=rand()*89,v=.54+.41*sin(j+a*(j%3+1));
  alpha(g,v,()=>{box(x,y,1,1,'#fff3da');if(j%18===0&&v>.62)star(g,x,y,2,'#fff7d4')})
 }
 if(config.focus!=='moon'||config.sprite.length){
  let x=config.seed%2?44:116, y=32+config.seed%19;
  let moon=['indigo','twilight','aurora'].includes(config.sky);
  glow(g,x,y,30,colors[3],.44);disk(x,y,moon?8:11,moon?'#fff5db':'#ffdf97');
  if(moon)disk(x+3,y-3,8,colors[1])
 }
}
function finishLand(){
 for(const [color,path] of decorations){g.fillStyle=color;g.fill(path)}
 c.imageSmoothingEnabled=false;c.drawImage(land,0,0,480,480);c.imageSmoothingEnabled=true
}
function ripples(a,y){
 const rand=rng(config.seed),water=g.createLinearGradient(0,y,0,160);
 water.addColorStop(0,skies[config.sky][2]);water.addColorStop(1,'#091530');
 box(0,y,160,160-y,water);
 for(let i=0;i<190;i++){
  let x=rand()*160,h=y+rand()*(160-y),w=1+rand()*8;
  alpha(g,.25+.19*sin(i+3*a),()=>box(x+3*sin(a*3+i),h,w,1,i%4?'#98c6ed':'#ffdb91'))
 }
}
function cedarGrove(a,rand){
 const snow=config.air==='snow';
 for(let j=0;j<3;j++){
  for(let i=0;i<18;i++){
   let x=rand()*160,y=103+rand()*16+j*13;
   let h=round(13+rand()*16+abs(x-80)*(.48+j*.38));
   pine(x,y,h,['#454165','#203352','#101d37'][j],j===2?'#224460':null,snow?'#9bcde6':null)
  }
 }
 for(let y=119;y<160;y++){
  let d=y-119,m=80+14*sin(d*.115+config.seed%7);
  box(0,y,160,1,snow?'#6889b1':'#17414b');
  box(m-d*.5,y,2+d,1,snow?'#c0dcf2':'#bb8369')
 }
 for(let side of [0,1])for(let i=0;i<4;i++)
  pine(side?157-i*9:3+i*9,149-i*4,round(78+rand()*49),'#07162f','#113652',snow?'#aecee8':null);
 for(let x=0;x<160;x++){
  let y=round(162-abs(80-x)*.47+2*sin(x*.12));
  box(x,y,1,170-y,snow?'#325486':'#0c3041');
  box(x,y,1,2,snow?'#afdded':'#408676')
 }
 for(let i=0;i<23;i++){
  let x=rand()*130+15,y=rand()*60+76;
  glow(g,x,y+3*sin(2*a+i),6,'#ffb441',.53+.33*sin(3*a+i))
 }
}
function skyline(a,rand){
 for(let j=0;j<3;j++){
  const base=112+j*18;
  for(let x=0;x<160;){
   let w=round(8+rand()*14),h=round(17+rand()*27+abs(x-80)*.32),y=base-h;
   let tint=['#453866','#2c244b','#11142d'][j];
   box(x,y,w,h+14,tint);box(x+2,y-3,w-5,3,tint);box(x,y,2,h,'#704569');
   if(rand()<.4){box(x+4,y-11,1,11,tint);box(x+4,y-11,1,1,'#ff8077')}
   for(let i=x+3;i<x+w-1;i+=4)for(let k=y+3;k<base;k+=5){
    if(rand()<.47)continue;
    box(i,k,2,3,rand()>.2?'#ffbc6d':'#7ca3cd');
    if(k%3===1)glow(g,i,k,5,'#ffae40',.27+.19*cos(4*a+k))
   }
   x+=w+1
  }
 }
 // Suspended tram, gliding between the rooftops.
 for(let x=0;x<160;x++)box(x,92+.18*x,1,1,'#15142b');
 let x=round(80+52*sin(a)),y=round(92+.18*x);
 box(x-1,y,2,6,'#181328');box(x-10,y+5,21,13,'#261634');box(x-9,y+6,19,11,'#d64d42');
 for(let i=-7;i<8;i+=6)box(x+i,y+7,4,6,'#ffdf92');
 glow(g,x,y+10,15,'#ffac42',.4)
}
function harbor(a,rand){
 ripples(a,93);
 const x=config.seed%2?113:47;
 for(let i=0;i<160;i++){
  let y=round(112+min(29,abs(x-i)*.78)+4*rand());
  box(i,y,1,160-y,'#122039');box(i,y,1,2,'#706080')
 }
 const h=57+config.seed%13;
 for(let j=0;j<h;j++){
  let w=round(5+4*j/h);
  box(x-w,115-h+j,2*w,1,j%26<12?'#fff0cd':'#cb4a44');
  box(x+1,115-h+j,w-1,1,j%26<12?'#ac8b9f':'#802d47')
 }
 let y=115-h;
 box(x-10,y-1,21,3,'#131630');box(x-7,y-12,15,11,'#241b33');box(x-5,y-11,11,9,'#ffe788');
 for(let i=0;i<9;i++)box(x-9+i,y-13-i,19-i*2,1,'#49213e');
 let dx=195*cos(a);
 alpha(g,.21,()=>{g.fillStyle='#fff7ad';g.beginPath();g.moveTo(x,y-7);
  g.lineTo(x+dx,y-27);g.lineTo(x+dx,y+22);g.fill()});
 glow(g,x,y-7,23,'#ffb737',.7+.27*sin(2*a))
}
function viaduct(a,rand){
 ripples(a,121);
 for(let x=0;x<160;x++){
  let y=round(72+51*sin(x*PI/160)+rand()*5);
  box(x,y,1,125-y,'#2e3051');
  if(x%6===0)pine(x,y+4,round(rand()*18+10),'#14283c')
 }
 for(let x=0;x<160;x++){
  let dx=(x+16)%48-24,h=round(35-1.45*Math.sqrt(max(0,22*22-dx*dx)));
  box(x,100,1,h,'#241e39');box(x,100+h,1,1,'#ae7365')
 }
 box(0,98,160,2,'#f2ad6d');
 for(let i=0;i<4;i++){
  let x=round(264*a/tau)-26*i-25;
  box(x,85,24,13,'#9b3042');box(x-1,84,26,2,'#201930');box(x,96,24,2,'#14162e');
  for(let j=2;j<22;j+=5)box(x+j,88,3,5,'#ffd67c');
  if(!i)glow(g,x+24,93,13,'#ffbd50',.85)
 }
}
function dome(a,rand){
 for(let x=0;x<160;x++){
  let y=round(123-8*cos(x*.06)+rand()*2);
  box(x,y,1,160-y,'#15182e');box(x,y,1,2,'#bc86ae')
 }
 let x=config.seed%2?110:50;
 box(x-29,101,58,34,'#423158');disk(x,101,27,'#9c7794');
 disk(x-4,101,23,'#46375e');box(x-29,101,58,27,'#272043');
 box(x-31,100,62,3,'#febd81');
 for(let i=-22;i<=22;i+=11){box(x+i,110,4,10,'#ffcc75');glow(g,x+i,114,10,'#ff882e',.51)}
 g.save();g.translate(x,92);g.rotate((x>80?-1:1)*(.89+.18*sin(a)));
 box(-5,-44,10,45,'#171a33');box(-4,-42,3,39,'#ab8b99');box(-7,-46,14,6,'#543955');
 box(-6,-46,12,1,'#b8f2ff');glow(g,0,-46,11,'#a0edff',.6+.3*cos(4*a));g.restore()
}
function newPlace(a){
 const rand=rng(config.seed);
 evening(a);
 switch(config.world){
  case 'forest':cedarGrove(a,rand);break;
  case 'city':skyline(a,rand);break;
  case 'lighthouse':harbor(a,rand);break;
  case 'bridge':viaduct(a,rand);break;
  case 'observatory':dome(a,rand);break;
  case 'midnight':
   for(let r=0;r<2;r++)for(let x=0;x<160;x+=5){
    let h=round(8+rand()*25+abs(80-x)*.48);
    pine(x,131+r*14,h,r?'#101731':'#38375b','#335277','#a9dcec')
   }
   for(let x=0;x<160;x++)box(x,129+9*cos(x*.04),1,45,'#647aaa');
   break
 }
 finishLand()
}
