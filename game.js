// ゲーム本体。合言葉プレイでは最初に入った人（隊長）の画面が敵と落とし物を管理し、
// 各自の画面は自分のうさぎと自分への被ダメージを管理する。
const H=900,ZW=950,BW=1250,WW=ZW*3+BW,HX=ZW*3+BW/2,HY=H/2;
const zs=i=>i*ZW,ze=i=>i<3?(i+1)*ZW:WW;
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
let mode='title',paused=false,muted=false,now=0,cam={x:0,y:0,s:1,sh:0},vw=0,vh=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),fin=(v,d=0)=>{v=typeof v=='number'||typeof v=='string'||typeof v=='boolean'?Number(v):NaN;return Number.isFinite(v)?v:d},rnd=(a,b)=>a+Math.random()*(b-a);
const adiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

// ---- 音 ----
let ac=null,bgT=0,bgI=0;
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume().catch(()=>{})}catch{}}
function tone(f,d,type='square',v=.05,to=f,at=0){if(!ac||muted||ac.state!='running')return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const SFX={sw:()=>tone(520,.09,'triangle',.05,180),sh:()=>tone(880,.1,'triangle',.05,420),hit:()=>tone(220,.07,'square',.035,90),cr:()=>tone(420,.12,'square',.05,120),ow:()=>tone(160,.22,'sawtooth',.07,60),get:()=>{tone(660,.08,'triangle',.07);tone(990,.12,'triangle',.07,990,.07)},eat:()=>{tone(300,.05,'square',.04,500);tone(380,.05,'square',.04,620,.08);tone(520,.12,'triangle',.06,900,.16)},leg:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.08,f,i*.08)),bang:()=>tone(120,.35,'sawtooth',.09,30),up:()=>[392,523,659,784].forEach((f,i)=>tone(f,.16,'triangle',.07,f,i*.09)),dn:()=>[392,330,262].forEach((f,i)=>tone(f,.25,'triangle',.07,f,i*.16))};
const BGM=[[0,4,7,12,7,4,9,7],[0,3,7,10,12,10,7,3],[0,5,7,8,12,8,7,5]];
function music(dt){if(!W||mode!='play'||(bgT-=dt)>0)return;const b=W.e.some(e=>ET[e.t].boss);bgT=b?.17:.26;const s=BGM[W.st]||BGM[0],r=[262,220,196][W.st],i=bgI++,q=[0,0,5,-2][(i>>3)%4];tone(r*2**((s[i%8]+q)/12),.18,'triangle',.022);if(i%4==0)tone(r/2*2**(q/12),.3,'sine',.05)}

// ---- 通信 ----
const net={room:null,id:'me',n:1,q:[],qs:0,f:[],fs:0,seen:{},last:0,host:'me'};
let W=null,mem=[],R={},evSeen=0,gSeen=0,evT=[];
const isHost=()=>!net.room||net.host===net.id;
function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(const ch of s.normalize('NFKC').trim().toLowerCase()){const k=ch.codePointAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(16).padStart(8,'0')+(a>>>0).toString(16).padStart(8,'0')}
async function joinRoom(word){net.p2p=!window.claude?.use;const base=net.p2p?await P2P.room(word):await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),12000))]);
  if(!base)throw Error('この画面では合言葉プレイが使えません。ログインしたうえで、共有されたページを直接開いてください。');
  const room=await base.join('uro-'+hash(word));await new Promise(r=>setTimeout(r,1600));
  try{const oth=room.peers().filter(p=>!p.sameTab).map(p=>({presence:clean(p.presence)})).filter(p=>Number.isInteger(p.presence.n)&&p.presence.n>0);
  if(oth.length>=3){throw Error('この合言葉は満員です（3人まで）。')}
  net.room=room;net.id=room.peers().find(p=>p.sameTab)?.peer||'me';net.n=1+Math.max(0,...oth.map(p=>fin(p.presence.n)));net.last=0;net.host='';net.joined=now;net.seat=new Map();net.lost=-99;net.seen={};publish(true);members()}catch(e){leaveRoom();room.leave().catch(()=>{});throw e}}
function leaveRoom(){net.room?.leave().catch(()=>{});net.room=null;net.id=net.host='me';net.q=[];net.f=[];R={};mem=[]}
// 他の参加者から届くデータは信用せず、ここで形と範囲を整えてから使う
const cleaned=new WeakMap(),int=(v,a,b,d=a)=>clamp(Math.floor(fin(v,d)),a,b);
const rows=(x,m)=>Array.isArray(x)?x.filter(Array.isArray).slice(-m).map(r=>r.slice(0,12).map(v=>typeof v=='string'?v.slice(0,64):fin(v))):[];
function clean(p){if(!p||typeof p!='object')return{};let o=cleaned.get(p);if(o)return o;
  o={nm:typeof p.nm=='string'?p.nm.slice(0,8):'',ro:int(p.ro,0,4),wp:p.wp?1:0,dn:p.dn?1:0,rd:p.rd?1:0,mv:p.mv?1:0,f:rows(p.f,8),q:rows(p.q,60),e:Array.from({length:5},(_,i)=>int(Array.isArray(p.e)?p.e[i]:-1,-1,4)),w:null};
  for(const k of['n','u','run','st','x','y','hp','mx','a'])o[k]=fin(p[k]);
  const w=p.w;if(w&&typeof w=='object'){o.w={a:{}};for(const k of['run','on','st','z','sp','ph','lv','rv','k','t','s','id'])o.w[k]=fin(w[k]);if(w.a&&typeof w.a=='object')for(const k of Object.keys(w.a).slice(0,12))o.w.a[k]=fin(w.a[k]);
    o.w.e=rows(w.e,24).filter(a=>Number.isInteger(a[1])&&a[1]>=0&&a[1]<ET.length);o.w.d=rows(w.d,60).filter(a=>a.length>5);o.w.v=rows(w.v,60);o.w.g=rows(w.g,8)}
  cleaned.set(p,o);return o}
function members(){
  if(!net.room){mem=[{id:'me',self:true,pr:myPr(),x:me.x,y:me.y,dn:me.dn,inn:true}];return}
  if(net.room.connected?.()===false)net.lost=now;
  const l=[];for(const p of net.room.peers()){let pr;try{pr=p.sameTab?{...myPr(),n:net.n}:clean(p.presence)}catch{continue}if(!Number.isInteger(pr.n)||pr.n<1)continue;l.push({id:p.peer,self:p.sameTab,pr})}
  if(!l.some(m=>m.self))l.push({id:net.id,self:true,pr:{...myPr(),n:net.n}});
  // 席順は最初に見た値で固定し、3秒以上いる人を後から来た人が追い出せないようにする
  for(const m of l){if(!net.seat.has(m.id))net.seat.set(m.id,{n:m.pr.n,t:now});const q=net.seat.get(m.id);m.n=q.n;m.new=now-q.t<3?1:0;m.kept=!m.new&&mem.some(o=>o.id===m.id)?1:0;if(!m.self&&m.pr.w&&net.host===net.id&&now-net.lost>10)q.bad=1}
  for(const k of net.seat.keys())if(!l.some(m=>m.id===k))net.seat.delete(k);
  l.sort((a,b)=>(b.id===net.host)-(a.id===net.host)||b.kept-a.kept||a.new-b.new||a.n-b.n||(a.id<b.id?-1:1));
  // 入った直後は、すでに遊んでいる隊長か、先に来ていた人を隊長にする（接続が遅れても隊長が2人にならない）
  if(!W&&now-net.joined<10){const u=m=>m.self?now-net.joined:m.pr.u,g=m=>m.pr.w?1:0;l.sort((a,b)=>g(b)-g(a)||(Math.abs(u(a)-u(b))>2?u(b)-u(a):0)||a.n-b.n||(a.id<b.id?-1:1))}
  // 自分の通信が切れていた間に別の人が隊長を引き継いでいたら、その人に従う
  if(net.host===net.id&&W&&now-net.lost<10){const i=l.findIndex(m=>!m.self&&m.kept);if(i>0&&l[i].pr.w?.run===W.run&&!net.seat.get(l[i].id).bad)l.unshift(...l.splice(i,1))}
  mem=l.slice(0,3);
  for(const m of mem){m.x=m.self?me.x:fin(m.pr.x);m.y=m.self?me.y:fin(m.pr.y);m.dn=m.self?me.dn:!!m.pr.dn;m.rd=m.self?!!me.rd:!!m.pr.rd;m.inn=m.self||!!(W&&m.pr.run===W.run&&m.pr.st===W.st)}
  if(!mem.some(m=>m.self)){leaveRoom();toTitle('この合言葉は満員です（3人まで）。');return}
  const h=mem[0].id;if(h!==net.host){const was=net.host;net.host=h;if(h===net.id&&W&&was){for(const a of net.q)apply(net.id,a.slice(1));net.q=[];W.e.forEach(e=>{e.c=e.c||1;e.tm=e.tm||.3})}else if(W){const w=mem[0].pr.w;if(w){evSeen=fin(w.s);gSeen=Math.max(0,...(w.g||[]).map(g=>fin(g[0])))}}}}
