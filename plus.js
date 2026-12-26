// 月の加護・動物の仲間・謎の商人・図鑑

// ---- 図鑑の記録（遊んだブラウザに保存） ----
// g=装備 e=たおした敵の数 p=動物 b=加護
let dex_=null;
function dex(){if(dex_)return dex_;let o={};try{o=JSON.parse(store('dex')||'{}')||{}}catch{}dex_={};for(const k of['g','e','p','b']){dex_[k]={};const q=o[k];if(q&&typeof q=='object')for(const i of Object.keys(q).slice(0,200)){const n=Math.floor(fin(q[i]));if(n>0)dex_[k][i]=Math.min(n,999999)}}return dex_}
function dexAdd(k,i){const d=dex()[k];if(d[i]&&k!='e')return;d[i]=(d[i]||0)+1;store('dex',JSON.stringify(dex_))}
const gkey=it=>it.r==5?'c'+it.cu:it.r==4?(it.sp?'x'+it.sp+'_'+it.role:'l'+it.role+'_'+it.slot):'',dexItem=it=>{const k=gkey(it);if(k)dexAdd('g',k)};

// ---- 月の加護：各面の最初に、3枚から1枚選ぶ ----
const bl=i=>me.bl.includes(i),price=v=>Math.round(v*(bl(13)?.8:1));
let blT=null;
// 攻め・守り・ひらめきから1枚ずつ。持っている加護は出ない
function blessPick(){const r=rng(W.run*5+me.bl.length*7919+me.role*131+17);return[0,1,2].map(k=>{const l=BLESS.map((b,i)=>i).filter(i=>BLESS[i].k==k&&!bl(i));return l[Math.floor(r()*l.length)]}).sort(()=>r()-.5)}
function bless(done){if(!W||W.on!=1||mode!='play'||me.bl.length>W.st){done?.();return}
  blT={done,o:performance.now(),l:blessPick()};me.rd=1;inp.atk=false;inp.k={};inp.sx=inp.sy=0;paused=true;
  $('bl-n').textContent=`${me.bl.length+1}つ目の加護`;
  $('bl-l').replaceChildren(...blT.l.map((i,j)=>{const B=BLESS[i],b=mk('button','bcard'),f=mk('div','bf'),bk=mk('div','bb'),v=mk('canvas'),w=mk('canvas');b.type='button';b.style.setProperty('--kc',BKIND[B.k].c);b.style.setProperty('--dl',j*.13+.15+'s');v.width=v.height=w.width=w.height=192;drawBig(v,c=>blessIcon(c,i));drawBig(w,c=>{el(c,0,0,30,30,'#fff0b8',3.5);el(c,-10,-9,6,5,'#f3d98d',0);el(c,11,8,8,6,'#f3d98d',0)});f.append(mk('i','',BKIND[B.k].n),v,mk('b','',B.n),mk('span','',B.d));bk.append(w);b.append(f,bk);b.onclick=()=>blessTake(j);return b}));
  $('bless').hidden=false;SFX.up()}
function blessTake(j){if(!blT||blT.p||performance.now()-blT.o<650)return;const i=blT.l[j];blT.p=1;me.bl.push(i);dexAdd('b',i);const h=S.hp,sh=S.sh;calc();me.hp+=Math.max(0,S.hp-h);me.sh+=Math.max(0,S.sh-sh);save();[...$('bl-l').children].forEach((b,k)=>b.classList.add(k==j?'got':'out'));SFX.leg();const t=blT;setTimeout(()=>{if(blT===t){const d=t.done;blessEnd();bless(d)}},750)}
function blessEnd(){if(!blT)return;blT=null;$('bless').hidden=true;me.rd=0;me.inv=Math.max(me.inv,1.5);paused=false;document.activeElement?.blur()}
const drawBig=(v,f)=>{const c=v.getContext('2d');c.clearRect(0,0,192,192);c.save();c.scale(2,2);c.translate(48,48);f(c);c.restore()};

