// キャラクター・敵・装備・背景の絵
const TAU=Math.PI*2;
const rd=!matchMedia('(prefers-reduced-motion:reduce)').matches;
// 線は、なめらかな藍色
function sh(c,f,w=3,k=INK){if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=k;c.lineWidth=w*.94;c.lineJoin=c.lineCap='round';c.stroke()}}
// もこもこの形（木の葉・たてがみ・しげみ）
function blob(c,x,y,a,b,n,f,w=3,k=INK,q=1.22){c.beginPath();for(let i=0;i<=n;i++){const t=i/n*TAU,m=t-TAU/n/2;i?c.quadraticCurveTo(x+Math.cos(m)*a*q,y+Math.sin(m)*b*q,x+Math.cos(t)*a,y+Math.sin(t)*b):c.moveTo(x+Math.cos(t)*a,y+Math.sin(t)*b)}c.closePath();sh(c,f,w,k)}
// ごく薄い水玉の模様。背景と画面の部品の両方に重ねる
const TEX=(()=>{const n=28,v=document.createElement('canvas');v.width=v.height=n;const c=v.getContext('2d');c.fillStyle='#ffffff2e';for(const[x,y]of[[7,7],[21,21]]){c.beginPath();c.arc(x,y,2.1,0,TAU);c.fill()}return v})();
document.documentElement.style.setProperty('--tex',`url(${TEX.toDataURL()})`);
let texP=null;const paper=(c,w,h)=>{texP=texP||c.createPattern(TEX,'repeat');c.fillStyle=texP;c.fillRect(0,0,w,h)};
function el(c,x,y,a,b,f,w=3,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);sh(c,f,w)}
function poly(c,p,f,w=3){c.beginPath();p.forEach((q,i)=>q.length==4?c.quadraticCurveTo(...q):i?c.lineTo(...q):c.moveTo(...q));c.closePath();sh(c,f,w)}
function rr(c,x,y,w,h,r,f,l=3){c.beginPath();c.roundRect(x,y,w,h,r);sh(c,f,l)}
function star(c,x,y,r,f,w=2,n=5,k=.45){c.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI-Math.PI/2,q=i%2?r*k:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();sh(c,f,w)}
const mix=(a,b,t)=>{const p=h=>{h=h.slice(1);if(h.length==3)h=[...h].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))},x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};

// 武器：握る位置が原点、右向き
function weapon(c,role,r){const m=r>9?CURSE[r-10]?.c:r>4?LX[r-5]?.c:RAR[r]?.c||'#e6dcc8',w='#b0714c';
  if(role<0){c.save();c.rotate(-.05);rr(c,-8,-3.5,44,7,3,'#bd8257');poly(c,[[18,-3],[25,-11],[29,-9],[26,-3]],'#bd8257',2.5);c.restore();return}
  if(role==0){rr(c,-10,-3,14,6,3,w);rr(c,3,-9,6,18,3,'#e9b84a');poly(c,[[9,-6],[42,-6],[52,0],[42,6],[9,6]],m);c.beginPath();c.moveTo(13,0);c.lineTo(42,0);sh(c,null,1.5)}
  if(role==1){rr(c,-14,-3,50,6,3,w);star(c,42,0,14,m,3);el(c,42,0,4,4,'#fffaf0',0)}
  if(role==2){c.beginPath();c.arc(-2,0,25,-1.25,1.25);c.lineWidth=9;c.strokeStyle=INK;c.stroke();c.lineWidth=4.5;c.strokeStyle=m;c.stroke();c.beginPath();c.moveTo(6,-24);c.lineTo(6,24);sh(c,null,1.5);rr(c,-4,-1.5,36,3,1,w,1.5);poly(c,[[32,-5],[42,0],[32,5]],'#fffaf0',2)}
  if(role==3){rr(c,-10,-3,22,6,3,w);poly(c,[[10,-5],[18,-8,22,-14],[34,-18],[36,0],[34,18],[22,14],[18,8,10,5]],m);el(c,38,0,4.5,4.5,'#e9b84a',2.5)}
  if(role==4){el(c,-9,0,5,5,'#fffaf0',2.5);rr(c,-4,-3,13,6,2,'#c44a3e',2.5);poly(c,[[9,-7],[34,0],[9,7]],m)}
  if(role==5){rr(c,-24,-2.8,66,5.6,2.8,w);poly(c,[[40,-8],[64,0],[40,8],[45,0]],m);poly(c,[[36,3],[30,15],[41,8]],'#d4574a',2)}
  if(role==6){rr(c,-6,-2.6,22,5.2,2.6,w,2.5);el(c,28,0,15,17,m);el(c,31,0,9,12,'#fffaf0',2);for(const y of[-9,0,9])el(c,17,y,1.8,1.8,'#e9b84a',1)}
  if(role==7){rr(c,-10,-3,14,6,3,w);rr(c,2,-9,36,18,4,m);rr(c,34,-11,8,22,3,'#e9b84a');rr(c,12,-9,5,18,0,'#fffaf0',2)}
  if(role==8){rr(c,-10,-2.5,18,5,2.5,w,2.5);el(c,25,0,17,17,m);el(c,25,0,10.5,10.5,'#3d3a78',2);star(c,25,0,7,'#ffe08a',0)}
  if(role==9){rr(c,-8,-3,16,6,3,'#e9b84a');c.beginPath();c.arc(22,0,21,.75,-.75);c.quadraticCurveTo(16,0,22+21*Math.cos(.75),21*Math.sin(.75));c.closePath();sh(c,m)}
  if(role==10){rr(c,-12,-4,50,8,4,m);for(const x of[4,12,20])el(c,x,-1,1.7,1.7,INK,0);poly(c,[[34,-6],[46,-11],[46,11],[34,6]],'#e9b84a',2.8);poly(c,[[-6,3],[-12,15],[-5,12],[-1,16],[0,4]],'#d4574a',2)}}
