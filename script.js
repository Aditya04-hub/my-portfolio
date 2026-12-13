'use strict';
{
const P=[
{t:'NetraRakshak AI',d:'5-grade diabetic retinopathy screening on 8,520 retinal images, comparing 5 CNN/Transformer hybrid models. Macro F1 84.62% and weighted F1 85.05%; for referable DR, 92.78% accuracy and 90.75% sensitivity. A super-resolution network recovers 86% of the accuracy lost on low-res scans.',m:[['85.04%','accuracy'],['0.916','QWK'],['97.66%','AUC'],['94.93%','referable specificity']],g:['PyTorch','CNNs','OpenCV','Transfer learning'],k:'acc'},
{t:'FileGuardian',d:'Real-time Linux file access monitor with SHA-256 integrity checks, process attribution via /proc and auditd, a rule-based policy engine and a live dashboard. Sustains about 350 events per second across 40+ automated tests.',g:['Python','Flask','SQLite','inotify'],k:'dark'},
{t:'CerebroGenie',d:'A platform connecting students with mentors, with optimized learning paths, progress tracking and chatbot support. Its learning path optimizer is the basis of a published patent application.',g:['Mentorship','Learning paths','Chatbot'],k:''}
];
document.getElementById('projects').innerHTML=P.map(p=>`<div class="tw"><article class="pc ${p.k}"><div><h3>${p.t}</h3>${p.m?`<div class="met">${p.m.map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`:''}<p>${p.d}</p></div><div class="tags">${p.g.map(x=>`<span>${x}</span>`).join('')}</div></article></div>`).join('');

const S=[
['Languages',['Python','Java','C++','C','SQL','JavaScript','R'],'Python powers <b>NetraRakshak AI</b> and <b>FileGuardian</b>.'],
['AI / ML',['PyTorch','CNNs','Transfer learning','OpenCV','NumPy','Pandas','Scikit-learn','F1 and QWK'],'Used in <b>NetraRakshak AI</b>: 5 CNN/Transformer models, 85.04% accuracy, 0.916 QWK, 97.66% AUC.'],
['Backend and web',['FastAPI','REST APIs','HTML','CSS','JavaScript'],'Used in <b>FileGuardian</b>: a Flask app with a live SSE dashboard.'],
['Databases',['MySQL','MongoDB','SQLite'],'Used in <b>FileGuardian</b>: SQLite in WAL mode at about 350 events per second.'],
['Tools',['Git','GitHub','Linux','VS Code','MATLAB','Simulink'],'Linux internals in <b>FileGuardian</b>; MATLAB and Simulink from a VIT course.'],
['CS fundamentals',['DSA','OOP','DBMS','Operating systems'],'']];

const T=[['2024 to 2028','B.Tech, Information Technology','Vellore Institute of Technology, Vellore. CGPA 8.38/10'],['July 2026','Patent co-inventor','Cognitive load and prerequisite path optimizer for an adaptive learning platform. Publication No. IN202641085223, published, not yet granted'],['Jan 2026 to now','Core member, Leo Club and Cube Club','VIT Vellore'],['Sept 2025','Volunteer, Gravitas ’25','Coordinated an event with a 25-member team for 70+ participants and handled registrations for 750+ attendees'],['2024','MATLAB and Simulink','Value-added course at VIT: numerical analysis, visualization and system modeling']];
document.getElementById('tl').innerHTML=T.map(t=>`<div><span>${t[0]}</span><div style="display:block;padding:0;border:0"><b>${t[1]}</b><span>${t[2]}</span></div></div>`).join('');

const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

const st=document.getElementById('stage'),fr=document.getElementById('frame');
let hover=false;
st.addEventListener('pointermove',e=>{hover=true;const b=st.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;fr.style.transform=`rotateY(${x*22}deg) rotateX(${-y*18}deg)`});
st.addEventListener('pointerleave',()=>{hover=false});
if(!still){const t0=performance.now();const sway=t=>{if(!hover){const s=(t-t0)/1000;fr.style.transform=`rotateY(${Math.sin(s*.6)*10}deg) rotateX(${Math.cos(s*.5)*5}deg)`}requestAnimationFrame(sway)};requestAnimationFrame(sway)}

document.querySelectorAll('.pc').forEach(el=>{
const w=el.parentElement;
w.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;el.style.transform=`rotateY(${x*16}deg) rotateX(${-y*16}deg)`});
w.addEventListener('pointerleave',()=>el.style.transform='');
});

const dg=document.getElementById('dg'),dw=document.getElementById('dodge');
const K=[['VISION','SECURITY','LEARNING'],['PYTORCH','CNNS','OPENCV'],['85.04% ACC','0.916 QWK','97.66% AUC'],['FASTAPI','FLASK','REST APIS'],['LINUX','SHA-256','AUDITD'],['PYTHON','JAVA','C++'],['SQL','MONGODB','SQLITE'],['PATENT','VIT VELLORE','CGPA 8.38'],['DSA','OOP','DBMS']];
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
const els=document.querySelectorAll('section h2, .about>div>p, .stats>div, .tw, .skills>*, .tl>div, .contact .big, .links');
els.forEach(e=>{e.classList.add('rv');e.style.transitionDelay=Math.min([...e.parentElement.children].indexOf(e),5)*90+'ms'});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);x.target.querySelectorAll('[data-n]').forEach(count)}}),{threshold:.15});
els.forEach(e=>io.observe(e));
}

document.querySelectorAll('.btn').forEach(b=>{
b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});
b.addEventListener('pointerleave',()=>b.style.transform='');
});
}

document.querySelectorAll('.pc').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--x',e.clientX-r.left+'px');el.style.setProperty('--y',e.clientY-r.top+'px')}));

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