// 加護の絵。中央が原点、だいたい±36の大きさ
function blessIcon(c,i){const P2=(f)=>{c.save();f();c.restore()};
  if(i==0){el(c,0,0,34,34,'#fff0b8',3.5);el(c,-14,-12,6,5,'#f3d98d',0);el(c,14,14,8,6,'#f3d98d',0);P2(()=>{c.rotate(-.78);c.scale(1.05,1.05);c.translate(-20,0);weapon(c,0,3)})}
  if(i==1){for(const[x,y,k,s]of[[-17,8,3,1.5],[16,10,5,1.4],[0,-8,4,2]])P2(()=>{c.translate(x,y);c.scale(s,s);food(c,k)})}
  if(i==2){for(const y of[-14,2,18])rr(c,-40,y,20+(y+14)*.3,5,2,'#86bdf5',2);poly(c,[[-6,-34],[14,-34],[14,2],[38,6,36,28],[-6,28]],'#d69c68',3.5);rr(c,-9,-38,26,12,5,'#fffaf0',3);poly(c,[[-6,-10],[-26,-24,-22,-6],[-28,0,-6,4]],'#fffaf0',2.8)}
  if(i==3)for(const[y,w,k]of[[-22,46,'#8ed9a8'],[0,60,'#c9f0dc'],[22,40,'#8ed9a8']]){c.beginPath();c.moveTo(-34,y);c.lineTo(w-34,y);c.arc(w-34,y-9,9,1.57,-2.4,true);c.lineWidth=10;c.strokeStyle=INK;c.lineCap='round';c.stroke();c.lineWidth=5;c.strokeStyle=k;c.stroke()}
  if(i==4){el(c,0,0,34,34,'#fffaf0',3.5);el(c,0,0,23,23,'#ff9f7a',2.5);el(c,0,0,12,12,'#fffaf0',2.5);el(c,0,0,4.5,4.5,'#d4574a',0);P2(()=>{c.rotate(-.78);rr(c,0,-2.2,34,4.4,2,'#b0714c',2);poly(c,[[28,0],[36,-9],[46,-9],[38,0],[46,9],[36,9]],'#86bdf5',2)})}
  if(i==5){poly(c,[[-22,-30],[22,-30],[20,-10,4,0],[20,10,22,30],[-22,30],[-20,10,-4,0],[-20,-10,-22,-30]],'#dff1ff',3.5);poly(c,[[-13,-16],[13,-16],[0,-1]],'#ffd66b',0);poly(c,[[-17,27],[-8,12,0,10],[8,12,17,27]],'#ffd66b',0);for(const y of[-36,28])rr(c,-28,y,56,9,4,'#b0714c',3)}
  if(i==6){el(c,0,2,31,34,'#bfe0ff88',3.5);el(c,-12,-12,6,11,'#ffffffcc',0,.5);P2(()=>{c.translate(-2,26);c.scale(.62,.62);rabbit(c,{role:me.role,t:1,nw:1,joy:1})})}
  if(i==7){star(c,0,0,37,'#ff9fcb',3.5,9,.62);star(c,0,0,21,'#fff0b8',2.5,9,.62);poly(c,[[-4,-12],[10,0],[-4,12]],INK,0)}
  if(i==8){poly(c,[[0,-37],[30,-26],[30,16,0,38],[-30,16,-30,-26]],'#86bdf5',3.5);P2(()=>{c.scale(1.8,1.8);food(c,4)})}
  if(i==9){poly(c,[[0,-38],[8,-18,26,-12],[34,16,14,32],[0,38,-14,32],[-34,16,-24,-6],[-14,-2,-12,-12],[-10,-26,0,-38]],'#ff7a5c',3.5);poly(c,[[2,-6],[16,8,10,24],[0,32,-10,24],[-16,10,2,-6]],'#ffe14d',0)}
  if(i==10){poly(c,[[0,-38],[30,0,24,18],[0,46,-24,18],[-30,0,0,-38]],'#ff8fa6',3.5);poly(c,[[0,22],[-22,4,-12,-6],[-4,-12,0,-2],[4,-12,12,-6],[22,4,0,22]],'#fffaf0',2)}
  if(i==11){for(const[k,w]of[['#ff9fcb',9],['#ffe08a',5]]){c.beginPath();c.moveTo(-36,-34);c.quadraticCurveTo(-14,-24,6,4);c.lineWidth=w;c.strokeStyle=k;c.lineCap='round';c.stroke()}star(c,12,12,25,'#ffe08a',3.5);star(c,-18,22,8,'#fffaf0',2);star(c,24,-24,9,'#fffaf0',2)}
  if(i==12){el(c,0,8,26,24,'#b9a5e2',3.5);rr(c,-14,-26,28,14,5,'#fffaf0',3);for(const[x,y]of[[-10,4],[8,0],[0,16],[14,14],[-14,18]])el(c,x,y,2.6,2.6,'#fff0b8',0);for(const[x,y,z]of[[22,-22,15],[34,-34,10]]){c.font=`800 ${z}px sans-serif`;c.lineWidth=4;c.strokeStyle=INK;c.strokeText('z',x,y);c.fillStyle='#fffaf0';c.fillText('z',x,y)}}
  if(i==13){for(const[x,y]of[[-15,16],[15,16],[0,-12]])P2(()=>{c.translate(x,y);coin(c,19)})}
  if(i==14){P2(()=>{c.translate(-2,36);c.scale(1.02,1.02);rabbit(c,{skin:{c:'#f0c08e',fur:'#f3dfbd',pt:'#f3dfbd'},t:0,nw:1})});star(c,24,-24,11,'#ffe08a',2.5);c.beginPath();for(const y of[8,14]){c.moveTo(-6,y);c.lineTo(4,y)}sh(c,null,2)}
  if(i==15){el(c,0,0,24,22,null,3);for(let k=0;k<7;k++){const a=k*TAU/7;P2(()=>{c.translate(Math.cos(a)*27,Math.sin(a)*25);poly(c,[[0,-13],[10,2,0,9],[-10,2,0,-13]],k%2?'#ffb35c':'#ff7a5c',2.5)})}}}