function icon(c,it,S=96){c.clearRect(0,0,S,S);c.save();c.scale(S/96,S/96);
  const m=RAR[it.r].c,k=it.role<0?'#bd8257':ROLES[it.role].c;c.translate(48,48);
  if(it.slot==0){c.rotate(-.78);c.scale(1.5,1.5);c.translate(-20,0);weapon(c,it.role,it.r==5?9+(it.cu||1):it.r+(it.sp||0))}
  if(it.slot==1){if(it.role==1){poly(c,[[-20,34],[20,34],[14,20],[-14,20]],'#e9b84a');el(c,0,-4,27,27,k);el(c,-9,-13,7,5,'#fffaf0',0,-.6)}
    else if(it.role==3){rr(c,-20,-34,40,66,6,'#fffaf0');rr(c,-12,-26,24,18,3,k,2.5);c.beginPath();for(const y of[4,13,22]){c.moveTo(-10,y);c.lineTo(10,y)}sh(c,null,3)}
    else if(it.role==0){poly(c,[[0,-36],[30,-26],[30,14,0,38],[-30,14,-30,-26]],k,4);poly(c,[[0,-24],[18,-17],[18,8,0,24]],m,2.5)}
    else{poly(c,[[-24,-26],[24,-26],[16,32],[-16,32]],k,4);rr(c,-24,-30,48,12,4,m);rr(c,-19,16,38,10,4,m)}}
  if(it.slot==2){poly(c,[[-14,-32],[0,-20,14,-32],[36,-18],[28,2],[19,-3],[23,34],[-23,34],[-19,-3],[-28,2],[-36,-18]],k,4);rr(c,-20,8,40,9,3,m,2.5);el(c,0,-6,4,4,m,2)}
  if(it.slot==3)for(const x of[-15,13]){poly(c,[[x-11,-26],[x+9,-26],[x+9,4],[x+25,8,x+24,26],[x-11,26]],k,3.5);rr(c,x-13,-30,24,10,4,m)}
  if(it.slot==4){if(it.role==2){poly(c,[[-26,34],[-20,-24,30,-36],[28,14,-16,24]],k,4);c.beginPath();c.moveTo(-26,34);c.quadraticCurveTo(0,0,18,-22);sh(c,null,3);el(c,-18,24,7,7,m)}
    else if(it.role==4){rr(c,-28,-16,56,32,5,'#fffaf0',4);rr(c,-34,-22,13,44,6,k);rr(c,21,-22,13,44,6,k);el(c,0,0,9,9,m)}
    else if(it.role==0){el(c,0,10,24,24,null,13);c.beginPath();c.arc(0,10,24,0,TAU);c.strokeStyle='#e9b84a';c.lineWidth=7;c.stroke();poly(c,[[0,-34],[14,-22],[0,-8],[-14,-22]],m)}
    else{for(let i=0;i<11;i++){const a=i/11*TAU+1.57;el(c,Math.cos(a)*26,Math.sin(a)*24-4,7,7,i?k:m,2.5)}star(c,0,28,13,m)}}
  c.restore()}
const ICONS={shop(c){c.translate(0,42);c.scale(.5,.5);stall(c,1,true)},coin(c){coin(c,34)},eat(c){c.scale(2.1,2.1);food(c,2)},home(c){rr(c,-25,-6,50,40,4,'#f8e6c2',4);poly(c,[[0,-40],[42,-4],[-42,-4]],'#d4574a',4);poly(c,[[-10,34],[-10,16],[0,4,10,16],[10,34]],'#8b4a35',4)},bag(c){poly(c,[[-26,-8],[-36,38,0,38],[36,38,26,-8],[14,-20],[-14,-20]],'#d69c68',4);rr(c,-18,-26,36,10,5,'#e9b84a');el(c,0,12,9,9,'#fffaf0')},
 dodge(c){for(const x of[-22,-6])rr(c,x-14,-6+(x+22),22,5,2,'#7fb3cf',2);poly(c,[[2,-30],[36,2],[2,34],[2,14],[-10,14],[-10,-10],[2,-10]],'#7fb3cf',4)}};
function drawIcon(cv,f){const c=cv.getContext('2d');c.clearRect(0,0,96,96);c.save();c.translate(48,48);f(c);c.restore()}
function skillIcon(c,r){if(r==0){c.beginPath();c.arc(0,0,26,.4,5.4);c.lineWidth=17;c.strokeStyle=INK;c.stroke();c.lineWidth=10;c.strokeStyle=ROLES[0].c;c.stroke();poly(c,[[8,-34],[32,-24],[12,-10]],ROLES[0].c)}
 if(r==1){poly(c,[[34,-34],[-4,-6],[6,8]],'#f0a54a');star(c,-8,10,25,'#f6d465',4)}
 if(r==2)for(const a of[-.6,0,.6]){c.save();c.rotate(a-1.57);c.translate(-28,0);rr(c,0,-2.5,48,5,2,ROLES[2].c,2.5);poly(c,[[46,-9],[62,0],[46,9]],'#fffaf0');c.restore()}
 if(r==3)poly(c,[[0,32],[-46,-2,-26,-24],[-10,-36,0,-16],[10,-36,26,-24],[46,-2,0,32]],'#e88b84',4);
 if(r==4){for(let i=0;i<3;i++)rr(c,-38+i*4,-18+i*14,34,6,3,ROLES[4].c,2);star(c,16,0,24,'#e6dcc8',4,4,.35)}
 if(r==5)for(const a of[-.5,0,.5]){c.save();c.rotate(a-.5);c.translate(-24,6);weapon(c,5,1);c.restore()}
 if(r==6){for(const q of[40,30])el(c,0,0,q,q*.9,q==40?'#ffe08a':'#fffaf0',3);c.rotate(-.6);c.translate(-18,0);c.scale(1.1,1.1);weapon(c,6,4)}
 if(r==7){for(let i=0;i<8;i++){const a=i*TAU/8;el(c,Math.cos(a)*28,Math.sin(a)*28,6,6,['#ff7a5c','#ffe14d','#7fdcff','#ff9fcb'][i%4],2.5)}star(c,0,0,17,'#ffe08a',3.5,8,.55)}
 if(r==8){el(c,0,0,30,30,null,4);for(let i=0;i<5;i++){const a=i*TAU/5-1.57;star(c,Math.cos(a)*30,Math.sin(a)*30,11,i%2?'#ff9fcb':'#ffe08a',3)}}
 if(r==9){el(c,0,0,34,34,'#fff0b8',4);el(c,-11,-10,7,6,'#f3d98d',0);el(c,12,9,9,7,'#f3d98d',0)}
 if(r==10){for(const[x,y,k,s]of[[-19,34,0,1.15],[18,34,2,1.15],[2,8,4,1.1]]){c.save();c.translate(x,y);c.scale(s,s);pet(c,k,{t:1});c.restore()}}}

