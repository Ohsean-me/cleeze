/* Cleeze game, part 2 of 11: js/level.js. All parts share one scope and run in order (see index.html). */
/* ---------- level generator ---------- */
// Every bead starts out of place. Beads are the picture's own colours (same counts), laid out as
// clumps (diagonals count) of at least 3, so a tap grabs a satisfying group. A few colours also form a cycle
// (A on B's spots, B on C's, C on A's) as neighbouring clumps; levels marked cy lean on that cycle. Several layouts are
// tried and the one with the fewest lonely beads / beads already in place wins.
const rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function makeLevel(P,lvl,_try=0,_t0=performance.now()){
  const W=P.w,H=P.h,act=[],back=new Int32Array(W*H).fill(-1);P.cells.forEach((c,i)=>{if(c>=0){back[i]=act.length;act.push(i)}}); // void cells (-1) are not part of the board
  const n=act.length,tgt=act.map(i=>P.cells[i]);
  const f=Math.max(1,Math.min(10,lvl|0)),big=Math.max(1,Math.sqrt(n/220)),cMin=Math.round((3+f*.6)*Math.min(big,1.6)),cMax=Math.round((4+f*3)*big); // big boards get bigger clumps so they never turn into a tapping chore // clump size: small = fiddly, big = too easy
  const N4=[[1,0],[-1,0],[0,1],[0,-1]],N8=[...N4,[1,1],[1,-1],[-1,1],[-1,-1]];
  const nbs=D=>[...Array(n)].map((_,i)=>{const x=act[i]%W,y=act[i]/W|0,o=[];for(const[a,d]of D){const X=x+a,Y=y+d;if(X>=0&&Y>=0&&X<W&&Y<H&&back[Y*W+X]>=0)o.push(back[Y*W+X])}return o});
  const NB4=nbs(N4),NB8=nbs(N8),total={};tgt.forEach(c=>total[c]=(total[c]||0)+1);
  /* local cost: a swap only changes lonely/in-place status of cells within 2 steps of the swapped cells, so only those are re-counted (whole-board recount per trial swap made big boards take seconds) */
  const STAMP=new Int32Array(n);let stampN=0;const R2=[...Array(n)].map((_,i)=>{const s=new Set([i]);for(const j of NB8[i]){s.add(j);for(const k of NB8[j])s.add(k)}return Int32Array.from(s)});
  function area(xs){stampN++;const o=[];for(const x of xs)for(const k of R2[x])if(STAMP[k]!==stampN){STAMP[k]=stampN;o.push(k)}return o}
  const SEEN=new Int32Array(n);let seenN=0;
  function penAt(cur,k){const c=cur[k];let p=c===tgt[k]?10:0;if(!(total[c]>=3))return p;seenN++;SEEN[k]=seenN;const q=[k];let m=1;while(q.length&&m<3){const x=q.pop();for(const j of NB8[x])if(SEEN[j]!==seenN&&cur[j]===c){SEEN[j]=seenN;q.push(j);if(++m>=3)break}}return m<3?p+1:p}
  function pen(cur,S){let t=0;for(const k of S)t+=penAt(cur,k);return t}
  function cost(cur){const g=new Int32Array(n).fill(-1);let bad=0;for(let i=0;i<n;i++){if(cur[i]===tgt[i])bad+=10;if(g[i]>=0)continue;const q=[i];g[i]=i;let c=0;while(q.length){const p=q.pop();c++;for(const j of NB8[p])if(g[j]<0&&cur[j]===cur[i]){g[j]=i;q.push(j)}}if(c<3&&total[cur[i]]>=3)bad+=c}return bad}
  // colour-cycle gimmick: 2 or 3 colours sit in each other's spots as clumps right next to each other
  // (e.g. white on gray spots, gray on black spots, black on white spots), so emptying one spot frees the next bead's spot.
  const CADJ={};for(let i=0;i<n;i++)for(const j of NB8[i])if(tgt[i]!==tgt[j])(CADJ[tgt[i]]=CADJ[tgt[i]]||new Set()).add(tgt[j]);
  function cycles(cur,bid,lock,left){
    const LOCK=1<<30,ok=c=>total[c]>=3&&!used.has(c),used=new Set(),want=f>=8?(P.cyc?1:0):P.cyc?(n>=200?3:2):f<=4&&n>=150?2:1,share=P.cyc?.6:.3; // colour-cycle levels lean on it hard
    // a clump of k cells whose target is colour c, grown outward from the cell of that colour nearest to (nx,ny)
    const clump=(c,k,nx,ny)=>{const out=[],seen=new Uint8Array(n),cand=[];for(let i=0;i<n;i++)if(tgt[i]===c&&!lock[i])cand.push(i);
      if(nx!=null)cand.sort((a,b)=>Math.hypot(act[a]%W-nx,(act[a]/W|0)-ny)-Math.hypot(act[b]%W-nx,(act[b]/W|0)-ny));else shuffle(cand);
      for(const s of cand){if(out.length>=k)break;if(seen[s])continue;const q=[s],piece=[];seen[s]=1;
        while(q.length&&out.length+piece.length<k){const p=q.shift();piece.push(p);for(const j of shuffle([...NB4[p]]))if(!seen[j]&&!lock[j]&&tgt[j]===c){seen[j]=1;q.push(j)}}
        if(piece.length>=3)out.push(...piece)}return out};
    const mid=L=>{let x=0,y=0;L.forEach(i=>{x+=act[i]%W;y+=act[i]/W|0});return[x/L.length,y/L.length]};
    for(let t=0;t<want;t++){
      const starts=shuffle(Object.keys(total).map(Number).filter(ok));let cyc=null;
      for(const a of starts){const nb=[...(CADJ[a]||[])].filter(c=>ok(c)&&c!==a);if(!nb.length)continue;const b=pick(nb);
        const third=[...new Set([...(CADJ[b]||[]),...(CADJ[a]||[])])].filter(c=>ok(c)&&c!==a&&c!==b);
        cyc=third.length&&Math.random()<(P.cyc?.85:.6)?[a,b,pick(third)]:[a,b];break}
      if(!cyc)break;cyc.forEach(c=>used.add(c));
      const L=cyc.length,k=Math.min(...cyc.map(c=>left[c]),Math.max(5,Math.round(n*share/L/want)));if(k<3)continue;
      // cyc[j]'s beads go on cyc[j+1]'s spots
      const spots=[];let cx=null,cy=null;
      for(let j=0;j<L;j++){const sp=clump(cyc[(j+1)%L],k,cx,cy);spots.push(sp);if(sp.length&&cx==null)[cx,cy]=mid(sp)}
      const m=Math.min(...spots.map(sp=>sp.length));if(m<3)continue;
      for(let j=0;j<L;j++){spots[j].slice(0,m).forEach(i=>{cur[i]=cyc[j];bid[i]=LOCK;lock[i]=1});left[cyc[j]]-=m}}
  }
  function build(){
    const cur=new Array(n).fill(-1),bid=new Int32Array(n).fill(-1),lock=new Uint8Array(n),left={...total};let blobs=[];
    cycles(cur,bid,lock,left);
    for(const s0 of shuffle([...Array(n).keys()])){if(bid[s0]>=0)continue;const size=cMin+rnd(cMax-cMin+1),q=[s0],B=[],id=blobs.length;
      while(q.length&&B.length<size){const c=q.splice(rnd(Math.min(q.length,2)),1)[0];if(bid[c]>=0)continue;bid[c]=id;B.push(c);for(const j of NB4[c])if(bid[j]<0)q.push(j)}
      blobs.push(B)}
    // fold blobs smaller than 3 into a neighbouring blob
    for(let b=0;b<blobs.length;b++){const B=blobs[b];if(B.length>=3||!B.length)continue;let t=-1;for(const c of B)for(const j of NB4[c])if(bid[j]!==b&&blobs[bid[j]]&&blobs[bid[j]].length){t=bid[j];break}
      if(t>=0){B.forEach(c=>{bid[c]=t;blobs[t].push(c)});blobs[b]=[]}}
    blobs=shuffle(blobs.filter(B=>B.length)).sort((a,b)=>b.length-a.length);
    const choose=(B,L)=>{const here={},adj=new Set();B.forEach(i=>{here[tgt[i]]=(here[tgt[i]]||0)+1;for(const j of NB8[i])if(cur[j]>=0)adj.add(cur[j])});let best=-1,bs=-1e9;
      for(const c in left){if(!left[c])continue;const k=+c,fits=left[c]>=L||left[c]>=3&&L-left[c]>=3;const sc=-(here[k]||0)*6+(fits?8:0)+(left[c]===L?6:0)+(adj.has(k)?Math.min(L,6)*.8:0)+Math.min(left[c],L)*.3+Math.random()*3;if(sc>bs){bs=sc;best=k}}return best};
    for(const B of blobs){let pos=0;while(pos<B.length){const L=B.length-pos,c=choose(B,L);let m=Math.min(left[c],L);if(m<L&&L-m<3&&L-3>=1)m=Math.min(m,L-3);if(m<1)m=Math.min(left[c],L);for(let t=0;t<m;t++)cur[B[pos++]]=c;left[c]-=m}}
    // beads sitting on their own colour: swap with a neighbour so nothing starts in place
    for(let pass=0;pass<3;pass++)for(let i=0;i<n;i++){if(cur[i]!==tgt[i])continue;let js=NB8[i].filter(j=>!lock[j]&&cur[j]!==cur[i]&&cur[i]!==tgt[j]&&cur[j]!==tgt[i]);
      if(!js.length){js=[];for(let j=0;j<n;j++)if(!lock[j]&&cur[j]!==cur[i]&&cur[i]!==tgt[j]&&cur[j]!==tgt[i])js.push(j)}if(!js.length)for(let j=0;j<n;j++)if(cur[j]!==cur[i]&&cur[i]!==tgt[j]&&cur[j]!==tgt[i])js.push(j);if(js.length){const j=pick(js);[cur[i],cur[j]]=[cur[j],cur[i]]}}
    cur.lock=lock;return cur}
  // polish: swap away any lonely bead (clump under 3) or bead already in place, keeping only swaps that help
  function polish(cur){const lock=cur.lock||new Uint8Array(n);let c0=cost(cur);for(let it=0;it<250&&c0>0;it++){
    const g=new Int32Array(n).fill(-1),sz=[];for(let i=0;i<n;i++){if(g[i]>=0)continue;const id=sz.length,q=[i];g[i]=id;let c=0;while(q.length){const p=q.pop();c++;for(const j of NB8[p])if(g[j]<0&&cur[j]===cur[i]){g[j]=id;q.push(j)}}sz.push(c)}
    const bad=[];for(let i=0;i<n;i++)if(cur[i]===tgt[i]||sz[g[i]]<3&&total[cur[i]]>=3)bad.push(i);if(!bad.length)break;
    const i=pick(bad),a=cur[i],x=act[i]%W,y=act[i]/W|0,cand=[];
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&back[Y*W+X]>=0)cand.push(back[Y*W+X])}
    for(let t=0;t<30;t++){const j=rnd(n);if(NB8[j].some(k=>cur[k]===a))cand.push(j)}
    let bj=-1,bc=c0;for(const j of cand){if(cur[j]===a||lock[j])continue;const S=area([i,j]),b0=pen(cur,S);[cur[i],cur[j]]=[cur[j],cur[i]];const c=c0-b0+pen(cur,S);if(c<bc){bc=c;bj=j}[cur[i],cur[j]]=[cur[j],cur[i]]}
    if(bj>=0){[cur[i],cur[bj]]=[cur[bj],cur[i]];[lock[i],lock[bj]]=[lock[bj],lock[i]];c0=bc}}
    return cur}
  let best=null,bc=1e9;const t0=performance.now();
  for(let a=0;a<8&&bc>0&&(a<2||performance.now()-t0<700);a++){const cur=polish(build()),c=cost(cur);if(c<bc){bc=c;best=cur}}
  // gather: a tiny clump (4 beads or fewer) of a common colour moves, bead by bead, next to a bigger clump of
  // that colour, so same colours mostly sit together. A few tiny clumps stay so it never looks machine-sorted.
  (function gather(cur){const lock=cur.lock||new Uint8Array(n);
    const groups=()=>{const g=new Int32Array(n).fill(-1),sz=[];for(let i=0;i<n;i++){if(g[i]>=0)continue;const id=sz.length,q=[i];g[i]=id;let c=0;while(q.length){const p=q.pop();c++;for(const j of NB8[p])if(g[j]<0&&cur[j]===cur[i]){g[j]=id;q.push(j)}}sz.push(c)}return{g,sz}};
    const score=()=>{const{g,sz}=groups();let s=sz.length*.3;for(let i=0;i<n;i++){const z=sz[g[i]];if(z<3&&total[cur[i]]>=3)s+=20;else if(z<=4&&total[cur[i]]>=6)s+=1}return s};
    let s0=score();const T0=performance.now(),keep=Math.max(1,Math.round(n*.004));
    for(let it=0;it<400&&performance.now()-T0<400;it++){const{g,sz}=groups();
      const ids=[...new Set([...Array(n).keys()].filter(i=>sz[g[i]]<=4&&total[cur[i]]>=6&&!lock[i]).map(i=>g[i]))];
      if(ids.length<=keep)break;
      const id=pick(ids),G=[...Array(n).keys()].filter(i=>g[i]===id),a=cur[G[0]],inG=new Set(G),done=[];
      for(const i of G){const cand=[];for(let j=0;j<n;j++){if(inG.has(j)||cur[j]===a||lock[j]||tgt[j]===a||cur[j]===tgt[i])continue;if(NB8[j].some(k=>cur[k]===a&&!inG.has(k)))cand.push(j)}
        if(!cand.length)break;const j=pick(cand);[cur[i],cur[j]]=[cur[j],cur[i]];done.push([i,j])}
      const v=score();if(v<s0)s0=v;else for(const[i,j]of done.reverse())[cur[i],cur[j]]=[cur[j],cur[i]]}
  })(best);
  // last pass: no lonely beads at all (clump under 3, diagonal counts) unless that colour has fewer than 3 beads on the whole board.
  // Every bad bead tries every swap on the board and keeps the one that lowers the cost the most (cost also forbids beads starting in place).
  (function noLone(cur){let c0=cost(cur),side=40;const T1=performance.now();for(let it=0;it<150&&c0>0&&performance.now()-T1<400; /* stuck boards re-deal sooner: a fresh deal usually works faster than grinding */it++){
    const g=new Int32Array(n).fill(-1),sz=[];for(let i=0;i<n;i++){if(g[i]>=0)continue;const id=sz.length,q=[i];g[i]=id;let c=0;while(q.length){const p=q.pop();c++;for(const j of NB8[p])if(g[j]<0&&cur[j]===cur[i]){g[j]=id;q.push(j)}}sz.push(c)}
    const bad=[];for(let i=0;i<n;i++)if(cur[i]===tgt[i]||sz[g[i]]<3&&total[cur[i]]>=3)bad.push(i);if(!bad.length)break;
    let moved=false;const sw=(x,y)=>{const t=cur[x];cur[x]=cur[y];cur[y]=t};
    let sx=-1,sy=-1;for(const i of shuffle(bad)){const a=cur[i];let bx=-1,by=-1,bc=c0;const tryS=(x,y)=>{if(cur[x]===cur[y])return;const S=area([x,y]),b0=pen(cur,S);sw(x,y);const c=c0-b0+pen(cur,S);if(c<bc){bc=c;bx=x;by=y}else if(c===c0&&sx<0&&Math.random()<.2){sx=x;sy=y}sw(x,y)};
      // move the lonely bead next to a clump of its colour (or onto any spot, sampled, if it sits on its own colour)
      const near=new Set();for(let k=0;k<n;k++)if(cur[k]===a&&g[k]!==g[i]&&sz[g[k]]>=2)NB8[k].forEach(j=>{if(cur[j]!==a)near.add(j)});
      if(cur[i]===tgt[i])for(let t=0;t<60;t++)near.add(rnd(n));for(const j of near)tryS(i,j);
      // or bring a spare bead of its colour (from a clump of 4+) next to it
      if(cur[i]!==tgt[i]){const G=[];for(let k=0;k<n;k++)if(g[k]===g[i])G.push(k);const ring=new Set();G.forEach(k=>NB8[k].forEach(j=>{if(cur[j]!==a)ring.add(j)}));
        const from=shuffle([...Array(n).keys()].filter(k=>cur[k]===a&&g[k]!==g[i]&&sz[g[k]]>=4)).slice(0,40);
        for(const j of ring)for(const k of from)tryS(j,k)}
      if(bx>=0){sw(bx,by);c0=bc;moved=true;break}
      // no single swap helps: rotate three beads (lonely bead -> next to its clump, the bead there -> next to its own clump, that one's bead -> here)
      let best3=null;const nearOf=c=>{const o=new Set();for(let k=0;k<n;k++)if(cur[k]===c&&sz[g[k]]>=2)NB8[k].forEach(j=>{if(cur[j]!==c)o.add(j)});return shuffle([...o]).slice(0,40)};
      for(const j of [...near].slice(0,40)){const b0=cur[j];if(b0===a)continue;for(const k of nearOf(b0)){if(k===i||k===j)continue;const c=cur[k];
        const S3=area([i,j,k]),p0=pen(cur,S3);cur[j]=a;cur[k]=b0;cur[i]=c;const v=c0-p0+pen(cur,S3);if(v<bc){bc=v;best3=[j,k,c,b0]}cur[i]=a;cur[j]=b0;cur[k]=c}}
      if(best3){const[j,k,c,b0]=best3;cur[j]=a;cur[k]=b0;cur[i]=c;c0=bc;moved=true;break}}
    if(!moved){if(sx>=0&&side-->0){sw(sx,sy);continue}break}}})(best);
  if(_try<40&&performance.now()-_t0<9000){ /* user rule (12-21): never a lonely bead at the start, even on hard boards and slow phones: keep dealing until it's clean */const g=new Int32Array(n).fill(-1);let bad=0;const full=Math.max(...Object.values(total))*2>n; /* a photo that is more than half one colour always has beads in place: don't deal for 9 s trying to avoid it (01-01) */for(let i=0;i<n&&!bad;i++){if(best[i]===tgt[i]){if(full)continue;bad=1;break}if(g[i]>=0)continue;const q=[i];g[i]=1;let c=0;while(q.length){const p=q.pop();c++;for(const j of NB8[p])if(g[j]<0&&best[j]===best[i]){g[j]=1;q.push(j)}}if(c<3&&total[best[i]]>=3)bad=1}
    if(bad)return makeLevel(P,lvl,_try+1,_t0)} // still a lonely bead: deal the board again
  const full=new Array(W*H).fill(-1);act.forEach((p,k)=>full[p]=best[k]);
  return{w:W,h:H,tgt:P.cells.slice(),cur:full,tray:new Array(BASE).fill(-1),name:P.name};
}