// ---- 動物の仲間 ----
// 足もとの中央が原点
function pet(c,k,o){const t=o.t||0,h=o.mv&&k!=7?Math.abs(Math.sin(t*13))*6:0,q=o.mv?0:Math.sin(t*3)*.03,W_='#fffaf0',eye=(x,y,d=8)=>{for(const e of[x,x+d]){if((t%4.1)<.14){c.beginPath();c.moveTo(e-2,y);c.lineTo(e+2,y);sh(c,null,1.6)}else{el(c,e,y,1.8,2.2,'#2b2550',0);el(c,e+.5,y-.8,.6,.7,W_,0)}}el(c,x-3.5,y+4,2.2,1.5,'#ef8f7c99',0);el(c,x+d+3,y+4,2,1.5,'#ef8f7c99',0)};
  c.save();el(c,0,0,k==7?7:14,k==7?3:4.5,'#2e2a5e2e',0);c.scale(o.face<0?-1:1,1);c.translate(0,-h);c.scale(1-q,1+q);
  const feet=(a,b,f)=>{el(c,a,-1.5,4,2.6,f,2);el(c,b,-1.5,4,2.6,f,2)};
  if(k==0){feet(-7,6,'#f0c9a0');c.beginPath();c.moveTo(11,-5);for(let i=0;i<=9;i++){const a=-.15-i*.33;c.lineTo(-2+Math.cos(a)*22,-8+Math.sin(a)*19);c.lineTo(-2+Math.cos(a-.16)*15,-8+Math.sin(a-.16)*13)}c.lineTo(-15,-3);c.closePath();sh(c,'#a06d52',2.4);poly(c,[[1,-17],[14,-18,21,-7],[18,-1,0,-2],[-5,-9,1,-17]],'#fbe6c8',2.4);el(c,21,-7,2.3,2,'#2b2550',0);eye(6,-10,7)}
  if(k==1){poly(c,[[-6,-4],[-28,-4,-25,-24],[-22,-40,-8,-33],[-2,-26,-10,-22],[-12,-14,-4,-10]],'#d68a52',2.4);feet(-4,6,'#c9793f');el(c,2,-11,10,10,'#d68a52',2.4);el(c,4,-9,5.5,7,W_,0);for(const x of[-2,8])poly(c,[[x-3,-27],[x,-36],[x+4,-27]],'#d68a52',2.2);el(c,4,-22,11,9.5,'#d68a52',2.4);el(c,7,-19,5,3.8,W_,0);eye(2,-23,8);el(c,8,-20,1.4,1.1,'#2b2550',0)}
  if(k==2){feet(-7,7,'#ef9fb0');c.beginPath();c.arc(-17,-13,4,0,5);sh(c,null,2.2);el(c,0,-13,16,12.5,'#ffc2cf',2.4);for(const x of[-2,10])poly(c,[[x-4,-23],[x+1,-31],[x+5,-22]],'#ff9fb6',2.2);eye(3,-16,10);el(c,9,-11,5,3.8,'#ff9fb6',2);el(c,7.4,-11,1,1.3,INK,0);el(c,10.6,-11,1,1.3,INK,0)}
  if(k==3){for(const x of[-10,8])el(c,x,-2.5,5,3.4,'#a9d98a',2.2);el(c,16,-13,8,7.5,'#a9d98a',2.4);poly(c,[[-18,-5],[-17,-27,-2,-27],[12,-27,13,-5]],'#5fae8c',2.4);poly(c,[[-8,-10],[-9,-18],[-2,-22],[5,-18],[4,-10]],'#8ed9a8',1.8);rr(c,-19,-8,34,5.5,2.5,'#fff0b8',2.2);eye(15,-14,5)}
  if(k==4){feet(-3,5,'#ff9f4a');el(c,0,-13,13.5,12.5,'#ffe26b',2.4);poly(c,[[0,-25],[-5,-33],[2,-29],[6,-33],[5,-25]],'#ffe26b',2);poly(c,[[-6,-14],[-20,-16,-15,-6],[-9,-4,-4,-8]],'#ffd047',2);eye(2,-16,8);poly(c,[[4,-13],[10,-12.5],[7,-8.5]],'#ff9f4a',1.8)}
  if(k==5){feet(-9,10,'#7cc46a');el(c,0,-10,15,10,'#8fd47c',2.4);for(const x of[-4,8]){el(c,x,-20,5.6,5.6,'#8fd47c',2.3);el(c,x+.6,-20,2.2,2.6,'#2b2550',0);el(c,x+1.2,-21,.7,.8,W_,0)}el(c,2,-6,9,5,'#e4f5c8',0);c.beginPath();c.moveTo(-5,-12);c.quadraticCurveTo(3,-7,11,-12);sh(c,null,1.8);el(c,-8,-11,2.3,1.6,'#ef8f7c99',0);el(c,13,-11,1.8,1.6,'#ef8f7c99',0)}
  if(k==6){feet(-7,6,'#6b5a86');blob(c,-2,-16,14,11,8,'#ffffff',2.4);el(c,11,-17,7,8,'#f3d9c4',2.3);for(const s of[-1,1])el(c,11+s*8,-19,4,2.4,'#f3d9c4',2,s*.5);blob(c,10,-25,6,4,6,'#ffffff',2.1);eye(8.5,-17,5.5)}
  if(k==7){c.translate(0,-22+Math.sin(t*4)*4);const g=rd?.75+Math.sin(t*5)*.25:1;c.globalAlpha=.35*g;el(c,-9,2,17,16,'#fff29a',0);c.globalAlpha=1;for(const s of[-1,1])el(c,-3,-9,5,10,'#dff1ffcc',2,s*.45-.5);el(c,-9,2,7.5,6.5,'#ffe86b',2.3);el(c,1,0,8,7.5,'#6b5a9e',2.3);for(const x of[2,6]){c.beginPath();c.moveTo(x,-7);c.quadraticCurveTo(x+1,-13,x+4,-14);sh(c,null,1.7)}for(const x of[1.5,6.5]){el(c,x,-1,1.9,2.2,W_,0);el(c,x+.4,-.8,1.1,1.4,'#2b2550',0)}}
  c.restore()}
