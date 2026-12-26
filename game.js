// ゲーム本体。合言葉プレイでは最初に入った人（隊長）の画面が敵と落とし物を管理し、
// 各自の画面は自分のうさぎと自分への被ダメージを管理する。
const H=900,NZ=5,ZW=950,BW=1250,WW=ZW*NZ+BW,HX=ZW*NZ+BW/2,HY=H/2;
// NZ=ボスの手前までの区画の数（面の長さ）。DZ=区画の深さを0〜2に直した値
const zs=i=>i*ZW,DZ=()=>Math.min(2,W.z*2/(NZ-1)),ze=i=>i<NZ?(i+1)*ZW:WW;
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
let diff=1;
// 全クリで増えた人数。みんなで遊ぶときは、いちばん進んでいる人に合わせて落とし物の種類が増える
let ulc=-1;const unl=()=>ulc<0?ulc=clamp(Math.floor(fin(clears().n)),0,UMAX):ulc,ordU=i=>ORDER.indexOf(i)-START+1,isUnl=i=>ordU(i)<=unl(),needU=()=>Math.max(unl(),ordU(me.role)),worldU=()=>Math.max(needU(),...party().map(m=>Math.max(fin(m.pr.ul),ordU(fin(m.pr.ro)))));
const eqr=i=>i&&i.role>=0?i.r==5?9+i.cu:i.r+(i.sp||0):-1;
let mode='title',paused=false,muted=false,now=0,cam={x:0,y:0,s:1,sh:0},vw=0,vh=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),fin=(v,d=0)=>{v=typeof v=='number'||typeof v=='string'||typeof v=='boolean'?Number(v):NaN;return Number.isFinite(v)?v:d},rnd=(a,b)=>a+Math.random()*(b-a);
const adiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

// ---- 音 ----
let ac=null;
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume().catch(()=>{})}catch{}}
function tone(f,d,type='square',v=.05,to=f,at=0){if(!ac||muted||ac.state!='running')return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const SFX={sw:()=>tone(520,.09,'triangle',.05,180),sh:()=>tone(880,.1,'triangle',.05,420),hit:()=>tone(220,.07,'square',.035,90),cr:()=>tone(420,.12,'square',.05,120),ow:()=>tone(160,.22,'sawtooth',.07,60),get:()=>{tone(660,.08,'triangle',.07);tone(990,.12,'triangle',.07,990,.07)},coin:()=>{tone(988,.07,'square',.04);tone(1319,.2,'square',.04,1319,.07)},eat:()=>{tone(300,.05,'square',.04,500);tone(380,.05,'square',.04,620,.08);tone(520,.12,'triangle',.06,900,.16)},leg:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.08,f,i*.08)),bang:()=>tone(120,.35,'sawtooth',.09,30),up:()=>[392,523,659,784].forEach((f,i)=>tone(f,.16,'triangle',.07,f,i*.09)),dn:()=>[392,330,262].forEach((f,i)=>tone(f,.25,'triangle',.07,f,i*.16))};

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
  o={nm:typeof p.nm=='string'?p.nm.slice(0,8):'',ro:int(p.ro,0,ROLES.length-1),ul:int(p.ul,0,UMAX),df:int(p.df,0,2,1),wp:p.wp?1:0,dn:p.dn?1:0,rd:p.rd?1:0,mv:p.mv?1:0,f:rows(p.f,8),q:rows(p.q,60),e:Array.from({length:5},(_,i)=>int(Array.isArray(p.e)?p.e[i]:-1,-1,i?4:9+CURSE.length)),pt:Array.isArray(p.pt)?p.pt.slice(0,5).map(v=>int(v,0,PETS.length-1)):[],w:null};
  for(const k of['n','u','run','st','x','y','hp','mx','a'])o[k]=fin(p[k]);
  const w=p.w;if(w&&typeof w=='object'){o.w={a:{}};for(const k of['run','on','st','z','sp','ph','lv','rv','k','t','s','id','xa','xt','df','cb','mx','my'])o.w[k]=fin(w[k]);if(w.a&&typeof w.a=='object')for(const k of Object.keys(w.a).slice(0,12))o.w.a[k]=fin(w.a[k]);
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
  const h=mem[0].id;if(h!==net.host){const was=net.host;net.host=h;if(h===net.id&&W&&was){for(const a of net.q)apply(net.id,a.slice(1));net.q=[];W.e.forEach(e=>{e.c=e.c||1;e.tm=e.tm||.3;for(const k of['kx','ky','st','rep','ice','burn','jx','jy'])e[k]=fin(e[k]);e.bd=e.bd||1;e.pt=e.pt||'charge'})}else if(W){const w=mem[0].pr.w;if(w){evSeen=fin(w.s);gSeen=Math.max(0,...(w.g||[]).map(g=>fin(g[0])))}}}}
