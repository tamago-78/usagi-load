// 画面まわり：タイトル、集合場所、体力表示、もちもの、操作
const $=i=>document.getElementById(i),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const itemCv=it=>{const v=mk('canvas');v.width=v.height=96;icon(v.getContext('2d'),it);return v};
let talkT=0,sel=null,banT=0,cardKey='';
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('uro-'+k);localStorage.setItem('uro-'+k,v)}catch{return null}};
const UI={
 show(){for(const[i,m]of[['title','title'],['lobby','lobby']])$(i).hidden=mode!=m;$('hud').hidden=mode!='play';if(mode!='end')$('end').hidden=true;$('talk').hidden=true;if(mode=='title'){taleEnd(false);UI.clear()}if(mode!='play'){UI.bag(false);$('leave').hidden=$('help').hidden=true}
  if(mode=='play'){$('skn').textContent=ROLES[me.role].sk;drawIcon($('b-skill').children[0],c=>skillIcon(c,me.role));$('myname').textContent=me.nm;const c=$('face').getContext('2d');c.clearRect(0,0,112,112);c.save();c.translate(53,142);c.scale(1.72,1.72);rabbit(c,{role:me.role,t:1,nw:1});c.restore();UI.inv()}},
 banner(t,s=1.5,c='#fffaf0'){const b=$('banner');b.textContent=t;b.style.color=c;b.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>b.classList.remove('on'),s*1000)},
 talk(t,i){$('banner').classList.remove('on');const k=$('talk');k.hidden=false;k.children[0].textContent=ET[t].n;k.children[1].textContent=TALK[t][i];clearTimeout(talkT);talkT=setTimeout(()=>k.hidden=true,4200)},
 card(it,acts,cmp=true){const d=mk('div','item');d.style.setProperty('--rc',RAR[it.r].c);const h=mk('div');h.append(itemCv(it));const n=mk('span');n.append(mk('b','',it.n),`${RAR[it.r].n}・${it.role<0?'共通':ROLES[it.role].n}の${SLOTS[it.slot]}`);h.append(n);d.append(h);
  const u=mk('ul'),o=me.eq[it.slot],mine=it.role===me.role,ks=new Set(Object.keys(it.s));if(cmp&&mine&&o&&o!==it)Object.keys(o.s).forEach(k=>ks.add(k));
  for(const k of ks){const l=mk('li','',STATN[k]),v=it.s[k]||0,b=mk('b','',v?val(k,v):'なし');if(cmp&&mine&&o!==it){const df=v-(o?.s[k]||0);if(df)b.append(mk('span',df>0?'up':'dn',` ${df>0?'▲':'▼'}${Math.abs(df)}`))}l.append(b);u.append(l)}
  if(it.el){const l=mk('li','','属性');l.append(mk('b','',['','火（燃え続ける）','氷（遅くなる）','雷（周りに広がる）'][it.el]));u.append(l)}
  d.append(u);if(it.role>=0&&!mine)d.append(mk('p','no',ROLES[it.role].n+'専用。装備できない'));if(acts.length){const a=mk('div','acts');for(const[t,f,h]of acts){const b=mk('button','btn sm'+(h?' hot':''),t);b.onclick=f;a.append(b)}d.append(a)}return d},
 inv(){if($('bag').hidden)return;const cell=(it,f,on)=>{const b=mk('button','cell'+(on?' sel':'')+(it&&it.role>=0&&it.role!==me.role?' lock':''));if(it){b.style.setProperty('--rc',RAR[it.r].c);b.append(itemCv(it));b.setAttribute('aria-label',it.n)}b.onclick=f;return b};
  $('eqs').replaceChildren(...me.eq.map((it,i)=>{const b=cell(it,()=>{sel=['e',i];UI.inv()},sel?.[0]=='e'&&sel[1]==i);if(!it)b.textContent=SLOTS[i];return b}));
  $('inv').replaceChildren(...Array.from({length:BAG},(_,i)=>cell(me.bag[i],()=>{sel=['b',i];UI.inv()},sel?.[0]=='b'&&sel[1]==i)));$('bagn').textContent=`${me.bag.length} / ${BAG}`;
  const it=sel&&(sel[0]=='e'?me.eq:me.bag)[sel[1]],d=$('det');if(it){const i=sel[1];d.replaceChildren(UI.card(it,sel[0]=='e'?[]:[...(it.role===me.role?[['装備する',()=>{equip(i)},1]]:[]),[net.room?'置く（仲間へ）':'置く',()=>{toss(i)}]]))}else d.textContent='装備を選ぶと、くわしい強さが見られる。';
  const r=[['攻撃力',Math.round(S.pw)],['攻撃回数/秒',S.rate.toFixed(1)],['最大HP',S.hp],['シールド',S.sh],['防御力',S.df],['会心率',S.cr+'%'],['移動速度','+'+S.mv+'%'],['HP吸収',S.lc+'%'],['技の短縮',S.cd+'%'],['属性',EL[S.el]||'なし']];$('sum').replaceChildren(...r.flatMap(([a,b])=>[mk('dt','',a),mk('dd','',b)]))},
 bag(on){$('bag').hidden=!on;paused=on;if(on){inp.atk=false;sel=null;UI.inv()}},
 clear(){const r=clears(),p=$('t-clear');p.hidden=!r.n;$('title').classList.toggle('cleared',!!r.n);p.textContent=`★ 全クリ ${r.n}回　最短 ${mmss(r.best)}　見た結末 ${(r.ends||[]).length}／2`;[...$('roles').children].forEach((b,i)=>b.children[1].textContent=(r.roles.includes(i)?'★':'')+ROLES[i].n)},
 end(win){const best=win&&addClear(Math.round(W.t));$('endt').textContent=win?'全クリ達成！':'全滅…';const t=Math.round(W.t);$('endp').textContent=`${win?'':W.st+1+'面まで到達。獅子王への道は、まだ続く。'}\n${mmss(t)}${best?'（最短記録）':''}　倒した敵 ${W.k}匹　拾った装備 ${me.finds}個`;$('endeq').replaceChildren(...me.eq.map((it,i)=>{const b=mk('div','cell');if(it){b.style.setProperty('--rc',RAR[it.r].c);b.append(itemCv(it))}else b.textContent=SLOTS[i];return b}));UI.show();if(win){SFX.leg();story(STORY.end,k=>{const n=addEnd(k);story(STORY[k],()=>{$('endt').textContent=n<2?'全クリ達成！':'完全クリア！';$('endp').textContent=ENDS[k].join('\n')+'\n'+$('endp').textContent.trim()+(n<2?'\nもう一つの結末が残っている。':'\nすべての結末を見た。');$('end').hidden=false;SFX.leg()})})}else{$('end').hidden=false;SFX.dn()}},
 tick(){if(mode=='title')$('p2pnote').hidden=!!window.claude?.use;
  if(mode=='end'){const h=isHost();$('endgo').hidden=!h;$('endmsg').textContent=h?'':'隊長が「もう一度あそぶ」を押すと再開する'}
  if(mode=='lobby')lobby();taleDraw();if(mode!='play'||!W)return;
  const pc=(i,v)=>$(i).style.transform=`scaleX(${clamp(v,0,1)})`;pc('hpb',me.hp/S.hp);pc('shb',S.sh?me.sh/S.sh:0);$('hpt').textContent=`${Math.ceil(me.hp)} / ${S.hp}`;$('sht').textContent=S.sh?Math.ceil(me.sh):'';
  $('b-skill').lastChild.style.transform=`scaleY(${me.cd/(me.cdm||1)})`;$('b-dodge').lastChild.style.transform=`scaleY(${me.dg})`;
  $('stname').textContent=`${W.st+1}面　${STAGES[W.st].n}`;$('obj').textContent=(W.ph?`${party().length>1?'全員で':''}中央の巣穴に入る`:W.z==3?(W.sp?'ボスをたおす':'道の先へ進む'):W.rt<99?'仲間が物語を読んでいる':W.sp?`敵をたおす　あと${W.e.length}${W.sp==1?'匹＋':'匹'}`:'道の先へ進む')+`\n復活 のこり${W.lv}回`;$('obj').style.whiteSpace='pre-line';
  const b=W.e.find(e=>ET[e.t].boss);$('boss').hidden=!b;if(b){$('bname').textContent=ET[b.t].n;pc('bbar',b.hp/b.mh)}
  const ms=mem.filter(m=>!m.self);while($('mates').children.length>ms.length)$('mates').lastChild.remove();ms.forEach((m,i)=>{let d=$('mates').children[i];if(!d){d=mk('div');d.append(mk('span'),mk('i'));$('mates').append(d)}const p=m.pr;d.firstChild.textContent=String(p.nm||'うさぎ').slice(0,8)+(m.dn?'　たおれた':'');d.lastChild.style.width=clamp(fin(p.hp)/fin(p.mx,1)*100,0,100)+'%'});
  const n=!me.dn&&$('bag').hidden?me.near:null,key=n?n.id+'_'+me.eq.map(i=>i?.seed)+(inp.touch?1:0):'';if(key!==cardKey){cardKey=key;const c=$('card');c.hidden=!n;if(n){const it=gen(n.seed,n.lv),k=inp.touch?['','']:['　F','　G'],o=me.eq[it.slot];c.replaceChildren(UI.card(it,[['拾う'+k[0],()=>take(false),1],...(it.role===me.role&&o&&o.role>=0?[['装備'+k[1],()=>take(true)]]:[])]))}}}};