// うさぎ：足もとが原点。o={role,t,mv,face,ang,sw,eq,wp,down,flash,nw=手ぶら,arm=手をふる}
// 体は頭とひと続きの洋なし形。耳と手足は短く、目は点。
const BODY=[[-15,-47],[-15,-65,1,-65],[17,-65,17,-47],[18,-39,21.5,-28],[28,-1,9,-1],[-9,-1],[-28,-1,-21,-28],[-16,-39,-15,-47]];
function rabbit(c,o){const R=o.skin||ROLES[o.role]||ROLES[0],f=o.face<0?-1:1,t=o.t||0,eq=o.eq||[],W='#fffaf0',fl=o.flash;
  c.save();el(c,0,0,23,7,'#2e2a5e2e',0);
  if(o.down){c.translate(0,-12);c.rotate(-1.4*f)}
  const st=Math.sin(t*12.5),hop=o.mv?Math.abs(st)*8:0,sq=o.mv?(Math.abs(st)-.5)*-.07:Math.sin(t*2.6)*.018;
  c.translate(0,-hop);c.scale(f,1);if(o.mv&&!o.down)c.rotate(st*.07);c.scale(1.12*(1+sq),.97*(1-sq));
  const fur=fl?W:R.fur,pt=fl?W:R.pt||W,pk='#f0b7a4';
  el(c,-22,-11,6.5,6,W,2.6);
  if(o.role==0||o.role==4)poly(c,[[-4,-37],[-20,-32,-29-hop*1.2,-9+hop*.6],[-17,-2],[-4,-8]],R.c,2.8);
  if(!R.lop)for(const[x,r]of[[-7,-.2],[8,.16]]){c.save();c.translate(x,-60);c.rotate(r-(o.mv?.2:0));el(c,0,-10,5.8,12.5,o.role==0&&x>0?pt:fur,2.8);el(c,.4,-9,2.3,7,pk,0);c.restore()}
  const fy=o.mv?st*2.2:0,ft=eq[3]>=0?RAR[eq[3]].c:fur;
  poly(c,BODY,fur,0);
  c.save();c.beginPath();BODY.forEach((q,i)=>q.length==4?c.quadraticCurveTo(...q):i?c.lineTo(...q):c.moveTo(...q));c.clip();
  if(o.role==0)el(c,14,-55,9,10,pt,0);                    // 目のまわりのぶち
  if(o.role==4)poly(c,[[3,-66],[9,-66],[10,-52,20,-46],[18,-30],[-6,-30],[-4,-46,3,-52]],pt,0);  // 白い鼻すじ
  if(o.role==3)el(c,-13,-56,8,8,pt,0);
  el(c,2,-8,15,13,mix(fur,'#fffaf0',.6),0);               // おなか
  poly(c,[[-30,-36],[0,-29,30,-36],[30,-13],[0,-7,-30,-13]],fl?W:R.c,2.6);   // 服
  if(eq[2]>=0)poly(c,[[-30,-22],[0,-16,30,-22],[30,-16],[0,-10,-30,-16]],RAR[eq[2]].c,2);
  c.beginPath();c.ellipse(-20,-14,9,26,.1,0,TAU);c.fillStyle='#4a3f8a1f';c.fill();c.restore();
  poly(c,BODY,null,3);
  el(c,-9,-2-Math.max(0,fy),8,4.6,ft,2.6);el(c,10,-2-Math.max(0,-fy),8,4.6,ft,2.6);
  if(o.nw&&!o.down){el(c,-13,-25,5,7.5,fur,2.4,.5);if(!o.arm)el(c,17,-25,5,7.5,fur,2.4,-.5)}
  // 顔
  el(c,7,-43.5,7,5,mix(fur,'#fffaf0',.75),0);
  el(c,-6.5,-43.5,3.6,2.4,'#ef8f7c99',0);el(c,16.2,-43.5,2.2,2.4,'#ef8f7c99',0);
  c.beginPath();if(o.down)for(const x of[-1,13]){c.moveTo(x-2.4,-51.4);c.lineTo(x+2.4,-46.6);c.moveTo(x+2.4,-51.4);c.lineTo(x-2.4,-46.6)}
  else if((t%3.6)<.16||o.joy)for(const x of[-1,13]){c.moveTo(x-2.8,-48);c.quadraticCurveTo(x,-51.5,x+2.8,-48)}
  c.moveTo(-12,-47);c.lineTo(-8.6,-46.4);c.moveTo(-11.8,-42.6);c.lineTo(-8.6,-43);
  c.lineWidth=1.7;c.lineCap='round';c.strokeStyle=INK;c.stroke();
  if(!o.down&&!((t%3.6)<.16||o.joy)){el(c,-1,-48.6,2,2.6,'#2b2550',0);el(c,13,-48.6,2,2.6,'#2b2550',0);el(c,-.4,-49.7,.7,.8,W,0);el(c,13.6,-49.7,.7,.8,W,0)}
  if(o.role!=4){el(c,7,-46,1.7,1.2,'#c9605a',0);if(o.joy)poly(c,[[4,-43.6],[10,-43.6],[9.6,-38.6,7,-38.6],[4.4,-38.6,4,-43.6]],'#d9716a',1.5);else{c.beginPath();c.moveTo(3.4,-43);c.quadraticCurveTo(5.4,-40.6,7,-43.4);c.quadraticCurveTo(8.6,-40.6,10.6,-43);sh(c,null,1.6)}}
  if(o.role==4)poly(c,[[-15.6,-45.5],[0,-42,17,-45.5],[18,-36],[0,-31.5,-16.5,-36]],R.c,2.4);
  if(R.lop)for(const[x,y,s]of[[-13,-59,-1],[15,-59,1]]){c.save();c.translate(x,y);c.rotate(s*(-.32-(o.mv?Math.abs(st)*.35:0)));poly(c,[[-3,-3],[-9,10,-5,20],[0,26,5,20],[9,8,3,-3],[0,-5,-3,-3]],o.role==3?pt:mix(fur,'#8a5a6a',.16),2.7);c.restore()}
  // 役割ごとの身につけもの
  if(o.role==0){poly(c,[[-13.8,-60],[1,-56,16,-60],[17,-55],[1,-51,-15,-55]],R.c,2.4);poly(c,[[-14,-58],[-27,-65,-26,-56],[-18,-55]],R.c,2.4);poly(c,[[-14,-57],[-24,-52,-22,-46],[-15,-51]],R.c,2.4)}
  if(o.role==1){poly(c,[[-13,-61],[-9,-78,-21,-88],[4,-86,15,-61]],R.c,2.8);el(c,1,-60.5,22,4.6,R.c,2.8);star(c,1,-71,5,'#f6d465',1.8)}
  if(o.role==2){poly(c,[[-17,-57],[-12,-72,4,-69],[14,-66,25,-56],[4,-52,-17,-57]],R.c,2.8);poly(c,[[-8,-66],[-24,-78,-22,-87],[-6,-82,-3,-68]],'#d4574a',2.4)}
  if(o.role==3){poly(c,[[-13,-61],[1,-57,15.5,-61],[15,-66],[1,-63,-11,-66]],R.c,2.4);el(c,1,-61,3.2,3.2,'#d4574a',2)}
  if(o.role==4){poly(c,[[-14.5,-59],[1,-55,16,-59],[17,-53.5],[1,-50,-15.5,-53.5]],'#c44a3e',2.4);rr(c,-3,-59.5,11,6.5,2,'#e6dcc8',2)}
  if(o.role==5){poly(c,[[-15,-57],[-14,-73,1,-73],[16,-73,17,-57],[1,-52,-15,-57]],R.c,2.8);poly(c,[[1,-62],[-13,-70,-12,-82],[-5,-72,1,-71],[7,-72,14,-82],[15,-70,1,-62]],'#ffd66b',2.4)}
  if(o.role==6){poly(c,[[-14,-61],[1,-57,16,-61],[17,-55.5],[1,-51.5,-15,-55.5]],'#fffaf0',2.4);for(const x of[-9,-1,7]){c.beginPath();c.moveTo(x,-59.5);c.lineTo(x+4,-53.5);sh(c,null,2.6,'#d4574a')}poly(c,[[14,-60],[25,-67,23,-57],[27,-52,16,-55]],'#fffaf0',2.4)}
  if(o.role==7){poly(c,[[-15,-59],[-13,-72,3,-71],[17,-70,17,-58],[1,-54,-15,-59]],R.c,2.8);poly(c,[[13,-61],[27,-60,26,-55],[14,-54,8,-57]],R.c,2.4);star(c,1,-65,5.5,'#ffe08a',2,8,.55)}
  if(o.role==8){poly(c,[[-17,-52],[-19,-73,1,-73],[21,-73,19,-52],[14,-62,1,-62],[-12,-62,-17,-52]],R.c,2.8);star(c,1,-66,6,'#ffe08a',2);for(const x of[-13,15])el(c,x,-54,2.4,2.4,'#ffe08a',1.4)}
  if(o.role==9){poly(c,[[-13,-60],[1,-56,15,-60],[15,-64],[1,-60,-13,-64]],'#ffd66b',2.2);c.beginPath();c.arc(1,-72,9,.35,Math.PI-.35);c.quadraticCurveTo(1,-66,1+9*Math.cos(.35),-72+9*Math.sin(.35));c.closePath();sh(c,'#ffe08a',2.4)}
  if(o.role==10){el(c,1,-58,24,5.2,'#f2d377',2.8);poly(c,[[-13,-59],[-12,-74,1,-74],[14,-74,15,-59],[1,-55,-13,-59]],'#f2d377',2.8);poly(c,[[-13,-61],[1,-57,15,-61],[14.6,-65],[1,-61,-12.6,-65]],'#d4574a',2);for(let i=0;i<5;i++){const a=i*TAU/5;el(c,12+Math.cos(a)*4,-64+Math.sin(a)*4,2.8,2.8,'#fffaf0',1.6)}el(c,12,-64,2.4,2.4,'#ffd66b',0)}
  if(eq[4]>=0)el(c,3,-31,3.8,3.8,RAR[eq[4]].c,2);
  if(eq[1]>=0&&!o.down){c.save();c.translate(-15,-20);c.scale(.28,.28);c.translate(-48,-48);iconRaw(c,{slot:1,role:o.role,r:eq[1]});c.restore()}
  if(o.arm){c.save();c.translate(17,-30);c.rotate(.5+Math.sin(t*6)*.35);el(c,0,-9,5,10,fur,2.6);c.restore()}
  c.restore();
  if(!o.down&&!o.nw){c.save();c.translate(0,-17-hop);let a=o.ang??(f>0?0:Math.PI),sw=o.sw||0;const melee=!o.wp||o.role==0||o.role==4;
    if(sw>0&&melee)a+=(o.role==4&&o.wp?1:1.5)*(1-2*(1-sw));else if(!sw&&melee)a+=-.3*f;
    c.rotate(a);c.translate(23+(melee?0:-sw*6),0);if(Math.cos(a)<0)c.scale(1,-1);weapon(c,o.wp?o.role:-1,eq[0]>=0?eq[0]:0);el(c,0,0,5.4,5,fur,2.5);c.restore()}}
