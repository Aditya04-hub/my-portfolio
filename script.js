'use strict';
{
// Projects, shown as folders. Add a project by adding an object here.
// status: "Live", "Completed", "In progress" or "Course project". shot: optional image path.
const PROJECTS=[
{name:'Ambupath',tagline:'Ambulance route planner on a real map',status:'Live',color:'#e0521c',dark:'#7a2c0f',
problem:'In an emergency every minute counts. An ambulance driver needs the quickest road route from a pickup point to a hospital, entered as plain place names rather than coordinates.',
built:'A web app where you type a source and a destination, for example VIT Vellore to CMC Hospital Vellore. Place names are turned into coordinates with the OpenStreetMap Nominatim geocoder, the road route is computed with OSRM and drawn on a Leaflet map, and the distance and travel time are shown.\nAlongside it, I wrote Dijkstra’s shortest-path algorithm in C with my own binary min-heap and adjacency list. A Node.js and Express server sends a city graph to the C program and returns the shortest path and its distance as JSON.',
stack:['JavaScript','Leaflet','OpenStreetMap','Nominatim','OSRM','Node.js','Express','C'],
result:'Finds and draws a real road route, with the distance in km and the estimated time in minutes, between any two places OpenStreetMap knows. The C engine handles graphs of up to 500 places and runs Dijkstra in O((V + E) log V).\nLearned: geocoding and routing services, priority queues in C, and connecting a C program to a web server through standard input and output.',
links:[]},
{name:'NetraRakshak AI',tagline:'Diabetic retinopathy screening from retinal photos',status:'Completed',color:'#14866a',dark:'#0a4537',
problem:'Diabetic retinopathy can lead to blindness, yet its early stages often have no symptoms and eye specialists are scarce. Grading retinal photos into 5 severity levels by hand is slow.',
built:'A deep learning pipeline on 8,520 retinal photos from APTOS 2019 and EyePACS, after removing 142 exact duplicates with MD5 hashes. Photos are cropped, padded and enhanced with CLAHE, and a conditional GAN trained on the training photos only adds 25 synthetic images per class.\nI trained and compared 5 hybrid models (ResNet-50 + ViT-style head, EfficientNet-B0 + attention, ResNet-34 + Swin-style head, DenseNet-121 + Transformer, ResNet-18 + BiLSTM), picked the final model by validation macro F1 and tested it with 8-view test-time augmentation. Every prediction comes with a Grad-CAM heatmap and referral advice.',
stack:['Python','PyTorch','TorchVision','OpenCV','scikit-learn','CNNs','Vision Transformers','Conditional GAN','Grad-CAM'],
result:'Final model (a soft-voting ensemble of the two best networks) on 1,704 unseen test photos: 85.45% accuracy, 84.96% macro F1, 97.60% AUC and 0.914 quadratic weighted kappa. Real 10-fold cross-validation of the ResNet-50 hybrid: 79.42% ± 1.30%.\nLearned: edited copies of the same eye can end up in both training and test data. On test eyes never seen in training the accuracy is 85.42%, and on original photos only it is 80.48%, so I report both. This is a research project, not a medical device.',
links:[],shot:'images/netrarakshak-screening.png',shotAlt:'NetraRakshak AI screening card: the input retinal photo, the CLAHE-enhanced photo, a Grad-CAM heatmap, and the prediction Proliferative at 97.0% with emergency referral',light:true},
{name:'FileGuardian',tagline:'Real-time file monitoring and integrity checking',status:'Completed',color:'#2f6fb5',dark:'#163a63',
problem:'A tampered config file, a dropped private key or a deleted protected file is easy to miss. You need to know what changed, which process did it and whether it is suspicious, as it happens.',
built:'A monitor for Linux and Windows that watches a folder (inotify, ReadDirectoryChangesW), works out which process touched each file through auditd or /proc and records UNVERIFIED rather than guessing, and checks SHA-256 hashes against an approved baseline.\nA policy engine with 10 rules flags suspicious behaviour, related alerts are grouped into incidents, and a Flask dashboard shows everything live over Server-Sent Events. Data exports to CSV and JSON with formula-injection protection. The public demo is read-only and lets visitors launch safe attacks on a sandbox folder.',
stack:['Python','Flask','watchdog','SQLite (WAL)','Server-Sent Events','auditd','psutil','Docker','GitHub Actions'],
result:'Mean processing latency 12.34 ms (p99 19.23 ms) and 81 events per second end to end with zero dropped events. The database sustains 353.5 events per second with no lock errors under 500 concurrent inserts. Test suites pass 13/13, 9/9, 17/17 and 26/26, and CI runs them on Ubuntu and Windows.\nLearned: keep the event thread non-blocking, and be honest about what process attribution can and cannot prove.',
links:[{label:'Live demo',url:'https://fileguardian-demo.onrender.com'}],shot:'images/fileguardian-demo.gif',shotAlt:'FileGuardian dashboard recording: live events, alerts, an integrity-breach incident and the integrity baseline'},
{name:'CerebroGenie',tagline:'A study order that respects prerequisites and cognitive load',status:'Completed',color:'#5b50c4',dark:'#2e2868',
problem:'Students often study topics in the wrong order or take on too much at once. A good study plan has to respect which topics depend on which, without overloading the learner.',
built:'A learner lists the topics of a subject, which topics depend on which, how complex each one is and how familiar it already feels. CerebroGenie builds a prerequisite graph, estimates the cognitive load of every topic and works out a study order that respects every prerequisite while avoiding overload.\nThe order adapts when the learner finishes a topic or changes a rating, and every change is explained. Accounts and plans are stored in Supabase (PostgreSQL with row-level security).',
stack:['Next.js 16','React 19','TypeScript','Tailwind CSS 4','shadcn/ui','React Flow','Recharts','Supabase','PostgreSQL'],
result:'The method is the basis of Indian patent application 202641085223 (published, not granted), on which I am a co-inventor. It uses no paid service and no AI API. Checked with linting, type checks, algorithm and database tests, end-to-end browser tests and a load test.',
links:[{label:'Live site',url:'https://cerebrogenie.onrender.com/'}]}
];

const S=[
['Languages',['Python','Java','C++','C','SQL','JavaScript','R'],'Python powers <b>NetraRakshak AI</b> and <b>FileGuardian</b>.'],
['AI / ML',['PyTorch','CNNs','Transfer learning','OpenCV','NumPy','Pandas','Scikit-learn','F1 and QWK'],'Used in <b>NetraRakshak AI</b>: 5 CNN/Transformer hybrids, 85.45% accuracy, 0.914 QWK, 97.60% AUC.'],
['Backend and web',['FastAPI','REST APIs','HTML','CSS','JavaScript'],'Used in <b>FileGuardian</b>: a Flask app with a live SSE dashboard.'],
['Databases',['MySQL','MongoDB','SQLite'],'Used in <b>FileGuardian</b>: SQLite in WAL mode at about 350 events per second.'],
['Tools',['Git','GitHub','Linux','VS Code','MATLAB','Simulink'],'Linux internals in <b>FileGuardian</b>; MATLAB and Simulink from a VIT course.'],
['CS fundamentals',['DSA','OOP','DBMS','Operating systems'],'']];

const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Education graph. Oldest first: the line climbs to the newest. Add entries here
// (and a matching point in EP) to extend it.
const M=[
{when:'2024 to 2028',label:'B.Tech IT',title:'B.Tech, Information Technology',desc:'Vellore Institute of Technology, Vellore. CGPA 8.38/10'},
{when:'2024',label:'MATLAB',title:'MATLAB and Simulink',desc:'Value-added course at VIT: numerical analysis, visualization and system modeling'},
{when:'Sept 2025',label:'Gravitas ’25',title:'Volunteer, Gravitas ’25',desc:'Coordinated an event with a 25-member team for 70+ participants and handled registrations for 750+ attendees'},
{when:'Jan 2026 to now',label:'Leo & Cube Club',title:'Core member, Leo Club and Cube Club',desc:'VIT Vellore'},
{when:'July 2026',label:'Patent',title:'Patent co-inventor',desc:'Cognitive load and prerequisite path optimizer for an adaptive learning platform. Publication No. IN202641085223, published, not yet granted'}];
{
const EP=[[40,380],[160,320],[270,270],[390,190],[540,60]],tail=[585,18];
const NS='http://www.w3.org/2000/svg',svg=document.getElementById('eduSvg'),list=document.getElementById('eduList');
const sec=document.getElementById('path'),hint=document.getElementById('eduHint');
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
for(let y=60;y<=380;y+=80)svg.appendChild(el('line',{x1:20,x2:580,y1:y,y2:y,class:'gl'}));
['2024','2025','2026'].forEach((t,i)=>{const x=el('text',{x:40+i*250,y:412,class:'ax'});x.textContent=t;svg.appendChild(x)});
const d='M'+[...EP,tail].map(p=>p.join(',')).join(' L');
const defs=el('defs',{}),clip=el('clipPath',{id:'eduClip'}),cr=el('rect',{x:0,y:0,width:0,height:420});
clip.appendChild(cr);defs.appendChild(clip);svg.appendChild(defs);
svg.appendChild(el('path',{d:d+` L${tail[0]},400 L${EP[0][0]},400 Z`,class:'edu-area','clip-path':'url(#eduClip)'}));
const line=el('path',{d,class:'edu-path'});svg.appendChild(line);
const total=line.getTotalLength();
line.style.strokeDasharray=total;line.style.strokeDashoffset=total;
const at=[0];for(let i=1;i<EP.length;i++)at.push(at[i-1]+Math.hypot(EP[i][0]-EP[i-1][0],EP[i][1]-EP[i-1][1]));
const pe=[],ie=[];
M.forEach((m,i)=>{const[x,y]=EP[i],last=i==EP.length-1,g=el('g',{class:'pt'});
g.appendChild(el('circle',{cx:x,cy:y,r:7,class:'eg-ring'}));g.appendChild(el('circle',{cx:x,cy:y,r:7,class:'eg-dot'}));
const t=el('text',{x:x+(last?-14:14),y:y-14,'text-anchor':last?'end':'start'});t.textContent=m.label;g.appendChild(t);
svg.appendChild(g);pe.push(g);
const li=document.createElement('li');li.className='edu-item';li.innerHTML='<div class="when"></div><div><h3></h3><p></p></div>';
li.querySelector('.when').textContent=m.when;li.querySelector('h3').textContent=m.title;li.querySelector('p').textContent=m.desc;
list.prepend(li);ie.push(li)});
const arrow=el('path',{d:'M4,0 L-12,-9 L-7,0 L-12,9 Z',class:'edu-arrow'});svg.appendChild(arrow);
let prev=-2;
const upd=()=>{const r=sec.getBoundingClientRect(),span=r.height-innerHeight;
const p=Math.min(Math.max(-r.top/(span>0?span:1),0),1),dp=still?1:Math.min(p/.85,1);
if(dp===prev)return;prev=dp;
const drawn=dp*total,tip=line.getPointAtLength(drawn);
line.style.strokeDashoffset=total-drawn;cr.setAttribute('width',tip.x);
let act=-1;at.forEach((len,i)=>{const on=drawn>=len-.5;pe[i].classList.toggle('on',on);ie[i].classList.toggle('on',on);if(on)act=i});
const back=line.getPointAtLength(Math.max(drawn-2,0));
arrow.setAttribute('transform',`translate(${tip.x},${tip.y}) rotate(${Math.atan2(tip.y-back.y,tip.x-back.x)*180/Math.PI})`);
arrow.style.opacity=drawn>1?1:0;
pe.forEach((g,i)=>g.classList.toggle('active',i==act));
ie.forEach((it,i)=>it.classList.toggle('active',dp>=1||i==act));
hint.style.opacity=dp>=1?0:1;sec.classList.toggle('done',dp>=1)};
addEventListener('scroll',upd,{passive:true});addEventListener('resize',()=>{prev=-2;upd()});upd();
}

const st=document.getElementById('stage'),fr=document.getElementById('frame');
let hover=false;
st.addEventListener('pointermove',e=>{hover=true;const b=st.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;fr.style.transform=`rotateY(${x*22}deg) rotateX(${-y*18}deg)`});
st.addEventListener('pointerleave',()=>{hover=false});
if(!still){const t0=performance.now();const sway=t=>{if(!hover){const s=(t-t0)/1000;fr.style.transform=`rotateY(${Math.sin(s*.6)*10}deg) rotateX(${Math.cos(s*.5)*5}deg)`}requestAnimationFrame(sway)};requestAnimationFrame(sway)}

// Project folders: click -> flap opens -> card rises, grows and flips (FLIP). Same tab.
{
const grid=document.getElementById('folders'),pv=document.getElementById('pv'),card=document.getElementById('pvCard');
const $=id=>document.getElementById(id),EASE='cubic-bezier(.2,.8,.2,1)',FULL='translate(0px,0px) scale(1,1) rotateY(180deg)';
PROJECTS.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='folder';
b.style.setProperty('--c',p.color);b.style.setProperty('--c-dark',p.dark);b.setAttribute('aria-label','Open '+p.name);
b.innerHTML='<span class="f-tab"></span><span class="f-back"></span><span class="f-paper"><i></i><i></i><i></i></span><span class="f-front"><span class="f-badge"></span><span class="nm"></span><span class="tg"></span></span>';
b.querySelector('.f-badge').textContent=p.status;b.querySelector('.nm').textContent=p.name;b.querySelector('.tg').textContent=p.tagline;
b.addEventListener('click',()=>openP(i,b));grid.appendChild(b)});
let cur=null,busy=false;
const fill=p=>{$('pvFront').textContent=p.name;$('pvName').textContent=p.name;$('pvTag').textContent=p.tagline;$('pvStatus').textContent=p.status;
$('pvProblem').textContent=p.problem;$('pvBuilt').textContent=p.built;$('pvResult').textContent=p.result;
const st=$('pvStack');st.replaceChildren(...p.stack.map(s=>{const e=document.createElement('span');e.textContent=s;return e}));
$('pvLinks').replaceChildren(...p.links.map((l,k)=>{const a=document.createElement('a');a.href=l.url;a.textContent=l.label;a.target='_blank';a.rel='noopener';if(!k)a.className='primary';return a}));
const sh=$('pvShot');sh.className='pv-shot';sh.style.removeProperty('--c');
if(p.shot){const im=document.createElement('img');im.src=p.shot;im.alt=p.shotAlt||'';im.decoding='async';sh.replaceChildren(im);if(p.light)sh.classList.add('light')}
else{sh.classList.add('none');sh.style.setProperty('--c',p.color);sh.textContent=p.name;sh.setAttribute('aria-hidden','true')}
if(p.shot)sh.removeAttribute('aria-hidden');$('pvBack').scrollTop=0};
// transform that puts the full-size card exactly on top of the folder's paper
const fromPaper=f=>{const r=f.querySelector('.f-paper').getBoundingClientRect();card.style.transform='none';const c=card.getBoundingClientRect();
return `translate(${r.left+r.width/2-(c.left+c.width/2)}px,${r.top+r.height/2-(c.top+c.height/2)}px) scale(${r.width/c.width},${r.height/c.height}) rotateY(0deg)`};
const after=(ms,fn)=>{let d=false;const go=e=>{if(e&&(e.target!==card||e.propertyName!=='transform'))return;if(d)return;d=true;card.removeEventListener('transitionend',go);fn()};
card.addEventListener('transitionend',go);setTimeout(go,ms+150)};
function openP(i,f){if(busy||cur)return;busy=true;cur=f;fill(PROJECTS[i]);f.classList.add('open');
setTimeout(()=>{pv.hidden=false;document.body.classList.add('lock');
if(still){card.style.transition='none';card.style.transform=FULL;pv.classList.add('in','ready');busy=false;$('pvClose').focus();return}
card.style.transition='none';card.style.transform=fromPaper(f);f.querySelector('.f-paper').style.visibility='hidden';
void card.offsetWidth;pv.classList.add('in');card.style.transition=`transform .8s ${EASE}`;card.style.transform=FULL;
after(800,()=>{pv.classList.add('ready');busy=false;$('pvClose').focus({preventScroll:true})})},still?0:320)}
function closeP(){if(busy||!cur)return;busy=true;const f=cur;pv.classList.remove('ready','in');
const done=()=>{pv.hidden=true;document.body.classList.remove('lock');f.querySelector('.f-paper').style.visibility='';f.classList.remove('open');f.focus({preventScroll:true});cur=null;busy=false};
if(still){done();return}
const end=fromPaper(f);card.style.transition='none';card.style.transform=FULL;void card.offsetWidth;
card.style.transition=`transform .7s ${EASE}`;card.style.transform=end;after(700,done)}
$('pvClose').addEventListener('click',closeP);$('pvBd').addEventListener('click',closeP);
addEventListener('keydown',e=>{if(pv.hidden)return;
if(e.key==='Escape'){e.preventDefault();closeP();return}
if(e.key==='Tab'){const fs=[...pv.querySelectorAll('.pv-back button,.pv-back a[href]')];if(!fs.length)return;const a=fs[0],z=fs[fs.length-1];
if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
}

const dg=document.getElementById('dg'),dw=document.getElementById('dodge');
const K=[['VISION','SECURITY','LEARNING'],['PYTORCH','CNNS','OPENCV'],['85.45% ACC','0.914 QWK','97.60% AUC'],['FASTAPI','FLASK','REST APIS'],['LINUX','SHA-256','AUDITD'],['PYTHON','JAVA','C++'],['SQL','MONGODB','SQLITE'],['PATENT','VIT VELLORE','CGPA 8.38'],['DSA','OOP','DBMS']];
const html=ws=>{let li=0;const L=c=>`<span><em style="transition-delay:${li*22}ms"><i style="animation-delay:${(li++)*80}ms">${c}</i></em></span>`;return ws.map(w=>`<b class="wd">${[...w].map(L).join('')}</b>`).join(`<b class="dot">${L(' ')}${L('·')}${L(' ')}</b>`)};
let ki=0,dl=[];
const show=i=>{dg.innerHTML=html(K[i]);dl=[...dg.querySelectorAll('span')];dw.setAttribute('aria-label',K[i].join(', ').toLowerCase())};
show(0);
const fitD=()=>{const cs=getComputedStyle(dw),w=dw.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),cur=dg.innerHTML;dg.style.fontSize='100px';let mw=0;K.forEach(k=>{dg.innerHTML=html(k);mw=Math.max(mw,dg.offsetWidth)});dg.innerHTML=cur;dl=[...dg.querySelectorAll('span')];dg.style.fontSize=Math.min(100*w/mw*.98,130)+'px'};
setInterval(()=>{if(document.hidden)return;ki=(ki+1)%K.length;
if(still){show(ki);return}
dg.classList.add('out');setTimeout(()=>{dg.classList.add('pre');dg.classList.remove('out');show(ki);void dg.offsetWidth;dg.classList.remove('pre')},650)},3600);
const dro=new ResizeObserver(fitD);dro.observe(dw);
if(document.fonts)document.fonts.ready.then(fitD);
if(!still){
const push=(x,y)=>{const fs=parseFloat(dg.style.fontSize)||60,R=fs*2.2,b=dg.getBoundingClientRect();
dl.forEach(s=>{const dx=b.left+s.offsetLeft+s.offsetWidth/2-x,dy=b.top+s.offsetTop+s.offsetHeight/2-y,d=Math.hypot(dx,dy)||1,f=Math.max(0,1-d/R);
s.style.transform=f?`translate(${(dx/d*f*fs*.75).toFixed(1)}px,${(dy/d*f*fs*.75).toFixed(1)}px) rotate(${(dx/d*f*28).toFixed(1)}deg)`:''})};
dw.addEventListener('pointermove',e=>push(e.clientX,e.clientY));
dw.addEventListener('pointerleave',()=>dl.forEach(s=>s.style.transform=''));
dw.addEventListener('pointerup',e=>{if(e.pointerType!='mouse')setTimeout(()=>dl.forEach(s=>s.style.transform=''),400)});
}

const bn=document.querySelector('.big-name');
const fitName=()=>{const p=bn.parentElement,cs=getComputedStyle(p),w=p.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);bn.style.maxWidth='none';bn.style.fontSize='100px';const s=Math.min(100*w/bn.offsetWidth*.99,240);bn.style.fontSize=s+'px';bn.style.maxWidth='100%'};
const bro=new ResizeObserver(fitName);bro.observe(bn.parentElement);
if(document.fonts)document.fonts.ready.then(fitName);

