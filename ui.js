// 画面まわり：タイトル、集合場所、体力表示、もちもの、操作
const $=i=>document.getElementById(i),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const itemCv=it=>{const v=mk('canvas');v.width=v.height=96;icon(v.getContext('2d'),it);return v};
const foodCv=k=>{const v=mk('canvas');v.width=v.height=96;drawIcon(v,c=>{c.scale(2,2);food(c,k)});return v};
let shopOn=false,tab=0,note='',last=null,talkT=0,sel=null,banT=0,cardKey='';
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('uro-'+k);localStorage.setItem('uro-'+k,v)}catch{return null}};
const UI={
 show(){for(const[i,m]of[['title','title'],['lobby','lobby']])$(i).hidden=mode!=m;$('hud').hidden=mode!='play';if(mode!='end')$('end').hidden=true;$('talk').hidden=true;if(mode!='play')blessEnd();if(mode=='title'){taleEnd(false);UI.clear()}if(mode!='play'){UI.bag(false);$('leave').hidden=$('help').hidden=true}
  if(mode=='play'){$('skn').textContent=ROLES[me.role].sk;drawIcon($('b-skill').children[0],c=>skillIcon(c,me.role));$('myname').textContent=me.nm;const c=$('face').getContext('2d');c.clearRect(0,0,112,112);c.save();c.translate(53,142);c.scale(1.72,1.72);rabbit(c,{role:me.role,t:1,nw:1});c.restore();UI.inv()}},
 banner(t,s=1.5,c='#fffaf0'){const b=$('banner');const[h,...l]=t.split('\n');b.replaceChildren(h,...(l.length?[mk('small','',l.join(' '))]:[]));b.style.color=c;b.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>b.classList.remove('on'),s*1000)},
 talk(t,i){$('banner').classList.remove('on');const k=$('talk');k.hidden=false;k.children[0].textContent=ET[t].n;k.children[1].textContent=TALK[t][i];clearTimeout(talkT);talkT=setTimeout(()=>k.hidden=true,4200)},
 card(it,acts,cmp=true){const d=mk('div','item');d.style.setProperty('--rc',RAR[it.r].c);const h=mk('div');h.append(itemCv(it));const n=mk('span');n.append(mk('b','',it.n),`${RAR[it.r].n}・${it.role<0?'共通':ROLES[it.role].n}の${SLOTS[it.slot]}`);h.append(n);d.append(h);
  const u=mk('ul'),o=me.eq[it.slot],mine=it.role===me.role,ks=new Set(Object.keys(it.s));if(cmp&&mine&&o&&o!==it)Object.keys(o.s).forEach(k=>ks.add(k));
  for(const k of ks){const l=mk('li','',STATN[k]),v=it.s[k]||0,b=mk('b','',v?val(k,v):'なし');if(cmp&&mine&&o!==it){const df=v-(o?.s[k]||0);if(df)b.append(mk('span',df>0?'up':'dn',` ${df>0?'▲':'▼'}${Math.abs(df)}`))}l.append(b);u.append(l)}
  if(it.el){const l=mk('li','','属性');l.append(mk('b','',['','火（燃え続ける）','氷（遅くなる）','雷（周りに広がる）'][it.el]));u.append(l)}
  d.append(u);if(it.cu){d.append(mk('p','sp up','◎ '+CURSE[it.cu-1].g),mk('p','sp dn','× '+CURSE[it.cu-1].b))}if(it.sp)d.append(mk('p','sp','★ '+LX[it.sp-1].d));if(it.role>=0&&!mine)d.append(mk('p','no',ROLES[it.role].n+'専用。装備できない'));if(acts.length){const a=mk('div','acts');for(const[t,f,h]of acts){const b=mk('button','btn sm'+(h?' hot':''),t);b.onclick=f;a.append(b)}d.append(a)}return d},
 // 食べものの説明
 food(k,acts){const d=mk('div','item');d.style.setProperty('--rc','#d6f7dc');const h=mk('div'),n=mk('span');n.append(mk('b','',FOOD[k][0]),`体力を${Math.round(FOOD[k][1]*100)}%回復`);h.append(foodCv(k),n);d.append(h,UI.acts(acts));return d},
 acts(l){const a=mk('div','acts');for(const[t,f,hot,off]of l){const b=mk('button','btn sm'+(hot?' hot':''),t);b.disabled=!!off;b.onclick=()=>{f();UI.inv()};a.append(b)}return a},
 inv(){if($('bag').hidden)return;const pick_=(...s)=>()=>{sel=s;note='';UI.inv();if(innerWidth<=640)$('det').scrollIntoView({block:'nearest'})},is=(...s)=>sel&&s.every((v,i)=>sel[i]===v),slot=sel?.[0]=='e'?sel[1]:-1;
  const cell=(it,f,o={})=>{const b=mk('button','cell'+(o.on?' sel':'')+(it&&it.role>=0&&it.role!==me.role?' lock':'')+(o.dim?' dim':''));if(it){b.style.setProperty('--rc',RAR[it.r].c);b.append(itemCv(it));b.setAttribute('aria-label',it.n+(o.tag?'、'+o.tag:''));if(o.fav)b.append(mk('i','fav','★'));if(o.up)b.append(mk('i','upm','▲'))}if(o.tag)b.append(mk('span','tag',o.tag));b.onclick=f;return b};
  const fcell=(k,f,on,tag,dim)=>{const b=mk('button','cell'+(on?' sel':'')+(dim?' dim':''));b.append(foodCv(k),mk('span','tag',tag));b.setAttribute('aria-label',FOOD[k][0]+'、'+tag);b.onclick=f;return b};
  const mc=shopOn===2,buying=shopOn&&tab==0;$('bagt').textContent=mc?'謎の商人':shopOn?'お店':'もちもの';$('tabs').hidden=!shopOn||mc;$('foods').hidden=$('shopf').parentNode.hidden=!!mc;$('mc').hidden=!mc;if(mc)drawBig($('mc').firstElementChild,c=>{c.translate(-4,42);c.scale(.82,.82);merchant(c,1)});[...$('tabs').children].forEach((b,i)=>b.setAttribute('aria-selected',i==tab));$('shopv').hidden=!buying;$('bagv').hidden=buying;for(const i of['b-help','snd','quit'])$(i).hidden=shopOn;
  $('coins').children[1].textContent=me.coin;
  if(mc){$('shopt').textContent='いちかばちかの武器';$('goods').replaceChildren(...mstock().map((it,i)=>{const so=me.bt.includes('m'+W.st+'_'+i);return cell(it,pick_('m',i),{on:is('m',i),tag:so?'売切れ':String(mprice()),dim:so})}))}
  else if(buying){const l=stock();$('shopt').textContent=ROLES[me.role].n+'の装備';$('goods').replaceChildren(...l.map((it,i)=>{const so=me.bt.includes(W.st+'_'+i);return cell(it,pick_('s',i),{on:is('s',i),tag:so?'売切れ':String(buyOf(it)),dim:so,up:!so&&better(it)})}));
   $('shopf').textContent=`持ち歩き ${pouch()} / ${POUCH}`;$('foods').replaceChildren(...FOOD.map((f,k)=>fcell(k,pick_('t',k),is('t',k),String(price(FCOST[k])))))}
  $('eqs').replaceChildren(...me.eq.map((it,i)=>{const b=cell(it,pick_('e',i),{on:is('e',i)});if(!it)b.textContent=SLOTS[i];return b}));
  $('inv').replaceChildren(...Array.from({length:BAG},(_,i)=>{const it=me.bag[i],b=cell(it,it?pick_('b',i):()=>{},{on:it&&is('b',i),fav:it&&me.fav.has(it.seed),up:it&&better(it),dim:it&&slot>=0&&(it.slot!==slot||it.role!==me.role)});if(it)b.ondblclick=()=>equip(i);else b.tabIndex=-1;return b}));$('bagn').textContent=`${me.bag.length} / ${BAG}`;
  const j=junk();$('b-junk').disabled=!j.length;$('b-junk').textContent=j.length?`使えない装備 ${j.length}個を売る（+${j.reduce((a,i)=>a+sellOf(i),0)}）`:'使えない装備はない';$('b-junk').hidden=!shopOn;$('b-sort').disabled=me.bag.length<2;
  $('fdn').textContent=`${pouch()} / ${POUCH}`;const fs=FOOD.map((_,k)=>k).filter(k=>me.fd[k]);$('fds').replaceChildren(...(fs.length?fs.map(k=>fcell(k,pick_('f',k),is('f',k),'×'+me.fd[k])):[mk('p','','店で買うと、ここに入る。')]));
  const d=$('det'),[k,i]=sel||[],full=me.bag.length>=BAG,poor=p=>me.coin<p?`あと${p-me.coin}コイン`:null;let el_=null;
  if(k=='e'&&me.eq[i]){const it=me.eq[i];el_=UI.card(it,[]);if(it.role>=0)el_.append(UI.acts([[full?'かばんがいっぱい':'はずす',()=>unequip(i),0,full]]));const c=me.bag.filter(b=>b.role===me.role&&b.slot===i).length;el_.append(mk('p','hint',c?`付けかえられる装備が${c}個ある。かばんの明るい装備を選ぶ。`:'付けかえられる装備はない。'))}
  if(k=='e'&&!me.eq[i])el_=mk('p','hint',`${SLOTS[i]}は空き。かばんの明るい装備を選ぶと付けられる。`);
  if(k=='b'&&me.bag[i]){const it=me.bag[i],fv=me.fav.has(it.seed);el_=UI.card(it,[]);el_.append(UI.acts([...(it.role===me.role?[['装備する',()=>equip(i),1]]:[]),...(shopOn?[[`売る +${sellOf(it)}`,()=>{sell([it]);sel=null;note=`${it.n}を売った。`},0,fv]]:[]),[fv?'★ 解除':'★ お気に入り',()=>{fv?me.fav.delete(it.seed):me.fav.add(it.seed);save()}],[net.room?'仲間へ置く':'地面に置く',()=>{me.fav.delete(it.seed);toss(i);sel=null}]]));el_.append(mk('p','hint',fv?'お気に入りは売れない。':shopOn?'':`お店で ${sellOf(it)}コインで売れる。`))}
  if(k=='f'&&me.fd[i])el_=UI.food(i,[[me.hp>=S.hp-1?'体力は満タン':'食べる',()=>{eat(i)},1,me.hp>=S.hp-1||me.dn]]);
  if(k=='s'&&stock()[i]){const it=stock()[i],so=me.bt.includes(W.st+'_'+i),p=buyOf(it);el_=UI.card(it,[]);el_.append(UI.acts([[so?'売切れ':full?'かばんがいっぱい':poor(p)||`買う ${p}コイン`,()=>{if(buy(i)){sel=null;note=`${it.n}を買った。`;last=it}},1,so||full||me.coin<p]]))}
  if(k=='m'&&mc){const it=mstock()[i],so=me.bt.includes('m'+W.st+'_'+i),p=mprice();el_=UI.card(it,[]);el_.append(UI.acts([[so?'売切れ':full?'かばんがいっぱい':poor(p)||`買う ${p}コイン`,()=>{if(mbuy(i)){sel=null;note=`${it.n}を買った。どうなっても知らないよ。`;last=it}},1,so||full||me.coin<p]]))}
  if(k=='t'){const p=price(FCOST[i]),fl=pouch()>=POUCH;el_=UI.food(i,[[fl?'もう持てない':poor(p)||`買う ${p}コイン`,()=>{buyFood(i)},1,fl||me.coin<p]])}
  if(el_)d.replaceChildren(el_);else{const p=mk('div','hint');p.append(mk('p','',note||(mc?'武器を選ぶと、強みと弱みが見られる。':buying?'品物を選ぶと、くわしい強さが見られる。':shopOn?'装備を選ぶと、装備・売る・置くができる。':'装備を選ぶと、装備・置くができる。売るのは、ボス前のお店だけ。')));
   if(note&&last&&me.bag.includes(last)&&last.role===me.role)p.append(UI.acts([['すぐ装備する',()=>{equip(me.bag.indexOf(last));note=`${last.n}を装備した。`;last=null},1]]));else if(note&&undo&&!last)p.append(UI.acts([['売るのを取り消す',()=>{note=unsell()?'取り消した。':'取り消せなかった。かばんの空きが足りない。'}]]));
   if(!note)p.append(mk('p','','▲は、今の装備より基本の力が高い印。'));d.replaceChildren(p)}
  const r=[['攻撃力',Math.round(S.pw)],['攻撃回数/秒',S.rate.toFixed(1)],['最大HP',S.hp],['シールド',S.sh],['防御力',S.df],['会心率',S.cr+'%'],['移動速度',(S.mv<0?'':'+')+S.mv+'%'],['HP吸収',S.lc+'%'],['技の短縮',S.cd+'%'],['属性',EL[S.el]||'なし']];$('sum').replaceChildren(...r.flatMap(([a,b])=>[mk('dt','',a),mk('dd','',b)]));
  $('blh').hidden=$('bls').hidden=!me.bl.length;$('bls').replaceChildren(...me.bl.map(i=>{const e=mk('div'),v=mk('canvas'),w=mk('span');v.width=v.height=192;drawBig(v,c=>blessIcon(c,i));e.style.setProperty('--kc',BKIND[BLESS[i].k].c);w.append(mk('b','',BLESS[i].n),BLESS[i].d);e.append(v,w);return e}))},
 bag(on,shop=false){$('bag').hidden=!on;paused=on;shopOn=on&&shop;$('bag').classList.toggle('shop',!!shopOn);$('bag').classList.toggle('mc',shopOn===2);tab=0;note='';last=null;if(on){inp.atk=false;inp.k={};sel=null;$('bag').firstElementChild.scrollTop=0;UI.inv()}},
 clear(){const r=clears(),p=$('t-clear');showDiff(1);p.hidden=!r.n;$('title').classList.toggle('cleared',!!r.n);p.textContent=`★ 全クリ ${r.n}回　見た結末 ${(r.ends||[]).length}／2`;[...$('roles').children].forEach((b,j)=>{const i=ORDER[j],u=unl(),k=j<START+u,nx=j==START+u;b.hidden=!k&&!nx;b.disabled=!k;b.classList.toggle('lock',!k);b.setAttribute('aria-label',k?ROLES[i].n:'まだ選べない。あと1回全クリすると仲間になる');b.children[1].textContent=k?(r.roles.includes(i)?'★':'')+ROLES[i].n:'全クリで解放'});const n=[...$('roles').children].filter(b=>!b.hidden).length;$('roles').dataset.n=n;$('roles').style.setProperty('--n',n)},
 end(win){const u0=unl(),best=win&&addClear(Math.round(W.t));$('endt').textContent=win?'全クリ達成！':'全滅…';const t=Math.round(W.t);$('endp').textContent=`${win?'':W.st+1+'面まで到達。獅子王への道は、まだ続く。'}\n${DF().n}　${mmss(t)}${best?'（最短記録）':''}　倒した敵 ${W.k}匹　拾った装備 ${me.finds}個`;$('endeq').replaceChildren(...me.eq.map((it,i)=>{const b=mk('div','cell');if(it){b.style.setProperty('--rc',RAR[it.r].c);b.append(itemCv(it))}else b.textContent=SLOTS[i];return b}));UI.show();if(win){SFX.leg();story(STORY.end,k=>{const n=addEnd(k);story(STORY[k],()=>{$('endt').textContent=n<2?'全クリ達成！':'完全クリア！';$('endp').textContent=ENDS[k].join('\n')+'\n'+$('endp').textContent.trim()+(n<2?'\nもう一つの結末が残っている。':'\nすべての結末を見た。');const fin_=()=>{$('end').hidden=false;SFX.leg()};unl()>u0?UI.unlock(unl(),fin_):fin_()})})}else{$('end').hidden=false;SFX.dn()}},
 // 全クリで仲間と武器が増えたお知らせ
 unlock(u,done){const i=ORDER[START+u-1],R_=ROLES[i],L=LX[u-1];$('un-n').textContent=R_.n;$('un-d').textContent=`${R_.look}。${R_.atk}`;$('un-w').textContent=`「${L.n}」シリーズ 全${ROLES.length}本`;$('un-e').textContent=L.d;drawIcon($('un-i'),c=>{c.translate(-48,-48);icon(c,{slot:0,role:i,r:4,sp:u})});$('un-c').textContent=u<UMAX?`使えるうさぎ ${START+u} / ${ROLES.length}　次の全クリでまた1人増える`:`使えるうさぎ ${ROLES.length} / ${ROLES.length}　全員そろった！`;
  $('unlock').hidden=false;SFX.leg();unT={i,t:performance.now()};$('un-go').onclick=()=>{$('unlock').hidden=true;unT=null;done()};$('un-go').focus({preventScroll:true})},
 // 拾った物の名前を、画面の端に数秒出す
 got(it,k,s=''){const d=mk('div');d.style.setProperty('--rc',it?RAR[it.r].c:'#d6f7dc');d.append(it?itemCv(it):foodCv(k),mk('b','',it?it.n:FOOD[k][0]),mk('span',s=='▲強い'?'up':'',it?s||(it.role===me.role?'':ROLES[it.role].n+'用'):'を持った'));$('got').append(d);while($('got').children.length>4)$('got').firstChild.remove();setTimeout(()=>d.remove(),2600)},
 evObj(k){const n=W.e.length,a=`あと${n}匹`;return k==1?(W.xa==1?'宝箱を1つ選んで触れる':'番人をたおす　'+a):k==2?(W.xt<FT?`にんじん ${W.xa}本　あと${Math.ceil(FT-W.xt)}秒守る`:`にんじん ${W.xa}本　${a}`):k==3?`${evName(3)}　${a}`:k==4?'賞金首をたおす　'+a:k==5?'大群をたおす　'+a+(W.sp==1?'＋':''):W.sp==2?`つかまえろ　あと${Math.max(0,Math.ceil(TT-W.xt))}秒`:'敵をたおす　'+a},
 tick(){if(mode=='title')$('p2pnote').hidden=!!window.claude?.use;
  if(mode=='end'){const h=isHost();$('endgo').hidden=!h;$('enddiff').hidden=!h;$('endmsg').textContent=h?'':'隊長が「もう一度あそぶ」を押すと再開する'}
  if(mode!='play')showDiff();if(mode=='lobby')lobby();taleDraw();if(mode!='play'||!W)return;
  const pc=(i,v)=>$(i).style.transform=`scaleX(${clamp(v,0,1)})`;pc('hpb',me.hp/S.hp);pc('shb',S.sh?me.sh/S.sh:0);$('hpt').textContent=`${Math.ceil(me.hp)} / ${S.hp}`;$('sht').textContent=S.sh?Math.ceil(me.sh):'なし';
  $('b-skill').lastChild.style.transform=`scaleY(${me.cd/(me.cdm||1)})`;$('b-dodge').lastChild.style.transform=`scaleY(${me.dg})`;
  $('stname').textContent=`${W.st+1}面　${stg(W.st).n}`;$('obj').textContent=(W.ph?`${party().length>1?'全員で':''}中央の巣穴に入る`:W.z==NZ?(W.sp?'ボスをたおす':'店に寄れる。先へ進むとボス'):W.rt<99?'仲間の準備を待っている':W.sp&&W.z<NZ&&evk(W.z)?UI.evObj(evk(W.z)):W.sp?`敵をたおす　あと${W.e.length}${W.sp==1?'匹＋':'匹'}`:`道の先へ進む　${W.z+1} / ${NZ}`)+(me.role==10?`\n動物 ${me.pt.length}匹　`+(me.pt.length<5?`あと${PNEED()-me.pk}匹たおすと増える`:'全員そろった'):'')+`\n復活 のこり${W.lv}回　コイン ${me.coin}`;$('obj').style.whiteSpace='pre-line';
  if(shopOn&&(shopOn===2?!nearM():!shopOpen())){UI.banner(shopOn===2?'商人は隠れてしまった':'店が閉まった',1.2);UI.bag(false)}
  const nm=nearM(),ns=(nm||nearShop())&&!me.near&&$('bag').hidden;$('b-shop').hidden=!ns;if(ns)$('b-shop').textContent=(nm?'謎の商人と話す':'お店に入る')+(inp.touch?'':'　F');
  const fn=pouch();$('b-eat').hidden=!fn;$('b-eat').children[1].textContent=`食べる${fn}`;$('b-eat').style.opacity=me.hp>=S.hp-1?.55:'';
  // 右下のボタンの下に、うさぎ・敵・落とし物があるときは、ボタンをうすくする
  {const l=[me,...W.e,...W.d,...mem.filter(m=>!m.self&&m.inn)].map(o=>[(o.x-cam.x)*cam.s+vw/2,(o.y-cam.y)*cam.s+vh/2,(ET[o.t]?.r||24)*cam.s]);for(const b of $('btns').children){if(b.hidden)continue;const q=b.getBoundingClientRect();b.classList.toggle('thin',l.some(([x,y,r])=>x>q.left-r&&x<q.right+r&&y>q.top-r*.3&&y<q.bottom+r*2))}}
  const b=W.e.find(e=>ET[e.t].boss);$('boss').hidden=!b;if(b){$('bname').textContent=ET[b.t].n;pc('bbar',b.hp/b.mh)}
  const ms=mem.filter(m=>!m.self);while($('mates').children.length>ms.length)$('mates').lastChild.remove();ms.forEach((m,i)=>{let d=$('mates').children[i];if(!d){d=mk('div');d.append(mk('span'),mk('i'));$('mates').append(d)}const p=m.pr;d.firstChild.textContent=String(p.nm||'うさぎ').slice(0,8)+(m.dn?'　たおれた':'');d.lastChild.style.width=clamp(fin(p.hp)/fin(p.mx,1)*100,0,100)+'%'});
  const n=!me.dn&&$('bag').hidden?me.near:null,G_=!n&&!me.dn&&$('bag').hidden&&me.got,full=me.bag.length>=BAG,key=n?n.id+'_'+full+me.eq.map(i=>i?.seed)+(inp.touch?1:0):G_?'g'+G_.it.seed:'';if(key!==cardKey){cardKey=key;const c=$('card');c.hidden=!n&&!G_;if(G_)c.replaceChildren(UI.card(G_.it,[['今すぐ装備'+(inp.touch?'':'　G'),()=>wear(),1]]));if(n){const it=gen(n.seed,n.lv),k=inp.touch?['','']:['　F','　G'],o=me.eq[it.slot];c.replaceChildren(UI.card(it,[full?['満杯。整理する',()=>UI.bag(true),1]:['拾う'+k[0],()=>take(false),1],...(it.role===me.role&&o&&o.role>=0?[['装備'+k[1],()=>take(true)]]:[])]))}}}};