// 長老（年をとったうさぎ）：ひげ、眉、杖
function elder(c,o){const f=o.face<0?-1:1;c.save();c.scale(f,1);if(!o.arm){c.beginPath();c.moveTo(27,-2);c.lineTo(27,-52);c.quadraticCurveTo(27,-66,37,-62);c.quadraticCurveTo(42,-56,35,-53);sh(c,null,8);c.lineWidth=4;c.strokeStyle='#d69c68';c.stroke()}c.restore();
  rabbit(c,{role:-2,nw:1,...o});c.save();c.scale(f,1);if(!o.arm)el(c,24,-27,5.4,5,o.skin.fur,2.5);
  blob(c,7,-34,8,8,7,'#fffaf0',2.3);c.beginPath();c.moveTo(3.5,-43);c.quadraticCurveTo(7,-40,10.5,-43);sh(c,null,1.6);for(const x of[-1,13])el(c,x,-54,4.4,2.2,'#fffaf0',1.8,x<5?-.2:.2);c.restore()}
const icR={};function iconRaw(c,it){const k=it.slot+'_'+it.role+'_'+it.r+'_'+(it.sp||0)+(it.cu||0)*10;if(!icR[k]){icR[k]=document.createElement('canvas');icR[k].width=icR[k].height=96;icon(icR[k].getContext('2d'),it)}c.drawImage(icR[k],0,0)}

