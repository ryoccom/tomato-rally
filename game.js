const entry = document.body.dataset.entry;
const keyboardHint = document.querySelector('#keyboard-hint');
const keyboardHintKey = 'tomato-rally.keyboard-hint.v1';
const desktopKeyboardLayout = matchMedia('(width > 780px) and (hover:hover) and (pointer:fine)');
const mobileGameLayout = matchMedia('(max-width: 780px)');
const practiceMode = entry === 'practice' || entry === 'boss-home';
const sharePreview = entry === 'share';
const progressPrefix = entry === 'main' ? 'tomato-rally'
 : practiceMode ? 'tomato-rally.practice5' : 'tomato-rally.preview.' + entry;
const guideKey = 'tomato-rally.practice5.finished.v1';
const cowGuideKey = guideKey + '.cow-hold';
const rallyFont = practiceMode ? 'RallyPixelPractice' : 'RallyPixel';

const ctx=screenCanvas().getContext('2d'), start=document.querySelector('#start'), msg=document.querySelector('#status'), sound=document.querySelector('#sound');
const skipIntro = document.querySelector('#skip-intro');
const groupPhoto=new Image();groupPhoto.src='assets/images/group-photo.webp';const missedPhoto=new Image();missedPhoto.src='assets/images/missed-photo.webp';
function screenCanvas(){return document.querySelector('#screen')}
const screenBlack='#030407';
const lossFlashDuration=.42;
const ink='#22263c',night='#22263c',rose='#96545a',brick='#df9388',cream='#f8f9ff',gold='#ffd0bf',red='#f04442',darkRed='#b32942',sky='#95c9ee';
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill()}
const dialogueSize=11;
function dialogueRows(text,width){
 ctx.font=dialogueSize+'px '+rallyFont+', monospace';
 const rows=[];let row='';
 for(const ch of text){
   if(row&&ctx.measureText(row+ch).width>width){rows.push(row);row=''}
   row+=ch
 }
 if(row)rows.push(row);
 return rows
}
function label(t,x,y,size,c=cream,align='center'){ctx.font=size+'px '+rallyFont+', monospace';ctx.textAlign=align;ctx.fillStyle=c;ctx.fillText(t,x,y)}
// Shared actor tiles. Hair, brows and shirt are reused in the group portrait.
const head=['   hhhh   ','  hhhhhhh ',' hhsssshh ',' hsbbbsbh ','  ssssbss ','  sslssls ','   sbbss  ','   ssss   '], body=['   www   ','  wwwww  ',' wwrwrww ',' wwrrrww ',' swwwwws ',' s www s ','   hhh   ','   h h   ','   h h   '];
const crowd=new Image();crowd.src='assets/images/crowd.webp';
const newCrowd=new Image();newCrowd.src='assets/images/crowd-rivals.webp';
const flamencoSprite=new Image();flamencoSprite.src='assets/images/crowd-flamenco.webp';
const fourthStageBoss=5,fifthStageBoss=6,flamencoDancer=7;
const residentOrder=[0,1,2,flamencoDancer,3,4];
const residents=[
 {atlas:crowd,column:0,width:120,height:1,grip:[17,48]},
 {atlas:crowd,column:1,width:120,height:1,grip:[16,29]},
 {atlas:crowd,column:2,width:120,height:1,grip:[20,30]},
 {atlas:crowd,column:3,width:120,height:1,grip:[20,35]},
 {atlas:newCrowd,column:0,width:160,height:1,grip:[24,31],fast:true},
 {atlas:newCrowd,column:1,width:160,height:1.16,grip:[30,34]},
 {atlas:newCrowd,column:2,width:160,height:1.03,grip:[28,35]},
 {atlas:flamencoSprite,column:0,width:160,height:1,grip:[17,36],fast:true},
];
function actor(x,y,scale,id,raised=false){
 if(!crowd.complete||!crowd.naturalWidth)return;
 const h=27*scale,w=h*.60,side=id%2?1:-1;
 ctx.save();ctx.translate(x,y);ctx.scale(side,1);
 ctx.drawImage(crowd,(id%4)*120,raised?200:0,120,200,-w/2,-h,w,h);ctx.restore()
}
let thrower=0,origin=[0,0],released=false,passSound=false;
function travelNow(){
 const length=30+stage*4,pace=(length-3)/routeTime();
 const startOfApproach=next-interval();
 if(shot===quotas[stage]&&age<0){
   const from=Math.min(length-3,pace*startOfApproach);
   const u=Math.max(0,Math.min(1,(elapsed-startOfApproach)/(interval()+1.45)));
   return from+(length+1.5-from)*u
 }
 return Math.min(length-3,elapsed*pace)
}
const laneHalfWidth=45,storefrontEdge=69;
function streetScale(z){return 2.35/(1+z*.58)}

let guest=null,backgroundGuest=null,partner=null;
function finalPair(level,turn){return hard&&level===0&&turn===homeQuotas[0]}
function fourthStageFinal(level,turn){return !hard&&level===3&&turn===outwardQuotas[3]}
function pairedTurn(level,turn){return hard?turn%4===0:level>=3&&turn===8}
function randomResident(exclude){
 const available=residentOrder.slice(0,hard?residentOrder.length:stage+1);
 const choices=available.filter(sprite=>sprite!==exclude);
 return choices[Math.floor(Math.random()*choices.length)]??available[0];
}
function finalThrower(level,turn){
 if(turn!==quotas[level])return null;
 if(finalPair(level,turn)||!hard&&level===4)return fifthStageBoss;
 if(!hard&&level===3)return fourthStageBoss;
 return 0;
}
function prepareGuest(forcedSide){
 if(finalPair(stage,shot+1))backgroundGuest=null;
 if(forcedSide===undefined&&backgroundGuest?.nextThrower){
   guest=backgroundGuest;thrower=guest.sprite;backgroundGuest=null;return
 }
 const n=shot+stage,side=forcedSide??((pairedTurn(stage,shot+1)||finalPair(stage,shot+1))?1:[-1,1,-1,1,1,-1,1,-1][n%8]),aim=side<0?'Right':'Left';
 const distance=[3.3,3.8,3.55,3.1][n%4];
 const debut=shot===0?(hard?(stage===4?residentOrder.at(-1):null):residentOrder[stage]):null;
 thrower=(forcedSide===undefined?(finalThrower(stage,shot+1)??debut):null)??randomResident();
 guest={sprite:thrower,side,aim,spot:travelNow()+distance,slide:true,entry:time,exit:null};
}
function guestPosition(person=guest){
 const t=travelNow(),z=Math.max(2.55,person.spot-t),k=2.35/(1+z*.58),side=person.side;
 const settle=1-Math.min(1,(time-person.entry)/(person.nextThrower===false?.18:.52)),leave=person.exit===null?0:Math.min(1,(time-person.exit)/.36);
 const center=128+bend(z,t),wall=center+side*storefrontEdge*k;
 const base=128+side*Math.max(18*k,side*(center-128)+30*k),edge=wall+side*12*k;
 const x=base+(edge-base)*((person.slide?settle**2:0)+leave**2);
 return {x,wall,foot:82+43*k,k,side,z};
}
function pitchAngle(t){return -.05-.22*ease(t/.16)+.46*ease((t-.16)/.08)}
function hand(person=guest){
 const {x,foot,k,side}=guestPosition(person),sprite=residents[person.sprite],h=27*k*sprite.height;
 const [gx,gy]=sprite.grip,hx=(gx-sprite.width/2)*h/200,hy=(gy/200-1)*h,angle=pitchAngle(.24);
 return [x+side*(hx*Math.cos(angle)-hy*Math.sin(angle)),foot-k+hx*Math.sin(angle)+hy*Math.cos(angle),Math.max(.65,h*.038)]
}
function throwTimes(level,turn){
 if(finalPair(level,turn))return [0,.54,1.08,1.62,2.16,2.70,3.24,3.78,5.25,5.65];
 if(fourthStageFinal(level,turn))return [0,.61,1.08,1.96,2.48,3.19,3.66,4.65,5.23,5.72];
 if(hard){
   const difficulty=4-level,count=pairedTurn(level,turn)?5:3+Math.floor(difficulty/2)+(turn%3===0?1:0);
   let delay=0;
   return Array.from({length:count},(_,i)=>{if(i)delay+=[.54,.66,.49][(turn+i)%3]-.028*difficulty;return delay})
 }
 if(pairedTurn(level,turn))return [0,.50,1.02,1.54,2.06];
 if(level===1){
   if(turn===quotas[1]-1)return [0,flight()+.52];
   if(turn===2||turn===5)return [0,.65];
   if(turn===3||turn===6||turn===8)return [0,.65,1.30];
 }
 if(level===2){
   if(turn%3===2||turn===quotas[2])return [0,.58,1.16];
   if(turn%3===0)return [0,.63];
 }
 if(level===3){
   if(turn%3===2)return [0,.44,1.17,1.66];
   if(turn%3===0)return [0,.74,1.19];
 }
 if(level===4){
   if(turn===quotas[4])return [0,.48,.98,1.69,2.14,2.64,3.32,3.78];
   return turn%3===0?[0,.48,1.14,1.60]:[0,.54,1.08];
 }
 return [0];
}
let volley=[];
function fastFlight(duration,windup=.24){return windup+(duration-windup)*.65}
function armThrow(){
 if(!guest)prepareGuest();released=false;passSound=false;
 if((stage>0||hard)&&shot<quotas[stage]&&(shot%4===1||shot%4===3)){
   const side=-guest.side,nextThrower=shot%4===1;
   backgroundGuest={sprite:(nextThrower?finalThrower(stage,shot+1):null)??randomResident(thrower),side,aim:side<0?'Right':'Left',
     spot:guest.spot+2.7,slide:true,entry:time+.18,exit:null,nextThrower,waves:!nextThrower};
 }
 const finale=finalPair(stage,shot);
 partner=(finale||pairedTurn(stage,shot))?{sprite:finale?fourthStageBoss:randomResident(guest.sprite),side:-guest.side,aim:guest.side>0?'Right':'Left',spot:guest.spot+.65,slide:true,entry:time+(finale?0:.42),exit:null}:null;
 const crossStreet=!hard&&stage===1&&shot===quotas[1]-1;
 const relay=hard&&stage<=2&&shot%8===0?[0,1,0,0,1]:hard&&stage<=3?[0,0,1,1,0]:[0,0,1,0,0];
 const delays=!partner&&residents[guest.sprite].fast
   ?[0,.46,1.04].slice(0,[2,3,1][(shot-1)%3])
   :throwTimes(stage,shot);
 const throwsByResident=new Map();
 volley=[];
 for(const [i,delay] of delays.entries()){
   const sender=partner&&(finale?i%2===1:relay[i])?partner:null;
   const person=sender||guest,fast=residents[person.sprite].fast;
   if(fast){
     const count=throwsByResident.get(person)??0;
     if(count===3)continue;
     throwsByResident.set(person,count+1);
   }
   const duration=fast?fastFlight(flight()):!hard&&stage===4&&shot===quotas[4]?.54:flight();
   volley.push({delay,sender,dir:sender?sender.aim:crossStreet&&i?(guest.side<0?'Left':'Right'):guest.aim,
     duration,origin:null,dodged:false,done:false});
 }
}
function drawGuest(person=guest){if(!person||time<person.entry)return;
 const sprite=residents[person.sprite],{atlas,width,column}=sprite;
 if(!atlas.naturalWidth)return;
 const {x,wall,foot,k,side}=guestPosition(person);
 ctx.save();
 if(person.slide){ctx.beginPath();ctx.rect(side<0?wall:-512,-200,side<0?768-wall:wall+512,600);ctx.clip()}

 box(x-5*k,foot,10*k,Math.max(1,k),'#686a77');
 const ball=age<0?null:volley.find(b=>(b.sender||guest)===person&&age>=b.delay&&age<b.delay+.40),t=ball?(age-ball.delay)*(.24/(ball.windup??.24)):0,h=27*k*sprite.height,w=h*width/200;
 ctx.translate(x,foot-k);ctx.scale(side,1);
 if(ball)ctx.rotate(pitchAngle(t));
 const glance=finalPair(stage,shot)&&age>=4.35&&age<5.25&&(person===guest||person===partner);
 if(glance){
   const nod=Math.sin(Math.PI*(age-4.35)/.90);
   ctx.drawImage(atlas,column*width,68,width,132,-w/2,-h*.66,w,h*.66);
   ctx.save();ctx.translate(-h*.055*nod,-h*.68);ctx.rotate(-.14*nod);
   ctx.drawImage(atlas,column*width,0,width,68,-w/2,-h*.32,w,h*.34);ctx.restore()
 }else ctx.drawImage(atlas,column*width,ball?200:0,width,200,-w/2,-h,w,h);
 if(person.waves){
   ctx.save();ctx.translate(-h*.15,-h*.62);ctx.rotate(.52*Math.sin((time-person.entry)*13));
   box(-h*.055,-h*.27,h*.1,h*.3,'#9d5849');box(-h*.05,-h*.34,h*.105,h*.14,'#ffc39b');
   box(h*.04,-h*.29,h*.045,h*.06,'#ffc39b');ctx.restore()
 }
 if(ball&&!ball.origin){const [gx,gy]=sprite.grip;ctx.translate((gx-width/2)*h/200,(gy/200-1)*h);const r=Math.max(.65,h*.038);ctx.scale(r,r);tomato()}
 ctx.restore()
}
function cowImpactOffset(){
 if(!cow||cow.exitAt===null||stillPhotos.matches)return 0;
 const phase=(cow.age-cow.exitAt)/.24;
 return phase>=1?0:6*cow.side*Math.cos(phase*4*Math.PI)*(1-phase)**2;
}
function flightProgress(ball){
 const windup=ball.windup??.24;
 return (age-ball.delay-windup)/(ball.duration-windup)
}
const idealDodgeProgress=.73;
function isJustDodge(ball){
 const flightTime=ball.duration-(ball.windup??.24);
 return Math.abs((flightProgress(ball)-idealDodgeProgress)*flightTime)<=Math.min(.10,flightTime*.15)+1e-9
}
function canEvade(ball){
 if(!ball.origin||ball.done||ball.attempted)return false;
 const u=flightProgress(ball),seconds=ball.duration-(ball.windup??.24);
 const tolerance=Math.min(.5,seconds*(1-idealDodgeProgress));
 return u<1&&Math.abs((u-idealDodgeProgress)*seconds)<=tolerance+1e-9
}
function projectile(ball){
 if(!ball.origin||ball.done)return;
 const u=Math.max(0,Math.min(1,flightProgress(ball)));
 const [ox,oy,gripRadius]=ball.origin,depth=1-.86*u;
 const remaining=(1-u)/depth;
 const clear=ball.dodged?ease((age-ball.evadedAt)/.16):0;
 const side=ball.dir==='Left'?1:-1;
 const lane=128+side*40;
 const x=lane+(ox-lane)*remaining+side*clear*11*u/depth;
 const y=89+(oy-89)*remaining-10*Math.sin(Math.PI*u);
 const r=gripRadius+(2.5*u)/depth;
 ctx.save();ctx.translate(x,y);ctx.rotate((thrower%2?1:-1)*u*1.7);ctx.scale(r,r);tomato();if(canEvade(ball)){ctx.fillStyle="#fff3ce";ctx.fillRect(-.62,-.46,.44,.18)}ctx.restore()
}
function tomato(){
 function shape(pts,color){ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=color;ctx.fill()}
 shape([[-1,-.35],[-.65,-.78],[-.1,-.83],[.3,-.74],[.72,-.63],[1,-.18],[.89,.42],[.45,.74],[-.22,.82],[-.8,.54]],'#9b2742');
 shape([[-.93,-.28],[-.64,-.68],[.2,-.66],[.74,-.44],[.83,.1],[.42,.52],[-.38,.62],[-.82,.3]],'#e33c42');
 shape([[-.82,-.24],[-.57,-.59],[-.16,-.66],[.24,-.54],[.48,-.29],[.29,.18],[-.15,.38],[-.6,.25]],'#ff5949');
 shape([[-.66,-.25],[-.57,-.42],[-.4,-.51],[-.17,-.49],[-.25,-.34],[-.48,-.21]],'#ff9e82');
 shape([[.77,-.07],[.89,.12],[.7,.48],[.36,.66],[-.16,.72],[-.39,.61],[.32,.47],[.56,.27]],'#c53040');
 shape([[-.17,-.69],[0,-.77],[.04,-.94],[.2,-.89],[.18,-.76],[.45,-.68],[.18,-.61],[.07,-.48],[-.02,-.62],[-.28,-.59]],'#326044');
 shape([[-.05,-.7],[.1,-.81],[.18,-.73],[.29,-.68],[.12,-.66],[.04,-.57],[0,-.66]],'#79a460');
}
let mode='title',time=0,hits=0,elapsed=0,shot=0,next=1.3,age=-1,dir='',muted=false,audio,last=0;
const arrows={Up:'↑',Down:'↓',Left:'←',Right:'→'},vec={Up:[0,-1],Down:[0,1],Left:[-1,0],Right:[1,0]},sequence=['Left','Down','Right','Up','Down','Left','Right','Down','Up','Right','Left','Up'];
function beep(f,end,len=.13){if(muted||!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.setValueAtTime(f,audio.currentTime);o.frequency.exponentialRampToValueAtTime(end,audio.currentTime+len);g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+len);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+len)}
function playJustChime(){
 if(muted||!audio||audio.state!=='running')return;
 const now=audio.currentTime;
 for(const [delay,pitch,length] of [[0,988,.055],[.045,1319,.065],[.095,1760,.14]]){
   const at=now+delay,osc=audio.createOscillator(),gain=audio.createGain();
   osc.type='triangle';osc.frequency.setValueAtTime(pitch,at);
   gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.13,at+.006);
   gain.gain.exponentialRampToValueAtTime(.001,at+length);
   osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+length)
 }
}
const stops=['丘の住宅街','花市場','映画館通り','時計塔前','祭りの広場'];
const points=[[32,27],[112,47],[84,87],[174,81],[208,121]],outwardQuotas=[7,8,9,11,13],homeQuotas=[14,13,12,11,10];
let hard=false,quotas=outwardQuotas;
const allStagesKey=progressPrefix + '.all-stages.v1';
let allStages=false,pickingStage=false;
try{allStages=localStorage.getItem(allStagesKey)==='1'||Number(localStorage.getItem(progressPrefix + '.just.v1.home.0'))>0}catch{}
const districts=[[0,5,0,2],[4,0,4,5],[1,3,1,2],[5,2,5,3],[3,4,0,1]];
let stage=0,unlocked=0,returning=false;
const townMap=new Image(), fronts=new Image();townMap.src='assets/images/town-map.webp';fronts.src='assets/images/fronts.webp';
const mapMinaPixels=[
 '    hhhh    ','  hhbbhbhh  ',' hhbbhbbbhh ',' hbhhbhsbhh ',
 ' hhsssssbhh ','  hskssksgo ','   fspfsf   ','   kwrrwk   ',
 '  kwwrrwwk  ',' kfwwrwwwfk ','  skwwwwks  ','   knnnnk   ',
 '   knnnnk   ','   knkknk   ','   kfk kfk  ','  kbbk kbbk '
];
const mapMinaColors={h:'#352330',b:'#794839',s:'#ffcfaa',f:'#d69777',o:'#ffdb78',
 g:'#a46342',p:'#a95c58',r:'#dd3545',w:'#fff6e9',n:'#486a91',k:'#242039'};
