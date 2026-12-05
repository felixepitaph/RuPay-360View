// ================================================================== USER INTELLIGENCE (injected into platform_template.html at build time)
// Synthetic user-level panel generated in the browser (seeded), so the page stays small. Every view computes from this panel
// with the same functions a live version would run in SQL. DESIGN REFERENCE ONLY: real definitions come from Trino.
const UN_PER=2600,UH=18;                          // sample users per issuer; months of pre-window history simulated
const UCAT=['Grocery','Fuel','Utilities & bills','Dining & delivery','Shopping','Travel','Entertainment','Other'],UDISC=[0,0,0,1,1,1,1,0];
const UAGE=['21–30','31–40','41–50','51–60','60+'],USLAB=[[0,2000,'< ₹2k'],[2000,5000,'₹2–5k'],[5000,15000,'₹5–15k'],[15000,50000,'₹15–50k'],[50000,1e12,'₹50k+']];
const UCOL=['var(--green)','var(--sky)','var(--acc)','var(--amber)','var(--orange)','var(--pink)','var(--red)','var(--dim)','#a78bfa','#64748b'];
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const UV=(()=>{const r=mulberry(4242),g=()=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const N=UN_PER*ISS.length,T=NM,o={N,iss:new Uint8Array(N),vr:new Uint8Array(N),bin:[],age:new Uint8Array(N),prior:new Uint8Array(N),held:new Uint8Array(N),
    type:new Uint8Array(N),first:new Int16Array(N),issue:new Int16Array(N),act:new Uint8Array(N*T),sp:new Float32Array(N*T),upi:new Float32Array(N*T),cc:new Float32Array(N*T),
    wk:new Uint8Array(N*T),cat:new Float32Array(N*8),last:new Int16Array(N*T),variants:{}};
  ISS.forEach(k=>{const vs=D.cards.filter(c=>c.issuer===k).slice(0,7).map(c=>c.name.replace(/ Credit Card.*$/,'').replace(/\s*\(.*\)/,''));o.variants[k]=vs});
  const TY=[['Heavy',.12,.95,.45,45000],['Regular',.33,.86,.35,15000],['Occasional',.30,.55,.28,5200],['Fader',.15,.82,.07,9000],['Never',.10,0,0,0]];
  for(let u=0;u<N;u++){const ii=Math.floor(u/UN_PER),iss=ISS[ii];o.iss[u]=ii;const nv=o.variants[iss].length;const v=Math.min(nv-1,Math.floor(Math.pow(r(),1.4)*nv));o.vr[u]=v;
    o.bin[u]=(ii?'608':'652')+String(100+v*7).padStart(3,'0')+(r()<.5?'':'·2');
    let x=r(),t=0;for(;t<TY.length-1;t++){if(x<TY[t][1])break;x-=TY[t][1]}o.type[u]=t;const ty=TY[t];
    o.age[u]=Math.min(4,Math.floor(Math.abs(g())*1.3+(t===0?1.3:.8)));o.prior[u]=r()<.36?0:r()<.45?1:r()<.6?2:3;o.held[u]=1+(r()<.25?1:0)+(r()<.08?1:0);
    const iM=Math.floor(-UH+r()*(T+UH));o.issue[u]=iM;let lag=t===4?999:Math.floor(Math.log(1-r())/Math.log(1-(t===0?.7:t===2?.35:.5)));let first=iM+lag;
    // planted: IDFC festive (Oct–Nov 2025) offer-chasers among new-to-credit
    const chaser=ii===1&&(first===10||first===11)&&o.prior[u]<=1&&r()<.8;
    // category mix
    let cw=UCAT.map((_,j)=>Math.exp(g()*.6+(UDISC[j]?(t===0?.5:t===2?-.2:0):.2)));const cs=cw.reduce((a,b)=>a+b,0);cw.forEach((w,j)=>o.cat[u*8+j]=w/cs);
    const upiBase=Math.exp(Math.log(11000)+g()*.7),ccShare=Math.min(.9,Math.max(0,.15+g()*.15+(ii===1&&iM>=8?.15:0)));
    let active=false,dorm=99,run=0,lastA=-999;o.first[u]=first<T?first:32767;
    for(let m=Math.max(iM,-UH);m<T;m++){const mo=((11+m)%12+12)%12+1,season=({12:1.1,1:.95,2:.92,10:1.12,11:1.14})[mo]||1;
      if(m>=first){if(m===first){active=true}else if(active){let stay=ty[2]+(o.prior[u]>=2?.04:o.prior[u]===0?-.06:0);if(t===3&&run>5)stay=.55;if(chaser&&m>first+1)stay=.38;active=r()<Math.min(.98,stay)}
        else{let re=ty[3]*Math.exp(-dorm/6)*(ii===0&&m>=19&&m<=21?.5:1)*(season>1.05?1.3:1);if(chaser)re*=.5;active=r()<re}}
      if(active){run++;dorm=0;lastA=m}else{dorm=m>=first?dorm+1:99;run=0}
      if(m>=0){const k=u*T+m;o.last[k]=lastA;const fade=t===3&&run>3?Math.max(.35,1-.08*(run-3)):1;
        o.upi[k]=upiBase*(1+g()*.15)*(t===3&&!active&&m>=first?1.25:1)*(2-fade);
        if(active){o.act[k]=1;const ageM=[.8,1.1,1.2,1.05,.8][o.age[u]];o.sp[k]=Math.max(150,Math.exp(Math.log(ty[4]*ageM*season*fade*(chaser?.6:1))+g()*.45));o.cc[k]=o.sp[k]*ccShare;o.wk[k]=1+Math.min(3,Math.floor(Math.pow(r(),.8)*4))}}}}
  // weight: each sample user stands for W real users so totals sit near the portfolio's CIF
  o.W=ISS.map((k,ii)=>{let n=0;for(let u=ii*UN_PER;u<(ii+1)*UN_PER;u++)if(o.issue[u]<=T-1)n++;return P.series[k].CC.cif[T-1]/n});return o})();
Object.assign(S,{uv:'ALL',ub:'ALL',um:NM-1,ud:6,ucoh:null,uk:5,dc:{mode:'re',T:12,A:3,I:3},dop:{b3:1,b6:1,b9:1,b12:0,lift:5,spend:100,cost:250,ret:100},urow:null});
Object.assign(IC,{radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><line x1="12" y1="12" x2="19" y2="5"/>',
  route:'<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'});
