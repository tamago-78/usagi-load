// 物語。文章はここを書き換えると変わる。
// bg=背景 who=話し手（なしは語り） tx=文章 it=登場するもの
// it の種類：me=主人公たち elder=長老 e=敵(番号) moon=月のにんじん tree/house/dry/sprout=風景
// ch=選択肢 [ボタンの文字, 進む結末]
const TALK={9:['木の棒1本で追ってきたのか？ …なるほど、あんたが選ばれたわけか。','本気で来い！ 弱いやつに、この先は見せられない！'],10:['引き返せ。真実を知れば、里へは帰れなくなる。','それでも進むのか…！'],11:['その棒を持つ者を、3年待った。重さを見せてみろ。','よい目だ…！ だが、まだ足りぬ！']};
const STORY={
 op:[
  {bg:'night',tx:'うさぎの里には、宝物があった。月の光で育つ「月のにんじん」。雨を呼び、畑を実らせる力を持つ。',it:[['house',-250],['house',235],['moon',0,-8,3.4],['v',-105,1,2],['v',110,-1,1]]},
  {bg:'raid',tx:'ある夜、肉食動物の群れが里をおそい、宝も武具も食べものも持ち去った。ふしぎなことに、けが人は一人もいなかった。',it:[['house',-270],['e',9,60,1,.62,2],['moon',178,-62,1.5],['e',3,-110,1,1],['e',6,-215,1,1]]},
  {bg:'dry',tx:'雨がやみ、畑は枯れた。残ったのは、木の棒が1本だけ。里の者が泣くなか、長老だけは驚いていなかった。',it:[['dry',-220],['dry',90],['dry',230],['house',-300],['stick',0],['elder',165,-1]]},
  {bg:'road',who:'長老',tx:'この道は「うさロード」。昔、月のうさぎが歩いた道じゃ。道の果てに、宝を奪わせた獅子王がおる。',it:[['elder',-130,1],['me',90,-1]]},
  {bg:'road',who:'長老',tx:'敵が持つ武具も食べものも、もとは里の物。拾って強くなれ。…その木の棒だけは、最後まで手放すでないぞ。',it:[['elder',-130,1],['me',90,-1]]}],
 s:[
  [{bg:'stage',st:0,tx:'{p}。宝を盗んだ大ギツネ、ベニオのなわばり。動物たちは、里の武具を持っていた。まるで、誰かに配られたように。',it:[['tree',-280,'s'],['tree',285,'s'],['me',-130,1],['e',9,140,-1,.75]]}],
  [{bg:'meadow',who:'ベニオ',tx:'まいった、俺の負けだ。だが、ひとつ言わせろ。俺は盗んでいない。あの宝は、わたされたんだ。',it:[['tree',-280,0],['me',-130,1],['e',9,130,-1,.8]]},
   {bg:'raid',who:'ベニオ',tx:'わたしたのは、あんたの里の長老だ。「里をおそうふりをして、これを運んでくれ」と頭を下げてな。',it:[['house',-270],['elder',-105,1],['moon',5,-40,1.5],['e',9,140,-1,.75]]},
   {bg:'meadow',who:'ベニオ',tx:'武具を俺たちに配ったのも長老だ。「追ってくる者に拾わせて、強くしてやれ」とさ。理由は、銀狼に聞け。',it:[['tree',-280,0],['me',-130,1],['e',9,130,-1,.8]]},
   {bg:'stage',st:1,tx:'{p}。長老は、なぜうそをついたのか。答えを知る銀狼ギンガは、剣よりも鋭い目で道をふさいでいた。',it:[['tree',-280,'s'],['tree',-200,'s'],['tree',295,'s'],['me',-90,1],['e',10,150,-1,.78]]}],
  [{bg:'forest',who:'ギンガ',tx:'…そこまでして知りたいか。ならば教えよう。月のにんじんは、雨を「呼ぶ」のではない。',it:[['tree',-285,1],['tree',290,1],['me',-130,1],['e',10,130,-1,.8]]},
   {bg:'waste',who:'ギンガ',tx:'よその土地から「奪う」のだ。里に雨が降るたび、荒野の雨が消えた。3年で、川も森も、仲間も失った。',it:[['dry',-250],['dry',-120],['dry',60],['dry',240],['e',6,-180,1,1],['e',7,0,1,1],['e',8,150,-1,1]]},
   {bg:'night',tx:'毎年の豊作。毎日の、おなかいっぱいの夕食。奪っていたのは、うさぎの里のほうだった。',it:[['house',-250],['house',235],['moon',0,-8,3],['v',-110,1,2],['v',115,-1,3]]},
   {bg:'forest',who:'ギンガ',tx:'それを知って、まだ宝を取り返すのか？ …王に会え。その木の棒のことも、王が知っている。',it:[['tree',-285,1],['tree',290,1],['me',-130,1],['e',10,130,-1,.8]]},
   {bg:'stage',st:2,tx:'{p}。もう、誰が敵なのかわからない。それでも道は、獅子王レグルスのもとへ続いている。',it:[['tree',-290,'s'],['me',-120,1],['e',11,140,-1,.85]]}]],
 end:[
  {bg:'waste',who:'レグルス',tx:'見事だ。…安心せよ、宝はここにある。わしは一度も使っていない。使えば、またどこかの雨が消えるからな。',it:[['me',-150,1],['e',11,145,-1,.85],['moon',-25,-8,1.7]]},
  {bg:'waste',who:'レグルス',tx:'わしは宝を奪わせたのではない。3年前、ある者に頼まれたのだ。「次に道を歩く者に、宝の始末を選ばせてほしい」と。',it:[['me',-150,1],['e',11,145,-1,.85],['moon',-25,-8,1.7]]},
  {bg:'moonrise',tx:'獅子王の後ろから、長老が歩いてきた。背後の月にうかぶ影は、「月のうさぎ」の形をしていた。',it:[['bigmoon',0,0],['elder',0,1]]},
  {bg:'moonrise',who:'長老',tx:'わしが、昔この道を歩いた月のうさぎじゃ。宝を植え、里を救ったつもりでおった。よその雨を奪うとも知らずにな。',it:[['elder',-110,1],['moon',0,-8,2],['me',120,-1]]},
  {bg:'moonrise',who:'長老',tx:'宝を折れば、雨は世界へ帰る。じゃが、わしの命も宝とつながっておる。折れば、わしは消える。…だから、わしには選べん。',it:[['elder',-110,1],['moon',0,-8,2],['me',120,-1]]},
  {bg:'moonrise',who:'長老',tx:'おぬしの木の棒は、最初の月のにんじんの茎。宝を折れるのは、その棒だけじゃ。さあ、選んでくれ。',it:[['elder',-150,1],['moon',0,-14,3],['me',150,-1]],ch:[['木の棒で宝を折る','B'],['宝を里へ持ち帰る','A']]}],
 A:[
  {bg:'road',tx:'里に雨が戻り、畑は実った。長老も、うれしそうに笑っている。荒野からの便りは、二度と届かなかった。',it:[['house',-270],['house',265],['crop',-170],['crop',175],['elder',-70,1],['me',75,-1]]},
  {bg:'night',tx:'長い年月がたった。長老は去り、宝の秘密を知る者は、年老いたうさぎ一人になった。…あの日の、あなただ。',it:[['house',-250],['moon',95,-8,2.6],['old',-30,1]]},
  {bg:'raid',tx:'ある夜、年老いたうさぎは一匹のキツネを呼び、頭を下げた。「里をおそうふりをして、これを運んでくれ」。',it:[['house',-270],['old',-105,1],['moon',5,-40,1.5],['e',1,130,-1,1.5]]},
  {bg:'road',who:'年老いたうさぎ',tx:'この道は「うさロード」。昔、月のうさぎが歩いた道じゃ。…その木の棒だけは、最後まで手放すでないぞ。',it:[['old',-130,1],['v',100,-1,2,1]]}],
 B:[
  {bg:'moonrise',who:'長老',tx:'ああ…やっと、重い荷物を下ろせた。ありがとうよ。',it:[['burst',0,-40],['elder',-150,1],['me',150,-1]]},
  {bg:'rain',tx:'長老の姿は、光の中へ消えた。その夜、荒野にも、森にも、草原にも、うさぎの里にも、同じ雨が降った。',it:[['sprout',-260],['sprout',-170],['sprout',45],['sprout',255],['me',-90,1],['e',11,150,-1,.62]]},
  {bg:'dawn',tx:'折れた木の棒を土にさすと、翌朝、芽が出た。実ったのは、ふつうのにんじん。何の力もない。分け合って食べると、少し甘かった。',it:[['crop',-40],['crop',20],['crop',80],['me',-130,1],['e',11,190,-1,.62],['e',10,-255,1,.55]]},
  {bg:'dawn',who:'ベニオ',tx:'そうだ、長老から手紙を預かっていた。「折ってもわしは死なん。ああ言わねば、本気で悩まんじゃろ？」…だとさ。',it:[['tree',-290,0],['me',-130,1],['e',9,130,-1,.8]]},
  {bg:'moonrise',tx:'みんなで空を見上げた。月の上で、だれかが手を振っていた。',it:[['bigmoon',0,1],['v',-215,1,0],['v',215,-1,1]]}]};