const myPr=()=>({nm:me.nm,ro:me.role,dn:me.dn?1:0,hp:me.hp,mx:S.hp});
function publish(force){if(!net.room||(!force&&now-net.last<.066))return;net.last=now;
  const p={n:net.n,u:Math.round(now-net.joined),nm:me.nm,ro:me.role,run:W?W.run:0,st:W?W.st:0,x:Math.round(me.x),y:Math.round(me.y),hp:Math.ceil(me.hp),mx:S.hp,sh:Math.ceil(me.sh),dn:me.dn?1:0,rd:me.rd?1:0,a:Math.round(me.a*100),mv:me.mv?1:0,e:me.eq.map(i=>i&&i.role>=0?i.r:-1),wp:me.eq[0]?.role>=0?1:0,f:net.f,q:isHost()?[]:net.q.slice(0,60),w:null};
  if(isHost()&&W){let v=W.v;p.w={run:W.run,on:W.on,st:W.st,z:W.z,sp:W.sp,ph:W.ph,lv:W.lv,rv:W.rv,k:W.k,t:Math.round(W.t),s:W.s,id:W.id,a:W.a,g:W.g,v,
    e:W.e.map(e=>[e.id,e.t,Math.round(e.x),Math.round(e.y),Math.ceil(e.hp),e.mh,e.s,Math.round(e.a*10),(e.ice>0?1:0)+(e.burn>0?2:0),e.lv]),d:W.d.map(d=>[d.id,d.k,d.seed,d.lv,d.x,d.y])};
    const sz=()=>new Blob([JSON.stringify(p)]).size;let n=sz();while(n>3900&&v.length){p.w.v=v=v.slice(1);n=sz()}while(n>3900&&p.w.d.length){p.w.d.shift();W.d.shift();n=sz()}}
  net.room.presence(p).catch(()=>{})}
function act(...a){if(isHost())apply(net.id,a);else{net.q.push([++net.qs,...a]);if(net.q.length>60)net.q.shift()}}
function fx(...a){if(!net.room)return;net.f.push([++net.fs,...a]);if(net.f.length>7)net.f.shift()}
// 隊長の画面から届いた状況を反映する
function mirror(){const w=mem[0]?.pr.w;if(!w||typeof w!='object')return;
  const fresh=!W||W.run!==w.run,arr=x=>Array.isArray(x)?x:[];
  if(fresh){if(w.on!==1&&mode!='play'&&mode!='end')return;W={e:[],d:[],v:[],g:[],a:{},st:-1,rv:fin(w.rv)};evSeen=fin(w.s);gSeen=Math.max(0,...arr(w.g).map(g=>fin(g[0])))}
  const st=clamp(Math.floor(fin(w.st)),0,2),chg=st!==W.st,rv=W.rv,z=W.z;
  for(const k of['run','on','z','sp','ph','lv','rv','k','t','s','id'])W[k]=fin(w[k]);W.z=clamp(Math.floor(W.z),0,3);W.st=st;W.a=w.a&&typeof w.a=='object'?{...w.a}:{};W.g=arr(w.g).slice(-8);W.v=[];
  const old=new Map(W.e.map(e=>[e.id,e]));
  W.e=arr(w.e).slice(0,24).filter(a=>ET[a[1]]).map(a=>{const e=old.get(a[0])||{id:a[0],t:a[1],x:fin(a[2]),y:fin(a[3]),at:Math.random()*9,fl:0};e.tx=fin(a[2]);e.ty=fin(a[3]);e.hp=fin(a[4]);e.mh=fin(a[5],1);if(e.s!==a[6]){e.s=fin(a[6]);e.st=0}e.a=fin(a[7])/10;e.ice=a[8]&1;e.burn=a[8]&2;e.lv=clamp(fin(a[9],1),1,12);return e});
  const od=new Map(W.d.map(d=>[d.id,d]));W.d=arr(w.d).slice(0,60).map(a=>od.get(a[0])||mkDrop(...a.map(x=>fin(x))));
  net.q=net.q.filter(a=>a[0]>fin(W.a[net.id]));
  if(fresh)startRun();if(chg)enterStage(W.z>0||W.sp>0||W.ph>0||(fresh&&W.st>0));
  if(mode=='play'&&rv!==W.rv&&me.dn)rise(1);
  for(const v of arr(w.v))if(v[0]>evSeen){evSeen=v[0];if(!chg)onEv(v[1],...v.slice(2).map(x=>fin(x)))}
  for(const g of W.g)if(g[0]>gSeen){gSeen=g[0];if(g[1]===net.id)grant(...g.slice(2).map(x=>fin(x)))}}
const mkDrop=(id,k,seed,lv,x,y)=>({id,k:k?1:0,seed:Math.floor(seed),lv:Math.floor(lv),x,y,b:0});

// ---- 主人公 ----
const me={nm:'うさぎ',role:0,x:0,y:0,a:0,hp:100,sh:0,eq:[null,null,null,null,null],bag:[],dn:false,inv:0,at:0,sw:0,cd:0,dg:0,dt:0,mv:false,fl:0,rp:0,sht:0,kills:0,finds:0,want:{},req:{}};
let S={hp:100};
function calc(){const s={atk:0,sh:0,hp:ROLES[me.role].hp+(W?W.st*20:0),df:0,mv:0,ap:0,rt:0,cr:6,lc:0,cd:0,mu:0};for(const i of me.eq)if(i)for(const k in i.s)s[k]+=i.s[k];
  const rl=me.eq[0]?.role>=0;s.el=me.eq[0]?.el||0;s.wp=rl;s.pw=s.atk*(1+s.ap/100);s.rate=(rl?[2.2,1.35,2,1.75,4.2][me.role]:2)*(1+s.rt/100);s.cd=Math.min(50,s.cd);s.hp=Math.round(s.hp);S=s;me.hp=Math.min(me.hp,s.hp);me.sh=Math.min(me.sh,s.sh)}
function newRun(){W={run:1+Math.floor(Math.random()*2**30),on:1,st:0,z:0,sp:0,ph:0,lv:3,rv:0,k:0,t:0,s:0,id:1,a:{},g:[],v:[],e:[],d:[]};net.q=[];evSeen=gSeen=0;startRun();enterStage()}
function startRun(){me.eq=[gen(-1,1),null,null,null,null];me.bag=[];me.finds=0;me.best=null;mode='play';
  try{const s=JSON.parse(sessionStorage.getItem('uro')||'0');if(s&&s.run===W.run&&s.role===me.role){me.eq=s.eq.map(i=>i&&gen(...i));me.bag=s.bag.map(i=>gen(...i))}}catch{}
  calc();me.hp=S.hp;UI.show()}
