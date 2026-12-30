// Animated layers are local code. The daily card can supply only validated data.
let config, photo, word, palette;
const c=ctxOut;
window.setup=async card=>{
 config=card.plan;word=card.word;palette=card.colors;
 if(card.photo){photo=new Image();photo.src=card.photo;await photo.decode()}
};
function rolling(a){
 const sea=config.world==='sea',meadow=config.world==='meadow',rand=rng(config.seed);
 const sky=g.createLinearGradient(0,0,0,118);
 const lunar=config.focus==='moon'&&!config.sprite.length;
 const stops=lunar?['#0d102e','#292055','#724477','#df8693']:[sea?'#11163a':'#231533',palette[0],palette[1],'#ffe0a4'];
 stops.forEach((x,j)=>sky.addColorStop(j/3,x));
 box(0,0,160,160,sky);
 for(let i=0;i<110;i++)alpha(g,.5+.48*cos(i+a*2),()=>box(rand()*160,rand()*86,1,1,'#fff8db'));
 if(!lunar){glow(g,98,93,53,'#ffbc55',.55);disk(98,93,15,'#ffe5a7')}
 for(let j=0;j<4;j++)for(let x=0;x<160;x++){
  let y=96+j*10+sin(x*.045+j*2+config.seed%25)*7+3*cos(x*.09+j*6);
  box(x,y,1,165-y,(meadow?['#73586a','#465062','#263f49','#142939']:['#ae5970','#793965','#40254f','#221636'])[j]);
  if(!sea&&rand()<.09)pine(x,y,round(rand()*13+4),'#282043')
 }
 if(sea){
  let water=g.createLinearGradient(0,104,0,160);
  water.addColorStop(0,'#76507a');water.addColorStop(1,'#10173b');box(0,104,160,60,water);
  for(let i=0;i<230;i++){
   let y=104+rand()*58,x=rand()*166;
   alpha(g,.26+.16*sin(i+a*3),()=>box(x+4*sin(a*3+i),y,rand()*9+1,1,abs(x-98)<y*.11?'#ffcd7e':'#d198cd'))
  }
 }else for(let i=0;i<150;i++){
  let x=rand()*160,y=130+rand()*31,h=rand()*7,dx=sin(a*2+i*.02);
  box(x,y-h,1,h,'#376263');box(x+dx,y-h,2,2,['#ffcb90','#e47894','#fff2c3'][i%3])
 }
 c.imageSmoothingEnabled=false;c.drawImage(land,0,0,480,480);c.imageSmoothingEnabled=true
}
function tree(a){
 const rand=rng(config.seed);
 c.save();c.translate(240,358);c.scale(3,3);
 const px=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),w,h)};
 px(-3,-9,6,11,'#613642');
 for(let j=0;j<4;j++){
  let y=-34+j*10,w=9+4*j;
  for(let i=0;i<16;i++){
   let d=round(w*(i+1)/16);
   px(-d,y-15+i,2*d+1,1,'#102638');px(-d,y-15+i,d+2,1,'#20505a');
   px(-d,y-15+i,2,1,'#81c4b2');
   if(i===15)px(-d,y,2*d+1,1,'#bce3d2');
  }
  for(let i=0;i<w;i++){
   let x=(i/w-.5)*w*1.56,k=round(y-4-abs(x)*.30);
   px(x,k,1,1,'#d89047');
   if(i%3===0){
    let col=['#ff6263','#ffc948','#65e4ff','#ffdc90'][Math.floor(rand()*4)];
    glow(c,x,k,5,col,.5+.32*cos(a*4+i+j));px(x,k,1,1,'#fff6d0')
   }
  }
 }
 glow(c,0,-50,11,'#ffc540',.63+.22*sin(4*a));star(c,0,-50,5,'#fff8ac');c.restore()
}
function bursts(a){
 for(let i=0;i<6;i++){
  let f=(a/tau+i/6)%1,x=[152,321,105,264,377,202][i],y=[109,130,183,81,205,156][i];
  if(f>.31)continue;
  let u=f/.31,r=(1-(1-u)**3)*[62,84,48][i%3],col=['#ffd176','#8befff','#ff97a2'][i%3];
  alpha(c,smooth(1-u)*smooth(f*45),()=>{
   glow(c,x,y,72,col,.4*(1-u));
   for(let j=0;j<32;j++){
    let v=j*tau/32+i,d=r*(j%2?.7:1),X=x+d*cos(v),Y=y+d*sin(v)+31*u*u;
    c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();c.moveTo(X,Y);c.lineTo(X-7*cos(v),Y-7*sin(v)-8*u);c.stroke();
    c.fillStyle='#fffcc3';c.fillRect(X-1,Y-1,3,3)
   }
  })
 }
}
function subject(a,show){
 let {focus,sprite}=config;
 if(focus==='tree'){tree(a);return}
 if(!sprite.length&&focus==='lanterns'){lanterns(a);return}
 const t=focus==='boat'&&!sprite.length?317+6*sin(a*3):132+84*show+7*sin(a*2);
 c.save();c.translate(240+(focus==='boat'?48:6)*sin(a),t);
 let z=.57+.43*show;c.scale(z,z);
 glow(c,0,0,108,palette[2],.32);
 if(sprite.length){
  let colors=['','#291439',palette[1],palette[2],'#fffce6'];
  sprite.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v!=='.'){c.fillStyle=colors[+v];c.fillRect((i-8)*8,(j-8)*8,8.1,8.1)}
  }))
 }else if(focus==='crystal'){
  c.rotate(a/6);c.lineCap='round';
  for(let k=0;k<6;k++){
   c.strokeStyle='#d3fbff';c.lineWidth=3.6;
   c.beginPath();c.moveTo(0,0);c.lineTo(0,-78);
   for(let q of [-1,1]){
    c.moveTo(0,-24);c.lineTo(19*q,-35);c.lineTo(0,-48);
    for(let i of [49,59]){c.moveTo(0,-i);c.lineTo(13*q,-i-11)}
   }
   c.stroke();glow(c,0,-78,21,'#77ffff',.9);star(c,0,-78,9+3*sin(a*4),'#ffffff');c.rotate(PI/3)
  }
 }else if(focus==='heart'){
  let z=1+.05*sin(a*6);c.scale(z,z);
  for(let j=-14;j<=14;j++)for(let i=-15;i<=15;i++){
   let x=i/11,y=-j/11;
   if((x*x+y*y-1)**3<x*x*y**3){c.fillStyle=j<-6?'#ff9b94':j<5?'#ff5066':'#c72c57';c.fillRect(5*i,5*j,5.1,5.1)}
  }star(c,-32,-37,11,'#fffbc9')
 }else if(focus==='moon'){
  c.rotate(.2*sin(a));c.fillStyle='#ffedb9';c.beginPath();c.arc(0,0,67,.25,4.55);c.bezierCurveTo(-54,8,18,55,65,16);c.fill();
  star(c,28,-27,17+3*cos(a*4),'#fff5cf')
 }else if(focus==='boat'){
  c.rotate(.08*sin(a*3));c.fillStyle='#ffeaca';c.beginPath();c.moveTo(1,-86);c.lineTo(1,-6);c.lineTo(-42,-6);c.fill();
  c.fillStyle='#ff9161';c.beginPath();c.moveTo(6,-72);c.lineTo(6,-6);c.lineTo(41,-6);c.fill();
  c.fillStyle='#291e40';c.beginPath();c.moveTo(-55,0);c.lineTo(56,0);c.lineTo(34,18);c.lineTo(-33,18);c.fill()
 }else if(focus==='butterflies'){
  for(let i=0;i<5;i++)alpha(c,1,()=>{
   c.translate(77*sin(a+i*tau/5),55*cos(a+i*tau/5)+7*sin(a*4+i));c.rotate(.4*sin(i+a*3));
   for(let q of [-1,1]){let w=12+10*sin(12*a+i);c.fillStyle=['#ffbc94','#89e3ff','#ffc2ca'][i%3];
    c.beginPath();c.ellipse(w*q,-7,w,13,q*-.56,0,tau);c.fill();c.beginPath();c.arc(q*w*.65,8,w*.54,0,tau);c.fill()}
   c.fillStyle='#432646';c.beginPath();c.ellipse(0,0,2.5,11,0,0,tau);c.fill();
   c.strokeStyle='#432646';c.lineWidth=1.4;c.beginPath();c.moveTo(-6,-14);c.lineTo(0,-6);c.lineTo(6,-14);c.stroke()
  })
 }else{
  c.rotate(.15*sin(a));
  for(let j=0;j<9;j++){
   c.rotate(tau/9);let r=40+4*sin(a*3);
   let grad=c.createLinearGradient(0,0,0,80);grad.addColorStop(0,'#bf4677');grad.addColorStop(1,'#ffe3cf');
   c.fillStyle=grad;c.beginPath();c.ellipse(0,r,15,34,0,0,tau);c.fill()
  }
  glow(c,0,0,36,'#ffa600',1);star(c,0,0,19,'#fff7ac')
 }
 c.restore()
}
function atmosphere(a){
 const rand=rng(config.seed+73),kind=config.air;
 for(let i=0;i<76;i++){
  let x=rand()*480+10*sin(a*(i%3+1)+i),y=rand()*480,r=rand()*2+.72;
  const falls=kind==='snow'||kind==='petals';
  if(kind!=='stars')y=(y+480+(falls?1:-1)*480*a/tau)%480;
  alpha(c,(.52+.37*sin(a*3+i))*smooth(y/52)*smooth((480-y)/52),()=>{
   if(kind==='petals'){c.translate(x,y);c.rotate(a*3+i);c.fillStyle='#ffb7c3';c.beginPath();c.ellipse(0,0,r*1.7,r*.72,0,0,tau);c.fill()}
   else if(kind==='stars')star(c,x,y,2*r,'#fff4d3');
   else{
    if(!falls)glow(c,x,y,5*r,'#ff992e',.78);
    c.fillStyle=falls?'#dffaff':'#ffea91';c.fillRect(round(x),round(y),round(r),round(r))
   }
  })
 }
 if(config.event==='shower')for(let i=0;i<9;i++){
  const f=(a/tau+i/9)%1;
  if(f>.18)continue;
  let x=435-i*27-f*1280,y=45+f*1100;
  alpha(c,sin(f*PI/.18),()=>{let gr=c.createLinearGradient(x,y,x+70,y-60);gr.addColorStop(0,'#fffacc');gr.addColorStop(1,'#ffe19400');c.strokeStyle=gr;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+70,y-60);c.stroke();star(c,x,y,6,'#fffccc')})
 }
}
window.frame=n=>{
 const a=tau*n/180,t=n/12,show=smooth((t-4.8)/1.6)*smooth((15-t)/1.5);
 if(photo)hearth(photo,a);
 else{
  if(['village','lake'].includes(config.world))landscape(a,config.world==='lake');else rolling(a);
  if(config.focus==='tree')bursts(a);
  subject(a,show)
 }
 atmosphere(a);
 title(c,word,t,photo?30:config.world==='lake'?28:24);
 return output.toDataURL().split(',')[1]
}