// タイトル
ROLES.forEach((r,i)=>{const b=mk('button');b.type='button';b.setAttribute('role','radio');const v=mk('canvas');v.width=300;v.height=345;b.append(v,mk('span','',r.n));b.onclick=()=>pick(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:4}[e.code];if(d){pick((i+d)%5);$('roles').children[me.role].focus()}};$('roles').append(b)});
function pick(i){me.role=i;store('role',i);[...$('roles').children].forEach((b,j)=>{b.setAttribute('aria-checked',i==j);b.tabIndex=i==j?0:-1});const r=ROLES[i];$('roleinfo').replaceChildren(...[[r.n,r.look],['通常攻撃',r.atk],['技：'+r.sk,r.sd]].map(([a,b])=>{const p=mk('p');p.append(mk('b','',a),b);return p}))}
function hero(v,o){const c=v.getContext('2d');c.clearRect(0,0,v.width,v.height);c.save();c.translate(v.width*.45,v.height*.93);c.scale(3.2,3.2);rabbit(c,o);c.restore()}
function toTitle(m=''){mode='title';W=null;UI.show();$('msg').textContent=m}
function setName(){me.nm=$('nick').value.trim().slice(0,8)||'うさぎ';store('nick',$('nick').value.trim())}
$('solo').onclick=()=>{audio();setName();leaveRoom();members();newRun()};
$('coop').onclick=async()=>{audio();setName();const w=$('room-word').value.trim();if(!w){$('msg').textContent='合言葉を入力する。仲間と同じ言葉にすると集まれる。';$('room-word').focus();return}
  $('coop').disabled=$('solo').disabled=true;$('msg').textContent='集合場所へ移動中…';try{W=null;await joinRoom(w);mode='lobby';$('lobword').textContent=w;UI.show();$('msg').textContent=''}catch(e){$('msg').textContent=/[ぁ-ん]/.test(e.message)?e.message:'つながらなかった。少し待ってからもう一度押す。'}$('coop').disabled=$('solo').disabled=false};