const save=()=>{try{sessionStorage.setItem('uro',JSON.stringify({run:W.run,role:me.role,eq:me.eq.map(i=>i&&[i.seed,i.q]),bag:me.bag.map(i=>[i.seed,i.q])}))}catch{}};
function enterStage(late){taleEnd(false);calc();P=[];C=[];X=[];T=[];R={};me.x=110;me.y=HY+(net.room?(mem.findIndex(m=>m.self)-1)*60:0);me.dn=false;me.hp=Math.min(S.hp,me.hp+S.hp*.5);me.sh=S.sh;me.inv=2;me.req={};me.cd=0;genMap();cam.x=0;SFX.up();UI.inv();if(late)UI.banner(`${W.st+1}面　${STAGES[W.st].n}`,2.6);else stageStory()}
let obs=[],deco=[];
function genMap(){const r=rng(W.run+W.st*77);obs=[];deco=[];
  for(let z=0;z<4;z++)for(let i=0;i<(z<3?6:4);i++){const x=zs(z)+(z?90:260)+r()*((z<3?ZW:BW)-(z?180:350)),up=r()<.5,y=z<3?(up?60+r()*230:610+r()*250):(up?70+r()*70:760+r()*110);if(!obs.some(o=>Math.hypot(o.x-x,o.y-y)<120))obs.push({x,y,r:24,k:r()<.6?0:1,v:r()<.5?1:0})}
  for(let i=0;i<230;i++)deco.push({x:r()*WW,y:r()*H,v:Math.floor(r()*5)});
  for(let i=-1;i<WW/95+1;i++)for(const e of[0,1])deco.push({x:i*95+r()*40,y:e?H+122+r()*20:-14+r()*10,v:r()<.5?1:0,t:1});}
const road=x=>HY+Math.sin(x/330)*95;
function collide(o,r){for(const b of obs){const d=Math.hypot(o.x-b.x,(o.y-b.y)*1.25),m=b.r+r;if(d<m&&d>0){o.x=b.x+(o.x-b.x)/d*m;o.y=b.y+(o.y-b.y)/d*m}}o.x=clamp(o.x,30,(W?ze(W.z):WW)-32);o.y=clamp(o.y,45,H-12)}

// ---- 弾・範囲攻撃・演出 ----
let P=[],C=[],X=[],T=[];
const txt=(x,y,s,c,z=20)=>{if(T.length<40)T.push({x:x+rnd(-12,12),y,s:String(s),c,z,t:0})};
const puff=(x,y,c,n=8,v=150)=>{for(let i=0;i<n&&X.length<220;i++){const a=Math.random()*TAU,s=rnd(.3,1)*v;X.push({k:0,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,c,t:0,l:rnd(.3,.6),r:rnd(3,8)})}};
function nearE(x,y,m){let b=null;for(const e of W.e){const d=Math.hypot(e.x-x,e.y-y)-ET[e.t].r;if(d<m){m=d;b=e}}return b}
function strike(e,m,a=0,chain=true){if(!e||e.hp<=0)return;const c=Math.random()*100<S.cr,d=Math.max(1,Math.round(S.pw*m*(c?1.8:1)*rnd(.9,1.1))),h=-ET[e.t].r*1.6;
  e.fl=.1;txt(e.x,e.y+h,d,c?'#f6d465':'#fffaf0',c?30:21);c?SFX.cr():SFX.hit();puff(e.x,e.y-20,S.el?ELC[S.el]:'#fffaf0',c?7:3);
  if(S.lc)heal(d*S.lc/100,true);act('h',e.id,d,S.el,Math.round(a*100));
  if(chain&&S.el==3&&Math.random()<.4){const o=W.e.find(o=>o!==e&&dist(o,e)<170);if(o){X.push({k:3,x:e.x,y:e.y-24,x2:o.x,y2:o.y-24,t:0,l:.18,c:ELC[3]});strike(o,m*.45,a,false)}}}
// 通常攻撃（own=自分の攻撃のときだけダメージが入る）
function basic(o,own){const{x,y,a,role,wp,r,mu,e}=o,col=e?ELC[e]:RAR[r]?.c||'#fffaf0';
  if(!wp||role==0||role==4){const rg=!wp?88:role?92:112,w=role==4&&wp?1:1.25;X.push({k:1,x,y:y-20,a,r:rg,w,t:0,l:.16,c:wp?col:'#fffaf0'});own&&SFX.sw();
    if(own)for(const q of[...W.e])if(Math.hypot(q.x-x,q.y-y)<rg+ET[q.t].r*.8&&(Math.abs(adiff(Math.atan2(q.y-y,q.x-x),a))<w+.25||dist(q,o)<ET[q.t].r+20))strike(q,wp&&role==4?.55:1,a);
    if(mu&&wp)P.push({x,y,vx:Math.cos(a)*560,vy:Math.sin(a)*560,r:26,l:.6,o:own?0:1,m:.6,k:3,pc:9,h:[],c:col})}
  else{own&&SFX.sh();const n=1+mu,sp=[0,540,920,440][role];for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.2;P.push({x:x+Math.cos(b)*26,y:y+Math.sin(b)*20,vx:Math.cos(b)*sp,vy:Math.sin(b)*sp,r:[0,13,10,28][role],l:[0,.95,.7,.75][role],o:own?0:1,m:(role==1?1.3:role==2?.95:.85)*(n>1?.6:1),k:role,pc:role==1?0:role==2?2:9,h:[],c:col,ex:role==1?66:0})}}}
function skill(o,own){const{x,y,a,role,tx,ty}=o;own&&SFX.bang();
  if(role==0){X.push({k:2,x,y:y-15,r:150,t:0,l:.35,c:ROLES[0].c});if(own){me.inv=Math.max(me.inv,.6);for(const e of[...W.e])if(Math.hypot(e.x-x,e.y-y)<150+ET[e.t].r)strike(e,2.8,Math.atan2(e.y-y,e.x-x))}}
  if(role==1)C.push({x:tx,y:ty,r:125,t:0,d:.55,o:own?0:1,star:1});
  if(role==2)for(let i=0;i<9;i++){const b=a+(i-4)*.13;P.push({x,y,vx:Math.cos(b)*900,vy:Math.sin(b)*900,r:11,l:.65,o:own?0:1,m:1.15,k:2,pc:4,h:[],c:'#b9ff9c'})}
  if(role==3){X.push({k:2,x,y:y-15,r:270,t:0,l:.6,c:'#ff8fa6'});for(let i=0;i<10;i++)X.push({k:4,x:x+rnd(-150,150),y:y+rnd(-110,60),vx:0,vy:-60,t:0,l:.9,c:'#e88b84',r:7});
    if(!me.dn&&Math.hypot(me.x-x,me.y-y)<280)heal(S.hp*.4);if(own)for(const e of[...W.e])if(Math.hypot(e.x-x,e.y-y)<270)strike(e,1.3,0)}
  if(role==4){for(let i=0;i<6;i++)X.push({k:5,x:x+Math.cos(a)*i*48,y:y+Math.sin(a)*i*48,t:-i*.02,l:.35,c:'#5f7186'});
    if(own){me.inv=Math.max(me.inv,1.1);for(const e of[...W.e]){const dx=e.x-x,dy=e.y-y,l=dx*Math.cos(a)+dy*Math.sin(a),p=Math.abs(dy*Math.cos(a)-dx*Math.sin(a));if(l>-20&&l<300&&p<48+ET[e.t].r)strike(e,3,a)}me.dt=.2;me.dv=[Math.cos(a)*1350,Math.sin(a)*1350]}}}