const UT=NM,uk=(u,m)=>u*UT+m,uW=u=>UV.W[UV.iss[u]];
function uPick(){const out=[];for(let u=0;u<UV.N;u++){const iss=ISS[UV.iss[u]];if(!issOK(iss))continue;if(S.uv!=='ALL'&&UV.variants[iss][UV.vr[u]]!==S.uv)continue;if(S.ub!=='ALL'&&UV.bin[u]!==S.ub)continue;out.push(u)}return out}
const uGap=(u,m)=>{const l=UV.last[uk(u,m)];return l<=-999?999:m-l};        // months since last transaction at m (0 = active)
const uEst=us=>sum(us.map(uW));
function uSeg(u,m){if(UV.issue[u]>m)return null;const f=UV.first[u];if(f>m)return 'Never transacted';const gp=uGap(u,m);
  if(gp>=12)return 'Dormant 12M+';if(gp>=9)return 'Dormant 9–11M';if(gp>=6)return 'Dormant 6–8M';if(gp>=3)return 'Dormant 3–5M';
  if(m-f<3)return 'New (≤3M)';let a=0,s=0;for(let j=Math.max(0,m-11);j<=m;j++){a+=UV.act[uk(u,j)];s+=UV.sp[uk(u,j)]}
  if(gp>=1)return 'Slipping';if(a>=11&&s/a>=25000)return 'Champion';if(a>=9)return 'Loyal';return 'Occasional'}
const USEG=['Champion','Loyal','Occasional','New (≤3M)','Slipping','Dormant 3–5M','Dormant 6–8M','Dormant 9–11M','Dormant 12M+','Never transacted'];
const USEGD={'Champion':'Active 11+ of last 12 months and ≥ ₹25k per active month','Loyal':'Active 9+ of last 12 months','Occasional':'Active in the latest month, under 9 of last 12','New (≤3M)':'First transaction in the last 3 months','Slipping':'Transacted before, no transaction in the last 1–2 months','Dormant 3–5M':'Last transaction 3–5 months ago','Dormant 6–8M':'Last transaction 6–8 months ago','Dormant 9–11M':'Last transaction 9–11 months ago','Dormant 12M+':'No transaction for 12+ months: closure candidate','Never transacted':'Issued, no first transaction yet'};
const uSlab=v=>USLAB.findIndex(s=>v>=s[0]&&v<s[1]);
function uSel(){return `<div class="card" style="padding:10px 14px"><div class="row"><span class="mut" style="font-size:11px">Month</span><select class="inp" onchange="S.um=+this.value;S.ucoh=null;render()">${PM.map((x,i)=>`<option value="${i}" ${i===S.um?'selected':''}>${x}</option>`).join('')}</select>
  <span class="mut" style="font-size:11px;margin-left:8px">Variant</span><select class="inp" onchange="S.uv=this.value;S.ub='ALL';S.ucoh=null;render()"><option value="ALL">All variants</option>${ISS.filter(issOK).map(k=>`<optgroup label="${short(k)}">${UV.variants[k].map(v=>`<option ${S.uv===v?'selected':''}>${esc(v)}</option>`).join('')}</optgroup>`).join('')}</select>
  <span class="mut" style="font-size:11px;margin-left:8px">BIN</span><select class="inp" onchange="S.ub=this.value;S.ucoh=null;render()"><option value="ALL">All BINs</option>${[...new Set(uPick().map(u=>UV.bin[u]))].sort().map(b=>`<option ${S.ub===b?'selected':''}>${b}</option>`).join('')}</select>
  <span class="sp"></span>${prov('SYNTHETIC')}</div></div>`}
function stack(labels,series,o){o=o||{};const W=o.w||760,H=o.h||250,L=56,T=12,B=28,n=labels.length,tot=labels.map((_,i)=>sum(series.map(s=>s.values[i])));const mx=o.pct?1:Math.max(...tot)*1.05||1;
  const bw=(W-L-8)/n,y=v=>T+(H-T-B)*(1-v/mx);let s=`<svg viewBox="0 0 ${W} ${H}" width="100%">`;
  for(let k=0;k<=4;k++){const v=mx*k/4;s+=`<line x1="${L}" x2="${W-8}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="10" fill="var(--dim)">${o.pct?pct(v,0):o.fmt?o.fmt(v):num(v)}</text>`}
  labels.forEach((l,i)=>{let acc=0;const x=L+i*bw+bw*.12;series.forEach(se=>{const v=o.pct?se.values[i]/(tot[i]||1):se.values[i];if(v<=0)return;const y0=y(acc),y1=y(acc+v);acc+=v;
      s+=`<rect x="${x}" y="${y1}" width="${bw*.76}" height="${Math.max(0,y0-y1)}" fill="${se.color}" ${o.click?`class="click" onclick="${o.click(i)}"`:''} ${tipA(`<b>${l} · ${se.name}</b><br>${o.pct?pct(v):num(se.values[i])}${o.pct?'':' · '+pct(se.values[i]/(tot[i]||1))}`)}/>`});
    if(o.hl===i)s+=`<rect x="${L+i*bw+1}" y="${T-4}" width="${bw-2}" height="${H-T-B+6}" fill="none" stroke="var(--acc)" stroke-width="1.5" rx="3"/>`;
    if(i%(o.every||2)===0||i===n-1)s+=`<text x="${L+i*bw+bw/2}" y="${H-B+16}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${l}</text>`});
  return s+'</svg>'}