// 主人の後ろについて歩く
function petFollow(ps,kinds,o,f,dt){while(ps.length>kinds.length)ps.pop();kinds.forEach((k,i)=>{const p=ps[i]=ps[i]?.k===k?ps[i]:{k,x:o.x-f*40,y:o.y,cd:1,face:f};if(p.dash>0)return;const x=o.x-f*(42+27*(i>>1)+(i&1?8:0)),y=clamp(o.y+(i&1?26:-20)+(i>3?6:0),40,H-12),dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);if(d>700){p.x=x;p.y=y}const e=1-Math.exp(-dt*5.5);p.mv=d>12;if(p.mv){p.x+=dx*e;p.y+=dy*e}p.face=d>40?Math.sign(dx)||1:f})}
const petOf=k=>me.role==10&&me.pt.includes(k),PNEED=()=>5+3*me.pt.length;
function petStep(dt){me.ps=me.ps||[];if(me.role!=10){me.ps.length=0;return}me.pb=Math.max(0,(me.pb||0)-dt);me.tu=Math.max(0,(me.tu||0)-dt);
  petFollow(me.ps,me.pt,me,me.f||1,dt);if(me.dn||me.rd)return;
  for(const p of me.ps){const A=PETS[p.k];p.cd-=dt*(me.pb>0?2.2:1);
    if(p.dash>0){p.dash-=dt;const e=W.e.find(e=>e.id===p.tg);p.mv=true;if(!e){p.dash=0;continue}const a=Math.atan2(e.y+6-p.y,e.x-p.x),v=560*dt;p.x+=Math.cos(a)*v;p.y+=Math.sin(a)*v;p.face=Math.cos(a)<0?-1:1;if(Math.hypot(e.x-p.x,e.y-p.y)<ET[e.t].r+16){p.dash=0;X.push({k:2,x:p.x,y:p.y-12,r:34,t:0,l:.18,c:'#ffc2cf'});strike(e,A.m,a,false)}continue}
    if(p.cd>0)continue;
    if(p.k==4){if(me.hp<S.hp-1){p.cd=A.cd;heal(S.hp*.05);X.push({k:4,x:me.x,y:me.y-60,t:0,l:.7,vx:0,vy:-30,c:'#ff8fa6'})}continue}
    if(!A.m||W.on!=1)continue;let e=W.e.find(e=>e.id===me.tg&&Math.hypot(e.x-p.x,e.y-p.y)<A.rg+120)||nearE(p.x,p.y,A.rg);if(!e){p.cd=.15;continue}
    const a=Math.atan2(e.y-p.y,e.x-p.x);p.cd=A.cd*rnd(.9,1.1);p.face=Math.cos(a)<0?-1:1;
    if(p.k==2){p.dash=.9;p.tg=e.id}
    else if(p.k==5){X.push({k:3,x:p.x,y:p.y-12,x2:e.x,y2:e.y-18,t:0,l:.16,c:'#ff9fb6'});strike(e,A.m,a,false);act('h',e.id,0,2,0)}
    else P.push({x:p.x,y:p.y+6,vx:Math.cos(a)*560,vy:Math.sin(a)*560,r:9,l:.8,o:0,m:A.m,k:8,pk:p.k,pc:0,h:[],c:'#fffaf0'})}}
