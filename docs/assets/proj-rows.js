/* Project rows: click a demo thumbnail to play it, or a figure to zoom it, in one shared dialog. */
(()=>{
 const thumbs=[...document.querySelectorAll('.prow-thumb[data-src],.prow-thumb[data-img]')];
 if(!thumbs.length)return;
 const dlg=document.createElement('dialog');dlg.className='prow-dialog';
 dlg.innerHTML='<div class="prow-dialog-head"><span class="prow-dialog-title"></span><button type="button" class="prow-dialog-close" aria-label="Close">×</button></div><video class="prow-dialog-video" controls playsinline></video><img class="prow-dialog-img" alt="">';
 document.body.append(dlg);
 const video=dlg.querySelector('video'),img=dlg.querySelector('.prow-dialog-img'),title=dlg.querySelector('.prow-dialog-title');
 let last=null;
 function open(btn){
  last=btn;
  const en=document.documentElement.lang.startsWith('en');
  title.textContent=btn.dataset[en?'titleEn':'titleZh']||'';
  dlg.classList.toggle('is-figure',!!btn.dataset.img);
  if(btn.dataset.img){video.removeAttribute('src');video.hidden=true;img.src=btn.dataset.img;img.alt=title.textContent;img.hidden=false;}
  else{
   img.hidden=true;img.removeAttribute('src');video.hidden=false;
   video.muted=btn.dataset.sound!=='true';
   video.poster=btn.dataset.poster||'';video.src=btn.dataset.src;
   const t=Number(btn.dataset.time||0);
   video.addEventListener('loadedmetadata',()=>{if(t)video.currentTime=t;video.play().catch(()=>{})},{once:true});
  }
  dlg.showModal();
 }
 function close(){video.pause();video.removeAttribute('src');video.load();if(dlg.open)dlg.close();last?.focus()}
 thumbs.forEach(b=>b.addEventListener('click',()=>open(b)));
 dlg.querySelector('.prow-dialog-close').addEventListener('click',close);
 dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
})();
