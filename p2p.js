// claude.ai の外（GitHub Pages など）で合言葉プレイをするための通信。
// 最初の引き合わせだけ PeerJS の無料サーバーを使い、その後は参加者どうしが直接つながる。
// server に {host,port,path,secure} を入れると、自前の引き合わせサーバーに変えられる。
const P2P={server:null,slots:5,async room(word){
  const ch=[...word.normalize('NFKC').trim().toLowerCase()];if(ch.length<6||new Set(ch).size<4)throw Error('合言葉は6文字以上で、同じ文字のくり返しを避ける。他人に当てられにくい言葉がよい。');
  if(!globalThis.crypto?.subtle)throw Error('安全な接続（httpsで始まるURL）で開いたときだけ使える。');
  if(!window.Peer)await new Promise((ok,ng)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>ng(Error('通信用のファイル（peerjs.min.js）が見つからない。'));document.head.append(s)});
  // 合言葉そのものは送らない。時間のかかる計算で「部屋の番号」と「確認用の鍵」に変え、総当たりで当てにくくする
  const E=new TextEncoder(),site=location.protocol=='file:'?'file':location.host+location.pathname.replace(/[^/]*$/,''),b=await crypto.subtle.importKey('raw',E.encode(word.normalize('NFKC').trim().toLowerCase()),'PBKDF2',false,['deriveBits']);
  const d=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode('usa-road|'+site),iterations:600000},b,384)),key=await crypto.subtle.importKey('raw',d.slice(16),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
  return{join:()=>P2P.join('uro-'+P2P.hex(d.slice(0,16)),key)}},
 // この接続だけの証明書の番号（両端で同じ並び）。確認の計算に混ぜ、間に入って中継する相手を見破る
 async bind(c){const p=c.peerConnection,f=d=>{const l=[...(d?.sdp||'').matchAll(/^a=fingerprint:[ \t]*(\S+)[ \t]+(\S+)/gmi)].map(x=>x[1].toLowerCase()+' '+x[2].toLowerCase()),u=[...new Set(l)];
   if(u.length!=1||!/^sha-256 ([0-9a-f]{2}:){31}[0-9a-f]{2}$/.test(u[0]))throw Error('bad fingerprint');return u[0]},me_=f(p?.localDescription),you=f(p?.remoteDescription);
  // 対応するブラウザでは、実際の通信で使われた相手の証明書とも照合する
  const t=p.sctp?.transport;if(t?.getRemoteCertificates){const der=t.getRemoteCertificates()[0];if(!der||'sha-256 '+P2P.hex(new Uint8Array(await crypto.subtle.digest('SHA-256',der))).match(/../g).join(':')!==you)throw Error('certificate mismatch')}
  return[me_,you].sort().join('|')},
 hex:u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join(''),rand:n=>P2P.hex(crypto.getRandomValues(new Uint8Array(n))),
 // 同じ合言葉の人どうしは「合言葉の番号-席」という名前で引き合わせる
 claim(id){return new Promise((ok,ng)=>{const p=new Peer(id,P2P.server||undefined),t=setTimeout(()=>{p.destroy();ng(Error('通信サーバーから返事がない。少し待ってからもう一度押す。'))},9000);
  p.once('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{if(p.open)return;clearTimeout(t);p.destroy();e.type=='unavailable-id'?ok(null):ng(Error('通信サーバーにつながらない。回線を確認する。会社の回線では使えない場合がある。'))})})},
 async join(name,key){let peer=null,slot=0;for(;slot<P2P.slots&&!peer;slot++)peer=await P2P.claim(name+'-'+slot);if(!peer)throw Error('この合言葉は満員です（3人まで）。');
  const sid=P2P.rand(5),me_=peer.id.slice(name.length+1)+'_'+sid,all=new Map();let mine={},i=0,left=false,tick=Date.now(),off=0;
  const valid=id=>typeof id=='string'&&id.startsWith(name+'-')&&/^[0-4]$/.test(id.slice(name.length+1))&&id!==peer.id;
  // つないだ相手が本当に合言葉を知っているか、互いに問題を出して確かめる。確かめるまで何も送らず、何も受け取らない
  const bytes=(...a)=>new TextEncoder().encode(a.join('|'));
  const add=c=>{const ask=P2P.rand(16);let ok=false,answered=false;if(left||!valid(c.peer)){c.close();return}let r=all.get(c.peer);if(!r)all.set(c.peer,r={cs:new Set(),sid:'',i:-1,p:null,t:0});
   c.on('open',()=>{c.send({ask});setTimeout(()=>{if(!ok)c.close()},8000)});
   const pass=()=>{ok=true;r.cs.delete(c);r.cs.add(c);if(r.cs.size>3){const o=[...r.cs][0];r.cs.delete(o);o.close()}send(c)};c.on('close',()=>{r.cs.delete(c);if(!r.cs.size)r.p=null});c.on('error',()=>{});
   c.on('data',async m=>{if(!m||typeof m!='object')return;try{
    if(typeof m.ask=='string'){if(answered||!/^[0-9a-f]{32}$/.test(m.ask))return;answered=true;const g=await crypto.subtle.sign('HMAC',key,bytes(m.ask,peer.id,c.peer,await P2P.bind(c)));if(c.open)c.send({ans:P2P.hex(new Uint8Array(g))});return}
    if(typeof m.ans=='string'){if(ok||!/^[0-9a-f]{64}$/.test(m.ans))return;const g=Uint8Array.from(m.ans.match(/../g),x=>parseInt(x,16));if(await crypto.subtle.verify('HMAC',key,g,bytes(ask,c.peer,peer.id,await P2P.bind(c))))pass();else c.close();return}}catch{c.close();return}
    if(!ok||typeof m.s!='string'||!/^[0-9a-f]{10}$/.test(m.s)||m.s===r.gone)return;if(m.bye){if(m.s===r.sid){r.gone=m.s;r.p=null}return}if(!Number.isSafeInteger(m.i)||!m.p||typeof m.p!='object')return;
    // 同じ席に新しい人が来たら、前の人の古い接続は捨てる
    if(m.s!==r.sid){r.sid=m.s;r.i=-1;for(const o of[...r.cs])if(o!==c){r.cs.delete(o);o.close()}}if(m.i<=r.i)return;r.on=c;r.i=m.i;r.p=m.p;r.t=Date.now()})};
  const send=c=>{if(c.open&&(c.dataChannel?.bufferedAmount||0)<65536)try{c.send({s:sid,i,p:mine})}catch{}};
  peer.on('connection',add);peer.on('disconnected',()=>{if(!left)setTimeout(()=>{if(!left&&!peer.destroyed)peer.reconnect()},1500)});
  for(let k=0;k<P2P.slots;k++){const id=name+'-'+k;if(id!==peer.id){const c=peer.connect(id,{serialization:'json',reliable:false});if(c)add(c)}}
  await new Promise(r=>setTimeout(r,2500));
  return{peers:()=>{const n=Date.now(),l=[{peer:me_,sameTab:true,presence:mine}];for(const[id,r]of all)if(r.p&&n-r.t<5000)l.push({peer:id.slice(name.length+1)+'_'+r.sid,sameTab:false,presence:r.p});return l},
   presence:async p=>{mine={...mine,...JSON.parse(JSON.stringify(p))};i++;for(const r of all.values()){const c=r.on?.open&&r.cs.has(r.on)?r.on:[...r.cs].reverse().find(c=>c.open);if(c)send(c)}},
   // 画面が眠っていた場合は「切れていた」と伝え、隊長の引き継ぎを正しく扱う
   connected:()=>{const n=Date.now();if(n-tick>3000)off=n+1000;tick=n;return n>=off},
   leave:async()=>{left=true;for(const r of all.values())for(const c of r.cs)if(c.open)try{c.send({s:sid,bye:1})}catch{}await new Promise(r=>setTimeout(r,250));peer.destroy();all.clear()}}}};
