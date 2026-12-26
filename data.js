// ゲームの数値・名前の一覧。強さの調整はこのファイルで行う。
const INK='#37305f';
const ROLES=[
 {n:'剣士',c:'#d4574a',fur:'#fff3e0',pt:'#e2b183',look:'近距離・頑丈',atk:'剣で前方をなぎ払う',sk:'回転斬り',sd:'周囲の敵をまとめて斬る',cd:7,hp:130,gear:['剣','盾','よろい','鉄ぐつ','指輪']},
 {n:'魔法使い',c:'#9a7bb5',fur:'#d9cdd6',pt:'#fff6ea',lop:1,look:'遠距離・範囲攻撃',atk:'当たると爆発する魔法弾',sk:'流星',sd:'狙った場所へ星を落とす',cd:8,hp:95,gear:['杖','水晶玉','ローブ','とんがり靴','首飾り']},
 {n:'弓使い',c:'#8fa548',fur:'#d39b6a',pt:'#fbe6c8',look:'遠距離・高速',atk:'敵を貫く矢を放つ',sk:'扇うち',sd:'9本の矢を扇状に放つ',cd:6,hp:100,gear:['弓','木のこて','革の上着','革ブーツ','羽かざり']},
 {n:'僧侶',c:'#e9b84a',fur:'#fffaf0',pt:'#efd5b8',lop:1,look:'中距離・回復',atk:'鈴の音波で攻撃する',sk:'いやしの歌',sd:'自分と近くの味方を回復',cd:10,hp:110,gear:['鈴','護符','法衣','サンダル','数珠']},
 {n:'忍者',c:'#5f7186',fur:'#8b7480',pt:'#fff6ea',look:'近距離・連続攻撃',atk:'くないで素早く連撃',sk:'影走り',sd:'無敵で駆けぬけて斬る',cd:5,hp:100,gear:['くない','手甲','忍び装束','足袋','巻物']},
];
const SPEED=320; // うさぎの基本の移動速度
const SLOTS=['武器','守り','服','靴','装飾品'];
const RAR=[{n:'コモン',c:'#dcdcec'},{n:'アンコモン',c:'#8ed9a8'},{n:'レア',c:'#86bdf5'},{n:'エピック',c:'#c79cf0'},{n:'レジェンド',c:'#ffb35c'}];
const RM=[1,1.15,1.35,1.6,2];
const MAT=[['木の','草あみの','ふるびた'],['石の','みがいた','しなやかな'],['銀の','月夜の','疾風の'],['星くずの','満月の','雷雲の'],['伝説の','月うさぎの','天翔ける']];
const LEG=[
 ['月輪の大剣','満月の大盾','獅子がえしの鎧','大地をける鉄ぐつ','王うさぎの指輪'],
 ['三日月の大杖','星見の水晶','天の川のローブ','雲ふむとんがり靴','彗星の首飾り'],
 ['月うち大弓','千年樹のこて','風読みの上着','草原王のブーツ','不死鳥の羽'],
 ['暁の大鈴','太陽の護符','光織りの法衣','聖者のサンダル','百八つの数珠'],
 ['影月のくない','無音の手甲','新月の装束','水面の足袋','秘伝の巻物']];
const EL=['','火','氷','雷'],ELC=['','#ff5a1f','#4fd8ff','#f6d465'];
// 食べもの：[名前, 回復量(最大HP比), 出やすさ]
const FOOD=[['クローバー',.12,30],['たんぽぽ',.15,24],['いちご',.2,16],['キャベツ',.28,14],['にんじん',.4,12],['りんご',.6,4]];
const STAGES=[
 {n:'クローバー草原',g:'#a9e0c6',p:'#98d6ba',path:'#fbe7ee',edge:'#5fb39f',tree:'#63bfa5',mob:[0,1,2],boss:9},
 {n:'月夜の森',g:'#7f86c9',p:'#7279bd',path:'#b7b6e6',edge:'#454a8c',tree:'#5561ab',mob:[3,4,5],boss:10},
 {n:'夕焼けの荒野',g:'#f3b3b4',p:'#eaa3aa',path:'#ffe3cf',edge:'#b8708f',tree:'#c987a8',mob:[6,7,8],boss:11}];