const uLeg=se=>`<div class="legend">${se.map(s=>`<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}</div>`;
function hbars(rows,cmp){const mx=Math.max(...rows.map(r=>Math.max(r[1],cmp?cmp[rows.indexOf(r)]||0:0)),.0001);return rows.map((r,i)=>`<div style="margin:5px 0"><div class="row" style="font-size:11px"><span>${r[0]}</span><span class="sp"></span><b class="mono">${pct(r[1])}</b>${cmp?`<span class="mono dim" style="width:46px;text-align:right">${pct(cmp[i])}</span>`:''}</div><div class="bar" style="margin-top:2px;position:relative"><div style="width:${r[1]/mx*100}%;background:${r[2]||'var(--acc)'}"></div>${cmp?`<i style="position:absolute;left:${cmp[i]/mx*100}%;top:-2px;bottom:-2px;width:2px;background:var(--text2)"></i>`:''}</div></div>`).join('')}
function uDist(us,fn,keys){const c=keys.map(()=>0);let t=0;us.forEach(u=>{const i=fn(u);if(i>=0){c[i]+=uW(u);t+=uW(u)}});return c.map(v=>t?v/t:0)}
function uFwd(us,m){const out=[];for(let k=1;k<=12;k++){if(m+k>=UT){out.push(null);continue}let a=0,t=0;us.forEach(u=>{t+=uW(u);if(UV.act[uk(u,m+k)])a+=uW(u)});out.push(t?a/t:0)}return out}
// ------------------------------------------------------------------ cohort profile (shared by all three views)
function uProfile(us,m,title,base){if(!us.length)return `<div class="card empty">No users in this cohort.</div>`;base=base||uPick().filter(u=>UV.act[uk(u,m)]);
  const avg=a=>{let s=0,t=0;a.forEach(u=>{s+=UV.sp[uk(u,m)]*uW(u);t+=uW(u)});return t?s/t:0};
  const ws=a=>{let c=0,x=0;a.forEach(u=>{const k=uk(u,m);c+=UV.sp[k]*uW(u);x+=(UV.sp[k]+UV.upi[k])*uW(u)});return x?c/x:0};
  const disc=a=>{let d=0,t=0;a.forEach(u=>{for(let j=0;j<8;j++){const v=UV.cat[u*8+j]*uW(u);t+=v;if(UDISC[j])d+=v}});return t?d/t:0};
  const f1=uFwd(us,m),fb=uFwd(base,m),seg=uDist(us,u=>USEG.indexOf(uSeg(u,m)),USEG),segB=uDist(base,u=>USEG.indexOf(uSeg(u,m)),USEG);
  const sl=uDist(us,u=>UV.act[uk(u,m)]?uSlab(UV.sp[uk(u,m)]):-1,USLAB),slB=uDist(base,u=>uSlab(UV.sp[uk(u,m)]),USLAB);
  const hd=uDist(us,u=>UV.held[u]-1,[1,2,3]),hdB=uDist(base,u=>UV.held[u]-1,[1,2,3]),wk=uDist(us,u=>UV.act[uk(u,m)]?UV.wk[uk(u,m)]-1:-1,[1,2,3,4]),wkB=uDist(base,u=>UV.wk[uk(u,m)]-1,[1,2,3,4]);
  const ag=uDist(us,u=>UV.age[u],UAGE),agB=uDist(base,u=>UV.age[u],UAGE);
  const cat=UCAT.map((_,j)=>{let s=0,t=0;us.forEach(u=>{s+=UV.cat[u*8+j]*uW(u);t+=uW(u)});return s/(t||1)}),catB=UCAT.map((_,j)=>{let s=0,t=0;base.forEach(u=>{s+=UV.cat[u*8+j]*uW(u);t+=uW(u)});return s/(t||1)});
  const fr=[{name:'This cohort',color:'var(--acc)',values:f1.map(v=>v==null?null:v)},{name:'All active users, '+PM[m],color:'var(--dim)',values:fb,dash:'5 4',width:1.6}];
  const lbl=Array.from({length:12},(_,i)=>'M+'+(i+1)),last=f1.filter(v=>v!=null);
  return `<div class="card" style="border-color:var(--acc)">${head(title,'Bars show this cohort; the thin mark is all active users in '+PM[m]+' for comparison.','SYNTHETIC')}
  <div class="g g5">${kpi('Users (est.)',num(uEst(us)),pct(uEst(us)/(uEst(base)||1))+' of active base','var(--acc)')}${kpi('Spend per user, '+PM[m],inr(avg(us)),'all active: '+inr(avg(base)),'var(--green)','Card spend this month ÷ users who transacted (zero for inactive users is excluded where the cohort is not active)')}
   ${kpi('Wallet share',pct(ws(us)),'all active: '+pct(ws(base)),'var(--sky)','RuPay credit card spend ÷ (card spend + UPI from savings), same customer, this month')}${kpi('Discretionary share',pct(disc(us)),'all active: '+pct(disc(base)),'var(--amber)','Dining, shopping, travel and entertainment MCCs ÷ all spend')}
   ${kpi(last.length?'Still active at M+'+last.length:'Forward retention',last.length?pct(last[last.length-1]):'–',last.length?'all active: '+pct(fb[last.length-1]):'no later months in data','var(--pink)')}</div>
  <div class="g c12" style="margin-top:12px"><div class="c6">${head('Forward retention','Share of the cohort transacting in each following month')}${lineChart({labels:lbl,series:fr,fmt:v=>pct(v,0),h:200,w:560,L:44})}${uLeg(fr)}</div>
   <div class="c3">${head('Which segment','')}${hbars(USEG.map((s,i)=>[s,seg[i],UCOL[i]]).filter((r,i)=>r[1]>0||segB[i]>0),USEG.map((_,i)=>segB[i]).filter((v,i)=>seg[i]>0||v>0))}</div>
   <div class="c3">${head('Spend slab, this month','')}${hbars(USLAB.map((s,i)=>[s[2],sl[i]]),slB)}<div style="height:8px"></div>${head('Cards held on the network','')}${hbars(['1 card','2 cards','3+ cards'].map((s,i)=>[s,hd[i]]),hdB)}</div></div>
  <div class="g c12" style="margin-top:8px"><div class="c4">${head('Where they spend','Category mix of card spend')}${hbars(UCAT.map((c,i)=>[c+(UDISC[i]?' ·d':''),cat[i],UDISC[i]?'var(--amber)':'var(--sky)']),catB)}</div>
   <div class="c4">${head('Week of the month they transacted','')}${hbars(['Week 1','Week 2','Week 3','Week 4+'].map((s,i)=>[s,wk[i]]),wkB)}</div>
   <div class="c4">${head('Age band','')}${hbars(UAGE.map((a,i)=>[a,ag[i]]),agB)}</div></div></div>`}

// ------------------------------------------------------------------ VIEW 1: WHERE USERS CAME FROM
function uOrigin(u,m,D){if(!UV.act[uk(u,m)])return -1;if(UV.first[u]===m)return Math.min(3,UV.prior[u]);if(m===0)return 4;const l=UV.last[uk(u,m-1)];if(l<=-999)return 4;const gp=m-l;return gp<=D?3+gp:4+D}
function uOriginNames(D){return ['New · first card (new to credit)','New · held 1 card before','New · held 2 cards before','New · held 3+ before','Last active M-1 (continuing)',...Array.from({length:D-1},(_,i)=>`Back after gap · last active M-${i+2}`),`Back after > ${D}M gap`]}
R.uorigin=()=>{const m=S.um,D=S.ud,us=uPick(),names=uOriginNames(D);
  const cols=names.map((_,i)=>i<4?['#3ecf8e','#34d399aa','#22c55e88','#16a34a66'][i]:i===4?'var(--sky)':i===names.length-1?'var(--red)':`hsl(${36-((i-5)*28/Math.max(1,D-2))} 90% ${60-((i-5)*14/Math.max(1,D-2))}%)`);
  const by=PM.map((_,mm)=>{const c=names.map(()=>0);us.forEach(u=>{const o=uOrigin(u,mm,D);if(o>=0)c[o]+=uW(u)});return c});const cur=by[m],tot=sum(cur);
  const newT=sum(cur.slice(0,4)),ret=cur[4],back=sum(cur.slice(5));const prevAct=m?sum(by[m-1]):0;const lost=m?prevAct-ret:0;const qr=lost>0?(newT+back)/lost:null;
  let h=uSel()+`<div class="ban eng"><b>How to read this.</b><span>Every user active in a month is placed in one box: new (first transaction ever, split by how many cards they held on the network before), continuing from last month, or back after a gap (by the month they were last active). The gap depth is yours to set. Click any box, any bar, or any row of the retention table to open that cohort.</span></div>`;
  h+=`<div class="g g5">${kpi('Active users, '+PM[m],num(tot),m?`${dtxt({d:tot/prevAct-1})} vs ${PM[m-1]}`:'','var(--acc)')}${kpi('New to the network',num(newT),pct(newT/tot)+' of actives · '+pct(cur[0]/(newT||1))+' new to credit','var(--green)','First transaction ever in this month')}
   ${kpi('Continuing from M-1',num(ret),pct(ret/tot)+' of actives','var(--sky)')}${kpi('Back after a gap',num(back),pct(back/tot)+' of actives','var(--amber)','Last active 2 or more months before')}
   ${kpi('Growth quick ratio',qr==null?'–':qr.toFixed(2),'(new + returning) ÷ users lost since last month','var(--pink)','Above 1 means the active base is growing; below 1 it is shrinking')}</div>`;
  const ser=names.map((n,i)=>({name:n,color:cols[i],values:by.map(c=>c[i])}));
  h+=`<div class="card">${head('Where each month’s active users came from','Click a bar to move to that month. Toggle share to compare mix across months.','SYNTHETIC','ENGINE')}
   <div class="row" style="margin-bottom:6px"><div class="seg"><button class="${!S.upct?'on':''}" onclick="S.upct=0;render()">Users</button><button class="${S.upct?'on':''}" onclick="S.upct=1;render()">Share</button></div><span class="sp"></span>${slider('Gap depth (months back)',D,2,12,1,'ud',v=>'M-'+v)}</div>
   ${stack(PM,ser,{pct:!!S.upct,hl:m,click:i=>`S.um=${i};S.ucoh=null;render()`,h:260})}${uLeg(ser)}</div>`;
  h+=`<div class="card">${head('Active users in '+PM[m]+', by origin','Click a box to open the cohort.','SYNTHETIC')}<div class="g" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">`+
    names.map((n,i)=>{const sel=S.ucoh&&S.ucoh.k==='o'+i&&S.ucoh.m===m;return `<div class="surface click" style="padding:10px;border-left:3px solid ${cols[i]};${sel?'box-shadow:0 0 0 2px var(--acc)':''}" onclick="S.ucoh={k:'o${i}',m:${m}};render()"><div style="font-size:10.5px;min-height:28px" class="mut">${n}</div><div class="mono" style="font-size:17px;font-weight:700">${pct(cur[i]/(tot||1))}</div><div class="dim mono" style="font-size:10.5px">${num(cur[i])} users</div></div>`}).join('')+`</div></div>`;
  // retention triangle for new-user cohorts
  const rows=[];for(let c=0;c<UT;c++){const coh=us.filter(u=>UV.first[u]===c);if(!coh.length)continue;rows.push({c,n:uEst(coh),f:uFwd(coh,c),ntc:uEst(coh.filter(u=>!UV.prior[u]))/uEst(coh)})}
  const col=v=>v==null?'transparent':`rgba(99,91,255,${(.08+v*.9).toFixed(2)})`;
  h+=`<div class="card">${head('Retention of new users, by month of first transaction','Share of each month’s new users still transacting M+1 … M+12 later. Click a row for the cohort. Planted: IDFC FIRST’s Oct–Nov 2025 cohorts are offer-chasers who fade fast (pick IDFC FIRST at the top to see it).','SYNTHETIC','ENGINE')}<div class="tw"><table class="heat"><thead><tr><th>First txn</th><th class="n">New users</th><th class="n">New to credit</th>${Array.from({length:12},(_,i)=>`<th class="n">M+${i+1}</th>`).join('')}</tr></thead><tbody>`+
    rows.slice().reverse().map(r=>`<tr class="click ${S.ucoh&&S.ucoh.k==='f'&&S.ucoh.m===r.c?'sel':''}" onclick="S.ucoh={k:'f',m:${r.c}};render()"><td><b>${PM[r.c]}</b></td><td class="n">${num(r.n)}</td><td class="n">${pct(r.ntc,0)}</td>${r.f.map(v=>`<td><div class="cell" style="background:${col(v)};color:${v!=null&&v>.45?'#fff':'var(--text2)'}">${v==null?'':pct(v,0)}</div></td>`).join('')}</tr>`).join('')+`</tbody></table></div></div>`;
  if(S.ucoh&&S.ucoh.k.startsWith('o')){const i=+S.ucoh.k.slice(1),mm=S.ucoh.m,coh=us.filter(u=>uOrigin(u,mm,D)===i);h+=uProfile(coh,mm,`${names[i]} · ${PM[mm]}`)}
  if(S.ucoh&&S.ucoh.k==='f'){const mm=S.ucoh.m,coh=us.filter(u=>UV.first[u]===mm);h+=uProfile(coh,mm,`New users whose first transaction was in ${PM[mm]}`)}
  return h};