/* ---------- pre-dealt start layouts (user 12-21) ----------
   Every built-in picture starts from a layout dealt ahead of time by tools/build-deals.mjs and checked there:
   no bead starts in its own spot, and no bead starts alone (every clump 3+, diagonals count) unless its colour has
   fewer than 3 beads on the whole board. Same layout for everyone, no waiting on the phone. A picture with no
   stored layout (new picture not dealt yet, or my-photo boards) is still dealt live by makeLevel. */
function patKey(P){let h=2166136261;const add=v=>{h^=v+2;h=Math.imul(h,16777619)>>>0};add(P.w);add(P.h);for(const c of P.cells)add(c);return h.toString(36)}
/* cur = colours of the board's beads in reading order (void cells left out). true when the layout keeps every rule above */
function dealOK(P,cur){const W=P.w,H=P.h,act=[],back=new Int32Array(W*H).fill(-1);P.cells.forEach((c,i)=>{if(c>=0){back[i]=act.length;act.push(i)}});
  const n=act.length;if(!cur||cur.length!==n)return false;const tot={},have={};for(let k=0;k<n;k++){const t=P.cells[act[k]];tot[t]=(tot[t]||0)+1;have[cur[k]]=(have[cur[k]]||0)+1;if(cur[k]===t)return false}
  for(const c in have)if(have[c]!==tot[c])return false;for(const c in tot)if(have[c]!==tot[c])return false;
  const seen=new Uint8Array(n);for(let k=0;k<n;k++){if(seen[k])continue;const q=[k];seen[k]=1;let m=0;while(q.length){const p=q.pop();m++;const x=act[p]%W,y=act[p]/W|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=back[Y*W+X];if(j>=0&&!seen[j]&&cur[j]===cur[k]){seen[j]=1;q.push(j)}}}
    if(m<3&&tot[cur[k]]>=3)return false}
  return true}
/* stored layout: one character per bead, colour index + 48 ('0' = colour 0) */
function dealOf(P){const D=typeof window!=='undefined'&&window.CLEEZE_DEALS,s=D&&D[patKey(P)];if(!s)return null;
  const cur=[...s].map(ch=>ch.charCodeAt(0)-48);if(!dealOK(P,cur))return null;
  const full=new Array(P.w*P.h).fill(-1);let k=0;P.cells.forEach((c,i)=>{if(c>=0)full[i]=cur[k++]});
  return{w:P.w,h:P.h,tgt:P.cells.slice(),cur:full,tray:new Array(BASE).fill(-1),name:P.name}}