// 四足の肉食動物・鳥・ヘビ
function beast(c,d,o){const t=o.t,f=o.face<0?-1:1,wh=o.flash?'#fffaf0':null,C=wh||(o.ice?mix(d.c,'#7fe6ff',.5):d.c),B=wh||d.b,S=d.S||1,wind=o.s==1,lun=o.s==2;
  c.save();el(c,0,0,(d.L||30)*S*.85,8*S,'#2e2a5e2e',0);c.scale(f*S,S);if(wind)c.translate(rd?Math.sin(t*50)*1.5:0,0);
  if(d.k=='f')bird(c,d,t,C,B,wind);else if(d.k=='n')snake(c,d,t,C,B,wind);else if(d.k=='m')mimic(c,t,C,B,wind||lun,o.s==0);else{
  // 丸い体に短い足。ふだんは穏やかな顔、攻撃の前だけ怒った顔になる
  const L=d.L/2,H=d.H,run=Math.sin(t*(lun?26:12)),y=-H*.62-9+(wind?4:0),sk=o.s==0||lun?run:0,D=mix(C,'#4a3a70',.28),mad=wind||lun;
  c.save();c.translate(-L*1.1,y);c.rotate(Math.sin(t*5)*.15);
  if(d.tail==0||d.tail==4){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-20,4,-21,-18);sh(c,null,12);c.lineWidth=7;c.strokeStyle=C;c.stroke();if(d.tail==4)blob(c,-21,-20,7,7,7,d.mane,2.6)}
  if(d.tail==1)poly(c,[[4,-6],[-18,-14,-26,-5],[-18,8,4,7]],C);
  if(d.tail>1&&d.tail<4)for(let i=d.tail==3?-1:0;i<=(d.tail==3?1:0);i++){c.save();c.rotate(i*.55+(d.tail==3?.2:0));poly(c,[[4,-7],[-16,-28,-34,-15],[-30,13,4,8]],C);poly(c,[[-22,-19],[-31,-20,-34,-15],[-33,-3,-23,1],[-27,-8,-22,-19]],B,2);c.restore()}
  c.restore();
  const leg=(x,p,k,b)=>{c.save();c.translate(x,y+4);c.rotate(sk*.5*p);rr(c,-5.5,0,11,-y-3,5.5,k,2.8);if(b)el(c,1,-y-5,6.5,4,B,2.4);c.restore()};
  leg(-L*.5,1,D);leg(L*.72,-1,D);
  el(c,0,y,L*1.28,H*.7,C);
  c.save();c.beginPath();c.ellipse(0,y,L*1.24,H*.66,0,0,TAU);c.clip();el(c,3,y+H*.6,L*1.1,H*.45,B,0);if(d.spot)for(let i=0;i<7;i++)el(c,-L+i*L*.32,y-H*.28+(i%2)*8,3.4,2.8,D,0);c.restore();
  leg(-L*.78,-1,C,1);leg(L*.45,1,C,1);
  c.translate(L*1.02,y-H*.52);c.rotate(wind?.22:lun?-.12:Math.sin(t*3)*.05);
  if(d.mane)blob(c,0,1,27,25,13,wh||d.mane,3);
  if(d.ear)for(const x of[-10,9]){poly(c,[[x-7,-9],[x-8,-25,x-1+x*.1,-26],[x+8,-23,x+8,-8]],C);poly(c,[[x-3,-11],[x-3,-20,x,-20],[x+4,-18,x+4,-10]],'#f0b7a4',0)}
  else for(const x of[-11,11]){el(c,x,-13,6.5,6.5,C);el(c,x,-12.5,3,3,'#f0b7a4',0)}
  el(c,0,0,19,16.5,C);
  c.save();c.beginPath();c.ellipse(0,0,18,15.5,0,0,TAU);c.clip();el(c,6,11,15,11,B,0);c.restore();
  el(c,-8,3.5,3.8,2.6,'#ef8f7c99',0);el(c,17,3.5,2.6,2.4,'#ef8f7c99',0);
  c.beginPath();c.moveTo(-15,0);c.lineTo(-11,.6);c.moveTo(-14.6,4.6);c.lineTo(-11,4.2);sh(c,null,1.6);
  if(mad)poly(c,[[1,5],[13,5],[12,14,7,14],[2,14,1,5]],'#b8362c',2.2);else{c.beginPath();c.moveTo(3,6);c.quadraticCurveTo(5.4,9,7.5,5.6);c.quadraticCurveTo(9.6,9,12,6);sh(c,null,1.9)}
  if(mad||d.boss&&!o.calm){poly(c,[[2.6,6.4],[4,10.5],[5.8,7]],'#fffaf0',1.2);poly(c,[[9.4,7],[11,10.5],[12.4,6.4]],'#fffaf0',1.2)}
  el(c,7.5,2,3.2,2.3,'#2b2550',0);
  for(const x of[-2.5,14]){el(c,x,-3.4,mad?2.9:2.2,mad?2.9:2.9,mad?'#d9261c':'#2b2550',0);if(!mad)el(c,x+.6,-4.6,.8,.9,'#fffaf0',0)}
  if(mad||d.boss&&!o.calm){c.beginPath();c.moveTo(-7,-10.5);c.lineTo(1,-7.5);c.moveTo(18,-10.5);c.lineTo(11,-7.5);sh(c,null,2.6)}}
  c.restore()}
function bird(c,d,t,C,B,w){const fl=Math.sin(t*11)*.7,D=mix(C,INK,.25);c.translate(0,-44+Math.sin(t*4)*4);
  c.save();c.rotate(-fl);poly(c,[[-2,-4],[-22,-26,-44,-14],[-36,-6],[-38,4],[-26,2],[-22,12],[-4,8]],D);c.restore();
  poly(c,[[-14,6],[-30,18],[-22,22],[-6,14]],D);el(c,0,2,18,19,C);el(c,4,8,11,11,B,0);
  c.save();c.rotate(fl);poly(c,[[2,-4],[22,-28,42,-16],[35,-7],[36,3],[25,2],[20,11],[4,8]],C);c.restore();
  el(c,5,-17,d.owl?18:15,14.5,C);
  if(d.owl){poly(c,[[-9,-26],[-11,-38],[1,-29]],C,2.5);poly(c,[[11,-29],[21,-38],[19,-25]],C,2.5);for(const x of[0,12]){el(c,x,-18,7,7,B,2);el(c,x+.5,-18,3.6,4,w?'#d9261c':INK,0)}poly(c,[[4,-13],[9,-13],[7,-7]],'#e9b84a',2)}
  else{el(c,9,-20,2.3,3,w?'#d9261c':'#2b2550',0);el(c,2,-14,3.4,2.3,'#ef8f7c99',0);poly(c,[[14,-19],[27,-15,22,-7],[18,-11,14,-12]],'#e9b84a',2.5)}}
