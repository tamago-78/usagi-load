// BGM。音声ファイルは使わず、下の楽譜をブラウザが演奏する（すべてこのゲーム用に作った曲）
// bpm=速さ key=基準の高さ sc=音階 ch=1小節ごとの和音 mel=メロディ（1小節8つ。数字=音階の番号 -=のばす .=休み）
// arp=伴奏の動き dr=太鼓 [低い音,高い音,しゃかしゃか] ld=メロディの音色 v=音量
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],YO=[0,2,5,7,9];
const SONGS={
 // トップ画面・集合場所：月夜の散歩道
 title:{bpm:100,key:65,sc:MAJ,ld:'box',v:1,arp:'0212 0212',dr:['x...x...','........','..x...x.'],ch:[0,5,3,4,0,5,3,4,3,4,2,5,3,4,0,0],
  mel:['4 - 2 4 7 - 4 -','5 - 4 2 5 - - -','3 - 5 7 9 - 7 5','6 - 5 4 1 - - -','4 - 2 4 7 - 9 -','9 - 8 7 5 - - -','3 5 7 5 9 7 5 3','6 - 8 - 4 - - -','5 - 5 7 5 - 3 -','6 - 6 8 6 - 4 -','4 - 6 4 9 - 8 6','7 - 5 - 9 - - -','3 5 7 9 7 - 5 -','4 6 8 10 8 - 6 -','7 - 4 2 4 7 9 7','7 - - - . . . .']},
 // 明るい景色の道中
 day:{bpm:132,key:60,sc:MAJ,ld:'flute',v:.9,arp:'0.2.1.2.',dr:['x...x...','..x...x.','x.xxx.xx'],ch:[0,0,3,3,4,4,0,4,5,2,3,0,3,1,4,4],
  mel:['0 2 4 . 4 2 4 .','7 - 4 - 2 - - .','3 5 7 . 7 5 7 .','9 - 7 - 5 - - .','4 6 8 . 8 6 8 .','9 8 6 8 4 - - .','7 . 4 . 2 4 2 0','1 - 4 - 1 - - .','5 - 7 9 - 7 5 -','4 - 6 9 - 8 6 -','5 7 5 3 5 - 7 -','4 2 0 2 4 - - .','3 . 5 . 7 . 5 .','1 . 3 . 5 . 3 .','4 4 6 6 8 8 6 8','11 - 8 - 6 - 4 -']},
 // 暗い景色の道中：静かで少しあやしい
 night:{bpm:104,key:57,sc:MIN,ld:'box',v:1.05,arp:'0121 2121',dr:['x.....x.','....x...','..x...x.'],ch:[0,5,2,6,0,3,4,4,3,6,2,5,3,4,0,0],
  mel:['7 - - 4 7 - 9 -','9 - - 7 5 - - -','9 - - 8 6 - 4 -','8 - 6 - 10 - - -','11 - - 9 7 - 4 -','10 - 9 7 5 - 3 -','8 - 6 - 4 - 6 -','8 - - - . . . .','7 - 5 - 10 - 9 7','8 - 6 - 10 - - -','9 - 8 6 9 - 11 -','12 - 9 - 7 - - -','10 - - 9 7 - 5 -','8 - - 6 4 - 6 -','7 - 4 - 2 - 4 -','7 - - - . . . .']},
 // 荒野・浜辺・もみじなどの道中：和風
 wa:{bpm:120,key:62,sc:YO,ld:'pluck',v:1.05,arp:'0.1.2.1.',dr:['x..x..x.','....x...','x.x.x.x.'],ch:[0,0,2,0,2,4,2,0,3,4,2,0,3,1,2,0],
  mel:['5 6 7 - 9 - 7 -','6 - 5 6 7 - - .','9 10 9 7 6 - 7 -','5 - - - . . 5 6','7 . 7 9 10 - 9 -','11 - 10 9 11 - - .','9 7 6 7 9 10 7 6','5 - - - . . . .','8 - 8 10 8 - 7 -','9 - 11 9 8 - - -','7 - 9 7 6 - 4 -','5 - 7 5 5 - - .','8 7 5 7 8 - 10 -','6 - 8 6 5 - 3 -','4 . 6 . 7 . 6 .','5 - - - . . . .']},
 // お店
 shop:{bpm:112,key:67,sc:MAJ,ld:'pluck',v:.9,arp:'0.2.0.2.',dr:['x...x...','..x...x.','........'],ch:[0,5,1,4,0,5,1,4,3,2,1,0,3,4,0,4],
  mel:['4 . 2 . 4 5 4 .','7 . 5 . 2 - - .','3 . 1 . 3 4 5 .','4 . 6 . 1 - - .','4 . 2 . 4 5 7 .','9 . 7 . 5 - - .','8 7 5 3 5 . 3 .','4 . 1 . 4 . . .','5 - 3 5 7 - 5 .','4 - 2 4 6 - 4 .','3 - 1 3 5 - 3 .','2 - 0 2 4 - - .','5 . 7 . 5 3 5 .','6 . 8 . 6 4 6 .','7 . 4 . 2 . 4 .','8 . . 6 4 . . .']},
 // 1面・2面のボス
 boss:{bpm:152,key:50,sc:MIN,ld:'brass',v:.85,arp:'0000 0000',lo:1,dr:['x..xx.x.','..x...x.','xxxxxxxx'],ch:[0,0,5,6,0,0,5,4,3,3,0,0,5,6,4,4],
  mel:['7 - 7 9 11 - 9 7','11 - - - 9 - 7 -','12 - 11 9 12 - - -','13 - 12 10 8 - - -','7 - 7 9 11 - 14 -','13 - 11 - 9 - 7 -','12 11 9 11 12 - 9 -','11 - 8 - 6 - 8 -','10 - 10 12 14 - 12 10','12 - - - 10 - 7 -','11 - 11 9 7 - 9 11','9 - - - 7 - 4 -','12 - 9 - 12 13 14 -','13 - 10 - 13 12 10 -','11 - 13 - 11 - 8 -','11 - 8 - 6 - 4 -']},
 // 3面のボス：いちばん激しい
 last:{bpm:168,key:48,sc:MIN,ld:'brass',v:.85,arp:'0201 0201',lo:1,dr:['x.xx..x.','..x...xx','xxxxxxxx'],ch:[0,6,5,4,0,6,5,4,3,0,3,0,5,6,0,4],
  mel:['7 . 7 7 9 - 11 -','13 - 10 - 8 - 10 -','12 - 9 - 7 - 9 -','8 - 11 - 13 - - -','14 . 14 14 13 - 11 -','13 - 10 - 13 - 15 -','14 - 12 - 9 - 12 -','11 - - - 13 - 15 -','14 - 12 10 14 - 12 10','11 - 9 7 11 - 9 7','12 10 12 14 17 - 14 -','16 - 14 - 11 - - -','12 - 14 - 16 - 14 -','13 - 15 - 17 - 15 -','14 - 11 - 9 - 7 -','8 - 11 - 13 - 11 -']},
 // 物語の場面
 story:{bpm:72,key:62,sc:MIN,ld:'box',v:1,arp:'0.1.2.1.',ch:[0,5,2,6,3,0,5,4],
  mel:['7 - - - 9 - 11 -','12 - - 11 9 - - -','11 - - 9 6 - - -','8 - - - 10 - - -','10 - - 9 7 - - -','9 - - 7 4 - - -','5 - 7 - 9 - 7 -','8 - - - . . . .']},
 // 全クリ
 win:{bpm:126,key:60,sc:MAJ,ld:'flute',v:1,arp:'0121 2121',dr:['x...x...','..x...x.','x.x.x.xx'],ch:[0,4,5,3,0,4,3,4,3,4,2,5,1,4,0,0],
  mel:['7 . 7 7 9 - 11 -','11 - 8 - 6 - 8 -','9 - 7 - 9 - 12 -','12 - 10 - 7 - - -','11 . 11 11 9 - 7 -','8 - 11 - 13 - 11 -','12 - 10 - 14 - 12 -','11 - - - 8 - - -','10 - 12 - 14 - 12 10','11 - 13 - 15 - 13 11','13 - 11 - 9 - 11 -','12 - 9 - 7 - - -','8 - 10 - 12 - 10 -','11 - 13 - 15 - 13 -','14 - 11 - 9 - 11 -','14 - - - . . . .']}};
