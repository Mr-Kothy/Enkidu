import {iconNode} from './icons.js';
const nav=document.querySelector('.enkidu-layout nav'),main=document.querySelector('main');
if(nav&&main){
const KEY='enkidu-pomo',E='cubic-bezier(.22,.9,.3,1)',B='cubic-bezier(.3,1.5,.5,1)';
const DEF={dur:{focus:25,short:5,long:15},vol:{},master:.8,cycle:0,today:0,mins:0,day:'',task:''};
let S;
try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');S={...DEF,...v,dur:{...DEF.dur,...(v.dur||{})},vol:v.vol||{}};}catch{S={...DEF,dur:{...DEF.dur},vol:{}};}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}};
const pad=n=>String(n).padStart(2,'0');
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
if(S.day!==dayKey()){S.day=dayKey();S.today=0;S.mins=0;save();}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const say=t=>{const s=document.getElementById('status');if(s)s.textContent=t;};
const SOUNDS=[
 ['gray','\u0160ed\u00fd \u0161um','layers',.45],['white','B\u00edl\u00fd \u0161um','spark',.32],['brown','Hn\u011bd\u00fd \u0161um','mountain',.7],
 ['rain','D\u00e9\u0161\u0165','drop',.9],['wind','V\u00edtr','leaf',1.1],['waves','Vlny','wave',.9],['fire','Ohe\u0148','flame',.9]
];
const WAVE='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 15c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/></svg>';
const ico=n=>{if(n==='wave'){const t=document.createElement('template');t.innerHTML=WAVE;return t.content.firstChild;}return iconNode(n);};
const svg=d=>{const t=document.createElement('template');t.innerHTML='<svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';return t.content.firstChild;};
const PLAY='<path d="M8 5.5v13l11-6.5z"/>',PAUSE='<rect x="6.5" y="5" width="3.6" height="14" rx="1"/><rect x="13.9" y="5" width="3.6" height="14" rx="1"/>',SKIP='<path d="M6 5.5v13l9-6.5zM17.5 5v14" fill="currentColor"/>';
let ctx=null,master=null;
function ac(){
 if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=S.master;master.connect(ctx.destination);}
 if(ctx.state==='suspended')ctx.resume();
 return ctx;
}
const bufs={};
function buf(type){
 if(bufs[type])return bufs[type];
 const sr=ctx.sampleRate,len=sr*5,fade=Math.floor(sr*.25),tot=len+fade,b=ctx.createBuffer(2,len,sr);
 for(let ch=0;ch<2;ch++){
  const g=new Float32Array(tot);
  let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0;
  for(let i=0;i<tot;i++){
   const w=Math.random()*2-1;
   if(type==='white')g[i]=w*.5;
   else if(type==='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;g[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926;}
   else{last=(last+.02*w)/1.02;g[i]=last*3.5;}
  }
  const d=b.getChannelData(ch);
  for(let i=0;i<len;i++)d[i]=i<fade?g[i]*(i/fade)+g[len+i]*(1-i/fade):g[i];
 }
 return bufs[type]=b;
}
const src=type=>{const s=ctx.createBufferSource();s.buffer=buf(type);s.loop=true;s.start(0,Math.random()*4);return s;};
const bq=(type,f,q)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;if(q!=null)n.Q.value=q;return n;};
const gn=v=>{const n=ctx.createGain();n.gain.value=v;return n;};
const osc=(f,t='sine')=>{const o=ctx.createOscillator();o.type=t;o.frequency.value=f;o.start();return o;};
function sched(fn,a,b){
 let t=ctx.currentTime+.05;
 const iv=setInterval(()=>{const lim=ctx.currentTime+1.6;if(t<ctx.currentTime)t=ctx.currentTime;while(t<lim){fn(t);t+=a+Math.random()*(b-a);}},300);
 return()=>clearInterval(iv);
}
function burst(dest,t,f,q,v,dec,type='white'){
 const s=ctx.createBufferSource();s.buffer=buf(type);
 const p=bq(f>3000?'bandpass':'highpass',f,q),g=gn(0);
 s.connect(p);p.connect(g);g.connect(dest);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dec);
 s.start(t,Math.random()*3,dec+.05);
}
const MK={
 white(){const s=src('white'),o=gn(1);s.connect(o);return{out:o,stop:()=>s.stop()};},
 gray(){
  const s=src('white'),a=bq('lowshelf',200),b=bq('peaking',3500,.8),c=bq('highshelf',9000),o=gn(1);
  a.gain.value=10;b.gain.value=-9;c.gain.value=7;
  s.connect(a);a.connect(b);b.connect(c);c.connect(o);return{out:o,stop:()=>s.stop()};
 },
 brown(){const s=src('brown'),o=gn(1);s.connect(o);return{out:o,stop:()=>s.stop()};},
 rain(){
  const o=gn(1),hiss=src('white'),hp=bq('highpass',900),lp=bq('lowpass',9000),hg=gn(.55);
  hiss.connect(hp);hp.connect(lp);lp.connect(hg);hg.connect(o);
  const rum=src('brown'),rl=bq('lowpass',250),rg=gn(.35);rum.connect(rl);rl.connect(rg);rg.connect(o);
  const off=sched(t=>burst(o,t,2500+Math.random()*4500,4,.05+Math.random()*.18,.03+Math.random()*.04),.012,.04);
  return{out:o,stop(){off();hiss.stop();rum.stop();}};
 },
 wind(){
  const o=gn(2.5),s=src('pink'),bp=bq('bandpass',450,.7),gv=gn(.65);
  s.connect(bp);bp.connect(gv);gv.connect(o);
  const l1=osc(.07),l1g=gn(250);l1.connect(l1g);l1g.connect(bp.frequency);
  const l2=osc(.11),l2g=gn(.35);l2.connect(l2g);l2g.connect(gv.gain);
  return{out:o,stop(){s.stop();l1.stop();l2.stop();}};
 },
 waves(){
  const o=gn(1),s=src('brown'),lp=bq('lowpass',700),g=gn(.5);
  s.connect(lp);lp.connect(g);g.connect(o);
  const l=osc(.09),lg=gn(.45);l.connect(lg);lg.connect(g.gain);
  const f=src('white'),hp=bq('highpass',2500),fg=gn(.08);
  f.connect(hp);hp.connect(fg);fg.connect(o);
  const l2=ctx.createOscillator();l2.frequency.value=.09;const l2g=gn(.07);l2.connect(l2g);l2g.connect(fg.gain);l2.start(ctx.currentTime+1.6);
  return{out:o,stop(){s.stop();f.stop();l.stop();l2.stop();}};
 },
 fire(){
  const o=gn(1),s=src('brown'),lp=bq('lowpass',380),g=gn(.9);
  s.connect(lp);lp.connect(g);g.connect(o);
  const off=sched(t=>burst(o,t,1200+Math.random()*2500,1,.03+Math.pow(Math.random(),3)*.5,.008+Math.random()*.05),.04,.5);
  return{out:o,stop(){off();s.stop();}};
 }
};
const live={};
const volOf=id=>(S.vol[id]??.6)*(SOUNDS.find(x=>x[0]===id)?.[3]||1);
function setSound(id,on){
 ac();
 if(on&&!live[id]){
  const snd=MK[id](),v=ctx.createGain();v.gain.value=0;snd.out.connect(v);v.connect(master);
  v.gain.setTargetAtTime(volOf(id),ctx.currentTime,.4);live[id]={snd,v};
 }else if(!on&&live[id]){
  const {snd,v}=live[id];delete live[id];
  v.gain.setTargetAtTime(0,ctx.currentTime,.25);
  setTimeout(()=>{try{snd.stop();}catch{}v.disconnect();},1400);
 }
}
function chime(){
 ac();const t=ctx.currentTime;
 [523.25,659.25,783.99].forEach((f,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,t+i*.18);g.gain.linearRampToValueAtTime(.22,t+i*.18+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.18+1.6);
  o.connect(g);g.connect(ctx.destination);o.start(t+i*.18);o.stop(t+i*.18+1.7);
 });
}
const CSS=`html body .enkidu-layout main.pomo-full{max-width:none;margin:0;padding:0;height:calc(100vh - var(--tb));overflow:auto;display:flex;min-width:0}
html body .enkidu-layout main.pomo-full[hidden]{display:none!important}
@media(max-width:700px){html body .enkidu-layout main.pomo-full{height:calc(100dvh - var(--ab) - var(--tb))}}
.pm-wrap{width:min(28rem,100%);margin:auto;padding:1.4rem 1.25rem 6rem;display:grid;gap:1.5rem;justify-items:center}
.pm-modes{display:flex;gap:.2rem;padding:.2rem;border:1px solid var(--line);border-radius:99px;background:var(--card)}
.pm-modes button{border:0;background:transparent;color:var(--muted);padding:.35rem .95rem;border-radius:99px;font-size:.9rem;transition:background-color .2s ease,color .2s ease,transform .16s ${B}}
.pm-modes button[aria-pressed=true]{background:var(--side);color:var(--ink);font-weight:650;box-shadow:0 0 0 1px var(--line)}
.pm-ring{position:relative;width:min(74vw,17.5rem);aspect-ratio:1;display:grid;place-items:center}
.pm-ring svg.pm-svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.pm-ring circle{fill:none;stroke-width:5;stroke-linecap:round}
.pm-track{stroke:color-mix(in srgb,var(--ink) 10%,transparent)}
.pm-prog{stroke:var(--pm,var(--accent));transition:stroke-dashoffset .9s linear,stroke .4s ease}
.pm-ring[data-run]{filter:drop-shadow(0 0 14px color-mix(in srgb,var(--pm,var(--accent)) 35%,transparent));animation:pm-breath 4s ease-in-out infinite}
@keyframes pm-breath{50%{transform:scale(1.015)}}
.pm-center{display:grid;gap:.15rem;justify-items:center;z-index:1}
.pm-time{font-size:3.5rem;font-weight:300;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1}
.pm-label{color:var(--muted);font-size:.9rem;letter-spacing:.06em;text-transform:uppercase}
.pm-dots{display:flex;gap:.45rem;margin-top:.5rem}
.pm-dots i{width:.5rem;height:.5rem;border-radius:50%;background:color-mix(in srgb,var(--ink) 16%,transparent);transition:background-color .3s ease,transform .3s ${B}}
.pm-dots i[data-on]{background:var(--pm,var(--accent));transform:scale(1.25)}
.pm-ctl{display:flex;align-items:center;gap:1.1rem}
.pm-ctl button{display:grid;place-items:center;border:0;border-radius:50%;background:var(--card);color:var(--ink);width:3rem;height:3rem;padding:0;box-shadow:0 0 0 1px var(--line);transition:background-color .2s ease,transform .16s ${B},box-shadow .2s ease}
.pm-ctl button .ic{width:1.3rem;height:1.3rem}
.pm-ctl .pm-go{width:4.4rem;height:4.4rem;background:var(--pm,var(--accent));color:var(--bg);box-shadow:0 8px 22px color-mix(in srgb,var(--pm,var(--accent)) 35%,transparent)}
.pm-ctl .pm-go .ic{width:1.8rem;height:1.8rem}
.pm-ctl button:active{transform:scale(.9)}
@media(hover:hover){.pm-ctl button:hover{transform:translateY(-2px) scale(1.06)}.pm-snd:hover{background:var(--side)}}
.pm-task{width:100%}.pm-task input{width:100%;text-align:center;border-radius:99px!important;padding:.5rem 1rem!important}
.pm-sounds{width:100%;display:grid;grid-template-columns:repeat(auto-fill,minmax(8.2rem,1fr));gap:.6rem}
.pm-snd{display:grid;gap:.45rem;align-content:start;text-align:start;border:1px solid var(--line);border-radius:var(--r-lg);background:var(--card);color:var(--ink);padding:.7rem .8rem;transition:background-color .2s ease,border-color .2s ease,transform .16s ${B}}
.pm-snd .hd{display:flex;align-items:center;gap:.5rem;font-size:.92rem}
.pm-snd .ic{width:1.15rem;height:1.15rem;color:var(--muted);transition:color .2s ease,transform .3s ${B}}
.pm-snd[aria-pressed=true]{border-color:var(--pm,var(--accent));background:color-mix(in srgb,var(--pm,var(--accent)) 10%,var(--card))}
.pm-snd[aria-pressed=true] .ic{color:var(--pm,var(--accent));transform:scale(1.15)}
.pm-snd:active{transform:scale(.96)}
.pm-snd input[type=range]{width:100%;margin:0;accent-color:var(--pm,var(--accent));opacity:0;max-height:0;pointer-events:none;transition:opacity .25s ease,max-height .25s ${E}}
.pm-snd[aria-pressed=true] input[type=range]{opacity:1;max-height:1.4rem;pointer-events:auto}
.pm-foot{width:100%;display:grid;gap:.7rem;justify-items:center;color:var(--muted);font-size:.88rem}
.pm-row{display:flex;gap:.7rem;align-items:center;flex-wrap:wrap;justify-content:center}
.pm-row input[type=number]{width:3.6rem;text-align:center}
.pm-set{display:none;gap:.8rem}.pm-set[data-open]{display:flex;animation:mx-fade .2s ease}
.pm-master{display:flex;align-items:center;gap:.6rem;width:100%}.pm-master input{flex:1;accent-color:var(--accent)}
.pm-link{border:0;background:transparent;color:var(--muted);padding:.2rem .5rem;border-radius:var(--r)}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const pane=document.createElement('main');pane.className='pomo-full';pane.hidden=true;main.after(pane);
const LABEL={focus:'Focus',short:'Pauza',long:'Dlouh\u00e1 pauza'},C=2*Math.PI*88;
let mode='focus',running=false,endAt=0,total=S.dur.focus*60000,left=total;
const wrap=el('div','pm-wrap');
const modes=el('div','pm-modes'),mb={};
for(const m of ['focus','short','long']){const b=el('button','',LABEL[m]);b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>{if(running&&!confirm('Probíhající odpočet se přeruší. Pokračovat?'))return;setMode(m);};mb[m]=b;modes.append(b);}
const ring=el('div','pm-ring');
ring.innerHTML='<svg class="pm-svg" viewBox="0 0 200 200" aria-hidden="true"><circle class="pm-track" cx="100" cy="100" r="88"/><circle class="pm-prog" cx="100" cy="100" r="88" stroke-dasharray="'+C+'" stroke-dashoffset="0"/></svg>';
const prog=ring.querySelector('.pm-prog');
const center=el('div','pm-center'),time=el('div','pm-time','25:00'),label=el('div','pm-label','Focus'),dots=el('div','pm-dots');
for(let i=0;i<4;i++)dots.append(el('i'));
center.append(label,time,dots);ring.append(center);
const ctl=el('div','pm-ctl'),rst=el('button');rst.type='button';rst.title='Znovu';rst.setAttribute('aria-label','Znovu');rst.append(iconNode('repeat'));
const go=el('button','pm-go');go.type='button';go.setAttribute('aria-label','Start');
const skip=el('button');skip.type='button';skip.title='P\u0159esko\u010dit';skip.setAttribute('aria-label','P\u0159esko\u010dit');skip.append(svg(SKIP));
ctl.append(rst,go,skip);
const taskBox=el('div','pm-task'),ti=el('input');ti.type='text';ti.maxLength=120;ti.placeholder='Na \u010dem pracuje\u0161?';ti.setAttribute('aria-label','Na \u010dem pracuje\u0161');ti.setAttribute('list','pm-tasks');ti.value=S.task||'';
const dl=el('datalist');dl.id='pm-tasks';taskBox.append(ti,dl);
ti.oninput=()=>{S.task=ti.value;save();};
ti.onfocus=()=>{dl.replaceChildren();for(const t of (window.enkidu?.tasks?.()||[]).filter(x=>!x.done).slice(0,40)){const o=el('option');o.value=t.title;dl.append(o);}};
const grid=el('div','pm-sounds'),chips={};
for(const [id,name,ic] of SOUNDS){
 const c=el('div','pm-snd');c.setAttribute('role','button');c.tabIndex=0;c.setAttribute('aria-pressed','false');
 const hd=el('div','hd');hd.append(ico(ic),document.createTextNode(name));
 const r=el('input');r.type='range';r.min='0';r.max='1';r.step='0.01';r.value=String(S.vol[id]??.6);r.setAttribute('aria-label','Hlasitost: '+name);
 r.oninput=()=>{S.vol[id]=Number(r.value);save();if(live[id])live[id].v.gain.setTargetAtTime(volOf(id),ctx.currentTime,.08);};
 r.onclick=e=>e.stopPropagation();r.onpointerdown=e=>e.stopPropagation();r.onkeydown=e=>e.stopPropagation();
 c.append(hd,r);
 const flip=()=>{const on=c.getAttribute('aria-pressed')!=='true';c.setAttribute('aria-pressed',String(on));setSound(id,on);};
 c.onclick=flip;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}};
 chips[id]=c;grid.append(c);
}
const foot=el('div','pm-foot'),stats=el('div','',''),row=el('div','pm-row');
const gear=el('button','pm-link');gear.type='button';gear.append(iconNode('sliders'),document.createTextNode(' Nastaven\u00ed'));
const set=el('div','pm-row pm-set');
for(const [k,l] of [['focus','Focus'],['short','Pauza'],['long','Dlouh\u00e1']]){
 const lb=el('label','pm-row');lb.append(document.createTextNode(l+' '));const i=el('input');i.type='number';i.min='1';i.max='180';i.value=String(S.dur[k]);
 i.onchange=()=>{const v=Math.max(1,Math.min(180,Math.round(Number(i.value))||S.dur[k]));i.value=String(v);S.dur[k]=v;save();if(!running&&mode===k)setMode(k);};
 lb.append(i,document.createTextNode(' min'));set.append(lb);
}
gear.onclick=()=>set.toggleAttribute('data-open');
const mrow=el('div','pm-master'),mi=el('input');mi.type='range';mi.min='0';mi.max='1';mi.step='0.01';mi.value=String(S.master);mi.setAttribute('aria-label','Celkov\u00e1 hlasitost');
mi.oninput=()=>{S.master=Number(mi.value);save();if(master)master.gain.setTargetAtTime(S.master,ctx.currentTime,.05);};
mrow.append(iconNode('music'),mi);
row.append(gear);foot.append(stats,row,set);
wrap.append(modes,ring,ctl,taskBox,grid,mrow,foot);pane.append(wrap);
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return pad(Math.floor(s/60))+':'+pad(s%60);};
const origTitle=document.title;
function render(){
 const pm=mode==='focus'?'var(--accent)':'var(--ok,#4f9d3a)';
 pane.style.setProperty('--pm',pm);
 for(const m in mb)mb[m].setAttribute('aria-pressed',String(m===mode));
 time.textContent=fmt(left);label.textContent=LABEL[mode];
 prog.style.strokeDashoffset=String(C*(1-(total?left/total:0)));
 ring.toggleAttribute('data-run',running);
 go.replaceChildren(svg(running?PAUSE:PLAY));go.title=running?'Pauza':'Start';go.setAttribute('aria-label',go.title);
 [...dots.children].forEach((d,i)=>d.toggleAttribute('data-on',i<S.cycle||(i===S.cycle&&running&&mode==='focus')));
 stats.textContent='Dnes: '+S.today+' \u00d7 focus \u00b7 '+S.mins+' min';
 document.title=running?fmt(left)+' \u00b7 '+LABEL[mode]:origTitle;
}
function setMode(m){mode=m;running=false;total=S.dur[m]*60000;left=total;render();}
function start(){if(running)return;ac();running=true;endAt=Date.now()+left;render();}
function pause(){if(!running)return;left=Math.max(0,endAt-Date.now());running=false;render();}
function toggle(){running?pause():start();}
function finish(){
 chime();
 if(mode==='focus'){S.today++;S.mins+=S.dur.focus;S.cycle=(S.cycle+1)%4;save();const next=S.cycle===0?'long':'short';say('Focus hotov\u00fd \u2013 \u010das na '+(next==='long'?'dlouhou pauzu':'pauzu')+'.');setMode(next);}
 else{say('Pauza skon\u010dila.');setMode('focus');}
}
function skipPhase(){
 if(mode==='focus'){S.cycle=(S.cycle+1)%4;save();setMode(S.cycle===0?'long':'short');}else setMode('focus');
}
go.onclick=toggle;rst.onclick=()=>setMode(mode);skip.onclick=skipPhase;
function tick(){
 if(S.day!==dayKey()){S.day=dayKey();S.today=0;S.mins=0;save();}
 if(!running)return;
 left=endAt-Date.now();
 if(left<=0){left=0;finish();return;}
 time.textContent=fmt(left);prog.style.strokeDashoffset=String(C*(1-left/total));document.title=fmt(left)+' \u00b7 '+LABEL[mode];
}
setInterval(tick,250);
document.addEventListener('visibilitychange',tick);
document.addEventListener('keydown',e=>{
 if(pane.hidden||e.target.closest?.('input,textarea,select,button,[role=button],a,[contenteditable],dialog'))return;
 if(e.code==='Space'){e.preventDefault();toggle();}
});
window.enkiduPomo={toggle,isOpen:()=>!pane.hidden};
const tab=document.createElement('button');tab.type='button';
const ti2=el('span','ico');ti2.setAttribute('aria-hidden','true');ti2.append(iconNode('clock'));
const tn=el('span','name','Pomo');tab.append(ti2,tn);
let visible=false;
function decorate(){
 if(!tab.isConnected)nav.append(tab);
 if(visible){nav.querySelectorAll('[aria-current]').forEach(b=>{if(b!==tab)b.removeAttribute('aria-current');});tab.setAttribute('aria-current','page');}
}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
function show(open){
 visible=open;main.hidden=open;pane.hidden=!open;document.body.dataset.pomo=open?'open':'';
 if(!open)tab.removeAttribute('aria-current');
 else{decorate();render();const menu=nav.closest('details');if(menu&&matchMedia('(max-width:700px)').matches)menu.open=false;}
}
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==tab&&!b.classList.contains('more-btn')&&visible)show(false);},true);
tab.onclick=()=>show(true);
render();
}