// タイトル
ORDER.forEach((i,j)=>{const r=ROLES[i],b=mk('button');b.type='button';b.setAttribute('role','radio');const v=mk('canvas');v.width=300;v.height=345;b.append(v,mk('span','',r.n));b.onclick=()=>pick(i);b.onkeydown=e=>{const n=START+unl(),d={ArrowRight:1,ArrowLeft:n-1}[e.code];if(d){pick(ORDER[(j+d)%n]);$('roles').children[ORDER.indexOf(me.role)].focus()}};$('roles').append(b)});
function pick(i){if(!isUnl(i))return;me.role=i;store('role',i);[...$('roles').children].forEach((b,j)=>{const k=ORDER[j]==i;b.setAttribute('aria-checked',k);b.tabIndex=k?0:-1});const r=ROLES[i];$('roleinfo').replaceChildren(...[[r.n,r.look],['通常攻撃',r.atk],['技：'+r.sk,r.sd]].map(([a,b])=>{const p=mk('p');p.append(mk('b','',a),b);return p}))}
// お知らせの絵：光の輪、紙ふぶき、はねるうさぎ
let unT=null;
function unDraw(t){const v=$('un-cv'),c=v.getContext('2d'),q=(t-unT.t)/1000;c.clearRect(0,0,600,400);c.save();c.translate(300,365);
  c.save();c.translate(0,-150);if(rd)c.rotate(q*.25);for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(0,0);c.lineTo(-34,-330);c.lineTo(34,-330);c.closePath();c.fillStyle='#ffe08a55';c.fill()}c.restore();
  el(c,0,-150,150,150,'#fff0b8',0);for(let i=0;i<34;i++){const x=((i*.618%1)-.5)*580,y=-380+((q*(60+i%5*22)+i*53)%400);c.save();c.translate(x,rd?y:-380+i*11);c.rotate(q*3+i);rr(c,-6,-4,12,8,2,['#ff9f7a','#8ed9a8','#86bdf5','#ff9fcb','#ffd66b'][i%5],2);c.restore()}
  const pop=Math.min(1,q*2.2),z=4.1*(rd?1+Math.sin(Math.min(1,q*1.4)*Math.PI)*.12:1)*pop;c.translate(-10,-(rd?Math.abs(Math.sin(q*4))*16:0));c.scale(z,z);rabbit(c,{role:unT.i,t:q,face:1,joy:1,wp:1,ang:-.6,eq:[4+ordU(unT.i),-1,-1,-1,-1]});c.restore()}