const DF=()=>DIFF[W?.df]||DIFF[1];
const myPr=()=>({nm:me.nm,ro:me.role,ul:unl(),df:diff,dn:me.dn?1:0,hp:me.hp,mx:S.hp,pt:me.pt});
function publish(force){if(!net.room||(!force&&now-net.last<.066))return;net.last=now;
  const p={n:net.n,u:Math.round(now-net.joined),nm:me.nm,ro:me.role,ul:unl(),df:diff,run:W?W.run:0,st:W?W.st:0,x:Math.round(me.x),y:Math.round(me.y),hp:Math.ceil(me.hp),mx:S.hp,sh:Math.ceil(me.sh),dn:me.dn?1:0,rd:me.rd?1:0,a:Math.round(me.a*100),mv:me.mv?1:0,e:me.eq.map(eqr),pt:me.role==10?me.pt:[],wp:me.eq[0]?.role>=0?1:0,f:net.f,q:isHost()?[]:net.q.slice(0,60),w:null};
  if(isHost()&&W){let v=W.v;p.w={run:W.run,on:W.on,st:W.st,z:W.z,sp:W.sp,ph:W.ph,lv:W.lv,rv:W.rv,k:W.k,t:Math.round(W.t),s:W.s,id:W.id,a:W.a,g:W.g,v,df:W.df,cb:W.cb,mx:W.mx,my:W.my,xa:W.xa,xt:Math.round(W.xt*10)/10,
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
  for(const k of['run','on','z','sp','ph','lv','rv','k','t','s','id','xa','xt','df','cb','mx','my'])W[k]=fin(w[k]);W.z=clamp(Math.floor(W.z),0,NZ);W.st=st;W.a=w.a&&typeof w.a=='object'?{...w.a}:{};W.g=arr(w.g).slice(-8);W.v=[];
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
const me={nm:'うさぎ',role:0,x:0,y:0,a:0,hp:100,sh:0,eq:[null,null,null,null,null],bag:[],bl:[],pt:[0],pk:0,sv:-1,coin:0,fd:[0,0,0,0,0,0],fav:new Set(),bt:[],drop:new Set(),got:null,dn:false,inv:0,at:0,sw:0,cd:0,dg:0,dt:0,bf:0,mv:false,fl:0,rp:0,sht:0,kills:0,finds:0,want:{},req:{}};
let S={hp:100};
function calc(){const s={atk:0,sh:0,hp:ROLES[me.role].hp+(W?W.st*20:0),df:0,mv:0,ap:0,rt:0,cr:6,lc:0,cd:0,mu:0};for(const i of me.eq)if(i)for(const k in i.s)s[k]+=i.s[k];
  const rl=me.eq[0]?.role>=0;s.el=me.eq[0]?.el||0;s.wp=rl;const cu=s.cu=me.eq[0]?.cu||0;if(bl(4))s.cr+=15;if(petOf(7))s.cr+=12;if(bl(6))s.sh+=40+(W?W.st*25:0);if(bl(1))s.hp*=1.3;if(petOf(6))s.hp*=1.15;if(cu==5)s.hp/=3;if(bl(2))s.mv+=15;if(cu==6)s.mv=Math.round((100+s.mv)*.5-100);s.sp=me.eq[0]?.sp||0;s.pw=s.atk*(1+s.ap/100)*(bl(0)?1.2:1);s.rate=(rl?ROLES[me.role].rate||[2.2,1.35,2,1.75,4.2][me.role]:2)*(1+s.rt/100)*(bl(3)?1.25:1)*(cu==2?.3:cu==6?3:1);s.cd=Math.min(50,s.cd);s.hp=Math.round(s.hp);S=s;me.hp=Math.min(me.hp,s.hp);me.sh=Math.min(me.sh,s.sh)}
function newRun(){W={run:1+Math.floor(Math.random()*2**30),on:1,st:0,z:0,sp:0,ph:0,cb:0,mx:0,my:0,lv:DIFF[diff].lv,df:diff,rv:0,xa:0,xt:0,k:0,t:0,s:0,id:1,a:{},g:[],v:[],e:[],d:[]};net.q=[];evSeen=gSeen=0;startRun();enterStage()}
function startRun(){me.eq=[gen(-1,1),null,null,null,null];me.bag=[];me.coin=0;me.fd=FOOD.map(()=>0);me.fav=new Set();me.bt=[];me.bl=[];me.pt=[0];me.pk=0;me.sv=-1;me.pb=me.tu=0;me.ps=[];me.drop=new Set();me.got=null;undo=null;me.finds=0;me.best=null;mode='play';
  try{const s=JSON.parse(sessionStorage.getItem('uro')||'0');if(s&&s.run===W.run&&s.role===me.role){me.eq=s.eq.map(i=>i&&gen(...i));me.bag=s.bag.map(i=>gen(...i));me.coin=int(s.coin,0,99999);me.fd=FOOD.map((_,i)=>int(s.fd?.[i],0,POUCH));me.fav=new Set(s.fav||[]);me.bt=s.bt||[];me.bl=[...new Set((s.bl||[]).filter(i=>BLESS[i]))];me.pt=(s.pt||[0]).filter(i=>PETS[i]);me.pk=fin(s.pk);me.sv=fin(s.sv,-1)}}catch{}
  if(me.role==10)dexAdd('p',0);
  calc();me.hp=S.hp;UI.show()}
const save=()=>{try{sessionStorage.setItem('uro',JSON.stringify({run:W.run,role:me.role,eq:me.eq.map(i=>i&&[i.seed,i.q]),bag:me.bag.map(i=>[i.seed,i.q]),coin:me.coin,fd:me.fd,fav:[...me.fav],bt:me.bt,bl:me.bl,pt:me.pt,pk:me.pk,sv:me.sv}))}catch{}};
function enterStage(late){taleEnd(false);blessEnd();UI.bag(false);undo=null;calc();P=[];C=[];X=[];T=[];R={};me.x=110;me.y=HY+(net.room?(mem.findIndex(m=>m.self)-1)*60:0);me.dn=false;me.hp=Math.min(S.hp,me.hp+S.hp*.5);me.sh=S.sh;me.inv=2;me.req={};me.cd=0;genMap();cam.x=0;cam.d=1;cam.l=0;SFX.up();UI.inv();if(late)bless(()=>UI.banner(`${W.st+1}面　${stg(W.st).n}`,2.6));else stageStory()}
// 店：1面に1つ、ボスの広場の手前。ボスと戦っている間は閉まる
const SHOP={x:ZW*NZ-300,y:215},shopOpen=()=>!!W&&mode=='play'&&W.on==1&&W.z==NZ&&(!W.sp||!!W.ph),nearShop=()=>shopOpen()&&!me.dn&&Math.hypot(me.x-SHOP.x,(me.y-SHOP.y-30)*.9)<130;
// 面の中身：冒険ごとに景色・敵の組み合わせ・道の形を選び直す。ボスは物語の順番どおり。始まる前は決まった3つを使う
let stc={};
function stg(i){const k=W?W.run:0;if(stc.k!==k){const r=rng(k*7+11),sf=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l},b=k?sf(BIOMES.map((_,i)=>i)):[0,1,2],far=k?sf([2,5,8]):[2,5,8],near=k?sf([0,1,3,4,6,7]):[0,1,3,4,6,7];
  stc={k,l:[0,1,2].map(i=>({...BIOMES[b[i]],b:b[i],boss:9+i,mob:[near[i*2],near[i*2+1],far[i]],rl:260+r()*200,rp:r()*TAU,ra:55+r()*75}))}}return stc.l[i]||stc.l[0]}
// 道中の出来事：区画ごとの種類（0=通常）。全員の画面で同じ並びになる
let evc={};
function evk(z){if(!W||z<1||z>=NZ)return 0;const k=W.run+'_'+W.st;if(evc.k!==k){const r=rng(W.run*3+W.st*101+5),l=[1,2,3,4,5,6];for(let i=5;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}evc={k,l}}return evc.l[z-1]}
const evName=k=>{const n=EVN[k].n;return Array.isArray(n)?n[stg(W.st).fk]:n},CHY=[HY-215,HY,HY+215],chX=z=>zs(z)+760,plX=z=>zs(z)+540;
// 道中の宝箱：面ごとに2〜3個。場所は毎回変わる。chS=震え・消えた箱の見た目（キーは番号、出来事の箱は e+番号）
let chs=[],chS={};
const isOpen=i=>(W.cb>>i)&1;
let obs=[],deco=[];
function genMap(){const r=rng(W.run+W.st*77);obs=[];deco=[];const wood=.3+r()*.55;
  for(let z=0;z<=NZ;z++)for(let i=0;i<(z<NZ?4+Math.floor(r()*5):4);i++){const x=zs(z)+(z?90:260)+r()*((z<NZ?ZW:BW)-(z?180:350)),up=r()<.5,y=z<NZ?(up?60+r()*230:610+r()*250):(up?70+r()*70:760+r()*110);if(!obs.some(o=>Math.hypot(o.x-x,o.y-y)<120))obs.push({x,y,r:24,k:r()<wood?0:1,v:r()<.5?1:0})}
  obs=obs.filter(o=>Math.hypot(o.x-SHOP.x,o.y-SHOP.y)>190);obs.push({x:SHOP.x,y:SHOP.y,r:62,k:2});
  for(let z=1;z<NZ;z++){const k=evk(z);if(k==1)obs=obs.filter(o=>!CHY.some(y=>Math.hypot(o.x-chX(z),o.y-y)<120));if(k==2)obs=obs.filter(o=>Math.abs(o.x-plX(z))>190||Math.abs(o.y-HY)>140)}
  chs=[];chS={};{const zz=[0,1,2,3,4].filter(z=>evk(z)!=1&&(z||W.st));for(let n=2+Math.floor(r()*2);n>0&&zz.length;n--){const z=zz.splice(Math.floor(r()*zz.length),1)[0],up=r()<.5;let x=zs(z)+320+r()*480,y=up?160+r()*90:660+r()*90;if(z==NZ-1&&up)x=Math.min(x,SHOP.x-230);chs.push({x,y,z})}obs=obs.filter(o=>o.k==2||!chs.some(c=>Math.hypot(o.x-c.x,o.y-c.y)<115))}
  for(let i=0;i<WW/18;i++)deco.push({x:r()*WW,y:r()*H,v:Math.floor(r()*5)});
  for(let i=-1;i<WW/95+1;i++)for(const e of[0,1])deco.push({x:i*95+r()*40,y:e?H+122+r()*20:-14+r()*10,v:r()<.5?1:0,t:1});}
const road=x=>{const q=stg(W.st);return HY+Math.sin(x/q.rl+q.rp)*q.ra};
function collide(o,r){for(const b of obs){const d=Math.hypot(o.x-b.x,(o.y-b.y)*1.25),m=b.r+r;if(d<m&&d>0){o.x=b.x+(o.x-b.x)/d*m;o.y=b.y+(o.y-b.y)/d*m}}o.x=clamp(o.x,30,(W?ze(W.z):WW)-32);o.y=clamp(o.y,45,H-12)}

// ---- 弾・範囲攻撃・演出 ----
let P=[],C=[],X=[],T=[];
const txt=(x,y,s,c,z=20)=>{if(T.length<40)T.push({x:x+rnd(-12,12),y,s:String(s),c,z,t:0})};
const puff=(x,y,c,n=8,v=150)=>{for(let i=0;i<n&&X.length<220;i++){const a=Math.random()*TAU,s=rnd(.3,1)*v;X.push({k:0,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,c,t:0,l:rnd(.3,.6),r:rnd(3,8)})}};
function nearE(x,y,m){let b=null;for(const e of W.e){const d=Math.hypot(e.x-x,e.y-y)-ET[e.t].r;if(d<m){m=d;b=e}}return b}
function strike(e,m,a=0,chain=true){if(!e||e.hp<=0)return;if(chain)me.tg=e.id;const jk=S.cu==4&&Math.random()<.25,c=jk||Math.random()*100<S.cr,d=Math.max(1,Math.round(S.pw*m*(me.bf>0?1.4:1)*(bl(9)&&me.hp<=S.hp/2?1.8:1)*(S.cu==4?jk?8:.2:1)*(c?1.8:1)*rnd(.9,1.1))),h=-ET[e.t].r*1.6;
  e.fl=.1;txt(e.x,e.y+h,d,c?'#f6d465':'#fffaf0',c?30:21);c?SFX.cr():SFX.hit();puff(e.x,e.y-20,S.el?ELC[S.el]:'#fffaf0',c?7:3);
  if(S.lc)heal(d*S.lc/100,true);act('h',e.id,d,bl(12)&&(!S.el||Math.random()<.5)?2:S.el,Math.round(a*100));
  if(chain&&S.el==3&&Math.random()<(S.sp==3?1:.4)){const o=W.e.find(o=>o!==e&&dist(o,e)<170);if(o){X.push({k:3,x:e.x,y:e.y-24,x2:o.x,y2:o.y-24,t:0,l:.18,c:ELC[3]});strike(o,m*.45,a,false)}}
  if(chain&&S.sp==1&&Math.random()<.25){X.push({k:2,x:e.x,y:e.y-15,r:95,t:0,l:.3,c:LX[0].c});for(const o of[...W.e])if(o!==e&&dist(o,e)<95+ET[o.t].r)strike(o,m*.6,Math.atan2(o.y-e.y,o.x-e.x),false)}}
// 通常攻撃（own=自分の攻撃のときだけダメージが入る）
function basic(o,own){const{x,y,a,role,wp,r,mu,e}=o,col=e?ELC[e]:RAR[r]?.c||'#fffaf0';
  if(wp&&role>=5){own&&(role<7?SFX.sw():SFX.sh());const near=(rg,m)=>{for(const q of[...W.e])if(Math.hypot(q.x-x,q.y-y)<rg+ET[q.t].r*.8)strike(q,m,Math.atan2(q.y-y,q.x-x))},n=1+mu;
    if(role==5){X.push({k:6,x,y:y-18,a,r:190,t:0,l:.16,c:col});if(own)poke(x,y,a,190,30,1.05);if(mu)P.push({x:x+Math.cos(a)*120,y:y+Math.sin(a)*120,vx:Math.cos(a)*760,vy:Math.sin(a)*760,r:18,l:.4,o:own?0:1,m:.6,k:3,pc:9,h:[],c:col})}
    if(role==6){X.push({k:2,x,y:y-12,r:138,t:0,l:.28,c:col});if(own)near(138,1);if(mu)C.push({x,y,r:215,t:0,d:.28,o:own?0:1,m:.55*mu,snd:1})}
    if(role==7)for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.35,d=clamp(fin(o.d,260),60,430);C.push({x:x+Math.cos(b)*d,y:y+Math.sin(b)*d,x0:x,y0:y-24,r:88,t:0,d:.42,o:own?0:1,m:n>1?1.15:1.6,bm:1,c:col})}
    if(role==8)for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.45;P.push({x:x+Math.cos(b)*22,y:y+Math.sin(b)*18,vx:Math.cos(b)*500,vy:Math.sin(b)*500,r:12,l:1.25,o:own?0:1,m:n>1?.62:1,k:4,pc:0,h:[],c:col,hm:1})}
    if(role==9)for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.4;P.push({x,y,vx:Math.cos(b)*720,vy:Math.sin(b)*720,r:24,l:.95,o:own?0:1,m:n>1?.55:.85,k:5,pc:99,h:[],c:col,bk:.475})}
    if(role==10)for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.22;P.push({x:x+Math.cos(b)*26,y:y+Math.sin(b)*20,vx:Math.cos(b)*620,vy:Math.sin(b)*620,r:15,l:.75,o:own?0:1,m:n>1?.5:.85,k:6,pc:1,h:[],c:col})}
    return}
  if(!wp||role==0||role==4){const rg=!wp?88:role?92:112,w=role==4&&wp?1:1.25;X.push({k:1,x,y:y-20,a,r:rg,w,t:0,l:.16,c:wp?col:'#fffaf0'});own&&SFX.sw();
    if(own)for(const q of[...W.e])if(Math.hypot(q.x-x,q.y-y)<rg+ET[q.t].r*.8&&(Math.abs(adiff(Math.atan2(q.y-y,q.x-x),a))<w+.25||dist(q,o)<ET[q.t].r+20))strike(q,wp&&role==4?.55:1,a);
    if(mu&&wp)P.push({x,y,vx:Math.cos(a)*560,vy:Math.sin(a)*560,r:26,l:.6,o:own?0:1,m:.6,k:3,pc:9,h:[],c:col})}
  else{own&&SFX.sh();const n=1+mu,sp=[0,540,920,440][role];for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.2;P.push({x:x+Math.cos(b)*26,y:y+Math.sin(b)*20,vx:Math.cos(b)*sp,vy:Math.sin(b)*sp,r:[0,13,10,28][role],l:[0,.95,.7,.75][role],o:own?0:1,m:(role==1?1.3:role==2?.95:.85)*(n>1?.6:1),k:role,pc:role==1?0:role==2?2:9,h:[],c:col,ex:role==1?66:0})}}}
