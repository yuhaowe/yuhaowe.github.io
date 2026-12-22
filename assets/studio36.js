;(() => {
  'use strict';
  const zone = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Sydney', calendar: 'gregory', numberingSystem: 'latn',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const labels = ['Deep night', 'Dawn', 'Morning', 'Noon', 'Afternoon', 'Sunset', 'Dusk', 'Night'];
  const light = [0, 0.32, 0.91, 1, 0.82, 0.42, 0.09, 0.015];
  const rad = Math.PI / 180;
  const latitude = -33.8688 * rad, longitude = 151.2093;
  let cached;

  function local(instant) {
    const t = {};
    for (const part of zone.formatToParts(instant)) {
      if (part.type !== 'literal') t[part.type] = Number(part.value);
    }
    t.hour %= 24;
    return t;
  }

  function schedule(t) {
    const date = Date.UTC(t.year, t.month - 1, t.day);
    if (cached && date === cached.date) return cached;
    // Use the Sydney offset at midday, even during the repeated/skipped early
    // hours on clock-change Sundays. 02:00 UTC is 12:00 or 13:00 in Sydney.
    const offset = local(date + 7200000).hour - 2;
    const jan = Date.UTC(t.year, 0, 1);
    const g = 2 * Math.PI * (date - jan) / (Date.UTC(t.year + 1, 0, 1) - jan);
    const { sin, cos, acos } = Math;
    // NOAA fractional-year approximation, with standard horizon refraction.
    const eq = 229.18 * (0.000075 + 0.001868*cos(g) - 0.032077*sin(g)
      - 0.014615*cos(2*g) - 0.040849*sin(2*g));
    const dec = 0.006918 - 0.399912*cos(g) + 0.070257*sin(g)
      - 0.006758*cos(2*g) + 0.000907*sin(2*g) - 0.002697*cos(3*g) + 0.00148*sin(3*g);
    const noon = 12 + offset - longitude / 15 - eq / 60;
    const half = acos((cos(90.833 * rad) - sin(latitude)*sin(dec))
      / (cos(latitude)*cos(dec))) / (15 * rad);
    const sunrise = noon - half, sunset = noon + half;
    // Both sides of midnight share the same pure black keyframe.
    const hours = [
      Math.max(4, sunrise - 1.1), sunrise, sunrise + half * 0.38, noon,
      noon + half * 0.51, sunset - 0.22, sunset + 0.42, sunset + 1.32, 23
    ];
    cached = {date, sunrise, sunset, hours};
    return cached;
  }

  function blend({sunrise, sunset}, hour, a, mix) {
    const b = (a + 1) % 8;
    const key = mix < 0.5 ? a : b;
    const brightness = light[a] + (light[b] - light[a]) * mix;
    return {key, label: labels[key], brightness, a, b, mix, sunrise, sunset, hour};
  }

  function at(instant = Date.now(), minute = null) {
    const ms = Number(instant);
    const t = local(ms);
    const day = schedule(t);
    const hour = minute!==null ? minute/60 : t.hour + t.minute/60 + t.second/3600 + ((ms % 1000 + 1000) % 1000)/3600000;
    const hours = day.hours;
    if (hour <= hours[0] || hour >= 23) return blend(day, hour, 0, 0);
    let a = 0;
    while (a < 7 && hour >= hours[a + 1]) a++;
    const x = (hour - hours[a]) / (hours[a + 1] - hours[a]);
    return blend(day, hour, a, x*x*(3 - 2*x));
  }

  window.SydneySun = Object.freeze({at});
})();

window.papers = [
  {
    "id": "codescaff",
    "year": 2026,
    "venue": "arXiv preprint",
    "ref": "2612.16912",
    "authors": [
      "Jinhe Tang",
      "Yuhao Wei",
      "Ruixiao Dai",
      "Yanan Zhou",
      "Weiming Zhi"
    ],
    "title": "CodeScaff: From Agent-Written Programs to Zero-Shot Mobile Bimanual Visuomotor Policies",
    "topics": "Robotics robot learning manipulation reinforcement learning two arms",
    "links": {
      "PDF": "https://arxiv.org/pdf/2612.16912",
      "Project & demos": "https://aus.bot/research/CodeScaff/"
    },
    "bib": "@misc{codescaff2026,\n  title = {{CodeScaff: From Agent-Written Programs to Zero-Shot Mobile Bimanual Visuomotor Policies}},\n  author = {Tang, Jinhe and Wei, Yuhao and Dai, Ruixiao and Zhou, Yanan and Zhi, Weiming},\n  year = {2026},\n  archivePrefix = {arXiv},\n  eprint = {2612.16912},\n  doi = {10.48550/arXiv.2612.16912}\n}",
    "link": "https://arxiv.org/abs/2612.16912",
    "type": "preprint",
    "underReview": true
  },
  {
    "id": "medboe",
    "year": 2026,
    "venue": "arXiv preprint",
    "ref": "2610.28985",
    "authors": [
      "Hoijoon Jung",
      "Yuhao Wei",
      "Mingxiao Tu",
      "Younhyun Jung",
      "Michael Fulham",
      "Jinman Kim"
    ],
    "equal": 2,
    "title": "MedBOE: Optimization-Based Estimation of Complete Patient Body Models from Whole-Body Medical Imaging",
    "topics": "3D reconstruction PET CT computer vision",
    "links": {
      "PDF": "https://arxiv.org/pdf/2610.28985"
    },
    "bib": "@misc{medboe2026,\n  title = {{MedBOE: Optimization-Based Estimation of Complete Patient Body Models from Whole-Body Medical Imaging}},\n  author = {Jung, Hoijoon and Wei, Yuhao and Tu, Mingxiao and Jung, Younhyun and Fulham, Michael and Kim, Jinman},\n  year = {2026},\n  archivePrefix = {arXiv},\n  eprint = {2610.28985},\n  doi = {10.48550/arXiv.2610.28985}\n}",
    "link": "https://arxiv.org/abs/2610.28985",
    "type": "preprint",
    "underReview": true
  },
  {
    "id": "contact-priors",
    "year": 2026,
    "title": "Pretraining Proprioceptive Contact Priors for Reuse Across Controllers",
    "authors": [
      "Yijie Lu",
      "Ruixiao Dai",
      "Yuhao Wei",
      "Yiming Zhou",
      "James Yi Jie Zhao",
      "Weiming Zhi"
    ],
    "type": "review",
    "venue": "Under review"
  },
  {
    "id": "diray",
    "year": 2026,
    "title": "DIRay: Depth-Aware Implicit Reconstruction of 3D Bone Surfaces from a Single X-ray",
    "authors": [
      "Yuhao Wei",
      "Ge Jin",
      "Michael Fulham",
      "Lei Bi",
      "Jerome Schmid",
      "Jinman Kim"
    ],
    "type": "review",
    "venue": "Under review"
  },
  {
    "id": "anatopet",
    "year": 2026,
    "title": "AnatoPET: Anatomical Association for Grounding and Verifying Structured Findings in PET/CT",
    "authors": [
      "Boyu Wei",
      "Shuchang Ye",
      "Yuhao Wei",
      "Jinman Kim"
    ],
    "type": "review",
    "venue": "Under review"
  },
  {
    "id": "bcpose",
    "year": 2026,
    "title": "BCPose: Biomechanically constrained monocular human mesh recovery for in-bed patient posture monitoring",
    "authors": [
      "Yuhao Wei",
      "Mingxiao Tu",
      "Hoijoon Jung",
      "Jinman Kim"
    ],
    "type": "review",
    "venue": "Under review"
  },
  {
    "id": "alloys",
    "year": 2025,
    "venue": "Scientific Reports",
    "volume": "15",
    "pages": "18066",
    "doi": "10.1038/s41598-025-01805-6",
    "authors": [
      "Yang Yu",
      "Yuhao Wei",
      "Yaoyao Song",
      "Haoge Shou",
      "Liuyong He"
    ],
    "title": "Mechanisms of temperature effects on the tensile properties and dislocation behavior of Mg-Zn-Ca alloys",
    "topics": "mechanics materials magnesium",
    "links": {
      "PDF": "https://www.nature.com/articles/s41598-025-01805-6.pdf"
    },
    "bib": "@article{alloys2025,\n  title = {{Mechanisms of temperature effects on the tensile properties and dislocation behavior of Mg-Zn-Ca alloys}},\n  author = {Yu, Yang and Wei, Yuhao and Song, Yaoyao and Shou, Haoge and He, Liuyong},\n  year = {2025},\n  journal = {Scientific Reports},\n  volume = {15},\n  pages = {18066},\n  doi = {10.1038/s41598-025-01805-6}\n}",
    "link": "https://doi.org/10.1038/s41598-025-01805-6",
    "type": "journal"
  },
  {
    "id": "motors",
    "year": 2022,
    "venue": "Energies",
    "volume": "15",
    "number": "17",
    "pages": "6313",
    "doi": "10.3390/en15176313",
    "authors": [
      "Yuhao Wei",
      "Li Sun",
      "Zhongxian Chen"
    ],
    "title": "An Improved Sliding Mode Control Method to Increase the Speed Stability of Permanent Magnet Synchronous Motors",
    "topics": "PMSM control theory electricity",
    "links": {
      "PDF": "https://www.mdpi.com/1996-1073/15/17/6313/pdf"
    },
    "bib": "@article{motors2022,\n  title = {{An Improved Sliding Mode Control Method to Increase the Speed Stability of Permanent Magnet Synchronous Motors}},\n  author = {Wei, Yuhao and Sun, Li and Chen, Zhongxian},\n  year = {2022},\n  journal = {Energies},\n  volume = {15},\n  number = {17},\n  pages = {6313},\n  doi = {10.3390/en15176313}\n}",
    "link": "https://doi.org/10.3390/en15176313",
    "type": "journal"
  }
];