function hero(v,o,dark){const c=v.getContext('2d');c.clearRect(0,0,v.width,v.height);c.save();c.translate(v.width*.45,v.height*.93);c.scale(3.2,3.2);rabbit(c,o);if(o.role==10&&!dark){c.translate(-26,2);c.scale(.95,.95);pet(c,0,{t:o.t,mv:o.mv,face:1})}c.restore();if(dark){c.save();c.globalCompositeOperation='source-atop';c.fillStyle='#4a4386';c.fillRect(0,0,v.width,v.height);c.restore();c.save();c.translate(150,215);c.font='90px "Mochiy Pop One",sans-serif';c.textAlign='center';c.lineWidth=14;c.lineJoin='round';c.strokeStyle=INK;c.strokeText('？',0,0);c.fillStyle='#ffe08a';c.fillText('？',0,0);c.restore()}}
function toTitle(m=''){unT=null;$('unlock').hidden=true;mode='title';W=null;UI.show();$('msg').textContent=m}
function setName(){me.nm=$('nick').value.trim().slice(0,8)||'うさぎ';store('nick',$('nick').value.trim())}
$('solo').onclick=()=>{audio();setName();leaveRoom();members();newRun()};
$('coop').onclick=async()=>{audio();setName();const w=$('room-word').value.trim();if(!w){$('msg').textContent='合言葉を入力する。仲間と同じ言葉にすると集まれる。';$('room-word').focus();return}
  $('coop').disabled=$('solo').disabled=true;$('msg').textContent='集合場所へ移動中…';try{W=null;await joinRoom(w);mode='lobby';$('lobword').textContent=w;UI.show();$('msg').textContent=''}catch(e){$('msg').textContent=/[ぁ-ん]/.test(e.message)?e.message:'つながらなかった。少し待ってからもう一度押す。'}$('coop').disabled=$('solo').disabled=false};