// 槍：まっすぐ細長い範囲に当てる
function poke(x,y,a,len,w,m){for(const e of[...W.e]){const dx=e.x-x,dy=e.y-y,l=dx*Math.cos(a)+dy*Math.sin(a),p=Math.abs(dy*Math.cos(a)-dx*Math.sin(a)),r=ET[e.t].r;if(l>-r&&l<len+r*.6&&p<w+r*.7)strike(e,m,a)}}
function skill(o,own){const{x,y,a,role,tx,ty}=o;own&&SFX.bang();const O=own?0:1;
  if(role==10){for(let i=0;i<9;i++){const q=(i-4)*30,v=rnd(430,560);P.push({x:x-Math.cos(a)*(60+i%3*40)-Math.sin(a)*q,y:y-Math.sin(a)*(60+i%3*40)+Math.cos(a)*q,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:26,l:1.25,o:O,m:1.15,k:7,pk:i%7,pc:99,h:[],c:'#fffaf0'})}if(own)me.pb=5}
  if(role==5){for(let i=-3;i<4;i++)X.push({k:6,x,y:y-18,a:a+i*.2,r:250,t:-Math.abs(i)*.03,l:.3,c:ROLES[5].c});if(own){me.inv=Math.max(me.inv,.5);for(const e of[...W.e])if(Math.hypot(e.x-x,e.y-y)<250+ET[e.t].r*.6&&(Math.abs(adiff(Math.atan2(e.y-y,e.x-x),a))<.8||dist(e,o)<ET[e.t].r+30))strike(e,3,Math.atan2(e.y-y,e.x-x))}}
  if(role==6){X.push({k:2,x,y:y-12,r:290,t:0,l:.6,c:'#ffd66b'});if(!me.dn&&Math.hypot(me.x-x,me.y-y)<300){me.bf=6;txt(me.x,me.y-92,'攻撃力アップ','#ffe08a',22)}if(own)for(const e of[...W.e])if(Math.hypot(e.x-x,e.y-y)<220+ET[e.t].r)strike(e,1.5,Math.atan2(e.y-y,e.x-x))}
  if(role==7)for(let i=0;i<7;i++){const b=i*TAU/6,q=i==6?0:130;C.push({x:tx+Math.cos(b)*q,y:ty+Math.sin(b)*q*.8,x0:x,y0:y-24,r:100,t:0,d:.45+i*.1,o:O,m:1.7,bm:1,c:['#ff7a5c','#ffe14d','#7fdcff','#ff9fcb','#8ed9a8','#c79cf0','#fff0b8'][i]})}
  if(role==8)for(let i=0;i<12;i++){const b=a+i*TAU/12;P.push({x,y,vx:Math.cos(b)*480,vy:Math.sin(b)*480,r:13,l:1.7,o:O,m:1.25,k:4,pc:0,h:[],c:i%2?'#ffe08a':'#ff9fcb',hm:1})}
  if(role==9)for(let i=0;i<4;i++)C.push({x:tx,y:ty,r:175,t:0,d:.45+i*.4,o:O,m:1.35,mo:i?1:2});
  if(role==0){X.push({k:2,x,y:y-15,r:150,t:0,l:.35,c:ROLES[0].c});if(own){me.inv=Math.max(me.inv,.6);for(const e of[...W.e])if(Math.hypot(e.x-x,e.y-y)<150+ET[e.t].r)strike(e,2.8,Math.atan2(e.y-y,e.x-x))}}
  if(role==1)C.push({x:tx,y:ty,r:125,t:0,d:.55,o:own?0:1,star:1});
  if(role==2)for(let i=0;i<9;i++){const b=a+(i-4)*.13;P.push({x,y,vx:Math.cos(b)*900,vy:Math.sin(b)*900,r:11,l:.65,o:own?0:1,m:1.15,k:2,pc:4,h:[],c:'#b9ff9c'})}
  if(role==3){X.push({k:2,x,y:y-15,r:270,t:0,l:.6,c:'#ff8fa6'});for(let i=0;i<10;i++)X.push({k:4,x:x+rnd(-150,150),y:y+rnd(-110,60),vx:0,vy:-60,t:0,l:.9,c:'#e88b84',r:7});
    if(!me.dn&&Math.hypot(me.x-x,me.y-y)<280)heal(S.hp*.4);if(own)for(const e of[...W.e])if(Math.hypot(e.x-x,e.y-y)<270)strike(e,1.3,0)}
  if(role==4){for(let i=0;i<6;i++)X.push({k:5,x:x+Math.cos(a)*i*48,y:y+Math.sin(a)*i*48,t:-i*.02,l:.35,c:'#5f7186'});
    if(own){me.inv=Math.max(me.inv,1.1);for(const e of[...W.e]){const dx=e.x-x,dy=e.y-y,l=dx*Math.cos(a)+dy*Math.sin(a),p=Math.abs(dy*Math.cos(a)-dx*Math.sin(a));if(l>-20&&l<300&&p<48+ET[e.t].r)strike(e,3,a)}me.dt=.2;me.dv=[Math.cos(a)*1350,Math.sin(a)*1350]}}}
function heal(v,q){if(me.dn)return;const b=me.hp;me.hp=Math.min(S.hp,me.hp+v);if(!q&&me.hp-b>=1)txt(me.x,me.y-70,'+'+Math.round(me.hp-b),'#7dff8a',26)}
function hurt(d){if(me.inv>0||me.dn||mode!='play'||W.on!=1)return;if(petOf(3)&&!me.tu){me.tu=12;me.inv=.7;txt(me.x,me.y-70,'カメが防いだ','#8ed9a8',24);X.push({k:2,x:me.x,y:me.y-20,r:60,t:0,l:.3,c:'#8ed9a8'});SFX.cr();return}d=Math.max(1,Math.round(d*(S.cu==1?2:1)*100/(100+S.df*3)));me.sht=3.5;me.inv=.6;me.fl=.12;const a=Math.min(me.sh,d);me.sh-=a;me.hp-=d-a;txt(me.x,me.y-70,-d,a>=d?'#7fd6ff':'#ff6b6b',25);SFX.ow();cam.sh=rd?.25:0;
  if(me.hp<=0&&bl(14)&&me.sv!==W.st){me.sv=W.st;me.hp=S.hp*.3;me.inv=2.5;puff(me.x,me.y-20,'#f3dfbd',18,240);UI.banner('身代わり人形が守ってくれた',1.8,'#fff0b8');SFX.leg();save();return}
  if(me.hp<=0){petLose();me.hp=0;me.dn=true;me.rp=0;puff(me.x,me.y-20,'#fffaf0',12);SFX.dn();UI.banner(mem.filter(m=>m.inn).length>1?'たおれた！ 仲間が近づくと復活':'たおれた！',2)}}
function rise(p){me.dn=false;me.hp=S.hp*p;me.sh=S.sh*p;me.inv=3;me.rp=0;puff(me.x,me.y-20,'#fff6b8',14);SFX.up()}

// ---- 装備と食べもの ----
function equip(i){const it=me.bag[i];if(!it||it.role!==me.role)return;me.bag.splice(i,1);const o=me.eq[it.slot];me.eq[it.slot]=it;if(o&&o.role>=0)me.bag.splice(i,0,o);const r=S.hp;calc();me.hp+=Math.max(0,S.hp-r);SFX.get();save();UI.inv()}
function toss(i){const it=me.bag[i];if(!it)return;me.bag.splice(i,1);me.drop.add(it.seed);act('d',it.seed,it.q,Math.round(me.x+rnd(-20,20)),Math.round(me.y+40));save();UI.inv()}
const BAG=24,MAIN=['atk','sh','hp','df','ap'];
// 持ち物の整理・売買。コインと食べものは各自のもので、仲間とは共有しない
let undo=null,stk={};
const sellOf=it=>it.role<0?0:Math.round(COIN[it.r]*(1+.12*(it.lv-1))),buyOf=it=>price(sellOf(it)*BUY),pouch=()=>me.fd.reduce((a,b)=>a+b,0);
const better=it=>it.role===me.role&&it.r!=5&&(it.s[MAIN[it.slot]]||0)>(me.eq[it.slot]?.s[MAIN[it.slot]]||0);
const junk=()=>me.bag.filter(i=>i.role!==me.role&&!me.fav.has(i.seed));
function sell(l){if(!nearShop())return;l=l.filter(i=>me.bag.includes(i)&&!me.fav.has(i.seed));if(!l.length)return;const v=l.reduce((a,i)=>a+sellOf(i),0);me.bag=me.bag.filter(i=>!l.includes(i));me.coin+=v;undo={l,v};SFX.coin();save()}
function unsell(){if(!undo||me.coin<undo.v||me.bag.length+undo.l.length>BAG)return false;me.coin-=undo.v;me.bag.push(...undo.l);undo=null;SFX.get();save();return true}
function unequip(i){const it=me.eq[i];if(!it||it.role<0||me.bag.length>=BAG)return;me.eq[i]=i?null:gen(-1,1);me.bag.push(it);calc();SFX.get();save()}
function sortBag(){me.bag.sort((a,b)=>(b.role===me.role)-(a.role===me.role)||a.slot-b.slot||b.r-a.r||b.lv-a.lv||a.role-b.role);save()}
function stock(){const u=needU(),k=[W.run,W.st,me.role,u].join();if(stk.k!==k){const r=rng(W.run+(W.st+1)*7919+me.role*104729),l=[];for(const s of[0,1,2,3,4,0]){let it;do it=gen(1+Math.floor(r()*2**31),102+W.st*3+u*1000);while(it.role!==me.role||it.slot!==s||l.includes(it));l.push(it)}stk={k,l}}return stk.l}
function buy(i){const it=stock()[i],k=W.st+'_'+i;if(!shopOpen()||!it||me.bt.includes(k)||me.coin<buyOf(it)||me.bag.length>=BAG)return false;me.coin-=buyOf(it);me.bt.push(k);me.bag.push(it);dexItem(it);undo=null;SFX.coin();save();return true}
function buyFood(k){if(!shopOpen()||me.coin<price(FCOST[k])||pouch()>=POUCH)return false;me.coin-=price(FCOST[k]);me.fd[k]++;undo=null;SFX.coin();save();return true}
// 食べる。種類の指定がなければ、足りない体力に合うものを選ぶ
function eat(k){if(mode!='play'||me.dn||W.on!=1||me.hp>=S.hp-1||me.eatT>now)return false;const q=(S.hp-me.hp)/S.hp;if(k===undefined){k=me.fd.findIndex((n,i)=>n&&FOOD[i][1]>=q);if(k<0)k=me.fd.findLastIndex(n=>n>0)}if(!(me.fd[k]>0))return false;me.fd[k]--;me.eatT=now+.4;full8();heal(S.hp*FOOD[k][1]);SFX.eat();save();UI.inv();return true}
const full8=()=>{if(bl(8))me.inv=Math.max(me.inv,4)};
function grant(k,seed,lv,id){if(k){const f=FOOD[int(seed,0,5)];if(me.hp>=S.hp-1&&pouch()<POUCH){me.fd[int(seed,0,5)]++;SFX.get();save();UI.inv();UI.got(null,int(seed,0,5));return}full8();heal(S.hp*f[1]);SFX.eat();return}
  const it=gen(seed,lv),o=me.eq[it.slot];me.finds++;dexItem(it);if(!me.best||it.r>me.best.r)me.best=it;
  if(it.role===me.role&&(!o||o.role<0||me.want[id])){me.bag.unshift(it);equip(0);UI.got(it,-1,'を装備');if(me.bag.length>BAG)toss(0)}else{me.bag.push(it);const up=better(it);UI.got(it,-1,up?'▲強い':'');if(up)me.got={it,t:now+7};if(me.bag.length>BAG)toss(me.bag.length-1)}
  puff(me.x,me.y-24,RAR[it.r].c,6,120);
  it.r==4?SFX.leg():SFX.get();save();UI.inv()}
// 自動で拾う物：自分の役割の装備と、使う仲間がいない装備。自分で置いた物と、仲間が使える装備は自動では拾わない
const auto=d=>{if(me.drop.has(d.seed))return false;const r=gen(d.seed,d.lv).role;return r===me.role||!mem.some(m=>!m.self&&m.inn&&fin(m.pr.ro)===r)};
function wear(){const g=me.got;me.got=null;const i=g?me.bag.indexOf(g.it):-1;if(i>=0){equip(i);UI.got(g.it,-1,'を装備')}}
function take(eq){const d=me.near;if(!d||me.dn||me.req[d.id]>now-1)return;const it=gen(d.seed,d.lv),o=me.eq[it.slot],direct=it.role===me.role&&(!o||o.role<0||eq);if(me.bag.length>=BAG&&!direct){UI.banner('かばんがいっぱい\nいらない物は、もちものから置く',1.8);return}me.req[d.id]=now;if(eq)me.want[d.id]=1;act('g',d.id)}