for(const s of Object.values(SONGS)){s.mel=s.mel.map(b=>b.split(' '));s.arp=s.arp.replace(' ','');s.st=30/s.bpm}
const hz=(s,d,o=0)=>{const n=s.sc.length;return 440*2**((s.key-69+s.sc[((d%n)+n)%n]+12*(Math.floor(d/n)+o))/12)};
let nzB=null;
function voice(c,out,type,f,t,d,v,atk=.008,cut=0){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0004,t+atk+d);let e=g;if(cut){e=c.createBiquadFilter();e.type='lowpass';e.frequency.value=cut;g.connect(e)}o.connect(g);e.connect(out);o.start(t);o.stop(t+atk+d+.02)}
function noise(c,out,t,d,v,hp){if(!nzB||nzB.sampleRate!=c.sampleRate){nzB=c.createBuffer(1,c.sampleRate/4,c.sampleRate);const a=nzB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=nzB;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+d+.01)}
// i番目の8分音符を、時刻tに鳴らす
function playStep(c,out,s,i,t){const bar=Math.floor(i/8)%s.mel.length,k=i%8,m=s.mel[bar],r=s.ch[bar],v=s.v,L=s.st;
  if(m[k]!='-'&&m[k]!='.'){let n=1;while(k+n<8&&m[k+n]=='-')n++;const f=hz(s,+m[k]),d=L*n;
    if(s.ld=='box'){voice(c,out,'sine',f*2,t,Math.max(.5,d),.05*v,.004);voice(c,out,'triangle',f,t,Math.max(.4,d),.05*v,.004)}
    if(s.ld=='flute'){voice(c,out,'triangle',f*2,t,d*1.15,.05*v,.025);voice(c,out,'sine',f,t,d,.03*v,.03)}
    if(s.ld=='pluck'){voice(c,out,'triangle',f*2,t,.32,.055*v,.003);voice(c,out,'square',f,t,.16,.022*v,.003,1800)}
    if(s.ld=='brass'){voice(c,out,'square',f*2,t,d*1.1,.03*v,.012,2200);voice(c,out,'sawtooth',f,t,d,.028*v,.012,1500)}}
  const a=s.arp[k];if(a!='.')voice(c,out,s.lo?'sawtooth':'triangle',hz(s,r+a*2,s.lo?0:0),t,L*(s.lo?.8:1.3),(s.lo?.026:.03)*v,.005,s.lo?700:1500);
  if(k==0)for(const q of[0,2,4])voice(c,out,'sine',hz(s,r+q),t,L*8.5,.014*v,.12);
  if(s.dr?(k%4==0||s.lo&&k%2==0):k==0)voice(c,out,'triangle',hz(s,r,s.lo?-1:-1),t,L*(s.lo?1.6:3),.07*v,.006,600);
  if(s.dr){const[a,b,h]=s.dr;if(a[k]=='x'){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.1*v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.16);o.connect(g).connect(out);o.start(t);o.stop(t+.18)}
    if(b[k]=='x')noise(c,out,t,.11,.028*v,1500);if(h[k]=='x')noise(c,out,t,.035,k%2?.008*v:.013*v,7000)}}