UPD.ud=()=>render();

// ------------------------------------------------------------------ VIEW 2: SEGMENTS AND CLUSTERS
function uFeat(u,m){let a=0,s=0,s3=0,s6=0,ws=0,wt=0,cu=0;for(let j=Math.max(0,m-11);j<=m;j++){const k=uk(u,j);a+=UV.act[k];s+=UV.sp[k];if(j>m-3)s3+=UV.sp[k];else if(j>m-6)s6+=UV.sp[k];ws+=UV.sp[k];wt+=UV.sp[k]+UV.upi[k];cu+=UV.cc[k]}
  let d=0;for(let j=0;j<8;j++)if(UDISC[j])d+=UV.cat[u*8+j];return [a/12,Math.log1p(a?s/a:0),(s3-s6)/(s3+s6+1),d,s?cu/s:0,wt?ws/wt:0,UV.held[u],UV.age[u],Math.min(36,m-UV.first[u])/36]}
const UFN=['Months active (of 12)','Spend per active month','Spend trend, last 3M vs prior 3M','Discretionary share','Card-on-UPI share','Wallet share','Cards held','Age band','Tenure'];
function kmeans(X,k,seed){const r=mulberry(seed),n=X.length,d=X[0].length;const C=[X[Math.floor(r()*n)].slice()];
  while(C.length<k){const dd=X.map(x=>Math.min(...C.map(c=>c.reduce((s,v,j)=>s+(v-x[j])**2,0))));let t=r()*sum(dd),i=0;for(;i<n-1&&t>dd[i];i++)t-=dd[i];C.push(X[i].slice())}
  const lab=new Int16Array(n);for(let it=0;it<25;it++){let ch=0;for(let i=0;i<n;i++){let b=0,bd=1e18;for(let c=0;c<k;c++){let s=0;for(let j=0;j<d;j++)s+=(C[c][j]-X[i][j])**2;if(s<bd){bd=s;b=c}}if(lab[i]!==b){lab[i]=b;ch++}}
    const S_=Array.from({length:k},()=>new Array(d).fill(0)),cnt=new Array(k).fill(0);for(let i=0;i<n;i++){cnt[lab[i]]++;for(let j=0;j<d;j++)S_[lab[i]][j]+=X[i][j]}
    for(let c=0;c<k;c++)if(cnt[c])for(let j=0;j<d;j++)C[c][j]=S_[c][j]/cnt[c];if(!ch&&it)break}return{lab,C}}