$('room-word').onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing)$('coop').click()};
// 集合場所
for(let i=0;i<3;i++){const d=mk('div'),v=mk('canvas');v.width=300;v.height=345;d.append(v,mk('span'),mk('small'));$('seats').append(d)}
// 難易度の切りかえ。トップ・集合場所・結果の画面で共通。みんなで遊ぶときは隊長の選んだものになる
for(const g of document.querySelectorAll('.diff')){DIFF.forEach((d,i)=>{const b=mk('button','btn sm',d.n);b.setAttribute('role','radio');b.onclick=()=>setDiff(i);b.onkeydown=e=>{const v={ArrowRight:1,ArrowDown:1,ArrowLeft:2,ArrowUp:2}[e.key];if(v){e.preventDefault();e.stopPropagation();const j=(i+v)%3;setDiff(j);g.children[j].focus()}};g.append(b)});g.append(mk('small'))}
function setDiff(i){diff=i;store('diff',i);showDiff()}
let dfKey='';
function showDiff(f){const lead=!net.room||isHost(),v=lead?diff:clamp(Math.floor(fin(mem[0]?.pr.df,1)),0,2),k=v+'_'+lead;if(k===dfKey&&!f)return;dfKey=k;const t=bestOf(v);
  for(const g of document.querySelectorAll('.diff'))[...g.children].forEach((b,i)=>{if(i>2){b.textContent=DIFF[v].d+(t?`　★ 最短 ${mmss(t)}`:'')+(lead?'':'（隊長が選ぶ）');return}b.setAttribute('aria-checked',i==v);b.tabIndex=i==v?0:-1;b.disabled=!lead&&i!=v})}