// 場面に合う曲を選ぶ
function songOf(){if(!$("unlock").hidden)return"win";if(!$("end").hidden)return W?.on==3?null:"win";if(tale)return'story';if(mode!='play'||!W)return'title';if(W.on==3)return null;
  if(W.e.some(e=>ET[e.t].boss))return W.st==2?'last':'boss';if(shopOn||nearShop())return'shop';const b=stg(W.st);return b.dk?'night':/荒野|もみじ|浜/.test(b.n)?'wa':'day'}
const BGMV=1; // BGMの音量
const bgm={k:null,i:0,t:0,g:null};
function music(){if(!ac||ac.state!='running')return;const k=sndM==0?songOf():null,n=ac.currentTime;
  if(k!==bgm.k){if(bgm.g){const g=bgm.g;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.linearRampToValueAtTime(0,n+.35);setTimeout(()=>g.disconnect(),900)}bgm.k=k;bgm.g=null;if(k){bgm.g=ac.createGain();bgm.g.gain.value=BGMV;bgm.g.connect(ac.destination);bgm.i=0;bgm.t=n+.3}}
  if(!k)return;const s=SONGS[k];if(bgm.t<n-.1)bgm.t=n+.05;while(bgm.t<n+.3){playStep(ac,bgm.g,s,bgm.i++,bgm.t);bgm.t+=s.st}}