const count=b=>{const n=+b.dataset.n,d=+b.dataset.d,t0=performance.now();const f=t=>{const p=Math.min((t-t0)/1400,1),e=1-(1-p)**3;b.textContent=(n*e).toFixed(d);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};

if(!still){
const h=document.querySelector('h1');let n=0;
h.innerHTML=h.innerHTML.split('<br>').map(l=>`<span class="ln">${[...l].map(c=>`<span class="ch" style="animation-delay:${(n++)*55}ms">${c}</span>`).join('')}</span>`).join('');

if('IntersectionObserver' in window){
const els=document.querySelectorAll('section h2, .about>div>p, .stats>div, .skills>*, .contact .big, .links');
els.forEach(e=>{e.classList.add('rv');e.style.transitionDelay=Math.min([...e.parentElement.children].indexOf(e),5)*90+'ms'});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);x.target.querySelectorAll('[data-n]').forEach(count)}}),{threshold:.15});
els.forEach(e=>io.observe(e));
}

document.querySelectorAll('.btn').forEach(b=>{
b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});
b.addEventListener('pointerleave',()=>b.style.transform='');
});
}


const pg=document.getElementById('pg');
const onS=()=>{const m=document.documentElement.scrollHeight-innerHeight;pg.style.transform=`scaleX(${m>0?scrollY/m:0})`;if(!still){const y=Math.min(scrollY,900);st.style.transform=`translateY(${y*.18}px)`;st.style.opacity=Math.max(0,1-y/900)}};
addEventListener('scroll',onS,{passive:true});onS();