function lobby(){[...$('seats').children].forEach((d,i)=>{const m=mem[i],p=m?.pr,ro=clamp(Math.floor(fin(p?.ro)),0,ROLES.length-1);d.className=m?'':'empty';hero(d.children[0],{role:m?ro:i,t:performance.now()/1000+i,face:1,nw:!m});d.children[1].textContent=m?String(p.nm||'うさぎ').slice(0,8)+(m.self?'（自分）':''):'あき';d.children[2].textContent=m?ROLES[ro].n+(i?'':'・隊長'):'　'});
  $('lobgo').hidden=!isHost();$('lobmsg').textContent=isHost()?(mem.length>1?`${mem.length}人そろった。出発後も途中から参加できる。`:'仲間を待っている。ひとりでも出発できる。'):'隊長が出発するのを待っている。'}
$('lobback').onclick=()=>{leaveRoom();toTitle()};$('lobgo').onclick=()=>{audio();if(isHost())newRun()};
$('endgo').onclick=()=>{if(isHost())newRun()};$('endback').onclick=()=>{leaveRoom();toTitle()};
const enterShop=()=>{if(nearM())UI.bag(true,2);else if(nearShop())UI.bag(true,true)};$('b-shop').onclick=enterShop;$('t-dex').onclick=()=>{audio();dexOpen(true)};$('dx-x').onclick=()=>dexOpen(false);[...$('tabs').children].forEach((b,i)=>b.onclick=()=>{tab=i;sel=null;note='';last=null;UI.inv()});
$('b-sort').onclick=()=>{sortBag();sel=null;UI.inv()};$('b-junk').onclick=()=>{const j=junk();sell(j);sel=null;last=null;note=`${j.length}個を売った。+${undo.v}コイン`;UI.inv()};drawIcon($('coins').children[0],ICONS.coin);drawIcon($('b-eat').children[0],ICONS.eat);
$('bagx').onclick=()=>UI.bag(false);
// 音の切りかえ：BGMと効果音 → 効果音だけ → なし。選んだものは次回も使う
let sndM=0;const sndBtn=()=>['snd','t-snd'].map($);
function setSnd(i){sndM=i;muted=i==2;store('snd',i);for(const b of sndBtn()){b.textContent='♪ '+['音あり','BGMなし','音なし'][i];b.setAttribute('aria-label','音の切りかえ。今は'+['BGMと効果音','効果音だけ','音なし'][i])}}
for(const b of sndBtn())b.onclick=()=>{audio();setSnd((sndM+1)%3)};setSnd(clamp(parseInt(store('snd')||0)||0,0,2));
// 音は画面に触れた後でないと鳴らせない決まりのため、最初の操作で始める。別のタブへ移ったら止める
for(const t of['pointerup','touchend','keydown'])addEventListener(t,()=>{if(!document.hidden)audio()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else audio()});
// 操作方法の案内。使っている機器（マウスか指か）に合わせて内容を変える
const gauge=(c,k,f)=>{rr(c,-40,-11,80,22,7,'#5a5388',4);rr(c,-37,-8,74*f,16,4,k,0);rr(c,-40,-11,80,22,7,null,4)};
const HELP=[['移動','W A S D ／ 矢印キー','画面の左側をなぞる',c=>{c.translate(-4,44);c.scale(1.25,1.25);rabbit(c,{role:me.role,t:1,nw:1})}],
 ['攻撃','左クリックを長押し','「攻撃」ボタンを長押し',c=>{c.rotate(-.78);c.scale(1.5,1.5);c.translate(-22,0);weapon(c,-1,0)},'マウスの方向へ攻撃する。Jキーなら近くの敵を自動で狙う','近くの敵を自動で狙う'],
 ['技','E ／ 右クリック','「攻撃」の上のボタン',c=>skillIcon(c,me.role),()=>`${ROLES[me.role].sk}：${ROLES[me.role].sd}`],
 ['回避','Space','「回避」ボタン',c=>ICONS.dodge(c),'一瞬だけ攻撃を受けない'],
 ['装備を拾う','近づくだけ','近づくだけ',c=>{c.translate(-48,-48);iconRaw(c,{slot:1,role:0,r:2})},'強い装備を拾うと、Gキーですぐ装備できる','強い装備を拾うと「今すぐ装備」が出る'],
 ['回復','食べものに触れる','食べものに触れる',c=>{c.scale(2,2);food(c,4)},()=>'満タンのときは持ち歩く。使うときは'+(inp.touch?'「食べる」':'Qキー')],
 ['赤いゲージ','体力','体力',c=>gauge(c,'#ee5f7c',.8),'なくなると倒れる。食べもので回復する'],
 ['青いゲージ','シールド','シールド',c=>gauge(c,'#58b4e8',.6),'体力より先に減り、攻撃を受けなければ戻る。「守り」の装備で付く'],
 ['持ち物','B','「もちもの」ボタン',c=>ICONS.bag(c),'装備の付けかえ、整理ができる'],
 ['お店','屋台の前で F','屋台の前で「お店に入る」',c=>ICONS.shop(c),'1面に1つ、ボスの手前。売り買いはここだけ']];
