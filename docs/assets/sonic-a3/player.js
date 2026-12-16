/* Segment links seek within one public demonstration, avoiding duplicate video downloads. */
(()=>{
  const video=document.querySelector('#sonic-video');
  if(!video)return;
  video.defaultMuted=true;video.muted=true;video.volume=0;
  let request=0;
  document.querySelectorAll('[data-sonic-time]').forEach(button=>button.addEventListener('click',()=>{
    const token=++request,time=Number(button.dataset.sonicTime);
    const play=()=>{if(token!==request)return;video.currentTime=time;video.muted=true;video.play().catch(()=>{/* Native controls remain available if playback is blocked. */})};
    if(video.readyState>=1)play();
    else{video.addEventListener('loadedmetadata',play,{once:true});video.load()}
    video.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    video.focus({preventScroll:true});
  }));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
  document.querySelector('#video-modal')?.addEventListener('close',()=>{request++});
  document.querySelectorAll('.video-thumb').forEach(button=>button.addEventListener('click',()=>{request++;video.pause()}));
})();