const mapMina=document.createElement('canvas');mapMina.width=12;mapMina.height=16;
const minaPen=mapMina.getContext('2d');
mapMinaPixels.forEach((row,y)=>[...row].forEach((c,x)=>{
 if(c!==' '){minaPen.fillStyle=mapMinaColors[c];minaPen.fillRect(x,y,1,1)}
}));
const routeMeter=document.querySelector('#route-meter');
document.querySelector('.route-runner').append(mapMina);
let lastDistance=-1;
function updateRouteMeter(){
 const visible=mode==='play';
 routeMeter.hidden=!visible;
 if(!visible)return;
 const distance=mode==='stageScore'?100:Math.min(100,Math.max(0,Math.round(100*travelNow()/(30+stage*4+1.5))));
 if(distance===lastDistance)return;
 lastDistance=distance;routeMeter.style.setProperty('--distance',distance+'%');routeMeter.setAttribute('aria-valuenow',String(distance))
}
function mapLayout(){
 const height=2*(176+extraHeight);
 const width=Math.max(512,height*1.5),imageHeight=width/1.5;
 return {height,width,imageHeight,left:(512-width)*.4,top:(height-imageHeight)/2}
}
function mapPoint(index,layout){
 const [u,v]=points[index];
 return [layout.left+u*layout.width/256,layout.top+v*layout.imageHeight/152]
}
function mapScreen(){
 const layout=mapLayout();
 ctx.translate(0,-extraHeight);
 ctx.imageSmoothingEnabled=true;box(0,0,512,layout.height,ink);
 if(townMap.complete&&townMap.naturalWidth)ctx.drawImage(townMap,layout.left,layout.top,layout.width,layout.imageHeight);
 for(let i=0;i<5;i++){
  const [x,y]=mapPoint(i,layout),open=pickingStage||i<=unlocked;
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.ellipse(1,9,15,5,0,0,Math.PI*2);ctx.fillStyle='rgba(21,31,44,.35)';ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-10);ctx.bezierCurveTo(17,-18,22,9,5,15);ctx.quadraticCurveTo(0,17,-5,14);ctx.bezierCurveTo(-22,9,-17,-17,0,-10);ctx.closePath();
  ctx.fillStyle=open?'#da3546':'#586983';ctx.strokeStyle='#111827';ctx.lineWidth=i===stage?10:2;ctx.fill();ctx.stroke();
  if(i===stage){ctx.strokeStyle='#ffdb59';ctx.lineWidth=5;ctx.stroke()}
  poly([[-8,-11],[-2,-13],[0,-18],[2,-18],[2,-13],[10,-12],[4,-9],[0,-10],[-5,-8]],open?'#398562':'#627f78');
  box(-10,-3,2,3,open?'#ffa89b':'#96a6bc');ctx.font='bold 18px '+rallyFont+',monospace';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(String(hard?10-i:i+1),0,9);
  if(i===stage){
    poly([[-12,31],[0,19],[12,31]],'#111827');
    poly([[-7,29],[0,22],[7,29]],'#ffdb59');
  }
  ctx.restore()
 }
 const [x,y]=mapPoint(stage,layout),w=stops[stage].length*17+24;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='rgba(24,26,39,.5)';ctx.beginPath();ctx.ellipse(x+31,y+12,11,3,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(mapMina,x+19,y-20,24,32);ctx.restore();
 const left=Math.max(3,Math.min(509-w,x-w/2)),top=Math.max(3,y-49+Math.sin(time*2.8)*2.3);
 ctx.save();ctx.beginPath();ctx.roundRect(left,top,w,26,8);ctx.fillStyle='#fff9ee';ctx.strokeStyle='#29364b';ctx.lineWidth=2.5;ctx.fill();ctx.stroke();
 poly([[x-6,top+25],[x+6,top+25],[x,top+33]],'#29364b');poly([[x-5,top+24],[x+5,top+24],[x,top+30]],'#fff9ee');label(stops[stage],left+w/2,top+19,16,'#29364b');ctx.restore();

 if(pickingStage)box(143,layout.height-29,226,26,ink);
 if(pickingStage)label((hard?'HARD MODE':'NORMAL MODE')+'   '+String(hard?10-stage:stage+1).padStart(2,'0')+' / 10',256,layout.height-9,18,cream);

}
function showMap(){document.body.classList.remove('story');document.body.classList.add('map-select');mode='map';stage=unlocked;start.hidden=true;msg.textContent='';}
function choose(d){if(mode!=='map')return;
 if(pickingStage){
   const index=hard?9-stage:stage;
   const next=(index+(d==='Left'?-1:1)+10)%10;
   hard=next>=5;stage=hard?9-next:next;quotas=hard?homeQuotas:outwardQuotas;
   playDirectionClick();return
 }
 stage=Math.max(0,Math.min(unlocked,stage+(d==='Left'||d==='Up'?-1:1)));playDirectionClick()}