;
window.stills={"bikes0":"assets/bikes0.jpg","bikes1":"assets/bikes1.jpg","chairs0":"assets/chairs0.jpg","chairs0p":"assets/chairs0p.jpg","chairs1":"assets/chairs1.jpg","chairs1p":"assets/chairs1p.jpg","cinema0":"assets/cinema0.jpg","cinema0p":"assets/cinema0p.jpg","cinema1":"assets/cinema1.jpg","cinema1p":"assets/cinema1p.jpg","ct0":"assets/ct0.jpg","ct1":"assets/ct1.jpg","desk0":"assets/v35-desk0.jpg","desk1":"assets/v35-desk1.jpg","fireside0":"assets/fireside0.jpg","fireside0p":"assets/fireside0p.jpg","fireside1":"assets/fireside1.jpg","fireside1p":"assets/fireside1p.jpg","garage0":"assets/v35-garage0.jpg","garage1":"assets/v35-garage1.jpg","hearth0":"assets/hearth0.jpg","hearth0p":"assets/hearth0p.jpg","hearth1":"assets/hearth1.jpg","hearth1p":"assets/hearth1p.jpg","house0":"assets/v35-house0.jpg","house0p":"assets/v35-house0p.jpg","house1":"assets/v35-house1.jpg","house1p":"assets/v35-house1p.jpg","kit0":"assets/kit0.jpg","kit1":"assets/kit1.jpg","living0":"assets/living0.jpg","living0p":"assets/living0p.jpg","living1":"assets/living1.jpg","living1p":"assets/living1p.jpg","prints0":"assets/prints0.jpg","prints1":"assets/prints1.jpg","race0":"assets/v35-race0.jpg","race1":"assets/v35-race1.jpg","reading0":"assets/reading0.jpg","reading0p":"assets/reading0p.jpg","reading1":"assets/reading1.jpg","reading1p":"assets/reading1p.jpg","records0":"assets/records0.jpg","records1":"assets/records1.jpg","study0":"assets/v35-study0.jpg","study1":"assets/v35-study1.jpg","umi0":"assets/umi0.jpg","umi1":"assets/umi1.jpg","zeno0":"assets/zeno0.jpg","zeno0p":"assets/zeno0p.jpg","zeno1":"assets/zeno1.jpg","zeno1p":"assets/zeno1p.jpg"};window.assets={"articles":{"medboe":"assets/medboe.jpg","motors":"assets/motors.jpg","alloys":"assets/alloys.jpg","codescaff":"assets/codescaff.jpg"}};
const loadBundle=n=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.async=false;s.src='assets/'+n+'.js'+(['lab','art-prints'].includes(n)?'?v=sydney29':'');s.onload=resolve;s.onerror=reject;document.head.append(s)});window.loadLoft=()=>Promise.all(['three','lab36'].map(loadBundle));window.loadPrint=name=>loadBundle('art-'+name);
(()=>{
'use strict';
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
let T=window.THREE,S=window.Studio;
const stage=q('#stage'),still=q('#still'),dialog=q('#sheet'),menu=q('#menu');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let skyState=window.SydneySun.at();
let day=Number(skyState.brightness>=.5),holiday=true,room='house',real=false,failed=false,scene,renderer,ray,cam,media,raf=0,zoom=1,angle=0,tilt=0;
const lights=q('#lights'),record=createRecord();let tvDay=day,spinning=false;
// "Last Ferry" - an original 16-bar ballad for felt piano, upright bass and brushes.
// Render on first request, retaining the tails across the loop seam.
function createRecord(){
 let context,rendering,active,revision=0;
 async function arrange(ac){
  const rate=24000,beat=60/75,beats=64,N=Math.round(rate*beat*beats),buffer=ac.createBuffer(2,N,rate);
  const L=buffer.getChannelData(0),R=buffer.getChannelData(1),tau=2*Math.PI;
  let seed=11618;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),noise=()=>rnd()*2-1;
  // Each measure has a bass pair, a close voicing and an offbeat melody.
  const bars=[
   [[31,38],[54,59,62,69],[.66,71,1,74,2,78,3.66,76]],
   [[28,35],[55,59,62,66],[.66,74,1,71,2.66,67]],
   [[33,40],[55,60,64,71],[0,69,1.66,71,2,72,3,76]],
   [[26,33],[54,60,64,71],[.66,74,1,72,2.66,71,3,69]],
   [[35,42],[57,62,66,73],[0,71,1.66,74,2,78,3.66,81]],
   [[28,35],[56,62,65,71],[0,80,1,77,2.66,76,3,74]],
   [[33,40],[55,60,64,71],[.66,72,1,76,2,74,3.66,71]],
   [[26,33],[54,60,64,69],[0,69,2.66,64,3,66]],
   [[31,38],[54,59,62,69],[0,67,.66,71,1,74,2,78,3.66,76]],
   [[36,43],[55,59,62,64],[0,74,1.66,71,2,67,3,64]],
   [[30,36],[57,60,64,69],[.66,69,1,72,2.66,76,3,81]],
   [[35,42],[57,60,63,66],[0,78,1.66,75,2,72,3.66,71]],
   [[28,35],[55,59,62,66],[0,71,1.66,74,2,78,3,76]],
   [[33,40],[55,61,66,71],[0,73,1.66,71,2,69,3.66,67]],
   [[33,40],[55,60,64,71],[0,69,1,72,2.66,76,3,74]],
   [[26,33],[54,60,64,71],[.66,71,1,69,2,66,3.66,64]]
  ];
  const tick=t=>Math.round(t*beat*rate);
  function note(t,key,len,strength,bass=false){
   const at=tick(t),freq=440*Math.pow(2,(key-69)/12)*(1+.00064*noise()),pan=bass?-.06:(key-65)*.014;
   const left=.707*Math.sqrt(1-pan),right=.707*Math.sqrt(1+pan);
   const n=Math.round((len*beat+.44)*rate),hold=tick(len),amp=strength*(.96+.08*rnd());
   const partials=bass?[[1,.94,1.24],[2,.61,2.01],[3,.32,3.9],[4,.19,6.7],[6,.068,10]]:
    [[1,.72,1.45],[1.00195,.31,1.81],[2.001,.34,2.54],[3.003,.132,3.69],[4.006,.062,5.82],[6.021,.035,12]];
   for(const [harm,rel,k] of partials){
    const w=tau*freq*harm/rate,c=2*Math.cos(w),loss=Math.exp(-k/rate),up=Math.exp(-1/(rate*(bass?.009:.0058))),damp=Math.exp(-14/rate);
    let env=amp*rel,attack=1,s0=0,s1=Math.sin(w);
    for(let j=0;j<n;j++){
     const x=at+j,i=x<N?x:x-N;
     const v=s0*env*(1-attack);
     L[i]+=v*left;R[i]+=v*right;
     const s2=c*s1-s0;s0=s1;s1=s2;
     env*=loss;attack*=up;if(j>hold)env*=damp
    }
   }
   let tap=0;
   for(let j=0;j<1800;j++){
    const i=(at+j)%N;tap+=.22*(noise()-tap);
    const v=tap*amp*.17*Math.exp(-j/370)*Math.min(1,j/85);
    L[i]+=v*left;R[i]+=v*right
   }
  }
  function brush(t,strength,drag){
   const at=tick(t),n=tick(drag?.88:.39);let hi=0,lo=0;
   for(let j=0;j<n;j++){
    const i=(at+j)%N,r=noise();hi+=.58*(r-hi);lo+=.16*(r-lo);
    const a=j/n,v=(hi-lo)*strength*(drag?Math.sin(Math.PI*a)**2:Math.min(1,j/70)*Math.exp(-7.2*a));
    L[i]+=.67*v;R[i]+=.92*v
   }
  }
  for(let bar=0;bar<bars.length;bar++){
   const base=bar*4,[bass,chord,melody]=bars[bar];
   note(base+.006,bass[0],1.58,.48,true);note(base+2.018,bass[1],1.31,.355,true);
   if(bar%4===3)note(base+3.68,bars[(bar+1)%16][0][0]-1,.24,.20,true);
   chord.forEach((key,i)=>{
    note(base+.023+i*.026,key,1.92,.167-.012*i);
    if(bar%4!==2)note(base+2.647+i*.012,key,.79,.084-.005*i)
   });
   for(let i=0;i<melody.length;i+=2){
    const b=melody[i],gap=(melody[i+2]??4.3)-b;
    note(base+b+.032+.018*noise(),melody[i+1],Math.min(1.56,gap*.88),b%1?.246:.336)
   }
   for(let i=0;i<4;i++){
    brush(base+i+.042,i%2?.046:.029,false);
    brush(base+i+.076,.015,true);
    if(i%2)brush(base+i+.68,.021,false)
   }
   if(bar%2===1)await new Promise(resolve=>setTimeout(resolve,0))
  }
  // Cross-feed short early reflections, then add fine vinyl grain.
  const a=L.slice(),b=R.slice();
  for(const [dt,gain] of [[.031,.144],[.049,.111],[.084,.087],[.119,.065],[.194,.046],[.303,.034],[.41,.021]]){
   let l=N-Math.round(dt*rate),r=l-193;
   for(let i=0;i<N;i++){
    L[i]+=b[l]*gain;R[i]+=a[r]*gain;
    if(++l===N)l=0;if(++r===N)r=0
   }
  }
  let grain=0,max=.001;
  for(let i=0;i<N;i++){
   grain=.72*grain+.28*noise();
   L[i]+=.004*grain+.0007*noise();R[i]+=.004*grain+.0007*noise();
   max=Math.max(max,Math.abs(L[i]),Math.abs(R[i]))
  }
  const scale=.185/max;
  for(let i=0;i<N;i++){L[i]*=scale;R[i]*=scale}
  return buffer
 }
 async function play(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return false;
  const ticket=++revision;
  if(!context)context=new Audio();
  await context.resume();
  if(ticket!==revision)return false;
  if(active)return true;
  if(!rendering)rendering=arrange(context);
  const track=await rendering;
  if(ticket!==revision)return false;
  const src=context.createBufferSource(),fader=context.createGain(),t=context.currentTime;
  src.loop=true;src.buffer=track;
  fader.gain.setValueAtTime(0,t);fader.gain.linearRampToValueAtTime(1,t+.38);
  src.connect(fader);fader.connect(context.destination);
  src.onended=()=>{src.disconnect();fader.disconnect()};
  active={src,fader,start:t};src.start(t);return true
 }
 function stop(){
  revision++;if(!active)return;
  const {src,fader,start}=active;active=null;
  const t=context.currentTime;
  fader.gain.cancelScheduledValues(t);
  fader.gain.setValueAtTime(Math.min(1,Math.max(0,(t-start)/.38)),t);
  fader.gain.linearRampToValueAtTime(0,t+.16);src.stop(t+.19)
 }
 return {play,stop}
}


const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches,clock=1.52,last=0,playing=0;
const views={house:'Home',study:'Study',desk:'Desk',prints:'Paper wall',ct:'CT scanner',umi:'Robot arms',living:'Living room',zeno:'Zeno',reading:'Window seat',cinema:'TV',records:'Turntable',hearth:'Fireplace',fireside:'Fire',chairs:'Seating',garage:'Garage',race:'Formula 46',bikes:'Motorcycles',kit:'Riding gear'};
const group=k=>({house:'house',study:'house',living:'house',garage:'house',desk:'study',umi:'study',zeno:'living',hearth:'living',fireside:'hearth',cinema:'living',chairs:'living',reading:'living',race:'garage',bikes:'garage',ct:'study',prints:'study',records:'living',kit:'garage'})[k];
const enter={house:'study',study:'desk',desk:'prints',prints:'paper0',ct:'scan',cinema:'tvSwitch',records:'music',umi:'arm',zeno:'greet',living:'hearth',hearth:'fireside',garage:'race'};
// Wall geometry, keyboard shortcuts and the desk all use this fixed order.
const frames=['motors','alloys','codescaff'];
const articleKeys=window.papers.filter(p=>p.link).map(p=>p.id);
const paperNames={motors:'Energies',alloys:'Scientific Reports',codescaff:'CodeScaff',medboe:'MedBOE'};
const homeTitle=document.title;
let routing=false,returnTo=''; 
function writeRoute(key,push=false){
 if(routing||!window.history)return;
 const hash=key==='umi'?'#robot-arms':key?'#'+key:'';
 if(location.hash===hash)return;
 try{window.history[push?'pushState':'replaceState']({loft:true},'',location.pathname+location.search+hash)}catch{}
}
function openRoute(){
 const link=(window.location?.hash||'').slice(1).toLowerCase();
 const key=link==='robot-arms'?'umi':link;
 routing=true;
 try{
   if(key==='publications')publications();
   else if(key==='about'||key==='cv')panel(key);
   else if(articleKeys.includes(key))readPaper(key);
   else{
    if(dialog.open)dialog.close();
    if(Object.hasOwn(views,key))go(key);else if(!key&&room!=='house')go('house');
   }
 }finally{routing=false}
}
window.addEventListener('hashchange',openRoute);
for(const b of all('[data-room]'))b.onclick=()=>{go(b.dataset.room);stage.focus()};

const icons={turn:'M3 13a9 5 0 1 1 4 3.7m-4-7v4h4M13 5V3m0 16v2',article:'M5 3H15L19 7V21H5ZM14 3V8H19M8 12H16M8 16H14',music:'M9 17V5l11-2v12M9 17a3.2 2.6 0 1 1-6.4 0 3.2 2.6 0 0 1 6.4 0M20 15a3.2 2.6 0 1 1-6.4 0 3.2 2.6 0 0 1 6.4 0M9 9l11-2',tv:'M3 5h18v13H3ZM8 21h8M12 18v3M12 5v13M16 9v5',
 home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',back:'M20 12H4m7-7-7 7 7 7',plus:'M5 12h14m-7-7v14',minus:'M5 12h14',close:'M6 6l12 12M18 6 6 18',
 views:'M12 2 21 7v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',reset:'M4 10V4h6M4 4l5 5m5-5h6v6M20 4l-5 5M4 14v6h6m-6 0 5-5m5 5h6v-6m0 6-5-5',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0Z',moon:'M20.8 13.2a9 9 0 1 1-10-10A7.4 7.4 0 0 0 20.8 13.2Z',
 holiday:'M12 2 6.8 9H9l-4.7 5h3L3 19h18l-4.3-5h3L15 9h2.2ZM12 19v3',play:'M7 4.5v15L20 12Z',pause:'M8 5v14m8-14v14',lamp:'M8 3h8l4 11H4zm4 11v7m-4 0h8m1-7v3'};
function icon(id,kind=id,label){const b=q('#'+id);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[kind]+'"/></svg>';if(label)b.setAttribute('aria-label',label)}
for(const i of ['back','close','minus','plus','holiday','views','turn','article','lamp','music','tv','reset'])icon(i);
const pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
for(const [key,label] of Object.entries(views)){
 const b=document.createElement('button');b.textContent=label;b.dataset.key=key;b.onclick=()=>{go(key);stage.focus()};menu.append(b)
}
function showMenu(open){if(open)showLights(false);menu.hidden=!open;q('#views').setAttribute('aria-expanded',String(open))}
q('#views').onclick=()=>{showMenu(menu.hidden);if(!menu.hidden)menu.querySelector('[aria-pressed=true]').focus()};
document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('#views,#menu'))showMenu(false)});
document.addEventListener('focusin',e=>{if(!menu.hidden&&!e.target.closest('#views,#menu'))showMenu(false)});
function panel(k,id){
 showDaylight(false);
 const name=id||(k==='pubs'?'publications':k);
 const prior=dialog.open;
 if(!prior)returnTo=room==='house'?'':room;
 writeRoute(name,!prior);q('#all-papers').hidden=k!=='paper'&&k!=='cv';q('#sourceLink').hidden=k!=='paper';
 showMenu(false);showLights(false);dialog.dataset.current=k;q('#articleLink').hidden=k!=='paper';
 for(const n of ['about','pubs','cv','paper'])q('#'+n).hidden=k!==n;
 q('#title').textContent=({about:'Yuhao Wei',pubs:'Publications',cv:'CV',paper:'Paper'})[k];q('#download').hidden=k!=='cv';
 document.title=k==='about'?homeTitle:q('#title').textContent+' | Yuhao Wei';
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function link(s,url){
 const a=document.createElement('a');a.target='_blank';a.rel='noopener noreferrer';a.href=url;a.textContent=s;return a
}
function readPaper(key){
 const id=typeof key==='number'?frames[key]:key,p=window.papers.find(entry=>entry.id===id);if(!p?.link)return;
 const art=q('#articlePage');art.src=window.assets.articles[id];art.alt=p.title;
 q('#articleLink').href=p.links.PDF;q('#sourceLink').href=p.link;panel('paper',id);document.title=p.title+' | Yuhao Wei';q('#title').textContent=paperNames[id]+' · '+p.year
}
const matchesPublication=(p,k)=>k==='all'||p.type===k||(k==='review'&&p.underReview===true);
const publicationStatus=p=>p.underReview?p.venue+' · Under review':p.venue;
// All views share the same catalogue. Keep the embedded edition for file:
 // previews and offline visits. New editions can also refresh an open tab.
let listFilter='all',listTime=0,listPending=false;
function syncCounts(){
 const papers=window.papers;
 for(const b of all('[data-field]')){
  const total=papers.filter(p=>matchesPublication(p,b.dataset.field)).length;
  const count=b.querySelector?.('span');if(count)count.textContent=String(total)
 }
 for(const b of all('[data-total]'))b.textContent=String(papers.length)
}
async function refreshPapers(){
 if(!/^https?:$/.test(location.protocol)||typeof fetch!=='function'||listPending||document.hidden)return;
 const time=Date.now();if(time-listTime<30000)return;
 listTime=time;listPending=true;
 try{
  const response=await fetch('assets/publications.json?t='+Math.floor(time/60000),{cache:'no-store'});
  if(!response.ok)return;
  const {papers,edition}=await response.json();
  if(!Array.isArray(papers)||papers.length===0||!Number.isSafeInteger(edition)||edition<34)return;
  if(!papers.every(p=>p&&typeof p.title==='string'&&typeof p.venue==='string'&&
     Array.isArray(p.authors)&&p.authors.every(a=>typeof a==='string')&&
     ['review','preprint','journal'].includes(p.type)&&/^[a-z0-9-]+$/.test(p.id)&&
     [p.link,...Object.values(p.links||{})].filter(Boolean).every(href=>/^https:\/\//i.test(href))))return;
  if(JSON.stringify(window.papers)===JSON.stringify(papers))return;
  const ids=new Set(papers.map(p=>p.id));if(ids.size!==papers.length||!frames.every(key=>ids.has(key)))return;
  window.papers=papers;
  articleKeys.splice(0,articleKeys.length,...papers.filter(p=>p.link&&p.links?.PDF&&window.assets.articles[p.id]).map(p=>p.id));
  syncCounts();
  if(dialog.open&&dialog.dataset.current==='pubs'){
   const offset=dialog.scrollTop;
   renderPapers(listFilter);dialog.scrollTop=offset
  }
 }catch{/* Embedded list remains available without a network connection. */}
 finally{listPending=false}
}
function publications(k='all'){
 renderPapers(k);panel('pubs');refreshPapers()
}
function checkCatalogue(){
 if(dialog.open&&dialog.dataset.current==='pubs')refreshPapers()
}
document.addEventListener('visibilitychange',checkCatalogue);
window.addEventListener('pageshow',checkCatalogue);
window.addEventListener('focus',checkCatalogue);
function renderPapers(k){
 listFilter=k;syncCounts();
 const wrap=q('#papers');wrap.replaceChildren();
 for(const b of all('[data-field]'))pressed(b,b.dataset.field===k);
 for(const p of window.papers.filter(item=>matchesPublication(item,k))){
  const card=document.createElement('article'),src=document.createElement('small'),authors=document.createElement('p'),links=document.createElement('div');
  links.className='links';
  for(const value of [p.year,...publicationStatus(p).split(' · ')]){
   const unit=document.createElement('span');unit.textContent=String(value);src.append(unit)
  }
  p.authors.forEach((a,i)=>{
   if(i)authors.append(', ');
   const s=document.createElement(a==='Yuhao Wei'?'b':'span');
   s.textContent=a+(p.equal&&i<p.equal?'*':'');
   authors.append(s)
  });
  if(p.equal){
   const note=document.createElement('span');note.textContent='  * Equal contribution';note.className='equal';authors.append(note)
  }
  for(const [label,url] of Object.entries(p.links||{})){
   const a=link(label,url);a.setAttribute('aria-label',label+' — '+p.title);links.append(a)
  }
  if(p.bib){
   const b=document.createElement('a');b.download=p.id+'.bib';
   b.href='data:application/x-bibtex;charset=utf-8,'+encodeURIComponent(p.bib);b.textContent='BibTeX';
   b.setAttribute('aria-label','BibTeX — '+p.title);links.append(b)
  }
  const heading=document.createElement('h3');
  if(p.link)heading.append(link(p.title,p.link));else heading.textContent=p.title;
  card.dataset.type=p.type;card.append(src,heading,authors);
  if(links.childElementCount)card.append(links);
  wrap.append(card)
 }
}

for(const b of all('[data-page]'))b.onclick=e=>{if(e?.metaKey||e?.ctrlKey||e?.shiftKey||e?.altKey)return;e?.preventDefault();b.dataset.page==='pubs'?publications():panel(b.dataset.page)};
for(const b of all('[data-field]'))b.onclick=()=>publications(b.dataset.field);
q('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
dialog.onclose=()=>{
 if(dialog.open)return;
 document.title=homeTitle;
 const key=window.location?.hash.slice(1);
 if(key&&(['publications','cv','about'].includes(key)||articleKeys.includes(key)))writeRoute(returnTo);
 animate()
};
const districts=[
 ['Study',['study','ct','desk','umi','prints'],['table','scanner','robotLamp','scannerWall','robotWall','book','printA','printB','printC']],
 ['Living room',['living','reading','chairs','zeno','hearth','fireside','cinema'],['floor','tvLight','frontWall','leftWall','globeA','globeB','globeC','mantel','tree','upper','lower','steps','post']],
 ['Garage',['garage','race','bikes','kit'],['ceiling','garageWall','tools','helmets','jacket']]
];
function changeLamp(id){
 if(!real)return;const f=scene.userData.fixtures[id],time=day?'day':'night';
 f[time]=!f[time];updateLight();const b=lights.querySelector('[data-lamp="'+id+'"]');if(b)pressed(b,f[time]);queue()
}
function showLights(open){
 open=!!open&&real;
 lights.hidden=!open;q('#lamp').setAttribute('aria-expanded',String(open));
 if(!open)return;
 showMenu(false);lights.replaceChildren();
 for(const [name,list,keys] of districts){
   if(room!=='house'&&!list.includes(room))continue;
   if(room==='house'){const zone=document.createElement('strong');zone.textContent=name;lights.append(zone)}
   if(name==='Garage')for(const key of bikeKeys){
    const b=document.createElement('button');b.textContent=pinLabel(key);b.dataset.bike=key;
    pressed(b,media.vehicleLights[key.slice(5)]);b.onclick=()=>interact(key);lights.append(b)
   }
   for(const key of keys){
    if(key==='tree'&&!holiday)continue;
    const f=scene.userData.fixtures[key],b=document.createElement('button');b.textContent=f.title;b.dataset.lamp=key;
    pressed(b,day?f.day:f.night);b.onclick=()=>changeLamp(key);lights.append(b)
   }
 }
 lights.scrollTop=0;lights.querySelector('button')?.focus({preventScroll:true})
}
for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{if(!lights.hidden&&!e.target.closest('#lamp,#lights'))showLights(false)});
function syncRecord(){
 if(media){media.disc=spinning;scene.userData.focus(room,holiday,targetCamera()[3]);queue()}
 labels()
}
let recordVersion=0;
async function toggleRecord(){
 const id=++recordVersion;spinning=!spinning;
 if(!spinning){record.stop();syncRecord();return}
 labels();if(room==='desk'||room==='study')positionPins();let ok=false;
 try{ok=await record.play()}catch(e){console.warn('Audio unavailable',e)}
 if(id===recordVersion){spinning=!!ok;syncRecord()}
}
const loadedFilms=[null,null],loadingFilms=[null,null];
async function film(d){
 if(loadedFilms[d])return loadedFilms[d];
 if(!loadingFilms[d])loadingFilms[d]=texture(d?'day':'night').then(tex=>loadedFilms[d]=tex).finally(()=>{loadingFilms[d]=null});
 return loadingFilms[d]
}
function setTV(d){
 tvDay=d;
 if(media){
  if(loadedFilms[d])media.setTV(d);
  else film(d).then(tex=>{if(!media)return;media.films[d]=tex;if(tvDay===d){media.setTV(d);queue()}}).catch(()=>{if(tvDay===d&&media){tvDay=1-d;labels()}});
 }
 labels();queue()
}
function scan(){
 if(!media)return go('study');
 if(media.scanStart!==null)return pause(!paused);
 paused=false;media.scanStart=clock;media.ended=false;
 scene.userData.focus(room,holiday,targetCamera()[3]);media.tick(clock);labels();queue()
}
function labels(){
 q('#jump').hidden=room!=='house';
 q('#turn').hidden=!real||!['house','living','garage','study'].includes(room);
 q('#article').hidden=room!=='umi';q('#show-all').hidden=room!=='prints';
 q('#article').setAttribute('aria-label','Read CodeScaff');
 q('#back').hidden=room==='house';q('#holiday').hidden=['garage','bikes','race','study','desk','umi','cinema','fireside','kit','records','ct','prints'].includes(room);
 for(const b of menu.children)pressed(b,b.dataset.key===room);
 pressed(q('#holiday'),holiday);
 showPins();
 const ready=real&&room==='ct'&&media.scanStart===null;
 const armView=real&&room==='umi',held=paused||armView&&armHold!==null;
 q('#motion').hidden=!real||(!media.active&&!ready&&!armView);icon('motion',held||ready?'play':'pause',armView?(held?'Resume arm motion':'Pause arm motion'):ready?'Move scanner bed':paused?'Play animation':'Pause animation');
 q('#lamp').hidden=!real||room==='records';if(!real)showLights(false);
 pressed(q('#music'),spinning);q('#music').setAttribute('aria-label',spinning?'Stop Last Ferry':'Play Last Ferry');
 q('#tv').hidden=room!=='cinema';q('#tv').setAttribute('aria-label',tvDay?'Show the night train':'Show the day train');
 document.documentElement.classList.toggle('day',!!day);
 for(const b of all('button.ico'))b.title=b.getAttribute('aria-label')||'';
 stage.setAttribute('aria-label',views[room]+(' · '+skyState.label)+(real?'. Interactive 3D view. Drag to rotate. Scroll to zoom.':'. Choose a view from Views.'))
}

let priorStill;
function dissolveStill(){
 if(!failed||!still.complete||!still.naturalWidth||!still.animate||motion.matches)return;
 priorStill?.remove();
 const previous=priorStill=still.cloneNode(false);
 previous.removeAttribute('id');previous.alt='';previous.setAttribute('aria-hidden','true');
 Object.assign(previous.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',pointerEvents:'none',zIndex:'2'});
 stage.append(previous);
 const done=()=>{
  if(previous!==priorStill)return;
  still.onload=still.onerror=null;
  previous.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'}).finished.then(()=>{previous.remove();if(priorStill===previous)priorStill=null})
 };
 still.onload=still.onerror=done
}
function stillView(){
 document.body.classList.add('preview');
 const key=room+(room==='cinema'?tvDay:day)+(!holiday&&['house','living','hearth','zeno','reading','fireside','cinema','chairs'].includes(room)?'p':'');
 if(still.dataset.key!==key){dissolveStill();still.src=window.stills[key]+'?v=sydney29';still.dataset.key=key}
 document.body.dataset.poster=room;
 if(room==='house')contactShadow(stage.clientWidth,stage.clientHeight,true);
 still.alt=views[room]+(' · '+skyState.label);still.hidden=false;still.style.transform='scale('+zoom+')';tintStill()
}
function fallback(e){
 readyView();if(pins)pins.hidden=true;
 stage.removeAttribute('aria-busy');
 if(failed&&!renderer)return;
 failed=true;real=false;
 if(renderer){renderer.domElement.remove();plate?.dispose();renderer.dispose?.()}
 cached=false;plate=compose=flat=null;loadedFilms.fill(null);
 stage.style.cursor='pointer';scene=null;media=null;renderer=null;
 labels();stillView();if(e)console.warn('Using still views',e)
}

// Ground planes in scene coordinates, including the inset garage plinth.
// The study's slab becomes its support only in the detached upper-floor view.
const supports=[
 {name:'living',a:-13.974,b:-.66,c:-5.008,d:4.99,y:-.666,lights:['floor','globeA','globeB','globeC','mantel','frontWall']},
 {name:'garage',a:-.078,b:14.073,c:-2.484,d:4.114,y:-.797,lights:['ceiling','garageWall','tools','helmets','jacket']},
 {name:'study',a:-1.137,b:14.869,c:-5.101,d:1.669,y:4.368,lights:['table','scanner','robotLamp','book','scannerWall','robotWall']}
];
function contactShadow(w,h,poster=false){
 if(!w||!h)return;
 const base=q('#base'),px=poster?Math.min(w/32.361,h/17.857)*zoom:h/(cam.top-cam.bottom),sun=skyState.brightness;
 const fixtures=scene?.userData.fixtures;
 // The poster is rendered at the initial azimuth and elevation. Its fallback
 // must work even if Three.js itself could not be downloaded.
 const screen=poster?(x,y,z)=>{
  const a=10.15*Math.PI/180,b=13.18*Math.PI/180;
  x-=.261;y-=5.526;z+=.326;
  return [w/2+px*(Math.cos(a)*x-Math.sin(a)*z),
   h/2+px*(Math.sin(b)*(x*Math.sin(a)+z*Math.cos(a))-Math.cos(b)*y)]
 }:(x,y,z)=>{
  const v=new T.Vector3(x,y,z).project(cam);
  return [(1+v.x)*w/2,(1-v.y)*h/2]
 };
 // An orthographic floor is an affine plane. Project its basis along with
 // the house, so rotating the camera also rotates the falloff and penumbra.
 const [cx,cy]=screen(0,0,0),[xx,xy]=screen(1,0,0),[zx,zy]=screen(0,0,1);
 const basis=[xx-cx,xy-cy,zx-cx,zy-cy].map(x=>x/px);
 const plane=(node,x,y,z,width,depth,alpha)=>{
  const [u,v]=screen(x,y,z);
  Object.assign(node.style,{width:width*px+'px',height:depth*px+'px',opacity:Math.min(1,alpha),
    transform:'matrix('+[...basis,u,v].join(',')+')'})
 };
 const shade=(x,z,blur,spread,strength)=>{
  const rgb=[11+47*sun,10+25*sun,13+6*sun].map(Math.round);
  return [x,z,blur,spread].map(n=>n*px+'px').join(' ')+' rgba('+rgb.join(',')+','+strength+')'
 };
 let visible=false;
 for(const f of supports){
  const {name,a,b,c,d,y,lights}=f;
  let amount=poster&&name!=='study'?1:0;
  if(!poster)for(const {key,weight} of cutsOnScreen)if(key===name||(key==='house'&&name!=='study'))amount+=weight;
  if(!f.shadow){
   f.shadow=document.createElement('i');f.shadow.className='footprint';
   f.light=document.createElement('i');f.light.className='pool';
   base.append(f.light,f.shadow)
  }
  f.shadow.hidden=f.light.hidden=amount<.001;
  if(f.shadow.hidden)continue;
  visible=true;
  let spill=fixtures?0:1-sun;
  for(const id of lights){
   const s=fixtures?.[id];if(s)spill+=((s.night?1-sun:0)+(s.day?sun:0))/lights.length
  }
  // Diffuse bounce from the open faces, subdued when the lamps are off.
  const living=name==='living',x=living?a+5.8:(a+b)*.5;
  plane(f.light,x-11,y,d-10.1,22,21,amount*(.04+.09*sun+spill*(living?.36:.21)));
  f.light.style.background='radial-gradient(ellipse closest-side,rgba('+
   (living?'255,179,100':'255,208,150')+',.97),transparent 98%)';
  plane(f.shadow,a,y-.014,c,b-a,d-c,amount);
  const cast=(name==='living'?2.45:name==='garage'?1.8:1.4)*sun+.49;
  // Match the azimuth of the divided window. At dusk wide skylight gives
  // way to the tight, nearly vertical contact shadow below each plinth.
  f.shadow.style.boxShadow=[
   shade(.034,.068,.24,.04,.70-.22*sun),
   shade(.115,.22,.59,.065,.47-.17*sun),
   shade(.26,.52,1.49,.035,.44-.22*sun),
   shade(.511*cast,cast,1.7,-.12,.09+.1*sun),
   shade(.6,1.2,3.12,.11,.36-.21*sun)
  ].join(',')
 }
 base.hidden=!visible
}

let cached=false,skipLayer=false,plate,compose,flat,atCamera=null,move=null;
function targetCamera(){
 const p=S.tours[room].slice();p[3]+=angle;p[4]+=tilt;
 const pad=1+Math.max(0,tilt)*.016+Math.abs(angle)*.003;
 p[5]*=pad/zoom;p[6]*=pad/zoom;return p
}

let cutsOnScreen=[];
function softStep(t){
 t=clamp(t,0,1);return t*t*(3-2*t)
}
function wing(key){
 while(group(key)&&group(key)!=='house'&&key!=='house')key=group(key);
 return key
}
function glide(ms=530,previous=room){
 if(real&&atCamera&&cutsOnScreen.length&&!motion.matches){
  const across=previous!=='house'&&room!=='house'&&wing(previous)!==wing(room);
  const from=atCamera.slice(),to=targetCamera(),distance=Math.hypot(from[0]-to[0],from[1]-to[1],from[2]-to[2]);
  // Open out briefly on long journeys, so the two rooms share a visible floor.
  const lift=across?1:Math.min(1,Math.max(0,(distance-.65*Math.max(from[5],to[5]))/10));
  move={from,cuts:cutsOnScreen,previous,across,lift,ms:across?970:ms,last:performance.now(),elapsed:0};
 }else move=null;
 queue()
}
function cameraPath(p){
 if(motion.matches)move=null;
 if(!move){cutsOnScreen=[{key:room,az:p[3],weight:1}];return}
 const {from,cuts,previous,across,lift}=move,now=performance.now();
 // Keep an expensive first GPU upload from skipping the entire first fade.
 move.elapsed+=clamp(now-move.last,0,95);move.last=now;
 const t=clamp(move.elapsed/move.ms,0,1),s=softStep(t),az=p[3];
 if(t>=1){move=null;cutsOnScreen=[{key:room,az,weight:1}];return}
 for(let i=0;i<p.length;i++)p[i]+=(from[i]-p[i])*(1-s);
 if(lift){
  const crest=16*t*t*(1-t)*(1-t)*lift,wide=S.tours[across?'house':wing(room)];
  for(let i=0;i<7;i++){
   const gain=i<3?.48:i<5?.78:1;
   if(i<5||wide[i]>p[i])p[i]+=(wide[i]-p[i])*gain*crest
  }
 }
 let next=room,turn=az,prev=cuts,u;
 if(across){
  const hall={key:'house',az:S.tours.house[3],weight:1};
  if(t<.5){next=hall.key;turn=hall.az;u=softStep(t*2)}
  else{prev=[hall];u=softStep(t*2-1)}
 }else{
  // Reveal surroundings only after leaving the close-up. Reverse on entry.
  const out=room==='house'||group(previous)===room;
  u=softStep((t-(out?.19:.035))/.775)
 }
 const stack=[];
 function add(key,a,weight){
  if(weight<.0005)return;
  const side=a>5?2:a< -5?1:0;
  const old=stack.find(x=>x.key===key&&x.side===side);
  if(old)old.weight+=weight;
  else stack.push({key,az:a,side,weight})
 }
 for(const c of prev)add(c.key,c.az,c.weight*(1-u));
 add(next,turn,u);
 // A rapid retarget starts at the mix currently on screen. Bound the work to
 // the three masks retained by the model, even under repeated keyboard input.
 stack.sort((a,b)=>b.weight-a.weight);
 // Reserve one of the model's three cached masks for the destination used
 // by picking and animation while bridging through the wide shot.
 const endSide=az>5?2:az< -5?1:0;
 cutsOnScreen=stack.slice(0,stack.slice(0,3).some(c=>c.key===room&&c.side===endSide)?3:2);
 const total=cutsOnScreen.reduce((a,c)=>a+c.weight,0);
 for(const c of cutsOnScreen)c.weight/=total
}
// Only moving parts, the TV and the fire need a new draw between camera changes.
// Reuse the room depth as well as its colour, preserving occlusion behind chairs.
function sizePlate(){
 const {width:w,height:h}=renderer.domElement;
 if(!plate){
  plate=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true,stencilBuffer:false});
  plate.texture.colorSpace=T.SRGBColorSpace;
  if(renderer.capabilities.isWebGL2)plate.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
  const mat=new T.ShaderMaterial({uniforms:{ink:{value:plate.texture},depthMap:{value:plate.depthTexture}},depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth,
   vertexShader:'varying vec2 screenUV;void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'uniform highp sampler2D ink,depthMap;varying vec2 screenUV;void main(){gl_FragDepth=texture2D(depthMap,screenUV).r;gl_FragColor=texture2D(ink,screenUV);\n#include <colorspace_fragment>\n}'});
  if(!renderer.capabilities.isWebGL2){
   delete mat.uniforms.depthMap;
   mat.fragmentShader=mat.fragmentShader.replace('ink,depthMap','ink').replace('gl_FragDepth=texture2D(depthMap,screenUV).r;','')
  }
  compose=new T.Scene();flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const panel=new T.Mesh(new T.PlaneGeometry(2,2),mat);panel.frustumCulled=false;compose.add(panel)
 }else if(plate.width!==w||plate.height!==h)plate.setSize(w,h);
}
function prepareLayer(){
 sizePlate();
 const restore=scene.userData.separate();
 const visible=scene.children.map(c=>c.visible);
 try{
  for(let i=1;i<visible.length;i++)if(!scene.children[i].userData.vehicleGlow&&!scene.children[i].userData.staticProp)scene.children[i].visible=false;
  renderer.setRenderTarget(plate);
  const gl=renderer.getContext?.();
  if(gl&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No depth buffer');
  renderer.autoClear=true;renderer.render(scene,cam)
 }finally{
  restore();for(let i=1;i<visible.length;i++)scene.children[i].visible=visible[i];
  renderer.setRenderTarget(null)
 }
 cached=true
}

// Render opaque cutaways at the exact same camera and mix *finished pixels*.
// This preserves occlusion within each room: glass, bike spokes and shelves
// don't accumulate opacity, and a shared object never ghosts or doubles.
function renderJourney(){
 const focus=layer=>scene.userData.focus(layer.key,holiday,layer.az);
 const first=cutsOnScreen[0];
 let mat;
 try{
  focus(first);
  renderer.autoClear=true;renderer.render(scene,cam);
  if(cutsOnScreen.length<2||skipLayer)return;
  let weight=first.weight;
  const mainIndex=scene.children[0].geometry.index;
  for(const layer of cutsOnScreen.slice(1)){
   focus(layer);
   if(scene.children[0].geometry.index===mainIndex&&weight===first.weight){weight+=layer.weight;continue}
   sizePlate();
   renderer.setRenderTarget(plate);
   const gl=renderer.getContext?.();
   if(gl&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cutaway framebuffer');
   renderer.autoClear=true;renderer.render(scene,cam);
   renderer.setRenderTarget(null);
   mat=compose.children[0].material;
   // A constant blend weight applies to RGBA including the empty pixels
   // outside a room, where source-over would leave the former walls intact.
   mat.blending=T.CustomBlending;
   mat.blendSrc=T.ConstantAlphaFactor;mat.blendDst=T.OneMinusConstantAlphaFactor;
   weight+=layer.weight;mat.blendAlpha=layer.weight/weight;
   renderer.autoClear=false;renderer.render(compose,flat);
   if(failed){failed=false;throw Error('Cutaway composite unavailable')}
  }
 }catch(err){
  if(failed)throw err;
  skipLayer=true;plate?.dispose();renderer.setRenderTarget(null);
  focus(first);renderer.autoClear=true;renderer.render(scene,cam)
 }finally{
  if(mat){mat.blending=T.NoBlending;mat.blendAlpha=1}
  renderer.autoClear=true;
  scene.userData.focus(room,holiday,targetCamera()[3])
 }
}
function redraw(){
 renderer.autoClear=true;
 if(cached){
  renderer.render(compose,flat);
  renderer.autoClear=false;renderer.render(media.pass,cam);renderer.autoClear=true
 }else renderer.render(scene,cam)
}
function draw(){
 raf=0;
 if(!real){stillView();return}
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
 const p=targetCamera();
 cameraPath(p);
 atCamera=p;cam=S.view(T,p,w/h);
 scene.userData.focus(room,holiday,move?targetCamera()[3]:p[3]);contactShadow(w,h);
 try{
 const dpr=Math.min(2.2,Math.max(1.7,window.devicePixelRatio||1),Math.sqrt((w<760?2.3e6:4.55e6)/(w*h)));
 const canvas=renderer.domElement;
 if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
 }
 cached=false;
 if(media.motion&&renderer.capabilities.isWebGL2&&!skipLayer&&!move&&!drag&&touches.size<2&&!paused){
  try{
   prepareLayer();redraw();
   if(failed)throw new Error('Layer shader unavailable')
  }catch(err){
   skipLayer=true;cached=false;plate?.dispose();failed=false;
   renderer.setRenderTarget(null);redraw()
  }
 }else if(move)renderJourney();else redraw();
 if(failed){fallback();return}
 positionPins();
 if((!q('#loader')||q('#loader').dataset.done)&&!still.hidden&&!motion.matches&&still.complete&&still.naturalWidth&&still.animate){
  const cover=still.cloneNode(false);
  cover.removeAttribute('id');cover.alt='';cover.setAttribute('aria-hidden','true');
  Object.assign(cover.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',pointerEvents:'none',zIndex:'1'});
  stage.append(cover);
  cover.animate([{opacity:1},{opacity:0}],{duration:520,easing:'ease-in-out',fill:'forwards'}).finished.then(()=>cover.remove(),()=>cover.remove())
 }
 readyView();
  still.hidden=true;document.body.classList.remove('preview');if(move)queue();else animate()
 }catch(e){fallback(e)}
}
function queue(){if(!raf)raf=requestAnimationFrame(draw)}
function animate(){
 if(!playing&&real&&media.active&&!paused&&!document.hidden&&!dialog.open)playing=requestAnimationFrame(frame)
}
function frame(t){
 playing=0;
 if(!real||!media.active||paused||document.hidden||dialog.open){last=0;return}
 if(!raf&&cam&&!drag&&!touches.size&&t-last>=(media.motion?31:48)){
  clock+=Math.min(.12,(t-(last||t))/1000);last=t;
  try{
   const greeting=media.zenoStart;
   media.tick(clock);if(greeting!==null&&media.zenoStart===null)positionPins();
   if(media.ended){
    media.ended=false;scene.userData.focus(room,holiday,targetCamera()[3]);labels();queue();return
   }
   if(media.motion){
    try{redraw()}catch(err){if(!cached)throw err;skipLayer=true;cached=false;plate?.dispose();renderer.setRenderTarget(null);redraw()}
   }
   else{media.limbs.visible=false;renderer.autoClear=false;renderer.render(media.pass,cam);renderer.autoClear=true;media.limbs.visible=true}
  }catch(e){fallback(e);return}
 }
 animate()
}
document.addEventListener('visibilitychange',animate);
function updateLight(){
 if(!scene)return;
 const s=skyState,d=s.brightness;
 scene.userData.sydneySky(s.a,s.b,s.mix);
 scene.userData.light(d,1-d,1-d,1-d,holiday?1-d:0,1,1)
}
// The stills use a window mask from the same depth buffer as the scene.
// Tint only the visible panes, preserving the furniture and decorations.
function tintStill(){
 const pane=q('#sky-still');if(!pane)return;
 pane.hidden=!['house','living','hearth','reading'].includes(room);
 if(pane.hidden)return;
 const mask='url("assets/'+room+'8'+(holiday?'':'p')+'.png")';
 pane.style.maskImage=mask;pane.style.webkitMaskImage=mask;
 pane.style.transform=still.style.transform;
 const tints=[[0,0,0,1],[247,172,148,.36],[168,218,251,.12],[255,255,255,0],[249,167,69,.15],[255,121,48,.31],[69,72,151,.09],[3,9,25,.69]];
 const {a,b,mix}=skyState;
 const c=tints[a].map((v,i)=>v+(tints[b][i]-v)*mix);
 pane.style.backgroundColor='rgba('+c.join(',')+')'
}

function reset(){angle=0;tilt=0;zoom=1;glide(455)}
q('#article').onclick=()=>readPaper(2);
q('#turn').onclick=()=>{
 const az=targetCamera()[3],p=S.tours[room];
 const next=az>25?-32:az< -8?0:36;
 angle=next-p[3];tilt=(next?15:8)-p[4];zoom=1;glide(740)
};
function go(k){
 showDaylight(false);
 showMenu(false);
 showLights(false);
 if(real&&(k==='arm'||k==='greet'||k==='look'||k?.startsWith('bike-')))return interact(k);
 if(!real&&k==='arm')return readPaper(2);
 if(k==='scan')return scan();
 if(k==='action')return !real?(room==='umi'?readPaper(2):back()):pause(!paused);
 if(k==='music'||k==='aura')return toggleRecord();
 if(k==='tvSwitch')return setTV(1-tvDay);
 if(k?.startsWith('paper'))return readPaper(+k.slice(-1));
 if(k?.startsWith('light-'))return changeLamp(k.slice(6));
 if(window.papers.some(p=>matchesPublication(p,k))){publications(k);return}
 if(!Object.hasOwn(views,k))return;
 const previous=room;
 if(media&&media.scanStart!==null&&k!=='ct'){
  media.travel=0;media.scanStart=null;media.ended=true;scene.userData.pose(clock,media.dance,media.pick);media.ended=false
 }
 room=k;
 if(k==='zeno'&&media&&!paused&&!routing&&previous!=='zeno')media.greetZeno(clock);
 if(!dialog.open)writeRoute(k==='house'?'':k);
 stage.removeAttribute('title');
 if(k==='ct'&&media&&!paused&&previous!==k){media.scanStart=clock;media.ended=false}
 if(scene){scene.userData.focus(k,holiday);media.pick=k==='umi'?1:.55;media.tick(clock,paused)}
 labels();angle=tilt=0;zoom=1;
 glide(previous==='house'||k==='house'?760:635,previous)
}
const back=()=>go(group(room));
const magnify=n=>{zoom=clamp(zoom*n,.74,3.55);queue()};
q('#home').onclick=()=>go('house');q('#back').onclick=back;
q('#lamp').onclick=()=>showLights(lights.hidden);
q('#music').onclick=toggleRecord;
q('#tv').onclick=()=>setTV(1-tvDay);
q('#holiday').onclick=()=>{holiday=!holiday;if(scene)scene.userData.focus(room,holiday);labels();updateLight();queue()};
// Each pin is a real keyboard button anchored to a point in the same world as the camera.
const bikes={
 z900:['Z900',[7.801,1.366,1.623]],z500:['Z500',[10.214,1.351,1.952]],like:['Like 125',[12.403,1.72,2.165]]
};
const anchors={
 prints:[6.035,8.18,-4.69],paper0:[4.175,7.55,-4.7],paper1:[6.035,7.55,-4.7],paper2:[7.895,7.55,-4.7],
 desk:[6.65,6.35,-3.45],all:[6.65,6.35,-3.45],ct:[1.3,6,-1.15],scan:[1.42,5.53,.12],umi:[11.57,6.27,-.73],arm:[12.47,5.88,-.24],
 zeno:[-5.52,2.5,4.3],greet:[-5.42,1.76,4.4],look:[-4.62,2.32,4.36],cinema:[-12.56,2,.99],tvSwitch:[-12.56,2.15,.99],aura:[3.778,6.045,-3.66],
 hearth:[-5.64,1,-3.77],fireside:[-5.65,.88,-3.71],chairs:[-8.46,.93,2.01],reading:[-10.93,4.12,-4.50],
 records:[-12.99,.93,-2.47],music:[-13,.89,-2.19],bikes:[9.37,1.57,1.2],race:[2.78,.926,2.26],kit:[12.16,2.37,-2.17]
};
const bikeKeys=Object.keys(bikes).map(id=>'bike-'+id);
const pinSets={
 house:['prints','zeno','bikes','ct','umi','cinema','race','light-globeB','hearth'],
 study:['paper0','paper1','paper2','ct','umi','desk','light-table','light-scanner','light-robotLamp','light-book','aura'],
 desk:['paper0','paper1','paper2','all','aura','light-table','light-book'],prints:['paper0','paper1','paper2'],
 living:['zeno','cinema','hearth','light-globeB','light-tree','light-floor','reading','records','chairs','light-mantel'],
 garage:[...bikeKeys,'race','kit','light-tools','light-helmets','light-ceiling'],
 bikes:bikeKeys,race:['light-tools'],kit:['light-jacket'],reading:['light-globeC','light-globeA','light-globeB'],
 umi:['arm'],zeno:['greet','look'],ct:['scan'],cinema:['tvSwitch','records'],records:['music'],
 hearth:['fireside','light-tree','light-mantel'],chairs:['light-floor','light-tree'],fireside:[]
};
const pins=q('#pins'),pointsButton=q('#points'),pinNodes=new Map();
let hints=true,pinRoom='',armHold=null,armShift=0;
function pinLabel(key){
 if(key.startsWith('bike-'))return bikes[key.slice(5)][0]+' lights';
 if(key.startsWith('light-'))return scene.userData.fixtures[key.slice(6)].title;
 return ({desk:'See the desk',all:'View publications',prints:'Open paper wall',paper0:'Energies · 2022',paper1:'Scientific Reports · 2025',paper2:'CodeScaff · 2026',
  ct:'See the CT scanner',umi:'See the robot arm',zeno:'Say hello to Zeno',greet:'Wave and dance',bikes:'Motorcycle lights',
  look:'Look around',scan:media.scanStart===null?'Move scanner bed':paused?'Resume scan':'Pause scan',
  arm:paused||armHold!==null?'Start the robot arm':'Pause the robot arm',music:spinning?'Stop Last Ferry':'Play Last Ferry',
  aura:spinning?'Aura Studio 4 · Stop Last Ferry':'Aura Studio 4 · Play Last Ferry',tvSwitch:tvDay?'Show the night train':'Show the day train'})[key]||views[key]
}
function interact(key){
 if(key.startsWith('bike-')){
  const enabled=media.toggleVehicle(key.slice(5));
  const b=lights.querySelector('[data-bike="'+key+'"]');
  if(b)pressed(b,enabled);
  queue();return
 }
 if(key==='greet'||key==='look'){
  if(!media)return;
  if(key==='look')media.lookAround(clock);else media.greetZeno(clock);
  if(paused)paused=false;
  media.tick(clock);labels();queue();return
 }
 if(key==='arm'){
  if(!media)return;
  if(paused||armHold!==null){
   if(armHold!==null)armShift+=clock-armHold;
   armHold=null;paused=false
  }else armHold=clock;
  media.armClock=armHold===null?null:clock-armShift;media.armShift=armShift;
  media.tick(clock,paused);labels();queue();return
 }
 go(key)
}
// Keep both targets usable as the orthographic camera scales down.
// Open the pair sideways, leaving the area above it free for the paper wall.
function deskPinOffsets(w,h,gap){
 const spots=scene.userData.fixtures.table.spots;
 const lamp=new T.Vector3().fromArray(spots[Math.floor(spots.length/2)]).project(cam);
 const speaker=new T.Vector3().fromArray(anchors.aura).project(cam);
 const dx=(lamp.x-speaker.x)*w/2,dy=(lamp.y-speaker.y)*h/2;
 if(dx*dx+dy*dy>=gap*gap)return null;
 const extra=Math.sqrt((gap+.25)**2-dy*dy)-Math.abs(dx);
 // Leave enough space to the right of the lamp for the monitor.
 const shift=Math.min(extra/2,.30*gap),side=dx<0?-1:1;
 return {'light-table':side*shift,aura:side*(shift-extra)}
}
function positionPins(){
 if(!pins||!real||!cam)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 pins.hidden=!hints||!!move||!!drag||touches.size>1;
 if(pins.hidden)return;
 const nextRoom=pinRoom!==room;
 if(nextRoom){pins.replaceChildren();pinNodes.clear();pinRoom=room}
 const used=[],p=new T.Vector3(),compactStudy=room==='study'&&w<375,gap=compactStudy?32:w<610?38:35;
 const atDesk=room==='desk'||room==='study';
 const offsets=atDesk?deskPinOffsets(w,h,w>=610&&w<=630?38:gap):null;
 // Lift each point toward the centre of its frame as the scale decreases.
 const paperLift=atDesk?clamp(1.04*gap*(cam.top-cam.bottom)/h-1,0,.70):0;
 for(const key of pinSets[room]||[]){
  const vehicle=key.startsWith('bike-')?key.slice(5):'';
  const lamp=key.startsWith('light-')?scene.userData.fixtures[key.slice(6)]:null;
  const point=vehicle?bikes[vehicle][1]:lamp?lamp.spots[Math.floor(lamp.spots.length/2)]:anchors[key];
  if(!point)continue;
  p.fromArray(point);
  // Place the pin on the centre of each framed article in the overview.
  // This leaves the screen below the frames independently tappable.
  if(paperLift&&key.startsWith('paper'))p.y+=paperLift;
  p.project(cam);
  const x=(p.x+1)*w/2+(offsets?.[key]||0)-(key==='zeno'&&w<620?8:0),y=(1-p.y)*h/2-(vehicle?(room==='bikes'?27:16):0);
  let b=pinNodes.get(key);
  const covered=x<16||x>w-16||y<16||y>h-16||p.z< -1||p.z>1||
    (key==='light-tree'&&!holiday)||(key==='cinema'&&atCamera[3]< -5)||
    ((key==='greet'||key==='look')&&media.zenoStart!==null&&!paused)||
    (room==='house'&&w<560&&['race','light-globeB','hearth'].includes(key))||
    used.some(a=>(a[0]-x)**2+(a[1]-y)**2<gap*gap);
  if(covered){if(b)b.hidden=true;continue}
  used.push([x,y]);
  if(!b){
   b=document.createElement('button');b.type='button';b.className='pin';b.dataset.pin=key;
   const label=document.createElement('span');label.setAttribute('aria-hidden','true');b.append(label);
   if(nextRoom)b.classList.add('arrive');
   b.addEventListener('animationend',()=>b.classList.remove('arrive'));
   for(const event of ['pointerdown','pointerup','pointermove','pointercancel','lostpointercapture'])
    b.addEventListener(event,e=>e.stopPropagation());
   b.onclick=e=>{e?.stopPropagation();interact(key)};
   pinNodes.set(key,b);pins.append(b)
  }
  b.hidden=false;
  const label=pinLabel(key);
  b.firstChild.textContent=label;b.setAttribute('aria-label',label);
  if(vehicle)pressed(b,media.vehicleLights[vehicle]);
  if(lamp)pressed(b,day?lamp.day:lamp.night);
  if(key==='music'||key==='aura')pressed(b,spinning);
  b.style.width=b.style.height=compactStudy?'32px':'';
  b.style.left=x+'px';b.style.top=y+'px';
  b.dataset.side=x<105?'left':x>w-105?'right':'center';
  if(y<60)b.dataset.below='';else delete b.dataset.below
 }
}
function showPins(){
 if(!pointsButton)return;
 pointsButton.hidden=!real||!pinSets[room]?.length;
 pressed(pointsButton,hints);
 const label=hints?'Hide interactive points':'Show interactive points';
 pointsButton.setAttribute('aria-label',label);pointsButton.title=label
}
if(pointsButton){
 pointsButton.onclick=()=>{hints=!hints;showPins();positionPins()};
 showPins()
}
// Paint the first real frame behind the workbench before crossfading it in.
function readyView(){
 const el=q('#loader');
 if(!el||el.dataset.primed)return;
 el.dataset.primed='1';
 const body=document.body,finish=()=>{
  el.remove();body.classList.remove('arriving')
 };
 if(motion.matches||dialog.open){
  el.dataset.done='1';el.setAttribute('aria-hidden','true');finish();return
 }
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  el.setAttribute('aria-hidden','true');
  el.dataset.done='1';
  body.classList.add('arriving');
  // transitionend can be skipped when the browser suspends a background tab.
  let ended=false;
  function complete(){if(ended)return;ended=true;finish()}
  el.addEventListener('transitionend',e=>{if(e.target===el&&e.propertyName==='opacity')complete()});
  setTimeout(complete,1200)
 }))
}

// The optional preview uses today's Sydney solar curve, including on DST Sundays.
// It belongs to this document only. Reopening the site always returns to live time.
const skyButton=q('#sunlight'),skyPanel=q('#daylight'),slider=q('#sydney-hour'),live=q('#live-time');
let manualMinute=null,sliderTick=0;
const two=n=>String(n).padStart(2,'0');
function displaySky(){
 if(!skyButton)return;
 const s=skyState,auto=manualMinute===null;
 const m=manualMinute??Math.floor(s.hour*60+1e-7);
 const hhmm=two(Math.floor(m/60))+':'+two(m%60);
 if(slider.value!==String(m))slider.value=String(m);
 q('#sky-time').textContent=hhmm;
 slider.setAttribute('aria-valuetext',hhmm+' · '+s.label);
 pressed(live,auto);
 skyButton.dataset.mode=auto?'live':'preview';
 skyButton.title='Sydney · '+hhmm+' · '+s.label+(auto?'':' (preview)');
 const pos=x=>(100*x/24).toFixed(2)+'%';
 const style=skyPanel.style;
 style.setProperty('--rise',pos(s.sunrise));
 style.setProperty('--set',pos(s.sunset));
 style.setProperty('--noon',pos((s.sunrise+s.sunset)/2));
 // Interpolate the backdrop too, so crossing sunrise never swaps two flat fills.
 const light=s.brightness;
 // Keep a slate horizon at dusk and catch the last amber light behind the wood.
 const tint=(night,twilight,half,day)=>{
  const knots=[0,.415,.5,.87],colors=[night,twilight,half,day];
  const k=light<=knots[1]?0:light<=knots[2]?1:2;
  const t=clamp((light-knots[k])/(knots[k+1]-knots[k]),0,1);
  return 'rgb('+colors[k].map((c,i)=>Math.round(c+(colors[k+1][i]-c)*t)).join(',')+')'
 };
 const root=document.documentElement.style;
// A single off-axis key with a cooler return at the edge of the sweep.
 root.setProperty('--zenith',tint([16,21,31],[43,46,65],[167,151,147],[211,182,157]));
 root.setProperty('--haze',tint([38,45,57],[74,64,72],[198,156,132],[240,223,204]));
 root.setProperty('--edge',tint([23,28,37],[49,46,57],[179,148,128],[212,190,168]));
 root.setProperty('--air',tint([82,76,74],[137,94,72],[244,199,151],[255,244,217]));
 root.setProperty('--key-light',tint([44,53,68],[98,82,84],[232,185,150],[255,254,242]));
 root.setProperty('--shade',tint([12,11,14],[39,26,23],[78,51,36],[88,61,44]));

}
function showDaylight(open){
 if(!skyButton)return;
 skyPanel.hidden=!open;
 skyButton.setAttribute('aria-expanded',String(open));
 if(open){
  showLights(false);showMenu(false);
  syncSydney();slider.focus({preventScroll:true})
 }
}
if(skyButton){
 skyButton.onclick=()=>showDaylight(skyPanel.hidden);
 slider.oninput=()=>{
  manualMinute=clamp(Math.round(Number(slider.value)),0,1439);
  if(!sliderTick)sliderTick=requestAnimationFrame(()=>{sliderTick=0;syncSydney()})
 };
 live.onclick=()=>{manualMinute=null;syncSydney()};
 for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
  if(!skyPanel.hidden&&!e.target.closest('.sky-tools'))showDaylight(false)
 });
}

function syncSydney(){
 const prevDay=day,old=skyState;
 skyState=window.SydneySun.at(Date.now(),manualMinute);
 displaySky();
 day=Number(skyState.brightness>=.5);
 if(old.a===skyState.a&&old.mix===skyState.mix)return;
 updateLight();
 if(prevDay!==day&&!lights.hidden)for(const b of lights.querySelectorAll('[data-lamp]')){
  const fixture=scene.userData.fixtures[b.dataset.lamp];pressed(b,day?fixture.day:fixture.night)
 }
 if(day!==prevDay)setTV(day);
 else{if(old.key!==skyState.key)labels();queue()}
}
function checkSydney(){if(!document.hidden)syncSydney()}
document.addEventListener('visibilitychange',checkSydney);
window.addEventListener('pageshow',checkSydney);
setInterval(checkSydney,30000);
syncSydney();

q('#plus').onclick=()=>magnify(1.23);q('#minus').onclick=()=>magnify(1/1.23);q('#reset').onclick=reset;
function pause(v){paused=v;labels();if(media)media.tick(clock,paused);queue()}
q('#motion').onclick=()=>room==='ct'?scan():real&&room==='umi'?interact('arm'):pause(!paused);motion.addEventListener?.('change',e=>pause(e.matches));
let drag=null,lastHover=0;
function posterHit(x,y){
 const r=stage.getBoundingClientRect(),aspect=still.naturalWidth/still.naturalHeight||1.812;
 const w=Math.min(r.width,r.height*aspect)*zoom,h=w/aspect;
 const u=(x-r.left-r.width/2)/w+.5,v=(y-r.top-r.height/2)/h+.5;
 if(u<0||v<0||u>1||v>1)return null;
 if(room==='house')return u<.46?'living':v<.60?'study':'garage';
 if(room==='desk'&&Math.hypot((u-.241)/.035,(v-.631)/.064)<1)return 'aura';
 if(room==='study'&&Math.hypot((u-.357)/.021,(v-.56)/.041)<1)return 'aura';
 // Orthographic projections of the three frames in the static study views.
 const wall=({study:[.3917,.10225,.044,.31,.0098,.114],desk:[.2973,.1902,.082,.2514,.0071,.175],prints:[.2048,.2947,.127,.498,0,.338]})[room];
 if(wall){
  const [x,dx,w,y,dy,h]=wall,i=Math.round((u-x)/dx);
  if(i>=0&&i<3&&Math.abs(u-x-i*dx)<w&&Math.abs(v-y-i*dy)<h)return 'paper'+i
 }
 if(room==='study'){
  return u<.30?'ct':u>.655?'umi':'desk'
 }
 if(room==='prints')return 'study';
 if(room==='desk'&&u>.30&&u<.68&&v>.44&&v<.65)return 'all';
 if(room==='living')return u<.25?'cinema':u>.68&&v>.57?'zeno':v<.54?'reading':'hearth';
 if(room==='garage')return u>.76&&v<.52?'kit':u<.39?'race':'bikes';
 if(room==='cinema')return u>.86?'records':'tvSwitch';
 return ({records:'music',ct:'study',umi:'paper2',desk:'prints',hearth:'fireside'})[room]||group(room)
}
const selectAt=(x,y)=>{
 if(!real||!cam)return posterHit(x,y);
 const bounds=stage.getBoundingClientRect();
 ray.setFromCamera(new T.Vector2((x-bounds.left)/bounds.width*2-1,1-(y-bounds.top)/bounds.height*2),cam);
 if((room==='desk'||room==='study')&&scene.userData.hitAura(ray.ray))return 'aura';
 const hit=scene.userData.nearest(ray.ray);
 if(!hit)return room!=='house'?group(room):null;
 const id=hit.object.userData.parts[hit.faceIndex],p=hit.point;
 if(id>=42&&id<=44)return 'paper'+(id-42);
  const bike=({7:'z900',16:'z500',17:'like'})[id];
  if(bike&&(room==='bikes'||p.distanceTo(new T.Vector3(...bikes[bike][1]))<.38))return 'bike-'+bike;
 if(room==='records')return id===41?'music':'living';
 if(room==='ct'&&id===2)return 'scan';
 if(id===41)return 'records';
 if(id===39)return 'light-floor';
 if(id===40)return 'light-table';
 if(id===36&&p.x< -7)return 'light-tree';
 if(id===26&&Math.abs(p.y-3.10)<.16)return 'light-tools';
 if(id===25&&Math.abs(p.y-3.02)<.16)return 'light-helmets';
 if(id===29&&Math.abs(p.y-3.53)<.16)return 'light-tvLight';
 let nearest='',range=[10,12,14].includes(id)?.83:id===21?.32:id===35?.28:.228;
 for(const [name,f] of Object.entries(scene.userData.fixtures)){
  if(name==='tree')continue;
  for(const [sx,sy,sz] of f.spots){
   let dist=Math.hypot(p.x-sx,p.y-sy,p.z-sz);
   if(dist<range){nearest=name;range=dist}
  }
 }
 if(nearest)return 'light-'+nearest;
 if(room==='cinema'&&[27,28,29].includes(id))return 'tvSwitch';
 if(room==='zeno'&&id===15)return p.y>2.13?'look':'greet';
 if(room==='umi'&&id===1)return 'arm';
 if((id===2||id===3)&&p.x<3.18&&p.y>4.45)return room==='ct'?'scan':'ct';
 if(id===5&&p.x>10.98&&p.z< -1.38&&room!=='kit')return 'kit';
 if(room==='prints')return 'study';
 if(room==='house'&&[2,3,11].includes(id)&&p.x<2.85&&p.x>0&&p.y>4.69&&p.y<7.16)return 'ct';
 if(room==='house'&&[6,7,16,17].includes(id))return id===6?'race':'bikes';
 if(room==='house'||room==='living'||room==='hearth'){
  if(id===15)return 'zeno';
  if([27,28,29].includes(id))return 'cinema';
  if(id===13)return 'reading';
  if(id===35)return room==='hearth'?'fireside':'hearth';
  if(id===38)return 'chairs';
  if(id===36||id===37)return room==='hearth'?'reading':'hearth';
  if(room==='house'){
   if(id===1&&p.x>9&&p.y>4.6)return 'umi';
   if([11,1,2,3,12,20,31,33,40].includes(id))return 'study';
   if([5,25,26,6,7,16,17,14,30,32].includes(id))return 'garage';
   return 'living'
  }
  if(room==='hearth')return 'living';
  return p.x< -9&&p.z< -3?'reading':null
 }
 if(room==='study'||room==='desk'){
  if(p.z< -4.55&&Math.abs(p.y-8.196)<1.012){
   const ix=Math.round((p.x-6.035)/1.86);
   if(Math.abs(ix)<=1&&Math.abs(p.x-(6.035+ix*1.86))<.861)return 'paper'+(ix+1)
  }
  if(room==='study'&&p.x<3.212&&p.y<7.548)return 'ct';
  if(room==='study'&&p.x>9.895&&p.y<7.672)return 'umi';
  if(room==='desk'&&p.x>4.75&&p.x<8.76&&p.y>5.92&&p.y<6.9&&p.z< -2.35)return 'all';
  return room==='study'?'desk':'prints'
 }
 if(room==='garage')return id===6||id===26?'race':[7,16,17,25].includes(id)?'bikes':null;
 if(room==='umi')return 'study';
 return group(room)
};
function orbit(h,v){
 const p=S.tours[room];
 angle=clamp(h,-52-p[3],67-p[3]);
 tilt=clamp(v,3-p[4],42-p[4]);queue()
}
const touches=new Map();
let pinch=0,pinchStart=1;
const span=()=>{const [a,b]=touches.values();return Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))};
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 stage.setPointerCapture(e.pointerId);
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size>1){pinch=span();pinchStart=zoom;drag=null;return}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,b:tilt,moved:false}
});
stage.addEventListener('pointermove',e=>{
 if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size>1&&pinch){zoom=clamp(pinchStart*span()/pinch,.74,3.55);queue();return}
 if(drag){
  if(e.pointerId!==drag.id||!real)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(drag.moved||Math.hypot(x,y)>5){
   drag.moved=true;stage.style.cursor='grabbing';
   orbit(drag.a-x*88/Math.max(320,stage.clientWidth),drag.b+y*63/Math.max(320,stage.clientHeight))
  }
 }else if(real&&e.pointerType==='mouse'&&performance.now()-lastHover>72){
  lastHover=performance.now();const key=selectAt(e.clientX,e.clientY);
  stage.style.cursor=key?'pointer':'grab';const item=key?.startsWith('light-')?scene.userData.fixtures[key.slice(6)].title:'';
  const label=key&&(key.startsWith('bike-')||key==='greet'||key==='look'||key==='arm'||key==='aura')?pinLabel(key):({paper0:'Energies',paper1:'Scientific Reports',paper2:'CodeScaff',music:spinning?'Stop Last Ferry':'Play Last Ferry',all:'View publications',tvSwitch:'Switch TV scene',scan:media.scanStart===null?'Move the scanner bed':paused?'Resume':'Pause',action:paused?'Resume':'Pause'})[key]||item;
  if(label)stage.title=label;else stage.removeAttribute('title')
 }
});
stage.addEventListener('pointerup',e=>{
 touches.delete(e.pointerId);if(!drag||e.pointerId!==drag.id){queue();return}
 const tap=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7;
 drag=null;stage.style.cursor=real?'grab':'pointer';
 if(!tap){queue();return}if(real)positionPins();
 if(tap){let k=selectAt(e.clientX,e.clientY);if(k)go(k);else if(!real)showMenu(true)}
});
stage.onlostpointercapture=stage.onpointercancel=e=>{touches.delete(e.pointerId);if(drag&&drag.id===e.pointerId){drag=null;queue()}};
stage.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-140,140)*.00143))},{passive:false});
window.addEventListener('keydown',e=>{
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape'&&skyPanel&&!skyPanel.hidden){showDaylight(false);skyButton.focus();return}
 if(e.target===slider)return;
 if(e.key==='Escape'){if(!lights.hidden){showLights(false);q('#lamp').focus()}else if(!menu.hidden){showMenu(false);q('#views').focus()}else back();return}
 if(e.key==='='||e.key==='+')magnify(1.23);
 if(e.key==='-')magnify(1/1.23);
 if(e.key==='0')reset();
 if(stage!==document.activeElement)return;
 if(e.key==='Enter'){e.preventDefault();go(enter[room]||group(room))}
 if(room==='prints'&&/^[123]$/.test(e.key))go('paper'+(Number(e.key)-1));
 if(!real)return;
 if(e.key.startsWith('Arrow'))e.preventDefault();
 if(e.key==='ArrowLeft')orbit(angle-5,tilt);
 if(e.key==='ArrowRight')orbit(angle+5,tilt);
 if(e.key==='ArrowUp')orbit(angle,tilt+4);
 if(e.key==='ArrowDown')orbit(angle,tilt-4);
 if(e.key===' '&&(media.active||room==='ct')){e.preventDefault();q('#motion').onclick()}
});
if(window.ResizeObserver)new ResizeObserver(queue).observe(stage);else window.addEventListener('resize',queue);
// Decode the three initial bitmaps while scripts and the light map are loading.
const bitmaps=new Map();
function decodeArt(name){
 if(!/^https?:$/.test(location.protocol))return null;
 if(!bitmaps.has(name)){
  const image=new Image();image.decoding='async';image.src='assets/'+name+'31.jpg';
  bitmaps.set(name,image.decode().then(()=>image,()=>null))
 }
 return bitmaps.get(name)
}
async function texture(name){
 let image=await decodeArt(name);bitmaps.delete(name);
 if(!image){
  // file: previews and failed image requests can still use the original data URLs.
  if(window.loadPrint&&!window.assets[name])await window.loadPrint(name);
  image=new Image();image.src=window.assets[name];await image.decode();
  if(window.loadPrint)delete window.assets[name]
 }
 const tex=new T.Texture(image);tex.flipY=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=name!=='night'&&name!=='day';if(tex.generateMipmaps){tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4}tex.needsUpdate=true;return tex
}