function heal(v,q){if(me.dn)return;const b=me.hp;me.hp=Math.min(S.hp,me.hp+v);if(!q&&me.hp-b>=1)txt(me.x,me.y-70,'+'+Math.round(me.hp-b),'#7dff8a',26)}
function hurt(d){if(me.inv>0||me.dn||mode!='play'||W.on!=1)return;d=Math.max(1,Math.round(d*100/(100+S.df*3)));me.sht=3.5;me.inv=.6;me.fl=.12;const a=Math.min(me.sh,d);me.sh-=a;me.hp-=d-a;txt(me.x,me.y-70,-d,a>=d?'#7fd6ff':'#ff6b6b',25);SFX.ow();cam.sh=rd?.25:0;
  if(me.hp<=0){me.hp=0;me.dn=true;me.rp=0;puff(me.x,me.y-20,'#fffaf0',12);SFX.dn();UI.banner(mem.filter(m=>m.inn).length>1?'たおれた！ 仲間が近づくと復活':'たおれた！',2)}}
function rise(p){me.dn=false;me.hp=S.hp*p;me.sh=S.sh*p;me.inv=3;me.rp=0;puff(me.x,me.y-20,'#fff6b8',14);SFX.up()}

// ---- 装備と食べもの ----
function equip(i){const it=me.bag[i];if(!it||it.role!==me.role)return;me.bag.splice(i,1);const o=me.eq[it.slot];me.eq[it.slot]=it;if(o&&o.role>=0)me.bag.splice(i,0,o);const r=S.hp;calc();me.hp+=Math.max(0,S.hp-r);SFX.get();save();UI.inv()}
function toss(i){const it=me.bag[i];if(!it)return;me.bag.splice(i,1);act('d',it.seed,it.q,Math.round(me.x+rnd(-20,20)),Math.round(me.y+40));save();UI.inv()}
const BAG=18;
function grant(k,seed,lv,id){if(k){const f=FOOD[int(seed,0,5)];heal(S.hp*f[1]);SFX.eat();return}
  const it=gen(seed,lv),o=me.eq[it.slot];me.finds++;if(!me.best||it.r>me.best.r)me.best=it;
  if(it.role===me.role&&(!o||o.role<0||me.want[id])){me.bag.unshift(it);equip(0);UI.banner(it.n+' を装備',1.2,RAR[it.r].c)}else me.bag.push(it);
  it.r==4?SFX.leg():SFX.get();save();UI.inv()}
function take(eq){const d=me.near;if(!d||me.dn||me.req[d.id]>now-1)return;const it=gen(d.seed,d.lv),o=me.eq[it.slot],direct=it.role===me.role&&(!o||o.role<0||eq);if(me.bag.length>=BAG&&!direct){UI.banner('かばんがいっぱい',1.2);return}me.req[d.id]=now;if(eq)me.want[d.id]=1;act('g',d.id)}

// ---- 隊長の画面だけで動く処理 ----
function ev(...a){const v=[++W.s,...a];W.v.push(v);evT.push([v,now]);evSeen=W.s;onEv(...a)}
function onEv(t,...a){
  if(t=='p'){const x=clamp(a[0],0,WW),y=clamp(a[1],0,H),an=a[2],n=int(a[3],0,18),sp=clamp(a[4],0,628),v=clamp(a[5],100,400),d=clamp(a[6],0,120),k=int(a[7],0,2);for(let i=0;i<n;i++){const b=an/100+(n>1?(i-(n-1)/2)*sp/100/(n-1):0);P.push({x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,r:12,l:3,o:2,d,k:10+k,h:[]})}SFX.sh()}
  if(t=='c')C.push({x:clamp(a[0],0,WW),y:clamp(a[1],0,H),r:clamp(a[2],20,140),t:0,d:clamp(a[3]/10,.6,3),dm:clamp(a[4],0,120),o:2});
  if(t=='k'){puff(a[0],a[1]-20,'#fffaf0',12,200);puff(a[0],a[1]-20,ET[a[2]]?.c||'#fffaf0',8,240);if(ET[a[2]]?.boss){cam.sh=rd?.8:0;SFX.leg();for(let i=0;i<5;i++)puff(a[0]+rnd(-50,50),a[1]-rnd(0,80),RAR[i].c,14,380);UI.banner('ボス撃破！\n装備を拾って巣穴へ',3.5)}}
  if(t=='z'){UI.banner('道がひらいた',1.5);SFX.up()}
  if(t=='b'){UI.talk(STAGES[W.st].boss,0);SFX.bang();cam.sh=rd?.5:0}}
function apply(id,a){const[k,...v]=a;
  if(k=='h'){const e=W.e.find(e=>e.id===v[0]);if(!e)return;const d=clamp(fin(v[1]),0,99999);e.hp-=d;const b=ET[e.t].boss;if(!b&&e.s!=2){e.kx=Math.cos(fin(v[3])/100)*230;e.ky=Math.sin(fin(v[3])/100)*230}if(v[2]==1){e.burn=3;e.bd=d*.16}if(v[2]==2)e.ice=2.2;if(e.hp<=0)kill(e)}
  if(k=='g'){const i=W.d.findIndex(d=>d.id===v[0]);if(i<0)return;const d=W.d.splice(i,1)[0];const g=[(gHost=Math.max(gHost,gSeen,...W.g.map(g=>g[0]))+1),id,d.k,d.seed,d.lv,d.id];W.g.push(g);if(W.g.length>6)W.g.shift();if(id===net.id){gSeen=g[0];grant(...g.slice(2))}}
  if(k=='d')put_(0,Math.floor(fin(v[0],1)),clamp(Math.floor(fin(v[1],1)),1,199),fin(v[2]),fin(v[3]))}
let gHost=0;
function put_(k,seed,lv,x,y){for(const o of obs){const d=Math.hypot(x-o.x,y-o.y);if(d<62){const a=d?Math.atan2(y-o.y,x-o.x):1.57;x=o.x+Math.cos(a)*62;y=o.y+Math.sin(a)*62}}W.d.push(mkDrop(W.id++,k,seed,lv,Math.round(clamp(x,40,ze(W.z)-50)),Math.round(clamp(y,60,H-25))));const l=W.d.filter(d=>d.k==k);if(l.length>(k?12:28))W.d.splice(W.d.indexOf(l[0]),1)}
const gear=(x,y,q,s)=>{const a=Math.random()*TAU,r=rnd(.3,1)*s;put_(0,1+Math.floor(Math.random()*2**31),q,x+Math.cos(a)*r,y+Math.sin(a)*r)};
const eats=(x,y,s)=>{const a=Math.random()*TAU;put_(1,pickW(Math.random,FOOD.map(f=>f[2])),0,x+Math.cos(a)*s,y+Math.sin(a)*s)};
function kill(e){const i=W.e.indexOf(e);if(i<0)return;W.e.splice(i,1);W.k++;ev('k',Math.round(e.x),Math.round(e.y),e.t);
  if(ET[e.t].boss){for(let j=0;j<11;j++)gear(e.x,e.y,100+e.lv,210);for(let j=0;j<5;j++)eats(e.x,e.y,rnd(60,190));W.e.length=0;return}
  if(Math.random()<.78)gear(e.x,e.y,e.lv,34);if(Math.random()<.4)eats(e.x,e.y,36)}