let line=0;
const dialogue=[['ねぇ、ミーナ、朝よ！','朝よ！起きなさい！'],['今日はトマティーナよ、','早く起きて広場にいきなさい！'],['みんながあなたと写真を','撮りたがっていたわ'],['うーん','（写真とるなら、トマト避けていこう）']];
const roomArt=new Image();roomArt.src='assets/images/room-art.webp';
const sleeperArt=new Image();sleeperArt.src='assets/images/sleeper-art.webp';
const castArt=new Image();castArt.src='assets/images/cast-art.webp';
const castCells=[[0, 156, 280], [156, 171, 280], [327, 257, 280], [584, 152, 280], [736, 206, 280], [942, 77, 280], [1019, 166, 280], [1185, 167, 280], [1352, 194, 280]];
let spokenAt=0,sceneBegan=0;
const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
function character(id,x,y,height,clip=null){
 if(!castArt.naturalWidth)return;
 const [sx,sw,sh]=castCells[id],w=height*sw/sh;ctx.save();
 if(clip!==null){ctx.beginPath();ctx.rect(0,0,1152,clip);ctx.clip()}
 ctx.drawImage(castArt,sx,0,sw,sh,x-w/2,y-height,w,height);ctx.restore()
}
// Character heights are in room coordinates, measured at the same floor depth.
const motherWalkHeight=211,minaWalkHeight=motherWalkHeight;
function goDown(t,isGirl){
 const f=ease(t/3.25),step=Math.sin(t*14),girl=isGirl?1:0;
 const x=(girl?337:420)+(978-(girl?337:420))*f;
 const y=(girl?433:417)+91*f+14*Math.sin(Math.PI*f)-Math.abs(step)*3;
 const descend=Math.max(0,t-3.25),k=Math.min(1,descend/1.25);
 if(k>=1)return;
 ctx.save();if(descend>0){ctx.beginPath();ctx.rect(0,0,1152,y);ctx.clip()}ctx.translate(x+14*k,y+134*k);ctx.scale(girl?1+.025*step:1,1);
 character(girl?(step>0?7:6):3,0,0,(girl?minaWalkHeight:motherWalkHeight)*(1-.32*k),null);ctx.restore()
}
const leafFrames=new Image();leafFrames.src='assets/images/leaf-frames.webp';
const leaves=[[211, 36, 126, 160, 0], [556, 174, 110, 54, 160], [956, 164, 79, 124, 214]];
function swayLeaves(t){
 if(!leafFrames.naturalWidth||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 leaves.forEach(([x,y,w,h,row],i)=>{
 const phase=t*1.22-i*.7,wind=(Math.sin(phase)+.28*Math.sin(phase*2.2)) /1.28;
 const f=3+wind*2.99,frame=Math.floor(f);
 ctx.drawImage(leafFrames,126*frame,row,w,h,x,y,w,h);
 ctx.save();ctx.globalAlpha=f-frame;ctx.drawImage(leafFrames,126*(frame+1),row,w,h,x,y,w,h);ctx.restore()
 })
}
function bedroom(){
 const a=time-sceneBegan,elapsedLine=time-spokenAt,exit=line===dialogue.length-1;
 const xTime=exit?elapsedLine-1.1:-1;
 box(0,-extraHeight/2,256,176+extraHeight,'#000');
 ctx.save();ctx.beginPath();ctx.rect(5,12-extraHeight*.35,246,100+extraHeight*.65);ctx.clip();
 const zoom=246/1152;ctx.translate(5,12-87*zoom-extraHeight*.06);ctx.scale(zoom,zoom);
 if(roomArt.naturalWidth)ctx.drawImage(roomArt,0,0,1152,576);
 swayLeaves(a);
 if(xTime<0&&sleeperArt.naturalWidth){
 const nod=line===0?Math.max(Math.sin((a-1.7)*7),0)*ease(a-1.6):Math.max(0,Math.sin(elapsedLine*7))*(elapsedLine<1.7?1:.15);
 ctx.save();ctx.beginPath();ctx.moveTo(160,225);ctx.lineTo(322,225);ctx.lineTo(322,300);ctx.quadraticCurveTo(247,286,160,309);ctx.closePath();ctx.clip();
 const sleepingWidth=minaWalkHeight*.32,sleepingHeight=sleepingWidth*sleeperArt.height/sleeperArt.width;
 ctx.drawImage(sleeperArt,240-sleepingWidth/2,307-sleepingHeight+nod,sleepingWidth,sleepingHeight-nod);ctx.restore()}
 if(xTime<2.4){
 const f=ease(a/1.65),reach=f===1,step=Math.floor(a*6)%2;
 character(reach?2:step,735-331*f,416-3*Math.abs(Math.sin(a*12))*(1-f)+Math.sin(a*2)*Number(reach),reach?206:214)
 }else goDown(xTime-2.4,false);
 if(xTime>=0&&xTime<3.35){
 const rise=ease((xTime-2.6)/.75),cx=240+97*rise,foot=376+57*rise;
 if(xTime<1.35)character(4,cx,foot+10,minaWalkHeight*.73);
 else if(xTime<2.6)character(8,cx,foot+12,minaWalkHeight*.84+5*Math.sin((xTime-1.35)*2));
 else character(5,cx,foot+12*(1-rise),minaWalkHeight*(.90+.10*rise));
 // The quilt is in front of her torso until she clears the side of the bed.
 ctx.save();ctx.beginPath();ctx.moveTo(158,309);ctx.quadraticCurveTo(172,298,203,295);ctx.quadraticCurveTo(260,288,318,300);ctx.lineTo(327,348);ctx.lineTo(337,443);ctx.lineTo(150,443);ctx.closePath();ctx.clip();
 if(roomArt.naturalWidth)ctx.drawImage(roomArt,0,0,1152,576);ctx.restore()
 }


 if(xTime>=3.35)goDown(xTime-3.35,true);
 ctx.restore();
 if(!exit||xTime<2.4){
 const left=65,top=Math.min(114+extraHeight*.30,126+extraHeight*.5);
 if(castArt.naturalWidth){
 ctx.save();ctx.translate(exit?6:56,top+2);if(!exit)ctx.scale(-1,1);
 ctx.drawImage(castArt,exit?1652:1546,0,106,112,0,0,50,53);ctx.restore()
 }
 label(exit?'ミーナ':'おかあさん',left,top+10,9,'#adc5df','left');
 let count=1+Math.floor(Math.max(0,elapsedLine)*23);
 for(const [i,t] of dialogue[line].entries()){
 label(t.slice(0,Math.max(0,count)),left,top+29+i*17,exit&&i===1?10:dialogueSize,'#fff','left');count-=t.length
 }}
 if(xTime>7.5){ctx.save();ctx.globalAlpha=ease((xTime-7.5)/.65);box(0,0,256,176,'#000');ctx.restore()}
}
function intro(){skipIntro.hidden=false;mode='intro';line=0;sceneBegan=spokenAt=time;start.hidden=true;msg.textContent='';document.body.classList.remove('map-select');document.body.classList.add('story')}
const rushSky=new Image();rushSky.src='assets/images/rush-sky.webp';
const rushLogo=new Image();rushLogo.src='assets/images/rush-logo.webp';
const bestKey=progressPrefix + '.highscore.v1';
function readBest(){try{return Math.max(0,parseInt(localStorage.getItem(bestKey),10)||0)}catch{return 0}}
let best=readBest(),newRecord=false;
function clearRecordLabel(width,y,size){
 label('HI SCORE',width/2,y,size,recordColor())
}
function recordColor(){return stillPhotos.matches||Math.floor(time/.65)%2===0?'#fff2a6':'#df9151'}
function recordBest(){if(score<=best)return;best=Math.max(score,readBest());newRecord=score===best;try{localStorage.setItem(bestKey,String(best))}catch{}}
const continueRoute=document.querySelector('#continue-route');
let titleChoice=null;
function selectTitle(button){
 if(titleChoice)titleChoice.classList.remove('title-selected');
 titleChoice=button;button.classList.add('title-selected')
}
function cycleTitle(direction){
 const choices=routeSave?[start,continueRoute,rankOpen]:[start,rankOpen];
 const index=choices.indexOf(titleChoice);
 selectTitle(choices[(index+choices.length+(direction==='Right'?1:-1))%choices.length])
}
function showTitle(){
 pickingStage = false;
 selectTitle(mode === 'over' && routeSave ? continueRoute : start);
 continueRoute.hidden = !routeSave;
 start.classList.remove('return-title');
 hard = false;
 quotas = outwardQuotas;
 document.body.classList.remove('map-select');
 document.body.classList.add('story');
 skipIntro.hidden = true;
 mode = 'titleCard';
 document.querySelector('.game-window').append(start);
 start.classList.add('title-start');
 start.hidden = false;
 start.textContent = !practiceMode && allStages ? 'ステージ選択' : 'START';
 msg.textContent = '';
 pauseButton.hidden = rankOpen.hidden = false;
 draw();
}
skipIntro.onclick=showTitle;
const rankMenu=document.querySelector('#rank-menu'),rankOpen=document.querySelector('#rank-open');
const dailyKey=progressPrefix + '.daily.v1';
let dailyCache={},rankTimer;
function dayStamp(now=new Date()){
 return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
}
function dailyScores(day){
 try{dailyCache=JSON.parse(localStorage.getItem(dailyKey))||dailyCache}catch{}
 return dailyCache.day===day&&Array.isArray(dailyCache.scores)?dailyCache.scores.filter(Number.isFinite):[]
}
function recordDaily(){
 const day=dayStamp(),scores=dailyScores(day);
 scores.push(score);scores.sort((a,b)=>b-a);
 dailyCache={day,scores:scores.slice(0,5)};
 try{localStorage.setItem(dailyKey,JSON.stringify(dailyCache))}catch{}
}
function renderRanking(){
 const now=new Date(),day=dayStamp(now),scores=dailyScores(day);
 document.querySelector('#rank-date').textContent=day.replaceAll('-','/')+' ・ この端末';
 const list=document.querySelector('#rank-list');list.replaceChildren();
 scores.forEach((value,i)=>{
   const row=document.createElement('li'),place=document.createElement('span'),points=document.createElement('strong');
   place.textContent=(i+1)+'位';points.textContent=String(value).padStart(5,'0');row.append(place,points);list.append(row)
 });
 document.querySelector('#rank-empty').hidden=scores.length>0;
 clearTimeout(rankTimer);const next=new Date(now);next.setHours(24,0,0,0);rankTimer=setTimeout(renderRanking,next-now+30)
}
for(const button of [rankOpen,continueRoute,start])button.addEventListener('focus',()=>{if(mode==='titleCard')selectTitle(button)});
rankOpen.onclick=()=>{selectTitle(rankOpen);renderRanking();rankMenu.showModal()};
document.querySelector('#rank-back').onclick=()=>rankMenu.close();
rankMenu.onclose=()=>clearTimeout(rankTimer);
function titleCard(){
 box(0,0,256,176,'#13213a');
 if(rushSky.naturalWidth){const h=176+extraHeight,w=Math.max(256,h*rushSky.naturalWidth/rushSky.naturalHeight);
 ctx.drawImage(rushSky,(256-w)/2,-extraHeight/2,w,h)}
 if(rushLogo.naturalWidth)ctx.drawImage(rushLogo,17,17,208,208*rushLogo.naturalHeight/rushLogo.naturalWidth);
 box(78,138,91,13,'#172641');
 for(let col=0;col<4;col++)box(81+col,141+col,1,7-col*2,'#ffe5a0');
 label('HI SCORE  '+String(best).padStart(5,'0'),128,149,10,best?recordColor():'#fff');
 ctx.save();ctx.resetTransform();ctx.fillStyle='#000';
 const bandTop=Math.floor(ctx.canvas.height-18*screenScale);
 ctx.fillRect(0,bandTop,ctx.canvas.width,ctx.canvas.height-bandTop);ctx.restore();
 label('©Ryoccom',128,171+extraHeight/2,11,'#fff')
}
let finishedBefore=false;
if (practiceMode) { try { finishedBefore = localStorage.getItem(guideKey) === '1'; } catch {} }
function guided(){return !hard&&stage===0&&!finishedBefore}
let score=0;const earned=new Set();
function award(kind,points){const key=stage+'/'+kind;if(!earned.has(key)){earned.add(key);score+=points;recordBest()}}
function scoreText(){return 'SCORE '+String(score).padStart(5,'0')}
const flight=()=>hard?.82-(4-stage)*.06:1.57-stage*.18,interval=()=>hard?.61-(4-stage)*.035:1.18-stage*.135;
const routeDurations=[];
function routeTime(){return routeDurations[(hard?5:0)+stage]??=Array.from({length:quotas[stage]},(_,i)=>fourthStageFinal(stage,i+1)?0:throwTimes(stage,i+1).at(-1)).reduce((a,b)=>a+b,0)+3.28+2.3+quotas[stage]*(flight()+interval())+Math.floor((quotas[stage]-1)/4)*1.65}
function bend(z,travel){const t=travel*.38,amp=[9,20,29,38,47][stage],angle=t+z*(.24+stage*.035);
 const wave=a=>stage<2?Math.sin(a):Math.asin(Math.sin(a))*2/Math.PI;
 const approach=ease((30+stage*4-travel)/8);
 const offset=approach*amp*(wave(angle)-wave(t))*Math.max(0,Math.min(1,z*.65));
 const limit=23*streetScale(Math.max(0,z));return Math.max(-limit,Math.min(limit,offset))}
let stageStartScore=0;
const stillPhotos=window.matchMedia('(prefers-reduced-motion: reduce)');let clearPhotoAt=0;
const fifthClearKey=progressPrefix + '.outward-five-cleared.v1';
let clearedFifth=false;
try{clearedFifth=localStorage.getItem(fifthClearKey)==='1'}catch{}
const routeSaveKey=progressPrefix + '.cleared-route.v1';

let routeSave=clearedFifth?{stage:4,hard:false}:null;
try{
 const saved=JSON.parse(localStorage.getItem(routeSaveKey));
 if(saved&&Number.isInteger(saved.stage)&&saved.stage>=0&&saved.stage<=4&&typeof saved.hard==='boolean')routeSave=saved
}catch{}
function saveRoute(resumeStage){
 routeSave={stage:resumeStage,hard,photo:plazaPhotoLevel};
 if (sharePreview) return;
 try{localStorage.setItem(routeSaveKey,JSON.stringify(routeSave))}catch{}
}
continueRoute.onclick=()=>{
 if(mode!=='titleCard'||!routeSave)return;
 hard=routeSave.hard;quotas=hard?homeQuotas:outwardQuotas;
 stage=unlocked=routeSave.stage;hits=score=0;earned.clear();newRecord=false;
 plazaPhotoLevel=routeSave.photo||0;
 continueRoute.hidden = true;
 moveStartToFooter();
 startStage();
};
let stageJustCount=0,stageJustBest=0,justRecord=false;
const justBests=new Map();
function milestone(){return hard?stage===0:stage===4}
function finishStage(){
 if(hard&&stage===0){allStages=true;try{localStorage.setItem(allStagesKey,'1')}catch{}}
 if(!practiceMode&&!hard&&stage===0)finishedBefore=true;
 if(milestone()){
 const key=progressPrefix + '.just.v1.'+(hard?'home.':'out.')+stage;
 let previous=justBests.get(key)||0;
 try{const n=Number(localStorage.getItem(key));if(Number.isSafeInteger(n))previous=Math.max(n,previous)}catch{}
 justRecord=stageJustCount>previous;
 stageJustBest=Math.max(previous,stageJustCount);
 justBests.set(key,stageJustBest);
 if(justRecord){try{localStorage.setItem(key,String(stageJustBest))}catch{}}

 }
 saveRoute(sharePreview ? stage : hard ? Math.max(0,stage-1) : stage);
 if(!hard&&stage===4){clearedFifth=true;try{localStorage.setItem(fifthClearKey,'1')}catch{}}
 clearPhotoAt=time;mode='stageScore';beep(560,840,.18);start.hidden=true;msg.textContent=''}
const clearPortraits = [1, 2, 3, 4].map(number => {
 const image = new Image();
 image.src = `assets/images/clear-card-mina-${number}.webp`;
 return image;
});
const clearLines=[["ぜんぶよけた！", "結構避けれたかも。", "ちょっとだけトマト風味だ。", "いつの間にこんなに赤くなったの？", "着替え、持ってくればよかった。"], ["見て！　まっしろ！", "あっ、袖にぽつん。", "ほっぺにトマトついちゃった！", "このシャツ、元は白だよ？", "まだ顔は見えてるよね？"], ["今の、見てた？", "これくらいなら、へっちゃら。", "うわ、袖にべちゃってきた！", "シャツがトマト色！", "やばい！もうすぐで真っ赤っか！"], ["今日は身軽かも！", "あっ、肩にひとつぶ。", "ん？　トマトのにおい。", "もう模様ってことにしよ。", "そーっと拭けば……あ、広がった。"], ["この白いシャツ、守りきった！", "しみ、手で隠せるかな？", "ふぅ……髪までトマトのにおい！", "赤もけっこう似合ってる？", "シャツ、洗ったら落ちるかなぁ。"]];
const lossLines=[["えーん、トマトでべちょべちょに", "なっちゃったよー！"], ["今度はよけた……と思ったのに。", "前髪からトマトが、ぽたぽた……。"], ["着替え、持ってくればよかった。", "くつ下まで赤いよー。"], ["お母さーん、洗濯かごに", "トマト一人分、追加でーす。"], ["ぷはっ！　口あけたら、", "トマトの味がした……。"]];
const lossKey=progressPrefix + '.loss-line.v1';
let lossLine=0,nextLossLine=0;
try{const saved=Number(localStorage.getItem(lossKey));if(Number.isInteger(saved)&&saved>=0&&saved<lossLines.length)nextLossLine=saved}catch{}
function resultPicture(width,top,height,scale,paint){
 ctx.save();
 ctx.translate(width*(1-1/scale)/2,top);
 ctx.scale(1/scale,1/scale);
 const pictureHeight=height*scale;
 ctx.beginPath();ctx.rect(0,0,width,pictureHeight);ctx.clip();
 paint(pictureHeight);
 ctx.restore();
}
function stageScoreCard(extraHeight,scale){
 const top=-extraHeight/2,pictureH=103+extraHeight*.57;
 box(0,top,256,176+extraHeight,screenBlack);
 const pan=stillPhotos.matches?1:ease((time-clearPhotoAt)/1.65),zoom=1+.045*pan;
 resultPicture(256,top,pictureH-5,scale,height=>{
   ctx.save();ctx.translate(-8*pan,0);ctx.scale(zoom,zoom);
   if(vistas.naturalWidth)drawStageVista(0,0,256,height);
   ctx.restore();
   const frame=clearPortraits[Math.min(hits,3)];
   if(frame.naturalWidth){
     const width=height*frame.naturalWidth/frame.naturalHeight;
     ctx.drawImage(frame,242-width-2*pan,0,width,height);
   }
 });
 const baseline=top+pictureH;
 label((hard&&stage===0?'HARD MODE':hard?'HARD 0'+(5-stage):'STAGE 0'+(stage+1))+' CLEAR',128,baseline+11,9,cream);
 label(clearLines[stage][hits],128,baseline+28,dialogueSize,'#fff');
 label('STAGE SCORE',20,baseline+43,10,sky,'left');label('+'+(score-stageStartScore),235,baseline+43,13,cream,'right');
 if(milestone())label('HI SCORE  '+String(best).padStart(5,'0'),128,baseline+52,9,gold);
 label('TOTAL SCORE  '+String(score).padStart(5,'0'),128,baseline+65,12,cream)
}
const cardActions=document.querySelector('#card-actions'),cardNote=document.querySelector('#card-note');
let cardFile=null,cardPending=false,cardVersion=0;
const returnChoice=document.querySelector('#return-choice');
const returnTown=document.querySelector('#return-town'),saveCardButton=document.querySelector('#save-card');
let photoChoice=returnTown;
function selectPhotoChoice(button){
 const focusWasInChoices=cardActions.contains(document.activeElement);
 photoChoice?.classList.remove('photo-selected');
 photoChoice=button;
 photoChoice?.classList.add('photo-selected');
 if(focusWasInChoices)photoChoice?.focus({preventScroll:true});
}
returnTown?.addEventListener('click',()=>{
 if(mode!=='photo'||pauseMenu.open)return;
 hard=true;quotas=homeQuotas;stage=4;score=hits=0;earned.clear();newRecord=false;
 returnChoice.hidden = true;
 startStage();
});
function updateCardActions(){
 if (returnChoice) returnChoice.hidden=mode!=='photo';
 const loss=mode==='over',photoScene=loss||mode==='photo'||mode==='familyPhoto';
 const visible=loss?time-endTime>=lossFlashDuration:photoScene||mode==='stageScore';
 if(cardActions.hidden===visible){
   cardActions.hidden=!visible;cardVersion++;cardFile=null;cardPending=false;cardNote.textContent=''
 }
 if(!visible||cardPending||cardFile||time-(photoScene?endTime:clearPhotoAt)<(mode==='familyPhoto'?3.4:loss?1.8:photoScene?1.5:.65))return;
 const portrait=loss?missedPhoto:photoScene?(hard?familyPhoto:groupPhoto):clearPortraits[Math.min(hits,3)];
 if(!portrait.naturalWidth||(!photoScene&&!vistas.naturalWidth))return;
 const stageNumber=String(hard?10-stage:stage+1).padStart(2,'0');
 const version=cardVersion,filename=(loss?'Tomatina-GameOver-'+(hard?'Home':'Out')+'-'+(stage+1):'Tomatina-Stage-'+stageNumber)+'-'+score+'.png';
 cardPending=true;
 const canvas=document.createElement('canvas'),source=screenCanvas();
 const contentHeight=Math.round(source.height*resultHeightRatio);
 canvas.width=1024;canvas.height=Math.round(1024*contentHeight/source.width);
 const pen=canvas.getContext('2d');pen.imageSmoothingEnabled=false;
 pen.drawImage(source,0,0,source.width,contentHeight,0,0,canvas.width,canvas.height);
 canvas.toBlob(blob=>{
   if(version!==cardVersion)return;
   cardPending=false;
   if(blob)cardFile=new File([blob],filename,{type:'image/png'})
 },'image/png')
}
async function saveCard(){
 const file = cardFile;
 if (!file) {
   cardNote.textContent = '画像を準備中…';
   return;
 }
 const shareData = {files:[file]};
 if (matchMedia('(any-pointer: coarse)').matches && navigator.canShare?.(shareData)) {
   cardNote.textContent = '共有メニューで「画像を保存」を選んでください';
   try {
     await navigator.share(shareData);
     return;
   } catch (error) {
     if (file !== cardFile) return;
     if (error.name === 'AbortError') {
       cardNote.textContent = '';
       return;
     }
   }
 }
 const link = document.createElement('a'), url = URL.createObjectURL(file);
 link.href = url;
 link.download = file.name;
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(() => URL.revokeObjectURL(url), 30000);
 cardNote.textContent = '画像のダウンロードを開始しました'
}
saveCardButton.onclick=saveCard;

let shutterAt=Infinity,plazaPhotoLevel=0;
function takePhoto(){
 if(mode!=='plaza'||plazaLine!==4)return;
 plazaPhotoLevel=stainLevel();mode='photo';endTime=time;shutterAt=Infinity;start.hidden=true;
 selectPhotoChoice(returnTown);
 shutterClick();
}
function shutterClick(){
 if(muted||!audio)return;
 // Two short mechanical transients: curtain opens, then snaps shut.
 const rate=audio.sampleRate,buffer=audio.createBuffer(1,Math.ceil(.17*rate),rate);
 const samples=buffer.getChannelData(0);let previous=0;
 for(let i=0;i<samples.length;i++){
   const t=i/rate,noise=Math.random()*2-1;
   const click=Math.exp(-t/.009),snap=t>=.047?Math.exp(-((t-.047)/.019)):0;
   samples[i]=(.55*click+.31*snap)*(noise-previous)*.5+.14*click*Math.sin(2*Math.PI*930*t);
   previous=noise
 }
 const source=audio.createBufferSource();source.buffer=buffer;source.connect(audio.destination);source.start()
}
function moveStartToFooter(){
 document.querySelector('footer').append(start);
 start.classList.remove('title-start');
}
function startStage(nearBoss = false){
 keyboardHint?.setAttribute('hidden', '');
 try {
   audio ??= new AudioContext();
   audio.resume().catch(() => {});
 } catch {}
 document.body.classList.remove('map-select');
 mode = 'play';
 pickingStage = false;
 if (hard) saveRoute(stage);
 towelVisit = towelWipe = null;
 towelOffered = false;
 justUntil = -1;
 viewX = viewTargetX = viewHoldUntil = 0;
 stageJustCount = 0;
 stageStartScore = score;
 volley = [];
 cow = null;
 cowSeen = nearBoss;
 guest = backgroundGuest = partner = null;
 shot = nearBoss ? quotas[stage] - 1 : 0;
 elapsed = nearBoss ? routeTime() - 7 : 0;
 age = -1;
 next = elapsed + 1.3;
 start.hidden = true;
 msg.textContent = '';
 beep(320,650);
}
function startBossPractice(returnTrip){
 hard = returnTrip;
 quotas = hard ? homeQuotas : outwardQuotas;
 stage = unlocked = hard ? 0 : 4;
 score = hits = 0;
 earned.clear();
 newRecord = false;
 moveStartToFooter();
 startStage(true);
}
function begin(){
 if (sharePreview) return;
 switch (mode) {
   case 'titleCard':
     if (practiceMode) {
       startBossPractice(entry === 'practice');
       return;
     }
     continueRoute.hidden = true;
     stage = unlocked = hits = score = 0;
     earned.clear();
     newRecord = false;
     moveStartToFooter();
     showMap();
     pickingStage = allStages;
     return;
   case 'map':
     startStage();
     return;
   case 'intro':
     if (line >= dialogue.length - 1) return;
     line++;
     spokenAt = time;
     if (line === dialogue.length - 1) {
       start.hidden = true;
       msg.textContent = '';
     }
     return;
   case 'plaza':
     if (plazaLine === 4) takePhoto();
     else if (++plazaLine === 4) shutterAt = time + .95;
     return;
   case 'photo':
     photoChoice?.click();
     return;
   case 'home':
     if (homeLine < 2) {
       homeLine++;
       homeSpoke = time;
     } else {
       mode = 'familyPhoto';
       endTime = time;
       shutterClick();
       start.hidden = true;
     }
     return;
   case 'credits':
     fireRollTomato();
     return;
   case 'stageScore':
     if (hard && stage > 0) {
       stage--;
       startStage();
     } else if (hard) {
       recordDaily();
       mode = 'home';
       homeSpoke = time;
       homeLine = 0;
       start.hidden = true;
       msg.textContent = '';
     } else if (stage === 4) {
       end(true);
     } else {
       unlocked = Math.max(unlocked, stage + 1);
       showMap();
     }
     return;
   case 'over':
     score = hits = unlocked = stage = 0;
     earned.clear();
     showTitle();
     return;
 }
}
const restingCow=new Image();restingCow.src='assets/images/resting-cow.webp';
let cow=null,cowSeen=false;
const heldDirs=new Map(),holdSeconds=.45;
let cowHintSeen=false;
if (practiceMode) { try { cowHintSeen = localStorage.getItem(cowGuideKey) === '1'; } catch {} }
function releaseDirection(id){
 const dir=heldDirs.get(id);heldDirs.delete(id);
 if(cow&&dir===cowDirection()&&![...heldDirs.values()].includes(dir))cow.hold=0
}
function clearHeld(){heldDirs.clear();if(cow)cow.hold=0}
window.addEventListener('blur',clearHeld);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearHeld()});
document.addEventListener('keyup',e=>releaseDirection(e.key));