const ENDS={A:['結末「くり返す道」','雨は里へ戻った。そして道は、次のうさぎを待つ。'],B:['結末「月で待つ」','雨は世界へ帰った。月には、うそつきが一人。']};
const BGS={night:['#4b52a6','#b3a3e0','#7fa9c9','#6f98bd',1],raid:['#4a3a80','#ef8fa0','#80609c','#6f528c',1],dry:['#b9b6d6','#f7e3e6','#dcbfca','#cbaabb'],road:['#8fb8f0','#fde4ee','#b4e6cf','#9fdac0'],meadow:['#86b6f0','#fbe3f1','#a9e0c6','#96d3b8'],forest:['#343a80','#8e8fd6','#5f68b4','#525ba6',1],waste:['#d9759c','#ffd2b0','#eba3a9','#dc929f'],rain:['#7f8fc4','#cfd6f2','#9cc5bd','#8ab4b0'],moonrise:['#3b3580','#cf96d6','#7a6fb8','#6a60a8',1],dawn:['#ffa9b4','#fff0d0','#b4e6cf','#9fdac0']};
function scene(c,w,h,d,t,av){const B=d.bg=='stage'?stg(d.st):null,[a,b,g1,g2,dark]=B?(B.dk?['#343a80','#8e8fd6',B.g,B.p,1]:['#8fb0ee',mix(B.path,'#fbd9ea',.5),B.g,B.p]):BGS[d.bg],s=Math.min(w/680,av/300,1.5),gy=av-86*s;let g=c.createLinearGradient(0,0,0,gy);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);
  const bm=d.it.some(i=>i[0]=='bigmoon');if(dark){for(let i=0;i<50;i++)el(c,(i*.618%1)*w,(i*.377%1)*gy*.85,1.3+i%3*.6,1.3+i%3*.6,'#fffaf0',0);if(!bm){el(c,w*.72,av*.2,34*s,34*s,'#fbf0c4',0);el(c,w*.72-10*s,av*.2-7*s,7*s,7*s,'#ecd9a0',0)}}
  else if(d.bg=='waste'||d.bg=='dawn')el(c,w*.5,gy-10,130*s,130*s,'#fbe9b8',0);
  if(!dark&&d.bg!='waste')for(const[x,y,q]of[[.16,.3,1.1],[.5,.17,.7],[.86,.36,.95]])blob(c,w*x,av*y,58*s*q,20*s*q,9,'#fffaf0cc',0,INK,1.5);
  const hill=(y,a,k,f)=>{c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+20;x+=20)c.lineTo(x,y+Math.sin(x/k)*a);c.lineTo(w+20,h);c.fillStyle=f;c.fill()};
  hill(gy-34*s,14*s,w*.16,mix(g1,b,.45));hill(gy,7*s,w*.3,g1);
  c.save();c.translate(w/2,gy+62*s);c.scale(s,s);c.beginPath();c.ellipse(0,10,470,48,0,0,TAU);c.fillStyle=g2;c.fill();
  if(d.bg=='road'||B||d.bg=='dawn'){c.beginPath();c.ellipse(0,12,520,24,0,0,TAU);c.fillStyle=B?B.path:'#fdeaf0';c.fill()}
  // 草むらと小さな花
  const dy=d.bg=='waste'||d.bg=='dry',gc=mix(g2,dark?'#2b2550':'#2f7f78',.5);if(d.bg!='dry'&&d.bg!='waste')for(let i=0;i<26;i++){const x=((i*.618%1)-.5)*w/s,y=-36+(i*.377%1)*130;if(i%4==3&&!dark){for(let j=0;j<5;j++)el(c,x+Math.cos(j*1.26)*4,y+Math.sin(j*1.26)*4,2.8,2.8,i%8==3?'#fffaf0':'#ffb3cf',0);el(c,x,y,2.2,2.2,'#e9b84a',0)}else{c.beginPath();for(const q of[-6,0,6]){c.moveTo(x+q*.4,y);c.quadraticCurveTo(x+q*.5,y-6,x+q,y-10-(q?0:3))}sh(c,null,2.4,gc)}}
  for(const q of[-1,1]){const x=q*w/s*.5;blob(c,x,58,92,52,11,mix(g2,dark?'#2b2550':dy?'#8d4a7c':'#3f9c90',.35),4,dy?mix(g2,'#8d4a7c',.6):gc)}
  for(const[k,x,...o]of d.it){c.save();
    if(k=='e'){const[xx,fc,sc,st]=o;c.translate(xx,8);c.scale(sc,sc);beast(c,ET[x],{t:t*(st==2?1:.5)+x,face:fc,s:st??3,calm:d.who||d.bg=='rain'||d.bg=='dawn'})}else c.translate(x,0);
    const z=1.45;
    if(k=='me'){const l=(mem.filter(m=>!m.self&&m.inn).map(m=>m.pr.ro)).slice(0,2);l.forEach((r,i)=>{c.save();c.translate(-o[0]*(58+i*52),-6);c.scale(z*.9,z*.9);rabbit(c,{role:r,t:t+i,face:o[0],ang:o[0]>0?-.4:3.5});c.restore()});c.translate(0,8);c.scale(z,z);rabbit(c,{role:me.role,t,face:o[0],ang:o[0]>0?-.4:3.5,eq:mode=='title'?[]:me.eq.map(eqr),wp:mode!='title'&&S.wp})}
    if(k=='v'){c.translate(0,8);c.scale(z,z);rabbit(c,{role:o[1],t:t+x,face:o[0],nw:!o[2],joy:!o[2],ang:o[0]>0?-.4:3.5})}
    if(k=='elder'||k=='old'){c.translate(0,8);c.scale(z,z);elder(c,{skin:k=='old'?ROLES[me.role]:{c:'#a58bb8',fur:'#f7efe4'},t:t*.6,face:o[0]})}
    if(k=='moon'){const[y,sc]=o,p=1+Math.sin(t*2)*.05;c.translate(0,y-22*sc);for(const[r,al]of[[34,'22'],[26,'33'],[19,'55']])el(c,0,0,r*sc*p,r*sc*p,'#fff6a0'+al,0);c.scale(sc,sc);food(c,4)}
    if(k=='bigmoon'){c.translate(0,-118);el(c,0,0,142,142,'#fff6b822',0);el(c,0,0,122,122,'#fbeec0',4);el(c,-60,-48,17,14,'#ecd9a0',0);el(c,70,34,20,15,'#ecd9a0',0);
      if(o[0]){c.translate(0,38);c.scale(1.1,1.1);elder(c,{skin:{c:'#a58bb8',fur:'#fffaf0'},t,face:1,arm:1,joy:1})}
      else{c.fillStyle='#e3bf6d';c.beginPath();c.ellipse(-20,-62,11,40,-.15,0,TAU);c.ellipse(20,-62,11,40,.15,0,TAU);c.fill();c.beginPath();c.ellipse(0,-14,40,34,0,0,TAU);c.fill()}}
    if(k=='burst'){c.translate(0,o[0]);for(let i=0;i<26;i++){const a=i*2.4,q=((t*.35+i/26)%1);c.globalAlpha=1-q;star(c,Math.cos(a)*q*190,Math.sin(a)*q*150,11-q*5,i%3?'#f6d465':'#f0a54a',2)}c.globalAlpha=1;el(c,0,0,40,40,'#fff6a066',0);el(c,0,0,20,20,'#fffaf0',0)}
    if(k=='crop'){c.translate(0,2);c.scale(1.7,1.7);c.save();c.rotate(-.6);food(c,4);c.restore();el(c,0,14,15,6,'#b0714c',2.5)}
    if(k=='tree'){const v=tree(o[0]=='s'?B.b:o[0],0);c.scale(1.35,1.35);put(c,v,0,0)}
    if(k=='house'){c.scale(1.3,1.3);el(c,0,2,62,10,'#2e2a5e2e',0);poly(c,[[-50,2],[-52,-34,-40,-48],[40,-48],[52,-34,50,2]],'#f8e6c2',4);poly(c,[[-62,-42],[0,-112,62,-42]],dark?'#a8483f':'#cf6f52',4);poly(c,[[-13,2],[-13,-22],[0,-38,13,-22],[13,2]],'#a5674a',3);el(c,30,-24,8,8,dark?'#f6d465':'#bfe8f5',3)}
    if(k=='dry'){c.scale(1.4,1.4);c.beginPath();for(const q of[-10,0,10]){c.moveTo(0,0);c.quadraticCurveTo(q*.4,-16,q*1.6,-14+Math.abs(q)*.5)}c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=3;c.strokeStyle='#a9874e';c.stroke()}
    if(k=='sprout'){const q=1.3+Math.sin(t*2+x)*.05;c.scale(q,q);c.beginPath();c.moveTo(0,4);c.lineTo(0,-14);sh(c,null,5);poly(c,[[0,-12],[-20,-14,-18,-28],[-2,-28,0,-12]],'#93a83f',2.5);poly(c,[[0,-12],[20,-16,18,-32],[2,-30,0,-12]],'#b3c463',2.5)}
    if(k=='stick'){c.scale(3,3);c.translate(-14,-4);c.rotate(-.12);weapon(c,-1,0)}
    c.restore()}
  c.restore();
  paper(c,w,h);
  if(d.bg=='rain'){c.strokeStyle='#e4f6ffb0';c.lineWidth=2.5;c.beginPath();for(let i=0;i<90;i++){const x=(i*.618%1)*w,y=((i*.377+(rd?t*.9:0))%1)*h;c.moveTo(x,y);c.lineTo(x-5,y+20)}c.stroke()}
  if(d.bg=='raid')for(let i=0;i<16;i++)el(c,(i*.618%1)*w,gy-((i*.37+(rd?t*.12:0))%1)*gy*.8,3,4,'#f0a54a',0)}