// ---- 隊長の画面だけで動く処理 ----
function ev(...a){const v=[++W.s,...a];W.v.push(v);evT.push([v,now]);evSeen=W.s;onEv(...a)}
function onEv(t,...a){
  if(t=='p'){const x=clamp(a[0],0,WW),y=clamp(a[1],0,H),an=a[2],n=int(a[3],0,18),sp=clamp(a[4],0,628),v=clamp(a[5],100,400),d=clamp(a[6],0,120),k=int(a[7],0,2);for(let i=0;i<n;i++){const b=an/100+(n>1?(i-(n-1)/2)*sp/100/(n-1):0);P.push({x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,r:12,l:3,o:2,d,k:10+k,h:[]})}SFX.sh()}
  if(t=='c')C.push({x:clamp(a[0],0,WW),y:clamp(a[1],0,H),r:clamp(a[2],20,140),t:0,d:clamp(a[3]/10,.6,3),dm:clamp(a[4],0,120),o:2,rk:a[5]===1});
  if(t=='k'){if(ET[a[2]]){dexAdd('e',a[2]);if(bl(10)&&!me.dn)heal(S.hp*.03,true);if(Math.hypot(a[0]-me.x,a[1]-me.y)<1000)petKill()}puff(a[0],a[1]-20,'#fffaf0',12,200);puff(a[0],a[1]-20,ET[a[2]]?.c||'#fffaf0',8,240);if(ET[a[2]]?.boss){cam.sh=rd?.8:0;SFX.leg();for(let i=0;i<5;i++)puff(a[0]+rnd(-50,50),a[1]-rnd(0,80),RAR[i].c,14,380);UI.banner('ボス撃破！\n装備を拾って巣穴へ',3.5)}}
  if(t=='q'){const k=int(a[0],1,6);if(a[1]===1){UI.banner(k==1?'宝箱を1つだけ選べる':'お宝イタチだ！ つかまえろ',2.2,'#fff0b8');SFX.leg()}else{UI.banner(evName(k)+'\n'+EVN[k].d,2.8);SFX.up()}}
  if(t=='m'){const v=Math.round(int(a[0],0,400)*DF().co*(bl(13)?1.5:1));if(v){me.coin+=v;txt(me.x,me.y-96,`+${v}コイン`,'#ffe08a',26);SFX.coin();save();UI.inv()}}
  if(t=='h'){chS[int(a[0],0,99)]={t:now+.75};tone(180,.5,'square',.03,260,.02)}
  if(t=='o'){const q=CHEST[int(a[1],0,5)],x=clamp(a[2],0,WW),y=clamp(a[3],0,H);chS[int(a[0],0,99)]={t:0,gone:a[1]===3};puff(x,y-30,q.bad?'#ff8a8a':'#ffe08a',22,280);UI.banner(q.n+'\n'+q.d,2,q.bad?'#ffb3b3':'#fff0b8');if(q.bad){SFX.bang();cam.sh=Math.max(cam.sh,rd?.35:0)}else SFX.leg()}
  if(t=='n'){puff(a[0],a[1]-20,'#ff9f4a',8,140);txt(a[0],a[1]-60,'食べられた','#ff8a8a',22);SFX.ow()}
  if(t=='x'){puff(a[0],a[1]-20,'#ffd66b',16,260);txt(a[0],a[1]-60,'逃げられた','#fffaf0',24)}
  if(t=='r'){C=C.filter(c=>c.o!=2);P=P.filter(p=>p.o!=2);$('talk').hidden=true;UI.banner('敵がなわばりへ戻った\n次に近づくと、最初から戦いなおし',2.4,'#d9ecff');tone(420,.3,'sine',.05,210)}
  if(t=='z'){UI.banner('道がひらいた',1.5);SFX.up()}
  if(t=='b'){UI.talk(stg(W.st).boss,0);SFX.bang();cam.sh=rd?.5:0}}
function apply(id,a){const[k,...v]=a;
  if(k=='h'){const e=W.e.find(e=>e.id===v[0]);if(!e)return;const d=clamp(fin(v[1]),0,99999);e.hp-=d;const b=ET[e.t].boss||ET[e.t].elite;if(!b&&e.s!=2){e.kx=Math.cos(fin(v[3])/100)*230;e.ky=Math.sin(fin(v[3])/100)*230}if(v[2]==1){e.burn=3;e.bd=d*.16}if(v[2]==2)e.ice=2.2;if(e.hp<=0)kill(e)}
  if(k=='g'){const i=W.d.findIndex(d=>d.id===v[0]);if(i<0)return;const d=W.d.splice(i,1)[0];const g=[(gHost=Math.max(gHost,gSeen,...W.g.map(g=>g[0]))+1),id,d.k,d.seed,d.lv,d.id];W.g.push(g);if(W.g.length>6)W.g.shift();if(id===net.id){gSeen=g[0];grant(...g.slice(2))}}
  if(k=='d')put_(0,Math.floor(fin(v[0],1)),clamp(Math.floor(fin(v[1],1)),1,UMAX*1000+10199),fin(v[2]),fin(v[3]))}
let gHost=0;
function put_(k,seed,lv,x,y){for(const o of obs){const d=Math.hypot(x-o.x,y-o.y);const m=o.r+38;if(d<m){const a=d?Math.atan2(y-o.y,x-o.x):1.57;x=o.x+Math.cos(a)*m;y=o.y+Math.sin(a)*m}}
  // 先に落ちている物・障害物と重ならない場所を、近い順に探す
  x=clamp(x,40,ze(W.z)-50);y=clamp(y,60,H-25);const x0=x,y0=y;for(let i=0;i<70;i++){const a=i*2.4,q=26*Math.sqrt(i);x=clamp(x0+Math.cos(a)*q,40,ze(W.z)-50);y=clamp(y0+Math.sin(a)*q,60,H-25);if(!W.d.some(d=>Math.hypot(d.x-x,(d.y-y)*1.15)<58)&&!obs.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+30))break}
  W.d.push(mkDrop(W.id++,k,seed,lv,Math.round(x),Math.round(y)));const l=W.d.filter(d=>!d.k==!k);if(l.length>(k?12:28))W.d.splice(W.d.indexOf(l[0]),1)}
// 使っている役割の装備が出る割合は data.js の OWN で決まる。役割が増えても変わらない
const gear=(x,y,q,s)=>{const a=Math.random()*TAU,r=rnd(.3,1)*s,u=worldU();q+=u*1000;let sd=0,ps=party().map(m=>m.self?me.role:fin(m.pr.ro)),want=Math.random()<Math.min(.8,new Set(ps).size*OWN);for(let i=0;i<60;i++){sd=1+Math.floor(Math.random()*2**31);if(ps.includes(gen(sd,q).role)==want)break}put_(0,sd,q,x+Math.cos(a)*r,y+Math.sin(a)*r)};
const eats=(x,y,s)=>{const a=Math.random()*TAU;put_(1,pickW(Math.random,FOOD.map(f=>f[2])),0,x+Math.cos(a)*s,y+Math.sin(a)*s)};
// 1区間ぶん（BACK）後ろへ下がると、戦いを最初からにする。全員が下がったときだけ
const BACK=ZW;
function resetFight(){for(const e of W.e)if(e.ci!==undefined)W.cb&=~(1<<e.ci);W.km=W.km||{};for(const k in W.kn||{})W.km[k]=Math.max(W.km[k]||0,W.kn[k]);W.kn={};W.e=[];W.rk=[];W.sp=W.xa=W.xt=0;ev('r')}
// 戦いなおしで、一度たおした数までは落とし物が出ない（くり返しかせぐのを防ぐ）
function looted(t){const k=ET[t].elite||ET[t].thief?t:'n';W.kn=W.kn||{};W.kn[k]=(W.kn[k]||0)+1;return W.kn[k]<=(W.km?.[k]||0)}
function kill(e){const i=W.e.indexOf(e);if(i<0)return;W.e.splice(i,1);W.k++;ev('k',Math.round(e.x),Math.round(e.y),e.t);
  if(ET[e.t].boss){for(let j=0;j<11;j++)gear(e.x,e.y,100+e.lv,210);for(let j=0;j<5;j++)eats(e.x,e.y,rnd(60,190));W.e.length=0;return}
  if(looted(e.t))return;
  const D=ET[e.t],good=102+W.st*3,cv=40+W.st*20;
  if(D.elite){ev('m',cv);gear(e.x,e.y,good,40);gear(e.x,e.y,good,70);eats(e.x,e.y,60);return}
  if(D.thief){ev('m',cv*2);gear(e.x,e.y,good,40);eats(e.x,e.y,50);return}
  if(Math.random()<(D.sm?.2:.78))gear(e.x,e.y,e.lv,34);if(Math.random()<(D.sm?.14:.4))eats(e.x,e.y,36)}
const party=()=>mem.filter(m=>m.inn),solo=()=>party().length<2;
function spawn(t,x,y,lv){const n=party().length,b=ET[t].boss,mh=Math.round(31*ET[t].hp*grow(lv,1.24)*(1+(b?.8:.45)*(n-1))*FOE.hp*DF().hp*(solo()?SOLO.hp:1));W.e.push({id:W.id++,t,x,y,hp:mh,mh,lv,s:0,a:Math.PI,c:rnd(.8,2),tm:0,at:Math.random()*9,fl:0,ice:0,burn:0,kx:0,ky:0,st:0,rep:0})}
const lvl=()=>W.st*3+1+Math.floor(DZ());
function wave(){const n=party().length,c=Math.round((W.z==0&&W.sp==0?3:4.5+DZ()*.5)+W.st*.5+(n-1)*1.5+(solo()&&(W.z||W.sp)?SOLO.n:0));for(let i=0;i<c;i++){let x,y,k=0;do{x=rnd(zs(W.z)+330,ze(W.z)-70);y=rnd(100,H-80)}while(k++<30&&party().some(m=>Math.hypot(m.x-x,m.y-y)<300));spawn(stg(W.st).mob[Math.floor(Math.random()*3)],x,y,lvl())}}
// 出来事の進行。隊長の画面だけで動く。xa=宝箱の状態やにんじんの残り xt=経過時間
const FT=26,TT=20;
// 宝箱を開ける。箱が震えたあと、中身が決まる（隊長の画面だけで動く）
function chestStep(dt,al){W.cw=W.cw||[];if(!(W.z==NZ&&W.sp&&!W.ph))chs.forEach((c,i)=>{if(!isOpen(i)&&c.z<=W.z&&al.some(m=>Math.hypot(m.x-c.x,m.y-c.y)<60)){W.cb|=1<<i;W.cw.push({k:10+i,x:c.x,y:c.y,z:c.z,t:.75});ev('h',10+i)}});
  for(const c of W.cw)if((c.t-=dt)<=0)openChest(c);W.cw=W.cw.filter(c=>c.t>0)}
function openChest(c){const w=pickW(Math.random,CHEST.map((q,i)=>i==5&&W.mx?0:q.w)),x=Math.round(c.x),y=Math.round(c.y),g=102+W.st*3,l=W.st*3+1+Math.min(2,Math.floor(c.z/2));ev('o',c.k,w,x,y);
  if(w==0){gear(x,y+55,g,40);gear(x,y+55,g,60)}
  if(w==1)for(let i=0;i<4;i++)gear(x,y+55,l,70);
  if(w==2){ev('m',60+W.st*30);eats(x,y+50,50);eats(x,y+50,60)}
  if(w==5){W.mx=x;W.my=y}
  else if(w>2){spawn(w==3?17:14+Math.floor(Math.random()*3),x,y,l);const e=W.e[W.e.length-1];e.c=1.1;if(c.k>9)e.ci=c.k-10}}
const mob1=()=>stg(W.st).mob[Math.floor(Math.random()*3)];
function swarm(n,x){for(let i=0;i<n&&W.e.length<16;i++)spawn(12,x?x+rnd(-90,90):rnd(ze(W.z)-330,ze(W.z)-50),rnd(110,H-80),lvl())}
function evStart(k){W.xa=W.xt=0;W.rk=[];chS=Object.fromEntries(Object.entries(chS).filter(([k])=>k>9));ev('q',k,0);const n=party().length;
  if(k==2)W.xa=8;else if(k==4){spawn(14+W.st,zs(W.z)+720,HY,lvl());spawn(mob1(),zs(W.z)+800,HY-200,lvl());spawn(mob1(),zs(W.z)+800,HY+200,lvl())}else if(k==5)swarm(8+n*2);else wave()}