function cowDirection(){return cow.side<0?'Right':'Left'}
const cowContactDepth=.72,cowExitDuration=.68;
function cowDepth(){return Math.max(cowContactDepth,cow.spot-travelNow())}
// Short voiced reactions synthesized as vowel sounds.
const hitVoices = [
 'assets/audio/hit-voice-01.wav',
 'assets/audio/hit-voice-02.wav',
 'assets/audio/hit-voice-03.wav',
 'assets/audio/hit-voice-04.wav',
 'assets/audio/hit-voice-05.wav'
];
// Fetch shared voice samples before play. Decode only the clips that are used.
const hitVoiceSamples = hitVoices.map(url => fetch(url)
 .then(response => response.ok ? response.arrayBuffer() : null)
 .catch(() => null));

const hitBuffers=[];
let activeCryGain=null,previousHitVoice=-1;
async function playHitVoice(){
 if(muted||audio?.state!=='running')return;
 const count=hitVoices.length;
 const index=previousHitVoice<0?Math.floor(Math.random()*count):(previousHitVoice+1+Math.floor(Math.random()*(count-1)))%count;
 previousHitVoice=index;
 hitBuffers[index] ??= hitVoiceSamples[index].then(bytes =>
  bytes ? audio.decodeAudioData(bytes).catch(() => null) : null
 );
 const buffer = await hitBuffers[index];
 if (!buffer || muted || audio.state !== 'running') return;
 const voice=audio.createBufferSource(),gain=audio.createGain();
 if(activeCryGain)activeCryGain.gain.setTargetAtTime(.001,audio.currentTime,.018);
 activeCryGain=gain;voice.onended=()=>{if(activeCryGain===gain)activeCryGain=null;gain.disconnect()};
 voice.buffer=buffer;gain.gain.value=.32;
 voice.connect(gain);gain.connect(audio.destination);voice.start()
}
function resolveThrows(){
 for(const ball of volley){
   if(!ball.origin&&age>=ball.delay+(ball.windup??.24)){
     ball.origin=hand(ball.sender||guest);
     if(ball.delay)beep(210,340,.07);
   }
   if(ball.done||age<ball.duration+ball.delay)continue;
   ball.done=true;
   if(ball.dodged){
     if(!ball.just)beep(680,90,.1);
     continue;
   }
   stainTimes[hits]=time;
   hits++;
   playHitVoice();
   if(hits===5){end(false);return}
 }
}
function finishCow(dodged){
 if(dodged) cow.dodgedAt=cow.age;
 else {
   cow.exitAt=cow.age;cow.exitDepth=cowDepth();
   const side=-cow.side;
   thrower=randomResident();guest={sprite:thrower,side,aim:side<0?'Right':'Left',spot:travelNow()+3.4,slide:true,entry:time-.23,exit:null};
   partner=backgroundGuest=null;age=0;
   const duration=residents[guest.sprite].fast?fastFlight(.62,.12):.62;
   volley=[{dir:guest.aim,delay:0,windup:.12,duration,origin:null,dodged:false,done:false}]
 }
 if(dodged){award('cow',100);beep(600,820,.09)}
 else beep(95,42,.2);

}
function drawRestingCow(){
 if(!cow||!restingCow.naturalWidth)return;
 const t=cow.exitAt??cow.dodgedAt??cow.age,enter=ease(t/.85);
 const pass=cow.exitAt===null?0:ease((cow.age-cow.exitAt)/cowExitDuration);
 const passing=cow.dodgedAt!==null;
 const approach=3/(passing?Math.max(.16,cow.spot-travelNow()):(cow.exitDepth??cowDepth()));
 const x=128+cow.side*((150-117*enter)*approach+185*pass),foot=82+31*approach;
 const width=45*approach,frame=passing?3:t<.85?Math.floor(t*8)%2:t<1.14?2:3;
 ctx.save();ctx.translate(x,foot);ctx.scale(-cow.side,1);
 ctx.fillStyle='rgba(60,42,49,.28)';ctx.beginPath();ctx.ellipse(0,0,width*.43,width*.055,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(restingCow,192*frame,0,192,146,-width/2,-width*146/192,width,width*146/192);
 ctx.restore();
 if(cow.hint&&!passing&&cow.exitAt===null){
   label(cowDirection()==='Right'?'右を長押し！':'左を長押し！',128,129,12,cream);
   box(116,133,24,21,ink);label(arrows[cowDirection()],128,149,17,cream)
 }

}
let viewX=0,viewTargetX=0,viewHoldUntil=0;
function updateView(dt){
 if(cow&&cow.exitAt===null&&!stillPhotos.matches){
   const directions=new Set(heldDirs.values());
   if(directions.size===1){
     const sign=directions.has('Right')?1:-1;
     viewX=Math.max(-12,Math.min(12,viewX+sign*dt*18));
     return
   }
 }
 const target=!cow&&time<viewHoldUntil?viewTargetX:0;
 viewX=stillPhotos.matches?0:target+(viewX-target)*Math.exp(-dt*(target?20:12));
}
const towelMother=new Image();towelMother.src='assets/images/towel-mother.webp';
let towelVisit=null,towelOffered=false,towelWipe=null;
function offerTowel(){
 if(towelOffered||(!hard&&stage!==4)||hits===0||age>=0||guest||cow||shot>=quotas[stage]||shot<2)return false;
 towelOffered=true;
 towelVisit={side:Math.random()<.5?-1:1,entry:time,exit:null,slide:true,spot:travelNow()+3.8,caught:false};
 return true
}
function catchTowel(direction){
 const visit=towelVisit;
 if(!visit||visit.caught||direction!==(visit.side<0?'Left':'Right'))return;
 const t=time-visit.entry;
 if(t<1.2||t>2.2)return;
 visit.caught=true;
 towelWipe={index:hits-1,start:time,rubs:0,chimed:false};
 hits=Math.max(0,hits-1)
}
function drawTowel(x,y,size,tilt){
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(size,size);
 towelCloth();ctx.restore()
}
function towelCloth(){
 poly([[-7,-4],[-4,-6],[4,-5],[7,-2],[7,3],[5,5],[-5,5],[-7,3]],'#245d78');
 poly([[-6,-4],[-4,-5],[4,-4],[6,-2],[5,3],[-5,4],[-6,2]],'#98e2ec');
 poly([[-6,-4],[-4,-5],[4,-4],[3,-3],[-4,-4],[-6,-2]],'#d1f5f6');
 poly([[4,-4],[6,-2],[6,3],[5,4],[3,4],[4,2]],'#52acc5');
 poly([[-5,2],[-2,2],[0,1],[3,2],[2,3],[-4,4]],'#73c7d8');
 poly([[-5,-3],[-4,-4],[-3,3],[-4,3]],'#fffbeb');
 poly([[-3,-3],[-2,-3],[-1,3],[-2,3]],'#dff8f8');
 box(0,-3,2,1,'#b4edf0');box(1,-1,2,1,'#b4edf0');
 box(-5,4,8,1,'#438fab');
}
const stainCorners=[[13,22],[244,152],[242,23],[14,151]];
const stainTimes = [];
function stainAge(index){
 return !stillPhotos.matches && stainTimes[index] !== undefined ? time - stainTimes[index] : Infinity;
}
const wipeContactTime = .16, wipeStrokeTime = .32, wipeStrokeCount = 3;
const wipeFinishTime = wipeContactTime + wipeStrokeTime * wipeStrokeCount;
const wipeExitTime = .23;
function updateTowelWipe(){
 if (!towelWipe) return;
 const elapsed = time - towelWipe.start;
 if (towelWipe.rubs < wipeStrokeCount && elapsed >= wipeContactTime + wipeStrokeTime * towelWipe.rubs) {
   towelRubSound(towelWipe.rubs);
   towelWipe.rubs++;
 }
 if (!towelWipe.chimed && elapsed >= wipeFinishTime) {
   towelWipe.chimed = true;
   recoveryChime();
 }
 if (elapsed >= wipeFinishTime + wipeExitTime) towelWipe = null;
}
function renderTowelWipe(){
 const wipe=towelWipe;
 if(!wipe)return;
 const age=time-wipe.start;
 const [x,y]=stainCorners[wipe.index],side=x<128?1:-1;
 const sweep=Math.max(0,Math.min(wipeStrokeCount,(age-wipeContactTime)/wipeStrokeTime));
 const stroke=Math.min(wipeStrokeCount-1,Math.floor(sweep)),t=ease(sweep-stroke);
 const forward=stroke%2===0;
 const along=forward?t:1-t;
 const handX=x+side*(-32+along*82),handY=y+30-25*stroke-25*t;
 // Keep the untouched rows and the unswept part of the current row.
 ctx.save();ctx.translate(x,y);ctx.scale(side,1);
 ctx.beginPath();
 const rowBottom=55-35*stroke,rowTop=rowBottom-35,edge=-52+104*along;
 ctx.rect(-55,-60,110,rowTop+60);
 ctx.rect(forward?edge:-55,rowTop,forward?55-edge:edge+55,35);
 ctx.clip();ctx.scale(side,1);splat(0,0,1.9,stainAge(wipe.index));ctx.restore();
 const contact=ease(age/wipeContactTime),exit=ease((age-wipeFinishTime)/wipeExitTime);
 ctx.save();ctx.globalAlpha=1-exit;
 ctx.translate(handX+side*(1-contact)*35,handY+18*(1-contact)-15*exit);
 ctx.rotate(side*(-.15+.25*(forward?t:1-t)));ctx.scale(side*(.7+.3*contact),.7+.3*contact);
 ctx.scale(4.7,3.7);
 towelCloth();
 ctx.restore()
}
function recoveryChime(){
 if(muted||audio?.state!=='running')return;
 const now=audio.currentTime;
 [988,1319,1568,2093].forEach((pitch,i)=>{
   const start=now+i*.065, end=start+(i===3?.42:.18);
   const bell=audio.createOscillator(), volume=audio.createGain();
   bell.type=i===3?'sine':'triangle';bell.frequency.value=pitch;
   volume.gain.setValueAtTime(.0001,start);
   volume.gain.exponentialRampToValueAtTime(.27,start+.008);
   volume.gain.exponentialRampToValueAtTime(.0001,end);
   bell.connect(volume);volume.connect(audio.destination);
   bell.start(start);bell.stop(end);
 })
}
function towelRubSound(stroke){
 if(muted||audio?.state!=='running')return;
 const now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
 const filter=audio.createBiquadFilter();
 const pitch=[700,820,760][stroke];
 filter.type='lowpass';
 filter.frequency.setValueAtTime(2300,now);
 osc.type='sawtooth';
 osc.frequency.setValueAtTime(pitch,now);
 osc.frequency.exponentialRampToValueAtTime(pitch*1.75,now+.048);
 osc.frequency.exponentialRampToValueAtTime(pitch*.78,now+.15);
 gain.gain.setValueAtTime(.001,now);
 gain.gain.exponentialRampToValueAtTime(.23,now+.02);
 gain.gain.exponentialRampToValueAtTime(.001,now+.16);
 osc.connect(filter);filter.connect(gain);gain.connect(audio.destination);
 osc.start(now);osc.stop(now+.17)
}

function drawTowelMother(){
 const v=towelVisit,{x,foot,k,side}=guestPosition(v),t=time-v.entry;
 const h=29*k,w=h*.85;
 ctx.save();ctx.translate(x,foot);ctx.scale(side,1);
 if(towelMother.naturalWidth){
   const fw=towelMother.width/2;ctx.drawImage(towelMother,t<1?0:fw,0,fw,towelMother.height,-w/2,-h,w,h)
 }else character(0,0,0,h);
 ctx.restore()
}
function drawFlyingTowel(){
 if(!towelVisit||towelVisit.caught)return;
 const t=(time-towelVisit.entry-1)/1.2;
 if(t<0||t>1)return;
 const {x,foot,k,side}=guestPosition(towelVisit),startX=x-side*9*k,startY=foot-20*k;
 drawTowel(startX+(128+side*43-startX)*t,startY+(123-startY)*t-27*Math.sin(Math.PI*t),.45+1.1*t,Math.sin(t*7)*.23)
}

function playDirectionClick(){
 if (muted || !audio) return;
 if (audio.state === 'suspended') {
   audio.resume().then(()=>{if(audio.state==='running'&&!pauseMenu.open)playDirectionClick()}).catch(()=>{});
   return;
 }
 if (audio.state !== 'running') return;
 const now = audio.currentTime;
 const click = audio.createOscillator(), gain = audio.createGain();
 click.type = 'triangle';
 click.frequency.setValueAtTime(880, now);
 click.frequency.exponentialRampToValueAtTime(520, now + .035);
 gain.gain.setValueAtTime(.095, now);
 gain.gain.exponentialRampToValueAtTime(.0001, now + .045);
 click.connect(gain);
 gain.connect(audio.destination);
 click.start(now);
 click.stop(now + .048);
}
function move(d){if(d!=="Left"&&d!=="Right")return;if(mode==='intro'&&d==='Right'){showTitle();return}if(mode==='titleCard'){cycleTitle(d);playDirectionClick();return}if(mode==='map'){choose(d);return}
 if(mode==='photo'&&returnTown){selectPhotoChoice(d==='Left'?saveCardButton:returnTown);playDirectionClick();return}
 if(mode!=='play')return;
 playDirectionClick();
 if(towelVisit){catchTowel(d);viewTargetX=d==='Right'?3:-3;viewHoldUntil=time+.16;return}
 if(cow&&cow.exitAt===null)return;
 viewTargetX=d==='Right'?3:-3;viewHoldUntil=time+.16;
const ball=volley.find(canEvade);if(ball){ball.attempted=true;if(d!==ball.dir)return;ball.dodged=true;ball.evadedAt=age;const just=isJustDodge(ball);
 if(just){stageJustCount++;ball.just=true;justUntil=time+.60;playJustChime()}
 award(cow?'cow-ambush':shot+'-'+ball.delay,just?200:100)}}
let justUntil=-1,avoided=false;
let endTime=0;function end(win){recordDaily();if(!win){saveRoute(stage);lossLine=nextLossLine;nextLossLine=(lossLine+1)%lossLines.length;try{localStorage.setItem(lossKey,String(nextLossLine))}catch{}}finishedBefore=true;if (practiceMode) { try { localStorage.setItem(guideKey, "1"); } catch {} }endTime=time;plazaLine=0;mode=win?'plaza':'over';start.hidden=true;msg.textContent='';beep(win?840:200,win?620:48,.3)}
const hardPlayRate=1.15;
function update(dt){
 // The same clock drives forward travel, street actors, windups and ball flight.
 if(mode==='play'&&hard)dt*=hardPlayRate;
 time+=dt;
 if(mode==='familyPhoto'&&time-endTime>=familyPhotoHold)startCredits();
 if(mode==='credits'){
   updateCredits(dt);
   return
 }
 if(mode==='plaza'&&plazaLine===4&&time>=shutterAt){takePhoto();return}if(mode==='intro'&&line===dialogue.length-1&&time-spokenAt>=9.3){showTitle();return}if(mode!=='play')return;
 updateView(dt);
 updateTowelWipe();
 if(cow&&cow.exitAt!==null){
   cow.age+=dt;age+=dt;resolveThrows();
   if(mode==='play'&&volley[0].done){cow=null;guest.exit=time;age=-1;next=elapsed+interval()}
   return
 }
 const facingFinalThrowers=age>=0&&(fourthStageFinal(stage,shot)||shot===quotas[stage]&&(hard?stage===0:stage===4));
 if(!facingFinalThrowers)elapsed+=dt;
 if(cow){
   next+=dt;
   cow.age+=dt;
   if(cow.age>=.85&&cow.dodgedAt===null&&cow.exitAt===null){
     if (guided() && !cowHintSeen) {
      cow.hint = cowHintSeen = true;
      if (practiceMode) { try { localStorage.setItem(cowGuideKey, '1'); } catch {} }
     }
     const directions=[...heldDirs.values()];
     cow.hold=directions.length&&directions.every(d=>d===cowDirection())?cow.hold+dt:0;
     if(cow.hold>=holdSeconds&&cowDepth()>cowContactDepth)finishCow(true)
   }
   if(cow.dodgedAt===null&&cow.exitAt===null&&cowDepth()<=cowContactDepth)finishCow(false);
   if(cow.dodgedAt!==null ? travelNow()>=cow.spot : cow.exitAt!==null&&cow.age-cow.exitAt>=cowExitDuration)cow=null;
   return
 }
 if(backgroundGuest&&!backgroundGuest.nextThrower){
   const linger=backgroundGuest.waves?1.55:.42;
   if(time>=backgroundGuest.entry+linger)backgroundGuest.exit=backgroundGuest.entry+linger;
   if(backgroundGuest.exit!==null&&time>=backgroundGuest.exit+.36)backgroundGuest=null
 }
 if(partner&&partner.exit!==null&&time-partner.exit>=.36)partner=null;
 if(guest&&guest.exit!==null&&time-guest.exit>=.36)guest=null;
 if(towelVisit){
   next+=dt;
   const directions=[...new Set(heldDirs.values())];
   if(directions.length===1)catchTowel(directions[0]);
   if(time-towelVisit.entry>=2.2&&towelVisit.exit===null)towelVisit.exit=time;
   if(towelVisit.exit!==null&&time-towelVisit.exit>=.36)towelVisit=null;
   return
 }
 if(offerTowel())return;
 if(!cowSeen&&!guest&&age<0&&shot===(stage===0?2:4)){
   cowSeen=true;cow={side:stage%2?1:-1,age:0,hold:0,hint:false,spot:travelNow()+3,dodgedAt:null,exitAt:null,exitDepth:null};return
 }
 if(!guest&&age<0&&shot<quotas[stage]&&elapsed>=next-.52)prepareGuest();if(age<0&&elapsed>=next&&shot<quotas[stage]){dir=sequence[(stage*2+shot++)%sequence.length];age=0;avoided=false;armThrow();beep(190,280,.1)}if(age>=0){age+=dt;
 if(!hard&&stage===1&&volley.length===2&&volley[0].done&&guest.aim!==volley[1].dir)prepareGuest(-guest.side);
 resolveThrows();if(mode!=='play')return;
 if(volley.every(b=>b.done)){guest.exit=time;if(partner)partner.exit=time;age=-1;next=elapsed+interval()+(shot%4===0&&shot<quotas[stage]?1.65:0)}}
 if(mode==='play'&&shot===quotas[stage]&&age<0&&elapsed>=next+1.45){finishStage()}}
// Buildings stay at fixed addresses as the camera travels towards the square.
const shops=[
 ['PAN',34,'#e9ae82',darkRed],['CINE',49,'#54a487',gold],
 ['HOTEL',76,'#a78761',cream],['JAZZ',43,'#594263',gold],
 ['FLOR',33,'#54a487',cream],['POST',53,'#a78761',gold]
];
// Side elevations reuse one upper-storey window from each illustrated facade.
const sideMaterials=[
 ['#ce9189','#ecc0ac','#aa756e'],['#a6a6be','#d2ccdb','#777c96'],
 ['#b9b7c5','#e4dfe1','#9191a5'],['#656589','#a4a0b7','#505473'],
 ['#c2b1a8','#e4d6c2','#938e87'],['#b17f78','#ddbeb0','#935e58']
];
const sideTextures=[];
function sideTexture(kind,h){
 if(sideTextures[kind])return sideTextures[kind];
 const tile=document.createElement('canvas');tile.width=80;tile.height=h*4;
 const pen=tile.getContext('2d'),height=tile.height;
 const [plaster,stone,joint]=sideMaterials[kind];
 pen.fillStyle=plaster;pen.fillRect(0,0,80,height);
 const band=(y,depth,color)=>{pen.fillStyle=color;pen.fillRect(0,y,80,depth)};
 for(let row=0;row<height;row+=10){
   pen.globalAlpha=kind===5?.52:.18;band(row,1,joint);
   for(let x=(row%20?8:22);x<80;x+=29)pen.fillRect(x,row,1,10)
 }
 pen.globalAlpha=1;
 for(let i=0;i<5;i++){pen.fillStyle=i%2?stone:plaster;pen.fillRect(0,i*height/5,5,height/5-1)}
 band(2,5,stone);band(7,2,joint);band(height-13,3,stone);band(height-10,10,joint);
 const rows=kind===2?3:2;
 const source=[[49,63,86,126],[60,365,63,105],[65,68,75,108],[44,108,85,129],[59,72,82,125],[47,211,80,135]][kind];
 for(let i=0;i<rows;i++){
   const y=Math.floor(15+i*(height-24)/rows),wh=Math.floor((height-24)/rows*.64);
   for(const x of [12,46]){
     pen.fillStyle=joint;pen.fillRect(x-2,y-2,24,wh+6);
     if(fronts.naturalWidth)pen.drawImage(fronts,(kind%3)*512+source[0],Math.floor(kind/3)*512+source[1],source[2],source[3],x,y,20,wh);
     pen.fillStyle=stone;pen.fillRect(x-3,y+wh+1,26,3)
   }
   if(i<rows-1){band(y+wh+9,3,stone);band(y+wh+12,1,joint)}
 }
 if(fronts.naturalWidth)sideTextures[kind]=tile;
 return tile
}
function drawSideWall(kind,edge,h,side,roofInset){
 const tile=sideTexture(kind,h),depth=8;
 // Each narrow strip follows the receding roofline and pavement.
 for(let i=0;i<16;i++){
   const t=(i+.5)/16,top=-h+roofInset+5*t,bottom=-4*t;
   const x=edge-side*depth*(side<0?i:i+1)/16;
   ctx.drawImage(tile,i*5,0,5,tile.height,x,top,depth/16+.06,bottom-top)
 }
}
function facade(kind,x,y,k,side){
 const [name,h,wall,trim]=shops[kind],w=stage===4&&fronts.naturalWidth?h:44;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(k,k);
 let l=side<0?-w:0,r=l+w,edge=side<0?r:l;
 if(stage===4&&fronts.naturalWidth){
   drawSideWall(kind,edge,h,side,10);
   ctx.drawImage(fronts,(kind%3)*512,Math.floor(kind/3)*512,512,512,l,-h,w,h);
   ctx.restore();return
 }
 drawSideWall(kind,edge,h,side,0);
 box(l,-h,w,h,wall);box(l,-h,w,3,trim);box(l,0,w,2,cream);
 for(let row=-h+8;row<-27;row+=12)for(let a=5;a<40;a+=12){box(l+a,row,7,8,night);box(l+a+1,row+1,2,5,sky);box(l+a-1,row+8,9,1,trim)}
 box(l+4,-17,20,14,night);box(l+6,-15,7,10,sky);box(l+29,-18,10,18,ink);box(l+30,-16,7,9,sky);
 if(kind===0||kind===4){for(let j=0;j<8;j++){box(l+j*5,-20,5,6,j%2?cream:trim);box(l+j*5,-15,4,3,j%2?cream:trim)}
 if(kind===0){box(l+10,-h-6,21,6,gold);box(l+14,-h-8,13,3,gold);for(let a=0;a<3;a++)box(l+14+a*5,-h-6,2,3,brick)}
 else for(let j=0;j<4;j++){box(l+j*6,-5,5,5,brick);box(l+j*6,-9,5,4,'#41475f');box(l+j*6+1,-10,2,2,j%2?gold:red)}}
 if(kind===1){for(let j=0;j<3;j++)box(l+7+j*5,-h-5-j*3,30-j*10,6+j*3,trim);box(l-1,-29,46,12,cream);for(let j=0;j<10;j++)box(l+j*4,-19,2,2,red)}
 if(kind===2){let a=l+27;box(a,-h-15,5,15,night);box(a+2,-h-20,1,6,ink);box(l-1,-h+4,9,32,darkRed);for(let j=0;j<5;j++)label('HOTEL'[j],l+3,-h+10+j*6,7)}
 if(kind===3){box(l+13,-h-11,3,10,gold);box(l+15,-h-11,8,3,gold);box(l+21,-h-10,2,8,gold);box(l+9,-h-3,6,4,gold);box(l+17,-h-4,6,4,gold)}
 if(kind===5){poly([[l-2,-h],[l+22,-h-11],[r+2,-h]],trim);for(let j=0;j<3;j++)box(l+3+18*j,-17,3,17,cream)}
 if(fronts.complete&&fronts.naturalWidth){
 ctx.imageSmoothingEnabled=true;ctx.drawImage(fronts,(kind%3)*512,Math.floor(kind/3)*512,512,512,l,-h,w,h);
 box(l,0,w,2,'#a9b5ca');ctx.restore();return}
 label(name,l+21,kind===1?-21:-22,8,kind===1?ink:cream);ctx.restore()
}
const vistas=new Image();vistas.src='assets/images/vistas.webp';
const stageOneCoast = new Image();
stageOneCoast.src = 'assets/images/stage-01-coast.webp';
const gatewayArt=new Image();gatewayArt.src='assets/images/gateway-art.webp';
const gateBaseInset=[18,20,0,0,0];
const homeGate=new Image();homeGate.src='assets/images/home-gate.webp';
const homeHill=new Image();homeHill.src='assets/images/home-hill.webp';
function destinationDistrict(){return hard?stage-1:stage}
function drawGate(k){if(!gatewayArt.naturalWidth)return;ctx.save();ctx.translate(128,82+43*k);ctx.scale(k,k);
 for(const side of [-1,1]){ctx.fillStyle='rgba(36,40,55,.22)';ctx.beginPath();ctx.ellipse(side*41,1,11,2,0,0,Math.PI*2);ctx.fill()}
 const destination=destinationDistrict();
 if(destination<0&&homeGate.naturalWidth){
   const w=108,h=w*homeGate.height/homeGate.width;
   ctx.drawImage(homeGate,-w/2,-h,w,h);
   ctx.fillStyle='#325971';ctx.fillRect(-16,-h+10,32,9);
   label('GOAL!',0,-h+17,8,'#fffae9');
   ctx.restore();return
 }
 const tile=Math.max(0,destination);
 // The first two atlas tiles have transparent rows below the posts.
 ctx.translate(0,gateBaseInset[tile]*110/280);
 ctx.drawImage(gatewayArt,tile*300,0,300,280,-59,-110,118,110);
 box(-17,-78,1,7,'#473a41');box(16,-78,1,7,'#473a41');
 box(-22,-72,44,13,'#682633');box(-21,-71,42,11,'#b43643');
 label('GOAL!',0,-62,10,'#fff7e8');
 if(destination===4){box(31,-14,10,7,night);box(33,-16,5,2,ink);box(34,-12,3,3,sky);poly([[35,-7],[31,0],[33,0],[36,-5],[39,0],[41,0],[37,-7]],ink)}
 ctx.restore()}
const plazaSkyline=new Image();plazaSkyline.src='assets/images/plaza-skyline.webp';
function drawStageVista(x,y,width,height){
 const destination=destinationDistrict();
 if(destination<0&&homeHill.naturalWidth){
   const scale=Math.max(width/homeHill.width,height/homeHill.height);
   const sw=width/scale,sh=height/scale;
   ctx.drawImage(homeHill,(homeHill.width-sw)/2,(homeHill.height-sh)*.65,sw,sh,x,y,width,height);return
 }
 const district=Math.max(0,destination);
 if(district>=1&&district<=3){distantBackdrop(x,y,width,height,district);return}
 const highResolutionCoast = !hard && district === 0 && stageOneCoast.naturalWidth;
 // The sprite sheet has a dark divider along the edge of each cell.
 const tileWidth = highResolutionCoast ? stageOneCoast.naturalWidth : 508;
 const tileHeight = highResolutionCoast ? stageOneCoast.naturalHeight : 484;
 const scale=Math.max(width/tileWidth,height/tileHeight);
 const sw=width/scale,sh=height/scale;
 const focalY=[.64,.64,.72,.5,.57][district];
 const atlasX = highResolutionCoast ? 0 : district%3*512+2;
 const atlasY = highResolutionCoast ? 0 : Math.floor(district/3)*512+2;
 const sx=atlasX+(tileWidth-sw)/2;
 const sy=atlasY+Math.max(0,Math.min(tileHeight-sh,tileHeight*focalY-sh/2));
 ctx.save();
 if (district === 0) ctx.imageSmoothingEnabled = false;
 ctx.drawImage(highResolutionCoast ? stageOneCoast : vistas,sx,sy,sw,sh,x,y,width,height);
 ctx.restore()
}
const distantPanoramas = new Map();
function distantBackdrop(x,y,width,height,district){
 const tileWidth = 508, tileHeight = 484, stripWidth = 138;
 const sourceWidth = width * tileHeight / height;
 const strips = Math.max(0, Math.ceil((sourceWidth - tileWidth) / (2 * stripWidth)));
 let panorama = distantPanoramas.get(district);
 if (!panorama || panorama.width < tileWidth + 2 * strips * stripWidth) {
   // Join the strips at integer pixels before scaling the panorama as one image.
   const sourceX = (district % 3) * 512 + 2;
   const sourceY = Math.floor(district / 3) * 512 + 2;
   const centerX = strips * stripWidth;
   panorama = document.createElement('canvas');
   panorama.width = tileWidth + 2 * centerX;
   panorama.height = tileHeight;
   const pen = panorama.getContext('2d');
   pen.imageSmoothingEnabled = false;
   pen.drawImage(vistas, sourceX, sourceY, tileWidth, tileHeight, centerX, 0, tileWidth, tileHeight);
   for (const side of [-1, 1]) {
     const useLeftEdge = side < 0 && district !== 3;
     const stripSourceX = useLeftEdge ? sourceX : sourceX + tileWidth - stripWidth;
     for (let i = 0; i < strips; i++) {
       const left = side < 0 ? centerX - (i + 1) * stripWidth : centerX + tileWidth + i * stripWidth;
       const mirror = i % 2 === (side < 0 && !useLeftEdge ? 1 : 0);
       pen.save();
       pen.translate(left + (mirror ? stripWidth : 0), 0);
       if (mirror) pen.scale(-1, 1);
       pen.drawImage(vistas, stripSourceX, sourceY, stripWidth, tileHeight, 0, 0, stripWidth, tileHeight);
       pen.restore();
     }
   }
   distantPanoramas.set(district, panorama);
 }
 ctx.drawImage(panorama, (panorama.width - sourceWidth) / 2, 0, sourceWidth, tileHeight, x, y, width, height);
}
function plazaHorizon(travel){
 if(!plazaSkyline.naturalWidth)return;
 const h=Math.max(108,102+extraHeight*.5),w=h*plazaSkyline.width/plazaSkyline.height;
 ctx.drawImage(plazaSkyline,128-w/2+3*Math.sin(travel*.22)*ease((46-travel)/9),85-h*.9,w,h)
}
function street(p){const length=30+stage*4,travel=mode==='play'?travelNow():0;
 box(-20,-12,296,205,sky);
 if(destinationDistrict()===4&&plazaSkyline.naturalWidth)plazaHorizon(travel);
 else if(vistas.naturalWidth){
   const h=98+Math.max(0,extraHeight)*.5;
   drawStageVista(-22+4*Math.sin(travel*.22),87-h,300,h)
 }
 const projection=streetScale;
 for(let y=84;y<188;y++){let k=(y-82)/43,z=Math.min(15,Math.max(0,(2.35/k-1)/.58)),cx=128+bend(z,travel);
 box(-10,y,276,1,'#a9b5ca');box(cx-46*k,y,92*k,1,'#a9b5ca');box(cx-laneHalfWidth*k,y,2*laneHalfWidth*k,1,['#92909d','#918c94','#77798a','#89889a','#ab9297'][stage]);
 let joint=(z+travel)*3,row=Math.floor(joint);
 if(joint-row<.095&&y>94)box(cx-laneHalfWidth*k,y,2*laneHalfWidth*k,1,'#777887');
 if(y>98)for(let j=-2;j<=2;j++)box(cx+(j*12+(row%2)*5)*k,y,Math.max(.4,k*.5),1,'#868493');
 if((Math.floor(z*4+travel*4)%3)===0)box(cx-(laneHalfWidth-1)*k,y,2*k,1,cream)}
 const layers=[];
 const gateZ=length-travel;
 if(gateZ> -1.4)layers.push([gateZ,()=>{
   ctx.save();ctx.translate(bend(gateZ,travel),0);drawGate(projection(gateZ));ctx.restore()
 }]);
 for(let i=length+1;i>=0;i--)for(const side of [-1,1]){
   const z=i-travel+(side===1?.45:0);if(z<-.6||z>13)continue;
   const k=projection(z),center=128+bend(z,travel),foot=82+43*k;
   layers.push([z,()=>facade(districts[stage][((hard?length+1-i:i)+(side<0?0:2))%4],center+side*storefrontEdge*k,foot,k,side)]);
 }
 for(let i=0;i<15;i++){let x=i*19-5,y=12+Math.round(12*Math.sin(i*Math.PI/14));box(x,y,20,1,ink);poly([[x+2,y+1],[x+12,y+1],[x+7,y+9]],i%3===0?red:i%3===1?cream:night)}
 // The pavement and each resident share the storefronts' ground plane.

 for(let i=length+1;i>=0;i--){let side=i%2?1:-1,z=i-travel+(side===1?.45:0);if(z<-.5||z>9)continue;
 let k=projection(z),x=Math.round(128+bend(z,travel)+side*52*k),foot=Math.round(82+43*k);
 layers.push([z,()=>{if(i%3===0){ctx.save();ctx.translate(x+side*6*k,foot);ctx.scale(k,k);box(-1,-22,2,22,'#394252');box(-3,-26,6,6,ink);box(-2,-25,4,3,'#fff4d8');box(-2,-1,4,1,night);ctx.restore()}
 if(i%3===1){ctx.save();ctx.translate(x+side*6*k,foot);ctx.scale(k,k);box(-4,-4,8,4,'#b26d64');box(-5,-5,10,2,brick);box(-4,-8,8,3,'#467c66');for(let j=0;j<4;j++)box(j*2-4,-9+j%2,2,2,j%2?'#e496bd':'#e64550');ctx.restore()}
 }]);
 }
 for(const person of [backgroundGuest,partner,guest]){
   if(person)layers.push([guestPosition(person).z,()=>drawGuest(person)])
 }
 if(towelVisit)layers.push([guestPosition(towelVisit).z,drawTowelMother]);
 layers.sort((a,b)=>b[0]-a[0]);for(const [,paint] of layers)paint()
}
const tomatoSplatter = new Image();
tomatoSplatter.src = 'assets/images/tomato-splatter.webp';
const splatterFrames = [];
const dripSteps = 12;
function splat(x,y,s,age){
 if (!tomatoSplatter.naturalWidth) return;
 const step = Math.round(dripSteps * ease((age - .08) / .85));
 let frame = splatterFrames[step];
 if (!frame) {
   const width = tomatoSplatter.naturalWidth;
   const height = tomatoSplatter.naturalHeight;
   const bodyHeight = Math.round(height * .62);
   const dripHeight = height - bodyHeight;
   const visibleDrip = Math.round(dripHeight * step / dripSteps);
   frame = document.createElement('canvas');
   frame.width = width;
   frame.height = bodyHeight + visibleDrip;
   const pen = frame.getContext('2d');
   pen.imageSmoothingEnabled = false;
   // Keep the splash body still and stretch only the illustrated liquid below it.
   pen.drawImage(tomatoSplatter,0,0,width,bodyHeight,0,0,width,bodyHeight);
   if (visibleDrip > 0) {
     pen.drawImage(tomatoSplatter,0,bodyHeight,width,dripHeight,0,bodyHeight,width,visibleDrip);
   }
   splatterFrames[step] = frame;
 }
 ctx.save();
 ctx.imageSmoothingEnabled = false;
 ctx.drawImage(frame,x-30*s,y-12*s,60*s,36*s*frame.height/tomatoSplatter.naturalHeight);
 ctx.restore();
}
const plazaTalk=[
 ['あれ？ シャツ、まだ真っ白！','そうでしょ。全部よけたんだよ！'],
 ['袖にちょっとだけ赤がついてる！','ここ？ 油断しちゃった。'],
 ['そのシャツ、赤い水玉だったっけ？','さっきまで白だったんだけどね。'],
 ['ミーナ！ トマトが歩いてきたのかと思った！','もう、顔で見分けてよー！']
];
let plazaLine=0;
function stainLevel(){return hits<2?hits:hits===4?3:2}
function drawPlaza(){
 const top=-extraHeight/2, h=110+extraHeight*.55;
 ctx.fillStyle=screenBlack;ctx.fillRect(0,top,256,176+extraHeight);
 const pan=stillPhotos.matches?1:ease(Math.min(1,(time-endTime)/2.6));
 ctx.save();ctx.beginPath();ctx.rect(0,top,256,h);ctx.clip();
 const scene=plazaSkyline;
 if(scene.naturalWidth){
   const scale=Math.max(256/scene.naturalWidth,h/scene.naturalHeight);
   const width=scene.naturalWidth*scale,height=scene.naturalHeight*scale;
   const y=Math.round((top+h-height+h*(1-pan))*screenScale)/screenScale;
   box(0,top,256,h,'#3395f8');
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(scene,(256-width)/2,y,width,height)
 }
 ctx.restore();
 if(clearPortraits[stainLevel()].naturalWidth&&plazaLine===2){
 const im=clearPortraits[stainLevel()];ctx.drawImage(im,218-h*im.width/im.height,top,h*im.width/im.height,h)}
 const pair=plazaTalk[stainLevel()],base=top+h;
 label(['みんな','みんな','ミーナ','みんな','みんな'][plazaLine],14,base+16,10,sky,'left');
 const line=['おーい！ ミーナ、こっちこっち！',pair[0],pair[1],'さぁ、今年の写真を撮ろう！','¡Patata!'][plazaLine];
 if(plazaLine===4)label(line,128,base+37,17,cream);
 else dialogueRows(line,232).forEach((row,i)=>label(row,128,base+37+i*15,dialogueSize,cream));
 if(plazaLine===4)label('（はい・チーズ！）',128,base+57,15,cream)
}
function photoJustLine(center,y,size=10){
 const text='JUST '+stageJustCount+'回　自己ベスト '+stageJustBest+'回';
 label(text+(justRecord?'　新記録！':''),center,y,size,justRecord?gold:cream);
}
function portrait(scale){
 const won=mode==='photo',t=time-endTime,hold=won?.09:lossFlashDuration;
 if(won&&t<hold){box(0,0,320,220,'#fff');return}
 box(0,0,320,220,won?'#000':screenBlack);
 const fraction=Math.min(1,(t-hold)/1.35),shift=Math.round(12*(1-fraction)**2);
 const image=won?groupPhoto:missedPhoto;
 if(image.complete&&image.naturalWidth){
   resultPicture(320,won?12:28,won?158:136,scale,height=>{
     const tiles=won?2:1,w=image.width/tiles,h=image.height/tiles,n=won?stainLevel():0;
     const zoom=Math.max(320/w,height/h)*(1+shift/320);
     const dw=w*zoom,dh=h*zoom;
     ctx.drawImage(image,n%tiles*w,Math.floor(n/tiles)*h,w,h,(320-dw)/2,(height-dh)*(won?.5:.12),dw,dh);
   });
 }
 if(won){
   photoJustLine(160,188);
   label('HI SCORE  '+String(best).padStart(5,'0'),160,201,9,newRecord?recordColor():gold);
   label(scoreText(),160,216,13,cream)
 }
 if(!won&&newRecord)label('HI SCORE',160,21,13,recordColor());
 if(!won){label(lossLines[lossLine][0],160,183,dialogueSize/.8,cream);label(lossLines[lossLine][1],160,198,dialogueSize/.8,cream);label(scoreText(),160,215,10,cream)}
}
let screenScale=2,screenCssWidth=256,extraHeight=0,resultHeightRatio=1;
function fitScreen(){
 const canvas=screenCanvas(),rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const unit=Math.max(1,Math.min(120,Math.round(rect.width*Math.min(3,window.devicePixelRatio||1)/16)));
 const width=unit*16,height=Math.round(rect.height/rect.width*width);
 if(canvas.width!==width)canvas.width=width;
 if(canvas.height!==height)canvas.height=height;
 screenScale=width/256;screenCssWidth=rect.width;extraHeight=height/screenScale-176;
 const toolbarHeight=parseFloat(getComputedStyle(cardActions).getPropertyValue('--card-toolbar-height'));
 resultHeightRatio=Math.max(1,rect.height-toolbarHeight)/rect.height;
}
new ResizeObserver(fitScreen).observe(screenCanvas());window.addEventListener('resize',fitScreen);fitScreen();
const pageScore=document.querySelector('#page-score'),health=document.querySelector('#health');
health.innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 5h4V4h4v1h4v2h2v6h-2v2h-3v1H6v-1H3v-2H1V8h2z"/><path fill="#67b688" d="M8 1h3v3h4v2h-4l-1 2-2-2H4V4h4z"/><path fill="#ffd1c1" d="M4 8h2v3H4z"/></svg>'.repeat(5);
let shownHP=-1;
function showHealth(hidden,hp){health.hidden=hidden;if(hp===shownHP)return;shownHP=hp;health.setAttribute('aria-label','残りHP '+hp+' / 5');Array.from(health.children).forEach((icon,i)=>icon.classList.toggle('spent',i>=hp))}

const padOK = document.querySelector('#pad-ok');
padOK.onclick = event => {
 if (event.pointerType === 'touch') padOK.blur();
 if (mode === 'titleCard') (titleChoice || start).click();
 else begin();
};
const familyPhoto=new Image();familyPhoto.src='assets/images/family-photo.webp';
let homeLine=0,homeSpoke=0;
const homeGreetings=[
 'おかえり、ミーナ。あら、シャツが真っ白！',
 'おかえりなさい。袖にひとつ、赤いおみやげね。',
 'おかえり、ミーナ。今日は水玉のシャツになったのね。',
 'まあ、真っ赤！ おかえり、ミーナ。タオル持ってくるわ。'
];
const homeTalk=[
 ['おかあさん','おかえりなさい、ミーナ。'],
 ['ミーナ','広場で写真撮ってきたよ！'],
 ['ミーナ','あっ、おかあさんも一緒に写真撮ろうか？']
];
function drawHomeEnding(extraHeight,scale=1){
 const top=-extraHeight/2,h=112+extraHeight*.52;
 box(0,top,256,176+extraHeight,screenBlack);
 if(mode==='home'){
   if(roomArt.naturalWidth)ctx.drawImage(roomArt,0,top,256,h);
   ctx.save();ctx.translate(0,top);ctx.scale(256/1152,h/576);
   character(5,500,474,minaWalkHeight);
   character(0,638,474,motherWalkHeight);ctx.restore();
   const [name,baseText]=homeTalk[homeLine];
 const text=homeLine===0?homeGreetings[stainLevel()]:baseText;
   label(name,14,top+h+17,10,sky,'left');
   let shown=1+Math.floor((time-homeSpoke)*25);
   for(const [i,lineText] of dialogueRows(text,228).entries()){
     label(lineText.slice(0,Math.max(0,shown)),14,top+h+35+16*i,dialogueSize,cream,'left');shown-=lineText.length
   }
   return
 }
 const t=time-endTime;
 if(t<.09&&!stillPhotos.matches){box(0,top,256,176+extraHeight,'#fff');return}
 if(familyPhoto.naturalWidth){
   resultPicture(256,top,114+extraHeight,scale,pictureHeight=>{
     const width=Math.max(256,pictureHeight*familyPhoto.width/familyPhoto.height);
     const height=width*familyPhoto.height/familyPhoto.width;
     ctx.drawImage(familyPhoto,(256-width)/2,(pictureHeight-height)*.5,width,height);
   });
 }
 box(0,119+extraHeight/2,256,58,screenBlack);
 photoJustLine(128,130+extraHeight/2);
 label('HI SCORE  '+String(best).padStart(5,'0'),128,142+extraHeight/2,9,newRecord?recordColor():gold);
 label(scoreText(),128,155+extraHeight/2,12,cream);


}
const creditCards=[
 ['Concept','Ryoccom'],['Game Design','Ryoccom'],['Story and Dialogue','Ryoccom'],
 ['Art Direction','Ryoccom'],['Artwork','Codex'],['Music','Suno AI'],
 ['Font','DotGothic16']
];
const creditsLength = 87.21, creditScrollEnd = 32;
const creditsBoardAt = creditScrollEnd + 30.5;
const creditsFadeAt = creditsLength - 6.8;
const creditsEndTextAt = creditsFadeAt - 2.5;
function startCredits(){
 if(mode!=='familyPhoto')return;
 clearHeld();
 rollGame={clock:0,x:128,lives:5,shield:0,shotCount:1,lastShot:-1,shots:[],pieces:[],broken:new Set()};
 mode='credits';
 start.hidden=true;
 syncMusic();
}
function creditsTime(){return rollGame.clock}
function creditsTrackDuration(){
 return Number.isFinite(music.duration) && music.duration > 0 ? music.duration : creditsLength;
}
function updateCredits(dt){
 const playing = currentMusic === 8 && !music.paused && music.readyState >= 2;
 if (currentMusic === 8 && music.ended) {
   leaveCredits();
   return;
 }
 // A single timeline drives both the scroll and the finale. Use frame time
 // until audio can play, for example when autoplay is blocked.
 const previous = rollGame.clock;
 const next = playing ? music.currentTime * creditsLength / creditsTrackDuration() : previous + dt;
 rollGame.clock = Math.min(creditsLength, Math.max(previous, next));
 if (!playing && creditsTime() >= creditsLength) {
   leaveCredits();
   return;
 }
 if (creditsTime() < creditScrollEnd) advanceRollGame(dt);
}
let rollGame;
function leaveCredits(){
 clearHeld();score=hits=stage=unlocked=0;earned.clear();rollGame=null;showTitle()
}
function aimCredits(e){
 if(mode!=='credits'||pauseMenu.open||!rollGame.lives||creditsTime()>=creditScrollEnd)return;
 const rect=screenCanvas().getBoundingClientRect();
 rollGame.x=Math.max(8,Math.min(248,(e.clientX-rect.left)*256/rect.width))
}
screenCanvas().addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aimCredits(e)});
function rollFloor(){return 171+extraHeight/2}
function fireRollTomato(){
 const g=rollGame;
 if(!g||!g.lives||time-g.lastShot<.18||creditsTime()>=creditScrollEnd)return;
 g.lastShot=time;
 const width=Math.min(248,(g.shotCount-1)*10);
 const left=Math.max(4,Math.min(g.x-width/2,252-width));
 for(let i=0;i<g.shotCount;i++){
   const x=left+i*width/Math.max(1,g.shotCount-1);
   g.shots.push({x,y:rollFloor()-16})
 }
}
function rollLetters(t){
 const top=-extraHeight/2,height=176+extraHeight,letters=[];
 if(t>=creditScrollEnd)return letters;
 const span=72,speed=(height-32+span*(creditCards.length-1)+40)/creditScrollEnd;
 creditCards.forEach(([role,name],i)=>{
   let y=top-i*span+t*speed;
   if(stillPhotos.matches){if(Math.floor(t*creditCards.length/creditScrollEnd)!==i)return;y=top+height/2-10}
   if(y<top||y-18>rollFloor()-22)return;
   const words=[role,name],gap=10;
   const widths=words.map((word,row)=>{
     ctx.font=(row?18:11)+'px RallyPixel,monospace';
     return Array.from(word).reduce((width,ch)=>width+ctx.measureText(ch).width,0)
   });
   let x=(256-widths[0]-gap-widths[1])/2;
   for(const [row,word] of words.entries()){
     const size=row?18:11,base=y;
     if(row)x+=gap;
     ctx.font=size+'px RallyPixel,monospace';

     Array.from(word).forEach((ch,index)=>{
       const w=ctx.measureText(ch).width,key=i+'-'+row+'-'+index;
       if(ch!==' '&&!rollGame.broken.has(key))letters.push({key,ch,x,w,y:base,size,color:row?cream:sky});
       x+=w
     })
   }
 });
 return letters
}
function advanceRollGame(dt){
 const g=rollGame;if(!g)return;
 const floor=rollFloor(),keys=[...heldDirs.values()];
 g.x=Math.max(8,Math.min(248,g.x+105*dt*(Number(keys.includes('Right'))-Number(keys.includes('Left')))));
 const letters=rollLetters(creditsTime());
 const spawned=[];
 function shatter(hit){
   g.broken.add(hit.key);
   const candyVelocity=Math.random()<.12?(Math.random()<.5?-14:14):null;
   for(const vx of [-14,0,14])spawned.push({candy:vx===candyVelocity,x:hit.x+hit.w/2,y:hit.y-hit.size/2,vx,vy:-13-Math.random()*11,color:hit.color});
 }
 g.shots=g.shots.filter(ball=>{
   const old=ball.y;ball.y-=155*dt;
   const hit=letters.find(c=>!g.broken.has(c.key)&&ball.x+2>=c.x&&ball.x-2<=c.x+c.w&&ball.y-2<=c.y&&old+2>=c.y-c.size);
   if(!hit)return ball.y> -extraHeight/2-3;
   shatter(hit);
   return false
 });
 g.pieces=g.pieces.filter(bit=>{
   bit.vy+=62*dt;bit.y+=bit.vy*dt;bit.x+=bit.vx*dt;
   const margin=bit.candy?7:2;
   if(bit.x < -margin || bit.x > 256+margin || bit.y < -extraHeight/2-margin || bit.y > 176+extraHeight/2+margin)return false;
   if(!bit.candy){
     const hit=letters.find(c=>!g.broken.has(c.key)&&bit.x+1>=c.x&&bit.x-1<=c.x+c.w&&bit.y+1>=c.y-c.size&&bit.y-1<=c.y);
     if(hit){shatter(hit);return false}
   }
   if(g.lives&&Math.abs(bit.x-g.x)<7&&bit.y>=floor-14&&bit.y<=floor){
     if(bit.candy){g.shotCount++;beep(660,990,.12);return false}
     if(time<g.shield)return true;
     g.lives--;g.shotCount=1;g.shield=time+1.15;return false
   }
   return true
 });
 g.pieces.push(...spawned)
}
function drawMemoryBoard(top,height,t){
 const age = t - creditsBoardAt;
 ctx.save();
 box(0,top,256,height,'#000');
 const fadeAge = Math.max(0, t - creditsFadeAt);
 ctx.translate(0,-5);
 ctx.beginPath();ctx.rect(0,19,256,138);ctx.clip();
 ctx.globalAlpha=ease(age/.8);
 box(0,19,256,138,'#be8758');
 for(let i=0;i<720;i++){
   const x=((i*193+i*i*7)%256),y=19+((i*89+i*i*17)%138);
   box(x,y,i%5===0?2:1,1,i%3?'#ca9667':'#ac764f')
 }
 function pinPhoto(image,col,row,grid,x,y,width,tilt,delay,withSky=false){
   const fade=ease((age-delay)/3);if(!fade||!image.naturalWidth)return;
   const w=image.width/grid,h=image.height/grid,ph=width*h/w;
   ctx.save();ctx.globalAlpha*=fade;ctx.translate(x,y+(stillPhotos.matches?0:8*(1-fade)));ctx.rotate(tilt);
   box(-width/2-2,-ph/2, width+8,ph+12,'#805739');
   box(-width/2-4,-ph/2-4,width+8,ph+12,'#fff9eb');
   if(withSky){
     ctx.save();ctx.translate(-width/2,-ph/2);
     const skyFill=ctx.createLinearGradient(0,0,0,ph);
     skyFill.addColorStop(0,'#368cdd');skyFill.addColorStop(1,'#bcecff');
     ctx.fillStyle=skyFill;ctx.fillRect(0,0,width,ph);
     for(const [cx,cy] of [[2,ph*.23],[width-15,ph*.37]]){
       box(cx,cy,13,2,'#e4f6ff');box(cx+3,cy-2,8,2,'#f5fbff');box(cx+5,cy-4,4,2,'#f5fbff')
     }
     ctx.restore()
   }
   ctx.drawImage(image,col*w,row*h,w,h,-width/2,-ph/2,width,ph);
   box(-2,-ph/2-4,5,4,'#943a35');box(-1,-ph/2-5,3,3,'#ec6656');
   ctx.restore()
 }
 pinPhoto(groupPhoto,plazaPhotoLevel%2,Math.floor(plazaPhotoLevel/2),2,56,65,91,-.075,0);
 pinPhoto(familyPhoto,0,0,1,137,103,94,.035,3);
 const solo=clearPortraits[Math.min(3,Math.ceil((5-rollGame.lives)*.6))];
 pinPhoto(solo,0,0,1,219,76,49,.065,6,true);
 ctx.globalCompositeOperation='saturation';
 ctx.globalAlpha=ease((fadeAge-3.3)/1.35);box(0,19,256,138,'#888');
 ctx.globalCompositeOperation='source-over';
 ctx.globalAlpha=ease((fadeAge-4.95)/1.7);box(0,19,256,138,'#000');
 ctx.restore();
 if(t>=creditsEndTextAt){
   ctx.save();
   const reveal=ease((t-creditsEndTextAt)/1.2);
   ctx.globalAlpha=reveal*(1-ease((fadeAge-4.95)/1.7));
   label('The End',128,173+(stillPhotos.matches?0:5*(1-reveal)),14,cream);
   ctx.restore()
 }
}
const waveFrames=[0,1,2].map(pose=>{
 const sprite=document.createElement('canvas');sprite.width=16;sprite.height=16;
 const pen=sprite.getContext('2d');pen.drawImage(mapMina,0,0);
 pen.clearRect(9,8,7,4);
 const arm=[[[9,8],[10,8],[11,7],[12,6]],[[9,8],[10,8],[11,7],[11,6]],[[9,8],[10,8],[10,7],[10,6]]][pose];
 arm.forEach(([x,y],i)=>{pen.fillStyle=i<2?mapMinaColors.w:mapMinaColors.s;pen.fillRect(x,y,2,2)});
 return sprite
});
function drawCredits(){
 const top=-extraHeight/2,height=176+extraHeight,mid=top+height/2,t=creditsTime(),g=rollGame;
 box(0,top,256,height,screenBlack);
 if(t>=creditsBoardAt){drawMemoryBoard(top,height,t);return}
 if(t>=creditScrollEnd){
   const age=t-creditScrollEnd;
   ctx.save();
   if(age<13){
     const descent=ease(age/4.5);
     const y=stillPhotos.matches?mid:top+8+(mid-top-8)*descent;
     ctx.globalAlpha=ease(age/2)*(1-ease((age-9)/4));
     label('Special Thanks',128,y-16,16,gold);
     label('My Family',128,y+4,13,cream);
     label('& Eternal Lovely Dog',128,y+21,13,cream);
   }else if(age>=14){
     const descent=ease((age-14)/5);
     const y=stillPhotos.matches?mid-4:top+4+(mid-top-8)*descent;
     const fade=1-ease((age-26)/4.5);
     ctx.globalAlpha=ease((age-14)/3)*fade;
     label('And You!',128,y,18,cream);
     ctx.globalAlpha=ease((age-20)/3.5)*fade;
     label('Thank you for playing!',128,mid+22,13,gold);
   }
   ctx.restore();
   const centered=stillPhotos.matches?1:ease(age/1.0);
   const x=Math.round(g.x+(128-g.x)*centered)-6;
   const wave=age>=14;
   const pose=[0,1,2,1][Math.floor(Math.max(0,age-14)/.34)%4];
   ctx.save();ctx.imageSmoothingEnabled=false;
   ctx.globalAlpha=1-ease((age-26)/4.5);
   ctx.drawImage(wave?waveFrames[stillPhotos.matches?0:pose]:mapMina,x,rollFloor()-16);
   ctx.restore();
   return
 }
 for(const c of rollLetters(t))label(c.ch,c.x,c.y,c.size,c.color,'left');
 for(const bit of g.pieces){
   if(!bit.candy){box(bit.x-1,bit.y-1,3,3,bit.color);continue}
   const x=Math.round(bit.x),y=Math.round(bit.y);
   for(const side of [-1,1]){
     box(x+side*5-1,y-2,2,5,'#64e6dd');box(x+side*4-1,y-1,2,3,'#a6fff5')
   }
   box(x-2,y-3,5,7,'#ed589d');box(x-3,y-2,7,5,'#ff8cbd');
   box(x-1,y-2,2,2,'#fff');box(x-2,y,2,2,'#fff')
 }
 for(const ball of g.shots){ctx.save();ctx.translate(ball.x,ball.y);ctx.scale(2.7,2.7);tomato();ctx.restore()}
 ctx.save();ctx.imageSmoothingEnabled=false;
 const hitRemaining=g.shield-time;
 {
   if(hitRemaining>0){
     const hitAge=1.15-hitRemaining;
     ctx.globalAlpha=Math.floor(hitAge/.20)%2===0?.20:1
   }
   ctx.drawImage(mapMina,g.x-6,rollFloor()-16,12,16)
 }
 ctx.restore();

 if(t<5){
   if(matchMedia('(pointer: coarse), (max-width: 780px)').matches){
     const gap=11+Math.round(2*Math.sin(t*5)),y=rollFloor()-8;
     ctx.save();ctx.globalAlpha=Math.min(1,5-t);
     for(const side of [-1,1]){
       const x=g.x+side*gap;
       poly([[x,y-3],[x+side*5,y],[x,y+3]],cream)
     }
     ctx.restore()
   }else label('← → MOVE   OK / SPACE  FIRE',128,top+24,9,sky)
 }
}