// 再生：cards を順に見せ、終わったら done を呼ぶ
let tale=null;
function story(cards,done){tale={l:cards,i:0,done,o:performance.now()};me.rd=1;inp.atk=false;inp.k={};inp.sx=inp.sy=0;$('story').hidden=false;if(mode=='play')paused=true;page();$('st-next').focus({preventScroll:true})}
function page(){const d=tale.l[tale.i];$('st-who').hidden=!d.who;$('st-who').textContent=d.who||'';$('st-tx').textContent=d.tx.replace('{p}',()=>stg(d.st).n);$('st-n').textContent=`${tale.i+1} / ${tale.l.length}`;$('st-next').textContent=tale.i<tale.l.length-1?'つぎへ':'とじる';$('st-next').hidden=!!d.ch;$('st-skip').hidden=!!d.ch;$('st-ch').hidden=!d.ch;if(d.ch)$('st-ch').replaceChildren(...d.ch.map(([n,k])=>{const b=mk('button','btn',n);b.onclick=()=>{if(tale&&performance.now()-tale.o>400)taleEnd(k)};return b}))}
function taleEnd(run){if(!tale)return;const f=tale.done;tale=null;me.rd=0;me.inv=Math.max(me.inv,1);$('story').hidden=true;if(mode=='play')paused=false;document.activeElement?.blur();if(run)f?.(run)}
// スキップしても、選択の場面では必ず止まる
function taleSkip(){if(!tale)return;const i=tale.l.findIndex(d=>d.ch);if(i>=0){tale.i=i;tale.o=performance.now();page()}else taleEnd(true)}
function taleNext(){if(!tale||tale.l[tale.i].ch||performance.now()-tale.o<250)return;if(++tale.i<tale.l.length){if(tale.l[tale.i].ch)tale.o=performance.now();page();SFX.sh()}else taleEnd(true)}
function taleDraw(){if(!tale)return;const v=$('st-cv'),k=Math.min(2,devicePixelRatio||1),w=v.clientWidth,h=v.clientHeight;if(v.width!=Math.round(w*k)||v.height!=Math.round(h*k)){v.width=Math.round(w*k);v.height=Math.round(h*k)}const c=v.getContext('2d');c.setTransform(k,0,0,k,0,0);scene(c,w,h,tale.l[tale.i],performance.now()/1000,Math.max(120,$('st-box').offsetTop-(tale.l[tale.i].who?14:0)))}
// 面の始まりの物語。初めての人だけ、最初に「あらすじ」も見せる
function stageStory(){const first=W.st==0&&!store('op');if(first)store('op',1);story([...(first?STORY.op:[]),...STORY.s[W.st]],()=>bless(()=>{UI.banner(`${W.st+1}面　${stg(W.st).n}`,2.2);if(!store('help'))help(true)}))}
// 全クリの記録
function clears(){try{const r=JSON.parse(store('clear')||'0');return r&&Array.isArray(r.roles)?r:{n:0,best:0,roles:[]}}catch{return{n:0,best:0,roles:[]}}}
// 最短記録は難易度ごと。以前の記録は「ふつう」として扱う
const bestOf=(d,r=clears())=>fin(Array.isArray(r.b)?r.b[d]:d==1?r.best:0);
function addClear(t){const r=clears(),d=DIFF.indexOf(DF()),o=bestOf(d,r),nw=!o||t<o;r.n++;r.b=[0,1,2].map(i=>bestOf(i,r));if(nw)r.b[d]=t;if(!r.roles.includes(me.role))r.roles.push(me.role);store('clear',JSON.stringify(r));ulc=-1;return nw}
function addEnd(k){const r=clears();r.ends=[...new Set([...(Array.isArray(r.ends)?r.ends:[]),k])].filter(k=>ENDS[k]);store('clear',JSON.stringify(r));return r.ends.length}
const mmss=t=>`${Math.floor(t/60)}分${t%60}秒`;