function uClusters(m,k){const us=uPick().filter(u=>UV.first[u]<=m&&uGap(u,m)<12);if(us.length<k*5)return null;const F=us.map(u=>uFeat(u,m));
  const mu=UFN.map((_,j)=>mean(F.map(f=>f[j]))),sd=UFN.map((_,j)=>Math.sqrt(mean(F.map(f=>(f[j]-mu[j])**2)))||1),X=F.map(f=>f.map((v,j)=>(v-mu[j])/sd[j]));
  const {lab,C}=kmeans(X,k,77+m);return{us,F,X,lab,C,mu,sd}}
function uName(c){const z=c.map((v,j)=>[v,j]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).slice(0,2);const w={0:['Always-on','Sporadic'],1:['High-ticket','Low-ticket'],2:['Rising','Fading'],3:['Lifestyle','Essentials'],4:['UPI-led','Card-led'],5:['Card-first','UPI-first'],6:['Multi-card','Single-card'],7:['Older','Younger'],8:['Long-tenure','New']};return z.map(([v,j])=>w[j][v>0?0:1]).join(' · ')}
R.useg=()=>{const m=S.um,us=uPick(),k=S.uk;const cnt=USEG.map(()=>0);us.forEach(u=>{const s=uSeg(u,m);if(s)cnt[USEG.indexOf(s)]+=uW(u)});const tot=sum(cnt);
  const prev=m?USEG.map(()=>USEG.map(()=>0)):null;if(m)us.forEach(u=>{const a=uSeg(u,m-1),b=uSeg(u,m);if(a&&b)prev[USEG.indexOf(a)][USEG.indexOf(b)]+=uW(u)});
  let h=uSel()+`<div class="ban eng"><b>Two lenses.</b><span>Segments are fixed rules anyone can read (built on activity, recency and spend), so they mean the same thing every month. Clusters are learned from nine behaviour features each month (k-means on standardised features) and are named automatically from what sets them apart. Both refresh when a new month of data lands.</span></div>`;
  const ser=USEG.map((s,i)=>({name:s,color:UCOL[i],values:PM.map((_,mm)=>{let v=0;us.forEach(u=>{if(uSeg(u,mm)===s)v+=uW(u)});return v})}));
  h+=`<div class="g c12"><div class="card c8">${head('Card base by segment, every month','Click a month to move to it.','SYNTHETIC','ENGINE')}${stack(PM,ser,{hl:m,click:i=>`S.um=${i};S.ucoh=null;render()`,h:250})}${uLeg(ser)}</div>
   <div class="card c4">${head('Segments in '+PM[m],'Click one to open it','SYNTHETIC')}${USEG.map((s,i)=>`<div class="click row ${S.ucoh&&S.ucoh.k==='s'+i?'sel':''}" style="padding:5px 4px;border-radius:6px" onclick="S.ucoh={k:'s${i}',m:${m}};render()" ${tipA(USEGD[s])}><i style="width:9px;height:9px;border-radius:3px;background:${UCOL[i]}"></i><span style="font-size:11.5px">${s}</span><span class="sp"></span><b class="mono" style="font-size:11.5px">${num(cnt[i])}</b><span class="mono dim" style="font-size:10.5px;width:42px;text-align:right">${pct(cnt[i]/(tot||1),0)}</span></div>`).join('')}</div></div>`;
  if(prev){const rs=USEG.map((_,i)=>sum(prev[i]));const col=v=>`rgba(99,91,255,${(.06+v*.9).toFixed(2)})`;
    h+=`<div class="card">${head('Where users moved, '+PM[m-1]+' → '+PM[m],'Each row is last month’s segment; each cell is the share that moved to this month’s segment. Read across a row to see where that segment’s users went.','SYNTHETIC','ENGINE')}<div class="tw"><table class="heat"><thead><tr><th>From \\ to</th>${USEG.map(s=>`<th class="n" style="font-size:9.5px;white-space:normal;min-width:62px">${s}</th>`).join('')}</tr></thead><tbody>`+
    USEG.map((a,i)=>rs[i]?`<tr><td style="font-size:11px"><b>${a}</b></td>${USEG.map((b,j)=>{const v=prev[i][j]/rs[i];return `<td><div class="cell" style="background:${v?col(v):'transparent'};color:${v>.5?'#fff':'var(--text2)'}">${v>=.005?pct(v,0):''}</div></td>`}).join('')}</tr>`:'').join('')+`</tbody></table></div></div>`}
  const cl=uClusters(m,k);if(cl){const sz=Array.from({length:k},(_,c)=>sum(cl.us.filter((u,i)=>cl.lab[i]===c).map(uW))),T_=sum(sz);
    const pc=m?uClusters(m-1,k):null;let stab=null;if(pc){const map=cl.C.map(c=>{let b=0,bd=1e18;pc.C.forEach((p,j)=>{const d=sum(p.map((v,x)=>(v-c[x])**2));if(d<bd){bd=d;b=j}});return b});
      const pl=new Map(pc.us.map((u,i)=>[u,pc.lab[i]]));let same=0,n=0;cl.us.forEach((u,i)=>{if(pl.has(u)){n++;if(map[cl.lab[i]]===pl.get(u))same++}});stab=n?same/n:null}
    const raw=c=>cl.F.filter((_,i)=>cl.lab[i]===c);const s36=(c,off)=>{let v=0;cl.us.forEach((u,i)=>{if(cl.lab[i]!==c)return;for(let j=m-off-2;j<=m-off;j++)if(j>=0)v+=UV.sp[uk(u,j)]*uW(u)});return v};
    h+=`<div class="card">${head('Behavioural clusters, '+PM[m],'Users who transacted in the last 12 months. The heat shows how far each cluster sits from the average on each feature (blue above, orange below).','SYNTHETIC','ENGINE')}
     <div class="row" style="margin-bottom:8px">${slider('Number of clusters (k)',k,3,8,1,'uk',v=>v)}<span class="sp"></span>${stab!=null?`<span class="pill ${stab>.75?'p-green':stab>.55?'p-amber':'p-red'}" ${tipA('Share of users who stay in the matching cluster from last month, after matching each cluster to its nearest one from the previous fit')}>Month-on-month stability ${pct(stab,0)}</span>`:''}</div>
     <div class="tw"><table class="heat"><thead><tr><th>Cluster</th><th class="n">Users</th><th class="n">Share</th>${UFN.map(f=>`<th class="n" style="font-size:9.5px;white-space:normal;min-width:64px">${f}</th>`).join('')}</tr></thead><tbody>`+
     cl.C.map((c,ci)=>({c,ci,s:sz[ci]})).sort((a,b)=>b.s-a.s).map(({c,ci,s})=>{const f=raw(ci),av=UFN.map((_,j)=>mean(f.map(x=>x[j])));
       const fm=[v=>(v*12).toFixed(1),v=>inr(Math.expm1(v)),null,v=>pct(v,0),v=>pct(v,0),v=>pct(v,0),v=>v.toFixed(1),v=>UAGE[Math.round(v)]||'',v=>(v*36).toFixed(0)+'m'];
       return `<tr class="click ${S.ucoh&&S.ucoh.k==='c'+ci?'sel':''}" onclick="S.ucoh={k:'c${ci}',m:${m}};render()"><td><b>${uName(c)}</b></td><td class="n">${num(s)}</td><td class="n">${pct(s/T_,0)}</td>${c.map((z,j)=>`<td><div class="cell" style="background:${z>0?`rgba(56,189,248,${Math.min(.85,Math.abs(z)*.4)})`:`rgba(251,146,60,${Math.min(.85,Math.abs(z)*.4)})`}">${j===2?(()=>{const a=s36(ci,0),b=s36(ci,3);return b>0?sgn(a/b-1,0):'new'})():fm[j](av[j])}</div></td>`).join('')}</tr>`}).join('')+`</tbody></table></div></div>`;
    if(S.ucoh&&S.ucoh.k[0]==='c'){const ci=+S.ucoh.k.slice(1);if(ci<k)h+=uProfile(cl.us.filter((u,i)=>cl.lab[i]===ci),m,'Cluster: '+uName(cl.C[ci]))}}
  if(S.ucoh&&S.ucoh.k[0]==='s'){const i=+S.ucoh.k.slice(1);h+=uProfile(us.filter(u=>uSeg(u,m)===USEG[i]),m,'Segment: '+USEG[i])}
  return h};