// 近くで敵がたおれるたびに数え、決まった数で1匹加わる
function petKill(){if(me.role!=10||me.dn||me.pt.length>=5)return;if(++me.pk<PNEED())return;me.pk=0;const l=PETS.map((_,i)=>i).filter(i=>!me.pt.includes(i));petAdd(l[Math.floor(Math.random()*l.length)])}
function petAdd(k){me.pt.push(k);dexAdd('p',k);const h=S.hp;calc();me.hp+=Math.max(0,S.hp-h);save();UI.banner(`${PETS[k].n}が仲間になった！\n${PETS[k].d}`,2.6,'#fff0b8');SFX.leg();for(let i=0;i<6;i++)X.push({k:4,x:me.x+rnd(-30,30),y:me.y-rnd(20,60),t:0,l:.9,vx:rnd(-20,20),vy:-40,c:'#ff8fa6'})}
function petLose(){if(me.role!=10||me.pt.length<2)return;const k=me.pt.pop();me.pk=0;calc();save();txt(me.x,me.y-110,PETS[k].n+'が帰ってしまった','#fffaf0',20)}

// ---- 謎の商人：宝箱から現れ、強みと弱みが極端な武器だけを売る ----
function merchant(c,t){const b=rd?Math.sin(t*2.2)*2.5:0,k='#5b4896';c.save();chest(c,true);c.translate(0,-22+b);
  poly(c,[[-27,14],[-30,-26,-17,-48],[0,-66,17,-48],[30,-26,27,14]],k,3.2);
  for(const s of[-1,1])poly(c,[[s*7,-54],[s*8,-84,s*19,-82],[s*27,-70,s*15,-46]],k,3);
  poly(c,[[-17,-22],[-19,-46,0,-49],[19,-46,17,-22],[0,-13,-17,-22]],'#231d40',2.6);
  const w=rd&&(t%3.4)<.14;for(const x of[-7,7]){if(w)rr(c,x-4,-33,8,2,1,'#ffe86b',0);else{el(c,x,-32,4.6,5.4,'#ffe86b',0);el(c,x+1,-31.5,1.5,3.4,'#231d40',0)}}
  c.beginPath();c.moveTo(-5,-23);c.quadraticCurveTo(0,-18.5,5,-23);c.lineWidth=2;c.strokeStyle='#ff9db8';c.stroke();
  el(c,0,-9,4.6,4.6,'#ff9db8',2.4);
  c.save();c.translate(33,-20-b*.6);c.rotate(-.9+Math.sin(t*2)*.08);c.scale(.8,.8);weapon(c,me.role,11);c.restore();el(c,31,-14,6,5.6,'#d9cdf0',2.6);
  c.translate(0,22-b);rr(c,-34,-35,68,35,6,'#c98a58');for(const x of[-24,16])rr(c,x,-35,8,35,1,'#ffd66b',2);el(c,-24,-37,6,4.6,'#d9cdf0',2.4);c.restore()}