$('room-word').onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing)$('coop').click()};
// 集合場所
for(let i=0;i<3;i++){const d=mk('div'),v=mk('canvas');v.width=300;v.height=345;d.append(v,mk('span'),mk('small'));$('seats').append(d)}
function lobby(){[...$('seats').children].forEach((d,i)=>{const m=mem[i],p=m?.pr,ro=clamp(Math.floor(fin(p?.ro)),0,4);d.className=m?'':'empty';hero(d.children[0],{role:m?ro:i,t:performance.now()/1000+i,face:1,nw:!m});d.children[1].textContent=m?String(p.nm||'うさぎ').slice(0,8)+(m.self?'（自分）':''):'あき';d.children[2].textContent=m?ROLES[ro].n+(i?'':'・隊長'):'　'});
  $('lobgo').hidden=!isHost();$('lobmsg').textContent=isHost()?(mem.length>1?`${mem.length}人そろった。出発後も途中から参加できる。`:'仲間を待っている。ひとりでも出発できる。'):'隊長が出発するのを待っている。'}
$('lobback').onclick=()=>{leaveRoom();toTitle()};$('lobgo').onclick=()=>{audio();if(isHost())newRun()};
$('endgo').onclick=()=>{if(isHost())newRun()};$('endback').onclick=()=>{leaveRoom();toTitle()};
$('bagx').onclick=()=>UI.bag(false);$('snd').onclick=()=>{muted=!muted;$('snd').textContent=muted?'音を出す':'音を消す'};
// 操作方法の案内。使っている機器（マウスか指か）に合わせて内容を変える
const HELP=[['移動','W A S D ／ 矢印キー','画面の左側をなぞる',c=>{c.translate(-4,44);c.scale(1.25,1.25);rabbit(c,{role:me.role,t:1,nw:1})}],
 ['攻撃','左クリックを長押し','「攻撃」ボタンを長押し',c=>{c.rotate(-.78);c.scale(1.5,1.5);c.translate(-22,0);weapon(c,-1,0)},'マウスの方向へ攻撃する。Jキーなら近くの敵を自動で狙う','近くの敵を自動で狙う'],
 ['技','E ／ 右クリック','「攻撃」の上のボタン',c=>skillIcon(c,me.role),()=>`${ROLES[me.role].sk}：${ROLES[me.role].sd}`],
 ['回避','Space','「回避」ボタン',c=>ICONS.dodge(c),'一瞬だけ攻撃を受けない'],
 ['装備を拾う','近づいて F','近づいて「拾う」を押す',c=>{c.translate(-48,-48);iconRaw(c,{slot:1,role:0,r:2})},'Gキーで拾ってすぐ装備','「装備」で拾ってすぐ装備'],
 ['回復','食べものに触れる','食べものに触れる',c=>{c.scale(2,2);food(c,4)},'体力が減っているときに自動で食べる']];