function drawMobileKeepsake(){
 const top=-extraHeight/2,height=(176+extraHeight)*resultHeightRatio;
 if(time-endTime<.09&&(mode==='photo'||!stillPhotos.matches)){
   box(0,top,256,height,'#fff');
   return;
 }
 const group=mode==='photo',image=group?groupPhoto:familyPhoto;
 const captionHeight=Math.min(44*256/screenCssWidth,height*.4);
 const pictureHeight=height-captionHeight;
 if(image.naturalWidth){
   const tiles=group?2:1,tile=group?stainLevel():0;
   const sourceWidth=image.naturalWidth/tiles,sourceHeight=image.naturalHeight/tiles;
   const scale=Math.min(256/sourceWidth,pictureHeight/sourceHeight);
   const width=sourceWidth*scale,photoHeight=sourceHeight*scale;
   ctx.drawImage(image,tile%tiles*sourceWidth,Math.floor(tile/tiles)*sourceHeight,sourceWidth,sourceHeight,
     (256-width)/2,top+(pictureHeight-photoHeight)/2,width,photoHeight);
 }
 const baseline=top+pictureHeight,fontSize=captionHeight*.32;
 photoJustLine(128,baseline+captionHeight*.38,fontSize);
 label('HI SCORE  '+String(best).padStart(5,'0'),64,baseline+captionHeight*.82,fontSize,newRecord?recordColor():gold);
 label(scoreText(),192,baseline+captionHeight*.82,fontSize,cream);
}

