const $=q=>document.querySelector(q),c=$('canvas').getContext('2d'),audio=$('audio'),panel=$('section'),box=$('article'),keys=new Set
const cyan='#52faff',pink='#ff53b4',gold='#ffd578',images={}
for(let id of [0,1,2,3,4,5,'a0','a1','a2','a3','a4']){let img=new Image;img.src=id+'.png';images[id]=img}
let g,playing=false,last=0,muted=false,heading=[1,0],saveKey='bv2077-v1'
audio.volume=.25
function save(){try{localStorage.setItem(saveKey,JSON.stringify(g))}catch{}}
function menu(title,description,choices){
 playing=false;keys.clear();panel.hidden=false
 box.innerHTML='<small>2077  /  THE FUTURE OF BEAUTY</small><h1>'+title+'</h1><p>'+description+'</p>'
 for(let [label,action] of choices){let b=document.createElement('button');b.textContent=label;b.onclick=action;box.append(b)}
 box.querySelector('button').focus()
}
function home(){
 try{g=JSON.parse(localStorage.getItem(saveKey))}catch{g=null}
 menu('BEAUTYVERSE','Recover eight crystals. Restore Beauty Energy across five worlds.',[...(g?[['Continue',play]]:[]),['New expedition',()=>{if(!g||confirm('Replace your current expedition?'))start(0,0)}]])
}
function play(){playing=true;panel.hidden=true;if(!muted)audio.play().catch(()=>{});save()}
function start(n,score){g={n,score,entry:score,x:106,y:426,hp:100,sh:50,t:0,taken:[],stage:0,safe:1,boost:0,cd:0};play()}
function pause(){if(playing){save();menu('Paused',names[g.n],[['Resume',play],['Restart sector',()=>start(g.n,g.entry)],['Save and exit',home]])}}
function hit(){g.safe=1.35;if(g.sh)g.sh-=25;else g.hp-=25;if(!g.hp)menu('Signal lost','Your suit ran out of energy.',[['Restart sector',()=>start(g.n,g.entry)],['Main menu',home]])}
function near(x,y,r){return Math.hypot(g.x-x,g.y-y)<r}
function openGate(){return g.taken.length>=(g.n?3:6)}
function ready(){return g.n?g.stage===2:g.taken.length===8}
function use(msg=''){
 if(!g?.n||!near(971,550,64)||!openGate()||ready())return
 let [title,lines,options,right]=quiz[g.n][g.stage]
 menu(title,msg+lines.join(' '),options.map((o,i)=>[o,()=>{
 if(i===right){g.stage++;g.score+=250;g.safe=2;save();if(ready())play();else use()}
 else{g.score=Math.max(g.entry,g.score-50);hit();if(g.hp){save();use('Try again. Suit −25. ')}}
 }]))
}
function dash(){if(playing&&g.cd<=0){g.cd=2;g.boost=.17;g.safe=Math.max(g.safe,.32)}}
$('#dash').onclick=dash;$('#use').onclick=()=>{if(playing)use()};$('#pause').onclick=pause
$('#sound').onclick=()=>{muted=!muted;$('#sound').textContent=muted?'♫ Off':'♫ On';if(muted)audio.pause();else audio.play().catch(()=>{})}
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.k)
}
const key=e=>({ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s'}[e.key]||e.key.toLowerCase())
onkeydown=e=>{
 if(!playing){if(['w','s'].includes(key(e))){e.preventDefault();let bs=[...box.querySelectorAll('button')];bs[(bs.indexOf(document.activeElement)+(key(e)=='w'?-1:1)+bs.length)%bs.length].focus()}return}
 keys.add(key(e));if(e.key===' '){e.preventDefault();dash()}if(key(e)==='e')use();if(e.key==='Escape')pause();if(key(e)==='m')$('#sound').click()
}
onkeyup=e=>keys.delete(key(e));onblur=pause
function drones(){
 let routes=[[270,245,270,590],[372,422,795,422],[620,247,620,594],[140,281,785,561],[980,246,980,575]]
 return routes.slice(0,g.n===4?5:g.n?4:3).map(([x,y,X,Y],i)=>{let f=.5+.5*Math.sin(g.t*(1.15+g.n*.19)+i*2);return [x+(X-x)*f,y+(Y-y)*f]})
}
function tick(dt){
 g.t+=dt;g.safe-=dt;g.cd-=dt;g.boost-=dt
 let dx=keys.has('d')-keys.has('a'),dy=keys.has('s')-keys.has('w'),r=Math.hypot(dx,dy)
 if(r&&g.boost<=0)heading=[dx/r,dy/r]
 let speed=dt*(g.boost>0?640:r?215:0)
 for(let i=0;i<2;i++){
 let k=i?'y':'x',old=g[k];g[k]+=speed*heading[i]
 if(g.x<57||g.x>(openGate()?1062:836)||g.y<225||g.y>618||blocks[g.n].some(([x,y])=>g.x>x-15&&g.x<x+139&&g.y>y-15&&g.y<y+51))g[k]=old
 }
 items[g.n].forEach(([x,y],i)=>{if(!g.taken.includes(i)&&near(x,y,34)&&(g.n!==4||i===g.taken.length)){g.taken.push(i);g.score+=100;save()}})
 if(!g.power&&g.sh<50&&near(100,570,33)){g.power=true;g.sh=50;g.score+=100;save()}
 if(g.safe<=0&&drones().some(([x,y])=>near(x,y,37)))hit()
 if(playing&&ready()&&near(993,426,48)){
 if(g.n<4)start(g.n+1,g.score+500)
 else{let score=g.score+500;g=null;save();menu('Grid restored','Beauty Energy restored • '+score+' points',[['Play again',()=>start(0,0)]])}
 }
}
function text(str,x,y,size=20,color='white'){c.fillStyle=color;c.font='bold '+size+'px Arial';c.fillText(str,x,y)}
function ring(x,y,r,col){c.beginPath();c.arc(x,y,r,0,7);c.strokeStyle=col;c.lineWidth=4;c.stroke()}
function render(){
 c.drawImage(images[g?g.n:5],0,0);if(!g)return
 let {n,t,x,y}=g
 c.fillStyle='#0a0920';c.fillRect(0,0,1120,85)
 text('0'+(n+1)+'   /   '+names[n],26,34,26)
 text(ready()?'Enter the portal on the right':openGate()?n?'Approach the lower-right console and press Use':'Collect the last two crystals':n===4?'Activate A → B → C':n?'Collect all three samples':'Collect six crystals to unlock the vault',26,67,20,cyan)
 text('HP '+g.hp,595,46,23,pink);text('Shield '+g.sh,715,46,23,cyan);text(g.taken.length+' / '+items[n].length,885,46,22);text(g.score+' pts',985,46,22,gold)
 for(let [a,b] of blocks[n]){c.fillStyle='#784fb3';c.fillRect(a,b-10,124,46);c.fillStyle='#251951';c.fillRect(a+3,b-7,118,30)}
 if(!openGate()){c.fillStyle=pink;c.fillRect(852,210,6,422)}
 c.shadowBlur=18;c.shadowColor=cyan
 ring(993,426,51,ready()?cyan:'#8463ab');ring(993,426,41+4*Math.sin(t*3),ready()?cyan:'#8463ab')
 text('Portal',966,433)
 if(n&&!ready()){ring(971,550,35,gold);text('Use',952,557,20,gold)}
 if(!g.power){ring(100,570,18,gold);text('+',92,580,28,gold)}
 items[n].forEach(([a,b,name],i)=>{
 if(g.taken.includes(i))return
 let h=b-16+5*Math.sin(t*3+a)
 c.fillStyle=cyan;c.beginPath();c.moveTo(a,h-24);c.lineTo(a+16,h);c.lineTo(a,h+24);c.lineTo(a-16,h);c.fill()
 c.fillStyle='white';c.beginPath();c.moveTo(a,h-24);c.lineTo(a-16,h);c.lineTo(a,h+8);c.fill();text(name,a-38,b+30)
 })
 c.shadowBlur=0
 for(let [a,b] of drones())c.drawImage(images.a4,a-45,b-68)
 c.drawImage(images['a'+(keys.size?Math.floor(t*10)%4:0)],x-45,y-68)
 if(g.safe>0)ring(x,y-20,33,cyan)
 text('WASD / Arrows   Move       Space   Dash       E   Use       Esc   Pause',30,683,21)
 text(g.cd>0?'Dash '+g.cd.toFixed(1)+'s':'Dash ready',935,683,21,cyan)
}
function frame(time){if(playing)tick(Math.min(.033,(time-last)/1000));last=time;render();requestAnimationFrame(frame)}
home();requestAnimationFrame(frame)