function help(on){if(on){UI.bag(false);const t=inp.touch;$('helpl').replaceChildren(...HELP.map(([n,pc,sp,f,d,ds])=>{const e=mk('div'),v=mk('canvas'),x=mk('div'),y=t&&ds||d;v.width=v.height=96;drawIcon(v,f);x.append(mk('span','',n),mk('b','',t?sp:pc));if(y)x.append(mk('small','',typeof y=='function'?y():y));e.append(v,x);return e}));store('help',1)}
  $('help').hidden=!on;paused=on&&mode=='play';inp.atk=false;inp.k={};on?$('helpx').focus({preventScroll:true}):document.activeElement?.blur()}
$('t-story').onclick=()=>{audio();story(STORY.op)};$('st-next').onclick=taleNext;$('st-cv').onclick=taleNext;$('st-skip').onclick=taleSkip;
$('t-help').onclick=$('b-help').onclick=()=>help(true);$('helpx').onclick=()=>help(false);
// トップに戻る前の確認
function askLeave(on){if(on)UI.bag(false);$('leave').hidden=!on;paused=on;inp.atk=false;inp.k={};if(on){$('leavep').textContent=net.room?'集めた装備は消える。仲間はそのまま遊び続けられる。':'集めた装備と進みぐあいは消える。';$('leaveno').focus()}}
$('quit').onclick=$('b-home').onclick=()=>askLeave(true);$('leaveno').onclick=()=>{askLeave(false);document.activeElement?.blur()};$('leaveyes').onclick=()=>{leaveRoom();toTitle()};
// 操作：キーボード
addEventListener('keydown',e=>{if(tale){if(e.code=='Escape')taleSkip();else if(!tale.l[tale.i].ch&&(e.code=='Space'||e.code=='Enter')&&!e.repeat&&e.target.id!='st-skip'){e.preventDefault();taleNext()}return}if(!$('help').hidden){if(e.code=='Escape')help(false);return}if(mode!='play'||e.target.tagName=='INPUT')return;audio();if(!$('leave').hidden){if(e.code=='Escape')askLeave(false);return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)&&$('bag').hidden)e.preventDefault();inp.k[e.code]=true;if(e.repeat)return;
  if(e.code=='KeyB'||e.code=='KeyI'||(e.code=='Escape'&&!$('bag').hidden)){UI.bag($('bag').hidden);return}if(paused)return;
  if(e.code=='Space')doDodge();if(e.code=='KeyE'||e.code=='KeyK')doSkill();if(e.code=='KeyF')take(false);if(e.code=='KeyG')take(true);if(e.code=='KeyJ')inp.mouse=false});