const party=()=>mem.filter(m=>m.inn),solo=()=>party().length<2;
function spawn(t,x,y,lv){const n=party().length,b=ET[t].boss,mh=Math.round(31*ET[t].hp*grow(lv,1.24)*(1+(b?.8:.45)*(n-1))*(solo()?SOLO.hp:1));W.e.push({id:W.id++,t,x,y,hp:mh,mh,lv,s:0,a:Math.PI,c:rnd(.8,2),tm:0,at:Math.random()*9,fl:0,ice:0,burn:0,kx:0,ky:0,st:0,rep:0})}
const lvl=()=>W.st*3+1+Math.min(W.z,2);
function wave(){const n=party().length,c=Math.round((W.z==0&&W.sp==0?3:4.5+W.z*.5)+W.st*.5+(n-1)*1.5+(solo()&&(W.z||W.sp)?SOLO.n:0));for(let i=0;i<c;i++){let x,y,k=0;do{x=rnd(zs(W.z)+330,ze(W.z)-70);y=rnd(100,H-80)}while(k++<30&&party().some(m=>Math.hypot(m.x-x,m.y-y)<300));spawn(STAGES[W.st].mob[Math.floor(Math.random()*3)],x,y,lvl())}}
const dmgOf=e=>14*grow(e.lv,1.18)*ET[e.t].dm*(solo()?SOLO.dm:1);
function hostStep(dt){
  W.t+=dt;evT=evT.filter(([v,t])=>now-t<1.1||(W.v.splice(W.v.indexOf(v),1),false));
  for(const m of mem)if(!m.self&&Array.isArray(m.pr.q))for(const a of m.pr.q)if(Array.isArray(a)&&a[0]>(Object.hasOwn(W.a,m.id)?W.a[m.id]:0)){W.a[m.id]=a[0];if(m.inn)try{apply(m.id,a.slice(1))}catch(e){console.warn(e)}}
  const pl=party(),al=pl.filter(m=>!m.dn),act_=al.filter(m=>!m.rd);W.rt=act_.length<al.length&&W.st==0&&!W.z&&!W.sp?(W.rt||0)+dt:99;
  if(!al.length){W.dead=(W.dead||0)+dt;if(W.dead>2.4){W.dead=0;if(W.lv>0){W.lv--;W.rv++;if(me.dn)rise(1);UI.banner('のこり復活 '+W.lv+'回',1.8)}else{W.on=3}}}else W.dead=0;
  if(W.ph==0){
    // 仲間が物語を読み終わるまで、最初の敵は出さない（最長60秒）
    if(W.sp==0){if(W.rt>60&&al.some(m=>m.x>zs(W.z)+(W.z==3?230:W.z?120:230))){if(W.z==3){spawn(STAGES[W.st].boss,HX+260,HY,W.st*3+3);W.sp=1;ev('b')}else{wave();W.sp=1}}}
    else if(W.z<3){if(W.sp==1&&W.e.length<=1){wave();W.sp=2}else if(W.sp==2&&!W.e.length){const x=ze(W.z)-150;for(let i=0;i<3;i++)gear(x,HY,lvl(),75);eats(x,HY,60);W.z++;W.sp=0;ev('z')}}
    else if(!W.e.some(e=>ET[e.t].boss))W.ph=1}
  else if(al.length&&al.every(m=>Math.hypot(m.x-HX,m.y-HY)<85)){W.hole=(W.hole||0)+dt;if(W.hole>.7){W.hole=0;if(W.st<2){W.st++;W.z=W.sp=W.ph=0;W.e=[];W.d=[];W.v=[];evT=[];enterStage();return}W.on=2}}else W.hole=0;
  for(const e of[...W.e])think(e,dt,act_)}
function think(e,dt,al){const D=ET[e.t];
  if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>.5){e.bt=0;e.hp-=e.bd;if(e.hp<=0)return kill(e)}}if(e.ice>0)e.ice-=dt;
  const sl=e.ice>0?(D.boss?.8:.5):1;let g=null,gd=1e9;for(const m of al){const d=dist(m,e);if(d<gd){gd=d;g=m}}
  e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=.86;e.ky*=.86;
  const ta=g?Math.atan2(g.y-e.y,g.x-e.x):e.a;e.c-=dt*sl/(solo()?SOLO.iv:1);e.tm-=dt;e.st+=dt;const set=(s,t)=>{e.s=s;e.tm=t;e.st=0};
  if(!g){if(e.s)set(0,0);return}
  const go=(a,v)=>{e.x+=Math.cos(a)*v*sl*dt;e.y+=Math.sin(a)*v*sl*dt};
  if(D.boss)boss(e,dt,g,ta,gd,go,set,al);
  else if(e.s==0){e.a=ta;const rang=D.at!='l';
    if(rang){if(gd<210)go(ta+Math.PI,D.sp);else if(gd>D.rg*.9)go(ta,D.sp);else go(ta+1.57,D.sp*.5*(e.id%2?1:-1))}else if(gd>D.rg*.55)go(ta+Math.sin(e.st*1.7+e.id)*.45,D.sp);else go(ta+1.57*(e.id%2?1:-1),D.sp*.5);
    if(gd<D.rg+(rang?60:0)&&e.c<=0)set(1,rang?.5:.45)}
  else if(e.s==1){if(e.tm>.18)e.a=ta;if(e.tm<=0){if(D.at=='l')set(2,.32);else{const n=D.at=='f'?3:1;ev('p',Math.round(e.x),Math.round(e.y),Math.round(e.a*100),n,n>1?55:0,D.at=='s'?330:250,Math.round(dmgOf(e)),W.st);e.c=rnd(1.5,2.4);set(0,0)}}}
  else if(e.s==2){go(e.a,(D.rg+130)/.32);if(e.tm<=0){e.c=rnd(.7,1.5);set(3,.45)}}
  else if(e.tm<=0)set(0,0);
  for(const o of W.e)if(o!==e&&!ET[o.t].boss){const d=dist(o,e),m=D.r+ET[o.t].r;if(d<m&&d>0){const p=(m-d)*3*dt;if(!D.boss){e.x+=(e.x-o.x)/d*p*2;e.y+=(e.y-o.y)/d*p*2}}}
  const r=D.boss?45:D.r;e.x=clamp(e.x,zs(W.z)+r,ze(W.z)-r-10);e.y=clamp(e.y,60+r*.5,H-20)}
function boss(e,dt,g,ta,gd,go,set,al){const D=ET[e.t],rage=e.hp<e.mh*.45,d=Math.round(dmgOf(e)),X_=Math.round(e.x),Y_=Math.round(e.y);
  if(e.s==0){e.a=ta;if(gd>130)go(ta,D.sp*(rage?1.25:1));if(e.c<=0){const o=[['charge','charge','fan','summon',rage?'ring':'fan'],['pounce','charge','ring','summon','pounce'],['charge','pounce','rain','ring',rage?'rain':'fan','summon']][W.st];let p;do p=o[Math.floor(Math.random()*o.length)];while(p==e.pt&&Math.random()<.7);if(p=='summon'&&W.e.length>4)p='charge';e.pt=p;e.rep=p=='charge'?(rage?3:2):p=='ring'&&rage?2:1;set(1,.7)}}
  else if(e.s==1){if(e.tm>.22)e.a=ta;if(e.tm<=0){const A=Math.round(e.a*100);e.rep--;
    if(e.pt=='charge')return set(2,.6);
    if(e.pt=='pounce'){e.jx=(g.x-e.x)/.85;e.jy=(g.y-e.y)/.85;ev('c',Math.round(g.x),Math.round(g.y),135,8.5,Math.round(d*1.25));return set(4,.85)}
    if(e.pt=='fan')ev('p',X_,Y_-10,A,rage?9:7,150,290,Math.round(d*.8),W.st);
    if(e.pt=='ring'){const n=rage?18:14;ev('p',X_,Y_-10,Math.round(Math.random()*600),n,Math.round(628*(n-1)/n),210,Math.round(d*.8),W.st)}
    if(e.pt=='rain')for(let i=0;i<(rage?9:6);i++){const t=al[i%al.length],q=i<al.length?0:190;ev('c',Math.round(clamp(t.x+rnd(-q,q),zs(3),WW)),Math.round(clamp(t.y+rnd(-q,q),50,H)),78,10+i,d)}
    if(e.pt=='summon')for(let i=0;i<2;i++)spawn(STAGES[W.st].mob[Math.floor(Math.random()*3)],e.x+(i?90:-90),e.y+50,Math.max(1,e.lv-1));
    if(e.rep>0)set(1,.6);else set(3,.6)}}
  else if(e.s==2){go(e.a,680);if(e.tm<=0)e.rep>0?set(1,.4):set(3,.7)}
  else if(e.s==4){e.x+=e.jx*dt;e.y+=e.jy*dt;if(e.tm<=0)set(3,.55)}
  else if(e.tm<=0){e.c=rage?rnd(.3,.7):rnd(.7,1.3);set(0,0)}}