// 敵：hp=体力倍率 sp=速さ dm=攻撃力倍率 at=攻撃方法 rg=攻撃を始める距離
// ひとりプレイのときだけ敵を弱くする倍率：hp=体力 dm=攻撃力 iv=攻撃の間隔 n=1場面の敵の数
const SOLO={hp:.84,dm:.8,iv:1.2,n:-.5};
const ET=[
 {n:'イタチ',k:'b',hp:.75,sp:165,dm:.8,r:20,at:'l',rg:115,c:'#d69c68',b:'#fff0d8',L:46,H:17,S:.8,ear:0,tail:1},
 {n:'キツネ',k:'b',hp:1.1,sp:125,dm:1,r:24,at:'l',rg:140,c:'#e8955a',b:'#fffaf0',L:42,H:24,S:.95,ear:1,tail:2},
 {n:'タカ',k:'f',hp:.8,sp:115,dm:.8,r:22,at:'s',rg:310,c:'#b98360',b:'#f7e6c4'},
 {n:'オオカミ',k:'b',hp:1.2,sp:145,dm:1,r:27,at:'l',rg:170,c:'#a5a3a6',b:'#eef2f8',L:48,H:27,S:1.05,ear:1,tail:2},
 {n:'ヤマネコ',k:'b',hp:.9,sp:185,dm:.9,r:22,at:'l',rg:190,c:'#c9a36a',b:'#fbeed2',L:40,H:22,S:.92,ear:1,tail:0,spot:1},
 {n:'フクロウ',k:'f',hp:.9,sp:95,dm:.9,r:24,at:'f',rg:330,c:'#a391ad',b:'#e6dcf5',owl:1},
 {n:'ハイエナ',k:'b',hp:1.25,sp:155,dm:1,r:26,at:'l',rg:160,c:'#b08d5b',b:'#ecd9b4',L:46,H:27,S:1.02,ear:0,tail:0,spot:1},
 {n:'クロヒョウ',k:'b',hp:1.1,sp:205,dm:1.2,r:25,at:'l',rg:220,c:'#6b5560',b:'#a48c92',L:52,H:24,S:1.02,ear:0,tail:0},
 {n:'コブラ',k:'n',hp:1,sp:70,dm:1,r:24,at:'f',rg:340,c:'#93a457',b:'#f3e08a'},
 {n:'大ギツネ ベニオ',k:'b',boss:1,hp:42,sp:120,dm:1.25,r:58,c:'#d9693f',b:'#fff3dc',L:44,H:26,S:2.3,ear:1,tail:3},
 {n:'銀狼 ギンガ',k:'b',boss:1,hp:54,sp:140,dm:1.3,r:62,c:'#d5d9d8',b:'#fffaf0',L:48,H:27,S:2.4,ear:1,tail:2,mane:'#8fa3ad'},
 {n:'獅子王 レグルス',k:'b',boss:1,hp:70,sp:130,dm:1.35,r:68,c:'#ecbb63',b:'#fff0c9',L:46,H:28,S:2.6,ear:0,tail:4,mane:'#b8623c'}];

function rng(s){s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pickW=(r,w)=>{let s=0;for(const v of w)s+=v;s*=r();for(let i=0;i<w.length;i++){s-=w[i];if(s<0)return i}return 0};
const grow=(l,k)=>Math.pow(k,l-1);
const STATN={atk:'攻撃力',sh:'シールド',hp:'最大HP',df:'防御力',mv:'移動速度',ap:'攻撃力アップ',rt:'攻撃速度',cr:'会心率',lc:'HP吸収',cd:'技の短縮',mu:'弾・斬撃の追加'};
const PCT={mv:1,ap:1,rt:1,cr:1,lc:1,cd:1};
const itemCache=new Map();
// 番号(seed)とレベルだけで装備が決まる。役割・部位・レア度は完全ランダム。
function gen(seed,q){
  seed=Math.floor(Number(seed))||1;q=Math.floor(Number(q))||1;
  if(seed===-1)return{seed,q,lv:1,role:-1,slot:0,r:0,n:'木の棒',s:{atk:9},el:0};
  const key=seed+'_'+q;if(itemCache.has(key))return itemCache.get(key);
  const R=rng(seed),lv=Math.max(1,Math.min(12,q%100)),role=Math.floor(R()*5),slot=pickW(R,[34,16,18,16,16]);
  const r=pickW(R,q>=100?[0,26,40,25,9]:[44,29,17,8,2]),m=RM[r]*(.92+R()*.16),s={};let el=0;
  if(slot==0){s.atk=Math.round(12*grow(lv,1.24)*m)}
  if(slot==1){s.sh=Math.round(24*grow(lv,1.17)*m);s.df=Math.round(1+lv*.8)}
  if(slot==2){s.hp=Math.round(24*grow(lv,1.17)*m);s.df=Math.round((3+lv)*m)}
  if(slot==3){s.mv=Math.round(5+r*3+R()*3);s.df=Math.round((1+lv*.6)*m)}
  if(slot==4){s.ap=Math.round((5+lv)*m)}
  const pool=slot==0?['rt','cr','lc','el','el']:slot==4?['cr','lc','cd','rt','hp']:['hp','df','cd','cr','mv'];
  for(let i=0;i<Math.min(r,3);i++){const a=pool.splice(Math.floor(R()*pool.length),1)[0];
    if(a=='el')el=el||1+Math.floor(R()*3);
    else s[a]=(s[a]||0)+Math.round({rt:8+r*4,cr:4+r*3,lc:1+r*.7,cd:5+r*3,hp:8*grow(lv,1.17)*m,df:2+lv*.7,mv:3+r}[a]*(.85+R()*.3))}
  if(r==4&&slot==0)s.mu=role==0||role==4?1:2;
  const n=r==4?LEG[role][slot]:MAT[r][Math.floor(R()*3)]+(el?EL[el]+'の':'')+ROLES[role].gear[slot];
  const it={seed,q,lv,role,slot,r,n,s,el};itemCache.set(key,it);return it}
const val=(k,v)=>k=='mu'?'+'+v:PCT[k]?'+'+v+'%':''+v;