function help(on){if(on){UI.bag(false);const t=inp.touch;$('helpl').replaceChildren(...HELP.map(([n,pc,sp,f,d,ds])=>{const e=mk('div'),v=mk('canvas'),x=mk('div'),y=t&&ds||d;v.width=v.height=96;drawIcon(v,f);x.append(mk('span','',n),mk('b','',t?sp:pc));if(y)x.append(mk('small','',typeof y=='function'?y():y));e.append(v,x);return e}));store('help',1)}
  $('help').hidden=!on;paused=on&&mode=='play';inp.atk=false;inp.k={};on?$('helpx').focus({preventScroll:true}):document.activeElement?.blur()}
$('t-story').onclick=()=>{audio();story(STORY.op)};$('st-next').onclick=taleNext;$('st-cv').onclick=taleNext;$('st-skip').onclick=taleSkip;
$('t-help').onclick=$('b-help').onclick=()=>help(true);$('helpx').onclick=()=>help(false);
// トップに戻る前の確認
function askLeave(on){if(on)UI.bag(false);$('leave').hidden=!on;paused=on;inp.atk=false;inp.k={};if(on){$('leavep').textContent=net.room?'集めた装備は消える。仲間はそのまま遊び続けられる。':'集めた装備と進みぐあいは消える。';$('leaveno').focus()}}
$('quit').onclick=$('b-home').onclick=()=>askLeave(true);$('leaveno').onclick=()=>{askLeave(false);document.activeElement?.blur()};$('leaveyes').onclick=()=>{leaveRoom();toTitle()};
// 操作：キーボード
addEventListener('keydown',e=>{if(blT){const i=['1','2','3'].indexOf(e.key);if(i>=0&&!e.repeat)blessTake(i);const d={ArrowRight:1,ArrowLeft:2}[e.code];if(d){e.preventDefault();const l=[...$('bl-l').children],j=l.indexOf(document.activeElement);l[j<0?0:(j+d)%3].focus()}return}if(!$('dex').hidden){if(e.code=='Escape')dexOpen(false);return}if(tale){if(e.code=='Escape')taleSkip();else if(!tale.l[tale.i].ch&&(e.code=='Space'||e.code=='Enter')&&!e.repeat&&e.target.id!='st-skip'){e.preventDefault();taleNext()}return}if(!$('help').hidden){if(e.code=='Escape')help(false);return}if(mode!='play'||e.target.tagName=='INPUT')return;audio();if(!$('leave').hidden){if(e.code=='Escape')askLeave(false);return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)&&$('bag').hidden)e.preventDefault();inp.k[e.code]=true;if(e.repeat)return;
  if(e.code=='KeyB'||e.code=='KeyI'||(e.code=='Escape'&&!$('bag').hidden)){UI.bag($('bag').hidden);return}if(paused)return;
  if(e.code=='Space')doDodge();if(e.code=='KeyE'||e.code=='KeyK')doSkill();if(e.code=='KeyF'){if(me.near)take(false);else enterShop()}if(e.code=='KeyQ')eat();if(e.code=='KeyG')me.near?take(true):wear();if(e.code=='KeyJ')inp.mouse=false});