function evStep(dt,k,al){const n=party().length;if(!al.length)return false;W.rk=W.rk||[];const b=W.xt;W.xt+=dt;const tick=q=>Math.floor(W.xt/q)>Math.floor(b/q);
  if(k==1){if(W.xa==0){if(!W.e.length){W.xa=1;W.xt=0;ev('q',1,1)}return false}
    if(W.xa==1){if(W.xt>1.5)for(let i=0;i<3;i++)if(W.xa==1&&al.some(m=>Math.hypot(m.x-chX(W.z),m.y-CHY[i])<58)){W.xa=2+i;W.cw.push({k:i,x:chX(W.z),y:CHY[i],z:W.z,t:.75});ev('h',i)}return false}
    return !W.e.length&&!W.cw.length}
  if(k==2){if(W.xt<FT){if((tick(3.2)||b==0)&&W.e.length<6+n*2)for(let i=0;i<1+n;i++){const s=Math.random();spawn(mob1(),s<.5?ze(W.z)-60:rnd(zs(W.z)+450,ze(W.z)-80),s<.5?rnd(120,H-90):s<.75?70:H-40,lvl())}return false}
    if(W.e.length)return false;if(W.xa>0){ev('m',W.xa*(10+W.st*4));eats(plX(W.z),HY+90,40)}if(W.xa>=5)gear(plX(W.z)+170,HY,102+W.st*3,30);return true}
  if(k==3){if(tick(1.15))for(const t of[al[Math.floor(Math.random()*al.length)],W.e[Math.floor(Math.random()*W.e.length)]])if(t){const x=Math.round(clamp(t.x+rnd(-70,70),60,ze(W.z)-60)),y=Math.round(clamp(t.y+rnd(-60,60),70,H-40));ev('c',x,y,88,11,Math.round(12*grow(lvl(),1.18)*FOE.dm*DF().dm*(solo()?SOLO.dm:1)),1);W.rk.push({x,y,t:1.1})}
    for(const q of W.rk){q.t-=dt;if(q.t<=0)for(const e of[...W.e])if(Math.hypot(e.x-q.x,e.y-q.y)<88+ET[e.t].r*.5){e.hp-=e.mh*.45;if(e.hp<=0)kill(e)}}W.rk=W.rk.filter(q=>q.t>0);
    if(W.sp==1&&W.e.length<=1){wave();W.sp=2;return false}return W.sp==2&&!W.e.length}
  if(k==4)return !W.e.length;
  if(k==5){if(W.sp==1&&W.e.length<=3){swarm(8+n*2);W.sp=2;return false}return W.sp==2&&!W.e.length}
  if(W.sp==1){if(!W.e.length){spawn(13,zs(W.z)+620,HY,lvl());W.sp=2;W.xt=0;ev('q',6,1)}return false}
  const e=W.e.find(e=>ET[e.t].thief);if(e&&W.xt>TT){ev('x',Math.round(e.x),Math.round(e.y));W.e.splice(W.e.indexOf(e),1)}return !W.e.length}
// お宝イタチ：うさぎから遠い場所へ逃げ回る
function flee(e,dt,go,al){e.fc=(e.fc||0)-dt;if(!e.fx||e.fc<=0||Math.hypot(e.fx-e.x,e.fy-e.y)<30){e.fc=1.1;let b=-1;for(let i=0;i<7;i++){const x=rnd(zs(W.z)+70,ze(W.z)-70),y=rnd(90,H-70),q=Math.min(...al.map(m=>Math.hypot(m.x-x,m.y-y)))-Math.hypot(e.x-x,e.y-y)*.25;if(q>b||i==0){b=q;e.fx=x;e.fy=y}}}e.a=Math.atan2(e.fy-e.y,e.fx-e.x);go(e.a,ET[e.t].sp)}
// 畑をねらう敵：うさぎが近くにいなければ、にんじんを食べに行く
function raid(e,dt,gd,go){if(e.s||gd<150||W.xa<=0||evk(W.z)!=2)return false;const x=plX(W.z),d=Math.hypot(e.x-x,(e.y-HY)*1.5);e.a=Math.atan2(HY-e.y,x-e.x);if(d>125){go(e.a,ET[e.t].sp*.85);e.et=0;return true}e.et=(e.et||0)+dt;if(e.et>2.4){e.et=0;W.xa--;ev('n',Math.round(e.x),Math.round(e.y))}return true}
const dmgOf=e=>14*grow(e.lv,1.18)*ET[e.t].dm*FOE.dm*DF().dm*(solo()?SOLO.dm:1);
// 戻りすぎる手前で、自分の画面に注意を出す
let backT=0;
function backWarn(){const b=zs(W.z)-me.x;if(b<BACK*.45)backT=0;else if(b>BACK*.68&&!backT&&W.z&&W.sp&&!W.ph&&W.e.length&&!me.dn){backT=1;$('talk').hidden=true;UI.banner('もどりすぎ注意\nこれ以上もどると、敵が最初からになる',2,'#ffe08a')}}
function hostStep(dt){
  W.t+=dt;evT=evT.filter(([v,t])=>now-t<1.1||(W.v.splice(W.v.indexOf(v),1),false));
  for(const m of mem)if(!m.self&&Array.isArray(m.pr.q))for(const a of m.pr.q)if(Array.isArray(a)&&a[0]>(Object.hasOwn(W.a,m.id)?W.a[m.id]:0)){W.a[m.id]=a[0];if(m.inn)try{apply(m.id,a.slice(1))}catch(e){console.warn(e)}}
  const pl=party(),al=pl.filter(m=>!m.dn),act_=al.filter(m=>!m.rd);W.rt=act_.length<al.length&&W.st==0&&!W.z&&!W.sp?(W.rt||0)+dt:99;
  if(!al.length){W.dead=(W.dead||0)+dt;if(W.dead>2.4){W.dead=0;if(W.lv>0){W.lv--;W.rv++;if(me.dn)rise(1);UI.banner('のこり復活 '+W.lv+'回',1.8)}else{W.on=3}}}else W.dead=0;
  chestStep(dt,al);
  if(!W.ph&&W.z&&W.sp&&W.e.length&&!W.cw.length&&al.length&&al.every(m=>m.x<Math.max(130,zs(W.z)-BACK)))resetFight();
  if(W.ph==0){
    // 仲間が物語を読み終わるまで、最初の敵は出さない（最長60秒）
    if(W.sp==0){if(W.rt>60&&al.some(m=>m.x>zs(W.z)+(W.z==NZ?230:W.z?120:230))){if(W.z==NZ){spawn(stg(W.st).boss,HX+260,HY,W.st*3+3);W.sp=1;ev('b')}else{const k=evk(W.z);k?evStart(k):wave();W.sp=1}}}
    else if(W.z<NZ){const k=evk(W.z);if(!k&&W.sp==1&&W.e.length<=1){wave();W.sp=2}else if(k?evStep(dt,k,al):W.sp==2&&!W.e.length){const x=ze(W.z)-150;W.xa=W.xt=0;for(let i=0;i<(k?2:3);i++)gear(x,HY,lvl(),75);eats(x,HY,60);W.z++;W.sp=0;W.kn={};W.km={};ev('z')}}
    else if(!W.e.some(e=>ET[e.t].boss))W.ph=1}
  else if(al.length&&al.every(m=>Math.hypot(m.x-HX,m.y-HY)<85)){W.hole=(W.hole||0)+dt;if(W.hole>.7){W.hole=0;if(W.st<2){W.st++;W.cb=W.mx=W.my=0;W.cw=[];W.kn={};W.km={};W.z=W.sp=W.ph=0;W.e=[];W.d=[];W.v=[];evT=[];enterStage();return}W.on=2}}else W.hole=0;
  for(const e of[...W.e])think(e,dt,act_)}
function think(e,dt,al){const D=ET[e.t];
  if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>.5){e.bt=0;e.hp-=e.bd;if(e.hp<=0)return kill(e)}}if(e.ice>0)e.ice-=dt;
  const sl=e.ice>0?(D.boss?.8:.5):1;let g=null,gd=1e9;for(const m of al){const d=dist(m,e);if(d<gd){gd=d;g=m}}
  e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=.86;e.ky*=.86;
  const ta=g?Math.atan2(g.y-e.y,g.x-e.x):e.a;e.c-=dt*sl/(solo()?SOLO.iv:1)/DF().iv;e.tm-=dt;e.st+=dt;const set=(s,t)=>{e.s=s;e.tm=t;e.st=0};
  if(!g){if(e.s)set(0,0);return}
  // うさぎが前の区間へ下がったら、離れているほど速く追う（最大2.3倍）。引きながら一方的に撃てないようにする
  const px=e.x,back=!D.thief&&g.x<zs(W.z)+40,run=back?1+clamp((gd-130)/140,0,1)*1.3:1;
  const go=(a,v)=>{if(e.s==0)v*=run;e.x+=Math.cos(a)*v*sl*dt;e.y+=Math.sin(a)*v*sl*dt};
  if(D.thief)flee(e,dt,go,al);else if(raid(e,dt,gd,go));
  else if(D.boss)boss(e,dt,g,ta,gd,go,set,al);
  else if(e.s==0){e.a=ta;const rang=D.at!='l';
    if(rang){if(gd<210)go(ta+Math.PI,D.sp);else if(gd>D.rg*.9)go(ta,D.sp);else go(ta+1.57,D.sp*.5*(e.id%2?1:-1))}else if(gd>D.rg*.55)go(ta+Math.sin(e.st*1.7+e.id)*.45,D.sp);else go(ta+1.57*(e.id%2?1:-1),D.sp*.5);
    if(gd<D.rg+(rang?60:0)&&e.c<=0)set(1,rang?.5:.45)}
  else if(e.s==1){if(e.tm>.18)e.a=ta;if(e.tm<=0){if(D.at=='l')set(2,.32);else{const n=D.at=='f'?3:1;ev('p',Math.round(e.x),Math.round(e.y),Math.round(e.a*100),n,n>1?55:0,D.at=='s'?330:250,Math.round(dmgOf(e)),W.st);e.c=rnd(1.5,2.4);set(0,0)}}}
  else if(e.s==2){go(e.a,(D.rg+130)/.32);if(e.tm<=0){if(D.elite)ev('p',Math.round(e.x),Math.round(e.y),Math.round(Math.random()*600),8,550,210,Math.round(dmgOf(e)*.7),W.st);e.c=rnd(.7,1.5);set(3,.45)}}
  else if(e.tm<=0)set(0,0);
  for(const o of W.e)if(o!==e&&!ET[o.t].boss){const d=dist(o,e),m=D.r+ET[o.t].r;if(d<m&&d>0){const p=(m-d)*3*dt;if(!D.boss){e.x+=(e.x-o.x)/d*p*2;e.y+=(e.y-o.y)/d*p*2}}}
  const r=D.boss?45:D.r;const lo=D.thief?zs(W.z)+r:Math.max(r,Math.min(zs(W.z)+r,g.x-300));if(e.x<lo)e.x=D.thief?lo:Math.max(e.x,Math.min(px,lo));e.x=clamp(e.x,r,ze(W.z)-r-10);e.y=clamp(e.y,60+r*.5,H-20)}