// ---- 毎フレームの更新 ----
const inp={k:{},mx:0,my:0,mouse:false,atk:false,sx:0,sy:0,touch:false};
function aim(){if(inp.mouse&&!inp.touch)return Math.atan2((inp.my-vh/2)/cam.s+cam.y-(me.y-20),(inp.mx-vw/2)/cam.s+cam.x-me.x);const e=nearE(me.x,me.y,460);return e?Math.atan2(e.y-me.y,e.x-me.x):me.a}
function mvec(){const k=inp.k;let x=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+inp.sx,y=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0)+inp.sy;const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y]}
function doSkill(){if(me.rd||mode!='play'||me.dn||me.cd>0||paused||W.on!=1)return;me.a=aim();me.cd=me.cdm=ROLES[me.role].cd*(1-S.cd/100);
  let tx=me.x+Math.cos(me.a)*210,ty=me.y+Math.sin(me.a)*210;if(me.role==1){if(inp.mouse&&!inp.touch){const d=Math.min(430,Math.hypot((inp.mx-vw/2)/cam.s+cam.x-me.x,(inp.my-vh/2)/cam.s+cam.y-me.y));tx=me.x+Math.cos(me.a)*d;ty=me.y+Math.sin(me.a)*d}else{const e=nearE(me.x,me.y,460);if(e){tx=e.x;ty=e.y}}}
  const o={x:me.x,y:me.y,a:me.a,role:me.role,tx,ty};skill(o,true);fx('s',Math.round(o.x),Math.round(o.y),Math.round(o.a*100),Math.round(tx),Math.round(ty))}
function doDodge(){if(me.rd||mode!='play'||me.dn||me.dg>0||paused)return;const[x,y]=mvec(),a=x||y?Math.atan2(y,x):me.a;me.dg=1;me.dt=.2;me.dv=[Math.cos(a)*780,Math.sin(a)*780];me.inv=Math.max(me.inv,.34);puff(me.x,me.y,'#fffaf0',5,90);SFX.sw()}
function meStep(dt){if(me.rd){me.inv=.5;me.mv=false;return}for(const k of['inv','at','sw','cd','dg','fl','sht'])me[k]=Math.max(0,me[k]-dt);
  if(me.dn){const h=mem.some(m=>!m.self&&m.inn&&!m.dn&&Math.hypot(m.x-me.x,m.y-me.y)<80);me.rp=clamp(me.rp+(h?dt/2.5:-dt/4),0,1);me.mv=false;if(me.rp>=1)rise(.45);return}
  if(!me.sht&&me.sh<S.sh)me.sh=Math.min(S.sh,me.sh+S.sh*.35*dt);
  if(me.dt>0){me.dt-=dt;me.x+=me.dv[0]*dt;me.y+=me.dv[1]*dt}
  else{const[x,y]=mvec();me.mv=!!(x||y);const v=SPEED*(1+S.mv/100)*(me.sw>0?.65:1);me.x+=x*v*dt;me.y+=y*v*.92*dt;if(me.mv&&!inp.atk)me.a=Math.atan2(y,x)}
  collide(me,14);if(me.mv||inp.atk)me.f=Math.cos(me.a)<0?-1:1;
  if((inp.atk||inp.k.KeyJ)&&me.at<=0&&W.on==1){me.a=aim();me.at=1/S.rate;me.sw=me.swm=Math.min(.2,.8/S.rate);const o={x:me.x,y:me.y,a:me.a,role:me.role,wp:S.wp,r:me.eq[0].r,mu:S.mu,e:S.el};basic(o,true);fx('a',Math.round(o.x),Math.round(o.y),Math.round(o.a*100),o.r,o.mu,o.e)}
  let nd=62;me.near=null;for(const d of W.d){const l=Math.hypot(d.x-me.x,d.y-me.y);if(d.k){if(l<44&&me.hp<S.hp-1&&!(me.req[d.id]>now-1)){me.req[d.id]=now;act('g',d.id)}}else if(l<nd&&!(me.req[d.id]>now-1)){nd=l;me.near=d}}
  for(const e of W.e)if(e.s==2){const D=ET[e.t];if(Math.hypot(e.x-me.x,(e.y-me.y)*1.2)<D.r*(D.boss?1.15:1)+17)hurt(dmgOf(e))}}
function worldStep(dt){
  for(const e of W.e){if(ET[e.t].boss&&!e.said&&e.hp<e.mh*.45){e.said=1;UI.talk(e.t,1)}e.at+=dt;e.fl=Math.max(0,e.fl-dt);if(!isHost()){const k=1-Math.exp(-dt*14);e.st=(e.st||0)+dt;e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k}}
  for(const d of W.d)d.b=Math.min(1,d.b+dt*2.6);
  for(const p of P){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.o==0)for(const e of[...W.e]){if(p.h.includes(e.id)||Math.hypot(e.x-p.x,e.y-p.y-8)>ET[e.t].r+p.r+4)continue;p.h.push(e.id);
      if(p.ex){boom(p);p.l=0;break}strike(e,p.m,Math.atan2(p.vy,p.vx));if(p.pc--<=0){p.l=0;break}}
    if(p.o==1&&p.ex&&W.e.some(e=>Math.hypot(e.x-p.x,e.y-p.y)<ET[e.t].r+p.r)){boom(p);p.l=0}
    if(p.o==2&&Math.hypot(p.x-me.x,p.y-me.y)<p.r+13&&!me.dn&&me.inv<=0){hurt(p.d);p.l=0}}
  P=P.filter(p=>p.l>0);
  for(const c of C){c.t+=dt;if(c.t>=c.d&&!c.x_){c.x_=1;X.push({k:2,x:c.x,y:c.y,r:c.r,t:0,l:.35,c:c.star?'#f6d465':'#ff5a1f'});puff(c.x,c.y,c.star?'#f6d465':'#ff8a3d',14,300);cam.sh=Math.max(cam.sh,rd?.18:0);SFX.bang();
    if(c.o==0)for(const e of[...W.e])if(Math.hypot(e.x-c.x,e.y-c.y)<c.r+ET[e.t].r)strike(e,4.2,Math.atan2(e.y-c.y,e.x-c.x));if(c.o==2&&Math.hypot(me.x-c.x,me.y-c.y)<c.r)hurt(c.dm)}}
  C=C.filter(c=>c.t<c.d);
  for(const x of X){x.t+=dt;if(x.vx!==undefined){x.x+=x.vx*dt;x.y+=x.vy*dt;if(x.k==0)x.vy+=420*dt}}X=X.filter(x=>x.t<x.l);for(const x of T)x.t+=dt;T=T.filter(x=>x.t<.8);
  for(const m of mem)if(!m.self&&m.inn){const r=R[m.id]=R[m.id]||{x:m.x,y:m.y,sw:0,t:0},k=1-Math.exp(-dt*14);r.x+=(m.x-r.x)*k;r.y+=(m.y-r.y)*k;r.t+=dt;r.sw=Math.max(0,r.sw-dt);
    const f=Array.isArray(m.pr.f)?m.pr.f:[],ro=clamp(Math.floor(fin(m.pr.ro)),0,4);if(net.seen[m.id]===undefined)net.seen[m.id]=Math.max(0,...f.map(v=>fin(v[0])));
    for(const v of f)if(v[0]>net.seen[m.id]){net.seen[m.id]=v[0];const n=v.slice(2).map(x=>fin(x));if(v[1]=='a'){r.sw=.18;basic({x:n[0],y:n[1],a:n[2]/100,role:ro,wp:!!m.pr.wp,r:int(n[3],0,4),mu:int(n[4],0,2),e:int(n[5],0,3)},false)}if(v[1]=='s')skill({x:n[0],y:n[1],a:n[2]/100,role:ro,tx:n[3],ty:n[4]},false)}}
  cam.sh=Math.max(0,cam.sh-dt)}