addEventListener('keyup',e=>{inp.k[e.code]=false});addEventListener('blur',()=>{inp.k={};inp.atk=false});
// 操作：マウスと指
let sid=null,s0=[0,0];const touchOn=v=>{if(inp.touch!==v){inp.touch=v;document.body.classList.toggle('touch',v)}};touchOn(matchMedia('(pointer:coarse)').matches);
cv.addEventListener('pointerdown',e=>{audio();document.activeElement?.blur();if(mode!='play')return;if(e.pointerType=='mouse'){touchOn(false);inp.mouse=true;inp.mx=e.clientX;inp.my=e.clientY;if(e.button==2)doSkill();else inp.atk=true;return}
  touchOn(true);if(sid===null&&e.clientX<vw*.6){sid=e.pointerId;s0=[e.clientX,e.clientY];cv.setPointerCapture(sid);inp.pad=[...s0,0,0]}});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){inp.mx=e.clientX;inp.my=e.clientY;if(mode=='play'&&(e.movementX||e.movementY))inp.mouse=true;return}if(e.pointerId===sid){let x=e.clientX-s0[0],y=e.clientY-s0[1];const l=Math.hypot(x,y),m=Math.min(l,46);if(l){x=x/l*m;y=y/l*m}inp.sx=m>8?x/46:0;inp.sy=m>8?y/46:0;inp.pad=[...s0,x,y]}});