const nearM=()=>!!W&&mode=='play'&&W.on==1&&W.mx>0&&!W.e.length&&!me.dn&&Math.hypot(me.x-W.mx,me.y-W.my)<120;
let mstk={};
function mstock(){const u=needU(),k=[W.run,W.st,me.role,u].join();if(mstk.k!==k){const r=rng(W.run+W.st*977+me.role*131+7),l=[];while(l.length<3){let it;do it=gen(1+Math.floor(r()*2**31),10003+W.st*3+u*1000);while(it.role!==me.role||l.some(o=>o.cu==it.cu));l.push(it)}mstk={k,l}}return mstk.l}
const mprice=()=>price(MCOST+MCOST/2*W.st);
function mbuy(i){const it=mstock()[i],k='m'+W.st+'_'+i;if(!nearM()||!it||me.bt.includes(k)||me.coin<mprice()||me.bag.length>=BAG)return false;me.coin-=mprice();me.bt.push(k);me.bag.push(it);dexItem(it);undo=null;SFX.coin();SFX.leg();save();return true}

// ---- 図鑑の画面 ----
let dxT=0,dxS=null;
const ROW=ORDER,DX=[
 {n:'装備',k:'g',g:()=>[['伝説の装備',ROW.flatMap(r=>[0,1,2,3,4].map(s=>({id:'l'+r+'_'+s,it:{slot:s,role:r,r:4},n:LEG[r][s],d:`${ROLES[r].n}の${SLOTS[s]}。`,h:'レジェンドの落とし物で見つかる。'})))],
   ...LX.map((L,i)=>[L.n+'シリーズ',ROW.map(r=>({id:'x'+(i+1)+'_'+r,it:{slot:0,role:r,r:4,sp:i+1},n:L.n+LXW[r],d:`${ROLES[r].n}の武器。${L.d}。`,h:`全クリ${i+1}回で出るようになる。`}))]),
   ['いわくつきの武器',CURSE.map((q,i)=>({id:'c'+(i+1),it:{slot:0,role:me.role,r:5,cu:i+1},n:q.n+'武器',d:`${q.g}。ただし、${q.b}。`,h:'宝箱から現れる謎の商人が売っている。'}))]]},
 {n:'敵',k:'e',g:()=>[['道中の敵',[0,1,2,3,4,5,6,7,8,12]],['特別な敵',[13,14,15,16,17]],['ボス',[9,10,11]]].map(([n,l])=>[n,l.map(i=>({id:i,e:i,n:ET[i].n,d:ET[i].boss?`${i-8}面のボス。`:ET[i].thief?'攻撃せずに逃げまわる。たおすとコインがたくさん出る。':ET[i].mimic?'宝箱に化けて待ちかまえる。':ET[i].elite?'賞金首。たおすと良い装備とコインが出る。':ET[i].sm?'大群でおそってくる。':{l:'とびかかって攻撃する。',s:'離れた場所から弾を撃つ。',f:'弾を3方向へ飛ばす。'}[ET[i].at],h:'まだたおしていない。'}))])},
 {n:'動物',k:'p',g:()=>[['動物使いの仲間',PETS.map((p,i)=>({id:i,p:i,n:p.n,d:p.d+'。',h:'動物使いで敵をたおすと、仲間になることがある。'}))]]},
 {n:'加護',k:'b',g:()=>BKIND.map((q,j)=>[q.n+'の加護',BLESS.map((b,i)=>({id:i,b:i,n:b.n,d:b.d+'。',h:'各面の最初に選ぶと記録される。'})).filter(o=>BLESS[o.b].k==j)])}];