function snake(c,d,t,C,B,w){const s=Math.sin(t*4)*4;el(c,-4,-7,27,10,C);el(c,-2,-16,20,8,C);
  poly(c,[[-6,-14],[-16+s,-34,0+s,-50],[18+s,-34,10,-14]],C);poly(c,[[-14+s,-40],[-24+s,-58,-4+s,-68],[22+s,-72,28+s,-54],[24+s,-34,10+s,-32],[-4+s,-32,-14+s,-40]],C);poly(c,[[2+s,-40],[4+s,-24],[10,-16],[4+s,-26,14+s,-40]],B,2);
  el(c,10+s,-61,15,10,C);el(c,15+s,-63,2.3,3,w?'#d9261c':'#2b2550',0);el(c,8+s,-57,3.4,2.2,'#ef8f7c99',0);c.beginPath();c.moveTo(24+s,-58);c.lineTo(36+s,-56);c.lineTo(40+s,-60);c.moveTo(36+s,-56);c.lineTo(41+s,-53);c.strokeStyle='#cf4f45';c.lineWidth=2.5;c.stroke()}

// 食べもの
function food(c,k){
 if(k==0){c.beginPath();c.moveTo(0,16);c.quadraticCurveTo(3,6,0,0);c.lineWidth=5;c.strokeStyle=INK;c.stroke();for(let i=0;i<3;i++){const a=-1.57+i*2.09;el(c,Math.cos(a)*8,Math.sin(a)*8-2,7.5,7.5,'#6fbf95',2.5)}}
 if(k==1){poly(c,[[-2,16],[-14,12,-14,4],[-4,6,0,14]],'#6fbf95',2.5);rr(c,-2,-2,4,18,2,'#6fbf95',2);star(c,0,-6,13,'#f3c548',2.5,11,.7)}
 if(k==2){poly(c,[[0,16],[-20,2,-11,-8],[0,-12,11,-8],[20,2,0,16]],'#d9564b');poly(c,[[-11,-8],[-4,-14],[0,-18],[4,-14],[11,-8],[0,-4]],'#6fbf95',2);for(const[x,y]of[[-5,0],[5,0],[0,7]])el(c,x,y,1.2,1.8,'#ffe9a0',0)}
 if(k==3){el(c,0,0,17,15,'#b9c65e');poly(c,[[-15,6],[-12,-10,2,-12],[-8,0,-2,14]],'#dbe09a',2);poly(c,[[15,6],[14,-10,2,-12],[8,0,-2,14]],'#c8d07a',2)}
 if(k==4){c.save();c.rotate(.6);for(const x of[-5,0,5])el(c,x,-17,3.6,8,'#6fbf95',2.5,x*.07);poly(c,[[-9,-10],[0,-15,9,-10],[8,4,0,20],[-8,4,-9,-10]],'#ee9447');c.beginPath();c.moveTo(-6,-3);c.lineTo(0,-2);c.moveTo(6,4);c.lineTo(1,5);sh(c,null,2);c.restore()}
 if(k==5){poly(c,[[0,-8],[-20,-16,-15,4],[-10,20,0,14],[10,20,15,4],[20,-16,0,-8]],'#cf4f45');c.beginPath();c.moveTo(0,-8);c.lineTo(2,-17);sh(c,null,3.5);el(c,8,-15,6,3,'#6fbf95',2,-.4);el(c,-7,-3,3,4,'#f6cbbd',0,.4)}}

// コイン
function coin(c,r=16){el(c,0,0,r,r,'#ffd66b',r*.17);el(c,0,0,r*.68,r*.68,'#ffe9a6',0);c.save();c.scale(r/26,r/26);food(c,4);c.restore()}
// 店の屋台と行商うさぎ。足もとの中央が原点
const KEEPER={c:'#6fbf95',fur:'#f3dcc0',pt:'#fffaf0',lop:1};
function stall(c,t,open){el(c,0,2,92,16,'#2e2a5e26',0);for(const x of[-68,60])rr(c,x,-122,9,122,3,'#b0714c');
  if(open){c.save();c.translate(0,-14);c.scale(1.15,1.15);rabbit(c,{role:-2,skin:KEEPER,t,face:1,nw:1,arm:1,joy:Math.sin(t*.7)>.4});c.restore()}
  rr(c,-74,-40,148,42,8,'#d69c68');for(const x of[-37,0,37]){c.beginPath();c.moveTo(x,-34);c.lineTo(x,-4);sh(c,null,1.8)}rr(c,-82,-50,164,13,6,'#f0c08e');
  if(open)for(const[x,k]of[[-60,2],[-36,4],[40,3],[62,5]]){c.save();c.translate(x,-62);c.scale(.8,.8);food(c,k);c.restore()}
  else rr(c,-60,-100,120,50,6,'#c7c2e6');
  const n=6,w=172/n;for(let i=0;i<n;i++){const x=-86+i*w;poly(c,[[x+w*.12*(n/2-i)/3,-152],[x+w+w*.12*(n/2-i-1)/3,-152],[x+w,-116],[x+w/2,-98,x,-116]],i%2?'#fffaf0':'#ff9f7a',2.8)}
  c.save();c.translate(0,-160);coin(c,17);c.restore()}