const up=e=>{if(e.pointerType=='mouse')inp.atk=false;if(e.pointerId===sid){sid=null;inp.sx=inp.sy=0;inp.pad=null}};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>{if(mode=='play')e.preventDefault()});
$('b-skill').onpointerdown=doSkill;$('b-dodge').onpointerdown=doDodge;$('b-eat').onpointerdown=()=>eat();$('b-bag').onclick=()=>{$('b-bag').blur();UI.bag(true)};
$('b-atk').onpointerdown=e=>{inp.atk=true;$('b-atk').setPointerCapture(e.pointerId)};for(const k of['pointerup','pointercancel'])$('b-atk').addEventListener(k,()=>inp.atk=false);
for(const b of document.querySelectorAll('.rb')){b.tabIndex=-1;b.addEventListener('mouseup',()=>b.blur())}
drawIcon($('b-bag').children[0],ICONS.bag);drawIcon($('b-home').children[0],ICONS.home);drawIcon($('b-dodge').children[0],ICONS.dodge);drawIcon($('b-atk').children[0],c=>{c.rotate(-.78);c.scale(1.5,1.5);c.translate(-22,0);weapon(c,0,0)});
// 起動
diff=clamp(parseInt(store('diff')??1),0,2);if(!(diff>=0))diff=1;$('nick').value=store('nick')||'';me.nm=$('nick').value||'うさぎ';{const i=parseInt(store('role')||0)||0;pick(ORDER.includes(i)&&isUnl(i)?i:0)}calc();UI.show();
let lt=performance.now();
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-lt)/1000);lt=t;if(dt<=0)return;step(dt);draw();UI.tick();music();if(unT)unDraw(t);if(mode=='title')[...$('roles').children].forEach((b,j)=>{const i=ORDER[j];b.hidden||hero(b.children[0],{role:i,t:t/1000+j*.4,mv:i==me.role&&rd,face:1,ang:-.35,nw:b.disabled},b.disabled)})}
requestAnimationFrame(frame);
// 別のタブを見ている間も、隊長の画面が止まらないようにする
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));w.onmessage=()=>{if(!document.hidden||!net.room)return;const t=performance.now(),dt=Math.min(.05,(t-lt)/1000);lt=t;if(dt>0)step(dt)}}catch{}
