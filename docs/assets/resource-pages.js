/* Keep the shared language preference without recreating media players. */
(()=>{
 function setLanguage(lang){
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
  try{localStorage.setItem('agibot-language',lang)}catch{}
 }
 let language='zh';try{if(localStorage.getItem('agibot-language')==='en')language='en'}catch{}
 setLanguage(language);
 document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.lang)));
 const videos=[...document.querySelectorAll('video')];
 videos.forEach(video=>{
  video.defaultMuted=true;video.muted=true;
  if(!video.hasAttribute('data-play-on-view'))video.volume=0;
  video.addEventListener('play',()=>{
   video.removeAttribute('data-play-on-view');
   videos.forEach(other=>{if(other!==video)other.pause()});
  });
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)videos.forEach(video=>video.pause())});
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  const video=entry.target;
  if(!entry.isIntersecting){video.pause();return}
  if(entry.intersectionRatio<0.25||document.hidden||!video.hasAttribute('data-play-on-view'))return;
  video.removeAttribute('data-play-on-view');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
   video.play().catch(()=>{}); // Native controls remain available if autoplay is blocked.
  }
 }),{threshold:[0,0.25]});
 videos.forEach(video=>observer.observe(video));
})();