function boss(e,dt,g,ta,gd,go,set,al){const D=ET[e.t],rage=e.hp<e.mh*.45,d=Math.round(dmgOf(e)),X_=Math.round(e.x),Y_=Math.round(e.y);
  if(e.s==0){e.a=ta;if(gd>130)go(ta,D.sp*(rage?1.25:1));if(e.c<=0){const o=[['charge','charge','fan','summon',rage?'ring':'fan'],['pounce','charge','ring','summon','pounce'],['charge','pounce','rain','ring',rage?'rain':'fan','summon']][W.st];let p;do p=o[Math.floor(Math.random()*o.length)];while(p==e.pt&&Math.random()<.7);if(p=='summon'&&W.e.length>4)p='charge';e.pt=p;e.rep=p=='charge'?(rage?3:2):p=='ring'&&rage?2:1;set(1,.7)}}
  else if(e.s==1){if(e.tm>.22)e.a=ta;if(e.tm<=0){const A=Math.round(e.a*100);e.rep--;
    if(e.pt=='charge')return set(2,.6);
    if(e.pt=='pounce'){e.jx=(g.x-e.x)/.85;e.jy=(g.y-e.y)/.85;ev('c',Math.round(g.x),Math.round(g.y),135,8.5,Math.round(d*1.25));return set(4,.85)}
    if(e.pt=='fan')ev('p',X_,Y_-10,A,rage?9:7,150,290,Math.round(d*.8),W.st);
    if(e.pt=='ring'){const n=rage?18:14;ev('p',X_,Y_-10,Math.round(Math.random()*600),n,Math.round(628*(n-1)/n),210,Math.round(d*.8),W.st)}
    if(e.pt=='rain')for(let i=0;i<(rage?9:6);i++){const t=al[i%al.length],q=i<al.length?0:190;ev('c',Math.round(clamp(t.x+rnd(-q,q),40,WW)),Math.round(clamp(t.y+rnd(-q,q),50,H)),78,10+i,d)}
    if(e.pt=='summon')for(let i=0;i<2;i++)spawn(stg(W.st).mob[Math.floor(Math.random()*3)],e.x+(i?90:-90),e.y+50,Math.max(1,e.lv-1));
    if(e.rep>0)set(1,.6);else set(3,.6)}}
  else if(e.s==2){go(e.a,680);if(e.tm<=0)e.rep>0?set(1,.4):set(3,.7)}
  else if(e.s==4){e.x+=e.jx*dt;e.y+=e.jy*dt;if(e.tm<=0)set(3,.55)}
  else if(e.tm<=0){e.c=rage?rnd(.3,.7):rnd(.7,1.3);set(0,0)}}

// ---- 毎フレームの更新 ----
const inp={k:{},mx:0,my:0,mouse:false,atk:false,sx:0,sy:0,touch:false};
function aim(){if(inp.mouse&&!inp.touch)return Math.atan2((inp.my-vh/2)/cam.s+cam.y-(me.y-20),(inp.mx-vw/2)/cam.s+cam.x-me.x);const e=nearE(me.x,me.y,460);return e?Math.atan2(e.y-me.y,e.x-me.x):me.a}
function mvec(){const k=inp.k;let x=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+inp.sx,y=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0)+inp.sy;const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y]}
function doSkill(){if(me.rd||mode!='play'||me.dn||me.cd>0||paused||W.on!=1)return;me.a=aim();if(me.role>4&&me.dt>0)me.dt=0;me.cd=me.cdm=ROLES[me.role].cd*(1-S.cd/100)*(bl(5)?.7:1);
  let tx=me.x+Math.cos(me.a)*210,ty=me.y+Math.sin(me.a)*210;if([1,7,9].includes(me.role)){if(inp.mouse&&!inp.touch){const d=Math.min(430,Math.hypot((inp.mx-vw/2)/cam.s+cam.x-me.x,(inp.my-vh/2)/cam.s+cam.y-me.y));tx=me.x+Math.cos(me.a)*d;ty=me.y+Math.sin(me.a)*d}else{const e=nearE(me.x,me.y,460);if(e){tx=e.x;ty=e.y}}}
  const o={x:me.x,y:me.y,a:me.a,role:me.role,tx,ty};skill(o,true);fx('s',Math.round(o.x),Math.round(o.y),Math.round(o.a*100),Math.round(tx),Math.round(ty))}
function doDodge(){if(me.rd||mode!='play'||me.dn||me.dg>0||paused)return;const[x,y]=mvec(),a=x||y?Math.atan2(y,x):me.a;me.dg=bl(2)?.55:1;if(bl(7))C.push({x:me.x,y:me.y,r:135,t:0,d:.12,o:0,m:1.8,c:'#ff9fcb'});me.dt=.2;me.dv=[Math.cos(a)*780,Math.sin(a)*780];me.inv=Math.max(me.inv,.34);puff(me.x,me.y,'#fffaf0',5,90);SFX.sw()}
function meStep(dt){if(me.rd){me.inv=.5;me.mv=false;return}for(const k of['inv','at','sw','cd','dg','fl','sht','bf'])me[k]=Math.max(0,me[k]-dt);
  if(me.dn){const h=mem.some(m=>!m.self&&m.inn&&!m.dn&&Math.hypot(m.x-me.x,m.y-me.y)<80);me.rp=clamp(me.rp+(h?dt/2.5:-dt/4),0,1);me.mv=false;if(me.rp>=1)rise(.45);return}
  if(!me.sht&&me.sh<S.sh)me.sh=Math.min(S.sh,me.sh+S.sh*(bl(6)?.7:.35)*dt);
  if(me.dt>0){me.dt-=dt;me.x+=me.dv[0]*dt;me.y+=me.dv[1]*dt}
  else{const[x,y]=mvec();me.mv=!!(x||y);const v=SPEED*(1+S.mv/100)*(me.sw>0?.65:1);me.x+=x*v*dt;me.y+=y*v*.92*dt;if(me.mv&&!inp.atk)me.a=Math.atan2(y,x)}
  collide(me,14);if(me.mv||inp.atk)me.f=Math.cos(me.a)<0?-1:1;
  if((inp.atk||inp.k.KeyJ)&&me.at<=0&&W.on==1){me.a=aim();me.at=1/S.rate;me.sw=me.swm=Math.min(.2,.8/S.rate);const o={x:me.x,y:me.y,a:me.a,role:me.role,wp:S.wp,r:me.eq[0].r,mu:S.mu,e:S.el,d:260};if(me.role==7){const e=nearE(me.x,me.y,460);o.d=Math.round(inp.mouse&&!inp.touch?Math.hypot((inp.mx-vw/2)/cam.s+cam.x-me.x,(inp.my-vh/2)/cam.s+cam.y-me.y+20):e?dist(e,me):260)}basic(o,true);if(S.cu==3)me.hp=Math.max(1,me.hp-S.hp*.03/S.rate);if(bl(11)&&Math.random()<Math.min(.6,.35/S.rate)){const e=nearE(me.x,me.y,480);if(e)C.push({x:e.x,y:e.y,r:95,t:0,d:.45,o:0,m:2.2,star:1})}fx('a',Math.round(o.x),Math.round(o.y),Math.round(o.a*100),o.r,o.mu,o.e,o.d)}
  if(bl(15)){me.fr=(me.fr||0)+dt;if(me.fr>.5){me.fr=0;for(const e of[...W.e])if(Math.hypot(e.x-me.x,e.y-me.y)<118+ET[e.t].r*.7)strike(e,.32,Math.atan2(e.y-me.y,e.x-me.x),false)}}
  let nd=74,room=BAG-me.bag.length;me.near=null;if(me.got&&(me.got.t<now||!me.bag.includes(me.got.it)))me.got=null;for(const i in me.req)if(me.req[i]>now-1&&W.d.some(d=>d.id==i&&!d.k))room--;for(const d of W.d){const l=Math.hypot(d.x-me.x,d.y-me.y);if(d.k){if(l<66&&(me.hp<S.hp-1||pouch()<POUCH)&&!(me.req[d.id]>now-1)){me.req[d.id]=now;act('g',d.id)}}else if(l<74&&d.b>=1&&!(me.req[d.id]>now-1)){if(room>0&&auto(d)){room--;me.req[d.id]=now;act('g',d.id)}else if(l<nd){nd=l;me.near=d}}}
  for(const e of W.e)if(e.s==2){const D=ET[e.t];if(Math.hypot(e.x-me.x,(e.y-me.y)*1.2)<D.r*(D.boss?1.15:1)+17)hurt(dmgOf(e))}}
function worldStep(dt){
  for(const e of W.e){if(!isHost()&&e.tx===undefined){e.tx=e.x;e.ty=e.y}if(ET[e.t].boss&&!e.said&&e.hp<e.mh*.45){e.said=1;UI.talk(e.t,1)}e.at+=dt;e.fl=Math.max(0,e.fl-dt);if(!isHost()){const k=1-Math.exp(-dt*14);e.st=(e.st||0)+dt;e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k}}
  for(const d of W.d)d.b=Math.min(1,d.b+dt*2.6);
  for(const p of P){
    if(p.hm&&W.e.length){const e=nearE(p.x,p.y,360);if(e){const v=Math.hypot(p.vx,p.vy),a=Math.atan2(p.vy,p.vx),b=a+clamp(adiff(Math.atan2(e.y-p.y,e.x-p.x),a),-7*dt,7*dt);p.vx=Math.cos(b)*v;p.vy=Math.sin(b)*v}}
    if(p.bk&&p.l<=p.bk){p.bk=0;p.vx*=-1;p.vy*=-1;p.h=[]}
    p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.o==0)for(const e of[...W.e]){if(p.h.includes(e.id)||Math.hypot(e.x-p.x,e.y-p.y-8)>ET[e.t].r+p.r+4)continue;p.h.push(e.id);
      if(p.ex){boom(p);p.l=0;break}strike(e,p.m,Math.atan2(p.vy,p.vx));if(p.pc--<=0){p.l=0;break}}
    if(p.o==1&&p.ex&&W.e.some(e=>Math.hypot(e.x-p.x,e.y-p.y)<ET[e.t].r+p.r)){boom(p);p.l=0}
    if(p.o==2&&Math.hypot(p.x-me.x,p.y-me.y)<p.r+13&&!me.dn&&me.inv<=0){hurt(p.d);p.l=0}}
  P=P.filter(p=>p.l>0);
  for(const c of C){c.t+=dt;if(c.t>=c.d&&!c.x_){c.x_=1;X.push({k:2,x:c.x,y:c.y,r:c.r,t:0,l:.35,c:c.c||(c.star||c.mo||c.snd?'#f6d465':'#ff5a1f')});puff(c.x,c.y,c.c||(c.star||c.mo||c.snd?'#f6d465':'#ff8a3d'),c.snd?4:c.bm?18:14,300);if(!c.snd&&!(c.bm&&c.o==1)){cam.sh=Math.max(cam.sh,rd?(c.bm?.06:.18):0);SFX.bang()}
    if(c.o==0)for(const e of[...W.e])if(Math.hypot(e.x-c.x,e.y-c.y)<c.r+ET[e.t].r)strike(e,c.m||4.2,Math.atan2(e.y-c.y,e.x-c.x));if(c.o==2&&Math.hypot(me.x-c.x,me.y-c.y)<c.r)hurt(c.dm)}}
  C=C.filter(c=>c.t<c.d);
  for(const x of X){x.t+=dt;if(x.vx!==undefined){x.x+=x.vx*dt;x.y+=x.vy*dt;if(x.k==0)x.vy+=420*dt}}X=X.filter(x=>x.t<x.l);for(const x of T)x.t+=dt;T=T.filter(x=>x.t<.8);
  for(const m of mem)if(!m.self&&m.inn){const r=R[m.id]=R[m.id]||{x:m.x,y:m.y,sw:0,t:0},k=1-Math.exp(-dt*14);r.x+=(m.x-r.x)*k;r.y+=(m.y-r.y)*k;r.t+=dt;petFollow(r.ps=r.ps||[],fin(m.pr.ro)==10?m.pr.pt||[]:[],r,Math.cos(fin(m.pr.a)/100)<0?-1:1,dt);r.sw=Math.max(0,r.sw-dt);
    const f=Array.isArray(m.pr.f)?m.pr.f:[],ro=clamp(Math.floor(fin(m.pr.ro)),0,ROLES.length-1);if(net.seen[m.id]===undefined)net.seen[m.id]=Math.max(0,...f.map(v=>fin(v[0])));
    for(const v of f)if(v[0]>net.seen[m.id]){net.seen[m.id]=v[0];const n=v.slice(2).map(x=>fin(x));if(v[1]=='a'){r.sw=.18;basic({x:n[0],y:n[1],a:n[2]/100,role:ro,wp:!!m.pr.wp,r:int(n[3],0,5),mu:int(n[4],0,3),e:int(n[5],0,3),d:clamp(fin(n[6],260),0,430)},false)}if(v[1]=='s')skill({x:n[0],y:n[1],a:n[2]/100,role:ro,tx:n[3],ty:n[4]},false)}}
  cam.sh=Math.max(0,cam.sh-dt)}