function drawResult(){
 if(mode==='over'&&time-endTime<lossFlashDuration){
   box(0,-extraHeight/2,256,176+extraHeight,red);
   return;
 }
 if(mobileGameLayout.matches&&(mode==='photo'||mode==='familyPhoto')){
   drawMobileKeepsake();
   return;
 }
 const resultExtraHeight=Math.max(0,extraHeight);
 const scale=(176+extraHeight)*resultHeightRatio/(176+resultExtraHeight);
 ctx.save();
 ctx.translate(128*(1-scale),(resultExtraHeight*scale-extraHeight)/2);
 ctx.scale(scale,scale);
 if(mode==='stageScore')stageScoreCard(resultExtraHeight,scale);
 else if(mode==='familyPhoto')drawHomeEnding(resultExtraHeight,scale);
 else{ctx.scale(.8,.8);portrait(scale)}
 ctx.restore();
}

function draw(){continueRoute.hidden=mode!=='titleCard'||!routeSave;document.body.classList.toggle('stage-result',mode==='stageScore');document.body.classList.toggle('loss-result',mode==='over');updateRouteMeter();padOK.disabled=mode==='familyPhoto'||mode==='play'||mode==='intro'&&line===dialogue.length-1;
 const hideScore=mode==='stageScore'||mode==='intro'||mode==='titleCard'||mode==='over'||mode==='photo'||mode==='plaza'||mode==='home'||mode==='familyPhoto'||mode==='credits';const inRoll=mode==='credits',hideHealth=inRoll?creditsTime()>=creditScrollEnd:hideScore;
 const lives=inRoll?rollGame.lives:Math.max(0,5-hits);
 if(health.hidden!==hideHealth||shownHP!==lives)showHealth(hideHealth,lives);if(pageScore.hidden!==hideScore)pageScore.hidden=hideScore;
 if(!hideScore&&pageScore.textContent!==scoreText())pageScore.textContent=scoreText();ctx.setTransform(screenScale,0,0,screenScale,0,0);ctx.save();ctx.resetTransform();ctx.fillStyle=screenBlack;ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();ctx.translate(0,extraHeight/2);ctx.imageSmoothingQuality='medium';ctx.imageSmoothingEnabled=true;if(mode==='credits'){drawCredits();return}if(mode==='home'){drawHomeEnding(extraHeight);return}
 if(mode==='stageScore'||mode==='familyPhoto'||mode==='photo'||mode==='over'){drawResult();return}if(mode==='plaza'){drawPlaza();return}if(mode==='titleCard'){titleCard();return}if(mode==='intro'){bedroom();return}if(mode==='map'){ctx.save();ctx.scale(.5,.5);mapScreen();ctx.restore();return}ctx.save();ctx.translate(128-viewX+cowImpactOffset(),88);
 ctx.scale(1+extraHeight/235,1+extraHeight/235);ctx.scale(1.12,1.12);ctx.translate(-128,-88);
 street(mode==='play'?elapsed*.75:0);drawRestingCow();drawFlyingTowel();if(age>=0)volley.slice().reverse().forEach(projectile);ctx.restore();
 const cue=volley.find(b=>!b.done);if(guided()&&cue&&canEvade(cue)){
 if(shot<=2){
   const hint=cue.dir==='Right'?'みぎによけよう！':'ひだりによけよう！';
   const w=hint.length*11+12;
   box(128-w/2,108,w,17,ink);label(hint,128,121,11,cream)
 }
 box(116,125,24,21,ink);label(arrows[cue.dir],128,142,17,cream)}
for(let i=0;i<hits;i++){const [x,y]=stainCorners[i];splat(x,y,1.9,stainAge(i))}
renderTowelWipe();
if(time<justUntil){
 const x=128,y=8-extraHeight/2;
 box(x-20,y,40,24,'#000');
 label('JUST!',x,y+11,11,gold);
 label('+100',x,y+21,8,cream)
}
ctx.save();ctx.translate(0,-extraHeight/2);box(0,0,34,12,ink);label((hard?'H '+(5-stage):stage+1)+'/5',6,9,8,cream,'left');ctx.restore()}