UPD.uk=()=>{S.ucoh=null;render()};

// ------------------------------------------------------------------ VIEW 3: DORMANCY AND REACTIVATION
const UDB=[['3–5M',3,5],['6–8M',6,8],['9M',9,9],['10M',10,10],['11M',11,11],['12M+',12,999]];
function uNatural(us,lo,hi,h){let n=0,r=0;for(let m=6;m<UT-h;m++)us.forEach(u=>{const g=uGap(u,m);if(g>=lo&&g<=hi&&UV.first[u]<=m){n+=uW(u);for(let j=1;j<=h;j++)if(UV.act[uk(u,m+j)]){r+=uW(u);break}}});return n?r/n:0}
R.udorm=()=>{const us=uPick(),m=S.um,dc=S.dc,dp=S.dop;
  const bucket=(u,mm)=>{if(UV.first[u]>mm)return -1;const g=uGap(u,mm);return UDB.findIndex(b=>g>=b[1]&&g<=b[2])};
  const ser=UDB.map((b,i)=>({name:b[0]+' dormant',color:['#fde68a','#fbbf24','#fb923c','#f97316','#ea580c','var(--red)'][i],values:PM.map((_,mm)=>{let v=0;us.forEach(u=>{if(bucket(u,mm)===i)v+=uW(u)});return v})}));
  const nowB=UDB.map((_,i)=>ser[i].values[m]),act=uEst(us.filter(u=>UV.act[uk(u,m)])),eli=uEst(us.filter(u=>UV.first[u]<=m));
  let h=uSel()+`<div class="g g6">`+UDB.map((b,i)=>kpi(b[0]+' dormant'+(b[2]===999?' · close':''),num(nowB[i]),pct(nowB[i]/(eli||1))+' of transacted base',['#fbbf24','#f59e0b','#fb923c','#f97316','#ea580c','var(--red)'][i],b[2]===999?'No transaction for 12 months or more: closure candidates':`Last transaction ${b[1]}${b[2]>b[1]?'–'+b[2]:''} months before ${PM[m]}`)).join('')+`</div>`;
  h+=`<div class="card">${head('Dormant base by length of dormancy','Users who have transacted at least once, by months since their last transaction. Click a month to anchor the calculator below.','SYNTHETIC','ENGINE')}${stack(PM,ser,{hl:m,click:i=>`S.um=${i};S.dc.T=${i};render()`,h:230})}${uLeg(ser)}</div>`;
  // calculator: transitions around a fixed point
  const T=Math.min(Math.max(dc.T,1),UT-1),A=dc.A,I=dc.I,re=dc.mode==='re';
  const pickT=us.filter(u=>{if(UV.first[u]>=T&&re)return false;if(re){for(let j=T-I;j<T;j++)if(j<0||UV.act[uk(u,j)])return false;if(UV.first[u]>T-I-1)return false;for(let j=T;j<Math.min(UT,T+A);j++)if(UV.act[uk(u,j)])return true;return false}
    let was=false;for(let j=T-A;j<T;j++)if(j>=0&&UV.act[uk(u,j)])was=true;if(!was)return false;for(let j=T;j<Math.min(UT,T+I);j++)if(UV.act[uk(u,j)])return false;return T+I<=UT});
  const curve=k=>{const t=T+k;if(t>=UT)return null;let s=0,w=0;pickT.forEach(u=>{s+=UV.sp[uk(u,t)]*uW(u);w+=uW(u)});return w?s/w:0};
  const preAvg=(()=>{let s=0,w=0;pickT.forEach(u=>{let a=0,x=0;for(let j=Math.max(0,(re?T-I:T)-6);j<(re?T-I:T);j++){if(UV.act[uk(u,j)]){a++;x+=UV.sp[uk(u,j)]}}if(a){s+=x/a*uW(u);w+=uW(u)}});return w?s/w:0})();
  const wsTrend=Array.from({length:12},(_,i)=>{const t=T-6+i;if(t<0||t>=UT)return null;let c=0,x=0;pickT.forEach(u=>{const k=uk(u,t);c+=UV.sp[k]*uW(u);x+=(UV.sp[k]+UV.upi[k])*uW(u)});return x?c/x:0});
  const lbls=Array.from({length:12},(_,i)=>{const t=T-6+i;return t>=0&&t<UT?PM[t]:''});
  h+=`<div class="card">${head('Activity transition calculator','Fix a month, then define the pattern. Deactivation: active in the window before, silent in the window after. Reactivation: silent before, active after.','SYNTHETIC','ENGINE')}
   <div class="g c12"><div class="c4"><div class="seg" style="margin-bottom:8px"><button class="${!re?'on':''}" onclick="S.dc.mode='de';render()">Deactivation</button><button class="${re?'on':''}" onclick="S.dc.mode='re';render()">Reactivation</button></div>
    ${slider('Fixed point',T,1,UT-1,1,'dc.T',v=>PM[v])}${slider(re?'Silent for (months before)':'Active in (months before)',re?I:A,1,12,1,re?'dc.I':'dc.A',v=>v+'M')}${slider(re?'Active in (months after)':'Silent for (months after)',re?A:I,1,12,1,re?'dc.A':'dc.I',v=>v+'M')}
    <div class="kv" style="margin-top:8px"><span>Users matching (est.)</span><b class="mono">${num(uEst(pickT))}</b><span>Share of transacted base</span><b class="mono">${pct(uEst(pickT)/(uEst(us.filter(u=>UV.first[u]<T))||1))}</b><span>Their spend per active month before</span><b class="mono">${inr(preAvg)}</b></div>
    <button class="btn" style="margin-top:10px" onclick="S.ucoh={k:'dc',m:${Math.min(UT-1,re?T:T-1)}};render()">Open this cohort's profile</button></div>
   <div class="c4">${head(re?'Spend per user after reactivating':'Spend per user around the drop-off','Average across the cohort, including months with no spend')}${lineChart({labels:Array.from({length:12},(_,i)=>(i<6?'T−':'T+')+Math.abs(i-6)),series:[{name:'Spend per user',color:re?'var(--green)':'var(--red)',values:Array.from({length:12},(_,i)=>{const v=curve(i-6);return v==null?0:v})}],fmt:v=>inr(v,0),h:200,w:420,L:56,zero:true,vlines:[{i:6,color:'var(--acc)',label:''}]})}
    <div class="dim" style="font-size:10.5px">Pre-dormancy average: ${inr(preAvg)} per active month.</div></div>
   <div class="c4">${head('Wallet share before and after','Card share of their NPCI spend. Faders shift to UPI-from-savings before going silent.')}${lineChart({labels:lbls,series:[{name:'Wallet share',color:'var(--sky)',values:wsTrend.map(v=>v==null?0:v)}],fmt:v=>pct(v,0),h:200,w:420,L:44,vlines:[{i:6,color:'var(--acc)',label:''}]})}</div></div></div>`;
  // opportunity
  const sel_=[['b3',3,5],['b6',6,8],['b9',9,11],['b12',12,999]].filter(x=>dp[x[0]]);
  const base=sel_.map(([key,lo,hi])=>{const pool=us.filter(u=>UV.first[u]<=m&&uGap(u,m)>=lo&&uGap(u,m)<=hi);return{key,lo,hi,n:uEst(pool),nat:uNatural(us,lo,hi,3)}});
  const reCoh=us.filter(u=>{for(let j=6;j<UT-6;j++)if(UV.act[uk(u,j)]&&uGap(u,j-1)>=3&&UV.first[u]<j)return true;return false});
  let sp6=0,wt=0,mo=0;reCoh.forEach(u=>{for(let j=6;j<UT-6;j++)if(UV.act[uk(u,j)]&&uGap(u,j-1)>=3&&UV.first[u]<j){let s=0,a=0;for(let x=0;x<6;x++){s+=UV.sp[uk(u,j+x)];a+=UV.act[uk(u,j+x)]}sp6+=s/6*uW(u);mo+=a*uW(u);wt+=uW(u);break}});
  const spm=wt?sp6/wt:0,actM=wt?mo/wt:0;
  h+=`<div class="card">${head('Reactivation opportunity, from '+PM[m],'Natural reactivation is what already happens with no action (observed share coming back within 3 months). The lever is the extra share you expect to bring back; only that extra counts as opportunity.','SYNTHETIC','ASSUMPTION')}
   <div class="g c12"><div class="c4"><div class="mut" style="font-size:10.5px;font-weight:700;letter-spacing:.05em;margin-bottom:6px">TARGET BUCKETS</div>${[['b3','3–5M'],['b6','6–8M'],['b9','9–11M'],['b12','12M+']].map(([k_,l])=>`<label class="row" style="font-size:12px;margin:4px 0"><input type="checkbox" ${dp[k_]?'checked':''} onchange="S.dop.${k_}=this.checked?1:0;render()"> ${l} dormant</label>`).join('')}
    ${slider('Extra reactivation over natural',dp.lift,0,30,1,'dop.lift',v=>'+'+v+' pp')}${slider('Spend vs observed reactivated users',dp.spend,30,150,5,'dop.spend',v=>v+'%')}${slider('Staying power (vs observed)',dp.ret,30,150,5,'dop.ret',v=>v+'%')}${slider('Offer cost per reactivated user',dp.cost,0,2000,50,'dop.cost',v=>'₹'+num(v))}</div>
    <div class="c8" id="dopout"></div></div></div>`;
  S._dop={base,spm,actM};
  if(S.ucoh&&S.ucoh.k==='dc')h+=uProfile(pickT,S.ucoh.m,re?`Reactivated at ${PM[T]} after ${I}M silent`:`Went silent at ${PM[T]} after activity in the ${A}M before`,us.filter(u=>UV.act[uk(u,S.ucoh.m)]));
  return h};