function boom(p){X.push({k:2,x:p.x,y:p.y,r:p.ex,t:0,l:.25,c:p.c});puff(p.x,p.y,p.c,8,200);if(p.o==0)for(const e of[...W.e])if(Math.hypot(e.x-p.x,e.y-p.y)<p.ex+ET[e.t].r)strike(e,p.m,Math.atan2(p.vy,p.vx))}
function step(dt){now+=dt;members();
  if(net.room&&!isHost())try{mirror()}catch(e){console.warn(e)}
  if(mode=='play'&&W){if(!(paused&&!net.room)){if(isHost()&&W.on==1)hostStep(dt);if(W.on==1){meStep(dt);petStep(dt);backWarn()}worldStep(dt)}
    if(W.on>1&&mode=='play'){mode='end';UI.end(W.on==2)}}
  publish()}

// ---- 描画 ----
function resize(){const d=Math.min(2,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*d;cv.height=vh*d;cv.d=d;cam.s=clamp(Math.min(Math.sqrt(vw*vh/(1080*660)),Math.max(.52,vw/690)),.52,1.7)}
addEventListener('resize',resize);resize();
// うさぎを画面の端に寄せ、敵のいる側を広く映す。ふだんは左寄り。敵が後ろに回ったときだけ右寄りに切りかわる
function lead(hw){let v=0,n=0;for(const e of W.e){const d=dist(e,me);if(d<800){n++;v+=Math.sign(e.x-me.x)*(1-d/800)}}if(W.ph)v=HX-me.x;if(!n&&!W.ph)cam.d=1;else if(Math.abs(v)>.3)cam.d=Math.sign(v);cam.l+=(cam.d*hw*.45-cam.l)*.04;return cam.l}
function draw(){const c=cx;c.setTransform(cv.d,0,0,cv.d,0,0);
  if((mode=='title'||mode=='lobby')||!W){poster(c,vw,vh,performance.now()/1000);return}
  const G=stg(W.st),s=cam.s,hw=vw/2/s,hh=vh/2/s;
  const tx=clamp(me.x+lead(hw),Math.min(hw-60,WW/2),Math.max(WW-hw+60,WW/2)),ty=hh>H/2+90?H/2:clamp(me.y-20,hh-90,H-hh+90);
  if(!cam.x)cam.x=tx,cam.y=ty;cam.x+=(tx-cam.x)*.12;cam.y+=(ty-cam.y)*.12;
  const k=cam.sh*22;c.fillStyle=G.edge;c.fillRect(0,0,vw,vh);c.translate(vw/2+rnd(-k,k),vh/2+rnd(-k,k));c.scale(s,s);c.translate(-cam.x,-cam.y);
  const L=cam.x-hw-90,Rr=cam.x+hw+90,vis=x=>x>L&&x<Rr;
  c.fillStyle=G.g;c.fillRect(L,0,Rr-L,H);
  c.fillStyle=G.p;for(let i=Math.floor(L/210);i<=Rr/210;i++)for(let j=0;j<4;j++){const a=Math.sin(i*12.9+j*78.2)*43758.5,r=a-Math.floor(a);c.beginPath();c.ellipse(i*210+r*140,j*235+r*130+40,60+r*70,26+r*24,0,0,TAU);c.fill()}
  // ロード（道）
  c.lineCap='round';for(const[w,col]of[[158,mix(G.g,G.edge,.5)],[150,mix(G.path,G.g,.5)],[118,G.path]]){c.beginPath();for(let x=Math.max(-40,L);x<=Math.min(Rr,HX);x+=30)c.lineTo(x,road(x));c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  el(c,HX,HY,414,254,mix(G.g,G.edge,.5),0);el(c,HX,HY,410,250,mix(G.path,G.g,.5),0);el(c,HX,HY,380,225,G.path,0);
  c.fillStyle=mix(G.edge,INK,.25);c.fillRect(L,-6,Rr-L,8);c.fillRect(L,H-2,Rr-L,8);
  for(const d of deco)if(!d.t&&vis(d.x))put(c,tuft(G.b,d.v),d.x,d.y);
  if(W.ph){const t=now*2;el(c,HX,HY,82+Math.sin(t)*4,52,'#fff6b8',4);el(c,HX,HY,66,40,'#8b4a35',4);el(c,HX,HY+7,52,28,'#22161c',0);label(c,W.st<2?'次の面へ':'巣へ帰る',HX,HY-70,24,'#fffaf0')}
  for(const q of C){if(q.snd||q.mo==1)continue;el(c,q.x,q.y,q.r,q.r*.8,q.o==2?'#ff2d2d33':'#f6d46533',3);el(c,q.x,q.y,q.r*q.t/q.d,q.r*.8*q.t/q.d,q.o==2?'#ff2d2d66':'#f6d46566',0)}
  for(const e of W.e)if(e.s==1&&ET[e.t].at!='s'&&ET[e.t].at!='f'&&(!ET[e.t].boss||e.st<9)){c.save();c.translate(e.x,e.y);c.rotate(e.a);c.fillStyle='#ff2d2d40';const D=ET[e.t],w=D.r;c.fillRect(0,-w,D.boss?300:D.rg+110,w*2);c.restore()}
  const Z=[];for(const d of deco)if(d.t&&vis(d.x))Z.push([d.y,()=>put(c,tree(G.b,d.v),d.x,d.y)]);
  for(const o of obs)if(vis(o.x))Z.push([o.y,()=>{const b=o.k==0&&Math.abs(o.x-me.x)<55&&me.y<o.y&&me.y>o.y-130;if(b)c.globalAlpha=.5;if(o.k==2){c.save();c.translate(o.x,o.y);stall(c,now,shopOpen());c.restore();label(c,shopOpen()?'お店':W.z<NZ?'準備中':'閉店中',o.x,o.y-188,20,'#fffaf0')}else put(c,o.k?rock(G.b):tree(G.b,o.v),o.x,o.y);c.globalAlpha=1}]);
  if(W.z<NZ){const x=ze(W.z);if(vis(x))for(let y=18;y<H+20;y+=44)Z.push([y,()=>{rr(c,x-7,y-62,14,64,5,'#bd8257',3);poly(c,[[x-7,y-60],[x,y-74],[x+7,y-60]],'#bd8257',3);rr(c,x-4,y-44,8,50,3,'#d69c68',2.5)}])}
  if(W.mx>0&&vis(W.mx))Z.push([W.my+1,()=>{c.save();c.translate(W.mx,W.my);merchant(c,now);c.restore();label(c,'謎の商人',W.mx,W.my-118,19,'#ffb3cf')}]);
  chs.forEach((q,i)=>{if(vis(q.x))Z.push([q.y,()=>chestAt(c,q.x,q.y,10+i,isOpen(i),i)])});
  for(let z=1;z<NZ;z++){const k=evk(z),on=W.z==z&&W.sp>0;
    if(k==2&&Math.abs(plX(z)-cam.x)<hw+220){c.save();c.translate(plX(z),HY);plot(c,on?W.xa:W.z>z?0:8,now);c.restore()}
    if(k==1&&on&&W.xa&&vis(chX(z)))CHY.forEach((y,i)=>{if(W.xa==1||W.xa==2+i)Z.push([y,()=>{c.save();chestAt(c,chX(z),y,i,W.xa>1,i)}])});
    if(W.z<=z&&!on&&vis(zs(z)+70))Z.push([HY-125,()=>{c.save();c.translate(zs(z)+70,HY-125);sign(c);c.restore();label(c,evName(k),zs(z)+70,HY-206,19,'#fffaf0')}])}
  for(const d of W.d)if(vis(d.x))Z.push([d.y-6,()=>drop(c,d)]);
  for(const e of W.e)if(vis(e.x))Z.push([e.y,()=>foe(c,e)]);
  for(const m of mem)if(m.inn){const r=m.self?me:R[m.id];if(!r)continue;for(const p of r.ps||[])Z.push([p.y,()=>{c.save();c.translate(p.x,p.y);pet(c,p.k,{t:now+p.k,mv:p.mv,face:p.face});c.restore()}]);if(m.self&&bl(15)&&!me.dn)for(let i=0;i<8;i++){const a=i*TAU/8+now*(rd?1.6:0),x=me.x+Math.cos(a)*105,y=me.y-8+Math.sin(a)*78;Z.push([y,()=>{c.save();c.translate(x,y);const q=1+(rd?Math.sin(now*11+i)*.15:0);c.scale(q,q);poly(c,[[0,-17],[10,0,0,6],[-10,0,0,-17]],i%2?'#ffb35c':'#ff7a5c',2.4);c.restore()}])}Z.push([r.y,()=>{const p=m.pr,a=m.self?me.a:fin(p.a)/100,al=m.self&&me.inv>0&&!me.dn&&!me.rd&&Math.floor(now*14)%2;
    c.save();c.translate(r.x,r.y);if(m.self){c.beginPath();c.ellipse(0,0,25,10,0,0,TAU);c.strokeStyle='#fffaf0';c.lineWidth=3;c.stroke()}if(al)c.globalAlpha=.55;
    rabbit(c,{role:clamp(Math.floor(fin(p.ro)),0,ROLES.length-1),t:m.self?now:r.t,mv:m.self?me.mv:!!p.mv,face:m.self?me.f:Math.cos(a)<0?-1:1,ang:a,sw:m.self?me.sw/(me.swm||1):r.sw/.18,eq:m.self?me.eq.map(eqr):Array.isArray(p.e)?p.e:[],wp:m.self?S.wp:!!p.wp,down:m.dn,flash:m.self&&me.fl>0});c.restore();
    if(!m.self)label(c,String(p.nm||'うさぎ').slice(0,8),r.x,r.y-92,16,'#fffaf0');if(m.self&&me.dn&&me.rp>0){rr(c,r.x-30,r.y-60,60,10,4,'#8f6a5c',2.5);rr(c,r.x-29,r.y-59,58*me.rp,8,3,'#7dff8a',0)}}])}
  Z.sort((a,b)=>a[0]-b[0]);for(const z of Z)z[1]();
  for(const p of P)shot(c,p);
  for(const x of X)part(c,x);
  for(const q of C)if(q.star){const f=1-q.t/q.d;c.save();c.translate(q.x+f*190,q.y-f*520);c.rotate(q.t*9);star(c,0,0,38,'#f6d465',4);c.restore()}
  for(const q of C)if(q.bm){const f=q.t/q.d;c.save();c.translate(q.x0+(q.x-q.x0)*f,q.y0+(q.y-q.y0)*f-Math.sin(f*Math.PI)*130);c.rotate(q.t*8);el(c,0,0,11,11,q.c,3);el(c,-3,-3,3.5,3.5,'#fffaf0',0);star(c,9,-10,6,'#ffe08a',2);c.restore()}
  {const q=C.filter(q=>q.mo).sort((a,b)=>b.d-a.d)[0];if(q){const g=1+Math.sin(now*9)*.03;c.save();c.globalAlpha=.6;el(c,q.x,q.y-60,95*g,95*g,'#fff0b8',4);el(c,q.x-34,q.y-88,16,13,'#f3d98d',0);el(c,q.x+30,q.y-38,20,15,'#f3d98d',0);c.restore()}}
  for(const q of C)if(q.rk){const f=1-q.t/q.d;c.save();c.translate(q.x+(G.fk==1?f*260:0),q.y-20-f*620);c.rotate(q.t*4);faller(c,G.fk);c.restore()}
  for(const x of T)label(c,x.s,x.x,x.y-34*Math.min(1,x.t*2.5),x.z*(x.t<.08?1.3:1),x.c,x.t>.55?1-(x.t-.55)*4:1);
  if(W.z>0&&W.sp==0&&!W.ph&&W.on==1){const x=ze(W.z-1)+90;if(!vis(x)||me.x<x)arrow(c,Math.min(me.x+120,x),me.y-30,0)}
  c.setTransform(cv.d,0,0,cv.d,0,0);
  // 敵が1匹も映っていないときは、近い敵の方向を赤い矢印で示す
  if(W.e.length&&!me.dn&&!W.e.some(e=>!(e.x>0)||Math.abs(e.x-cam.x)<hw-10&&Math.abs(e.y-40-cam.y)<hh-10)){const e=nearE(me.x,me.y,9999),dx=(e.x-cam.x)*s,dy=(e.y-cam.y)*s,k=Math.min((vw/2-34)/Math.max(1,Math.abs(dx)),Math.max(40,vh/2-130)/Math.max(1,Math.abs(dy)));arrow(c,vw/2+dx*k,vh/2+dy*k,Math.atan2(dy,dx),'#ff5a5a')}
  if(G.dk){const g=c.createRadialGradient((me.x-cam.x)*s+vw/2,(me.y-cam.y)*s+vh/2,120*s,vw/2,vh/2,Math.max(vw,vh)*.75);g.addColorStop(0,'#2a275c00');g.addColorStop(1,'#2a275c88');c.fillStyle=g;c.fillRect(0,0,vw,vh)}
  paper(c,vw,vh);
  pad(c);
  for(const m of mem)if(!m.self&&m.inn&&R[m.id]&&!vis(R[m.id].x+(R[m.id].x>cam.x?90:-90))){const r=R[m.id],l=r.x<cam.x;arrow(c,l?34:vw-34,clamp((r.y-cam.y)*s+vh/2,130,vh-130),l?Math.PI:0,ROLES[clamp(Math.floor(fin(m.pr.ro)),0,ROLES.length-1)].c)}}
// 指で動かす操作パッド。透過の白。画面の部品ではなく絵として描き、ダークモードの拡張機能に塗り替えられないようにする
function chestAt(c,x,y,k,open,i){const s=chS[k];if(s?.gone&&open)return;const q=s&&s.t>now;c.save();c.translate(x,y);if(q&&rd)c.rotate(Math.sin(now*55)*.1);chest(c,open&&!q,now+i);c.restore();if(!open)label(c,'？',x,y-74+(rd?Math.sin(now*4+i)*4:0),24,'#ffe08a')}
function pad(c){const p=inp.pad;if(!p||mode!='play'||paused)return;c.save();for(const[x,y,r,f,w]of[[p[0],p[1],60,'#ffffff4d',3],[p[0]+p[2],p[1]+p[3],26,'#ffffffb8',2.5]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill();c.lineWidth=w;c.strokeStyle='#ffffffe0';c.stroke()}c.restore()}
function arrow(c,x,y,a,f='#ef9650'){c.save();c.translate(x+(rd?Math.sin(now*7)*6:0),y);c.rotate(a);poly(c,[[-24,-8],[2,-8],[2,-22],[28,0],[2,22],[2,8],[-24,8]],f,4);c.restore()}
function label(c,t,x,y,z,f,a=1){c.save();c.globalAlpha=clamp(a,0,1);c.font=`800 ${z}px "M PLUS Rounded 1c",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=5;c.strokeStyle=INK;c.strokeText(t,x,y);c.fillStyle=f;c.fillText(t,x,y);c.restore()}
function foe(c,e){const D=ET[e.t],jump=e.s==4?Math.sin(clamp(e.st/.85,0,1)*Math.PI)*170:0;c.save();c.translate(e.x,e.y-jump);beast(c,D,{t:e.at,face:Math.cos(e.a)<0?-1:1,s:e.s,flash:e.fl>0,ice:e.ice>0});c.restore();
  if(e.burn>0)for(let i=0;i<2;i++)el(c,e.x+Math.sin(now*9+i*3)*14,e.y-24-((now*60+i*17)%34),4,6,'#ff8a1f',2);
  if(!D.boss&&e.hp<e.mh){const w=D.elite?96:D.sm?30:46,y=e.y-(D.elite?122:D.sm?46:D.k=='b'?72:88);rr(c,e.x-w/2,y,w,8,3,'#8f6a5c',2.5);rr(c,e.x-w/2+1,y+1,Math.max(0,(w-2)*e.hp/e.mh),6,2,'#ff5a4a',0)}
  if(D.elite)label(c,D.n,e.x,e.y-134,19,'#ffe08a');
  if(D.thief&&rd&&Math.random()<.3&&X.length<200)X.push({k:0,x:e.x+rnd(-20,20),y:e.y-rnd(5,40),vx:0,vy:-30,c:'#ffe08a',t:0,l:.4,r:4});
  if(e.s==1)label(c,'!',e.x,e.y-(D.boss||D.elite?D.S*58+(D.elite?66:22):86),D.boss?44:30,'#d9261c')}
function drop(c,d){const b=d.b,y=d.y-Math.sin(b*Math.PI)*70,bob=b>=1?Math.sin(now*3+d.id)*3:0;
  if(d.k){el(c,d.x,d.y+3,14,5,'#2e2a5e2e',0);c.save();c.translate(d.x,y-16+bob);food(c,clamp(d.seed,0,5));c.restore();return}
  const it=gen(d.seed,d.lv),r=RAR[it.r],mine=it.role===me.role,h=(mine?120:46)+it.r*26,g=c.createLinearGradient(0,d.y,0,d.y-h);g.addColorStop(0,r.c+(mine?'e6':'88'));g.addColorStop(1,r.c+'00');
  if(b>=1){c.fillStyle=g;c.fillRect(d.x-(mine?11:6),d.y-h,mine?22:12,h)}el(c,d.x,d.y+3,mine?21:16,mine?8:6,r.c,mine?3:2);
  c.save();c.translate(d.x,y-17+bob);const z=mine?.46:.34;c.scale(z,z);c.translate(-48,-48);iconRaw(c,it);c.restore();if(me.near===d){c.save();c.translate(d.x,d.y);poly(c,[[-9,-52],[9,-52],[0,-41]],'#fffaf0',3);c.restore()}}
function shot(c,p){c.save();c.translate(p.x,p.y-18);const a=Math.atan2(p.vy,p.vx);
  if(p.k==1){el(c,0,0,12,12,p.c,3);el(c,-3,-3,4,4,'#fffaf0',0);for(let i=1;i<4;i++)el(c,-Math.cos(a)*i*11,-Math.sin(a)*i*11,8-i*2,8-i*2,p.c,0)}
  else if(p.k==2){c.rotate(a);rr(c,-22,-2,38,4,1,'#b0714c',2);poly(c,[[14,-6],[27,0],[14,6]],p.c,2.5);poly(c,[[-24,-6],[-14,0],[-24,6]],'#d4574a',2)}
  else if(p.k==3){c.rotate(a);for(const[w,f]of[[11,INK],[5,p.c]]){c.beginPath();c.arc(-16,0,30,-.95,.95);c.lineWidth=w;c.strokeStyle=f;c.stroke()}}
  else if(p.k==6){c.rotate(Math.sin(now*9+p.x*.01)*.25);el(c,-5,6,7,5.4,p.c,2.6,-.3);poly(c,[[0,5],[0,-15],[13,-11],[13,-4],[3,-8],[3,5]],p.c,2.4)}
  else if(p.k==7){c.translate(0,18);pet(c,p.pk,{t:now+p.x*.002,mv:1,face:p.vx<0?-1:1})}
  else if(p.k==8){c.rotate(a);if(p.pk)el(c,0,0,6,5,'#b0714c',2.2);else rr(c,-9,-1.8,18,3.6,1.8,'#fbe6c8',1.8)}
  else if(p.k==4){c.rotate(now*9);star(c,0,0,14,p.c,3);c.restore();return}
  else if(p.k==5){c.rotate(now*16);c.beginPath();c.arc(0,0,23,.6,-.6);c.quadraticCurveTo(-8,0,23*Math.cos(.6),23*Math.sin(.6));c.closePath();sh(c,p.c,3)}
  else{const f=['#ff5a1f','#9fe8ff','#ffb01f'][p.k-10]||'#ff5a1f';c.rotate(a);poly(c,[[-24,0],[-4,-10],[8,-9,11,0],[8,9,-4,10]],f,3);el(c,2,0,4.5,4.5,'#fffaf0',0)}c.restore()}
function part(c,x){const q=x.t/x.l;if(q<0)return;c.save();c.globalAlpha=1-q;
  if(x.k==0)el(c,x.x,x.y,x.r*(1-q*.6),x.r*(1-q*.6),x.c,1.5);
  if(x.k==1){c.globalAlpha=1-q*q;const a=x.a-x.w+q*x.w*2;c.beginPath();c.arc(x.x,x.y,x.r,x.a-x.w,a+.05);c.arc(x.x+Math.cos(x.a)*-14,x.y+Math.sin(x.a)*-14,x.r*.78,a,x.a-x.w,true);c.closePath();sh(c,x.c,3)}
  if(x.k==2){const r=x.r*(.4+.6*Math.sqrt(q));c.beginPath();c.ellipse(x.x,x.y,r,r*.82,0,0,TAU);c.lineWidth=20*(1-q)+4;c.strokeStyle=INK;c.stroke();c.lineWidth=14*(1-q)+1;c.strokeStyle=x.c;c.stroke()}
  if(x.k==3){c.beginPath();c.moveTo(x.x,x.y);for(let i=1;i<5;i++)c.lineTo(x.x+(x.x2-x.x)*i/5+rnd(-12,12),x.y+(x.y2-x.y)*i/5+rnd(-12,12));c.lineTo(x.x2,x.y2);c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle=x.c;c.stroke()}
  if(x.k==4)poly(c,[[x.x,x.y+9],[x.x-13,x.y-1,x.x-7,x.y-7],[x.x-3,x.y-10,x.x,x.y-4],[x.x+3,x.y-10,x.x+7,x.y-7],[x.x+13,x.y-1,x.x,x.y+9]],x.c,2);
  if(x.k==6){c.translate(x.x,x.y);c.rotate(x.a);const l=x.r*Math.min(1,.45+q*1.6);poly(c,[[20,-7],[l-34,-9],[l-38,-17],[l,0],[l-38,17],[l-34,9],[20,7]],x.c,3)}
  if(x.k==5){c.globalAlpha=(1-q)*.6;c.translate(x.x,x.y);el(c,0,-40,17,15,x.c,0);poly(c,[[-13,-30],[-14,0],[14,0],[13,-30]],x.c,0);el(c,-7,-64,6,17,x.c,0);el(c,5,-64,6,17,x.c,0)}
  c.restore()}
