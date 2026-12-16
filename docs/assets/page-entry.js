/* One-shot home → detail handoff. Direct and reduced-motion visits skip the overlay. */
(()=>{
 const page=document.body.dataset.entry||document.body.dataset.page;
 const config={
  tele:{video:'assets/sonic-a3/teleoperation-preview.mp4',cover:'assets/sonic-a3/leg-lift-wide.webp',landingCover:'assets/sonic-a3/leg-lift-wide.webp',target:'.tele-film .hero-frame',image:'video',title:['全身灵巧遥操作','Whole-Body Dexterous Teleoperation'],description:['操作员实时驱动 A3 全身动作，底层为 SONIC for A3 全身控制策略。','An operator drives the A3 whole body in real time, on the SONIC for A3 policy.']},
  s0:{video:'assets/s0-vault-preview.mp4',cover:'assets/s0-photo.webp',landingCover:'assets/s0-demos/vault-recovery.jpg',target:'.hero-frame',image:'.case-player',title:['运动级全身控制','Athletic Whole-Body Control'],description:['一套基于 MBRL 训练的通用小脑，覆盖动作跟踪、物体交互与地形行走。','One MBRL-trained cerebellum spanning motion tracking, object interaction and terrain locomotion.']},
  s2:{video:'assets/s2-demos/s2-home-cover.mp4',cover:'assets/s2-demos/elevator-arrival.webp',landingCover:'assets/s2-demos/counter-reach.webp',target:'.cover-film-button',image:'img',title:['长程自主','Long-Horizon Autonomy'],description:['在持续交互中积累记忆与经验，探索面向长期任务的自主进化。','Building memory and experience through interaction, toward autonomous learning over time.']},
  s1:{video:'assets/s1-demos/s1-home-cover.mp4',cover:'assets/s1-demos/cart-grip.webp',landingCover:'assets/s1-demos/c3-cabinet-cover.jpg',target:'.dir-feature .hero-frame',image:'.case-player',title:['自主移动操作','Autonomous Loco-Manipulation'],description:['从视觉理解到任务推理，探索通用模型驱动的具身行动。','From visual understanding to task reasoning, exploring embodied action with general-purpose models.']}
 }[page];
 const timing={hold:120,duration:900,landing:550};
 const overlay=document.querySelector('.page-entry-overlay');
 if(!overlay||!config)return;
 overlay.dataset.system=page;
 const key='agibot-'+page+'-entry';
 let entry=null;
 try{entry=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key)}catch{}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!entry||!Number.isFinite(entry.at)||Date.now()-entry.at>12000||Date.now()<entry.at||reduced.matches){overlay.remove();return}
 let segment=null,segmentTime=0;
 if(page==='s1'){
  segment=window.s1SegmentAt(entry.time);
  segmentTime=Math.max(0,Number(entry.time)||0)%window.S1_SEGMENTS.at(-1).end-segment.start;
  config.video=segment.video;config.cover=segment.poster;config.landingCover=segment.poster;
  config.target='.hero-task[data-category="'+segment.id+'"]';config.image='.prow-art img';overlay.dataset.category=segment.id;
 }
 const poster=overlay.querySelector('img'),video=overlay.querySelector('video');
 const cover=poster.cloneNode();cover.className='page-entry-cover';cover.src=config.landingCover||config.cover;overlay.prepend(cover);
 poster.src=typeof entry.frame==='string'&&entry.frame.startsWith('data:image/jpeg;base64,')?entry.frame:config.cover;
 let en=false;try{en=localStorage.getItem('agibot-language')==='en'}catch{}
 overlay.querySelector('.page-entry-title').textContent=config.title[en?1:0];
 overlay.querySelector('.page-entry-description').textContent=config.description[en?1:0];
 const r=entry.rect,matching=entry.viewport?.width===innerWidth&&entry.viewport?.height===innerHeight;
 if(matching&&r&&['left','top','width','height'].every(k=>Number.isFinite(r[k]))){for(const key of ['left','top','width','height'])overlay.style[key]=r[key]+'px';overlay.style.right='auto';overlay.style.bottom='auto'}
 document.documentElement.classList.add('page-entering');overlay.hidden=false;overlay.dataset.phase='holding';
 video.defaultMuted=true;video.muted=true;video.volume=0;
 let ended=false,motion,holdTimer,landingTimer,failSafe,bodyOverflow;
 function finish(){
  if(ended)return;ended=true;clearTimeout(holdTimer);clearTimeout(landingTimer);clearTimeout(failSafe);motion?.cancel();
  const heroVideo=page==='s2'&&document.querySelector('.hero-video');
  if(heroVideo&&video.getAttribute('src')){
   heroVideo.closest('.hero-frame')?.classList.toggle('video-ready',video.readyState>=2);
   // Transfer the playing element itself: no second decoder, reload, or seek at landing.
   video.className='hero-video';if(page==='s2')video.controls=true;video.dataset.entryPaused=String(Boolean(entry.paused));
   video.setAttribute('aria-label',config.title.join(' / ')+' demo');
   heroVideo.replaceWith(video);
  }else{video.pause();video.removeAttribute('src');video.load()}
  overlay.remove();
  document.documentElement.classList.remove('page-entering');
  if(bodyOverflow!==undefined)document.body.style.overflow=bodyOverflow;
  document.removeEventListener('keydown',onKey);window.removeEventListener('resize',finish);window.removeEventListener('pagehide',finish);reduced.removeEventListener('change',onMotion);
  document.dispatchEvent(new CustomEvent('page-entry-complete',{detail:{category:segment?.id}}));
 }
 function onKey(e){if(e.key==='Escape'){e.preventDefault();finish()}}
 function onMotion(e){if(e.matches)finish()}
 function shrink(){
  if(ended)return;
  const card=document.querySelector(config.target);if(!card){finish();return}
  const targetImage=card.querySelector(config.image);
  if(targetImage)overlay.style.setProperty('--entry-position',getComputedStyle(targetImage).objectPosition);
  const from=overlay.getBoundingClientRect(),to=(targetImage||card).getBoundingClientRect();
  const geometry=box=>Object.fromEntries(['left','top','width','height'].map(k=>[k,box[k]+'px']));
  overlay.style.borderRadius=getComputedStyle(targetImage||card).borderRadius;
  overlay.dataset.phase='shrinking';overlay.classList.add('is-shrinking');
  motion=overlay.animate([geometry(from),geometry(to)],{duration:timing.duration,easing:'cubic-bezier(.22,.65,.2,1)',fill:'forwards'});
  landingTimer=setTimeout(()=>overlay.classList.add('is-landing'),timing.landing);
  motion.finished.then(finish,finish);
 }
 function begin(){
  if(ended)return;bodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';window.scrollTo(0,0);
  video.addEventListener('loadedmetadata',()=>{if(ended)return;const elapsed=entry.paused?0:Math.min((Date.now()-entry.at)/1000,.75);video.currentTime=segment?Math.min(Math.max(0,segmentTime)+elapsed,Math.max(0,video.duration-1/30)):(Math.max(0,Number(entry.time)||0)+elapsed)%video.duration},{once:true});
  video.addEventListener('playing',()=>{const show=()=>{if(!ended)overlay.classList.add('video-ready')};if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(show);else show()},{once:true});
  if(segment)video.loop=false;
  video.src=config.video;
  if(!entry.paused)video.play().catch(()=>{});
  holdTimer=setTimeout(shrink,timing.hold);
 }
 document.addEventListener('keydown',onKey);window.addEventListener('resize',finish);window.addEventListener('pagehide',finish);reduced.addEventListener('change',onMotion);
 failSafe=setTimeout(finish,4500);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin,{once:true});else begin();
})();