labels();stillView();openRoute();
const watchdog=setTimeout(readyView,12000);
function waitForView(){return dialog.open?new Promise(resolve=>dialog.addEventListener('close',()=>resolve(),{once:true})):Promise.resolve()}
requestAnimationFrame(()=>requestAnimationFrame(async()=>{
 try{
  if(window.loadLoft){
   if(dialog.open){readyView();await waitForView()}
   stage.setAttribute('aria-busy','true');
   ['land','prints',tvDay?'day':'night'].forEach(decodeArt);
   await window.loadLoft();T=window.THREE;S=window.Studio;
  }
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  if(renderer.debug)renderer.debug.onShaderError=(gl,pg,v,f)=>{failed=true;console.warn(gl.getShaderInfoLog(v),gl.getShaderInfoLog(f))};
  const [land,firstFilm,prints]=await Promise.all([texture('land'),film(tvDay),texture('prints')]);
  if(dialog.open)await waitForView();
  if(!loadedFilms[tvDay])await film(tvDay);
  const paint=()=>new Promise(done=>requestAnimationFrame(done));
  await paint();
  if(renderer.initTexture){
   // Upload the large film first and give the compositor a turn after each upload.
   for(const tex of new Set([firstFilm,land,prints,loadedFilms[tvDay]])){
    if(tex)renderer.initTexture(tex);
    await paint()
   }
  }
  scene=await S.makeLabAsync(T,true);media=scene.userData.media;media.assets(land,loadedFilms[0]||firstFilm,loadedFilms[1]||firstFilm,prints);media.setTV(tvDay);if(!loadedFilms[tvDay])setTV(tvDay);
  media.disc=spinning;if(room==='ct'&&!paused)media.scanStart=clock;
  scene.userData.focus(room,holiday);media.tick(clock,paused);updateLight();
  if(renderer.compileAsync&&renderer.extensions?.has?.('KHR_parallel_shader_compile')){
   try{await renderer.compileAsync(scene,S.view(T,targetCamera(),stage.clientWidth/(stage.clientHeight||1)))}
   catch(e){console.warn('Preparing shaders during draw',e)}
  }
  await paint();
  ray=new T.Raycaster();
  renderer.domElement.addEventListener('webglcontextlost',fallback,{once:true});
  stage.append(renderer.domElement);real=true;stage.removeAttribute('aria-busy');labels();draw()
 }catch(e){fallback(e)}
}));
})();