const musicTracks = ['assets/audio/track-01.webm', 'assets/audio/track-02.webm', 'assets/audio/track-03.webm', 'assets/audio/track-04.webm', 'assets/audio/track-05.webm', 'assets/audio/track-06.webm', 'assets/audio/track-07.webm', 'assets/audio/track-08.webm', 'assets/audio/track-09.webm'];
const music = new Audio();
const musicVolume = .55, familyPhotoHold = 6;
const finaleLeadFade = .65, familyPhotoFade = 1.5, creditsFadeIn = 1.1;
music.volume = musicVolume;
let musicGain = null, musicStartedAt = 0, finaleFadeAt = null;

function connectMusicGain(){
 if (musicGain || audio?.state !== 'running') return;
 try {
   const gain = audio.createGain();
   gain.gain.value = musicVolume;
   audio.createMediaElementSource(music).connect(gain);
   gain.connect(audio.destination);
   music.volume = 1;
   musicGain = gain;
 } catch {}
}
function setMusicVolume(level){
 if (musicGain) musicGain.gain.value = level;
 else if (music.volume !== level) music.volume = level;
}
music.addEventListener('playing', () => {
 if (mode !== 'credits' || currentMusic !== 8) return;
 // If playback first becomes available after the visual timer starts, catch up
 // to the scene already on screen without replaying the start of the song.
 const position = creditsTime() / creditsLength * creditsTrackDuration();
 if (position - music.currentTime > .25 && music.seekable.length) {
   const lastSeekable = music.seekable.end(music.seekable.length - 1);
   music.currentTime = Math.min(position, lastSeekable);
 }
});