// 宝箱・にんじん畑・立て札・落ちてくる物。足もとの中央が原点
function chest(c,open,t=0){el(c,0,2,40,10,'#2e2a5e26',0);const b=open||!rd?0:Math.max(0,Math.sin(t*5))*3;c.save();c.translate(0,-b);
  if(open){rr(c,-32,-62,64,22,8,'#c98a58');el(c,0,-36,28,7,'#fff0b8',2)}else{c.beginPath();c.moveTo(-34,-34);c.quadraticCurveTo(-34,-60,0,-60);c.quadraticCurveTo(34,-60,34,-34);c.closePath();sh(c,'#d69c68')}
  rr(c,-34,-35,68,35,6,'#c98a58');for(const x of[-24,16])rr(c,x,-35,8,35,1,'#ffd66b',2);if(!open){rr(c,-37,-39,74,8,4,'#ffd66b',2.5);el(c,0,-28,9,10,'#ffe9a6',2.5);el(c,-3.5,-41,3,8,'#ffe9a6',2,-.2);el(c,3.5,-41,3,8,'#ffe9a6',2,.2);el(c,0,-28,2.5,3.5,INK,0)}c.restore()}
const PLOT=[[-78,-34],[-26,-34],[26,-34],[78,-34],[-78,28],[-26,28],[26,28],[78,28]];
function plot(c,n,t){rr(c,-122,-66,244,126,22,'#b98363');for(const y of[-30,32]){rr(c,-108,y-8,216,18,9,'#a06d52',0)}PLOT.forEach(([x,y],i)=>{if(i>=n){el(c,x,y+4,9,4,'#8a5a45',0);return}c.save();c.translate(x,y);if(rd)c.rotate(Math.sin(t*2+i)*.06);poly(c,[[-9,2],[0,-10,9,2],[6,8],[-6,8]],'#ff9f4a',2.5);for(const a of[-.5,0,.5])el(c,Math.sin(a)*13,-14-Math.cos(a)*5,4.5,11,'#6fbf95',2,a);c.restore()})}
function sign(c){el(c,0,2,20,6,'#2e2a5e26',0);rr(c,-4,-44,8,46,3,'#b0714c');rr(c,-30,-70,60,32,7,'#f0c08e');for(const x of[-14,0,14])el(c,x,-54,3.4,3.4,INK,0)}
function faller(c,st){if(st==3){el(c,0,0,32,31,'#ffffff',4);el(c,-9,-9,10,8,'#dbe7f7',0,-.6);return}if(st==1){star(c,0,0,34,'#ffe08a',4);return}if(st==2){poly(c,[[-32,12],[-24,-22],[6,-32],[32,-8],[26,24],[-10,30]],'#c98f86',4);poly(c,[[-14,-14],[6,-20],[10,-4],[-8,0]],'#e8b7ab',0);return}el(c,0,4,30,27,'#b0714c',4);c.beginPath();c.moveTo(-32,0);c.quadraticCurveTo(-28,-32,0,-32);c.quadraticCurveTo(28,-32,32,0);c.quadraticCurveTo(0,10,-32,0);sh(c,'#8a5a45',4);el(c,-10,10,6,9,'#d69c68',0,.4)}

// 宝箱に化けた敵
function mimic(c,t,C,B,bite,walk){const h=rd?Math.abs(Math.sin(t*9))*(walk?7:2):0,o=bite?-.75:-.32-(rd?Math.sin(t*6)*.08:0);for(const x of[-18,16])el(c,x,-1,10,5.5,'#a06d52',3);c.translate(0,-4-h);
  rr(c,-33,-34,66,34,7,B);el(c,0,-34,30,8,'#5a2f4d',3);poly(c,[[6,-34],[30,-34],[42,-22,34,-12],[24,-12,20,-26]],'#ff8fa6',2.5);for(const x of[-26,-13,0,13])poly(c,[[x,-32],[x+6,-43],[x+12,-32]],'#fffaf0',2);
  for(const x of[-24,16])rr(c,x,-28,8,27,1,'#ffd66b',2);
  c.save();c.translate(-32,-36);c.rotate(o);c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(-2,-28,32,-28);c.quadraticCurveTo(68,-28,68,0);c.closePath();sh(c,C);rr(c,-4,-5,74,8,4,'#ffd66b',2.5);for(const x of[6,20,34,48])poly(c,[[x,2],[x+6,13],[x+12,2]],'#fffaf0',2);
  for(const x of[24,46]){el(c,x,-14,6.5,7.5,'#fffaf0',2.5);el(c,x+2,-13,2.8,3.6,'#b8336a',0)}poly(c,[[16,-25],[30,-20],[30,-17],[17,-21]],INK,0);poly(c,[[54,-25],[40,-20],[40,-17],[53,-21]],INK,0);c.restore()}