function boom(p){X.push({k:2,x:p.x,y:p.y,r:p.ex,t:0,l:.25,c:p.c});puff(p.x,p.y,p.c,8,200);if(p.o==0)for(const e of[...W.e])if(Math.hypot(e.x-p.x,e.y-p.y)<p.ex+ET[e.t].r)strike(e,p.m,Math.atan2(p.vy,p.vx))}
function step(dt){now+=dt;members();
  if(net.room&&!isHost())try{mirror()}catch(e){console.warn(e)}
  if(mode=='play'&&W){if(!(paused&&!net.room)){if(isHost()&&W.on==1)hostStep(dt);if(W.on==1)meStep(dt);worldStep(dt);music(dt)}
    if(W.on>1&&mode=='play'){mode='end';UI.end(W.on==2)}}
  publish()}

// ---- 描画 ----
function resize(){const d=Math.min(2,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*d;cv.height=vh*d;cv.d=d;cam.s=clamp(Math.sqrt(vw*vh/(1080*660)),.62,1.7)}
addEventListener('resize',resize);resize();
function draw(){const c=cx;c.setTransform(cv.d,0,0,cv.d,0,0);
  if((mode=='title'||mode=='lobby')||!W){poster(c,vw,vh,performance.now()/1000);return}
  const G=STAGES[W.st],s=cam.s,hw=vw/2/s,hh=vh/2/s;
  const tx=clamp(me.x+Math.cos(me.a)*30,Math.min(hw-60,WW/2),Math.max(WW-hw+60,WW/2)),ty=hh>H/2+90?H/2:clamp(me.y-20,hh-90,H-hh+90);
  if(!cam.x)cam.x=tx,cam.y=ty;cam.x+=(tx-cam.x)*.12;cam.y+=(ty-cam.y)*.12;
  const k=cam.sh*22;c.fillStyle=G.edge;c.fillRect(0,0,vw,vh);c.translate(vw/2+rnd(-k,k),vh/2+rnd(-k,k));c.scale(s,s);c.translate(-cam.x,-cam.y);
  const L=cam.x-hw-90,Rr=cam.x+hw+90,vis=x=>x>L&&x<Rr;
  c.fillStyle=G.g;c.fillRect(L,0,Rr-L,H);
  c.fillStyle=G.p;for(let i=Math.floor(L/210);i<=Rr/210;i++)for(let j=0;j<4;j++){const a=Math.sin(i*12.9+j*78.2)*43758.5,r=a-Math.floor(a);c.beginPath();c.ellipse(i*210+r*140,j*235+r*130+40,60+r*70,26+r*24,0,0,TAU);c.fill()}
  // ロード（道）
  c.lineCap='round';for(const[w,col]of[[158,mix(G.g,G.edge,.5)],[150,mix(G.path,G.g,.5)],[118,G.path]]){c.beginPath();for(let x=Math.max(-40,L);x<=Math.min(Rr,HX);x+=30)c.lineTo(x,road(x));c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  el(c,HX,HY,414,254,mix(G.g,G.edge,.5),0);el(c,HX,HY,410,250,mix(G.path,G.g,.5),0);el(c,HX,HY,380,225,G.path,0);
  c.fillStyle=mix(G.edge,INK,.25);c.fillRect(L,-6,Rr-L,8);c.fillRect(L,H-2,Rr-L,8);
  for(const d of deco)if(!d.t&&vis(d.x))put(c,tuft(W.st,d.v),d.x,d.y);
  if(W.ph){const t=now*2;el(c,HX,HY,82+Math.sin(t)*4,52,'#fff6b8',4);el(c,HX,HY,66,40,'#8b4a35',4);el(c,HX,HY+7,52,28,'#22161c',0);label(c,W.st<2?'次の面へ':'巣へ帰る',HX,HY-70,24,'#fffaf0')}
  for(const q of C){el(c,q.x,q.y,q.r,q.r*.8,q.o==2?'#ff2d2d33':'#f6d46533',3);el(c,q.x,q.y,q.r*q.t/q.d,q.r*.8*q.t/q.d,q.o==2?'#ff2d2d66':'#f6d46566',0)}
  for(const e of W.e)if(e.s==1&&ET[e.t].at!='s'&&ET[e.t].at!='f'&&(!ET[e.t].boss||e.st<9)){c.save();c.translate(e.x,e.y);c.rotate(e.a);c.fillStyle='#ff2d2d40';const D=ET[e.t],w=D.r;c.fillRect(0,-w,D.boss?300:D.rg+110,w*2);c.restore()}
  const Z=[];for(const d of deco)if(d.t&&vis(d.x))Z.push([d.y,()=>put(c,tree(W.st,d.v),d.x,d.y)]);
  for(const o of obs)if(vis(o.x))Z.push([o.y,()=>{const b=o.k==0&&Math.abs(o.x-me.x)<55&&me.y<o.y&&me.y>o.y-130;if(b)c.globalAlpha=.5;put(c,o.k?rock(W.st):tree(W.st,o.v),o.x,o.y);c.globalAlpha=1}]);
  if(W.z<3){const x=ze(W.z);if(vis(x))for(let y=18;y<H+20;y+=44)Z.push([y,()=>{rr(c,x-7,y-62,14,64,5,'#bd8257',3);poly(c,[[x-7,y-60],[x,y-74],[x+7,y-60]],'#bd8257',3);rr(c,x-4,y-44,8,50,3,'#d69c68',2.5)}])}
  for(const d of W.d)if(vis(d.x))Z.push([d.y-6,()=>drop(c,d)]);
  for(const e of W.e)if(vis(e.x))Z.push([e.y,()=>foe(c,e)]);
  for(const m of mem)if(m.inn){const r=m.self?me:R[m.id];if(!r)continue;Z.push([r.y,()=>{const p=m.pr,a=m.self?me.a:fin(p.a)/100,al=m.self&&me.inv>0&&!me.dn&&!me.rd&&Math.floor(now*14)%2;
    c.save();c.translate(r.x,r.y);if(m.self){c.beginPath();c.ellipse(0,0,25,10,0,0,TAU);c.strokeStyle='#fffaf0';c.lineWidth=3;c.stroke()}if(al)c.globalAlpha=.55;
    rabbit(c,{role:clamp(Math.floor(fin(p.ro)),0,4),t:m.self?now:r.t,mv:m.self?me.mv:!!p.mv,face:m.self?me.f:Math.cos(a)<0?-1:1,ang:a,sw:m.self?me.sw/(me.swm||1):r.sw/.18,eq:m.self?me.eq.map(i=>i&&i.role>=0?i.r:-1):Array.isArray(p.e)?p.e:[],wp:m.self?S.wp:!!p.wp,down:m.dn,flash:m.self&&me.fl>0});c.restore();
    if(!m.self)label(c,String(p.nm||'うさぎ').slice(0,8),r.x,r.y-92,16,'#fffaf0');if(m.self&&me.dn&&me.rp>0){rr(c,r.x-30,r.y-60,60,10,4,'#8f6a5c',2.5);rr(c,r.x-29,r.y-59,58*me.rp,8,3,'#7dff8a',0)}}])}
  Z.sort((a,b)=>a[0]-b[0]);for(const z of Z)z[1]();
  for(const p of P)shot(c,p);
  for(const x of X)part(c,x);
  for(const q of C)if(q.star){const f=1-q.t/q.d;c.save();c.translate(q.x+f*190,q.y-f*520);c.rotate(q.t*9);star(c,0,0,38,'#f6d465',4);c.restore()}
  for(const x of T)label(c,x.s,x.x,x.y-34*Math.min(1,x.t*2.5),x.z*(x.t<.08?1.3:1),x.c,x.t>.55?1-(x.t-.55)*4:1);
  if(W.z>0&&W.sp==0&&!W.ph&&W.on==1){const x=ze(W.z-1)+90;if(!vis(x)||me.x<x)arrow(c,Math.min(me.x+120,x),me.y-30,0)}
  c.setTransform(cv.d,0,0,cv.d,0,0);
  if(W.st==1){const g=c.createRadialGradient((me.x-cam.x)*s+vw/2,(me.y-cam.y)*s+vh/2,120*s,vw/2,vh/2,Math.max(vw,vh)*.75);g.addColorStop(0,'#2a275c00');g.addColorStop(1,'#2a275c88');c.fillStyle=g;c.fillRect(0,0,vw,vh)}
  paper(c,vw,vh);
  for(const m of mem)if(!m.self&&m.inn&&R[m.id]&&!vis(R[m.id].x+(R[m.id].x>cam.x?90:-90))){const r=R[m.id],l=r.x<cam.x;arrow(c,l?34:vw-34,clamp((r.y-cam.y)*s+vh/2,130,vh-130),l?Math.PI:0,ROLES[clamp(Math.floor(fin(m.pr.ro)),0,4)].c)}}
function arrow(c,x,y,a,f='#ef9650'){c.save();c.translate(x+(rd?Math.sin(now*7)*6:0),y);c.rotate(a);poly(c,[[-24,-8],[2,-8],[2,-22],[28,0],[2,22],[2,8],[-24,8]],f,4);c.restore()}
function label(c,t,x,y,z,f,a=1){c.save();c.globalAlpha=clamp(a,0,1);c.font=`800 ${z}px "M PLUS Rounded 1c",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=5;c.strokeStyle=INK;c.strokeText(t,x,y);c.fillStyle=f;c.fillText(t,x,y);c.restore()}
function foe(c,e){const D=ET[e.t],jump=e.s==4?Math.sin(clamp(e.st/.85,0,1)*Math.PI)*170:0;c.save();c.translate(e.x,e.y-jump);beast(c,D,{t:e.at,face:Math.cos(e.a)<0?-1:1,s:e.s,flash:e.fl>0,ice:e.ice>0});c.restore();
  if(e.burn>0)for(let i=0;i<2;i++)el(c,e.x+Math.sin(now*9+i*3)*14,e.y-24-((now*60+i*17)%34),4,6,'#ff8a1f',2);
  if(!D.boss&&e.hp<e.mh){const w=46,y=e.y-(D.k=='b'?72:88);rr(c,e.x-w/2,y,w,8,3,'#8f6a5c',2.5);rr(c,e.x-w/2+1,y+1,Math.max(0,(w-2)*e.hp/e.mh),6,2,'#ff5a4a',0)}
  if(e.s==1)label(c,'!',e.x,e.y-(D.boss?D.S*58+22:86),D.boss?44:30,'#d9261c')}
function drop(c,d){const b=d.b,y=d.y-Math.sin(b*Math.PI)*70,bob=b>=1?Math.sin(now*3+d.id)*3:0;
  if(d.k){el(c,d.x,d.y+3,14,5,'#2e2a5e2e',0);c.save();c.translate(d.x,y-16+bob);food(c,clamp(d.seed,0,5));c.restore();return}
  const it=gen(d.seed,d.lv),r=RAR[it.r],mine=it.role===me.role,h=(mine?120:46)+it.r*26,g=c.createLinearGradient(0,d.y,0,d.y-h);g.addColorStop(0,r.c+(mine?'e6':'88'));g.addColorStop(1,r.c+'00');
  if(b>=1){c.fillStyle=g;c.fillRect(d.x-(mine?11:6),d.y-h,mine?22:12,h)}el(c,d.x,d.y+3,mine?21:16,mine?8:6,r.c,mine?3:2);
  c.save();c.translate(d.x,y-17+bob);const z=mine?.46:.34;c.scale(z,z);c.translate(-48,-48);iconRaw(c,it);c.restore();if(me.near===d){c.save();c.translate(d.x,d.y);poly(c,[[-9,-52],[9,-52],[0,-41]],'#fffaf0',3);c.restore()}}
function shot(c,p){c.save();c.translate(p.x,p.y-18);const a=Math.atan2(p.vy,p.vx);
  if(p.k==1){el(c,0,0,12,12,p.c,3);el(c,-3,-3,4,4,'#fffaf0',0);for(let i=1;i<4;i++)el(c,-Math.cos(a)*i*11,-Math.sin(a)*i*11,8-i*2,8-i*2,p.c,0)}
  else if(p.k==2){c.rotate(a);rr(c,-22,-2,38,4,1,'#b0714c',2);poly(c,[[14,-6],[27,0],[14,6]],p.c,2.5);poly(c,[[-24,-6],[-14,0],[-24,6]],'#d4574a',2)}
  else if(p.k==3){c.rotate(a);for(const[w,f]of[[11,INK],[5,p.c]]){c.beginPath();c.arc(-16,0,30,-.95,.95);c.lineWidth=w;c.strokeStyle=f;c.stroke()}}
  else{const f=['#ff5a1f','#9fe8ff','#ffb01f'][p.k-10]||'#ff5a1f';c.rotate(a);poly(c,[[-24,0],[-4,-10],[8,-9,11,0],[8,9,-4,10]],f,3);el(c,2,0,4.5,4.5,'#fffaf0',0)}c.restore()}
function part(c,x){const q=x.t/x.l;if(q<0)return;c.save();c.globalAlpha=1-q;
  if(x.k==0)el(c,x.x,x.y,x.r*(1-q*.6),x.r*(1-q*.6),x.c,1.5);
  if(x.k==1){c.globalAlpha=1-q*q;const a=x.a-x.w+q*x.w*2;c.beginPath();c.arc(x.x,x.y,x.r,x.a-x.w,a+.05);c.arc(x.x+Math.cos(x.a)*-14,x.y+Math.sin(x.a)*-14,x.r*.78,a,x.a-x.w,true);c.closePath();sh(c,x.c,3)}
  if(x.k==2){const r=x.r*(.4+.6*Math.sqrt(q));c.beginPath();c.ellipse(x.x,x.y,r,r*.82,0,0,TAU);c.lineWidth=20*(1-q)+4;c.strokeStyle=INK;c.stroke();c.lineWidth=14*(1-q)+1;c.strokeStyle=x.c;c.stroke()}
  if(x.k==3){c.beginPath();c.moveTo(x.x,x.y);for(let i=1;i<5;i++)c.lineTo(x.x+(x.x2-x.x)*i/5+rnd(-12,12),x.y+(x.y2-x.y)*i/5+rnd(-12,12));c.lineTo(x.x2,x.y2);c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle=x.c;c.stroke()}
  if(x.k==4)poly(c,[[x.x,x.y+9],[x.x-13,x.y-1,x.x-7,x.y-7],[x.x-3,x.y-10,x.x,x.y-4],[x.x+3,x.y-10,x.x+7,x.y-7],[x.x+13,x.y-1,x.x,x.y+9]],x.c,2);
  if(x.k==5){c.globalAlpha=(1-q)*.6;c.translate(x.x,x.y);el(c,0,-40,17,15,x.c,0);poly(c,[[-13,-30],[-14,0],[14,0],[13,-30]],x.c,0);el(c,-7,-64,6,17,x.c,0);el(c,5,-64,6,17,x.c,0)}
  c.restore()}