function dexDraw(o,on){const v=mk('canvas');v.width=v.height=96;const c=v.getContext('2d');if(o.it){icon(c,o.it)}else{c.save();c.translate(48,48);
   if(o.b!==undefined)blessIcon(c,o.b);if(o.p!==undefined){c.translate(0,30);c.scale(1.75,1.75);pet(c,o.p,{t:1})}
   if(o.e!==undefined){const D=ET[o.e],s=(D.k=='b'?(D.mane?.92:1.12):D.k=='m'?.95:D.k=='f'?.9:1.15)/(D.S||1);c.translate(D.k=='b'?-3:0,D.k=='f'?40:32);c.scale(s,s);beast(c,D,{t:1,face:1,s:0})}c.restore()}
  if(!on){c.globalCompositeOperation='source-in';c.fillStyle='#8d82bb';c.fillRect(0,0,96,96)}return v}
function dexOpen(on){$('dex').hidden=!on;if(on){dex_=null;dxS=null;dexShow();$('dx-x').focus({preventScroll:true})}else $('t-dex').focus({preventScroll:true})}
function dexShow(){const d=dex(),cnt=q=>{const l=q.g().flatMap(g=>g[1]);return[l.filter(o=>d[q.k][o.id]).length,l.length]};let a=0,b=0;
  $('dx-t').replaceChildren(...DX.map((q,i)=>{const[x,y]=cnt(q);a+=x;b+=y;const t=mk('button','btn sm',q.n);t.type='button';t.setAttribute('role','tab');t.setAttribute('aria-selected',i==dxT);t.append(mk('small','',`${x}/${y}`));t.onclick=()=>{dxT=i;dxS=null;dexShow();$('dx-l').scrollTop=0};return t}));
  $('dx-n').textContent=`${a} / ${b}`;$('dx-b').style.width=a/b*100+'%';
  const Q=DX[dxT];$('dx-l').replaceChildren(...Q.g().flatMap(([n,l])=>{const h=mk('h3','',n),g=mk('div','dxg');h.append(mk('span','',`${l.filter(o=>d[Q.k][o.id]).length} / ${l.length}`));g.append(...l.map(o=>{const on=d[Q.k][o.id],c=mk('button','cell'+(on?' on':''));c.type='button';c.append(dexDraw(o,on));if(!on)c.append(mk('i','q','？'));c.setAttribute('aria-label',on?o.n:'まだ見つけていない');if(on)c.style.setProperty('--rc',o.it?RAR[o.it.r].c:o.b!==undefined?BKIND[BLESS[o.b].k].c:o.p!==undefined?'#d6f7dc':'#ffd9cc');c.onclick=()=>{dxS=o;$('dx-l').querySelector('.sel')?.classList.remove('sel');c.classList.add('sel');dexInfo()};return c}));return[h,g]}));dexInfo()}
function dexInfo(){const o=dxS,p=$('dx-d');if(!o){p.replaceChildren(mk('p','','絵を選ぶと、くわしい説明が見られる。'));return}const Q=DX[dxT],n=dex()[Q.k][o.id];p.replaceChildren(dexDraw(o,n),(()=>{const w=mk('div');w.append(mk('b','',n?o.n:'？？？'),mk('p','',n?o.d+(Q.k=='e'?`　たおした数 ${n}匹`:''):o.h));return w})())}