// 風景の部品（一度だけ描いて使い回す）
const SP={};function spr(k,w,h,ox,oy,f){if(!SP[k]){const v=document.createElement('canvas');v.width=w*2;v.height=h*2;const c=v.getContext('2d');c.scale(2,2);c.translate(ox,oy);f(c);SP[k]={v,w,h,ox,oy}}return SP[k]}
const put=(c,s,x,y)=>c.drawImage(s.v,x-s.ox,y-s.oy,s.w,s.h);
function tree(st,v){return spr('t'+st+v,150,190,75,172,c=>{const B=BIOMES[st],G=B.tree,s=B.s;el(c,0,0,42,13,'#2e2a5e2e',0);
  if(s==0){poly(c,[[-9,2],[-5,-40],[7,-40],[12,2]],'#b0714c');const E=mix(G,'#37305f',.62);blob(c,0,-86,48,42,13,G,4,E);blob(c,12,-98,27,21,9,mix(G,'#d6f7dc',.4),0);for(const[x,y]of[[-28,-92],[-14,-72],[8,-108],[26,-84],[4,-90],[-10,-112],[18,-66],[-34,-74],[34,-100]]){c.beginPath();c.moveTo(x-5,y);c.quadraticCurveTo(x-2.5,y+5,x,y);c.quadraticCurveTo(x+2.5,y+5,x+5,y);sh(c,null,2.2,E)}c.beginPath();c.moveTo(-2,-34);c.lineTo(-4,-16);c.moveTo(4,-26);c.lineTo(4,-12);sh(c,null,1.8);for(const[x,y]of v?[[-22,-80],[6,-66],[24,-98],[-8,-108]]:[])el(c,x,y,6,6,'#d9564b',2.5)}
  if(s==1){rr(c,-8,-34,16,36,3,'#8a5a50');for(let i=0;i<3;i++){const y=-26-i*36,w=48-i*11;poly(c,[[-w,y],[0,y+10,w,y],[8,y-56],[0,y-64],[-8,y-56]],mix(G,'#b9b4ee',i*.18),4);for(const x of[-w*.4,0,w*.35]){c.beginPath();c.moveTo(x-4,y-9);c.quadraticCurveTo(x,y-3,x+4,y-9);sh(c,null,2,mix(G,'#2b2550',.5))}}}
  if(s==3){c.beginPath();c.moveTo(-6,2);c.quadraticCurveTo(-14,-50,6,-96);c.lineTo(16,-94);c.quadraticCurveTo(0,-48,10,2);c.closePath();sh(c,'#c08a5c',4);for(const y of[-18,-38,-58,-76]){c.beginPath();c.moveTo(-6,y);c.quadraticCurveTo(1,y+5,7,y-1);sh(c,null,2)}for(const[x,y,q]of[[-52,-84,-112],[-36,-122,-134],[56,-116,-134],[62,-80,-112]])poly(c,[[10,-96],[(x+10)/2-4,q,x,y],[(x+10)/2+2,q+24,10,-92]],mix(G,'#d6f7dc',x>0?.25:0),3.5);for(const x of v?[4,17]:[10])el(c,x,-90,7,7,'#a5674a',2.5)}
  if(s==4){rr(c,-13,-62,26,66,11,'#f6ead8',4);c.beginPath();c.moveTo(-54,-58);c.quadraticCurveTo(-50,-122,0,-122);c.quadraticCurveTo(50,-122,54,-58);c.quadraticCurveTo(0,-42,-54,-58);sh(c,v?'#8fb4ef':G,4);for(const[x,y,q]of[[-28,-80,9],[2,-98,11],[30,-76,8]])el(c,x,y,q,q*.8,'#fffaf0',2.5)}
  if(s==2){if(v){rr(c,-13,-92,26,95,13,'#7cc4a4',4);rr(c,-46,-62,18,38,9,'#7cc4a4',4);rr(c,-38,-38,30,14,6,'#7cc4a4',3);rr(c,28,-78,18,40,9,'#7cc4a4',4);rr(c,10,-52,28,14,6,'#7cc4a4',3);star(c,0,-94,9,'#e88b84',2.5)}else{poly(c,[[-8,2],[-4,-50],[-34,-84],[-26,-86],[2,-62],[26,-92],[34,-88],[10,-50],[10,2]],'#a5674a',3.5);el(c,-26,-98,40,17,G,4);el(c,24,-108,44,19,mix(G,'#ffd76a',.3),4)}}})}
function rock(st){return spr('r'+st,110,90,55,72,c=>{const g=BIOMES[st].rock;el(c,0,0,42,12,'#2e2a5e2e',0);poly(c,[[-40,2],[-38,-26],[-16,-48],[12,-52],[34,-30],[42,2]],g,4);poly(c,[[-16,-48],[12,-52],[4,-28],[-20,-24]],mix(g,'#ffffff',.45),2.5)})}
function tuft(st,v){return spr('g'+st+v,40,36,20,30,c=>{const B=BIOMES[st],g=mix(B.g,B.dk?'#d5d2ff':B.s==2?'#8d4a7c':B.s==1?'#5a7fb8':'#2f7f78',.45);if(v<3){c.strokeStyle=g;c.lineWidth=2.8;c.lineCap='round';c.beginPath();for(const x of[-8,0,8]){c.moveTo(x*.4,0);c.quadraticCurveTo(x*.5,-8,x,-13-(x?0:4))}c.stroke()}
  else{const f=B.fl;for(let i=0;i<5;i++){const a=i*TAU/5;el(c,Math.cos(a)*5,Math.sin(a)*5-6,3.6,3.6,v==3?'#fffaf0':f[0],0)}el(c,0,-6,2.8,2.8,f[1],0)}})}

// タイトルの一枚絵：月の出る夕暮れ
function stars(c,w,h,t,n=46){for(let i=0;i<n;i++){const x=(i*.618%1)*w,y=(i*.377%1)*h,q=(rd?.6+.4*Math.sin(t*1.5+i*2):1)*(i%6?1.5:4);if(i%6)el(c,x,y,q,q,'#ffffffcc',0);else star(c,x,y,q+2.5,'#fff3c4',0,4,.3)}}
function poster(c,w,h,t){const hz=h*.5,nar=w<640,m=Math.min(w,h);let g=c.createLinearGradient(0,0,0,h*.55);g.addColorStop(0,'#6f74c9');g.addColorStop(.55,'#b9a5e2');g.addColorStop(1,'#ffd3dc');c.fillStyle=g;c.fillRect(0,0,w,h);
  stars(c,w,hz*.8,t);const mx=w*(nar?.8:.8),my=h*(nar?.13:.2),r=m*.13;el(c,mx,my,r*1.35,r*1.35,'#fff3c433',0);el(c,mx,my,r*1.15,r*1.15,'#fff3c444',0);el(c,mx,my,r,r,'#fff0b8',0);el(c,mx-r*.35,my-r*.3,r*.16,r*.13,'#f6dd96',0);el(c,mx+r*.3,my+r*.32,r*.2,r*.15,'#f6dd96',0);
  for(let i=0;i<4;i++){const x=((i*.31+t*.004)%1.3-.15)*w,y=h*(.14+.09*(i%3)),q=.7+i%2*.5;el(c,x,y,62*q,9*q,'#ffffff77',0);el(c,x+22*q,y-9*q,36*q,8*q,'#ffffff77',0)}
  const hill=(b,a,k,p,f)=>{c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+20;x+=20)c.lineTo(x,b+Math.sin(x/k+p)*a+Math.sin(x/k*2.3+p)*a*.3);c.lineTo(w+20,h);c.closePath();c.fillStyle=f;c.fill()};
  hill(hz*(nar?.62:.86),h*.05,w*.17,1,'#a9a6dc');
  const s=clamp(Math.min(w/900,h/620),.42,1.25);if(h>480&&!nar)for(const[x,i,fc]of[[.09,11,1],[.91,10,-1]]){c.save();c.translate(w*x,hz*1.06);c.scale(s,s);beast(c,ET[i],{t:t*.4+i,face:fc,s:3});c.restore()}
  hill(hz,h*.03,w*.2,3,'#8fcfc4');hill(hz*1.2,h*.035,w*.28,5,'#b4e6cf');
  for(let i=0;i<40;i++){const x=(i*.618%1)*w,y=hz*1.28+(i*.377%1)*h*.42;put(c,tuft(0,i%5),x,y)}
  paper(c,w,h)}