addEventListener('keyup',e=>{inp.k[e.code]=false});addEventListener('blur',()=>{inp.k={};inp.atk=false});
// 操作：マウスと指
let sid=null,s0=[0,0];const touchOn=v=>{if(inp.touch!==v){inp.touch=v;document.body.classList.toggle('touch',v)}};touchOn(matchMedia('(pointer:coarse)').matches);
cv.addEventListener('pointerdown',e=>{audio();document.activeElement?.blur();if(mode!='play')return;if(e.pointerType=='mouse'){touchOn(false);inp.mouse=true;inp.mx=e.clientX;inp.my=e.clientY;if(e.button==2)doSkill();else inp.atk=true;return}
  touchOn(true);if(sid===null&&e.clientX<vw*.6){sid=e.pointerId;s0=[e.clientX,e.clientY];cv.setPointerCapture(sid);const s=$('stick');s.hidden=false;s.style.left=s0[0]+'px';s.style.top=s0[1]+'px';s.firstChild.style.transform=''}});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){inp.mx=e.clientX;inp.my=e.clientY;if(mode=='play'&&(e.movementX||e.movementY))inp.mouse=true;return}if(e.pointerId===sid){let x=e.clientX-s0[0],y=e.clientY-s0[1];const l=Math.hypot(x,y),m=Math.min(l,46);if(l){x=x/l*m;y=y/l*m}inp.sx=m>8?x/46:0;inp.sy=m>8?y/46:0;$('stick').firstChild.style.transform=`translate(${x}px,${y}px)`}});
const up=e=>{if(e.pointerType=='mouse')inp.atk=false;if(e.pointerId===sid){sid=null;inp.sx=inp.sy=0;$('stick').hidden=true}};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>{if(mode=='play')e.preventDefault()});
$('b-skill').onpointerdown=doSkill;$('b-dodge').onpointerdown=doDodge;$('b-bag').onclick=()=>{$('b-bag').blur();UI.bag(true)};
$('b-atk').onpointerdown=e=>{inp.atk=true;$('b-atk').setPointerCapture(e.pointerId)};for(const k of['pointerup','pointercancel'])$('b-atk').addEventListener(k,()=>inp.atk=false);
for(const b of document.querySelectorAll('.rb')){b.tabIndex=-1;b.addEventListener('mouseup',()=>b.blur())}
drawIcon($('b-bag').children[0],ICONS.bag);drawIcon($('b-home').children[0],ICONS.home);drawIcon($('b-dodge').children[0],ICONS.dodge);drawIcon($('b-atk').children[0],c=>{c.rotate(-.78);c.scale(1.5,1.5);c.translate(-22,0);weapon(c,0,0)});
// 起動
$('nick').value=store('nick')||'';me.nm=$('nick').value||'うさぎ';pick(clamp(parseInt(store('role')||0)||0,0,4));calc();UI.show();
let lt=performance.now();
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-lt)/1000);lt=t;if(dt<=0)return;step(dt);draw();UI.tick();if(mode=='title')[...$('roles').children].forEach((b,i)=>hero(b.children[0],{role:i,t:t/1000+i*.4,mv:i==me.role&&rd,face:1,ang:-.35}))}
requestAnimationFrame(frame);
// 別のタブを見ている間も、隊長の画面が止まらないようにする
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));w.onmessage=()=>{if(!document.hidden||!net.room)return;const t=performance.now(),dt=Math.min(.05,(t-lt)/1000);lt=t;if(dt>0)step(dt)}}catch{}