UPD.dop=()=>{const el=document.getElementById('dopout');if(!el||!S._dop)return;const {base,spm,actM}=S._dop,dp=S.dop,e=S.eco,ats=agg('CC').ats[S.um];
  const rows=base.map(b=>{const extra=b.n*dp.lift/100,sp=extra*spm*dp.spend/100*dp.ret/100*12,txn=sp/ats;return{...b,extra,sp,rev:txn*e.sw.CC,ic:sp*e.ic.CC/1e4,cost:extra*dp.cost}});
  const T_={n:sum(rows.map(r=>r.n)),extra:sum(rows.map(r=>r.extra)),sp:sum(rows.map(r=>r.sp)),rev:sum(rows.map(r=>r.rev)),cost:sum(rows.map(r=>r.cost)),ic:sum(rows.map(r=>r.ic))};
  el.innerHTML=`<div class="g g4">${kpi('Dormant users targeted',num(T_.n),'selected buckets, '+PM[S.um],'var(--amber)')}${kpi('Extra users reactivated',num(T_.extra),'over natural reactivation','var(--green)')}${kpi('Extra spends, 12 months',inr(T_.sp),'at '+inr(spm*dp.spend/100)+' per user per month, silent months included','var(--acc)','extra users × observed spend per reactivated user per month (averaged over the 6 months after return, silent months counted as zero) × staying-power slider × 12')}${kpi('Network revenue − offer cost',inr(T_.rev-T_.cost),'switching '+inr(T_.rev)+' · offers '+inr(T_.cost),T_.rev>=T_.cost?'var(--green)':'var(--red)','Switching revenue uses the Card Economics placeholder fee and average ticket. Issuer interchange is shown separately below because it is the issuer’s income, not the network’s.')}</div><div class="mut" style="font-size:11.5px;margin-top:8px">Issuer interchange on the extra spends: <b style="color:var(--text)">${inr(T_.ic)}</b> a year against offer cost of ${inr(T_.cost)}. Reactivation offers are usually an issuer-funded case; the network case rests on switching volume and keeping the card on the network.</div>
   <div class="tw" style="margin-top:10px"><table><thead><tr><th>Bucket</th><th class="n">Dormant users</th><th class="n">Natural reactivation (3M)</th><th class="n">Extra reactivated</th><th class="n">Extra spends / yr</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${r.lo}${r.hi===999?'M+':'–'+r.hi+'M'}</b></td><td class="n">${num(r.n)}</td><td class="n">${pct(r.nat)}</td><td class="n">${num(r.extra)}</td><td class="n">${inr(r.sp)}</td></tr>`).join('')}</tbody></table></div>
   <div class="dim" style="font-size:10.5px;margin-top:6px">Observed from the panel: reactivated users (back after 3+ months silent) spend ${inr(spm)} per month on average over the next 6 months and are active ${actM.toFixed(1)} of those 6. Natural reactivation falls sharply with dormancy length, which is why the 12M+ bucket is usually worth closing rather than chasing.</div>`};
POST.udorm=()=>UPD.dop();UPD.dc=()=>render();

Object.assign(META,{uorigin:['Where Users Came From','Decision 1 · Where','Each month’s active users by origin, acquisition quality, and retention of every cohort'],
  useg:['User Segments & Clusters','Decision 1 · Where','Rule-based segments, monthly transitions, and learned behaviour clusters'],
  udorm:['Dormancy & Reactivation','Decision 1 · Where','Dormant base by length, a transition calculator, and the value of reactivating']});

// ------------------------------------------------------------------ one tab, three views
const UTABS=[['uorigin','Where users came from'],['useg','User segments'],['udorm','Dormancy & reactivation']];
S.utab=S.utab||'uorigin';
R.uintel=()=>`<div class="card" style="padding:8px 12px"><div class="row"><div class="seg">${UTABS.map(([k,l])=>`<button class="${S.utab===k?'on':''}" onclick="S.utab='${k}';S.ucoh=null;render()">${l}</button>`).join('')}</div><span class="sp"></span><span class="mut" style="font-size:11px">${META[S.utab][2]}</span></div></div>`+R[S.utab]();
POST.uintel=()=>{if(POST[S.utab])POST[S.utab]()};
META.uintel=['User Intelligence','Decision 1 · Where','Where active users came from, how they segment, and who has gone dormant'];