let currentMusic = -1;
function sceneMusic() {
  switch (mode) {
    case 'intro': return 2;
    case 'titleCard': case 'map': return 1;
    case 'home': return 6;
    case 'familyPhoto': return 6;
    case 'credits': return 8;
    case 'play': return hard || stage >= 3 ? 3 : 0;
    case 'stageScore': return (hard?stage===0:stage===4) ? 7 : 4;
    case 'over': return 5;
    case 'plaza':
    case 'photo': return 6;
    default: return -1;
  }
}
function syncMusic() {
  const track = sceneMusic();
  const rate=hard&&mode==='play'?hardPlayRate:1;
  if(music.defaultPlaybackRate!==rate)music.defaultPlaybackRate=rate;
  if(music.playbackRate!==rate)music.playbackRate=rate;

  const atHome = mode === 'home' || mode === 'familyPhoto';
  if (atHome || mode === 'credits') connectMusicGain();
  if (atHome && currentMusic >= 0 && currentMusic !== track && !music.ended &&
      (!music.paused || finaleFadeAt !== null) && !muted) {
    finaleFadeAt ??= time;
    const elapsed = time - finaleFadeAt;
    if (elapsed < finaleLeadFade) {
      setMusicVolume(musicVolume * (1 - ease(elapsed / finaleLeadFade)));
      return;
    }
  }
  finaleFadeAt = null;

  let level = musicVolume;
  if (mode === 'credits') {
    level *= ease(creditsTime() / creditsFadeIn);
  } else if (atHome) {
    const fadeIn = track === currentMusic ? ease((time - musicStartedAt) / .35) : 0;
    const fadeOut = mode === 'familyPhoto' ? ease((familyPhotoHold - (time - endTime)) / familyPhotoFade) : 1;
    level *= Math.min(fadeIn, fadeOut);
  }
  setMusicVolume(level);
  if (track !== currentMusic) {
    currentMusic = track;
    musicStartedAt = time;
    music.pause();
    if (track < 0) return;
    music.src = musicTracks[track];
    music.preservesPitch=true;music.playbackRate=rate;
    music.loop = track < 4;
    if (!muted || atHome || mode==='credits') music.play().catch(() => {});
  }
}
function resumeMusic() {
  if (sharePreview || pauseMenu.open) return;
  syncMusic();
  if ((!muted || mode==='credits') && music.paused && !music.ended && currentMusic >= 0) music.play().catch(() => {});
}
document.addEventListener('click', resumeMusic);
document.addEventListener('keyup', resumeMusic);

const pauseMenu=document.querySelector('#pause-menu'),pauseButton=document.querySelector('#pause-game');
function pauseGame(){clearHeld();
 if(booting||rankMenu.open||pauseMenu.open)return;
 pauseMenu.showModal();music.pause();if(audio)audio.suspend().catch(()=>{});
}
function unpause(){
 if(!pauseMenu.open)return;
 pauseMenu.close();last=performance.now();
 if(audio)audio.resume().catch(()=>{});
 resumeMusic();
}
pauseButton.onclick=pauseGame;
document.querySelector('#resume-game').onclick=unpause;
document.querySelector('#to-start').onclick=()=>{
 if(mode==='credits'){leaveCredits();unpause();start.focus();return}
 score=hits=unlocked=stage=0;earned.clear();guest=null;volley=[];age=-1;showTitle();unpause();start.focus();
};
pauseMenu.addEventListener('cancel',e=>{e.preventDefault();unpause()});
let booting=true;
const outwardTest = document.querySelector('#outward-test');
outwardTest?.addEventListener('click', () => startBossPractice(false));

function previewPhoto(n){
 hard=n===10;stage=hard?0:4;mode=hard?'familyPhoto':'photo';
 score=hard?17600:8300;best=18000;hits=hard?3:2;stageJustCount=hard?6:3;stageJustBest=hard?6:4;justRecord=hard;newRecord=false;endTime=0;time=4;
 if(n===0){mode='over';stage=2;score=2400;hits=5;lossLine=0}
 cardVersion++;cardFile=null;cardPending=false;cardNote.textContent='';
 skipIntro.hidden=start.hidden=rankOpen.hidden=pauseButton.hidden=true;
 document.querySelector('.game-controls').hidden=true;
 document.querySelectorAll('[data-shot]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.shot)===n)))
}
document.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>previewPhoto(Number(b.dataset.shot)));
function frame(now) {
 if (!booting) {
  if (sharePreview) {
   time = 4;
   draw();
   updateCardActions();
  } else {
   if (outwardTest) outwardTest.hidden = entry !== 'practice' || mode !== 'titleCard';
   rankOpen.hidden = mode !== 'titleCard';
   pauseButton.hidden = false;
   if (!pauseMenu.open) {
    syncMusic();
    update(Math.max(0, Math.min(.05, (now-last)/1000)));
    draw();
    updateCardActions();
   }
  }
 }
 last = now;
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
screenCanvas().onpointerdown = e => {
 if (booting || sharePreview) return;
 screenCanvas().focus({preventScroll:true});
 if (mode === 'credits') {
   aimCredits(e);
   fireRollTomato();
   return;
 }
 if (['intro','titleCard','stageScore','plaza','home'].includes(mode)) {
   begin();
   return;
 }
 if (mode !== 'map') return;
 const bounds = screenCanvas().getBoundingClientRect();
 const layout = mapLayout();
 const x = (e.clientX - bounds.left) * 512 / bounds.width;
 const y = (e.clientY - bounds.top) * layout.height / bounds.height;
 const index = points.findIndex((_, i) => {
   const [px, py] = mapPoint(i, layout);
   return Math.abs(px - x) < 26 && Math.abs(py - y) < 32;
 });
 if (index >= 0 && (pickingStage || index <= unlocked)) {
   stage = index;
   playDirectionClick();
 }
};
start.onclick = () => mode === 'credits' ? leaveCredits() : begin();
sound.onclick = () => {
 muted = !muted;
 music.muted = muted;
 sound.setAttribute('aria-pressed', String(!muted));
};
document.addEventListener('keydown', e => {
 if (booting || sharePreview || rankMenu.open) return;
 const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
 if (pauseMenu.open) {
   if (horizontal || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
     e.preventDefault();
     const buttons = [...pauseMenu.querySelectorAll('button')];
     const current = buttons.indexOf(document.activeElement);
     const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
     buttons[(current + step + buttons.length) % buttons.length].focus();
   }
   return;
 }
 if (e.key === 'Escape' || e.code === 'KeyP') {
   e.preventDefault();
   if (!e.repeat) pauseGame();
   return;
 }
 if (horizontal) {
   e.preventDefault();
   if (e.repeat) return;
   const direction = e.key.slice(5);
   if (mode === 'play' || mode === 'credits') heldDirs.set(e.key, direction);
   move(direction);
   return;
 }
 if (e.key !== 'Enter' && e.code !== 'Space') return;
 const button = e.target.closest?.('button');
 // Native button activation takes priority over the game's confirm shortcut.
 if (button && button !== padOK && !(button === start && mode === 'titleCard')) return;
 e.preventDefault();
 if (!e.repeat || mode === 'credits' && e.code === 'Space') {
   if (e.code === 'Space' || mode === 'titleCard') padOK.click();
   else begin();
 }
});
document.querySelectorAll('[data-dir]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(mode==='play'||mode==='credits')heldDirs.set(e.pointerId,b.dataset.dir);move(b.dataset.dir)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>releaseDirection(e.pointerId);
 b.onclick=e=>{if(e.detail===0)move(b.dataset.dir)}
});
const splash=document.querySelector('#boot-screen');
document.querySelector('main').inert=true;
function showKeyboardHint(){
 if (!keyboardHint || !desktopKeyboardLayout.matches || !['intro','titleCard','map'].includes(mode)) return;
 try {
   if (localStorage.getItem(keyboardHintKey) === '1') return;
   localStorage.setItem(keyboardHintKey, '1');
 } catch {}
 keyboardHint.hidden = false;
}
desktopKeyboardLayout.addEventListener('change', showKeyboardHint);
let chimeStarted=false;
function launchWithChime(){
 if(chimeStarted)return;
 chimeStarted=true;splash.classList.add('ready');
 if(!muted&&audio?.state==='running'){
   const now=audio.currentTime;
   for(const [delay,hz,length] of [[0,784,.09],[.09,1318.5,.34]]){
     const osc=audio.createOscillator(),gain=audio.createGain(),at=now+delay;
     osc.type='triangle';osc.frequency.value=hz;gain.gain.setValueAtTime(.001,at);
     gain.gain.exponentialRampToValueAtTime(.15,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+length);
     osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+length)
   }
 }
 setTimeout(() => {
  booting = false;
  splash.hidden = true;
  document.querySelector('main').inert = false;

  if (practiceMode) {
   showTitle();
  } else if (sharePreview) {
   previewPhoto(0);
  } else if (entry === 'credits') {
   skipIntro.hidden = true;
   msg.textContent = '';
   mode = 'familyPhoto';
   startCredits();
   draw();
  } else if (entry === 'stage05' || entry === 'hard-start') {
   skipIntro.hidden = true;
   hard = entry === 'hard-start';
   quotas = hard ? homeQuotas : outwardQuotas;
   stage = unlocked = 4;
   if (!hard) saveRoute(stage);
   startStage();
  } else {
   intro();
   showKeyboardHint();
  }
  last = performance.now();
 }, 620)
}
try{if(!muted)audio=new AudioContext()}catch{}
Promise.allSettled([document.fonts.load('16px '+rallyFont),roomArt.decode(),castArt.decode(),
 new Promise(resolve=>setTimeout(resolve,350))]).then(launchWithChime);
