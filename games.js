// The four newer pier games. Each keeps its state in G. index.html passes in helpers through Pier.init.
const Pier=(()=>{
let X,cur=null,G=null,timer=null;
const rnd=n=>Math.random()*n|0,shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const b=(v,html,c='',d='')=>`<button data-a="g" data-v="${v}" class="${c}" ${d}>${html}</button>`;
const INFO={rock:['The Rock Shop','Match three'],tiles:['Tearoom Tiles','Mahjong'],arrows:['Harbour Muddle','Arrow escape'],yarn:['Knit and Natter','Wool sorting'],kitchen:['Full English','Kitchen rush']};
const win=(k,m)=>{G.over=m+' You win '+X.win(k)+'.';G.won=1};
const over=()=>`<h2>${G.over}</h2>${b('again',G.won?'Next level':'Have another go','go')}`;

// ---------- mahjong: clear matching pairs that have a free side ----------
const SHAPES=[[[0,0,0,7,4],[1,1,1,5,2],[3,1,2,1,2]],[[0,0,0,7,6],[1,1,1,5,4],[3,2,2,1,2]],[[0,0,0,7,7],[1,1,1,5,5],[2,2,2,3,2]]];
const FACES=['Shell','Sea glass','Driftwood','Teapot','Starfish','Lolly','Bucket','Egg','Bacon','Beans','Mushroom','Toast','Tea','Tomato','Strawberry','Lightbulb','Umbrella','Hot water bottle','Pillow','Juice'];
const open=(t,all)=>{const at=(x,z)=>all.some(o=>o.on&&o.y===t.y&&o.x===x&&o.z===z);return t.on&&!all.some(o=>o.on&&o.x===t.x&&o.y===t.y&&o.z>t.z)&&(!at(t.x-1,t.z)||!at(t.x+1,t.z))};
function deal(all){ // hand out faces in an order that can always be undone
 const live=all.filter(t=>t.on);
 for(let n=0;n<400;n++){let left=live.map(t=>({...t})),f=shuf(Array.from({length:live.length/2},(_,i)=>FACES[(i+n)%FACES.length])),ok=1,out=new Map();
  while(f.length){const fr=shuf(left.filter(t=>open(t,left))).sort((a,c)=>c.z-a.z+(Math.random()-.5)*1.4);if(fr.length<2){ok=0;break}const k=f.pop();for(const t of fr.slice(0,2)){out.set(t.i,k);left.find(o=>o.i===t.i).on=0}left=left.filter(o=>o.on)}
  if(ok){live.forEach(t=>t.f=out.get(t.i));return true}}
 const f=shuf(live.map(t=>t.f));live.forEach((t,i)=>t.f=f[i]);return false}
const tiles={
 start(l){const s=SHAPES[l<3?0:l<8?1:2],t=[];for(const[c,r,z,w,h]of s)for(let y=0;y<h;y++)for(let x=0;x<w;x++)t.push({i:t.length,x:c+x,y:r+y,z,on:1});G={t,rows:s[0][4],sel:null,hint:[],msg:''};deal(t)},
 pairs(){const f=G.t.filter(t=>open(t,G.t));for(const a of f)for(const c of f)if(a.i<c.i&&a.f===c.f)return[a.i,c.i];return null},
 act(v){if(v==='hint'){G.hint=tiles.pairs()||[];G.msg=G.hint.length?'':'No pairs left. Shuffle them.';return}if(v==='shuffle'){deal(G.t);G.sel=null;G.hint=[];G.msg='Shuffled.';return}
  const t=G.t[+v];G.msg='';if(!open(t,G.t)){G.msg='That one\u2019s boxed in. It needs a free side.';return}
  if(G.sel==null||G.sel===t.i){G.sel=G.sel===t.i?null:t.i;return}const o=G.t[G.sel];if(o.f===t.f){o.on=t.on=0;G.sel=null;G.hint=[];if(!G.t.some(x=>x.on))win('tiles','All cleared!');else if(!tiles.pairs())G.msg='No pairs left. Shuffle for free.'}else G.sel=t.i},
 scene(){return`<div class="mj" style="height:${G.rows*54+18}px">${G.t.filter(t=>t.on&&!G.t.some(o=>o.on&&o.x===t.x&&o.y===t.y&&o.z>t.z)).map(t=>`<button data-a="g" data-v="${t.i}" aria-label="${t.f}${open(t,G.t)?'':', blocked'}" class="${G.sel===t.i?'on':''}${G.hint.includes(t.i)?' hint':''}${open(t,G.t)?'':' shut'}" style="left:calc(${t.x*100/7}% + ${6-t.z*3}px);top:${t.y*54+12-t.z*5}px;z-index:${t.z*10+t.y}">${X.sv(X.IC[t.f],34)}</button>`).join('')}</div>`},
 panel(){return`<p>Pair up matching tiles. A tile needs its left or right side free. <b>${G.t.filter(t=>t.on).length} left.</b></p>${G.msg?`<p class="say">${G.msg}</p>`:''}<div class="two">${b('hint','Show me one')}${b('shuffle','Shuffle')}</div>`}};

// ---------- arrows: slide each one off the board in the right order ----------
const D=[[0,-1],[1,0],[0,1],[-1,0]],AC=['#c23b32','#2f6fa8','#0f6b74','#7a4fb0','#a85a10','#17324d'];
const arrows={
 start(l){const w=Math.min(8,5+(l>>1)),h=Math.min(9,6+(l>>1)),occ=new Set(),a=[],key=(x,y)=>x+','+y,inn=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
  for(let n=0;n<1500;n++){const x=rnd(w),y=rnd(h),d=rnd(4),[dx,dy]=D[d];if(occ.has(key(x,y)))continue;const ray=new Set();let ok=1;for(let i=1;inn(x+dx*i,y+dy*i);i++){const k=key(x+dx*i,y+dy*i);if(occ.has(k)){ok=0;break}ray.add(k)}if(!ok)continue;
   const c=[[x,y]],own=new Set([key(x,y)]);let p=[x-dx,y-dy];const len=2+rnd(Math.min(5,2+l));while(c.length<len&&inn(...p)&&!occ.has(key(...p))&&!own.has(key(...p))&&!ray.has(key(...p))){c.push(p);own.add(key(...p));const q=shuf(D).map(([u,v])=>[p[0]+u,p[1]+v]).find(([u,v])=>inn(u,v)&&!occ.has(key(u,v))&&!own.has(key(u,v))&&!ray.has(key(u,v)));if(!q)break;p=q}
   if(c.length<2)continue;own.forEach(k=>occ.add(k));a.push({c,d,col:AC[a.length%AC.length],on:1})}
  G={w,h,a,out:-1,bad:-1,msg:''}},
 blocked(i){const{c,d}=G.a[i],[dx,dy]=D[d];for(let n=1;n<12;n++){const x=c[0][0]+dx*n,y=c[0][1]+dy*n;const j=G.a.findIndex((o,k)=>k!==i&&o.on&&o.c.some(q=>q[0]===x&&q[1]===y));if(j>=0)return j}return-1},
 act(v){if(G.out>=0)return;const i=+v,j=arrows.blocked(i);if(j>=0){G.bad=j;G.msg='Something\u2019s in the way. Move the flashing one first.';return}G.bad=-1;G.msg='';G.out=i;const g=G;setTimeout(()=>{if(G!==g)return;g.a[i].on=0;g.out=-1;if(!g.a.some(o=>o.on))win('arrows','Everyone\u2019s out!');X.draw()},280)},
 scene(){const Z=40;return`<div><svg class="arr" viewBox="-4 -4 ${G.w*Z+8} ${G.h*Z+8}" style="max-height:440px">${Array.from({length:G.w*G.h},(_,i)=>`<circle cx="${(i%G.w+.5)*Z}" cy="${((i/G.w|0)+.5)*Z}" r="2" fill="#8ccbd0"/>`).join('')}${G.a.map((o,i)=>{if(!o.on)return'';const p=o.c.map(q=>[(q[0]+.5)*Z,(q[1]+.5)*Z]),[dx,dy]=D[o.d],[x,y]=p[0],hx=x+dx*13,hy=y+dy*13,path='M'+p.map(q=>q.join(' ')).reverse().join('L');return`<g data-a="g" data-v="${i}" role="button" tabindex="0" aria-label="Arrow pointing ${['up','right','down','left'][o.d]}" class="${G.bad===i?'bad':''}" style="${G.out===i?`transform:translate(${dx*400}px,${dy*400}px)`:''}"><path d="${path}" stroke="#fff" stroke-opacity=".01" stroke-width="38" fill="none"/><path d="${path}" stroke="#fff" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${hx+dx*5} ${hy+dy*5}L${x-dy*14} ${y-dx*14}L${x+dy*14} ${y+dx*14}z" fill="${o.col}" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/><path d="${path}" stroke="${o.col}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`}).join('')}</svg></div>`},
 panel(){return`<p>Tap an arrow to send it off the way it points. It can\u2019t pass through the others. <b>${G.a.filter(o=>o.on).length} to go.</b></p>${G.msg?`<p class="say">${G.msg}</p>`:''}`}};

// ---------- yarn: three balls of one colour knit a row of the scarf ----------
const WOOL=[['red','#c23b32'],['yellow','#f0b429'],['teal','#2c9c8c'],['purple','#9a63c4'],['blue','#2f6fa8'],['pink','#e88b9a'],['orange','#e9782b']],TRAY=6;
const ball=(c,s=44)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="${WOOL[c][1]}"/><path d="M6 14q14-6 27 6M5 22q14-6 26 9M12 6q14 4 22 14M9 31q10-16 25-19" stroke="#fff" stroke-opacity=".55" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>`;
function knit(tray){const c=tray.find(x=>tray.filter(y=>y===x).length>=3);if(c==null)return[tray,null];let n=0;return[tray.filter(x=>!(x===c&&n++<3)),c]}
function possible(cols){for(let n=0;n<80;n++){const q=cols.map(c=>c.slice());let t=[];for(;;){const o=q.map((c,i)=>c.length?i:-1).filter(i=>i>=0);if(!o.length)return true;const cnt=i=>t.filter(x=>x===q[i][0]).length;o.sort((a,c)=>cnt(c)-cnt(a)+(Math.random()-.5)*1.5);t.push(q[o[0]].shift());t=knit(t)[0];if(t.length>=TRAY)break}}return false}
const yarn={
 start(l){const kinds=Math.min(7,4+(l>>1)),sets=Math.min(16,6+l);let cols;do{const a=shuf(Array.from({length:sets},(_,i)=>i%kinds).flatMap(c=>[c,c,c]));cols=[[],[],[],[],[]];a.forEach((c,i)=>cols[i%5].push(c))}while(!possible(cols));G={cols,first:cols.map(c=>c.slice()),tray:[],rows:[],sets,past:[],msg:''}},
 act(v){if(v==='undo'){const p=G.past.pop();if(p){Object.assign(G,JSON.parse(p));G.msg=''}return}if(v==='restart'){Object.assign(G,{cols:G.first.map(c=>c.slice()),tray:[],rows:[],past:[],msg:''});return}
  const c=G.cols[+v];if(!c.length)return;if(G.tray.length>=TRAY){G.msg='The basket\u2019s full. Undo a few, it\u2019s free.';return}G.past.push(JSON.stringify({cols:G.cols,tray:G.tray,rows:G.rows}));G.msg='';G.tray=[...G.tray,c.shift()];const[t,k]=knit(G.tray);G.tray=t;if(k!=null)G.rows=[...G.rows,k];if(G.cols.every(c=>!c.length))win('yarn','What a scarf!');else if(G.tray.length>=TRAY)G.msg='The basket\u2019s full. Undo a few, it\u2019s free.'},
 scene(){return`<div class="wool"><div class="scarf" aria-label="${G.rows.length} of ${G.sets} rows knitted">${Array.from({length:G.sets},(_,i)=>`<i style="background:${G.rows[i]!=null?WOOL[G.rows[i]][1]:'#3b6680'}"></i>`).join('')}</div><div class="cols">${G.cols.map((c,i)=>`<div>${c.slice(1,5).reverse().map(x=>ball(x,34)).join('')}${c.length?`<button data-a="g" data-v="${i}" aria-label="Take the ${WOOL[c[0]][0]} wool">${ball(c[0],52)}</button>`:'<span class="gone"></span>'}<small>${c.length||''}</small></div>`).join('')}</div><div class="tray" aria-label="Basket">${Array.from({length:TRAY},(_,i)=>`<span>${G.tray[i]!=null?ball(G.tray[i],40):''}</span>`).join('')}</div></div>`},
 panel(){return`<p>Tap the front balls of wool. Three of one colour in the basket knit a row of the scarf.</p>${G.msg?`<p class="say">${G.msg}</p>`:''}<div class="two">${b('undo','Undo','',G.past.length?'':'disabled')}${b('restart','Start this one again')}</div>`}};

// ---------- kitchen: cook what people ask for ----------
const COOK={Egg:2.5,Bacon:3,Sausage:4,Beans:2.5,Toast:2,Tea:1.5};
const kitchen={
 start(l){G={go:0,calm:X.calm(),t:80,hob:[null,null,null,null],who:[null,null,null],served:0,need:4+Math.min(8,l),l,next:0,msg:''}},
 begin(){G.go=1;G.next=0;clearInterval(timer);timer=setInterval(kitchen.tick,200);kitchen.join();kitchen.join()},
 join(){const i=G.who.findIndex(w=>!w);if(i<0)return;const n=1+rnd(Math.min(3,1+(G.l>>1)+1)),items=Array.from({length:n},()=>Object.keys(COOK)[rnd(Math.min(6,4+G.l))]);G.who[i]={look:X.face(),items,left:items.slice(),p:1}},
 tick(){if(cur!=='kitchen'||!G||!G.go||G.over){clearInterval(timer);return}if(document.hidden)return;let change=0;
  G.hob.forEach((h,i)=>{if(!h||h.done)return;h.p=Math.min(1,h.p+.2/COOK[h.k]);if(h.p>=1){h.done=1;change=1}const e=document.getElementById('hob'+i);if(e)e.style.width=h.p*100+'%'});
  if(!G.calm){G.t-=.2;const e=document.getElementById('clock');if(e)e.textContent=Math.ceil(G.t)+' seconds';G.who.forEach((w,i)=>{if(!w)return;w.p-=.2/(34-Math.min(12,G.l));const e=document.getElementById('pat'+i);if(e)e.style.width=Math.max(0,w.p*100)+'%';if(w.p<=0){G.who[i]=null;G.msg='One wandered off. Plenty more where they came from.';change=1}})}
  G.next-=.2;if(G.next<=0&&G.who.some(w=>!w)){kitchen.join();G.next=3;change=1}
  if(G.t<=0){G.over='Time\u2019s up. You served '+G.served+' of '+G.need+'.';G.won=0;change=1}
  if(change)X.draw()},
 act(v){if(v==='begin')return kitchen.begin();if(v==='calm'){G.calm=X.calm(!G.calm);return}const[k,a]=v.split(':');G.msg='';
  if(k==='cook'){const i=G.hob.findIndex(h=>!h);if(i<0){G.msg='The hob\u2019s full. Serve something or bin it.';return}G.hob[i]={k:a,p:0}}
  if(k==='hob'){const h=G.hob[+a];if(!h)return;if(!h.done){G.msg='Not ready yet.';return}const w=G.who.filter(Boolean).sort((x,y)=>x.p-y.p).find(w=>w.left.includes(h.k));if(!w){G.hob[+a]=null;G.msg='Nobody wanted that. The gulls did.';return}G.hob[+a]=null;w.left.splice(w.left.indexOf(h.k),1);if(!w.left.length){G.who[G.who.indexOf(w)]=null;G.served++;if(G.served>=G.need)win('kitchen','Everyone\u2019s fed!')}}},
 scene(){if(!G.go)return`<div class="kit"><div class="who3">${[0,1,2].map(()=>`<div>${X.person(X.face(),84)}</div>`).join('')}</div></div>`;
  return`<div class="kit"><div class="who3">${G.who.map((w,i)=>w?`<div>${X.person(w.look,70)}<div class="want">${w.items.map((k,n)=>{const got=w.items.slice(0,n+1).filter(x=>x===k).length<=w.items.filter(x=>x===k).length-w.left.filter(x=>x===k).length;return`<span class="${got?'got':''}">${X.sv(X.IC[k],30)}</span>`}).join('')}</div>${G.calm?'':`<div class="meter"><i id="pat${i}" style="width:${Math.max(0,w.p*100)}%"></i></div>`}</div>`:'<div></div>').join('')}</div><div class="hob">${G.hob.map((h,i)=>`<button data-now data-a="g" data-v="hob:${i}" class="${h?.done?'ready':''}" aria-label="${h?h.k+(h.done?', ready to serve':', cooking'):'Empty hob'}">${h?X.sv(X.IC[h.k],38):''}<span class="meter"><i id="hob${i}" style="width:${h?h.p*100:0}%"></i></span></button>`).join('')}</div></div>`},
 panel(){return G.go?`<p><b>${G.served} of ${G.need} fed.</b> ${G.calm?'No clock, no rush.':'<span id="clock">'+Math.ceil(G.t)+' seconds</span> left.'} ${G.msg}</p><div class="grid three">${Object.keys(COOK).slice(0,Math.min(6,4+G.l)).map(k=>`<button data-now data-a="g" data-v="cook:${k}">${X.sv(X.IC[k],34)}${k}</button>`).join('')}</div>`:`<h2>Feed ${G.need} hungry people</h2><p>Tap food to cook it. When it glows, tap it to serve.</p>${b('calm',G.calm?'No clock: on':'No clock: off')}${b('begin','Start cooking','go')}`}};
const ALL={tiles,arrows,yarn,kitchen};
return{INFO,init(x){X=x},get cur(){return cur},open(k){cur=k;if(ALL[k])ALL[k].start(X.level(k))},leave(){cur=null;G=null;clearInterval(timer)},
 act(v){if(!G)return;if(v==='again'){ALL[cur].start(X.level(cur));return}if(!G.over)ALL[cur].act(v)},
 view(){return[ALL[cur].scene(),`<h2>${INFO[cur][0]}, level ${G.over&&G.won?X.level(cur)-1:X.level(cur)}</h2>`+(G.over?over():ALL[cur].panel())]},
 peek:()=>G,free:t=>open(t,G.t),blocked:i=>arrows.blocked(i)}
})();