const G=document.getElementById('globe'),cats=document.getElementById('cats'),det=document.getElementById('det'),r1=document.getElementById('ring1'),r2=document.getElementById('ring2');
const all=[];
S.forEach((s,ci)=>s[1].forEach(w=>{const f=all.find(a=>a.w==w);if(f)f.c.push(ci);else all.push({w,c:[ci]})}));
const N=all.length;
all.forEach((a,i)=>{const y=1-2*(i+.5)/N,rr=Math.sqrt(1-y*y),t=i*2.39996;a.x=Math.cos(t)*rr;a.y=y;a.z=Math.sin(t)*rr;a.el=document.createElement('span');a.el.textContent=a.w;G.appendChild(a.el)});
let R=170,ay=0,ax=-.35,vy=still?0:.004,vx=0,drag=false,lx=0,ly=0;
const gs=()=>{R=Math.min(G.clientWidth*.4,G.clientHeight*.38);r1.style.width=r1.style.height=R*2+'px';r2.style.width=R*2+'px';r2.style.height=R*.6+'px'};
const gro=new ResizeObserver(gs);gro.observe(G);
const draw=()=>{const cy=Math.cos(ay),sy=Math.sin(ay),cx=Math.cos(ax),sx=Math.sin(ax);
all.forEach(a=>{const x=a.x*cy+a.z*sy,z1=-a.x*sy+a.z*cy,y=a.y*cx-z1*sx,z=a.y*sx+z1*cx,s=(z+2.4)/3.4;
a.el.style.transform=`translate(-50%,-50%) translate(${x*R}px,${y*R}px) scale(${s})`;a.el.style.opacity=.2+.8*(z+1)/2;a.el.style.zIndex=Math.round(z*100)+100})};
const spin=()=>{if(!drag){ay+=vy;ax+=vx;vy+=((still?0:.004)-vy)*.02;vx*=.94;ax+=(-.35-ax)*.01}draw();requestAnimationFrame(spin)};
G.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;G.classList.add('drag');G.setPointerCapture(e.pointerId)});
G.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;ay+=dx*.008;ax+=dy*.008;vy=dx*.008;vx=dy*.008});
const up=()=>{drag=false;G.classList.remove('drag')};
G.addEventListener('pointerup',up);G.addEventListener('pointercancel',up);
const pick=i=>{[...cats.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j==i+1)));
all.forEach(a=>{a.el.className=i<0?'':a.c.includes(i)?'on':'dim'});
det.innerHTML=i<0?`<b><span class="n">${N}</span> skills across ${S.length} areas</b><p class="used" style="margin-top:14px">From deep learning for medical images to Linux security and databases. Pick an area to see where each skill was used.</p>`
:`<b>${S[i][0]} <span class="n">${S[i][1].length}</span></b><div class="chips">${S[i][1].map((x,k)=>`<span style="animation-delay:${k*40}ms">${x}</span>`).join('')}</div>${S[i][2]?`<p class="used">${S[i][2]}</p>`:''}`;
if(i>=0&&!still)vy=.05};
cats.innerHTML=['All',...S.map(s=>s[0])].map(n=>`<button type="button">${n}</button>`).join('');
[...cats.children].forEach((b,j)=>b.addEventListener('click',()=>pick(j-1)));
pick(-1);gs();spin();
}
